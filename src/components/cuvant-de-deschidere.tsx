"use client";

import { useEffect, useRef } from "react";
import { BookOpen, ExternalLink, X } from "lucide-react";
import { REVISTA } from "@/lib/revista";
import { buttonClass, cn } from "./ui";

const ANCORA = "#cuvant-de-deschidere";

/** Textul cu titlurile de cărți (scrise între steluțe în date) puse cu litere înclinate. */
export function TextCuItalice({ text }: { text: string }) {
  return <>{text.split("*").map((bucata, i) => (i % 2 ? <em key={i}>{bucata}</em> : bucata))}</>;
}

/** Linkul „Despre noi” de sub moto; se deschide într-un tab nou. */
export function DespreNoiLink({ className }: { className?: string }) {
  const { despreNoi } = REVISTA.editorial;
  return (
    <a
      href={despreNoi.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-2 text-lg font-semibold text-accent-dark underline decoration-accent/40 underline-offset-4 hover:decoration-accent",
        className,
      )}
    >
      {despreNoi.text}
      <ExternalLink className="size-4 shrink-0" aria-hidden />
      <span className="sr-only"> (se deschide într-o filă nouă)</span>
    </a>
  );
}

/**
 * Butonul „Citește tot cuvântul de deschidere” și fereastra cu textul întreg.
 * Textul este în pagină de la început (îl găsesc și motoarele de căutare); fereastra doar îl arată.
 * Se închide cu butonul „Închide”, cu tasta Esc sau cu un clic în afara ferestrei.
 */
export function CuvantDeDeschidere({ className }: { className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { editorial } = REVISTA;

  // O adresă cu #cuvant-de-deschidere deschide direct fereastra (util când trimiteți linkul cuiva).
  useEffect(() => {
    const verifica = () => {
      if (window.location.hash === ANCORA && !ref.current?.open) ref.current?.showModal();
    };
    verifica();
    window.addEventListener("hashchange", verifica);
    return () => window.removeEventListener("hashchange", verifica);
  }, []);

  const inchide = () => ref.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        aria-haspopup="dialog"
        className={cn(buttonClass("primary", "lg"), className)}
      >
        <BookOpen className="size-5" aria-hidden />
        Citește tot cuvântul de deschidere
      </button>

      <dialog
        ref={ref}
        aria-labelledby="cuvant-titlu"
        onClick={(e) => e.target === e.currentTarget && inchide()}
        onClose={() => {
          if (window.location.hash === ANCORA) history.replaceState(null, "", window.location.pathname + window.location.search);
        }}
        className="fereastra-cuvant m-auto w-[min(48rem,calc(100vw-1.5rem))] max-w-none rounded-3xl bg-paper p-0 text-ink shadow-2xl backdrop:bg-ink/75 backdrop:backdrop-blur-[2px]"
      >
        <div className="flex max-h-[92dvh] flex-col">
          <header className="flex items-center justify-between gap-4 border-b border-line bg-white/70 px-5 py-3 sm:px-8">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">
              Editorial <span className="hidden text-muted sm:inline">· {REVISTA.an} • {REVISTA.numar}</span>
            </p>
            <button type="button" onClick={inchide} className={buttonClass("secondary", "md")}>
              <X className="size-5" aria-hidden />
              Închide
            </button>
          </header>

          <div className="overflow-y-auto overscroll-contain px-6 py-10 sm:px-14 sm:py-14">
            <article>
              <h2 id="cuvant-titlu" className="text-center font-serif text-4xl font-bold text-balance sm:text-5xl">
                {editorial.titlu}
              </h2>
              <Ornament />
              <div className="prose-literary has-dropcap mt-10">
                {editorial.paragrafe.map((p, i) => (
                  <p key={i}>
                    <TextCuItalice text={p} />
                  </p>
                ))}
              </div>
              <p
                className="mt-10 text-center font-serif text-2xl font-bold uppercase tracking-[0.18em] text-accent sm:text-3xl"
                lang="la"
              >
                {editorial.moto}
              </p>
              <p className="mt-3 text-center">
                <DespreNoiLink />
              </p>
              <footer className="mt-10 text-right">
                <p className="font-serif text-xl font-bold uppercase tracking-[0.12em]">{editorial.autor}</p>
                <p className="mt-1 text-lg text-muted">{editorial.rol}</p>
              </footer>
            </article>

            <div className="mt-12 flex justify-center border-t border-line pt-8">
              <button type="button" onClick={inchide} className={buttonClass("secondary", "lg")}>
                <X className="size-5" aria-hidden />
                Închide și revino la prima pagină
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}

/** Mic ornament tipografic sub titlu. */
function Ornament() {
  return (
    <div className="mt-5 flex items-center justify-center gap-3 text-accent/70" aria-hidden>
      <span className="h-px w-16 bg-current" />
      <span className="font-serif text-xl">❦</span>
      <span className="h-px w-16 bg-current" />
    </div>
  );
}
