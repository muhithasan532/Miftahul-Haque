"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AdminForm, useDirty } from "./AdminForm";
import { MediaPicker, type MediaItem } from "./MediaPicker";
import { saveProject } from "@/app/admin/actions";

type Feature = { title: string; description: string };
type Section = { kind: "text" | "list" | "image"; heading: string; body: string; items: string; imageUrl: string; imageAlt: string };
type Gallery = { url: string; alt: string; caption: string };

export type ProjectDraft = {
  id?: number; slug: string; title: string; shortName: string; category: string; status: string;
  summary: string; intro: string; role: string; overview: string; tags: string;
  coverUrl: string; coverAlt: string; liveUrl: string; repoUrl: string; featured: boolean; published: boolean;
  features: Feature[]; sections: Section[]; gallery: Gallery[];
};

const STATUS_OPTIONS = ["Live Project", "Concept Project", "Demo Project", "In Progress"];

function Label({ children, help, htmlFor }: { children: ReactNode; help?: string; htmlFor?: string }) {
  return (
    <div className="mb-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium">{children}</label>
      {help && <p className="text-xs text-muted">{help}</p>}
    </div>
  );
}

function Panel({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-5 md:p-6">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

function RowControls({ i, n, onMove, onRemove }: { i: number; n: number; onMove: (d: number) => void; onRemove: () => void }) {
  return (
    <div className="flex shrink-0 gap-1">
      <button type="button" onClick={() => onMove(-1)} disabled={i === 0} aria-label="Move up" className="h-9 w-9 rounded-md border border-line bg-white text-sm disabled:opacity-30">↑</button>
      <button type="button" onClick={() => onMove(1)} disabled={i === n - 1} aria-label="Move down" className="h-9 w-9 rounded-md border border-line bg-white text-sm disabled:opacity-30">↓</button>
      <button type="button" onClick={onRemove} aria-label="Remove" className="h-9 w-9 rounded-md border border-red-200 bg-white text-sm text-red-600">✕</button>
    </div>
  );
}

function Editor({ initial, images }: { initial: ProjectDraft; images: MediaItem[] }) {
  const [p, setP] = useState<ProjectDraft>(initial);
  const { markDirty } = useDirty();
  const patch = (v: Partial<ProjectDraft>) => { setP((x) => ({ ...x, ...v })); markDirty(); };

  function listOps<T>(key: "features" | "sections" | "gallery", blank: T) {
    const arr = p[key] as unknown as T[];
    return {
      arr,
      add: () => patch({ [key]: [...arr, { ...blank }] } as Partial<ProjectDraft>),
      set: (i: number, v: Partial<T>) => patch({ [key]: arr.map((it, n) => (n === i ? { ...it, ...v } : it)) } as Partial<ProjectDraft>),
      move: (i: number, d: number) => {
        const j = i + d;
        if (j < 0 || j >= arr.length) return;
        const next = [...arr];
        [next[i], next[j]] = [next[j], next[i]];
        patch({ [key]: next } as Partial<ProjectDraft>);
      },
      remove: (i: number) => { if (window.confirm("Remove this item? It is deleted when you save.")) patch({ [key]: arr.filter((_, n) => n !== i) } as Partial<ProjectDraft>); },
    };
  }
  const feats = listOps<Feature>("features", { title: "", description: "" });
  const secs = listOps<Section>("sections", { kind: "text", heading: "", body: "", items: "", imageUrl: "", imageAlt: "" });
  const gal = listOps<Gallery>("gallery", { url: "", alt: "", caption: "" });

  return (
    <div className="space-y-6">
      <input type="hidden" name="payload" value={JSON.stringify(p)} />

      <Panel title="Basics">
        <div>
          <Label htmlFor="p-title">Project title</Label>
          <input id="p-title" className="field" value={p.title} onChange={(e) => patch({ title: e.target.value })} required />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="p-short" help="Short label used in admin lists.">Short name</Label>
            <input id="p-short" className="field" value={p.shortName} onChange={(e) => patch({ shortName: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="p-slug" help="Used in the URL: /work/your-slug. Leave empty to generate from the title.">URL slug</Label>
            <input id="p-slug" className="field font-mono text-sm" value={p.slug} onChange={(e) => patch({ slug: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="p-cat">Category</Label>
            <input id="p-cat" className="field" value={p.category} onChange={(e) => patch({ category: e.target.value })} placeholder="e.g. Institutional Website" />
          </div>
          <div>
            <Label htmlFor="p-status" help="Be honest: mark concepts and demos as such.">Status</Label>
            <input id="p-status" list="status-options" className="field" value={p.status} onChange={(e) => patch({ status: e.target.value })} />
            <datalist id="status-options">{STATUS_OPTIONS.map((s) => <option key={s} value={s} />)}</datalist>
          </div>
          <div>
            <Label htmlFor="p-live">Live website URL</Label>
            <input id="p-live" className="field" inputMode="url" value={p.liveUrl} onChange={(e) => patch({ liveUrl: e.target.value })} placeholder="https://" />
          </div>
          <div>
            <Label htmlFor="p-repo" help="Only add a public repository.">Repository URL</Label>
            <input id="p-repo" className="field" inputMode="url" value={p.repoUrl} onChange={(e) => patch({ repoUrl: e.target.value })} placeholder="https://github.com/…" />
          </div>
        </div>
        <div>
          <Label htmlFor="p-tags" help="Comma separated. Only list technologies you can verify.">Technology tags</Label>
          <input id="p-tags" className="field" value={p.tags} onChange={(e) => patch({ tags: e.target.value })} placeholder="Next.js, PostgreSQL, Vercel" />
        </div>
        <div className="flex flex-wrap gap-6 rounded-lg bg-paper p-4">
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-[#4057E8]" checked={p.published} onChange={(e) => patch({ published: e.target.checked })} /> Published <span className="font-normal text-muted">(visible on the website)</span></label>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-[#4057E8]" checked={p.featured} onChange={(e) => patch({ featured: e.target.checked })} /> Featured <span className="font-normal text-muted">(shown in Selected Work)</span></label>
        </div>
      </Panel>

      <Panel title="Cover image" description="Shown on project cards, in the hero and at the top of the case study.">
        <div className="grid gap-5 md:grid-cols-[minmax(0,320px)_1fr]">
          <div className="overflow-hidden rounded-lg border border-line bg-paper">
            {p.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.coverUrl} alt={p.coverAlt} className="aspect-[16/10] w-full object-cover object-top" />
            ) : (
              <div className="flex aspect-[16/10] items-center justify-center text-sm text-muted">No cover selected</div>
            )}
          </div>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <MediaPicker images={images} label={p.coverUrl ? "Change cover" : "Choose cover"} onPick={(m) => patch({ coverUrl: m.url, coverAlt: p.coverAlt || m.alt })} />
              {p.coverUrl && <button type="button" onClick={() => patch({ coverUrl: "" })} className="btn btn-ghost !min-h-10">Remove</button>}
            </div>
            <div>
              <Label htmlFor="p-alt" help="Describe the image for screen readers and search engines.">Alt text</Label>
              <input id="p-alt" className="field" value={p.coverAlt} onChange={(e) => patch({ coverAlt: e.target.value })} />
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="Descriptions">
        <div>
          <Label htmlFor="p-sum" help="Shown on project cards.">Card summary</Label>
          <textarea id="p-sum" className="field" rows={3} value={p.summary} onChange={(e) => patch({ summary: e.target.value })} />
        </div>
        <div>
          <Label htmlFor="p-intro" help="Large introduction at the top of the case study.">Case study introduction</Label>
          <textarea id="p-intro" className="field" rows={3} value={p.intro} onChange={(e) => patch({ intro: e.target.value })} />
        </div>
        <div>
          <Label htmlFor="p-role" help="Describe your actual contribution.">My role</Label>
          <textarea id="p-role" className="field" rows={2} value={p.role} onChange={(e) => patch({ role: e.target.value })} />
        </div>
        <div>
          <Label htmlFor="p-over" help="Separate paragraphs with a blank line.">Project overview</Label>
          <textarea id="p-over" className="field" rows={8} value={p.overview} onChange={(e) => patch({ overview: e.target.value })} />
        </div>
      </Panel>

      <Panel title="Main features" description="Shown as a numbered grid on the case study.">
        {feats.arr.map((f, i) => (
          <div key={i} className="rounded-lg border border-line bg-paper/60 p-4">
            <div className="mb-3 flex items-center justify-between"><span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span><RowControls i={i} n={feats.arr.length} onMove={(d) => feats.move(i, d)} onRemove={() => feats.remove(i)} /></div>
            <input className="field mb-2" placeholder="Feature title" aria-label="Feature title" value={f.title} onChange={(e) => feats.set(i, { title: e.target.value })} />
            <textarea className="field" rows={2} placeholder="Short description" aria-label="Feature description" value={f.description} onChange={(e) => feats.set(i, { description: e.target.value })} />
          </div>
        ))}
        {feats.arr.length === 0 && <p className="text-sm text-muted">No features yet.</p>}
        <button type="button" onClick={feats.add} className="btn btn-ghost !min-h-10">+ Add feature</button>
      </Panel>

      <Panel title="Case study content blocks" description="Flexible sections: text, bullet list, or a full-width image. Add, reorder and remove as needed.">
        {secs.arr.map((s, i) => (
          <div key={i} className="rounded-lg border border-line bg-paper/60 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <select aria-label="Block type" className="field !w-auto" value={s.kind} onChange={(e) => secs.set(i, { kind: e.target.value as Section["kind"] })}>
                <option value="text">Text block</option>
                <option value="list">Bullet list</option>
                <option value="image">Image block</option>
              </select>
              <RowControls i={i} n={secs.arr.length} onMove={(d) => secs.move(i, d)} onRemove={() => secs.remove(i)} />
            </div>
            <input className="field mb-2" placeholder={s.kind === "image" ? "Label (optional)" : "Section heading, e.g. Technical implementation"} aria-label="Heading" value={s.heading} onChange={(e) => secs.set(i, { heading: e.target.value })} />
            {s.kind !== "list" && (
              <textarea className="field" rows={s.kind === "image" ? 2 : 5} placeholder={s.kind === "image" ? "Caption (optional)" : "Text. Separate paragraphs with a blank line."} aria-label="Body" value={s.body} onChange={(e) => secs.set(i, { body: e.target.value })} />
            )}
            {s.kind === "list" && (
              <>
                <textarea className="field" rows={5} placeholder="One bullet per line" aria-label="List items" value={s.items} onChange={(e) => secs.set(i, { items: e.target.value })} />
                <p className="mt-1 text-xs text-muted">One bullet per line.</p>
              </>
            )}
            {s.kind === "image" && (
              <div className="mt-3 flex flex-wrap items-start gap-4">
                {s.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.imageUrl} alt={s.imageAlt} className="h-24 w-40 rounded-md border border-line object-cover object-top" />
                )}
                <div className="min-w-[200px] flex-1 space-y-2">
                  <MediaPicker images={images} label={s.imageUrl ? "Change image" : "Choose image"} onPick={(m) => secs.set(i, { imageUrl: m.url, imageAlt: s.imageAlt || m.alt })} />
                  <input className="field" placeholder="Alt text" aria-label="Image alt text" value={s.imageAlt} onChange={(e) => secs.set(i, { imageAlt: e.target.value })} />
                </div>
              </div>
            )}
          </div>
        ))}
        {secs.arr.length === 0 && <p className="text-sm text-muted">No content blocks yet.</p>}
        <button type="button" onClick={secs.add} className="btn btn-ghost !min-h-10">+ Add content block</button>
      </Panel>

      <Panel title="Screenshot gallery" description="Additional screenshots shown at the bottom of the case study.">
        <div className="grid gap-4 sm:grid-cols-2">
          {gal.arr.map((g, i) => (
            <div key={i} className="rounded-lg border border-line bg-paper/60 p-3">
              {g.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={g.url} alt={g.alt} className="mb-3 aspect-[16/10] w-full rounded-md border border-line object-cover object-top" />
              )}
              <input className="field mb-2" placeholder="Alt text" aria-label="Alt text" value={g.alt} onChange={(e) => gal.set(i, { alt: e.target.value })} />
              <input className="field mb-3" placeholder="Caption (optional)" aria-label="Caption" value={g.caption} onChange={(e) => gal.set(i, { caption: e.target.value })} />
              <RowControls i={i} n={gal.arr.length} onMove={(d) => gal.move(i, d)} onRemove={() => gal.remove(i)} />
            </div>
          ))}
        </div>
        {gal.arr.length === 0 && <p className="text-sm text-muted">No gallery images yet.</p>}
        <MediaPicker images={images} label="+ Add screenshot" onPick={(m) => patch({ gallery: [...p.gallery, { url: m.url, alt: m.alt, caption: "" }] })} />
      </Panel>
    </div>
  );
}

export function ProjectEditor({ initial, images }: { initial: ProjectDraft; images: MediaItem[] }) {
  const router = useRouter();
  return (
    <AdminForm
      action={saveProject}
      submitLabel={initial.id ? "Save project" : "Create project"}
      onSuccess={(r) => { if (!initial.id && r.id) router.replace(`/admin/projects/${r.id}`); else router.refresh(); }}
    >
      <Editor initial={initial} images={images} />
    </AdminForm>
  );
}
