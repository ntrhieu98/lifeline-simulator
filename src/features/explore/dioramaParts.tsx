import type { ReactNode } from "react";
import { ART } from "@/art/art";

export const PROP_ART: Record<string, string> = {
  coffee: ART["espresso"]!, mattress: ART["bed"]!, weights: ART["dumbbell"]!, pc: ART["pc"]!,
  camera: ART["camera"]!, plant: ART["aquarium"]!, robot: ART["robot"]!, sofa: ART["sofa"]!, piano: ART["piano"]!,
};
export const glass = "border border-white/14 bg-[var(--surface)]/86 shadow-2xl backdrop-blur-xl";
export const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
export type Panel = "wardrobe" | "items" | "platforms" | "rels" | "career" | "inbox" | "recap" | "settings" | null;
export function H({ children }: { children: ReactNode }) { return <h2 className="text-lg font-black">{children}</h2>; }
