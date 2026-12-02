import { requireUser } from "@/lib/auth";
import { CorrectorQueues } from "@/components/queues";
import { PageTitle } from "@/components/ui";

export default async function CorrectionPage() {
  const user = await requireUser(["CORRECTOR"]);
  return (
    <div>
      <PageTitle
        title="Documente de corectat"
        subtitle="Aici vedeți textele trimise de scriitori, care au nevoie de corectură."
      />
      <CorrectorQueues user={user} />
    </div>
  );
}
