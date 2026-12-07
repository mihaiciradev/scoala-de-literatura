import { OG_SIZE, ogCard } from "@/lib/og-card";
import { getCategoryMeta } from "@/lib/queries";
import { SITE_NAME } from "@/lib/site";

export const alt = `Categorie din revista ${SITE_NAME}`;
export const size = OG_SIZE;
export const contentType = "image/png";

/** Imaginea de previzualizare a unei categorii: numele categoriei pe cardul revistei. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategoryMeta(slug);
  return ogCard({
    title: category?.name ?? SITE_NAME,
    kicker: "Categorie",
    byline: category?.description ?? "Texte publicate în revistă",
  });
}
