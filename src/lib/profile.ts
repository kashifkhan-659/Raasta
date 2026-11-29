import { ProfileSchema, type Profile } from "./schemas";

const KEY = "raasta.profile.v1";
const DRAFT_KEY = "raasta.draft.v1";
const EVENT = "raasta:profile";

export const SAMPLE_PROFILE: Profile = {
  stage: "hssc-2",
  system: "pk-boards",
  boardId: "fbise",
  sscGroup: "science-computer",
  hsscGroup: "pre-engineering",
  fields: ["engineering", "computing"],
  marks: {
    ssc: { obtained: 950, total: 1100 },
    hssc: { obtained: 480, total: 550, basis: "part1" },
    tests: { net: { obtained: 140, total: 200 } },
    isEstimate: false,
  },
  isSample: true,
};

export function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const r = ProfileSchema.safeParse(JSON.parse(raw));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

export function saveProfile(p: Profile): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(ProfileSchema.parse(p)));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}

export function clearProfile(): void {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(DRAFT_KEY);
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* storage unavailable */
  }
}

/** Wizard draft: unvalidated, partial. Callers must treat every field as possibly missing. */
export function loadDraft<T>(): Partial<T> | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    const v: unknown = raw ? JSON.parse(raw) : null;
    return v && typeof v === "object" ? (v as Partial<T>) : null;
  } catch {
    return null;
  }
}

export function saveDraft<T>(d: T): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
  } catch {
    /* storage unavailable */
  }
}

export function onProfileChange(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* storage unavailable */
  }
}

/** Share link payload: the profile WITHOUT marks, as base64url JSON (lives in the URL hash, never sent to a server). */
export function encodeShare(p: Profile): string {
  const { marks: _marks, isSample: _s, ...rest } = p;
  void _marks;
  void _s;
  const bytes = new TextEncoder().encode(JSON.stringify(rest));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeShare(code: string): Profile | null {
  try {
    const bin = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
    const json = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    const r = ProfileSchema.safeParse(JSON.parse(json));
    return r.success ? { ...r.data, marks: undefined, isSample: undefined } : null;
  } catch {
    return null;
  }
}

// ---------- theme ----------
/** Same key is read by the pre-paint script in app/layout.tsx (keep in sync). */
export const THEME_KEY = "raasta.theme";
export type Theme = "light" | "dark";

export function saveTheme(t: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {
    // Private mode: the theme still applies for this page view.
  }
  document.documentElement.dataset.theme = t;
}
