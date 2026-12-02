import type { CurrentUser } from "@/lib/auth";
import { listDocuments } from "@/lib/panel-queries";
import { DocumentList } from "./document-list";
import { HelpBox } from "./ui";

function SectionTitle({ children, count }: { children: React.ReactNode; count?: number }) {
  return (
    <h2 className="mb-3 mt-8 flex items-center gap-3 font-serif text-2xl font-bold">
      {children}
      {typeof count === "number" ? (
        <span className="rounded-full bg-ink px-3 py-0.5 font-sans text-base font-bold text-white">{count}</span>
      ) : null}
    </h2>
  );
}

export async function WriterQueues({ user }: { user: CurrentUser }) {
  const [returned, drafts, inProgress] = await Promise.all([
    listDocuments({ authorId: user.id, status: "RETURNED" }),
    listDocuments({ authorId: user.id, status: "DRAFT" }),
    listDocuments({ authorId: user.id, status: { in: ["IN_REVIEW", "IN_LAYOUT"] } }),
  ]);
  return (
    <>
      {returned.length ? (
        <>
          <SectionTitle count={returned.length}>Returnate — au nevoie de modificări</SectionTitle>
          <p className="mb-3 text-ink-soft">
            Corectorul v-a trimis aceste documente înapoi. Citiți mesajul, faceți modificările și trimiteți-le din
            nou la corectură.
          </p>
          <DocumentList docs={returned} showAuthor={false} showNote empty="" openLabel="Deschide și modifică" />
        </>
      ) : null}

      <SectionTitle count={drafts.length}>Ciornele mele</SectionTitle>
      <DocumentList
        docs={drafts}
        showAuthor={false}
        empty="Nu aveți nicio ciornă. Apăsați „Scrie un document nou” ca să începeți."
        openLabel="Continuă scrisul"
      />

      <SectionTitle count={inProgress.length}>Trimise la redacție</SectionTitle>
      <p className="mb-3 text-ink-soft">
        Aceste documente sunt la corectură sau la tehnoredactare. Nu trebuie să faceți nimic; vă anunțăm aici dacă
        vă sunt returnate.
      </p>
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
      <HelpBox title="Ce face un corector — pas cu pas">
        <ol>
          <li>
            În lista <strong>„Așteaptă un corector”</strong> alegeți un document și apăsați <strong>„Deschide”</strong>.
          </li>
          <li>
            Apăsați butonul <strong>„Preiau documentul pentru corectură”</strong>. Astfel ceilalți corectori știu că
            vă ocupați dumneavoastră de el.
          </li>
          <li>
            Corectați textul direct în pagină și apăsați <strong>„Salvează modificările”</strong>.
          </li>
          <li>
            La final alegeți: <strong>„Trimite la tehnoredactare”</strong> (dacă textul este bun) sau{" "}
            <strong>„Trimite înapoi autorului”</strong> (dacă autorul trebuie să mai lucreze la el).
          </li>
        </ol>
      </HelpBox>

      <SectionTitle count={mine.length}>Documentele preluate de dumneavoastră</SectionTitle>
      <DocumentList
        docs={mine}
        showNote
        empty="Nu aveți niciun document preluat. Alegeți unul din lista de mai jos."
        openLabel="Continuă corectura"
      />

      <SectionTitle count={waiting.length}>Așteaptă un corector</SectionTitle>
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
      <HelpBox title="Ce face un tehnoredactor — pas cu pas">
        <ol>
          <li>
            În lista <strong>„Așteaptă un tehnoredactor”</strong> alegeți un document corectat și apăsați{" "}
            <strong>„Deschide”</strong>.
          </li>
          <li>
            Apăsați <strong>„Preiau documentul pentru tehnoredactare”</strong>.
          </li>
          <li>
            Verificați titlul, descrierea scurtă, categoria și imaginile (maxim 3; prima este imaginea principală).
            Apăsați <strong>„Salvează modificările”</strong>.
          </li>
          <li>
            Apăsați <strong>„Publică pe site”</strong>. Dacă textul mai are greșeli, îl puteți trimite înapoi la
            corectură.
          </li>
        </ol>
      </HelpBox>

      <SectionTitle count={mine.length}>Documentele preluate de dumneavoastră</SectionTitle>
      <DocumentList
        docs={mine}
        showNote
        empty="Nu aveți niciun document preluat. Alegeți unul din lista de mai jos."
        openLabel="Continuă"
      />

      <SectionTitle count={waiting.length}>Așteaptă un tehnoredactor</SectionTitle>
      <DocumentList docs={waiting} showNote empty="Nu există documente care să aștepte tehnoredactarea." />

      <SectionTitle>Publicate recent</SectionTitle>
      <DocumentList docs={published} empty="Nu a fost publicat încă niciun document." openLabel="Vezi" />
    </>
  );
}
