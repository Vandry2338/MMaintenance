# Smooth Scroll Setup

## Option A: Lenis (Recommended — Free, Lightweight)

```tsx
// components/SmoothScroll.tsx
"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    // Connect Lenis to GSAP ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove((time) => lenis.raf(time * 1000));
    };
  }, []);

  return <div id="smooth-wrapper">{children}</div>;
}
```

## Option B: GSAP ScrollSmoother (public npm package, GSAP 3.13+; current license terms apply)

```tsx
// components/SmoothScroll.tsx
"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const smoother = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 1.5,
      effects: true, // enables data-speed and data-lag attributes
    });

    return () => smoother.kill();
  }, []);

  return (
    <div id="smooth-wrapper">
      <div id="smooth-content">{children}</div>
    </div>
  );
}
```

## Layout Integration

```tsx
// app/layout.tsx
import SmoothScroll from "@/components/SmoothScroll";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
```

## Parallax with data-speed

When using ScrollSmoother with `effects: true`:

```html
<img data-speed="0.5" src="/bg.jpg" />   <!-- Moves at half scroll speed (parallax) -->
<h1 data-speed="1.2">Title</h1>          <!-- Moves slightly faster than scroll -->
<div data-lag="0.5">Content</div>         <!-- Follows scroll with 0.5s delay -->
```
