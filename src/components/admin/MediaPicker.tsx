"use client";

import { useRef, useState } from "react";
import { Spinner } from "./AdminForm";

export type MediaItem = { id: number; url: string; alt: string; kind: string };

export async function uploadFile(file: File, kind: "image" | "cv" = "image", alt = ""): Promise<{ ok: boolean; message?: string; media?: MediaItem }> {
  const fd = new FormData();
  fd.set("file", file);
  fd.set("kind", kind);
  fd.set("alt", alt);
  try {
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    return await res.json();
  } catch {
    return { ok: false, message: "Upload failed. Check your connection and try again." };
  }
}

/** Button + modal to choose an image from the library or upload a new one. */
export function MediaPicker({ images, onPick, label = "Choose image" }: { images: MediaItem[]; onPick: (m: { url: string; alt: string }) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState(images.filter((i) => i.kind === "image"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true);
    setError("");
    const res = await uploadFile(file);
    setBusy(false);
    if (!res.ok || !res.media) return setError(res.message ?? "Upload failed.");
    setList((l) => [res.media!, ...l]);
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-ghost !min-h-10">{label}</button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label="Media library" className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-t-2xl bg-paper sm:rounded-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-line p-4">
              <h2 className="font-semibold">Media library</h2>
              <div className="flex items-center gap-2">
                <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
                <button type="button" disabled={busy} onClick={() => input.current?.click()} className="btn btn-accent !min-h-10">{busy && <Spinner />} Upload new</button>
                <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost !min-h-10">Close</button>
              </div>
            </div>
            {error && <p role="alert" className="mx-4 mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <div className="grid grid-cols-2 gap-3 overflow-y-auto p-4 sm:grid-cols-3 md:grid-cols-4">
              {list.length === 0 && <p className="col-span-full py-10 text-center text-sm text-muted">No images yet. Upload your first one.</p>}
              {list.map((m) => (
                <button key={m.id} type="button" onClick={() => { onPick({ url: m.url, alt: m.alt }); setOpen(false); }} className="group overflow-hidden rounded-lg border border-line bg-white text-left hover:border-accent">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.url} alt={m.alt} loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
                  <span className="block truncate px-2 py-1.5 text-xs text-muted">{m.alt || m.url.split("/").pop()}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
