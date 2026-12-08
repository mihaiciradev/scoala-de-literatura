"use client";

import { useState, useTransition } from "react";
import { History, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import { restoreVersion } from "@/app/actions/documents";
import { safely } from "@/lib/safely";
import { wordCount, type Block } from "@/lib/content";
import { DocumentContent } from "../document-content";
import { Button } from "../ui";

export type VersionItem = {
  id: string;
  title: string;
  excerpt: string | null;
  blocks: Block[];
  reason: string;
  userName: string | null;
  /** Data, deja scrisă frumos pe server. */
  when: string;
};

function describe(v: VersionItem) {
  const cine = v.userName ?? "cineva";
  switch (v.reason) {
    case "conflict":
      return `Ce a încercat ${cine} să salveze dintr-o fereastră mai veche (nu a ajuns în text)`;
    case "before_restore":
      return `Textul de dinainte ca ${cine} să readucă o versiune mai veche`;
    default:
      return `Textul de dinainte de modificările făcute de ${cine}`;
  }
}

/**
 * Lista versiunilor anterioare ale textului (doar pentru administrator).
 * Fiecare versiune se poate citi și se poate readuce; textul de acum se păstrează și el.
 */
export function VersionHistory({ versions, canRestore }: { versions: VersionItem[]; canRestore: boolean }) {
  const [confirm, setConfirm] = useState<VersionItem | null>(null);
  const [pending, startTransition] = useTransition();

  const restore = (v: VersionItem) =>
    startTransition(async () => {
      const res = await safely(() => restoreVersion(v.id));
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Versiunea a fost readusă.");
      setConfirm(null);
      // Reîncărcăm pagina ca editorul să arate textul readus.
      window.location.reload();
    });

  return (
    <section className="mt-14" aria-labelledby="versiuni-titlu">
      <h2 id="versiuni-titlu" className="flex items-center gap-3 font-serif text-2xl font-bold">
        <History className="size-6 text-accent" aria-hidden />
        Versiunile anterioare ale textului
      </h2>
      <p className="mb-5 mt-1 text-lg text-ink-soft">
        Site-ul păstrează singur copii ale textului, ca să nu se piardă nimic. Le vede doar administratorul.
        {canRestore
          ? " Puteți citi orice versiune și o puteți readuce; textul de acum se păstrează și el, ca o copie."
          : " Textul este publicat: ca să readuceți o versiune, retrageți-l mai întâi de pe site."}
      </p>

      {versions.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white p-5 text-lg text-ink-soft">
          Încă nu există copii. Prima copie se face automat la următoarea modificare a textului.
        </p>
      ) : (
        <ol className="space-y-3">
          {versions.map((v) => (
            <li key={v.id} className="rounded-2xl border border-line bg-white shadow-sm">
              <details className="group">
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-5 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0">
                    <span className="block text-base text-muted">{v.when}</span>
                    <span className="block text-lg font-semibold">{describe(v)}</span>
                    <span className="block text-base text-ink-soft">
                      „{v.title}” · {wordCount(v.blocks)} cuvinte
                    </span>
                  </span>
                  <span className="rounded-xl border-2 border-ink/15 px-4 py-2 text-base font-semibold group-open:bg-paper-dark">
                    <span className="group-open:hidden">Citește această versiune</span>
                    <span className="hidden group-open:inline">Ascunde textul</span>
                  </span>
                </summary>
                <div className="border-t border-line px-5 pb-6 pt-5 sm:px-8">
                  <h3 className="font-serif text-3xl font-bold leading-tight">{v.title}</h3>
                  {v.excerpt ? <p className="mt-2 font-serif text-xl italic text-ink-soft">{v.excerpt}</p> : null}
                  <div className="mt-6 max-w-[42rem]">
                    <DocumentContent blocks={v.blocks} />
                  </div>
                  {canRestore ? (
                    <Button variant="secondary" size="lg" className="mt-6" onClick={() => setConfirm(v)}>
                      <RotateCcw className="size-5" aria-hidden />
                      Readu această versiune
                    </Button>
                  ) : null}
                </div>
              </details>
            </li>
          ))}
        </ol>
      )}

      {confirm ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="readu-titlu"
          onClick={(e) => e.target === e.currentTarget && !pending && setConfirm(null)}
        >
          <div className="animate-fade-in w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h3 id="readu-titlu" className="font-serif text-2xl font-bold leading-snug">
                Readuceți această versiune?
              </h3>
              <button
                type="button"
                onClick={() => setConfirm(null)}
                className="rounded-lg p-1.5 hover:bg-paper-dark"
                aria-label="Închide"
              >
                <X className="size-6" />
              </button>
            </div>
            <p className="mt-3 text-lg text-ink-soft">
              Textul documentului va deveni cel din versiunea din {confirm.when}. Textul de acum <strong>nu se pierde</strong>:
              rămâne în lista de versiuni și îl puteți readuce oricând.
            </p>
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="secondary" size="lg" onClick={() => setConfirm(null)} disabled={pending}>
                Nu, renunț
              </Button>
              <Button size="lg" onClick={() => restore(confirm)} disabled={pending}>
                {pending ? "Se readuce…" : "Da, readu versiunea"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
