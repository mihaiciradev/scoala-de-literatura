"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { PUBLIC_TAG } from "@/lib/queries";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { generateReadablePassword, hashPassword } from "@/lib/password";
import { slugify } from "@/lib/slug";
import { clearLoginFailures } from "@/lib/login-limit";
import type { Role } from "@/generated/prisma/enums";

type Result = { ok: true; message: string; password?: string } | { ok: false; error: string };

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/autentificare");
  if (user.role !== "ADMIN") redirect("/panou?acces=interzis");
  return user;
}

const ROLES: Role[] = ["ADMIN", "WRITER", "CORRECTOR", "TYPESETTER"];

export async function changeRole(userId: string, role: Role): Promise<Result> {
  const admin = await requireAdmin();
  if (!ROLES.includes(role)) return { ok: false, error: "Rol necunoscut." };
  if (userId === admin.id && role !== "ADMIN") {
    return { ok: false, error: "Nu vă puteți scoate singur rolul de administrator. Rugați alt administrator." };
  }
  await db.user.update({ where: { id: userId }, data: { role } });
  return { ok: true, message: "Rolul a fost schimbat." };
}

export async function resetPassword(userId: string): Promise<Result> {
  await requireAdmin();
  const password = generateReadablePassword();
  const user = await db.user.update({
    where: { id: userId },
    data: { passwordHash: await hashPassword(password) },
    select: { email: true },
  });
  await db.session.deleteMany({ where: { userId } });
  // Dacă persoana era blocată după prea multe încercări greșite, o deblocăm.
  await clearLoginFailures(user.email);
  return { ok: true, message: "Parola nouă a fost setată.", password };
}

export async function setActive(userId: string, active: boolean): Promise<Result> {
  const admin = await requireAdmin();
  if (userId === admin.id) return { ok: false, error: "Nu vă puteți dezactiva propriul cont." };
  await db.user.update({ where: { id: userId }, data: { active } });
  if (!active) await db.session.deleteMany({ where: { userId } });
  return { ok: true, message: active ? "Contul a fost reactivat." : "Contul a fost dezactivat." };
}

async function uniqueCategorySlug(name: string, excludeId?: string) {
  const base = slugify(name);
  let slug = base;
  for (let i = 2; ; i++) {
    const taken = await db.category.findFirst({ where: { slug, id: excludeId ? { not: excludeId } : undefined } });
    if (!taken) return slug;
    slug = `${base}-${i}`;
  }
}

export async function saveCategory(input: {
  id?: string;
  name: string;
  description: string;
  parentId: string | null;
}): Promise<Result> {
  await requireAdmin();
  const name = input.name.trim();
  if (name.length < 2) return { ok: false, error: "Numele categoriei trebuie să aibă cel puțin 2 litere." };
  const description = input.description.trim() || null;
  let parentId = input.parentId || null;

  if (parentId) {
    const parent = await db.category.findUnique({ where: { id: parentId } });
    if (!parent) return { ok: false, error: "Categoria părinte nu mai există." };
    if (parent.parentId) {
      return { ok: false, error: "O subcategorie nu poate avea la rândul ei subcategorii. Alegeți o categorie principală." };
    }
    if (input.id && parentId === input.id) parentId = null;
  }

  if (input.id) {
    if (parentId) {
      const children = await db.category.count({ where: { parentId: input.id } });
      if (children > 0) {
        return { ok: false, error: "Această categorie are subcategorii, deci nu poate deveni ea însăși subcategorie." };
      }
    }
    await db.category.update({ where: { id: input.id }, data: { name, description, parentId } });
    updateTag(PUBLIC_TAG);
    return { ok: true, message: "Categoria a fost salvată." };
  }

  const last = await db.category.findFirst({ orderBy: { position: "desc" }, select: { position: true } });
  await db.category.create({
    data: { name, description, parentId, slug: await uniqueCategorySlug(name), position: (last?.position ?? 0) + 1 },
  });
  updateTag(PUBLIC_TAG);
  return { ok: true, message: "Categoria a fost adăugată." };
}

export async function deleteCategory(id: string): Promise<Result> {
  await requireAdmin();
  const [docs, children] = await Promise.all([
    db.document.count({ where: { categoryId: id } }),
    db.category.count({ where: { parentId: id } }),
  ]);
  if (children > 0) {
    return { ok: false, error: "Categoria are subcategorii. Ștergeți sau mutați mai întâi subcategoriile." };
  }
  if (docs > 0) {
    return {
      ok: false,
      error: `Categoria conține ${docs} ${docs === 1 ? "document" : "documente"}. Mutați-le mai întâi în altă categorie.`,
    };
  }
  await db.category.delete({ where: { id } });
  updateTag(PUBLIC_TAG);
  return { ok: true, message: "Categoria a fost ștearsă." };
}

export async function moveCategory(id: string, dir: -1 | 1): Promise<Result> {
  await requireAdmin();
  const cat = await db.category.findUnique({ where: { id } });
  if (!cat) return { ok: false, error: "Categoria nu mai există." };
  const siblings = await db.category.findMany({
    where: { parentId: cat.parentId },
    orderBy: [{ position: "asc" }, { name: "asc" }],
  });
  const i = siblings.findIndex((s) => s.id === id);
  const j = i + dir;
  if (j < 0 || j >= siblings.length) return { ok: true, message: "" };
  [siblings[i], siblings[j]] = [siblings[j], siblings[i]];
  await Promise.all(siblings.map((s, k) => db.category.update({ where: { id: s.id }, data: { position: k } })));
  return { ok: true, message: "Ordinea a fost schimbată." };
}
