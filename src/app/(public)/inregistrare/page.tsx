import Link from "next/link";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";
import registerImage from "@/assets/caiet-si-stilou.webp";

export const metadata: Metadata = { title: "Creează cont", robots: { index: false, follow: true } };

export default function RegisterPage() {
  return (
    <AuthShell
      title="Creează un cont de autor"
      subtitle="Durează un minut. Cu acest cont puteți scrie și trimite texte revistei."
      image={registerImage}
      quote={{
        text: "Scrieți, iar redacția are grijă de restul.",
        note: "Fiecare text este citit de un corector și pregătit de un tehnoredactor înainte de publicare.",
      }}
      below={
        <p className="text-center text-lg text-ink-soft">
          Faceți parte din redacție (corector sau tehnoredactor)? Creați-vă contul, apoi cereți administratorului să
          vă schimbe rolul.
        </p>
      }
    >
      <RegisterForm />
      <p className="mt-8 text-lg">
        Aveți deja cont?{" "}
        <Link href="/autentificare" className="font-semibold text-accent underline underline-offset-4">
          Intrați în cont
        </Link>
      </p>
    </AuthShell>
  );
}
