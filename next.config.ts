import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// Official logos/photos the owner reviewed and placed in public/assets/universities-official/<id>/
// (docs/ui.md §6). Found at build time so the client never requests files that don't exist.
const OFFICIAL_DIR = path.join(process.cwd(), "public/assets/universities-official");
const IMG = /^(logo|photo)\.(png|jpe?g|svg|webp)$/i;
function officialAssets() {
  const map: Record<string, { logo?: string; photo?: string }> = {};
  if (!fs.existsSync(OFFICIAL_DIR)) return map;
  for (const id of fs.readdirSync(OFFICIAL_DIR)) {
    const dir = path.join(OFFICIAL_DIR, id);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir)) {
      const m = f.match(IMG);
      if (m) (map[id] ??= {})[m[1].toLowerCase() as "logo" | "photo"] = `/assets/universities-official/${id}/${f}`;
    }
  }
  return map;
}

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_UNI_ASSETS: JSON.stringify(officialAssets()) },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
