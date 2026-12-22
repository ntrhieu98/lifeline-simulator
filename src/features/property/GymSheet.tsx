import { useState } from "react";
import { log } from "@/game/log";
import { applyFx } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { Model3D, Sheet } from "./detailParts";

const buildGym = (..._a: unknown[]) => "gym";

/* ---------------- gym ---------------- */
const EQUIPMENT = [
  { id: "squat", name: "Rack squat + barbell", muscle: "Đùi trước, mông, lưng dưới, core", unit: "kg", def: 80, max: 200, kcal: 9, risk: "Cao nếu cong lưng — dùng đai và thanh an toàn" },
  { id: "bench", name: "Ghế bench press", muscle: "Ngực, vai trước, tay sau", unit: "kg", def: 60, max: 160, kcal: 7, risk: "Trung bình — cần người đỡ tạ khi nặng" },
  { id: "dumbbell", name: "Dàn dumbbell 2,5–40 kg", muscle: "Toàn thân, cân bằng hai bên", unit: "kg/tay", def: 17.5, max: 40, kcal: 7, risk: "Thấp" },
  { id: "lat", name: "Máy cable · lat pulldown", muscle: "Lưng xô, tay trước", unit: "kg", def: 55, max: 120, kcal: 6, risk: "Thấp" },
  { id: "tread", name: "Treadmill màn hình 21″", muscle: "Tim mạch, chân", unit: "km/h", def: 10, max: 20, kcal: 13, risk: "Thấp–trung bình (gối)" },
  { id: "kettle", name: "Kettlebell 8–32 kg", muscle: "Hông, mông, grip, core", unit: "kg", def: 16, max: 32, kcal: 11, risk: "Trung bình — kỹ thuật swing" },
  { id: "yoga", name: "Thảm yoga + mobility", muscle: "Dẻo dai, thăng bằng, hơi thở", unit: "phút", def: 30, max: 90, kcal: 4, risk: "Rất thấp" },
];

export function GymSheet({ game, update, onClose }: { game: Game; update: UpdateFn; onClose: () => void }) {
  const [eq, setEq] = useState(EQUIPMENT[0]!);
  const [load, setLoad] = useState(eq.def);
  const [reps, setReps] = useState(8);
  const [sets, setSets] = useState(4);
  const kcal = Math.round(eq.kcal * (eq.id === "tread" || eq.id === "yoga" ? load * 2.2 : sets * reps * (0.6 + load / eq.max)));
  const train = () => {
    const intensity = load / eq.max;
    update(g => {
      const injury = Math.random() < intensity * intensity * 0.22 + (g.stats.health < 40 ? 0.08 : 0);
      if (injury) {
        applyFx(g, { health: -9, stress: 8, happy: -6 });
        const msg = `Chấn thương nhẹ ở ${eq.name} với mức ${load} ${eq.unit}. Huấn luyện viên chườm đá, dặn nghỉ 2 tuần và giảm tạ — bài học về cái tôi.`;
        log(g, msg); return msg;
      }
      applyFx(g, { health: Math.round(4 + intensity * 7), looks: Math.round(2 + intensity * 5), stress: -9, happy: 7 });
      const msg = `${eq.name}: ${sets} hiệp × ${reps} reps ở ${load} ${eq.unit}, đốt khoảng ${kcal} kcal. ${eq.muscle} rã rời theo cách rất thỏa mãn.`;
      log(g, msg); return msg;
    }, { act: "gym-session", cost: 1 });
    onClose();
  };
  return (
    <Sheet onClose={onClose}>
      <Model3D label={`Phòng gym Iron House ${game.city} — rack squat, dàn dumbbell ghi kg, treadmill, máy cable, locker`}
        build={() => buildGym(game.city)} height={340} dist={8.2} targetY={1.25} spin0={0.12} pitch0={0.2} deps={[game.city]} />
      <div className="p-5">
        <h3 className="text-xl font-black">Iron House · {game.city}</h3>
        <p className="text-sm text-[var(--dim)]">Sàn cao su, gương cả tường, rack squat, bench, dumbbell 2,5–40 kg, cable/lat, 3 treadmill, kettlebell, thảm yoga, locker và bảng lịch lớp. Kéo để đi quanh phòng.</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {EQUIPMENT.map(e => (
            <button key={e.id} type="button" aria-pressed={eq.id === e.id} onClick={() => { setEq(e); setLoad(e.def); }}
              className={`min-h-10 rounded-full px-3 text-xs font-bold ${eq.id === e.id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8"}`}>{e.name}</button>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-white/5 p-4">
          <b>{eq.name}</b>
          <p className="text-[13px] text-[var(--dim)]">Nhóm cơ: {eq.muscle}. Nguy cơ: {eq.risk}.</p>
          {([["Mức tập", load, setLoad, 2.5, eq.max, eq.unit], ["Hiệp", sets, setSets, 1, 8, "hiệp"], ["Reps / hiệp", reps, setReps, 1, 30, "reps"]] as [string, number, (n: number) => void, number, number, string][]).map(([l, v, set, min, max, u]) => (
            <label key={l} className="mt-3 flex items-center gap-3 text-sm">
              <span className="w-24 shrink-0 text-xs text-[var(--dim)]">{l}</span>
              <input aria-label={l} type="range" min={min} max={max} step={l === "Mức tập" ? 2.5 : 1} value={v}
                onChange={e => set(+e.target.value)} className="min-w-0 flex-1" />
              <b className="num w-20 text-right">{v} {u}</b>
            </label>
          ))}
          <p className="pt-2 text-sm">Đốt khoảng <b className="text-[var(--accent)]">{kcal} kcal</b> · cường độ {Math.round(load / eq.max * 100)}% mức tối đa của máy</p>
        </div>
        <button type="button" disabled={game.actionsLeft <= 0} onClick={train}
          className="mt-4 min-h-14 w-full rounded-2xl bg-[var(--accent)] font-bold text-[var(--on-accent)] disabled:opacity-40">
          Tập buổi này (1 lượt)
        </button>
      </div>
    </Sheet>
  );
}
