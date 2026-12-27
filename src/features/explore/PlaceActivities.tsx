import { Locked } from "@/components/ui";
import type { Place } from "@/data/lifeData";
import { costOf } from "@/game/difficulty";
import { actMin, placeActivity } from "@/game/placeActivity";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { fxText } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { Casino } from "./Casino";
import { Dark } from "./DarkSide";
import { Hospital } from "./Hospital";
import { Prison } from "./Prison";
export function PlaceActivities({
  game,
  update,
  place,
  arrival,
}: {
  game: Game;
  update: UpdateFn;
  place: Place;
  arrival?: Pick<Game, "clock">;
}) {
  const c = countryOf(game.country);
  const act = (p: Place, a: Place["actions"][number]) =>
    update((g) => placeActivity(g, p, a, arrival), { act: "place-action", cost: 1 });
  return (
    <>
      {" "}
      {place.special === "hospital" ? (
        <Hospital game={game} update={update} />
      ) : place.special === "casino" ? (
        <Casino game={game} update={update} />
      ) : place.special === "race" ? (
        <Casino game={game} update={update} race />
      ) : place.special === "dark" ? (
        <Dark game={game} update={update} />
      ) : place.special === "prison" ? (
        <Prison game={game} update={update} />
      ) : (
        <div className="space-y-2">
          {place.actions.map((a) => {
            const cost = game.age < 18 ? 0 : costOf(game, a.cost);
            const locked = game.age < actMin(a);
            return (
              <div key={a.t}>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => act(place, a)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-left disabled:opacity-40"
                >
                  <span>
                    <b className="block text-sm leading-tight">{a.t}</b>
                    <span className="text-xs text-[var(--dim)]">
                      {a.d} · {a.hours}
                    </span>
                    <span className="num block text-xs font-bold text-[var(--teal)]">{fxText(a.fx, c)}</span>
                  </span>
                  <span className="num shrink-0 text-sm font-black text-[var(--accent)]">
                    {cost ? moneyFmt(cost, c) : "Miễn phí"}
                  </span>
                </button>
                {locked && (
                  <div className="pt-1">
                    <Locked text={`Mở từ ${actMin(a)} tuổi (hiện ${game.age}).`} />
                  </div>
                )}
              </div>
            );
          })}
          <p className="pt-1 text-xs text-[var(--dim)]">Xem chi phí và kết quả dự kiến trước khi chọn.</p>
        </div>
      )}
    </>
  );
}
