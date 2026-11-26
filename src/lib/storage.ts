import path from "node:path";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "storage", "uploads");

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_PDF_BYTES = 10 * 1024 * 1024;

type Remote = { url: string; key: string; bucket: string };

/**
 * Supabase Storage is used when both server-side env vars are present.
 * Otherwise uploads stay on the local filesystem (useful for development).
 */
function remote(): Remote | null {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url, key, bucket: process.env.SUPABASE_STORAGE_BUCKET || "portfolio" };
}

export const storageMode = () => (remote() ? "supabase" : "local");

type Detected = { ext: string; mime: string; kind: "image" | "cv" };

/** Identify a file by its magic bytes (never trust the client-provided type). */
export function detectFile(buf: Buffer): Detected | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", mime: "image/jpeg", kind: "image" };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png", mime: "image/png", kind: "image" };
  if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return { ext: "webp", mime: "image/webp", kind: "image" };
  if (buf.subarray(0, 4).toString() === "GIF8") return { ext: "gif", mime: "image/gif", kind: "image" };
  if (buf.subarray(4, 8).toString() === "ftyp" && /avif|avis/.test(buf.subarray(8, 12).toString())) return { ext: "avif", mime: "image/avif", kind: "image" };
  if (buf.subarray(0, 5).toString() === "%PDF-") return { ext: "pdf", mime: "application/pdf", kind: "cv" };
  return null;
}

export const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  pdf: "application/pdf",
};

export const STORED_NAME_RE = /^[a-f0-9-]{36}\.(jpg|png|webp|gif|avif|pdf)$/;

async function putRemote(r: Remote, name: string, buf: Buffer, mime: string) {
  const res = await fetch(`${r.url}/storage/v1/object/${encodeURIComponent(r.bucket)}/${name}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${r.key}`,
      apikey: r.key,
      "Content-Type": mime,
      "x-upsert": "false",
    },
    body: new Uint8Array(buf),
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase Storage upload failed (${res.status}): ${detail.slice(0, 200)}`);
  }
}

export async function saveUpload(buf: Buffer, ext: string, mime: string) {
  const storedName = `${randomUUID()}.${ext}`;
  const r = remote();
  if (r) {
    await putRemote(r, storedName, buf, mime);
    return storedName;
  }
  await mkdir(/* turbopackIgnore: true */ UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(/* turbopackIgnore: true */ UPLOAD_DIR, storedName), buf);
  return storedName;
}

export async function readUpload(name: string) {
  if (!STORED_NAME_RE.test(name)) return null;
  try {
    return await readFile(path.join(/* turbopackIgnore: true */ UPLOAD_DIR, name));
  } catch {
    return null;
  }
}

export async function removeUpload(name: string) {
  if (!STORED_NAME_RE.test(name)) return;
  const r = remote();
  if (r) {
    const res = await fetch(`${r.url}/storage/v1/object/${encodeURIComponent(r.bucket)}/${name}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${r.key}`, apikey: r.key },
      cache: "no-store",
    }).catch(() => null);
    if (!res?.ok) throw new Error(`Supabase Storage delete failed (${res?.status ?? "network error"}).`);
    return;
  }
  await unlink(path.join(/* turbopackIgnore: true */ UPLOAD_DIR, name)).catch(() => undefined);
}

export function mediaUrl(storedName: string) {
  const r = remote();
  return r
    ? `${r.url}/storage/v1/object/public/${encodeURIComponent(r.bucket)}/${storedName}`
    : `/api/media/${storedName}`;
}
