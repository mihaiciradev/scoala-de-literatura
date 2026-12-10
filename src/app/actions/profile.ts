"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

type Result = { ok: true; message: string } | { ok: false; error: string };

/**
 * Alege cu ce nume scrie utilizatorul de acum înainte: unul dintre subprofilurile lui
 * sau numele propriu (null). Textele noi primesc acest autor.
 */
export async function chooseSubprofile(subprofileId: string | null): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) redirect("/autentificare");
  let name = user.name;
  if (subprofileId) {
    const sub = await db.subprofile.findFirst({
      where: { id: subprofileId, userId: user.id },
      select: { name: true },
    });
    if (!sub) return { ok: false, error: "Acest subprofil nu mai există. Reîncărcați pagina." };
    name = sub.name;
  }
  await db.user.update({ where: { id: user.id }, data: { activeSubprofileId: subprofileId } });
  return { ok: true, message: `Acum scrieți ca ${name}.` };
}
