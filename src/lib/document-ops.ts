import "server-only";
import { db } from "@/lib/db";
import type { CurrentUser } from "@/lib/auth";
import { hasContent, parseBlocks, type Block } from "@/lib/content";
import { allowedActions, canEdit, type WorkflowAction } from "@/lib/permissions";
import { slugify } from "@/lib/slug";
import { deleteFile } from "@/lib/storage";
import type { DocumentStatus } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";

/*
 * Salvarea textului și trecerea documentului de la un pas la altul.
 * Le folosesc atât acțiunile de server (src/app/actions/documents.ts), cât și rutele
 * /api/documente/[id]/salvare și /api/documente/[id]/actiune. Rutele au adrese care nu se
 * schimbă când publicăm o versiune nouă a site-ului, deci o pagină deschisă de dinainte
 * de actualizare poate salva și trimite mai departe fără eroare.
 */

export type ActionResult = { ok: true; message?: string; redirectTo?: string } | { ok: false; error: string };

export type SavePayload = {
  title: string;
  excerpt: string;
  categoryId: string | null;
  blocks: Block[];
  /**
   * Numele cu care apare autorul: un subprofil al autorului sau null (numele contului).
   * Lipsește la paginile deschise înainte de această opțiune: atunci nu se schimbă nimic.
   */
  subprofileId?: string | null;
};

export type SaveResult = { ok: true; updatedAt: string } | { ok: false; error: string; conflict?: boolean };

/** Cât de des păstrăm o copie a textului cât timp aceeași persoană scrie continuu. */
const VERSION_EVERY_MS = 10 * 60 * 1000;

const CONFLICT_ERROR =
  "Acest text a fost modificat între timp în altă fereastră sau de altă persoană. Ca să nu scriem peste acele modificări, salvarea s-a oprit.";

class SaveConflict extends Error {}

type DocFields = { title: string; excerpt: string | null; categoryId: string | null; content: Block[] };

/**
 * Ce s-a încercat să se salveze dintr-o fereastră veche nu se aruncă: se păstrează ca o copie
 * („conflict”), pe care administratorul o poate readuce. Încercările repetate din aceeași fereastră
 * actualizează aceeași copie în loc să facă zeci de copii; fiecare altă fereastră își are copia ei.
 */
async function keepConflictCopy(documentId: string, userId: string, windowId: string, fields: DocFields) {
  const data = { ...fields, content: fields.content as Prisma.InputJsonValue };
  const recent = await db.documentVersion.findFirst({
    where: { documentId, userId, windowId, reason: "conflict" },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });
  if (recent) {
    await db.documentVersion.update({ where: { id: recent.id }, data: { ...data, createdAt: new Date() } });
  } else {
    await db.documentVersion.create({ data: { ...data, documentId, userId, windowId, reason: "conflict" } });
  }
}

/**
 * Salvează textul. `baseUpdatedAt` = momentul ultimei salvări pe care o cunoaște fereastra;
 * `windowId` = un cod la întâmplare al ferestrei (filei) din care se salvează.
 * Dacă între timp documentul a fost modificat în altă parte, NU scriem peste: păstrăm încercarea
 * ca o copie și îi spunem utilizatorului să reîncarce pagina.
 * Înainte de modificare, păstrăm o copie a textului vechi (vezi DocumentVersion).
 */
export async function saveDocumentAs(
  user: CurrentUser,
  id: string,
  payload: SavePayload,
  baseUpdatedAt: string,
  windowId: string,
): Promise<SaveResult> {
  const doc = await db.document.findUnique({ where: { id } });
  if (!doc) return { ok: false, error: "Documentul nu mai există." };
  if (!canEdit(user, doc)) {
    return {
      ok: false,
      error: "Nu mai puteți modifica acest document (probabil a fost trimis mai departe). Reîncărcați pagina.",
    };
  }
  const title = payload.title.trim();
  if (!title) return { ok: false, error: "Documentul trebuie să aibă un titlu." };

  if (payload.categoryId) {
    const exists = await db.category.findUnique({ where: { id: payload.categoryId }, select: { id: true } });
    if (!exists) return { ok: false, error: "Categoria aleasă nu mai există. Alegeți alta." };
  }

  // Subprofilul trebuie să fie al autorului textului.
  let subprofileId: string | null | undefined = undefined;
  if (payload.subprofileId !== undefined) {
    subprofileId = payload.subprofileId || null;
    if (subprofileId) {
      const own = await db.subprofile.findFirst({
        where: { id: subprofileId, userId: doc.authorId },
        select: { id: true },
      });
      if (!own) return { ok: false, error: "Numele de autor ales nu mai există. Reîncărcați pagina și alegeți altul." };
    }
  }

  const next: DocFields = {
    title: title.slice(0, 300),
    excerpt: payload.excerpt.trim().slice(0, 600) || null,
    categoryId: payload.categoryId || null,
    content: parseBlocks(payload.blocks),
  };

  const base = new Date(baseUpdatedAt);
  if (Number.isNaN(base.getTime()) || base.getTime() !== doc.updatedAt.getTime()) {
    await keepConflictCopy(id, user.id, windowId.slice(0, 64), next);
    return { ok: false, conflict: true, error: CONFLICT_ERROR };
  }

  const changed =
    doc.title !== next.title ||
    (doc.excerpt ?? null) !== next.excerpt ||
    (doc.categoryId ?? null) !== next.categoryId ||
    (subprofileId !== undefined && (doc.subprofileId ?? null) !== subprofileId) ||
    JSON.stringify(parseBlocks(doc.content)) !== JSON.stringify(next.content);

  const now = new Date();
  try {
    await db.$transaction(async (tx) => {
      if (changed) {
        const last = await tx.documentVersion.findFirst({
          where: { documentId: id, reason: { not: "conflict" } },
          orderBy: { createdAt: "desc" },
          select: { createdAt: true, userId: true },
        });
        if (!last || last.userId !== user.id || now.getTime() - last.createdAt.getTime() > VERSION_EVERY_MS) {
          await tx.documentVersion.create({
            data: {
              documentId: id,
              title: doc.title,
              excerpt: doc.excerpt,
              categoryId: doc.categoryId,
              content: (doc.content ?? []) as Prisma.InputJsonValue,
              reason: "before_edit",
              userId: user.id,
            },
          });
        }
      }
      // Scriem doar dacă documentul este exact cel pe care l-am citit mai sus.
      const updated = await tx.document.updateMany({
        where: { id, updatedAt: doc.updatedAt },
        data: {
          ...next,
          content: next.content as Prisma.InputJsonValue,
          ...(subprofileId !== undefined ? { subprofileId } : {}),
          updatedAt: now,
        },
      });
      if (updated.count === 0) throw new SaveConflict();
    });
  } catch (err) {
    if (!(err instanceof SaveConflict)) throw err;
    await keepConflictCopy(id, user.id, windowId.slice(0, 64), next);
    return { ok: false, conflict: true, error: CONFLICT_ERROR };
  }
  return { ok: true, updatedAt: now.toISOString() };
}

async function uniqueSlug(title: string, currentId: string) {
  const base = slugify(title);
  let slug = base;
  for (let i = 2; ; i++) {
    const taken = await db.document.findFirst({ where: { slug, id: { not: currentId } }, select: { id: true } });
    if (!taken) return slug;
    slug = `${base}-${i}`;
  }
}

const NOTE_REQUIRED: WorkflowAction[] = ["return_to_author", "return_to_review"];

export async function runWorkflowActionAs(
  user: CurrentUser,
  id: string,
  action: WorkflowAction,
  rawNote: string | undefined,
  /** Golește copia site-ului public (diferit în acțiuni și în rute). */
  refreshPublicSite: () => void,
): Promise<ActionResult> {
  const doc = await db.document.findUnique({ where: { id }, include: { images: true } });
  if (!doc) return { ok: false, error: "Documentul nu mai există." };

  if (!allowedActions(user, doc).includes(action)) {
    return {
      ok: false,
      error:
        "Această acțiune nu mai este posibilă. Probabil altcineva a modificat documentul între timp. Reîncărcați pagina.",
    };
  }

  const note = rawNote?.trim().slice(0, 4000) || null;
  if (NOTE_REQUIRED.includes(action) && !note) {
    return { ok: false, error: "Vă rugăm să scrieți un mesaj care să explice ce trebuie modificat." };
  }

  if (action === "delete") {
    await db.document.delete({ where: { id } });
    await Promise.all(doc.images.map((img) => deleteFile(img.storageKey)));
    if (doc.status === "PUBLISHED") refreshPublicSite();
    return { ok: true, message: "Documentul a fost șters.", redirectTo: "/panou" };
  }

  const blocks = parseBlocks(doc.content);
  let toStatus: DocumentStatus = doc.status;
  const data: Prisma.DocumentUncheckedUpdateManyInput = {};
  let message = "";

  switch (action) {
    case "submit":
      if (!doc.categoryId) return { ok: false, error: "Alegeți o categorie înainte de a trimite documentul." };
      if (!hasContent(blocks)) return { ok: false, error: "Documentul nu are încă niciun text." };
      toStatus = "IN_REVIEW";
      data.submittedAt = new Date();
      message = "Documentul a fost trimis la corectură. Veți vedea aici dacă vă este returnat cu observații.";
      break;
    case "withdraw":
      toStatus = "DRAFT";
      message = "Documentul a fost retras. Îl puteți modifica din nou.";
      break;
    case "claim_review":
      data.correctorId = user.id;
      message = "Ați preluat documentul. Acum îl puteți corecta.";
      break;
    case "release_review":
      data.correctorId = null;
      message = "Ați renunțat la document. Acum îl poate prelua alt corector.";
      break;
    case "return_to_author":
      toStatus = "RETURNED";
      message = "Documentul a fost trimis înapoi autorului, împreună cu mesajul dumneavoastră.";
      break;
    case "send_to_layout":
      toStatus = "IN_LAYOUT";
      if (!doc.correctorId) data.correctorId = user.id;
      message = "Documentul a fost trimis la tehnoredactare. Vă mulțumim pentru corectură!";
      break;
    case "claim_layout":
      data.typesetterId = user.id;
      message = "Ați preluat documentul. Acum îl puteți pregăti pentru publicare.";
      break;
    case "release_layout":
      data.typesetterId = null;
      message = "Ați renunțat la document. Acum îl poate prelua alt tehnoredactor.";
      break;
    case "return_to_review":
      toStatus = "IN_REVIEW";
      message = "Documentul a fost trimis înapoi la corectură, împreună cu mesajul dumneavoastră.";
      break;
    case "publish":
      if (!doc.categoryId) return { ok: false, error: "Alegeți o categorie înainte de publicare." };
      if (!hasContent(blocks)) return { ok: false, error: "Documentul nu are niciun text." };
      toStatus = "PUBLISHED";
      if (!doc.typesetterId) data.typesetterId = user.id;
      data.slug = doc.slug ?? (await uniqueSlug(doc.title, doc.id));
      data.publishedAt = doc.publishedAt ?? new Date();
      message = "Documentul a fost publicat pe site!";
      break;
    case "unpublish":
      toStatus = "IN_LAYOUT";
      if (user.role === "TYPESETTER") data.typesetterId = user.id;
      message = "Documentul a fost retras de pe site și se află din nou la tehnoredactare.";
      break;
  }

  // Actualizare condiționată: dacă între timp starea s-a schimbat, nu facem nimic.
  const updated = await db.document.updateMany({
    where: { id, status: doc.status, correctorId: doc.correctorId, typesetterId: doc.typesetterId },
    data: { ...data, status: toStatus },
  });
  if (updated.count === 0) {
    return { ok: false, error: "Documentul a fost modificat de altcineva între timp. Reîncărcați pagina." };
  }

  await db.documentEvent.create({
    data: {
      documentId: id,
      userId: user.id,
      action,
      fromStatus: doc.status,
      toStatus,
      note,
    },
  });
  if (action === "publish" || action === "unpublish") refreshPublicSite();

  return { ok: true, message };
}
