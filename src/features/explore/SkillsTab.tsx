import { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";
import { Bar, card, Chips, Locked, Tile } from "@/components/ui";
import { CAREERS } from "@/data/content";
import { CERTS, skillLevel, SKILLS } from "@/data/lifeData";
import { costOf, diffOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { ri } from "@/game/random";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

const MILESTONES = [25, 45, 65, 85, 100];
const nextMilestone = (v: number) => MILESTONES.find(m => v < m) ?? 100;

/** Cặp kỹ năng bổ trợ nhau ngoài đời: đủ cả hai thì dạy kèm/nhận việc được giá hơn. */
const SYNERGY: [string, string, string][] = [
  ["lap-trinh", "giao-tiep", "Dev biết trình bày: phỏng vấn, lead và freelance đều dễ hơn"],
  ["ban-hang", "thiet-ke", "Bán hàng + hình ảnh: shop/livestream có thương hiệu riêng"],
  ["thanh-nhac", "nhay", "Hát + nhảy: nền idol/sân khấu"],
  ["kinh-doanh", "tai-chinh", "Kinh doanh + tài chính: đọc dòng tiền như đọc bản đồ"],
  ["ngoai-ngu", "viet", "Ngoại ngữ + viết: dịch thuật, nội dung quốc tế"],
  ["the-luc", "vo", "Thể lực + võ: huấn luyện viên, tự vệ, kỷ luật"],
  ["nau-an", "kinh-doanh", "Nấu ăn + kinh doanh: từ bếp trưởng tới chủ quán"],
  ["y", "giao-tiep", "Y + giao tiếp: bệnh nhân tin, đồng nghiệp nể"],
];

export function SkillsTab({ game, update, practice, onFocus }: { game: Game; update: UpdateFn; practice?: { id: string }; onFocus: () => void }) {
  const c = countryOf(game.country);
  const [kind, setKind] = useState("Tất cả");
  useEffect(() => {
    if (!practice) return;
    const skill = SKILLS.find(s => s.id === practice.id);
    if (skill && kind !== "Tất cả" && kind !== skill.kind) {
      setKind(skill.kind);
      return;
    }
    const entry = document.getElementById(`skill-${practice.id}`);
    entry?.focus({ preventScroll: true });
    entry?.scrollIntoView({ block: "center" });
    onFocus();
  }, [practice, kind, onFocus]);
  const vals = SKILLS.map(s => ({ s, v: game.skills?.[s.id] ?? 0 })).sort((a, b) => b.v - a.v);
  const top = vals.filter(x => x.v > 0).slice(0, 3);
  const total = vals.reduce((a, x) => a + x.v, 0);
  const teachable = vals.filter(x => x.v >= 45);
  const synergyOn = SYNERGY.filter(([a, b]) => (game.skills?.[a] ?? 0) >= 35 && (game.skills?.[b] ?? 0) >= 35);
  const synergyNear = SYNERGY.filter(([a, b]) => !synergyOn.some(x => x[0] === a) && (game.skills?.[a] ?? 0) + (game.skills?.[b] ?? 0) >= 45)
    .slice(0, 2);
  const certReady = CERTS.filter(ct => ct.skill && !(game.certs ?? []).includes(ct.id) && (game.skills?.[ct.skill] ?? 0) >= ct.skillMin && game.edu >= ct.edu);
  const careerSkill = game.career ? CAREERS.find(x => x.id === game.career!.id)?.skill : undefined;
  return (
    <main className="px-4 pt-4">
      <h2 className="flex items-center gap-2 text-xl font-black"><GraduationCap size={21} className="text-[var(--accent)]" /> Kỹ năng mềm, cứng, nghệ thuật, thể chất</h2>
      <p className="text-sm text-[var(--dim)]">Ba đường thật: học khóa (nhanh, tốn tiền), tự luyện (chậm, gần như miễn phí), và khi đủ giỏi (≥45) thì dạy kèm/nhận việc bằng chính kỹ năng đó. Stress quá cao thì học không vào — thư giãn trước.</p>
      <section className={`${card} mt-3`} aria-label="Hồ sơ kỹ năng">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <b>Hồ sơ năng lực</b>
          <span className="num text-sm text-[var(--dim)]">tổng {total} điểm · {vals.filter(x => x.v >= 45).length} kỹ năng thành thạo+ · {teachable.length} dạy kèm được</span>
        </div>
        {top.length
          ? <div className="mt-2.5 space-y-1.5">{top.map(({ s, v }) => <Bar key={s.id} label={s.name} value={v} color="var(--teal)" />)}</div>
          : <p className="pt-2 text-sm text-[var(--dim)]">Chưa có kỹ năng nào được ghi nhận. Chọn một kỹ năng dưới đây và học/tự luyện — hồ sơ này sẽ là bằng chứng khi phỏng vấn, thi chứng chỉ và đàm phán lương.</p>}
        {!!synergyOn.length && <p className="pt-2.5 text-sm"><b className="text-[var(--teal)]">Cặp bổ trợ đang mở:</b> {synergyOn.map(([a, b, d]) => `${SKILLS.find(s => s.id === a)?.name} + ${SKILLS.find(s => s.id === b)?.name} — ${d}`).join(" · ")}. Dạy kèm/nhận việc bằng các kỹ năng này được cộng giá.</p>}
        {!!synergyNear.length && <p className="pt-1.5 text-[13px] text-[var(--dim)]">Sắp mở cặp bổ trợ: {synergyNear.map(([a, b]) => `${SKILLS.find(s => s.id === a)?.name} ${game.skills?.[a] ?? 0}/35 + ${SKILLS.find(s => s.id === b)?.name} ${game.skills?.[b] ?? 0}/35`).join(" · ")}.</p>}
        {!!certReady.length && <p className="pt-1.5 text-[13px]"><b className="text-[var(--accent)]">Đủ điều kiện thi chứng chỉ:</b> {certReady.map(ct => ct.name).join(", ")} — vào Nghề → Chứng chỉ để thi.</p>}
        {careerSkill && <p className="pt-1.5 text-[13px] text-[var(--dim)]">Nghề hiện tại dùng <b className="text-[var(--text)]">{SKILLS.find(s => s.id === careerSkill)?.name} {game.skills?.[careerSkill] ?? 0}/100</b> — kỹ năng này càng cao, nhiệm vụ càng dễ đậu và thăng chức càng nhanh.</p>}
      </section>
      <Chips items={["Tất cả", "mềm", "cứng", "nghệ thuật", "thể chất"]} value={kind} onChange={setKind} label="Loại kỹ năng" />
      <div className="grid gap-2.5 sm:grid-cols-2">
        {SKILLS.filter(s => kind === "Tất cả" || s.kind === kind).map(s => {
          const v = game.skills?.[s.id] ?? 0;
          const cost = game.age < 18 ? 0 : costOf(game, s.cost);
          return (
            <article key={s.id} id={`skill-${s.id}`} tabIndex={-1} className="focus:outline-2 focus:outline-[var(--teal)] rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-start gap-3">
                <Tile icon={s.icon} id={s.id} />
                <div className="min-w-0 flex-1">
                  <b className="leading-tight">{s.name}</b>
                  <p className="text-xs text-[var(--dim)]">{s.kind} · {s.where}</p>
                  <p className="text-xs font-bold text-[var(--teal)]">Mở khóa: {s.opens}</p>
                </div>
                <span className="shrink-0 rounded-full bg-white/8 px-2.5 py-1 text-[11px] font-black">{skillLevel(v)}</span>
              </div>
              <p className="py-2 text-sm text-[var(--soft)]">{s.desc}</p>
              <Bar label="Cấp độ" value={v} color="var(--teal)" />
              <p className="num pt-1.5 text-xs text-[var(--dim)]">
                {v >= 100 ? "Đã chạm trần 100 — giờ là lúc dạy người khác." : `Mốc tiếp theo: ${nextMilestone(v)} (${skillLevel(nextMilestone(v))}) · còn ${nextMilestone(v) - v} điểm ≈ ${Math.max(1, Math.ceil((nextMilestone(v) - v) / 3))} khóa học`}
                {" · "}{CAREERS.filter(x => x.skill === s.id).length} nghề dùng kỹ năng này
                {CERTS.filter(ct => ct.skill === s.id).map(ct => ` · ${ct.name} cần ≥${ct.skillMin}${(game.certs ?? []).includes(ct.id) ? " ✓ đã có" : ""}`).join("")}
                {v >= 45 ? " · dạy kèm/nhận việc được" : v >= 25 ? " · đạt 45 để dạy kèm kiếm tiền" : ""}
              </p>
              {game.age < s.minAge
                ? <div className="pt-2"><Locked text={`Mở từ ${s.minAge} tuổi (hiện ${game.age}).`} /></div>
                : <div className="mt-3 space-y-2">
                  <button type="button" className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface2)] font-bold text-[var(--text)] disabled:opacity-40"
                    onClick={() => update(g => {
                      if (g.money < cost) return `Khóa ${s.name} cần ${moneyFmt(cost, c)}.`;
                      g.money -= cost; g.skills ??= {};
                      const D = diffOf(g);
                      if (g.stats.stress > 82 && Math.random() < 0.5) { applyFx(g, { stress: 5 }); return `Stress ${g.stats.stress}/100 — học ${s.name} không vào chữ nào. Thư giãn/ngủ đủ rồi quay lại, tiền học phí coi như bài học.`; }
                      const gain = Math.max(1, Math.min(5, Math.round((ri(3, 6) - v / 30) * (2 - D.price)))); // khóa học cả kỳ: +1–5, càng giỏi càng chậm
                      g.skills[s.id] = clamp(v + gain);
                      applyFx(g, { smart: 3, stress: 4, happy: 4 });
                      const m = `${s.name} tại ${s.where}: ${v} → ${g.skills[s.id]}/100 (${skillLevel(g.skills[s.id]!)})${cost ? `, −${moneyFmt(cost, c)}` : ", gia đình lo học phí"}.`;
                      log(g, m); return m;
                    }, { act: "skill-course", cost: 1 })}>
                    Học {s.name}{cost ? ` · ${moneyFmt(cost, c)}` : " · gia đình lo"}</button>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" className="min-h-11 rounded-xl bg-white/9 px-2 text-[13px] font-bold disabled:opacity-40"
                      onClick={() => update(g => {
                        g.skills ??= {};
                        const cur = g.skills[s.id] ?? 0;
                        if (g.stats.stress > 88) { applyFx(g, { stress: 4 }); return `Tự luyện ${s.name} khi stress ${g.stats.stress}/100 chỉ thêm mệt. Nghỉ ngơi trước — kỹ năng không chạy trốn.`; }
                        const gain = cur >= 85 ? 1 : ri(1, 3);
                        g.skills[s.id] = clamp(cur + gain);
                        applyFx(g, { stress: 3, happy: 3, smart: 1 });
                        const m = `Tự luyện ${s.name} hai tuần (tài liệu miễn phí, kỷ luật tự thân): ${cur} → ${g.skills[s.id]}/100. Chậm hơn khóa học nhưng không tốn học phí.`;
                        log(g, m); return m;
                      }, { act: "skill-practice", cost: 1 })}>
                      Tự luyện · miễn phí, +1–3</button>
                    <button type="button" disabled={v < 45 || game.age < 16} className="min-h-11 rounded-xl bg-[var(--teal)]/18 px-2 text-[13px] font-black text-[var(--teal)] disabled:opacity-40"
                      onClick={() => update(g => {
                        const cur = g.skills?.[s.id] ?? 0;
                        if (cur < 45) return `Dạy kèm ${s.name} cần thành thạo ≥45 (hiện ${cur}). Học viên trả tiền cho người giỏi thật.`;
                        const syn = SYNERGY.some(([a, b]) => (a === s.id || b === s.id) && (g.skills?.[a] ?? 0) >= 35 && (g.skills?.[b] ?? 0) >= 35);
                        const gross = Math.round(costOf(g, 260 + cur * 7) * (syn ? 1.3 : 1) * (0.8 + Math.random() * 0.5));
                        const got = applyFx(g, { money: gross, stress: 5, social: 4, happy: 5, fame: cur >= 85 ? 3 : 1 });
                        g.skills ??= {}; g.skills[s.id] = clamp(cur + 1); // dạy là học lại sâu nhất
                        const m = `Dạy kèm/nhận việc ${s.name} mười ngày: +${moneyFmt(got.money ?? gross, c)}${syn ? " (cộng giá nhờ cặp kỹ năng bổ trợ)" : ""}, và chính bạn cũng lên ${g.skills[s.id]}/100 vì dạy người khác buộc phải hiểu thật.`;
                        log(g, m); return m;
                      }, { act: "skill-teach", cost: 1 })}>
                      {v < 45 ? `Dạy kèm · cần ≥45 (hiện ${v})` : `Dạy kèm ${s.name} · kiếm tiền`}</button>
                  </div>
                </div>}
            </article>
          );
        })}
      </div>
    </main>
  );
}
