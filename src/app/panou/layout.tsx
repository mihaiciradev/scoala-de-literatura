import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentUser, getShellUser } from "@/lib/auth";
import { getWritingIdentity } from "@/lib/profiles";
import { ProfileSwitcher } from "@/components/profile-switcher";
import { ROLE_LABELS } from "@/lib/labels";
import { logout } from "@/app/actions/auth";
import { PanelNav } from "@/components/panel-nav";
import { DomainExpiryWarning } from "@/components/domain-expiry-warning";
import { Avatar, Button } from "@/components/ui";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Panoul meu", robots: { index: false } };

/**
 * Structura panoului este statică; doar zonele care depind de utilizator
 * (numele din antet și meniul pe roluri) se încarcă separat.
 * Fiecare pagină din panou își verifică singură autentificarea (requireUser).
 */
export default function PanelLayout({ children }: LayoutProps<"/panou">) {
  return (
    <div className="flex min-h-screen flex-col text-lg">
      {/*
        Pe ecranele mari, antetul și bara cu numele de autor stau împreună sus.
        Pe telefon antetul pleacă la derulare și rămâne lipită sus doar bara subțire cu numele de autor,
        ca tastatura și textul să aibă loc (pe telefon, acest înveliș dispare: „contents”).
      */}
      <div className="z-40 max-sm:contents sm:sticky sm:top-0">
      <header className="border-b border-line bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:py-3">
          <Link href="/" className="min-w-0" aria-label="Școala de Literatură, prima pagină a site-ului">
            <Logo subtitle="Panoul redacției" />
          </Link>
          <Suspense fallback={<div className="h-12 w-40 sm:w-72" />}>
            <HeaderUser />
          </Suspense>
        </div>
      </header>
      <Suspense fallback={null}>
        <WritingAs />
      </Suspense>
      </div>
      <Suspense fallback={null}>
        <DomainExpiryWarning />
      </Suspense>
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-4 px-4 py-4 sm:gap-6 sm:py-6 lg:grid-cols-[280px_1fr] lg:gap-10 lg:py-8">
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:pb-6 lg:[body:has([data-writing-as])_&]:top-36 lg:[body:has([data-writing-as])_&]:max-h-[calc(100vh-10rem)]">
          <Suspense fallback={<NavPlaceholder />}>
            <RoleNav />
          </Suspense>
        </aside>
        <main className="min-w-0 pb-16">{children}</main>
      </div>
    </div>
  );
}

async function HeaderUser() {
  const user = await getShellUser();
  if (!user) redirect("/autentificare");
  return (
    <div className="flex items-center gap-3">
      <Link
        href="/panou/cont"
        className="flex items-center gap-3 rounded-xl px-2 py-1 transition-colors hover:bg-paper"
        title="Contul meu"
      >
        <Avatar name={user.name} />
        <span className="hidden text-base leading-tight md:block">
          <strong className="block">{user.name}</strong>
          <span className="text-muted">{ROLE_LABELS[user.role]}</span>
        </span>
      </Link>
      <form action={logout}>
        <Button variant="secondary" type="submit" className="px-4">
          <LogOut className="size-5" aria-hidden />
          <span className="hidden sm:inline">Ieșire din cont</span>
          <span className="sm:hidden">Ieșire</span>
        </Button>
      </form>
    </div>
  );
}


/** Bara cu numele sub care scrie acum utilizatorul (doar la conturile cu subprofiluri). Mereu proaspătă. */
async function WritingAs() {
  const user = await getCurrentUser();
  if (!user) return null;
  const identity = await getWritingIdentity(user.id);
  if (!identity?.subprofiles.length) return null;
  return <ProfileSwitcher identity={identity} />;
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
        <div key={i} className="h-14 animate-pulse rounded-xl bg-paper-dark" />
      ))}
    </div>
  );
}
