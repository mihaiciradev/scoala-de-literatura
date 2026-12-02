"use client";

import { useActionState } from "react";
import { changePassword, updateProfile } from "@/app/actions/auth";
import { FormMessage } from "./form-message";
import { SubmitButton } from "./submit-button";
import { Card, FieldHint, inputClass, labelClass } from "./ui";

export function AccountForms({ name }: { name: string }) {
  const [profileState, profileAction] = useActionState(updateProfile, undefined);
  const [pwState, pwAction] = useActionState(changePassword, undefined);

  return (
    <>
      <Card>
        <h2 className="mb-4 font-serif text-2xl font-bold">Schimbă numele</h2>
        <form action={profileAction} className="space-y-4">
          <FormMessage state={profileState} />
          <div>
            <label htmlFor="name" className={labelClass}>
              Numele complet
            </label>
            <input id="name" name="name" defaultValue={name} required className={inputClass} />
            <FieldHint>Acest nume apare ca autor sub textele publicate.</FieldHint>
          </div>
          <SubmitButton pendingText="Se salvează…">Salvează numele</SubmitButton>
        </form>
      </Card>

      <Card>
        <h2 className="mb-4 font-serif text-2xl font-bold">Schimbă parola</h2>
        <form action={pwAction} className="space-y-4">
          <FormMessage state={pwState} />
          <div>
            <label htmlFor="current" className={labelClass}>
              Parola actuală
            </label>
            <input id="current" name="current" type="password" required autoComplete="current-password" className={inputClass} />
          </div>
          <div>
            <label htmlFor="password" className={labelClass}>
              Parola nouă
            </label>
            <input id="password" name="password" type="password" required autoComplete="new-password" className={inputClass} />
            <FieldHint>Cel puțin 8 caractere.</FieldHint>
          </div>
          <div>
            <label htmlFor="confirm" className={labelClass}>
              Parola nouă, încă o dată
            </label>
            <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={inputClass} />
          </div>
          <SubmitButton pendingText="Se salvează…">Schimbă parola</SubmitButton>
        </form>
      </Card>
    </>
  );
}
