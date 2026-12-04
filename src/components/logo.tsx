import { cn } from "./ui";

/** Semnul revistei: o carte deschisă, în chenar vișiniu (la fel ca iconița din browser). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-11 shrink-0", className)} aria-hidden>
      <rect width="64" height="64" rx="14" fill="#8b1e2d" />
      <path
        d="M32 20c-4-3-10-4-16-3v27c6-1 12 0 16 3 4-3 10-4 16-3V17c-6-1-12 0-16 3Z"
        fill="none"
        stroke="#fbf8f3"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M32 20v27" stroke="#fbf8f3" strokeWidth="3.5" />
    </svg>
  );
}

export function Logo({ subtitle = "Revistă trimestrială · Timișoara", className }: { subtitle?: string; className?: string }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <LogoMark />
      <span className="leading-none">
        <span className="block font-serif text-[1.4rem] font-bold tracking-tight sm:text-[1.65rem]">
          Școala de Literatură
        </span>
        <span className="mt-1 hidden text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-muted sm:block">
          {subtitle}
        </span>
      </span>
    </span>
  );
}
