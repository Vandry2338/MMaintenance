import { requireRole } from "@/lib/auth/require-role";
import { signOut } from "../sign-in/actions";

export const dynamic = "force-dynamic";

export default async function ContractorLayout({ children }: { children: React.ReactNode }) {
  await requireRole("contractor", "/contractor");
  return (
    <div data-app className="min-h-dvh bg-bg text-ink">
      <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3">
        <span>My work</span>
        <form action={signOut}>
          <button type="submit" className="underline">
            Sign out
          </button>
        </form>
      </header>
      {children}
    </div>
  );
}
