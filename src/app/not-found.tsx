import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-serif text-6xl font-bold text-accent">404</p>
      <h1 className="mt-4 font-serif text-3xl font-bold">Pagina nu a fost găsită</h1>
      <p className="mt-3 text-lg text-ink-soft">
        Pagina pe care o căutați nu există sau a fost mutată. Poate textul a fost retras de pe site.
      </p>
      <ButtonLink href="/" className="mt-8" size="lg">
        Mergi la prima pagină
      </ButtonLink>
    </div>
  );
}
