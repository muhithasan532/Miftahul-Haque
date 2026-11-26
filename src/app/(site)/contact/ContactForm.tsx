"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { submitInquiry, type InquiryState } from "./actions";

type FormLabels = {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
  optional: string;
  selectProjectType: string;
  selectBudget: string;
  messagePlaceholder: string;
  sending: string;
  successEyebrow: string;
  honeypot: string;
};

function Submit({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
      {pending ? pendingLabel : label}
    </button>
  );
}

function Field({ label, error, optional, optionalLabel, children, htmlFor }: { label: string; error?: string; optional?: boolean; optionalLabel: string; children: React.ReactNode; htmlFor: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 flex items-baseline justify-between text-sm font-medium">
        {label}
        {optional && <span className="font-mono text-[0.68rem] font-normal uppercase tracking-wider text-muted">{optionalLabel}</span>}
      </label>
      {children}
      {error && <p id={`${htmlFor}-error`} role="alert" className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function ContactForm({ projectTypes, budgets, submitLabel, successMessage, labels }: { projectTypes: string[]; budgets: string[]; submitLabel: string; successMessage: string; labels: FormLabels }) {
  const [state, action] = useActionState<InquiryState, FormData>(submitInquiry, { status: "idle" });
  const started = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (started.current) started.current.value = String(Date.now());
  }, []);
  const v = state.values ?? {};
  const e = state.errors ?? {};

  if (state.status === "success") {
    return (
      <div role="status" className="border border-line bg-surface p-8 md:p-10">
        <p className="eyebrow mb-4 !text-accent">{labels.successEyebrow}</p>
        <p className="text-xl leading-relaxed">{state.message || successMessage}</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-6" noValidate={false}>
      {state.status === "error" && state.message && (
        <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.message}</p>
      )}
      <input ref={started} type="hidden" name="started" defaultValue="" />
      {/* Honeypot: hidden from people and assistive technology */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>{labels.honeypot}<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={labels.name} htmlFor="name" error={e.name} optionalLabel={labels.optional}>
          <input id="name" name="name" required minLength={2} maxLength={120} autoComplete="name" defaultValue={v.name} aria-invalid={!!e.name} className="field" />
        </Field>
        <Field label={labels.email} htmlFor="email" error={e.email} optionalLabel={labels.optional}>
          <input id="email" name="email" type="email" required maxLength={255} autoComplete="email" defaultValue={v.email} aria-invalid={!!e.email} className="field" />
        </Field>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={labels.projectType} htmlFor="projectType" error={e.projectType} optionalLabel={labels.optional}>
          <select id="projectType" name="projectType" required defaultValue={v.projectType ?? ""} className="field">
            <option value="" disabled>{labels.selectProjectType}</option>
            {projectTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
        <Field label={labels.budget} htmlFor="budget" optional optionalLabel={labels.optional}>
          <select id="budget" name="budget" defaultValue={v.budget ?? ""} className="field">
            <option value="">{labels.selectBudget}</option>
            {budgets.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
      </div>
      <Field label={labels.message} htmlFor="message" error={e.message} optionalLabel={labels.optional}>
        <textarea id="message" name="message" required minLength={20} maxLength={5000} rows={7} defaultValue={v.message} aria-invalid={!!e.message} placeholder={labels.messagePlaceholder} className="field" />
      </Field>
      <Submit label={submitLabel} pendingLabel={labels.sending} />
    </form>
  );
}
