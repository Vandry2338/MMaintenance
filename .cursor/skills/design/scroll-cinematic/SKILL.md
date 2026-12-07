---
name: scroll-cinematic
description: Build immersive, scroll-driven cinematic websites with 3D product reveals, anti-gravity unboxing effects, and pinned scroll animations. Use when building premium product landing pages, bottle/shoe/device reveal sequences, Awwwards-style scroll storytelling, or cloning the design style of award-winning immersive websites like duyucare.dops.agency or phantom.land. Supports product unboxing animations, floating ingredient reveals, 3D sphere galleries, and scroll-pinned cinematic sections.
---

# Scroll-Cinematic Skill

Build premium, scroll-driven cinematic websites with immersive 3D product reveals and anti-gravity effects.

## When to Use

- Building a scroll-animated product landing page (bottle, shoe, device, drink)
- Creating an "unboxing" effect where a product opens and benefits/ingredients float out
- Cloning the style of an award-winning immersive website from a screenshot or URL
- Building a 3D sphere gallery (phantom.land style)
- Creating pinned scroll sections with crossfade image sequences
- Any site that should feel like a cinematic experience, not a static page

## Tech Stack

| Library | Version | Purpose |
|---------|---------|---------|
| Next.js | 14+ | Framework (SSG for performance) |
| GSAP | 3.13+ | Core animation engine |
| ScrollTrigger | 3.13+ | Scroll-driven animation triggers |
| ScrollSmoother | 3.13+ | Smooth scroll with velocity-based easing |
| SplitText | 3.13+ | Character/word/line text animation |
| Three.js | 0.160+ | 3D scenes (sphere gallery, product rotation) |
| Lenis | 1.0+ | Smooth scroll alternative (lighter) |

## Installation

```bash
npx create-next-app@latest project-name --typescript --tailwind
cd project-name
npm install gsap @gsap/react three @react-three/fiber @react-three/drei lenis
```

GSAP 3.13+ includes ScrollSmoother and SplitText in the public npm package; the old Club/private-registry install is obsolete. Install from public npm and follow the current GSAP license terms:
```bash
npm install gsap @gsap/react
```

Official installation reference (checked 8 December 2026): https://gsap.com/docs/v3/Installation/

## Core Architecture

```
src/
├── app/
│   ├── page.tsx          # Main scroll container
│   └── layout.tsx        # Smooth scroll wrapper
├── components/
│   ├── SmoothScroll.tsx  # Lenis or ScrollSmoother wrapper
│   ├── HeroSection.tsx   # Product hero with pinned animation
│   ├── RevealSection.tsx # Product opening / unboxing
│   ├── BenefitsFloat.tsx # Anti-gravity floating elements
│   ├── SphereGallery.tsx # 3D sphere of cards (if needed)
│   └── TextReveal.tsx    # Cinematic text animations
├── hooks/
│   └── useScrollAnimation.ts
└── public/
    ├── images/           # Product frames, ingredients, splashes
    └── videos/           # Ambient loops, preloader
```

## Pattern 1: Product Unboxing (Bottle/Container Opening)

Reference: duyucare.dops.agency — Next.js + GSAP ScrollTrigger + ScrollSmoother

Pin a section and animate a product container opening with ingredients floating out.

### Timeline Structure

```
Scroll 0-30%:   Cap lifts off bottle (y: -200, rotation: -15)
Scroll 30-40%:  Mist/glow layer fades in (opacity: 0→1, scale: 1→1.5)
Scroll 40-80%:  Ingredients float up with stagger (y: random, x: spread, opacity: 0→1)
Scroll 80-100%: Text reveals ("Everything Inside.")
```

### Key Code

```tsx
const tl = gsap.timeline({
  scrollTrigger: {
    trigger: sectionRef.current,
    start: "top top",
    end: "+=300%",    // 3x viewport height of scroll distance
    pin: true,        // Lock section in place
    scrub: 1,         // Tie to scroll position (1s smoothing)
  },
});

// Cap lifts
tl.to(capRef.current, { y: -200, rotation: -15, duration: 1 });

// Ingredients float with stagger
tl.to(".ingredient", {
  y: (i) => -150 - i * 80,
  x: (i) => (i % 2 === 0 ? -100 : 100) * (i * 0.5),
  opacity: 1,
  stagger: 0.1,
  duration: 2,
});
```

### Rules

1. Pin the section — `pin: true` locks viewport while scroll drives animation
2. Scrub — `scrub: 1` ties progress to scroll (1 = 1s smoothing)
3. Stagger ingredients — Each at different heights/angles for organic feel
4. Layer depth — bg mist → bottle → cap → ingredients → text (z-index)
5. End state — All visible, text readable = the "hero shot"

## Pattern 2: 3D Sphere Gallery

Reference: phantom.land — Three.js + WebGL + custom shaders

Navigable 3D sphere of rectangular cards using fibonacci spiral distribution.

### Key Code

```tsx
// Fibonacci spiral distribution on sphere
const positions = items.map((_, i) => {
  const phi = Math.acos(1 - (2 * (i + 0.5)) / items.length);
  const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
  const radius = 5;
  return new THREE.Vector3(
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta),
    radius * Math.cos(phi)
  );
});

// Each card faces center
<mesh position={positions[i]}>
  <planeGeometry args={[1.6, 0.9]} />
  <meshBasicMaterial map={videoTexture} transparent />
</mesh>
```

### Rules

1. Fibonacci spiral — Even spacing on sphere surface
2. Cards face center — `lookAt(0,0,0)` keeps text readable
3. Inertia drag — Velocity decays with friction (multiply by 0.98 each frame)
4. Video textures — `THREE.VideoTexture` for live looping video in each card
5. Dark background — Pure black, no ambient light, cards self-illuminate

## Pattern 3: Product Rotation on Scroll

Reference: PRISM shoe — Image sequence driven by scroll position

### Key Code

```tsx
const obj = { frame: 0 };
gsap.to(obj, {
  frame: frameCount - 1,
  snap: "frame",
  ease: "none",
  scrollTrigger: {
    trigger: canvasRef.current,
    start: "top top",
    end: "+=500%",
    pin: true,
    scrub: 0.5,
  },
  onUpdate: () => {
    // Draw current frame to canvas
    ctx.drawImage(images[Math.round(obj.frame)], 0, 0, width, height);
  },
});
```

Generate 12-60 frames at evenly spaced rotation angles.

## Pattern 4: Cloning a Reference Site

When given a screenshot or URL of an award-winning site:

### Step 1: Analyze

- Layout structure (full-screen sections? split? overlapping?)
- Animation type (scroll-pinned? parallax? 3D? crossfade?)
- Color palette (extract dominant colors)
- Typography (serif/sans, size hierarchy, animation)
- Interaction model (scroll? click? drag? hover?)

### Step 2: Map to Pattern

| Reference Style | Pattern |
|----------------|---------|
| Product opens/reveals on scroll | Pattern 1 (Unboxing) |
| 3D sphere/globe of cards | Pattern 2 (Sphere) |
| Product rotates on scroll | Pattern 3 (Rotation) |
| Full-screen pinned crossfade | Pinned Timeline |
| Text reveals word-by-word | SplitText + ScrollTrigger |
| Parallax layers | GSAP with data-speed attributes |

### Step 3: Build with Client Brand

Replace reference colors/content with client brand. Never copy content or assets.

## Image Generation Prompts (Higgsfield MCP)

### For Unboxing Frames

```
Frame 1: "Commercial product photography, [product], sealed, centered, pure black background, dramatic rim lighting, 8K"
Frame 2: "Same [product], cap floating 3 inches above, golden mist rising, anti-gravity, same angle"
Frame 3: "[Ingredients] floating in anti-gravity above open [product], scattered heights, black background"
```

### For Rotation Frames

```
"[Product] at [X] degree angle, pure black background, studio lighting, consistent scale, 8K"
```

### For Sphere Tile Videos

```
"Locked camera, slow ambient motion, [scene], dark premium aesthetic, 16:9, 6 seconds, seamless loop"
```

## Performance

1. Lazy load — Only load frames near viewport
2. WebP format — 60-80% smaller than PNG
3. Preload critical — First and last frame of each sequence
4. GPU acceleration — `will-change: transform` on animated elements
5. Mobile fallback — Static hero + swipe gallery (no scroll sequences)
6. Respect `prefers-reduced-motion` — Disable animations if set

## Quick Start Prompt Template

```
Build a scroll-cinematic website for [BRAND].
Product: [describe]
Style reference: [screenshot/URL]
Colors: [palette]
Sections:
1. Hero — [product] centered, dramatic lighting
2. Scroll-pinned [unboxing/rotation] section
3. Benefits with floating elements
4. [Additional]
Use GSAP ScrollTrigger. Pin each major section. Scrub all animations.
Generate images with Higgsfield MCP for [specific visuals].
```
