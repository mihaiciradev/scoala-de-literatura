import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { cacheLife } from "next/cache";
import { db } from "./db";
import { getSessionUserId } from "./session";
import type { Role } from "@/generated/prisma/enums";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

/** Utilizatorul autentificat (sau null). Rezultatul e refolosit în aceeași cerere. */
export const getCurrentUser = cache(loadCurrentUser);

async function loadCurrentUser(): Promise<CurrentUser | null> {
  const userId = await getSessionUserId();
  if (!userId) return null;
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true, active: true },
  });
  if (!user || !user.active) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

/**
 * Utilizatorul pentru afișare în antet/meniu (nume, rol). Rezultatul poate fi păstrat
 * câteva minute în browser, ca navigarea în panou să fie instantanee.
 * NU se folosește pentru verificări de acces — pentru asta există getCurrentUser/requireUser.
 */
export async function getShellUser(): Promise<CurrentUser | null> {
  "use cache: private";
  cacheLife("minutes");
  return loadCurrentUser();
}

/** Cere autentificare; opțional limitează la anumite roluri (administratorul are mereu acces). */
export async function requireUser(roles?: Role[]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/autentificare");
  if (roles && user.role !== "ADMIN" && !roles.includes(user.role)) {
    redirect("/panou?acces=interzis");
  }
  return user;
}
