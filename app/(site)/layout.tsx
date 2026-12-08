import { Footer } from "@/components/iw/footer";
import { Nav } from "@/components/iw/nav";
import { IwProviders } from "@/components/iw/providers";
import { SiteMotion } from "@/components/site/site-motion";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <IwProviders>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:bg-surface focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      {/* Without JavaScript, reveal animations never run: show their content as it is. */}
      <noscript>
        <style>{`[style*="opacity"]{opacity:1!important;transform:none!important}.js-only{display:none!important}`}</style>
      </noscript>
      <Nav />
      <main id="main">{children}</main>
      <Footer />
      <SiteMotion />
    </IwProviders>
  );
}
