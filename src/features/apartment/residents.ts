import type { Appearance } from "@/game/appearance";
export const initialResidents = [
  {
    name: "An",
    female: true,
    motion: "wave",
    look: {
      skin: "#e4a87b",
      hair: "#402323",
      hairStyle: "bun",
      outfit: "tee",
      outfitColor: "#b64c38",
      glasses: false,
      build: 0,
    },
  },
  {
    name: "Minh",
    female: false,
    motion: "idle_look_around",
    look: {
      skin: "#bc8059",
      hair: "#211d26",
      hairStyle: "short",
      outfit: "tee",
      outfitColor: "#226c79",
      glasses: false,
      build: 0,
    },
  },
];

export interface ResidentData {
  name: string;
  female: boolean;
  motion: string;
  look: Appearance;
}
