"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { changeRole, resetPassword, setActive } from "@/app/actions/admin";
import { safely } from "@/lib/safely";
import { ROLE_LABELS, formatDate } from "@/lib/labels";
import type { Role } from "@/generated/prisma/enums";
import { Button, cn } from "../ui";

type Row = {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  createdAt: Date;
  documents: number;
};

export function UserRow({ user, isSelf }: { user: Row; isSelf: boolean }) {
  const router = useRouter();
  const [role, setRole] = useState<Role>(user.role);
  const [password, setPassword] = useState<string | null>(null);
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
