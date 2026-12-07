# Cloning a Reference Site's Design Style

## Process

This is NOT about copying code. It's about analyzing design patterns and rebuilding with different content.

### Step 1: Capture the Reference

Accept one of:
- A screenshot of the site
- A URL to visit and analyze
- A video showing the scroll behavior

### Step 2: Extract Design DNA

Analyze and document:

| Element | What to Extract |
|---------|----------------|
| **Layout** | Full-screen sections? Grid? Overlapping? Asymmetric? |
| **Scroll behavior** | Pinned sections? Parallax? Horizontal scroll? Snap? |
| **Animation timing** | Fast/snappy or slow/smooth? Easing curves? |
| **Color palette** | Background, text, accent colors (extract hex values) |
| **Typography** | Serif/sans? Weight? Size hierarchy? Letter-spacing? |
| **Spacing** | Dense or airy? Padding ratios? |
| **Interaction** | Hover effects? Cursor changes? Sound? |
| **Mood** | Luxury? Playful? Minimal? Editorial? |

### Step 3: Map to Implementation

| Visual Pattern | Implementation |
|---------------|---------------|
| Section fills viewport and locks | `ScrollTrigger: { pin: true }` |
| Elements move at different speeds | Parallax with `data-speed` |
| Text appears word by word | `SplitText` + staggered reveal |
| Image crossfades on scroll | Opacity timeline with `scrub` |
| Product rotates | Image sequence on canvas |
| 3D object in space | Three.js scene |
| Smooth page scroll | Lenis or ScrollSmoother |
| Horizontal scroll section | `ScrollTrigger` with `x` animation |
| Counter/number animation | `gsap.to` with `snap` |
| Cursor follows mouse | Custom cursor with `gsap.quickTo` |

### Step 4: Rebuild with Client Brand

Replace ALL content:
- Colors → client palette
- Images → AI-generated or client assets
- Text → client copy
- Logo → client logo
- Products → client products

### Example Prompt for Claude Code

```
I want to build a website inspired by [REFERENCE URL/SCREENSHOT].

Analyze its design patterns:
- How sections are structured
- What scroll animations are used
- The typography and color approach
- The interaction model

Then rebuild it for my brand:
- Brand: [NAME]
- Colors: [LIST]
- Product: [DESCRIPTION]
- Sections I need: [LIST]

Use Next.js + GSAP ScrollTrigger + Lenis.
Do NOT copy any content from the reference — only the design patterns.
Generate all product images with Higgsfield MCP.
```

### What NOT to Do

- Do NOT scrape and reuse their actual images
- Do NOT copy their text/copy
- Do NOT replicate their exact brand identity
- Do NOT use their proprietary fonts without license
- DO extract: layout patterns, animation techniques, scroll behaviors, spacing ratios
