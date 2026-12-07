import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ExternalLink, Mail, MapPin } from "lucide-react";
import { Avatar } from "@/components/ui";
import { REVISTA, REVISTA_LINIE } from "@/lib/revista";
import { SITE_NAME, jsonLd, siteUrl } from "@/lib/site";

const conducere = REVISTA.redactie.filter((r) => r.conducere);

const description = `Colectivul de redacție al revistei ${SITE_NAME}, Timișoara: ${conducere
  .map((r) => `${r.functie.toLowerCase()}: ${r.nume.join(", ")}`)
  .join("; ")}.`;

export const metadata: Metadata = {
  title: "Echipa",
  description,
  alternates: { canonical: "/echipa" },
  openGraph: { url: "/echipa", title: `Echipa · ${SITE_NAME}`, description },
};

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
          member: { "@type": "Person", name: nume },
        })),
      ),
    },
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">{REVISTA_LINIE}</p>
        <h1 className="mt-3 font-serif text-4xl font-bold sm:text-5xl">Echipa revistei</h1>
        <p className="mt-4 text-xl leading-relaxed text-ink-soft">
          Colectivul de redacție al Școlii de Literatură: oamenii care au grijă ca fiecare număr să ajungă la cititori.
        </p>
      </header>

      <div className="mt-14 space-y-12">
        {REVISTA.redactie.map((r) => (
          <section key={r.functie} aria-labelledby={`functie-${r.functie}`}>
            <h2
              id={`functie-${r.functie}`}
              className="flex items-center gap-4 text-base font-bold uppercase tracking-[0.18em] text-accent"
            >
              {r.functie}
              <span className="h-px flex-1 bg-line" aria-hidden />
            </h2>

            {r.conducere ? (
              <ul className="mt-5 space-y-4">
                {r.nume.map((nume) => {
                  const p = persoane[nume];
                  return (
                    <li
                      key={nume}
                      className="flex flex-col gap-5 rounded-3xl border border-line bg-white p-6 shadow-sm sm:flex-row sm:items-start sm:p-8"
                    >
                      <Avatar name={nume} className="size-20 text-3xl" />
                      <div className="min-w-0">
                        <h3 className="font-serif text-2xl font-bold sm:text-3xl">{nume}</h3>
                        {p?.descriere ? <p className="mt-2 text-lg leading-relaxed text-ink-soft">{p.descriere}</p> : null}
                        {p?.email || p?.link ? (
                          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                            {p.email ? (
                              <a
                                href={`mailto:${p.email}`}
                                className="inline-flex items-center gap-2 break-all text-lg font-semibold text-accent hover:underline"
                              >
                                <Mail className="size-5 shrink-0" aria-hidden />
                                {p.email}
                              </a>
                            ) : null}
                            {p.link ? (
                              <a
                                href={p.link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-lg font-semibold text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
                              >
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
              <ul className="mt-5 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
                {r.nume.map((nume) => (
                  <li key={nume} className="flex items-center gap-4 px-6 py-4 sm:px-8">
                    <Avatar name={nume} />
                    <span className="font-serif text-xl font-semibold">{nume}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <section className="mt-16 grid gap-6 rounded-3xl bg-accent-soft p-8 sm:p-10 lg:grid-cols-2" aria-labelledby="contact-titlu">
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
