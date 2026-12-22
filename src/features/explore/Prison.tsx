import { Bar, btn } from "@/components/ui";
import { PRISON_TASKS } from "@/data/lifeData";
import { log } from "@/game/log";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { NpcLine } from "./NpcLine";

export function Prison({ game, update }: { game: Game; update: UpdateFn }) {
  const cr = game.crime;
  if (!cr || cr.prisonYears <= 0) return (
    <div className="text-sm text-[#c6cddd]">
      <p>Bạn đang tự do{(cr?.record ?? 0) > 0 ? ` — án tích ${cr!.record} lần vẫn ảnh hưởng việc nhà nước/ngân hàng và visa, nhẹ dần theo những năm sạch` : ""}{(cr?.probation ?? 0) > 0 ? `, còn ${cr!.probation} năm quản chế/tái hòa nhập` : ""}.</p>
      <p className="pt-2 text-[var(--dim)]">Nếu một ngày phải vào đây: lao động, học nghề, trị liệu, bồi thường — điểm cải tạo đổi được thời gian, trong trần luật định.</p>
    </div>
  );
  const remaining = cr.prisonYears - cr.served;
  const cap = Math.max(1, Math.ceil((cr.sentence ?? cr.prisonYears) / 3));
  return (
    <div>
      <div className="rounded-3xl border border-[var(--coral)]/40 bg-[var(--surface2)] p-4">
        <b>Đang thụ án: còn {remaining} năm</b>
        <p className="text-xs text-[var(--dim)]">Án {cr.sentence ?? cr.prisonYears} năm · đã thụ {cr.served} · đã giảm {cr.reduced ?? 0}/{cap} năm (trần giảm án) · {cr.offenses.join(", ")}</p>
        <div className="pt-2"><Bar label="Điểm cải tạo" value={cr.good} color="#3ec6b8" /></div>
        <p className="pt-1 text-xs text-[var(--dim)]">Đủ 60 điểm được xét giảm 1 năm. Vi phạm kỷ luật sẽ mất điểm. Mỗi năm tăng tuổi là một năm thụ án.</p>
      </div>
      <NpcLine who="Quản giáo" line="“Người ta không đánh giá cậu bằng ngày vào đây. Bằng ngày cậu bước ra.”" />
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {PRISON_TASKS.map(t => (
          <button key={t.id} type="button" disabled={game.actionsLeft <= 0} className="rounded-3xl border border-[var(--border)] bg-[var(--surface2)] p-3.5 text-left disabled:opacity-40"
            onClick={() => update(g => {
              g.crime!.good = clamp(g.crime!.good + t.good); applyFx(g, t.fx);
              if (t.id === "hoc-nghe-tu") { g.skills ??= {}; g.skills["ky-thuat"] = clamp((g.skills["ky-thuat"] ?? 0) + 3); }
              const m = `${t.t}: điểm cải tạo ${g.crime!.good}/100. ${t.d}.`; log(g, m); return m;
            }, { act: "prison-activity", cost: 1 })}>
            <b className="text-sm">{t.t}</b><span className="block text-xs text-[var(--dim)]">{t.d} · +{t.good} điểm cải tạo</span>
          </button>
        ))}
      </div>
      <button type="button" disabled={cr.good < 60 || (cr.reduced ?? 0) >= cap} className={`${btn} mt-3 bg-[var(--teal)] text-black disabled:opacity-40`}
        onClick={() => update(g => {
          g.crime!.prisonYears = Math.max(g.crime!.served, g.crime!.prisonYears - 1);
          g.crime!.reduced = (g.crime!.reduced ?? 0) + 1; g.crime!.good = clamp(g.crime!.good - 60);
          const left = g.crime!.prisonYears - g.crime!.served;
          const m = left <= 0 ? "Hội đồng xét giảm án: bạn được thả trước hạn vì cải tạo tốt. Cánh cổng mở, nắng chói đến chảy nước mắt." : `Được giảm 1 năm án vì cải tạo tốt. Còn ${left} năm — thời gian giờ chạy về phía bạn.`;
          if (left <= 0) { g.crime!.prisonYears = 0; g.crime!.probation = 2; }
          log(g, m, "year"); return m;
        }, { act: "prison-review" })}>
        {(cr.reduced ?? 0) >= cap ? "Đã chạm trần giảm án" : cr.good < 60 ? `Xét giảm án — cần 60 điểm (hiện ${cr.good})` : "Nộp hồ sơ xét giảm 1 năm án"}</button>
      <button type="button" className={`${btn} mt-2 bg-white/8 text-sm`} onClick={() => update(g => {
        applyFx(g, { happy: 9, stress: -8, social: 5 });
        const m = "Ngày thăm gặp: người thân mang đồ ăn nhà và những câu chuyện ngoài kia. Bạn hứa một điều và định giữ nó."; log(g, m); return m;
      }, { act: "prison-visit", cost: 1 })}>Thăm gặp gia đình / viết thư</button>
    </div>
  );
}
