import { requireUser } from "@/lib/auth";
import { TypesetterQueues } from "@/components/queues";
import { PageTitle } from "@/components/ui";

export default async function LayoutQueuePage() {
  const user = await requireUser(["TYPESETTER"]);
  return (
    <div>
      <PageTitle
        title="Documente de publicat"
        subtitle="Aici vedeți textele corectate, care trebuie aranjate și publicate pe site."
      />
      <TypesetterQueues user={user} />
    </div>
  );
}
