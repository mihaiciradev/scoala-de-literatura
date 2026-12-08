"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteCategory, moveCategory, saveCategory } from "@/app/actions/admin";
import { safely } from "@/lib/safely";
import { Button, Card, FieldHint, inputClass, labelClass } from "../ui";

type Cat = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  documents: number;
  children: Cat[];
};

type Editing = { id?: string; name: string; description: string; parentId: string | null } | null;

export function CategoryManager({ tree }: { tree: Cat[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Editing>(null);
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; message?: string; error?: string }>, after?: () => void) =>
    start(async () => {
      const res = await safely(fn);
      if (!res.ok) return void toast.error(res.error);
      if (res.message) toast.success(res.message);
      after?.();
      router.refresh();
    });

  const remove = (c: Cat) => {
    if (!window.confirm(`Sigur doriți să ștergeți categoria „${c.name}”?`)) return;
    run(() => deleteCategory(c.id));
  };

  const row = (c: Cat, isChild: boolean, index: number, total: number) => (
    <li key={c.id} className={isChild ? "ml-6 border-l-4 border-line pl-4" : ""}>
      <div className="flex flex-col gap-3 rounded-lg border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-lg font-bold">
            {isChild ? <span className="text-muted">↳ </span> : null}
            {c.name}
          </p>
          {c.description ? <p className="text-base text-ink-soft">{c.description}</p> : null}
          <p className="text-sm text-muted">
            {c.documents} {c.documents === 1 ? "document" : "documente"} · adresa: /categorie/{c.slug}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" className="min-h-10 px-3" disabled={pending || index === 0} onClick={() => run(() => moveCategory(c.id, -1))} aria-label="Mută mai sus">
            <ArrowUp className="size-5" />
          </Button>
          <Button variant="secondary" className="min-h-10 px-3" disabled={pending || index === total - 1} onClick={() => run(() => moveCategory(c.id, 1))} aria-label="Mută mai jos">
            <ArrowDown className="size-5" />
          </Button>
          <Button
            variant="secondary"
            className="min-h-10 px-3"
            onClick={() => setEditing({ id: c.id, name: c.name, description: c.description ?? "", parentId: c.parentId })}
          >
            <Pencil className="size-4" aria-hidden /> Modifică
          </Button>
          <Button variant="danger" className="min-h-10 px-3" disabled={pending} onClick={() => remove(c)}>
            <Trash2 className="size-4" aria-hidden /> Șterge
          </Button>
        </div>
      </div>
    </li>
  );

  return (
    <div className="mt-6 space-y-6">
      {editing ? (
        <Card className="border-2 border-accent">
          <h2 className="mb-4 font-serif text-2xl font-bold">
            {editing.id ? "Modifică categoria" : "Adaugă o categorie nouă"}
          </h2>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              run(() => saveCategory(editing), () => setEditing(null));
            }}
          >
            <div>
              <label htmlFor="cat-name" className={labelClass}>
                Numele categoriei
              </label>
              <input
                id="cat-name"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className={inputClass}
                required
                autoFocus
              />
            </div>
            <div>
              <label htmlFor="cat-desc" className={labelClass}>
                Descriere <span className="font-normal text-muted">(opțional)</span>
              </label>
              <textarea
                id="cat-desc"
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className={inputClass}
                rows={2}
              />
              <FieldHint>Apare pe pagina categoriei, sub nume.</FieldHint>
            </div>
            <div>
              <label htmlFor="cat-parent" className={labelClass}>
                Face parte din
              </label>
              <select
                id="cat-parent"
                value={editing.parentId ?? ""}
                onChange={(e) => setEditing({ ...editing, parentId: e.target.value || null })}
                className={inputClass}
              >
                <option value="">Nimic, este o categorie principală</option>
                {tree
                  .filter((c) => c.id !== editing.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
              <FieldHint>Alegeți o categorie doar dacă vreți ca aceasta să fie o subcategorie.</FieldHint>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={pending}>
                {pending ? "Se salvează…" : "Salvează categoria"}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
                Renunță
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <Button size="lg" onClick={() => setEditing({ name: "", description: "", parentId: null })}>
          <Plus className="size-5" aria-hidden />
          Adaugă o categorie nouă
        </Button>
      )}

      <ul className="space-y-3">
        {tree.map((c, i) => (
          <li key={c.id}>
            <ul className="space-y-2">
              {row(c, false, i, tree.length)}
              {c.children.map((ch, j) => row(ch, true, j, c.children.length))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
