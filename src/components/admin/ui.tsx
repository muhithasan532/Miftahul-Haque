import type { ReactNode } from "react";
import type { ContentField } from "@/lib/content-registry";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Card({ title, description, children, className = "" }: { title?: string; description?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-line bg-surface p-5 md:p-6 ${className}`}>
      {title && <h2 className="text-lg font-semibold tracking-tight">{title}</h2>}
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className={title ? "mt-5" : ""}>{children}</div>
    </section>
  );
}

export function FieldRow({ label, help, htmlFor, children }: { label: string; help?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {help && <p className="mt-1 text-xs text-muted">{help}</p>}
    </div>
  );
}

/** Uncontrolled input for a registry field, to be placed inside an AdminForm. */
export function ContentInput({ field, value }: { field: ContentField; value: string }) {
  const id = `f-${field.key}`;
  return (
    <FieldRow label={field.label} help={field.help} htmlFor={id}>
      {field.type === "textarea" ? (
        <textarea id={id} name={field.key} defaultValue={value} rows={Math.min(12, Math.max(3, Math.ceil(value.length / 90) + (value.split("\n").length - 1)))} className="field" />
      ) : (
        <input id={id} name={field.key} type={field.type === "url" ? "text" : "text"} defaultValue={value} inputMode={field.type === "url" ? "url" : undefined} className="field" />
      )}
    </FieldRow>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-[#cfcec7] bg-surface/60 px-6 py-12 text-center">
      <p className="font-medium">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "green" | "blue" | "amber" | "red" }) {
  const tones = { neutral: "bg-black/5 text-[#3a3d44]", green: "bg-emerald-100 text-emerald-800", blue: "bg-blue-100 text-blue-800", amber: "bg-amber-100 text-amber-800", red: "bg-red-100 text-red-800" };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}
