import { CinematicHero, type HeroBeat } from "@/components/cinematic-hero/CinematicHero";
import type { HeroMedia } from "@/components/cinematic-hero/hero-scroll";
import { Faq } from "@/components/iw/faq";
import { FinalCta } from "@/components/iw/final-cta";
import { Formats } from "@/components/iw/formats";
import { Pricing } from "@/components/iw/pricing";
import { Proof } from "@/components/iw/proof";
import { Repairs } from "@/components/iw/repairs";
import { Testimonials } from "@/components/iw/testimonials";
import { Variations } from "@/components/iw/variations";
import { whatsappHref } from "@/components/site/whatsapp";
import { heroFilm } from "@/content/site";
import manifest from "@/public/hero/manifest.json";

// Module scope keeps these stable, so the scroll controller is not rebuilt on every render.
const media: HeroMedia = {
  type: "frames",
  urls: Array.from({ length: manifest.count }, (_, i) => `/hero/frames/frame-${String(i).padStart(4, "0")}.webp`),
  cacheSize: 14,
  concurrency: 3,
};
const beats: readonly HeroBeat[] = heroFilm.beats;

/** Home page: the scroll-film hero, then the Imageworks sections with our content. */
export default function HomePage() {
  const wa = whatsappHref();
  return (
    <>
      <CinematicHero
        title={heroFilm.title}
        description={heroFilm.description}
        poster="/hero/poster.webp"
        media={media}
        beats={beats}
        primary={{ label: heroFilm.primary, href: wa ?? "/contact" }}
        secondary={{ label: heroFilm.secondary, href: "/services" }}
        ticks={heroFilm.ticks}
        skipTo="after-hero"
        focalPoint={{ x: 0.58, y: 0.5 }}
      />
      <div id="after-hero" tabIndex={-1} className="scroll-mt-24 outline-none">
        <Variations />
      </div>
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
