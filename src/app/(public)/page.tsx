import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpenCheck, Globe, PenLine } from "lucide-react";
import { DocumentGrid, FeaturedDocument } from "@/components/document-card";
import { ButtonLink, EmptyState, buttonClass, cn } from "@/components/ui";
import { countLabel } from "@/lib/labels";
import { getCategoriesWithPublished, getLatestPublished } from "@/lib/queries";
import { LOGO_PATH, SITE_DESCRIPTION, SITE_LANG, SITE_NAME, jsonLd, siteUrl, socialMeta } from "@/lib/site";
import { REVISTA, REVISTA_LINIE } from "@/lib/revista";
import { ColectivRedactie, EditorialSiSumar } from "@/components/revista-blocks";
import { MascotaErou } from "@/components/mascota";
import heroImage from "@/assets/biblioteca.webp";
import writeImage from "@/assets/pana-si-carte.webp";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} | Revistă trimestrială de literatură, Timișoara` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  ...socialMeta({ url: "/", title: SITE_NAME, description: SITE_DESCRIPTION }),
};

export default async function HomePage() {
  const [latest, categories] = await Promise.all([getLatestPublished(10), getCategoriesWithPublished()]);
  const [featured, ...rest] = latest;

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: siteUrl(),
      description: SITE_DESCRIPTION,
      inLanguage: SITE_LANG,
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${siteUrl()}/cautare?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl(),
      logo: `${siteUrl()}${LOGO_PATH}`,
      email: REVISTA.contact.emailuri[0],
      address: {
        "@type": "PostalAddress",
        streetAddress: REVISTA.contact.adresa,
        addressLocality: "Timișoara",
        addressRegion: "Timiș",
        postalCode: REVISTA.contact.codPostal,
        addressCountry: "RO",
      },
      founder: REVISTA.redactie
        .filter((r) => r.functie === "Director")
        .flatMap((r) => r.nume.map((name) => ({ "@type": "Person", name }))),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />

      {/* Prima impresie: fotografie de bibliotecă, titlul revistei și cele două drumuri principale */}
      <section className="mx-auto max-w-6xl px-4 pt-6">
        <div className="relative isolate overflow-hidden rounded-3xl bg-ink">
          <Image
            src={heroImage}
            alt=""
            fill
            preload
            placeholder="blur"
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="-z-10 object-cover opacity-60"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-ink/20" />
          <div className="grid md:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,42rem)_1fr]">
            <div className="px-7 pt-16 pb-10 text-paper sm:px-12 sm:pt-24 md:pr-4 md:pb-20 lg:pb-24">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-paper/70">{REVISTA_LINIE}</p>
              <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.1] text-balance sm:text-6xl">
                Cronici, eseuri, poezie și proză
              </h1>
              <p className="mt-5 text-xl leading-relaxed text-paper/85 text-pretty">
                Locul unde se întâlnesc scriitori de înaltă ținută intelectuală pentru a forma, prin propriile modele,
                generația de mâine. Magiștri și discipoli, scriitori consacrați și debutanți, reuniți prin viziune,
                dragoste pentru literatură și altruism, vor publica în paginile acestei reviste articole inedite, rod al
                seriozității, al culturii filologice și spirituale, precum și al responsabilității față de cuvântul
                scris.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#recente" className={cn(buttonClass("secondary", "lg"), "border-paper bg-paper text-ink hover:bg-white")}>
                  Citește cele mai noi texte
                  <ArrowRight className="size-5" aria-hidden />
                </a>
                <Link
                  href="/inregistrare"
                  className={cn(buttonClass("secondary", "lg"), "border-paper/40 bg-transparent text-paper hover:bg-white/10")}
                >
                  <PenLine className="size-5" aria-hidden />
                  Scrie pentru revistă
                </Link>
              </div>
            </div>
            <MascotaErou className="isolate px-7 md:pl-0 md:pr-10 md:pt-12 lg:pr-12" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <EditorialSiSumar categoriiActive={new Set(categories.map((c) => c.slug))} />

        {categories.length ? (
          <nav aria-labelledby="categorii-titlu" className="mt-14">
            <div className="mb-5 flex items-end justify-between gap-4">
              <h2 id="categorii-titlu" className="font-serif text-3xl font-bold">
                Citește pe categorii
              </h2>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/categorie/${c.slug}`}
                    title={c.description ?? undefined}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-5 py-4 shadow-sm transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md"
                  >
                    <span>
                      <span className="block font-serif text-xl font-bold group-hover:text-accent">{c.name}</span>
                      <span className="text-base text-muted">{countLabel(c.count, "text", "texte")}</span>
                    </span>
                    <ArrowRight
                      className="size-5 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-accent"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <section id="recente" className="mt-16 scroll-mt-28" aria-labelledby="recente-titlu">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
            <h2 id="recente-titlu" className="font-serif text-3xl font-bold sm:text-4xl">
              Cele mai noi texte
            </h2>
            {latest.length ? (
              <Link href="/texte" className="inline-flex items-center gap-2 text-lg font-semibold text-accent hover:underline">
                Vezi toate textele
                <ArrowRight className="size-5" aria-hidden />
              </Link>
            ) : null}
          </div>
          {featured ? (
            <div className="space-y-8 lg:space-y-10">
              <FeaturedDocument doc={featured} />
              {rest.length ? <DocumentGrid docs={rest} /> : null}
            </div>
          ) : (
            <EmptyState>Încă nu a fost publicat niciun text. Reveniți în curând.</EmptyState>
          )}
          {rest.length >= 3 ? (
            <div className="mt-10 text-center">
              <ButtonLink href="/texte" variant="secondary" size="lg">
                Vezi toate textele publicate
                <ArrowRight className="size-5" aria-hidden />
              </ButtonLink>
            </div>
          ) : null}
        </section>

        <ColectivRedactie />

        <WriteForUs />
      </div>
    </>
  );
}

/** Invitație pentru autori, cu drumul unui text explicat în trei pași. */
function WriteForUs() {
  const steps = [
    { icon: PenLine, title: "Scrieți textul", text: "Vă creați un cont gratuit și scrieți direct pe site, cu imagini." },
    {
      icon: BookOpenCheck,
      title: "Redacția îl citește",
      text: "Un corector îl citește cu atenție, iar tehnoredactorul îl pregătește.",
    },
    { icon: Globe, title: "Textul apare pe site", text: "După publicare, textul poate fi citit și distribuit de oricine." },
  ];
  return (
    <section className="mt-24 overflow-hidden rounded-3xl border border-line bg-white shadow-sm" aria-labelledby="scrie-titlu">
      <div className="grid lg:grid-cols-[1fr_1.1fr]">
        <div className="relative min-h-64 lg:min-h-full">
          <Image
            src={writeImage}
            alt=""
            fill
            placeholder="blur"
            sizes="(max-width: 1024px) 100vw, 540px"
            className="object-cover"
          />
        </div>
        <div className="p-8 sm:p-12">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Pentru autori</p>
          <h2 id="scrie-titlu" className="mt-3 font-serif text-3xl font-bold leading-tight sm:text-4xl">
            Aveți un text de publicat?
          </h2>
          <p className="mt-3 text-lg text-ink-soft">
            Primim cronici, recenzii, eseuri, poezie, proză scurtă și tot ce ține de viața literară.
          </p>
          <ol className="mt-8 space-y-6">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <s.icon className="size-6" aria-hidden />
                  <span className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
                    {i + 1}
                  </span>
                </span>
                <span>
                  <span className="block text-lg font-bold">{s.title}</span>
                  <span className="text-lg text-ink-soft">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/inregistrare" size="lg">
              <PenLine className="size-5" aria-hidden />
              Creează un cont de autor
            </ButtonLink>
            <ButtonLink href="/autentificare" variant="ghost" size="lg">
              Am deja cont
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
