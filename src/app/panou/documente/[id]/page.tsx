import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, MessageSquareWarning } from "lucide-react";
import { requireUser, type CurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getCategoryOptions } from "@/lib/queries";
import { parseBlocks } from "@/lib/content";
import { allowedActions, canEdit, canView } from "@/lib/permissions";
import { EVENT_LABELS, STATUS_EXPLANATIONS, formatDateTime } from "@/lib/labels";
import { DocumentWorkspace } from "@/components/editor/document-workspace";
import { Card, HelpBox, StatusBadge, cn } from "@/components/ui";
import type { DocumentStatus } from "@/generated/prisma/enums";

async function loadDocument(id: string) {
  return db.document.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true } },
      corrector: { select: { id: true, name: true } },
      typesetter: { select: { id: true, name: true } },
      category: { select: { name: true } },
      images: { orderBy: { position: "asc" } },
      events: { orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } } } },
    },
  });
}

type LoadedDoc = NonNullable<Awaited<ReturnType<typeof loadDocument>>>;

export default async function DocumentPage({ params, searchParams }: PageProps<"/panou/documente/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const doc = await loadDocument(id);
  if (!doc) notFound();

  if (!canView(user, doc)) {
    return (
      <HelpBox title="Nu aveți acces la acest document">
        <p>Acest document nu este disponibil pentru rolul dumneavoastră în acest moment.</p>
        <p>
          <Link href="/panou" className="font-semibold underline">
            Înapoi la pagina de start
          </Link>
        </p>
      </HelpBox>
    );
  }

  const categories = await getCategoryOptions();
  const editable = canEdit(user, doc);
  const actions = allowedActions(user, doc);
  const lastNote = doc.events.find((e) => e.note);
  const showNote = lastNote && lastNote.toStatus === doc.status;

  return (
    <div>
      <Link href={backHref(user)} className="mb-4 inline-flex items-center gap-2 text-lg font-semibold text-accent hover:underline">
        <ArrowLeft className="size-5" aria-hidden />
        Înapoi la listă
      </Link>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <StatusBadge status={doc.status} className="text-base" />
        <span className="text-base text-muted">
          Autor: <strong className="text-ink">{doc.author.name}</strong>
          {doc.category ? <> · Categoria: {doc.category.name}</> : null}
        </span>
      </div>

      <Stepper status={doc.status} />

      {sp.nou ? (
        <p className="mb-4 rounded-xl border-2 border-emerald-300 bg-emerald-50 p-4 text-lg text-emerald-900">
          Documentul a fost creat. Acum puteți scrie textul mai jos. Nu uitați să apăsați{" "}
          <strong>„Salvează modificările”</strong>.
        </p>
      ) : null}

      {showNote ? (
        <div
          className={cn(
            "mb-4 flex gap-3 rounded-xl border-2 p-4 text-lg",
            doc.status === "RETURNED" || lastNote.action === "return_to_review"
              ? "border-red-300 bg-red-50 text-red-950"
              : "border-amber-300 bg-amber-50 text-amber-950",
          )}
        >
          <MessageSquareWarning className="mt-1 size-6 shrink-0" aria-hidden />
          <div>
            <p className="font-bold">
              Mesaj de la {lastNote.user?.name ?? "redacție"} ({formatDateTime(lastNote.createdAt)}):
            </p>
            <p className="mt-1 whitespace-pre-line">{lastNote.note}</p>
          </div>
        </div>
      ) : null}

      <HelpBox title="Situația acestui document" className="mb-6">
        <p>{situationText(user, doc, editable)}</p>
      </HelpBox>

      <DocumentWorkspace
        key={`${doc.status}-${doc.correctorId}-${doc.typesetterId}`}
        doc={{
          id: doc.id,
          title: doc.title,
          excerpt: doc.excerpt ?? "",
          categoryId: doc.categoryId,
          blocks: parseBlocks(doc.content),
          images: doc.images.map((i) => ({ id: i.id, url: i.url, caption: i.caption })),
          publicUrl: doc.status === "PUBLISHED" && doc.slug ? `/articol/${doc.slug}` : null,
        }}
        categories={categories}
        editable={editable}
        actions={actions}
        noActionsText="În acest moment nu aveți nicio acțiune de făcut pentru acest document. Îl puteți doar citi."
      />

      <section className="mt-10">
        <h2 className="mb-3 font-serif text-2xl font-bold">Istoricul documentului</h2>
        <p className="mb-3 text-ink-soft">Aici vedeți tot drumul documentului: cine ce a făcut și când.</p>
        <Card className="p-0">
          <ul className="divide-y divide-line">
            {doc.events.map((e) => (
              <li key={e.id} className="px-5 py-3 text-base">
                <span className="text-muted">{formatDateTime(e.createdAt)} — </span>
                <strong>{e.user?.name ?? "Cineva"}</strong> {EVENT_LABELS[e.action] ?? e.action}
                {e.note ? <span className="mt-1 block whitespace-pre-line italic text-ink-soft">„{e.note}”</span> : null}
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
  );
}

function backHref(user: CurrentUser) {
  if (user.role === "CORRECTOR") return "/panou/corectura";
  if (user.role === "TYPESETTER") return "/panou/tehnoredactare";
  if (user.role === "ADMIN") return "/panou/administrare/documente";
  return "/panou/documente";
}

const STEPS: { label: string; statuses: DocumentStatus[] }[] = [
  { label: "Scriere", statuses: ["DRAFT", "RETURNED"] },
  { label: "Corectură", statuses: ["IN_REVIEW"] },
  { label: "Tehnoredactare", statuses: ["IN_LAYOUT"] },
  { label: "Publicat", statuses: ["PUBLISHED"] },
];

function Stepper({ status }: { status: DocumentStatus }) {
  const current = STEPS.findIndex((s) => s.statuses.includes(status));
  return (
    <div className="mb-6">
      <ol className="grid grid-cols-4 gap-2" aria-label="Drumul documentului">
        {STEPS.map((s, i) => (
          <li key={s.label} className="flex flex-col items-center text-center">
            <span
              className={cn(
                "flex size-10 items-center justify-center rounded-full border-2 text-lg font-bold",
                i < current && "border-emerald-600 bg-emerald-600 text-white",
                i === current && "border-accent bg-accent text-white",
                i > current && "border-line bg-white text-muted",
              )}
              aria-current={i === current ? "step" : undefined}
            >
              {i < current ? <Check className="size-5" aria-hidden /> : i + 1}
            </span>
            <span className={cn("mt-1 text-base", i === current ? "font-bold" : "text-muted")}>{s.label}</span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-center text-base text-ink-soft">{STATUS_EXPLANATIONS[status]}</p>
    </div>
  );
}

function situationText(user: CurrentUser, doc: LoadedDoc, editable: boolean): string {
  const isAuthor = doc.authorId === user.id;
  const s = doc.status;

  if (user.role === "ADMIN") {
    return `Sunteți administrator: puteți citi documentul și puteți face orice acțiune asupra lui, indiferent de etapă.${
      editable ? " Puteți și modifica textul." : " Textul publicat nu poate fi modificat; retrageți-l mai întâi de pe site."
    }`;
  }

  if (isAuthor) {
    switch (s) {
      case "DRAFT":
        return "Acesta este documentul dumneavoastră, în lucru. Îl puteți modifica oricât. Salvați des. Când ați terminat, apăsați „Trimite la corectură” (în dreapta sau mai jos).";
      case "RETURNED":
        return "Corectorul v-a trimis documentul înapoi. Citiți mesajul din chenarul roșu, modificați textul, salvați, apoi apăsați din nou „Trimite la corectură”.";
      case "IN_REVIEW":
        return doc.correctorId
          ? `Documentul este corectat acum de ${doc.corrector?.name}. Nu îl puteți modifica. Veți fi anunțat aici dacă vă este returnat.`
          : "Documentul așteaptă un corector. Dacă vreți să mai schimbați ceva, îl puteți retrage cât timp nu l-a preluat nimeni.";
      case "IN_LAYOUT":
        return "Documentul a trecut de corectură și este la tehnoredactare. În curând va fi publicat.";
      case "PUBLISHED":
        return "Felicitări! Documentul este publicat pe site.";
    }
  }

  if (user.role === "CORRECTOR") {
    if (s === "IN_REVIEW" && !doc.correctorId)
      return "Acest document așteaptă un corector. Apăsați „Preiau documentul pentru corectură” ca să îl puteți corecta.";
    if (s === "IN_REVIEW" && doc.correctorId === user.id)
      return "Ați preluat acest document. Corectați textul direct în pagină și salvați. La final, trimiteți-l la tehnoredactare sau înapoi autorului.";
    if (s === "IN_REVIEW") return `Acest document este corectat de ${doc.corrector?.name}. Îl puteți doar citi.`;
    return "Ați corectat deja acest document; acum se află în altă etapă. Îl puteți doar citi.";
  }

  if (user.role === "TYPESETTER") {
    if (s === "IN_LAYOUT" && !doc.typesetterId)
      return "Acest document a fost corectat și așteaptă un tehnoredactor. Apăsați „Preiau documentul pentru tehnoredactare” ca să îl puteți pregăti.";
    if (s === "IN_LAYOUT" && doc.typesetterId === user.id)
      return "Ați preluat acest document. Verificați titlul, descrierea, categoria și imaginile, salvați, apoi apăsați „Publică pe site”.";
    if (s === "IN_LAYOUT") return `Acest document este pregătit de ${doc.typesetter?.name}. Îl puteți doar citi.`;
    if (s === "PUBLISHED")
      return "Documentul este publicat. Dacă trebuie corectat ceva, apăsați „Retrage de pe site”, faceți modificările și publicați-l din nou.";
    return "Documentul se află în altă etapă. Îl puteți doar citi.";
  }

  return "Puteți doar citi acest document.";
}
