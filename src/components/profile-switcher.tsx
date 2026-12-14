"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Check, UserPen, X } from "lucide-react";
import { toast } from "sonner";
import { chooseSubprofile } from "@/app/actions/profile";
import { safely } from "@/lib/safely";
import type { WritingIdentity } from "@/lib/profiles";
import { Button, cn } from "./ui";

/**
 * Bara galbenă de sub antet: arată mereu, foarte vizibil, cu ce nume scrie acum utilizatorul
 * (un subprofil sau numele propriu) și îl lasă să aleagă altul. Apare doar la conturile cu subprofiluri.
 */
export function ProfileSwitcher({ identity }: { identity: WritingIdentity }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const current = identity.active?.name ?? identity.ownName;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !pending && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, pending]);

  const choose = (id: string | null) =>
    start(async () => {
      if (id === (identity.active?.id ?? null)) {
        setOpen(false);
        return;
      }
      const res = await safely(() => chooseSubprofile(id));
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message);
      setOpen(false);
      router.refresh();
    });

  const options: { id: string | null; name: string; hint?: string }[] = [
    ...identity.subprofiles.map((s) => ({ id: s.id, name: s.name })),
    { id: null, name: identity.ownName, hint: "numele dumneavoastră" },
  ];

  return (
    <>
      {/* O singură linie subțire: pe telefon rămâne lipită sus, fără să ia locul textului și al tastaturii. */}
      <div data-writing-as className="z-30 border-b-2 border-amber-300 bg-amber-100 shadow-sm max-sm:sticky max-sm:top-0">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-1.5">
          <UserPen className="size-5 shrink-0 text-amber-900" aria-hidden />
          {/* div, nu p: regula globală text-wrap pentru paragrafe ar anula „truncate”. */}
          <div className="min-w-0 flex-1 truncate text-base text-amber-950 sm:text-lg" title={current}>
            <span className="hidden sm:inline">Acum scrieți ca: </span>
            <span className="sm:hidden">Scrieți ca: </span>
            <strong>{current}</strong>
            {identity.active ? null : <span className="hidden sm:inline"> (numele dumneavoastră)</span>}
          </div>
          <Button
            variant="secondary"
            className="min-h-10 shrink-0 border-amber-400 px-3 sm:px-4"
            onClick={() => setOpen(true)}
          >
            Schimbă
          </Button>
        </div>
      </div>

      {/* Fereastra se pune direct în pagină: în antet (care are fundal estompat) ar fi tăiată. */}
      {open
        ? createPortal(
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profil-titlu"
          onClick={(e) => e.target === e.currentTarget && !pending && setOpen(false)}
        >
          <div className="animate-fade-in w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h2 id="profil-titlu" className="font-serif text-2xl font-bold leading-snug">
                Cu ce nume scrieți?
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 hover:bg-paper-dark"
                aria-label="Închide"
              >
                <X className="size-6" />
              </button>
            </div>
            <p className="mt-2 text-lg text-ink-soft">
              Textele pe care le începeți de acum vor apărea pe site cu numele ales. Textele începute deja își păstrează
              numele; îl puteți schimba din pagina fiecărui text.
            </p>
            <ul className="mt-5 space-y-3">
              {options.map((o) => {
                const selected = o.id === (identity.active?.id ?? null);
                return (
                  <li key={o.id ?? "propriu"}>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => choose(o.id)}
                      className={cn(
                        "flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border-2 px-5 py-3 text-left text-lg transition-colors disabled:opacity-60",
                        selected ? "border-accent bg-accent-soft font-bold" : "border-line bg-white hover:border-ink/30",
                      )}
                    >
                      <span>
                        {o.name}
                        {o.hint ? <span className="block text-base font-normal text-muted">{o.hint}</span> : null}
                      </span>
                      {selected ? (
                        <span className="flex items-center gap-1.5 text-base font-semibold text-accent">
                          <Check className="size-5" aria-hidden /> ales acum
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>,
            document.body,
          )
        : null}
    </>
  );
}
