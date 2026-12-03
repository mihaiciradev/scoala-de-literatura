"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, PencilLine, Save, X } from "lucide-react";
import { toast } from "sonner";
import { runWorkflowAction, saveDocument } from "@/app/actions/documents";
import { wordCount, type Block } from "@/lib/content";
import type { WorkflowAction } from "@/lib/permissions";
import { DocumentContent } from "../document-content";
import { Button, FieldHint, buttonClass, cn, inputClass, labelClass } from "../ui";
import { BlockEditor } from "./block-editor";
import { ImageManager, type EditorImage } from "./image-manager";
import { ACTION_META } from "./action-meta";
import { SeoChecklist } from "./seo-checklist";

export type WorkspaceDoc = {
  id: string;
  title: string;
  excerpt: string;
  categoryId: string | null;
  blocks: Block[];
  images: EditorImage[];
  publicUrl: string | null;
};

export function DocumentWorkspace({
  doc,
  categories,
  editable,
  actions,
  noActionsText,
}: {
  doc: WorkspaceDoc;
  categories: { id: string; label: string }[];
  editable: boolean;
  actions: WorkflowAction[];
  noActionsText: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(doc.title);
  const [excerpt, setExcerpt] = useState(doc.excerpt);
  const [categoryId, setCategoryId] = useState(doc.categoryId);
  const [blocks, setBlocks] = useState<Block[]>(doc.blocks);
  const [images, setImages] = useState<EditorImage[]>(doc.images);
  const [dirty, setDirty] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [saving, startSaving] = useTransition();

  const mark =
    <T,>(setter: (v: T) => void) =>
    (v: T) => {
      setter(v);
      setDirty(true);
    };

  const save = useCallback(async (): Promise<boolean> => {
    const res = await saveDocument(doc.id, { title, excerpt, categoryId, blocks });
    if (!res.ok) {
      toast.error(res.error);
      return false;
    }
    setDirty(false);
    setSavedAt(new Date());
    return true;
  }, [doc.id, title, excerpt, categoryId, blocks]);

  const onSaveClick = () =>
    startSaving(async () => {
      if (await save()) toast.success("Modificările au fost salvate.");
    });

  // Avertizare la părăsirea paginii cu modificări nesalvate + Ctrl+S
  useEffect(() => {
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    const keydown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && editable) {
        e.preventDefault();
        onSaveClick();
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("keydown", keydown);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("keydown", keydown);
    };
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div className="min-w-0 space-y-6">
        <div className="flex gap-2" role="tablist">
          <TabButton active={tab === "edit"} onClick={() => setTab("edit")}>
            <PencilLine className="size-5" aria-hidden />
            {editable ? "Scriu și modific" : "Citesc textul"}
          </TabButton>
          <TabButton active={tab === "preview"} onClick={() => setTab("preview")}>
            <Eye className="size-5" aria-hidden />
            Cum va arăta pe site
          </TabButton>
        </div>

        {tab === "preview" ? (
          <article className="rounded-xl border border-line bg-white p-6 sm:p-10">
            <h1 className="font-serif text-4xl font-bold leading-tight">{title}</h1>
            {excerpt ? <p className="mt-3 font-serif text-xl italic text-ink-soft">{excerpt}</p> : null}
            {images[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={images[0].url} alt={images[0].caption || title} className="my-8 w-full rounded-xl" />
            ) : (
              <div className="h-6" />
            )}
            <DocumentContent blocks={blocks} />
          </article>
        ) : editable ? (
          <>
            <section className="space-y-5 rounded-xl border border-line bg-white p-5">
              <div>
                <label htmlFor="doc-title" className={labelClass}>
                  Titlul documentului
                </label>
                <input
                  id="doc-title"
                  value={title}
                  onChange={(e) => mark(setTitle)(e.target.value)}
                  maxLength={300}
                  className={cn(inputClass, "font-serif text-2xl font-bold")}
                />
                <CharCount value={title.trim().length} ideal={[15, 65]} />
              </div>
              <div>
                <label htmlFor="doc-category" className={labelClass}>
                  Categoria
                </label>
                <select
                  id="doc-category"
                  value={categoryId ?? ""}
                  onChange={(e) => mark(setCategoryId)(e.target.value || null)}
                  className={inputClass}
                >
                  <option value="">Alegeți o categorie</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="doc-excerpt" className={labelClass}>
                  Descriere scurtă <span className="font-normal text-muted">(recomandat)</span>
                </label>
                <textarea
                  id="doc-excerpt"
                  value={excerpt}
                  onChange={(e) => mark(setExcerpt)(e.target.value)}
                  rows={2}
                  maxLength={600}
                  className={inputClass}
                />
                <CharCount value={excerpt.trim().length} ideal={[70, 160]} />
                <FieldHint>
                  Una sau două propoziții despre text. Apar sub titlu pe site, pe Google și când linkul este
                  distribuit. Dacă o lăsați goală, se folosește începutul textului.
                </FieldHint>
              </div>
            </section>

            <section>
              <h2 className="mb-1 font-serif text-2xl font-bold">Textul</h2>
              <p className="mb-3 text-ink-soft">
                Textul este împărțit în bucăți. Fiecare bucată poate fi <strong>Text normal</strong>,{" "}
                <strong>Titlu</strong> sau <strong>Subtitlu</strong>. Alegeți tipul din lista „Tip”. Pentru poezie,
                apăsați Enter la finalul fiecărui vers.
              </p>
              <BlockEditor blocks={blocks} onChange={mark(setBlocks)} />
              <p className="mt-3 text-base text-muted">{wordCount(blocks)} cuvinte</p>
            </section>
          </>
        ) : (
          <article className="rounded-xl border border-line bg-white p-6 sm:p-10">
            <h1 className="font-serif text-4xl font-bold leading-tight">{title}</h1>
            {excerpt ? <p className="mt-3 font-serif text-xl italic text-ink-soft">{excerpt}</p> : null}
            <div className="mt-8">
              <DocumentContent blocks={blocks} />
            </div>
          </article>
        )}

        <ImageManager documentId={doc.id} initial={doc.images} editable={editable} onImagesChange={setImages} />

        {editable ? (
          <SeoChecklist
            title={title}
            excerpt={excerpt}
            categoryLabel={categories.find((c) => c.id === categoryId)?.label ?? null}
            blocks={blocks}
            images={images}
          />
        ) : null}
      </div>

      <aside className="space-y-4 xl:sticky xl:top-4 xl:self-start">
        {editable ? (
          <div
            className={cn(
              "rounded-xl border-2 p-4",
              dirty ? "border-amber-400 bg-amber-50" : "border-emerald-300 bg-emerald-50",
            )}
          >
            <p className="mb-3 flex items-center gap-2 text-lg font-semibold">
              {dirty ? (
                <>Aveți modificări nesalvate</>
              ) : (
                <>
                  <CheckCircle2 className="size-5 text-emerald-700" aria-hidden />
                  {savedAt ? "Toate modificările sunt salvate" : "Nicio modificare nouă"}
                </>
              )}
            </p>
            <Button size="lg" className="w-full" onClick={onSaveClick} disabled={saving || !dirty}>
              <Save className="size-5" aria-hidden />
              {saving ? "Se salvează…" : "Salvează modificările"}
            </Button>
            <p className="mt-2 text-sm text-muted">Sfat: puteți salva și apăsând Ctrl + S.</p>
          </div>
        ) : null}

        <ActionsPanel
          docId={doc.id}
          actions={actions}
          noActionsText={noActionsText}
          beforeAction={async () => (editable && dirty ? save() : true)}
          onDone={(redirectTo) => {
            setDirty(false);
            if (redirectTo) router.push(redirectTo);
            else router.refresh();
          }}
        />

        {doc.publicUrl ? (
          <a href={doc.publicUrl} target="_blank" className={cn(buttonClass("secondary"), "w-full")}>
            <Eye className="size-5" aria-hidden />
            Vezi documentul pe site
          </a>
        ) : null}
      </aside>
    </div>
  );
}

function TabButton({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-12 items-center gap-2 rounded-lg border-2 px-4 text-base font-semibold",
        active ? "border-ink bg-ink text-white" : "border-ink/20 bg-white hover:bg-paper-dark",
      )}
    >
      {children}
    </button>
  );
}

function ActionsPanel({
  docId,
  actions,
  noActionsText,
  beforeAction,
  onDone,
}: {
  docId: string;
  actions: WorkflowAction[];
  noActionsText: string;
  beforeAction: () => Promise<boolean>;
  onDone: (redirectTo?: string) => void;
}) {
  const [open, setOpen] = useState<WorkflowAction | null>(null);
  const [note, setNote] = useState("");
  const [pending, startTransition] = useTransition();

  const main = actions.filter((a) => a !== "delete");
  const canDelete = actions.includes("delete");

  const execute = (action: WorkflowAction) =>
    startTransition(async () => {
      const meta = ACTION_META[action];
      if (meta.note?.required && !note.trim()) {
        toast.error("Vă rugăm să scrieți mesajul înainte de a continua.");
        return;
      }
      if (action !== "delete" && !(await beforeAction())) return;
      const res = await runWorkflowAction(docId, action, note);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Gata!");
      setOpen(null);
      setNote("");
      onDone(res.redirectTo);
    });

  const start = (action: WorkflowAction) => {
    if (ACTION_META[action].confirm) {
      setNote("");
      setOpen(action);
    } else {
      execute(action);
    }
  };

  const meta = open ? ACTION_META[open] : null;

  return (
    <section className="rounded-xl border-2 border-ink/15 bg-white p-4">
      <h2 className="mb-3 font-serif text-2xl font-bold">Ce puteți face acum</h2>
      {main.length === 0 && !canDelete ? <p className="text-base text-ink-soft">{noActionsText}</p> : null}
      <ul className="space-y-4">
        {main.map((a) => (
          <li key={a}>
            <Button
              variant={ACTION_META[a].variant}
              className="w-full text-left"
              disabled={pending}
              onClick={() => start(a)}
            >
              {ACTION_META[a].label}
            </Button>
            <p className="mt-1.5 text-sm leading-snug text-ink-soft">{ACTION_META[a].description}</p>
          </li>
        ))}
      </ul>
      {canDelete ? (
        <div className="mt-5 border-t border-line pt-4">
          <Button variant="danger" className="w-full" disabled={pending} onClick={() => start("delete")}>
            {ACTION_META.delete.label}
          </Button>
          <p className="mt-1.5 text-sm text-ink-soft">{ACTION_META.delete.description}</p>
        </div>
      ) : null}

      {open && meta?.confirm ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h3 id="confirm-title" className="font-serif text-2xl font-bold">
                {meta.confirm.title}
              </h3>
              <button
                type="button"
                onClick={() => setOpen(null)}
                className="rounded-md p-1 hover:bg-paper-dark"
                aria-label="Închide"
              >
                <X className="size-6" />
              </button>
            </div>
            <p className="mt-3 text-lg text-ink-soft">{meta.confirm.text}</p>
            {meta.note ? (
              <div className="mt-4">
                <label htmlFor="action-note" className={labelClass}>
                  {meta.note.label}
                </label>
                <textarea
                  id="action-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={4}
                  autoFocus
                  placeholder={meta.note.placeholder}
                  className={inputClass}
                />
              </div>
            ) : null}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setOpen(null)} disabled={pending}>
                Nu, renunț
              </Button>
              <Button
                variant={meta.variant === "secondary" ? "primary" : meta.variant}
                onClick={() => execute(open)}
                disabled={pending}
              >
                {pending ? "Se trimite…" : meta.confirm.yes}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

/** Numărul de caractere, cu indicație dacă lungimea este potrivită pentru Google. */
function CharCount({ value, ideal }: { value: number; ideal: [number, number] }) {
  const ok = value >= ideal[0] && value <= ideal[1];
  return (
    <p className={cn("mt-1.5 text-sm", ok ? "text-emerald-800" : "text-muted")}>
      {value} caractere {ok ? "(lungime potrivită)" : `(ideal între ${ideal[0]} și ${ideal[1]})`}
    </p>
  );
}
