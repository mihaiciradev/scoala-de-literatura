import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { saveDocumentAs, type SavePayload } from "@/lib/document-ops";

/*
 * Salvarea textului din editor. Este o rută cu adresă fixă (nu o acțiune de server), ca să
 * funcționeze și dintr-o pagină deschisă înainte de publicarea unei versiuni noi a site-ului.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/documente/[id]/salvare">) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ ok: false, error: "Cerere nevalidă." }, { status: 415 });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Sesiunea a expirat. Intrați din nou în cont; textul de pe ecran nu se pierde dacă nu închideți pagina." },
      { status: 401 },
    );
  }
  const body = (await request.json().catch(() => null)) as {
    payload?: SavePayload;
    baseUpdatedAt?: unknown;
    windowId?: unknown;
  } | null;
  const payload = body?.payload;
  if (
    !payload ||
    typeof payload.title !== "string" ||
    typeof payload.excerpt !== "string" ||
    !(payload.categoryId === null || typeof payload.categoryId === "string") ||
    !Array.isArray(payload.blocks) ||
    !(payload.subprofileId === undefined || payload.subprofileId === null || typeof payload.subprofileId === "string") ||
    typeof body.baseUpdatedAt !== "string" ||
    typeof body.windowId !== "string"
  ) {
    return NextResponse.json({ ok: false, error: "Cerere nevalidă." }, { status: 400 });
  }
  const { id } = await ctx.params;
  const result = await saveDocumentAs(user, id, payload, body.baseUpdatedAt, body.windowId);
  return NextResponse.json(result);
}
