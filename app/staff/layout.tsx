import { requireRole } from "@/lib/auth/require-role";
import { signOut } from "../sign-in/actions";

export const dynamic = "force-dynamic";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireRole("staff", "/staff");
  return (
    <div data-app className="min-h-dvh bg-bg text-ink">
      <header className="flex items-center justify-between border-b border-line bg-surface px-6 py-3">
        <span>Staff console</span>
        <form action={signOut}>
          <span className="mr-3 text-sm">{viewer.email}</span>
          <button type="submit" className="underline">
            Sign out
          </button>
        </form>
      </header>
      {children}
    </div>
  );
}
