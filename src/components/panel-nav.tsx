"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenCheck,
  FilePlus2,
  Files,
  FolderTree,
  Globe,
  HelpCircle,
  Home,
  Layers,
  PenLine,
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
  if (role === "WRITER" || role === "ADMIN") {
    groups.push({
      heading: "Scris",
      items: [
        { href: "/panou/documente/nou", label: "Scrie un document nou", hint: "Începeți un text nou", icon: FilePlus2 },
        {
          href: "/panou/documente",
          label: "Documentele mele",
          hint: "Textele scrise de dumneavoastră",
          icon: PenLine,
          exact: true,
        },
      ],
    });
  }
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
      { href: "/", label: "Vezi site-ul", hint: "Pagina publică a revistei", icon: Globe, exact: true },
    ],
  });
  return groups;
}

export function PanelNav({ role }: { role: Role }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Meniul panoului" className="space-y-5">
      {itemsFor(role).map((group, gi) => (
        <div key={gi}>
          {group.heading ? (
            <p className="mb-1.5 px-3 text-sm font-bold uppercase tracking-wider text-muted">{group.heading}</p>
          ) : null}
          <ul className="space-y-1">
            {group.items.map((item) => {
              const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-start gap-3 rounded-lg border-2 px-3 py-2.5",
                      active
                        ? "border-accent bg-accent-soft text-accent-dark"
                        : "border-transparent hover:bg-paper-dark",
                    )}
                  >
                    <Icon className="mt-0.5 size-6 shrink-0" aria-hidden />
                    <span>
                      <span className="block text-lg font-semibold leading-tight">{item.label}</span>
                      <span className="block text-sm text-muted">{item.hint}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
