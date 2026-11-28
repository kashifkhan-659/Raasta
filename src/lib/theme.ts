// Per-university tint for the header strip and badge ring only (docs/ui.md §3).
// Hues match the monogram badges in public/assets/universities/. Not the universities' real colours.
const HUES = {
  teal: { soft: "#E3F1EE", ink: "#0E5E55" },
  blue: { soft: "#E6EEF8", ink: "#1E5AA8" },
  green: { soft: "#E5F3E8", ink: "#1F7A3A" },
  amber: { soft: "#FCF1DA", ink: "#8A5A00" },
  red: { soft: "#FBE9E7", ink: "#B42318" },
  plum: { soft: "#F3E8F4", ink: "#6B2E78" },
} as const;

const UNI_HUE: Record<string, keyof typeof HUES> = {
  nust: "teal",
  ned: "teal",
  qau: "teal",
  fast: "blue",
  air: "blue",
  lums: "blue",
  comsats: "green",
  bahria: "green",
  "mbbs-bds": "green",
  giki: "amber",
  iba: "amber",
  umt: "amber",
  pieas: "red",
  itu: "red",
  pu: "plum",
  "uet-lahore": "plum",
};

export const uniTint = (id: string) => HUES[UNI_HUE[id] ?? "teal"];

export type PhotoCredit = { origin: string; url: string; author: string | null; licence: string | null };
type Official = { logo?: string; logoAspect?: number; photo?: string; photoCredit?: PhotoCredit };

// These universities only publish a white logo (made for their dark headers): show it on a dark tile, never recoloured.
const DARK_LOGO = new Set(["umt", "uet-lahore"]);
export const logoOnDark = (id: string) => DARK_LOGO.has(id);
let official: Record<string, Official> | null = null;
/** Official logo/photo paths found at build time (next.config.ts). Empty until the owner adds files. */
export function officialAsset(id: string): Official {
  if (!official) {
    try {
      official = JSON.parse(process.env.NEXT_PUBLIC_UNI_ASSETS || "{}") as Record<string, Official>;
    } catch {
      official = {};
    }
  }
  return official[id] ?? {};
}
