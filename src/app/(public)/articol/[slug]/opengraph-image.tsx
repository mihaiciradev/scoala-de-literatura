import { readFile } from "node:fs/promises";
import { OG_SIZE, ogCard } from "@/lib/og-card";
import { getArticleMeta } from "@/lib/queries";
import { localFilePath } from "@/lib/storage";
import { SITE_NAME } from "@/lib/site";

export const alt = `Text publicat în ${SITE_NAME}`;
export const size = OG_SIZE;
export const contentType = "image/png";

/**
 * Încarcă fotografia principală ca „data URL”, ca generatorul de imagini să nu mai
 * descarce nimic singur. Doar JPEG și PNG; orice problemă = card fără fotografie.
 */
async function loadCover(url: string): Promise<string | null> {
  try {
    let bytes: Buffer;
    let type: string;
    if (url.startsWith("/api/fisiere/")) {
      const file = localFilePath(url.slice("/api/fisiere/".length));
      if (!file) return null;
      bytes = await readFile(file);
      type = /\.png$/i.test(file) ? "image/png" : "image/jpeg";
    } else {
      const res = await fetch(url);
      if (!res.ok) return null;
      type = res.headers.get("content-type")?.split(";")[0] ?? "";
      bytes = Buffer.from(await res.arrayBuffer());
    }
    if (type !== "image/jpeg" && type !== "image/png") return null;
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const meta = await getArticleMeta(slug);
  if (!meta) return ogCard({ title: SITE_NAME });

  return ogCard({
    title: meta.title,
    kicker: meta.category?.name,
    byline: meta.authorName,
    background: meta.image ? await loadCover(meta.image.url) : null,
  });
}
