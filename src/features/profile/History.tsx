import { Album } from "./Album";
// Dòng thời gian lịch sử đời người: toàn bộ mốc từ chào đời đến hiện tại,
// lọc/tìm theo nhóm, chương đời, biểu đồ tiền/sức khỏe/hạnh phúc/danh tiếng,
// xuất lịch sử. Lịch sử nằm trong save nên bền qua reload/revert/nhánh.
import { useMemo, useState } from "react";
import { Briefcase, Download, Heart, Home, Plane, Search, Sparkles, Stethoscope, TrendingUp, Users, Wallet } from "lucide-react";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import type { Game, UpdateFn } from "@/game/types";
import { Chips, btn, card } from "@/components/ui";

const GROUPS: [string, typeof Heart, RegExp][] = [
  ["Gia đình", Users, /gia đình|cha|mẹ|ông|bà|con chào|chào đời|thừa kế|tang|qua đời/i],
  ["Học tập", Sparkles, /học|tốt nghiệp|chứng chỉ|kỹ năng|khóa|trường/i],
  ["Nghề & KPI", Briefcase, /nghề|việc|thăng|lương|KPI|phỏng vấn|casting|phim|dự án|sa thải|khởi nghiệp/i],
  ["Quan hệ", Heart, /hẹn|yêu|cưới|kết hôn|chia tay|ly hôn|nhẫn|tình|danh bạ|cà phê với/i],
  ["Tài sản & tiền", Wallet, /mua|tiền|nhà|xe|căn hộ|nợ|casino|cược|đầu tư|cổ phiếu|shopping/i],
  ["Sức khỏe", Stethoscope, /bệnh|viện|khám|thuốc|sức khỏe|nguy kịch|cấp cứu|burnout/i],
  ["Du lịch & giấy tờ", Plane, /visa|passport|vé|bay|chuyển đến|du lịch|du học|tàu/i],
  ["Mặt tối & tù", Home, /tù|án|tòa|điều tra|mặt tối|cải tạo|phạt/i],
  ["Thành tựu & biến cố", TrendingUp, /viral|giải|thành tựu|nguy hiểm|biến cố|quay lại thời gian|nhánh/i],
];
const stageOf = (a: number) => a < 1 ? "Sơ sinh" : a < 6 ? "Tuổi thơ" : a < 13 ? "Thiếu nhi" : a < 18 ? "Thiếu niên" : a < 30 ? "Tuổi trẻ" : a < 45 ? "Trưởng thành" : a < 65 ? "Trung niên" : "Cao tuổi";

function Chart({ game }: { game: Game }) {
  const y = game.yearly ?? [];
  if (y.length < 2) return <p className="text-sm text-[var(--dim)]">Biểu đồ xuất hiện sau vài năm chơi (mỗi sinh nhật game chụp một điểm tiền/sức khỏe/hạnh phúc/danh tiếng).</p>;
  const W = 640, H = 180, P = 24;
  const line = (vals: number[], min: number, max: number) => vals.map((v, i) =>
    `${P + (i / (vals.length - 1)) * (W - P * 2)},${H - P - ((v - min) / Math.max(1, max - min)) * (H - P * 2)}`).join(" ");
  const money = y.map(x => x.money);
  const series: [string, string, string][] = [
    ["Tiền", "var(--accent)", line(money, Math.min(0, ...money), Math.max(1, ...money))],
    ["Sức khỏe", "var(--teal)", line(y.map(x => x.health), 0, 100)],
    ["Hạnh phúc", "var(--rose)", line(y.map(x => x.happy), 0, 100)],
    ["Danh tiếng", "var(--plum)", line(y.map(x => x.fame), 0, 100)],
  ];
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Biểu đồ đời người từ ${y[0]!.year} đến ${y.at(-1)!.year}`}>
        {[0, 25, 50, 75, 100].map(v => <line key={v} x1={P} x2={W - P} y1={H - P - (v / 100) * (H - P * 2)} y2={H - P - (v / 100) * (H - P * 2)} stroke="#ffffff14" />)}
        {series.map(([l, c, pts]) => <polyline key={l} points={pts} fill="none" stroke={c} strokeWidth="2.5" strokeLinejoin="round" />)}
        <text x={P} y={H - 6} fill="var(--dim)" fontSize="11">{y[0]!.year} · {y[0]!.age} tuổi</text>
        <text x={W - P} y={H - 6} fill="var(--dim)" fontSize="11" textAnchor="end">{y.at(-1)!.year} · {y.at(-1)!.age} tuổi</text>
      </svg>
      <div className="flex flex-wrap gap-3 text-xs font-bold">{series.map(([l, c]) => <span key={l} style={{ color: c }}>— {l}</span>)}
        <span className="text-[var(--dim)]">Tiền theo thang riêng (đỉnh {moneyFmt(Math.max(...money), countryOf(game.country))})</span></div>
    </div>
  );
}

export function LifeHistory({ game, goTab, update }: { game: Game; update?: UpdateFn; goTab: (t: string) => void }) {
  const [group, setGroup] = useState("Tất cả");
  const [q, setQ] = useState("");
  const [bigOnly, setBigOnly] = useState(false);
  const [shown, setShown] = useState(80);
  const rows = useMemo(() => [...game.log].reverse().filter(l => {
    const g = GROUPS.find(x => x[0] === group);
    if (g && !g[2].test(l.text) && !(group === "Quan hệ" && l.kind === "love")) return false;
    if (bigOnly && l.kind !== "year" && !/NGUY KỊCH|qua đời|kết hôn|thăng|chào đời|tù|chuyển đến|mua nhà|tốt nghiệp/i.test(l.text)) return false;
    return `${l.text} ${l.year} ${l.age} ${l.city ?? ""}`.toLowerCase().includes(q.toLowerCase());
  }), [game.log, group, q, bigOnly]);
  const chapters = useMemo(() => {
    const m = new Map<string, { from: number; to: number; n: number; first?: string }>();
    for (const l of [...game.log].reverse()) {
      const k = stageOf(l.age); const c = m.get(k) ?? { from: l.age, to: l.age, n: 0, first: l.text };
      c.to = Math.max(c.to, l.age); c.n++; m.set(k, c);
    }
    return [...m.entries()];
  }, [game.log]);
  let lastYear = -1;
  return (
    <main className="px-4 pt-4">
      <h2 className="text-xl font-black">Dòng thời gian lịch sử đời người</h2>
      <Album game={game} update={update} />
      <p className="text-sm text-[var(--dim)]">{game.name} · {game.log.length} mốc đã ghi · nhánh {game.branch ?? "Dòng chính"}{(game.reverts ?? 0) > 0 ? ` · đã quay lại thời gian ${game.reverts} lần` : ""}. Lịch sử đi cùng save: reload, revert hay rẽ nhánh đều giữ đúng phần đời của nhánh đó.</p>
      <section className={`${card} mt-3`}><h3 className="mb-2 font-black">Biểu đồ một đời</h3><Chart game={game} /></section>
      <section className="mt-3 grid gap-2 sm:grid-cols-2">
        {chapters.map(([k, c]) => (
          <div key={k} className={card}><b>Chương: {k}</b><span className="text-xs text-[var(--dim)]"> · {c.from}–{c.to} tuổi · {c.n} mốc</span>
            <p className="line-clamp-2 pt-1 text-sm text-[var(--soft)]">{c.first}</p></div>
        ))}
      </section>
      <label className="mt-4 flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5">
        <Search size={16} className="text-[var(--dim)]" />
        <input aria-label="Tìm trong lịch sử đời" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm mốc: cưới, phim, bệnh viện, 2035, Đà Nẵng…" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </label>
      <Chips items={["Tất cả", ...GROUPS.map(g => g[0])]} value={group} onChange={setGroup} label="Nhóm mốc lịch sử" />
      <div className="flex flex-wrap gap-2 pb-2">
        <button type="button" aria-pressed={bigOnly} onClick={() => setBigOnly(b => !b)} className={`min-h-10 rounded-full px-3.5 text-xs font-bold ${bigOnly ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{bigOnly ? "Chỉ mốc lớn" : "Tất cả sự kiện"}</button>
        <button type="button" className="flex min-h-10 items-center gap-1.5 rounded-full bg-white/8 px-3.5 text-xs font-bold" onClick={() => {
          const text = [...game.log].reverse().map(l => `${l.year} · ${l.age} tuổi${l.city ? ` · ${l.city}` : ""} — ${l.text}`).join("\n");
          const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([`LỊCH SỬ ĐỜI ${game.name}\n\n${text}`], { type: "text/plain" }));
          a.download = `lich-su-doi-${game.name}.txt`; a.click();
        }}><Download size={14} /> Tải lịch sử đời</button>
        <button type="button" className="min-h-10 rounded-full bg-white/8 px-3.5 text-xs font-bold" onClick={() => goTab("dong-thoi-gian")}>Checkpoint / revert gần mốc</button>
      </div>
      <div className="relative ml-2 border-l-2 border-[var(--border)] pl-5">
        {rows.slice(0, shown).map((l, i) => {
          const head = l.year !== lastYear; lastYear = l.year;
          const G = GROUPS.find(x => x[2].test(l.text)); const Icon = l.kind === "love" ? Heart : G?.[1] ?? Sparkles;
          return (
            <div key={i} className="relative pb-3">
              {head && <div className="pb-1 pt-3 text-xs font-black uppercase tracking-wider"><span className="text-[var(--accent)]">{l.age} tuổi</span> <span className="text-[var(--dim)]">· {l.year} · {stageOf(l.age)}{l.city ? ` · ${l.city}` : ""}</span></div>}
              <span className="absolute -left-[31px] top-1 grid h-6 w-6 place-items-center rounded-full bg-[var(--surface2)] text-[var(--accent)]"><Icon size={13} /></span>
              <p className={`text-sm leading-relaxed ${/NGUY KỊCH|qua đời/.test(l.text) ? "font-bold text-[var(--coral)]" : l.kind === "love" ? "text-[var(--rose)]" : "text-[var(--soft)]"}`}>{l.text}</p>
              {typeof l.money === "number" && <p className="num text-[11px] text-[var(--dim)]">Tiền khi đó: {moneyFmt(l.money, countryOf(game.country))}</p>}
            </div>
          );
        })}
        {!rows.length && <p className="py-6 text-sm text-[var(--dim)]">Không có mốc nào khớp bộ lọc này.</p>}
      </div>
      {rows.length > shown && <button type="button" className={`${btn} mt-2 bg-white/8 text-sm`} onClick={() => setShown(s => s + 120)}>Xem thêm mốc ({rows.length - shown} mốc nữa)</button>}
    </main>
  );
}
