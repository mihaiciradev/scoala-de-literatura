import "server-only";
import { db } from "./db";
import type { Prisma } from "@/generated/prisma/client";

export const listSelect = {
  id: true,
  title: true,
  status: true,
  updatedAt: true,
  submittedAt: true,
  publishedAt: true,
  slug: true,
  author: { select: { id: true, name: true } },
  subprofile: { select: { name: true } },
  corrector: { select: { id: true, name: true } },
  typesetter: { select: { id: true, name: true } },
  category: { select: { name: true } },
  events: {
    where: { note: { not: null } },
    orderBy: { createdAt: "desc" as const },
    take: 1,
    select: { note: true, toStatus: true, createdAt: true, user: { select: { name: true } } },
  },
} satisfies Prisma.DocumentSelect;

export type DocumentListItem = Prisma.DocumentGetPayload<{ select: typeof listSelect }>;

export async function listDocuments(where: Prisma.DocumentWhereInput, take = 100) {
  return db.document.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take,
    select: listSelect,
  });
}
