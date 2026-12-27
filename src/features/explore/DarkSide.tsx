import { useState } from "react";
import { Scale } from "lucide-react";
import { Bar, btn, Locked, Sheet } from "@/components/ui";
import { DARK_JOBS } from "@/data/lifeData";
import { makeCheckpoint } from "@/features/timeline/Saves";
import { costOf, diffOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

export function Dark({ game, update }: { game: Game; update: UpdateFn }) {
  const c = countryOf(game.country);
  const D = diffOf(game);
  const [trial, setTrial] = useState<string | null>(null);
  const heat = game.crime?.heat ?? 0;
  if (game.age < 18) return <Locked text="Mặt tối chỉ mở cho người trưởng thành. Trẻ em trong game luôn có người giám hộ và đường an toàn." />;
  if ((game.crime?.prisonYears ?? 0) > 0) return <p className="text-sm">Bạn đang thụ án. Vào Nhà tù / Trại cải tạo để làm nhiệm vụ cải tạo.</p>;

  const sentence = (offense: string, mode: "luat-su" | "nhan-toi" | "tu-bao") => {
    setTrial(null);
    update(g => {
      g.crime ??= { heat: 0, record: 0, prisonYears: 0, served: 0, good: 0, offenses: [] };
      const evidence = g.crime.heat;
      let years = Math.max(1, Math.round((evidence / 26 + (g.crime.record)) * (game.difficulty === "sinh-ton" ? 1.4 : game.difficulty === "kho" ? 1.2 : 1)));
      let note = "";
      if (mode === "luat-su") {
        const fee = costOf(g, 6000); g.money -= fee;
        if (evidence < 55 && Math.random() < 0.45) { g.crime.heat = 18; const m = `Luật sư giỏi (−${moneyFmt(fee, c)}) đánh sập chứng cứ yếu: trắng án, nhưng cảnh sát nhớ mặt bạn. Dấu vết còn ${g.crime.heat}/100.`; log(g, m, "year"); return m; }
        years = Math.max(1, years - 1); note = ` Luật sư (−${moneyFmt(fee, c)}) giảm được một năm.`;
      }
      if (mode === "nhan-toi") { years = Math.max(1, Math.ceil(years * 0.7)); note = " Nhận tội và bồi thường giúp giảm án."; g.money -= costOf(g, 2500); }
      g.crime.prisonYears = years; g.crime.sentence = years; g.crime.served = 0; g.crime.good = 0; g.crime.reduced = 0;
      g.crime.record += 1; g.crime.offenses.push(offense); g.crime.heat = 25; g.career = null;
      applyFx(g, { happy: -18, stress: 16, fame: -8 });
      const m = `⚖️ Tòa tuyên ${years} năm tù vì ${offense.toLowerCase()}.${note} Gia đình lặng đi trong phòng xử. Cải tạo tốt có thể được xét giảm án (có trần) — vào Nhà tù trong Khám phá.`;
      log(g, m, "year"); return m;
    }, { act: "crime-court" });
  };

  return (
    <div>
      <div className="rounded-2xl bg-[var(--coral)]/10 p-3">
        <Bar label="Dấu vết / điều tra" value={heat} color="var(--coral)" />
        <p className="pt-1.5 text-xs text-[var(--soft)]">{heat < 30 ? "Cảnh sát chưa để ý. Dừng lúc này là dễ nhất." : heat < 60 ? "⚠ Đã có hồ sơ theo dõi. Mỗi việc nữa đều cộng dồn chứng cứ." : "🚨 Điều tra đang khép vòng. Việc tiếp theo rất dễ là còng tay."} Án tích: {game.crime?.record ?? 0} · tiền nhanh luôn có hóa đơn.</p>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {DARK_JOBS.map(j => (
          <button key={j.id} type="button" className="rounded-3xl border border-[var(--border)] bg-[var(--surface2)] p-4 text-left disabled:opacity-40"
            onClick={() => {
              void makeCheckpoint(game, "milestone", `Trước hành động mặt tối · ${game.age} tuổi`);
              let arrested = false;
              update(g => {
                g.crime ??= { heat: 0, record: 0, prisonYears: 0, served: 0, good: 0, offenses: [] };
                const pay = Math.round(costOf(g, j.pay) * (0.6 + Math.random() * 0.8));
                g.crime.heat = clamp(g.crime.heat + Math.round(j.heat * D.heat * (0.8 + Math.random() * 0.6)));
                g.money += pay; applyFx(g, { stress: 11, happy: 3, social: -3 });
                arrested = Math.random() < Math.max(0, (g.crime.heat - 38) / 85);
                const m = arrested
                  ? `Đèn xanh đỏ khép lại ở cuối phố. “Anh/chị bị bắt để điều tra ${j.name.toLowerCase()}.” Tiền ${moneyFmt(pay, c)} vừa cầm chưa kịp ấm.`
                  : `${j.name}: +${moneyFmt(pay, c)} tiền mặt. Dấu vết điều tra giờ ${g.crime.heat}/100 — nó không tự biến mất nhanh đâu.`;
                log(g, m); return m;
              }, { act: "crime-job", cost: 1 });
              if (arrested) setTimeout(() => setTrial(j.name), 350);
            }}>
            <b className="text-sm">{j.name}</b>
            <span className="block text-xs text-[var(--dim)]">{j.desc}</span>
            <span className="num mt-1 block text-xs font-black text-[var(--coral)]">~{moneyFmt(costOf(game, j.pay), c)} · dấu vết +{Math.round(j.heat * D.heat)}</span>
          </button>
        ))}
      </div>
      <button type="button" className={`${btn} mt-3 bg-[var(--teal)] text-[var(--on-teal)]`} onClick={() => update(g => {
        g.crime ??= { heat: 0, record: 0, prisonYears: 0, served: 0, good: 0, offenses: [] };
        g.crime.heat = clamp(g.crime.heat - 22); applyFx(g, { happy: 8, stress: -10 });
        const m = "Bạn rời nhóm, trả nốt món nợ và cắt liên lạc. Hoàn lương không ồn ào — nó chỉ là mỗi ngày chọn lại điều đúng."; log(g, m); return m;
      }, { act: "crime-quit", cost: 1 })}>Hoàn lương: rời nhóm, giảm dấu vết</button>
      {trial && (
        <Sheet onClose={() => sentence(trial, "tu-bao")} label="Phiên tòa">
          <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[.18em] text-[var(--coral)]"><Scale size={15} /> Điều tra → Phiên tòa</p>
          <h3 className="mt-1 text-2xl font-black">Bị truy tố: {trial}</h3>
          <p className="pt-2 text-sm text-[var(--soft)]">Chứng cứ {heat}/100, án tích {game.crime?.record ?? 0}. Kết quả phụ thuộc chứng cứ và cách bạn đối diện — không phải một lần tung xúc xắc mù.</p>
          <div className="mt-4 space-y-2">
            <button type="button" onClick={() => sentence(trial, "luat-su")} className={`${btn} border border-[var(--border)] bg-[var(--surface2)] text-[var(--text)]`}>Thuê luật sư giỏi · {moneyFmt(costOf(game, 6000), c)}</button>
            <button type="button" onClick={() => sentence(trial, "nhan-toi")} className={`${btn} bg-[var(--teal)] text-[var(--on-teal)]`}>Nhận tội + bồi thường nạn nhân (giảm án)</button>
            <button type="button" onClick={() => sentence(trial, "tu-bao")} className={`${btn} bg-white/8 text-sm`}>Tự bào chữa, phó mặc</button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
