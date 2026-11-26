"use server";

import { and, eq, gt, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { clientIp, hashValue } from "@/lib/auth";
import { getContent } from "@/lib/data";

export type InquiryState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<"name" | "email" | "projectType" | "budget" | "message", string>>;
  values?: Record<string, string>;
};

type InquiryInput = { name: string; email: string; projectType: string; budget: string; message: string };

function schemaFor(c: Record<string, string>) {
  return z.object({
    name: z.string().trim().min(2, c["contactpage.error_name"]).max(120),
    email: z.string().trim().email(c["contactpage.error_email"]).max(255),
    projectType: z.string().trim().min(1, c["contactpage.error_project_type"]).max(80),
    budget: z.string().trim().max(80).optional().default(""),
    message: z.string().trim().min(20, c["contactpage.error_message"]).max(5000),
  });
}

async function notify(data: InquiryInput) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_NOTIFY_EMAIL;
  if (!key || !to) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
        to: [to],
        reply_to: data.email,
        subject: `New project inquiry from ${data.name}`,
        text: `${data.name} <${data.email}>\nType: ${data.projectType}\nBudget: ${data.budget || "—"}\n\n${data.message}`,
      }),
    });
  } catch {
    /* Notification is best effort; the message is already stored. */
  }
}

export async function submitInquiry(_prev: InquiryState, formData: FormData): Promise<InquiryState> {
  const c = await getContent();
  const raw = Object.fromEntries(
    ["name", "email", "projectType", "budget", "message"].map((k) => [k, String(formData.get(k) ?? "")]),
  );

  // Honeypot: bots fill the hidden field. Pretend success without storing.
  if (String(formData.get("website") ?? "") !== "") return { status: "success" };

  // Time trap: humans need more than 2 seconds to fill the form (the honeypot covers clients without a timestamp).
  const started = Number(formData.get("started") ?? 0);
  if (started > 0 && Date.now() - started < 2000) {
    return { status: "error", message: c["contactpage.error_too_fast"], values: raw };
  }

  const parsed = schemaFor(c).safeParse(raw);
  if (!parsed.success) {
    const errors: NonNullable<InquiryState["errors"]> = {};
    for (const issue of parsed.error.issues) {
      const k = issue.path[0] as keyof typeof errors;
      if (!errors[k]) errors[k] = issue.message;
    }
    return { status: "error", message: c["contactpage.error_fix_fields"], errors, values: raw };
  }

  // Rate limit: max 4 inquiries per IP per hour (stored hash, not the raw address).
  const ipHash = hashValue(`${await clientIp()}|${process.env.RATE_LIMIT_SALT ?? "mh"}`);
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contactMessages)
    .where(and(eq(contactMessages.ipHash, ipHash), gt(contactMessages.createdAt, new Date(Date.now() - 3600_000))));
  if (count >= 4) {
    return { status: "error", message: c["contactpage.error_rate_limit"], values: raw };
  }

  try {
    await db.insert(contactMessages).values({ ...parsed.data, ipHash });
  } catch {
    return { status: "error", message: c["contactpage.error_save_failed"], values: raw };
  }
  void notify(parsed.data);
  return { status: "success", message: c["contactpage.success_message"] };
}
