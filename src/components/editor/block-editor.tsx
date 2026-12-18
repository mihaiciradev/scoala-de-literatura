"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Heading1, Heading2, Pilcrow, Plus, Trash2 } from "lucide-react";
import { BLOCK_LABELS, type Block, type BlockType } from "@/lib/content";
import { cn } from "../ui";

function AutoTextarea({
  value,
  onChange,
  className,
  textareaRef,
  ...rest
}: Omit<React.ComponentProps<"textarea">, "onChange" | "value"> & {
  value: string;
  onChange: (v: string) => void;
  textareaRef?: (el: HTMLTextAreaElement | null) => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Înălțimea se măsoară pe o copie, nu pe câmpul în care se scrie.
    // Altfel câmpul se face o clipă de un rând, iar pe telefon pagina sare după cursor.
    const mirror = document.createElement("textarea");
    mirror.value = el.value;
    mirror.rows = 1;
    mirror.tabIndex = -1;
    mirror.setAttribute("aria-hidden", "true");
    mirror.className = el.className;
    mirror.style.cssText = `position:fixed;left:-9999px;top:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;width:${el.getBoundingClientRect().width}px`;
    document.body.appendChild(mirror);
    const next = `${mirror.scrollHeight + 4}px`;
    mirror.remove();
    if (el.style.height !== next) el.style.height = next;
  }, [value]);
  return (
    <textarea
      ref={(el) => {
        ref.current = el;
        textareaRef?.(el);
      }}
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
  paragraph: "Scrieți aici textul… (Enter face un rând nou)",
  title: "Scrieți titlul secțiunii…",
  subtitle: "Scrieți subtitlul…",
};

const TYPE_ICON: Record<BlockType, typeof Pilcrow> = { paragraph: Pilcrow, title: Heading1, subtitle: Heading2 };
const TYPES: BlockType[] = ["paragraph", "title", "subtitle"];


/**
 * Editorul de text, pe bucăți. Fiecare bucată este „Text normal”, „Titlu” sau „Subtitlu”.
 * Un text lipit din Word care are rânduri goale între paragrafe este împărțit automat în bucăți.
 */
export function BlockEditor({ blocks, onChange }: { blocks: Block[]; onChange: (b: Block[]) => void }) {
  // Identificatori stabili pentru bucăți (ca mutarea sau ștergerea să nu încurce cursorul).
  const [ids, setIds] = useState(() => blocks.map((_, i) => `b${i}`));
  const counter = useRef(blocks.length);
  const newId = () => `b${counter.current++}`;
  const refs = useRef(new Map<string, HTMLTextAreaElement>());
  // Bucata nouă primește cursorul imediat după ce apare pe ecran.
  const focusNext = useRef<string | null>(null);
  useEffect(() => {
    const id = focusNext.current;
    if (!id) return;
    focusNext.current = null;
    const el = refs.current.get(id);
    if (el) {
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  });
  const setFocusId = (id: string) => {
    focusNext.current = id;
  };

  const commit = (nextBlocks: Block[], nextIds: string[]) => {
    setIds(nextIds);
    onChange(nextBlocks);
  };

  const update = (i: number, patch: Partial<Block>) =>
    onChange(blocks.map((b, j) => (j === i ? { ...b, ...patch } : b)));

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= blocks.length) return;
    const nb = [...blocks];
    const ni = [...ids];
    [nb[i], nb[j]] = [nb[j], nb[i]];
    [ni[i], ni[j]] = [ni[j], ni[i]];
    commit(nb, ni);
  };

  const remove = (i: number) => {
    if (blocks[i].text.trim() && !window.confirm("Sigur doriți să ștergeți această bucată de text?")) return;
    commit(
      blocks.filter((_, j) => j !== i),
      ids.filter((_, j) => j !== i),
    );
  };

  const add = (type: BlockType) => insertAt(blocks.length, type);

  /** Pune o bucată nouă, goală, pe poziția „at” (0 = la început) și duce cursorul în ea. */
  const insertAt = (at: number, type: BlockType = "paragraph") => {
    const id = newId();
    commit([...blocks.slice(0, at), { type, text: "" }, ...blocks.slice(at)], [...ids.slice(0, at), id, ...ids.slice(at)]);
    setFocusId(id);
  };

  /** Lipire din Word sau din alt document: paragrafele despărțite de un rând gol devin bucăți separate. */
  const onPaste = (i: number, e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pasted = e.clipboardData.getData("text/plain").replace(/\r\n?/g, "\n");
    const parts = pasted
      .split(/\n[ \t]*\n+/)
      .map((p) => p.replace(/^\n+|\n+$/g, ""))
      .filter((p) => p.trim());
    const el = e.currentTarget;
    const before = blocks[i].text.slice(0, el.selectionStart);
    const after = blocks[i].text.slice(el.selectionEnd);
    // Dacă textul lipit începe cu un rând gol după un text existent, primul paragraf lipit e și el separat.
    if (/^[ \t]*\n[ \t]*\n/.test(pasted) && before.trim()) parts.unshift("");
    if (parts.length < 2) return;
    e.preventDefault();
    const first = { ...blocks[i], text: parts[0] ? before + parts[0] : before.replace(/\s+$/, "") };
    const middle = parts.slice(1, -1).map((text) => ({ type: "paragraph" as const, text }));
    const last = { type: "paragraph" as const, text: parts[parts.length - 1] + after };
    const newIds = [...middle, last].map(newId);
    commit(
      [...blocks.slice(0, i), first, ...middle, last, ...blocks.slice(i + 1)],
      [...ids.slice(0, i), ids[i], ...newIds, ...ids.slice(i + 1)],
    );
    setFocusId(newIds[newIds.length - 1]);
  };

  return (
    <div className="@container">
      {blocks.length === 0 ? (
        <p className="mb-3 rounded-2xl border-2 border-dashed border-line p-8 text-center text-lg text-muted">
          Documentul nu are încă text. Apăsați „Adaugă text normal” de mai jos ca să începeți.
        </p>
      ) : null}
      {blocks.map((b, i) => (
        <Fragment key={ids[i] ?? `extra-${i}`}>
          {/* Înaintea fiecărei bucăți: loc pentru o bucată nouă (și înaintea primei, pentru un început nou). */}
          <InsertHere onClick={() => insertAt(i)} label={i === 0 ? "Adaugă o bucată la început" : "Adaugă o bucată aici"} />
          <div
            className="rounded-2xl border-2 border-line bg-white px-3 pb-3 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3 transition-colors focus-within:border-accent/60 focus-within:shadow-sm"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div role="radiogroup" aria-label="Tipul acestei bucăți" className="inline-flex rounded-lg bg-paper p-1">
                {TYPES.map((t) => {
                  const Icon = TYPE_ICON[t];
                  const active = b.type === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => update(i, { type: t })}
                      className={cn(
                        "inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-sm font-semibold transition-colors @sm:px-3 @sm:text-base",
                        active ? "bg-white text-ink shadow-sm ring-1 ring-ink/10" : "text-muted hover:text-ink",
                      )}
                    >
                      <Icon className="hidden size-4 @sm:block" aria-hidden />
                      {BLOCK_LABELS[t]}
                    </button>
                  );
                })}
              </div>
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
              onPaste={(e) => onPaste(i, e)}
              placeholder={PLACEHOLDER[b.type]}
              className={TYPE_STYLE[b.type]}
              aria-label={`${BLOCK_LABELS[b.type]}, bucata ${i + 1}`}
              textareaRef={(el) => {
                if (el) refs.current.set(ids[i], el);
                else refs.current.delete(ids[i]);
              }}
            />
          </div>
        </Fragment>
      ))}
      <div className="flex flex-wrap gap-2 pt-4">
        {TYPES.map((type) => {
          const Icon = TYPE_ICON[type];
          return (
            <button
              key={type}
              type="button"
              onClick={() => add(type)}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-dashed border-ink/25 bg-white px-4 text-base font-semibold transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent-dark"
            >
              <Icon className="size-5" aria-hidden />
              Adaugă {type === "paragraph" ? "text normal" : type === "title" ? "un titlu" : "un subtitlu"}
            </button>
          );
        })}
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
        "inline-flex min-h-9 items-center gap-1 rounded-md px-2.5 text-sm font-semibold transition-colors disabled:opacity-30",
        danger ? "text-red-800 hover:bg-red-50" : "text-ink-soft hover:bg-paper-dark",
      )}
      {...props}
    >
      {children}
      <span className="hidden @2xl:inline">{label}</span>
    </button>
  );
}

/**
 * Linia subțire dintre două bucăți, cu un buton „+ Adaugă o bucată aici”.
 * Bucata nouă este „Text normal”; tipul se schimbă apoi din butoanele ei de sus.
 */
function InsertHere({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <div className="group relative flex items-center justify-center py-1.5">
      <span className="absolute inset-x-4 top-1/2 border-t-2 border-dashed border-transparent transition-colors group-hover:border-accent/30" aria-hidden />
      <button
        type="button"
        onClick={onClick}
        className="relative inline-flex min-h-9 items-center gap-1.5 rounded-full border-2 border-ink/15 bg-white px-3 text-sm font-semibold text-ink-soft transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent-dark focus-visible:border-accent"
      >
        <Plus className="size-4" aria-hidden />
        {label}
      </button>
    </div>
  );
}
