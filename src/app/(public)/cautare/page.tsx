import Link from "next/link";
import type { Metadata } from "next";
import { Search } from "lucide-react";
import { DocumentGrid } from "@/components/document-card";
import { EmptyState, inputClass, buttonClass, cn } from "@/components/ui";
import { countLabel } from "@/lib/labels";
import { getCategoriesWithPublished, searchPublished } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Caută un text",
  description: "Căutați după titlu, autor sau orice cuvânt din text.",
  alternates: { canonical: "/cautare" },
  robots: { index: false, follow: true },
};

export default async function SearchPage({ searchParams }: PageProps<"/cautare">) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 100) ?? "";
  const [results, categories] = await Promise.all([q ? searchPublished(q) : [], getCategoriesWithPublished()]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <header className="mx-auto max-w-3xl text-center">
        <h1 className="font-serif text-4xl font-bold sm:text-5xl">Caută un text</h1>
        <p className="mt-3 text-xl text-ink-soft">
          Scrieți un titlu, numele unui autor sau orice cuvânt din text. Nu contează dacă folosiți diacritice.
        </p>
        <form action="/cautare" method="get" role="search" className="mt-8 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="q" className="sr-only">
            Ce căutați?
          </label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-6 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={q}
              autoFocus={!q}
              placeholder="De exemplu: toamna, Eminescu, recenzie…"
              className={cn(inputClass, "min-h-14 rounded-xl pl-13 text-xl")}
            />
          </div>
          <button type="submit" className={cn(buttonClass("primary", "lg"), "rounded-xl")}>
            Caută
          </button>
        </form>
      </header>

      <div className="mt-12">
        {q ? (
          <>
            <p className="mb-6 text-lg text-ink-soft" role="status">
              {results.length ? (
                <>
                  Am găsit <strong className="text-ink">{countLabel(results.length, "text", "texte")}</strong> pentru „
                  {q}”.
                </>
              ) : null}
            </p>
            {results.length ? (
              <DocumentGrid docs={results} />
            ) : (
              <EmptyState>
                <p className="font-semibold text-ink">Nu am găsit niciun text pentru „{q}”.</p>
                <p className="mt-2">Încercați un singur cuvânt, verificați scrierea sau alegeți o categorie de mai jos.</p>
              </EmptyState>
            )}
          </>
        ) : null}

        {categories.length && (!q || !results.length) ? (
          <nav aria-labelledby="cat-cautare" className="mt-12 text-center">
            <h2 id="cat-cautare" className="mb-4 font-serif text-2xl font-bold">
              Sau răsfoiți pe categorii
            </h2>
            <ul className="flex flex-wrap justify-center gap-2">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/categorie/${c.slug}`}
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-5 text-lg font-semibold transition-colors hover:border-accent hover:text-accent"
                  >
                    {c.name} <span className="font-normal text-muted">({c.count})</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </div>
  );
}
