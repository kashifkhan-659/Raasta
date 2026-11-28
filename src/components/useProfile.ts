"use client";
import { useEffect, useState } from "react";
import { loadProfile, onProfileChange } from "@/lib/profile";
import type { Profile } from "@/lib/schemas";

/** undefined = not loaded yet (SSR / first paint), null = no profile. */
export function useProfile(): Profile | null | undefined {
  const [p, setP] = useState<Profile | null | undefined>(undefined);
  useEffect(() => {
    const read = () => setP(loadProfile());
    read();
    return onProfileChange(read);
  }, []);
  return p;
}
