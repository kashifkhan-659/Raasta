import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import { Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SFX, fontFamily } from "./theme";

/** 0 → 1 spring that starts `delay` frames into the scene. */
export const useEnter = (delay = 0, damping = 200) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

/** Warm paper background with faint contour lines (the app's `contours` pattern). */
export const Paper = ({ dark = false }: { readonly dark?: boolean }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: dark ? C.dark : C.bg, overflow: "hidden" }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: dark ? 0.25 : 1 }}>
        {[180, 300, 420, 640, 760, 880].map((y, i) => (
          <path
            key={y}
            d={`M-40 ${y} C 400 ${y - 120}, 760 ${y + 140}, 1160 ${y} S 1800 ${y - 90}, 1980 ${y + 20}`}
            fill="none"
            stroke={dark ? "#4FC1B1" : C.primary}
            strokeOpacity={0.08}
            strokeWidth={2}
            style={{ translate: `${interpolate(frame, [0, 600], [0, -60 - i * 6])}px 0px` }}
          />
        ))}
      </svg>
    </div>
  );
};

/** Small label above a headline. */
export const Kicker = ({ children, delay = 0, color = C.primary }: { readonly children: ReactNode; readonly delay?: number; readonly color?: string }) => {
  const p = useEnter(delay);
  return (
    <div
      style={{
        fontFamily,
        fontSize: 30,
        fontWeight: 700,
        letterSpacing: 3,
        textTransform: "uppercase",
        color,
        opacity: p,
        translate: `0px ${interpolate(p, [0, 1], [20, 0])}px`,
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}
    >
      <span style={{ width: 16, height: 16, borderRadius: 99, backgroundColor: C.accent, border: `2px solid ${C.ink}` }} />
      {children}
    </div>
  );
};

export const Headline = ({ children, delay = 4, size = 84, color = C.ink, style }: { readonly children: ReactNode; readonly delay?: number; readonly size?: number; readonly color?: string; readonly style?: CSSProperties }) => {
  const p = useEnter(delay);
  return (
    <div
      style={{
        fontFamily,
        fontSize: size,
        fontWeight: 700,
        lineHeight: 1.06,
        letterSpacing: -1.5,
        color,
        opacity: p,
        translate: `0px ${interpolate(p, [0, 1], [36, 0])}px`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Body = ({ children, delay = 10, color = C.muted, size = 40 }: { readonly children: ReactNode; readonly delay?: number; readonly color?: string; readonly size?: number }) => {
  const p = useEnter(delay);
  return (
    <div style={{ fontFamily, fontSize: size, lineHeight: 1.35, color, opacity: p, translate: `0px ${interpolate(p, [0, 1], [24, 0])}px` }}>
      {children}
    </div>
  );
};

/** Bullet list that reveals one line at a time, each with a yellow goal dot. */
export const Points = ({ items, delay = 16, gap = 12, size = 36, color = C.ink }: { readonly items: ReactNode[]; readonly delay?: number; readonly gap?: number; readonly size?: number; readonly color?: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {items.map((it, i) => {
        const p = spring({ frame: frame - delay - i * gap, fps, config: { damping: 200 } });
        return (
          <div key={i} style={{ fontFamily, fontSize: size, color, display: "flex", gap: 18, alignItems: "flex-start", opacity: p, translate: `${interpolate(p, [0, 1], [-30, 0])}px 0px` }}>
            <span style={{ marginTop: size * 0.32, flexShrink: 0, width: size * 0.42, height: size * 0.42, borderRadius: 99, backgroundColor: C.accent, border: `2px solid ${C.ink}` }} />
            <span style={{ lineHeight: 1.3 }}>{it}</span>
          </div>
        );
      })}
    </div>
  );
};

export const Pill = ({ children, bg, color, delay = 0, size = 30 }: { readonly children: ReactNode; readonly bg: string; readonly color: string; readonly delay?: number; readonly size?: number }) => {
  const p = useEnter(delay, 14);
  return (
    <span
      style={{
        fontFamily,
        fontSize: size,
        fontWeight: 700,
        color,
        backgroundColor: bg,
        borderRadius: 999,
        padding: `${size * 0.3}px ${size * 0.75}px`,
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        scale: interpolate(p, [0, 1], [0.6, 1]),
        opacity: Math.min(1, p * 2),
      }}
    >
      {children}
    </span>
  );
};

/**
 * Browser window showing a real screenshot of the live app, with a slow pan/zoom ("Ken Burns").
 * `pan` is the vertical travel in screenshot pixels (of a 2400px-wide image) over `panFrames`.
 */
export const BrowserFrame = ({
  src,
  width = 1100,
  height = 690,
  url = "raasta-topaz-rho.vercel.app",
  zoomFrom = 1,
  zoomTo = 1.06,
  panFrom = 0,
  panTo = 0,
  panFrames = 240,
  delay = 0,
  dark = false,
  style,
}: {
  readonly src: string;
  readonly width?: number;
  readonly height?: number;
  readonly url?: string;
  readonly zoomFrom?: number;
  readonly zoomTo?: number;
  readonly panFrom?: number;
  readonly panTo?: number;
  readonly panFrames?: number;
  readonly delay?: number;
  readonly dark?: boolean;
  readonly style?: CSSProperties;
}) => {
  const frame = useCurrentFrame();
  const p = useEnter(delay, 18);
  const bar = 54;
  const imgScale = width / 2400; // screenshots are 2400px wide
  const t = interpolate(frame - delay, [0, panFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.45, 0, 0.55, 1) });
  // Screenshots are 1440 css px wide; a 1.28x base zoom crops the empty margins so the app's text stays legible at 1080p.
  const zoom = 1.28 * interpolate(t, [0, 1], [zoomFrom, zoomTo]);
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 28,
        overflow: "hidden",
        backgroundColor: dark ? "#171E25" : C.surface,
        boxShadow: "0 40px 90px rgba(14,94,85,0.22), 0 6px 18px rgba(22,32,42,0.10)",
        border: `2px solid ${dark ? "#2A343E" : C.line}`,
        opacity: p,
        translate: `0px ${interpolate(p, [0, 1], [60, 0])}px`,
        scale: interpolate(p, [0, 1], [0.94, 1]),
        ...style,
      }}
    >
      <div style={{ height: bar, display: "flex", alignItems: "center", gap: 12, padding: "0 22px", borderBottom: `2px solid ${dark ? "#2A343E" : C.line}`, backgroundColor: dark ? "#11181F" : "#F4F2EC" }}>
        {["#F26B5B", "#F2B544", "#5BC27A"].map((c) => (
          <span key={c} style={{ width: 16, height: 16, borderRadius: 99, backgroundColor: c }} />
        ))}
        <span style={{ marginLeft: 18, fontFamily, fontSize: 22, color: dark ? "#9FABB7" : C.muted, backgroundColor: dark ? "#0F1419" : C.surface, borderRadius: 99, padding: "6px 22px" }}>{url}</span>
      </div>
      <div style={{ position: "relative", height: height - bar, overflow: "hidden" }}>
        <Img
          src={staticFile(src)}
          style={{
            width: 2400 * imgScale,
            position: "absolute",
            left: 0,
            top: 0,
            transformOrigin: "50% 0%",
            translate: `0px ${-interpolate(t, [0, 1], [panFrom, panTo]) * imgScale * zoom}px`,
            scale: zoom,
          }}
        />
      </div>
    </div>
  );
};

/** Phone mockup for mobile screenshots (900px-wide images). */
export const Phone = ({ src, delay = 0, width = 380, tilt = 0, style }: { readonly src: string; readonly delay?: number; readonly width?: number; readonly tilt?: number; readonly style?: CSSProperties }) => {
  const p = useEnter(delay, 16);
  const h = width * 2.16;
  return (
    <div
      style={{
        width,
        height: h,
        borderRadius: 54,
        padding: 14,
        backgroundColor: C.ink,
        boxShadow: "0 40px 80px rgba(14,94,85,0.28)",
        opacity: p,
        translate: `0px ${interpolate(p, [0, 1], [120, 0])}px`,
        rotate: `${interpolate(p, [0, 1], [tilt * 2, tilt])}deg`,
        ...style,
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: 42, overflow: "hidden", backgroundColor: C.bg }}>
        <Img src={staticFile(src)} style={{ width: "100%" }} />
      </div>
    </div>
  );
};

/** A tap: expanding ring at (x, y) plus a click sound, `at` frames into the parent. */
export const Tap = ({ x, y, at, label }: { readonly x: number; readonly y: number; readonly at: number; readonly label?: string }) => {
  const frame = useCurrentFrame();
  const local = frame - at;
  if (local < -8 || local > 40) return null;
  const ring = interpolate(local, [0, 22], [0.2, 1.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const fade = interpolate(local, [-8, 0, 22, 40], [0, 1, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: 99, border: `6px solid ${C.accent}`, scale: ring, opacity: fade }} />
      <div style={{ position: "absolute", left: x - 14, top: y - 14, width: 28, height: 28, borderRadius: 99, backgroundColor: C.accent, border: `3px solid ${C.ink}`, opacity: fade }} />
      {label && (
        <div style={{ position: "absolute", left: x + 34, top: y - 26, fontFamily, fontSize: 28, fontWeight: 700, color: C.ink, backgroundColor: C.accent, borderRadius: 14, padding: "6px 14px", opacity: fade }}>{label}</div>
      )}
      <Sequence from={at} durationInFrames={20} layout="none" name="Click sound">
        <Audio src={SFX.click} volume={0.55} />
      </Sequence>
    </>
  );
};

/** Sound effect `at` frames into the parent. */
export const Sfx = ({ src, at = 0, volume = 0.35, name }: { readonly src: string; readonly at?: number; readonly volume?: number; readonly name: string }) => (
  <Sequence from={at} durationInFrames={60} layout="none" name={name}>
    <Audio src={src} volume={volume} />
  </Sequence>
);

/** The winding dashed road with the yellow goal dot (logo motif). Draws itself over `frames`. */
export const Road = ({ delay = 0, frames = 45, width = 1920, y = 900, rise = 300, color = C.primary }: { readonly delay?: number; readonly frames?: number; readonly width?: number; readonly y?: number; readonly rise?: number; readonly color?: string }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame - delay, [0, frames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const d = `M -20 ${y} C ${width * 0.2} ${y - rise * 0.4}, ${width * 0.4} ${y + rise * 0.2}, ${width * 0.6} ${y - rise * 0.27} S ${width * 0.85} ${y - rise * 0.8}, ${width + 20} ${y - rise}`;
  return (
    <svg width={width} height="1080" style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={d} fill="none" stroke={color} strokeWidth={22} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={draw} />
      <path d={d} fill="none" stroke="#FBFAF7" strokeWidth={4} strokeDasharray="3 18" strokeLinecap="round" opacity={draw < 0.05 ? 1 : 0} />
    </svg>
  );
};

export const Logo = ({ size = 1, delay = 0, color = C.ink }: { readonly size?: number; readonly delay?: number; readonly color?: string }) => {
  const p = useEnter(delay, 16);
  const d = "M10 52 C10 36 28 40 30 28 C32 16 46 20 54 10";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24 * size, opacity: p, scale: interpolate(p, [0, 1], [0.8, 1]) }}>
      <svg width={120 * size} height={120 * size} viewBox="0 0 64 64">
        <path d={d} stroke={C.primary} strokeWidth="6" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={interpolate(p, [0, 1], [1, 0])} />
        <circle cx="10" cy="52" r="5" fill={C.primary} />
        <circle cx="54" cy="10" r={interpolate(p, [0.6, 1], [0, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} fill={C.accent} stroke={C.ink} strokeWidth="1.5" />
      </svg>
      <span style={{ fontFamily, fontWeight: 700, fontSize: 150 * size, letterSpacing: -4, color }}>Raasta</span>
    </div>
  );
};
