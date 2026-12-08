import { notFound } from "next/navigation";
import { HomeRecord } from "@/components/app/home-record";
import { loadHomeRecord } from "@/lib/jobs/home-record";
import { createAdminClient } from "@/lib/supabase/admin";

type Props = { params: Promise<{ token: string }> };
export const metadata = { title: "Your home record" };

export default async function CustomerHomePage({ params }: Props) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(token)) notFound();
  const admin = createAdminClient();
  const r = await loadHomeRecord(admin, admin, { token }, true);
  if (!r) notFound();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="t-label text-ink-muted">Home record</p>
        <h1 className="t-h2 mt-1">
          {r.home.customer_name ? `${r.home.customer_name}'s home` : "Your home"}
        </h1>
        <p className="mt-2 text-ink-muted">
          Every job on your home, with photos and guarantee dates. Keep this link private.
        </p>
      </div>
      <HomeRecord home={r.home} jobs={r.jobs} photos={r.photos} />
    </div>
  );
}
