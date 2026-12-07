"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { safeNextPath, type Role } from "@/lib/auth/access";
import { createClient } from "@/lib/supabase/server";

const SignInSchema = z.object({
  email: z.string().trim().email().max(320),
  password: z.string().min(1).max(200),
  next: z.string().max(500).optional(),
});

export type SignInState = { error: string | null };

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const parsed = SignInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });
  if (!parsed.success) return { error: "Enter your email address and password." };

  const supabase = await createClient();
  if (!supabase) return { error: "Sign-in is not available right now." };

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  // One message for every failure, so the form does not reveal which emails exist.
  if (error || !data.user) return { error: "That email and password did not match." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("user_id", data.user.id)
    .maybeSingle();
  const role = (profile?.role as Role | undefined) ?? null;
  redirect(safeNextPath(parsed.data.next, role));
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase?.auth.signOut();
  redirect("/sign-in");
}
