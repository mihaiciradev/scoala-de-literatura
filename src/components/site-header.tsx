import Link from "next/link";
import { Suspense } from "react";
import { BookOpen, LayoutDashboard, LogIn, UserPlus } from "lucide-react";
import { getShellUser } from "@/lib/auth";
import { getTopCategories } from "@/lib/queries";
import { ROLE_LABELS } from "@/lib/labels";
import { ButtonLink } from "./ui";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-white">
            <BookOpen className="size-6" aria-hidden />
          </span>
          <span className="font-serif text-2xl font-bold leading-none sm:text-3xl">Școala de Literatură</span>
        </Link>
        <Suspense fallback={<div className="h-12 w-48" />}>
          <HeaderUser />
        </Suspense>
      </div>
      <nav aria-label="Categorii" className="border-t border-line bg-paper">
        <Suspense fallback={<div className="h-12" />}>
          <CategoryNav />
        </Suspense>
      </nav>
    </header>
  );
}

async function HeaderUser() {
  const user = await getShellUser();
  if (user) {
    return (
      <div className="flex items-center gap-3">
        <span className="hidden text-right text-base leading-tight sm:block">
          <span className="block font-semibold">{user.name}</span>
          <span className="text-muted">{ROLE_LABELS[user.role]}</span>
        </span>
        <ButtonLink href="/panou">
          <LayoutDashboard className="size-5" aria-hidden />
          Panoul meu
        </ButtonLink>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ButtonLink href="/autentificare" variant="secondary">
        <LogIn className="size-5" aria-hidden />
        Intră în cont
      </ButtonLink>
      <ButtonLink href="/inregistrare">
        <UserPlus className="size-5" aria-hidden />
        Creează cont
      </ButtonLink>
    </div>
  );
}

async function CategoryNav() {
  const categories = await getTopCategories();
  return (
    <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2 text-base">
      <li>
        <Link href="/" className="block whitespace-nowrap rounded-md px-3 py-2 font-semibold hover:bg-paper-dark">
          Acasă
        </Link>
      </li>
      {categories.map((c) => (
        <li key={c.id}>
          <Link
            href={`/categorie/${c.slug}`}
            className="block whitespace-nowrap rounded-md px-3 py-2 hover:bg-paper-dark"
          >
            {c.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-base text-muted sm:flex-row sm:justify-between">
        <p>
          <span className="font-serif font-semibold text-ink">Școala de Literatură</span> — revistă de presă
          literară
        </p>
        <p className="flex gap-4">
          <Link href="/autentificare" className="hover:text-ink">
            Intră în cont
          </Link>
          <Link href="/inregistrare" className="hover:text-ink">
            Devino autor
          </Link>
        </p>
      </div>
    </footer>
  );
}
