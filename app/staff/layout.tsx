import Link from "next/link";
import { requireRole } from "@/lib/auth/require-role";
import { signOut } from "../sign-in/actions";
import { StaffNav } from "./staff-nav";

export const dynamic = "force-dynamic";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireRole("staff", "/staff");
  return (
    <div data-app className="min-h-dvh bg-bg text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 md:px-6">
          <Link
            href="/staff"
            className="font-display text-[17px] font-extrabold tracking-[-0.02em]"
          >
            Estate Home Care{" "}
            <span className="font-sans text-sm font-medium text-ink-muted">Staff</span>
          </Link>
          <StaffNav />
          <form action={signOut} className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-ink-muted sm:inline">{viewer.email}</span>
            <button type="submit" className="underline underline-offset-4">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">{children}</div>
    </div>
  );
}
