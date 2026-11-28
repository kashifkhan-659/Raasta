"use client";
import { useRouter } from "next/navigation";
import { saveProfile, SAMPLE_PROFILE } from "@/lib/profile";

export function SampleButton({ className = "btn-secondary" }: { className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        saveProfile(SAMPLE_PROFILE);
        router.push("/plan");
      }}
    >
      Try with a sample student
    </button>
  );
}
