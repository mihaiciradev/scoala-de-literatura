import Link from "next/link";
import { ArrowRight, MessageSquareWarning } from "lucide-react";
import type { DocumentListItem } from "@/lib/panel-queries";
import { formatDateTime } from "@/lib/labels";
import { bylineOf } from "@/lib/byline";
import { ButtonLink, EmptyState, StatusBadge } from "./ui";

export function DocumentList({
  docs,
  empty,
  showAuthor = true,
  showNote = false,
  openLabel = "Deschide",
}: {
  docs: DocumentListItem[];
  empty: React.ReactNode;
  showAuthor?: boolean;
  showNote?: boolean;
  openLabel?: string;
}) {
  if (!docs.length) return <EmptyState>{empty}</EmptyState>;
  return (
    <ul className="space-y-3">
      {docs.map((d) => {
        const lastNote = d.events[0];
        const noteMatches = showNote && lastNote && lastNote.toStatus === d.status;
        return (
          <li key={d.id} className="rounded-2xl border border-line bg-white p-4 shadow-sm transition-[border-color,box-shadow] hover:border-ink/20 hover:shadow-md sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={d.status} />
                  {d.category ? <span className="text-base text-muted">{d.category.name}</span> : null}
                </div>
                <h3 className="mt-1.5 font-serif text-xl font-bold leading-snug">
                  <Link href={`/panou/documente/${d.id}`} className="hover:text-accent">
                    {d.title}
                  </Link>
                </h3>
                <p className="mt-1 text-base text-muted">
                  {showAuthor ? (
                    <>
                      Autor: <span className="font-semibold text-ink-soft">{bylineOf(d)}</span> ·{" "}
                    </>
                  ) : null}
                  Ultima modificare: {formatDateTime(d.updatedAt)}
                  {d.status === "IN_REVIEW" && d.corrector ? <> · Corector: {d.corrector.name}</> : null}
                  {d.status === "IN_LAYOUT" && d.typesetter ? <> · Tehnoredactor: {d.typesetter.name}</> : null}
                </p>
              </div>
              <ButtonLink href={`/panou/documente/${d.id}`} className="shrink-0">
                {openLabel}
                <ArrowRight className="size-5" aria-hidden />
              </ButtonLink>
            </div>
            {noteMatches ? (
              <div className="mt-4 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-base text-red-950">
                <MessageSquareWarning className="mt-0.5 size-5 shrink-0" aria-hidden />
                <p>
                  <strong>Mesaj de la {lastNote.user?.name ?? "redacție"}:</strong>{" "}
                  <span className="whitespace-pre-line">{lastNote.note}</span>
                </p>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
