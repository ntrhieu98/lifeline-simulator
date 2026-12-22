/* Mục tiêu đời + gợi ý hôm nay — la bàn gameplay: người chơi luôn biết
   "tiếp theo làm gì" thay vì lạc trong 20 hệ thống. Mục tiêu suy ra từ
   trạng thái thật (tuổi/nghề/tiền/quan hệ), tiến độ thật, nhận thưởng
   một lần duy nhất (khóa trong save, reload không nhận lại). */
import { useState } from "react";
import { CalendarCheck2, Check, ChevronRight, Compass, Sparkles, Target, Trophy } from "lucide-react";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt, salaryOf } from "@/game/money";
import { applyFx } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

export interface Goal { id: string; title: string; why: string; tab: string; cta: string; cur: number; need: number; fmt?: (n: number) => string; reward: string }

export function goalsOf(g: Game): Goal[] {
  const c = countryOf(g.country);
  const m = (n: number) => moneyFmt(n, c);
  const partner = g.rels.find(r => r.stage >= 2 && !r.ex);
  const skills = Object.values(g.skills ?? {});
  const out: Goal[] = [];
  const add = (x: Goal) => out.push(x);
  if (g.age < 6) add({ id: "lon-len", title: "Lớn lên khỏe mạnh", why: "Ăn ngủ, chơi và được yêu thương — nền của mọi thứ sau này.", tab: "choi", cta: "Chơi cùng gia đình", cur: g.stats.health, need: 75, reward: "sức khỏe" });
  if (g.age >= 6 && g.age < 18) {
    add({ id: "hoc-gioi", title: "Học lực vững", why: "Điểm số và kỹ năng lúc này mở cổng trường tốt và học bổng.", tab: "kynang", cta: "Vào trường học", cur: g.stats.smart, need: 70, reward: "trí tuệ" });
    add({ id: "ban-be", title: "Có nhóm bạn thật", why: "Bạn học là mạng lưới đầu đời — và ký ức đẹp nhất.", tab: "quanhe", cta: "Làm quen", cur: g.rels.length, need: 4, reward: "hạnh phúc" });
  }
  if (g.age >= 14 && !g.docs?.idCard) add({ id: "cccd", title: "Làm giấy tờ đầu tiên", why: "CCCD/ID mở ngân hàng, SIM, việc làm và passport.", tab: "giayto", cta: "Mở Giấy tờ", cur: 0, need: 1, reward: "tự do" });
  if (g.age >= 18 && g.edu < 3) add({ id: "dai-hoc", title: "Tốt nghiệp đại học / nghề", why: "Bằng cấp vẫn là cổng thật của nghề chuyên môn.", tab: "kynang", cta: "Học tiếp", cur: g.edu, need: 3, reward: "cơ hội" });
  if (g.age >= 18 && !g.career) add({ id: "viec-dau", title: "Có việc làm ổn định", why: "Thu nhập chứng minh được mở vay, thuê nhà và visa.", tab: "nghe", cta: "Tìm việc", cur: 0, need: 1, reward: "thu nhập" });
  if (g.career) add({ id: `thang-chuc-${g.career.level}`, title: g.career.level >= 4 ? "Đỉnh sự nghiệp" : "Thăng chức kỳ tới", why: "KPI + hiệu suất + thắng cạnh tranh đồng cấp.", tab: "nghe", cta: "Làm nhiệm vụ / KPI", cur: g.career.kpi ?? 0, need: 60, reward: "lương mới" });
  if (g.age >= 18) {
    add({ id: "quy-du-phong", title: "Quỹ dự phòng 6 tháng", why: "Một biến cố không còn là thảm họa.", tab: "hoatdong", cta: "Gửi tiết kiệm", cur: Math.max(0, (g.bank?.savings ?? 0) + Math.max(0, g.money) * 0.3), need: 9000 * Math.max(0.5, c.cost), fmt: m, reward: "yên tâm" });
    add({ id: "ky-nang-sau", title: "Một kỹ năng thật sâu (60+)", why: "Kỹ năng sâu thắng bằng cấp đẹp khi phỏng vấn.", tab: "kynang", cta: "Rèn kỹ năng", cur: Math.max(0, ...skills), need: 60, reward: "nghề mạnh" });
    if (!g.docs?.passport) add({ id: "passport", title: "Có passport", why: "Cả thế giới 250 quốc gia bắt đầu từ cuốn sổ này.", tab: "giayto", cta: "Đăng ký passport", cur: 0, need: 1, reward: "thế giới" });
    if (!partner && g.age < 55) add({ id: "nguoi-thuong", title: "Tìm một người thật lòng", why: "Gặp ngoài đời, app, hoặc qua bạn bè — đồng thuận và kiên nhẫn.", tab: "quanhe", cta: "Làm quen hôm nay", cur: g.rels.filter(r => r.stage >= 1).length, need: 3, reward: "tình yêu" });
    if (partner && partner.stage < 5) add({ id: "ben-nhau", title: `Đi xa hơn với ${partner.name.split(" ").at(-1)}`, why: "Niềm tin và thân mật xây bằng thời gian thật, không farm được.", tab: "quanhe", cta: "Ở bên nhau", cur: Math.round((partner.trust + partner.intimacy) / 2), need: 70, reward: "gắn bó" });
    add({ id: "tai-san-dau", title: "Tài sản đầu tiên có giá trị", why: "Xe, laptop làm việc, hay căn hộ — thứ dùng được thật.", tab: "shopping", cta: "Mở Shopping", cur: (g.inventory?.length ?? 0) + (g.properties?.length ?? 0), need: 2, reward: "đời sống" });
    add({ id: "di-xa", title: "Đi 5 nơi trên thế giới", why: "Bản đồ thật, visa thật, người thật ở đầu kia.", tab: "bando", cta: "Mở bản đồ", cur: g.visited?.length ?? 1, need: 5, reward: "ký ức" });
    if (g.money > 20000) add({ id: "nha-rieng", title: "Bất động sản đầu tiên", why: "Ở, cho thuê, hoặc giữ giá — nhưng đọc kỹ dòng tiền.", tab: "bds", cta: "Xem bất động sản", cur: g.properties?.length ?? 0, need: 1, reward: "tài sản" });
    if ((g.burnout ?? 0) > 55 || g.stats.stress > 70) add({ id: "hoi-phuc", title: "Hồi phục trước khi gục", why: "Burnout và stress cao đang ăn sức khỏe mỗi năm.", tab: "choi", cta: "Thư giãn / spa", cur: 100 - Math.max(g.burnout ?? 0, g.stats.stress), need: 60, reward: "sức khỏe" });
    if (g.medical?.conditions?.length) add({ id: "chua-benh", title: "Điều trị dứt điểm", why: g.medical.conditions.map(x => x.name).join(", ") + " — để lâu nặng hơn và đắt hơn.", tab: "choi", cta: "Đi bệnh viện", cur: 0, need: 1, reward: "sức khỏe" });
  }
  if (g.age >= 50) add({ id: "huu-tri", title: "Hưu trí không lo tiền", why: "Tiết kiệm + tài sản cho thuê + sức khỏe là bộ ba.", tab: "hoatdong", cta: "Xem tài chính", cur: Math.max(0, g.money + (g.bank?.savings ?? 0)), need: 80000 * Math.max(0.5, c.cost), fmt: m, reward: "an nhàn" });
  if (g.age >= 60) add({ id: "di-san", title: "Để lại di sản", why: "Gia phả, con cháu, câu chuyện — thứ còn lại sau bạn.", tab: "giapha", cta: "Xem gia phả", cur: g.children, need: 1, reward: "dòng họ" });
  return out;
}

export function LifeGoals({ game, update, goTab }: { game: Game; update: UpdateFn; goTab: (t: string) => void }) {
  const [all, setAll] = useState(false);
  const done = new Set(game.goalsDone ?? []);
  const goals = goalsOf(game).filter(x => !done.has(x.id));
  const ready = goals.filter(x => x.cur >= x.need);
  const shown = all ? goals : [...ready, ...goals.filter(x => x.cur < x.need)].slice(0, 3);
  if (!goals.length) return null;
  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4" aria-label="Mục tiêu đời và gợi ý hôm nay">
      <div className="flex items-center gap-2">
        <Target size={18} className="text-[var(--accent)]" />
        <h2 className="flex-1 font-black">Mục tiêu lúc này</h2>
        {!!(game.goalsDone?.length) && <span className="num flex items-center gap-1 rounded-full bg-[var(--accent)]/15 px-2.5 py-1 text-[11px] font-black text-[var(--accent)]"><Trophy size={12} /> {game.goalsDone!.length} mốc đã đạt</span>}
      </div>
      <p className="pt-1 text-xs text-[var(--dim)]">
        {game.actionsLeft > 0 ? `Còn ${game.actionsLeft} lượt năm ${game.year}. Ba việc đáng làm nhất theo đúng hoàn cảnh của bạn:` : "Hết lượt năm nay — tăng tuổi để mở năm mới, mục tiêu vẫn chờ bạn."}
      </p>
      <div className="mt-3 space-y-2">
        {shown.map(x => {
          const pct = Math.min(100, Math.round((x.cur / Math.max(1, x.need)) * 100));
          const ok = x.cur >= x.need;
          return (
            <div key={x.id} className={`rounded-2xl p-3 ${ok ? "bg-[var(--teal)]/12 ring-1 ring-[var(--teal)]/40" : "bg-white/5"}`}>
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <b className="text-sm leading-tight">{x.title}</b>
                  <p className="pt-0.5 text-xs leading-relaxed text-[var(--dim)]">{x.why}</p>
                </div>
                {ok ? (
                  <button type="button" className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-[var(--teal)] px-3.5 text-xs font-black text-black"
                    onClick={() => update(g => {
                      g.goalsDone ??= [];
                      if (g.goalsDone.includes(x.id)) return "Mốc này đã nhận rồi.";
                      g.goalsDone.push(x.id);
                      applyFx(g, { happy: 10, social: 4, stress: -5 });
                      const msg = `🏆 Mốc đời đạt được: ${x.title}. Không ai tặng bạn điều này — bạn tự xây nó, từng năm một.`;
                      log(g, msg, "win"); return msg;
                    }, { act: "goal-claim" })}><Sparkles size={14} /> Nhận mốc</button>
                ) : (
                  <button type="button" onClick={() => goTab(x.tab)} className="flex min-h-10 shrink-0 items-center gap-1 rounded-full bg-white/9 pl-3.5 pr-2.5 text-xs font-black">
                    {x.cta} <ChevronRight size={14} />
                  </button>
                )}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Tiến độ ${x.title}`}>
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: ok ? "var(--teal)" : "var(--accent)" }} />
                </div>
                <span className="num shrink-0 text-[11px] font-bold text-[var(--dim)]">{ok ? <span className="flex items-center gap-1 text-[var(--teal)]"><Check size={12} /> đạt</span> : `${x.fmt ? x.fmt(Math.round(x.cur)) : Math.round(x.cur)} / ${x.fmt ? x.fmt(Math.round(x.need)) : x.need}`}</span>
              </div>
            </div>
          );
        })}
      </div>
      {goals.length > 3 && (
        <button type="button" onClick={() => setAll(!all)} className="mt-2 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full bg-white/6 text-xs font-bold text-[var(--dim)]">
          <Compass size={14} /> {all ? "Thu gọn" : `Xem cả ${goals.length} mục tiêu của giai đoạn này`}
        </button>
      )}
    </section>
  );
}

/** Sổ cái dòng tiền: mọi biến động tiền qua hành động đều có dòng ghi. */
export function Ledger({ game }: { game: Game }) {
  const c = countryOf(game.country);
  const all = game.ledger ?? [];
  const rows = [...all].reverse().slice(0, 25);
  if (!rows.length) return null;
  // Đối soát: số dư dòng cuối phải khớp tiền hiện có; từng dòng nối nhau
  const broken = all.filter((r, i) => i > 0 && Math.abs(all[i - 1]!.balance + r.delta - r.balance) > 1).length;
  const cats = [...all.reduce((m, r) => m.set(r.cat ?? "khác", (m.get(r.cat ?? "khác") ?? 0) + r.delta), new Map<string, number>())]
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 6);
  return (
    <section className="mx-4 mb-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <h3 className="font-black">Sổ cái dòng tiền</h3>
      <p className="pb-2 text-xs text-[var(--dim)]">Một nguồn sự thật cho tiền: thu, chi, vay, bán tài sản đều ghi ở đây kèm mã giao dịch và số dư. {broken === 0 ? "✓ Sổ khớp từng dòng với số dư hiện tại." : `⚠ ${broken} dòng lệch chuỗi số dư (thường do kết toán năm gộp nhiều khoản).`}</p>
      <div className="flex flex-wrap gap-1.5 pb-2">
        {cats.map(([k, v]) => <span key={k} className="num rounded-full bg-white/7 px-2.5 py-1 text-[11px] font-bold">{k}: <b className={v >= 0 ? "text-[var(--teal)]" : "text-[var(--coral)]"}>{v >= 0 ? "+" : "−"}{moneyFmt(Math.abs(v), c)}</b></span>)}
      </div>
      <ul className="divide-y divide-white/6">
        {rows.map((r, i) => (
          <li key={i} className="flex items-baseline gap-3 py-2 text-sm">
            <span className="num shrink-0 text-[11px] font-bold text-[var(--dim)]">{r.year}</span>
            <span className="min-w-0 flex-1 truncate text-[13px]">{r.note}</span>
            <span className={`num shrink-0 font-black ${r.delta >= 0 ? "text-[var(--teal)]" : "text-[var(--coral)]"}`}>{r.delta >= 0 ? "+" : "−"}{moneyFmt(Math.abs(r.delta), c)}</span>
            <span className="num hidden shrink-0 text-[11px] text-[var(--dim)] sm:block">{moneyFmt(r.balance, c)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Nhiệm vụ tuần: vòng lặp ngắn hạn ----------
   3 nhiệm vụ/tuần game, chọn tất định theo seed+tuần+hoàn cảnh.
   Baseline chụp đúng lúc người chơi nhận nhiệm vụ; tiến độ là hiệu số
   trạng thái thật (kỹ năng, niềm tin, tiết kiệm, KPI…) nên không farm
   bằng reload/bấm đúp, thưởng nhận một lần, sang tuần mới bộ mới. */
interface WQ { id: string; title: string; metric: string; need: number; tab: string; cta: string; unit: string }
const metricOf = (g: Game, m: string): number => {
  switch (m) {
    case "skill": return Math.max(0, ...Object.values(g.skills ?? {}));
    case "skillSum": return Object.values(g.skills ?? {}).reduce((a, b) => a + b, 0);
    case "trust": return g.rels.filter(r => !r.ex && !r.blocked).reduce((a, r) => a + r.trust, 0);
    case "rels": return g.rels.filter(r => !r.ex && !r.blocked).length;
    case "saved": return Math.round((g.bank?.savings ?? 0) + Math.max(0, g.money) * 0.3);
    case "kpi": return g.career?.kpi ?? 0;
    case "health": return g.stats.health;
    case "happy": return g.stats.happy;
    case "smart": return g.stats.smart;
    case "social": return g.stats.social;
    case "visited": return g.visited?.length ?? 0;
    case "items": return (g.inventory?.length ?? 0) + (g.properties?.length ?? 0);
    default: return 0;
  }
};
function questPool(g: Game): WQ[] {
  const c = countryOf(g.country);
  const pool: WQ[] = [];
  if (g.age < 6) {
    pool.push(
      { id: "choi-gia-dinh", title: "Chơi cùng gia đình, cười thật nhiều", metric: "happy", need: 4, tab: "quanhe", cta: "Ở bên gia đình", unit: "hạnh phúc" },
      { id: "khoe-manh", title: "Ăn ngủ khỏe, lớn lên cứng cáp", metric: "health", need: 3, tab: "choi", cta: "Khám phá cùng nhà", unit: "sức khỏe" },
      { id: "than-thiet", title: "Gắn bó hơn với người chăm sóc", metric: "trust", need: 6, tab: "quanhe", cta: "Gần gũi gia đình", unit: "niềm tin" },
    );
    return pool;
  }
  if (g.age < 18) pool.push(
    { id: "hoc-them", title: "Học thêm một điều mới", metric: "smart", need: 3, tab: "kynang", cta: "Vào trường học", unit: "trí tuệ" },
    { id: "ban-moi", title: "Kết thêm một người bạn", metric: "rels", need: 1, tab: "quanhe", cta: "Làm quen", unit: "bạn" },
    { id: "ky-nang-tre", title: "Rèn một kỹ năng lên tay", metric: "skill", need: 4, tab: "kynang", cta: "Rèn kỹ năng", unit: "điểm kỹ năng" },
    { id: "van-dong", title: "Vận động cho khỏe người", metric: "health", need: 3, tab: "choi", cta: "Ra ngoài chơi", unit: "sức khỏe" },
    { id: "than-ban", title: "Thân hơn với bạn bè hiện có", metric: "trust", need: 8, tab: "quanhe", cta: "Gặp bạn bè", unit: "niềm tin" },
  );
  else pool.push(
    { id: "ky-nang-sau-tuan", title: "Đẩy kỹ năng mạnh nhất lên một bậc", metric: "skill", need: 4, tab: "kynang", cta: "Rèn kỹ năng", unit: "điểm kỹ năng" },
    { id: "tiet-kiem-tuan", title: "Tích lũy thêm cho quỹ dự phòng", metric: "saved", need: Math.round(400 * Math.max(0.5, c.cost)), tab: "hoatdong", cta: "Xem tài chính", unit: "tích lũy" },
    { id: "quan-he-tuan", title: "Chăm sóc các mối quan hệ quan trọng", metric: "trust", need: 10, tab: "quanhe", cta: "Gặp người thân quen", unit: "niềm tin" },
    { id: "suc-khoe-tuan", title: "Lấy lại phong độ cơ thể", metric: "health", need: 3, tab: "choi", cta: "Tập luyện / khám", unit: "sức khỏe" },
    { id: "niem-vui-tuan", title: "Tuần này sống vui hơn tuần trước", metric: "happy", need: 4, tab: "choi", cta: "Đi chơi / thư giãn", unit: "hạnh phúc" },
    { id: "mo-rong-tuan", title: "Mở rộng vòng tròn xã hội", metric: "social", need: 4, tab: "quanhe", cta: "Gặp gỡ", unit: "quan hệ" },
  );
  if (g.career) pool.push({ id: "kpi-tuan", title: "Đẩy KPI nghề nghiệp", metric: "kpi", need: 8, tab: "nghe", cta: "Làm nhiệm vụ nghề", unit: "KPI" });
  if (g.age >= 18) pool.push(
    { id: "di-dau-do", title: "Đặt chân tới một nơi mới", metric: "visited", need: 1, tab: "bando", cta: "Mở bản đồ", unit: "nơi mới" },
    { id: "sam-do", title: "Sắm một món dùng được thật", metric: "items", need: 1, tab: "shopping", cta: "Mở Shopping", unit: "món" },
  );
  return pool;
}
export function WeeklyQuests({ game, update, goTab }: { game: Game; update: UpdateFn; goTab: (t: string) => void }) {
  if (!game.alive) return null;
  const week = Math.floor(gameDay(game) / 7);
  const pool = questPool(game);
  // Chọn 3 nhiệm vụ tất định: cùng seed+tuần luôn cùng bộ, tuần sau bộ khác
  const picked: WQ[] = [];
  let h = (game.seed * 2654435761 + week * 40503) >>> 0;
  const rest = [...pool];
  while (picked.length < Math.min(3, rest.length)) {
    h = (h * 1664525 + 1013904223) >>> 0;
    picked.push(rest.splice(h % rest.length, 1)[0]!);
  }
  const wq = game.weekQuest?.week === week ? game.weekQuest : null;
  const claimed = new Set(wq?.claimed ?? []);
  const allDone = !!wq && picked.every(q => claimed.has(q.id));
  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4" aria-label="Nhiệm vụ tuần này">
      <div className="flex items-center gap-2">
        <CalendarCheck2 size={18} className="text-[var(--teal)]" />
        <h2 className="flex-1 font-black">Nhiệm vụ tuần này</h2>
        <span className="num rounded-full bg-white/8 px-2.5 py-1 text-[11px] font-black text-[var(--dim)]">{claimed.size}/3 xong</span>
      </div>
      {!wq ? (
        <>
          <p className="pt-1 text-xs leading-relaxed text-[var(--dim)]">Ba việc nhỏ vừa sức trong 7 ngày game tới. Nhận nhiệm vụ để chốt mốc xuất phát — tiến độ tính từ trạng thái thật của bạn.</p>
          <ul className="mt-2 space-y-1.5">
            {picked.map(q => <li key={q.id} className="flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2 text-sm font-semibold"><Target size={14} className="shrink-0 text-[var(--teal)]" />{q.title}<span className="num ml-auto shrink-0 text-xs text-[var(--dim)]">+{q.need} {q.unit}</span></li>)}
          </ul>
          <button type="button" className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--teal)] px-4 text-sm font-black text-black"
            onClick={() => update(g => {
              const base: Record<string, number> = {};
              for (const q of picked) base[q.metric] = metricOf(g, q.metric);
              g.weekQuest = { week, base, claimed: [] };
              return "Đã nhận 3 nhiệm vụ tuần. Làm được tới đâu, tiến độ hiện tới đó.";
            }, { act: "week-quest-accept" })}>Nhận nhiệm vụ tuần</button>
        </>
      ) : (
        <div className="mt-3 space-y-2">
          {picked.map(q => {
            const cur = Math.max(0, Math.round(metricOf(game, q.metric) - (wq.base[q.metric] ?? 0)));
            const ok = cur >= q.need, done = claimed.has(q.id);
            const pct = Math.min(100, Math.round((cur / q.need) * 100));
            return (
              <div key={q.id} className={`rounded-2xl p-3 ${done ? "bg-white/4 opacity-70" : ok ? "bg-[var(--teal)]/12 ring-1 ring-[var(--teal)]/40" : "bg-white/5"}`}>
                <div className="flex items-start gap-2">
                  <b className="min-w-0 flex-1 text-sm leading-tight">{q.title}</b>
                  {done ? <span className="flex shrink-0 items-center gap-1 text-xs font-black text-[var(--teal)]"><Check size={13} /> xong</span>
                    : ok ? (
                      <button type="button" className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-[var(--teal)] px-3.5 text-xs font-black text-black"
                        onClick={() => update(g => {
                          if (!g.weekQuest || g.weekQuest.week !== week || g.weekQuest.claimed.includes(q.id)) return "Nhiệm vụ này đã nhận thưởng rồi.";
                          g.weekQuest.claimed.push(q.id);
                          const all = picked.every(x => g.weekQuest!.claimed.includes(x.id));
                          applyFx(g, all ? { happy: 6, stress: -4 } : { happy: 3, stress: -2 });
                          const msg = all ? `🏅 Trọn bộ nhiệm vụ tuần: ${q.title}. Một tuần sống có chủ đích — đời cộng điểm cho sự đều đặn.` : `✓ Nhiệm vụ tuần xong: ${q.title}.`;
                          log(g, msg, "win"); return msg;
                        }, { act: "week-quest-claim" })}><Sparkles size={14} /> Nhận thưởng</button>
                    ) : (
                      <button type="button" onClick={() => goTab(q.tab)} className="flex min-h-10 shrink-0 items-center gap-1 rounded-full bg-white/9 pl-3.5 pr-2.5 text-xs font-black">{q.cta} <ChevronRight size={14} /></button>
                    )}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Tiến độ ${q.title}`}>
                    <div className="h-full rounded-full bg-[var(--teal)] transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="num shrink-0 text-[11px] font-bold text-[var(--dim)]">+{Math.min(cur, q.need)} / +{q.need} {q.unit}</span>
                </div>
              </div>
            );
          })}
          <p className="text-xs text-[var(--dim)]">{allDone ? "Trọn bộ tuần này. Tuần game mới sẽ có bộ nhiệm vụ mới." : "Sang tuần game mới, bộ nhiệm vụ chưa xong sẽ được thay bằng bộ mới."}</p>
        </div>
      )}
    </section>
  );
}

/* Kế hoạch hôm nay — lớp gameplay ngày: người chơi chọn một trọng tâm,
   game đưa 3 việc cụ thể suy từ trạng thái thật (người đang giận ngầm,
   burnout, tiền, kỹ năng yếu nhất…). Tick một việc = làm thật việc nhỏ đó:
   tốn 1 giờ rảnh + năng lượng qua update(), hiệu ứng nhỏ đúng nội dung,
   mỗi việc một lần/ngày game nên không farm được. Trọn 3 việc giữ chuỗi
   ngày sống có chủ đích. */
const FOCUSES: [string, string][] = [
  ["su-nghiep", "💼 Sự nghiệp"], ["quan-he", "❤️ Quan hệ"], ["suc-khoe", "🌿 Sức khỏe"],
  ["tien", "💰 Tiền bạc"], ["ban-than", "✨ Bản thân"],
];
interface DayTask { id: string; title: string; why: string; tab: string; cta: string; fx: Record<string, number>; doneMsg: string }
function dayTasks(g: Game, focus: string): DayTask[] {
  const tense = [...g.rels].filter(r => !r.ex && !r.blocked).sort((a, b) => ((b.resentment ?? 0) + b.jealousy) - ((a.resentment ?? 0) + a.jealousy))[0];
  const silent = [...g.rels].filter(r => !r.ex && !r.blocked && r.lastContact !== undefined && r.lastContact > 10000)
    .sort((a, b) => (a.lastContact ?? 0) - (b.lastContact ?? 0))[0];
  const partner = g.rels.find(r => r.stage >= 2 && !r.ex);
  const skillEntries = Object.entries(g.skills ?? {});
  const weakest = skillEntries.sort((a, b) => a[1] - b[1])[0];
  const byFocus: Record<string, DayTask[]> = {
    "su-nghiep": [
      g.career
        ? { id: "kpi", title: "Đẩy một việc KPI quan trọng nhất", why: `Hiệu suất ${g.career.perf}, KPI ${g.career.kpi ?? 0} — một việc xong hẳn hơn mười việc dở.`, tab: "nghe", cta: "Vào Nghề", fx: { smart: 1, stress: 2 }, doneMsg: "Một việc KPI đóng gọn trong giờ rảnh. Sếp chưa thấy, nhưng hồ sơ của bạn thì có." }
        : { id: "ho-so", title: "Rà soát hồ sơ xin việc 1 giờ", why: "Chưa có việc: hồ sơ sắc hơn một chút mỗi ngày là cách duy nhất.", tab: "nghe", cta: "Tìm việc", fx: { smart: 2 }, doneMsg: "Hồ sơ được viết lại gọn và thật hơn. Cơ hội không tự tới, nhưng bạn đã gõ cửa." },
      { id: "ky-nang", title: weakest ? `Rèn kỹ năng yếu nhất (${weakest[0]} ${weakest[1]})` : "Học một kỹ năng mới", why: "Kỹ năng yếu nhất thường là cổng chặn thăng chức/phỏng vấn.", tab: "kynang", cta: "Rèn kỹ năng", fx: { smart: 2 }, doneMsg: "Một giờ rèn đúng chỗ yếu. Chậm, nhưng là hướng đúng." },
      { id: "dong-nghiep", title: "Cafe với một đồng nghiệp/đối tác", why: "Mạng lưới nghề mở cửa mà CV không mở được.", tab: "quanhe", cta: "Mở Quan hệ", fx: { social: 3, happy: 2 }, doneMsg: "Một buổi cafe nghề thật: nghe nhiều hơn nói, và người ta nhớ bạn." },
    ],
    "quan-he": [
      tense && ((tense.resentment ?? 0) > 20 || tense.jealousy > 30)
        ? { id: "hoa-giai", title: `Nói chuyện khó với ${tense.name}`, why: `Giận ngầm ${tense.resentment ?? 0}, ghen ${tense.jealousy} — để lâu chỉ sâu thêm.`, tab: "quanhe", cta: "Tới hòa giải", fx: { social: 2, stress: -2 }, doneMsg: `Bạn đã mở lời với ${tense.name} thay vì né. Quan hệ sống bằng những lần như vậy.` }
        : { id: "hoi-tham", title: silent ? `Nhắn hỏi thăm ${silent.name}` : "Nhắn cho một người bạn cũ", why: silent ? `${Math.max(0, gameDay(g) - (silent.lastContact ?? gameDay(g)))} ngày chưa liên lạc — quan hệ nguội dần nếu bỏ bê.` : "Một tin nhắn thật rẻ hơn một lời xin lỗi.", tab: "quanhe", cta: "Mở Danh bạ", fx: { social: 3, happy: 2 }, doneMsg: "Một tin nhắn thật, nhắc đúng chuyện của hai người. Đầu kia trả lời nhanh hơn bạn nghĩ." },
      partner
        ? { id: "ben-nhau", title: `Thời gian thật với ${partner.name}`, why: `Tin tưởng ${partner.trust}, thân mật ${partner.intimacy} — xây bằng giờ, không bằng quà.`, tab: "quanhe", cta: "Ở bên nhau", fx: { happy: 4, stress: -3 }, doneMsg: `Một giờ trọn vẹn với ${partner.name}, điện thoại úp xuống. Đó là thứ người ta nhớ.` }
        : { id: "gap-go", title: "Ra ngoài gặp người mới", why: "Cafe, hội nhóm, app — đời thật bắt đầu bằng việc có mặt.", tab: "quanhe", cta: "Gặp gỡ mới", fx: { social: 3, happy: 2 }, doneMsg: "Bạn đã có mặt ở nơi có người. Chưa chắc có duyên, nhưng chắc chắn có đời." },
      { id: "gia-dinh", title: "Gọi/nhắn cho gia đình", why: "Người nhà là mạng lưới không cần xây lại từ đầu.", tab: "giapha", cta: "Mở Gia phả", fx: { happy: 3, social: 2 }, doneMsg: "Một cuộc gọi ngắn cho nhà. Giọng người thân làm ngày nhẹ đi thật." },
    ],
    "suc-khoe": [
      { id: "van-dong", title: "Vận động 45 phút", why: `Sức khỏe ${g.stats.health}, stress ${g.stats.stress} — cơ thể là tài sản duy nhất không mua lại được.`, tab: "choi", cta: "Khám phá", fx: { health: 3, stress: -4 }, doneMsg: "45 phút vận động thật. Mồ hôi đổi lấy một đêm ngủ sâu." },
      (g.burnout ?? 0) > 40 || g.stats.stress > 60
        ? { id: "hoi-phuc", title: "Hồi phục: không việc, không màn hình 1 giờ", why: `Burnout ${g.burnout ?? 0}, stress ${g.stats.stress} — nghỉ là một phần của làm việc.`, tab: "choi", cta: "Thư giãn", fx: { stress: -6, happy: 3 }, doneMsg: "Một giờ không làm gì cả, có chủ đích. Đầu óc sáng lại rõ rệt." }
        : { id: "an-ngu", title: "Ăn tử tế + ngủ sớm tối nay", why: "Nền sức khỏe nằm ở bữa ăn và giấc ngủ, không ở thực phẩm chức năng.", tab: "choi", cta: "Khám phá", fx: { health: 2, happy: 2 }, doneMsg: "Bữa ăn tử tế, điện thoại tắt sớm. Ngày mai cảm ơn bạn của hôm nay." },
      g.medical?.conditions?.length
        ? { id: "kham", title: `Theo dõi bệnh: ${g.medical.conditions.map(x => x.name).join(", ")}`, why: "Để lâu nặng hơn và đắt hơn — khám/điều trị đúng hẹn.", tab: "choi", cta: "Đi bệnh viện", fx: { health: 2, stress: -2 }, doneMsg: "Bạn đã đối diện thẳng với tình trạng sức khỏe thay vì né. Đó là nửa đường khỏi bệnh." }
        : { id: "tam-ly", title: "Viết ra 3 điều đang nặng đầu", why: "Stress không tên là stress nặng nhất.", tab: "lichsu", cta: "Xem Dòng đời", fx: { stress: -4, smart: 1 }, doneMsg: "Ba điều nặng đầu đã có tên và thứ tự. Nhẹ hơn hẳn khi nhìn thấy chúng." },
    ],
    "tien": [
      { id: "so-chi", title: "Soi sổ cái: tiền đi đâu tháng này", why: "Không đo được thì không sửa được.", tab: "hoatdong", cta: "Xem Tài chính", fx: { smart: 2 }, doneMsg: "Bạn nhìn thẳng vào dòng tiền của mình. Vài khoản chi vô hình đã lộ diện." },
      { id: "tiet-kiem", title: "Chuyển một khoản nhỏ vào tiết kiệm", why: `Tiết kiệm hiện ${moneyFmt(g.bank?.savings ?? 0, countryOf(g.country))} — đều đặn thắng số tiền lớn thỉnh thoảng.`, tab: "hoatdong", cta: "Gửi tiết kiệm", fx: { happy: 2, stress: -2 }, doneMsg: "Một khoản nhỏ đã sang phía an toàn. Quỹ dự phòng lớn lên từng ngày như vậy." },
      { id: "thu-nhap", title: "Một giờ cho thu nhập phụ/kỹ năng bán được", why: "Thu nhập thứ hai là bảo hiểm nghề nghiệp tốt nhất.", tab: "nghe", cta: "Vào Nghề", fx: { smart: 2, fame: 1 }, doneMsg: "Một giờ đầu tư vào thứ bán được. Chưa ra tiền ngay, nhưng hướng thì đúng." },
    ],
    "ban-than": [
      { id: "doc", title: "Đọc sách 45 phút", why: "Trí tuệ tích lũy lặng lẽ rồi bật lên lúc phỏng vấn/quyết định lớn.", tab: "kynang", cta: "Rèn kỹ năng", fx: { smart: 3 }, doneMsg: "45 phút đọc thật. Một ý hay đã ở lại với bạn." },
      { id: "noi-moi", title: "Tới một nơi chưa từng tới trong thành phố", why: "Đời mới nằm ngoài bán kính quen thuộc.", tab: "bando", cta: "Mở Bản đồ", fx: { happy: 3, social: 2 }, doneMsg: "Một góc thành phố mới, một câu chuyện nhỏ mới. Bản đồ đời rộng thêm một chút." },
      { id: "sang-tao", title: "Làm một thứ sáng tạo nhỏ", why: "Viết, vẽ, quay, nấu — thứ do bạn làm ra, không ai giao.", tab: "choi", cta: "Khám phá", fx: { happy: 4, fame: 1 }, doneMsg: "Một thứ nhỏ do chính bạn làm ra đã tồn tại. Cảm giác đó không mua được." },
    ],
  };
  return byFocus[focus] ?? byFocus["ban-than"]!;
}

export function DayPlan({ game, update, goTab }: { game: Game; update: UpdateFn; goTab: (t: string) => void }) {
  if (!game.alive || game.age < 6) return null;
  const today = gameDay(game);
  const plan = game.dayPlan?.day === today ? game.dayPlan : null;
  const focus = plan?.focus ?? (game.career ? "su-nghiep" : "ban-than");
  const tasks = dayTasks(game, focus);
  const done = new Set(plan?.done ?? []);
  const streak = game.dayPlan?.streak ?? 0;
  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4" aria-label="Kế hoạch hôm nay">
      <div className="flex items-center gap-2">
        <CalendarCheck2 size={18} className="text-[var(--accent)]" />
        <h2 className="flex-1 font-black">Kế hoạch hôm nay</h2>
        {streak > 0 && <span className="num rounded-full bg-[var(--accent)]/15 px-2.5 py-1 text-[11px] font-black text-[var(--accent)]">🔥 chuỗi {streak} ngày trọn bộ</span>}
        <span className="num rounded-full bg-white/8 px-2.5 py-1 text-[11px] font-black text-[var(--dim)]">{done.size}/3 xong</span>
      </div>
      <p className="pt-1 text-xs leading-relaxed text-[var(--dim)]">Chọn một trọng tâm cho hôm nay — 3 việc cụ thể theo đúng hoàn cảnh của bạn. Tick là làm thật: tốn 1 giờ rảnh, mỗi việc một lần mỗi ngày game.</p>
      <div className="flex flex-wrap gap-1.5 pt-2.5" role="group" aria-label="Trọng tâm hôm nay">
        {FOCUSES.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={focus === id}
            onClick={() => update(g => {
              const keep = g.dayPlan?.day === today ? g.dayPlan : null;
              g.dayPlan = { day: today, focus: id, done: keep?.done ?? [], streak: g.dayPlan?.streak ?? 0, lastFullDay: g.dayPlan?.lastFullDay ?? -1 };
              return `Trọng tâm hôm nay: ${label.replace(/^\S+ /, "")}. Ba việc nhỏ, làm thật.`;
            }, { act: "day-plan-focus", silent: true })}
            className={`min-h-10 rounded-full px-3.5 text-[13px] font-bold ${focus === id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8"}`}>{label}</button>
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {tasks.map(t => {
          const isDone = done.has(t.id);
          return (
            <div key={t.id} className={`rounded-2xl p-3 ${isDone ? "bg-white/4 opacity-70" : "bg-white/5"}`}>
              <div className="flex items-start gap-2">
                <b className="min-w-0 flex-1 text-sm leading-tight">{t.title}</b>
                {isDone
                  ? <span className="flex shrink-0 items-center gap-1 text-xs font-black text-[var(--teal)]"><Check size={13} /> xong</span>
                  : (
                    <span className="flex shrink-0 gap-1.5">
                      <button type="button" onClick={() => goTab(t.tab)} className="flex min-h-10 items-center gap-1 rounded-full bg-white/9 pl-3.5 pr-2.5 text-xs font-black">{t.cta} <ChevronRight size={14} /></button>
                      <button type="button" aria-label={`Đánh dấu đã làm: ${t.title}`}
                        onClick={() => update(g => {
                          // Ngày ghi nhận = ngày việc THẬT SỰ xảy ra sau khi
                          // chen vào giờ rảnh (tick lúc 23:00 có thể dời sang
                          // mai) — không ghi vào ngày cũ rồi mất dấu.
                          const dayNow = gameDay(g);
                          const cur = g.dayPlan?.day === dayNow ? g.dayPlan : { day: dayNow, focus, done: [] as string[], streak: g.dayPlan?.streak ?? 0, lastFullDay: g.dayPlan?.lastFullDay ?? -1 };
                          if (cur.done.includes(t.id)) return "Việc này hôm nay đã làm rồi — mai là ngày mới.";
                          cur.done = [...cur.done, t.id]; cur.focus = focus;
                          applyFx(g, t.fx);
                          let m = `✓ ${t.doneMsg}`;
                          if (cur.done.length >= 3 && cur.lastFullDay !== dayNow) {
                            cur.streak = cur.lastFullDay === dayNow - 1 ? cur.streak + 1 : 1;
                            cur.lastFullDay = dayNow;
                            applyFx(g, { happy: 4, stress: -3 });
                            m += ` 🏅 Trọn bộ kế hoạch hôm nay — chuỗi ${cur.streak} ngày sống có chủ đích.`;
                          }
                          g.dayPlan = cur;
                          log(g, m, "win"); return m;
                        }, { act: `day-plan-task-${t.id}`, hours: 1 })}
                        className="flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--teal)] px-3.5 text-xs font-black text-black"><Check size={14} /> Đã làm</button>
                    </span>
                  )}
              </div>
              <p className="pt-1 text-xs leading-relaxed text-[var(--dim)]">{t.why}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* Dự báo tài sản — kinh tế nhìn xa: từ số thật hiện tại (tiền + tiết kiệm
   + giá trị BĐS − nợ + thu thuê), người chơi kéo tỷ lệ tiết kiệm từ lương
   và lãi suất kỳ vọng để thấy 5/10/20 năm nữa mình ở đâu. Minh bạch công
   thức, không hứa hẹn: đây là kịch bản, đời thật có biến cố. */
export function WealthForecast({ game }: { game: Game }) {
  const [savePct, setSavePct] = useState(20);
  const [retPct, setRetPct] = useState(5);
  if (game.age < 18) return null;
  const c = countryOf(game.country);
  const salary = salaryOf(game);
  const rentYr = (game.properties ?? []).reduce((s, p) => s + (p.rentYr ?? 0), 0);
  const propVal = (game.properties ?? []).reduce((s, p) => s + (p.price ?? 0), 0);
  const debt = (game.bank?.debt ?? 0) + (game.properties ?? []).reduce((s, p) => s + (p.loan ?? 0), 0);
  const start = game.money + (game.bank?.savings ?? 0) + propVal - debt;
  const yearlyIn = salary * savePct / 100 + rentYr;
  const project = (years: number) => {
    let v = start;
    for (let i = 0; i < years; i++) v = v * (1 + retPct / 100) + yearlyIn;
    return Math.round(v);
  };
  const rows: [string, number][] = [["Hiện tại", Math.round(start)], ["+5 năm", project(5)], ["+10 năm", project(10)], ["+20 năm", project(20)]];
  const max = Math.max(1, ...rows.map(r => Math.abs(r[1])));
  const retireAge = (() => {
    // tuổi mà tài sản đủ sống 25 năm chi tiêu nền (ước lượng minh bạch)
    const need = 25 * 9000 * Math.max(0.5, c.cost);
    let v = start;
    for (let y = 1; y <= 60; y++) { v = v * (1 + retPct / 100) + yearlyIn; if (v >= need) return game.age + y; }
    return null;
  })();
  return (
    <section className="mx-4 mb-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4" aria-label="Dự báo tài sản">
      <h3 className="font-black">Dự báo tài sản 5 / 10 / 20 năm</h3>
      <p className="num pt-1 text-xs leading-relaxed text-[var(--dim)]">
        Từ số thật: tiền {moneyFmt(game.money, c)} + tiết kiệm {moneyFmt(game.bank?.savings ?? 0, c)}
        {propVal > 0 && <> + BĐS {moneyFmt(propVal, c)}</>}{debt > 0 && <> − nợ {moneyFmt(debt, c)}</>}
        {" "}= <b className="text-[var(--text)]">{moneyFmt(Math.round(start), c)}</b>.
        Lương {moneyFmt(salary, c)}/năm{rentYr > 0 && <>, thu thuê {moneyFmt(rentYr, c)}/năm</>}.
      </p>
      <div className="grid gap-3 pt-3 sm:grid-cols-2">
        <label className="text-sm font-bold">Tiết kiệm {savePct}% lương mỗi năm
          <input type="range" min={0} max={60} step={5} value={savePct} onChange={e => setSavePct(Number(e.target.value))}
            aria-label="Tỷ lệ tiết kiệm từ lương" className="mt-1.5 w-full" />
          <span className="num text-xs font-semibold text-[var(--dim)]">= {moneyFmt(Math.round(salary * savePct / 100), c)}/năm{rentYr > 0 && <> + thuê {moneyFmt(rentYr, c)}</>}</span>
        </label>
        <label className="text-sm font-bold">Lãi suất kỳ vọng {retPct}%/năm
          <input type="range" min={0} max={12} step={1} value={retPct} onChange={e => setRetPct(Number(e.target.value))}
            aria-label="Lãi suất kỳ vọng mỗi năm" className="mt-1.5 w-full" />
          <span className="text-xs font-semibold text-[var(--dim)]">gửi tiết kiệm ~4–6%, đầu tư dài hạn biến động hơn</span>
        </label>
      </div>
      <div className="space-y-2 pt-3">
        {rows.map(([label, v]) => (
          <div key={label} className="flex items-center gap-2.5">
            <span className="w-16 shrink-0 text-xs font-black text-[var(--dim)]">{label}</span>
            <div className="h-6 flex-1 overflow-hidden rounded-lg bg-white/6" role="img" aria-label={`${label}: ${moneyFmt(v, c)}`}>
              <div className={`h-full rounded-lg ${v >= 0 ? "bg-[var(--teal)]" : "bg-[var(--coral)]"}`}
                style={{ width: `${Math.max(2, Math.abs(v) / max * 100)}%` }} />
            </div>
            <span className="num w-28 shrink-0 text-right text-sm font-black">{moneyFmt(v, c)}</span>
          </div>
        ))}
      </div>
      <p className="pt-2.5 text-xs leading-relaxed text-[var(--dim)]">
        {retireAge
          ? <>Với nhịp này, khoảng <b className="text-[var(--teal)]">{retireAge} tuổi</b> tài sản đủ cho ~25 năm chi tiêu nền — mốc tự do tài chính ước lượng, chưa tính biến cố/bệnh tật/lạm phát.</>
          : <>Với nhịp hiện tại, 60 năm nữa vẫn chưa đủ mốc 25 năm chi tiêu nền — tăng tỷ lệ tiết kiệm hoặc thu nhập là đòn bẩy thật.</>}
        {" "}Đây là kịch bản để ra quyết định, không phải lời hứa của game.
      </p>
    </section>
  );
}
