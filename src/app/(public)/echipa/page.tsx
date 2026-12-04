import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Mail, MapPin } from "lucide-react";
import { Avatar } from "@/components/ui";
import { REVISTA, REVISTA_LINIE } from "@/lib/revista";
import { SITE_NAME, jsonLd, siteUrl } from "@/lib/site";

const description = `Oamenii care conduc ${SITE_NAME}, revistă trimestrială de literatură din Timișoara: ${REVISTA.echipa
  .map((p) => `${p.nume} (${p.functie.toLowerCase()})`)
  .join(", ")}.`;

export const metadata: Metadata = {
  title: "Echipa",
  description,
  alternates: { canonical: "/echipa" },
  openGraph: { url: "/echipa", title: `Echipa · ${SITE_NAME}`, description },
};

export default function TeamPage() {
  const { contact } = REVISTA;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `Echipa ${SITE_NAME}`,
    url: `${siteUrl()}/echipa`,
    about: {
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl(),
      member: REVISTA.echipa.map((p) => ({
        "@type": "OrganizationRole",
        roleName: p.functie,
        member: { "@type": "Person", name: p.nume },
      })),
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">{REVISTA_LINIE}</p>
        <h1 className="mt-3 font-serif text-4xl font-bold sm:text-5xl">Echipa revistei</h1>
        <p className="mt-4 text-xl leading-relaxed text-ink-soft">
          Oamenii care conduc Școala de Literatură și au grijă ca fiecare număr să ajungă la cititori.
        </p>
      </header>

      <ul className="mt-12 grid gap-6 sm:grid-cols-2">
        {REVISTA.echipa.map((p) => (
          <li
            key={p.nume}
            className="flex flex-col gap-5 rounded-3xl border border-line bg-white p-7 shadow-sm sm:flex-row sm:p-8"
          >
            <Avatar name={p.nume} className="size-20 text-3xl" />
            <div className="min-w-0">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent">{p.functie}</p>
              <h2 className="mt-1 font-serif text-2xl font-bold">{p.nume}</h2>
              <p className="mt-2 text-lg leading-relaxed text-ink-soft">{p.descriere}</p>
              {p.email ? (
                <a
                  href={`mailto:${p.email}`}
                  className="mt-4 inline-flex items-center gap-2 break-all text-lg font-semibold text-accent hover:underline"
                >
                  <Mail className="size-5 shrink-0" aria-hidden />
                  {p.email}
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      <section className="mt-12 grid gap-6 rounded-3xl bg-accent-soft p-8 sm:p-10 lg:grid-cols-2" aria-labelledby="contact-titlu">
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
