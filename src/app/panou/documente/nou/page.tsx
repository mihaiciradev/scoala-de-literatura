import { UserPen } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getWritingIdentity } from "@/lib/profiles";
import { getCategoryOptions } from "@/lib/queries";
import { NewDocumentForm } from "@/components/new-document-form";
import { Card, PageTitle } from "@/components/ui";

export default async function NewDocumentPage() {
  const user = await requireUser();
  const [categories, identity] = await Promise.all([getCategoryOptions(), getWritingIdentity(user.id)]);

  return (
    <div className="max-w-5xl">
      <PageTitle
        eyebrow="Text nou"
        title="Scrie un document nou"
        subtitle="Doi pași simpli: titlul și categoria. Apoi ajungeți direct la pagina unde scrieți textul."
      />
      {identity?.subprofiles.length ? (
        <p className="mb-6 flex items-start gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 text-lg text-amber-950">
          <UserPen className="mt-0.5 size-6 shrink-0" aria-hidden />
          <span>
            Textul va apărea pe site cu numele <strong>{identity.active?.name ?? identity.ownName}</strong>. Dacă îl
            scrieți pentru altcineva, alegeți întâi numele lui din bara galbenă de sus („Schimbă”).
          </span>
        </p>
      ) : null}
      <Card className="p-6 sm:p-8">
        <NewDocumentForm categories={categories} />
      </Card>
    </div>
  );
}
