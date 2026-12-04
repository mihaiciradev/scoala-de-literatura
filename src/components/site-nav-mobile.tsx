"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "./ui";

export const PUBLIC_LINKS = [
  { href: "/", label: "Prima pagină" },
  { href: "/texte", label: "Toate textele" },
  { href: "/cum-functioneaza", label: "Cum funcționează" },
  { href: "/echipa", label: "Echipa" },
  { href: "/cautare", label: "Caută un text" },
];

/** Meniul site-ului pe ecrane mici: un buton mare „Meniu” care deschide lista de pagini. */
export function SiteNavMobile() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="meniu-site"
        className="inline-flex min-h-12 items-center gap-2 rounded-lg border-2 border-ink/20 bg-white px-3 text-base font-semibold"
      >
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        <span className="hidden min-[400px]:inline">Meniu</span>
        <span className="sr-only min-[400px]:hidden">Meniu</span>
      </button>
      {open ? (
        <nav
          id="meniu-site"
          aria-label="Meniul site-ului"
          className="animate-fade-in absolute inset-x-0 top-full border-b border-line bg-paper shadow-lg"
        >
          <ul className="mx-auto max-w-6xl px-4 py-3">
            {PUBLIC_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={pathname === l.href ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 items-center border-b border-line/70 text-xl font-semibold last:border-0",
                    pathname === l.href ? "text-accent" : "text-ink",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
