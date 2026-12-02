import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listDocuments } from "@/lib/panel-queries";
import { STATUS_LABELS } from "@/lib/labels";
import { DocumentList } from "@/components/document-list";
import { Button, HelpBox, PageTitle, cn, inputClass } from "@/components/ui";
import type { DocumentStatus } from "@/generated/prisma/enums";

const STATUSES: DocumentStatus[] = ["DRAFT", "IN_REVIEW", "RETURNED", "IN_LAYOUT", "PUBLISHED"];

export default async function AllDocumentsPage({ searchParams }: PageProps<"/panou/administrare/documente">) {
  await requireUser(["ADMIN"]);
  const sp = await searchParams;
  const status = STATUSES.includes(sp.stare as DocumentStatus) ? (sp.stare as DocumentStatus) : undefined;
  const q = typeof sp.cauta === "string" ? sp.cauta.trim() : "";

  const docs = await listDocuments(
    {
      status,
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { author: { name: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    300,
  );

  const href = (s?: DocumentStatus) => {
    const p = new URLSearchParams();
    if (s) p.set("stare", s);
    if (q) p.set("cauta", q);
    const str = p.toString();
    return `/panou/administrare/documente${str ? `?${str}` : ""}`;
  };

  return (
    <div>
      <PageTitle title="Toate documentele" subtitle="Fiecare document de pe platformă, în orice etapă s-ar afla." />
      <HelpBox>
        <ul>
          <li>Folosiți butoanele de mai jos ca să vedeți doar documentele dintr-o anumită etapă.</li>
          <li>
            Apăsați <strong>„Deschide”</strong> pe un document: ca administrator puteți face orice acțiune (îl puteți
            trimite mai departe, înapoi, îl puteți publica sau șterge).
          </li>
        </ul>
      </HelpBox>

      <form className="my-6 flex flex-wrap items-end gap-3" action="/panou/administrare/documente">
        <div className="min-w-64 flex-1">
          <label htmlFor="cauta" className="mb-1 block font-semibold">
            Caută după titlu sau autor
          </label>
          <input id="cauta" name="cauta" defaultValue={q} className={inputClass} />
        </div>
        {status ? <input type="hidden" name="stare" value={status} /> : null}
        <Button type="submit" variant="secondary">
          Caută
        </Button>
      </form>

      <div className="mb-6 flex flex-wrap gap-2">
        <FilterLink href={href()} active={!status}>
          Toate
        </FilterLink>
        {STATUSES.map((s) => (
          <FilterLink key={s} href={href(s)} active={status === s}>
            {STATUS_LABELS[s]}
          </FilterLink>
        ))}
      </div>

      <DocumentList docs={docs} showNote empty="Nu a fost găsit niciun document." />
    </div>
  );
}

function FilterLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-full border-2 px-4 py-2 text-base font-semibold",
        active ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink/40",
      )}
    >
      {children}
    </Link>
  );
}
