import { NextResponse } from "next/server";
import { db } from "@/db";
import { media } from "@/db/schema";
import { getAdmin } from "@/lib/auth";
import { detectFile, MAX_IMAGE_BYTES, MAX_PDF_BYTES, mediaUrl, saveUpload } from "@/lib/storage";

export const dynamic = "force-dynamic";

const fail = (message: string, status = 400) => NextResponse.json({ ok: false, message }, { status });

export async function POST(req: Request) {
  // Authorisation is verified on the server for every upload.
  const admin = await getAdmin();
  if (!admin) return fail("You must be signed in.", 401);

  // Basic CSRF protection: same-origin requests only.
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return fail("Cross-origin upload blocked.", 403);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Invalid upload.");
  }
  const file = form.get("file");
  const wanted = form.get("kind") === "cv" ? "cv" : "image";
  if (!(file instanceof File) || file.size === 0) return fail("Choose a file to upload.");

  const limit = wanted === "cv" ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (file.size > limit) return fail(`File is too large (max ${Math.round(limit / 1024 / 1024)} MB).`);

  const buf = Buffer.from(await file.arrayBuffer());
  const detected = detectFile(buf);
  if (!detected || detected.kind !== wanted) {
    return fail(wanted === "cv" ? "The CV must be a PDF file." : "Only JPEG, PNG, WebP, AVIF or GIF images are allowed.");
  }

  let storedName: string;
  try {
    storedName = await saveUpload(buf, detected.ext, detected.mime);
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Upload failed. Please try again.");
  }
  const alt = String(form.get("alt") ?? "").slice(0, 300);
  const [row] = await db
    .insert(media)
    .values({
      kind: wanted,
      url: mediaUrl(storedName),
      storedName,
      originalName: file.name.slice(0, 255),
      mime: detected.mime,
      size: file.size,
      alt,
    })
    .returning();
  return NextResponse.json({ ok: true, media: row });
}
