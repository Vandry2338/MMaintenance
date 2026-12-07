import { describe, expect, it } from "vitest";
import { contrast, hex, worstContrastOnGlass } from "./contrast";
import { parseRgba, readRootTokens } from "./tokens";

const t = readRootTokens();

describe("contrast helpers", () => {
  it("match known WCAG values", () => {
    expect(contrast(hex("#000"), hex("#fff"))).toBeCloseTo(21, 5);
    expect(contrast(hex("#777"), hex("#fff"))).toBeCloseTo(4.48, 2);
  });
});

// DESIGN.md section 4: text on glass meets AA (4.5:1) against the darkest and lightest backdrop.
describe("text on glass meets WCAG AA in the worst case", () => {
  const cases = [
    { name: "ink on light glass", text: hex(t.ink!), glass: parseRgba(t["glass-light-bg"]!) },
    {
      name: "night ink on dark glass",
      text: hex(t["night-ink"]!),
      glass: parseRgba(t["glass-dark-bg"]!),
    },
  ];
  for (const c of cases) {
    it(c.name, () => {
      const ratio = worstContrastOnGlass(c.text, c.glass);
      console.info(`${c.name}: ${ratio.toFixed(2)}:1`);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  }
});

describe("solid text pairs meet WCAG AA", () => {
  const pairs: Array<[string, string, string]> = [
    ["ink on bg", t.ink!, t.bg!],
    ["muted on bg", t["ink-muted"]!, t.bg!],
    ["muted on surface", t["ink-muted"]!, t.surface!],
    ["muted on warm surface", t["ink-muted"]!, t["surface-warm"]!],
    ["accent ink on accent", t["accent-ink"]!, t.accent!],
    ["accent on surface", t.accent!, t.surface!],
    ["good on surface", t.good!, t.surface!],
    ["warn on surface", t.warn!, t.surface!],
    ["bad on surface", t.bad!, t.surface!],
    ["night ink on night", t["night-ink"]!, t.night!],
  ];
  for (const [name, fg, bg] of pairs) {
    it(name, () => {
      const ratio = contrast(hex(fg), hex(bg));
      console.info(`${name}: ${ratio.toFixed(2)}:1`);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  }
});
