import Link from "next/link";
import { requireRole } from "@/lib/auth/require-role";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../sign-in/actions";

export const dynamic = "force-dynamic";

export default async function ContractorLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireRole("contractor", "/contractor");
  const supabase = await createClient();
  const { data: c } =
    viewer.contractorId && supabase
      ? await supabase
          .from("contractors")
          .select("company_name")
          .eq("id", viewer.contractorId)
          .maybeSingle()
      : { data: null };
  return (
    <div data-app className="min-h-dvh bg-bg pb-24 text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <div>
            <p className="font-display text-[17px] font-extrabold tracking-[-0.02em]">My work</p>
            <p className="text-sm text-ink-muted">{(c?.company_name as string) ?? viewer.email}</p>
          </div>
          <form action={signOut}>
            <button type="submit" className="text-sm underline underline-offset-4">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <div className="mx-auto max-w-xl px-4 py-5">{children}</div>
      <nav
        aria-label="Contractor"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-2">
          <li>
            <Link href="/contractor" className="flex h-16 items-center justify-center font-medium">
              Jobs
            </Link>
          </li>
          <li>
            <Link
              href="/contractor/earnings"
              className="flex h-16 items-center justify-center font-medium"
            >
              Earnings
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
