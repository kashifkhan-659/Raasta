#!/usr/bin/env node
// Run on YOUR computer (needs internet): node scripts/fetch-uni-assets.mjs
// Downloads each university's own logo, icon and homepage banner image from its
// official website into public/assets/universities-official/<id>/ and writes a
// manifest with the source URL of every file. Zero dependencies (Node 18+).
//
// Then REVIEW the files by eye: pick the best logo and photo per university,
// delete the rest. Images belong to the universities; keep the credit footer.

import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public/assets/universities-official");
const UA = "Mozilla/5.0 (compatible; RaastaHackathonBot/1.0; student project)";
const BASE_OVERRIDE = process.env.RAASTA_BASE; // used only for local testing

// Main sites, taken from the domains in data/universities.json admissionsUrl.
const SITES = {
  nust: "https://nust.edu.pk",
  fast: "https://nu.edu.pk",
  giki: "https://giki.edu.pk",
  comsats: "https://comsats.edu.pk",
  "uet-lahore": "https://uet.edu.pk",
  pieas: "https://pieas.edu.pk",
  ned: "https://www.neduet.edu.pk",
  air: "https://au.edu.pk",
  umt: "https://umt.edu.pk",
  bahria: "https://bahria.edu.pk",
  pu: "https://pu.edu.pk",
  itu: "https://itu.edu.pk",
  qau: "https://qau.edu.pk",
  lums: "https://lums.edu.pk",
  iba: "https://iba.edu.pk",
};

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? (m[2] ?? m[3] ?? m[4]) : null;
};

export function findCandidates(html, base) {
  const abs = (u) => { try { return new URL(u, base).href; } catch { return null; } };
  const out = [];
  const add = (kind, u) => { const a = u && abs(u.trim()); if (a && !a.startsWith("data:") && !out.some((o) => o.url === a)) out.push({ kind, url: a }); };

  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = (attr(tag, "property") || attr(tag, "name") || "").toLowerCase();
    if (key === "og:image" || key === "twitter:image") add("banner", attr(tag, "content"));
  }
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    const rel = (attr(tag, "rel") || "").toLowerCase();
    if (rel.includes("icon")) add("icon", attr(tag, "href"));
  }
  for (const tag of (html.match(/<img\b[^>]*>/gi) ?? []).slice(0, 80)) {
    const hay = `${attr(tag, "src")} ${attr(tag, "alt")} ${attr(tag, "class")} ${attr(tag, "id")}`.toLowerCase();
    if (hay.includes("logo")) add("logo", attr(tag, "src") || attr(tag, "data-src"));
  }
  return out;
}

const extFrom = (url, type) => {
  const e = path.extname(new URL(url).pathname).toLowerCase();
  if ([".png", ".jpg", ".jpeg", ".svg", ".webp", ".ico", ".gif"].includes(e)) return e;
  if (type?.includes("svg")) return ".svg";
  if (type?.includes("png")) return ".png";
  if (type?.includes("webp")) return ".webp";
  if (type?.includes("jpeg")) return ".jpg";
  return ".bin";
};

async function get(url, asText) {
  const res = await fetch(url, { headers: { "user-agent": UA }, redirect: "follow", signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  if (asText) return { body: await res.text(), type: res.headers.get("content-type") };
  const buf = Buffer.from(await res.arrayBuffer());
  return { body: buf, type: res.headers.get("content-type") };
}

async function main() {
  const data = JSON.parse(await readFile(path.join(ROOT, "data/universities.json"), "utf8"));
  const names = Object.fromEntries(data.universities.map((u) => [u.id, u.fullName || u.name]));
  const manifest = {};

  for (const [id, site] of Object.entries(SITES)) {
    const home = BASE_OVERRIDE ? `${BASE_OVERRIDE}/${id}` : site;
    const dir = path.join(OUT, id);
    await mkdir(dir, { recursive: true });
    const entry = { site: home, files: [], errors: [],
      commonsSearch: `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent((names[id] || id) + " campus")}&ns6=1&ns0=1` };
    try {
      const { body: html } = await get(home, true);
      const counts = {};
      for (const c of findCandidates(html, home).slice(0, 10)) {
        try {
          const { body, type } = await get(c.url, false);
          if (body.length < 500 || body.length > 8_000_000) continue; // skip tiny pixels and huge files
          counts[c.kind] = (counts[c.kind] || 0) + 1;
          const file = `${c.kind}-${counts[c.kind]}${extFrom(c.url, type)}`;
          await writeFile(path.join(dir, file), body);
          entry.files.push({ file, kind: c.kind, source: c.url, bytes: body.length });
        } catch (e) { entry.errors.push(`${c.url}: ${e.message}`); }
      }
    } catch (e) { entry.errors.push(`homepage: ${e.message}`); }
    manifest[id] = entry;
    console.log(`${id.padEnd(11)} ${entry.files.length} files${entry.errors.length ? `, ${entry.errors.length} errors` : ""}`);
  }
  await writeFile(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(`\nDone. Review public/assets/universities-official/ and keep the best logo + photo per university.`);
}

// Works on Windows too (drive-letter case and backslashes differ between the two paths).
const same = (a, b) => path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
if (process.argv[1] && same(fileURLToPath(import.meta.url), process.argv[1])) main();
