import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Info, Lightbulb } from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { DocumentStatus } from "@/generated/prisma/enums";
import { STATUS_LABELS, STATUS_STYLES } from "@/lib/labels";

export function cn(...inputs: Parameters<typeof clsx>) {
  return twMerge(clsx(inputs));
}

type Variant = "primary" | "secondary" | "danger" | "success" | "ghost";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-white hover:bg-accent-dark border-accent",
  secondary: "bg-white text-ink hover:bg-paper-dark border-ink/25",
  danger: "bg-white text-red-800 hover:bg-red-50 border-red-300",
  success: "bg-emerald-700 text-white hover:bg-emerald-800 border-emerald-700",
  ghost: "bg-transparent text-ink hover:bg-paper-dark border-transparent",
};

export function buttonClass(variant: Variant = "primary", size: "md" | "lg" = "md") {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-lg border-2 font-semibold transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.98]",
    "disabled:cursor-not-allowed disabled:opacity-60",
    size === "lg" ? "min-h-14 px-6 text-lg" : "min-h-12 px-5 text-base",
    variants[variant],
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: "md" | "lg" }) {
  return <button className={cn(buttonClass(variant, size), className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: "md" | "lg" }) {
  return <Link className={cn(buttonClass(variant, size), className)} {...props} />;
}

/** Casetă de ajutor: explică pe scurt ce se poate face pe pagină. */
export function HelpBox({
  title = "Ce puteți face pe această pagină",
  children,
  className,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-xl border-2 border-sky-200 bg-sky-50 p-5 text-[1.05rem] leading-relaxed text-sky-950",
        className,
      )}
    >
      <h2 className="mb-2 flex items-center gap-2 text-lg font-bold">
        <Info className="size-6 shrink-0" aria-hidden />
        {title}
      </h2>
      <div className="space-y-2 [&_li]:ml-6 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ul]:list-disc [&_ul]:space-y-1">
        {children}
      </div>
    </section>
  );
}

/** Sugestie scurtă, în chenar galben. */
export function Tip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-base text-amber-950",
        className,
      )}
    >
      <Lightbulb className="mt-0.5 size-5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export function StatusBadge({ status, className }: { status: DocumentStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold whitespace-nowrap",
        STATUS_STYLES[status],
        className,
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: ReactNode }) {
  return (
    <header className="mb-6">
      <h1 className="font-serif text-3xl font-bold leading-tight sm:text-4xl">{title}</h1>
      {subtitle ? <p className="mt-2 text-lg text-ink-soft">{subtitle}</p> : null}
    </header>
  );
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-xl border border-line bg-white p-5 shadow-sm", className)} {...props} />;
}

export const inputClass =
  "block w-full rounded-lg border-2 border-ink/20 bg-white px-4 py-3 text-lg text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none";

export const labelClass = "mb-1.5 block text-lg font-semibold";

export function FieldHint({ children }: { children: ReactNode }) {
  return <p className="mt-1.5 text-base text-muted">{children}</p>;
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-line bg-white/60 p-8 text-center text-lg text-muted">
      {children}
    </div>
  );
}

export function Spinner({ label = "Se încarcă…" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-10 text-lg text-muted" role="status">
      <span className="size-6 animate-spin rounded-full border-4 border-line border-t-accent" />
      {label}
    </div>
  );
}
