import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// Official logos/photos placed in public/assets/universities-official/<id>/ (docs/ui.md §6), with credits.json.
// Found at build time so the client never requests files that don't exist.
const OFFICIAL_DIR = path.join(process.cwd(), "public/assets/universities-official");
const IMG = /^(logo|photo)\.(png|jpe?g|svg|webp)$/i;
type Credit = { origin: string; url: string; author: string | null; licence: string | null };

/** Width/height of a PNG from its IHDR chunk (logos are normalised to PNG). */
function pngAspect(file: string): number | undefined {
  const b = fs.readFileSync(file);
  if (b.length < 24 || b.readUInt32BE(0) !== 0x89504e47) return undefined;
  return b.readUInt32BE(16) / b.readUInt32BE(20);
}

function officialAssets() {
  const map: Record<string, { logo?: string; logoAspect?: number; photo?: string; photoCredit?: Credit }> = {};
  if (!fs.existsSync(OFFICIAL_DIR)) return map;
  const creditsFile = path.join(OFFICIAL_DIR, "credits.json");
  const credits: Record<string, { photo?: Credit }> = fs.existsSync(creditsFile) ? JSON.parse(fs.readFileSync(creditsFile, "utf8")) : {};
  for (const id of fs.readdirSync(OFFICIAL_DIR)) {
    const dir = path.join(OFFICIAL_DIR, id);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir)) {
      const m = f.match(IMG);
      if (!m) continue;
      const entry = (map[id] ??= {});
      const url = `/assets/universities-official/${id}/${f}`;
      if (m[1].toLowerCase() === "logo") {
        entry.logo = url;
        entry.logoAspect = pngAspect(path.join(dir, f));
      } else {
        entry.photo = url;
        entry.photoCredit = credits[id]?.photo;
      }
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
