import Link from "next/link";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-forms";
import { Card, HelpBox } from "@/components/ui";

export const metadata: Metadata = { title: "Intră în cont", robots: { index: false, follow: true } };

export default function LoginPage() {
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-[1fr_1fr]">
      <Card className="p-8">
        <h1 className="mb-6 font-serif text-3xl font-bold">Intră în cont</h1>
        <LoginForm />
      </Card>
      <div className="space-y-6">
        <HelpBox title="Cum intrați în cont">
          <ol>
            <li>Scrieți adresa de email cu care v-ați creat contul.</li>
            <li>Scrieți parola. Puteți apăsa „Arată” ca să vedeți ce ați scris.</li>
            <li>Apăsați butonul roșu „Intră în cont”.</li>
          </ol>
          <p>După autentificare veți ajunge în „Panoul meu”, unde vedeți tot ce aveți de făcut.</p>
        </HelpBox>
        <p className="text-lg">
          Nu aveți cont?{" "}
          <Link href="/inregistrare" className="font-semibold text-accent underline underline-offset-4">
            Creați un cont nou
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
