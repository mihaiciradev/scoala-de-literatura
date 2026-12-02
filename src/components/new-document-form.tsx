"use client";

import { useActionState } from "react";
import { createDocument } from "@/app/actions/documents";
import { FormMessage } from "./form-message";
import { SubmitButton } from "./submit-button";
import { FieldHint, inputClass, labelClass } from "./ui";

export function NewDocumentForm({ categories }: { categories: { id: string; label: string }[] }) {
  const [state, action] = useActionState(createDocument, undefined);
  return (
    <form action={action} className="space-y-6">
      <FormMessage state={state} />
      <div>
        <label htmlFor="title" className={labelClass}>
          Titlul documentului
        </label>
        <input id="title" name="title" required maxLength={300} className={inputClass} placeholder="De exemplu: Despre tăcere" />
      </div>
      <div>
        <label htmlFor="categoryId" className={labelClass}>
          Categoria
        </label>
        <select id="categoryId" name="categoryId" required defaultValue="" className={inputClass}>
          <option value="" disabled>
            — Alegeți o categorie —
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <FieldHint>Categoria arată cititorilor ce fel de text este.</FieldHint>
      </div>
      <SubmitButton size="lg" pendingText="Se creează…">
        Creează documentul și începe să scrii
      </SubmitButton>
    </form>
  );
}
