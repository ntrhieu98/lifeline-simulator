// Nghề nghiệp: bản đồ tiến trình, nhiệm vụ + đối thoại NPC, training/chứng
// chỉ, đánh giá/thăng chức/tăng lương, kiếm tiền nhanh, mặt tối tách riêng.
import { useState } from "react";
import { GraduationCap, Search, TriangleAlert } from "lucide-react";
import { btn, card, Chips, Locked, Tile } from "@/components/ui";
import { CAREERS, EDU, LEVELS, type Career } from "@/data/content";
import { certOf, JOB_TASKS, skillLevel, skillOf, xpNeed, type JobTask } from "@/data/lifeData";
import { ageRulesOf } from "@/game/ageRules";
import { costOf, DIFFICULTIES, diffOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { careerOf, countryOf } from "@/game/lookup";
import { moneyFmt, salaryOf } from "@/game/money";
import { ri } from "@/game/random";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { CompanyAndProjects, Interview, makeCompany } from "./CareerDeep";
import { ICON_OF, jobBlock, promotionBlock } from "./careerRules";
import { Certificates } from "./Certificates";
import { CurrentJob } from "./CurrentJob";
import { JobCompare } from "./JobCompare";
import { JobTaskSheet } from "./JobTaskSheet";
import { QuickMoney } from "./QuickMoney";
import { WorkplaceTalk } from "./WorkplaceTalk";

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

      <CurrentJob j={j} game={game} c={c} update={update} goTab={goTab} tasks={tasks} setTask={setTask} training={training} D={D} setTalk={setTalk} />

      {j && game.career && <CompanyAndProjects game={game} job={j} update={update} />}
      {/* kiếm tiền nhanh */}
      <QuickMoney game={game} workAge={workAge} update={update} D={D} c={c} />

      {/* chứng chỉ */}
      <Certificates game={game} c={c} update={update} D={D} />

      <h3 className="mt-6 font-black">Tìm việc / đổi nghề</h3>
      <label className="mt-2 flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5">
        <Search size={16} className="text-[var(--dim)]" />
        <input aria-label="Tìm nghề nghiệp" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm nghề… shipper, ca sĩ, livestream, bác sĩ, khởi nghiệp" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </label>
      <Chips items={["Tất cả", ...new Set(CAREERS.map(x => x.field))]} value={field} onChange={setField} label="Lọc ngành nghề" />
      <Chips items={["Phù hợp nhất", "Lương cao nhất", "Ổn định nhất", "Ít rủi ro AI"]} value={sort} onChange={setSort} label="Sắp xếp nghề" />
      <p className="pb-2 text-xs text-[var(--dim)]">Điểm phù hợp tính từ học vấn, kỹ năng ngành, chứng chỉ, tuổi, thâm niên cùng ngành và rủi ro AI — không phải quảng cáo.</p>
      <JobCompare compareIds={compareIds} c={c} D={D} fitOf={fitOf} game={game} setCompareIds={setCompareIds} />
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

      <JobTaskSheet task={task} j={j} setTask={setTask} game={game} c={c} doTask={doTask} />
      <WorkplaceTalk talk={talk} j={j} setTalk={setTalk} game={game} update={update} c={c} />
      {interview && <Interview game={game} job={interview} update={update} onClose={() => setInterview(null)} onHired={(j2, b) => hire(j2, b)} />}
    </main>
  );
}
