// Địa điểm đời sống: danh sách option theo nhóm (shell-first, không 3D),
// bệnh viện có bác sĩ/y tá/bệnh/thuốc/bảo hiểm, casino, đua xe/đua ngựa,
// mặt tối → điều tra → tòa → tù/cải tạo, trung tâm kỹ năng.
import { useState } from "react";
import { Coins, GraduationCap, HeartPulse, Scale, Search, Shield, Star, TriangleAlert } from "lucide-react";
import { ageRulesOf, applyFx, clamp, costOf, countryOf, diffOf, fxText, log, moneyFmt, pick, ri, type Game, type UpdateFn } from "@/game/engine";
import { CAREERS } from "@/data/content";
import { CERTS, DARK_JOBS, DISEASES, PLACES, PRISON_TASKS, SKILLS, skillLevel, tintOf, ICONS, type Place } from "@/data/lifeData";
import { Bar, Chips, Locked, Sheet, Tile, btn, card } from "@/components/ui";
import { makeCheckpoint } from "@/features/timeline/Saves";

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
export function SkillsTab({ game, update }: { game: Game; update: UpdateFn }) {
  const c = countryOf(game.country);
  const [kind, setKind] = useState("Tất cả");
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
          ? <div className="mt-2.5 space-y-1.5">{top.map(({ s, v }) => <Bar key={s.id} label={s.name} value={v} color="#3ec6b8" />)}</div>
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
            <article key={s.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-start gap-3">
                <Tile icon={s.icon} id={s.id} />
                <div className="min-w-0 flex-1">
                  <b className="leading-tight">{s.name}</b>
                  <p className="text-xs text-[var(--dim)]">{s.kind} · {s.where}</p>
                  <p className="text-xs font-bold text-[var(--teal)]">Mở khóa: {s.opens}</p>
                </div>
                <span className="shrink-0 rounded-full bg-white/8 px-2.5 py-1 text-[11px] font-black">{skillLevel(v)}</span>
              </div>
              <p className="py-2 text-sm text-[#c6cddd]">{s.desc}</p>
              <Bar label="Cấp độ" value={v} color="#3ec6b8" />
              <p className="num pt-1.5 text-xs text-[var(--dim)]">
                {v >= 100 ? "Đã chạm trần 100 — giờ là lúc dạy người khác." : `Mốc tiếp theo: ${nextMilestone(v)} (${skillLevel(nextMilestone(v))}) · còn ${nextMilestone(v) - v} điểm ≈ ${Math.max(1, Math.ceil((nextMilestone(v) - v) / 3))} khóa học`}
                {" · "}{CAREERS.filter(x => x.skill === s.id).length} nghề dùng kỹ năng này
                {CERTS.filter(ct => ct.skill === s.id).map(ct => ` · ${ct.name} cần ≥${ct.skillMin}${(game.certs ?? []).includes(ct.id) ? " ✓ đã có" : ""}`).join("")}
                {v >= 45 ? " · dạy kèm/nhận việc được" : v >= 25 ? " · đạt 45 để dạy kèm kiếm tiền" : ""}
              </p>
              {game.age < s.minAge
                ? <div className="pt-2"><Locked text={`Mở từ ${s.minAge} tuổi (hiện ${game.age}).`} /></div>
                : <div className="mt-3 space-y-2">
                  <button type="button" disabled={game.actionsLeft <= 0} className="min-h-11 w-full rounded-xl bg-white font-bold text-black disabled:opacity-40"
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
                    Học {s.name}{cost ? ` · ${moneyFmt(cost, c)}` : " · gia đình lo"} (1 lượt)</button>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" disabled={game.actionsLeft <= 0} className="min-h-11 rounded-xl bg-white/9 px-2 text-[13px] font-bold disabled:opacity-40"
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
                    <button type="button" disabled={game.actionsLeft <= 0 || v < 45 || game.age < 16} className="min-h-11 rounded-xl bg-[var(--teal)]/18 px-2 text-[13px] font-black text-[var(--teal)] disabled:opacity-40"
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

function NpcLine({ who, line }: { who: string; line: string }) {
  return (
    <div className="mt-3 flex gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--teal)]/20 font-black text-[var(--teal)]">{who[0]}</span>
      <div className="rounded-3xl rounded-tl-md bg-[var(--surface2)] p-3">
        <b className="text-xs text-[var(--teal)]">{who}</b><p className="text-sm leading-relaxed">{line}</p>
      </div>
    </div>
  );
}

function Hospital({ game, update }: { game: Game; update: UpdateFn }) {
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

function Casino({ game, update, race }: { game: Game; update: UpdateFn; race?: boolean }) {
  const c = countryOf(game.country);
  const D = diffOf(game);
  const rules = ageRulesOf(game.country, game.female);
  const [bet, setBet] = useState(100);
  if (game.age < rules.gambling) return <Locked text={`Cờ bạc/casino tại ${c.name} mở từ ${rules.gambling} tuổi (hiện ${game.age}). Luật mô phỏng theo quốc gia, không có ngoại lệ.`} />;
  if (game.crime?.gamblingLock) return (
    <div className="rounded-3xl bg-white/5 p-4">
      <b>Bạn đã tự khóa cờ bạc.</b>
      <p className="pt-1 text-sm text-[#c6cddd]">Quyết định lúc tỉnh táo bảo vệ bạn lúc yếu lòng. Mở khóa được, nhưng hãy nghĩ về lý do bạn khóa.</p>
      <button type="button" className={`${btn} mt-3 bg-white/9 text-sm`} onClick={() => update(g => { g.crime!.gamblingLock = false; return "Đã mở tự khóa. Giới hạn cược an toàn vẫn áp dụng."; }, { act: "gambling-lock" })}>Mở khóa có ý thức</button>
    </div>
  );
  const maxBet = Math.max(50, Math.round(Math.max(0, game.money) * (game.difficulty === "sinh-ton" ? 0.12 : 0.25)));
  const games: [string, string, number, number][] = race
    ? [["Đua ngựa — cược thắng", "Ngựa số 7 phong độ cao, đường ướt", 0.24, 3.6], ["Đua ngựa — cược vào hạng", "An toàn hơn, ăn ít hơn", 0.46, 1.8], ["Đua xe hợp pháp — cược tay đua", "Đường đua thật, bảo hộ đầy đủ", 0.3, 2.8], ["Tự lái track day", "Không cược: thuê đường đua, huấn luyện viên", 1, 0]]
    : [["Slot", "Nhanh, ồn ào, nhà cái lợi thế lớn", 0.32, 2.6], ["Roulette đỏ/đen", "Gần 50/50 — gần thôi", 0.47, 2], ["Blackjack", "Kỹ năng đỡ được một phần", 0.46, 2.1], ["Poker với NPC", "Đọc người, không chỉ đọc bài", 0.42, 2.6]];
  return (
    <div>
      <p className="flex items-start gap-2 rounded-2xl bg-[var(--coral)]/10 p-3 text-sm"><TriangleAlert size={16} className="mt-0.5 shrink-0 text-[var(--coral)]" />
        Nhà cái luôn có lợi thế{game.difficulty === "kho" || game.difficulty === "sinh-ton" ? " (độ khó cao: lợi thế nhà cái lớn hơn)" : ""}. Giới hạn cược an toàn {moneyFmt(maxBet, c)} theo tài sản — không phá sản vì một lần bấm. Đã cược {(game.crime?.gambled ?? 0)} lần.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <b className="text-sm">Tiền cược</b>
        {[50, 100, 500, 2000].map(n => (
          <button key={n} type="button" onClick={() => setBet(n)} aria-pressed={bet === n} className={`num min-h-10 rounded-full px-3.5 text-sm font-black ${bet === n ? "bg-white text-black" : "bg-white/8"}`}>{moneyFmt(n, c)}</button>
        ))}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {games.map(([t, d, p, mult]) => (
          <button key={t} type="button" disabled={game.actionsLeft <= 0} className="rounded-3xl border border-[var(--border)] bg-[var(--surface2)] p-4 text-left disabled:opacity-40"
            onClick={() => {
              if (bet >= 1000) void makeCheckpoint(game, "milestone", `Trước ván cược lớn · ${game.age} tuổi`);
              update(g => {
                const stake = Math.min(bet, maxBet);
                if (g.money < stake) return "Không đủ tiền cược — và vay để cược là con đường game sẽ cảnh báo bạn mỗi bước.";
                g.crime ??= { heat: 0, record: 0, prisonYears: 0, served: 0, good: 0, offenses: [] };
                if (mult === 0) { g.money -= stake; applyFx(g, { happy: 13, health: 4, stress: -8 }); const m = `Track day hợp pháp (−${moneyFmt(stake, c)}): tốc độ thật, bảo hộ thật, không ai phải trả giá.`; log(g, m); return m; }
                g.crime.gambled = (g.crime.gambled ?? 0) + 1;
                const win = Math.random() < p + D.luck * 0.6 + (t.includes("Blackjack") || t.includes("Poker") ? g.stats.smart / 900 : 0);
                if (win) {
                  const prize = Math.round(stake * mult); const tax = Math.round(prize * 0.1);
                  g.money += prize - stake - tax; applyFx(g, { happy: 10, stress: 4 });
                  const m = `${t}: THẮNG ${moneyFmt(prize - tax, c)} sau thuế giải thưởng. Cảm giác này chính là thứ khiến người ta quay lại — nhớ lấy.`;
                  log(g, m); return m;
                }
                g.money -= stake; applyFx(g, { happy: -7, stress: 9 });
                const m = `${t}: thua ${moneyFmt(stake, c)}. Nhà cái mỉm cười lịch sự. ${(g.crime.gambled ?? 0) > 6 ? "⚠ Bạn cược khá thường xuyên — nút tự khóa ở dưới không phải để trang trí." : ""}`;
                log(g, m); return m;
              }, { act: "casino", cost: 1 });
            }}>
            <Coins size={20} className="text-[var(--accent)]" />
            <b className="mt-1.5 block text-sm">{t}</b>
            <span className="text-xs text-[var(--dim)]">{d}{mult ? ` · thắng ×${mult}` : ""}</span>
          </button>
        ))}
      </div>
      <button type="button" className={`${btn} mt-3 bg-white/9 text-sm`} onClick={() => update(g => {
        g.crime ??= { heat: 0, record: 0, prisonYears: 0, served: 0, good: 0, offenses: [] };
        g.crime.gamblingLock = true; applyFx(g, { happy: 5, stress: -6 });
        const m = "Bạn tự khóa casino/cá cược và nhờ người thân giữ giúp phần tài chính. Mạnh mẽ thật sự trông như thế này."; log(g, m); return m;
      }, { act: "gambling-lock" })}><Shield size={16} /> Tự khóa cờ bạc</button>
    </div>
  );
}

function Dark({ game, update }: { game: Game; update: UpdateFn }) {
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
        <Bar label="Dấu vết / điều tra" value={heat} color="#f06a6a" />
        <p className="pt-1.5 text-xs text-[#c6cddd]">{heat < 30 ? "Cảnh sát chưa để ý. Dừng lúc này là dễ nhất." : heat < 60 ? "⚠ Đã có hồ sơ theo dõi. Mỗi việc nữa đều cộng dồn chứng cứ." : "🚨 Điều tra đang khép vòng. Việc tiếp theo rất dễ là còng tay."} Án tích: {game.crime?.record ?? 0} · tiền nhanh luôn có hóa đơn.</p>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {DARK_JOBS.map(j => (
          <button key={j.id} type="button" disabled={game.actionsLeft <= 0} className="rounded-3xl border border-[var(--border)] bg-[var(--surface2)] p-4 text-left disabled:opacity-40"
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
      <button type="button" className={`${btn} mt-3 bg-[var(--teal)] text-black`} onClick={() => update(g => {
        g.crime ??= { heat: 0, record: 0, prisonYears: 0, served: 0, good: 0, offenses: [] };
        g.crime.heat = clamp(g.crime.heat - 22); applyFx(g, { happy: 8, stress: -10 });
        const m = "Bạn rời nhóm, trả nốt món nợ và cắt liên lạc. Hoàn lương không ồn ào — nó chỉ là mỗi ngày chọn lại điều đúng."; log(g, m); return m;
      }, { act: "crime-quit", cost: 1 })}>Hoàn lương: rời nhóm, giảm dấu vết</button>
      {trial && (
        <Sheet onClose={() => sentence(trial, "tu-bao")} label="Phiên tòa">
          <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[.18em] text-[var(--coral)]"><Scale size={15} /> Điều tra → Phiên tòa</p>
          <h3 className="mt-1 text-2xl font-black">Bị truy tố: {trial}</h3>
          <p className="pt-2 text-sm text-[#c6cddd]">Chứng cứ {heat}/100, án tích {game.crime?.record ?? 0}. Kết quả phụ thuộc chứng cứ và cách bạn đối diện — không phải một lần tung xúc xắc mù.</p>
          <div className="mt-4 space-y-2">
            <button type="button" onClick={() => sentence(trial, "luat-su")} className={`${btn} bg-white text-black`}>Thuê luật sư giỏi · {moneyFmt(costOf(game, 6000), c)}</button>
            <button type="button" onClick={() => sentence(trial, "nhan-toi")} className={`${btn} bg-[var(--teal)] text-black`}>Nhận tội + bồi thường nạn nhân (giảm án)</button>
            <button type="button" onClick={() => sentence(trial, "tu-bao")} className={`${btn} bg-white/8 text-sm`}>Tự bào chữa, phó mặc</button>
          </div>
        </Sheet>
      )}
    </div>
  );
}

function Prison({ game, update }: { game: Game; update: UpdateFn }) {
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

export function PlacesOption({ game, update, setNotice, goTab, target }: { game: Game; update: UpdateFn; setNotice: (s: string) => void; goTab: (t: string) => void; target?: string | null }) {
  const [open, setOpen] = useState<string | null>(target ?? null);
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("Tất cả");
  const c = countryOf(game.country);
  const place = PLACES.find(p => p.id === open);
  const shown = PLACES.filter(p => (group === "Tất cả" || p.group === group) && `${p.name} ${p.group} ${p.desc}`.toLowerCase().includes(q.toLowerCase()));

  // Tuổi của từng hành động: sơ sinh không chạy bộ 5km, cắm trại qua đêm hay làm công quả
  const actMin = (a: Place["actions"][number]) => Math.max(a.minAge ?? 0,
    /chạy bộ|câu lạc bộ chạy|bơi 1km|võ đối kháng|leo núi|cắm trại|thiền|massage|casting|networking|vay|tư vấn pháp lý|fine dining|đêm thành phố|staycation|sửa máy|độ xe|làm nông/.test(a.t.toLowerCase()) ? 10
    : /học chăm|câu lạc bộ trường|đọc sâu|câu lạc bộ sách|trà đá|thủ tục|công quả|tắm biển|nông trại|thể thao|bóng đá/.test(a.t.toLowerCase()) ? 6 : 0);
  const act = (p: Place, a: Place["actions"][number]) => update(g => {
    if (g.age < actMin(a)) return `${a.t} mở từ ${actMin(a)} tuổi (bạn ${g.age} tuổi).`;
    const cost = g.age < 18 ? 0 : costOf(g, a.cost);
    if (g.money < cost) return `${a.t} cần ${moneyFmt(cost, c)}.`;
    g.money -= cost; applyFx(g, a.fx);
    if ((a.fx.stress ?? 0) < 0) g.burnout = clamp((g.burnout ?? 20) + Math.round((a.fx.stress ?? 0) / 2));
    if (a.skill) { g.skills ??= {}; g.skills[a.skill] = clamp((g.skills[a.skill] ?? 0) + 2); }
    g.recentPlaces = [p.id, ...(g.recentPlaces ?? []).filter(x => x !== p.id)].slice(0, 6);
    const m = `${p.name}${g.age < 6 ? " (gia đình bế/đưa bạn đi)" : g.age < 13 ? " (đi cùng gia đình)" : ""} — ${a.out} (${fxText(a.fx, c)}${cost ? ` · −${moneyFmt(cost, c)}` : ""} · ${a.hours})`;
    log(g, m); return m;
  }, { act: "place-action", cost: 1 });

  return (
    <section className="px-4 pt-5">
      <h3 className="font-black">Tất cả địa điểm <span className="text-sm font-semibold text-[var(--dim)]">· {PLACES.length} nơi trong {game.city}, chọn như option</span></h3>
      <label className="mt-2 flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5">
        <Search size={16} className="text-[var(--dim)]" />
        <input aria-label="Tìm địa điểm" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm bệnh viện, casino, spa, ngoại ô, nhà tù…" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </label>
      <Chips items={["Tất cả", ...new Set(PLACES.map(p => p.group))]} value={group} onChange={setGroup} label="Nhóm địa điểm" />
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
        {shown.map(p => {
          const Icon = ICONS[p.icon] ?? ICONS.spark!;
          const needAge = p.id === "casino" || p.id === "dua" ? ageRulesOf(game.country, game.female).gambling
            : p.id === "bar2" ? ageRulesOf(game.country, game.female).alcohol
            : p.id === "ngan-hang" ? ageRulesOf(game.country, game.female).bank
            : p.id === "mam-non" ? 3 : p.minAge;
          const tooOld = p.id === "mam-non" && game.age > 12;
          const locked = game.age < needAge || tooOld;
          return (
            <button key={p.id} type="button" onClick={() => locked ? setNotice(tooOld ? "Trường mầm non/tiểu học là của tuổi thơ — bạn đã qua giai đoạn đó; thăm lại trường cũ nằm trong sự kiện kỷ niệm." : `${p.name} mở từ ${needAge} tuổi tại ${countryOf(game.country).name} (hiện ${game.age}, đủ điều kiện năm ${game.year + needAge - game.age}).`) : p.special === "skills" ? goTab("kynang") : setOpen(p.id)}
              className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] text-left active:scale-[.98]">
              <span className="relative grid h-[72px] place-items-center text-white/95" style={{ background: tintOf(p.id) }}>
                <Icon size={30} strokeWidth={1.6} />
                {(game.favPlaces ?? []).includes(p.id) && <Star size={14} className="absolute right-2 top-2 fill-[var(--accent)] text-[var(--accent)]" />}
                {p.id === "benh-vien" && (game.medical?.conditions?.length ?? 0) > 0 && <span className="absolute right-2 top-2 rounded-full bg-[var(--coral)] px-2 py-0.5 text-[10px] font-black text-black">{game.medical!.conditions.length} bệnh</span>}
                {p.id === "nha-tu" && (game.crime?.prisonYears ?? 0) > 0 && <span className="absolute right-2 top-2 rounded-full bg-[var(--coral)] px-2 py-0.5 text-[10px] font-black text-black">Đang án</span>}
              </span>
              <span className="block p-3">
                <b className="block text-[13px] leading-tight">{p.name}</b>
                <span className="text-[11px] leading-tight text-[var(--dim)]">{locked ? tooOld ? "🔒 Đã qua tuổi · " : `🔒 Từ ${needAge} tuổi · ` : ""}{p.hours}</span>
              </span>
            </button>
          );
        })}
      </div>
      {!shown.length && <p className="py-5 text-center text-sm text-[var(--dim)]">Không thấy địa điểm khớp “{q}”.</p>}

      {place && (
        <Sheet onClose={() => setOpen(null)} label={place.name}>
          <div className="-mx-5 -mt-5 grid h-28 place-items-center text-white" style={{ background: tintOf(place.id) }}>
            {(() => { const Icon = ICONS[place.icon] ?? ICONS.spark!; return <Icon size={46} strokeWidth={1.4} />; })()}
          </div>
          <p className="pt-3 text-[11px] font-black uppercase tracking-[.16em] text-[var(--dim)]">Khám phá › {place.group} › {place.name} · {place.hours}</p>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-2xl font-black">{place.name}</h3>
            <button type="button" aria-label="Yêu thích địa điểm" aria-pressed={(game.favPlaces ?? []).includes(place.id)}
              onClick={() => update(g => { g.favPlaces ??= []; g.favPlaces = g.favPlaces.includes(place.id) ? g.favPlaces.filter(x => x !== place.id) : [...g.favPlaces, place.id]; }, { silent: true })}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/8">
              <Star size={17} className={(game.favPlaces ?? []).includes(place.id) ? "fill-[var(--accent)] text-[var(--accent)]" : ""} />
            </button>
          </div>
          <p className="pt-1 text-sm text-[#c6cddd]">{place.desc}</p>
          <NpcLine who={place.npc} line={place.npcLine} />
          <div className="mt-4">
            {place.special === "hospital" ? <Hospital game={game} update={update} />
              : place.special === "casino" ? <Casino game={game} update={update} />
              : place.special === "race" ? <Casino game={game} update={update} race />
              : place.special === "dark" ? <Dark game={game} update={update} />
              : place.special === "prison" ? <Prison game={game} update={update} />
              : (
                <div className="space-y-2">
                  {place.actions.map(a => {
                    const cost = game.age < 18 ? 0 : costOf(game, a.cost);
                    const locked = game.age < actMin(a);
                    return (
                      <div key={a.t}>
                        <button type="button" disabled={locked || game.actionsLeft <= 0} onClick={() => act(place, a)}
                          className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-left disabled:opacity-40">
                          <span><b className="block text-sm leading-tight">{a.t}</b>
                            <span className="text-xs text-[var(--dim)]">{a.d} · {a.hours}</span>
                            <span className="num block text-xs font-bold text-[var(--teal)]">{fxText(a.fx, c)}</span></span>
                          <span className="num shrink-0 text-sm font-black text-[var(--accent)]">{cost ? moneyFmt(cost, c) : "Miễn phí"}</span>
                        </button>
                        {locked && <div className="pt-1"><Locked text={`Mở từ ${actMin(a)} tuổi (hiện ${game.age}).`} /></div>}
                      </div>
                    );
                  })}
                  <p className="pt-1 text-xs text-[var(--dim)]">Mỗi hành động 1 lượt · còn {game.actionsLeft} lượt năm nay · chi phí/kết quả hiện trước khi bấm.</p>
                </div>
              )}
          </div>
        </Sheet>
      )}
    </section>
  );
}
