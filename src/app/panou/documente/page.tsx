import { FilePlus2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listDocuments } from "@/lib/panel-queries";
import { DocumentList } from "@/components/document-list";
import { ButtonLink, HelpBox, PageTitle } from "@/components/ui";

export default async function MyDocumentsPage() {
  const user = await requireUser(["WRITER"]);
  const docs = await listDocuments({ authorId: user.id }, 500);

  return (
    <div>
      <PageTitle title="Documentele mele" subtitle="Toate textele scrise de dumneavoastră, de la cel mai nou." />
      <HelpBox>
        <ul>
          <li>
            Apăsați <strong>„Deschide”</strong> ca să citiți sau să modificați un document.
          </li>
          <li>
            Eticheta colorată arată unde se află documentul: <strong>Ciornă</strong> (la dumneavoastră),{" "}
            <strong>La corectură</strong>, <strong>Returnat autorului</strong> (trebuie să-l modificați),{" "}
            <strong>La tehnoredactare</strong> sau <strong>Publicat</strong>.
          </li>
          <li>Puteți modifica doar documentele care sunt Ciornă sau Returnate.</li>
        </ul>
      </HelpBox>
      <div className="my-6">
        <ButtonLink href="/panou/documente/nou" size="lg">
          <FilePlus2 className="size-6" aria-hidden />
          Scrie un document nou
        </ButtonLink>
      </div>
      <DocumentList
        docs={docs}
        showAuthor={false}
        showNote
        empty="Nu ați scris încă niciun document. Apăsați butonul de mai sus ca să începeți."
      />
    </div>
  );
}
