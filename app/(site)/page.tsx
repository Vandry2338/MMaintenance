import { Brief } from "@/components/iw/brief";
import { Faq } from "@/components/iw/faq";
import { FinalCta } from "@/components/iw/final-cta";
import { Formats } from "@/components/iw/formats";
import { Hero } from "@/components/iw/hero";
import { Pricing } from "@/components/iw/pricing";
import { Proof } from "@/components/iw/proof";
import { Repairs } from "@/components/iw/repairs";
import { Testimonials } from "@/components/iw/testimonials";
import { Variations } from "@/components/iw/variations";
import { whatsappHref } from "@/components/site/whatsapp";

/** Home page built from the React Bits Imageworks template, with our content and photographs. */
export default function HomePage() {
  const wa = whatsappHref();
  return (
    <>
      <Hero whatsapp={wa} />
      <Brief />
      <Variations />
      <Proof />
      <Repairs />
      <Formats />
      <Pricing />
      <Testimonials />
      <Faq />
      <FinalCta whatsapp={wa} />
    </>
  );
}
