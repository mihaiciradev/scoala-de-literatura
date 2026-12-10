import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import { makeExcerpt, parseBlocks, wordCount } from "./content";
import { bylineOf } from "./byline";

/** Toate categoriile, ca listă plată ordonată (părinte, apoi subcategoriile lui). */
export async function getCategoryOptions() {
  const all = await db.category.findMany({
    orderBy: [{ position: "asc" }, { name: "asc" }],
    select: { id: true, name: true, parentId: true, description: true },
  });
  const out: { id: string; label: string; description: string | null }[] = [];
  for (const parent of all.filter((c) => !c.parentId)) {
    out.push({ id: parent.id, label: parent.name, description: parent.description });
    for (const child of all.filter((c) => c.parentId === parent.id)) {
      out.push({ id: child.id, label: `${parent.name} › ${child.name}`, description: child.description });
    }
  }
  return out;
}

const cardSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  content: true,
  publishedAt: true,
  author: { select: { name: true } },
  subprofile: { select: { name: true } },
  category: { select: { name: true, slug: true } },
  images: { orderBy: { position: "asc" as const }, take: 1, select: { url: true, caption: true } },
};

export type DocumentCardData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  publishedAt: Date | null;
  authorName: string;
  category: { name: string; slug: string } | null;
  thumbnail: string | null;
  /** Text alternativ pentru imagine: descrierea ei sau, dacă lipsește, titlul textului. */
  thumbnailAlt: string;
  /** Minute de citit (aprox. 200 de cuvinte pe minut). */
  minutes: number;
};

type CardRow = {
  id: string;
  title: string;
  slug: string | null;
  excerpt: string | null;
  content: unknown;
  publishedAt: Date | null;
  author: { name: string };
  subprofile: { name: string } | null;
  category: { name: string; slug: string } | null;
  images: { url: string; caption: string | null }[];
};

export function readingMinutes(words: number) {
  return Math.max(1, Math.round(words / 200));
}

function toCard(d: CardRow): DocumentCardData {
  const blocks = parseBlocks(d.content);
  return {
    id: d.id,
    title: d.title,
    slug: d.slug ?? d.id,
    excerpt: d.excerpt?.trim() || makeExcerpt(blocks),
    publishedAt: d.publishedAt,
    authorName: bylineOf(d),
    category: d.category,
    thumbnail: d.images[0]?.url ?? null,
    thumbnailAlt: d.images[0]?.caption || d.title,
    minutes: readingMinutes(wordCount(blocks)),
  };
}

export async function getLatestPublished(limit = 9) {
  const rows = await db.document.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    take: limit,
    select: cardSelect,
  });
  return rows.map(toCard);
}

/** Categoriile principale care au cel puțin un text publicat (inclusiv în subcategorii). */
export async function getCategoriesWithPublished() {
  "use cache";
  cacheTag(PUBLIC_TAG);
  cacheLife("minutes");
  const cats = await db.category.findMany({
    where: { parentId: null },
    orderBy: [{ position: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      children: { select: { id: true } },
    },
  });
  const counts = await db.document.groupBy({
    by: ["categoryId"],
    where: { status: "PUBLISHED" },
    _count: { _all: true },
  });
  const countMap = new Map(counts.map((c) => [c.categoryId, c._count._all]));
  return cats
    .map((c) => ({
      ...c,
      count: [c.id, ...c.children.map((ch) => ch.id)].reduce((n, id) => n + (countMap.get(id) ?? 0), 0),
    }))
    .filter((c) => c.count > 0);
}

export async function getCategoryBySlug(slug: string) {
  return db.category.findUnique({
    where: { slug },
    include: {
      parent: { select: { name: true, slug: true } },
      children: { orderBy: [{ position: "asc" }, { name: "asc" }], select: { id: true, name: true, slug: true } },
    },
  });
}

export const PAGE_SIZE = 12;

export async function getPublishedInCategories(categoryIds: string[], page: number) {
  const where = { status: "PUBLISHED" as const, categoryId: { in: categoryIds } };
  const [rows, total] = await Promise.all([
    db.document.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: cardSelect,
    }),
    db.document.count({ where }),
  ]);
  return { items: rows.map(toCard), total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** Toate textele publicate, pe pagini (arhiva revistei). */
export async function getPublishedPage(page: number) {
  const where = { status: "PUBLISHED" as const };
  const [rows, total] = await Promise.all([
    db.document.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: cardSelect,
    }),
    db.document.count({ where }),
  ]);
  return { items: rows.map(toCard), total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** Fără diacritice și cu litere mici, ca „toamna” să găsească „Toamnă”. */
export function normalizeSearch(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Caută în titlu, autor, categorie, descriere și în tot textul.
 * Toate cuvintele căutate trebuie să apară; potrivirile din titlu sau autor vin primele.
 */
export async function searchPublished(query: string, limit = 40) {
  const words = normalizeSearch(query)
    .split(" ")
    .filter((w) => w.length > 1);
  if (!words.length) return [];
  const rows = await db.document.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    select: cardSelect,
  });
  const scored: { row: CardRow; score: number }[] = [];
  for (const row of rows) {
    const head = normalizeSearch(`${row.title} ${bylineOf(row)} ${row.category?.name ?? ""}`);
    const body = normalizeSearch(
      `${row.excerpt ?? ""} ${parseBlocks(row.content)
        .map((b) => b.text)
        .join(" ")}`,
    );
    let score = 0;
    let all = true;
    for (const w of words) {
      if (head.includes(w)) score += 3;
      else if (body.includes(w)) score += 1;
      else {
        all = false;
        break;
      }
    }
    if (all) scored.push({ row, score });
  }
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => toCard(x.row));
}

export async function getPublishedBySlug(slug: string) {
  return db.document.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      author: { select: { name: true } },
      subprofile: { select: { name: true } },
      category: { include: { parent: { select: { name: true, slug: true } } } },
      images: { orderBy: { position: "asc" } },
    },
  });
}

export async function getRelated(categoryId: string | null, excludeId: string) {
  if (!categoryId) return [];
  const rows = await db.document.findMany({
    where: { status: "PUBLISHED", categoryId, id: { not: excludeId } },
    orderBy: { publishedAt: "desc" },
    take: 3,
    select: cardSelect,
  });
  return rows.map(toCard);
}

/** Eticheta pentru datele publice păstrate în cache (titluri pentru metadate etc.). */
export const PUBLIC_TAG = "public-content";

/** Date pentru <title> și descrierea unui articol publicat (în cache, invalidat la publicare). */
export async function getArticleMeta(slug: string) {
  "use cache";
  cacheTag(PUBLIC_TAG);
  cacheLife("minutes");
  const doc = await db.document.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: {
      title: true,
      excerpt: true,
      content: true,
      publishedAt: true,
      updatedAt: true,
      author: { select: { name: true } },
      subprofile: { select: { name: true } },
      category: { select: { name: true, slug: true } },
      images: {
        orderBy: { position: "asc" },
        take: 1,
        select: { url: true, width: true, height: true, caption: true },
      },
    },
  });
  if (!doc) return null;
  const cover = doc.images[0];
  return {
    title: doc.title,
    description: metaDescription(doc.excerpt || makeExcerpt(parseBlocks(doc.content), 160)),
    publishedAt: doc.publishedAt?.toISOString() ?? null,
    updatedAt: doc.updatedAt.toISOString(),
    authorName: bylineOf(doc),
    category: doc.category,
    image: cover
      ? { url: cover.url, width: cover.width, height: cover.height, alt: cover.caption || doc.title }
      : null,
  };
}

/** Descriere pentru motoarele de căutare: maxim ~160 de caractere, tăiată la un cuvânt întreg. */
export function metaDescription(text: string, max = 160) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return t.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

export async function getCategoryMeta(slug: string) {
  "use cache";
  cacheTag(PUBLIC_TAG);
  cacheLife("minutes");
  return db.category.findUnique({ where: { slug }, select: { name: true, description: true } });
}
