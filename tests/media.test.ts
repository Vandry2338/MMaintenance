import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const dir = join(process.cwd(), "public", "media", "__test__");

beforeAll(() => {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "a.jpg"), "x");
  writeFileSync(join(dir, "b.png"), "x");
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("resolveMedia", () => {
  it("finds a compressed .jpg copy of a .png name", async () => {
    const { resolveMedia } = await import("@/components/site/media");
    expect(resolveMedia("__test__/a.png")).toBe("__test__/a.jpg");
    expect(resolveMedia("__test__/b.png")).toBe("__test__/b.png");
    expect(resolveMedia("__test__/missing.png")).toBeNull();
  });
});
