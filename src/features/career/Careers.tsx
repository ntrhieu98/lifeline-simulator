// Nghề nghiệp: bản đồ tiến trình, nhiệm vụ + đối thoại NPC, training/chứng
// chỉ, đánh giá/thăng chức/tăng lương, kiếm tiền nhanh, mặt tối tách riêng.
import { useState } from "react";
import { Briefcase, GraduationCap, MessageCircle, Search, TrendingUp, TriangleAlert } from "lucide-react";
import { CAREERS, EDU, LEVELS, type Career } from "@/data/content";
import { ageRulesOf, applyFx, careerOf, clamp, costOf, countryOf, diffOf, DIFFICULTIES, fxText, gameDay, log, moneyFmt, ri, salaryOf, type Game, type UpdateFn, oncePer } from "@/game/engine";
import { CERTS, JOB_TASKS, certOf, skillLevel, skillOf, xpNeed, type JobTask } from "@/data/lifeData";
import { Bar, Chips, Locked, Sheet, Tile, btn, card } from "@/components/ui";
import { CompanyAndProjects, Interview, makeCompany } from "./CareerDeep";

const ICON_OF: Record<string, string> = { "Công nghệ": "cpu", "Sáng tạo": "camera", "Thương mại": "shop", "Tự do": "laptop", "Gig work": "car", "Kỹ thuật": "tool", "Y tế": "med", "Tài chính": "coins", "Khởi nghiệp": "crown", "Giáo dục": "edu", "Chuyên nghiệp": "scale", "Nhà nước": "bank", "Thể thao": "trophy", "Nghệ thuật": "mic", "Dịch vụ": "coffee", "Nông nghiệp": "leaf" };

/** Cổng thăng chức qua nhiệm vụ/training: đủ 100% XP + hiệu suất ≥58 +
    kỹ năng đạt ngưỡng bậc. Lộ trình thứ hai là đánh giá kỳ (CareerDeep):
    tổng KPI/hiệu suất ≥76, XP ≥60%, kỹ năng đạt ngưỡng và không thua xa
    đối thủ cùng cấp — hai lộ trình đều ghi rõ điều kiện trên màn hình.
    Trả null khi đủ điều kiện, ngược lại là lý do còn thiếu cụ thể. */
export function promotionBlock(g: Game): string | null {
  if (!g.career) return "Chưa có nghề.";
  const job = careerOf(g.career.id);
  if (g.career.level >= 5) return "Đã ở đỉnh nghề.";
  if ((g.career.xp ?? 0) < xpNeed(g.career.level)) return `còn ${xpNeed(g.career.level) - (g.career.xp ?? 0)} XP`;
  if (g.career.perf < 58) return `hiệu suất ${g.career.perf}/58`;
  if (job?.skill) {
    const need = 30 + g.career.level * 10, have = g.skills?.[job.skill] ?? 0;
    if (have < need) return `${skillOf(job.skill)?.name} ${have}/${need} — học ở Kỹ năng hoặc training`;
  }
  if ((g.burnout ?? 20) > 85) return `burnout ${g.burnout}/85 — nghỉ ngơi trước khi nhận vị trí nặng hơn`;
  return null;
}

export function jobBlock(g: Game, j: Career): string | null {
  const rules = ageRulesOf(g.country, g.female);
  const minAge = Math.max(j.minAge ?? rules.work, j.kind === "gig" ? rules.work : 18);
  if (g.crime && g.crime.prisonYears > 0) return "Đang thụ án — nghề ngoài khóa tới khi mãn hạn. Học nghề trong trại vẫn tính.";
  if (g.age < minAge) return `Mở từ ${minAge} tuổi tại ${countryOf(g.country).name} (hiện ${g.age}). ${g.age === 0 ? "Sơ sinh chưa có nghề — đúng như đời thật." : "Giờ hãy học kỹ năng để vào nghề mạnh hơn."}`;
  if (g.edu < j.edu) return `Cần ${EDU[j.edu]} (hiện: ${EDU[g.edu]}). Lộ trình: Khám phá → Trường/Đại học hoặc hành động Học lên, rồi quay lại.`;
  if (j.cert && !(g.certs ?? []).includes(j.cert)) {
    const ct = certOf(j.cert);
    return `Cần ${ct?.name ?? j.cert} — học ở ${ct?.where}, ${ct?.time}. Xem mục Chứng chỉ bên dưới.`;
  }
  if (/shipper|driver|tai-xe|phi-cong/.test(j.id)) {
    const need = j.id === "phi-cong" ? 21 : /shipper/.test(j.id) ? rules.moto : rules.car;
    if (g.age < need) return `${j.name} cần đủ ${need} tuổi và bằng lái thật — có tiền mua xe cũng không bỏ qua bằng.`;
    if (!(g.docs?.license || g.bank?.license)) return `${j.name} cần bằng lái đã thi đậu (Hồ sơ giấy tờ / Thủ tục → Thi bằng lái).`;
  }
  if ((j.kind === "dark" || /canh-sat|quan-nhan|cuu-hoa|vo-si|bac-si|luat/.test(j.id)) && g.age < 18) return "Nghề nguy hiểm/chuyên môn cấp phép: tối thiểu 18 tuổi, không ngoại lệ.";
  if ((g.crime?.record ?? 0) > 0 && (j.field === "Nhà nước" || j.id === "banker")) return "Hồ sơ án tích chặn nghề nhà nước/ngân hàng. Tái hòa nhập: nghề tay, gig, freelance trước; án tích nhẹ dần theo năm sạch.";
  return null;
}

export function CareerTab({ game, update, goTab }: { game: Game; update: UpdateFn; setNotice: (s: string) => void; goTab: (t: string) => void }) {
  const c = countryOf(game.country);
  const D = diffOf(game);
  const [field, setField] = useState("Tất cả");
  const [sort, setSort] = useState("Phù hợp nhất");
  const [q, setQ] = useState("");
  const [task, setTask] = useState<JobTask | null>(null);
  const [talk, setTalk] = useState<string | null>(null);
  const [interview, setInterview] = useState<Career | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const j = game.career ? careerOf(game.career.id) : undefined;
  const workAge = ageRulesOf(game.country, game.female).work;

  const hire = (job: Career, bonusLevel = 0) => update(g => {
    const skillV = job.skill ? (g.skills?.[job.skill] ?? 0) : 30;
    const prev = g.career ? careerOf(g.career.id) : undefined;
    // Chuyển ngang cùng ngành giữ phần lớn thâm niên; đổi ngành hẳn mới
    // bắt đầu lại — 10 năm dev không thành thực tập sinh data.
    const lateral = prev && g.career ? (prev.field === job.field ? Math.max(0, g.career.level - (skillV >= 35 ? 0 : 1)) : prev.skill && prev.skill === job.skill ? Math.max(0, g.career.level - 1) : 0) : 0;
    if (g.career) { g.jobHistory ??= []; g.jobHistory.push(`${prev?.name ?? g.career.id} (${g.career.years} năm)`); }
    g.career = { id: job.id, level: Math.min(5, Math.max(lateral, skillV > 60 && g.age > 27 ? 2 : g.age > 24 && skillV > 35 ? 1 : 0) + bonusLevel), years: 0, perf: 60, xp: lateral ? 30 : 0, tasksDone: 0, kpi: 0,
      company: job.kind === "biz" ? "Công ty của bạn" : job.kind === "freelance" || job.kind === "gig" ? "Tự do / nền tảng" : `${job.place ?? "Doanh nghiệp"} · ${g.city}`,
      fans: job.kind === "creator" || job.kind === "art" ? ri(800, 6000) : undefined, staff: job.kind === "biz" ? ri(2, 6) : undefined };
    g.company = makeCompany(g, job);
    applyFx(g, { happy: 11, stress: 5 });
    const m = `Trúng tuyển ${job.name} — ${LEVELS[g.career.level]}, lương nền ${moneyFmt(salaryOf(g), c)}/năm (độ khó ${DIFFICULTIES[g.difficulty ?? "thuong"].label}, thuế ${Math.round(D.tax * 100)}%). ${job.desc}`;
    log(g, m, "year"); return m;
  }, { act: "job-hire", cost: 1 });

  const doTask = (t: JobTask, style: "het-suc" | "can-bang" | "tu-choi") => {
    setTask(null);
    update(g => {
      if (!g.career || !j) return;
      if (style === "tu-choi") {
        g.career.perf = clamp(g.career.perf - 2); applyFx(g, { stress: -8, happy: 4 });
        const m = `Bạn từ chối “${t.t}” để giữ sức. Sếp không vui, nhưng cơ thể cảm ơn — đánh đổi rõ ràng.`;
        log(g, m); return m;
      }
      const skillV = j.skill ? (g.skills?.[j.skill] ?? 0) : 35;
      const p = 0.52 + skillV / 260 + g.career.perf / 420 + (style === "het-suc" ? 0.14 : 0) + D.luck - ((g.burnout ?? 0) > 75 ? 0.16 : 0);
      const ok = Math.random() < p;
      const xp = ok ? t.xp : Math.round(t.xp * 0.35);
      g.career.xp = (g.career.xp ?? 0) + xp; g.career.tasksDone = (g.career.tasksDone ?? 0) + 1; g.career.kpi = clamp((g.career.kpi ?? 0) + (ok ? ri(14, 24) : ri(3, 8)));
      g.career.perf = clamp(g.career.perf + (ok ? 3 : -3));
      applyFx(g, t.fx);
      if (style === "het-suc") { applyFx(g, { stress: 7, health: -3 }); g.burnout = clamp((g.burnout ?? 20) + 9); }
      let money = 0;
      if (ok && t.money) { money = Math.round(costOf(g, t.money) / Math.max(0.6, D.price) * (0.7 + Math.random() * 0.6)); g.money += money; }
      if (g.career.fans !== undefined) g.career.fans = Math.max(0, g.career.fans + (ok ? ri(600, 9000) : -ri(100, 900)));
      let m = ok
        ? `“${t.t}” thành công (+${xp} XP nghề${money ? `, +${moneyFmt(money, c)}` : ""}). ${t.who}: ${t.line}`
        : `“${t.t}” trượt — vẫn +${xp} XP kinh nghiệm. Lý do: ${(g.burnout ?? 0) > 75 ? "burnout cao" : skillV < 30 ? "kỹ năng chưa đủ" : "cạnh tranh/thời điểm"}. Không khóa chết sự nghiệp: training rồi thử lại.`;
      const promoBlock = promotionBlock(g);
      if (!promoBlock) {
        g.career.level += 1; g.career.xp = 0; g.career.perf = 60;
        m += ` 🎉 THĂNG CHỨC lên ${LEVELS[g.career.level]} — lương mới ${moneyFmt(salaryOf(g), c)}/năm!`;
        applyFx(g, { happy: 12 });
      } else if ((g.career.xp ?? 0) >= xpNeed(g.career.level) && g.career.level < 5) {
        m += ` Đủ XP lên cấp nhưng còn thiếu: ${promoBlock}. XP được giữ nguyên, không mất.`;
      }
      log(g, m); return m;
    }, { act: "job-task", cost: 1 });
  };

  const training = () => update(g => {
    if (!g.career || !j) return;
    const cost = costOf(g, 520);
    if (g.money < cost) return `Khóa training cần ${moneyFmt(cost, c)}. Việc kiếm tiền nhanh bên dưới có thể bù.`;
    g.money -= cost;
    if (Math.random() < D.trainFail && g.stats.stress > 55) {
      applyFx(g, { stress: 8 });
      const m = `Training trượt kỳ này (stress cao, học không vào). Mất ${moneyFmt(cost, c)} nhưng biết nguyên nhân: nghỉ ngơi/thư giãn trước rồi học lại.`;
      log(g, m); return m;
    }
    const xp = ri(18, 30);
    g.career.xp = (g.career.xp ?? 0) + xp; g.career.perf = clamp(g.career.perf + 3);
    if (j.skill) { g.skills ??= {}; g.skills[j.skill] = clamp((g.skills[j.skill] ?? 0) + ri(2, 4)); }
    applyFx(g, { smart: 4, stress: 5 });
    let m = `Training chuyên sâu xong: +${xp} XP nghề${j.skill ? `, ${skillOf(j.skill)?.name} ${g.skills?.[j.skill]}/100` : ""} (−${moneyFmt(cost, c)}).`;
    const promoBlock2 = promotionBlock(g);
    if (!promoBlock2) {
      g.career.level += 1; g.career.xp = 0; m += ` Thăng lên ${LEVELS[g.career.level]} — lương ${moneyFmt(salaryOf(g), c)}/năm!`;
    } else if ((g.career.xp ?? 0) >= xpNeed(g.career.level) && g.career.level < 5) {
      m += ` Đủ XP nhưng còn thiếu: ${promoBlock2}.`;
    }
    log(g, m); return m;
  }, { act: "job-training", cost: 1 });

  const tasks = j ? (JOB_TASKS[j.kind ?? "default"] ?? JOB_TASKS.default!) : [];
  /** Điểm phù hợp thật: học vấn, kỹ năng ngành, chứng chỉ, tuổi và rủi ro AI. */
  const fitOf = (job: Career) => {
    let score = 30;
    score += game.edu >= job.edu ? 22 : -18 * (job.edu - game.edu);
    const sv = job.skill ? (game.skills?.[job.skill] ?? 0) : 40;
    score += Math.round(sv * 0.32);
    if (job.cert) score += (game.certs ?? []).includes(job.cert) ? 10 : -14;
    if (game.age < (job.minAge ?? 18)) score -= 25;
    score -= Math.round(job.aiRisk * 0.12);
    if (game.career && careerOf(game.career.id)?.field === job.field) score += 8;
    return Math.max(2, Math.min(99, score));
  };
  const shown = CAREERS.filter(x => (field === "Tất cả" || x.field === field) && `${x.name} ${x.field} ${x.desc}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => sort === "Lương cao nhất" ? b.base - a.base : sort === "Ổn định nhất" ? b.stability - a.stability : sort === "Ít rủi ro AI" ? a.aiRisk - b.aiRisk : fitOf(b) - fitOf(a));

  return (
    <main className="px-4 pt-4">
      <h2 className="text-xl font-black">Nghề nghiệp · {CAREERS.length} nghề</h2>
      <p className="text-sm text-[var(--dim)]">Độ khó <b className="text-[var(--accent)]">{DIFFICULTIES[game.difficulty ?? "thuong"].label}</b>: lương ×{D.salary}, thuế {Math.round(D.tax * 100)}%, chi phí sống ×{D.living}, cạnh tranh {D.jobBar > 0 ? `+${D.jobBar}` : D.jobBar}. Nghề tốt cần kỹ năng/chứng chỉ/thành tích thật.</p>

      {game.age < workAge && (
        <section className={`${card} mt-3`}>
          <b>{game.age === 0 ? "Chưa có nghề — sơ sinh" : "Chưa có nghề"}</b>
          <p className="pt-1 text-sm text-[#c6cddd]">{game.age === 0
            ? "Nghề nghiệp trống đúng nghĩa: không lương, không KPI, không nhiệm vụ. Việc của bạn là lớn lên trong vòng tay gia đình."
            : `Lao động hợp pháp tại ${c.name} từ ${workAge} tuổi. Trước đó: học, kỹ năng, câu lạc bộ — đầu tư lãi nhất đời.`}</p>
          <button type="button" onClick={() => goTab("kynang")} className={`${btn} mt-3 bg-white text-black`}><GraduationCap size={17} /> Xem kỹ năng học được từ nhỏ</button>
        </section>
      )}

      {j && game.career && (
        <section className={`${card} mt-3 border-[var(--accent)]/50`}>
          <div className="flex items-start gap-3">
            <Tile icon={ICON_OF[j.field] ?? "work"} id={j.id} size={58} />
            <div className="min-w-0 flex-1">
              <div className="text-lg font-black leading-tight">{j.name}</div>
              <div className="text-sm text-[var(--dim)]">{game.career.company} · {game.career.years} năm · {moneyFmt(salaryOf(game), c)}/năm trước thuế
                {game.career.fans !== undefined && ` · ${game.career.fans.toLocaleString("vi-VN")} fan`}{game.career.staff !== undefined && ` · đội ${game.career.staff} người`}</div>
            </div>
            <Briefcase className="shrink-0 text-[var(--accent)]" />
          </div>
          {/* bản đồ tiến trình */}
          <div className="mt-4 flex items-start" aria-label="Bản đồ cấp bậc nghề">
            {LEVELS.map((l, i) => (
              <div key={l} className="flex flex-1 flex-col items-center">
                <div className="flex w-full items-center">
                  <span className={`h-1 flex-1 ${i === 0 ? "opacity-0" : i <= game.career!.level ? "bg-[var(--accent)]" : "bg-white/12"}`} />
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-black ${i < game.career!.level ? "bg-[var(--accent)] text-black" : i === game.career!.level ? "bg-white text-black ring-4 ring-[var(--accent)]/35" : "bg-white/10 text-[var(--dim)]"}`}>{i + 1}</span>
                  <span className={`h-1 flex-1 ${i === 5 ? "opacity-0" : i < game.career!.level ? "bg-[var(--accent)]" : "bg-white/12"}`} />
                </div>
                <span className={`pt-1 text-center text-[9px] font-bold leading-tight ${i === game.career!.level ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}>{l}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-1.5">
            <Bar label={`XP lên cấp`} value={Math.min(100, ((game.career.xp ?? 0) / xpNeed(game.career.level)) * 100)} color="#e8a33d" />
            <Bar label="Hiệu suất" value={game.career.perf} color="#3ec6b8" />
            <Bar label="Burnout" value={game.burnout ?? 20} color="#f06a6a" />
            <Bar label="Ổn định" value={j.stability} color="#7aa2f7" />
            <Bar label="Nguy cơ AI" value={j.aiRisk} color="#c9a6f2" />
          </div>
          <p className="num pt-1.5 text-xs text-[var(--dim)]">XP {game.career.xp ?? 0}/{xpNeed(game.career.level)} · {game.career.tasksDone ?? 0} nhiệm vụ đã làm · thăng chức cần đủ XP + hiệu suất ≥58{(game.burnout ?? 0) > 75 && <b className="text-[var(--coral)]"> · ⚠ burnout cao: nhiệm vụ dễ trượt, hãy thư giãn</b>}</p>
          {(() => {
            const lv = game.career!.level;
            const xpLeft = Math.max(0, xpNeed(lv) - (game.career!.xp ?? 0));
            const skillV = j.skill ? (game.skills?.[j.skill] ?? 0) : null;
            const nextSalary = lv < 5 ? Math.round(salaryOf(game) * [0.55, 0.8, 1, 1.45, 2.1, 3.2][lv + 1]! / [0.55, 0.8, 1, 1.45, 2.1, 3.2][lv]!) : null;
            const checks: [string, boolean, string][] = [
              ["XP nghề", xpLeft === 0, xpLeft === 0 ? "đủ" : `còn ${xpLeft} XP ≈ ${Math.max(1, Math.ceil(xpLeft / 22))} nhiệm vụ/training`],
              ["Hiệu suất ≥58", game.career!.perf >= 58, `hiện ${game.career!.perf}`],
              ...(skillV !== null ? [[`${skillOf(j.skill)?.name} ≥${30 + lv * 10}`, skillV >= 30 + lv * 10, `hiện ${skillV}/100`] as [string, boolean, string]] : []),
              ["Burnout dưới 75", (game.burnout ?? 20) <= 75, `hiện ${game.burnout ?? 20}`],
            ];
            const ready = checks.filter(([, ok]) => ok).length;
            return (
              <div className="mt-3 rounded-2xl bg-white/[.04] p-3.5" aria-label="Sẵn sàng thăng chức">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <b className="text-sm">{lv >= 5 ? "Đã ở đỉnh nghề" : `Sẵn sàng lên ${LEVELS[lv + 1]}: ${ready}/${checks.length}`}</b>
                  {nextSalary && <span className="num text-xs font-bold text-[var(--teal)]">Lương bậc sau ~{moneyFmt(nextSalary, c)}/năm (+{moneyFmt(nextSalary - salaryOf(game), c)})</span>}
                </div>
                <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {checks.map(([label, ok, detail]) => (
                    <p key={label} className="num text-[13px]"><span className={ok ? "text-[var(--teal)]" : "text-[var(--accent)]"}>{ok ? "✓" : "○"}</span> {label} <span className="text-[var(--dim)]">· {detail}</span></p>
                  ))}
                </div>
                <p className="pt-1.5 text-xs text-[var(--dim)]">Hai lộ trình lên cấp: (1) nhiệm vụ/training — đủ 100% XP, hiệu suất ≥58, kỹ năng đạt ngưỡng; (2) đánh giá kỳ ở dưới — tổng KPI/hiệu suất ≥76, XP ≥60%, kỹ năng đạt ngưỡng, không thua xa đối thủ cùng cấp. Giá trị thị trường của bạn: kỹ năng {skillV ?? "—"}/100, {game.career!.years} năm thâm niên, {(game.certs ?? []).length} chứng chỉ, {(game.projects ?? []).length} dự án đã ghi nhận. Đàm phán lương mạnh nhất khi hiệu suất &gt;68 và có chứng cứ — nhiệm vụ, dự án, chứng chỉ đều tính.</p>
              </div>
            );
          })()}

          {(() => {
            const plan = game.careerPlan?.jobId === j.id ? game.careerPlan : undefined;
            const skillNow = j.skill ? (game.skills?.[j.skill] ?? 0) : 50;
            const FOCUS: [string, string, string][] = [
              ["thang-chuc", "Thăng chức", "+60 XP · hiệu suất ≥65 · kỹ năng nghề +5"],
              ["tang-luong", "Tăng lương / thưởng", "hiệu suất ≥70 · +40 XP · bằng chứng để đàm phán"],
              ["can-bang", "Cân bằng, hết burnout", "burnout giảm 20 hoặc ≤40 · hiệu suất giữ ≥55"],
              ["doi-nghe", "Chuẩn bị đổi nghề", "kỹ năng nghề +8 · +30 XP · hồ sơ mạnh hơn khi apply"],
            ];
            const goals: [string, boolean, string][] = !plan ? [] : plan.focus === "thang-chuc" ? [
              ["XP nghề +60", (game.career!.xp ?? 0) - plan.baseXp >= 60 || game.career!.level > (plan.baseLevel ?? 0), game.career!.level > (plan.baseLevel ?? 0) ? "đã thăng cấp trong kỳ kế hoạch" : `hiện +${Math.max(0, (game.career!.xp ?? 0) - plan.baseXp)}`],
              ["Hiệu suất ≥65", game.career!.perf >= 65, `hiện ${game.career!.perf}`],
              [`${j.skill ? skillOf(j.skill)?.name : "Kỹ năng"} +5`, skillNow - plan.baseSkill >= 5, `hiện +${Math.max(0, skillNow - plan.baseSkill)}`],
            ] : plan.focus === "tang-luong" ? [
              ["Hiệu suất ≥70", game.career!.perf >= 70, `hiện ${game.career!.perf}`],
              ["XP nghề +40", (game.career!.xp ?? 0) - plan.baseXp >= 40, `hiện +${Math.max(0, (game.career!.xp ?? 0) - plan.baseXp)}`],
              ["Burnout dưới 80", (game.burnout ?? 20) < 80, `hiện ${game.burnout ?? 20}`],
            ] : plan.focus === "can-bang" ? [
              ["Burnout giảm 20 hoặc ≤40", (game.burnout ?? 20) <= 40 || plan.baseBurnout - (game.burnout ?? 20) >= 20, `hiện ${game.burnout ?? 20}, lúc bắt đầu ${plan.baseBurnout}`],
              ["Hiệu suất giữ ≥55", game.career!.perf >= 55, `hiện ${game.career!.perf}`],
              ["XP nghề +20 (vẫn tiến, không đứng yên)", (game.career!.xp ?? 0) - plan.baseXp >= 20, `hiện +${Math.max(0, (game.career!.xp ?? 0) - plan.baseXp)}`],
            ] : [
              [`${j.skill ? skillOf(j.skill)?.name : "Kỹ năng"} +8`, skillNow - plan.baseSkill >= 8, `hiện +${Math.max(0, skillNow - plan.baseSkill)}`],
              ["XP nghề +30", (game.career!.xp ?? 0) - plan.baseXp >= 30, `hiện +${Math.max(0, (game.career!.xp ?? 0) - plan.baseXp)}`],
              ["Hiệu suất ≥60 (rời đi trong thế mạnh)", game.career!.perf >= 60, `hiện ${game.career!.perf}`],
            ];
            const doneGoals = goals.filter(([, ok]) => ok).length;
            const daysLeft = plan ? Math.max(0, 90 - (gameDay(game) - plan.startDay)) : 90;
            const sal = salaryOf(game);
            const forecast = [1, 3, 5].map(y => Math.round(sal * Math.pow(1.033, y)));
            const ally = game.company?.staff.slice().sort((a, b) => b.rel - a.rel)[0];
            const rival = game.company?.staff.filter(x => x.level === game.career!.level).sort((a, b) => b.perf - a.perf)[0];
            return (
              <section aria-label="Kế hoạch nghề 90 ngày" className="mt-3 rounded-2xl border border-[var(--teal)]/35 bg-[var(--teal)]/6 p-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <b className="text-sm">🧭 Kế hoạch nghề 90 ngày</b>
                  <span className="num text-xs text-[var(--dim)]">Lương nếu giữ bậc: 1 năm {moneyFmt(forecast[0]!, c)} · 3 năm {moneyFmt(forecast[1]!, c)} · 5 năm {moneyFmt(forecast[2]!, c)}/năm</span>
                </div>
                {(ally || rival) && <p className="pt-1.5 text-[13px] text-[#c6cddd]">
                  {ally && <>Đồng minh mạnh nhất: <b>{ally.name}</b> ({ally.role}, quan hệ {ally.rel}). </>}
                  {rival && <>Đối thủ cùng cấp: <b>{rival.name}</b> (hiệu suất {rival.perf}) — đánh giá kỳ so với người này.</>}
                </p>}
                {!plan || plan.claimed ? (
                  <>
                    <p className="pt-1.5 text-[13px] text-[var(--dim)]">{plan?.claimed ? "Kế hoạch trước đã hoàn thành và nhận thưởng. Chọn trọng tâm mới:" : "Chọn một trọng tâm; tiến độ đo bằng số thật của bạn, hoàn thành đủ 3 mục tiêu trong 90 ngày game để nhận thưởng một lần."}</p>
                    <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                      {FOCUS.map(([id, t, d]) => (
                        <button key={id} type="button" className="min-h-12 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-left"
                          onClick={() => update(g => {
                            if (!g.career) return;
                            g.careerPlan = { focus: id, jobId: g.career.id, startDay: gameDay(g), baseXp: g.career.xp ?? 0, basePerf: g.career.perf, baseSkill: j.skill ? (g.skills?.[j.skill] ?? 0) : 50, baseBurnout: g.burnout ?? 20, baseLevel: g.career.level };
                            const m = `Kế hoạch 90 ngày bắt đầu: ${t} (${d}). Mốc gốc đã chụp — tiến độ là hiệu số thật, không tự cộng.`;
                            log(g, m); return m;
                          }, { act: "career-plan" })}>
                          <b className="block text-sm">{t}</b><span className="text-xs text-[var(--dim)]">{d}</span>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="num pt-1.5 text-[13px]"><b>{FOCUS.find(([id]) => id === plan.focus)?.[1]}</b> · {doneGoals}/3 mục tiêu · còn {daysLeft} ngày game{daysLeft === 0 ? " — hết hạn, có thể bắt đầu kế hoạch mới" : ""}</p>
                    <div className="mt-2 grid gap-1.5 sm:grid-cols-3">
                      {goals.map(([label, ok, detail]) => (
                        <p key={label} className="num rounded-xl bg-white/[.04] px-3 py-2 text-[13px]"><span className={ok ? "text-[var(--teal)]" : "text-[var(--accent)]"}>{ok ? "✓" : "○"}</span> {label}<span className="block text-xs text-[var(--dim)]">{detail}</span></p>
                      ))}
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {doneGoals === 3 && (
                        <button type="button" className="min-h-11 rounded-xl bg-[var(--teal)] px-4 text-sm font-black text-black"
                          onClick={() => update(g => {
                            if (!g.careerPlan || g.careerPlan.claimed) return "Kế hoạch này đã nhận thưởng rồi.";
                            g.careerPlan.claimed = true;
                            const bonus = Math.round(salaryOf(g) * 0.08); g.money += bonus;
                            applyFx(g, { happy: 8 });
                            const m = `🏁 Hoàn thành kế hoạch nghề 90 ngày (${FOCUS.find(([id]) => id === g.careerPlan!.focus)?.[1]}): thưởng ${moneyFmt(bonus, c)} và một hồ sơ mạnh hơn rõ rệt. Chọn trọng tâm tiếp theo khi sẵn sàng.`;
                            log(g, m, "year"); return m;
                          }, { act: "career-plan-claim" })}>Nhận thưởng hoàn thành kế hoạch</button>
                      )}
                      <button type="button" onClick={() => goTab("kynang")} className="min-h-11 rounded-xl bg-white px-4 text-sm font-black text-black">Học kỹ năng nghề</button>
                      <button type="button" className="min-h-11 rounded-xl bg-white/9 px-4 text-sm font-bold"
                        onClick={() => update(g => { g.careerPlan = undefined; return "Đã hủy kế hoạch 90 ngày. Không phạt — đổi hướng cũng là một quyết định nghề nghiệp."; }, { act: "career-plan" })}>Hủy kế hoạch</button>
                    </div>
                  </>
                )}
              </section>
            );
          })()}

          {game.payslip && (
            <details className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] p-3.5">
              <summary className="cursor-pointer text-sm font-black">🧾 Phiếu lương tháng {game.payslip.month}/{game.payslip.year} · thực nhận {moneyFmt(game.payslip.net, c)}</summary>
              <dl className="num mt-2 space-y-1 text-[13px]">
                {([["Lương gross", game.payslip.gross, ""], ["BHXH (8%)", -game.payslip.bhxh, ""], ["BHYT (1,5%)", -game.payslip.bhyt, ""], ["BHTN (1%)", -game.payslip.bhtn, ""], ["Thuế TNCN", -game.payslip.tax, ""], ["Thực nhận (net)", game.payslip.net, "font-black text-[var(--teal)]"], ["Sinh hoạt + thuê nhà tháng đó", -game.payslip.living, ""], ["Còn lại sau sinh hoạt", game.payslip.net - game.payslip.living, "font-black"]] as [string, number, string][]).map(([k, v, cls]) => (
                  <div key={k} className="flex justify-between gap-3"><dt className="text-[var(--dim)]">{k}</dt><dd className={cls}>{v < 0 ? "−" : ""}{moneyFmt(Math.abs(v), c)}</dd></div>
                ))}
              </dl>
              <p className="pt-1.5 text-[11px] text-[var(--dim)]">Kỳ lương ngày 28 hàng tháng, khớp từng đồng với Sổ cái dòng tiền. Lên {game.career.level < 5 ? LEVELS[game.career.level + 1] : "đỉnh nghề"} lương nền đổi theo bậc — xem bản đồ cấp bậc ở trên.</p>
            </details>
          )}
          {(() => {
            if (!game.career) return null;
            const car = game.career;
            const skillHave = j.skill ? (game.skills?.[j.skill] ?? 0) : 50;
            const evidence = Math.round(car.perf * .5 + Math.min(100, (car.xp ?? 0) / Math.max(1, xpNeed(car.level)) * 100) * .25 + skillHave * .25);
            const since = car.lastNegotiateDay !== undefined ? gameDay(game) - car.lastNegotiateDay : 9999;
            const cool = Math.max(0, 180 - since);
            return (
              <section aria-label="Đàm phán lương" className="mt-3 rounded-2xl border border-[var(--teal)]/35 bg-[var(--teal)]/[.06] p-3.5">
                <h3 className="font-black">🤝 Đàm phán lương — bằng chứng quyết định, không phải may rủi</h3>
                <p className="num pt-1 text-[13px] leading-relaxed text-[#c6cddd]">
                  Điểm bằng chứng <b className="text-[var(--teal)]">{evidence}/100</b> = hiệu suất {car.perf} ×50% + XP bậc {(car.xp ?? 0)}/{xpNeed(car.level)} ×25% + kỹ năng nghề {skillHave} ×25%.
                  Lương hiện tại {moneyFmt(salaryOf(game), c)}/năm{(car.salaryMul ?? 1) > 1 ? ` (đã gồm hệ số đàm phán ×${(car.salaryMul ?? 1).toFixed(2)})` : ""}.
                  {cool > 0 ? ` Đã đàm phán gần đây — chờ ${cool} ngày game nữa (mỗi 180 ngày một lần).` : " Chọn mức đề nghị: đòi cao cần bằng chứng cao, trượt vẫn giữ nguyên lương nhưng sếp nhớ."}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {[5, 10, 15].map(pct => {
                    const need = pct === 5 ? 45 : pct === 10 ? 62 : 78;
                    const chance = Math.max(5, Math.min(95, 50 + (evidence - need) * 2));
                    return (
                      <button key={pct} type="button" disabled={cool > 0 || game.actionsLeft <= 0}
                        className="min-h-11 rounded-xl bg-[var(--teal)] px-3.5 text-sm font-black text-black disabled:opacity-40"
                        onClick={() => update(g => {
                          if (!g.career) return;
                          const sk = j.skill ? (g.skills?.[j.skill] ?? 0) : 50;
                          const ev = Math.round(g.career.perf * .5 + Math.min(100, (g.career.xp ?? 0) / Math.max(1, xpNeed(g.career.level)) * 100) * .25 + sk * .25);
                          const ch = Math.max(5, Math.min(95, 50 + (ev - need) * 2));
                          g.career.lastNegotiateDay = gameDay(g);
                          if (Math.random() * 100 < ch) {
                            g.career.salaryMul = Math.round(((g.career.salaryMul ?? 1) * (1 + pct / 100)) * 1000) / 1000;
                            applyFx(g, { happy: 8, fame: 2 });
                            const m = `Đàm phán thành công: lương tăng ${pct}% vĩnh viễn (hệ số ×${g.career.salaryMul.toFixed(2)}), lương mới ${moneyFmt(salaryOf(g), c)}/năm. Bằng chứng ${ev}/100 nói thay bạn — phiếu lương kỳ tới sẽ khớp con số này.`;
                            log(g, m, "win"); return m;
                          }
                          const counter = pct > 5 && ev >= need - 12;
                          if (counter) {
                            g.career.salaryMul = Math.round(((g.career.salaryMul ?? 1) * 1.04) * 1000) / 1000;
                            applyFx(g, { happy: 4, stress: 2 });
                            const m = `Sếp không gật ${pct}% nhưng phản đề nghị +4% (hệ số ×${g.career.salaryMul.toFixed(2)}, lương mới ${moneyFmt(salaryOf(g), c)}/năm) kèm hẹn xét lại sau 180 ngày. Bằng chứng ${ev}/100, cần ${need} cho mức ${pct}%.`;
                            log(g, m); return m;
                          }
                          applyFx(g, { stress: 5 });
                          const m = `Đàm phán chưa thành: bằng chứng ${ev}/100 chưa đủ thuyết phục cho +${pct}% (cần khoảng ${need}). Lương giữ nguyên, không phạt — làm nhiệm vụ, training, nâng hiệu suất rồi quay lại sau 180 ngày.`;
                          log(g, m); return m;
                        }, { act: "job-negotiate", cost: 1 })}>
                        Đề nghị +{pct}%<span className="block text-[11px] font-bold opacity-75">cần bằng chứng ~{need} · cơ hội ~{chance}%</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })()}
          <h3 className="mb-2 mt-4 font-black">Nhiệm vụ nghề — có người thật trong đó</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {tasks.map(t => (
              <button key={t.t} type="button" onClick={() => setTask(t)} disabled={game.actionsLeft <= 0}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface2)] p-3 text-left disabled:opacity-40">
                <b className="block text-sm leading-tight">{t.t}</b>
                <span className="text-xs text-[var(--dim)]">{t.d} · +{t.xp} XP{t.money ? ` · thưởng ~${moneyFmt(costOf(game, t.money), c)}` : ""}</span>
                <span className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[var(--teal)]"><MessageCircle size={13} /> {t.who}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <button type="button" onClick={training} disabled={game.actionsLeft <= 0} className="min-h-12 rounded-xl bg-[var(--accent)] px-2 text-xs font-black text-[var(--on-accent)] disabled:opacity-40">
              Training / học thêm<span className="block font-bold opacity-75">{moneyFmt(costOf(game, 520), c)} · có thể trượt nếu stress cao</span></button>
            <button type="button" disabled={game.actionsLeft <= 0} className="min-h-12 rounded-xl bg-white px-2 text-xs font-black text-black disabled:opacity-40" onClick={() => update(g => {
              if (!g.career) return;
              if (!oncePer(g, `raise-${g.year}`)) return "Năm nay bạn đã ngồi với sếp về lương/thưởng rồi. Đánh giá kỳ và KPI là đường tiếp theo — xin lại vào năm sau.";
              if (g.career.perf > 68 && Math.random() > 0.38 - D.luck) { const m2 = Math.round(salaryOf(g) * 0.14); g.money += m2; applyFx(g, { happy: 8 }); const m = `Thưởng/tăng thu nhập ${moneyFmt(m2, c)} — hiệu suất ${g.career.perf} nói thay bạn.`; log(g, m); return m; }
              applyFx(g, { stress: 6 });
              return `“Ngân sách năm nay khó.” Lý do thật: hiệu suất ${g.career.perf}${g.career.perf <= 68 ? " chưa qua ngưỡng 68" : " tốt nhưng công ty đang thắt lưng"}. Làm nhiệm vụ/training rồi xin lại.`;
            }, { act: "job-raise", cost: 1 })}>Xin tăng lương / thưởng</button>
            <button type="button" onClick={() => setTalk("sep")} className="min-h-12 rounded-xl bg-white/9 px-2 text-xs font-bold">Đối thoại với sếp & đồng nghiệp</button>
            <button type="button" className="min-h-12 rounded-xl bg-[var(--coral)]/15 px-2 text-xs font-bold text-[var(--coral)]" onClick={() => update(g => {
              g.jobHistory ??= []; g.jobHistory.push(j.name); g.career = null; g.burnout = clamp((g.burnout ?? 20) - 25);
              const m = `Bạn nghỉ việc ${j.name}. Lịch sử nghề, kỹ năng và chứng chỉ vẫn là của bạn.`; log(g, m); return m;
            }, { act: "job-quit" })}>Nghỉ việc</button>
          </div>
        </section>
      )}

      {j && game.career && <CompanyAndProjects game={game} job={j} update={update} />}
      {/* kiếm tiền nhanh */}
      {game.age >= workAge && (
        <section className="mt-5">
          <h3 className="flex items-center gap-2 font-black"><TrendingUp size={18} className="text-[var(--teal)]" /> Kiếm tiền nhanh (không cần đổi nghề)</h3>
          <p className="text-xs text-[var(--dim)]">Thu nhập biến động, có chi phí ẩn và mệt thật — không phải máy in tiền. Mỗi ca 1 lượt.</p>
          <div className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {([["Ca shipper giờ cao điểm", "car", 300, { health: -3, stress: 7 }], ["Gia sư buổi tối", "book", 240, { stress: 4, smart: 2 }], ["Live bán hàng 3 giờ", "camera", 380, { stress: 8, fame: 3 }], ["Affiliate: review sản phẩm", "shop", 260, { fame: 3, stress: 4 }], ["Freelance dự án ngắn", "laptop", 520, { stress: 8, smart: 3 }], ["Chụp ảnh sự kiện", "camera", 340, { stress: 5, social: 4 }], ["Phụ quán cuối tuần", "coffee", 180, { health: -2, stress: 5 }], ["Chăm thú cưng nhà giàu", "pet", 160, { happy: 6 }]] as [string, string, number, Record<string, number>][]).map(([t, icon, base, fx]) => (
              <button key={t} type="button" disabled={game.actionsLeft <= 0} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3 text-left disabled:opacity-40"
                onClick={() => update(g => {
                  const gross = Math.round(costOf(g, base) * (0.55 + Math.random() * 0.95 + D.luck));
                  const hidden = Math.round(gross * 0.16);
                  const got = applyFx(g, { ...fx, money: gross - hidden }); g.burnout = clamp((g.burnout ?? 20) + 4);
                  const net = got.money ?? 0;
                  const m = net > 0 ? `${t}: +${moneyFmt(net, c)} (đã trừ phí/xăng/hoàn hàng${net < gross - hidden ? "; ca sau trong ngày thu nhập giảm vì mệt và hết khung giờ vàng" : ""}). ${fxText(fx, c)}` : `${t}: hôm nay bạn đã chạy hết khung giờ kiếm tiền — cơ thể và thuật toán đều không trả thêm. Nghỉ, mai làm tiếp.`;
                  log(g, m); return m;
                }, { act: "job-gig", cost: 1 })}>
                <Tile icon={icon} id={t} size={42} />
                <b className="mt-2 block text-[13px] leading-tight">{t}</b>
                <span className="num text-xs font-bold text-[var(--teal)]">~{moneyFmt(costOf(game, base), c)}/ca · biến động</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* chứng chỉ */}
      {game.age >= 16 && (
        <section className="mt-6">
          <h3 className="flex items-center gap-2 font-black"><GraduationCap size={18} className="text-[var(--accent)]" /> Chứng chỉ & giấy phép hành nghề</h3>
          <p className="text-xs text-[var(--dim)]">Bằng cấp đại học chưa đủ cho nghề chuyên môn — đây là cổng thật. Thi có thể rớt nếu kỹ năng yếu; chuẩn bị tốt vẫn thắng độ khó.</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {CERTS.map(ct => {
              const owned = (game.certs ?? []).includes(ct.id);
              const skillV = ct.skill ? (game.skills?.[ct.skill] ?? 0) : 99;
              const block = owned ? null : game.edu < ct.edu ? `Cần ${EDU[ct.edu]} trước.` : skillV < ct.skillMin ? `Cần ${skillOf(ct.skill)?.name} ≥${ct.skillMin} (hiện ${skillV}) — học ở Trung tâm kỹ năng.` : null;
              return (
                <div key={ct.id} className="flex gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                  <Tile icon="edu" id={ct.id} size={46} />
                  <div className="min-w-0 flex-1">
                    <b className="text-sm leading-tight">{ct.name}</b>
                    <p className="text-xs text-[var(--dim)]">{ct.where} · {ct.time} · {moneyFmt(costOf(game, ct.cost), c)}</p>
                    {owned ? <p className="pt-1 text-xs font-black text-[var(--teal)]">✓ Đã có — mở nghề chuyên môn tương ứng</p>
                      : block ? <div className="pt-1.5"><Locked text={block} /></div>
                      : <button type="button" disabled={game.actionsLeft <= 0 || game.money < costOf(game, ct.cost)} className="mt-2 min-h-10 rounded-xl bg-white px-3.5 text-sm font-black text-black disabled:opacity-40"
                          onClick={() => update(g => {
                            const cost = costOf(g, ct.cost);
                            if (g.money < cost) return `Cần ${moneyFmt(cost, c)} học phí + lệ phí thi.`;
                            g.money -= cost;
                            const p = Math.min(0.97, 0.55 + skillV / 220 + D.luck - D.trainFail * 0.5);
                            if (Math.random() > p) { applyFx(g, { stress: 10, happy: -5 }); const m = `Thi ${ct.name} chưa đậu (cơ hội ước tính ${Math.round(p * 100)}%). Học thêm kỹ năng rồi thi lại — hồ sơ vẫn còn.`; log(g, m); return m; }
                            g.certs ??= []; g.certs.push(ct.id); applyFx(g, { happy: 12, fame: 5, smart: 5 });
                            const m = `🎓 Đậu ${ct.name}! Cánh cửa nghề chuyên môn mở ra.`; log(g, m, "year"); return m;
                          }, { act: "job-cert", cost: 1 })}>{game.money < costOf(game, ct.cost) ? `Chưa đủ ${moneyFmt(costOf(game, ct.cost), c)} học phí` : game.actionsLeft <= 0 ? "Hết lượt năm nay — sang năm học tiếp" : `Học & thi (60 ngày · đậu ~${Math.round(Math.min(0.97, 0.55 + skillV / 220 + D.luck - D.trainFail * 0.5) * 100)}%)`}</button>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <h3 className="mt-6 font-black">Tìm việc / đổi nghề</h3>
      <label className="mt-2 flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5">
        <Search size={16} className="text-[var(--dim)]" />
        <input aria-label="Tìm nghề nghiệp" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm nghề… shipper, ca sĩ, livestream, bác sĩ, khởi nghiệp" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </label>
      <Chips items={["Tất cả", ...new Set(CAREERS.map(x => x.field))]} value={field} onChange={setField} label="Lọc ngành nghề" />
      <Chips items={["Phù hợp nhất", "Lương cao nhất", "Ổn định nhất", "Ít rủi ro AI"]} value={sort} onChange={setSort} label="Sắp xếp nghề" />
      <p className="pb-2 text-xs text-[var(--dim)]">Điểm phù hợp tính từ học vấn, kỹ năng ngành, chứng chỉ, tuổi, thâm niên cùng ngành và rủi ro AI — không phải quảng cáo.</p>
      {compareIds.length > 0 && (() => {
        const jobs = compareIds.map(id => CAREERS.find(x => x.id === id)).filter((x): x is Career => !!x);
        const sal = (j: Career, mul: number) => moneyFmt(Math.round(j.base * mul * Math.pow(c.cost, .75) * D.salary), c);
        const rows: [string, (j: Career) => string][] = [
          ["Phù hợp với bạn", j => `${fitOf(j)}%`],
          ["Lương vào nghề / cấp giữa / cấp cuối", j => `${sal(j, .55)} · ${sal(j, 1)} · ${sal(j, 3.2)}`],
          ["Ổn định · Burnout · AI thay thế", j => `${j.stability} · ${j.burnout} · ${j.aiRisk}%`],
          ["Cần học vấn / chứng chỉ", j => `${EDU[j.edu]}${j.cert ? ` + ${certOf(j.cert)?.name}` : ""}`],
          ["Kỹ năng ngành của bạn", j => j.skill ? `${skillOf(j.skill)?.name} ${game.skills?.[j.skill] ?? 0}/100` : "—"],
        ];
        const best = jobs.length === 2 ? [...jobs].sort((a, b) => (fitOf(b) + b.stability * .3 - b.aiRisk * .3) - (fitOf(a) + a.stability * .3 - a.aiRisk * .3))[0]! : null;
        return (
          <section className="mb-3 overflow-x-auto rounded-3xl border border-[var(--teal)]/45 bg-[var(--teal)]/6 p-4" aria-label="So sánh nghề">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-black">So sánh nghề ({jobs.length}/2)</h4>
              <button type="button" onClick={() => setCompareIds([])} className="min-h-9 rounded-full bg-white/10 px-3 text-xs font-bold">Xóa so sánh</button>
            </div>
            {jobs.length < 2
              ? <p className="pt-1.5 text-sm text-[var(--dim)]">Đã chọn {jobs[0]?.name}. Bấm “So sánh” ở một nghề nữa để đặt cạnh nhau.</p>
              : (<>
                <table className="num mt-2 w-full min-w-[420px] text-sm">
                  <thead><tr className="text-left text-[var(--dim)]"><th className="py-1">Tiêu chí</th>{jobs.map(j => <th key={j.id}>{j.name}</th>)}</tr></thead>
                  <tbody>{rows.map(([l, f]) => (
                    <tr key={l} className="border-t border-[var(--border)]"><td className="py-1.5 text-[var(--dim)]">{l}</td>{jobs.map(j => <td key={j.id} className="font-bold">{f(j)}</td>)}</tr>
                  ))}</tbody>
                </table>
                {best && <p className="pt-2 text-sm font-bold text-[var(--teal)]">Với hồ sơ hiện tại, {best.name} nhỉnh hơn (phù hợp + ổn định − rủi ro AI). Lương cao hơn chưa chắc thắng nếu burnout/AI ăn hết.</p>}
              </>)}
          </section>
        );
      })()}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {shown.map(job => {
          const block = jobBlock(game, job);
          return (
            <article key={job.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-start gap-3">
                <Tile icon={ICON_OF[job.field] ?? "work"} id={job.id} />
                <div className="min-w-0 flex-1">
                  <div className="font-black leading-tight">{job.name}</div>
                  <div className="text-[11px] text-[var(--dim)]">{job.field}{job.place ? ` · ${job.place}` : ""} · cần {EDU[job.edu]}{job.cert ? ` + ${certOf(job.cert)?.name}` : ""}{job.skill ? ` · ${skillOf(job.skill)?.name}` : ""}</div>
                </div>
                <div className="num shrink-0 text-right text-sm font-black text-[var(--teal)]">{moneyFmt(Math.round(job.base * Math.pow(c.cost, .75) * D.salary), c)}<span className="block text-[10px] font-medium text-[var(--dim)]">/năm · cấp giữa · vào nghề ~{moneyFmt(Math.round(job.base * 0.55 * Math.pow(c.cost, .75) * D.salary), c)}</span></div>
              </div>
              <p className="py-2 text-sm text-[#c6cddd]">{job.desc}</p>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span className={`num rounded-full px-2 py-1 font-black ${fitOf(job) >= 70 ? "bg-[var(--teal)]/20 text-[var(--teal)]" : fitOf(job) >= 50 ? "bg-[var(--accent)]/20 text-[var(--accent)]" : "bg-white/6"}`}>Phù hợp {fitOf(job)}%</span>
                <span className="rounded-full bg-white/6 px-2 py-1">Ổn định {job.stability}</span>
                <span className="rounded-full bg-white/6 px-2 py-1">Burnout {job.burnout}</span>
                <span className={`rounded-full px-2 py-1 ${job.aiRisk > 38 ? "bg-[var(--coral)]/15 text-[var(--coral)]" : "bg-white/6"}`}>AI thay thế {job.aiRisk}%</span>
                {job.kind && <span className="rounded-full bg-[var(--accent)]/15 px-2 py-1 text-[var(--accent)]">{{ gig: "Kiếm tiền nhanh", freelance: "Freelance", creator: "Creator", biz: "Doanh nghiệp", art: "Nghệ thuật", pro: "Chuyên môn", dark: "Mặt tối" }[job.kind]}</span>}
                {job.skill && <span className="rounded-full bg-white/6 px-2 py-1">Kỹ năng của bạn {game.skills?.[job.skill] ?? 0} · {skillLevel(game.skills?.[job.skill] ?? 0)}</span>}
              </div>
              <p className="pt-2 text-[11px] text-[var(--dim)]">Thang: {LEVELS[0]} → {LEVELS[2]} → {LEVELS[5]} · lương cấp cuối ~{moneyFmt(Math.round(job.base * 3.2 * Math.pow(c.cost, .75) * D.salary), c)}/năm</p>
              {(() => {
                const gaps = [
                  game.edu < job.edu ? `thiếu ${EDU[job.edu]}` : "",
                  job.cert && !(game.certs ?? []).includes(job.cert) ? `thiếu ${certOf(job.cert)?.name}` : "",
                  job.skill && (game.skills?.[job.skill] ?? 0) < 35 ? `${skillOf(job.skill)?.name} mới ${game.skills?.[job.skill] ?? 0}/35 để hồ sơ qua sàng lọc` : "",
                  game.age < (job.minAge ?? 18) ? `chưa đủ ${job.minAge ?? 18} tuổi` : "",
                ].filter(Boolean);
                return <p className={`pt-1 text-[11px] font-bold ${gaps.length ? "text-[var(--accent)]" : "text-[var(--teal)]"}`}>{gaps.length ? `Khoảng cách của bạn: ${gaps.join(" · ")}` : "Hồ sơ của bạn đã qua các cổng cứng — còn lại là phỏng vấn."}</p>;
              })()}
              <button type="button" aria-pressed={compareIds.includes(job.id)}
                onClick={() => setCompareIds(ids => ids.includes(job.id) ? ids.filter(x => x !== job.id) : [...ids.slice(-1), job.id])}
                className={`mt-3 min-h-10 w-full rounded-xl text-sm font-black ${compareIds.includes(job.id) ? "bg-[var(--teal)] text-black" : "bg-white/8"}`}>
                {compareIds.includes(job.id) ? `Đang so sánh ${job.name} — bấm để bỏ` : `So sánh ${job.name} với nghề khác`}
              </button>
              {block ? <div className="pt-2"><Locked text={block} /></div> : (
                <button type="button" disabled={game.career?.id === job.id || game.actionsLeft <= 0} onClick={() => job.kind === "gig" ? hire(job) : setInterview(job)}
                  className="mt-3 min-h-11 w-full rounded-xl bg-white font-bold text-black disabled:opacity-35">
                  {game.career?.id === job.id ? "Đang làm nghề này" : job.kind === "gig" ? `Nhận việc ${job.name} ngay` : job.kind === "art" ? `Casting ${job.name} — sàng lọc + thử vai` : `Ứng tuyển ${job.name} — hồ sơ + phỏng vấn`}
                </button>
              )}
            </article>
          );
        })}
      </div>
      {!shown.length && <p className="py-6 text-center text-sm text-[var(--dim)]">Không thấy nghề khớp “{q}”. Thử “shipper”, “ca sĩ”, “freelance”…</p>}

      <section className="mt-6 rounded-3xl border border-[var(--coral)]/40 bg-[var(--coral)]/6 p-4">
        <h3 className="flex items-center gap-2 font-black text-[var(--coral)]"><TriangleAlert size={18} /> Mặt tối của xã hội</h3>
        <p className="pt-1 text-sm text-[#c6cddd]">Chợ đen, lừa đảo, bảo kê, cá cược trái phép… tiền nhanh nhưng dấu vết tích lũy: điều tra → tòa án → tù → án tích. Tách riêng ở Khám phá → Khu phố mặt tối, chỉ người trưởng thành, mô phỏng hệ quả.</p>
        <button type="button" onClick={() => goTab("choi")} className={`${btn} mt-3 bg-white/9 text-sm`}>Mở Khám phá → Mặt tối & may rủi</button>
      </section>

      {task && j && (
        <Sheet onClose={() => setTask(null)} label={`Nhiệm vụ ${task.t}`}>
          <p className="text-[11px] font-black uppercase tracking-[.18em] text-[var(--accent)]">Nhiệm vụ · {j.name}</p>
          <h3 className="mt-1 text-2xl font-black">{task.t}</h3>
          <p className="pt-1 text-sm text-[var(--dim)]">{task.d}</p>
          <div className="mt-4 flex gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--teal)]/20 font-black text-[var(--teal)]">{task.who[0]}</span>
            <div className="rounded-3xl rounded-tl-md bg-[var(--surface2)] p-3.5">
              <b className="text-xs text-[var(--teal)]">{task.who}</b>
              <p className="pt-0.5 text-[15px] leading-relaxed">{task.line}</p>
            </div>
          </div>
          <p className="num pt-3 text-xs font-bold text-[var(--dim)]">Thành công +{task.xp} XP{task.money ? ` + thưởng ~${moneyFmt(costOf(game, task.money), c)}` : ""} · {fxText(task.fx, c)} · trượt vẫn có XP kinh nghiệm · burnout {game.burnout ?? 20}/100</p>
          <div className="mt-4 space-y-2">
            <button type="button" onClick={() => doTask(task, "het-suc")} className={`${btn} bg-[var(--accent)] text-[var(--on-accent)]`}>Dốc hết sức (dễ đậu hơn, +burnout)</button>
            <button type="button" onClick={() => doTask(task, "can-bang")} className={`${btn} bg-white text-black`}>Làm cân bằng, giữ sức</button>
            <button type="button" onClick={() => doTask(task, "tu-choi")} className={`${btn} bg-white/8 text-sm`}>Từ chối để nghỉ (−hiệu suất, −stress)</button>
          </div>
        </Sheet>
      )}
      {talk && j && (
        <Sheet onClose={() => setTalk(null)} label="Đối thoại nơi làm việc">
          <h3 className="text-xl font-black">Đối thoại nơi làm việc</h3>
          <p className="text-sm text-[var(--dim)]">{game.career?.company} — họ nhớ cách bạn đối xử.</p>
          <div className="mt-4 space-y-2">
            {([["Sếp", game.career!.perf > 70 ? "“Tôi đang cân nhắc em cho vị trí cao hơn. Đừng làm tôi đổi ý.”" : "“Mình nói thẳng nhé: hiệu suất này chưa đủ. Em cần hỗ trợ gì?”", { social: 5, stress: 3 }],
              ["Đồng nghiệp thân", "“Đi ăn trưa không? Kể nghe vụ hôm qua, cả phòng đang đồn.”", { social: 8, happy: 6, stress: -5 }],
              ["Mentor", "“Nghề này mười năm nữa khác lắm. Học thứ máy không làm được.”", { smart: 6 }],
              ["Khách hàng khó", "“Tôi khó tính vì tôi từng bị làm ẩu. Cậu thì khác.”", { social: 6, fame: 3 }],
              ["Đối thủ cạnh tranh", "“Nghe nói cậu sắp lên chức. Chúc may mắn — thật lòng đấy, một nửa.”", { stress: 5, smart: 3 }]] as [string, string, Record<string, number>][]).map(([who, line, fx]) => (
              <button key={who} type="button" disabled={game.actionsLeft <= 0} className="flex w-full gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface2)] p-3.5 text-left disabled:opacity-40"
                onClick={() => { setTalk(null); update(g => { applyFx(g, fx); if (g.career) g.career.xp = (g.career.xp ?? 0) + 6; const m = `${who}: ${line} (+6 XP nghề · ${fxText(fx, c)})`; log(g, m); return m; }, { act: "job-talk", cost: 1 }); }}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--accent)]/20 font-black text-[var(--accent)]">{who[0]}</span>
                <span><b className="text-sm">{who}</b><span className="block text-sm text-[#c6cddd]">{line}</span></span>
              </button>
            ))}
          </div>
          <p className="pt-3 text-xs text-[var(--dim)]">Mỗi cuộc trò chuyện 1 lượt. Quan hệ nghề giúp thăng tiến và đỡ bạn khi khủng hoảng.</p>
        </Sheet>
      )}
      {interview && <Interview game={game} job={interview} update={update} onClose={() => setInterview(null)} onHired={(j2, b) => hire(j2, b)} />}
    </main>
  );
}
