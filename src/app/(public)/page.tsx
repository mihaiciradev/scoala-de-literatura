import Link from "next/link";
import { PenLine } from "lucide-react";
import { DocumentGrid } from "@/components/document-card";
import { ButtonLink, EmptyState } from "@/components/ui";
import { getCategoriesWithCounts, getLatestPublished } from "@/lib/queries";
import { countLabel } from "@/lib/labels";

export default async function HomePage() {
  const [latest, categories] = await Promise.all([getLatestPublished(9), getCategoriesWithCounts()]);

  return (
    <div className="mx-auto max-w-6xl px-4">
      <section className="py-12 sm:py-16">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Revistă de presă literară</p>
        <h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold leading-tight sm:text-5xl">
          Cronici, eseuri, poezie și proză — scrise cu grijă, corectate cu răbdare.
        </h1>
        <p className="mt-4 max-w-2xl text-xl text-ink-soft">
          Școala de Literatură adună texte de presă literară: editoriale, recenzii, interviuri, evocări și
          semnalări de apariții editoriale.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/inregistrare" size="lg">
            <PenLine className="size-5" aria-hidden />
            Vreau să scriu
          </ButtonLink>
          <ButtonLink href="#recente" variant="secondary" size="lg">
            Citește cele mai noi texte
          </ButtonLink>
        </div>
      </section>

      <section id="recente" className="scroll-mt-6">
        <h2 className="mb-6 border-b border-line pb-3 font-serif text-3xl font-bold">Cele mai noi texte</h2>
        {latest.length ? (
          <DocumentGrid docs={latest} />
        ) : (
          <EmptyState>Încă nu a fost publicat niciun text. Reveniți în curând!</EmptyState>
        )}
      </section>

      <section className="mt-16">
        <h2 className="mb-6 border-b border-line pb-3 font-serif text-3xl font-bold">Categorii</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <li key={c.id}>
              <Link
                href={`/categorie/${c.slug}`}
                className="flex h-full flex-col rounded-xl border border-line bg-white p-5 hover:border-accent"
              >
                <span className="font-serif text-xl font-bold">{c.name}</span>
                {c.description ? <span className="mt-1 text-base text-ink-soft">{c.description}</span> : null}
                <span className="mt-auto pt-3 text-sm text-muted">
                  {countLabel(c.count, "text publicat", "texte publicate")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
