import type { Metadata } from "next";
import { TermsDocument } from "@/components/site/terms-document";
import { privacyNotice } from "@/content/terms";

export const metadata: Metadata = { title: privacyNotice.title, description: privacyNotice.intro };

export default function PrivacyPage() {
  return <TermsDocument label="Privacy" doc={privacyNotice} />;
}
