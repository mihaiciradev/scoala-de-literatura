"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { PUBLIC_TAG } from "@/lib/queries";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  runWorkflowActionAs,
  saveDocumentAs,
  type ActionResult,
  type SavePayload,
  type SaveResult,
} from "@/lib/document-ops";
import { canEdit, type WorkflowAction } from "@/lib/permissions";
import { deleteFile } from "@/lib/storage";
import type { Prisma } from "@/generated/prisma/client";

export type { ActionResult } from "@/lib/document-ops";

async function currentUserOrFail() {
  const user = await getCurrentUser();
  if (!user) redirect("/autentificare");
  return user;
}

export async function createDocument(_prev: { error?: string } | undefined, formData: FormData) {
  // Orice membru autentificat poate scrie (scriitor, corector, tehnoredactor, administrator).
  const user = await currentUserOrFail();
  const title = String(formData.get("title") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "") || null;
  if (title.length < 2) return { error: "Vă rugăm să scrieți un titlu pentru document." };
  if (!categoryId) return { error: "Vă rugăm să alegeți o categorie." };

  // Textul primește autorul ales sus, în antet (un subprofil sau numele propriu).
  const me = await db.user.findUnique({
    where: { id: user.id },
    select: { activeSubprofile: { select: { id: true, userId: true } } },
  });
  const sub = me?.activeSubprofile?.userId === user.id ? me.activeSubprofile.id : null;

  const doc = await db.document.create({
    data: {
      title: title.slice(0, 300),
      categoryId,
      authorId: user.id,
      subprofileId: sub,
      content: [{ type: "paragraph", text: "" }],
      events: { create: { userId: user.id, action: "created", toStatus: "DRAFT" } },
    },
  });
  redirect(`/panou/documente/${doc.id}?nou=1`);
}

export type { SavePayload, SaveResult } from "@/lib/document-ops";

/** Salvează textul (vezi saveDocumentAs). */
export async function saveDocument(
  id: string,
  payload: SavePayload,
  baseUpdatedAt: string,
  windowId: string,
): Promise<SaveResult> {
  const user = await currentUserOrFail();
  return saveDocumentAs(user, id, payload, baseUpdatedAt, windowId);
}

/**
 * Administratorul readuce o versiune veche a textului. Textul de acum se păstrează și el ca o copie,
 * deci readucerea poate fi oricând anulată, readucând copia aceea.
 */
export async function restoreVersion(versionId: string): Promise<ActionResult> {
  const user = await currentUserOrFail();
  if (user.role !== "ADMIN") return { ok: false, error: "Doar administratorul poate readuce o versiune veche." };
  const version = await db.documentVersion.findUnique({ where: { id: versionId }, include: { document: true } });
  if (!version) return { ok: false, error: "Versiunea nu mai există. Reîncărcați pagina." };
  const doc = version.document;
  if (!canEdit(user, doc)) {
    return {
      ok: false,
      error: "Textul este publicat pe site. Retrageți-l mai întâi de pe site, apoi readuceți versiunea.",
    };
  }
  const category = version.categoryId
    ? await db.category.findUnique({ where: { id: version.categoryId }, select: { id: true } })
    : null;

  await db.$transaction(async (tx) => {
    await tx.documentVersion.create({
      data: {
        documentId: doc.id,
        title: doc.title,
        excerpt: doc.excerpt,
        categoryId: doc.categoryId,
        content: (doc.content ?? []) as Prisma.InputJsonValue,
        reason: "before_restore",
        userId: user.id,
      },
    });
    await tx.document.update({
      where: { id: doc.id },
      data: {
        title: version.title,
        excerpt: version.excerpt,
        categoryId: category ? category.id : doc.categoryId,
        content: (version.content ?? []) as Prisma.InputJsonValue,
      },
    });
    await tx.documentEvent.create({ data: { documentId: doc.id, userId: user.id, action: "restore_version" } });
  });
  return {
    ok: true,
    message: "Versiunea a fost readusă. Textul de dinainte a fost păstrat și el, în lista de versiuni.",
  };
}

export async function runWorkflowAction(
  id: string,
  action: WorkflowAction,
  rawNote?: string,
): Promise<ActionResult> {
  const user = await currentUserOrFail();
  return runWorkflowActionAs(user, id, action, rawNote, () => updateTag(PUBLIC_TAG));
}

export async function deleteImage(imageId: string): Promise<ActionResult> {
  const user = await currentUserOrFail();
  const image = await db.documentImage.findUnique({ where: { id: imageId }, include: { document: true } });
  if (!image) return { ok: false, error: "Imaginea nu mai există." };
  if (!canEdit(user, image.document)) return { ok: false, error: "Nu puteți modifica imaginile acestui document." };

  await db.documentImage.delete({ where: { id: imageId } });
  await deleteFile(image.storageKey);
  const rest = await db.documentImage.findMany({
    where: { documentId: image.documentId },
    orderBy: { position: "asc" },
  });
  await Promise.all(rest.map((img, i) => db.documentImage.update({ where: { id: img.id }, data: { position: i } })));
  return { ok: true, message: "Imaginea a fost ștearsă." };
}

export async function makeCoverImage(imageId: string): Promise<ActionResult> {
  const user = await currentUserOrFail();
  const image = await db.documentImage.findUnique({ where: { id: imageId }, include: { document: true } });
  if (!image) return { ok: false, error: "Imaginea nu mai există." };
  if (!canEdit(user, image.document)) return { ok: false, error: "Nu puteți modifica imaginile acestui document." };

  const all = await db.documentImage.findMany({
    where: { documentId: image.documentId },
    orderBy: { position: "asc" },
  });
  const ordered = [image, ...all.filter((i) => i.id !== image.id)];
  await Promise.all(ordered.map((img, i) => db.documentImage.update({ where: { id: img.id }, data: { position: i } })));
  return { ok: true, message: "Imaginea a devenit imaginea principală." };
}

export async function updateImageCaption(imageId: string, caption: string): Promise<ActionResult> {
  const user = await currentUserOrFail();
  const image = await db.documentImage.findUnique({ where: { id: imageId }, include: { document: true } });
  if (!image) return { ok: false, error: "Imaginea nu mai există." };
  if (!canEdit(user, image.document)) return { ok: false, error: "Nu puteți modifica imaginile acestui document." };
  await db.documentImage.update({
    where: { id: imageId },
    data: { caption: caption.trim().slice(0, 300) || null },
  });
  return { ok: true, message: "Descrierea imaginii a fost salvată." };
}
