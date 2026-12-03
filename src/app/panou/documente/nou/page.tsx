import { requireUser } from "@/lib/auth";
import { getCategoryOptions } from "@/lib/queries";
import { NewDocumentForm } from "@/components/new-document-form";
import { Card, PageTitle } from "@/components/ui";

export default async function NewDocumentPage() {
  await requireUser(["WRITER"]);
  const categories = await getCategoryOptions();

  return (
    <div className="max-w-5xl">
      <PageTitle
        eyebrow="Text nou"
        title="Scrie un document nou"
        subtitle="Doi pași simpli: titlul și categoria. Apoi ajungeți direct la pagina unde scrieți textul."
      />
      <Card className="p-6 sm:p-8">
        <NewDocumentForm categories={categories} />
      </Card>
    </div>
  );
}
