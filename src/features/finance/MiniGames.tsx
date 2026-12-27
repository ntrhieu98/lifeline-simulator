import { useEffect, useMemo, useRef, useState } from "react";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { ri, rng } from "@/game/random";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { dayIndex } from "./ClockBar";

/* ---------------- mini-game chơi thật ---------------- */
const QUIZ: [string, string[], number][] = [
  ["Thủ đô của Úc là?", ["Sydney", "Canberra", "Melbourne", "Perth"], 1],
  ["Sông dài nhất thế giới?", ["Amazon", "Nile", "Mekong", "Dương Tử"], 1],
  ["Năm 2026, công nghệ nào đang thay đổi việc làm mạnh nhất?", ["Máy fax", "AI tạo sinh", "Đĩa mềm", "Điện tín"], 1],
  ["Lãi kép 8%/năm: tiền gấp đôi sau khoảng?", ["3 năm", "9 năm", "20 năm", "50 năm"], 1],
  ["Đỉnh núi cao nhất Việt Nam?", ["Bà Đen", "Fansipan", "Langbiang", "Chứa Chan"], 1],
  ["Một trận marathon dài bao nhiêu?", ["21 km", "42,195 km", "50 km", "100 km"], 1],
  ["Nước nào đông dân nhất 2026?", ["Trung Quốc", "Ấn Độ", "Mỹ", "Indonesia"], 1],
  ["Trong cờ vua, quân nào đi chéo?", ["Xe", "Tượng", "Mã", "Tốt"], 1],
];

export function MiniGames({ game, update, onClose }: { game: Game; update: UpdateFn; onClose: () => void }) {
  const [tab, setTab] = useState<"quiz" | "fish" | "penalty" | "lottery">("quiz");
  const [qi, setQi] = useState(0); const [score, setScore] = useState(0);
  const [pos, setPos] = useState(0); const [fishing, setFishing] = useState(false);
  const raf = useRef(0);
  const [result, setResult] = useState("");
  const questions = useMemo(() => [...QUIZ].sort(() => 0.5 - ((game.seed + dayIndex(game)) % 10) / 10).slice(0, 5), []); // eslint-disable-line
  useEffect(() => {
    if (!fishing) return;
    let t0 = performance.now();
    const loop = (t: number) => { setPos(Math.abs(((t - t0) / 900) % 2 - 1)); raf.current = requestAnimationFrame(loop); };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [fishing]);
  const finishQuiz = (s: number) => {
    update(g => {
      applyFx(g, { smart: s * 2, happy: s >= 4 ? 10 : 3, fame: s === 5 ? 4 : 0, money: s === 5 ? 500 : 0 });
      const msg = `Quiz kiến thức: đúng ${s}/5.${s === 5 ? " Hoàn hảo — thưởng 500 USD và một tràng vỗ tay." : ""}`;
      log(g, msg); return msg;
    }, { act: "quiz", cost: 1 });
    onClose();
  };
  const q = questions[qi];
  return (
    <div>
      <h3 className="text-xl font-black">Trò chơi</h3>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {([["quiz", "Quiz kiến thức"], ["fish", "Câu cá"], ["penalty", "Sút penalty"], ["lottery", "Xổ số 18+"]] as const)
          .filter(([id]) => id !== "lottery" || game.age >= 18).map(([id, t]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => { setTab(id); setResult(""); }}
              className={`min-h-10 rounded-full px-3.5 text-xs font-bold ${tab === id ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{t}</button>
          ))}
      </div>
      {tab === "quiz" && q && (
        <div className="mt-4">
          <p className="text-xs text-[var(--dim)]">Câu {qi + 1}/5 · đúng {score}</p>
          <b className="block py-2 text-lg">{q[0]}</b>
          <div className="grid gap-2 sm:grid-cols-2">
            {q[1].map((a, i) => (
              <button key={a} type="button" onClick={() => {
                const s = score + (i === q[2] ? 1 : 0);
                setScore(s);
                if (qi >= 4) finishQuiz(s); else setQi(qi + 1);
              }} className="min-h-12 rounded-2xl border border-[var(--border)] bg-white/5 px-4 text-left font-semibold">{a}</button>
            ))}
          </div>
        </div>
      )}
      {tab === "fish" && (
        <div className="mt-4">
          <p className="text-sm text-[var(--dim)]">Bờ hồ lúc hoàng hôn. Bấm <b>Giật cần</b> khi phao vào vùng xanh — càng giữa cá càng to.</p>
          <div className="relative mt-3 h-10 overflow-hidden rounded-full bg-gradient-to-r from-[#223337] via-[#3f6f70] to-[#223337]">
            <div className="absolute inset-y-0 bg-emerald-400/45" style={{ left: "42%", width: "16%" }} />
            <div className="absolute inset-y-0 bg-emerald-300/70" style={{ left: "48%", width: "4%" }} />
            <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-xl" style={{ left: `${pos * 100}%` }}>🎣</span>
          </div>
          {result && <p className="pt-3 text-sm">{result}</p>}
          {!fishing
            ? <button type="button" onClick={() => { setFishing(true); setResult(""); }} className="mt-3 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] font-bold text-[var(--text)]">Quăng cần</button>
            : <button type="button" onClick={() => {
                setFishing(false);
                const d = Math.abs(pos - 0.5);
                const msg = d < 0.02 ? "CÁ TRẮM 6,2 KG! Cả bờ hồ xúm lại chụp ảnh." : d < 0.08 ? "Một con cá chép 2,4 kg — bữa tối nay sang rồi." : d < 0.2 ? "Cá rô nhỏ, bạn thả lại." : "Giật hụt. Cá cười bạn từ dưới nước.";
                setResult(msg);
                update(g => { applyFx(g, { happy: d < 0.08 ? 11 : 4, stress: -9, fame: d < 0.02 ? 3 : 0 }); log(g, `Câu cá: ${msg}`); }, { act: "fishing", cost: 1, silent: true });
              }} className="mt-3 min-h-12 w-full rounded-2xl bg-[var(--accent)] font-bold text-[var(--on-accent)]">Giật cần!</button>}
        </div>
      )}
      {tab === "penalty" && (
        <div className="mt-4">
          <p className="text-sm text-[var(--dim)]">Phút 90, chấm phạt đền. Chọn góc sút — thủ môn cũng đang đoán.</p>
          <div className="mx-auto mt-3 grid max-w-sm grid-cols-3 gap-1.5 rounded-2xl border-4 border-white/70 bg-[#1d4a2e] p-2">
            {["Góc cao trái", "Giữa cao", "Góc cao phải", "Góc thấp trái", "Giữa thấp", "Góc thấp phải"].map((t, i) => (
              <button key={t} type="button" aria-label={`Sút ${t}`} onClick={() => {
                const keeper = ri(0, 5);
                const goal = keeper !== i && Math.random() > 0.12;
                const msg = goal ? `VÀOOOO! Bóng găm vào ${t.toLowerCase()}, thủ môn đứng nhìn.` : keeper === i ? "Thủ môn đoán đúng góc, đẩy bóng ra!" : "Bóng bay qua xà. Cả sân ôm đầu.";
                setResult(msg);
                update(g => {
                  g.sportSkill ??= {}; g.sportSkill.football = clamp((g.sportSkill.football ?? 20) + (goal ? 3 : 1));
                  applyFx(g, { happy: goal ? 12 : -4, social: 4, health: 3 }); log(g, `Penalty: ${msg}`);
                }, { act: "penalty", cost: 1, silent: true });
              }} className="grid h-16 place-items-center rounded-lg bg-white/8 text-xl transition hover:bg-white/20">⚽</button>
            ))}
          </div>
          {result && <p className="pt-3 text-center text-sm font-semibold">{result}</p>}
        </div>
      )}
      {tab === "lottery" && (
        <div className="mt-4">
          <p className="text-sm text-[var(--dim)]">Vé 10 USD, giải độc đắc 2 triệu. Xác suất thật của game: gần như không — đúng như đời.</p>
          {result && <p className="pt-3 text-sm font-semibold">{result}</p>}
          <button type="button" onClick={() => {
            let outcomeMsg = "";
            const ok = update(g => {
              if (g.money < 10) return { ok: false, msg: "Chưa đủ 10 USD để mua vé xổ số." };
              const r = rng(g.seed + gameDay(g) * 977 + (g.ledger?.length ?? 0) * 31)();
              const win = r < 0.0008 ? 2000000 : r < 0.01 ? 5000 : r < 0.08 ? 120 : r < 0.22 ? 20 : 0;
              outcomeMsg = win >= 2000000 ? "ĐỘC ĐẮC 2 TRIỆU USD!!! Đời bạn rẽ sang trang khác ngay tối nay."
                : win ? `Trúng ${win.toLocaleString("vi-VN")} USD!` : "Không trúng. 10 USD mua một buổi tối mơ mộng.";
              applyFx(g, { moneyExact: win - 10, happy: win ? 14 : -1, fame: win >= 2000000 ? 15 : 0 });
              log(g, `Xổ số: ${outcomeMsg}`, win >= 5000 ? "year" : "life");
              return { ok: true, msg: outcomeMsg };
            }, { act: "lottery", silent: true });
            if (ok && outcomeMsg) setResult(outcomeMsg);
          }} className="mt-3 min-h-12 w-full rounded-2xl bg-[var(--accent)] font-bold text-[var(--on-accent)]">Mua 1 vé (10 USD)</button>
        </div>
      )}
    </div>
  );
}
