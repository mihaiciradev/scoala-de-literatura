"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  CloudUpload,
  ExternalLink,
  Eye,
  Hand,
  Maximize2,
  Minimize2,
  PencilLine,
  RotateCw,
  Save,
  Scale,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { saveDocumentRequest, workflowActionRequest } from "@/lib/document-api";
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
  /** Subprofilul cu care apare autorul pe site (null = numele contului). */
  subprofileId: string | null;
  blocks: Block[];
  images: EditorImage[];
  publicUrl: string | null;
  /** Momentul ultimei salvări cunoscute (ISO). Salvarea refuză să scrie peste o versiune mai nouă. */
  updatedAt: string;
};

/** Cât așteptăm după ultima apăsare de tastă înainte de salvarea automată. */
const AUTOSAVE_MS = 2000;

const timeFmt = new Intl.DateTimeFormat("ro-RO", { hour: "2-digit", minute: "2-digit" });
// Cu fus orar fix, ca serverul și browserul să scrie aceeași oră.
const lastSavedFmt = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Bucharest",
});

export function DocumentWorkspace({
  doc,
  categories,
  authorOptions,
  editable,
  actions,
  noActionsText,
}: {
  doc: WorkspaceDoc;
  categories: { id: string; label: string }[];
  /**
   * Numele cu care poate apărea autorul: numele contului (id null) și subprofilurile lui.
   * Cu o singură variantă, câmpul nu se afișează.
   */
  authorOptions: { id: string | null; name: string }[];
  editable: boolean;
  actions: WorkflowAction[];
  noActionsText: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(doc.title);
  const [excerpt, setExcerpt] = useState(doc.excerpt);
  const [categoryId, setCategoryId] = useState(doc.categoryId);
  const [subprofileId, setSubprofileId] = useState(doc.subprofileId);
  const authorName = authorOptions.find((o) => o.id === subprofileId)?.name ?? authorOptions[0]?.name ?? "";
  const [blocks, setBlocks] = useState<Block[]>(doc.blocks);
  const [images, setImages] = useState<EditorImage[]>(doc.images);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  // „Ecranul mare”: editorul ocupă tot ecranul, ca textul să fie mai ușor de lucrat.
  const [wide, setWide] = useState(false);
  // Textul nu e încă preluat: o apăsare pe el explică ce e de făcut.
  const claimAction = actions.find((a): a is "claim_review" | "claim_layout" => a === "claim_review" || a === "claim_layout");
  const [claimAsk, setClaimAsk] = useState(false);
  const [claimDismissed, setClaimDismissed] = useState(false);
  const [claiming, startClaim] = useTransition();

  // Fiecare modificare primește un număr; salvarea ține minte ultimul număr salvat.
  const versionRef = useRef(0);
  const [version, setVersion] = useState(0);
  const [savedVersion, setSavedVersion] = useState(0);
  const [failedVersion, setFailedVersion] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [saving, setSaving] = useState(false);
  const [conflict, setConflict] = useState(false);
  // Versiunea de pe server peste care avem voie să scriem; se actualizează după fiecare salvare reușită.
  const baseRef = useRef(doc.updatedAt);
  const leavingRef = useRef(false);
  // Un cod al acestei ferestre, ca o eventuală copie „conflict” să nu o suprascrie pe a altei ferestre.
  const [windowId] = useState(() => crypto.randomUUID());
  const dirty = version !== savedVersion;

  const mark =
    <T,>(setter: (v: T) => void) =>
    (v: T) => {
      setter(v);
      versionRef.current += 1;
      setVersion(versionRef.current);
    };

  const save = useCallback(
    async (silent: boolean): Promise<boolean> => {
      const v = versionRef.current;
      setSaving(true);
      const res = await saveDocumentRequest(
        doc.id,
        { title, excerpt, categoryId, subprofileId, blocks },
        baseRef.current,
        windowId,
      );
      setSaving(false);
      if (!res.ok) {
        if (res.conflict) setConflict(true);
        setSaveError(res.error);
        setFailedVersion(v);
        if (!silent) toast.error(res.error);
        return false;
      }
      baseRef.current = res.updatedAt;
      setSaveError(null);
      setFailedVersion(null);
      setSavedVersion(v);
      setSavedAt(new Date());
      return true;
    },
    [doc.id, title, excerpt, categoryId, subprofileId, blocks, windowId],
  );

  const onSaveClick = useCallback(async () => {
    if (await save(false)) toast.success("Modificările au fost salvate.");
  }, [save]);

  // Salvare automată, la scurt timp după ce utilizatorul se oprește din scris.
  useEffect(() => {
    if (!editable || !dirty || saving || failedVersion === version || !title.trim()) return;
    const t = setTimeout(() => void save(true), AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [editable, dirty, saving, failedVersion, version, title, save]);

  // Avertizare la părăsirea paginii cu modificări nesalvate + Ctrl+S
  useEffect(() => {
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty && !leavingRef.current) e.preventDefault();
    };
    const keydown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && editable) {
        e.preventDefault();
        void onSaveClick();
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("keydown", keydown);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("keydown", keydown);
    };
  }, [dirty, editable, onSaveClick]);

  // Pe ecranul mare: pagina de dedesubt nu se mai derulează, iar Esc închide ecranul mare.
  useEffect(() => {
    if (!wide) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setWide(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [wide]);

  const claim = () =>
    startClaim(async () => {
      if (!claimAction) return;
      const res = await workflowActionRequest(doc.id, claimAction, "");
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Ați preluat documentul.");
      setClaimAsk(false);
      if (res.redirectTo) router.push(res.redirectTo);
      else router.refresh();
    });

  // O apăsare pe textul care nu e încă preluat (dar nu când cineva doar selectează un cuvânt).
  const onReadOnlyClick = () => {
    if (!claimAction || claimDismissed) return;
    if (window.getSelection()?.toString().trim()) return;
    setClaimAsk(true);
  };

  const saveState: SaveState = saving
    ? { kind: "saving" }
    : saveError && dirty
      ? { kind: "error", message: saveError }
      : dirty
        ? { kind: "dirty" }
        : savedAt
          ? { kind: "saved", at: savedAt }
          : { kind: "idle", at: new Date(doc.updatedAt) };

  const words = wordCount(blocks);

  // Ce s-a scris aici a fost deja păstrat pe server ca o copie, deci pagina se poate reîncărca fără grijă.
  const reload = async () => {
    if (dirty) await save(true);
    leavingRef.current = true;
    window.location.reload();
  };

  const editFields = (
    <>
      <section className="space-y-6 rounded-2xl border border-line bg-white p-4 sm:p-6">
        <div>
          <label htmlFor="doc-title" className={labelClass}>
            Titlul
          </label>
          <input
            id="doc-title"
            value={title}
            onChange={(e) => mark(setTitle)(e.target.value)}
            maxLength={300}
            className={cn(inputClass, "font-serif text-2xl font-bold", !title.trim() && "border-red-300")}
          />
          {!title.trim() ? (
            <p className="mt-1.5 text-base font-semibold text-red-800">
              Scrieți un titlu. Fără titlu, documentul nu poate fi salvat.
            </p>
          ) : (
            <CharCount value={title.trim().length} ideal={[15, 65]} />
          )}
        </div>
        {authorOptions.length > 1 ? (
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-3 sm:p-4">
            <label htmlFor="doc-author" className={labelClass}>
              Numele autorului, așa cum apare pe site
            </label>
            <select
              id="doc-author"
              value={subprofileId ?? ""}
              onChange={(e) => mark(setSubprofileId)(e.target.value || null)}
              className={cn(inputClass, "font-semibold")}
            >
              {authorOptions.map((o) => (
                <option key={o.id ?? ""} value={o.id ?? ""}>
                  {o.id ? o.name : `${o.name} (numele contului)`}
                </option>
              ))}
            </select>
            <FieldHint>Alegeți numele autorului pentru care este scris acest text.</FieldHint>
          </div>
        ) : null}
        <div className="grid gap-6 lg:grid-cols-2">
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
            <FieldHint>Arată cititorilor ce fel de text este.</FieldHint>
          </div>
          <div>
            <label htmlFor="doc-excerpt" className={labelClass}>
              Descriere scurtă <span className="font-normal text-muted">(recomandat)</span>
            </label>
            <textarea
              id="doc-excerpt"
              value={excerpt}
              onChange={(e) => mark(setExcerpt)(e.target.value)}
              rows={3}
              maxLength={600}
              placeholder="Una sau două propoziții despre ce este textul."
              className={inputClass}
            />
            <CharCount value={excerpt.trim().length} ideal={[70, 160]} />
          </div>
        </div>
        <FieldHint>
          Descrierea apare sub titlu pe site, pe Google și când linkul este distribuit. Dacă o lăsați goală, se
          folosește începutul textului.
        </FieldHint>
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold">Textul</h2>
          <p className="text-base text-muted">{words} cuvinte</p>
        </div>
        <p className="mb-4 text-lg text-ink-soft">
          Textul este împărțit în bucăți. Alegeți pentru fiecare dacă este <strong>Text normal</strong>,{" "}
          <strong>Titlu</strong> sau <strong>Subtitlu</strong>. Pentru poezie, apăsați Enter la finalul fiecărui
          vers. Puteți lipi și un text întreg din Word: paragrafele se împart singure.
        </p>
        <BlockEditor blocks={blocks} onChange={mark(setBlocks)} />
      </section>
    </>
  );

  const previewArticle = (
    <article className="rounded-2xl border border-line bg-white px-4 py-6 sm:px-12 sm:py-10">
      <p className="mb-6 rounded-lg bg-paper px-4 py-2 text-center text-base text-muted">
        Așa vor vedea cititorii textul. Ca să modificați, apăsați „{editable ? "Scriu și modific" : "Citesc textul"}”.
      </p>
      <div className="mx-auto max-w-[42rem]">
        <h1 className="text-center font-serif text-4xl font-bold leading-tight text-balance">{title}</h1>
        <p className="mt-3 text-center text-lg font-semibold text-ink-soft">de {authorName}</p>
        {excerpt ? (
          <p className="mt-4 text-center font-serif text-xl italic text-ink-soft text-pretty">{excerpt}</p>
        ) : null}
        {images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={images[0].url} alt={images[0].caption || title} className="my-8 w-full rounded-2xl" />
        ) : (
          <div className="h-8" />
        )}
        <DocumentContent blocks={blocks} className={words > 120 ? "has-dropcap" : undefined} />
      </div>
    </article>
  );

  const tabs = (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Mod de afișare">
      <TabButton active={tab === "edit"} onClick={() => setTab("edit")}>
        <PencilLine className="size-5" aria-hidden />
        {editable ? "Scriu și modific" : "Citesc textul"}
      </TabButton>
      <TabButton active={tab === "preview"} onClick={() => setTab("preview")}>
        <Eye className="size-5" aria-hidden />
        Cum va arăta pe site
      </TabButton>
    </div>
  );
  // Ecranul mare: pentru scris (dacă textul se poate modifica) și pentru „Cum va arăta pe site”.
  const canWide = editable || tab === "preview";

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-6">
        {conflict && !wide ? <ConflictBox onReload={() => void reload()} /> : null}
        <div className="flex flex-wrap items-center gap-2">
          {tabs}
          {canWide && !wide ? (
            <button
              type="button"
              onClick={() => setWide(true)}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-accent/40 bg-accent-soft px-4 text-base font-semibold text-accent-dark transition-colors hover:border-accent sm:ml-auto"
            >
              <Maximize2 className="size-5" aria-hidden />
              Mărește spațiul de lucru
            </button>
          ) : null}
        </div>

        {wide ? (
          <WideNotice onOpen={() => setWide(true)} />
        ) : tab === "preview" ? (
          previewArticle
        ) : editable ? (
          editFields
        ) : (
          <>
            {claimAction ? (
              <div className="flex flex-col gap-4 rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 text-amber-950 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-3 text-lg">
                  <Hand className="mt-0.5 size-6 shrink-0" aria-hidden />
                  <span>
                    <strong>Textul nu este încă preluat.</strong> Ca să îl puteți{" "}
                    {claimAction === "claim_review" ? "corecta" : "pregăti"}, preluați-l întâi.
                  </span>
                </p>
                <Button size="lg" className="shrink-0" onClick={claim} disabled={claiming}>
                  {claiming ? "Se preia…" : ACTION_META[claimAction].label}
                </Button>
              </div>
            ) : null}
            <article className="rounded-2xl border border-line bg-white px-4 py-6 sm:px-12 sm:py-10" onClick={onReadOnlyClick}>
              <div className="mx-auto max-w-[42rem]">
                <h1 className="font-serif text-4xl font-bold leading-tight">{title}</h1>
                {excerpt ? <p className="mt-3 font-serif text-xl italic text-ink-soft">{excerpt}</p> : null}
                <div className="mt-8">
                  <DocumentContent blocks={blocks} />
                </div>
              </div>
            </article>
          </>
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

      <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start xl:[body:has([data-writing-as])_&]:top-36">
        {editable ? (
          <SaveCard state={saveState} onSave={() => void onSaveClick()} className="hidden xl:block" />
        ) : null}

        <ActionsPanel
          docId={doc.id}
          actions={actions}
          noActionsText={noActionsText}
          beforeAction={async () => (editable && dirty ? save(false) : true)}
          onDone={(redirectTo) => {
            if (redirectTo) router.push(redirectTo);
            else router.refresh();
          }}
        />

        {doc.publicUrl ? (
          <a href={doc.publicUrl} target="_blank" className={cn(buttonClass("secondary"), "w-full")}>
            <ExternalLink className="size-5" aria-hidden />
            Vezi documentul pe site
          </a>
        ) : null}
      </aside>

      {wide && canWide ? (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-paper"
          role="dialog"
          aria-modal="true"
          aria-label="Ecranul mare pentru lucrul pe text"
        >
          <div className="border-b border-line bg-white shadow-sm">
            {/* Pe telefon: un singur rând (starea salvării + „Închide”), ca textul să aibă cât mai mult loc. */}
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:flex-wrap sm:py-3">
              <div className="min-w-0">
                {editable ? (
                  <SaveStatus state={saveState} compact />
                ) : (
                  <p className="flex items-center gap-2 text-lg font-semibold text-ink-soft">
                    <Eye className="size-5" aria-hidden />
                    Cum va arăta pe site
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {editable ? (
                  <Button
                    variant="secondary"
                    onClick={() => void onSaveClick()}
                    disabled={saving || !dirty}
                    className="px-4 max-sm:hidden"
                  >
                    <Save className="size-5" aria-hidden />
                    Salvează
                  </Button>
                ) : null}
                <Button
                  onClick={() => {
                    // Închiderea salvează și ea ce nu s-a salvat încă.
                    if (editable && dirty && !saving) void save(false);
                    setWide(false);
                  }}
                  className="px-4"
                >
                  <Minimize2 className="size-5" aria-hidden />
                  <span className="sm:hidden">Închide</span>
                  <span className="hidden sm:inline">Închide ecranul mare</span>
                </Button>
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain">
            <div className="mx-auto max-w-5xl space-y-6 px-3 py-4 pb-24 sm:px-4 sm:py-8">
              {conflict ? <ConflictBox onReload={() => void reload()} /> : null}
              {editable ? tabs : null}
              {editable && tab === "edit" ? editFields : previewArticle}
              <p className="text-center text-base text-muted">
                Când ați terminat, apăsați „Închide ecranul mare”. Acolo găsiți și butoanele pentru pasul următor.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {claimAsk && claimAction ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="claim-title"
          onClick={(e) => e.target === e.currentTarget && !claiming && setClaimAsk(false)}
        >
          <div className="animate-fade-in w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h3 id="claim-title" className="flex items-start gap-3 font-serif text-2xl font-bold leading-snug">
                <Hand className="mt-1 size-6 shrink-0 text-accent" aria-hidden />
                Întâi preluați documentul
              </h3>
              <button
                type="button"
                onClick={() => setClaimAsk(false)}
                className="rounded-lg p-1.5 hover:bg-paper-dark"
                aria-label="Închide"
              >
                <X className="size-6" />
              </button>
            </div>
            <p className="mt-3 text-lg text-ink-soft">
              Textul nu poate fi modificat până nu îl preluați pentru{" "}
              {claimAction === "claim_review" ? "corectură" : "tehnoredactare"}. După ce îl preluați, ceilalți{" "}
              {claimAction === "claim_review" ? "corectori" : "tehnoredactori"} vor vedea că vă ocupați dumneavoastră de el.
            </p>
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                variant="secondary"
                size="lg"
                className="whitespace-nowrap"
                disabled={claiming}
                onClick={() => {
                  setClaimAsk(false);
                  setClaimDismissed(true);
                }}
              >
                Doar citesc
              </Button>
              <Button size="lg" onClick={claim} disabled={claiming} autoFocus>
                {claiming ? "Se preia…" : ACTION_META[claimAction].label}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Pe ecrane mai mici: bara de salvare stă mereu jos, la îndemână */}
      {editable ? (
        <div className="mobile-save-bar fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] backdrop-blur sm:py-3 xl:hidden">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <SaveStatus state={saveState} compact />
            <Button onClick={() => void onSaveClick()} disabled={saving || !dirty} className="shrink-0 px-4">
              <Save className="size-5" aria-hidden />
              Salvează
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Ce rămâne în pagină cât timp editorul este deschis pe ecranul mare. */
function WideNotice({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-accent/40 bg-white p-8 text-center">
      <p className="text-lg">Textul este deschis pe ecranul mare.</p>
      <Button size="lg" className="mt-4" onClick={onOpen}>
        <Maximize2 className="size-5" aria-hidden />
        Înapoi la ecranul mare
      </Button>
    </div>
  );
}

/** Apare când textul a fost modificat în altă parte între timp. Explică ce s-a întâmplat și că nu s-a pierdut nimic. */
function ConflictBox({ onReload }: { onReload: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  // Când apare, o aducem în fața ochilor, oriunde s-ar afla utilizatorul în pagină.
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);
  return (
    <div ref={ref} className="scroll-mt-28 rounded-2xl border-2 border-red-300 bg-red-50 p-5 text-red-950 sm:p-6" role="alert">
      <p className="flex items-start gap-3 font-serif text-2xl font-bold">
        <AlertTriangle className="mt-1 size-6 shrink-0" aria-hidden />
        Textul a fost modificat în altă parte
      </p>
      <div className="mt-3 space-y-2 text-lg leading-relaxed">
        <p>
          Între timp, acest text a fost schimbat în altă fereastră, pe alt dispozitiv sau de altă persoană. Ca să nu
          scriem peste acele schimbări, <strong>salvarea s-a oprit</strong>.
        </p>
        <p>
          <strong>Nu s-a pierdut nimic.</strong> Ce ați scris în această fereastră a fost păstrat ca o copie separată, pe
          care administratorul o poate readuce oricând.
        </p>
        <p>Apăsați butonul de mai jos ca să vedeți textul cel mai nou și să continuați de acolo.</p>
      </div>
      <Button size="lg" className="mt-5" onClick={onReload}>
        <RotateCw className="size-5" aria-hidden />
        Reîncarcă pagina
      </Button>
    </div>
  );
}

type SaveState =
  | { kind: "idle"; at: Date }
  | { kind: "dirty" }
  | { kind: "saving" }
  | { kind: "saved"; at: Date }
  | { kind: "error"; message: string };

/** compact: fără rândul „Ultima salvare” (pentru barele subțiri de pe telefon). */
function SaveStatus({ state, compact = false }: { state: SaveState; compact?: boolean }) {
  switch (state.kind) {
    case "saving":
      return (
        <p className="flex items-center gap-2 text-lg font-semibold text-ink-soft" role="status">
          <CloudUpload className="size-5 animate-pulse" aria-hidden />
          Se salvează…
        </p>
      );
    case "dirty":
      return (
        <p className="flex items-center gap-2 text-lg font-semibold text-amber-800" role="status">
          <PencilLine className="size-5" aria-hidden />
          {compact ? (
            <>
              <span className="sm:hidden">Se salvează singur</span>
              <span className="max-sm:hidden">Modificări noi, se vor salva singure</span>
            </>
          ) : (
            "Modificări noi, se vor salva singure"
          )}
        </p>
      );
    case "error":
      return (
        <p className="flex items-start gap-2 text-base font-semibold text-red-800" role="alert">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden />
          {state.message}
        </p>
      );
    case "saved":
      return (
        <p className="flex items-center gap-2 text-lg font-semibold text-emerald-800" role="status">
          <CheckCircle2 className="size-5" aria-hidden />
          Salvat la ora {timeFmt.format(state.at)}
        </p>
      );
    default:
      return (
        <p className="flex items-start gap-2 text-lg font-semibold text-emerald-800">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span>
            Totul este salvat
            <span className={cn("block text-base font-normal text-ink-soft", compact && "max-sm:hidden")}>
              Ultima salvare: {lastSavedFmt.format(state.at)}
            </span>
          </span>
        </p>
      );
  }
}

function SaveCard({ state, onSave, className }: { state: SaveState; onSave: () => void; className?: string }) {
  const busy = state.kind === "saving";
  const clean = state.kind === "idle" || state.kind === "saved";
  return (
    <div
      className={cn(
        "rounded-2xl border-2 p-5 transition-colors",
        state.kind === "error"
          ? "border-red-300 bg-red-50"
          : clean
            ? "border-emerald-200 bg-emerald-50/70"
            : "border-amber-300 bg-amber-50",
        className,
      )}
    >
      <SaveStatus state={state} />
      <p className="mt-1 text-base text-ink-soft">
        Ce scrieți se salvează automat după câteva secunde. Puteți apăsa și butonul de mai jos oricând.
      </p>
      <Button size="lg" variant="secondary" className="mt-4 w-full" onClick={onSave} disabled={busy || clean}>
        <Save className="size-5" aria-hidden />
        {busy ? "Se salvează…" : "Salvează acum"}
      </Button>
      <p className="mt-2 text-sm text-muted">Scurtătură: Ctrl + S</p>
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
        "inline-flex min-h-12 items-center gap-2 rounded-xl border-2 px-4 text-base font-semibold transition-colors",
        active ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:bg-paper-dark",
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
  /** Mesajul rămâne pe ecran (nu doar o notificare care dispare), ca să nu treacă neobservat. */
  const [error, setError] = useState<string | null>(null);

  const main = actions.filter((a) => a !== "delete");
  const canDelete = actions.includes("delete");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !pending && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, pending]);

  const execute = (action: WorkflowAction) =>
    startTransition(async () => {
      const meta = ACTION_META[action];
      if (meta.note?.required && !note.trim()) {
        toast.error("Vă rugăm să scrieți mesajul înainte de a continua.");
        return;
      }
      setError(null);
      if (action !== "delete" && !(await beforeAction())) {
        setError("Textul nu s-a putut salva, așa că documentul NU a fost trimis. Încercați din nou peste câteva secunde.");
        return;
      }
      const res = await workflowActionRequest(docId, action, note);
      if (!res.ok) {
        toast.error(res.error);
        setError(`${res.error} Textul dumneavoastră este salvat; documentul NU a fost trimis.`);
        return;
      }
      toast.success(res.message ?? "Gata!");
      setOpen(null);
      setNote("");
      onDone(res.redirectTo);
    });

  const start = (action: WorkflowAction) => {
    setError(null);
    if (ACTION_META[action].confirm) {
      setNote("");
      setOpen(action);
    } else {
      execute(action);
    }
  };

  const meta = open ? ACTION_META[open] : null;

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm" aria-labelledby="actiuni-titlu">
      <h2 id="actiuni-titlu" className="font-serif text-2xl font-bold">
        Ce puteți face acum
      </h2>
      {main.length === 0 && !canDelete ? <p className="mt-2 text-base text-ink-soft">{noActionsText}</p> : null}
      {error && !open ? <ActionError text={error} /> : null}
      <ul className="mt-4 space-y-5">
        {main.map((a) => (
          <li key={a}>
            <Button
              variant={ACTION_META[a].variant}
              size="lg"
              className="w-full"
              disabled={pending}
              onClick={() => start(a)}
            >
              {ACTION_META[a].label}
            </Button>
            <p className="mt-2 text-base leading-snug text-ink-soft">{ACTION_META[a].description}</p>
          </li>
        ))}
      </ul>
      {canDelete ? (
        <div className={cn(main.length && "mt-6 border-t border-line pt-5")}>
          <Button variant="danger" className="w-full" disabled={pending} onClick={() => start("delete")}>
            {ACTION_META.delete.label}
          </Button>
          <p className="mt-2 text-base text-ink-soft">{ACTION_META.delete.description}</p>
        </div>
      ) : null}

      {open && meta?.confirm ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          onClick={(e) => e.target === e.currentTarget && !pending && setOpen(null)}
        >
          <div className="animate-fade-in w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h3 id="confirm-title" className="font-serif text-2xl font-bold leading-snug">
                {meta.confirm.title}
              </h3>
              <button
                type="button"
                onClick={() => setOpen(null)}
                className="rounded-lg p-1.5 hover:bg-paper-dark"
                aria-label="Închide"
              >
                <X className="size-6" />
              </button>
            </div>
            <p className="mt-3 text-lg text-ink-soft">{meta.confirm.text}</p>
            {meta.notice ? (
              <div className="mt-4 flex gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-amber-950">
                <Scale className="mt-0.5 size-6 shrink-0" aria-hidden />
                <p className="text-lg leading-snug">
                  <strong>{meta.notice.title}</strong> {meta.notice.text}
                </p>
              </div>
            ) : null}
            {meta.note ? (
              <div className="mt-5">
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
            {error ? <ActionError text={error} /> : null}
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="secondary" size="lg" onClick={() => setOpen(null)} disabled={pending}>
                Nu, renunț
              </Button>
              <Button
                size="lg"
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

function ActionError({ text }: { text: string }) {
  return (
    <p role="alert" className="mt-4 rounded-xl border-2 border-red-300 bg-red-50 p-4 text-base leading-snug text-red-900">
      {text}
    </p>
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
