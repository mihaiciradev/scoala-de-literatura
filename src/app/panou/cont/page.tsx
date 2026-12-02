import { requireUser } from "@/lib/auth";
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from "@/lib/labels";
import { AccountForms } from "@/components/account-forms";
import { Card, HelpBox, PageTitle } from "@/components/ui";

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <div className="max-w-3xl space-y-6">
      <PageTitle title="Contul meu" subtitle="Aici vă puteți schimba numele și parola." />
      <Card>
        <dl className="grid gap-3 text-lg sm:grid-cols-[160px_1fr]">
          <dt className="font-semibold text-muted">Nume</dt>
          <dd>{user.name}</dd>
          <dt className="font-semibold text-muted">Email</dt>
          <dd className="break-all">{user.email}</dd>
          <dt className="font-semibold text-muted">Rol</dt>
          <dd>
            <strong>{ROLE_LABELS[user.role]}</strong>
            <span className="block text-base text-ink-soft">{ROLE_DESCRIPTIONS[user.role]}</span>
          </dd>
        </dl>
      </Card>
      <HelpBox title="Bine de știut">
        <p>
          Rolul poate fi schimbat doar de un administrator. Dacă ați primit o parolă temporară de la administrator,
          vă recomandăm să o schimbați mai jos cu una pe care o rețineți ușor.
        </p>
      </HelpBox>
      <AccountForms name={user.name} />
    </div>
  );
}
