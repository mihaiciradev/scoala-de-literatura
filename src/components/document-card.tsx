import Image from "next/image";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import type { DocumentCardData } from "@/lib/queries";
import { formatDate } from "@/lib/labels";

function Thumbnail({ doc, sizes, preload = false }: { doc: DocumentCardData; sizes: string; preload?: boolean }) {
  return doc.thumbnail ? (
    <Image
      src={doc.thumbnail}
      alt={doc.thumbnailAlt}
      fill
      sizes={sizes}
      preload={preload}
      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
    />
  ) : (
    <div className="flex size-full items-center justify-center text-line">
      <BookOpen className="size-16" aria-hidden />
    </div>
  );
}

function Byline({ doc }: { doc: DocumentCardData }) {
  return (
    <p className="text-sm text-muted">
      <span className="font-semibold text-ink-soft">{doc.authorName}</span>
      {doc.publishedAt ? (
        <>
          {" · "}
          <time dateTime={doc.publishedAt.toISOString()}>{formatDate(doc.publishedAt)}</time>
        </>
      ) : null}
    </p>
  );
}

export function DocumentCard({ doc }: { doc: DocumentCardData }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg">
      <Link
        href={`/articol/${doc.slug}`}
        tabIndex={-1}
        aria-hidden
        className="relative block aspect-[16/10] overflow-hidden bg-paper-dark"
      >
        <Thumbnail doc={doc} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 370px" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        {doc.category ? (
          <Link
            href={`/categorie/${doc.category.slug}`}
            className="mb-2 self-start text-sm font-bold uppercase tracking-wide text-accent hover:underline"
          >
            {doc.category.name}
          </Link>
        ) : null}
        <h3 className="font-serif text-xl font-bold leading-snug text-balance">
          <Link href={`/articol/${doc.slug}`} className="transition-colors hover:text-accent">
            {doc.title}
          </Link>
        </h3>
        {doc.excerpt ? <p className="mt-2 line-clamp-3 text-base text-ink-soft">{doc.excerpt}</p> : null}
        <div className="mt-auto pt-4">
          <Byline doc={doc} />
        </div>
      </div>
    </article>
  );
}

/** Cel mai nou text, afișat mare pe prima pagină. */
export function FeaturedDocument({ doc }: { doc: DocumentCardData }) {
  return (
    <article className="group grid overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg md:grid-cols-2">
      <Link
        href={`/articol/${doc.slug}`}
        tabIndex={-1}
        aria-hidden
        className="relative block aspect-[16/10] overflow-hidden bg-paper-dark md:aspect-auto md:min-h-80"
      >
        <Thumbnail doc={doc} sizes="(max-width: 768px) 100vw, 560px" preload />
      </Link>
      <div className="flex flex-col justify-center p-6 sm:p-8">
        {doc.category ? (
          <Link
            href={`/categorie/${doc.category.slug}`}
            className="mb-3 self-start text-sm font-bold uppercase tracking-wide text-accent hover:underline"
          >
            {doc.category.name}
          </Link>
        ) : null}
        <h3 className="font-serif text-3xl font-bold leading-tight text-balance sm:text-4xl">
          <Link href={`/articol/${doc.slug}`} className="transition-colors hover:text-accent">
            {doc.title}
          </Link>
        </h3>
        {doc.excerpt ? <p className="mt-3 line-clamp-4 text-lg text-ink-soft text-pretty">{doc.excerpt}</p> : null}
        <div className="mt-5">
          <Byline doc={doc} />
        </div>
      </div>
    </article>
  );
}

export function DocumentGrid({ docs }: { docs: DocumentCardData[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {docs.map((d) => (
        <DocumentCard key={d.id} doc={d} />
      ))}
    </div>
  );
}
