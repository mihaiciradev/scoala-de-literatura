import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, CheckCircle2, FilePlus2, Sparkles } from "lucide-react";
import type { CurrentUser } from "@/lib/auth";
import { listDocuments, type DocumentListItem } from "@/lib/panel-queries";
import { countLabel } from "@/lib/labels";
import { DocumentList } from "./document-list";
import { HelpBox, SectionHeading, buttonClass, cn } from "./ui";

/**
 * Chenarul „Următorul pas”: spune clar, într-o propoziție, ce este de făcut acum,
 * cu un singur buton mare care duce exact acolo.
 */
function NextStep({
  tone = "accent",
  title,
  text,
  href,
  button,
}: {
  tone?: "accent" | "calm";
  title: string;
  text: ReactNode;
  href?: string;
  button?: ReactNode;
}) {
  return (
    <section
      className={cn(
        "mb-8 flex flex-col gap-5 rounded-2xl border-2 p-6 sm:flex-row sm:items-center sm:justify-between",
        tone === "accent" ? "border-accent/30 bg-accent-soft" : "border-emerald-200 bg-emerald-50",
      )}
      aria-labelledby="pas-urmator"
    >
      <div className="flex gap-4">
        <span
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-full",
            tone === "accent" ? "bg-accent text-white" : "bg-emerald-600 text-white",
          )}
        >
          {tone === "accent" ? (
            <Sparkles className="size-6" aria-hidden />
          ) : (
            <CheckCircle2 className="size-6" aria-hidden />
          )}
        </span>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-muted">Următorul pas</p>
          <h2 id="pas-urmator" className="mt-0.5 font-serif text-2xl font-bold leading-snug">
            {title}
          </h2>
          <p className="mt-1 text-lg text-ink-soft">{text}</p>
        </div>
      </div>
      {href && button ? (
        <Link href={href} className={cn(buttonClass("primary", "lg"), "shrink-0")}>
          {button}
          <ArrowRight className="size-5" aria-hidden />
        </Link>
      ) : null}
    </section>
  );
}

const open = (d: DocumentListItem) => `/panou/documente/${d.id}`;

export async function WriterQueues({ user, intro }: { user: CurrentUser; intro?: ReactNode }) {
  const [returned, drafts, inProgress] = await Promise.all([
    listDocuments({ authorId: user.id, status: "RETURNED" }),
    listDocuments({ authorId: user.id, status: "DRAFT" }),
    listDocuments({ authorId: user.id, status: { in: ["IN_REVIEW", "IN_LAYOUT"] } }),
  ]);
  return (
    <>
      {returned[0] ? (
        <NextStep
          title={`Corectorul v-a returnat „${returned[0].title}”`}
          text="Deschideți documentul, citiți mesajul din chenarul roșu, faceți modificările și trimiteți-l din nou la corectură."
          href={open(returned[0])}
          button="Deschide documentul"
        />
      ) : drafts[0] ? (
        <NextStep
          title={`Continuați să scrieți „${drafts[0].title}”`}
          text="Ciorna vă așteaptă exact cum ați lăsat-o. Când ați terminat, apăsați „Trimite la corectură”."
          href={open(drafts[0])}
          button="Continuă scrisul"
        />
      ) : (
        <NextStep
          title="Scrieți un text nou"
          text={
            inProgress.length
              ? `Aveți ${countLabel(inProgress.length, "text", "texte")} la redacție. Între timp, puteți începe altul.`
              : "Alegeți un titlu și o categorie, apoi scrieți direct pe site."
          }
          href="/panou/documente/nou"
          button={
            <>
              <FilePlus2 className="size-5" aria-hidden />
              Scrie un document nou
            </>
          }
        />
      )}

      {intro}

      {returned.length ? (
        <>
          <SectionHeading
            count={returned.length}
            hint="Corectorul v-a trimis aceste documente înapoi. Citiți mesajul, faceți modificările și trimiteți-le din nou."
          >
            Returnate pentru modificări
          </SectionHeading>
          <DocumentList docs={returned} showAuthor={false} showNote empty="" openLabel="Deschide și modifică" />
        </>
      ) : null}

      <SectionHeading count={drafts.length} hint="Textele la care lucrați. Doar dumneavoastră le vedeți.">
        Ciornele mele
      </SectionHeading>
      <DocumentList
        docs={drafts}
        showAuthor={false}
        empty="Nu aveți nicio ciornă. Apăsați „Scrie un document nou” ca să începeți."
        openLabel="Continuă scrisul"
      />

      <SectionHeading
        count={inProgress.length}
        hint="Sunt la corectură sau la tehnoredactare. Nu trebuie să faceți nimic; dacă vă sunt returnate, apar mai sus."
      >
        Trimise la redacție
      </SectionHeading>
      <DocumentList docs={inProgress} showAuthor={false} empty="Nu aveți documente trimise în acest moment." />
    </>
  );
}

export async function CorrectorQueues({ user }: { user: CurrentUser }) {
  const [mine, waiting] = await Promise.all([
    listDocuments({ status: "IN_REVIEW", correctorId: user.id }),
    listDocuments({ status: "IN_REVIEW", correctorId: null }),
  ]);
  return (
    <>
      {mine[0] ? (
        <NextStep
          title={`Continuați corectura la „${mine[0].title}”`}
          text="L-ați preluat deja. Corectați textul (se salvează singur), apoi trimiteți-l la tehnoredactare sau înapoi autorului."
          href={open(mine[0])}
          button="Continuă corectura"
        />
      ) : waiting[0] ? (
        <NextStep
          title={`${countLabel(waiting.length, "document așteaptă", "documente așteaptă")} un corector`}
          text={`Cel mai vechi este „${waiting[waiting.length - 1].title}”. Deschideți-l și apăsați „Preiau documentul pentru corectură”.`}
          href={open(waiting[waiting.length - 1])}
          button="Deschide documentul"
        />
      ) : (
        <NextStep
          tone="calm"
          title="Nu aveți nimic de corectat acum"
          text="Când un scriitor trimite un text la corectură, îl veți vedea aici. Reveniți mai târziu."
        />
      )}

      <HelpBox title="Ce face un corector, pas cu pas">
        <ol>
          <li>
            Din lista <strong>„Așteaptă un corector”</strong> deschideți un document.
          </li>
          <li>
            Apăsați <strong>„Preiau documentul pentru corectură”</strong>. Ceilalți corectori vor ști că vă ocupați
            dumneavoastră de el.
          </li>
          <li>Corectați textul direct în pagină. Modificările se salvează singure.</li>
          <li>
            La final alegeți <strong>„Trimite la tehnoredactare”</strong> (textul este bun) sau{" "}
            <strong>„Trimite înapoi autorului”</strong> (autorul mai are de lucru).
          </li>
        </ol>
      </HelpBox>

      <SectionHeading count={mine.length} hint="Documentele pe care le corectați acum.">
        Preluate de dumneavoastră
      </SectionHeading>
      <DocumentList
        docs={mine}
        showNote
        empty="Nu aveți niciun document preluat. Alegeți unul din lista de mai jos."
        openLabel="Continuă corectura"
      />

      <SectionHeading count={waiting.length} hint="Texte trimise de scriitori, pe care nu le-a preluat încă nimeni.">
        Așteaptă un corector
      </SectionHeading>
      <DocumentList docs={waiting} empty="Nu există documente care să aștepte corectura. Reveniți mai târziu." />
    </>
  );
}

export async function TypesetterQueues({ user }: { user: CurrentUser }) {
  const [mine, waiting, published] = await Promise.all([
    listDocuments({ status: "IN_LAYOUT", typesetterId: user.id }),
    listDocuments({ status: "IN_LAYOUT", typesetterId: null }),
    listDocuments({ status: "PUBLISHED" }, 10),
  ]);
  return (
    <>
      {mine[0] ? (
        <NextStep
          title={`Pregătiți pentru publicare „${mine[0].title}”`}
          text="Verificați titlul, descrierea, categoria și imaginile, apoi apăsați „Publică pe site”."
          href={open(mine[0])}
          button="Continuă"
        />
      ) : waiting[0] ? (
        <NextStep
          title={`${countLabel(waiting.length, "document corectat așteaptă", "documente corectate așteaptă")} publicarea`}
          text={`Cel mai vechi este „${waiting[waiting.length - 1].title}”. Deschideți-l și apăsați „Preiau documentul pentru tehnoredactare”.`}
          href={open(waiting[waiting.length - 1])}
          button="Deschide documentul"
        />
      ) : (
        <NextStep
          tone="calm"
          title="Nu aveți nimic de publicat acum"
          text="Când un corector termină un text, îl veți vedea aici. Reveniți mai târziu."
        />
      )}

      <HelpBox title="Ce face un tehnoredactor, pas cu pas">
        <ol>
          <li>
            Din lista <strong>„Așteaptă un tehnoredactor”</strong> deschideți un document corectat.
          </li>
          <li>
            Apăsați <strong>„Preiau documentul pentru tehnoredactare”</strong>.
          </li>
          <li>
            Verificați titlul, descrierea scurtă, categoria și imaginile (maxim 3; prima este imaginea principală).
            Urmăriți și lista „Cum va fi găsit pe Google”.
          </li>
          <li>
            Apăsați <strong>„Publică pe site”</strong>. Dacă textul mai are greșeli, îl puteți trimite înapoi la
            corectură.
          </li>
        </ol>
      </HelpBox>

      <SectionHeading count={mine.length} hint="Documentele pe care le pregătiți acum.">
        Preluate de dumneavoastră
      </SectionHeading>
      <DocumentList
        docs={mine}
        showNote
        empty="Nu aveți niciun document preluat. Alegeți unul din lista de mai jos."
        openLabel="Continuă"
      />

      <SectionHeading count={waiting.length} hint="Texte corectate, pe care nu le-a preluat încă nimeni.">
        Așteaptă un tehnoredactor
      </SectionHeading>
      <DocumentList docs={waiting} showNote empty="Nu există documente care să aștepte tehnoredactarea." />

      <SectionHeading hint="Ultimele 10 texte apărute pe site.">Publicate recent</SectionHeading>
      <DocumentList docs={published} empty="Nu a fost publicat încă niciun document." openLabel="Vezi" />
    </>
  );
}

/**
 * Pentru corectori și tehnoredactori: textele scrise chiar de ei (ciorne, returnate, trimise),
 * sub lucrul lor obișnuit, plus butonul pentru un text nou.
 */
export async function MyTextsSection({ user }: { user: CurrentUser }) {
  const docs = await listDocuments({
    authorId: user.id,
    status: { in: ["RETURNED", "DRAFT", "IN_REVIEW", "IN_LAYOUT"] },
  });
  return (
    <>
      <SectionHeading
        count={docs.length}
        hint="Pe lângă lucrul de mai sus, puteți scrie și texte proprii. Aici apar cele care nu sunt încă publicate."
      >
        Textele scrise de dumneavoastră
      </SectionHeading>
      <DocumentList
        docs={docs}
        showAuthor={false}
        showNote
        empty="Nu aveți texte proprii în lucru. Apăsați butonul de mai jos ca să începeți unul."
      />
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href="/panou/documente/nou" className={buttonClass("primary", "lg")}>
          <FilePlus2 className="size-5" aria-hidden />
          Scrie un document nou
        </Link>
        <Link href="/panou/documente" className="inline-flex items-center gap-2 text-lg font-semibold text-accent hover:underline">
          Toate textele mele, inclusiv cele publicate
          <ArrowRight className="size-5" aria-hidden />
        </Link>
      </div>
    </>
  );
}
