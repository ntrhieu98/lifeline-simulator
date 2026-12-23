// Đồng hồ game — mặc định chỉ một dòng gọn: icon buổi/thời tiết rõ ràng,
// HH:MM và ngày ngắn. Không giây, không chấm nhấp nháy, không chi tiết
// rườm rà; phút chỉ đổi khi thật sự qua phút game. Nhấn vào mới mở chi
// tiết: thứ/ngày/tháng/năm, giây, tuổi, quý, mùa, thời tiết, thành phố,
// múi giờ, tạm dừng và tốc độ. Tự tạm dừng khi có quyết định quan trọng
// hoặc tab ẩn; hết năm thì dừng chờ người chơi tăng tuổi.
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Cloud, CloudRain, CloudSun, MoonStar, Pause, Play, Sun, Sunrise, Sunset } from "lucide-react";
import { routineDue } from "@/game/routines";
import { clockAt } from "@/game/calendar";
import type { Game, UpdateFn } from "@/game/types";
import { energyOf, fmtHour, freeHoursOf, mustStops, routineFor } from "@/game/schedule";

const RATE = 1280; // hybrid: 1x = 1 ngày game ≈68 giây thật, 1 tuần ≈8 phút; cảnh quan trọng tự dừng
const SPEEDS = [0.02, 0.1, 0.5, 1, 4, 16, 64] as const;
const SPEED_LABEL: Record<number, string> = { 0.02: "Cảnh (gần realtime)", 0.1: "Rất chậm", 0.5: "Chậm", 1: "Ngày ≈1 phút", 4: "Tuần nhanh", 16: "Tháng", 64: "Mùa / năm" };
const YEAR_SEC = 365 * 86400;
const HOL: Record<string, string> = { "1-1": "Tết Dương lịch", "2-14": "Valentine", "3-8": "Quốc tế Phụ nữ", "5-1": "Quốc tế Lao động", "10-31": "Halloween", "12-25": "Giáng sinh", "12-31": "Đêm giao thừa" };

/** Buổi trong ngày — icon + chữ rõ ràng, không đoán theo màu. */
function partOfDay(hh: number) {
  if (hh < 5) return { label: "Đêm khuya", Icon: MoonStar, tint: "#a8b8e8" };
  if (hh < 8) return { label: "Sáng sớm", Icon: Sunrise, tint: "#f2b879" };
  if (hh < 11) return { label: "Buổi sáng", Icon: Sun, tint: "#ffd166" };
  if (hh < 14) return { label: "Buổi trưa", Icon: Sun, tint: "#ffcf4d" };
  if (hh < 17) return { label: "Buổi chiều", Icon: CloudSun, tint: "#f6c177" };
  if (hh < 19) return { label: "Hoàng hôn", Icon: Sunset, tint: "#f08a5d" };
  if (hh < 22) return { label: "Buổi tối", Icon: MoonStar, tint: "#c4b5e8" };
  return { label: "Ban đêm", Icon: MoonStar, tint: "#a8b8e8" };
}

/** Thời tiết trong game: ổn định theo ngày + thành phố, không đổi mỗi giây. */
export function weatherOf(seed: number, city: string, day: number, month: number, hh: number, lat = 16) {
  let x = (seed * 2654435761 + day * 40503 + [...city].reduce((a, c) => a + c.charCodeAt(0) * 131, 0)) >>> 0;
  x ^= x >> 13; x = (x * 1274126177) >>> 0; x ^= x >> 16;
  // Khí hậu theo vĩ độ thật: Reykjavik tháng 1 không 21°, Sydney tháng 1 là
  // giữa hè. Biên độ mùa lớn dần xa xích đạo, bán cầu nam đảo mùa.
  const m = lat < 0 ? (month + 6) % 12 : month;
  const absLat = Math.abs(lat);
  const mean = absLat < 25 ? 29 - absLat * 0.18 : 32 - absLat * 0.42;
  const amp = Math.min(13, 1.5 + absLat * 0.22);
  const base = Math.round(mean - amp * Math.cos((m - 0.5) / 12 * 2 * Math.PI));
  const rainy = absLat < 25 && [5, 6, 7, 8, 9].includes(m) ? 38 : 18;
  const roll = x % 100;
  const temp = base + (x % 5) - 2 - (hh < 6 || hh >= 21 ? 4 : hh < 9 || hh >= 18 ? 2 : 0) - (roll < rainy ? 3 : 0);
  if (roll < rainy) return { label: temp <= 1 ? "Có tuyết" : "Có mưa", Icon: CloudRain, tint: "#7cc7e8", temp };
  if (roll < rainy + 26) return { label: "Nhiều mây", Icon: Cloud, tint: "#b8c2d4", temp };
  return { label: hh >= 18 || hh < 6 ? "Trời quang" : "Nắng đẹp", Icon: hh >= 18 || hh < 6 ? MoonStar : Sun, tint: "#ffd166", temp };
}

export function LiveClock({ game, update, blocked, onJump, onTick }: {
  onTick: (source: Game, clock: NonNullable<Game["clock"]>) => void;
  game: Game; update: UpdateFn; blocked: boolean; onJump?: (label: string, days: number, stop: string) => void }) {
  const init = () => {
    const c = game.clock ?? { day: 0, hour: 8, min: 0, sec: 0 };
    return Math.min(YEAR_SEC - 60, c.day * 86400 + c.hour * 3600 + (c.min ?? 0) * 60 + (c.sec ?? 0));
  };
  const [base, setBase] = useState(init);
  const [speed, setSpeed] = useState<number>(game.clockSpeed ?? 1);
  const [manualPause, setManualPause] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(init); // mốc đang hiển thị — chỉ nhích khi phút đổi (hoặc mỗi giây thật khi mở chi tiết)
  const anchor = useRef(Date.now());
  const paused = manualPause || hidden || (blocked && game.autoPause !== false);
  const wasPaused = useRef(paused);
  const lastSync = useRef(Date.now());
  const stateRef = useRef({ base, speed, paused, open, game, onTick });
  stateRef.current = { base, speed, paused, open, game, onTick };

  const now = () => paused ? base : Math.min(YEAR_SEC - 60, base + ((Date.now() - anchor.current) / 1000) * RATE * speed);

  useEffect(() => {
    if (paused !== wasPaused.current) {
      if (paused) setBase(b => Math.min(YEAR_SEC - 60, b + ((Date.now() - anchor.current) / 1000) * RATE * speed));
      anchor.current = Date.now();
      wasPaused.current = paused;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  // Nhịp hiển thị điềm tĩnh: kiểm tra thưa, chỉ vẽ lại khi phút game đổi;
  // mở chi tiết thì giây nhích tối đa một lần mỗi giây thật. Không nhấp nháy.
  useEffect(() => {
    const f = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", f);
    let lastDetail = 0;
    const t = setInterval(() => {
      const s = stateRef.current;
      const cur = s.paused ? s.base : Math.min(YEAR_SEC - 60, s.base + ((Date.now() - anchor.current) / 1000) * RATE * s.speed);
      setShown(prev => {
        if (Math.floor(cur / 60) !== Math.floor(prev / 60)) return cur;
        if (s.open && Date.now() - lastDetail >= 1000) { lastDetail = Date.now(); return cur; }
        return prev;
      });
      const clock = clockAt(cur);
      s.onTick(s.game, clock);
      if (clock.day !== (s.game.clock?.day ?? 0) || routineDue(s.game, clock) || Date.now() - lastSync.current >= 20000) {
        lastSync.current = Date.now();
        update(g => {
          g.clock = clock;
        }, { silent: true });
      }
    }, 400);
    return () => { document.removeEventListener("visibilitychange", f); clearInterval(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sec = paused ? base : shown;
  const day = Math.floor(sec / 86400);
  const d = new Date(Date.UTC(game.year, 0, 1) + day * 86400000);
  const hh = Math.floor(sec / 3600) % 24, mm = Math.floor(sec / 60) % 60, ss = Math.floor(sec) % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  const part = partOfDay(hh);
  const wx = weatherOf(game.seed ?? 1, game.city, day, d.getUTCMonth(), hh, game.place?.lat ?? 16);
  const season = Math.abs(game.place?.lat ?? 16) < 12 ? ([5,6,7,8,9].includes(d.getUTCMonth()) ? "Mùa mưa" : "Mùa khô")
    : ["Đông", "Đông", "Xuân", "Xuân", "Xuân", "Hè", "Hè", "Hè", "Thu", "Thu", "Thu", "Đông"][(game.place?.lat ?? 16) < 0 ? (d.getUTCMonth() + 6) % 12 : d.getUTCMonth()] ?? "";
  const yearEnd = sec >= YEAR_SEC - 120;
  const hol = HOL[`${d.getUTCMonth() + 1}-${d.getUTCDate()}`];
  const weekday = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][d.getUTCDay()] ?? "";
  const weekdayShort = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][d.getUTCDay()] ?? "";
  const setSpd = (s: number) => { const cur = now(); setBase(cur); setShown(cur); anchor.current = Date.now(); setSpeed(s); setManualPause(false); update(g => { g.clockSpeed = s; }, { silent: true }); };
  /** Nhảy thời gian không bao giờ trống: đồng hồ tới mốc và game sinh
      ngay một sự kiện/vignette/tin nhắn hợp hoàn cảnh, rồi tự tạm dừng. */
  const jump = (secs: number, label: string) => {
    // Must-stop: không nhảy qua ngày sinh dự kiến, callback đã chín,
    // kỳ khám thai, hay hết năm. Đồng hồ dừng đúng mốc và nói vì sao.
    const stops = mustStops(game);
    const from = now();
    let target = Math.min(YEAR_SEC - 60, from + secs), stop = "";
    for (const [d, why] of stops.sort((a, b) => a[0] - b[0])) {
      const at = d * 86400 + 9 * 3600;
      if (at > from + 60 && at <= target) { target = at; stop = why; break; }
    }
    if (!stop && target >= YEAR_SEC - 120) stop = "hết năm — sinh nhật và kết toán năm đang chờ";
    const cur = target;
    setBase(cur); setShown(cur); anchor.current = Date.now(); setManualPause(true);
    update(g => {
      g.clock = clockAt(cur);
    }, { silent: true });
    setOpen(false);
    setTimeout(() => onJump?.(label, Math.max(0, (cur - from) / 86400), stop), 60);
  };
  const jumpRef = useRef(jump); jumpRef.current = jump;
  useEffect(() => {
    const f = () => jumpRef.current((2 + Math.random() * 5) * 3600, "✨ Sự kiện tiếp theo");
    window.addEventListener("lifeline-next-event", f);
    return () => window.removeEventListener("lifeline-next-event", f);
  }, []);
  // Hành động tốn thời gian thật (ngày/tuần) — đồng hồ nhận mốc mới từ game
  const ext = init();
  useEffect(() => {
    if (Math.abs(ext - now()) > 600) { setBase(ext); setShown(ext); anchor.current = Date.now(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ext]);
  const togglePause = () => { const cur = now(); if (!manualPause) { setBase(cur); setShown(cur); } anchor.current = Date.now(); setManualPause(p => !p); };

  return (
    <div className="journal-clock border-t border-[var(--border)]/70">
      <div className="flex items-center gap-1.5 px-3 py-1.5">
        <button type="button" onClick={() => { setShown(now()); setOpen(o => !o); }} aria-expanded={open}
          aria-label={`${part.label}, ${wx.label} ${wx.temp} độ, ${pad(hh)} giờ ${pad(mm)} phút, ${weekday} ${pad(d.getUTCDate())} tháng ${pad(d.getUTCMonth() + 1)}. Nhấn để ${open ? "đóng" : "xem"} chi tiết thời gian`}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-2xl px-1.5 text-left">
          <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full" style={{ background: `${part.tint}22`, color: part.tint }} aria-hidden>
            <part.Icon size={21} strokeWidth={2.1} />
            {wx.Icon !== part.Icon && <span className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full bg-[var(--bg)]" style={{ color: wx.tint }}><wx.Icon size={13} strokeWidth={2.4} /></span>}
          </span>
          <span className="min-w-0 leading-tight">
            <span className="flex items-baseline gap-2">
              <span className="num text-xl font-black tabular-nums">{pad(hh)}:{pad(mm)}</span>
              <span className="hidden min-[380px]:inline truncate text-[13px] font-bold">{part.label}</span>
              <span className="num shrink-0 text-[13px] font-bold text-[var(--dim)]">{wx.temp}°</span>
            </span>
            <span className="block truncate text-xs text-[var(--dim)]">
              {weekdayShort} {pad(d.getUTCDate())}/{pad(d.getUTCMonth() + 1)}/{d.getUTCFullYear()}<span className="hidden min-[380px]:inline"> · {wx.label}</span>
              {yearEnd ? <b className="text-[var(--accent)]"> · Hết năm — Tăng tuổi</b> : paused ? <span> · tạm dừng</span> : null}
            </span>
          </span>
          <ChevronDown size={16} className={`ml-auto shrink-0 text-[var(--dim)] transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
        <button type="button" disabled={yearEnd} onClick={() => jump((2 + Math.random() * 5) * 3600, "✨ Sự kiện tiếp theo")}
          className="flex min-h-10 shrink-0 items-center gap-1 rounded-full bg-[var(--accent)] px-3 text-xs font-black text-[var(--on-accent)] disabled:opacity-35">
          <span className="hidden sm:inline">Sự kiện tiếp theo</span><span className="sm:hidden">Tiếp</span>
        </button>
        <button type="button" aria-label={manualPause ? "Chạy tiếp thời gian" : "Tạm dừng thời gian"} aria-pressed={manualPause} onClick={togglePause}
          className={`grid size-11 shrink-0 place-items-center rounded-full ${manualPause ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8 text-[var(--dim)]"}`}>
          {manualPause ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>

      {open && (
        <section aria-label="Chi tiết thời gian" className="mx-3 mb-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="num text-3xl font-black tabular-nums">{pad(hh)}:{pad(mm)}<span className="text-lg text-[var(--dim)]">:{pad(ss)}</span></div>
              <p className="pt-0.5 text-sm font-bold">{weekday}, {pad(d.getUTCDate())}/{pad(d.getUTCMonth() + 1)}/{d.getUTCFullYear()}{hol ? ` · ${hol}` : ""}</p>
            </div>
            <p className="flex items-center gap-1.5 text-sm font-bold" style={{ color: wx.tint }}><wx.Icon size={18} /> {wx.label} · {wx.temp}°C</p>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
            {([
              ["Tuổi", `${game.age} tuổi ${Math.floor(day / 30)} tháng`],
              ["Quý / mùa", `Quý ${Math.floor(d.getUTCMonth() / 3) + 1} · mùa ${season.toLowerCase()}`],
              ["Nơi ở", game.city],
              ["Múi giờ", game.place?.tz || "Giờ địa phương nơi ở"],
              ["Trạng thái", yearEnd ? "Hết năm — chờ tăng tuổi" : paused ? blocked ? "Tạm dừng vì có quyết định đang chờ" : hidden ? "Tạm dừng vì tab ẩn" : "Đang tạm dừng" : "Đang chạy"],
              ["Nhịp", `1x = 1 ngày game ≈68 giây thật · tuần ≈8 phút · cảnh quan trọng tự dừng`],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} className="min-w-0"><dt className="text-[11px] font-bold text-[var(--dim)]">{k}</dt><dd className="truncate font-bold" title={v}>{v}</dd></div>
            ))}
          </dl>
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            <span className="pr-1 text-xs font-bold text-[var(--dim)]">Tốc độ</span>
            {SPEEDS.map(s => (
              <button key={s} type="button" onClick={() => setSpd(s)} aria-pressed={speed === s && !manualPause}
                aria-label={`Tốc độ ${SPEED_LABEL[s]} ${s}x`}
                className={`num min-h-10 rounded-full px-3 text-xs font-black ${speed === s && !manualPause ? "bg-white text-black" : "bg-white/8 text-[var(--dim)]"}`}>{s}x</button>
            ))}
            <span className="text-xs text-[var(--dim)]">{SPEED_LABEL[speed]}</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {([[3600, "🎬 +1 giờ"], [86400, "🌅 Ngày mai"], [7 * 86400, "🗓 Tuần sau"], [30 * 86400, "✨ Tháng sau"], [90 * 86400, "🍂 Mùa sau"]] as [number, string][]).map(([secs, label]) => (
              <button key={label} type="button" disabled={yearEnd} onClick={() => jump(secs, label)}
                className="min-h-11 rounded-2xl bg-[var(--accent)]/15 px-2 text-[13px] font-black text-[var(--accent)] disabled:opacity-35">{label}</button>
            ))}
          </div>
          <p className="pt-1.5 text-xs text-[var(--dim)]">Đồng hồ sẽ dừng khi có chuyện cần bạn quyết định. Có những ngày bình yên, lịch sinh hoạt vẫn diễn ra như thường.</p>
          {(() => {
            const en = energyOf(game, day);
            const blocks = routineFor(game, day);
            const hour = hh + mm / 60;
            const nowB = blocks.find(block => block.from <= hour && hour < block.to);
            const t = game.telemetry;
            return (
          <div className="mt-4 border-t border-[var(--border)] pt-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-black">Lịch hôm nay{nowB ? ` · đang: ${nowB.label}` : ""}</h3>
              <p className="num text-xs font-bold text-[var(--dim)]">Còn {Math.round(freeHoursOf(game, day, hour) * 60)} phút rảnh · đã dùng {en.hours.toFixed(1).replace(".", ",")} giờ</p>
            </div>
            <div className="mt-2 flex h-3 overflow-hidden rounded-full" role="img" aria-label={`Lịch ngày: ${blocks.map(b => `${fmtHour(b.from)} ${b.label}`).join("; ")}`}>
              {blocks.map((b, i) => <span key={i} title={`${fmtHour(b.from)}–${fmtHour(b.to)} ${b.label}`} style={{ width: `${(b.to - b.from) / 24 * 100}%`, background: b.kind === "ngủ" ? "#39415e" : b.kind === "làm" ? "#e8a33d" : b.kind === "học" ? "#3ec6b8" : b.kind === "rảnh" ? "#f06a6a" : "#5a6480", opacity: nowB === b ? 1 : .62 }} />)}
            </div>
            <ul className="mt-2 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
              {blocks.filter(b => b.kind !== "ngủ" || b.from === 0).map((b, i) => (
                <li key={i} className={`flex gap-2 ${nowB === b ? "font-black text-[var(--text)]" : "text-[var(--dim)]"}`}>
                  <span className="num shrink-0 font-bold">{fmtHour(b.from)}–{fmtHour(b.to)}</span><span className="truncate" title={b.label}>{b.label}</span>
                </li>))}
            </ul>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-xs font-bold text-[var(--dim)]">Năng lượng</span>
              <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full" style={{ width: `${Math.max(0, 100 - en.used / en.max * 100)}%`, background: en.used / en.max > .8 ? "var(--coral)" : "var(--teal)" }} /></span>
              <span className="num text-xs font-black">{Math.max(0, en.max - en.used)}/{en.max}</span>
            </div>
            <p className="pt-1.5 text-xs text-[var(--dim)]">Hành động chen vào giờ rảnh và tốn năng lượng — đang giờ học/làm phải chờ tan ca, kiệt sức thì ngủ rồi mai làm tiếp. Nhịp đầy đủ là từng tuần: 4 quyết định/tuần (chuẩn 3–7). Tháng/mùa là chế độ chương nén — 7 quyết định then chốt + tóm tắt và must-stop, routine tự chạy; muốn đủ nhịp tuần thì nhảy từng tuần.</p>
            {t && t.beats > 0 && <p className="num pt-1 text-xs text-[var(--dim)]">Đời này đã qua {t.beats} cảnh · lặp trong 90 ngày {t.repeats90} ({Math.round(t.repeats90 / t.beats * 100)}%) · hệ quả quay lại {t.callbacks} · {t.jumps} lần nhảy thời gian, {t.decisions} quyết định.</p>}
          </div>); })()}
          <p className="pt-2.5 text-xs text-[var(--dim)]">Thời tiết là mô phỏng trong game theo mùa và thành phố. Quyết định đang chờ không bao giờ hết hạn âm thầm.</p>
        </section>
      )}
    </div>
  );
}
