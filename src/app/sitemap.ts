import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { absoluteUrl, siteUrl } from "@/lib/site";

/**
 * Harta site-ului pentru motoarele de căutare: prima pagină, toate textele publicate
 * (cu imaginea principală) și categoriile care au cel puțin un text publicat.
 * Se generează la fiecare cerere, deci un text nou apare imediat după publicare.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const docs = await db.document.findMany({
    where: { status: "PUBLISHED", slug: { not: null } },
    orderBy: { publishedAt: "desc" },
    select: {
      slug: true,
      updatedAt: true,
      publishedAt: true,
      categoryId: true,
      images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
    },
  });

  const categories = await db.category.findMany({
    select: { id: true, slug: true, parentId: true },
  });

  // Ultima publicare din fiecare categorie (inclusiv subcategoriile, pentru categoria părinte).
  const lastByCategory = new Map<string, Date>();
  const bump = (id: string, date: Date) => {
    const prev = lastByCategory.get(id);
    if (!prev || prev < date) lastByCategory.set(id, date);
  };
  for (const d of docs) {
    if (!d.categoryId) continue;
    const date = d.updatedAt;
    bump(d.categoryId, date);
    const parentId = categories.find((c) => c.id === d.categoryId)?.parentId;
    if (parentId) bump(parentId, date);
  }

  const latest = docs[0]?.updatedAt;

  return [
    { url: base, lastModified: latest, changeFrequency: "daily", priority: 1 },
    { url: `${base}/texte`, lastModified: latest, changeFrequency: "daily", priority: 0.7 },
    { url: `${base}/cum-functioneaza`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/echipa`, changeFrequency: "yearly", priority: 0.5 },
    ...categories
      .filter((c) => lastByCategory.has(c.id))
      .map((c) => ({
        url: `${base}/categorie/${c.slug}`,
        lastModified: lastByCategory.get(c.id),
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ...docs.map((d) => ({
      url: `${base}/articol/${d.slug}`,
      lastModified: d.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: d.images[0] ? [absoluteUrl(d.images[0].url)] : undefined,
    })),
  ];
}
