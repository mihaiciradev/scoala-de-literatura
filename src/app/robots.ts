import type { MetadataRoute } from "next";
import { INDEXABLE, siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Copiile de probă de pe Vercel nu trebuie indexate deloc.
  if (!INDEXABLE) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/panou", "/api/", "/autentificare", "/inregistrare", "/parola-uitata", "/cautare", "/prezentare"],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
