import Link from "next/link";
import { Suspense } from "react";
import { LayoutDashboard, LogIn, Mail, MapPin, Menu, PenLine, Search } from "lucide-react";
import { getShellUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/labels";
import { getCategoriesWithPublished } from "@/lib/queries";
import { REVISTA, REVISTA_LINIE } from "@/lib/revista";
import { Logo } from "./logo";
import { SiteNavMobile } from "./site-nav-mobile";
import { CookieSettingsButton } from "./cookie-consent";
import { ButtonLink, buttonClass, cn } from "./ui";

const navLink =
  "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-lg font-semibold text-ink-soft transition-colors hover:bg-paper-dark hover:text-ink";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md supports-[backdrop-filter]:bg-paper/75 print:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" aria-label="Școala de Literatură, prima pagină" className="min-w-0">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <nav aria-label="Meniul principal" className="hidden items-center gap-0.5 lg:flex">
            <Link href="/texte" className={navLink}>
              Toate textele
            </Link>
            <Link href="/echipa" className={navLink}>
              Echipa
            </Link>
            <Link href="/cautare" className={navLink} aria-label="Caută un text">
              <Search className="size-5" aria-hidden />
            </Link>
            <span className="mx-2 h-8 w-px bg-line" aria-hidden />
          </nav>
          <Suspense fallback={<div className="h-12 w-24 sm:w-44" />}>
            <HeaderUser />
          </Suspense>
          <Suspense fallback={<MenuButtonPlaceholder />}>
            <SiteNavMobile />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

/** Butonul „Meniu” afișat cât timp se încarcă meniul (arată la fel, ca pagina să nu „sară”). */
function MenuButtonPlaceholder() {
  return (
    <span className="inline-flex min-h-12 items-center gap-2 rounded-lg border-2 border-ink/20 bg-white px-3 text-base font-semibold lg:hidden" aria-hidden>
      <Menu className="size-5" />
      <span className="hidden min-[400px]:inline">Meniu</span>
    </span>
  );
}

async function HeaderUser() {
  const user = await getShellUser();
  if (user) {
    return (
      <div className="flex items-center gap-3">
        <span className="hidden text-right text-base leading-tight xl:block">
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
      <ButtonLink href="/inregistrare" className="hidden px-4 xl:inline-flex">
        <PenLine className="size-5" aria-hidden />
        Scrie pentru revistă
      </ButtonLink>
    </div>
  );
}

const footerLink = "text-paper/85 hover:text-paper hover:underline";

export function SiteFooter() {
  const conducere = REVISTA.redactie.filter((r) => ["Director", "Redactor-șef"].includes(r.functie) && r.nume.length);
  const { contact, platforma } = REVISTA;
  return (
    <footer className="mt-24 bg-ink text-paper print:hidden">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_0.9fr_1.2fr]">
        <div>
          <Logo className="[&_.text-muted]:text-paper/60" />
          <p className="mt-4 text-sm font-bold uppercase tracking-[0.16em] text-paper/60">{REVISTA_LINIE}</p>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-paper/75">
            Literatură, critică literară, semiotică și traduceri. Fiecare text trece prin corectură și tehnoredactare
            înainte de publicare.
          </p>
          <dl className="mt-5 space-y-2 text-base">
            {conducere.map((r) => (
              <div key={r.functie}>
                <dt className="inline text-paper/60">{r.functie}: </dt>
                <dd className="inline font-semibold">{r.nume.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-paper/60">Citește</h2>
          <ul className="space-y-2.5 text-lg">
            <li>
              <Link href="/" className={footerLink}>
                Prima pagină
              </Link>
            </li>
            <li>
              <Link href="/texte" className={footerLink}>
                Toate textele
              </Link>
            </li>
            <li>
              <Link href="/cautare" className={footerLink}>
                Caută un text
              </Link>
            </li>
            <Suspense fallback={null}>
              <FooterCategories />
            </Suspense>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-paper/60">Revista</h2>
          <ul className="space-y-2.5 text-lg">
            <li>
              <Link href="/echipa" className={footerLink}>
                Echipa
              </Link>
            </li>
            <li>
              <Link href="/inregistrare" className={footerLink}>
                Creează un cont de autor
              </Link>
            </li>
            <li>
              <Link href="/autentificare" className={footerLink}>
                Intră în cont
              </Link>
            </li>
            <li>
              <Link href="/parola-uitata" className={footerLink}>
                Am uitat parola
              </Link>
            </li>
          </ul>
        </div>
        <address className="not-italic">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-paper/60">Adresa redacției</h2>
          <p className="flex gap-3 text-base leading-relaxed text-paper/85">
            <MapPin className="mt-1 size-5 shrink-0 text-paper/60" aria-hidden />
            <span>
              {contact.adresa}
              <br />
              {contact.localitate}, {contact.codPostal}
            </span>
          </p>
          <ul className="mt-4 space-y-2">
            {contact.emailuri.map((e) => (
              <li key={e}>
                <a href={`mailto:${e}`} className={cn(footerLink, "flex items-center gap-3 break-all text-base")}>
                  <Mail className="size-5 shrink-0 text-paper/60" aria-hidden />
                  {e}
                </a>
              </li>
            ))}
          </ul>
          <Link
            href="/inregistrare"
            className={cn(buttonClass("secondary"), "mt-6 border-paper/30 bg-transparent text-paper hover:bg-white/10")}
          >
            <PenLine className="size-5" aria-hidden />
            Trimite un text
          </Link>
        </address>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-base text-paper/60 lg:flex-row lg:flex-wrap lg:justify-between lg:gap-x-8">
          <p>© Școala de Literatură · scoala-de-literatura.ro</p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/politica-cookies" className={footerLink}>
              Politica de cookie-uri
            </Link>
            <CookieSettingsButton className={cn(footerLink, "cursor-pointer")} />
          </p>
          <p>
            Macheta revistei: {REVISTA.macheta.credit}
          </p>
          <p>
            Platformă web:{" "}
            <a href={platforma.url} target="_blank" rel="noopener noreferrer" className={cn(footerLink, "font-semibold")}>
              {platforma.nume}
            </a>{" "}
            (
            <a href={platforma.firmaUrl} target="_blank" rel="noopener noreferrer" className={footerLink}>
              {platforma.firma}
            </a>
            )
          </p>
        </div>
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
