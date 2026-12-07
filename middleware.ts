import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Only the signed-in areas and sign-in itself need the session.
  matcher: ["/staff/:path*", "/contractor/:path*", "/sign-in"],
};
