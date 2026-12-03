import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DocumentContent } from "@/components/document-content";
import { DocumentGrid } from "@/components/document-card";
import { ContentImage } from "@/components/content-image";
import { ReadingProgress, ShareBar } from "@/components/article-tools";
import { Avatar, cn } from "@/components/ui";
import { Clock } from "lucide-react";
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

  const isPoetry = doc.category?.slug === "poezie" || doc.category?.parent?.slug === "poezie";

  return (
    <>
      <ReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <article className="pb-6">
        <header className="mx-auto max-w-3xl px-4 pt-10 text-center sm:pt-14">
          <nav className="mb-8 text-base text-muted print:hidden" aria-label="Unde vă aflați">
            <ol className="flex flex-wrap items-center justify-center gap-x-2">
              {crumbs.slice(0, -1).map((c, i) => (
                <li key={c.url} className="flex items-center gap-2">
                  {i > 0 ? <span aria-hidden>›</span> : null}
                  <Link href={c.url.replace(siteUrl(), "") || "/"} className="transition-colors hover:text-ink hover:underline">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          {doc.category ? (
            <Link
              href={`/categorie/${doc.category.slug}`}
              className="inline-block rounded-full bg-accent-soft px-4 py-1.5 text-sm font-bold uppercase tracking-[0.14em] text-accent-dark transition-colors hover:bg-accent hover:text-white"
            >
              {doc.category.name}
            </Link>
          ) : null}
          <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.15] text-balance sm:text-[3.4rem]">{doc.title}</h1>
          {doc.excerpt ? (
            <p className="mx-auto mt-5 max-w-2xl font-serif text-xl italic leading-relaxed text-ink-soft text-pretty sm:text-2xl">
              {doc.excerpt}
            </p>
          ) : null}
          <div className="mt-8 flex items-center justify-center gap-3 text-left">
            <Avatar name={doc.author.name} className="size-12" />
            <div className="text-base leading-snug">
              <p className="text-lg font-semibold text-ink">{doc.author.name}</p>
              <p className="flex flex-wrap items-center gap-x-2 text-muted">
                {doc.publishedAt ? (
                  <time dateTime={doc.publishedAt.toISOString()}>{formatDate(doc.publishedAt)}</time>
                ) : null}
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-4" aria-hidden />
                  {minutes} min de citit
                </span>
              </p>
            </div>
          </div>
        </header>

        {cover ? (
          <figure className="mx-auto mt-10 max-w-5xl px-4 sm:mt-12">
            <ContentImage
              src={cover.url}
              alt={cover.caption || doc.title}
              width={cover.width}
              height={cover.height}
              sizes="(max-width: 1040px) 100vw, 1008px"
              preload
              className="max-h-[75vh] rounded-2xl object-cover shadow-sm"
            />
            {cover.caption ? (
              <figcaption className="mt-3 text-center text-base text-muted">{cover.caption}</figcaption>
            ) : null}
          </figure>
        ) : (
          <div className="mx-auto mt-10 flex max-w-[42rem] items-center gap-4 px-4 text-line" aria-hidden>
            <span className="h-px flex-1 bg-line" />
            <span className="font-serif text-2xl text-accent/60">❦</span>
            <span className="h-px flex-1 bg-line" />
          </div>
        )}

        <div id="text-articol" className="mx-auto mt-10 max-w-[42rem] px-4 sm:mt-12">
          <DocumentContent blocks={blocks} className={cn(!isPoetry && words > 120 && "has-dropcap", isPoetry && "is-poetry")} />

          {gallery.length ? (
            <div className={cn("mt-12 grid gap-6", gallery.length > 1 && "sm:grid-cols-2")}>
              {gallery.map((img) => (
                <figure key={img.id}>
                  <ContentImage
                    src={img.url}
                    alt={img.caption || doc.title}
                    width={img.width}
                    height={img.height}
                    sizes="(max-width: 700px) 100vw, 672px"
                    className="rounded-2xl"
                  />
                  {img.caption ? <figcaption className="mt-2 text-base text-muted">{img.caption}</figcaption> : null}
                </figure>
              ))}
            </div>
          ) : null}

          <div className="my-12 flex items-center justify-center gap-4 text-line" aria-hidden>
            <span className="h-px w-16 bg-line" />
            <span className="font-serif text-2xl text-accent/60">❦</span>
            <span className="h-px w-16 bg-line" />
          </div>

          <footer className="space-y-8 print:hidden">
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5">
              <Avatar name={doc.author.name} className="size-14 text-xl" />
              <p className="text-lg leading-snug">
                <span className="block text-sm font-bold uppercase tracking-[0.14em] text-muted">Text de</span>
                <span className="font-serif text-xl font-bold">{doc.author.name}</span>
                {doc.category ? (
                  <span className="block text-base text-muted">
                    Publicat în{" "}
                    <Link href={`/categorie/${doc.category.slug}`} className="font-semibold text-accent hover:underline">
                      {doc.category.name}
                    </Link>
                    {doc.publishedAt ? <>, {formatDate(doc.publishedAt)}</> : null}
                  </span>
                ) : null}
              </p>
            </div>
            <ShareBar url={canonical} title={doc.title} />
          </footer>
        </div>
      </article>

      {related.length ? (
        <section className="mx-auto mt-20 max-w-6xl px-4 print:hidden" aria-labelledby="alte-texte">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
            <h2 id="alte-texte" className="font-serif text-3xl font-bold">
              Mai citiți din {doc.category?.name ?? "aceeași categorie"}
            </h2>
            {doc.category ? (
              <Link href={`/categorie/${doc.category.slug}`} className="text-lg font-semibold text-accent hover:underline">
                Toate textele din categorie →
              </Link>
            ) : null}
          </div>
          <DocumentGrid docs={related} />
        </section>
      ) : null}
    </>
  );
}
