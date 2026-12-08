import type { NextConfig } from "next";

/**
 * Roboții care primesc titlul, descrierea și imaginea direct în <head> (fără „streaming”).
 * Lista implicită a Next.js, plus roboții principali ai motoarelor de căutare (Googlebot, Bing etc.)
 * și aplicațiile de mesagerie, ca metadatele să fie mereu acolo unde le caută.
 */
const HTML_LIMITED_BOTS =
  /Googlebot|[\w-]-Google|Google-[\w-]|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|msnbot|applebot|facebookexternalhit|facebookcatalog|meta-externalagent|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|TelegramBot|Viber|SkypeUriPreview|Pinterest|SeznamBot|PetalBot|Yeti|googleweblight/i;

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Fiecare publicare are codul ei. Dacă o pagină deschisă de dinainte de o actualizare cere ceva de la
  // versiunea nouă, browserul reîncarcă pagina în loc să afișeze o eroare.
  deploymentId: process.env.VERCEL_DEPLOYMENT_ID,
  htmlLimitedBots: HTML_LIMITED_BOTS,
  images: {
    formats: ["image/avif", "image/webp"],
    // Producție: imaginile stau în Vercel Blob. Local: sunt servite din /api/fisiere/.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com", pathname: "/**" }],
    localPatterns: [{ pathname: "/api/fisiere/**", search: "" }],
  },
  partialPrefetching: true,
  // Pe producție, adresa veche de pe vercel.app trimite permanent la domeniul principal.
  async redirects() {
    if (process.env.VERCEL_ENV !== "production") return [];
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "scoala-de-literatura.vercel.app" }],
        destination: "https://www.scoala-de-literatura.ro/:path*",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
