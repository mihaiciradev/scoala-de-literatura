import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, MessageSquareWarning, PartyPopper } from "lucide-react";
import { requireUser, type CurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getCategoryOptions } from "@/lib/queries";
import { parseBlocks } from "@/lib/content";
import { bylineOf } from "@/lib/byline";
import { allowedActions, canEdit, canView } from "@/lib/permissions";
import { EVENT_LABELS, formatDateTime } from "@/lib/labels";
import { DocumentWorkspace } from "@/components/editor/document-workspace";
import { VersionHistory } from "@/components/editor/version-history";
import { Avatar, HelpBox, StatusBadge, cn } from "@/components/ui";
import type { DocumentStatus } from "@/generated/prisma/enums";

async function loadDocument(id: string) {
  return db.document.findUnique({
    where: { id },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          subprofiles: { orderBy: { name: "asc" }, select: { id: true, name: true } },
        },
      },
      subprofile: { select: { name: true } },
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

  const [categories, versions] = await Promise.all([
    getCategoryOptions(),
    user.role === "ADMIN"
      ? db.documentVersion.findMany({
          where: { documentId: doc.id },
          orderBy: { createdAt: "desc" },
          take: 60,
          include: { user: { select: { name: true } } },
        })
      : Promise.resolve([]),
  ]);
  const editable = canEdit(user, doc);
  const actions = allowedActions(user, doc);
  const lastNote = doc.events.find((e) => e.note);
  const showNote = lastNote && lastNote.toStatus === doc.status;

  return (
    <div>
      <Link
        href={backHref(user)}
        className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-lg pr-3 text-lg font-semibold text-accent hover:underline"
      >
        <ArrowLeft className="size-5" aria-hidden />
        Înapoi la listă
      </Link>

      <header className="mb-6">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <StatusBadge status={doc.status} className="text-base" />
          {doc.category ? <span className="text-base text-muted">{doc.category.name}</span> : null}
        </div>
        <h1 className="font-serif text-3xl font-bold leading-tight text-balance sm:text-4xl">{doc.title}</h1>
        <p className="mt-2 text-lg text-muted">
          de <strong className="text-ink">{bylineOf(doc)}</strong>
          {doc.subprofile ? <> (scris din contul lui {doc.author.name})</> : null}
          {doc.corrector ? <> · corector: {doc.corrector.name}</> : null}
          {doc.typesetter ? <> · tehnoredactor: {doc.typesetter.name}</> : null}
        </p>
      </header>

      {sp.nou ? (
        <p className="mb-6 flex items-start gap-3 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5 text-lg text-emerald-950">
          <PartyPopper className="mt-0.5 size-6 shrink-0" aria-hidden />
          <span>
            Documentul a fost creat. Acum scrieți textul mai jos. <strong>Se salvează singur</strong>, pe măsură ce
            scrieți.
          </span>
        </p>
      ) : null}

      {showNote ? (
        <div
          className={cn(
            "mb-6 flex gap-4 rounded-2xl border-2 p-5 text-lg",
            doc.status === "RETURNED" || lastNote.action === "return_to_review"
              ? "border-red-300 bg-red-50 text-red-950"
              : "border-amber-300 bg-amber-50 text-amber-950",
          )}
        >
          <MessageSquareWarning className="mt-1 size-7 shrink-0" aria-hidden />
          <div>
            <p className="font-bold">
              Mesaj de la {lastNote.user?.name ?? "redacție"}{" "}
              <span className="font-normal opacity-80">({formatDateTime(lastNote.createdAt)})</span>
            </p>
            <p className="mt-1 whitespace-pre-line font-serif text-xl">{lastNote.note}</p>
          </div>
        </div>
      ) : null}

      <Progress status={doc.status} situation={situationText(user, doc, editable)} />

      <DocumentWorkspace
        key={`${doc.status}-${doc.correctorId}-${doc.typesetterId}`}
        doc={{
          id: doc.id,
          title: doc.title,
          excerpt: doc.excerpt ?? "",
          categoryId: doc.categoryId,
          subprofileId: doc.subprofileId,
          blocks: parseBlocks(doc.content),
          images: doc.images.map((i) => ({ id: i.id, url: i.url, caption: i.caption })),
          publicUrl: doc.status === "PUBLISHED" && doc.slug ? `/articol/${doc.slug}` : null,
          updatedAt: doc.updatedAt.toISOString(),
        }}
        categories={categories}
        authorOptions={[{ id: null, name: doc.author.name }, ...doc.author.subprofiles]}
        editable={editable}
        actions={actions}
        noActionsText="În acest moment nu aveți nicio acțiune de făcut pentru acest document. Îl puteți doar citi."
      />

      {user.role === "ADMIN" ? (
        <VersionHistory
          canRestore={editable}
          versions={versions.map((v) => ({
            id: v.id,
            title: v.title,
            excerpt: v.excerpt,
            blocks: parseBlocks(v.content),
            reason: v.reason,
            userName: v.user?.name ?? null,
            when: formatDateTime(v.createdAt),
          }))}
        />
      ) : null}

      <section className="mt-14" aria-labelledby="istoric-titlu">
        <h2 id="istoric-titlu" className="font-serif text-2xl font-bold">
          Istoricul documentului
        </h2>
        <p className="mb-5 mt-1 text-ink-soft">Tot drumul documentului: cine ce a făcut și când, de la cel mai nou.</p>
        <ol className="relative space-y-5 border-l-2 border-line pl-7">
          {doc.events.map((e, i) => (
            <li key={e.id} className="relative">
              <span
                className={cn(
                  "absolute -left-[2.3rem] top-1.5 size-4 rounded-full border-4 border-paper",
                  i === 0 ? "bg-accent" : "bg-ink/25",
                )}
                aria-hidden
              />
              <p className="text-base text-muted">{formatDateTime(e.createdAt)}</p>
              <p className="text-lg">
                <strong>{e.user?.name ?? "Cineva"}</strong> {EVENT_LABELS[e.action] ?? e.action}
              </p>
              {e.note ? (
                <p className="mt-2 flex gap-3 rounded-xl bg-white p-3 text-base text-ink-soft shadow-sm">
                  <Avatar name={e.user?.name ?? "?"} className="size-8 text-sm" />
                  <span className="whitespace-pre-line italic">„{e.note}”</span>
                </p>
              ) : null}
            </li>
          ))}
        </ol>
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

const STEPS: { label: string; who: string; statuses: DocumentStatus[] }[] = [
  { label: "Scriere", who: "autorul", statuses: ["DRAFT", "RETURNED"] },
  { label: "Corectură", who: "corectorul", statuses: ["IN_REVIEW"] },
  { label: "Tehno­redactare", who: "tehnoredactorul", statuses: ["IN_LAYOUT"] },
  { label: "Publicat", who: "pe site", statuses: ["PUBLISHED"] },
];

/** Drumul documentului în 4 pași, cu explicația pentru utilizatorul curent dedesubt. */
function Progress({ status, situation }: { status: DocumentStatus; situation: string }) {
  const current = STEPS.findIndex((s) => s.statuses.includes(status));
  const done = status === "PUBLISHED";
  return (
    <section className="mb-8 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6" aria-labelledby="drum-titlu">
      <h2 id="drum-titlu" className="sr-only">
        Unde se află documentul
      </h2>
      <ol className="grid grid-cols-4">
        {STEPS.map((s, i) => {
          const passed = i < current || (done && i === current);
          const active = i === current && !done;
          return (
            <li key={s.label} className="relative flex min-w-0 flex-col items-center px-0.5 text-center">
              {i > 0 ? (
                <span
                  className={cn(
                    "absolute right-1/2 top-5 h-1 w-full -translate-y-1/2",
                    i <= current ? "bg-emerald-500" : "bg-line",
                  )}
                  aria-hidden
                />
              ) : null}
              <span
                className={cn(
                  "relative z-10 flex size-10 items-center justify-center rounded-full border-2 text-lg font-bold",
                  passed && "border-emerald-600 bg-emerald-600 text-white",
                  active && "border-accent bg-accent text-white ring-4 ring-accent/15",
                  !passed && !active && "border-line bg-white text-muted",
                )}
                aria-current={i === current ? "step" : undefined}
              >
                {passed ? <Check className="size-5" aria-hidden /> : i + 1}
              </span>
              <span className={cn("mt-2 text-sm leading-tight sm:text-base", active ? "font-bold" : "text-muted")}>{s.label}</span>
              <span className="hidden text-sm text-muted sm:block">{s.who}</span>
            </li>
          );
        })}
      </ol>
      <div className="mt-5 rounded-xl bg-paper p-4">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-muted">Ce înseamnă pentru dumneavoastră</p>
        <p className="mt-1 text-lg">{situation}</p>
      </div>
    </section>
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
        return "Acesta este documentul dumneavoastră, în lucru. Îl puteți modifica oricât; tot ce scrieți se salvează singur. Când ați terminat, apăsați „Trimite la corectură”.";
      case "RETURNED":
        return "Corectorul v-a trimis documentul înapoi. Citiți mesajul din chenarul roșu, modificați textul (se salvează singur), apoi apăsați din nou „Trimite la corectură”.";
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
      return "Ați preluat acest document. Corectați textul direct în pagină (se salvează singur). La final, trimiteți-l la tehnoredactare sau înapoi autorului.";
    if (s === "IN_REVIEW") return `Acest document este corectat de ${doc.corrector?.name}. Îl puteți doar citi.`;
    return "Ați corectat deja acest document; acum se află în altă etapă. Îl puteți doar citi.";
  }

  if (user.role === "TYPESETTER") {
    if (s === "IN_LAYOUT" && !doc.typesetterId)
      return "Acest document a fost corectat și așteaptă un tehnoredactor. Apăsați „Preiau documentul pentru tehnoredactare” ca să îl puteți pregăti.";
    if (s === "IN_LAYOUT" && doc.typesetterId === user.id)
      return "Ați preluat acest document. Verificați titlul, descrierea, categoria și imaginile, apoi apăsați „Publică pe site”.";
    if (s === "IN_LAYOUT") return `Acest document este pregătit de ${doc.typesetter?.name}. Îl puteți doar citi.`;
    if (s === "PUBLISHED")
      return "Documentul este publicat. Dacă trebuie corectat ceva, apăsați „Retrage de pe site”, faceți modificările și publicați-l din nou.";
    return "Documentul se află în altă etapă. Îl puteți doar citi.";
  }

  return "Puteți doar citi acest document.";
}
