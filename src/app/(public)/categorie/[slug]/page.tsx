import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DocumentGrid } from "@/components/document-card";
import { EmptyState } from "@/components/ui";
import { Pagination } from "@/components/pagination";
import {
  PAGE_SIZE,
  getCategoryBySlug,
  getCategoryMeta,
  getPublishedInCategories,
  metaDescription,
} from "@/lib/queries";
import { countLabel } from "@/lib/labels";
import { SITE_LANG, SITE_NAME, jsonLd, siteUrl, socialMeta } from "@/lib/site";

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/categorie/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = Math.max(1, Number((await searchParams).pagina) || 1);
  const category = await getCategoryMeta(slug);
  if (!category) return { title: "Categorie negăsită", robots: { index: false } };
  const title = page > 1 ? `${category.name} (pagina ${page})` : category.name;
  const description = metaDescription(
    category.description
      ? `${category.description} Texte publicate în categoria ${category.name}, ${SITE_NAME}.`
      : `Texte publicate în categoria ${category.name}, ${SITE_NAME}.`,
  );
  const url = page > 1 ? `/categorie/${slug}?pagina=${page}` : `/categorie/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    ...socialMeta({ url, title: `${title} · ${SITE_NAME}`, description }, { ownImage: true }),
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/categorie/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.pagina) || 1);

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const ids = [category.id, ...category.children.map((c) => c.id)];
  const { items, total, pages } = await getPublishedInCategories(ids, page);

  const crumbs = [
    { name: "Acasă", url: siteUrl() },
    ...(category.parent ? [{ name: category.parent.name, url: `${siteUrl()}/categorie/${category.parent.slug}` }] : []),
    { name: category.name, url: `${siteUrl()}/categorie/${category.slug}` },
  ];
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: category.name,
      description: category.description ?? undefined,
      url: `${siteUrl()}/categorie/${category.slug}`,
      inLanguage: SITE_LANG,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: siteUrl() },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: items.map((d, i) => ({
          "@type": "ListItem",
          position: (page - 1) * PAGE_SIZE + i + 1,
          url: `${siteUrl()}/articol/${d.slug}`,
          name: d.title,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <header className="mb-10 border-b border-line pb-8">
        <nav className="mb-5 text-base text-muted" aria-label="Unde vă aflați">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li>
              <Link href="/" className="hover:text-ink hover:underline">
                Acasă
              </Link>
            </li>
            {category.parent ? (
              <li className="flex items-center gap-2">
                <span aria-hidden>›</span>
                <Link href={`/categorie/${category.parent.slug}`} className="hover:text-ink hover:underline">
                  {category.parent.name}
                </Link>
              </li>
            ) : null}
            <li className="flex items-center gap-2">
              <span aria-hidden>›</span>
              <span className="text-ink" aria-current="page">
                {category.name}
              </span>
            </li>
          </ol>
        </nav>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Categorie</p>
        <h1 className="mt-2 font-serif text-4xl font-bold sm:text-5xl">{category.name}</h1>
        {category.description ? (
          <p className="mt-3 max-w-3xl text-xl leading-relaxed text-ink-soft">{category.description}</p>
        ) : null}
        <p className="mt-3 text-lg text-muted">{countLabel(total, "text publicat", "texte publicate")}</p>

        {category.children.length ? (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-base font-semibold">Subcategorii:</span>
            {category.children.map((c) => (
              <Link
                key={c.id}
                href={`/categorie/${c.slug}`}
                className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 text-base font-semibold transition-colors hover:border-accent hover:text-accent"
              >
                {c.name}
              </Link>
            ))}
          </div>
        ) : null}
      </header>

      {items.length ? (
        <DocumentGrid docs={items} />
      ) : (
        <EmptyState>
          <p>În această categorie nu a fost publicat încă niciun text.</p>
          <p className="mt-3">
            <Link href="/texte" className="font-semibold text-accent underline underline-offset-4">
              Vedeți toate textele revistei
            </Link>
          </p>
        </EmptyState>
      )}

      <Pagination
        page={page}
        pages={pages}
        href={(n) => (n > 1 ? `/categorie/${slug}?pagina=${n}` : `/categorie/${slug}`)}
      />
    </div>
  );
}
