import type { Metadata } from "next";
import { SummaryPage } from "@/components/SummaryView";

export const metadata: Metadata = { title: "My summary" };

export default function Summary() {
  return <SummaryPage />;
}
