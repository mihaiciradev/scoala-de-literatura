import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonClass, cn } from "./ui";

/** Numerele de pagină de afișat: prima, ultima și vecinii paginii curente. */
function pageNumbers(page: number, pages: number): (number | "…")[] {
  const set = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  const sorted = [...set].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

export function Pagination({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav className="mt-12 flex flex-col items-center gap-4" aria-label="Alte pagini">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className={buttonClass("secondary")} rel="prev">
            <ChevronLeft className="size-5" aria-hidden />
            Înapoi
          </Link>
        ) : null}
        <ol className="flex items-center gap-1">
          {pageNumbers(page, pages).map((n, i) =>
            n === "…" ? (
              <li key={`gap-${i}`} className="px-2 text-muted" aria-hidden>
                …
              </li>
            ) : (
              <li key={n}>
                <Link
                  href={href(n)}
                  aria-current={n === page ? "page" : undefined}
                  aria-label={`Pagina ${n}`}
                  className={cn(
                    "flex size-12 items-center justify-center rounded-lg border-2 text-lg font-semibold transition-colors",
                    n === page
                      ? "border-accent bg-accent text-white"
                      : "border-transparent hover:border-line hover:bg-white",
                  )}
                >
                  {n}
                </Link>
              </li>
            ),
          )}
        </ol>
        {page < pages ? (
          <Link href={href(page + 1)} className={buttonClass("secondary")} rel="next">
            Mai departe
            <ChevronRight className="size-5" aria-hidden />
          </Link>
        ) : null}
      </div>
      <p className="text-base text-muted">
        Pagina {page} din {pages}
      </p>
    </nav>
  );
}
