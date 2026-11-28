import { defineConfig } from "vitest/config";
import fs from "node:fs";
import path from "node:path";

// Windows: a lowercase drive letter in cwd (d:\ vs D:\) loads vitest twice. Use the true path casing.
const root = fs.realpathSync.native(import.meta.dirname);

export default defineConfig({
  root,
  resolve: {
    alias: {
      "@data": path.join(root, "data"),
      "@": path.join(root, "src"),
    },
  },
  test: { include: ["src/**/*.test.ts", "tests/**/*.test.ts"] },
});
