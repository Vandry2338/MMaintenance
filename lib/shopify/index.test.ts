import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("lib/shopify with fixtures", () => {
  it("lists only products tagged service", async () => {
    vi.stubEnv("SHOPIFY_USE_FIXTURES", "1");
    vi.stubEnv("SHOPIFY_STORE_DOMAIN", "test-store.myshopify.com");
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const { listServices } = await import("./index");
    const services = await listServices();
    const handles = services.map((s) => s.handle);
    expect(handles.slice(0, 3)).toEqual([
      "geyser-valve-replacement",
      "plug-point-repair",
      "gate-motor-service",
    ]);
    expect(handles).not.toContain("home-care-membership");
    expect(handles).not.toContain("homeowner-workshop");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns null for a membership product or an odd handle", async () => {
    vi.stubEnv("SHOPIFY_USE_FIXTURES", "1");
    const { getService } = await import("./index");
    expect(await getService("home-care-membership")).toBeNull();
    expect(await getService("../../etc")).toBeNull();
    expect(await getService("missing")).toBeNull();
  });

  it("refuses fixtures when a real store is configured", async () => {
    vi.stubEnv("SHOPIFY_USE_FIXTURES", "1");
    vi.stubEnv("SHOPIFY_STORE_DOMAIN", "real-store.myshopify.com");
    const { listServices } = await import("./index");
    await expect(listServices()).rejects.toThrow(/real store domain/);
  });
});
