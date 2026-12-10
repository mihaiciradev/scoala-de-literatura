import "server-only";
import { db } from "./db";

export type WritingIdentity = {
  /** Numele propriu al contului. */
  ownName: string;
  /** Subprofilurile contului, în ordine alfabetică. Gol = contul nu are subprofiluri. */
  subprofiles: { id: string; name: string }[];
  /** Subprofilul ales acum (null = scrie cu numele propriu). */
  active: { id: string; name: string } | null;
};

/** Cu ce nume scrie acum utilizatorul și ce alte nume poate alege (pentru antet și pentru textele noi). */
export async function getWritingIdentity(userId: string): Promise<WritingIdentity | null> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      activeSubprofileId: true,
      subprofiles: { orderBy: { name: "asc" }, select: { id: true, name: true } },
    },
  });
  if (!user) return null;
  const active = user.subprofiles.find((s) => s.id === user.activeSubprofileId) ?? null;
  return { ownName: user.name, subprofiles: user.subprofiles, active };
}
