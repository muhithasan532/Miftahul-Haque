"use server";

import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { adminExists, clientIp, createSession, destroySession, hashPassword, rateLimit, verifyPassword } from "@/lib/auth";

export type AuthState = { error?: string } | null;

// Valid dummy hash so unknown emails cost the same time as known ones.
const DUMMY_HASH = "scrypt$00000000000000000000000000000000$" + "0".repeat(128);

export async function login(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const ip = await clientIp();
  if (!rateLimit(`login:${ip}`, 10, 15 * 60_000) || !rateLimit(`login-email:${email}`, 6, 15 * 60_000)) {
    return { error: "Too many attempts. Please wait a few minutes and try again." };
  }
  if (!email || !password) return { error: "Enter your email and password." };

  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return { error: "Incorrect email or password." };

  await createSession(user.id);
  redirect("/admin");
}

const setupSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(10, "Use at least 10 characters.").max(200),
});

/** First-run bootstrap. Works only while no administrator exists. */
export async function setupAdmin(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const ip = await clientIp();
  if (!rateLimit(`setup:${ip}`, 10, 15 * 60_000)) return { error: "Too many attempts. Please wait and try again." };

  const requiredToken = process.env.ADMIN_SETUP_TOKEN;
  if (requiredToken && String(fd.get("token") ?? "") !== requiredToken) return { error: "The setup token is incorrect." };

  if (String(fd.get("password") ?? "") !== String(fd.get("confirm") ?? "")) return { error: "The passwords do not match." };
  const parsed = setupSchema.safeParse({ name: fd.get("name"), email: fd.get("email"), password: fd.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const passwordHash = await hashPassword(parsed.data.password);
  const userId = await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(884413)`);
    const existing = await tx.select({ id: adminUsers.id }).from(adminUsers).limit(1);
    if (existing.length) return null;
    const [row] = await tx.insert(adminUsers).values({ email: parsed.data.email, name: parsed.data.name, passwordHash }).returning({ id: adminUsers.id });
    return row.id;
  });
  if (userId === null) return { error: "An administrator already exists. Sign in instead." };

  await createSession(userId);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function setupAvailable() {
  return !(await adminExists());
}
