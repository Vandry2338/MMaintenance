export type Role = "staff" | "contractor";

export type AccessDecision =
  { kind: "allow" } | { kind: "sign-in"; next: string } | { kind: "forbidden" };

/** Which role a path needs, or null for public paths. */
export function requiredRole(pathname: string): Role | null {
  if (pathname === "/staff" || pathname.startsWith("/staff/")) return "staff";
  if (pathname === "/contractor" || pathname.startsWith("/contractor/")) return "contractor";
  return null;
}

/** Decides whether a request may continue. Pure, so it is unit tested; middleware and layouts both use it. */
export function decideAccess(
  pathname: string,
  role: Role | null,
  signedIn: boolean,
): AccessDecision {
  const needed = requiredRole(pathname);
  if (needed === null) return { kind: "allow" };
  if (!signedIn) return { kind: "sign-in", next: pathname };
  if (role !== needed) return { kind: "forbidden" };
  return { kind: "allow" };
}

/** Where to send someone after sign-in. Only same-site paths are allowed, to stop open redirects. */
export function safeNextPath(next: string | null | undefined, role: Role | null): string {
  const home = role === "staff" ? "/staff" : role === "contractor" ? "/contractor" : "/";
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return home;
  if (/[\u0000-\u001f]/.test(next)) return home;
  const needed = requiredRole(next);
  if (needed !== null && needed !== role) return home;
  return next;
}
