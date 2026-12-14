import "server-only";
import { io } from "next/cache";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { withExplicitSsl } from "./db-url";

/**
 * Pe Vercel, integrarea Prisma Postgres oferă și o conexiune prin pool
 * (DATABASE_URL_POOLED), potrivită pentru funcțiile serverless. Migrările
 * folosesc în continuare conexiunea directă DATABASE_URL (vezi prisma.config.ts).
 */
function connectionString() {
  const pooled = process.env.DATABASE_URL_POOLED;
  if (pooled && /^postgres(ql)?:\/\//.test(pooled)) return pooled;
  return process.env.DATABASE_URL!;
}

function createClient() {
  const adapter = new PrismaPg({ connectionString: withExplicitSsl(connectionString()) });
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
