import type { Metadata } from "next";
import { QuoteForm } from "./quote-form";

export const metadata: Metadata = { title: "Project quotes" };

/** Staff: payment links for quoted projects, a deposit to book and the balance before the end. */
export default function QuotesPage() {
  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="t-h2">Project quotes</h1>
        <p className="mt-2 max-w-2xl text-ink-muted">
          When a resident accepts a quote, create a deposit link to book the work and a balance link
          to pay before the final day on site. Nothing is ever paid after the work.
        </p>
      </div>
      <QuoteForm />
    </main>
  );
}
