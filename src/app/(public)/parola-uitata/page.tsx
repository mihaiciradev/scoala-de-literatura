import type { Metadata } from "next";
import { ButtonLink, Card } from "@/components/ui";

export const metadata: Metadata = { title: "Am uitat parola", robots: { index: false, follow: true } };

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Card className="space-y-4 p-8 text-lg leading-relaxed">
        <h1 className="font-serif text-3xl font-bold">Ați uitat parola?</h1>
        <p>
          Nu vă faceți griji. Site-ul <strong>nu trimite emailuri</strong>, așa că parola nu poate fi recuperată
          automat.
        </p>
        <p className="font-semibold">Ce trebuie să faceți:</p>
        <ol className="ml-6 list-decimal space-y-2">
          <li>Luați legătura cu administratorul site-ului (telefonic sau prin email).</li>
          <li>Spuneți-i adresa de email cu care v-ați creat contul.</li>
          <li>Administratorul vă va da o parolă nouă, temporară.</li>
          <li>
            Intrați în cont cu parola temporară, apoi mergeți la <strong>„Contul meu”</strong> și alegeți o parolă
            nouă, pe care să o rețineți.
          </li>
        </ol>
        <div className="pt-2">
          <ButtonLink href="/autentificare" variant="secondary">
            ← Înapoi la intrarea în cont
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
