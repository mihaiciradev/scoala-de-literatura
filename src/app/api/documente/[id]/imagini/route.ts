import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { canEdit } from "@/lib/permissions";
import { putFile } from "@/lib/storage";

const MAX_IMAGES = 3;
const MAX_BYTES = 4 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

function fail(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(request: Request, ctx: RouteContext<"/api/documente/[id]/imagini">) {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) return fail("Sesiunea a expirat. Vă rugăm să intrați din nou în cont.", 401);

  const doc = await db.document.findUnique({ where: { id }, include: { _count: { select: { images: true } } } });
  if (!doc) return fail("Documentul nu există.", 404);
  if (!canEdit(user, doc)) return fail("Nu puteți adăuga imagini la acest document acum.", 403);
  if (doc._count.images >= MAX_IMAGES) {
    return fail(`Un document poate avea cel mult ${MAX_IMAGES} imagini. Ștergeți una ca să adăugați alta.`);
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail("Nu a fost primită nicio imagine.");
  const ext = TYPES[file.type];
  if (!ext) return fail("Puteți adăuga doar imagini de tip JPG, PNG sau WEBP.");
  if (file.size > MAX_BYTES) return fail("Imaginea este prea mare (maxim 4 MB).");

  const key = `documente/${id}/${randomUUID()}.${ext}`;
  let url: string;
  try {
    url = await putFile(key, Buffer.from(await file.arrayBuffer()), file.type);
  } catch (err) {
    console.error(err);
    return fail("Imaginea nu a putut fi salvată. Încercați din nou peste câteva minute.", 500);
  }

  // Dimensiunile ajută paginile să rezerve spațiul imaginii (fără „sărituri” la încărcare, bine pentru SEO).
  const dim = (name: string) => {
    const n = Number(form?.get(name));
    return Number.isInteger(n) && n > 0 && n <= 20000 ? n : null;
  };

  const image = await db.documentImage.create({
    data: {
      documentId: id,
      url,
      storageKey: key,
      position: doc._count.images,
      width: dim("width"),
      height: dim("height"),
    },
  });
  return NextResponse.json({ ok: true, image: { id: image.id, url: image.url, caption: image.caption } });
}
