# Design direction

This file is the source of truth for how the platform looks and moves. Agents must not edit it; propose changes in the pull request description. Where a design skill disagrees with this file, this file wins.

## 1. The feel in one sentence

> **Update, 8 December 2026.** On the home page, the living hero and the pinned four-step story are now one **scroll film** (`components/site/home/film.tsx`). Scene 0 is the hook and must sell before any scroll: the dawn-kitchen photo, "Never chase a contractor again.", the WhatsApp and Book buttons, and three trust ticks. Then four fast cuts, each with one word ("One message.", "Cleared.", "Fixed.", "Done.") and a real HTML card over the photo: a WhatsApp chat, the checks list, the before-and-after note and the job card with Sign off. Text never goes into generated images or video. Each scene takes a short silent clip later (`ASSETS.md`).


Cinematic, tactile and calm: a dark, film-lit public website that tells the story as you scroll, with Apple-style liquid glass floating over it, carried into a light, fast and easy app for customers, contractors and staff.

### Signature moments

These six moments are what people should remember. Build them well before adding anything else.

1. **Living hero.** A silent, slow video loop of a tradesperson's hands at work under a single warm lamp. The headline sits in the dark side of the frame. On scroll, the video darkens and scales back as the headline lifts away.
2. **Headline reveal.** Large Archivo headlines reveal line by line through a soft mask, as if lit from below, never letter by letter.
3. **The four-step story.** "How it works" pins and plays four film-lit photographs in turn: report on WhatsApp, cleared at the gate, the work, the finished home. A thin progress rail and a liquid-glass caption card move with it.
4. **Bento grid of promises.** Five cards of different sizes (gate-ready, pay when it's done, guaranteed, home record, one WhatsApp), each with one small looping detail: a pulse, a tick drawing itself, a counter.
5. **Stacked membership cards.** The three membership plans stack and fan out as they scroll into view, like cards laid on a table.
6. **Liquid-glass dock.** On phones, a floating glass bar at the bottom with "Book a service" and "WhatsApp us", always one thumb away.

## 2. Reference

The owner's own site, [promiseinpractice.com](https://promiseinpractice.com), is the starting point. What was measured on it on 8 December 2026:

| Element | On promiseinpractice.com |
| --- | --- |
| Display type | Archivo, weight 800, tight tracking (about -2%), large sizes |
| Body type | Outfit |
| Small labels | IBM Plex Mono, 12px, uppercase, wide tracking (0.12em), for section markers like "05 / THE PAYOFF" |
| Page background | Warm light grey `#F5F5F4` |
| Text | Near-black `#1A1C1E`; secondary grey `#66686D` |
| Dark sections | `#111315` with full-bleed, low-key photography |
| Accent | Blue `#2563EB`, used sparingly for links and actions |
| Borders | Hairline, `rgba(26,28,30,0.13)` |
| Corners | 8px small, 16 to 18px cards, fully round pills |
| Shadows | Long and soft, low opacity, for example `0 24px 60px -36px rgba(26,28,30,0.18)` |
| Glass | Dark round controls with an 8px backdrop blur and a faint white border |
| Hero | Full-bleed dark photograph, headline left-aligned, two quiet text links underneath |
| Navigation | Slim top bar, logo left, plain text links |

Use this as the system, not as a copy. The home care brand gets its own name, logo, accent colour and photographs.

## 3. Tokens

Define these once as CSS variables and Tailwind theme values. No component may use a raw colour, size or shadow that is not a token.

### Colour

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#F5F5F4` | Page background |
| `--surface` | `#FFFFFF` | Cards, forms |
| `--surface-warm` | `#F0EEE8` | Alternate sections |
| `--ink` | `#1A1C1E` | Main text |
| `--ink-muted` | `#66686D` | Secondary text |
| `--night` | `#111315` | Dark sections, hero |
| `--line` | `rgba(26,28,30,0.13)` | Borders and dividers |
| `--accent` | `#0F6E5A` (proposed, see section 10) | Primary buttons, links, focus rings |
| `--accent-ink` | `#FFFFFF` | Text on accent |
| `--good` | `#1B7A48` | Ready, paid, signed off |
| `--warn` | `#B45309` | Expiring soon, waiting |
| `--bad` | `#B3261E` | Blocked, expired, disputed |

Status colours (`--good`, `--warn`, `--bad`) are for status only, never decoration. Every status also has a word or icon, never colour alone.

Dark mode: the app follows the device setting with an equivalent dark palette defined from the same tokens. The public website's dark sections are fixed by design.

### Type

| Token | Face | Size, desktop / phone | Weight | Line height | Tracking |
| --- | --- | --- | --- | --- | --- |
| Display | Archivo | 72px / 44px | 800 | 1.0 | -0.02em |
| H1 | Archivo | 48px / 34px | 800 | 1.05 | -0.02em |
| H2 | Archivo | 36px / 28px | 800 | 1.1 | -0.015em |
| H3 | Archivo | 20px | 700 | 1.25 | -0.01em |
| Body | Outfit | 17px / 16px | 400 | 1.6 | 0 |
| Small | Outfit | 14px | 400 | 1.5 | 0 |
| Label | IBM Plex Mono | 12px | 500 | 1.4 | 0.12em, uppercase |
| Numbers | Outfit with tabular figures | as context | 500 | | |

Load fonts with `next/font` (self-hosted, no layout shift). Body text lines stay under 70 characters.

**Mono labels are a signature, used sparingly:** one per section on the public website, for a real sequence or a real category. Not in the app, except job references (`HC-1042`) and amounts in tables.

### Space, shape, depth

- Spacing on a 4px grid. Public-website sections are generous: 120px apart on desktop, 72px on phone.
- Radius: `--r-sm` 8px (inputs, small buttons), `--r-md` 16px (cards), `--r-lg` 24px (large panels and images), `--r-pill` 999px (pills, round controls).
- Shadows: `--shadow-sm` `0 12px 32px -24px rgba(26,28,30,0.12)`, `--shadow-lg` `0 24px 60px -36px rgba(26,28,30,0.18)`. No other shadows.
- Icons: Lucide, 1.5px stroke, 20px default. No emoji in the interface.

## 4. Liquid glass

Glass is for things that float over photography or moving content. Nowhere else. The current Apple-style look is not flat frosted glass but "liquid" glass: thicker, brighter at the edges, with a soft highlight that catches the light.

- **Where:** the floating navigation pill, the phone dock, captions over the story photographs, controls over the hero video, and modal sheets.
- **Shape:** fully rounded pills and 24px-radius panels. The desktop navigation is a floating pill 16px from the top, not a full-width bar.
- **Light glass:** background `rgba(255,255,255,0.55)`, `backdrop-filter: blur(24px) saturate(180%)`, border `1px solid rgba(255,255,255,0.6)`, inner highlight `inset 0 1px 0 rgba(255,255,255,0.8)`, edge glow `inset 0 0 0 1px rgba(255,255,255,0.15)`, `--shadow-sm`.
- **Dark glass:** background `rgba(17,19,21,0.5)`, the same blur, border `1px solid rgba(255,255,255,0.10)`, inner highlight `inset 0 1px 0 rgba(255,255,255,0.14)`.
- **Specular highlight:** a faint radial gradient (white at 18% opacity) in the top third of each glass element, which shifts a few pixels with the pointer on desktop. Off on touch devices and with reduced motion.
- **Refraction:** do not fake lens distortion with SVG filters in version 1; they are slow on phones. The highlight and blur carry the effect.
- **Readability first:** text on glass must meet WCAG AA contrast (4.5:1) against the darkest and lightest part of what can sit behind it. If it cannot, darken or lighten the glass until it does.
- **Fallback:** where `backdrop-filter` is not supported, use a solid `--surface` or `--night` at 95% opacity.
- **Never** glass on forms, tables, job cards, the contractor app or the staff console. Those are solid surfaces.

## 5. Motion

Motion explains and rewards; it never delays. If an animation does not help someone understand what is happening, remove it.

### Public website: Apple-style scroll storytelling

- **Tools:** GSAP with ScrollTrigger, and Lenis for smooth scrolling, on public pages only. One smooth-scroll controller for the whole site. No Three.js, no 3D, no WebGL, no ScrollSmoother in version 1.
- **Hero:** the video loop plays muted, inline and without controls, with the hero photograph as its poster. Headline lines reveal through a mask (each line slides up 100% inside an overflow-hidden wrapper, 0.9s, staggered 0.08s). Over the first screen of scroll the video scales from 1.0 to 0.92 with its corners rounding to 24px, darkens by 30%, and the headline lifts 60px and fades. This "page lifting off the hero" is the main moment.
- **Four-step story:** "How it works" pins for at most 3 screen heights. Each step crossfades its photograph with a slow scale from 1.08 to 1.0 (a Ken Burns drift). The step's caption sits in a dark liquid-glass card bottom-left; a progress rail on the right fills step by step.
- **Bento grid:** cards rise 32px and fade in with a 0.06s stagger. Each card's small detail loops only while the card is on screen.
- **Stacked membership cards:** the three cards start stacked and fan out to their row positions as the section scrolls through the middle of the screen.
- **Big type moments:** one full-width statement between sections (for example "Pay when it's done.") whose words brighten from 20% to 100% opacity one by one as it scrolls past.
- **Section reveals:** everything else fades and rises 24px as it enters, once only, 0.6s.
- **Image parallax:** large images move at 0.9 times scroll speed at most. Subtle, never seasick.
- **Grain:** a very faint film-grain overlay (3% opacity, static, one tiling image) on dark sections only, to match the photography.
- **Navigation:** the floating glass pill hides on scroll down and returns on scroll up. The active section is marked with a small dot.
- **Buttons:** primary buttons have a gentle magnetic pull toward the pointer (6px at most) on desktop and a light sheen that crosses them on hover.
- **Page changes:** use the browser's View Transitions API for a soft crossfade between pages, with no effect where it is unsupported.

### App screens: quiet and quick

- CSS transitions only, 150 to 250ms, ease-out. No scroll effects, no parallax, no smooth-scroll library.
- Buttons press to 0.98 scale. Cards lift 2px with `--shadow-sm` on hover (desktop only).
- Status changes animate the pill colour and give a short confirmation ("Job accepted").
- Sheets slide up from the bottom on phones, fade in on desktop.
- Loading uses skeleton shapes in `--line`, never spinners over whole pages.

### Easing and timing tokens

- `--ease-out`: `cubic-bezier(0.22, 1, 0.36, 1)` for entrances.
- `--ease-in-out`: `cubic-bezier(0.65, 0, 0.35, 1)` for movement.
- Durations: 150ms (press), 250ms (app transitions), 600ms (reveals), 800ms (hero).

### Motion rules

- **Reduced motion:** when the device asks for reduced motion, turn off smooth scrolling, pinning, parallax and count-ups. Content appears in its final state. Test this.
- **No content hidden waiting for animation:** if JavaScript fails, everything is visible and readable.
- **Clean up:** every GSAP animation is created inside a GSAP context in a React effect and reverted on unmount. The Lenis loop is added to the GSAP ticker with a named function and removed with that same function.
- **Only animate `transform` and `opacity`.** Never width, height, top or left.
- **Performance:** no long tasks over 50ms from animation on a mid-range phone. Pinned sections are tested on a real phone.

## 6. Photography and video

- **Look:** film-lit and documentary. A single warm practical light, deep charcoal shadows, hands and details rather than faces, a hint of deep green, fine grain. Local cues: Highveld light and modern Midstream homes — white plaster, charcoal metal or flat roofs, stone features, black aluminium frames, oak and light tiles. Never show estate entrances, boom gates or guardhouses (a home's own driveway gate motor is fine), older Tuscan homes, high walls or thatch.
- **Launch set:** thirty assets were generated (launch set plus one per service line) and are listed in `ASSETS.md` with their file names and where each is used. Agents use those files and no others.
- **Rules for generated images:** they set the mood; they are never presented as real customers, real contractors, real jobs or real homes. No generated faces. No captions that imply a real person or place. Replace them with real photographs from a shoot of the launch contractors as soon as possible, starting with the hero.
- **Never** stock photos, and never generate new images in code or during a task.
- **Video:** the hero loop is MP4 (H.264) and WebM, 1280px wide, under 2.5 MB, muted, with the hero photograph as poster. On phones on a slow connection or with data saving on, show the poster only.
- **Delivery:** images through `next/image` in AVIF or WebP, sized to the layout, with the hero preloaded and everything else lazy-loaded. Every image has written alt text.

## 7. Words

- Plain, warm, short. The voice of a capable neighbour, not a tech company.
- Lead with the promise: one WhatsApp, a gate-ready contractor, pay when it is done, guaranteed.
- Never claim speed, prices, guarantees, ratings or endorsements that the owner has not written in the content file.
- Do not lead with AI.

## 8. Screen by screen

| Area | Treatment |
| --- | --- |
| Public website | Full design system: dark photo hero, scroll story, glass navigation, generous space, mono section labels |
| Services pages | Light, product-like: service name in Archivo, price large with tabular figures, what is included as a short list, one Book button |
| Customer job page and home record | Calm and reassuring: a clear status line at the top, a simple timeline, large photos, one main action. Solid surfaces |
| Contractor app | Built for a phone in one hand, outdoors: 48px minimum touch targets, high contrast, large status, the next action always at the bottom of the screen, works on a slow connection |
| Staff console | Dense and efficient: tables and boards, small type, status pills, keyboard friendly. No decoration |

## 9. Components

Use [shadcn/ui](https://ui.shadcn.com) (open source, built on Radix) for app components: buttons, inputs, dialogs, sheets, tables, tabs, dropdowns, toasts. Restyle them with the tokens above. Do not install a second component library.

Every component has default, hover, focus, active, disabled and loading states. Focus rings are 2px `--accent` with a 2px offset and are never removed.

## 10. Decisions for the owner

- [ ] **Brand name and logo.** Until then, use the working name "Estate Home Care" in a plain Archivo wordmark.
- [ ] **Accent colour.** Proposed `#0F6E5A`, a deep green that suggests home, garden and safety, and keeps this brand distinct from promiseinpractice.com's blue. Change the token to switch.
- [ ] **Photographs.** The launch set in `ASSETS.md` is generated. Book a half-day shoot with two or three of the launch contractors in real Midstream homes to replace it, starting with the hero.
- [ ] **Home page copy**, approved before the public website task.

## 11. Quality bar

A design task is done only when, in addition to the checks in `AGENTS.md`:

- Pages are checked at 375px, 768px and 1440px wide, with screenshots attached to the pull request.
- Colour contrast meets WCAG AA everywhere, including on glass.
- Keyboard navigation reaches every action, in order, with a visible focus ring.
- Reduced motion has been switched on and the page still works and reads correctly.
- Lighthouse on the home page, phone profile: Performance 90 or more, Accessibility 100.
- The `web-design-guidelines` skill has been run on the changed files and its findings fixed or explained.
