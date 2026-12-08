"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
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
  Maximize2,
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

/** Elementul apare animat; `d` = al câtelea apare (întârziere în trepte). */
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

export function Prezentare() {
  const total = SLIDES.length;
  const clamp = useCallback((n: number) => Math.max(0, Math.min(total - 1, n)), [total]);

  // Slide-ul curent stă în adresă (#3), ca reîncărcarea paginii să nu vă ducă de la capăt.
  const index = useSyncExternalStore(
    onWindow("hashchange"),
    () => {
      const n = parseInt(window.location.hash.slice(1), 10);
      return Number.isFinite(n) ? clamp(n - 1) : 0;
    },
    () => 0,
  );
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

  const go = useCallback(
    (n: number) => {
      const next = clamp(n);
      window.history.replaceState(null, "", `#${next + 1}`);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    },
    [clamp],
  );

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen().catch(() => {});
  }, []);

  // Tastele obișnuite din PowerPoint: săgeți, spațiu, Page Up/Down, Home/End; F = tot ecranul.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) {
        e.preventDefault();
        go(index + 1);
      } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) {
        e.preventDefault();
        go(index - 1);
      } else if (e.key === "Home") go(0);
      else if (e.key === "End") go(total - 1);
      else if (e.key.toLowerCase() === "f") toggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, total, toggleFullscreen]);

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

  const Current = SLIDES[index];

  return (
    <div className={cn("fixed inset-0 overflow-hidden bg-[#141110] select-none", idle && "cursor-none")}>
      <div
        className="absolute left-1/2 top-1/2 overflow-hidden bg-paper shadow-2xl"
        style={{ width: W, height: H, transform: `translate(-50%, -50%) scale(${scale})` }}
        onClick={() => go(index + 1)}
        role="region"
        aria-roledescription="prezentare"
        aria-label={`Slide ${index + 1} din ${total}`}
      >
        <div key={index} className="pz-slide absolute inset-0">
          <Current n={index + 1} total={total} />
        </div>
        {/* Progresul, ca o linie subțire jos */}
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-black/5">
          <div
            className="h-full bg-accent transition-[width] duration-500 ease-out"
            style={{ width: `${((index + 1) / total) * 100}%` }}
          />
        </div>
      </div>

      <nav
        aria-label="Navigare prin prezentare"
        className={cn(
          "fixed bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/70 p-1.5 text-white shadow-lg backdrop-blur transition-opacity duration-500",
          idle ? "pointer-events-none opacity-0" : "opacity-100",
        )}
      >
        <NavBtn label="Slide-ul anterior (săgeată stânga)" onClick={() => go(index - 1)} disabled={index === 0}>
          <ChevronLeft className="size-5" />
        </NavBtn>
        <span className="min-w-20 text-center text-sm font-semibold tabular-nums">
          {index + 1} / {total}
        </span>
        <NavBtn label="Slide-ul următor (săgeată dreapta)" onClick={() => go(index + 1)} disabled={index === total - 1}>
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

type SlideProps = { n: number; total: number };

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
  scriitor: { icon: PenLine, name: "Scriitorul", chip: "bg-accent-soft text-accent-dark", ring: "border-accent/30", dot: "bg-accent" },
  corector: { icon: BookOpenCheck, name: "Corectorul", chip: "bg-sky-50 text-sky-800", ring: "border-sky-300", dot: "bg-sky-600" },
  tehnoredactor: {
    icon: Layers,
    name: "Tehnoredactorul",
    chip: "bg-emerald-50 text-emerald-800",
    ring: "border-emerald-300",
    dot: "bg-emerald-600",
  },
  admin: { icon: UserCog, name: "Administratorul", chip: "bg-paper-dark text-ink", ring: "border-ink/25", dot: "bg-ink" },
} as const;
type RoleKey = keyof typeof ROLE_STYLE;

/** Slide-ul unui rol: ce face, ce poate face, ce e bine să facă. */
function RoleSlide({
  n,
  total,
  role,
  intro,
  face,
  poate,
  bine,
}: SlideProps & { role: RoleKey; intro: string; face: string[]; poate: string[]; bine: string[] }) {
  const r = ROLE_STYLE[role];
  const columns: { title: string; icon: LucideIcon; items: string[]; tone: string }[] = [
    { title: "Ce face", icon: ListChecks, items: face, tone: "bg-white" },
    { title: "Ce mai poate face", icon: Sparkles, items: poate, tone: "bg-white" },
    { title: "Ce e bine să facă", icon: Hand, items: bine, tone: "bg-amber-50/80 border-amber-200" },
  ];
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
      <A d={1}>
        <p className="-mt-3 max-w-[60rem] text-[23px] leading-snug text-ink-soft">{intro}</p>
      </A>
      <div className="mt-6 grid grid-cols-3 gap-5">
        {columns.map((c, ci) => (
          <A key={c.title} d={2 + ci * 2}>
            <section className={cn("h-full rounded-3xl border border-line p-6 shadow-sm", c.tone)}>
              <h3 className="flex items-center gap-2.5 text-[16px] font-bold uppercase tracking-[0.14em] text-muted">
                <c.icon className="size-5" aria-hidden />
                {c.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {c.items.map((it, ii) => (
                  <li key={it} className="pz-up flex gap-3 text-[20px] leading-snug" style={{ "--d": 3 + ci * 2 + ii * 0.6 } as CSSProperties}>
                    <span className={cn("mt-[9px] size-2.5 shrink-0 rounded-full", r.dot)} aria-hidden />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </section>
          </A>
        ))}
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
      text: "Când intrați în cont, pagina de start vă arată exact ce vă așteaptă: ce e de scris, de corectat sau de publicat.",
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
          <A key={it.title} d={1 + i * 2} kind="pop">
            <article className="flex h-full flex-col rounded-3xl border border-line bg-white p-8 shadow-sm">
              <span className="flex size-16 items-center justify-center rounded-2xl bg-accent text-white">
                <it.icon className="size-8" aria-hidden />
              </span>
              <h3 className="mt-7 font-serif text-[34px] font-bold leading-tight">{it.title}</h3>
              <p className="mt-4 text-[22px] leading-relaxed text-ink-soft">{it.text}</p>
            </article>
          </A>
        ))}
      </div>
    </Frame>
  );
}

function Drumul(p: SlideProps) {
  const steps: { role: RoleKey | "site"; verb: string; text: string }[] = [
    { role: "scriitor", verb: "scrie", text: "Scrie textul pe site și îl trimite la corectură." },
    { role: "corector", verb: "corectează", text: "Preia textul, îndreaptă greșelile, îl trimite mai departe." },
    { role: "tehnoredactor", verb: "pregătește", text: "Verifică titlul, descrierea, imaginile și îl publică." },
    { role: "site", verb: "Cititorii", text: "Textul apare pe site. Oricine îl poate citi, fără cont." },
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
                <A key={`l${i}`} d={i * 3 - 1} kind="draw" className="mx-2 h-1 rounded-full bg-ink/25" />
              ) : null,
              <A key={s.verb} d={i * 3} kind="pop">
                <div
                  className={cn(
                    "flex h-[262px] flex-col items-center rounded-3xl border-2 bg-white p-5 text-center shadow-sm",
                    style?.ring ?? "border-ink",
                    !style && "bg-ink text-paper",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-16 shrink-0 items-center justify-center rounded-2xl",
                      style?.chip ?? "bg-paper text-ink",
                    )}
                  >
                    <Icon className="size-8" aria-hidden />
                  </span>
                  <p className={cn("mt-3 text-[15px] font-bold uppercase tracking-[0.16em]", style ? "text-muted" : "text-paper/70")}>
                    {i + 1}. {style ? style.name : "Pe site"}
                  </p>
                  <p className="font-serif text-[30px] font-bold leading-tight">{s.verb}</p>
                  <p className={cn("mt-2 text-[17px] leading-snug", style ? "text-ink-soft" : "text-paper/80")}>{s.text}</p>
                </div>
              </A>,
            ];
          })}
        </div>

        {/* Textul se poate și întoarce */}
        <div className="relative mt-3 h-[150px]">
          {[
            { from: 1, label: "Înapoi la autor, cu un mesaj", who: "corectorul" },
            { from: 2, label: "Înapoi la corectură, cu un mesaj", who: "tehnoredactorul" },
          ].map((b, i) => (
            // Arcul pleacă de la mijlocul unui pas și se întoarce la mijlocul pasului dinainte.
            <A key={b.label} d={11 + i * 2} className="absolute top-0">
              <div style={{ position: "absolute", left: center(b.from - 1), width: 299, top: 0 }}>
                <div className="h-8 rounded-b-3xl border-2 border-t-0 border-dashed border-amber-500" />
                <CornerLeftUp className="absolute -left-[11px] -top-4 size-6 text-amber-600" aria-hidden />
                <p className="mt-1.5 text-center text-[16px] font-semibold text-amber-800">
                  {b.label} <span className="font-normal text-amber-700">({b.who})</span>
                </p>
              </div>
            </A>
          ))}
          <A d={15} className="absolute bottom-0 right-0 text-right text-[18px] text-muted">
            Fiecare pas rămâne scris în istoricul textului: cine, ce a făcut și când.
          </A>
        </div>
      </div>
    </Frame>
  );
}

function CineEsteCine(p: SlideProps) {
  const roles: { key: RoleKey; text: string }[] = [
    { key: "scriitor", text: "Scrie texte și le trimite redacției. Oricine își face cont devine Scriitor." },
    { key: "corector", text: "Citește textele primite, le corectează și hotărăște dacă merg mai departe." },
    { key: "tehnoredactor", text: "Face ultimele aranjări (titlu, descriere, imagini) și publică pe site." },
    { key: "admin", text: "Dă roluri, setează parole noi, administrează categoriile. Poate face orice." },
  ];
  return (
    <Frame {...p} eyebrow="Rolurile" title="Cine este cine">
      <div className="grid grid-cols-4 gap-5">
        {roles.map((r, i) => {
          const s = ROLE_STYLE[r.key];
          return (
            <A key={r.key} d={1 + i * 1.5} kind="pop">
              <article className={cn("flex h-[300px] flex-col rounded-3xl border-2 bg-white p-6 shadow-sm", s.ring)}>
                <span className={cn("flex size-14 items-center justify-center rounded-2xl", s.chip)}>
                  <s.icon className="size-7" aria-hidden />
                </span>
                <h3 className="mt-5 font-serif text-[26px] font-bold leading-tight">{s.name}</h3>
                <p className="mt-3 text-[19px] leading-snug text-ink-soft">{r.text}</p>
              </article>
            </A>
          );
        })}
      </div>
      <div className="mt-7 grid grid-cols-2 gap-5">
        <A d={8} className="flex items-center gap-4 rounded-2xl bg-ink px-6 py-5 text-[20px] text-paper">
          <PenLine className="size-7 shrink-0 text-paper/70" aria-hidden />
          <span>
            <strong>Toți membrii redacției pot scrie</strong> și texte proprii, oricare le-ar fi rolul.
          </span>
        </A>
        <A d={9} className="flex items-center gap-4 rounded-2xl bg-white px-6 py-5 text-[20px] shadow-sm ring-1 ring-line">
          <UserCog className="size-7 shrink-0 text-accent" aria-hidden />
          <span>
            <strong>Rolurile le dă administratorul</strong>, după ce persoana își creează contul.
          </span>
        </A>
      </div>
    </Frame>
  );
}

const Scriitor = (p: SlideProps) => (
  <RoleSlide
    {...p}
    role="scriitor"
    intro="Autorul textului. Lucrează în „Documentele mele”; textul e doar al lui până îl trimite la corectură."
    face={[
      "Scrie textul direct pe site",
      "Alege categoria (cronică, eseu, poezie…)",
      "Adaugă până la 3 imagini",
      "Apasă „Trimite la corectură”",
    ]}
    poate={[
      "Modifica ciorna oricât, oricând",
      "Retrage textul, cât timp nu l-a preluat un corector",
      "Șterge propriile ciorne",
      "Vedea în orice moment unde e textul",
    ]}
    bine={[
      "Să scrie o descriere scurtă a textului",
      "Să lipească textul din Word: paragrafele se împart singure",
      "Dacă textul revine, să citească mesajul din chenarul roșu",
      "Să nu-și facă griji: totul se salvează singur",
    ]}
  />
);

const Corector = (p: SlideProps) => (
  <RoleSlide
    {...p}
    role="corector"
    intro="Primește textele trimise de autori. Lucrează în „Documente de corectat”: un text are un singur corector."
    face={[
      "Alege un text din „Așteaptă un corector”",
      "Apasă „Preiau documentul pentru corectură”",
      "Corectează direct în pagină",
      "Îl trimite la tehnoredactare sau înapoi autorului",
    ]}
    poate={[
      "Lucra pe „Mărește spațiul de lucru” (ecran mare)",
      "Vedea „Cum va arăta pe site”",
      "Renunța la text, ca să-l preia alt corector",
      "Scrie și texte proprii",
    ]}
    bine={[
      "Să preia textul înainte să lucreze (altfel e doar de citit)",
      "La returnare, un mesaj clar: ce și unde de schimbat",
      "Să nu țină texte preluate la care nu lucrează",
      "Corecturile se salvează singure",
    ]}
  />
);

const Tehnoredactor = (p: SlideProps) => (
  <RoleSlide
    {...p}
    role="tehnoredactor"
    intro="Ultimul pas înainte de cititori. Lucrează în „Documente de publicat”, cu textele deja corectate."
    face={[
      "Preia un text corectat",
      "Verifică titlul, descrierea și categoria",
      "Așază imaginile (prima e imaginea principală)",
      "Apasă „Publică pe site”",
    ]}
    poate={[
      "Trimite textul înapoi la corectură, cu un mesaj",
      "Retrage un text publicat, îl corectează și îl republică",
      "Urmări lista „Cum va fi găsit pe Google”",
      "Scrie și texte proprii",
    ]}
    bine={[
      "Descriere între 70 și 160 de caractere",
      "O descriere sub fiecare imagine",
      "Să verifice „Cum va arăta pe site” înainte de publicare",
      "Titluri scurte și clare",
    ]}
  />
);

const Administrator = (p: SlideProps) => (
  <RoleSlide
    {...p}
    role="admin"
    intro="Are grijă de platformă și de oameni. Vede tot și poate face orice acțiune, în orice etapă."
    face={[
      "Dă fiecărei persoane rolul potrivit",
      "Setează o parolă nouă celor care au uitat-o",
      "Adaugă și ordonează categoriile",
      "Urmărește toate textele, în orice etapă",
    ]}
    poate={[
      "Readuce o versiune mai veche a unui text",
      "Descărca o copie de siguranță a tuturor textelor",
      "Vedea ce s-a întâmplat recent pe platformă",
      "Face orice pas în locul altcuiva, la nevoie",
    ]}
    bine={[
      "Să descarce periodic copia de siguranță",
      "Să dea roluri doar membrilor redacției",
      "Să comunice parola nouă personal",
      "Să urmărească textele care așteaptă de mult",
    ]}
  />
);

function Etichete(p: SlideProps) {
  const statuses: DocumentStatus[] = ["DRAFT", "IN_REVIEW", "RETURNED", "IN_LAYOUT", "PUBLISHED"];
  return (
    <Frame {...p} eyebrow="Unde e textul acum?" title="Etichetele colorate">
      <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
        {statuses.map((s, i) => (
          <li key={s} className="pz-up flex items-center gap-8 px-8 py-[18px]" style={{ "--d": 1 + i } as CSSProperties}>
            <StatusBadge status={s} className="w-[250px] shrink-0 justify-center py-2 text-[19px]" />
            <span className="text-[21px] leading-snug">{STATUS_EXPLANATIONS[s]}</span>
          </li>
        ))}
      </ul>
      <A d={7} className="mt-6 text-[19px] text-muted">
        Eticheta apare lângă fiecare text, în toate listele din panou.
      </A>
    </Frame>
  );
}

type Node = { label: string; icon?: LucideIcon; children?: Node[]; note?: string };
type NumberedNode = Omit<Node, "children"> & { order: number; children?: NumberedNode[] };

/** Numerotează elementele arborelui în ordinea în care apar, ca să intre animat unul după altul. */
function numberNodes(nodes: Node[], start: number): NumberedNode[] {
  let k = start;
  const walk = (list: Node[]): NumberedNode[] =>
    list.map((node) => {
      k += 0.35;
      const order = k;
      return { ...node, order, children: node.children ? walk(node.children) : undefined };
    });
  return walk(nodes);
}

function Tree({
  title,
  subtitle,
  nodes,
  d,
  dark,
  twoColumns,
}: {
  title: string;
  subtitle: string;
  nodes: Node[];
  d: number;
  dark?: boolean;
  twoColumns?: boolean;
}) {
  const render = (list: NumberedNode[], depth: number): ReactNode => (
    <ul
      className={cn(
        depth > 0 && "ml-4 border-l-2 pl-4",
        depth > 0 && (dark ? "border-white/20" : "border-line"),
        depth === 0 && twoColumns && "columns-2 gap-8",
      )}
    >
      {list.map((node) => {
        return (
          <li key={node.label} className="pz-up break-inside-avoid py-[3px]" style={{ "--d": node.order } as CSSProperties}>
            <span className={cn("flex items-center gap-2", depth === 0 ? "text-[20px] font-semibold" : "text-[18px]")}>
              {node.icon ? <node.icon className={cn("size-[18px] shrink-0", dark ? "text-paper/60" : "text-accent")} aria-hidden /> : null}
              {node.label}
              {node.note ? <span className={cn("text-[15px] font-normal", dark ? "text-paper/55" : "text-muted")}>{node.note}</span> : null}
            </span>
            {node.children ? render(node.children, depth + 1) : null}
          </li>
        );
      })}
    </ul>
  );
  return (
    <A d={d} kind="pop" className="h-full">
      <section
        className={cn(
          "h-full rounded-3xl border p-6 shadow-sm",
          dark ? "border-ink bg-ink text-paper" : "border-line bg-white",
        )}
      >
        <h3 className="font-serif text-[28px] font-bold">{title}</h3>
        <p className={cn("mb-3 text-[17px]", dark ? "text-paper/65" : "text-muted")}>{subtitle}</p>
        {render(numberNodes(nodes, d), 0)}
      </section>
    </A>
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
    { label: "Altele", icon: HelpCircle, children: [{ label: "Contul meu" }, { label: "Ajutor" }, { label: "Cum funcționează" }] },
  ];
  return (
    <Frame {...p} eyebrow="Harta site-ului" title="Ce găsiți și unde">
      <div className="grid h-full grid-cols-[1fr_1.25fr] gap-6 pb-2">
        <Tree title="Site-ul revistei" subtitle="Pentru cititori, fără cont" nodes={site} d={1} />
        <Tree title="Panoul redacției" subtitle="Cu cont. Fiecare vede în meniu doar ce îl privește." nodes={panou} d={3} dark twoColumns />
      </div>
    </Frame>
  );
}

function CumIncepeti(p: SlideProps) {
  const steps = [
    {
      icon: LogIn,
      title: "Intrați în cont",
      text: "Pe www.scoala-de-literatura.ro, butonul „Intră în cont”, sus în dreapta. Apoi „Panoul meu”.",
    },
    {
      icon: LayoutDashboard,
      title: "Citiți „Următorul pas”",
      text: "Pe pagina de start, chenarul de sus spune exact ce aveți de făcut acum, cu un singur buton.",
    },
    {
      icon: Maximize2,
      title: "Lucrați liniștit",
      text: "Textul se salvează singur. Pentru mai mult loc, apăsați „Mărește spațiul de lucru”.",
    },
    {
      icon: HelpCircle,
      title: "Când nu știți ceva",
      text: "În meniu, „Ajutor” explică pas cu pas. Parola uitată o resetează administratorul.",
    },
  ];
  return (
    <Frame {...p} eyebrow="În practică" title="Cum începeți, în 4 pași">
      <ol className="grid grid-cols-4 gap-5">
        {steps.map((s, i) => (
          <li key={s.title} className="contents">
            <A d={1 + i * 2} kind="pop">
              <article className="relative flex h-[330px] flex-col rounded-3xl border border-line bg-white p-6 shadow-sm">
                <span className="absolute -top-4 left-6 flex size-10 items-center justify-center rounded-full bg-accent text-[20px] font-bold text-white shadow">
                  {i + 1}
                </span>
                <s.icon className="mt-4 size-10 text-accent" aria-hidden />
                <h3 className="mt-4 font-serif text-[28px] font-bold leading-tight">{s.title}</h3>
                <p className="mt-3 text-[19px] leading-snug text-ink-soft">{s.text}</p>
              </article>
            </A>
          </li>
        ))}
      </ol>
      <A d={10} className="mt-7 flex items-center gap-3 text-[20px] text-ink-soft">
        <ArrowRight className="size-6 text-accent" aria-hidden />
        Dacă un text nu se poate modifica, platforma vă spune de ce, și ce e de făcut.
      </A>
    </Frame>
  );
}

function Siguranta(p: SlideProps) {
  const items = [
    { icon: Save, title: "Se salvează singur", text: "La două secunde după ce vă opriți din scris. Și cu Ctrl + S." },
    {
      icon: ShieldCheck,
      title: "Nu se scrie peste munca altcuiva",
      text: "Dacă textul s-a schimbat în altă fereastră, salvarea se oprește și ce ați scris se păstrează ca o copie.",
    },
    { icon: History, title: "Istoricul fiecărui text", text: "Cine a făcut ce și când, de la prima ciornă până la publicare." },
    { icon: Undo2, title: "Versiunile vechi", text: "Administratorul poate readuce oricând o versiune mai veche a textului." },
    { icon: Download, title: "Copie de siguranță", text: "Toate textele, descărcate dintr-un buton, de citit sau complete." },
    { icon: KeyRound, title: "Conturi protejate", text: "Parolele nu le poate citi nimeni; după prea multe încercări greșite, intrarea se blochează temporar." },
  ];
  return (
    <Frame {...p} eyebrow="Liniște" title="Textele sunt în siguranță">
      <div className="grid grid-cols-3 gap-5">
        {items.map((it, i) => (
          <A key={it.title} d={1 + i} kind="pop">
            <article className="flex h-[214px] gap-4 rounded-3xl border border-line bg-white p-6 shadow-sm">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <it.icon className="size-6" aria-hidden />
              </span>
              <div>
                <h3 className="font-serif text-[24px] font-bold leading-tight">{it.title}</h3>
                <p className="mt-2 text-[18px] leading-snug text-ink-soft">{it.text}</p>
              </div>
            </article>
          </A>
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
            <A key={it.title} d={1 + i} kind="pop">
              <article className="h-[190px] rounded-3xl border border-line bg-white p-6 shadow-sm">
                <it.icon className="size-8 text-accent" aria-hidden />
                <h3 className="mt-3 font-serif text-[26px] font-bold leading-tight">{it.title}</h3>
                <p className="mt-2 text-[18px] leading-snug text-ink-soft">{it.text}</p>
              </article>
            </A>
          ))}
        </div>
        <A d={3} kind="pop" className="flex flex-col items-center justify-end rounded-3xl bg-ink pb-6 text-paper">
          <Image src={statuie} alt="" sizes="160px" className="pz-float h-[300px] w-auto drop-shadow-[0_20px_24px_rgba(0,0,0,0.55)]" />
          <p className="mt-3 font-serif text-[22px] italic">„Clepsidra”</p>
          <p className="text-[14px] font-semibold uppercase tracking-[0.16em] text-paper/60">mascota revistei</p>
        </A>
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

const SLIDES: ((p: SlideProps) => ReactNode)[] = [
  Coperta,
  PeScurt,
  Drumul,
  CineEsteCine,
  Scriitor,
  Corector,
  Tehnoredactor,
  Administrator,
  Etichete,
  Harta,
  CumIncepeti,
  Siguranta,
  PeSite,
  Final,
];
