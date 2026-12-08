import { notFound } from "next/navigation";
import { HomeRecord } from "@/components/app/home-record";
import { BackLink, Dl, Panel } from "@/components/app/ui";
import { loadHomeRecord } from "@/lib/jobs/home-record";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ id: string }> };

export default async function StaffHomePage({ params }: Props) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  if (!supabase) notFound();
  const r = await loadHomeRecord(supabase, createAdminClient(), { id });
  if (!r) notFound();
  return (
    <main className="flex flex-col gap-6">
      <BackLink href="/staff/homes">All homes</BackLink>
      <h1 className="t-h2">{r.home.customer_name ?? "Home"}</h1>
      <Panel title="Contact">
        <Dl
          items={[
            ["Phone", r.home.customer_phone],
            ["Email", r.home.customer_email],
            [
              "Customer's home link",
              <a
                key="l"
                href={`/home/${r.home.home_token}`}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4"
              >
                Open the home record
              </a>,
            ],
          ]}
        />
      </Panel>
      <HomeRecord home={r.home} jobs={r.jobs} photos={r.photos} />
    </main>
  );
}
