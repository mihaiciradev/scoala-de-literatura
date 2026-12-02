import "server-only";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Stocarea imaginilor.
 * - Producție: Cloudflare R2 (variabilele R2_* sunt setate).
 * - Local: dacă R2 nu e configurat, fișierele se salvează în ./storage/uploads
 *   și sunt servite prin /api/fisiere/...
 */

const LOCAL_DIR = path.join(process.cwd(), "storage", "uploads");

function r2Config() {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_URL } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET || !R2_PUBLIC_URL) {
    return null;
  }
  return {
    bucket: R2_BUCKET,
    publicUrl: R2_PUBLIC_URL.replace(/\/+$/, ""),
    client: new S3Client({
      region: "auto",
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
    }),
  };
}

export async function putFile(key: string, body: Buffer, contentType: string): Promise<string> {
  const r2 = r2Config();
  if (r2) {
    await r2.client.send(
      new PutObjectCommand({
        Bucket: r2.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
    return `${r2.publicUrl}/${key}`;
  }
  if (process.env.VERCEL) {
    throw new Error("Stocarea R2 nu este configurată (variabilele R2_* lipsesc).");
  }
  const target = path.join(LOCAL_DIR, key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, body);
  return `/api/fisiere/${key}`;
}

export async function deleteFile(key: string) {
  const r2 = r2Config();
  try {
    if (r2) {
      await r2.client.send(new DeleteObjectCommand({ Bucket: r2.bucket, Key: key }));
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
