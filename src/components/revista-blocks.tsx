import Link from "next/link";
import { ArrowRight, Mail, MapPin, Quote, Users } from "lucide-react";
import { REVISTA, REVISTA_LINIE } from "@/lib/revista";
import { cn } from "./ui";
import { Portret } from "./portret";
import { CuvantDeDeschidere, DespreNoiLink, TextCuItalice } from "./cuvant-de-deschidere";

/** Cuvântul de deschidere al directorului și sumarul numărului curent, unul lângă altul. */
export function EditorialSiSumar({ categoriiActive }: { categoriiActive: Set<string> }) {
  const { editorial, sumar } = REVISTA;
  const link = (slug?: string) => (slug && categoriiActive.has(slug) ? `/categorie/${slug}` : null);

  return (
    <section className="mt-14 grid gap-6 lg:grid-cols-[1.1fr_1fr]" aria-label={`Numărul curent: ${REVISTA_LINIE}`}>
      <article
        id="cuvant-de-deschidere"
        className="relative flex scroll-mt-28 flex-col overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-sm sm:p-10"
      >
        <Quote className="absolute -right-4 -top-4 size-40 rotate-180 text-accent/5" aria-hidden />
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Editorial</p>
        <h2 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">{editorial.titlu}</h2>
        <div className="prose-literary has-dropcap mt-6">
          <p className="mb-0!">
            <TextCuItalice text={editorial.paragrafe[0]} />
          </p>
        </div>
        <p className="mt-4 font-serif text-2xl leading-none text-muted" aria-hidden>
          […]
        </p>
        <p className="mt-6 font-serif text-2xl font-bold uppercase tracking-[0.16em] text-accent" lang="la">
          {editorial.moto}
        </p>
        <p className="mt-3">
          <DespreNoiLink />
        </p>
        <div className="mt-auto pt-8">
          <div className="flex items-center gap-3 border-t border-line pt-6">
            <Portret nume={editorial.autor} className="size-16 rounded-full ring-2 ring-white shadow-sm" sizes="64px" />
            <p className="leading-tight">
              <span className="block font-serif text-lg font-bold">{editorial.autor}</span>
              <span className="text-base text-muted">{editorial.rol}</span>
            </p>
          </div>
          <CuvantDeDeschidere className="mt-6 w-full" />
        </div>
      </article>

      <nav className="rounded-3xl bg-ink p-8 text-paper shadow-sm sm:p-10" aria-labelledby="sumar-titlu">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-paper/60">
          {REVISTA.an} • {REVISTA.numar}
        </p>
        <h2 id="sumar-titlu" className="mt-2 font-serif text-3xl font-bold">
          Sumarul numărului
        </h2>
        <ol className="mt-6 space-y-4">
          {sumar.map((s) => {
            const href = link(s.categorie);
            const titlu = (
              <>
                {s.titlu}
                {s.detaliu ? <span className="font-sans text-base font-normal text-paper/60"> ({s.detaliu})</span> : null}
              </>
            );
            return (
              <li key={s.nr} className="grid grid-cols-[2.5rem_1fr] gap-x-2">
                <span className="pt-0.5 font-serif text-lg font-bold text-paper/50">{s.nr}.</span>
                <div>
                  <p className="font-serif text-lg font-bold leading-snug">
                    {href ? (
                      <Link href={href} className="underline-offset-4 hover:underline">
                        {titlu}
                      </Link>
                    ) : (
                      titlu
                    )}
                  </p>
                  {s.autori.length ? (
                    <p className="mt-0.5 text-base leading-snug text-paper/75">{s.autori.join(", ")}</p>
                  ) : null}
                  {s.sub?.map((x) => (
                    <p key={x.titlu} className="mt-1 text-base leading-snug text-paper/75">
                      <span className="font-semibold text-paper/90">{x.titlu}:</span> {x.autori.join(", ")}
                    </p>
                  ))}
                  {s.rubrici?.length ? (
                    <ul className="mt-1 space-y-0.5 text-base leading-snug text-paper/75">
                      {s.rubrici.map((r) => (
                        <li key={r.titlu}>
                          <span className="font-semibold text-paper/90">{r.titlu}</span>, de {r.autor}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-8 border-t border-white/10 pt-5 text-base text-paper/70">
          Macheta revistei: <span className="font-semibold text-paper">{REVISTA.macheta.titlu}</span>,{" "}
          {REVISTA.macheta.material}, de {REVISTA.macheta.autor}
        </p>
      </nav>
    </section>
  );
}

/** Colectivul de redacție, adresa și emailurile redacției. */
export function ColectivRedactie() {
  const functii = REVISTA.redactie;
  const { contact } = REVISTA;
  return (
    <section className="mt-24" aria-labelledby="redactie-titlu">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Oamenii revistei</p>
          <h2 id="redactie-titlu" className="mt-1 font-serif text-3xl font-bold sm:text-4xl">
            Colectivul de redacție
          </h2>
        </div>
        <Link href="/echipa" className="inline-flex items-center gap-2 text-lg font-semibold text-accent hover:underline">
          <Users className="size-5" aria-hidden />
          Cunoașteți echipa
          <ArrowRight className="size-5" aria-hidden />
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <dl className="divide-y divide-line rounded-3xl border border-line bg-white px-7 shadow-sm sm:px-9">
          {functii.map((r) => (
            <div key={r.functie} className="grid gap-x-8 gap-y-1.5 py-5 sm:grid-cols-[13rem_1fr]">
              <dt className="pt-3 text-sm font-bold uppercase tracking-[0.14em] text-muted">{r.functie}</dt>
              <dd>
                <ul className="space-y-2.5">
                  {r.nume.map((n) => (
                    <li
                      key={n}
                      className={cn(
                        "flex items-center gap-3 font-serif font-semibold leading-snug",
                        r.conducere ? "text-xl" : "text-lg",
                      )}
                    >
                      <Portret
                        nume={n}
                        className={cn("rounded-full", r.conducere ? "size-12" : "size-10")}
                        initialeClass={r.conducere ? "text-base" : "text-sm"}
                        sizes="48px"
                      />
                      {n}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>

        <address className="flex flex-col gap-5 rounded-3xl bg-accent-soft p-7 not-italic sm:p-9">
          <h3 className="font-serif text-2xl font-bold">Adresa redacției</h3>
          <p className="flex gap-3 text-lg leading-relaxed">
            <MapPin className="mt-1 size-5 shrink-0 text-accent" aria-hidden />
            <span>
              {contact.adresa}
              <br />
              {contact.localitate}
              <br />
              Cod poștal {contact.codPostal}
            </span>
          </p>
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-[0.14em] text-muted">Scrieți-ne</p>
            <ul className="space-y-2">
              {contact.emailuri.map((e) => (
                <li key={e}>
                  <a href={`mailto:${e}`} className="flex items-center gap-3 break-all text-lg font-semibold text-accent-dark hover:underline">
                    <Mail className="size-5 shrink-0" aria-hidden />
                    {e}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </address>
      </div>
    </section>
  );
}
