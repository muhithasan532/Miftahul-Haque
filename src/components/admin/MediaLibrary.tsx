"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AdminForm, Spinner } from "./AdminForm";
import { uploadFile } from "./MediaPicker";
import { deleteMedia, saveCv, updateMediaAlt } from "@/app/admin/actions";

export type LibraryItem = { id: number; url: string; alt: string; originalName: string; size: number; bundled: boolean; usedBy: number };

const kb = (n: number) => (n ? (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`) : "");

export function MediaLibrary({ items }: { items: LibraryItem[] }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [, startTransition] = useTransition();

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setMsg(null);
    for (const f of Array.from(files)) {
      const res = await uploadFile(f);
      if (!res.ok) { setMsg({ ok: false, text: `${f.name}: ${res.message}` }); break; }
      setMsg({ ok: true, text: "Upload complete. Add alt text below so the image is accessible." });
    }
    setBusy(false);
    startTransition(() => router.refresh());
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,image/gif" className="hidden" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className="btn btn-accent !min-h-10">{busy && <Spinner />} Upload images</button>
        <p className="text-sm text-muted">JPEG, PNG, WebP, AVIF or GIF · up to 8 MB each</p>
      </div>
      {msg && <p role="status" className={`mb-5 rounded-md px-3 py-2 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#cfcec7] p-10 text-center text-sm text-muted">No images yet.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((m) => <Item key={m.id} m={m} onChanged={() => router.refresh()} />)}
        </ul>
      )}
    </div>
  );
}

function Item({ m, onChanged }: { m: LibraryItem; onChanged: () => void }) {
  const [alt, setAlt] = useState(m.alt);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; message: string }>) =>
    start(async () => {
      const r = await fn();
      setNote({ ok: r.ok, text: r.message });
      if (r.ok) onChanged();
    });

  return (
    <li className="overflow-hidden rounded-xl border border-line bg-surface">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={m.url} alt={m.alt} loading="lazy" className="aspect-[16/10] w-full border-b border-line object-cover object-top" />
      <div className="space-y-3 p-3">
        <div className="flex items-center justify-between gap-2 text-xs text-muted">
          <span className="truncate">{m.originalName || m.url}</span>
          <span className="shrink-0">{m.bundled ? "Bundled" : kb(m.size)}{m.usedBy > 0 ? ` · used ×${m.usedBy}` : " · unused"}</span>
        </div>
        <input value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Alt text" aria-label="Alt text" className="field !py-2 !text-sm" />
        <div className="flex gap-2">
          <button type="button" disabled={pending || alt === m.alt} onClick={() => run(() => updateMediaAlt(m.id, alt))} className="btn btn-primary !min-h-9 !px-4 !text-sm">{pending && <Spinner />} Save alt</button>
          <button type="button" disabled={pending} onClick={() => { if (window.confirm("Delete this image from the library?")) run(() => deleteMedia(m.id)); }} className="btn btn-ghost !min-h-9 !px-4 !text-sm !text-red-600">Delete</button>
          <button type="button" onClick={() => navigator.clipboard?.writeText(m.url)} className="btn btn-ghost !min-h-9 !px-3 !text-sm">Copy URL</button>
        </div>
        {note && <p role="status" className={`text-xs ${note.ok ? "text-emerald-700" : "text-red-700"}`}>{note.text}</p>}
      </div>
    </li>
  );
}

export function CvManager({ url, visible, label, originalName }: { url: string; visible: boolean; label: string; originalName: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [current, setCurrent] = useState(url);
  const [name, setName] = useState(originalName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true);
    setError("");
    const res = await uploadFile(file, "cv");
    setBusy(false);
    if (!res.ok || !res.media) return setError(res.message ?? "Upload failed.");
    setCurrent(res.media.url);
    setName(file.name);
    // Persist immediately so the replaced file is never left half-configured.
    const fd = new FormData();
    fd.set("url", res.media.url);
    fd.set("label", label);
    if (visible) fd.set("visible", "on");
    await saveCv(null, fd);
    router.refresh();
  }

  return (
    <AdminForm action={saveCv} sticky={false} submitLabel="Save CV settings">
      <input type="hidden" name="url" value={current} />
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <input ref={input} type="file" accept="application/pdf" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
          <button type="button" disabled={busy} onClick={() => input.current?.click()} className="btn btn-ghost !min-h-10">{busy && <Spinner />} {current ? "Replace CV (PDF)" : "Upload CV (PDF)"}</button>
          {current ? <a href={current} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline">{name || "View current CV"} ↗</a> : <span className="text-sm text-muted">No CV uploaded. PDF only, up to 10 MB.</span>}
        </div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div>
          <label htmlFor="cv-label" className="mb-1.5 block text-sm font-medium">Button label</label>
          <input id="cv-label" name="label" defaultValue={label} className="field max-w-sm" />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="visible" defaultChecked={visible} className="h-4 w-4 accent-[#4057E8]" />
          Show the CV link in the header, footer and mobile menu
        </label>
      </div>
    </AdminForm>
  );
}
