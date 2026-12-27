import { bodyOf, faceOf, hairIdOf, HAIR_CATALOG, type Appearance } from "@/game/appearance";

/** Saves store every face and body parameter from -100 to 100. */
export const share = (value: number) => Math.max(-1, Math.min(1, value / 100));

export const heightScale = (look: Appearance) => 1 + share(bodyOf(look).height) * 0.095;

/** Both models are adults. Children and elders keep their 2D art. */
export const hasModel = (age: number) => age >= 18 && age < 60;

/** Only two hair models exist, so each saved style shows the closest one. */
export function hairModel(look: Appearance): "bun" | "short" {
  const id = hairIdOf(look);
  if (id === "manbun") return "bun";
  const group = HAIR_CATALOG.find((style) => style.id === id)?.group;
  return group === "Tiên hiệp" || group === "Dài" || group === "Buộc & tết" ? "bun" : "short";
}

/** Shape key weights by name. Each parameter has one key per direction: `eyeSize+` and `eyeSize-`. */
export function shapeWeights(look: Appearance) {
  const weights: Record<string, number> = {};
  for (const [name, value] of Object.entries({ ...faceOf(look), ...bodyOf(look) })) {
    // Height scales the whole character instead.
    if (name === "height") continue;
    weights[name + "+"] = Math.max(0, share(value));
    weights[name + "-"] = Math.max(0, -share(value));
  }
  return weights;
}
