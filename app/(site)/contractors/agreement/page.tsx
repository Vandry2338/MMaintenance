import type { Metadata } from "next";
import { TermsDocument } from "@/components/site/terms-document";
import { contractorAgreement } from "@/content/terms";

export const metadata: Metadata = {
  title: contractorAgreement.title,
  description: contractorAgreement.intro,
};

export default function ContractorAgreementPage() {
  return <TermsDocument label="For contractors" doc={contractorAgreement} />;
}
