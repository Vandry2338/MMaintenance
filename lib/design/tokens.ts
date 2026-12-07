import { readFileSync } from "node:fs";
import { join } from "node:path";

/** Reads the light-mode token values from app/globals.css, so tests check what actually ships. */
export function readRootTokens(
  cssPath = join(process.cwd(), "app/globals.css"),
): Record<string, string> {
  const css = readFileSync(cssPath, "utf8");
  const root = css.match(/:root\s*{([\s\S]*?)\n}/);
  if (!root?.[1]) throw new Error("No :root block in globals.css");
  const tokens: Record<string, string> = {};
  for (const m of root[1].matchAll(/--([\w-]+):\s*([^;]+);/g)) tokens[m[1]!] = m[2]!.trim();
  return tokens;
}

export function parseRgba(value: string): { r: number; g: number; b: number; a: number } {
  const m = value.match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/);
  if (!m) throw new Error(`Not an rgba value: ${value}`);
  return {
    r: Number(m[1]),
    g: Number(m[2]),
    b: Number(m[3]),
    a: m[4] === undefined ? 1 : Number(m[4]),
  };
}
