import "server-only";
import { io } from "next/cache";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function createClient() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
  return new PrismaClient({ adapter }).$extends({
    query: {
      // Fiecare interogare este IO: anunțăm Next.js înainte ca Prisma să citească
      // valori instabile (ex. crypto.getRandomValues) în timpul pre-randării.
      async $allOperations({ args, query }) {
        await io();
        return query(args);
      },
    },
  });
}

type Db = ReturnType<typeof createClient>;
const globalForPrisma = globalThis as unknown as { prisma?: Db };

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
