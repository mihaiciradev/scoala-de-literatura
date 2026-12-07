import Link from "next/link";
import { ArrowRight, FileText, FolderTree, Users } from "lucide-react";
import { requireUser, type CurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { EVENT_LABELS, ROLE_DESCRIPTIONS, ROLE_LABELS, countLabel, formatDateTime } from "@/lib/labels";
import { CorrectorQueues, MyTextsSection, TypesetterQueues, WriterQueues } from "@/components/queues";
import { Card, HelpBox, PageTitle, SectionHeading, StatusBadge, cn } from "@/components/ui";
import type { DocumentStatus } from "@/generated/prisma/enums";

export default async function DashboardPage({ searchParams }: PageProps<"/panou">) {
  const user = await requireUser();
  const sp = await searchParams;
  const firstName = user.name.split(" ")[0];

  return (
    <div>
      <PageTitle
        eyebrow="Pagina de start"
        title={`Bună ziua, ${firstName}!`}
        subtitle={
          <>
            Rolul dumneavoastră este <strong>{ROLE_LABELS[user.role]}</strong>. {ROLE_DESCRIPTIONS[user.role]}
          </>
        }
      />

      {sp["bun-venit"] ? (
        <p className="mb-6 rounded-xl border-2 border-emerald-300 bg-emerald-50 p-4 text-lg text-emerald-900">
          Contul dumneavoastră a fost creat cu succes. Bine ați venit!
        </p>
      ) : null}
      {sp.acces === "interzis" ? (
        <p className="mb-6 rounded-xl border-2 border-red-300 bg-red-50 p-4 text-lg text-red-900">
          Pagina pe care ați încercat să o deschideți nu este disponibilă pentru rolul dumneavoastră. Ați fost adus
          înapoi la pagina de start.
        </p>
      ) : null}

      {user.role === "WRITER" ? <WriterDashboard user={user} /> : null}
      {user.role === "CORRECTOR" ? <CorrectorQueues user={user} /> : null}
      {user.role === "TYPESETTER" ? <TypesetterQueues user={user} /> : null}
      {user.role === "CORRECTOR" || user.role === "TYPESETTER" ? <MyTextsSection user={user} /> : null}
      {user.role === "ADMIN" ? <AdminDashboard /> : null}
    </div>
  );
}

function WriterDashboard({ user }: { user: CurrentUser }) {
  return (
    <WriterQueues
      user={user}
      intro={
        <HelpBox title="Cum ajunge un text pe site">
          <ol>
            <li>
              Apăsați <strong>„Scrie un document nou”</strong>, alegeți titlul și categoria.
            </li>
            <li>Scrieți textul. Puteți adăuga titluri, subtitluri și până la 3 imagini. Totul se salvează singur.</li>
            <li>
              Când ați terminat, apăsați <strong>„Trimite la corectură”</strong>. Un corector îl citește, apoi
              tehnoredactorul îl publică. Dacă mai e ceva de schimbat, vi-l trimit înapoi cu un mesaj.
            </li>
          </ol>
        </HelpBox>
      }
    />
  );
}

async function AdminDashboard() {
  const [byStatus, users, events, waitingReview, waitingLayout] = await Promise.all([
    db.document.groupBy({ by: ["status"], _count: { _all: true } }),
    db.user.groupBy({ by: ["role"], _count: { _all: true } }),
    db.documentEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      include: { user: { select: { name: true } }, document: { select: { id: true, title: true } } },
    }),
    db.document.count({ where: { status: "IN_REVIEW", correctorId: null } }),
    db.document.count({ where: { status: "IN_LAYOUT", typesetterId: null } }),
  ]);
  const statusCount = (s: DocumentStatus) => byStatus.find((b) => b.status === s)?._count._all ?? 0;
  const statuses: DocumentStatus[] = ["DRAFT", "IN_REVIEW", "RETURNED", "IN_LAYOUT", "PUBLISHED"];

  const shortcuts = [
    { href: "/panou/administrare/documente", icon: FileText, title: "Toate documentele", text: "Orice document, în orice etapă." },
    { href: "/panou/administrare/utilizatori", icon: Users, title: "Utilizatori", text: "Roluri și parole noi." },
    { href: "/panou/administrare/categorii", icon: FolderTree, title: "Categorii", text: "Adăugați sau redenumiți." },
  ];

  return (
    <>
      {waitingReview || waitingLayout ? (
        <div className="mb-8 rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 text-lg text-amber-950">
          <p className="font-bold">De urmărit</p>
          <ul className="mt-1 list-disc space-y-1 pl-6">
            {waitingReview ? (
              <li>
                <Link href="/panou/administrare/documente?stare=IN_REVIEW" className="underline underline-offset-4">
                  {countLabel(waitingReview, "document așteaptă", "documente așteaptă")} un corector
                </Link>
                .
              </li>
            ) : null}
            {waitingLayout ? (
              <li>
                <Link href="/panou/administrare/documente?stare=IN_LAYOUT" className="underline underline-offset-4">
                  {countLabel(waitingLayout, "document așteaptă", "documente așteaptă")} un tehnoredactor
                </Link>
                .
              </li>
            ) : null}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        {shortcuts.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="group flex items-start gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm transition-[border-color,box-shadow] hover:border-accent/40 hover:shadow-md"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <s.icon className="size-6" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1 text-lg font-bold group-hover:text-accent">
                {s.title}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
              <span className="text-base text-muted">{s.text}</span>
            </span>
          </Link>
        ))}
      </div>

      <SectionHeading hint="Apăsați pe o căsuță ca să vedeți documentele respective.">Documente pe platformă</SectionHeading>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {statuses.map((s) => (
          <Link
            key={s}
            href={`/panou/administrare/documente?stare=${s}`}
            className="rounded-2xl border border-line bg-white p-5 shadow-sm transition-[border-color,box-shadow] hover:border-accent/40 hover:shadow-md"
          >
            <StatusBadge status={s} />
            <span className={cn("mt-3 block font-serif text-4xl font-bold", !statusCount(s) && "text-muted/60")}>
              {statusCount(s)}
            </span>
          </Link>
        ))}
      </div>

      <SectionHeading hint="Apăsați pe un rol ca să vedeți persoanele.">Utilizatori</SectionHeading>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(["WRITER", "CORRECTOR", "TYPESETTER", "ADMIN"] as const).map((r) => (
          <Link
            key={r}
            href={`/panou/administrare/utilizatori?rol=${r}`}
            className="rounded-2xl border border-line bg-white p-5 shadow-sm transition-[border-color,box-shadow] hover:border-accent/40 hover:shadow-md"
          >
            <span className="block font-serif text-4xl font-bold">{users.find((u) => u.role === r)?._count._all ?? 0}</span>
            <span className="text-lg text-muted">{ROLE_LABELS[r]}</span>
          </Link>
        ))}
      </div>

      <SectionHeading hint="Ultimele acțiuni făcute de oricine din redacție.">Ce s-a întâmplat recent</SectionHeading>
      <Card className="p-0">
        {events.length ? (
          <ul className="divide-y divide-line">
            {events.map((e) => (
              <li key={e.id} className="flex flex-col gap-0.5 px-5 py-4 text-base sm:flex-row sm:gap-4">
                <span className="shrink-0 text-muted sm:w-52">{formatDateTime(e.createdAt)}</span>
                <span>
                  <strong>{e.user?.name ?? "Cineva"}</strong> {EVENT_LABELS[e.action] ?? e.action}{" "}
                  <Link href={`/panou/documente/${e.document.id}`} className="font-semibold text-accent underline-offset-4 hover:underline">
                    „{e.document.title}”
                  </Link>
                  {e.note ? <span className="mt-1 block italic text-ink-soft">Mesaj: {e.note}</span> : null}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-5 text-muted">Nu există încă activitate.</p>
        )}
      </Card>
    </>
  );
}
