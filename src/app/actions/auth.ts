"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession } from "@/lib/session";
import { getCurrentUser } from "@/lib/auth";
import {
  WINDOW_MINUTES,
  blockedMessage,
  clearLoginFailures,
  clientIp,
  loginBlockedMinutes,
  recordLoginFailure,
} from "@/lib/login-limit";

export type FormState = { error?: string; success?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    // Câmpul acceptă și un nume de utilizator simplu (ex. contul „admin”).
    return { error: "Vă rugăm să completați adresa de email și parola." };
  }

  // Protecție împotriva ghicirii parolei: după prea multe greșeli, intrarea e blocată temporar
  // (chiar și cu parola corectă), până trece intervalul sau administratorul setează o parolă nouă.
  const ip = await clientIp();
  const waitMinutes = await loginBlockedMinutes(email, ip);
  if (waitMinutes > 0) return { error: blockedMessage(waitMinutes) };

  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    const remaining = await recordLoginFailure(email, ip);
    if (remaining === 0) return { error: blockedMessage(WINDOW_MINUTES) };
    const warning =
      remaining <= 2
        ? ` Atenție: mai aveți ${remaining === 1 ? "o singură încercare" : "2 încercări"} înainte ca intrarea să fie blocată pentru ${WINDOW_MINUTES} minute.`
        : "";
    return {
      error:
        "Adresa de email sau parola nu este corectă. Verificați dacă tasta Caps Lock este apăsată și încercați din nou." +
        warning,
    };
  }
  if (!user.active) {
    return { error: "Acest cont a fost dezactivat. Vă rugăm să luați legătura cu administratorul." };
  }

  await clearLoginFailures(email);
  await createSession(user.id);
  redirect("/panou");
}

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (name.length < 3) return { error: "Vă rugăm să scrieți numele complet (cel puțin 3 litere)." };
  if (!EMAIL_RE.test(email)) return { error: "Adresa de email nu pare corectă. Exemplu: nume@exemplu.ro" };
  if (password.length < 8) return { error: "Parola trebuie să aibă cel puțin 8 caractere." };
  if (password !== confirm) return { error: "Cele două parole nu sunt identice. Vă rugăm să le scrieți din nou." };

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Există deja un cont cu această adresă de email. Încercați să vă autentificați." };
  }

  const user = await db.user.create({
    data: { name, email, passwordHash: await hashPassword(password), role: "WRITER" },
  });
  await createSession(user.id);
  redirect("/panou?bun-venit=1");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/autentificare");
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 3) return { error: "Numele trebuie să aibă cel puțin 3 litere." };
  await db.user.update({ where: { id: user.id }, data: { name } });
  return { success: "Numele a fost salvat." };
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/autentificare");
  const current = String(formData.get("current") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const row = await db.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await verifyPassword(current, row.passwordHash))) {
    return { error: "Parola actuală nu este corectă." };
  }
  if (password.length < 8) return { error: "Parola nouă trebuie să aibă cel puțin 8 caractere." };
  if (password !== confirm) return { error: "Cele două parole noi nu sunt identice." };

  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(password) } });
  return { success: "Parola a fost schimbată. Data viitoare vă veți autentifica cu parola nouă." };
}
