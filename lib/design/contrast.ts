/** WCAG 2 contrast helpers, used to prove text on glass stays readable (DESIGN.md section 4). */
export type RGB = { r: number; g: number; b: number };
export type RGBA = RGB & { a: number };

export function hex(value: string): RGB {
  const v = value.replace("#", "");
  const full = v.length === 3 ? [...v].map((c) => c + c).join("") : v;
  const n = Number.parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** The colour seen when a translucent layer sits on an opaque background. */
export function composite(top: RGBA, bottom: RGB): RGB {
  return {
    r: top.r * top.a + bottom.r * (1 - top.a),
    g: top.g * top.a + bottom.g * (1 - top.a),
    b: top.b * top.a + bottom.b * (1 - top.a),
  };
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance({ r, g, b }: RGB): number {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(a: RGB, b: RGB): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Worst contrast of text on a glass layer over anything from pure black to pure white. */
export function worstContrastOnGlass(text: RGB, glass: RGBA): number {
  const overBlack = composite(glass, { r: 0, g: 0, b: 0 });
  const overWhite = composite(glass, { r: 255, g: 255, b: 255 });
  return Math.min(contrast(text, overBlack), contrast(text, overWhite));
}
