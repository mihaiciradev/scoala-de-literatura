import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { requireUser, type CurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { EVENT_LABELS, ROLE_DESCRIPTIONS, ROLE_LABELS, STATUS_LABELS, formatDateTime } from "@/lib/labels";
import { CorrectorQueues, TypesetterQueues, WriterQueues } from "@/components/queues";
import { ButtonLink, Card, HelpBox, PageTitle, StatusBadge } from "@/components/ui";
import type { DocumentStatus } from "@/generated/prisma/enums";

export default async function DashboardPage({ searchParams }: PageProps<"/panou">) {
  const user = await requireUser();
  const sp = await searchParams;
  const firstName = user.name.split(" ")[0];

  return (
    <div>
      <PageTitle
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
      {user.role === "ADMIN" ? <AdminDashboard /> : null}
    </div>
  );
}

function WriterDashboard({ user }: { user: CurrentUser }) {
  return (
    <>
      <HelpBox title="Ce puteți face ca Scriitor">
        <ol>
          <li>
            Apăsați <strong>„Scrie un document nou”</strong>, alegeți titlul și categoria.
          </li>
          <li>
            Scrieți textul. Puteți adăuga titluri, subtitluri și până la 3 imagini. Apăsați des{" "}
            <strong>„Salvează modificările”</strong>.
          </li>
          <li>
            Când ați terminat, apăsați <strong>„Trimite la corectură”</strong>. Un corector îl va citi și îl va trimite
            mai departe sau înapoi la dumneavoastră, cu observații.
          </li>
        </ol>
      </HelpBox>
      <div className="mt-6">
        <ButtonLink href="/panou/documente/nou" size="lg">
          <FilePlus2 className="size-6" aria-hidden />
          Scrie un document nou
        </ButtonLink>
      </div>
      <WriterQueues user={user} />
    </>
  );
}

async function AdminDashboard() {
  const [byStatus, users, events] = await Promise.all([
    db.document.groupBy({ by: ["status"], _count: { _all: true } }),
    db.user.groupBy({ by: ["role"], _count: { _all: true } }),
    db.documentEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
      include: { user: { select: { name: true } }, document: { select: { id: true, title: true } } },
    }),
  ]);
  const statusCount = (s: DocumentStatus) => byStatus.find((b) => b.status === s)?._count._all ?? 0;
  const statuses: DocumentStatus[] = ["DRAFT", "IN_REVIEW", "RETURNED", "IN_LAYOUT", "PUBLISHED"];

  return (
    <>
      <HelpBox title="Ce puteți face ca Administrator">
        <ul>
          <li>
            <strong>Toate documentele</strong> — vedeți orice document, în orice stare, și puteți face orice acțiune
            asupra lui (corectare, publicare, ștergere).
          </li>
          <li>
            <strong>Utilizatori</strong> — schimbați rolul unei persoane (de exemplu, din Scriitor în Corector) sau
            setați o parolă nouă cuiva care și-a uitat parola.
          </li>
          <li>
            <strong>Categorii</strong> — adăugați, redenumiți sau ștergeți categorii și subcategorii.
          </li>
        </ul>
      </HelpBox>

      <h2 className="mb-3 mt-8 font-serif text-2xl font-bold">Documente pe platformă</h2>
      <p className="mb-3 text-ink-soft">Apăsați pe o căsuță ca să vedeți documentele respective.</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {statuses.map((s) => (
          <Link
            key={s}
            href={`/panou/administrare/documente?stare=${s}`}
            className="rounded-xl border border-line bg-white p-4 hover:border-accent"
          >
            <StatusBadge status={s} />
            <span className="mt-3 block text-4xl font-bold">{statusCount(s)}</span>
            <span className="text-base text-muted">{STATUS_LABELS[s].toLowerCase()}</span>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 mt-8 font-serif text-2xl font-bold">Utilizatori</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(["WRITER", "CORRECTOR", "TYPESETTER", "ADMIN"] as const).map((r) => (
          <Link
            key={r}
            href={`/panou/administrare/utilizatori?rol=${r}`}
            className="rounded-xl border border-line bg-white p-4 hover:border-accent"
          >
            <span className="block text-4xl font-bold">{users.find((u) => u.role === r)?._count._all ?? 0}</span>
            <span className="text-base text-muted">{ROLE_LABELS[r]}</span>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 mt-8 font-serif text-2xl font-bold">Ce s-a întâmplat recent</h2>
      <Card className="p-0">
        {events.length ? (
          <ul className="divide-y divide-line">
            {events.map((e) => (
              <li key={e.id} className="px-5 py-3 text-base">
                <span className="text-muted">{formatDateTime(e.createdAt)} — </span>
                <strong>{e.user?.name ?? "Cineva"}</strong> {EVENT_LABELS[e.action] ?? e.action}{" "}
                <Link href={`/panou/documente/${e.document.id}`} className="font-semibold text-accent underline">
                  „{e.document.title}”
                </Link>
                {e.note ? <span className="block italic text-ink-soft">Mesaj: {e.note}</span> : null}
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
