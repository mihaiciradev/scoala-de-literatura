"use client";

import { useLayoutEffect, useRef } from "react";
import { ArrowDown, ArrowUp, Heading1, Heading2, Pilcrow, Trash2 } from "lucide-react";
import { BLOCK_LABELS, type Block, type BlockType } from "@/lib/content";
import { cn } from "../ui";

function AutoTextarea({
  value,
  onChange,
  className,
  ...rest
}: Omit<React.ComponentProps<"textarea">, "onChange" | "value"> & {
  value: string;
  onChange: (v: string) => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 4}px`;
  }, [value]);
  return (
    <textarea
      ref={ref}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={1}
      className={cn("block w-full resize-none overflow-hidden bg-transparent focus:outline-none", className)}
      {...rest}
    />
  );
}

const TYPE_STYLE: Record<BlockType, string> = {
  paragraph: "font-serif text-xl leading-relaxed",
  title: "font-serif text-3xl font-bold leading-tight",
  subtitle: "font-serif text-2xl font-semibold italic leading-snug text-ink-soft",
};

const PLACEHOLDER: Record<BlockType, string> = {
  paragraph: "Scrieți aici textul… (apăsați Enter pentru rând nou)",
  title: "Scrieți titlul secțiunii…",
  subtitle: "Scrieți subtitlul…",
};

const ADD_BUTTONS: { type: BlockType; label: string; icon: typeof Pilcrow }[] = [
  { type: "paragraph", label: "Adaugă text normal", icon: Pilcrow },
  { type: "title", label: "Adaugă un titlu", icon: Heading1 },
  { type: "subtitle", label: "Adaugă un subtitlu", icon: Heading2 },
];

export function BlockEditor({ blocks, onChange }: { blocks: Block[]; onChange: (b: Block[]) => void }) {
  const update = (i: number, patch: Partial<Block>) =>
    onChange(blocks.map((b, j) => (j === i ? { ...b, ...patch } : b)));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const remove = (i: number) => {
    const b = blocks[i];
    if (b.text.trim() && !window.confirm("Sigur doriți să ștergeți această bucată de text?")) return;
    onChange(blocks.filter((_, j) => j !== i));
  };
  const add = (type: BlockType) => onChange([...blocks, { type, text: "" }]);

  return (
    <div className="space-y-3">
      {blocks.length === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-line p-6 text-center text-muted">
          Documentul nu are încă text. Folosiți butoanele de mai jos ca să adăugați.
        </p>
      ) : null}
      {blocks.map((b, i) => (
        <div
          key={i}
          className="group rounded-xl border-2 border-line bg-white p-4 focus-within:border-accent"
        >
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-base">
              <span className="font-semibold text-muted">Tip:</span>
              <select
                value={b.type}
                onChange={(e) => update(i, { type: e.target.value as BlockType })}
                className="rounded-md border-2 border-ink/20 bg-white px-2 py-1 text-base font-semibold"
                aria-label="Tipul acestei bucăți de text"
              >
                {(Object.keys(BLOCK_LABELS) as BlockType[]).map((t) => (
                  <option key={t} value={t}>
                    {BLOCK_LABELS[t]}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex gap-1">
              <IconBtn label="Mută mai sus" onClick={() => move(i, -1)} disabled={i === 0}>
                <ArrowUp className="size-5" />
              </IconBtn>
              <IconBtn label="Mută mai jos" onClick={() => move(i, 1)} disabled={i === blocks.length - 1}>
                <ArrowDown className="size-5" />
              </IconBtn>
              <IconBtn label="Șterge" onClick={() => remove(i)} danger>
                <Trash2 className="size-5" />
              </IconBtn>
            </div>
          </div>
          <AutoTextarea
            value={b.text}
            onChange={(text) => update(i, { text })}
            placeholder={PLACEHOLDER[b.type]}
            className={TYPE_STYLE[b.type]}
            aria-label={BLOCK_LABELS[b.type]}
          />
        </div>
      ))}
      <div className="flex flex-wrap gap-2 pt-1">
        {ADD_BUTTONS.map(({ type, label, icon: Icon }) => (
          <button
            key={type}
            type="button"
            onClick={() => add(type)}
            className="inline-flex min-h-12 items-center gap-2 rounded-lg border-2 border-dashed border-ink/30 bg-white px-4 text-base font-semibold hover:border-accent hover:text-accent"
          >
            <Icon className="size-5" aria-hidden />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function IconBtn({
  label,
  danger,
  children,
  ...props
}: React.ComponentProps<"button"> & { label: string; danger?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-1 rounded-md border-2 px-2.5 py-1.5 text-sm font-semibold disabled:opacity-30",
        danger ? "border-red-200 text-red-800 hover:bg-red-50" : "border-ink/15 hover:bg-paper-dark",
      )}
      {...props}
    >
      {children}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
