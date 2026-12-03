"use client";

import { useActionState, useState } from "react";
import { Check } from "lucide-react";
import { createDocument } from "@/app/actions/documents";
import { FormMessage } from "./form-message";
import { SubmitButton } from "./submit-button";
import { FieldHint, cn, inputClass, labelClass } from "./ui";

type CategoryOption = { id: string; label: string; description: string | null };

export function NewDocumentForm({ categories }: { categories: CategoryOption[] }) {
  const [state, action] = useActionState(createDocument, undefined);
  const [categoryId, setCategoryId] = useState("");
  const chosen = categories.find((c) => c.id === categoryId);

  return (
    <form action={action} className="space-y-8">
      <FormMessage state={state} />
      <div>
        <label htmlFor="title" className={labelClass}>
          1. Titlul textului
        </label>
        <input
          id="title"
          name="title"
          required
          maxLength={300}
          autoFocus
          className={cn(inputClass, "font-serif text-2xl")}
          placeholder="De exemplu: Despre tăcere"
        />
        <FieldHint>Îl puteți schimba oricând mai târziu.</FieldHint>
      </div>

      <fieldset>
        <legend className={labelClass}>2. Ce fel de text este?</legend>
        <p className="mb-4 text-base text-muted">Apăsați pe categoria potrivită. Dacă nu sunteți sigur, alegeți „Altele”.</p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((c) => {
            const active = c.id === categoryId;
            return (
              <label
                key={c.id}
                className={cn(
                  "relative flex cursor-pointer flex-col rounded-2xl border-2 bg-white p-4 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-700",
                  active ? "border-accent bg-accent-soft" : "border-line hover:border-ink/30",
                )}
              >
                <input
                  type="radio"
                  name="categoryId"
                  value={c.id}
                  required
                  checked={active}
                  onChange={() => setCategoryId(c.id)}
                  className="sr-only"
                />
                <span className="pr-8 font-serif text-lg font-bold leading-snug">{c.label}</span>
                {c.description ? <span className="mt-1 text-base leading-snug text-muted">{c.description}</span> : null}
                <span
                  className={cn(
                    "absolute right-3 top-3 flex size-6 items-center justify-center rounded-full border-2",
                    active ? "border-accent bg-accent text-white" : "border-ink/20 bg-white",
                  )}
                  aria-hidden
                >
                  {active ? <Check className="size-4" /> : null}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-lg text-ink-soft">
          {chosen ? (
            <>
              Categoria aleasă: <strong className="text-ink">{chosen.label}</strong>
            </>
          ) : (
            "Alegeți o categorie ca să continuați."
          )}
        </p>
        <SubmitButton size="lg" pendingText="Se creează…" className="shrink-0">
          Creează și începe să scrii
        </SubmitButton>
      </div>
    </form>
  );
}
