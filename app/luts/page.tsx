import type { Metadata } from "next";
import { LutStore } from "@/components/sections/LutStore";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "LUT packs",
  description: `Professional LUT packs graded by ${site.name} — Himalayan Mist, Monsoon Noir, Amber Reel and Storyreel, or the full collection.`,
  alternates: { canonical: "/luts" },
};

export default function LutsPage() {
  return (
    <div className="pt-20 md:pt-28">
      <LutStore />
    </div>
  );
}
