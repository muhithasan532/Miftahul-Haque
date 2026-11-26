"use client";

import { useState } from "react";
import { useDirty } from "./AdminForm";

export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "lines" | "bool" | "readonly";
  placeholder?: string;
  help?: string;
};

type Item = Record<string, string | boolean | number>;

/**
 * Generic ordered list editor. State is serialised to a hidden JSON input so it
 * can be submitted with the surrounding AdminForm.
 */
export function RepeaterEditor({ name, initial, fields, titleField, fixed = false, addLabel = "Add item", blank }: {
  name: string;
  initial: Item[];
  fields: FieldDef[];
  titleField: string;
  fixed?: boolean;
  addLabel?: string;
  blank?: Item;
}) {
  const [items, setItems] = useState<Item[]>(initial);
  const { markDirty } = useDirty();

  const update = (next: Item[]) => {
    setItems(next);
    markDirty();
  };
  const set = (i: number, key: string, value: string | boolean) => update(items.map((it, n) => (n === i ? { ...it, [key]: value } : it)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    update(next);
  };
  const remove = (i: number) => {
    if (window.confirm("Remove this item? It is deleted when you save.")) update(items.filter((_, n) => n !== i));
  };

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(items)} />
      {items.length === 0 && <p className="rounded-lg border border-dashed border-[#cfcec7] p-6 text-center text-sm text-muted">Nothing here yet.</p>}
      <ol className="space-y-4">
        {items.map((it, i) => (
          <li key={i} className="rounded-lg border border-line bg-paper/60 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="min-w-0 truncate text-sm font-medium"><span className="mr-2 font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>{String(it[titleField] || "Untitled")}</p>
              {!fixed && (
                <div className="flex shrink-0 gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="h-9 w-9 rounded-md border border-line bg-white text-sm disabled:opacity-30">↑</button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down" className="h-9 w-9 rounded-md border border-line bg-white text-sm disabled:opacity-30">↓</button>
                  <button type="button" onClick={() => remove(i)} aria-label="Remove" className="h-9 w-9 rounded-md border border-red-200 bg-white text-sm text-red-600">✕</button>
                </div>
              )}
              {fixed && (
                <div className="flex shrink-0 gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="h-9 w-9 rounded-md border border-line bg-white text-sm disabled:opacity-30">↑</button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down" className="h-9 w-9 rounded-md border border-line bg-white text-sm disabled:opacity-30">↓</button>
                </div>
              )}
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {fields.map((f) => {
                const id = `${name}-${i}-${f.name}`;
                const wide = f.type === "textarea" || f.type === "lines";
                return (
                  <div key={f.name} className={wide ? "md:col-span-2" : ""}>
                    {f.type === "bool" ? (
                      <label className="flex items-center gap-2 pt-6 text-sm">
                        <input type="checkbox" checked={Boolean(it[f.name])} onChange={(e) => set(i, f.name, e.target.checked)} className="h-4 w-4 accent-[#4057E8]" />
                        {f.label}
                      </label>
                    ) : f.type === "readonly" ? (
                      <div><span className="mb-1.5 block text-xs font-medium text-muted">{f.label}</span><p className="font-mono text-sm">{String(it[f.name])}</p></div>
                    ) : (
                      <>
                        <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-muted">{f.label}</label>
                        {wide ? (
                          <textarea id={id} rows={f.type === "lines" ? 4 : 3} value={String(it[f.name] ?? "")} placeholder={f.placeholder} onChange={(e) => set(i, f.name, e.target.value)} className="field" />
                        ) : (
                          <input id={id} value={String(it[f.name] ?? "")} placeholder={f.placeholder} onChange={(e) => set(i, f.name, e.target.value)} className="field" />
                        )}
                        {f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
      {!fixed && blank && (
        <button type="button" onClick={() => update([...items, { ...blank }])} className="btn btn-ghost mt-4 !min-h-10">+ {addLabel}</button>
      )}
    </div>
  );
}
