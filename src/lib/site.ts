/** Date generale despre site, folosite pentru SEO (metadate, sitemap, date structurate). */

export const SITE_NAME = "Școala de Literatură";
export const SITE_DESCRIPTION =
  "Revistă trimestrială de literatură din Timișoara: editoriale, cronici literare, eseuri, poezie, proză scurtă, traduceri, interviuri și evocări.";
export const SITE_LOCALE = "ro_RO";
export const SITE_LANG = "ro-RO";

/**
 * Adresa publică a site-ului, fără „/” la final.
 * NEXT_PUBLIC_SITE_URL are prioritate (ex. https://scoala-de-literatura.ro).
 * Pe Vercel, altfel, se folosește domeniul de producție al proiectului.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;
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
