"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Plus, UserPen } from "lucide-react";
import { toast } from "sonner";
import {
  addSubprofile,
  changeRole,
  deleteSubprofile,
  renameSubprofile,
  resetPassword,
  setActive,
} from "@/app/actions/admin";
import { safely } from "@/lib/safely";
import { ROLE_LABELS, formatDate } from "@/lib/labels";
import type { Role } from "@/generated/prisma/enums";
import { Button, cn, inputClass } from "../ui";

type Row = {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  createdAt: Date;
  documents: number;
  subprofiles: { id: string; name: string; documents: number }[];
};

export function UserRow({ user, isSelf }: { user: Row; isSelf: boolean }) {
  const router = useRouter();
  const [role, setRole] = useState<Role>(user.role);
  const [password, setPassword] = useState<string | null>(null);
  const [showProfiles, setShowProfiles] = useState(user.subprofiles.length > 0);
  const [pending, start] = useTransition();

  const saveRole = () =>
    start(async () => {
      const res = await safely(() => changeRole(user.id, role));
      if (!res.ok) {
        toast.error(res.error);
        setRole(user.role);
        return;
      }
      toast.success(`${user.name} este acum ${ROLE_LABELS[role]}.`);
      router.refresh();
    });

  const newPassword = () => {
    if (!window.confirm(`Setați o parolă nouă pentru ${user.name}? Parola veche nu va mai funcționa.`)) return;
    start(async () => {
      const res = await safely(() => resetPassword(user.id));
      if (!res.ok) return void toast.error(res.error);
      setPassword(res.password ?? null);
    });
  };

  const toggleActive = () => {
    const msg = user.active
      ? `Dezactivați contul lui ${user.name}? Persoana nu va mai putea intra în cont, dar textele ei rămân.`
      : `Reactivați contul lui ${user.name}?`;
    if (!window.confirm(msg)) return;
    start(async () => {
      const res = await safely(() => setActive(user.id, !user.active));
      if (!res.ok) return void toast.error(res.error);
      toast.success(res.message);
      router.refresh();
    });
  };

  return (
    <li className={cn("rounded-xl border bg-white p-4 shadow-sm sm:p-5", user.active ? "border-line" : "border-red-200 bg-red-50/40")}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="text-xl font-bold">
            {user.name} {isSelf ? <span className="text-base font-normal text-muted">(dumneavoastră)</span> : null}
          </p>
          <p className="break-all text-base text-ink-soft">{user.email}</p>
          <p className="text-sm text-muted">
            Cont creat la {formatDate(user.createdAt)} · {user.documents}{" "}
            {user.documents === 1 ? "document scris" : "documente scrise"}
            {!user.active ? <strong className="ml-2 text-red-800">CONT DEZACTIVAT</strong> : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor={`role-${user.id}`}>
            Rolul lui {user.name}
          </label>
          <select
            id={`role-${user.id}`}
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className="min-h-12 rounded-lg border-2 border-ink/20 bg-white px-3 text-base font-semibold"
          >
            {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
          {role !== user.role ? (
            <Button onClick={saveRole} disabled={pending}>
              Salvează rolul
            </Button>
          ) : null}
          <Button
            variant="secondary"
            onClick={() => setShowProfiles((v) => !v)}
            aria-expanded={showProfiles}
            aria-controls={`subprofiluri-${user.id}`}
          >
            <UserPen className="size-5" aria-hidden />
            Subprofiluri{user.subprofiles.length ? ` (${user.subprofiles.length})` : ""}
          </Button>
          <Button variant="secondary" onClick={newPassword} disabled={pending}>
            <KeyRound className="size-5" aria-hidden />
            Setează o parolă nouă
          </Button>
          {!isSelf ? (
            <Button variant={user.active ? "danger" : "secondary"} onClick={toggleActive} disabled={pending}>
              {user.active ? "Dezactivează" : "Reactivează"}
            </Button>
          ) : null}
        </div>
      </div>
      {showProfiles ? <Subprofiles userId={user.id} userName={user.name} items={user.subprofiles} /> : null}
      {password ? (
        <div className="mt-4 rounded-xl border-2 border-emerald-400 bg-emerald-50 p-4 text-lg">
          <p>
            Parola nouă pentru <strong>{user.name}</strong> este:
          </p>
          <p className="my-2 select-all font-mono text-3xl font-bold tracking-wider">{password}</p>
          <p className="text-base">
            Notați-o și transmiteți-o persoanei. Ea va intra cu adresa <strong>{user.email}</strong> și această parolă,
            apoi o poate schimba din „Contul meu”. Parola nu va mai fi afișată după ce închideți acest mesaj.
          </p>
          <Button variant="secondary" className="mt-3" onClick={() => setPassword(null)}>
            Am notat parola, închide
          </Button>
        </div>
      ) : null}
    </li>
  );
}

/**
 * Subprofilurile unui cont: numele autorilor în locul cărora scrie această persoană.
 * Textele scrise cu un subprofil apar pe site cu numele lui.
 */
function Subprofiles({
  userId,
  userName,
  items,
}: {
  userId: string;
  userName: string;
  items: { id: string; name: string; documents: number }[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [pending, start] = useTransition();

  const run = (call: () => Promise<{ ok: true; message: string } | { ok: false; error: string }>, after?: () => void) =>
    start(async () => {
      const res = await safely(call);
      if (!res.ok) return void toast.error(res.error);
      toast.success(res.message);
      after?.();
      router.refresh();
    });

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return void toast.error("Scrieți numele autorului.");
    run(() => addSubprofile(userId, name), () => setName(""));
  };

  const rename = (id: string, current: string) => {
    const next = window.prompt("Noul nume al autorului:", current);
    if (next === null || next.trim() === current) return;
    run(() => renameSubprofile(id, next));
  };

  const remove = (id: string, label: string) => {
    if (!window.confirm(`Ștergeți subprofilul „${label}”?`)) return;
    run(() => deleteSubprofile(id));
  };

  return (
    <section id={`subprofiluri-${userId}`} className="mt-4 rounded-xl border-2 border-amber-200 bg-amber-50/60 p-4">
      <h3 className="flex items-center gap-2 text-lg font-bold">
        <UserPen className="size-5" aria-hidden /> Subprofiluri pentru {userName}
      </h3>
      <p className="mt-1 text-base text-ink-soft">
        Numele autorilor în locul cărora scrie {userName}. Textele scrise cu un subprofil apar pe site cu numele lui.
      </p>
      {items.length ? (
        <ul className="mt-3 space-y-2">
          {items.map((s) => (
            <li
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-white px-4 py-2.5"
            >
              <span className="text-lg">
                <strong>{s.name}</strong>{" "}
                <span className="text-base text-muted">
                  · {s.documents} {s.documents === 1 ? "text" : "texte"}
                </span>
              </span>
              <span className="flex gap-2">
                <Button variant="secondary" className="min-h-10 px-3" disabled={pending} onClick={() => rename(s.id, s.name)}>
                  Redenumește
                </Button>
                {s.documents === 0 ? (
                  <Button variant="danger" className="min-h-10 px-3" disabled={pending} onClick={() => remove(s.id, s.name)}>
                    Șterge
                  </Button>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <form onSubmit={add} className="mt-3 flex flex-wrap items-end gap-2">
        <div className="min-w-56 flex-1">
          <label htmlFor={`subprofil-nou-${userId}`} className="mb-1 block text-base font-semibold">
            Numele autorului
          </label>
          <input
            id={`subprofil-nou-${userId}`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={120}
            placeholder="De exemplu: Ion Popescu"
            className={inputClass}
          />
        </div>
        <Button type="submit" disabled={pending}>
          <Plus className="size-5" aria-hidden /> Adaugă subprofilul
        </Button>
      </form>
    </section>
  );
}
