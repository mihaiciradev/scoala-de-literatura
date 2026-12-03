import Link from "next/link";
import { Suspense } from "react";
import { LayoutDashboard, LogIn, PenLine, Search } from "lucide-react";
import { getShellUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/labels";
import { getCategoriesWithPublished } from "@/lib/queries";
import { Logo } from "./logo";
import { ButtonLink, buttonClass, cn } from "./ui";

const navLink =
  "inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-lg font-semibold text-ink-soft transition-colors hover:bg-paper-dark hover:text-ink";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 print:hidden border-b border-line/80 bg-paper/90 backdrop-blur-md supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" aria-label="Școala de Literatură, prima pagină" className="min-w-0">
          <Logo />
        </Link>
        <nav aria-label="Meniul principal" className="flex items-center gap-1 sm:gap-2">
          <Link href="/texte" className={cn(navLink, "hidden md:inline-flex")}>
            Toate textele
          </Link>
          <Link href="/cautare" className={navLink} aria-label="Caută un text">
            <Search className="size-5" aria-hidden />
            <span className="hidden md:inline">Caută</span>
          </Link>
          <span className="mx-1 hidden h-8 w-px bg-line md:block" aria-hidden />
          <Suspense fallback={<div className="h-12 w-28 sm:w-56" />}>
            <HeaderUser />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}

async function HeaderUser() {
  const user = await getShellUser();
  if (user) {
    return (
      <div className="flex items-center gap-3">
        <span className="hidden text-right text-base leading-tight lg:block">
          <span className="block font-semibold">{user.name}</span>
          <span className="text-muted">{ROLE_LABELS[user.role]}</span>
        </span>
        <ButtonLink href="/panou" className="px-4">
          <LayoutDashboard className="size-5" aria-hidden />
          <span className="hidden sm:inline">Panoul meu</span>
          <span className="sm:hidden">Panou</span>
        </ButtonLink>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <ButtonLink href="/autentificare" variant="secondary" className="px-4">
        <LogIn className="size-5" aria-hidden />
        <span className="hidden sm:inline">Intră în cont</span>
        <span className="sm:hidden">Intră</span>
      </ButtonLink>
      <ButtonLink href="/inregistrare" className="hidden px-4 lg:inline-flex">
        <PenLine className="size-5" aria-hidden />
        Scrie pentru revistă
      </ButtonLink>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-paper print:hidden">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo subtitle="Revistă de presă literară" className="[&_.text-muted]:text-paper/60" />
          <p className="mt-5 max-w-sm text-base leading-relaxed text-paper/75">
            Editoriale, cronici, recenzii, eseuri, note de lectură, proză scurtă, poezie, interviuri și evocări.
            Fiecare text trece prin corectură și tehnoredactare înainte de publicare.
          </p>
          <Link
            href="/inregistrare"
            className={cn(buttonClass("secondary"), "mt-6 border-paper/30 bg-transparent text-paper hover:bg-white/10")}
          >
            <PenLine className="size-5" aria-hidden />
            Trimite un text
          </Link>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-paper/60">Citește</h2>
          <ul className="space-y-2.5 text-lg">
            <li>
              <Link href="/" className="hover:underline">
                Prima pagină
              </Link>
            </li>
            <li>
              <Link href="/texte" className="hover:underline">
                Toate textele
              </Link>
            </li>
            <li>
              <Link href="/cautare" className="hover:underline">
                Caută un text
              </Link>
            </li>
            <Suspense fallback={null}>
              <FooterCategories />
            </Suspense>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-paper/60">Pentru autori</h2>
          <ul className="space-y-2.5 text-lg">
            <li>
              <Link href="/inregistrare" className="hover:underline">
                Creează un cont de autor
              </Link>
            </li>
            <li>
              <Link href="/autentificare" className="hover:underline">
                Intră în cont
              </Link>
            </li>
            <li>
              <Link href="/parola-uitata" className="hover:underline">
                Am uitat parola
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-paper/60">
          © Școala de Literatură · scoala-de-literatura.ro
        </p>
      </div>
    </footer>
  );
}

async function FooterCategories() {
  const categories = await getCategoriesWithPublished();
  return categories.slice(0, 6).map((c) => (
    <li key={c.id}>
      <Link href={`/categorie/${c.slug}`} className="text-paper/80 hover:text-paper hover:underline">
        {c.name}
      </Link>
    </li>
  ));
}
