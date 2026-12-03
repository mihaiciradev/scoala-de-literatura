import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DocumentContent } from "@/components/document-content";
import { DocumentGrid } from "@/components/document-card";
import { ContentImage } from "@/components/content-image";
import { getArticleMeta, getPublishedBySlug, getRelated, metaDescription } from "@/lib/queries";
import { makeExcerpt, parseBlocks, wordCount } from "@/lib/content";
import { formatDate } from "@/lib/labels";
import { SITE_LANG, SITE_NAME, absoluteUrl, jsonLd, siteUrl } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/articol/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const meta = await getArticleMeta(slug);
  if (!meta) return { title: "Text negăsit", robots: { index: false } };
  const url = `/articol/${slug}`;
  return {
    title: meta.title,
    description: meta.description,
    authors: [{ name: meta.authorName }],
    category: meta.category?.name,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: meta.title,
      description: meta.description,
      publishedTime: meta.publishedAt ?? undefined,
      modifiedTime: meta.updatedAt,
      authors: [meta.authorName],
      section: meta.category?.name,
    },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description },
  };
}

export default async function ArticlePage({ params }: PageProps<"/articol/[slug]">) {
  const { slug } = await params;
  const doc = await getPublishedBySlug(slug);
  if (!doc) notFound();

  const blocks = parseBlocks(doc.content);
  const [cover, ...gallery] = doc.images;
  const related = await getRelated(doc.categoryId, doc.id);
  const words = wordCount(blocks);
  const minutes = Math.max(1, Math.round(words / 200));
  const canonical = `${siteUrl()}/articol/${slug}`;
  const description = metaDescription(doc.excerpt || makeExcerpt(blocks, 160));

  const crumbs = [
    { name: "Acasă", url: siteUrl() },
    ...(doc.category?.parent
      ? [{ name: doc.category.parent.name, url: `${siteUrl()}/categorie/${doc.category.parent.slug}` }]
      : []),
    ...(doc.category ? [{ name: doc.category.name, url: `${siteUrl()}/categorie/${doc.category.slug}` }] : []),
    { name: doc.title, url: canonical },
  ];

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: doc.title.slice(0, 110),
      description,
      inLanguage: SITE_LANG,
      mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
      url: canonical,
      datePublished: doc.publishedAt?.toISOString(),
      dateModified: doc.updatedAt.toISOString(),
      author: { "@type": "Person", name: doc.author.name },
      publisher: { "@type": "Organization", name: SITE_NAME, url: siteUrl() },
      articleSection: doc.category?.name,
      wordCount: words,
      isAccessibleForFree: true,
      image: doc.images.length ? doc.images.map((i) => absoluteUrl(i.url)) : undefined,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
    },
  ];

  return (
    <div className="px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <article className="mx-auto max-w-3xl">
        <nav className="mb-6 text-base text-muted" aria-label="Unde vă aflați">
          <ol className="flex flex-wrap items-center gap-x-2">
            {crumbs.slice(0, -1).map((c, i) => (
              <li key={c.url} className="flex items-center gap-2">
                {i > 0 ? <span aria-hidden>›</span> : null}
                <Link href={c.url.replace(siteUrl(), "") || "/"} className="transition-colors hover:text-ink">
                  {c.name}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <header className="mb-8">
          <h1 className="font-serif text-4xl font-bold leading-tight text-balance sm:text-5xl">{doc.title}</h1>
          {doc.excerpt ? (
            <p className="mt-4 font-serif text-xl italic text-ink-soft text-pretty">{doc.excerpt}</p>
          ) : null}
          <p className="mt-5 flex flex-wrap items-center gap-x-2 text-lg text-muted">
            <span>
              de <span className="font-semibold text-ink">{doc.author.name}</span>
            </span>
            {doc.publishedAt ? (
              <>
                <span aria-hidden>·</span>
                <time dateTime={doc.publishedAt.toISOString()}>{formatDate(doc.publishedAt)}</time>
              </>
            ) : null}
            <span aria-hidden>·</span>
            <span>{minutes} min de citit</span>
          </p>
        </header>

        {cover ? (
          <figure className="mb-10">
            <ContentImage
              src={cover.url}
              alt={cover.caption || doc.title}
              width={cover.width}
              height={cover.height}
              sizes="(max-width: 800px) 100vw, 768px"
              preload
            />
            {cover.caption ? <figcaption className="mt-2 text-base text-muted">{cover.caption}</figcaption> : null}
          </figure>
        ) : null}

        <DocumentContent blocks={blocks} />

        {gallery.length ? (
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {gallery.map((img) => (
              <figure key={img.id}>
                <ContentImage
                  src={img.url}
                  alt={img.caption || doc.title}
                  width={img.width}
                  height={img.height}
                  sizes="(max-width: 640px) 100vw, 384px"
                />
                {img.caption ? <figcaption className="mt-2 text-base text-muted">{img.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        ) : null}
      </article>

      {related.length ? (
        <section className="mx-auto mt-16 max-w-6xl" aria-labelledby="alte-texte">
          <h2 id="alte-texte" className="mb-6 border-b border-line pb-3 font-serif text-2xl font-bold">
            Alte texte din {doc.category?.name ?? "aceeași categorie"}
          </h2>
          <DocumentGrid docs={related} />
        </section>
      ) : null}
    </div>
  );
}
