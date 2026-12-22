import { HeartPulse } from "lucide-react";
import { Bar, btn } from "@/components/ui";
import { DISEASES } from "@/data/lifeData";
import { costOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { pick, ri } from "@/game/random";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { NpcLine } from "./NpcLine";

export function Hospital({ game, update }: { game: Game; update: UpdateFn }) {
  const c = countryOf(game.country);
  const conds = game.medical?.conditions ?? [];
  const insured = game.medical?.insured || game.bank?.insured;
  const disc = insured ? 0.2 : game.age < 18 ? 0.3 : 1;
  return (
    <div>
      <p className="text-sm text-[#c6cddd]">Sảnh tiếp nhận, y tá đo huyết áp, bác sĩ khám, xét nghiệm, nhà thuốc và lịch tái khám. {insured ? "Bảo hiểm chi trả 80%." : game.age < 18 ? "Gia đình/y tế trẻ em đỡ phần lớn chi phí." : "Chưa có bảo hiểm — chi phí tự trả 100%. Mua ở Shopping → Dịch vụ."}</p>
      <NpcLine who="Y tá trưởng" line={conds.length ? `“Anh/chị có ${conds.length} vấn đề đang theo dõi. Bác sĩ chờ ở phòng 3, đừng để lâu thêm.”` : "“Khám định kỳ là thói quen của người sống lâu đó ạ.”"} />
      <button type="button" disabled={game.actionsLeft <= 0} className={`${btn} mt-4 bg-[var(--teal)] text-black disabled:opacity-40`}
        onClick={() => update(g => {
          const cost = Math.round(costOf(g, 260) * disc);
          if (g.money < cost && g.age >= 18) return `Khám tổng quát cần ${moneyFmt(cost, c)}.`;
          g.money -= cost; g.medical ??= { conditions: [] }; g.medical.lastCheck = g.year;
          applyFx(g, { health: 6, stress: -6 });
          const found = !g.medical.conditions.length && Math.random() < 0.3;
          if (found) {
            const [id, name] = pick(Object.entries({ "huyet-ap": "Tăng huyết áp giai đoạn sớm", "can-thi": "Cận thị", "beo-phi": "Mỡ máu cao", "mat-ngu": "Rối loạn giấc ngủ" }));
            g.medical.conditions.push({ id, name, sev: ri(18, 34), since: g.year });
            const m = `Khám tổng quát (−${moneyFmt(cost, c)}): phát hiện sớm ${name.toLowerCase()} khi còn nhẹ. Bác sĩ: “Phát hiện lúc này là may mắn do anh/chị tự tạo.”`;
            log(g, m); return m;
          }
          const m = `Khám tổng quát xong (−${moneyFmt(cost, c)}): huyết áp, máu, tim phổi đều được rà soát. Sức khỏe +6, đầu óc nhẹ hẳn.`;
          log(g, m); return m;
        }, { act: "medical-check", cost: 1 })}>
        <HeartPulse size={17} /> Khám tổng quát · {moneyFmt(Math.round(costOf(game, 260) * disc), c)}
      </button>
      {!conds.length && <p className="mt-3 rounded-2xl bg-white/5 p-3 text-sm text-[var(--dim)]">Chưa có bệnh đang theo dõi. Bệnh có thể đến theo tuổi, lối sống, stress và độ khó — bỏ khám thì bệnh nặng dần, có cảnh báo mỗi năm.</p>}
      <div className="mt-3 space-y-2.5">
        {conds.map(cd => {
          const d = DISEASES[cd.id] ?? { doctor: "Bác sĩ nội", test: "Xét nghiệm", med: "Thuốc theo đơn", cost: 300, advice: "Tái khám đúng hẹn." };
          const cost = Math.round(costOf(game, d.cost) * disc * (0.7 + cd.sev / 80));
          return (
            <article key={cd.id} className="rounded-3xl border border-[var(--coral)]/35 bg-[var(--surface2)] p-4">
              <div className="flex justify-between gap-2"><b>{cd.name}</b><span className={`num shrink-0 rounded-full px-2.5 py-1 text-xs font-black ${cd.sev > 65 ? "bg-[var(--coral)] text-black" : "bg-[var(--accent)]/20 text-[var(--accent)]"}`}>mức {cd.sev}/100</span></div>
              <Bar label="Nghiêm trọng" value={cd.sev} color="#f06a6a" />
              <p className="pt-2 text-sm text-[#c6cddd]"><b>{d.doctor}:</b> {d.test}. Điều trị: {d.med}.<br /><span className="text-[var(--dim)]">Dặn dò: {d.advice} Từ năm {cd.since}; bỏ điều trị bệnh nặng thêm mỗi năm.</span></p>
              <button type="button" disabled={game.actionsLeft <= 0} className="mt-3 min-h-11 w-full rounded-xl bg-white font-black text-black disabled:opacity-40"
                onClick={() => update(g => {
                  if (g.money < cost && g.age >= 18) return `Điều trị cần ${moneyFmt(cost, c)}${insured ? "" : " — bảo hiểm sẽ giảm 80%"}. Việc kiếm tiền nhanh hoặc vay ngân hàng là đường phục hồi.`;
                  g.money -= cost;
                  const cured = Math.random() < (cd.sev < 55 ? 0.82 : 0.5);
                  if (cured) { g.medical!.conditions = g.medical!.conditions.filter(x => x.id !== cd.id); applyFx(g, { health: 12, happy: 8, stress: -8 }); }
                  else { const x = g.medical!.conditions.find(y => y.id === cd.id)!; x.sev = clamp(x.sev - ri(22, 38)); applyFx(g, { health: 7, stress: -5 }); }
                  const m = cured ? `${cd.name} đã điều trị dứt điểm (−${moneyFmt(cost, c)}). ${d.doctor} dặn: “${d.advice}”` : `${cd.name} đỡ rõ sau điều trị (−${moneyFmt(cost, c)}), cần tái khám và uống thuốc đều. Y tá đã hẹn lịch cho bạn.`;
                  log(g, m); return m;
                }, { act: "medical-treat", cost: 1 })}>
                Khám & điều trị · {moneyFmt(cost, c)}{insured ? " (bảo hiểm −80%)" : ""}</button>
            </article>
          );
        })}
      </div>
      <button type="button" disabled={game.actionsLeft <= 0 || game.age < 12} className={`${btn} mt-3 bg-white/9 text-sm disabled:opacity-40`}
        onClick={() => update(g => {
          const cost = Math.round(costOf(g, 180) * disc); g.money -= cost;
          applyFx(g, { stress: -18, happy: 8, health: 4 }); g.burnout = clamp((g.burnout ?? 20) - 22);
          const m = `Buổi trị liệu tâm lý (−${moneyFmt(cost, c)}): gọi tên được những thứ đè nặng mấy tháng nay. Burnout giảm, giấc ngủ sâu hơn.`;
          log(g, m); return m;
        }, { act: "therapy", cost: 1 })}>Trị liệu tâm lý / sức khỏe tinh thần</button>
    </div>
  );
}
