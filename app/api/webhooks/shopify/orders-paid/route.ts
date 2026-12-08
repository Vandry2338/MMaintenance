import { NextResponse } from "next/server";
import { getProductInfo } from "@/lib/shopify/admin";
import { handleOrderPaid } from "@/lib/shopify/handle-order-paid";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Shopify retries on any non-2xx answer, so errors after the signature check return 500
// and the database function makes the retry safe.
export async function POST(request: Request) {
  const rawBody = await request.text();
  try {
    const result = await handleOrderPaid(rawBody, request.headers.get("x-shopify-hmac-sha256"), {
      secret: process.env.SHOPIFY_WEBHOOK_SECRET,
      getProductInfo,
      processOrder: async (order) => {
        const { data, error } = await createAdminClient().rpc("process_paid_order", {
          p_order: order,
        });
        if (error) throw new Error(`process_paid_order failed: ${error.message}`);
        return data;
      },
      log: (message, detail) => console.error(message, detail),
    });
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error("orders/paid webhook failed", error);
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}
