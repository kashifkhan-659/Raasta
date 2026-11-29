import { loadFont } from "@remotion/google-fonts/DMSans";

// Same typeface and tokens as the Raasta app (src/app/globals.css).
export const { fontFamily } = loadFont("normal", { weights: ["400", "500", "700"], subsets: ["latin"] });

export const C = {
  bg: "#FBFAF7",
  surface: "#FFFFFF",
  ink: "#16202A",
  muted: "#5B6672",
  primary: "#0E5E55",
  primarySoft: "#E3F1EE",
  accent: "#F2B544",
  info: "#1E5AA8",
  success: "#1F7A3A",
  successBg: "#E6F4EA",
  infoBg: "#E8F0FB",
  warning: "#8A5A00",
  warningBg: "#FFF4D6",
  danger: "#B42318",
  line: "#D9DDE1",
  dark: "#0F1419",
} as const;

// Remotion's hosted sound effects (see the sfx guide); short and quiet so they support, not distract.
export const SFX = {
  whoosh: "https://remotion.media/whoosh.wav",
  click: "https://remotion.media/mouse-click.wav",
  ding: "https://remotion.media/ding.wav",
  switch: "https://remotion.media/switch.wav",
  pageTurn: "https://remotion.media/page-turn.wav",
  shutter: "https://remotion.media/shutter-modern.wav",
} as const;
