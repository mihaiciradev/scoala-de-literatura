import Link from "next/link";
import { BookOpen } from "lucide-react";
import type { DocumentCardData } from "@/lib/queries";
import { formatDate } from "@/lib/labels";

export function DocumentCard({ doc }: { doc: DocumentCardData }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link href={`/articol/${doc.slug}`} className="block aspect-[16/10] overflow-hidden bg-paper-dark">
        {doc.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={doc.thumbnail}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-line">
            <BookOpen className="size-16" aria-hidden />
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        {doc.category ? (
          <Link
            href={`/categorie/${doc.category.slug}`}
            className="mb-2 text-sm font-bold uppercase tracking-wide text-accent hover:underline"
          >
            {doc.category.name}
          </Link>
        ) : null}
        <h3 className="font-serif text-xl font-bold leading-snug">
          <Link href={`/articol/${doc.slug}`} className="hover:text-accent">
            {doc.title}
          </Link>
        </h3>
        {doc.excerpt ? <p className="mt-2 line-clamp-3 text-base text-ink-soft">{doc.excerpt}</p> : null}
        <p className="mt-auto pt-4 text-sm text-muted">
          <span className="font-semibold text-ink-soft">{doc.authorName}</span>
          {doc.publishedAt ? <> · {formatDate(doc.publishedAt)}</> : null}
        </p>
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
