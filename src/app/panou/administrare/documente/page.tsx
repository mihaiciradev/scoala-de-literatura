import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listDocuments } from "@/lib/panel-queries";
import { STATUS_LABELS } from "@/lib/labels";
import { DocumentList } from "@/components/document-list";
import { Download, ShieldCheck } from "lucide-react";
import { Button, HelpBox, PageTitle, buttonClass, cn, inputClass } from "@/components/ui";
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
              { subprofile: { name: { contains: q, mode: "insensitive" } } },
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

      <BackupBox />
    </div>
  );
}

/** Descărcarea unei copii de siguranță cu toate textele (doar citește, nu schimbă nimic). */
function BackupBox() {
  return (
    <section
      className="mt-14 rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 p-5 sm:p-7"
      aria-labelledby="copie-titlu"
    >
      <h2 id="copie-titlu" className="flex items-center gap-3 font-serif text-2xl font-bold">
        <ShieldCheck className="size-6 text-emerald-700" aria-hidden />
        Copie de siguranță
      </h2>
      <p className="mt-2 text-lg text-ink-soft">
        Descărcați pe calculator o copie a tuturor textelor, din toate etapele. Descărcarea nu schimbă nimic pe site.
        Vă recomandăm să o faceți din când în când, de exemplu o dată pe lună, și înainte de schimbări mari.
      </p>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div>
          <a href="/api/administrare/copie-de-siguranta?format=html" className={cn(buttonClass("primary", "lg"), "w-full")}>
            <Download className="size-5" aria-hidden />
            Descarcă textele, de citit
          </a>
          <p className="mt-2 text-base text-ink-soft">
            Un fișier care se deschide în browser sau în Word. Conține titlul, autorul și textul fiecărui document.
          </p>
        </div>
        <div>
          <a href="/api/administrare/copie-de-siguranta?format=json" className={cn(buttonClass("secondary", "lg"), "w-full")}>
            <Download className="size-5" aria-hidden />
            Descarcă copia completă
          </a>
          <p className="mt-2 text-base text-ink-soft">
            Copia tehnică, cu tot ce trebuie ca site-ul să poată fi refăcut: texte, versiuni, istoric, categorii și
            conturi (fără parole). Păstrați-o într-un loc sigur.
          </p>
        </div>
      </div>
    </section>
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
