import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ExternalLink, Mail, MapPin } from "lucide-react";
import { Portret } from "@/components/portret";
import { REVISTA, REVISTA_LINIE } from "@/lib/revista";
import { SITE_NAME, jsonLd, siteUrl, socialMeta } from "@/lib/site";

const numeFunctie = (functie: string) =>
  REVISTA.redactie.find((r) => r.functie === functie)?.nume.join(" și ") ?? "";

// Scurtă (sub 160 de caractere), ca Google să o arate întreagă.
const description = `Echipa revistei ${SITE_NAME} din Timișoara: director ${numeFunctie("Director")}, redactor-șef ${numeFunctie(
  "Redactor-șef",
)}, redactori și corectori.`;

export const metadata: Metadata = {
  title: "Echipa",
  description,
  alternates: { canonical: "/echipa" },
  ...socialMeta({ url: "/echipa", title: `Echipa · ${SITE_NAME}`, description }),
};

const legatura =
  "inline-flex items-center gap-2 text-lg font-semibold text-accent-dark underline decoration-accent/40 underline-offset-4 hover:decoration-accent";

export default function TeamPage() {
  const { contact, persoane } = REVISTA;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `Echipa ${SITE_NAME}`,
    url: `${siteUrl()}/echipa`,
    about: {
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl(),
      member: REVISTA.redactie.flatMap((r) =>
        r.nume.map((nume) => ({
          "@type": "OrganizationRole",
          roleName: r.functie,
          member: { "@type": "Person", name: nume, ...(persoane[nume]?.link ? { sameAs: persoane[nume].link?.url } : {}) },
        })),
      ),
    },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">{REVISTA_LINIE}</p>
        <h1 className="mt-3 font-serif text-4xl font-bold sm:text-5xl">Echipa revistei</h1>
        <p className="mt-4 text-xl leading-relaxed text-ink-soft">
          Colectivul de redacție al Școlii de Literatură: oamenii care au grijă ca fiecare număr să ajungă la cititori.
        </p>
      </header>

      <div className="mt-16 space-y-16">
        {REVISTA.redactie.map((r, idx) => (
          <section key={r.functie} aria-labelledby={`functie-${idx}`}>
            <h2
              id={`functie-${idx}`}
              className="flex items-center gap-4 text-base font-bold uppercase tracking-[0.18em] text-accent"
            >
              {r.functie}
              <span className="h-px flex-1 bg-line" aria-hidden />
            </h2>

            {r.conducere || r.cuDescriere ? (
              <ul className="mt-6 space-y-6">
                {r.nume.map((nume, i) => {
                  const p = persoane[nume];
                  return (
                    <li
                      key={nume}
                      className="grid gap-6 overflow-hidden rounded-3xl border border-line bg-white p-5 shadow-sm sm:grid-cols-[12rem_1fr] sm:items-center sm:gap-9 sm:p-6 lg:grid-cols-[15rem_1fr]"
                    >
                      <Portret
                        nume={nume}
                        alt={nume}
                        sizes="(max-width: 640px) 90vw, 240px"
                        preload={idx === 0 && i === 0}
                        className="aspect-square w-full max-w-72 rounded-2xl shadow-sm ring-1 ring-black/5 sm:max-w-none"
                        initialeClass="text-6xl"
                      />
                      <div className="min-w-0 pb-2 sm:py-2 sm:pr-4">
                        <h3 className="font-serif text-3xl font-bold leading-tight sm:text-4xl">{nume}</h3>
                        {p?.descriere ? (
                          <p className="mt-4 text-lg leading-relaxed text-ink-soft text-pretty">{p.descriere}</p>
                        ) : null}
                        {p?.email || p?.link ? (
                          <div className="mt-5 flex flex-wrap gap-x-7 gap-y-3">
                            {p.email ? (
                              <a href={`mailto:${p.email}`} className={`${legatura} break-all`}>
                                <Mail className="size-5 shrink-0" aria-hidden />
                                {p.email}
                              </a>
                            ) : null}
                            {p.link ? (
                              <a href={p.link.url} target="_blank" rel="noopener noreferrer" className={legatura}>
                                <ExternalLink className="size-5 shrink-0" aria-hidden />
                                {p.link.text}
                                <span className="sr-only"> (se deschide într-o filă nouă)</span>
                              </a>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
                {r.nume.map((nume) => (
                  <li key={nume}>
                    <Portret
                      nume={nume}
                      alt={nume}
                      sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 240px"
                      className="aspect-square w-full rounded-2xl shadow-sm ring-1 ring-black/5"
                      initialeClass="text-5xl"
                    />
                    <p className="mt-3 font-serif text-xl font-semibold leading-snug">{nume}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <section className="mt-20 grid gap-6 rounded-3xl bg-accent-soft p-8 sm:p-10 lg:grid-cols-2" aria-labelledby="contact-titlu">
        <div>
          <h2 id="contact-titlu" className="font-serif text-3xl font-bold">
            Scrieți-ne
          </h2>
          <p className="mt-3 text-lg text-ink-soft">
            Pentru colaborări, propuneri de texte sau întrebări despre revistă, ne puteți scrie la oricare dintre
            adresele de mai jos.
          </p>
          <address className="mt-5 flex gap-3 text-lg not-italic leading-relaxed">
            <MapPin className="mt-1 size-5 shrink-0 text-accent" aria-hidden />
            <span>
              {contact.adresa}
              <br />
              {contact.localitate}, cod poștal {contact.codPostal}
            </span>
          </address>
        </div>
        <div className="flex flex-col justify-center gap-3">
          {contact.emailuri.map((e) => (
            <a
              key={e}
              href={`mailto:${e}`}
              className="flex items-center gap-3 break-all rounded-2xl bg-white px-5 py-4 text-lg font-semibold shadow-sm transition-shadow hover:shadow-md"
            >
              <Mail className="size-5 shrink-0 text-accent" aria-hidden />
              {e}
            </a>
          ))}
          <Link href="/cum-functioneaza" className="mt-2 inline-flex items-center gap-2 text-lg font-semibold text-accent hover:underline">
            Vreți să publicați? Vedeți cum funcționează
            <ArrowRight className="size-5" aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  );
}
