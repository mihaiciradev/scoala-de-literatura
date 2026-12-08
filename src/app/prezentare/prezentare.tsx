"use client";

import Image from "next/image";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ArrowRight,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  CornerLeftUp,
  Download,
  Expand,
  Eye,
  Globe,
  Hand,
  HelpCircle,
  History,
  ImageIcon,
  KeyRound,
  Layers,
  LayoutDashboard,
  ListChecks,
  LogIn,
  MessageSquare,
  PenLine,
  Save,
  Search,
  Share2,
  ShieldCheck,
  Shrink,
  Sparkles,
  Undo2,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";
import statuie from "@/assets/statuie.webp";
import { LogoMark } from "@/components/logo";
import { StatusBadge, cn } from "@/components/ui";
import { STATUS_EXPLANATIONS } from "@/lib/labels";
import type { DocumentStatus } from "@/generated/prisma/enums";
import {
  MiniHelp,
  MiniLogin,
  MiniNextStep,
  MiniSave,
  SceneAction,
  SceneActivity,
  SceneAdminActions,
  SceneAllDocs,
  SceneAutosave,
  SceneBackup,
  SceneCaption,
  SceneCategories,
  SceneCategory,
  SceneClaim,
  SceneClaimNotice,
  SceneDeactivate,
  SceneEditor,
  SceneExcerpt,
  SceneImages,
  ScenePassword,
  ScenePreview,
  SceneProgress,
  SceneQueue,
  SceneReturnDialog,
  SceneReturned,
  SceneRole,
  SceneSeo,
  SceneSendLayout,
  SceneVersions,
  SceneWide,
} from "./scene";

/* ───────────────────────── Motorul prezentării ───────────────────────── */

/** Fiecare slide are 1280 × 720 (16:9) și se mărește sau se micșorează ca să umple ecranul. */
const W = 1280;
const H = 720;

const onWindow = (event: string) => (cb: () => void) => {
  window.addEventListener(event, cb);
  return () => window.removeEventListener(event, cb);
};
const onFullscreen = (cb: () => void) => {
  document.addEventListener("fullscreenchange", cb);
  return () => document.removeEventListener("fullscreenchange", cb);
};

/** Elementul apare animat când se deschide slide-ul; `d` = al câtelea apare. */
function A({
  d = 0,
  kind = "up",
  className,
  children,
}: {
  d?: number;
  kind?: "up" | "pop" | "draw";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn(`pz-${kind}`, className)} style={{ "--d": d } as CSSProperties}>
      {children}
    </div>
  );
}

/** Pasul curent din slide (0 = doar titlul; fiecare săgeată dreapta adaugă un pas). */
const StepContext = createContext(0);
const useStep = () => useContext(StepContext);

/**
 * Un chenar care apare la pasul `at`. Cât timp se vorbește despre el, are un contur roșu;
 * după aceea se estompează puțin, ca privirea să meargă la pasul următor.
 */
function R({
  at,
  kind = "focus",
  className,
  style,
  children,
}: {
  at: number;
  kind?: "focus" | "row" | "plain";
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const step = useStep();
  const state = step < at ? "hidden" : step === at ? "current" : "past";
  return (
    <div
      data-state={state}
      aria-hidden={state === "hidden" || undefined}
      className={cn("pz-r", kind === "focus" && "pz-focus", kind === "row" && "pz-row", className)}
      style={style}
    >
      {children}
    </div>
  );
}

type SlideProps = { n: number; total: number };
type SlideDef = { C: (p: SlideProps) => ReactNode; steps: number };

/** Adresa ține slide-ul și pasul (#6 sau #6.3), ca reîncărcarea să nu vă ducă de la capăt. */
function parseHash(hash: string, slides: SlideDef[]) {
  const [a, b] = hash.replace(/^#/, "").split(".");
  const i = Math.max(0, Math.min(slides.length - 1, (parseInt(a, 10) || 1) - 1));
  const s = Math.max(0, Math.min(slides[i].steps, parseInt(b, 10) || 0));
  return { index: i, step: s };
}

export function Prezentare() {
  const total = SLIDES.length;
  const hash = useSyncExternalStore(
    onWindow("hashchange"),
    () => window.location.hash,
    () => "",
  );
  const { index, step } = parseHash(hash, SLIDES);
  const steps = SLIDES[index].steps;

  const scale = useSyncExternalStore(
    onWindow("resize"),
    () => Math.min(window.innerWidth / W, window.innerHeight / H),
    () => 1,
  );
  const fullscreen = useSyncExternalStore(
    onFullscreen,
    () => !!document.fullscreenElement,
    () => false,
  );

  const go = useCallback((i: number, s: number) => {
    window.history.replaceState(null, "", `#${i + 1}${s ? `.${s}` : ""}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }, []);

  // Săgeata dreapta: întâi apar, pe rând, chenarele slide-ului; apoi vine slide-ul următor.
  const next = useCallback(() => {
    if (step < steps) go(index, step + 1);
    else if (index < total - 1) go(index + 1, 0);
  }, [go, index, step, steps, total]);
  // Săgeata stânga: pasul dinainte; de la începutul unui slide, slide-ul dinainte, cu tot ce avea pe el.
  const prev = useCallback(() => {
    if (step > 0) go(index, step - 1);
    else if (index > 0) go(index - 1, SLIDES[index - 1].steps);
  }, [go, index, step]);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen().catch(() => {});
  }, []);

  // Tastele obișnuite din PowerPoint. Page Up / Page Down sar direct la slide-ul vecin.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (["ArrowRight", "ArrowDown", " ", "Enter"].includes(e.key)) {
        e.preventDefault();
        next();
      } else if (["ArrowLeft", "ArrowUp", "Backspace"].includes(e.key)) {
        e.preventDefault();
        prev();
      } else if (e.key === "PageDown") {
        e.preventDefault();
        go(Math.min(total - 1, index + 1), 0);
      } else if (e.key === "PageUp") {
        e.preventDefault();
        go(Math.max(0, index - 1), 0);
      } else if (e.key === "Home") go(0, 0);
      else if (e.key === "End") go(total - 1, 0);
      else if (e.key.toLowerCase() === "f") toggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, next, prev, index, total, toggleFullscreen]);

  // Butoanele de jos dispar când mouse-ul stă nemișcat, ca să nu se vadă la partajarea ecranului.
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    let t = setTimeout(() => setIdle(true), 2500);
    const wake = () => {
      setIdle(false);
      clearTimeout(t);
      t = setTimeout(() => setIdle(true), 2500);
    };
    window.addEventListener("mousemove", wake);
    return () => {
      clearTimeout(t);
      window.removeEventListener("mousemove", wake);
    };
  }, []);

  const Current = SLIDES[index].C;
  const progress = (index + (steps ? step / steps : 1)) / total;
  const atEnd = index === total - 1 && step === steps;

  return (
    <div className={cn("fixed inset-0 overflow-hidden bg-[#141110] select-none", idle && "cursor-none")}>
      <div
        className="absolute left-1/2 top-1/2 overflow-hidden bg-paper shadow-2xl"
        style={{ width: W, height: H, transform: `translate(-50%, -50%) scale(${scale})` }}
        onClick={next}
        role="region"
        aria-roledescription="prezentare"
        aria-label={`Slide ${index + 1} din ${total}`}
      >
        <StepContext.Provider value={step}>
          <div key={index} className="pz-slide absolute inset-0">
            <Current n={index + 1} total={total} />
          </div>
        </StepContext.Provider>
        {/* Progresul, ca o linie subțire jos */}
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-black/5">
          <div className="h-full bg-accent transition-[width] duration-500 ease-out" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>

      <nav
        aria-label="Navigare prin prezentare"
        className={cn(
          "fixed bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/70 p-1.5 text-white shadow-lg backdrop-blur transition-opacity duration-500",
          idle ? "pointer-events-none opacity-0" : "opacity-100",
        )}
      >
        <NavBtn label="Înapoi (săgeată stânga)" onClick={prev} disabled={index === 0 && step === 0}>
          <ChevronLeft className="size-5" />
        </NavBtn>
        <span className="min-w-24 text-center text-sm font-semibold tabular-nums">
          {index + 1} / {total}
          {steps ? (
            <span className="block text-[11px] font-normal text-white/70">
              pasul {step} din {steps}
            </span>
          ) : null}
        </span>
        <NavBtn label="Înainte (săgeată dreapta)" onClick={next} disabled={atEnd}>
          <ChevronRight className="size-5" />
        </NavBtn>
        <span className="mx-1 h-6 w-px bg-white/25" aria-hidden />
        <NavBtn label={fullscreen ? "Ieși din ecranul complet (F)" : "Ecran complet (F)"} onClick={toggleFullscreen}>
          {fullscreen ? <Shrink className="size-5" /> : <Expand className="size-5" />}
        </NavBtn>
      </nav>
    </div>
  );
}

function NavBtn({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-white/15 disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/* ───────────────────────── Piese comune ───────────────────────── */

/** Antetul mic de pe fiecare slide (sigla și numărul slide-ului) + titlul. */
function Frame({
  n,
  total,
  eyebrow,
  title,
  children,
  className,
}: SlideProps & { eyebrow: string; title: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex h-full flex-col px-[72px] pb-12 pt-9", className)}>
      <div className="flex items-center justify-between text-[15px] font-semibold text-muted">
        <span className="flex items-center gap-2.5">
          <LogoMark className="size-7" />
          Școala de Literatură · Platforma redacției
        </span>
        <span className="tabular-nums">
          {n} / {total}
        </span>
      </div>
      <A d={0} className="mt-8">
        <p className="text-[15px] font-bold uppercase tracking-[0.22em] text-accent">{eyebrow}</p>
        <h2 className="mt-2 font-serif text-[50px] font-bold leading-[1.08] tracking-tight">{title}</h2>
      </A>
      <div className="mt-8 min-h-0 flex-1">{children}</div>
    </div>
  );
}

const ROLE_STYLE = {
  scriitor: {
    icon: PenLine,
    name: "Scriitorul",
    chip: "bg-accent-soft text-accent-dark",
    ring: "border-accent/30",
    solid: "bg-accent text-white",
  },
  corector: {
    icon: BookOpenCheck,
    name: "Corectorul",
    chip: "bg-sky-50 text-sky-800",
    ring: "border-sky-300",
    solid: "bg-sky-700 text-white",
  },
  tehnoredactor: {
    icon: Layers,
    name: "Tehnoredactorul",
    chip: "bg-emerald-50 text-emerald-800",
    ring: "border-emerald-300",
    solid: "bg-emerald-700 text-white",
  },
  admin: {
    icon: UserCog,
    name: "Administratorul",
    chip: "bg-paper-dark text-ink",
    ring: "border-ink/25",
    solid: "bg-ink text-white",
  },
} as const;
type RoleKey = keyof typeof ROLE_STYLE;

type RoleItem = { text: ReactNode; scene: ReactNode };
type RoleSection = { title: string; icon: LucideIcon; items: [RoleItem, RoleItem, RoleItem] };

const SECTION_TITLES: { title: string; icon: LucideIcon }[] = [
  { title: "Ce face", icon: ListChecks },
  { title: "Ce mai poate face", icon: Sparkles },
  { title: "Ce e bine să facă", icon: Hand },
];
const ROLE_STEPS = 9;

/**
 * Slide-ul unui rol. La fiecare săgeată dreapta apare un singur lucru (cu chenar roșu),
 * iar în dreapta se vede cum arată acel lucru pe platformă.
 */
function RoleSlide({
  n,
  total,
  role,
  intro,
  sections,
}: SlideProps & { role: RoleKey; intro: string; sections: [RoleItem[], RoleItem[], RoleItem[]] }) {
  const step = useStep();
  const r = ROLE_STYLE[role];
  const list: RoleSection[] = SECTION_TITLES.map((s, i) => ({ ...s, items: sections[i] as RoleSection["items"] }));
  const current = step > 0 ? Math.floor((step - 1) / 3) : -1;
  const shown = Math.max(0, current);
  const item = step > 0 ? list[current].items[(step - 1) % 3] : null;

  return (
    <Frame
      n={n}
      total={total}
      eyebrow="Din perspectiva fiecărui rol"
      title={
        <span className="flex items-center gap-5">
          <span className={cn("flex size-16 items-center justify-center rounded-2xl", r.chip)}>
            <r.icon className="size-9" aria-hidden />
          </span>
          {r.name}
        </span>
      }
    >
      <div className="grid h-full grid-cols-[540px_1fr] grid-rows-[minmax(0,1fr)] gap-8">
        <div>
          {/* Cele trei părți ale slide-ului; partea curentă e plină. */}
          <ol className="flex gap-2">
            {list.map((s, i) => (
              <li
                key={s.title}
                className={cn(
                  "flex items-center gap-2 rounded-full px-4 py-2 text-[15px] font-bold transition-colors duration-300",
                  i === current ? r.solid : i < current ? "bg-white text-ink-soft ring-1 ring-line" : "text-muted ring-1 ring-line/70",
                )}
              >
                <s.icon className="size-4" aria-hidden />
                {s.title}
              </li>
            ))}
          </ol>
          <ul key={shown} className="pz-up mt-5 space-y-3" style={{ "--d": 0 } as CSSProperties}>
            {list[shown].items.map((it, j) => (
              <li key={j}>
                <R at={shown * 3 + j + 1} className="rounded-2xl">
                  <div className="flex gap-4 rounded-2xl border border-line bg-white p-4 shadow-sm">
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full text-[17px] font-bold",
                        r.chip,
                      )}
                    >
                      {j + 1}
                    </span>
                    <p className="text-[21px] leading-snug">{it.text}</p>
                  </div>
                </R>
              </li>
            ))}
          </ul>
        </div>

        {item ? (
          <div key={step} className="pz-up h-full min-h-0" style={{ "--d": 0 } as CSSProperties}>
            {item.scene}
          </div>
        ) : (
          <A d={1} kind="pop" className="h-full">
            <div className={cn("flex h-full flex-col justify-center rounded-3xl border-2 bg-white p-9 shadow-sm", r.ring)}>
              <span className={cn("flex size-20 items-center justify-center rounded-3xl", r.chip)}>
                <r.icon className="size-11" aria-hidden />
              </span>
              <p className="mt-6 font-serif text-[28px] leading-snug">{intro}</p>
            </div>
          </A>
        )}
      </div>
    </Frame>
  );
}

/* ───────────────────────── Slide-urile ───────────────────────── */

function Coperta({ n }: SlideProps) {
  return (
    <div className="relative flex h-full overflow-hidden bg-ink text-paper">
      <div
        className="absolute -right-40 top-10 size-[46rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,206,150,0.28),rgba(255,206,150,0.06)_60%,transparent)]"
        aria-hidden
      />
      <div className="relative z-10 flex flex-1 flex-col justify-center pl-[88px] pr-6">
        <A d={0}>
          <LogoMark className="size-20" />
        </A>
        <A d={1} className="mt-10">
          <p className="text-[17px] font-bold uppercase tracking-[0.26em] text-paper/60">Prezentare pentru redacție</p>
        </A>
        <A d={2}>
          <h1 className="mt-4 font-serif text-[86px] font-bold leading-[1.02] tracking-tight">Școala de Literatură</h1>
        </A>
        <A d={3}>
          <p className="mt-5 max-w-[38rem] font-serif text-[32px] italic leading-snug text-paper/85">
            Platforma pe care textele revistei se scriu, se corectează și se publică.
          </p>
        </A>
        <A d={5} kind="draw" className="mt-12 h-[3px] w-40 bg-accent" />
        <A d={6} className="mt-6 flex items-center gap-8 text-[19px] text-paper/70">
          <span className="flex items-center gap-2">
            <Globe className="size-5" aria-hidden /> www.scoala-de-literatura.ro
          </span>
          <span>Mihai Cîra · Platformă & tehnologie</span>
        </A>
      </div>
      <A d={3} kind="pop" className="relative z-10 flex w-[400px] shrink-0 items-end justify-center pb-6">
        <Image
          src={statuie}
          alt="Statuia „Clepsidra”, mascota revistei"
          sizes="300px"
          preload
          className="pz-float h-[600px] w-auto drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)]"
        />
      </A>
      <span className="sr-only">Slide {n}</span>
    </div>
  );
}

function PeScurt(p: SlideProps) {
  const items = [
    {
      icon: LayoutDashboard,
      title: "Un singur loc",
      text: "Toate textele revistei stau într-un singur loc, de la prima ciornă până la publicare. Fără emailuri și fără versiuni de Word pierdute.",
    },
    {
      icon: ListChecks,
      title: "Fiecare știe ce are de făcut",
      text: "Când intrați în cont, pagina de start vă arată ce vă așteaptă: ce e de scris, de corectat sau de publicat.",
    },
    {
      icon: ShieldCheck,
      title: "Nimic nu se pierde",
      text: "Textul se salvează singur, la câteva secunde. Fiecare pas rămâne scris în istoricul textului.",
    },
  ];
  return (
    <Frame {...p} eyebrow="Pe scurt" title="De ce o platformă a redacției?">
      <div className="grid h-full grid-cols-3 gap-6 pb-4">
        {items.map((it, i) => (
          <R key={it.title} at={i + 1} className="rounded-3xl">
            <article className="flex h-full flex-col rounded-3xl border border-line bg-white p-8 shadow-sm">
              <span className="flex size-16 items-center justify-center rounded-2xl bg-accent text-white">
                <it.icon className="size-8" aria-hidden />
              </span>
              <h3 className="mt-7 font-serif text-[34px] font-bold leading-tight">{it.title}</h3>
              <p className="mt-4 text-[22px] leading-relaxed text-ink-soft">{it.text}</p>
            </article>
          </R>
        ))}
      </div>
    </Frame>
  );
}

function Drumul(p: SlideProps) {
  const steps: { role: RoleKey | "site"; who: string; verb: string; text: string }[] = [
    { role: "scriitor", who: "Scriitorul", verb: "scrie", text: "Scrie textul pe site și îl trimite la corectură." },
    { role: "corector", who: "Corectorul", verb: "corectează", text: "Preia textul, îndreaptă greșelile și îl trimite mai departe." },
    { role: "tehnoredactor", who: "Tehnoredactorul", verb: "pregătește", text: "Verifică titlul, descrierea și imaginile, apoi îl publică." },
    { role: "site", who: "Cititorii", verb: "citesc", text: "Textul apare pe site. Oricine îl poate citi, fără cont." },
  ];
  // Lățimea conținutului: 1280 − 2 × 72 = 1136 → 4 coloane de 239 px + 3 legături de 60 px.
  const center = (i: number) => 119.5 + i * 299;
  return (
    <Frame {...p} eyebrow="Fluxul de lucru" title="Drumul unui text">
      <div className="relative">
        <div className="grid grid-cols-[239px_60px_239px_60px_239px_60px_239px] items-center">
          {steps.map((s, i) => {
            const style = s.role === "site" ? null : ROLE_STYLE[s.role];
            const Icon = style?.icon ?? Globe;
            return [
              i > 0 ? (
                <R key={`l${i}`} at={i + 1} kind="plain" className="mx-2 h-1 rounded-full bg-ink/25" />
              ) : null,
              <R key={s.verb} at={i + 1} className="rounded-3xl">
                <div
                  className={cn(
                    "flex h-[262px] flex-col items-center rounded-3xl border-2 bg-white p-5 text-center shadow-sm",
                    style?.ring ?? "border-ink",
                    !style && "bg-ink text-paper",
                  )}
                >
                  <span
                    className={cn("flex size-16 shrink-0 items-center justify-center rounded-2xl", style?.chip ?? "bg-paper text-ink")}
                  >
                    <Icon className="size-8" aria-hidden />
                  </span>
                  <p className={cn("mt-3 text-[15px] font-bold uppercase tracking-[0.16em]", style ? "text-muted" : "text-paper/70")}>
                    {i + 1}. {s.who}
                  </p>
                  <p className="font-serif text-[30px] font-bold leading-tight">{s.verb}</p>
                  <p className={cn("mt-2 text-[17px] leading-snug", style ? "text-ink-soft" : "text-paper/80")}>{s.text}</p>
                </div>
              </R>,
            ];
          })}
        </div>

        {/* Textul se poate și întoarce */}
        <div className="relative mt-3 h-[150px]">
          {[
            { from: 1, label: "Înapoi la autor, cu un mesaj", who: "corector" },
            { from: 2, label: "Înapoi la corectură, cu un mesaj", who: "tehnoredactor" },
          ].map((b, i) => (
            // Arcul pleacă de la mijlocul unui pas și se întoarce la mijlocul pasului dinainte.
            <R key={b.label} at={5 + i} kind="plain" className="absolute top-0">
              <div style={{ position: "absolute", left: center(b.from - 1), width: 299, top: 0 }}>
                <div className="h-8 rounded-b-3xl border-2 border-t-0 border-dashed border-amber-500" />
                <CornerLeftUp className="absolute -left-[11px] -top-4 size-6 text-amber-600" aria-hidden />
                <p className="mt-1.5 text-center text-[16px] font-semibold text-amber-800">
                  {b.label}
                  <span className="block font-normal text-amber-700">de la {b.who}</span>
                </p>
              </div>
            </R>
          ))}
          <R at={7} className="absolute bottom-0 right-0 flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-[19px] shadow-sm ring-1 ring-line">
            <History className="size-5 text-accent" aria-hidden />
            Fiecare pas rămâne scris în istoricul textului: cine, ce a făcut și când.
          </R>
        </div>
      </div>
    </Frame>
  );
}

function CineEsteCine(p: SlideProps) {
  const roles: { key: RoleKey; text: string }[] = [
    { key: "scriitor", text: "Scrie texte și le trimite redacției. Oricine își face cont singur pe site este Scriitor." },
    { key: "corector", text: "Citește textele primite, le corectează și hotărăște dacă merg mai departe." },
    { key: "tehnoredactor", text: "Face ultimele aranjări (titlu, descriere, imagini) și publică textul pe site." },
    { key: "admin", text: "Dă roluri, setează parole noi și se ocupă de categorii. Poate face orice pas." },
  ];
  return (
    <Frame {...p} eyebrow="Rolurile" title="Cine este cine">
      <div className="grid grid-cols-4 gap-5">
        {roles.map((r, i) => {
          const s = ROLE_STYLE[r.key];
          return (
            <R key={r.key} at={i + 1} className="rounded-3xl">
              <article className={cn("flex h-[300px] flex-col rounded-3xl border-2 bg-white p-6 shadow-sm", s.ring)}>
                <span className={cn("flex size-14 items-center justify-center rounded-2xl", s.chip)}>
                  <s.icon className="size-7" aria-hidden />
                </span>
                <h3 className="mt-5 font-serif text-[26px] font-bold leading-tight">{s.name}</h3>
                <p className="mt-3 text-[19px] leading-snug text-ink-soft">{r.text}</p>
              </article>
            </R>
          );
        })}
      </div>
      <div className="mt-7 grid grid-cols-2 gap-5">
        <R at={5} className="rounded-2xl">
          <p className="flex items-center gap-4 rounded-2xl bg-ink px-6 py-5 text-[20px] text-paper">
            <PenLine className="size-7 shrink-0 text-paper/70" aria-hidden />
            <span>
              <strong>Toți membrii redacției pot scrie</strong> și texte proprii, oricare le-ar fi rolul.
            </span>
          </p>
        </R>
        <R at={6} className="rounded-2xl">
          <p className="flex items-center gap-4 rounded-2xl bg-white px-6 py-5 text-[20px] shadow-sm ring-1 ring-line">
            <UserCog className="size-7 shrink-0 text-accent" aria-hidden />
            <span>
              <strong>Rolurile le dă administratorul</strong>, după ce persoana își creează contul.
            </span>
          </p>
        </R>
      </div>
    </Frame>
  );
}

const Scriitor = (p: SlideProps) => (
  <RoleSlide
    {...p}
    role="scriitor"
    intro="Autorul textului. Își scrie textele în „Documentele mele”. Până le trimite la corectură, textele sunt doar ale lui."
    sections={[
      [
        { text: "Scrie textul direct pe site sau îl lipește din Word.", scene: <SceneEditor /> },
        { text: "Alege categoria textului și, dacă vrea, adaugă imagini (cel mult 3).", scene: <SceneCategory /> },
        { text: "Când a terminat, apasă „Trimite la corectură”.", scene: <SceneAction action="submit" /> },
      ],
      [
        { text: "Să modifice textul oricât, până îl trimite. Totul se salvează singur.", scene: <SceneAutosave /> },
        {
          text: "Să-și retragă textul, cât timp niciun corector nu l-a preluat.",
          scene: <SceneAction action="withdraw" before={<StatusBadge status="IN_REVIEW" className="self-start px-4 py-1.5 text-[17px]" />} />,
        },
        { text: "Să vadă oricând în ce pas a ajuns textul.", scene: <SceneProgress /> },
      ],
      [
        { text: "Să scrie o descriere scurtă a textului. Apare pe site și pe Google.", scene: <SceneExcerpt /> },
        {
          text: "Dacă textul îi este trimis înapoi: citește mesajul corectorului, face modificările și îl trimite din nou.",
          scene: <SceneReturned />,
        },
        { text: "Înainte de trimitere, să se uite la „Cum va arăta pe site”.", scene: <ScenePreview /> },
      ],
    ]}
  />
);

const Corector = (p: SlideProps) => (
  <RoleSlide
    {...p}
    role="corector"
    intro="Primește textele trimise de autori, în „Documente de corectat”. Un text are un singur corector: cel care l-a preluat."
    sections={[
      [
        { text: "Deschide un text din lista „Așteaptă un corector”.", scene: <SceneQueue kind="review" /> },
        { text: "Apasă „Preiau documentul pentru corectură”. Abia apoi poate modifica textul.", scene: <SceneClaim kind="review" /> },
        { text: "Corectează direct în text, apoi apasă „Trimite la tehnoredactare”.", scene: <SceneSendLayout /> },
      ],
      [
        { text: "Să mărească spațiul de lucru, ca textul să ocupe tot ecranul.", scene: <SceneWide /> },
        { text: "Să trimită textul înapoi autorului, dacă autorul mai are de lucru la el.", scene: <SceneAction action="return_to_author" /> },
        { text: "Să vadă „Cum va arăta pe site”, înainte să-l trimită mai departe.", scene: <ScenePreview /> },
      ],
      [
        { text: "Să preia textul înainte să-l corecteze. Dacă uită, platforma îi amintește.", scene: <SceneClaimNotice /> },
        { text: "În mesajul către autor, să spună clar ce și unde trebuie schimbat.", scene: <SceneReturnDialog to="author" /> },
        { text: "Să nu țină preluate texte la care nu lucrează: renunță la ele, ca să le preia altcineva.", scene: <SceneAction action="release_review" /> },
      ],
    ]}
  />
);

const Tehnoredactor = (p: SlideProps) => (
  <RoleSlide
    {...p}
    role="tehnoredactor"
    intro="Ultimul pas înainte de cititori. Primește textele deja corectate, în „Documente de publicat”."
    sections={[
      [
        { text: "Deschide un text din „Așteaptă un tehnoredactor” și îl preia.", scene: <SceneClaim kind="layout" /> },
        { text: "Verifică titlul, descrierea, categoria și imaginile. Îl ajută lista „Cum va fi găsit pe Google”.", scene: <SceneSeo /> },
        { text: "Apasă „Publică pe site”. Textul apare imediat pentru cititori.", scene: <SceneAction action="publish" /> },
      ],
      [
        { text: "Să aleagă imaginea principală: cea care apare sus, pe pagina textului.", scene: <SceneImages /> },
        { text: "Să trimită textul înapoi la corectură, cu un mesaj, dacă mai are greșeli.", scene: <SceneReturnDialog to="review" /> },
        {
          text: "Să retragă de pe site un text publicat, să-l îndrepte și să-l publice din nou.",
          scene: <SceneAction action="unpublish" before={<StatusBadge status="PUBLISHED" className="self-start px-4 py-1.5 text-[17px]" />} />,
        },
      ],
      [
        { text: "O descriere a textului între 70 și 160 de caractere.", scene: <SceneExcerpt /> },
        { text: "O descriere scurtă sub fiecare imagine.", scene: <SceneCaption /> },
        { text: "Înainte de publicare, o privire la „Cum va arăta pe site”.", scene: <ScenePreview /> },
      ],
    ]}
  />
);

const Administrator = (p: SlideProps) => (
  <RoleSlide
    {...p}
    role="admin"
    intro="Are grijă de platformă și de oameni. Vede toate textele și poate face orice pas, în orice etapă."
    sections={[
      [
        { text: "Dă fiecărei persoane rolul potrivit, după ce își face cont.", scene: <SceneRole /> },
        { text: "Setează o parolă nouă celor care au uitat-o (site-ul nu trimite emailuri).", scene: <ScenePassword /> },
        { text: "Adaugă, redenumește și ordonează categoriile.", scene: <SceneCategories /> },
      ],
      [
        { text: "Să readucă o versiune mai veche a unui text.", scene: <SceneVersions /> },
        { text: "Să vadă tot ce s-a întâmplat recent pe platformă.", scene: <SceneActivity /> },
        { text: "Să facă orice pas în locul altcuiva, la nevoie.", scene: <SceneAdminActions /> },
      ],
      [
        { text: "Să descarce din când în când copia de siguranță a textelor.", scene: <SceneBackup /> },
        { text: "Să urmărească textele care așteaptă de mult la un pas.", scene: <SceneAllDocs /> },
        { text: "Să dezactiveze contul celor care nu mai fac parte din redacție.", scene: <SceneDeactivate /> },
      ],
    ]}
  />
);

function Etichete(p: SlideProps) {
  const statuses: DocumentStatus[] = ["DRAFT", "IN_REVIEW", "RETURNED", "IN_LAYOUT", "PUBLISHED"];
  return (
    <Frame {...p} eyebrow="Unde e textul acum?" title="Etichetele colorate">
      <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
        {statuses.map((s, i) => (
          <li key={s}>
            <R at={i + 1} kind="row" className="flex items-center gap-8 px-8 py-[14px]">
              <StatusBadge status={s} className="w-[250px] shrink-0 justify-center py-2 text-[19px]" />
              <span className="text-[21px] leading-snug">{STATUS_EXPLANATIONS[s]}</span>
            </R>
          </li>
        ))}
      </ul>
      <R at={5} kind="plain" className="mt-6 text-[19px] text-muted">
        Eticheta apare lângă fiecare text, în toate listele din panou.
      </R>
    </Frame>
  );
}

type Node = { label: string; icon?: LucideIcon; children?: Node[]; note?: string };

function Tree({
  title,
  subtitle,
  nodes,
  dark,
  twoColumns,
}: {
  title: string;
  subtitle: string;
  nodes: Node[];
  dark?: boolean;
  twoColumns?: boolean;
}) {
  const render = (list: Node[], depth: number): ReactNode => (
    <ul
      className={cn(
        depth > 0 && "ml-4 border-l-2 pl-4",
        depth > 0 && (dark ? "border-white/20" : "border-line"),
        depth === 0 && twoColumns && "columns-2 gap-8",
      )}
    >
      {list.map((node) => (
        <li key={node.label} className="break-inside-avoid py-[3px]">
          <span className={cn("flex items-center gap-2", depth === 0 ? "text-[20px] font-semibold" : "text-[18px]")}>
            {node.icon ? <node.icon className={cn("size-[18px] shrink-0", dark ? "text-paper/60" : "text-accent")} aria-hidden /> : null}
            {node.label}
            {node.note ? <span className={cn("text-[15px] font-normal", dark ? "text-paper/55" : "text-muted")}>{node.note}</span> : null}
          </span>
          {node.children ? render(node.children, depth + 1) : null}
        </li>
      ))}
    </ul>
  );
  return (
    <section className={cn("h-full rounded-3xl border p-6 shadow-sm", dark ? "border-ink bg-ink text-paper" : "border-line bg-white")}>
      <h3 className="font-serif text-[28px] font-bold">{title}</h3>
      <p className={cn("mb-3 text-[17px]", dark ? "text-paper/65" : "text-muted")}>{subtitle}</p>
      {render(nodes, 0)}
    </section>
  );
}

function Harta(p: SlideProps) {
  const site: Node[] = [
    { label: "Prima pagină", icon: Globe },
    { label: "Toate textele", icon: ListChecks, children: [{ label: "Categoriile", children: [{ label: "Textul publicat" }] }] },
    { label: "Caută un text", icon: Search, note: "după autor sau titlu" },
    { label: "Echipa", icon: Users },
    { label: "Intră în cont", icon: LogIn, children: [{ label: "Creează un cont" }, { label: "Am uitat parola" }] },
  ];
  const panou: Node[] = [
    { label: "Pagina de start", icon: LayoutDashboard },
    { label: "Scris", icon: PenLine, children: [{ label: "Scrie un document nou" }, { label: "Documentele mele" }] },
    { label: "Corectură", icon: BookOpenCheck, children: [{ label: "Documente de corectat" }] },
    { label: "Tehnoredactare", icon: Layers, children: [{ label: "Documente de publicat" }] },
    {
      label: "Administrare",
      icon: UserCog,
      children: [{ label: "Toate documentele" }, { label: "Utilizatori" }, { label: "Categorii" }],
    },
    {
      label: "Altele",
      icon: HelpCircle,
      children: [{ label: "Contul meu" }, { label: "Ajutor" }, { label: "Cum funcționează", note: "(redacția)" }],
    },
  ];
  return (
    <Frame {...p} eyebrow="Harta site-ului" title="Ce găsiți și unde">
      <div className="grid h-full grid-cols-[1fr_1.25fr] gap-6 pb-2">
        <R at={1} className="rounded-3xl">
          <Tree title="Site-ul revistei" subtitle="Pentru cititori, fără cont" nodes={site} />
        </R>
        <R at={2} className="rounded-3xl">
          <Tree title="Panoul redacției" subtitle="Cu cont. Fiecare vede în meniu doar ce îl privește." nodes={panou} dark twoColumns />
        </R>
      </div>
    </Frame>
  );
}

function CumIncepeti(p: SlideProps) {
  const steps = [
    {
      title: "Intrați în cont",
      text: "Pe www.scoala-de-literatura.ro, apăsați „Intră în cont”, sus în dreapta.",
      mini: <MiniLogin />,
    },
    {
      title: "Citiți „Următorul pas”",
      text: "Pe pagina de start, acest chenar vă spune ce aveți de făcut acum.",
      mini: <MiniNextStep />,
    },
    {
      title: "Lucrați liniștit",
      text: "Textul se salvează singur. Pentru mai mult loc, măriți spațiul de lucru.",
      mini: <MiniSave />,
    },
    {
      title: "Când nu știți ceva",
      text: "Deschideți „Ajutor” din meniu. Parola uitată v-o schimbă administratorul.",
      mini: <MiniHelp />,
    },
  ];
  return (
    <Frame {...p} eyebrow="În practică" title="Cum începeți, în 4 pași">
      <ol className="grid grid-cols-4 gap-5">
        {steps.map((s, i) => (
          <li key={s.title}>
            <R at={i + 1} className="rounded-3xl">
              <article className="relative flex h-[340px] flex-col rounded-3xl border border-line bg-white p-6 shadow-sm">
                <span className="absolute -top-4 left-6 flex size-10 items-center justify-center rounded-full bg-accent text-[20px] font-bold text-white shadow">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-serif text-[27px] font-bold leading-tight">{s.title}</h3>
                <p className="mt-3 text-[18px] leading-snug text-ink-soft">{s.text}</p>
                <div className="mt-auto rounded-2xl bg-paper p-3">{s.mini}</div>
              </article>
            </R>
          </li>
        ))}
      </ol>
      <R at={5} className="mt-7 flex items-center gap-3 rounded-2xl bg-white px-6 py-4 text-[20px] shadow-sm ring-1 ring-line">
        <ArrowRight className="size-6 text-accent" aria-hidden />
        Dacă un text nu se poate modifica, platforma vă spune de ce și ce aveți de făcut.
      </R>
    </Frame>
  );
}

function Siguranta(p: SlideProps) {
  const items = [
    { icon: Save, title: "Se salvează singur", text: "La două secunde după ce vă opriți din scris. Sau apăsați Ctrl + S." },
    {
      icon: ShieldCheck,
      title: "Nu se scrie peste munca altcuiva",
      text: "Dacă textul e deschis în două locuri, salvarea se oprește, iar ce ați scris se păstrează ca o copie.",
    },
    { icon: History, title: "Istoricul fiecărui text", text: "Cine a făcut ce și când, de la prima ciornă până la publicare." },
    { icon: Undo2, title: "Versiunile vechi", text: "Administratorul poate readuce oricând o versiune mai veche a textului." },
    { icon: Download, title: "Copie de siguranță", text: "Administratorul descarcă toate textele dintr-un singur buton." },
    {
      icon: KeyRound,
      title: "Conturi protejate",
      text: "Parolele nu le poate citi nimeni. După prea multe încercări greșite, intrarea se blochează puțin timp.",
    },
  ];
  return (
    <Frame {...p} eyebrow="Liniște" title="Textele sunt în siguranță">
      <div className="grid grid-cols-3 gap-5">
        {items.map((it, i) => (
          <R key={it.title} at={i + 1} className="rounded-3xl">
            <article className="flex h-[214px] gap-4 rounded-3xl border border-line bg-white p-6 shadow-sm">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <it.icon className="size-6" aria-hidden />
              </span>
              <div>
                <h3 className="font-serif text-[24px] font-bold leading-tight">{it.title}</h3>
                <p className="mt-2 text-[18px] leading-snug text-ink-soft">{it.text}</p>
              </div>
            </article>
          </R>
        ))}
      </div>
    </Frame>
  );
}

function PeSite(p: SlideProps) {
  const items = [
    { icon: Eye, title: "Așezat frumos", text: "Fiecare text are pagina lui, cu imaginea principală și semnătura autorului." },
    { icon: Search, title: "Ușor de găsit", text: "Pe categorii, prin căutare după autor sau titlu, și pe Google." },
    { icon: Share2, title: "Arată bine când e trimis", text: "Pe Facebook și WhatsApp apare cu titlu, descriere și imagine." },
    { icon: ImageIcon, title: "„Clepsidra”", text: "Mascota revistei închide fiecare text, ca un semn de final." },
  ];
  return (
    <Frame {...p} eyebrow="Pentru cititori" title="Ce se vede pe site">
      <div className="grid grid-cols-[1fr_300px] gap-8">
        <div className="grid grid-cols-2 gap-5">
          {items.map((it, i) => (
            <R key={it.title} at={i + 1} className="rounded-3xl">
              <article className="h-[190px] rounded-3xl border border-line bg-white p-6 shadow-sm">
                <it.icon className="size-8 text-accent" aria-hidden />
                <h3 className="mt-3 font-serif text-[26px] font-bold leading-tight">{it.title}</h3>
                <p className="mt-2 text-[18px] leading-snug text-ink-soft">{it.text}</p>
              </article>
            </R>
          ))}
        </div>
        <R at={4} kind="plain" className="flex flex-col items-center justify-end rounded-3xl bg-ink pb-6 text-paper">
          <Image src={statuie} alt="" sizes="160px" className="pz-float h-[300px] w-auto drop-shadow-[0_20px_24px_rgba(0,0,0,0.55)]" />
          <p className="mt-3 font-serif text-[22px] italic">„Clepsidra”</p>
          <p className="text-[14px] font-semibold uppercase tracking-[0.16em] text-paper/60">mascota revistei</p>
        </R>
      </div>
    </Frame>
  );
}

function Final({ n }: SlideProps) {
  return (
    <div className="relative flex h-full flex-col items-center justify-center overflow-hidden bg-ink text-center text-paper">
      <div
        className="absolute left-1/2 top-1/2 size-[50rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,206,150,0.18),transparent)]"
        aria-hidden
      />
      <A d={0} kind="pop">
        <MessageSquare className="mx-auto size-16 text-paper/70" aria-hidden />
      </A>
      <A d={1}>
        <h2 className="mt-6 font-serif text-[96px] font-bold leading-none tracking-tight">Întrebări?</h2>
      </A>
      <A d={2}>
        <p className="mt-6 max-w-[44rem] font-serif text-[30px] italic leading-snug text-paper/85">
          Vă mulțumesc! Platforma este a redacției: orice idee sau nelămurire ne ajută să o facem mai bună.
        </p>
      </A>
      <A d={4} kind="draw" className="mt-10 h-[3px] w-40 bg-accent" />
      <A d={5} className="mt-8 flex items-center gap-10 text-[20px] text-paper/75">
        <span className="flex items-center gap-2">
          <Globe className="size-5" aria-hidden /> www.scoala-de-literatura.ro
        </span>
        <span className="flex items-center gap-2">
          <HelpCircle className="size-5" aria-hidden /> În panou: „Ajutor”
        </span>
      </A>
      <span className="sr-only">Slide {n}</span>
    </div>
  );
}

const SLIDES: SlideDef[] = [
  { C: Coperta, steps: 0 },
  { C: PeScurt, steps: 3 },
  { C: Drumul, steps: 7 },
  { C: CineEsteCine, steps: 6 },
  { C: Scriitor, steps: ROLE_STEPS },
  { C: Corector, steps: ROLE_STEPS },
  { C: Tehnoredactor, steps: ROLE_STEPS },
  { C: Administrator, steps: ROLE_STEPS },
  { C: Etichete, steps: 5 },
  { C: Harta, steps: 2 },
  { C: CumIncepeti, steps: 5 },
  { C: Siguranta, steps: 6 },
  { C: PeSite, steps: 4 },
  { C: Final, steps: 0 },
];
