import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import type { DocumentCardData } from "@/lib/queries";
import { formatDate } from "@/lib/labels";
import { TextCover } from "./text-cover";
import { cn } from "./ui";

function Thumbnail({
  doc,
  sizes,
  preload = false,
  coverSize = "md",
}: {
  doc: DocumentCardData;
  sizes: string;
  preload?: boolean;
  coverSize?: "md" | "lg";
}) {
  return doc.thumbnail ? (
    <Image
      src={doc.thumbnail}
      alt={doc.thumbnailAlt}
      fill
      sizes={sizes}
      preload={preload}
      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
    />
  ) : (
    <TextCover
      title={doc.title}
      category={doc.category?.name}
      size={coverSize}
      className="transition-transform duration-700 ease-out group-hover:scale-[1.02]"
    />
  );
}

function Byline({ doc, className }: { doc: DocumentCardData; className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-muted", className)}>
      <span className="font-semibold text-ink-soft">{doc.authorName}</span>
      {doc.publishedAt ? (
        <>
          <span aria-hidden>·</span>
          <time dateTime={doc.publishedAt.toISOString()}>{formatDate(doc.publishedAt)}</time>
        </>
      ) : null}
      <span aria-hidden>·</span>
      <span className="inline-flex items-center gap-1">
        <Clock className="size-4" aria-hidden />
        {doc.minutes} min
      </span>
    </p>
  );
}

function CategoryLink({ doc, className }: { doc: DocumentCardData; className?: string }) {
  if (!doc.category) return null;
  return (
    <Link
      href={`/categorie/${doc.category.slug}`}
      className={cn(
        "relative z-10 self-start text-sm font-bold uppercase tracking-[0.14em] text-accent hover:underline",
        className,
      )}
    >
      {doc.category.name}
    </Link>
  );
}

/**
 * Card de text. Tot cardul se poate apăsa (linkul titlului îl acoperă),
 * iar categoria rămâne un link separat.
 */
export function DocumentCard({ doc }: { doc: DocumentCardData }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/5">
      <div className="relative aspect-[3/2] overflow-hidden bg-paper-dark">
        <Thumbnail doc={doc} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 370px" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <CategoryLink doc={doc} className="mb-2" />
        <h3 className="font-serif text-[1.4rem] font-bold leading-snug text-balance">
          <Link
            href={`/articol/${doc.slug}`}
            className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-accent"
          >
            {doc.title}
          </Link>
        </h3>
        {doc.excerpt ? <p className="mt-2 line-clamp-3 text-lg leading-relaxed text-ink-soft">{doc.excerpt}</p> : null}
        <Byline doc={doc} className="mt-auto pt-5" />
      </div>
    </article>
  );
}

/** Cel mai nou text, afișat mare pe prima pagină. */
export function FeaturedDocument({ doc }: { doc: DocumentCardData }) {
  return (
    <article className="group relative grid overflow-hidden rounded-3xl border border-line bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-ink/5 md:grid-cols-[1.15fr_1fr]">
      <div className="relative aspect-[3/2] overflow-hidden bg-paper-dark md:aspect-auto md:min-h-[26rem]">
        <Thumbnail doc={doc} sizes="(max-width: 768px) 100vw, 620px" preload coverSize="lg" />
      </div>
      <div className="flex flex-col justify-center p-7 sm:p-10">
        <p className="mb-4 inline-flex items-center gap-2 self-start rounded-full bg-accent-soft px-3 py-1 text-sm font-bold text-accent-dark">
          Cel mai nou text
        </p>
        <CategoryLink doc={doc} className="mb-2" />
        <h3 className="font-serif text-3xl font-bold leading-tight text-balance sm:text-[2.6rem]">
          <Link
            href={`/articol/${doc.slug}`}
            className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-accent"
          >
            {doc.title}
          </Link>
        </h3>
        {doc.excerpt ? (
          <p className="mt-4 line-clamp-4 font-serif text-xl leading-relaxed text-ink-soft text-pretty">
            {doc.excerpt}
          </p>
        ) : null}
        <Byline doc={doc} className="mt-6" />
        <span className="mt-6 inline-flex items-center gap-2 text-lg font-semibold text-accent">
          Citește textul
          <ArrowRight className="size-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </article>
  );
}

export function DocumentGrid({ docs }: { docs: DocumentCardData[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {docs.map((d) => (
        <DocumentCard key={d.id} doc={d} />
      ))}
    </div>
  );
}
