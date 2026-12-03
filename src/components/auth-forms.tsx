"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { AlertTriangle, Eye, EyeOff } from "lucide-react";
import { login, register } from "@/app/actions/auth";
import { FormMessage } from "./form-message";
import { SubmitButton } from "./submit-button";
import { FieldHint, cn, inputClass, labelClass } from "./ui";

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
  const [capsLock, setCapsLock] = useState(false);
  const checkCaps = (e: React.KeyboardEvent<HTMLInputElement>) => setCapsLock(e.getModifierState("CapsLock"));
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          required
          autoComplete={autoComplete}
          onKeyUp={checkCaps}
          onKeyDown={checkCaps}
          onBlur={() => setCapsLock(false)}
          className={cn(inputClass, "pr-32")}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 inline-flex min-h-10 -translate-y-1/2 items-center gap-1.5 rounded-md px-3 text-base font-semibold text-ink-soft hover:bg-paper-dark"
          aria-label={visible ? "Ascunde parola" : "Arată parola"}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
          {visible ? "Ascunde" : "Arată"}
        </button>
      </div>
      {capsLock ? (
        <p className="mt-1.5 flex items-center gap-2 text-base font-semibold text-amber-800" role="status">
          <AlertTriangle className="size-5" aria-hidden />
          Atenție: tasta Caps Lock este apăsată, literele se scriu MARI.
        </p>
      ) : null}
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
          aria-describedby="email-hint"
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          autoComplete="username"
          className={inputClass}
        />
        <p id="email-hint" className="mt-1.5 text-base text-muted">
          Cea cu care v-ați creat contul. Administratorul poate scrie și numele de utilizator.
        </p>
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
