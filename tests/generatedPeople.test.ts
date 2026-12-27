import { expect, test } from "vitest";
import { FIRST_GENERATED, PAINTED, paintedAvatar, pickedAvatar } from "@/art/avatarLib";
import { GENERATED_PEOPLE } from "@/art/generatedPeople";

const generated = new Set(GENERATED_PEOPLE.map(p => p.src).filter(Boolean));

test("old saves keep their positions and faces", () => {
  expect(FIRST_GENERATED).toBe(530);
  expect(PAINTED).toHaveLength(530 + GENERATED_PEOPLE.length);
  for (const female of [true, false]) for (const age of [8, 25, 40, 60, 80]) for (let seed = 0; seed < 300; seed++) {
    expect(generated.has(paintedAvatar(female, age, seed) ?? "")).toBe(false);
  }
});

test("a picked person shows from 18 to 54, a drawing at other ages", () => {
  GENERATED_PEOPLE.forEach((p, i) => {
    const at = (age: number) => pickedAvatar(FIRST_GENERATED + i, p.female === 1, age, 1, "picker");
    if (p.src) expect([18, 54].map(at)).toEqual([p.src, p.src]);
    for (const age of [10, 17, 55, 80]) {
      expect(at(age)).toBeTruthy();
      expect(generated.has(at(age) ?? "")).toBe(false);
    }
  });
});

test("a picture that is missing or of the other gender falls back to a drawing", () => {
  expect(pickedAvatar(9999, false, 25, 1)).toBeTruthy();
  expect(generated.has(pickedAvatar(FIRST_GENERATED, true, 25, 1) ?? "")).toBe(false);
});
