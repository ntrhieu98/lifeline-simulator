// Nghề sâu: tin tuyển dụng + sàng lọc hồ sơ + phỏng vấn nhiều câu/casting +
// thương lượng, công ty có nhân viên NPC theo phòng/level, KPI dashboard,
// đánh giá/PIP/thăng chức cạnh tranh, dự án nối tiếp (phim A/B/C, album,
// release, ca bệnh, doanh số…) thành filmography/portfolio.
import { useMemo, useState } from "react";
import { Building2, Clapperboard, FileText, Target, Users } from "lucide-react";
import { EDU, LEVELS, type Career } from "@/data/content";
import { gameDay } from "@/game/calendar";
import { costOf, diffOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt, salaryOf } from "@/game/money";
import { pick, ri } from "@/game/random";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { nameFor } from "@/game/family/heritage";
import { skillOf, xpNeed } from "@/data/lifeData";
import { Bar, Chips, Sheet, btn, card } from "@/components/ui";

export const profileScore = (g: Game, j: Career) => {
  const skillV = j.skill ? (g.skills?.[j.skill] ?? 0) : 30;
  return Math.round(g.stats.smart * 0.4 + skillV * 0.36 + g.stats.social * 0.14 + g.edu * 7 + (g.certs?.length ?? 0) * 4 + (g.projects?.length ?? 0) * 3 + g.stats.fame / 6);
};
export const jobBar = (g: Game, j: Career) => Math.round(j.smart * 0.74 + j.edu * 8 + diffOf(g).jobBar);

const QUESTIONS: Record<string, { q: string; who: string; a: [string, number][] }[]> = {
  default: [
    { who: "Trưởng phòng tuyển dụng", q: "Kể về một lần bạn thất bại trong công việc — và bạn làm gì sau đó?", a: [["Thật lòng: nguyên nhân, bài học, cách sửa", 16], ["Đổ cho hoàn cảnh và đồng nghiệp", -6], ["Tôi chưa từng thất bại", 0]] },
    { who: "Sếp trực tiếp", q: "Deadline còn 2 ngày, khách đổi yêu cầu một nửa. Bạn xử lý sao?", a: [["Ưu tiên lại, nói rõ đánh đổi với khách, xin thêm người", 17], ["Tăng ca một mình cho xong, không nói ai", 7], ["Từ chối thẳng, hợp đồng là hợp đồng", 3]] },
    { who: "Đồng nghiệp senior", q: "Bài test chuyên môn: tình huống khó nhất của nghề này nằm trên bàn. Bạn bắt đầu từ đâu?", a: [["Phân tích hệ thống, hỏi đúng câu, làm bản nhỏ trước", 18], ["Làm theo kinh nghiệm, nhanh và tự tin", 10], ["Hỏi AI làm hộ rồi nộp", -4]] },
  ],
  art: [
    { who: "Đạo diễn casting", q: "Diễn/hát đoạn này — nhưng nhân vật vừa mất người thân mà phải mỉm cười.", a: [["Sống trong khoảnh khắc, để nước mắt ở mắt chứ không rơi", 18], ["Diễn lớn, cảm xúc bùng nổ", 8], ["Bắt chước một ngôi sao nổi tiếng", 2]] },
    { who: "Nhà sản xuất", q: "Lịch quay/diễn 3 tháng, xa nhà, cát-xê chưa cao. Vì sao chúng tôi chọn bạn?", a: [["Vì tôi chuẩn bị vai này như vai để đời — đây là phân tích của tôi", 17], ["Vì tôi có nhiều follower", 9], ["Vì tôi rẻ và dễ tính", 0]] },
    { who: "Đạo diễn", q: "Diễn lại lần nữa. Lần này đừng diễn — hãy thật.", a: [["Bỏ hết kỹ thuật, nghe bạn diễn và phản ứng thật", 18], ["Thêm nhiều biểu cảm hơn", 6], ["Hỏi đạo diễn muốn chính xác thế nào", 10]] },
  ],
  pro: [
    { who: "Hội đồng chuyên môn", q: "Ca/hồ sơ khó: chuyên môn nói một đằng, người nhà/khách muốn một nẻo. Bạn làm gì?", a: [["Giải thích bằng chứng, đồng cảm, không đánh đổi đạo đức", 18], ["Làm theo người trả tiền", -8], ["Chuyển ca cho người khác", 2]] },
    { who: "Trưởng khoa / đối tác", q: "Kiến thức ngành đổi mỗi năm. Bạn cập nhật thế nào?", a: [["Hội nghị, tài liệu gốc, mentor và ca khó tự xin", 16], ["Đọc tóm tắt khi cần", 7], ["Kinh nghiệm là đủ", 0]] },
    { who: "Ban giám đốc", q: "Sai sót của bạn gây hậu quả. Bước đầu tiên?", a: [["Nhận trách nhiệm, báo cáo, sửa hệ thống để không lặp lại", 18], ["Im lặng nếu chưa ai biết", -12], ["Tìm người chịu chung", -4]] },
  ],
  biz: [
    { who: "Nhà đầu tư", q: "Thị trường đủ lớn không? Và vì sao là bạn chứ không phải kẻ khác?", a: [["Số liệu khách thật, lợi thế rõ, đội đã chứng minh", 18], ["Ý tưởng này sẽ thay đổi thế giới", 5], ["Vì tôi đam mê", 7]] },
    { who: "Cố vấn", q: "Còn 6 tuần tiền mặt. Cắt gì trước?", a: [["Chi phí không tạo doanh thu, nói thật với đội, giữ người chủ chốt", 17], ["Cắt lương toàn bộ lặng lẽ", -5], ["Vay thêm bằng mọi giá", 3]] },
    { who: "Khách hàng lớn", q: "Chứng minh sản phẩm của bạn đáng tiền trong 3 phút.", a: [["Demo trên dữ liệu của chính khách, con số trước/sau", 18], ["Slide đẹp 40 trang", 7], ["Giảm giá 50% ngay", 4]] },
  ],
};

export function Interview({ game, job, update, onClose, onHired }: {
  game: Game; job: Career; update: UpdateFn; onClose: () => void; onHired: (j: Career, bonus: number) => void;
}) {
  const c = countryOf(game.country);
  const [step, setStep] = useState(0); // 0 hồ sơ, 1..3 câu hỏi, 4 thương lượng
  const [score, setScore] = useState(0);
  // Đáp án xáo trộn mỗi buổi phỏng vấn — đáp án tốt không còn luôn đứng đầu
  // để người chơi học thuộc vị trí nút thay vì đọc tình huống.
  const qs = useMemo(() => QUESTIONS[job.kind === "art" ? "art" : job.kind === "pro" ? "pro" : job.kind === "biz" ? "biz" : "default"]!
    .map(q => ({ ...q, a: [...q.a].sort(() => Math.random() - .5) })), [job.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const prof = profileScore(game, job);
  const bar = jobBar(game, job);
  const rivals = useMemo(() => ri(18, 240) + (job.base > 80000 ? 160 : 0), [job.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const cooldown = (game.applyCooldown?.[job.id] ?? 0) > game.year || ((game.relCooldown?.[`apply:${job.id}`] ?? 0) > gameDay(game));
  const appsToday = game.fxDay?.day === gameDay(game) ? (game.fxDay.counts["apply"] ?? 0) : 0;

  const finish = (total: number, negotiate: boolean) => {
    const need = 34 + diffOf(game).jobBar;
    if (total < need) {
      update(g => {
        g.applyCooldown ??= {}; g.applyCooldown[job.id] = g.year + 1; g.relCooldown ??= {}; g.relCooldown[`apply:${job.id}`] = gameDay(g) + (total >= need - 8 ? 120 : 90); g.fxDay ??= { day: gameDay(g), counts: {}, totals: {} }; g.fxDay.counts["apply"] = (g.fxDay.counts["apply"] ?? 0) + 1;
        applyFx(g, { stress: 9, happy: -6 });
        const gaps: [number, string][] = [
          [job.skill ? (game.skills?.[job.skill] ?? 0) : 60, job.skill ? `kỹ năng ${skillOf(job.skill)?.name} mới ${game.skills?.[job.skill] ?? 0}/100 — học ở Kỹ năng rồi quay lại` : ""],
          [game.stats.smart, `tư duy chuyên môn ${game.stats.smart}/100 — đọc, khóa học và dự án thật đều cộng điểm hồ sơ`],
          [game.stats.social, `giao tiếp ${game.stats.social}/100 — câu trả lời cần ví dụ, con số và nghe câu hỏi kỹ hơn`],
          [(game.projects?.length ?? 0) * 22, `portfolio mới ${(game.projects?.length ?? 0)} dự án — làm dự án ở nghề hiện tại hoặc freelance để có bằng chứng`],
          [(game.certs?.length ?? 0) * 30, `chứng chỉ mới ${(game.certs?.length ?? 0)} — mục Chứng chỉ bên dưới là cổng thật của nghề chuyên môn`],
        ];
        const weakest = gaps.filter(([, t]) => t).sort((a, b) => a[0] - b[0]).slice(0, 2).map(([, t]) => t).join("; ");
        const m = `Trượt phỏng vấn ${job.name} (điểm ${total}/${need} cần, hồ sơ ${prof}/${bar}). Điểm yếu nhất theo số thật: ${weakest}. Apply lại sau cooldown — vị trí này khóa hồ sơ cũ 90–120 ngày game.`;
        log(g, m); return m;
      }, { act: "job-apply", cost: 1 });
      onClose(); return;
    }
    onHired(job, negotiate && total > need + 14 ? 1 : 0);
    onClose();
  };

  return (
    <Sheet onClose={onClose} label={`Ứng tuyển ${job.name}`}>
      <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[.16em] text-[var(--accent)]"><FileText size={14} /> Tin tuyển dụng · {game.city}</p>
      <h3 className="mt-1 text-2xl font-black">{job.name}</h3>
      <p className="num pt-1 text-sm text-[#c6cddd]">
        {job.place ?? "Doanh nghiệp"} · lương nền {moneyFmt(Math.round(job.base * Math.pow(c.cost, .75) * diffOf(game).salary), c)}/năm · {rivals} ứng viên cạnh tranh · cần {EDU[job.edu]}
        {job.skill ? ` · ${skillOf(job.skill)?.name}` : ""} · phúc lợi: bảo hiểm, đào tạo, thưởng KPI
      </p>
      {cooldown && <p className="mt-3 rounded-2xl bg-[var(--coral)]/12 p-3 text-sm font-bold">Công ty/vị trí này chưa mở ứng tuyển lại (CV 60 · test/phỏng vấn 90 · vòng cuối 120 ngày game, hồ sơ cũ còn trong hệ thống). Nâng kỹ năng/chứng chỉ trong lúc chờ.</p>}
      {appsToday >= 3 && <p className="mt-3 rounded-2xl bg-[var(--coral)]/12 p-3 text-sm font-bold">Hôm nay đã nộp 3 hồ sơ — nhà tuyển dụng cũng cần thời gian, và bạn cần hồ sơ tử tế hơn là rải đơn. Mai tiếp tục.</p>}
      {step === 0 && !cooldown && appsToday < 3 && (
        <div className="mt-4">
          <Bar label="Điểm hồ sơ" value={Math.min(100, prof)} color={prof >= bar ? "#3ec6b8" : "#f06a6a"} />
          <p className="num pt-1.5 text-xs text-[var(--dim)]">Hồ sơ {prof} / ngưỡng sàng lọc {bar} — từ trí tuệ, kỹ năng {job.skill ? skillOf(job.skill)?.name : ""} {job.skill ? game.skills?.[job.skill] ?? 0 : ""}, học vấn, chứng chỉ, portfolio {game.projects?.length ?? 0} dự án, danh tiếng.</p>
          {prof < bar - 14
            ? <div className="mt-3">
                <p className="rounded-2xl bg-white/5 p-3 text-sm">Hồ sơ bị loại ở vòng sàng lọc — chênh {bar - prof} điểm. Đường cải thiện rõ: học {job.skill ? skillOf(job.skill)?.name : "kỹ năng"} ở Trung tâm kỹ năng, lấy chứng chỉ, làm dự án/portfolio, hoặc nghề trung gian.</p>
                <button type="button" onClick={onClose} className={`${btn} mt-3 bg-white/9 text-sm`}>Đi nâng hồ sơ</button>
              </div>
            : <button type="button" onClick={() => { setScore(Math.round((prof - bar) / 3)); setStep(1); }} className={`${btn} mt-4 min-h-13 bg-[var(--accent)] py-3 text-[var(--on-accent)]`}>
                {job.kind === "art" ? "Qua sàng lọc — vào casting" : "Qua sàng lọc — vào phỏng vấn"} ({qs.length} câu)
              </button>}
        </div>
      )}
      {step >= 1 && step <= qs.length && (() => {
        const q = qs[step - 1]!;
        return (
          <div className="mt-4">
            <p className="text-xs font-black text-[var(--dim)]">VÒNG {step}/{qs.length} · {q.who}</p>
            <div className="mt-2 flex gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--accent)]/20 font-black text-[var(--accent)]">{q.who[0]}</span>
              <p className="rounded-3xl rounded-tl-md bg-[var(--surface2)] p-3.5 text-[15px] leading-relaxed">“{q.q}”</p>
            </div>
            <div className="mt-4 space-y-2">
              {q.a.map(([t, pts]) => (
                <button key={t} type="button" className="min-h-13 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-left text-sm font-semibold"
                  onClick={() => {
                    const skillBonus = job.skill ? Math.round((game.skills?.[job.skill] ?? 0) / 18) : 2;
                    setScore(score + pts + (pts > 10 ? skillBonus : 0) + ri(-3, 3));
                    setStep(step + 1);
                  }}>{t}</button>
              ))}
            </div>
            <p className="pt-2 text-xs text-[var(--dim)]">Đáp án tốt cần kỹ năng thật đỡ lưng — nói hay mà rỗng vẫn bị hỏi xoáy.</p>
          </div>
        );
      })()}
      {step > qs.length && (
        <div className="mt-4">
          <b>Buổi phỏng vấn kết thúc.</b>
          <p className="pt-1 text-sm text-[#c6cddd]">Hội đồng trao đổi sau cánh cửa. Nếu có offer, bạn có thể thương lượng — điểm cao thì có thế, điểm thấp thì rủi ro.</p>
          <div className="mt-4 space-y-2">
            <button type="button" onClick={() => finish(score, false)} className={`${btn} bg-white text-black`}>Nhận kết quả / offer như đề xuất</button>
            <button type="button" onClick={() => finish(score - 4, true)} className={`${btn} bg-[var(--accent)] text-[var(--on-accent)]`}>Thương lượng lương & level cao hơn (rủi ro)</button>
          </div>
        </div>
      )}
    </Sheet>
  );
}

const DEPTS = ["Chuyên môn", "Vận hành", "Khách hàng", "Sáng tạo", "Quản lý"];
export function makeCompany(g: Game, j: Career) {
  const roles = j.kind === "art" ? ["Đạo diễn", "Diễn viên chính", "Biên kịch", "Quản lý", "Quay phim", "Truyền thông", "Trợ lý", "Nhà sản xuất"]
    : ["Giám đốc", "Trưởng phòng", "Senior", "Chuyên viên", "Nhân viên", "HR", "Mentor", "Thực tập sinh"];
  return {
    name: g.career?.company ?? `${j.place ?? "Doanh nghiệp"} · ${g.city}`,
    culture: pick(["Thẳng thắn, dữ liệu trước cảm tính", "Gia đình, trung thành, hơi chậm", "Startup cháy hết mình", "Chuẩn mực, quy trình chặt", "Sáng tạo tự do, deadline là thật"]),
    size: pick(["12 người", "48 người", "180 người", "900 người", "Tập đoàn 4.000 người"]),
    staff: roles.map((role, i) => {
      const female = Math.random() > 0.5;
      return {
        name: nameFor(g.country, female), age: ri(22, 58), role, female,
        level: Math.max(0, 5 - Math.floor(i / 1.6)), dept: DEPTS[i % DEPTS.length]!,
        perf: ri(42, 94), personality: pick(["Khó tính mà công bằng", "Ấm áp, hay giúp", "Cạnh tranh ngầm", "Thiên tài lặng lẽ", "Nói nhiều, làm được", "Kỷ luật thép"]),
        rel: ri(35, 70),
      };
    }),
  };
}

const PROJECTS: Record<string, [string, string][]> = {
  actor: [["Phim A — “Mùa Mưa Cuối”", "Vai phụ có chiều sâu, đạo diễn arthouse"], ["Phim B — “Tốc Độ Sài Gòn”", "Hành động thương mại, vai chính thứ hai"], ["Phim C — Series “Người Thừa Kế”", "16 tập, fan quốc tế"], ["Phim D — “Đêm Không Ngủ”", "Tâm lý, tranh giải liên hoan phim"]],
  singer: [["Single “Tháng Năm”", "Ballad, MV quay ở Đà Lạt"], ["Album đầu tay", "9 bài, 2 bài tự sáng tác"], ["Showcase 2.000 khán giả", "Live band thật"], ["Tour 5 thành phố", "Kiệt sức và hạnh phúc"]],
  default: [["Dự án trọng điểm quý", "Khách lớn, deadline thật"], ["Release phiên bản mới", "Bug, người dùng, truyền thông"], ["Chiến dịch tăng trưởng", "Doanh số và thương hiệu"], ["Hồ sơ/ca khó nhất năm", "Chuyên môn bị thử thách"]],
  biz: [["Ra mắt sản phẩm v2", "Khách hàng thật, tiền thật"], ["Mở chi nhánh mới", "Đội ngũ, mặt bằng, dòng tiền"], ["Gọi vốn vòng tiếp", "Nhà đầu tư soi từng con số"], ["Hợp đồng doanh nghiệp lớn", "Nuôi cả công ty một năm"]],
  creator: [["Series 30 ngày", "Thuật toán và kỷ luật"], ["Phiên live đại sale", "Doanh số kỷ lục hoặc sập live"], ["Hợp tác thương hiệu lớn", "Tiền và uy tín"], ["Kênh thứ hai", "Ngách mới, khán giả mới"]],
};

export function CompanyAndProjects({ game, job, update }: { game: Game; job: Career; update: UpdateFn }) {
  const c = countryOf(game.country);
  const [dept, setDept] = useState("Tất cả");
  const [sel, setSel] = useState<string | null>(null);
  const co = game.company;
  const offers = PROJECTS[job.id] ?? PROJECTS[job.kind ?? "default"] ?? PROJECTS.default!;
  const done = new Set((game.projects ?? []).map(p => p.name));
  const kpi = game.career?.kpi ?? 0;
  const person = co?.staff.find(s => s.name === sel);

  return (
    <div className="mt-5 space-y-4">
      <section className={card}>
        <h3 className="flex items-center gap-2 font-black"><Target size={18} className="text-[var(--accent)]" /> KPI & đánh giá</h3>
        <div className="mt-2 space-y-1.5">
          <Bar label="KPI kỳ này" value={Math.min(100, kpi)} color={kpi >= 80 ? "#3ec6b8" : kpi >= 50 ? "#e8a33d" : "#f06a6a"} />
          <Bar label="Hiệu suất" value={game.career?.perf ?? 0} color="#7aa2f7" />
        </div>
        <p className="num pt-1.5 text-xs text-[var(--dim)]">Nhiệm vụ và dự án cộng KPI. Đánh giá kỳ là lộ trình thăng chức thứ hai: tổng (KPI×0,6 + hiệu suất×0,4) ≥76, XP ≥60% mức cần, kỹ năng đạt ngưỡng bậc trên và không thua xa đối thủ cùng cấp thì lên cấp; 52–75 đạt + thưởng, &lt;52 cảnh báo/PIP.{game.career?.pip && <b className="text-[var(--coral)]"> Đang trong PIP — kỳ sau không đạt là mất việc.</b>}</p>
        <button type="button" disabled={kpi < 20} className={`${btn} mt-3 bg-white text-black disabled:opacity-40`}
          onClick={() => update(g => {
            if (!g.career) return;
            const rival = Math.max(...(g.company?.staff.filter(s => s.level === g.career!.level).map(s => s.perf) ?? [55]), 50);
            const total = Math.round((g.career.kpi ?? 0) * 0.6 + g.career.perf * 0.4);
            let m = "";
            const skillNeed = job.skill ? 30 + g.career.level * 10 : 0;
            const skillHave = job.skill ? (g.skills?.[job.skill] ?? 0) : 99;
            if (total >= 76 && (g.career.xp ?? 0) >= xpNeed(g.career.level) * 0.6 && g.career.level < 5 && total >= rival - 6 && skillHave >= skillNeed) {
              g.career.level += 1; g.career.xp = 0; g.career.pip = false;
              const bonus = Math.round(salaryOf(g) * 0.16); g.money += bonus;
              m = `🏆 Đánh giá ${total}/100, thắng cạnh tranh đồng cấp (đối thủ mạnh nhất ${rival}): THĂNG CHỨC ${LEVELS[g.career.level]}, thưởng ${moneyFmt(bonus, c)}, lương mới ${moneyFmt(salaryOf(g), c)}/năm.`;
              applyFx(g, { happy: 14, fame: 5 });
            } else if (total >= 52) {
              const bonus = Math.round(salaryOf(g) * (total >= 70 ? 0.1 : 0.04)); g.money += bonus; g.career.pip = false;
              m = `Đánh giá ${total}/100: đạt${total >= 76 ? (skillHave < skillNeed ? ` nhưng ${skillOf(job.skill)?.name} ${skillHave}/${skillNeed} chưa đạt ngưỡng bậc trên` : total < rival - 6 ? ` nhưng đồng cấp mạnh nhất đạt ${rival}, vị trí trên thuộc về họ kỳ này` : " nhưng vị trí trên chưa trống / XP chưa đủ") : ""}. Thưởng ${moneyFmt(bonus, c)}. Sếp: “Kỳ sau tôi muốn thấy cậu ở nhóm dẫn đầu.”`;
            } else if (g.career.pip) {
              g.career = null; g.company = undefined; applyFx(g, { stress: 16, happy: -12 });
              m = `Đánh giá ${total}/100 trong PIP: công ty chấm dứt hợp đồng. Không bất ngờ — cảnh báo đã có từ kỳ trước. Kỹ năng, chứng chỉ và portfolio vẫn là của bạn để bắt đầu lại.`;
              log(g, m, "year"); return m;
            } else {
              g.career.pip = true; applyFx(g, { stress: 12 });
              m = `Đánh giá ${total}/100: vào PIP (kế hoạch cải thiện). Kỳ sau KPI phải đạt — nhiệm vụ, training, mentor là đường ra.`;
            }
            if (g.career) g.career.kpi = 0;
            // NPC cũng sống: thăng chức/nghỉ việc
            g.company?.staff.forEach(s => { if (Math.random() < 0.12) s.level = Math.min(5, s.level + 1); s.perf = clamp(s.perf + ri(-8, 8)); });
            log(g, m, "year"); return m;
          }, { act: "job-review" })}>
          {kpi < 20 ? `Đánh giá kỳ — cần KPI ≥20 (hiện ${kpi})` : "Đánh giá kỳ này (KPI + hiệu suất + cạnh tranh)"}
        </button>
      </section>

      <section>
        <h3 className="flex items-center gap-2 font-black"><Clapperboard size={18} className="text-[var(--coral)]" /> {job.id === "actor" ? "Casting & phim" : job.id === "singer" ? "Album & show" : "Dự án lớn"}</h3>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {offers.map(([name, d]) => (
            <button key={name} type="button" disabled={game.actionsLeft <= 0 || done.has(name)}
              className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left disabled:opacity-45"
              onClick={() => update(g => {
                if (!g.career) return;
                const skillV = job.skill ? (g.skills?.[job.skill] ?? 0) : 35;
                const score = clamp(Math.round(skillV * 0.5 + g.career.perf * 0.3 + g.stats.fame * 0.2 + ri(-16, 18) + diffOf(g).luck * 60));
                const result = score >= 78 ? "Bùng nổ" : score >= 58 ? "Thành công" : score >= 40 ? "Tròn vai" : "Thất bại đáng học";
                g.projects ??= []; g.projects.push({ name, kind: job.name, year: g.year, result, score });
                g.career.kpi = clamp((g.career.kpi ?? 0) + Math.round(score / 2.4));
                g.career.xp = (g.career.xp ?? 0) + Math.round(score / 3);
                const pay = Math.round(costOf(g, 900 + score * 46) * (job.kind === "biz" ? 2.4 : 1));
                if (score >= 40) g.money += pay;
                applyFx(g, { fame: score >= 58 ? 8 : 2, stress: 10, happy: score >= 58 ? 11 : -4, health: -3 });
                if (g.career.fans !== undefined) g.career.fans += score >= 58 ? ri(8000, 90000) : ri(200, 3000);
                const m = `${name}: ${result.toLowerCase()} (${score}/100)${score >= 40 ? `, +${moneyFmt(pay, c)}` : ""}, KPI +${Math.round(score / 2.4)}. ${score >= 78 ? "Giới phê bình và khán giả/khách hàng cùng nhắc tên bạn." : score < 40 ? "Đau, nhưng portfolio thật có cả vết sẹo." : "Một dòng đẹp nữa trong hồ sơ nghề."}`;
                log(g, m, "year"); return m;
              }, { act: "job-project", cost: 1 })}>
              <b className="text-sm">{name}{done.has(name) ? " ✓" : ""}</b>
              <span className="block text-xs text-[var(--dim)]">{d} · 1 lượt · KPI/XP/danh tiếng theo kỹ năng thật</span>
            </button>
          ))}
        </div>
        {!!(game.projects ?? []).length && (
          <p className="pt-2 text-sm text-[#c6cddd]"><b>{job.id === "actor" ? "Filmography" : "Portfolio"}:</b> {game.projects!.map(p => `${p.name} (${p.year}, ${p.result} ${p.score})`).join(" · ")}</p>
        )}
      </section>

      {co && (
        <section>
          <h3 className="flex items-center gap-2 font-black"><Building2 size={18} className="text-[var(--teal)]" /> {co.name}</h3>
          <p className="text-xs text-[var(--dim)]">{co.size} · văn hóa: {co.culture} · {game.city}</p>
          <Chips items={["Tất cả", ...DEPTS]} value={dept} onChange={setDept} label="Phòng ban" />
          <div className="grid gap-2 sm:grid-cols-2">
            {co.staff.filter(s => dept === "Tất cả" || s.dept === dept).map(s => (
              <button key={s.name} type="button" onClick={() => setSel(s.name)} className="flex items-center gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-left">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full font-black text-white"
                  style={{ background: `linear-gradient(140deg, ${["#e0ac82", "#c98d64", "#f3d3b3", "#a96b45"][s.name.length % 4]}, #2c1d12 140%)` }}>{s.name.split(" ").at(-1)?.[0]}</span>
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-sm">{s.name}, {s.age}</b>
                  <span className="block text-xs text-[var(--dim)]">{s.role} · {LEVELS[s.level]} · {s.dept}</span>
                  <span className="num block text-[11px] font-bold text-[var(--teal)]">Hiệu suất {s.perf} · quan hệ với bạn {s.rel}</span>
                </span>
                <Users size={15} className="shrink-0 text-[var(--dim)]" />
              </button>
            ))}
          </div>
        </section>
      )}

      {person && (
        <Sheet onClose={() => setSel(null)} label={`Hồ sơ ${person.name}`}>
          <b className="text-xl font-black">{person.name}, {person.age}</b>
          <p className="pt-1 text-sm text-[#c6cddd]">{person.role} · {LEVELS[person.level]} · phòng {person.dept} · {person.personality}.</p>
          <div className="mt-3 space-y-1.5">
            <Bar label="Hiệu suất" value={person.perf} color="#7aa2f7" />
            <Bar label="Quan hệ" value={person.rel} color="#3ec6b8" />
          </div>
          <div className="mt-4 space-y-2">
            {([["Xin mentor / học hỏi", `“Được. Nhưng tôi khó tính — bài tập đầu tiên đây.”`, { smart: 6 }, 10, 8],
              ["Cà phê, xây quan hệ", `“Ở công ty này, người ta thăng chức bằng việc và bằng người tin mình.”`, { social: 8, happy: 5 }, 4, 14],
              ["Hợp tác dự án chung", `“Chia việc rõ nhé. Tôi ghét mập mờ, quý người đúng hẹn.”`, { stress: 6 }, 14, 10],
              ["Cạnh tranh lành mạnh vị trí trên", `“Vị trí đó tôi cũng muốn. Để KPI nói chuyện.”`, { stress: 8 }, 8, -6]] as [string, string, Record<string, number>, number, number][]).map(([t, line, fx, xp, rel]) => (
              <button key={t} type="button" disabled={game.actionsLeft <= 0} className="min-h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 text-left text-sm font-bold disabled:opacity-40"
                onClick={() => { setSel(null); update(g => {
                  const s = g.company!.staff.find(x => x.name === person.name)!; s.rel = clamp(s.rel + rel);
                  if (g.career) { g.career.xp = (g.career.xp ?? 0) + xp; g.career.kpi = clamp((g.career.kpi ?? 0) + Math.round(xp / 2)); }
                  applyFx(g, fx);
                  const m = `${person.name} (${person.role}): ${line} (+${xp} XP nghề)`; log(g, m); return m;
                }, { act: "job-colleague", cost: 1 }); }}>{t}</button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  );
}
