"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  BookOpenCheck,
  FilePlus2,
  Files,
  FolderTree,
  Globe,
  ChevronDown,
  HelpCircle,
  Home,
  Menu,
  Layers,
  PenLine,
  Route,
  UserCog,
  Users,
} from "lucide-react";
import type { Role } from "@/generated/prisma/enums";
import { cn } from "./ui";

type Item = { href: string; label: string; hint: string; icon: typeof Home; exact?: boolean };

function itemsFor(role: Role): { heading?: string; items: Item[] }[] {
  const groups: { heading?: string; items: Item[] }[] = [
    {
      items: [{ href: "/panou", label: "Pagina de start", hint: "Ce aveți de făcut astăzi", icon: Home, exact: true }],
    },
  ];
  // Oricine are cont poate scrie, indiferent de rol.
  groups.push({
    heading: "Scris",
    items: [
      { href: "/panou/documente/nou", label: "Scrie un document nou", hint: "Începeți un text nou", icon: FilePlus2 },
      {
        href: "/panou/documente",
        label: "Documentele mele",
        hint: "Textele scrise de dumneavoastră",
        icon: PenLine,
      },
    ],
  });
  if (role === "CORRECTOR" || role === "ADMIN") {
    groups.push({
      heading: "Corectură",
      items: [
        {
          href: "/panou/corectura",
          label: "Documente de corectat",
          hint: "Texte trimise de scriitori",
          icon: BookOpenCheck,
        },
      ],
    });
  }
  if (role === "TYPESETTER" || role === "ADMIN") {
    groups.push({
      heading: "Tehnoredactare",
      items: [
        {
          href: "/panou/tehnoredactare",
          label: "Documente de publicat",
          hint: "Texte corectate, gata de aranjat",
          icon: Layers,
        },
      ],
    });
  }
  if (role === "ADMIN") {
    groups.push({
      heading: "Administrare",
      items: [
        { href: "/panou/administrare/documente", label: "Toate documentele", hint: "Tot ce există pe platformă", icon: Files },
        { href: "/panou/administrare/utilizatori", label: "Utilizatori", hint: "Roluri și parole", icon: Users },
        { href: "/panou/administrare/categorii", label: "Categorii", hint: "Categorii și subcategorii", icon: FolderTree },
      ],
    });
  }
  groups.push({
    heading: "Altele",
    items: [
      { href: "/panou/cont", label: "Contul meu", hint: "Nume și parolă", icon: UserCog },
      { href: "/panou/ajutor", label: "Ajutor", hint: "Explicații pas cu pas", icon: HelpCircle },
      ...(role === "WRITER"
        ? []
        : [{ href: "/cum-functioneaza", label: "Cum funcționează", hint: "Drumul unui text și cine ce face", icon: Route }]),
      { href: "/", label: "Vezi site-ul", hint: "Pagina publică a revistei", icon: Globe, exact: true },
    ],
  });
  return groups;
}

export function PanelNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const groups = itemsFor(role);
  const isActive = (item: Item) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
  // Pagina curentă: cea mai specifică potrivire (ex. „Scrie un document nou”, nu „Documentele mele”).
  const current = groups
    .flatMap((g) => g.items)
    .filter(isActive)
    .sort((a, b) => b.href.length - a.href.length)[0];

  // Pe telefon, meniul se închide singur după ce alegeți o pagină.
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
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="meniu-panou"
        className="flex w-full items-center gap-3 rounded-xl border-2 border-line bg-white px-4 py-3 text-left lg:hidden"
      >
        <Menu className="size-6 shrink-0" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold uppercase tracking-wider text-muted">Meniu</span>
          <span className="block truncate text-lg font-semibold">{current?.label ?? "Alegeți o pagină"}</span>
        </span>
        <ChevronDown className={cn("size-6 shrink-0 transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      <nav
        id="meniu-panou"
        aria-label="Meniul panoului"
        className={cn(
          "space-y-6 max-lg:mt-2 max-lg:rounded-xl max-lg:border-2 max-lg:border-line max-lg:bg-white max-lg:p-3",
          open ? "block" : "hidden lg:block",
        )}
      >
        {groups.map((group, gi) => (
          <div key={gi}>
            {group.heading ? (
              <p className="mb-2 px-3 text-sm font-bold uppercase tracking-wider text-muted">{group.heading}</p>
            ) : null}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = item === current;
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors",
                        active ? "bg-accent text-white shadow-sm" : "hover:bg-white",
                      )}
                    >
                      <Icon
                        className={cn("mt-0.5 size-6 shrink-0", active ? "text-white" : "text-ink-soft group-hover:text-accent")}
                        aria-hidden
                      />
                      <span>
                        <span className="block text-lg font-semibold leading-tight">{item.label}</span>
                        <span className={cn("block text-sm", active ? "text-white/80" : "text-muted")}>{item.hint}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </>
  );
}
