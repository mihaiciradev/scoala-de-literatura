import { io } from "next/cache";
import { AlertTriangle } from "lucide-react";
import { getShellUser } from "@/lib/auth";

/** De la această dată, membrii redacției (toți în afară de Scriitori) văd avertismentul. */
const WARN_FROM = new Date("2027-10-01T00:00:00+03:00").getTime();

async function warningPeriodStarted() {
  await io();
  return Date.now() >= WARN_FROM;
}

/**
 * Avertisment fix despre expirarea domeniului scoala-de-literatura.ro.
 * Apare doar utilizatorilor autentificați care NU sunt Scriitori, începând cu 1 octombrie 2027.
 */
export async function DomainExpiryWarning() {
  const user = await getShellUser();
  if (!user || user.role === "WRITER") return null;
  if (!(await warningPeriodStarted())) return null;

  return (
    <div role="alert" className="border-b-4 border-red-700 bg-red-50 text-red-950">
      <p className="mx-auto flex max-w-7xl items-start gap-3 px-4 py-4 text-lg font-semibold">
        <AlertTriangle className="mt-0.5 size-7 shrink-0 text-red-700" aria-hidden />
        <span>
          Domeniul va expira în 2 decembrie 2027. Verifică ROTLD, adresa de email cira_anisoara@yahoo.com
        </span>
      </p>
    </div>
  );
}
