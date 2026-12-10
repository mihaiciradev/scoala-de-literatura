import type { Metadata } from "next";

/** Date generale despre site, folosite pentru SEO (metadate, sitemap, date structurate). */

export const SITE_NAME = "Școala de Literatură";
export const SITE_DESCRIPTION =
  "Revistă trimestrială de literatură din Timișoara: editoriale, cronici literare, eseuri, poezie, proză scurtă, traduceri, interviuri și evocări.";
export const SITE_LOCALE = "ro_RO";
export const SITE_LANG = "ro-RO";

/** Domeniul principal al site-ului. Adresele fără „www” și cele de pe vercel.app trimit aici. */
export const PRODUCTION_URL = "https://www.scoala-de-literatura.ro";

/** Site-ul public (producția). Copiile de probă de pe Vercel nu trebuie să apară în Google. */
export const IS_PRODUCTION = process.env.VERCEL_ENV === "production";

/** Local (fără Vercel) lăsăm indexarea pornită, ca metadatele să arate la fel ca pe site. */
export const INDEXABLE = !process.env.VERCEL_ENV || IS_PRODUCTION;

/**
 * Adresa publică a site-ului, fără „/” la final.
 * Pe producție este întotdeauna domeniul principal, ca toate adresele canonice, sitemap-ul
 * și datele structurate să arate spre el. NEXT_PUBLIC_SITE_URL se folosește doar în rest.
 */
export function siteUrl(): string {
  if (IS_PRODUCTION) return PRODUCTION_URL;
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const preview = process.env.VERCEL_URL?.trim();
  if (preview) return `https://${preview.replace(/\/+$/, "")}`;
  return "http://localhost:1011";
}

/** Transformă o cale („/articol/x”) sau o adresă relativă de imagine într-o adresă completă. */
export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${siteUrl()}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

/** Date structurate (JSON-LD) sigure pentru inserare în <script>. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Sigla revistei pentru Google (imagine pătrată, PNG). */
export const LOGO_PATH = "/icon-512.png";

/** Imaginea implicită de previzualizare (generată de src/app/opengraph-image.tsx). */
export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}, revistă trimestrială de literatură din Timișoara`,
};

type OpenGraph = NonNullable<Metadata["openGraph"]>;

/**
 * Metadatele pentru distribuirea pe Facebook, WhatsApp, X etc.
 * Next.js NU combină câmpurile „openGraph” din layout cu cele din pagină (pagina le înlocuiește
 * pe toate), așa că numele site-ului, limba și imaginea trebuie puse în fiecare pagină: le pune funcția asta.
 * `ownImage: true` = pagina are propriul fișier opengraph-image (ex. articolele), nu punem imaginea implicită.
 */
export function socialMeta(
  og: OpenGraph & { title: string; description: string; url: string },
  { ownImage = false }: { ownImage?: boolean } = {},
): Pick<Metadata, "openGraph" | "twitter"> {
  const images = ownImage ? undefined : [DEFAULT_OG_IMAGE];
  return {
    openGraph: {
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      type: "website",
      ...(images ? { images } : {}),
      ...og,
    } as OpenGraph,
    twitter: {
      card: "summary_large_image",
      title: og.title,
      description: og.description,
      ...(images ? { images } : {}),
    },
  };
}

/** Google Analytics 4 (proprietatea site-ului). Pornește doar după acordul vizitatorului. */
export const GA_MEASUREMENT_ID = "G-Y9Y6HND5Y8";

/**
 * Măsurăm doar site-ul public. Local și pe copiile de probă nu, ca vizitele de test să nu apară
 * în statistici. Pentru o probă locală: ANALYTICS_LOCAL=1 în .env.local.
 */
export const ANALYTICS_ID = IS_PRODUCTION || process.env.ANALYTICS_LOCAL === "1" ? GA_MEASUREMENT_ID : null;
