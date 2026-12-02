import { readFile } from "node:fs/promises";
import { localFilePath } from "@/lib/storage";

const MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Servește imaginile salvate local (doar în dezvoltare, când R2 nu e configurat). */
export async function GET(_request: Request, ctx: RouteContext<"/api/fisiere/[...path]">) {
  const { path } = await ctx.params;
  const file = localFilePath(path.join("/"));
  if (!file) return new Response("Not found", { status: 404 });
  try {
    const data = await readFile(file);
    const ext = file.split(".").pop() ?? "";
    return new Response(data, {
      headers: {
        "Content-Type": MIME[ext] ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
