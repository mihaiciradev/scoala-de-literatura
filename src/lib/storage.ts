import "server-only";
import { del, put } from "@vercel/blob";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Stocarea imaginilor.
 * - Producție (Vercel): Vercel Blob. Pachetul @vercel/blob își ia singur datele de acces
 *   din variabilele BLOB_READ_WRITE_TOKEN / BLOB_STORE_ID adăugate de Vercel.
 * - Local: dacă Blob nu e configurat, fișierele se salvează în ./storage/uploads
 *   și sunt servite prin /api/fisiere/...
 */

const LOCAL_DIR = path.join(process.cwd(), "storage", "uploads");

function blobConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

export async function putFile(key: string, body: Buffer, contentType: string): Promise<string> {
  if (blobConfigured()) {
    const blob = await put(key, body, { access: "public", contentType });
    return blob.url;
  }
  if (process.env.VERCEL) {
    throw new Error("Vercel Blob nu este configurat (lipsește BLOB_READ_WRITE_TOKEN).");
  }
  const target = path.join(LOCAL_DIR, key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, body);
  return `/api/fisiere/${key}`;
}

export async function deleteFile(key: string) {
  try {
    if (blobConfigured()) {
      await del(key);
    } else {
      await rm(path.join(LOCAL_DIR, key), { force: true });
    }
  } catch (err) {
    console.error("Nu s-a putut șterge fișierul", key, err);
  }
}

export function localFilePath(key: string) {
  const resolved = path.resolve(LOCAL_DIR, key);
  if (!resolved.startsWith(path.resolve(LOCAL_DIR) + path.sep)) return null;
  return resolved;
}
