"use client";

import { CheckCircle2, CircleAlert, Search } from "lucide-react";
import { wordCount, type Block } from "@/lib/content";
import type { EditorImage } from "./image-manager";
import { cn } from "../ui";

type Check = { ok: boolean; title: string; text: string };

function buildChecks({
  title,
  excerpt,
  categoryLabel,
  blocks,
  images,
}: {
  title: string;
  excerpt: string;
  categoryLabel: string | null;
  blocks: Block[];
  images: EditorImage[];
}): Check[] {
  const t = title.trim().length;
  const d = excerpt.trim().length;
  const words = wordCount(blocks);
  const isPoetry = /poezie/i.test(categoryLabel ?? "");
  const missingAlt = images.filter((i) => !i.caption?.trim()).length;
  const hasHeadings = blocks.some((b) => b.type !== "paragraph" && b.text.trim());

  return [
    {
      ok: t >= 15 && t <= 65,
      title: "Titlul",
      text:
        t < 15
          ? `Titlul are ${t} caractere. Un titlu puțin mai lung (15 până la 65 de caractere) spune mai clar despre ce este textul.`
          : t > 65
            ? `Titlul are ${t} caractere. Google arată doar aproximativ primele 60, așa că restul va fi tăiat.`
            : `Titlul are ${t} caractere, o lungime potrivită. Din titlu se face și adresa paginii.`,
    },
    {
      ok: d >= 70 && d <= 160,
      title: "Descrierea scurtă",
      text:
        d === 0
          ? "Scrieți una sau două propoziții despre text. Ele apar pe Google sub titlu și când textul este distribuit."
          : d < 70
            ? `Descrierea are ${d} caractere. Ideal ar fi între 70 și 160.`
            : d > 160
              ? `Descrierea are ${d} caractere. Google arată doar aproximativ primele 160.`
              : `Descrierea are ${d} caractere, o lungime potrivită.`,
    },
    {
      ok: Boolean(categoryLabel),
      title: "Categoria",
      text: categoryLabel ? `Textul apare în categoria „${categoryLabel}”.` : "Alegeți categoria textului.",
    },
    {
      ok: images.length > 0,
      title: "Imaginea principală",
      text:
        images.length > 0
          ? "Textul are imagine. Ea apare și când linkul este distribuit pe Facebook sau WhatsApp."
          : "Adăugați o imagine. Textele cu imagine atrag mai mulți cititori când sunt distribuite.",
    },
    {
      ok: images.length > 0 && missingAlt === 0,
      title: "Descrierea imaginilor",
      text:
        images.length === 0
          ? "Când adăugați imagini, scrieți pentru fiecare ce se vede în ea."
          : missingAlt === 0
            ? "Toate imaginile au descriere."
            : `${missingAlt === 1 ? "O imagine nu are" : `${missingAlt} imagini nu au`} descriere. Scrieți pe scurt ce se vede în ea.`,
    },
    {
      ok: isPoetry || words >= 300,
      title: "Lungimea textului",
      text: isPoetry
        ? `Textul are ${words} cuvinte. Pentru poezie, lungimea nu contează.`
        : words >= 300
          ? `Textul are ${words} cuvinte, suficient ca să fie găsit ușor.`
          : `Textul are ${words} cuvinte. Textele de peste 300 de cuvinte sunt găsite mai ușor pe Google.`,
    },
    {
      ok: words < 600 || hasHeadings,
      title: "Titluri în interiorul textului",
      text:
        words < 600
          ? "Pentru un text de această lungime nu sunt necesare titluri interioare."
          : hasHeadings
            ? "Textul are titluri sau subtitluri, care ajută cititorii și Google."
            : "Textul este lung. Câteva titluri sau subtitluri îl fac mai ușor de citit și de găsit.",
    },
  ];
}

export function SeoChecklist(props: Parameters<typeof buildChecks>[0]) {
  const checks = buildChecks(props);
  const done = checks.filter((c) => c.ok).length;

  return (
    <section className="rounded-xl border border-line bg-white p-5" aria-labelledby="seo-titlu">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h2 id="seo-titlu" className="flex items-center gap-2 font-serif text-2xl font-bold">
          <Search className="size-6 text-accent" aria-hidden />
          Cum va fi găsit pe Google
        </h2>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-base font-bold",
            done === checks.length ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900",
          )}
        >
          {done} din {checks.length} bifate
        </span>
      </div>
      <p className="mb-4 text-ink-soft">
        Aceste sfaturi ajută textul să apară mai sus în căutări. Nu sunt obligatorii; documentul poate fi trimis și
        publicat oricum.
      </p>
      <ul className="space-y-3">
        {checks.map((c) => (
          <li key={c.title} className="flex gap-3">
            {c.ok ? (
              <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-emerald-700" aria-label="Bifat" />
            ) : (
              <CircleAlert className="mt-0.5 size-6 shrink-0 text-amber-600" aria-label="De îmbunătățit" />
            )}
            <p className="text-base">
              <strong>{c.title}.</strong> {c.text}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
