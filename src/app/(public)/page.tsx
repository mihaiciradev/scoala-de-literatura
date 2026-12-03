import Link from "next/link";
import type { Metadata } from "next";
import { PenLine } from "lucide-react";
import { DocumentGrid, FeaturedDocument } from "@/components/document-card";
import { ButtonLink, EmptyState } from "@/components/ui";
import { getCategoriesWithPublished, getLatestPublished } from "@/lib/queries";
import { SITE_DESCRIPTION, SITE_LANG, SITE_NAME, jsonLd, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} | Revistă de presă literară` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", title: SITE_NAME, description: SITE_DESCRIPTION },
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
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl(),
      logo: `${siteUrl()}/icon.svg`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <section className="py-12 sm:py-16">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Revistă de presă literară</p>
        <h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold leading-tight text-balance sm:text-5xl">
          Cronici, eseuri, poezie și proză
        </h1>
        <p className="mt-4 max-w-2xl text-xl text-ink-soft text-pretty">
          Școala de Literatură publică texte de presă literară: editoriale, recenzii, interviuri, evocări și
          semnalări de apariții editoriale.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/inregistrare" size="lg">
            <PenLine className="size-5" aria-hidden />
            Vreau să scriu
          </ButtonLink>
          <ButtonLink href="#recente" variant="secondary" size="lg">
            Citește cele mai noi texte
          </ButtonLink>
        </div>
      </section>

      {categories.length ? (
        <nav aria-labelledby="categorii-titlu" className="mb-12">
          <h2 id="categorii-titlu" className="mb-3 font-serif text-2xl font-bold">
            Citește pe categorii
          </h2>
          <ul className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/categorie/${c.slug}`}
                  title={c.description ?? undefined}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-line bg-white px-4 py-2 text-lg transition-colors duration-200 hover:border-accent hover:text-accent"
                >
                  <span className="font-semibold">{c.name}</span>
                  <span className="text-base text-muted">({c.count})</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <section id="recente" className="scroll-mt-24" aria-labelledby="recente-titlu">
        <h2 id="recente-titlu" className="mb-6 border-b border-line pb-3 font-serif text-3xl font-bold">
          Cele mai noi texte
        </h2>
        {featured ? (
          <div className="space-y-8">
            <FeaturedDocument doc={featured} />
            {rest.length ? <DocumentGrid docs={rest} /> : null}
          </div>
        ) : (
          <EmptyState>Încă nu a fost publicat niciun text. Reveniți în curând.</EmptyState>
        )}
      </section>
    </div>
  );
}
