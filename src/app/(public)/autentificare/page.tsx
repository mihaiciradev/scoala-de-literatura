import Link from "next/link";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";
import loginImage from "@/assets/carti-vechi.webp";

export const metadata: Metadata = { title: "Intră în cont", robots: { index: false, follow: true } };

export default function LoginPage() {
  return (
    <AuthShell
      title="Intră în cont"
      subtitle="Pentru autori și pentru echipa redacției."
      image={loginImage}
      quote={{
        text: "Bine ați revenit la Școala de Literatură.",
        note: "După ce intrați, ajungeți în „Panoul meu”, unde vedeți tot ce aveți de făcut.",
      }}
    >
      <LoginForm />
      <div className="mt-8 rounded-2xl bg-paper p-5 text-lg">
        <p className="font-semibold">Nu aveți încă un cont?</p>
        <p className="mt-1 text-ink-soft">
          Contul este gratuit și vă permite să trimiteți texte revistei.{" "}
          <Link href="/inregistrare" className="font-semibold text-accent underline underline-offset-4">
            Creați un cont nou
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
