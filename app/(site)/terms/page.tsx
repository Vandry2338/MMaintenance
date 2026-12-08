import type { Metadata } from "next";
import { TermsDocument } from "@/components/site/terms-document";
import { customerTerms } from "@/content/terms";

export const metadata: Metadata = { title: customerTerms.title, description: customerTerms.intro };

export default function TermsPage() {
  return <TermsDocument label="Terms" doc={customerTerms} />;
}
