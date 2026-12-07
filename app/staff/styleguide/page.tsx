import type { Metadata } from "next";
import { Styleguide } from "@/components/styleguide/styleguide";

export const metadata: Metadata = { title: "Style guide", robots: { index: false } };

export default function StyleguidePage() {
  return <Styleguide />;
}
