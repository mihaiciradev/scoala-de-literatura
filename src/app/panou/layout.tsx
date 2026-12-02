import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { BookOpen, LogOut } from "lucide-react";
import { redirect } from "next/navigation";
import { getShellUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/labels";
import { logout } from "@/app/actions/auth";
import { PanelNav } from "@/components/panel-nav";
import { DomainExpiryWarning } from "@/components/domain-expiry-warning";
import { Button } from "@/components/ui";

export const metadata: Metadata = { title: "Panoul meu", robots: { index: false } };

/**
 * Structura panoului este statică; doar zonele care depind de utilizator
 * (numele din antet și meniul pe roluri) se încarcă separat.
 * Fiecare pagină din panou își verifică singură autentificarea (requireUser).
 */
export default function PanelLayout({ children }: LayoutProps<"/panou">) {
  return (
    <div className="flex min-h-screen flex-col text-lg">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/panou" className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-white">
              <BookOpen className="size-5" aria-hidden />
            </span>
            <span className="font-serif text-xl font-bold leading-tight sm:text-2xl">
              Școala de Literatură
              <span className="block font-sans text-sm font-normal text-muted">Panoul redacției</span>
            </span>
          </Link>
          <Suspense fallback={<div className="h-12 w-64" />}>
            <HeaderUser />
          </Suspense>
        </div>
      </header>
      <Suspense fallback={null}>
        <DomainExpiryWarning />
      </Suspense>
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-6 lg:grid-cols-[270px_1fr]">
        <aside className="lg:sticky lg:top-4 lg:self-start">
          <Suspense fallback={<NavPlaceholder />}>
            <RoleNav />
          </Suspense>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}

async function HeaderUser() {
  const user = await getShellUser();
  if (!user) redirect("/autentificare");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-right text-base leading-tight">
        Sunteți autentificat ca <strong>{user.name}</strong>
        <span className="block text-muted">
          Rol: <strong className="text-ink">{ROLE_LABELS[user.role]}</strong>
        </span>
      </p>
      <form action={logout}>
        <Button variant="secondary" type="submit">
          <LogOut className="size-5" aria-hidden />
          Ieșire din cont
        </Button>
      </form>
    </div>
  );
}

async function RoleNav() {
  const user = await getShellUser();
  if (!user) redirect("/autentificare");
  return <PanelNav role={user.role} />;
}

function NavPlaceholder() {
  return (
    <div className="space-y-2" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-14 animate-pulse rounded-lg bg-paper-dark" />
      ))}
    </div>
  );
}
