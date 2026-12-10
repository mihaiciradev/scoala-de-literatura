import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { parseBlocks } from "@/lib/content";
import { STATUS_LABELS, formatDateTime } from "@/lib/labels";

/**
 * Copia de siguranță (doar pentru administrator; doar citește, nu modifică nimic).
 * - ?format=json  → copie completă: documente, versiuni, istoric, imagini (adrese), categorii, conturi (fără parole)
 * - ?format=html  → toate textele într-o pagină care se poate deschide în browser sau în Word
 */
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ ok: false, error: "Doar administratorul poate descărca o copie." }, { status: 403 });
  }

  const format = new URL(request.url).searchParams.get("format") === "html" ? "html" : "json";
  const [documents, categories, users] = await Promise.all([
    db.document.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        author: { select: { id: true, name: true, email: true } },
        subprofile: { select: { id: true, name: true } },
        corrector: { select: { id: true, name: true } },
        typesetter: { select: { id: true, name: true } },
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { position: "asc" } },
        events: { orderBy: { createdAt: "asc" } },
        versions: { orderBy: { createdAt: "asc" } },
      },
    }),
    db.category.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }] }),
    db.user.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        active: true,
        createdAt: true,
        subprofiles: { select: { id: true, name: true, createdAt: true } },
      },
    }),
  ]);

  const now = new Date();
  const day = now.toISOString().slice(0, 10);

  if (format === "json") {
    const body = JSON.stringify({ exportedAt: now.toISOString(), documents, categories, users }, null, 2);
    return new NextResponse(body, {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="scoala-de-literatura-copie-completa-${day}.json"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const docsHtml = documents
    .map((d) => {
      const blocks = parseBlocks(d.content)
        .map((b) => {
          const text = esc(b.text).replace(/\n/g, "<br>");
          if (b.type === "title") return `<h3>${text}</h3>`;
          if (b.type === "subtitle") return `<h4>${text}</h4>`;
          return `<p>${text}</p>`;
        })
        .join("\n");
      const images = d.images.length
        ? `<p class="meta">Imagini: ${d.images
            .map((i) => `<a href="${esc(i.url)}">${esc(i.caption || "imagine")}</a>`)
            .join(", ")}</p>`
        : "";
      return `<article>
<h2>${esc(d.title)}</h2>
<p class="meta">de ${esc(d.subprofile?.name ?? d.author.name)}${d.subprofile ? ` (scris din contul lui ${esc(d.author.name)})` : ""} · ${esc(STATUS_LABELS[d.status])}${d.category ? ` · ${esc(d.category.name)}` : ""}
 · creat ${esc(formatDateTime(d.createdAt))} · ultima modificare ${esc(formatDateTime(d.updatedAt))}</p>
${d.excerpt ? `<p class="excerpt">${esc(d.excerpt)}</p>` : ""}
${blocks}
${images}
</article>`;
    })
    .join("\n<hr>\n");

  const html = `<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<title>Școala de Literatură · toate textele · ${day}</title>
<style>
body{font-family:Georgia,serif;max-width:46rem;margin:2rem auto;padding:0 1rem;line-height:1.7;color:#1c1917;font-size:19px}
h1{font-size:2rem}h2{font-size:1.7rem;margin-bottom:.2rem}.meta{color:#6b6259;font-family:Arial,sans-serif;font-size:15px}
.excerpt{font-style:italic}hr{margin:3rem 0;border:0;border-top:2px solid #e7e0d8}
</style>
</head>
<body>
<h1>Școala de Literatură: toate textele</h1>
<p class="meta">Copie făcută pe ${esc(formatDateTime(now))}. ${documents.length} documente, în ordinea în care au fost create.</p>
<hr>
${docsHtml}
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="scoala-de-literatura-texte-${day}.html"`,
      "Cache-Control": "no-store",
    },
  });
}
