import type { Metadata } from "next";
import { Wizard } from "@/components/Wizard";

export const metadata: Metadata = { title: "Start" };

export default function StartPage() {
  return <Wizard />;
}
