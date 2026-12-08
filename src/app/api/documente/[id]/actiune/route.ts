import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { runWorkflowActionAs } from "@/lib/document-ops";
import { PUBLIC_TAG } from "@/lib/queries";
import type { WorkflowAction } from "@/lib/permissions";

/*
 * Trimiterea documentului mai departe (la corectură, la tehnoredactare, publicare etc.).
 * Rută cu adresă fixă, ca să funcționeze și dintr-o pagină deschisă înainte de publicarea
 * unei versiuni noi a site-ului (o acțiune de server veche ar da eroare în acel caz).
 */
export async function POST(request: Request, ctx: RouteContext<"/api/documente/[id]/actiune">) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ ok: false, error: "Cerere nevalidă." }, { status: 415 });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Sesiunea a expirat. Vă rugăm să intrați din nou în cont." },
      { status: 401 },
    );
  }
  const body = (await request.json().catch(() => null)) as { action?: unknown; note?: unknown } | null;
  const action = body?.action;
  // O acțiune necunoscută este refuzată mai jos (nu apare în acțiunile permise).
  if (typeof action !== "string") {
    return NextResponse.json({ ok: false, error: "Cerere nevalidă." }, { status: 400 });
  }
  const note = typeof body?.note === "string" ? body.note : "";
  const { id } = await ctx.params;
  const result = await runWorkflowActionAs(user, id, action as WorkflowAction, note, () =>
    revalidateTag(PUBLIC_TAG, { expire: 0 }),
  );
  return NextResponse.json(result);
}
