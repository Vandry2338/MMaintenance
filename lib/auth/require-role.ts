import "server-only";
import { redirect } from "next/navigation";
import { getViewer, type Viewer } from "@/lib/supabase/server";
import { decideAccess, type Role } from "./access";

/** Second check in each protected layout, so a page is never served on the middleware alone. */
export async function requireRole(role: Role, pathname: string): Promise<Viewer> {
  const viewer = await getViewer();
  const decision = decideAccess(pathname, viewer?.role ?? null, viewer !== null);
  if (decision.kind === "sign-in") redirect(`/sign-in?next=${encodeURIComponent(decision.next)}`);
  if (decision.kind === "forbidden" || !viewer || viewer.role !== role) redirect("/forbidden");
  return viewer;
}
