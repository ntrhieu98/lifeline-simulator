import type { ResidentData } from "./residents";
import { lazy, Suspense, useEffect, useState } from "react";
import { loadGeo, type GeoDb } from "@/data/geo/geo";
import { useNeighborhood } from "@/features/explore/Neighborhood";
import { districts, locationInfo } from "@/game/neighborhood";
import { forecast, latitudeOf } from "@/game/weather";
import { moneyFmt } from "@/game/money";
import { countryOf } from "@/game/lookup";
import type { Life } from "./Apartment";

const DistrictScene = lazy(() => import("./DistrictScene"));
const Activities = lazy(() =>
  import("@/features/explore/PlaceActivities").then((module) => ({ default: module.PlaceActivities })),
);
const button = "min-h-11 rounded-full bg-white/8 px-4 py-2 text-sm font-semibold hover:bg-white/15";

export default function District({
  life,
  night,
  plan,
  setPlan,
  onReturn,
  residents,
  paused,
}: {
  residents: ResidentData[];
  life?: Life;
  night: boolean;
  plan: boolean;
  setPlan: (plan: boolean) => void;
  onReturn: () => void;
  paused: boolean;
}) {
  const [db, setDb] = useState<GeoDb>();
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<number>();
  const [inside, enter] = useState(false);
  const [message, report] = useState("");
  function select(index: number) {
    setSelected(index);
    enter(false);
    report("");
  }
  const [view, reset] = useState(0);
  const [still, setStill] = useState(paused);
  const [hour, setHour] = useState(night ? 22 : 10);
  const [day, nextDay] = useState(0);
  useEffect(() => {
    loadGeo()
      .then(setDb)
      .catch(() => setFailed(true));
  }, []);
  const game = life?.game ?? {
    city: "Hà Nội",
    country: "VN",
    age: 25,
    year: 2026,
    seed: 1,
    clock: { hour, day, min: 0, sec: 0 },
  };
  const clock = game.clock ?? { hour: 8, day: 0 };
  const { layout } = useNeighborhood(game, db);
  const month = new Date(Date.UTC(game.year, 0, 1 + clock.day)).getUTCMonth();
  const weather = forecast(game.seed ?? 1, game.city, clock.day, month, clock.hour, latitudeOf(game));
  const district = selected === undefined ? undefined : districts[selected];
  const info = district ? locationInfo(game, district[0]) : null;
  const venueId = inside && info && !info.reason ? info.place.id : undefined;
  const dark = clock.hour < 6 || clock.hour >= 18;
  return (
    <main className="fixed inset-0 flex flex-col">
      <header className="flex flex-wrap items-center gap-2 p-3">
        <div className="mr-auto">
          <h1 className="font-bold text-lg">Khu phố · {game.city}</h1>
          <p className="text-xs text-[var(--dim)]">
            Ngày {clock.day + 1} · {clock.hour} giờ · {weather.label} {weather.temp}°C{" "}
            {life && " · " + moneyFmt(life.game.money, countryOf(game.country))}
          </p>
        </div>
        {!life && (
          <>
            <button className={button} onClick={() => setHour(dark ? 10 : 23)}>
              {dark ? "Ban ngày" : "Ban đêm"}
            </button>
            <button className={button} onClick={() => nextDay((d) => (d + 1) % 365)}>
              Ngày sau
            </button>
          </>
        )}
        {!plan && (
          <button className={button} onClick={() => setStill(!still)}>
            {still ? "Tiếp tục" : "Tạm dừng"}
          </button>
        )}
        {!plan && (
          <button className={button} onClick={() => reset((v) => v + 1)}>
            Đặt lại góc
          </button>
        )}
        <button className={button} onClick={() => setPlan(!plan)}>
          {plan ? "Bật 3D thử nghiệm" : "Sơ đồ 2D"}
        </button>
        <button className={button} onClick={onReturn}>
          Về căn hộ
        </button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        <section aria-label="Bản đồ khu phố" className="flex-1 relative min-h-0 min-w-0">
          {!plan && (
            <Suspense fallback={<p>Đang dựng khu phố…</p>}>
              <DistrictScene
                {...{ layout, selected, select, view, paused: still, residents, venueId, report }}
                night={dark}
                weather={weather.kind}
              />
            </Suspense>
          )}
          {plan && (
            <div className="absolute inset-0 grid grid-cols-3 gap-2 bg-[var(--bg)] p-2 overflow-auto">
              {layout.map(({ venue, direction, landmark }) => {
                const item = districts[venue];
                if (!item) return null;
                const [id, label] = item;
                const details = locationInfo(game, id);
                return (
                  <button
                    key={id}
                    aria-pressed={selected === venue}
                    onClick={() => select(venue)}
                    className="rounded-xl bg-[var(--surface)] text-xs p-1 aria-pressed:bg-[var(--teal)] aria-pressed:text-[var(--on-teal)]"
                  >
                    <span className="text-[var(--teal)]">{direction}</span>
                    <b className="block sm:text-lg">{label}</b>
                    <span className="text-[var(--dim)]">{details?.reason || details?.place.hours}</span>
                    {landmark && (
                      <span className="block">
                        {landmark.name} · {landmark.km} km
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
        <aside className="overflow-auto max-h-[42dvh] sm:max-h-none sm:w-80 p-4 space-y-3 text-sm">
          {!plan && (
            <div className="grid grid-cols-3 gap-1">
              {layout.map(({ venue }) => (
                <button
                  key={venue}
                  className="rounded-lg py-2 bg-white/10 aria-pressed:bg-[var(--teal)] aria-pressed:text-[var(--on-teal)] text-xs"
                  aria-pressed={selected === venue}
                  onClick={() => select(venue)}
                >
                  {districts[venue]?.[1]}
                </button>
              ))}
            </div>
          )}
          {failed && <p>Không tải được địa danh lân cận.</p>}
          {info ? (
            <article key={info.place.id} className="space-y-2">
              <h2 className="text-xl font-bold">{info.place.name}</h2>
              <p className="text-[var(--teal)]">{info.place.hours}</p>
              {info.reason ? (
                <p role="status">{info.reason}</p>
              ) : (
                <>
                  {!plan && (
                    <>
                      <button
                        className={button}
                        onClick={() => {
                          enter(!inside);
                          report("");
                        }}
                      >
                        {inside ? "Ra khu phố" : "Vào xem 3D"}
                      </button>
                      {inside && (
                        <p role="status">
                          {still ? "Đang tạm dừng chuyển động" : message || "Chạm sàn để đi bộ."}
                        </p>
                      )}
                    </>
                  )}
                  <p>{info.place.desc}</p>
                  <p className="rounded-xl p-3 bg-white/10">
                    <b className="block text-[var(--teal)]">{info.place.npc}</b>
                    {info.place.npcLine}
                  </p>
                  {life ? (
                    <Suspense fallback={<p>Đang mở địa điểm…</p>}>
                      <Activities arrival={life.game} game={life.game} update={life.update} place={info.place} />
                    </Suspense>
                  ) : (
                    <p>Bản xem thử · Vào từ cuộc đời để tham gia hoạt động.</p>
                  )}
                </>
              )}
            </article>
          ) : (
            <p>Chọn một địa điểm để xem giờ mở cửa và hoạt động. Xem bản đồ không mất giờ trong game.</p>
          )}
        </aside>
      </div>
    </main>
  );
}
