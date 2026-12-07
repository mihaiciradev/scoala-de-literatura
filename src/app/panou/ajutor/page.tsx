import { requireUser } from "@/lib/auth";
import { ROLE_LABELS, STATUS_EXPLANATIONS, STATUS_LABELS } from "@/lib/labels";
import { Card, PageTitle, StatusBadge } from "@/components/ui";
import type { DocumentStatus, Role } from "@/generated/prisma/enums";

const GUIDES: Record<Role, { title: string; steps: string[] }> = {
  WRITER: {
    title: "Cum scrieți și trimiteți un document",
    steps: [
      "În meniul din stânga apăsați „Scrie un document nou”.",
      "Scrieți titlul, apăsați pe categoria potrivită și apoi pe „Creează și începe să scrii”.",
      "Scrieți textul în căsuțele mari. Deasupra fiecărei căsuțe alegeți dacă este Text normal, Titlu sau Subtitlu.",
      "Pentru un paragraf nou sau o strofă nouă, apăsați „Adaugă text normal”. Pentru un vers nou, apăsați Enter. Puteți lipi și un text întreg din Word.",
      "Dacă vreți, adăugați până la 3 imagini. Prima este imaginea principală.",
      "Nu trebuie să salvați: textul se salvează singur la câteva secunde după ce vă opriți din scris.",
      "Când ați terminat, apăsați „Trimite la corectură”. Un corector îl va citi.",
      "Dacă documentul vă este returnat, îl veți vedea pe pagina de start, cu mesajul corectorului în chenar roșu.",
    ],
  },
  CORRECTOR: {
    title: "Cum corectați un document",
    steps: [
      "În meniul din stânga apăsați „Documente de corectat”.",
      "În lista „Așteaptă un corector” apăsați „Deschide” pe documentul ales.",
      "Apăsați „Preiau documentul pentru corectură”. De acum documentul este al dumneavoastră.",
      "Corectați textul direct în căsuțe. Modificările se salvează singure.",
      "Puteți apăsa „Cum va arăta pe site” ca să vedeți textul așa cum îl vor citi cititorii.",
      "Dacă textul este bun: apăsați „Trimite la tehnoredactare”.",
      "Dacă autorul trebuie să mai lucreze: apăsați „Trimite înapoi autorului” și scrieți-i ce să modifice.",
      "Dacă nu mai puteți lucra la el: apăsați „Renunț la acest document” și îl va prelua alt corector.",
    ],
  },
  TYPESETTER: {
    title: "Cum pregătiți și publicați un document",
    steps: [
      "În meniul din stânga apăsați „Documente de publicat”.",
      "În lista „Așteaptă un tehnoredactor” apăsați „Deschide” pe documentul ales.",
      "Apăsați „Preiau documentul pentru tehnoredactare”.",
      "Verificați titlul, descrierea scurtă și categoria. Aranjați imaginile: prima este imaginea principală.",
      "Apăsați „Cum va arăta pe site” ca să verificați rezultatul. Urmăriți și lista „Cum va fi găsit pe Google”.",
      "Apăsați „Publică pe site”. Documentul apare imediat pe site.",
      "Dacă textul mai are greșeli, apăsați „Trimite înapoi la corectură” și scrieți ce trebuie verificat.",
      "Un document publicat poate fi retras cu „Retrage de pe site”, modificat și publicat din nou.",
    ],
  },
  ADMIN: {
    title: "Ce face administratorul",
    steps: [
      "Pe pagina de start vedeți câte documente sunt în fiecare etapă și ce s-a întâmplat recent.",
      "„Toate documentele” arată fiecare document. Îl puteți deschide și puteți face orice acțiune asupra lui.",
      "„Utilizatori”: schimbați rolul unei persoane (alegeți rolul nou și apăsați „Salvează rolul”).",
      "Dacă cineva și-a uitat parola: în „Utilizatori” apăsați „Setează o parolă nouă” și comunicați-i parola afișată.",
      "„Categorii”: adăugați, redenumiți, ordonați sau ștergeți categorii și subcategorii.",
    ],
  },
};

const STATUSES: DocumentStatus[] = ["DRAFT", "IN_REVIEW", "RETURNED", "IN_LAYOUT", "PUBLISHED"];

export default async function HelpPage() {
  const user = await requireUser();
  const roles: Role[] =
    user.role === "ADMIN"
      ? ["ADMIN", "WRITER", "CORRECTOR", "TYPESETTER"]
      : user.role === "WRITER"
        ? ["WRITER"]
        : [user.role, "WRITER"];

  return (
    <div className="max-w-4xl space-y-8">
      <PageTitle title="Ajutor" subtitle="Explicații pas cu pas pentru tot ce puteți face pe platformă." />

      {roles.map((r) => (
        <Card key={r} className="p-6">
          <p className="text-sm font-bold uppercase tracking-wider text-accent">Pentru {ROLE_LABELS[r]}</p>
          <h2 className="mb-4 mt-1 font-serif text-2xl font-bold">{GUIDES[r].title}</h2>
          <ol className="space-y-3">
            {GUIDES[r].steps.map((s, i) => (
              <li key={i} className="flex gap-4 text-lg">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-white">
                  {i + 1}
                </span>
                <span className="pt-1">{s}</span>
              </li>
            ))}
          </ol>
        </Card>
      ))}

      <Card className="p-6">
        <h2 className="mb-2 font-serif text-2xl font-bold">Drumul unui document</h2>
        <p className="mb-4 text-lg text-ink-soft">
          Scriitor → Corector → Tehnoredactor → Site. Eticheta colorată arată unde se află un document:
        </p>
        <ul className="space-y-3">
          {STATUSES.map((s) => (
            <li key={s} className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-4">
              <StatusBadge status={s} className="w-fit" />
              <span className="text-lg">
                <span className="sr-only">{STATUS_LABELS[s]}: </span>
                {STATUS_EXPLANATIONS[s]}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-6 text-lg">
        <h2 className="mb-2 font-serif text-2xl font-bold">Probleme frecvente</h2>
        <dl className="space-y-4">
          <div>
            <dt className="font-bold">Am uitat parola.</dt>
            <dd>Luați legătura cu administratorul. El vă poate da o parolă nouă.</dd>
          </div>
          <div>
            <dt className="font-bold">Nu pot modifica textul.</dt>
            <dd>
              Textul poate fi modificat doar de persoana la care se află documentul în acel moment. Citiți rubrica
              „Ce înseamnă pentru dumneavoastră” de sub cei 4 pași, în pagina documentului.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Am închis pagina. S-a pierdut textul?</dt>
            <dd>
              Nu. Textul se salvează singur la câteva secunde după ce vă opriți din scris. În dreapta (sau jos, pe
              ecrane mici) scrie „Salvat la ora…”. Dacă vreți să fiți siguri, apăsați „Salvează acum” sau Ctrl + S.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Textul apare prea mic pe ecran.</dt>
            <dd>Țineți apăsată tasta Ctrl și apăsați tasta + ca să măriți pagina. Ctrl și 0 o readuce la normal.</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
