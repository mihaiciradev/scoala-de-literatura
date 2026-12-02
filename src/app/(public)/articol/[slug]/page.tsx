import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DocumentContent } from "@/components/document-content";
import { DocumentGrid } from "@/components/document-card";
import { getArticleMeta, getPublishedBySlug, getRelated } from "@/lib/queries";
import { parseBlocks } from "@/lib/content";
import { formatDate } from "@/lib/labels";

export async function generateMetadata({ params }: PageProps<"/articol/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const meta = await getArticleMeta(slug);
  if (!meta) return { title: "Text negăsit" };
  return {
    title: meta.title,
    description: meta.description,
    openGraph: {
      title: meta.title,
      description: meta.description,
      type: "article",
      images: meta.image ? [meta.image] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: PageProps<"/articol/[slug]">) {
  const { slug } = await params;
  const doc = await getPublishedBySlug(slug);
  if (!doc) notFound();

  const blocks = parseBlocks(doc.content);
  const [cover, ...gallery] = doc.images;
  const related = await getRelated(doc.categoryId, doc.id);

  return (
    <div className="px-4 py-10">
      <article className="mx-auto max-w-3xl">
        <nav className="mb-6 text-base text-muted" aria-label="Unde vă aflați">
          <Link href="/" className="hover:text-ink">
            Acasă
          </Link>
          {doc.category?.parent ? (
            <>
              {" › "}
              <Link href={`/categorie/${doc.category.parent.slug}`} className="hover:text-ink">
                {doc.category.parent.name}
              </Link>
            </>
          ) : null}
          {doc.category ? (
            <>
              {" › "}
              <Link href={`/categorie/${doc.category.slug}`} className="hover:text-ink">
                {doc.category.name}
              </Link>
            </>
          ) : null}
        </nav>

        <header className="mb-8">
          <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">{doc.title}</h1>
          {doc.excerpt ? <p className="mt-4 font-serif text-xl italic text-ink-soft">{doc.excerpt}</p> : null}
          <p className="mt-4 text-lg text-muted">
            de <span className="font-semibold text-ink">{doc.author.name}</span>
            {doc.publishedAt ? <> · {formatDate(doc.publishedAt)}</> : null}
          </p>
        </header>

        {cover ? (
          <figure className="mb-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover.url} alt={cover.caption ?? ""} className="w-full rounded-xl object-cover" />
            {cover.caption ? <figcaption className="mt-2 text-base text-muted">{cover.caption}</figcaption> : null}
          </figure>
        ) : null}

        <DocumentContent blocks={blocks} />

        {gallery.length ? (
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {gallery.map((img) => (
              <figure key={img.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={img.caption ?? ""} className="w-full rounded-xl object-cover" />
                {img.caption ? <figcaption className="mt-2 text-base text-muted">{img.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        ) : null}
      </article>

      {related.length ? (
        <section className="mx-auto mt-16 max-w-6xl">
          <h2 className="mb-6 border-b border-line pb-3 font-serif text-2xl font-bold">
            Alte texte din {doc.category?.name ?? "aceeași categorie"}
          </h2>
          <DocumentGrid docs={related} />
        </section>
      ) : null}
    </div>
  );
}
