import type { Metadata } from "next";
import { DocumentGrid } from "@/components/document-card";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/ui";
import { countLabel } from "@/lib/labels";
import { getPublishedPage } from "@/lib/queries";
import { SITE_NAME, socialMeta } from "@/lib/site";

export async function generateMetadata({ searchParams }: PageProps<"/texte">): Promise<Metadata> {
  const page = Math.max(1, Number((await searchParams).pagina) || 1);
  const title = page > 1 ? `Toate textele (pagina ${page})` : "Toate textele";
  const url = page > 1 ? `/texte?pagina=${page}` : "/texte";
  const description = `Toate textele publicate în ${SITE_NAME}: cronici, recenzii, eseuri, poezie, proză și interviuri, de la cel mai nou.`;
  return {
    title,
    description,
    alternates: { canonical: url },
    ...socialMeta({ url, title: `${title} · ${SITE_NAME}`, description }),
  };
}

export default async function AllTextsPage({ searchParams }: PageProps<"/texte">) {
  const page = Math.max(1, Number((await searchParams).pagina) || 1);
  const { items, total, pages } = await getPublishedPage(page);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <header className="mb-10 border-b border-line pb-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Arhiva revistei</p>
        <h1 className="mt-2 font-serif text-4xl font-bold sm:text-5xl">Toate textele</h1>
        <p className="mt-3 text-xl text-ink-soft">
          {total ? `${countLabel(total, "text publicat", "texte publicate")}, de la cel mai nou.` : null}
        </p>
      </header>
      {items.length ? (
        <DocumentGrid docs={items} />
      ) : (
        <EmptyState>Încă nu a fost publicat niciun text.</EmptyState>
      )}
      <Pagination page={page} pages={pages} href={(n) => (n > 1 ? `/texte?pagina=${n}` : "/texte")} />
    </div>
  );
}
