import { cn } from "./ui";

/** Tonuri calde, de copertă de carte, alese după titlu (același text are mereu aceeași culoare). */
const PALETTES = [
  { bg: "#6d1622", fg: "#f7e9ea", line: "#a8424f" },
  { bg: "#2f3e46", fg: "#eef3f1", line: "#52796f" },
  { bg: "#5b4636", fg: "#f6efe6", line: "#8a6f58" },
  { bg: "#283d5b", fg: "#ecf1f8", line: "#4f6d96" },
  { bg: "#3d4a2f", fg: "#f1f4ea", line: "#6b7f4f" },
  { bg: "#4a2c40", fg: "#f6ecf3", line: "#7d5370" },
];

function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * „Copertă” tipografică pentru textele fără imagine: culoare de carte,
 * inițiala titlului și categoria. Arată îngrijit și nu lasă un loc gol.
 */
export function TextCover({
  title,
  category,
  className,
  size = "md",
}: {
  title: string;
  category?: string | null;
  className?: string;
  size?: "md" | "lg";
}) {
  const p = PALETTES[hash(title) % PALETTES.length];
  const initial = title.trim().replace(/^[„"'«(]+/, "").charAt(0).toUpperCase() || "Ș";
  return (
    <div
      className={cn("relative flex size-full flex-col justify-between overflow-hidden p-5", className)}
      style={{ backgroundColor: p.bg, color: p.fg }}
      aria-hidden
    >
      <div className="absolute inset-3 rounded-sm border" style={{ borderColor: p.line }} />
      <span className="relative text-xs font-bold uppercase tracking-[0.25em] opacity-80">
        {category ?? "Școala de Literatură"}
      </span>
      <span
        className={cn(
          "relative self-end font-serif leading-none font-bold italic opacity-90",
          size === "lg" ? "text-[9rem]" : "text-[6.5rem]",
        )}
      >
        {initial}
      </span>
    </div>
  );
}
