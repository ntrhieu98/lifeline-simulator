import { expect, test } from "vitest";
import { makeLife } from "./helpers/life";
import { forecast, latitudeOf } from "@/game/weather";
import { districts, locationInfo } from "@/game/neighborhood";
import { placeActivity } from "@/game/placeActivity";
import { runUpdate } from "@/game/runUpdate";

test("weather repeats by city and date, with opposite seasons across the equator", () => {
  const winter = forecast(0, "", 0, 0, 10, 65);
  expect(winter.kind).toBe("snow");
  expect(forecast(0, "", 0, 0, 10, -65).kind).toBe("rain");
  expect(forecast(0, "", 0, 6, 10, -65)).toEqual(winter);
  expect(latitudeOf(makeLife(25))).toBeCloseTo(21, 0);
});

test("every neighborhood venue resolves, including emergency care at night", () => {
  const game = makeLife(25);
  game.clock = { day: 0, hour: 23 };
  for (const [id] of districts) expect(locationInfo(game, id)?.place.id).toBe(id);
  expect(locationInfo(game, "benh-vien")?.reason).toBe("");
  expect(locationInfo(game, "cafe2")?.reason).toBeTruthy();
});

function visit(age: number, hour: number, money: number) {
  const g = makeLife(age);
  g.clock = { day: 1, hour, min: 0, sec: 0 };
  g.money = money;
  const arrival = { clock: { ...g.clock } };
  const cafe = locationInfo(g, "cafe2")?.place;
  const action = cafe?.actions[1];
  if (!cafe || !action) throw new Error("Missing café activity");
  const result = runUpdate(
    g,
    (draft) => placeActivity(draft, cafe, action, arrival),
    { act: "place-action", cost: 1 },
    () => 0.42,
  );
  return { g, result, arrival };
}
test("a café activity updates the same wallet and recent places", () => {
  const { g, arrival } = visit(18, 10, 1000);
  expect(g.recentPlaces?.[0]).toBe("cafe2");
  expect(g.money).toBeLessThan(1000);
  expect(g.clock).not.toEqual(arrival.clock);
});
test.each([
  [11, 10, 1000],
  [17, 10, 1000],
  [18, 6, 1000],
  [18, 10, 0],
])("refusal at age %i, hour %i, funds %i refunds time", (age, hour, money) => {
  const { g, arrival } = visit(age, hour, money);
  expect(g.clock).toEqual(arrival.clock);
  expect(g.recentPlaces ?? []).toEqual([]);
  expect(g.money).toBe(money);
});
