import { requireUser } from "@/lib/auth";
import { getCategoryOptions } from "@/lib/queries";
import { NewDocumentForm } from "@/components/new-document-form";
import { Card, HelpBox, PageTitle } from "@/components/ui";

export default async function NewDocumentPage() {
  await requireUser(["WRITER"]);
  const categories = await getCategoryOptions();

  return (
    <div className="max-w-3xl">
      <PageTitle title="Scrie un document nou" subtitle="Primul pas: alegeți titlul și categoria." />
      <HelpBox title="Cum începeți">
        <ol>
          <li>Scrieți titlul documentului. Îl puteți schimba oricând mai târziu.</li>
          <li>
            Alegeți categoria potrivită (de exemplu <em>Poezie</em>, <em>Recenzie</em> sau <em>Eseu</em>). Dacă nu
            sunteți sigur, alegeți <em>Altele</em>.
          </li>
          <li>
            Apăsați <strong>„Creează documentul și începe să scrii”</strong>. Veți ajunge pe pagina unde scrieți
            textul.
          </li>
        </ol>
      </HelpBox>
      <Card className="mt-6 p-6">
        <NewDocumentForm categories={categories} />
      </Card>
    </div>
  );
}
