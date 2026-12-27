import { afterEach, expect, it, vi } from "vitest";
import { hasModel } from "@/features/apartment/characterLook";
import { loadDisplay } from "@/services/display";

const stored = (value: string | null) => vi.stubGlobal("localStorage", { getItem: () => value });
afterEach(() => vi.unstubAllGlobals());

it("keeps the main screen in 2D unless the player chose 3D", () => {
  stored(null);
  expect(loadDisplay().view).toBe("2d");
  stored('{"font":112}');
  expect(loadDisplay().view).toBe("2d");
  stored('{"view":"3d"}');
  expect(loadDisplay().view).toBe("3d");
  stored('{"view":"4d"}');
  expect(loadDisplay().view).toBe("2d");
});

it("offers 3D only at the ages the two models show", () => {
  expect([17, 18, 59, 60].map(hasModel)).toEqual([false, true, true, false]);
});
