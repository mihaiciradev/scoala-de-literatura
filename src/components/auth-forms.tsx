"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { login, register } from "@/app/actions/auth";
import { FormMessage } from "./form-message";
import { SubmitButton } from "./submit-button";
import { FieldHint, inputClass, labelClass } from "./ui";

function PasswordField({
  name,
  label,
  hint,
  autoComplete,
}: {
  name: string;
  label: string;
  hint?: string;
  autoComplete: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          required
          autoComplete={autoComplete}
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="shrink-0 rounded-lg border-2 border-ink/20 bg-white px-3 text-base font-semibold hover:bg-paper-dark"
          aria-label={visible ? "Ascunde parola" : "Arată parola"}
        >
          {visible ? "Ascunde" : "Arată"}
        </button>
      </div>
      {hint ? <FieldHint>{hint}</FieldHint> : null}
    </div>
  );
}

export function LoginForm() {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-5">
      <FormMessage state={state} />
      <div>
        <label htmlFor="email" className={labelClass}>
          Adresa de email
        </label>
        <input
          id="email"
          name="email"
          type="text"
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          autoComplete="username"
          className={inputClass}
        />
      </div>
      <PasswordField name="password" label="Parola" autoComplete="current-password" />
      <SubmitButton size="lg" className="w-full" pendingText="Se verifică…">
        Intră în cont
      </SubmitButton>
      <p className="text-center text-lg">
        <Link href="/parola-uitata" className="font-semibold text-accent underline underline-offset-4">
          Am uitat parola
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(register, undefined);
  return (
    <form action={action} className="space-y-5">
      <FormMessage state={state} />
      <div>
        <label htmlFor="name" className={labelClass}>
          Numele complet
        </label>
        <input id="name" name="name" required autoComplete="name" className={inputClass} />
        <FieldHint>Acest nume va apărea ca autor sub textele publicate.</FieldHint>
      </div>
      <div>
        <label htmlFor="email" className={labelClass}>
          Adresa de email
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
        <FieldHint>O veți folosi pentru a intra în cont.</FieldHint>
      </div>
      <PasswordField
        name="password"
        label="Parola"
        autoComplete="new-password"
        hint="Cel puțin 8 caractere. Notați-o undeva sigur: parola nu poate fi recuperată prin email."
      />
      <PasswordField name="confirm" label="Scrieți parola încă o dată" autoComplete="new-password" />
      <SubmitButton size="lg" className="w-full" pendingText="Se creează contul…">
        Creează contul
      </SubmitButton>
    </form>
  );
}
