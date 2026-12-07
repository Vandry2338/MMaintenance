import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Role } from "@/lib/auth/access";
import { supabasePublicEnv } from "./env";

/** Supabase client for server components and actions, acting as the signed-in user (RLS applies). */
export async function createClient() {
  const env = supabasePublicEnv();
  if (!env) return null;
  const cookieStore = await cookies();
  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          for (const { name, value, options } of toSet) cookieStore.set(name, value, options);
        } catch {
          // Called from a server component, where cookies are read-only; middleware refreshes them.
        }
      },
    },
  });
}

export type Viewer = {
  userId: string;
  email: string | null;
  role: Role | null;
  contractorId: string | null;
};

/** The signed-in user and their role from `profiles`, or null when signed out or Supabase is unreachable. */
export async function getViewer(): Promise<Viewer | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, contractor_id")
      .eq("user_id", data.user.id)
      .maybeSingle();
    return {
      userId: data.user.id,
      email: data.user.email ?? null,
      role: (profile?.role as Role | undefined) ?? null,
      contractorId: (profile?.contractor_id as string | null | undefined) ?? null,
    };
  } catch {
    return null;
  }
}
