/*
 * Ilustrațiile prezentării: machete mici ale ecranelor din platformă, desenate cu aceleași
 * stiluri ca aplicația. Fiecare arată exact butonul sau chenarul despre care se vorbește.
 */
import type { ReactNode } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  CloudUpload,
  Download,
  Eye,
  Hand,
  History,
  ImageIcon,
  Maximize2,
  MessageSquareWarning,
  MousePointer2,
  PencilLine,
  Plus,
  Search,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { StatusBadge, buttonClass, cn } from "@/components/ui";
import { ACTION_META } from "@/components/editor/action-meta";

/** Fereastra în care stă macheta, ca o captură de ecran. */
export function Mock({ url = "scoala-de-literatura.ro/panou", children }: { url?: string; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-xl">
      <div className="flex shrink-0 items-center gap-3 border-b border-line bg-paper-dark px-5 py-3">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-3 rounded-full bg-[#e8a29a]" />
          <span className="size-3 rounded-full bg-[#e9cf8f]" />
          <span className="size-3 rounded-full bg-[#a9cf9b]" />
        </span>
        <span className="flex-1 truncate rounded-full bg-white px-4 py-1 text-[14px] text-muted">{url}</span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-3.5 bg-paper px-7 py-5">{children}</div>
    </div>
  );
}

/** Un buton care arată ca în platformă (fără să fie un buton adevărat). */
function Btn({
  variant = "primary",
  children,
  click,
  className,
}: {
  variant?: "primary" | "secondary" | "danger" | "success";
  children: ReactNode;
  click?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("relative inline-flex", className)}>
      <span className={cn(buttonClass(variant, "lg"), "pointer-events-none w-full")}>{children}</span>
      {click ? <Cursor /> : null}
    </span>
  );
}

/** Săgeata mouse-ului, cu un cerc care pulsează: „aici se apasă”. */
function Cursor() {
  return (
    <span className="absolute -bottom-5 right-6" aria-hidden>
      <span className="pz-ping absolute -left-3 -top-3 size-8 rounded-full bg-accent/30" />
      <MousePointer2 className="relative size-9 fill-white stroke-ink stroke-[1.6] drop-shadow" />
    </span>
  );
}

function Hint({ children }: { children: ReactNode }) {
  return <p className="text-[17px] leading-snug text-ink-soft">{children}</p>;
}

function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="mb-1.5 text-[16px] font-semibold">{label}</p>
      <div className="rounded-xl border-2 border-line bg-white px-4 py-3 text-[18px]">{children}</div>
    </div>
  );
}

function Lines({ n = 3, className }: { n?: number; className?: string }) {
  return (
    <div className={cn("space-y-2", className)} aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="h-2.5 rounded-full bg-ink/10" style={{ width: `${[96, 88, 92, 70, 84][i % 5]}%` }} />
      ))}
    </div>
  );
}

function Saved({ text = "Totul este salvat" }: { text?: string }) {
  return (
    <p className="flex items-center gap-2 rounded-xl border-2 border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-[17px] font-semibold text-emerald-800">
      <CheckCircle2 className="size-5" aria-hidden />
      {text}
    </p>
  );
}

function Dialog({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-line">
      <div className="flex items-start justify-between gap-3">
        <p className="font-serif text-[23px] font-bold leading-snug">{title}</p>
        <X className="size-6 shrink-0 text-muted" aria-hidden />
      </div>
      {children}
    </div>
  );
}

const Thumb = ({ className, tone = "bg-[#d9c7ae]" }: { className?: string; tone?: string }) => (
  <span className={cn("flex items-center justify-center rounded-xl", tone, className)} aria-hidden>
    <ImageIcon className="size-8 text-white/80" />
  </span>
);

/* ───────────── Scriere ───────────── */

export const SceneEditor = () => (
  <Mock>
    <Field label="Titlul">Toamna la Sibiu</Field>
    <div className="rounded-xl border-2 border-line bg-white px-4 py-4">
      <p className="font-serif text-[18px] leading-relaxed">
        Dimineața, orașul se trezea încet, cu frunze ude pe caldarâm și cu clopotele de la Biserica Evanghelică…
      </p>
      <Lines n={3} className="mt-3" />
    </div>
    <Hint>Lipiți textul din Word: paragrafele se așază singure.</Hint>
  </Mock>
);

export const SceneCategory = () => (
  <Mock>
    <div>
      <p className="mb-1.5 text-[16px] font-semibold">Categoria</p>
      <div className="flex items-center justify-between rounded-xl border-2 border-accent bg-white px-4 py-3 text-[18px]">
        Eseu <ChevronDown className="size-5 text-muted" aria-hidden />
      </div>
      <ul className="mt-1 overflow-hidden rounded-xl border border-line bg-white text-[17px] shadow-lg">
        {["Cronică", "Eseu", "Poezie", "Proză"].map((c) => (
          <li key={c} className={cn("flex items-center justify-between px-4 py-1.5", c === "Eseu" && "bg-accent-soft font-semibold")}>
            {c} {c === "Eseu" ? <Check className="size-5 text-accent" aria-hidden /> : null}
          </li>
        ))}
      </ul>
    </div>
    <div>
      <p className="mb-1.5 text-[16px] font-semibold">Imagini (opțional, cel mult 3)</p>
      <div className="flex gap-3">
        <Thumb className="h-16 w-24" />
        <span className="flex h-16 w-24 items-center justify-center rounded-xl border-2 border-dashed border-ink/25 text-muted">
          <Plus className="size-6" aria-hidden />
        </span>
      </div>
    </div>
  </Mock>
);

export const SceneAutosave = () => (
  <Mock>
    <p className="flex items-center gap-2 rounded-xl border-2 border-amber-300 bg-amber-50 px-4 py-2.5 text-[17px] font-semibold text-amber-800">
      <PencilLine className="size-5" aria-hidden /> Modificări noi, se vor salva singure
    </p>
    <ArrowDown className="mx-auto size-6 text-muted" aria-hidden />
    <p className="flex items-center gap-2 rounded-xl border-2 border-line bg-white px-4 py-2.5 text-[17px] font-semibold text-ink-soft">
      <CloudUpload className="size-5" aria-hidden /> Se salvează…
    </p>
    <ArrowDown className="mx-auto size-6 text-muted" aria-hidden />
    <Saved text="Salvat la ora 14:32" />
  </Mock>
);

export const SceneProgress = () => {
  const steps = ["Scriere", "Corectură", "Tehnoredactare", "Publicat"];
  return (
    <Mock>
      <ol className="grid grid-cols-4 rounded-2xl border border-line bg-white px-2 py-5">
        {steps.map((s, i) => (
          <li key={s} className="relative flex flex-col items-center text-center">
            {i > 0 ? (
              <span className={cn("absolute right-1/2 top-5 h-1 w-full -translate-y-1/2", i <= 1 ? "bg-emerald-500" : "bg-line")} />
            ) : null}
            <span
              className={cn(
                "relative flex size-10 items-center justify-center rounded-full border-2 text-[17px] font-bold",
                i < 1 && "border-emerald-500 bg-emerald-500 text-white",
                i === 1 && "border-accent bg-accent text-white ring-4 ring-accent/20",
                i > 1 && "border-line bg-white text-muted",
              )}
            >
              {i < 1 ? <Check className="size-5" aria-hidden /> : i + 1}
            </span>
            <span className={cn("mt-2 text-[15px] font-semibold", i === 1 ? "text-accent" : "text-ink-soft")}>{s}</span>
          </li>
        ))}
      </ol>
      <p className="rounded-xl bg-white px-4 py-3 text-[17px] leading-snug ring-1 ring-line">
        <strong>Ce înseamnă pentru dumneavoastră:</strong> documentul așteaptă un corector. Îl puteți retrage cât timp nu l-a
        preluat nimeni.
      </p>
    </Mock>
  );
};

export const SceneExcerpt = ({ count = 112 }: { count?: number }) => (
  <Mock>
    <Field label="Descriere scurtă">
      <span className="font-serif">
        O plimbare de toamnă prin Sibiu, printre amintiri, clopote și frunze ude, în căutarea orașului de altădată.
      </span>
    </Field>
    <p className="-mt-2 text-[16px] font-semibold text-emerald-800">{count} caractere (lungime potrivită)</p>
    <Hint>Apare pe site sub titlu, în căutările Google și când textul e trimis pe Facebook sau WhatsApp.</Hint>
  </Mock>
);

export const SceneReturned = () => (
  <Mock>
    <StatusBadge status="RETURNED" className="self-start px-4 py-1.5 text-[17px]" />
    <div className="flex gap-3 rounded-2xl border-2 border-red-300 bg-red-50 p-4 text-red-950">
      <MessageSquareWarning className="mt-0.5 size-6 shrink-0" aria-hidden />
      <div>
        <p className="text-[16px] font-bold">
          Mesaj de la Maria Ionescu <span className="font-normal opacity-80">(8 decembrie, 14:20)</span>
        </p>
        <p className="mt-1 font-serif text-[19px] leading-snug">
          Vă rog să verificați datele din paragraful al treilea și să scurtați puțin titlul.
        </p>
      </div>
    </div>
    <Hint>Faceți modificările cerute în text, apoi:</Hint>
    <Btn click>{ACTION_META.submit.label}</Btn>
  </Mock>
);

export const ScenePreview = () => (
  <Mock>
    <div className="flex gap-2">
      <span className="rounded-xl border-2 border-ink/15 bg-white px-4 py-2 text-[16px] font-semibold">Scriu și modific</span>
      <span className="relative rounded-xl border-2 border-ink bg-ink px-4 py-2 text-[16px] font-semibold text-white">
        <Eye className="mr-1.5 inline size-4" aria-hidden />
        Cum va arăta pe site
        <Cursor />
      </span>
    </div>
    <article className="rounded-2xl bg-white p-5 ring-1 ring-line">
      <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-accent">Eseu</p>
      <p className="mt-1 font-serif text-[26px] font-bold leading-tight">Toamna la Sibiu</p>
      <p className="mt-1 text-[15px] text-muted">de Ana Popescu</p>
      <Lines n={4} className="mt-4" />
    </article>
  </Mock>
);

/* ───────────── Corectură și tehnoredactare ───────────── */

export const SceneQueue = ({ kind }: { kind: "review" | "layout" }) => {
  const rows =
    kind === "review"
      ? [
          { t: "Toamna la Sibiu", a: "Ana Popescu" },
          { t: "Scrisoare către un prieten", a: "Ion Vasile" },
        ]
      : [
          { t: "Despre lectură", a: "Elena Pop" },
          { t: "Poeme de iarnă", a: "Radu Mihai" },
        ];
  return (
    <Mock>
      <p className="font-serif text-[22px] font-bold">{kind === "review" ? "Așteaptă un corector" : "Așteaptă un tehnoredactor"}</p>
      <ul className="space-y-3">
        {rows.map((r, i) => (
          <li
            key={r.t}
            className={cn(
              "relative flex items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4 ring-1 ring-line",
              i === 0 && "ring-2 ring-accent",
            )}
          >
            <span>
              <span className="block font-serif text-[20px] font-bold">{r.t}</span>
              <span className="text-[15px] text-muted">de {r.a}</span>
            </span>
            <StatusBadge status={kind === "review" ? "IN_REVIEW" : "IN_LAYOUT"} className="shrink-0" />
            {i === 0 ? <Cursor /> : null}
          </li>
        ))}
      </ul>
    </Mock>
  );
};

export const SceneClaim = ({ kind }: { kind: "review" | "layout" }) => (
  <Mock>
    <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-amber-950">
      <p className="flex items-start gap-3 text-[18px] leading-snug">
        <Hand className="mt-0.5 size-6 shrink-0" aria-hidden />
        <span>
          <strong>Textul nu este încă preluat.</strong> Ca să îl puteți {kind === "review" ? "corecta" : "pregăti"}, preluați-l
          întâi.
        </span>
      </p>
    </div>
    <Btn click>{kind === "review" ? ACTION_META.claim_review.label : ACTION_META.claim_layout.label}</Btn>
    <Hint>{kind === "review" ? ACTION_META.claim_review.description : ACTION_META.claim_layout.description}</Hint>
  </Mock>
);

export const SceneClaimNotice = () => (
  <Mock>
    <Dialog title="Întâi preluați documentul">
      <p className="mt-2 text-[17px] leading-snug text-ink-soft">
        Textul nu poate fi modificat până nu îl preluați pentru corectură. După ce îl preluați, ceilalți corectori vor vedea
        că vă ocupați dumneavoastră de el.
      </p>
      <div className="mt-5 flex flex-col gap-2.5">
        <Btn click>{ACTION_META.claim_review.label}</Btn>
        <Btn variant="secondary">Doar citesc</Btn>
      </div>
    </Dialog>
  </Mock>
);

export const SceneSendLayout = () => (
  <Mock>
    <Saved />
    <Btn variant="success" click>
      {ACTION_META.send_to_layout.label}
    </Btn>
    <Hint>{ACTION_META.send_to_layout.description}</Hint>
  </Mock>
);

export const SceneWide = () => (
  <Mock>
    <Btn variant="secondary" click className="self-start">
      <Maximize2 className="size-5" aria-hidden /> Mărește spațiul de lucru
    </Btn>
    <div className="mt-2 rounded-2xl bg-ink p-3 shadow-lg">
      <div className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-1.5 text-[14px] text-paper/80">
        <span>Salvat la ora 14:32</span>
        <span>Închide ecranul mare</span>
      </div>
      <div className="mt-3 rounded-lg bg-white px-6 py-4">
        <Lines n={5} />
      </div>
    </div>
    <Hint>Textul ocupă tot ecranul. Ieșiți cu „Închide ecranul mare” sau cu tasta Esc.</Hint>
  </Mock>
);

export const SceneReturnDialog = ({ to }: { to: "author" | "review" }) => {
  const meta = to === "author" ? ACTION_META.return_to_author : ACTION_META.return_to_review;
  return (
    <Mock>
      <Dialog title={meta.confirm!.title}>
        <p className="mt-4 text-[16px] font-semibold">{meta.note!.label}</p>
        <div className="mt-1.5 rounded-xl border-2 border-accent bg-white px-4 py-3 font-serif text-[18px] leading-snug">
          {to === "author"
            ? "Vă rog să verificați datele din paragraful al treilea și să scurtați puțin titlul."
            : "În paragraful 2 au rămas două greșeli de tastare. Vă rog să-l mai citiți o dată."}
        </div>
        <div className="mt-5 flex justify-end">
          <Btn click>{meta.confirm!.yes}</Btn>
        </div>
      </Dialog>
    </Mock>
  );
};

export const SceneSeo = () => {
  const checks = [
    { t: "Titlul are o lungime potrivită", ok: true },
    { t: "Descrierea are între 70 și 160 de caractere", ok: true },
    { t: "Categoria este aleasă", ok: true },
    { t: "Imaginea principală are o descriere", ok: false },
  ];
  return (
    <Mock>
      <div className="rounded-2xl bg-white p-5 ring-1 ring-line">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 font-serif text-[21px] font-bold">
            <Search className="size-5 text-accent" aria-hidden /> Cum va fi găsit pe Google
          </p>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-[15px] font-bold text-amber-900">3 din 4</span>
        </div>
        <ul className="mt-3 space-y-2.5">
          {checks.map((c) => (
            <li key={c.t} className="flex items-center gap-3 text-[17px]">
              {c.ok ? (
                <CheckCircle2 className="size-6 shrink-0 text-emerald-600" aria-hidden />
              ) : (
                <AlertTriangle className="size-6 shrink-0 text-amber-600" aria-hidden />
              )}
              <span className={cn(!c.ok && "font-semibold")}>{c.t}</span>
            </li>
          ))}
        </ul>
      </div>
      <Hint>Lista se bifează singură pe măsură ce completați.</Hint>
    </Mock>
  );
};

export const SceneImages = () => (
  <Mock>
    <p className="text-[17px] leading-snug text-ink-soft">
      <strong className="text-ink">Prima imagine</strong> este imaginea principală: apare sus pe pagina textului și când
      textul este trimis pe rețele.
    </p>
    <div className="grid grid-cols-3 gap-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-2xl bg-white p-2 ring-1 ring-line">
          <Thumb className="h-24 w-full" tone={["bg-[#cdb79c]", "bg-[#a9b9c4]", "bg-[#b9c4a3]"][i]} />
          <p
            className={cn(
              "mt-2 flex items-center justify-center gap-1 rounded-lg py-1.5 text-[14px] font-semibold",
              i === 0 ? "bg-amber-100 text-amber-900" : "text-ink-soft ring-1 ring-line",
            )}
          >
            <Star className={cn("size-4", i === 0 && "fill-current")} aria-hidden />
            {i === 0 ? "Imaginea principală" : "Fă-o principală"}
          </p>
        </div>
      ))}
    </div>
  </Mock>
);

export const SceneCaption = () => (
  <Mock>
    <div className="flex gap-4">
      <Thumb className="h-32 w-44 shrink-0" />
      <Field label="Descrierea imaginii" className="flex-1">
        <span className="font-serif">Turnul Sfatului din Sibiu, într-o dimineață de octombrie</span>
      </Field>
    </div>
    <Hint>Descrierea ajută cititorii și apare în căutările de imagini.</Hint>
  </Mock>
);

/* ───────────── Administrare ───────────── */

export const SceneRole = () => (
  <Mock url="scoala-de-literatura.ro/panou/administrare/utilizatori">
    <div className="rounded-2xl bg-white p-5 ring-1 ring-line">
      <p className="font-serif text-[21px] font-bold">Maria Ionescu</p>
      <p className="text-[15px] text-muted">Cont creat pe 3 decembrie</p>
      <div className="mt-4 flex items-center gap-3">
        <span className="flex flex-1 items-center justify-between rounded-xl border-2 border-accent bg-white px-4 py-2.5 text-[18px]">
          Corector <ChevronDown className="size-5 text-muted" aria-hidden />
        </span>
        <Btn click>Salvează rolul</Btn>
      </div>
    </div>
    <Hint>Persoana își face singură contul; apoi administratorul îi dă rolul.</Hint>
  </Mock>
);

export const ScenePassword = () => (
  <Mock url="scoala-de-literatura.ro/panou/administrare/utilizatori">
    <Btn variant="secondary" className="self-start">
      Setează o parolă nouă
    </Btn>
    <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5 text-emerald-950">
      <p className="text-[17px]">
        Parola nouă pentru <strong>Maria Ionescu</strong> este:
      </p>
      <p className="my-1 font-mono text-[30px] font-bold tracking-wider">kmprta-4827</p>
      <p className="text-[15px] leading-snug">Notați-o și transmiteți-o persoanei. Nu va mai fi afișată după ce închideți mesajul.</p>
    </div>
  </Mock>
);

export const SceneCategories = () => (
  <Mock url="scoala-de-literatura.ro/panou/administrare/categorii">
    <ul className="space-y-2">
      {["Cronică", "Eseu", "Poezie", "Proză"].map((c, i) => (
        <li key={c} className={cn("flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-[18px] ring-1 ring-line", i === 2 && "ring-2 ring-accent")}>
          {c}
          <span className="flex gap-2 text-muted" aria-hidden>
            <ArrowUp className="size-5" />
            <ArrowDown className="size-5" />
          </span>
        </li>
      ))}
    </ul>
    <Btn variant="secondary" className="self-start">
      <Plus className="size-5" aria-hidden /> Adaugă o categorie
    </Btn>
  </Mock>
);

export const SceneVersions = () => (
  <Mock>
    <p className="flex items-center gap-2 font-serif text-[21px] font-bold">
      <History className="size-5 text-accent" aria-hidden /> Versiunile anterioare ale textului
    </p>
    <div className="rounded-2xl bg-white p-5 ring-1 ring-line">
      <p className="text-[17px] font-semibold">Textul de dinainte de modificările făcute de Maria Ionescu</p>
      <p className="text-[15px] text-muted">8 decembrie, 13:05</p>
      <Btn variant="secondary" click className="mt-4">
        Readu această versiune
      </Btn>
    </div>
    <Hint>Textul de acum nu se pierde: se păstrează și el ca o versiune.</Hint>
  </Mock>
);

export const SceneBackup = () => (
  <Mock url="scoala-de-literatura.ro/panou/administrare/documente">
    <p className="font-serif text-[21px] font-bold">Copie de siguranță</p>
    <Btn click>
      <Download className="size-5" aria-hidden /> Descarcă textele, de citit
    </Btn>
    <Btn variant="secondary">
      <Download className="size-5" aria-hidden /> Descarcă copia completă
    </Btn>
    <Hint>Prima se deschide pe orice calculator. A doua păstrează tot, pentru o eventuală refacere.</Hint>
  </Mock>
);

export const SceneActivity = () => (
  <Mock>
    <p className="font-serif text-[21px] font-bold">Ce s-a întâmplat recent</p>
    <ul className="divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
      {[
        ["Maria Ionescu", "a trimis „Toamna la Sibiu” la tehnoredactare", "acum 5 minute"],
        ["Elena Pop", "a publicat „Despre lectură”", "azi, 11:20"],
        ["Ana Popescu", "a trimis „Poeme de iarnă” la corectură", "ieri, 18:45"],
      ].map(([who, what, when]) => (
        <li key={what} className="px-4 py-3 text-[16px] leading-snug">
          <strong>{who}</strong> {what}
          <span className="block text-[14px] text-muted">{when}</span>
        </li>
      ))}
    </ul>
  </Mock>
);

export const SceneAllDocs = () => (
  <Mock url="scoala-de-literatura.ro/panou/administrare/documente">
    <p className="font-serif text-[21px] font-bold">Toate documentele</p>
    <ul className="divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
      {(
        [
          ["Scrisoare către un prieten", "IN_REVIEW", "trimis pe 20 noiembrie"],
          ["Toamna la Sibiu", "IN_LAYOUT", "trimis ieri"],
          ["Despre lectură", "PUBLISHED", "publicat azi"],
        ] as const
      ).map(([t, s, when], i) => (
        <li key={t} className={cn("flex items-center justify-between gap-3 px-4 py-3", i === 0 && "bg-amber-50")}>
          <span>
            <span className="block font-serif text-[18px] font-bold">{t}</span>
            <span className={cn("text-[14px]", i === 0 ? "font-semibold text-amber-800" : "text-muted")}>{when}</span>
          </span>
          <StatusBadge status={s} className="shrink-0" />
        </li>
      ))}
    </ul>
  </Mock>
);

export const SceneAdminActions = () => (
  <Mock>
    <p className="font-serif text-[21px] font-bold">Ce puteți face acum</p>
    <Btn variant="success">{ACTION_META.publish.label}</Btn>
    <Btn variant="secondary">{ACTION_META.return_to_review.label}</Btn>
    <Btn variant="danger">{ACTION_META.delete.label}</Btn>
    <Hint>Administratorul vede butoanele tuturor rolurilor, la orice text.</Hint>
  </Mock>
);

/* ───────────── Machete mici, pentru „Cum începeți” ───────────── */

export function MiniLogin() {
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-white px-3 py-2.5 ring-1 ring-line">
      <span className="font-serif text-[15px] font-bold">Școala de Literatură</span>
      <span className="relative self-end">
        <span className="block whitespace-nowrap rounded-lg bg-accent px-3 py-1.5 text-[14px] font-semibold text-white">
          Intră în cont
        </span>
        <span className="absolute -bottom-4 -right-2" aria-hidden>
          <MousePointer2 className="size-6 fill-white stroke-ink stroke-[1.6]" />
        </span>
      </span>
    </div>
  );
}

export function MiniNextStep() {
  return (
    <div className="rounded-xl bg-white p-3 ring-2 ring-accent/60">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
        <Sparkles className="size-3.5 text-accent" aria-hidden /> Următorul pas
      </p>
      <p className="mt-0.5 font-serif text-[15px] font-bold leading-snug">Aveți un text de corectat</p>
      <span className="mt-2 inline-block rounded-lg bg-accent px-3 py-1 text-[13px] font-semibold text-white">Deschide textul</span>
    </div>
  );
}

export function MiniSave() {
  return (
    <div className="space-y-2">
      <p className="flex items-center gap-1.5 rounded-lg border-2 border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[14px] font-semibold text-emerald-800">
        <CheckCircle2 className="size-4" aria-hidden /> Totul este salvat
      </p>
      <p className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[14px] font-semibold ring-1 ring-line">
        <Maximize2 className="size-4" aria-hidden /> Mărește spațiul de lucru
      </p>
    </div>
  );
}

export function MiniHelp() {
  return (
    <div className="rounded-xl bg-white px-3 py-2.5 ring-1 ring-line">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">Altele</p>
      <p className="mt-1 rounded-lg bg-accent-soft px-2 py-1.5 text-[15px] font-semibold text-accent-dark">
        Ajutor <span className="font-normal text-ink-soft">· Explicații pas cu pas</span>
      </p>
    </div>
  );
}

/** Un buton din „Ce puteți face acum”, cu explicația lui, exact ca în platformă. */
export const SceneAction = ({
  action,
  before,
}: {
  action: keyof typeof ACTION_META;
  before?: ReactNode;
}) => {
  const meta = ACTION_META[action];
  return (
    <Mock>
      {before}
      <p className="font-serif text-[22px] font-bold">Ce puteți face acum</p>
      <Btn variant={meta.variant} click>
        {meta.label}
      </Btn>
      <Hint>{meta.description}</Hint>
    </Mock>
  );
};

export const SceneDeactivate = () => (
  <Mock url="scoala-de-literatura.ro/panou/administrare/utilizatori">
    <div className="rounded-2xl border border-red-200 bg-red-50/60 p-5">
      <p className="font-serif text-[21px] font-bold">Ion Vasile</p>
      <p className="text-[15px] text-muted">Scriitor</p>
      <Btn variant="secondary" click className="mt-4">
        Dezactivează
      </Btn>
    </div>
    <Hint>Persoana nu mai poate intra în cont, dar textele ei rămân. Contul se poate reactiva oricând.</Hint>
  </Mock>
);
