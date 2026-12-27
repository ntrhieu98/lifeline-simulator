import { describe, expect, it } from "vitest";
import { DEFAULT_BODY, DEFAULT_FACE, HAIR_CATALOG, type Appearance } from "@/game/appearance";
import { hairModel, heightScale, shapeWeights } from "@/features/apartment/characterLook";
import { makeRig } from "@/features/apartment/rig";

const look = (patch: Partial<Appearance> = {}): Appearance => ({
  skin: "#e4a87b",
  hair: "#402323",
  hairStyle: "short",
  outfit: "tee",
  glasses: false,
  build: 0,
  ...patch,
});

describe("character appearance in 3D", () => {
  it("reads saved values on the -100 to 100 scale", () => {
    const weights = shapeWeights(
      look({ face: { ...DEFAULT_FACE, eyeSize: 50, faceWidth: -100 }, body: { ...DEFAULT_BODY, waist: 20 } }),
    );
    expect(weights["eyeSize+"]).toBe(0.5);
    expect(weights["eyeSize-"]).toBe(0);
    expect(weights["faceWidth+"]).toBe(0);
    expect(weights["faceWidth-"]).toBe(1);
    expect(weights["waist+"]).toBeCloseTo(0.2);
    expect(weights).not.toHaveProperty("height+");
  });

  it("clamps values outside the slider range", () => {
    expect(shapeWeights(look({ face: { ...DEFAULT_FACE, chinLength: 400 } }))["chinLength+"]).toBe(1);
    expect(heightScale(look({ body: { ...DEFAULT_BODY, height: -900 } }))).toBeCloseTo(0.905);
  });

  it("keeps the placeholder head upright and human-sized at both extremes", () => {
    for (const value of [-100, 100]) {
      const rig = makeRig(
        look({
          face: { ...DEFAULT_FACE, faceWidth: value, eyeSize: value },
          body: { ...DEFAULT_BODY, shoulders: value, height: value },
        }),
      );
      expect(rig.scale).toBeGreaterThan(0.9);
      expect(rig.scale).toBeLessThan(1.1);
      for (const { node } of rig.parts) {
        expect(node.matrixWorld.determinant()).toBeGreaterThan(0);
        expect(Math.abs(node.matrixWorld.elements[12])).toBeLessThan(0.6);
      }
    }
  });

  it("shows every saved hair style with one of the two models", () => {
    const bun = HAIR_CATALOG.filter(({ id }) => hairModel(look({ hairStyle: id })) === "bun").map(({ id }) => id);
    expect(bun).toHaveLength(17);
    expect(bun).toContain("manbun");
    expect(bun).toContain("thang-dai");
    expect(bun).not.toContain("bob");
    expect(hairModel(look({ hairStyle: "bun" }))).toBe("bun");
    expect(hairModel(look({ hairStyle: "swept" }))).toBe("short");
    expect(hairModel(look({ hairStyle: "unknown" }))).toBe("short");
  });
});
