import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from "@/lib/labels";
import { UserRow } from "@/components/admin/user-row";
import { Button, EmptyState, HelpBox, PageTitle, cn, inputClass } from "@/components/ui";
import type { Role } from "@/generated/prisma/enums";

const ROLES: Role[] = ["WRITER", "CORRECTOR", "TYPESETTER", "ADMIN"];

export default async function UsersPage({ searchParams }: PageProps<"/panou/administrare/utilizatori">) {
  const admin = await requireUser(["ADMIN"]);
  const sp = await searchParams;
  const role = ROLES.includes(sp.rol as Role) ? (sp.rol as Role) : undefined;
  const q = typeof sp.cauta === "string" ? sp.cauta.trim() : "";

  const users = await db.user.findMany({
    where: {
      role,
      ...(q
        ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] }
        : {}),
    },
    orderBy: [{ active: "desc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
      createdAt: true,
      _count: { select: { documents: true } },
      subprofiles: {
        orderBy: { name: "asc" },
        select: { id: true, name: true, _count: { select: { documents: true } } },
      },
    },
  });

  return (
    <div>
      <PageTitle title="Utilizatori" subtitle="Toate persoanele care au cont pe platformă." />

      <HelpBox>
        <ul>
          <li>
            <strong>Schimbarea rolului:</strong> alegeți noul rol din lista de lângă numele persoanei și apăsați{" "}
            <strong>„Salvează rolul”</strong>. Schimbarea are efect imediat.
          </li>
          <li>
            <strong>Cineva și-a uitat parola?</strong> Apăsați <strong>„Setează o parolă nouă”</strong>. Pe ecran va
            apărea parola nouă. Spuneți-o persoanei (la telefon sau pe email). Persoana o poate schimba apoi din
            „Contul meu”.
          </li>
          <li>
            <strong>Dezactivarea contului</strong> oprește accesul persoanei, fără să-i șteargă textele.
          </li>
          <li>
            <strong>Subprofiluri:</strong> pentru cineva care scrie pe platformă în locul unor autori care nu folosesc
            calculatorul. Apăsați <strong>„Subprofiluri”</strong> la persoana respectivă și adăugați numele autorilor.
            Persoana alege apoi, sus în panou, cu ce nume scrie, iar textele apar pe site cu acel nume.
          </li>
        </ul>
        <details className="mt-2">
          <summary className="cursor-pointer font-semibold">Ce înseamnă fiecare rol? (apăsați aici)</summary>
          <ul className="mt-2">
            {ROLES.map((r) => (
              <li key={r}>
                <strong>{ROLE_LABELS[r]}:</strong> {ROLE_DESCRIPTIONS[r]}
              </li>
            ))}
          </ul>
        </details>
      </HelpBox>

      <form className="my-6 flex flex-wrap items-end gap-3" action="/panou/administrare/utilizatori">
        <div className="min-w-64 flex-1">
          <label htmlFor="cauta" className="mb-1 block font-semibold">
            Caută după nume sau email
          </label>
          <input id="cauta" name="cauta" defaultValue={q} className={inputClass} placeholder="De exemplu: Popescu" />
        </div>
        {role ? <input type="hidden" name="rol" value={role} /> : null}
        <Button type="submit" variant="secondary">
          Caută
        </Button>
      </form>

      <div className="mb-6 flex flex-wrap gap-2">
        <FilterLink href="/panou/administrare/utilizatori" active={!role}>
          Toți
        </FilterLink>
        {ROLES.map((r) => (
          <FilterLink key={r} href={`/panou/administrare/utilizatori?rol=${r}`} active={role === r}>
            {ROLE_LABELS[r]}
          </FilterLink>
        ))}
      </div>

      {users.length ? (
        <ul className="space-y-3">
          {users.map((u) => (
            <UserRow
              key={u.id}
              user={{
                ...u,
                documents: u._count.documents,
                subprofiles: u.subprofiles.map((s) => ({ id: s.id, name: s.name, documents: s._count.documents })),
              }}
              isSelf={u.id === admin.id}
            />
          ))}
        </ul>
      ) : (
        <EmptyState>Nu a fost găsit niciun utilizator.</EmptyState>
      )}
    </div>
  );
}

function FilterLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-full border-2 px-4 py-2 text-base font-semibold",
        active ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink/40",
      )}
    >
      {children}
    </Link>
  );
}
