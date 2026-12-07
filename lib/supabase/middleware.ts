import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { decideAccess, requiredRole, type Role } from "@/lib/auth/access";
import { supabasePublicEnv } from "./env";

/** Refreshes the session cookie and enforces the role rules before a protected page renders. */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;
  const env = supabasePublicEnv();

  let signedIn = false;
  let role: Role | null = null;

  if (env) {
    const supabase = createServerClient(env.url, env.anonKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet) => {
          for (const { name, value } of toSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of toSet) response.cookies.set(name, value, options);
        },
      },
    });
    try {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        signedIn = true;
        if (requiredRole(pathname) !== null) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("user_id", data.user.id)
            .maybeSingle();
          role = (profile?.role as Role | undefined) ?? null;
        }
      }
    } catch {
      // Supabase unreachable: treat as signed out, which keeps protected pages closed.
    }
  }

  const decision = decideAccess(pathname, role, signedIn);
  if (decision.kind === "sign-in") {
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.search = `?next=${encodeURIComponent(decision.next)}`;
    return NextResponse.redirect(url);
  }
  if (decision.kind === "forbidden") {
    const url = request.nextUrl.clone();
    url.pathname = "/forbidden";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return response;
}
