import type { Metadata } from "next";
import { ArrowLeft, KeyRound, Phone, UserCog } from "lucide-react";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = { title: "Am uitat parola", robots: { index: false, follow: true } };

const steps = [
  {
    icon: Phone,
    title: "Luați legătura cu administratorul",
    text: "Telefonic sau prin email. Spuneți-i adresa de email cu care v-ați creat contul.",
  },
  {
    icon: KeyRound,
    title: "Primiți o parolă temporară",
    text: "Administratorul vă setează o parolă nouă din panoul lui și v-o comunică.",
  },
  {
    icon: UserCog,
    title: "Alegeți-vă propria parolă",
    text: "Intrați cu parola temporară, apoi mergeți la „Contul meu” și alegeți o parolă pe care o rețineți ușor.",
  },
];

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="rounded-3xl border border-line bg-white p-7 shadow-sm sm:p-12">
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">Ați uitat parola?</h1>
        <p className="mt-3 text-xl leading-relaxed text-ink-soft">
          Nu este nicio problemă. Site-ul nu trimite emailuri, așa că parola nouă o primiți de la administrator, în
          trei pași simpli:
        </p>
        <ol className="mt-8 space-y-6">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span className="relative flex size-14 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                <s.icon className="size-7" aria-hidden />
                <span className="absolute -right-1 -top-1 flex size-7 items-center justify-center rounded-full bg-accent text-base font-bold text-white">
                  {i + 1}
                </span>
              </span>
              <span className="pt-1">
                <span className="block text-xl font-bold">{s.title}</span>
                <span className="text-lg text-ink-soft">{s.text}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-10 border-t border-line pt-6">
          <ButtonLink href="/autentificare" variant="secondary" size="lg">
            <ArrowLeft className="size-5" aria-hidden />
            Înapoi la intrarea în cont
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
