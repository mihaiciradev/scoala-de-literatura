import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BookOpenCheck,
  Check,
  Eye,
  Globe,
  Layers,
  PenLine,
  RotateCcw,
} from "lucide-react";
import { ButtonLink, StatusBadge, cn } from "@/components/ui";
import { STATUS_EXPLANATIONS } from "@/lib/labels";
import { getCurrentUser } from "@/lib/auth";
import type { DocumentStatus } from "@/generated/prisma/enums";

/**
 * Ghid intern al redacției: se vede doar cu cont de corector, tehnoredactor sau administrator.
 * Vizitatorii și scriitorii primesc „Pagina nu a fost găsită”; Google nu o indexează.
 */
async function canSeeGuide() {
  const user = await getCurrentUser();
  return !!user && user.role !== "WRITER";
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    // Cine nu are acces nu află nici măcar titlul paginii.
    title: (await canSeeGuide()) ? "Cum funcționează" : "Pagina nu a fost găsită",
    robots: { index: false, follow: false },
  };
}

const STEPS = [
  {
    icon: PenLine,
    who: "Scriitorul",
    title: "Scrie textul",
    text: "Își face cont, scrie textul direct pe site, alege categoria și adaugă până la 3 imagini. Când a terminat, îl trimite la corectură.",
  },
  {
    icon: BookOpenCheck,
    who: "Corectorul",
    title: "Corectează",
    text: "Preia textul, îl citește cu atenție și corectează greșelile. Apoi îl trimite mai departe sau înapoi autorului, cu un mesaj.",
  },
  {
    icon: Layers,
    who: "Tehnoredactorul",
    title: "Pregătește",
    text: "Verifică titlul, descrierea, categoria și imaginile, ca textul să arate bine pe site și să fie găsit ușor pe Google.",
  },
  {
    icon: Globe,
    who: "Cititorii",
    title: "Citesc textul",
    text: "Textul apare pe site. Oricine îl poate citi, căuta și trimite mai departe, fără să aibă cont.",
  },
];

const ROLES = [
  {
    icon: PenLine,
    name: "Scriitor",
    text: "Oricine își creează un cont devine Scriitor. Scrie texte și le trimite redacției.",
    how: "Contul se face gratuit, din butonul „Creează cont”.",
  },
  {
    icon: BookOpenCheck,
    name: "Corector",
    text: "Membru al redacției. Citește textele primite, corectează greșelile și hotărăște dacă textul merge mai departe. Poate scrie și texte proprii.",
    how: "Rolul se primește de la redacție, după crearea contului.",
  },
  {
    icon: Layers,
    name: "Tehnoredactor",
    text: "Membru al redacției. Face ultimele aranjări (titlu, descriere, imagini) și publică textul pe site. Poate scrie și texte proprii.",
    how: "Rolul se primește de la redacție, după crearea contului.",
  },
  {
    icon: Eye,
    name: "Cititor",
    text: "Orice vizitator al site-ului. Citește textele publicate, caută după autor sau titlu și le distribuie.",
    how: "Nu are nevoie de cont.",
  },
];

type Cell = boolean | string;
type Row = { action: string; scriitor: Cell; corector: Cell; tehnoredactor: Cell; cititor: Cell };

/** Cine poate face fiecare acțiune. `true` = da; un text = da, cu o condiție. */
const ROWS: Row[] = [
  { action: "Citește textele publicate pe site", scriitor: true, corector: true, tehnoredactor: true, cititor: true },
  { action: "Scrie un text nou", scriitor: true, corector: true, tehnoredactor: true, cititor: false },
  {
    action: "Modifică titlul, descrierea, categoria și textul",
    scriitor: "cât timp textul este la el",
    corector: "după ce preia textul",
    tehnoredactor: "după ce preia textul",
    cititor: false,
  },
  {
    action: "Adaugă sau schimbă imaginile (cel mult 3)",
    scriitor: "cât timp textul este la el",
    corector: "după ce preia textul",
    tehnoredactor: "după ce preia textul",
    cititor: false,
  },
  {
    action: "Trimite textul la corectură",
    scriitor: true,
    corector: "doar textele proprii",
    tehnoredactor: "doar textele proprii",
    cititor: false,
  },
  {
    action: "Retrage textul de la corectură",
    scriitor: "cât timp nu l-a preluat niciun corector",
    corector: "textele proprii, cât timp nu le-a preluat alt corector",
    tehnoredactor: "textele proprii, cât timp nu le-a preluat niciun corector",
    cititor: false,
  },
  { action: "Preia un text pentru corectură", scriitor: false, corector: true, tehnoredactor: false, cititor: false },
  {
    action: "Trimite textul înapoi autorului, cu un mesaj",
    scriitor: false,
    corector: true,
    tehnoredactor: false,
    cititor: false,
  },
  { action: "Trimite textul la tehnoredactare", scriitor: false, corector: true, tehnoredactor: false, cititor: false },
  {
    action: "Preia un text pentru tehnoredactare",
    scriitor: false,
    corector: false,
    tehnoredactor: true,
    cititor: false,
  },
  {
    action: "Trimite textul înapoi la corectură, cu un mesaj",
    scriitor: false,
    corector: false,
    tehnoredactor: true,
    cititor: false,
  },
  { action: "Publică textul pe site", scriitor: false, corector: false, tehnoredactor: true, cititor: false },
  {
    action: "Retrage un text de pe site (pentru corecturi)",
    scriitor: false,
    corector: false,
    tehnoredactor: true,
    cititor: false,
  },
  {
    action: "Șterge un text",
    scriitor: "doar ciornele proprii",
    corector: "doar ciornele proprii",
    tehnoredactor: "doar ciornele proprii",
    cititor: false,
  },
];

const COLUMNS: { key: keyof Omit<Row, "action">; label: string }[] = [
  { key: "scriitor", label: "Scriitor" },
  { key: "corector", label: "Corector" },
  { key: "tehnoredactor", label: "Tehnoredactor" },
  { key: "cititor", label: "Cititor" },
];

const STATUSES: DocumentStatus[] = ["DRAFT", "IN_REVIEW", "RETURNED", "IN_LAYOUT", "PUBLISHED"];

const FAQ = [
  {
    q: "Cum devin autor al revistei?",
    a: "Apăsați „Creează cont”, scrieți numele, adresa de email și o parolă. Contul este gratuit și puteți începe să scrieți imediat.",
  },
  {
    q: "Pot modifica textul după ce l-am trimis?",
    a: "Cât timp niciun corector nu l-a preluat, îl puteți retrage și modifica. După aceea, textul este la redacție; dacă trebuie schimbat ceva, corectorul vi-l trimite înapoi cu un mesaj.",
  },
  {
    q: "Ce se întâmplă dacă textul îmi este returnat?",
    a: "Îl vedeți pe pagina de start din panoul dumneavoastră, cu mesajul corectorului într-un chenar roșu. Faceți modificările și îl trimiteți din nou la corectură.",
  },
  {
    q: "Se pierde ce am scris dacă închid pagina?",
    a: "Nu. Textul se salvează singur la câteva secunde după ce vă opriți din scris.",
  },
  {
    q: "Mi-am uitat parola. Ce fac?",
    a: "Site-ul nu trimite emailuri, așa că parola nouă o primiți de la redacție. Scrieți-ne la una dintre adresele din pagina „Echipa”.",
  },
];

export default function HowItWorksPage() {
  // Accesul depinde de cine e autentificat, deci se verifică în timpul cererii, sub Suspense.
  return (
    <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
      <HowItWorksGuide />
    </Suspense>
  );
}

async function HowItWorksGuide() {
  if (!(await canSeeGuide())) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">

      <header className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Ghid</p>
        <h1 className="mt-3 font-serif text-4xl font-bold sm:text-5xl">Cum funcționează</h1>
        <p className="mt-4 text-xl leading-relaxed text-ink-soft">
          Școala de Literatură este o revistă și, în același timp, locul unde lucrează redacția. Fiecare text trece
          prin mâinile mai multor oameni înainte să ajungă la cititori. Iată drumul lui, pas cu pas.
        </p>
      </header>

      {/* 1. Drumul unui text */}
      <section className="mt-14" aria-labelledby="drum-titlu">
        <h2 id="drum-titlu" className="mb-6 font-serif text-3xl font-bold">
          Drumul unui text
        </h2>
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative rounded-3xl border border-line bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <s.icon className="size-6" aria-hidden />
                  <span className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
                    {i + 1}
                  </span>
                </span>
                <span className="text-sm font-bold uppercase tracking-[0.14em] text-muted">{s.who}</span>
              </div>
              <h3 className="mt-4 font-serif text-2xl font-bold">{s.title}</h3>
              <p className="mt-2 text-lg leading-relaxed text-ink-soft">{s.text}</p>
              {i < STEPS.length - 1 ? (
                <ArrowRight
                  className="absolute -right-3.5 top-1/2 z-10 hidden size-7 -translate-y-1/2 rounded-full bg-paper p-1 text-accent lg:block"
                  aria-hidden
                />
              ) : null}
            </li>
          ))}
        </ol>
        <p className="mt-5 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-lg text-amber-950">
          <RotateCcw className="mt-1 size-5 shrink-0" aria-hidden />
          <span>
            <strong>Textul se poate și întoarce.</strong> Dacă autorul mai are de lucru, corectorul i-l trimite înapoi
            cu un mesaj. La fel, tehnoredactorul îl poate trimite înapoi la corectură. Nimic nu se pierde: fiecare pas
            rămâne scris în istoricul textului.
          </span>
        </p>
      </section>

      {/* 2. Cine este cine */}
      <section className="mt-16" aria-labelledby="roluri-titlu">
        <h2 id="roluri-titlu" className="mb-6 font-serif text-3xl font-bold">
          Cine este cine
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ROLES.map((r) => (
            <article key={r.name} className="flex flex-col rounded-3xl border border-line bg-white p-6 shadow-sm">
              <span className="flex size-12 items-center justify-center rounded-xl bg-ink text-paper">
                <r.icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 font-serif text-2xl font-bold">{r.name}</h3>
              <p className="mt-2 flex-1 text-lg leading-relaxed text-ink-soft">{r.text}</p>
              <p className="mt-4 rounded-xl bg-paper px-4 py-3 text-base text-ink-soft">{r.how}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Tabelul: cine ce poate face */}
      <section className="mt-16" aria-labelledby="tabel-titlu">
        <h2 id="tabel-titlu" className="font-serif text-3xl font-bold">
          Cine ce poate face
        </h2>
        <p className="mb-6 mt-2 text-lg text-ink-soft">
          Fiecare rând este o acțiune. Bifa verde arată cine o poate face; unde scrie ceva sub bifă, acțiunea se poate
          face doar în acea situație.
        </p>
        <p className="mb-3 text-base text-muted md:hidden">Glisați tabelul spre stânga ca să vedeți toate coloanele.</p>
        <div className="overflow-x-auto rounded-3xl border border-line bg-white shadow-sm">
          <table className="w-full min-w-[44rem] border-collapse text-left">
            <caption className="sr-only">Acțiunile pe care le poate face fiecare tip de utilizator</caption>
            <thead>
              <tr className="bg-ink text-paper">
                <th scope="col" className="sticky left-0 z-10 bg-ink px-5 py-4 text-base font-bold">
                  Acțiunea
                </th>
                {COLUMNS.map((c) => (
                  <th key={c.key} scope="col" className="w-36 px-3 py-4 text-center text-base font-bold">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row, i) => (
                <tr key={row.action} className={cn("border-t border-line", i % 2 === 1 && "bg-paper/60")}>
                  <th
                    scope="row"
                    className={cn(
                      "sticky left-0 z-10 px-5 py-4 text-lg font-semibold leading-snug",
                      i % 2 === 1 ? "bg-[#fcfaf7]" : "bg-white",
                    )}
                  >
                    {row.action}
                  </th>
                  {COLUMNS.map((c) => (
                    <td key={c.key} className="px-3 py-4 text-center align-middle">
                      <TableCell value={row[c.key]} role={c.label} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Stările unui document */}
      <section className="mt-16" aria-labelledby="stari-titlu">
        <h2 id="stari-titlu" className="font-serif text-3xl font-bold">
          Ce înseamnă etichetele colorate
        </h2>
        <p className="mb-6 mt-2 text-lg text-ink-soft">
          În panoul fiecăruia, lângă fiecare text apare o etichetă care arată unde se află textul acum.
        </p>
        <ul className="divide-y divide-line rounded-3xl border border-line bg-white shadow-sm">
          {STATUSES.map((s) => (
            <li key={s} className="flex flex-col gap-2 px-6 py-5 sm:flex-row sm:items-center sm:gap-6">
              <StatusBadge status={s} className="w-fit shrink-0 text-base sm:w-48 sm:justify-center" />
              <span className="text-lg">{STATUS_EXPLANATIONS[s]}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Întrebări */}
      <section className="mt-16" aria-labelledby="intrebari-titlu">
        <h2 id="intrebari-titlu" className="mb-6 font-serif text-3xl font-bold">
          Întrebări frecvente
        </h2>
        <div className="space-y-3">
          {FAQ.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-line bg-white shadow-sm open:shadow-md">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-xl font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-paper text-2xl leading-none text-accent transition-transform group-open:rotate-45"
                  aria-hidden
                >
                  +
                </span>
              </summary>
              <p className="px-6 pb-6 text-lg leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 6. Îndemn */}
      <section className="mt-16 flex flex-col items-start gap-6 rounded-3xl bg-ink p-8 text-paper sm:p-12 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-serif text-3xl font-bold">Aveți și dumneavoastră un text pentru revistă?</h2>
          <p className="mt-2 text-lg text-paper/80">Îl puteți scrie din panou, ca orice autor.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/panou/documente/nou" size="lg" className="border-paper bg-paper text-ink hover:bg-white">
            <PenLine className="size-5" aria-hidden />
            Scrie un document nou
          </ButtonLink>
          <Link
            href="/echipa"
            className="inline-flex min-h-14 items-center gap-2 rounded-lg px-4 text-lg font-semibold text-paper hover:underline"
          >
            Cunoașteți echipa
            <ArrowRight className="size-5" aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  );
}

function TableCell({ value, role }: { value: Cell; role: string }) {
  if (value === false) {
    return (
      <span className="text-base text-muted/60">
        <span aria-hidden>nu</span>
        <span className="sr-only">{role}: nu</span>
      </span>
    );
  }
  return (
    <span className="inline-flex flex-col items-center gap-1">
      <span className="flex size-8 items-center justify-center rounded-full bg-emerald-600 text-white">
        <Check className="size-5" aria-hidden />
      </span>
      <span className="sr-only">{role}: da</span>
      {typeof value === "string" ? <span className="text-sm leading-tight text-ink-soft">{value}</span> : null}
    </span>
  );
}
