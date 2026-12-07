import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Home, Search } from "lucide-react";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Pagina nu a fost găsită",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-serif text-7xl font-bold italic text-accent/80">404</p>
      <h1 className="mt-4 font-serif text-3xl font-bold sm:text-4xl">Pagina nu a fost găsită</h1>
      <p className="mt-4 text-xl leading-relaxed text-ink-soft">
        Pagina pe care o căutați nu există sau a fost mutată. Poate textul a fost retras de pe site sau adresa a fost
        scrisă greșit.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/" size="lg">
          <Home className="size-5" aria-hidden />
          Mergi la prima pagină
        </ButtonLink>
        <ButtonLink href="/cautare" variant="secondary" size="lg">
          <Search className="size-5" aria-hidden />
          Caută un text
        </ButtonLink>
      </div>
      <Link href="/texte" className="mt-6 inline-flex items-center gap-2 text-lg font-semibold text-accent hover:underline">
        Vezi toate textele publicate
        <ArrowRight className="size-5" aria-hidden />
      </Link>
    </div>
  );
}
