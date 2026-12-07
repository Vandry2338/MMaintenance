# Product Unboxing Pattern — Full Implementation

## Reference Site: duyucare.dops.agency

### Verified Tech Stack (confirmed via source inspection)
- **Framework:** Next.js (Pages Router, SSG)
- **Animation:** GSAP + ScrollTrigger + ScrollSmoother (bundled in webpack chunks)
- **Scroll:** pin-spacer elements confirmed in DOM
- **3D:** No Three.js — uses 2D image layers with GSAP transforms
- **Video:** Preloader video (WebM/MP4), hero section video
- **Hosting:** Cloudflare

### How Duyu Care's Bottle Opening Works

The bottle is NOT a 3D model. It's layered 2D images animated with GSAP:

1. **Bottle body** — Static PNG, stays grounded at center
2. **Cap/lid** — Separate PNG, animated upward with `y` and slight `rotation`
3. **Capsules/pills** — Individual PNGs, each animated with unique `y`, `x`, `rotation` values
4. **Mist/glow** — CSS gradient or semi-transparent PNG, fades in with `opacity`
5. **Text** — Fades in last with `opacity` and `y` translate

All driven by ONE GSAP timeline with `scrollTrigger: { pin: true, scrub: 1 }`.

### Complete Component Template

```tsx
"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Ingredient {
  src: string;
  label: string;
  floatX: number;  // final X offset from center
  floatY: number;  // final Y offset (negative = up)
  rotation: number;
  scale: number;
}

interface Props {
  bottleSrc: string;
  capSrc: string;
  ingredients: Ingredient[];
  revealText: string;
  bgColor?: string;
}

export default function ProductUnboxing({
  bottleSrc,
  capSrc,
  ingredients,
  revealText,
  bgColor = "#000000",
}: Props) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=300%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
        },
      });

      // Phase 1: Cap lifts off (scroll 0% → 25%)
      tl.to(".unbox-cap", {
        y: -250,
        rotation: -20,
        ease: "power2.out",
        duration: 1,
      });

      // Phase 2: Glow/mist appears (scroll 20% → 35%)
      tl.to(
        ".unbox-mist",
        {
          opacity: 1,
          scale: 1.8,
          duration: 0.6,
        },
        "-=0.3"
      );

      // Phase 3: Ingredients float up (scroll 30% → 75%)
      tl.to(".unbox-ingredient", {
        y: (i: number, el: Element) => el.getAttribute("data-float-y") || -200,
        x: (i: number, el: Element) => el.getAttribute("data-float-x") || 0,
        rotation: (i: number, el: Element) => el.getAttribute("data-float-rot") || 0,
        scale: (i: number, el: Element) => el.getAttribute("data-float-scale") || 1,
        opacity: 1,
        stagger: 0.08,
        duration: 2,
        ease: "power1.out",
      });

      // Phase 4: Labels appear next to ingredients (scroll 65% → 85%)
      tl.to(".unbox-label", {
        opacity: 1,
        y: 0,
        stagger: 0.05,
        duration: 1,
      });

      // Phase 5: Main reveal text (scroll 85% → 100%)
      tl.to(".unbox-reveal-text", {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.8,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden"
      style={{ backgroundColor: bgColor }}
    >
      {/* Mist/glow layer */}
      <div className="unbox-mist absolute inset-0 opacity-0 scale-100 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-gradient-radial from-amber-500/20 via-amber-500/5 to-transparent blur-3xl" />
      </div>

      {/* Bottle body (stays in place) */}
      <img
        src={bottleSrc}
        alt="Product"
        className="absolute bottom-[20%] left-1/2 -translate-x-1/2 w-auto h-[50vh] object-contain z-10"
      />

      {/* Cap (floats up) */}
      <img
        src={capSrc}
        alt="Cap"
        className="unbox-cap absolute bottom-[58%] left-1/2 -translate-x-1/2 w-auto h-[12vh] object-contain z-20"
      />

      {/* Floating ingredients */}
      {ingredients.map((item, i) => (
        <div
          key={i}
          className="unbox-ingredient absolute bottom-[45%] left-1/2 -translate-x-1/2 opacity-0 z-30"
          data-float-x={item.floatX}
          data-float-y={item.floatY}
          data-float-rot={item.rotation}
          data-float-scale={item.scale}
        >
          <img src={item.src} alt={item.label} className="w-16 h-16 object-contain" />
          <span className="unbox-label absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-cream/80 whitespace-nowrap opacity-0 translate-y-2">
            {item.label}
          </span>
        </div>
      ))}

      {/* Reveal text */}
      <h2 className="unbox-reveal-text absolute bottom-[8%] left-1/2 -translate-x-1/2 text-4xl md:text-6xl font-serif text-cream opacity-0 translate-y-8 scale-95 z-40">
        {revealText}
      </h2>
    </section>
  );
}
```

### Usage

```tsx
<ProductUnboxing
  bottleSrc="/images/bottle-body.png"
  capSrc="/images/bottle-cap.png"
  ingredients={[
    { src: "/images/ginger.png", label: "Ginger", floatX: -180, floatY: -280, rotation: -12, scale: 1.2 },
    { src: "/images/lemon.png", label: "Lemon", floatX: 150, floatY: -220, rotation: 8, scale: 1 },
    { src: "/images/honeybush.png", label: "Honeybush", floatX: -80, floatY: -350, rotation: -5, scale: 0.9 },
    { src: "/images/electrolytes.png", label: "Electrolytes", floatX: 200, floatY: -300, rotation: 15, scale: 1.1 },
    { src: "/images/magnesium.png", label: "Magnesium", floatX: -220, floatY: -180, rotation: -20, scale: 0.8 },
  ]}
  revealText="Everything Inside."
  bgColor="#0a0a0a"
/>
```

### Image Preparation

For the unboxing to work, you need SEPARATE transparent PNGs:

1. **Bottle body** — Product with cap area empty/transparent at top
2. **Cap** — Just the cap/lid, transparent background, positioned to align with bottle
3. **Each ingredient** — Individual transparent PNGs (ginger root, lemon slice, etc.)
4. **Optional: mist texture** — Semi-transparent smoke/mist PNG

Use Higgsfield or image generation to create these as separate assets. Prompt each individually on pure black or transparent background.
