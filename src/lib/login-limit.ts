import "server-only";
import { headers } from "next/headers";
import { db } from "./db";
import { countLabel } from "./labels";

/**
 * Limitarea încercărilor de autentificare (protecție împotriva ghicirii parolelor).
 * Încercările greșite se păstrează în baza de date, pentru că pe Vercel rulează
 * mai multe instanțe ale serverului, care nu au memorie comună.
 */

export const WINDOW_MINUTES = 15;
/** Încercări greșite permise pentru un cont, în fereastra de timp. */
export const MAX_PER_ACCOUNT = 5;
/** Încercări greșite permise de la aceeași adresă de rețea (pentru toate conturile). */
const MAX_PER_IP = 20;

const WINDOW_MS = WINDOW_MINUTES * 60 * 1000;

export async function clientIp(): Promise<string | null> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || null;
}

/** Câte minute mai durează blocarea, dacă există prea multe eșecuri în fereastră. */
function minutesBlocked(failures: { createdAt: Date }[], max: number, now: number): number {
  if (failures.length < max) return 0;
  // Sortate crescător: blocarea ține până când cea mai veche încercare relevantă iese din fereastră.
  const unlockAt = failures[failures.length - max].createdAt.getTime() + WINDOW_MS;
  return Math.max(1, Math.ceil((unlockAt - now) / 60000));
}

async function recentFailures(where: { identifier: string } | { ip: string }, since: Date) {
  return db.loginAttempt.findMany({
    where: { ...where, createdAt: { gte: since } },
    orderBy: { createdAt: "asc" },
    select: { createdAt: true },
  });
}

/** Returnează numărul de minute de așteptare (0 = se poate încerca). */
export async function loginBlockedMinutes(identifier: string, ip: string | null): Promise<number> {
  const now = Date.now();
  const since = new Date(now - WINDOW_MS);
  const [byAccount, byIp] = await Promise.all([
    recentFailures({ identifier }, since),
    ip ? recentFailures({ ip }, since) : Promise.resolve([]),
  ]);
  return Math.max(minutesBlocked(byAccount, MAX_PER_ACCOUNT, now), minutesBlocked(byIp, MAX_PER_IP, now));
}

/** Înregistrează o încercare greșită și întoarce câte încercări mai are contul. */
export async function recordLoginFailure(identifier: string, ip: string | null): Promise<number> {
  const now = Date.now();
  await db.loginAttempt.create({ data: { identifier, ip } });
  // Curățenie: încercările mai vechi de o zi nu mai contează.
  await db.loginAttempt.deleteMany({ where: { createdAt: { lt: new Date(now - 24 * 60 * 60 * 1000) } } });
  const count = await db.loginAttempt.count({
    where: { identifier, createdAt: { gte: new Date(now - WINDOW_MS) } },
  });
  return Math.max(0, MAX_PER_ACCOUNT - count);
}

/** Șterge încercările greșite ale unui cont (la autentificare reușită sau la parolă nouă). */
export async function clearLoginFailures(identifier: string) {
  await db.loginAttempt.deleteMany({ where: { identifier: identifier.toLowerCase() } });
}

export function blockedMessage(minutes: number) {
  const m = countLabel(minutes, "minut", "minute");
  return `Au fost prea multe încercări greșite. Din motive de siguranță, intrarea în cont este blocată pentru încă ${m}. Așteptați, apoi încercați din nou. Dacă v-ați uitat parola, cereți administratorului o parolă nouă — atunci contul se deblochează imediat.`;
}
