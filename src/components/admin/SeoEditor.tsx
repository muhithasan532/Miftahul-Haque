"use client";

import { useState } from "react";
import { AdminForm, useDirty } from "./AdminForm";
import { MediaPicker, type MediaItem } from "./MediaPicker";
import { saveSeo } from "@/app/admin/actions";

type Row = { page: string; title: string; description: string; ogTitle: string; ogDescription: string; ogImage: string };
const NAMES: Record<string, string> = { home: "Home page", work: "Work archive", about: "About page", contact: "Contact page" };

function Inner({ initial, images }: { initial: Row[]; images: MediaItem[] }) {
  const [rows, setRows] = useState(initial);
  const { markDirty } = useDirty();
  const set = (i: number, v: Partial<Row>) => { setRows((r) => r.map((x, n) => (n === i ? { ...x, ...v } : x))); markDirty(); };
  return (
    <div className="space-y-6">
      <input type="hidden" name="payload" value={JSON.stringify(rows)} />
      {rows.map((r, i) => (
        <section key={r.page} className="rounded-xl border border-line bg-surface p-5 md:p-6">
          <h2 className="text-lg font-semibold">{NAMES[r.page] ?? r.page}</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor={`t-${i}`}>Page title</label>
              <input id={`t-${i}`} className="field" value={r.title} onChange={(e) => set(i, { title: e.target.value })} />
              <p className={`mt-1 text-xs ${r.title.length > 60 ? "text-amber-700" : "text-muted"}`}>{r.title.length} characters · aim for 60 or fewer</p>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor={`d-${i}`}>Meta description</label>
              <textarea id={`d-${i}`} className="field" rows={3} value={r.description} onChange={(e) => set(i, { description: e.target.value })} />
              <p className={`mt-1 text-xs ${r.description.length > 160 ? "text-amber-700" : "text-muted"}`}>{r.description.length} characters · aim for 160 or fewer</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor={`ot-${i}`}>Social share title</label>
                <input id={`ot-${i}`} className="field" value={r.ogTitle} onChange={(e) => set(i, { ogTitle: e.target.value })} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor={`od-${i}`}>Social share description</label>
                <input id={`od-${i}`} className="field" value={r.ogDescription} onChange={(e) => set(i, { ogDescription: e.target.value })} />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              {r.ogImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.ogImage} alt="" className="h-20 w-32 rounded-md border border-line object-cover object-top" />
              )}
              <div className="flex gap-2">
                <MediaPicker images={images} label={r.ogImage ? "Change social image" : "Choose social image"} onPick={(m) => set(i, { ogImage: m.url })} />
                {r.ogImage && <button type="button" className="btn btn-ghost !min-h-10" onClick={() => set(i, { ogImage: "" })}>Remove</button>}
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

export function SeoEditor({ initial, images }: { initial: Row[]; images: MediaItem[] }) {
  return (
    <AdminForm action={saveSeo} submitLabel="Save SEO settings">
      <Inner initial={initial} images={images} />
    </AdminForm>
  );
}
