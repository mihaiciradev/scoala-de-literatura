import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DocumentGrid } from "@/components/document-card";
import { EmptyState, buttonClass } from "@/components/ui";
import { getCategoryBySlug, getCategoryMeta, getPublishedInCategories } from "@/lib/queries";
import { countLabel } from "@/lib/labels";

export async function generateMetadata({ params }: PageProps<"/categorie/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryMeta(slug);
  return { title: category?.name ?? "Categorie", description: category?.description ?? undefined };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/categorie/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.pagina) || 1);

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const ids = [category.id, ...category.children.map((c) => c.id)];
  const { items, total, pages } = await getPublishedInCategories(ids, page);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav className="mb-4 text-base text-muted" aria-label="Unde vă aflați">
        <Link href="/" className="hover:text-ink">
          Acasă
        </Link>
        {category.parent ? (
          <>
            {" › "}
            <Link href={`/categorie/${category.parent.slug}`} className="hover:text-ink">
              {category.parent.name}
            </Link>
          </>
        ) : null}
        {" › "}
        <span className="text-ink">{category.name}</span>
      </nav>

      <h1 className="font-serif text-4xl font-bold">{category.name}</h1>
      {category.description ? <p className="mt-2 max-w-3xl text-xl text-ink-soft">{category.description}</p> : null}
      <p className="mt-2 text-base text-muted">{countLabel(total, "text publicat", "texte publicate")}</p>

      {category.children.length ? (
        <div className="mt-6 flex flex-wrap gap-2">
          <span className="self-center text-base font-semibold">Subcategorii:</span>
          {category.children.map((c) => (
            <Link
              key={c.id}
              href={`/categorie/${c.slug}`}
              className="rounded-full border border-line bg-white px-4 py-2 text-base hover:border-accent"
            >
              {c.name}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="mt-8">
        {items.length ? (
          <DocumentGrid docs={items} />
        ) : (
          <EmptyState>În această categorie nu a fost publicat încă niciun text.</EmptyState>
        )}
      </div>

      {pages > 1 ? (
        <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagini">
          {page > 1 ? (
            <Link href={`/categorie/${slug}?pagina=${page - 1}`} className={buttonClass("secondary")}>
              ← Pagina anterioară
            </Link>
          ) : null}
          <span className="text-lg">
            Pagina {page} din {pages}
          </span>
          {page < pages ? (
            <Link href={`/categorie/${slug}?pagina=${page + 1}`} className={buttonClass("secondary")}>
              Pagina următoare →
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
