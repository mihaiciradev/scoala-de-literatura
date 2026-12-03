import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { CategoryManager } from "@/components/admin/category-manager";
import { HelpBox, PageTitle } from "@/components/ui";

export default async function CategoriesPage() {
  await requireUser(["ADMIN"]);
  const all = await db.category.findMany({
    orderBy: [{ position: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      parentId: true,
      _count: { select: { documents: true } },
    },
  });
  const tree = all
    .filter((c) => !c.parentId)
    .map((p) => ({
      ...p,
      documents: p._count.documents,
      children: all
        .filter((c) => c.parentId === p.id)
        .map((c) => ({ ...c, documents: c._count.documents, children: [] })),
    }));

  return (
    <div>
      <PageTitle title="Categorii" subtitle="Categoriile în care sunt grupate textele pe site." />
      <HelpBox>
        <ul>
          <li>
            <strong>Categoriile principale</strong> apar pe prima pagină a site-ului (de exemplu: Poezie, Eseu, Recenzie), dar numai cele care au cel puțin un text publicat. Scriitorii le văd pe toate când aleg categoria unui text nou.
          </li>
          <li>
            <strong>Subcategoriile</strong> stau în interiorul unei categorii principale (de exemplu: Poezie ›
            Haiku). Pentru o subcategorie, alegeți la „Face parte din” categoria principală.
          </li>
          <li>Săgețile ↑ ↓ schimbă ordinea în care apar categoriile pe site.</li>
          <li>O categorie poate fi ștearsă doar dacă nu conține documente și nu are subcategorii.</li>
        </ul>
      </HelpBox>
      <CategoryManager tree={tree} />
    </div>
  );
}
