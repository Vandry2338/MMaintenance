import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// DESIGN.md section 3: no component may use a raw colour. Tokens live in app/globals.css only.
const ROOTS = ["app", "components"];
const RAW_COLOUR = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(tsx|ts|jsx|js)$/.test(name) ? [path] : [];
  });
}

describe("components use tokens, not raw colours", () => {
  const all = ROOTS.flatMap((r) => files(join(process.cwd(), r)));
  it("finds component files to check", () => {
    expect(all.length).toBeGreaterThan(5);
  });
  for (const file of all) {
    it(file.replace(process.cwd() + "/", ""), () => {
      const offending = readFileSync(file, "utf8")
        .split("\n")
        .map((line, i) => ({ line: i + 1, text: line }))
        .filter(({ text }) => RAW_COLOUR.test(text));
      expect(offending).toEqual([]);
    });
  }
});
