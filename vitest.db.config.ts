import { defineConfig } from "vitest/config";

// Database tests need a running database: see scripts/e2e.sh.
export default defineConfig({
  test: {
    environment: "node",
    include: ["db/**/*.db.test.ts"],
    fileParallelism: false,
  },
});
