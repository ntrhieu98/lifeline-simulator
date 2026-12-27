import { lazy, Suspense, useState } from "react";
import { Armchair, ArrowLeft, Map, Maximize, Moon, Pause, Play, RotateCcw, Sun, UserRound } from "lucide-react";
import type { Game, UpdateFn } from "@/game/types";
import { apartmentCommand } from "@/game/apartment/linked";
import { energyOf, fmtHour } from "@/game/schedule";
import { initialResidents, type ResidentData } from "./residents";
import { FloorPlan } from "./FloorPlan";
import { stations, type Target } from "@/game/apartment/layout";
import { household, order, speeds, type Speed } from "@/game/apartment/dailyLife";
import { DailyPanel, DailyClock } from "./DailyPanel";
import { type Point } from "@/game/apartment/navigation";
import { useFurniture, FurniturePanel } from "./Furniture";

const District = lazy(() => import("./District"));
const Scene = lazy(() => import("./Scene"));
const Editor = lazy(() => import("./Resident").then((m) => ({ default: m.Editor })));

export interface Life {
  game: Game;
  update: UpdateFn;
  exit: () => void;
  saveState?: string;
}

export default function Apartment({ life }: { life?: Life }) {
  const [district, setDistrict] = useState(false);
  const [plan, setPlan] = useState(Boolean(life));
  const [residents, setResidents] = useState<ResidentData[]>(() =>
    initialResidents.map((data, i) =>
      life && i === 0
        ? { ...data, name: life.game.name, female: life.game.female, look: life.game.appearance }
        : data,
    ),
  );
  const [selected, select] = useState(0);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [speed, setSpeed] = useState<Speed>(1);
  const [close, setClose] = useState(false);
  const current = residents[selected];
  const [people] = useState(household);
  const furniture = useFurniture(people, life);
  const editing = !!furniture.draft;
  const [error, setError] = useState("");
  const [goal, setGoal] = useState<Target>("sofa");
  const [, refresh] = useState(0);
  const actor = people[selected];
  const redraw = () => refresh((n) => n + 1);
  function choose(destination: Target | Point) {
    const refusal = order(people, selected, destination);
    setError(refusal);
    if (!refusal) {
      if (typeof destination === "string") setGoal(destination);
      refresh((n) => n + 1);
    }
  }
  const [previewNight, setNight] = useState(false);
  const hour = life?.game.clock?.hour ?? 8;
  const night = life ? hour < 6 || hour >= 18 : previewNight;
  const energy = life ? energyOf(life.game) : undefined;
  const [view, setView] = useState(0);

  const button =
    "flex min-h-11 items-center gap-2 rounded-full bg-white/8 px-3 text-xs font-semibold hover:bg-white/15 sm:px-4 sm:text-sm";
  const segment =
    "min-h-11 min-w-10 rounded-full px-2.5 text-xs font-semibold text-[var(--dim)] aria-pressed:bg-[var(--teal)] aria-pressed:text-[var(--on-teal)] sm:px-3.5 sm:text-sm";
  if (!furniture.ready) return <p>Đang mở căn hộ…</p>;
  if (district)
    return (
      <Suspense fallback={<p>Đang mở khu phố…</p>}>
        <District {...{ life, night, plan, setPlan, paused, residents }} onReturn={() => setDistrict(false)} />
      </Suspense>
    );
  return (
    <main className="fixed inset-0 flex flex-col">
      {!editing && !close && !paused && (
        <DailyClock
          people={people}
          speed={speed}
          hour={life ? hour : night ? 22 : 8}
          refresh={redraw}
          energy={energy ? 100 * (1 - energy.used / energy.max) : undefined}
          finish={life ? (target) => apartmentCommand(life.game, life.update, target) : undefined}
        />
      )}
      <header className="flex flex-wrap items-center gap-2 p-2 sm:p-4">
        {life ? (
          <button className={button} aria-label="Về cuộc đời" onClick={life.exit}>
            <ArrowLeft size={18} aria-hidden />
          </button>
        ) : (
          <a className={button} aria-label="Về game" href={location.pathname}>
            <ArrowLeft size={18} aria-hidden />
          </a>
        )}
        <div className="mr-auto min-w-0">
          <h1 className="text-xl font-bold sm:text-2xl">Căn hộ 74 m²</h1>
          {life && energy && (
            <p className="text-xs text-[var(--dim)]">
              {life.game.name} · {furniture.format(life.game.money)} · Ngày {(life.game.clock?.day ?? 0) + 1} ·{" "}
              {fmtHour(hour + (life.game.clock?.min ?? 0) / 60)} · Năng lượng {energy.max - energy.used}/{energy.max}
              {life.saveState === "error" ? " · Lỗi lưu cuộc đời" : life.saveState === "saving" ? " · Đang lưu…" : ""}
            </p>
          )}
        </div>
        {!close && (
          <div role="group" aria-label="Cách xem" className="flex rounded-full bg-white/8">
            <button className={segment} aria-pressed={plan} onClick={() => setPlan(true)}>
              2D
            </button>
            <button className={segment} aria-pressed={!plan} onClick={() => setPlan(false)}>
              3D
            </button>
          </div>
        )}
        {!close && !editing && (
          <button className={button} onClick={() => setDistrict(true)}>
            <Map size={16} aria-hidden /> Khu phố
          </button>
        )}
        {!close && !editing && (
          <button
            className={button}
            onClick={() => {
              setError("");
              furniture.edit();
            }}
          >
            <Armchair size={16} aria-hidden /> Trang trí
          </button>
        )}
      </header>
      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        <section className="relative min-h-0 min-w-0 flex-1" aria-label="Mô hình căn hộ">
          {plan ? (
            <FloorPlan people={people} choose={choose} furniture={furniture} selected={selected} />
          ) : (
            <Suspense fallback={<p>Đang tải cảnh 3D…</p>}>
              <Scene
                {...{ people, residents, close, editing, selected, night, paused, speed, view, choose, furniture }}
              />
            </Suspense>
          )}
        </section>
        {editing && <FurniturePanel editor={furniture} />}
        {!editing && !close && current && actor && (
          <DailyPanel
            actor={actor}
            name={current.name}
            refresh={() => {
              setError("");
              redraw();
            }}
          />
        )}
        {close && current && (
          <Suspense fallback={null}>
            <Editor
              data={current}
              change={(next) => setResidents((list) => list.map((item, i) => (i === selected ? next : item)))}
            />
          </Suspense>
        )}
      </div>
      {!editing && (
        <footer className="border-t border-[var(--border)] p-2 sm:p-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div role="group" aria-label="Điều khiển" className="flex rounded-full bg-white/8">
              {residents.map(({ name }, i) => (
                <button
                  key={i}
                  className={segment + " max-w-[30vw] truncate"}
                  aria-pressed={selected === i}
                  onClick={() => {
                    select(i);
                    setError("");
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
            {!close && (
              <>
                <select
                  aria-label="Nội thất"
                  className="min-h-11 min-w-0 max-w-[36vw] rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as Target)}
                >
                  {Object.entries(stations).map(([id, [label]]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
                <button
                  className="min-h-11 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-[var(--on-accent)]"
                  onClick={() => choose(goal)}
                >
                  {actor?.source === "manual" || actor?.queue.length ? "Xếp hàng" : "Đến dùng"}
                </button>
              </>
            )}
          </div>
          {!close && (
            <p role="status" className="pt-1.5 text-center text-xs text-[var(--dim)]">
              {error ||
                (paused
                  ? "Đang tạm dừng"
                  : furniture.message || (life ? "Mỗi sinh hoạt hoàn tất dùng 2 giờ rảnh" : ""))}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1.5">
            <button className={button} aria-label={paused ? "Tiếp tục" : "Tạm dừng"} onClick={() => setPaused((v) => !v)}>
              {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
              <span className="hidden sm:inline">{paused ? "Tiếp tục" : "Tạm dừng"}</span>
            </button>
            {!life && !plan && (
              <button className={button} aria-pressed={close} onClick={() => setClose((v) => !v)}>
                {close ? <Maximize size={16} aria-hidden /> : <UserRound size={16} aria-hidden />}
                {close ? "Toàn cảnh" : "Ngoại hình"}
              </button>
            )}
            {!close && (
              <div role="group" aria-label="Tốc độ sinh hoạt" className="flex rounded-full bg-white/8">
                {speeds.map((value) => (
                  <button key={value} className={segment} aria-pressed={speed === value} onClick={() => setSpeed(value)}>
                    {value}×
                  </button>
                ))}
              </div>
            )}
            {!plan && (
              <button className={button} aria-label="Góc mặc định" onClick={() => setView((v) => v + 1)}>
                <RotateCcw size={16} aria-hidden /> <span className="hidden sm:inline">Góc mặc định</span>
              </button>
            )}
            {!life && !plan && (
              <button
                className={button}
                aria-label={night ? "Bật ban ngày" : "Bật ban đêm"}
                onClick={() => setNight((v) => !v)}
              >
                {night ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
                <span className="hidden sm:inline">{night ? "Ban ngày" : "Ban đêm"}</span>
              </button>
            )}
          </div>
        </footer>
      )}
    </main>
  );
}
