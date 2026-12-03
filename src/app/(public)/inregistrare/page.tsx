import Link from "next/link";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth-forms";
import { Card, HelpBox } from "@/components/ui";

export const metadata: Metadata = { title: "Creează cont", robots: { index: false, follow: true } };

export default function RegisterPage() {
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-[1fr_1fr]">
      <Card className="p-8">
        <h1 className="mb-6 font-serif text-3xl font-bold">Creează un cont</h1>
        <RegisterForm />
      </Card>
      <div className="space-y-6">
        <HelpBox title="Ce înseamnă un cont nou">
          <p>
            Orice cont nou este un cont de <strong>Scriitor</strong>. Cu el puteți scrie texte și le puteți trimite
            la corectură. După corectare și tehnoredactare, textele sunt publicate pe site.
          </p>
          <p>
            Dacă faceți parte din echipa redacției (corector, tehnoredactor), creați-vă contul și cereți
            administratorului să vă schimbe rolul.
          </p>
        </HelpBox>
        <p className="text-lg">
          Aveți deja cont?{" "}
          <Link href="/autentificare" className="font-semibold text-accent underline underline-offset-4">
            Intrați în cont
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
