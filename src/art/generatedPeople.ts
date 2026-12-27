/** Lookbook people made by scripts/art/generate_characters.py.
    Saves store a position in PAINTED, so only append here, never reorder. */
type FaceBox = [x0: number, y0: number, x1: number, y1: number];

const PEOPLE: { id: string; female: 0 | 1; face?: FaceBox }[] = [
  { id: "nam-van-phong", female: 0, face: [0.434, 0.084, 0.573, 0.177] },
  { id: "nam-dao-pho", female: 0, face: [0.432, 0.096, 0.561, 0.182] },
  { id: "nam-blazer", female: 0, face: [0.434, 0.087, 0.574, 0.18] },
  { id: "nam-ao-dai", female: 0, face: [0.433, 0.089, 0.569, 0.18] },
  { id: "nam-mua-he", female: 0, face: [0.44, 0.085, 0.567, 0.169] },
  { id: "nam-mua-dong", female: 0, face: [0.438, 0.09, 0.574, 0.181] },
  { id: "nu-van-phong", female: 1, face: [0.441, 0.089, 0.579, 0.18] },
  { id: "nu-dao-pho", female: 1, face: [0.44, 0.089, 0.576, 0.18] },
  { id: "nu-vest", female: 1, face: [0.434, 0.093, 0.579, 0.19] },
  { id: "nu-ao-dai", female: 1, face: [0.435, 0.099, 0.57, 0.189] },
  { id: "nu-mua-he", female: 1, face: [0.437, 0.092, 0.575, 0.183] },
  { id: "nu-mua-dong", female: 1, face: [0.438, 0.093, 0.577, 0.185] },
];

// src/assets is not in git, so a checkout may lack these files: glob does not fail then.
const files = import.meta.glob<string>("../assets/generated/*.webp", { eager: true, query: "?url", import: "default" });

/** `src` is empty when the picture is missing. */
export const GENERATED_PEOPLE = PEOPLE.map(p => ({ ...p, src: files[`../assets/generated/${p.id}.webp`] ?? "" }));
