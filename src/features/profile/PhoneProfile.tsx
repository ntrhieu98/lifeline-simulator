import {latitudeOf} from "@/game/weather";
// Profile (hồ sơ nhân vật) tách khỏi Điện thoại (khung máy thật, màn hình
// chính có app: tin nhắn, mạng xã hội, dating, ngân hàng, lịch, bản đồ,
// việc làm, shopping, creator, ảnh, danh bạ).
import { useState } from "react";
import {
Briefcase, Calendar, Camera, ChevronLeft, Coins, Heart, Image, Landmark, Map,
MessageCircle, Play, Settings, ShoppingBag, Sparkles, User, X,
} from "lucide-react";
import { EDU, LEVELS } from "@/data/content";
import { DIFFICULTIES, diffOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { careerOf, countryOf } from "@/game/lookup";
import { moneyFmt, salaryOf } from "@/game/money";
import { ri } from "@/game/random";
import { mainRel } from "@/game/relationships";
import { applyFx } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { certOf, skillLevel, skillOf } from "@/data/lifeData";
import { ageStage } from "@/game/ages";
import { Avatar } from "@/features/relationships/NpcAvatar";
import { Avatar2D } from "@/components/Avatar2D";
import { PlayerPortrait } from "@/components/PlayerPortrait";
import { FAMILY_SITUATIONS } from "@/game/family/generate";
import { Bar, btn, card } from "@/components/ui";
import { weatherOf } from "@/features/play/Clock";

export function Profile({ game, goTab }: { game: Game; goTab: (t: string) => void }) {
  const c = countryOf(game.country);
  const D = diffOf(game);
  const partner = mainRel(game);
  const rows: [string, string][] = [
    ["Họ tên", game.name], ["Tuổi / giai đoạn", `${game.age} tuổi · ${ageStage(game.age)[1]}`],
    ["Ngày sinh", game.birthInfo?.date ?? `${game.year - game.age}`],
    ["Nơi sống", `${game.city}, ${c.name}`],
    ["Hoàn cảnh gia đình", FAMILY_SITUATIONS.find(x => x.id === game.familySituation)?.label ?? game.family],
    ...(game.guardian && game.age < 18 ? [["Người giám hộ", game.guardian] as [string, string]] : []),
    ["Bị thu hút bởi", game.attractedTo],
    ["Học vấn", EDU[game.edu] ?? ""],
    ["Nghề nghiệp", game.career ? `${careerOf(game.career.id)?.name} · ${LEVELS[game.career.level]} · ${moneyFmt(salaryOf(game), c)}/năm` : game.age === 0 ? "Chưa có nghề (sơ sinh)" : game.age < 18 ? "Chưa có nghề — đang đi học" : "Chưa có nghề / đang tìm việc"],
    ["Tình trạng", partner && partner.stage >= 2 ? `${partner.name}${game.children ? ` · ${game.children} con` : ""}` : "Độc thân"],
    ["Tiền mặt", moneyFmt(game.money, c)],
    ["Điểm tín dụng", `${game.creditScore ?? 70}/100`],
    ["Burnout", `${game.burnout ?? 20}/100`],
    ["Giấy tờ", [game.docs?.birthCert && "Khai sinh", game.docs?.idCard && "CCCD/ID", game.docs?.passport && `Passport ${game.docs.passport.no}`, game.docs?.license && "Bằng lái", Object.keys(game.docs?.visas ?? {}).length && `${Object.keys(game.docs!.visas!).length} visa`].filter(Boolean).join(" · ") || "Chưa có giấy tờ cá nhân"],
    ["Sức khỏe", game.medical?.conditions?.length ? game.medical.conditions.map(x => `${x.name} (${x.sev})`).join(", ") : "Không có bệnh đang theo dõi"],
    ["Pháp lý", (game.crime?.prisonYears ?? 0) > 0 ? `Đang thụ án, còn ${game.crime!.prisonYears - game.crime!.served} năm` : (game.crime?.record ?? 0) ? `Án tích ${game.crime!.record} lần` : "Trong sạch"],
    ["Nhánh thời gian", `${game.branch ?? "Dòng chính"}${(game.reverts ?? 0) ? ` · đã quay lại ${game.reverts} lần` : ""}`],
    ["Seed cuộc đời", String(game.seed)],
  ];
  return (
    <main className="px-4 pt-4">
      <div className="flex items-center gap-4">
        <div className="hidden w-44 shrink-0 overflow-hidden rounded-3xl border border-[var(--border)] sm:block">
          <Avatar2D appearance={game.appearance} age={game.age} female={game.female} seed={game.seed} fill height={264} />
        </div>
        <div className="sm:hidden"><PlayerPortrait appearance={game.appearance} age={game.age} female={game.female} seed={game.seed} size={84} round={false} custom={game.avatar || undefined} /></div>
        <div className="min-w-0">
          <h2 className="text-2xl font-black leading-tight">{game.name}</h2>
          <p className="text-sm text-[var(--dim)]">{game.age} tuổi · {game.city}, {c.name} · {game.year}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {game.traits.map(t => <span key={t} className="rounded-full bg-[var(--teal)]/15 px-2.5 py-1 text-xs font-bold text-[var(--teal)]">{t}</span>)}
          </div>
        </div>
      </div>

      <section className={`${card} mt-4 border-[var(--accent)]/45`}>
        <b>Độ khó: {DIFFICULTIES[game.difficulty ?? "thuong"].label}</b>
        <p className="text-sm text-[var(--soft)]">{DIFFICULTIES[game.difficulty ?? "thuong"].desc}</p>
        <div className="num mt-2 grid grid-cols-2 gap-1.5 text-xs font-semibold sm:grid-cols-4">
          {[["Chi phí sống", `×${D.living}`], ["Lương", `×${D.salary}`], ["Thuế", `${Math.round(D.tax * 100)}%`], ["Giá cả", `×${D.price}`],
            ["Sa thải", `×${D.layoff}`], ["Bệnh tật", `×${D.disease}`], ["Quan hệ nguội", `×${D.relDecay}`]].map(([k, v]) => (
            <span key={k} className="rounded-xl bg-white/6 px-2.5 py-2">{k} <b className="text-[var(--accent)]">{v}</b></span>))}
        </div>
      </section>

      <section className={`${card} mt-3`}>
        <div className="space-y-2.5">
          {([["happy", "Hạnh phúc", "var(--accent)"], ["health", "Sức khỏe", "var(--teal)"], ["smart", "Trí tuệ", "var(--sky)"], ["looks", "Ngoại hình", "var(--rose)"], ["stress", "Stress", "var(--coral)"], ["fame", "Danh tiếng", "var(--plum)"], ["social", "Quan hệ", "#8ad48a"]] as const)
            .map(([k, l, col]) => <Bar key={k} label={l} value={game.stats[k]} color={col} />)}
        </div>
      </section>

      <section className={`${card} mt-3`}>
        <h3 className="mb-2 font-black">Thông tin của bạn</h3>
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 border-b border-[var(--border)]/60 py-2 text-sm last:border-0">
            <span className="shrink-0 text-[var(--dim)]">{k}</span><b className="num text-right font-semibold">{v}</b>
          </div>
        ))}
      </section>

      <section className={`${card} mt-3`}>
        <h3 className="font-black">Kỹ năng & chứng chỉ</h3>
        {Object.keys(game.skills ?? {}).length
          ? <div className="mt-2 space-y-1.5">{Object.entries(game.skills ?? {}).sort((a, b) => b[1] - a[1]).map(([id, v]) => (
              <Bar key={id} label={skillOf(id)?.name ?? id} value={v} color="var(--teal)" />))}
              <p className="text-xs text-[var(--dim)]">{Object.entries(game.skills ?? {}).map(([id, v]) => `${skillOf(id)?.name}: ${skillLevel(v)}`).join(" · ")}</p></div>
          : <p className="pt-1 text-sm text-[var(--dim)]">Chưa học kỹ năng nào — thanh nhạc, võ, ngoại ngữ, lập trình đều chờ.</p>}
        {!!(game.certs ?? []).length && <p className="pt-2 text-sm">🎓 {(game.certs ?? []).map(id => certOf(id)?.name ?? id).join(" · ")}</p>}
        <button type="button" onClick={() => goTab("kynang")} className={`${btn} mt-3 bg-white/9 text-sm`}>Học kỹ năng</button>
      </section>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {([["giapha", "Gia phả"], ["giayto", "Giấy tờ / visa"], ["dong-thoi-gian", "Dòng thời gian & lưu"], ["taisan", "Tài sản"]] as const).map(([t, l]) => (
          <button key={t} type="button" onClick={() => goTab(t)} className="min-h-12 rounded-2xl bg-white/8 text-sm font-bold">{l}</button>
        ))}
      </div>
      {!!(game.jobHistory ?? []).length && <p className="pt-3 text-sm text-[var(--dim)]">Lịch sử nghề: {game.jobHistory!.join(" → ")}</p>}
      {!!(game.trophies ?? []).length && <p className="pt-2 text-sm">🏆 {game.trophies!.join(" · ")}</p>}
    </main>
  );
}

/* ---------------- Điện thoại thật ---------------- */
export function Phone({ game, update, onClose, goTab, openNpc }: {
  game: Game; update: UpdateFn; onClose: () => void; goTab: (t: string) => void; openNpc: (id: string) => void;
}) {
  const [app, setApp] = useState<string | null>(null);
  const [locked, setLocked] = useState(true);
  const c = countryOf(game.country);
  const clock = game.clock ?? { day: 0, hour: 8, min: 0 };
  const unread = game.social?.unread ?? game.rels.filter(r => r.chats?.length).length;
  const APPS: [string, string, typeof Heart, string, number?][] = [
    ["tin-nhan", "Tin nhắn", MessageCircle, "linear-gradient(140deg,#22c55e,#15803d)", unread],
    ["mang-xa-hoi", "Mạng xã hội", Camera, "linear-gradient(140deg,#f59e0b,#ec4899,#8b5cf6)"],
    ["dating", "Dating", Heart, "linear-gradient(140deg,#f43f5e,#fb7185)"],
    ["danh-ba", "Danh bạ", User, "linear-gradient(140deg,#64748b,#334155)"],
    ["ngan-hang", "Ngân hàng", Landmark, "linear-gradient(140deg,#0ea5e9,#1d4ed8)"],
    ["dau-tu", "Đầu tư", Coins, "linear-gradient(140deg,#111827,#374151)"],
    ["lich", "Lịch", Calendar, "linear-gradient(140deg,#ef4444,#f8fafc)"],
    ["ban-do", "Bản đồ", Map, "linear-gradient(140deg,#34d399,#0ea5e9)"],
    ["viec-lam", "Việc làm", Briefcase, "linear-gradient(140deg,#2563eb,#1e3a8a)"],
    ["shopping", "Shopping", ShoppingBag, "linear-gradient(140deg,#f97316,#ea580c)"],
    ["creator", "Creator", Play, "linear-gradient(140deg,#000,#7c3aed)"],
    ["anh", "Ảnh & đời", Image, "linear-gradient(140deg,#facc15,#f472b6)"],
    ["suc-khoe", "Sức khỏe", Heart, "linear-gradient(140deg,#fb7185,#e11d48)"],
    ["video", "Video ngắn", Play, "linear-gradient(140deg,#000,#0ea5e9 60%,#f43f5e)"],
    ["hoc-tap", "Học tập", Briefcase, "linear-gradient(140deg,#22c55e,#166534)"],
    ["tin-tuc", "Thời tiết & tin", Calendar, "linear-gradient(140deg,#38bdf8,#2563eb)"],
    ["email", "Email", MessageCircle, "linear-gradient(140deg,#60a5fa,#1d4ed8)"],
    ["ghi-chu", "Ghi chú", Image, "linear-gradient(140deg,#facc15,#f8fafc)"],
    ["giai-tri", "Giải trí", Play, "linear-gradient(140deg,#a855f7,#581c87)"],
    ["tai-san", "Nhà & tài sản", Landmark, "linear-gradient(140deg,#f59e0b,#92400e)"],
    ["giay-to", "Giấy tờ", User, "linear-gradient(140deg,#0f766e,#134e4a)"],
    ["du-lich", "Du lịch & vé", Map, "linear-gradient(140deg,#06b6d4,#155e75)"],
    ["dieu-khien", "Điều khiển", Settings, "linear-gradient(140deg,#334155,#0f172a)"],
    ["cai-dat", "Cài đặt", Settings, "linear-gradient(140deg,#9ca3af,#4b5563)"],
  ];
  const jump = (t: string) => { onClose(); goTab(t); };

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/75 p-3 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label="Điện thoại của bạn">
      <div className="keep-dark rise relative flex h-[min(780px,94dvh)] w-[min(392px,100%)] flex-col overflow-hidden rounded-[44px] border-[6px] border-[#22262e] bg-[var(--bg)] shadow-2xl">
        <div className="pointer-events-none absolute left-1/2 top-2 z-20 h-6 w-28 -translate-x-1/2 rounded-full bg-black" />
        <div className="num flex items-center justify-between px-6 pb-1 pt-2.5 text-xs font-black text-white">
          <span>{String(clock.hour).padStart(2, "0")}:{String(clock.min ?? 0).padStart(2, "0")}</span>
          <span className="text-white/70">5G ▂▄▆ 🔋</span>
        </div>
        {game.age < 10 ? (
          <div className="grid flex-1 place-items-center p-8 text-center">
            <div>
              <p className="text-5xl">🧸</p>
              <b className="mt-3 block">Chưa có điện thoại riêng</b>
              <p className="pt-1 text-sm text-[var(--dim)]">{game.age === 0 ? "Sơ sinh thì điện thoại của mẹ là để chụp ảnh bạn thôi." : "Gia đình hẹn lớn hơn một chút. Giờ thì sân chơi và sách tranh đã."}</p>
            </div>
          </div>
        ) : locked ? (
          <div className="flex flex-1 flex-col px-5 pb-6" style={{ background: "linear-gradient(170deg,#1b2a2e,#3a5352 55%,#b4743f 130%)" }}>
            <div className="pt-10 text-center text-white">
              <p className="text-sm font-semibold text-white/85">{game.city} · năm {game.year}</p>
              <p className="num text-6xl font-black">{String(clock.hour).padStart(2, "0")}:{String(clock.min ?? 0).padStart(2, "0")}</p>
              <p className="text-xs text-white/75">{(() => { const d = new Date(Date.UTC(game.year, 0, 1) + clock.day * 86400000); const w = weatherOf(game.seed ?? 1, game.city, clock.day, d.getUTCMonth(), clock.hour, latitudeOf(game)); return `${w.label} ${w.temp}°`; })()} · {game.age} tuổi · {moneyFmt(game.money, c)}</p>
            </div>
            <div className="mt-6 space-y-2">
              {(game.social?.chats ?? []).slice(0, 3).map((n, i) => (
                <div key={i} className="rounded-3xl bg-white/18 p-3.5 text-white backdrop-blur">
                  <p className="text-[11px] font-black uppercase tracking-wider text-white/75">Tin nhắn · {n.who} · {n.year}</p>
                  <p className="pt-0.5 text-sm font-semibold">{n.text}</p>
                  <div className="mt-2 flex gap-1.5">
                    {["Ừ, gặp nhé!", "Kể thêm đi", "Để mình nghĩ đã"].map(r => (
                      <button key={r} type="button" className="min-h-9 rounded-full bg-white px-2.5 text-[11px] font-black text-black" onClick={() => update(g => {
                        g.social ??= { followers: 0, posts: 0, unread: 0, chats: [] };
                        g.social.unread = Math.max(0, g.social.unread - 1);
                        const npc = g.rels.find(x => x.name === n.who);
                        if (npc) { npc.trust = Math.min(100, npc.trust + 3); npc.chats = [...(npc.chats ?? []), { t: r, me: true }].slice(-30); }
                        return `Đã trả lời nhanh ${n.who}: “${r}”`;
                      }, { act: "chat" })}>{r}</button>
                    ))}
                  </div>
                </div>
              ))}
              {!(game.social?.chats?.length) && <p className="rounded-3xl bg-white/15 p-3.5 text-center text-sm text-white/85 backdrop-blur">Không có thông báo mới. NPC sẽ chủ động nhắn khi có chuyện.</p>}
            </div>
            <button type="button" onClick={() => setLocked(false)} className="mt-auto min-h-12 rounded-full bg-white font-black text-black">Vuốt lên để mở khóa</button>
            <p className="pt-2 text-center text-[11px] text-white/70">Giờ yên lặng 23:00–7:00 · badge {unread} chưa đọc</p>
          </div>
        ) : !app ? (
          <div className="flex-1 overflow-y-auto px-5 pb-4" style={{ background: "linear-gradient(170deg,#223337,#456361 55%,#c08048 130%)" }}>
            <div className="pb-4 pt-6 text-white">
              <p className="num text-4xl font-black">{String(clock.hour).padStart(2, "0")}:{String(clock.min ?? 0).padStart(2, "0")}</p>
              <p className="text-sm text-white/85">{game.year} · {game.city} · {game.age} tuổi · {moneyFmt(game.money, c)}</p>
              {(game.medical?.conditions?.length ?? 0) > 0 && <p className="mt-2 rounded-2xl bg-black/35 p-2.5 text-xs font-bold backdrop-blur">🏥 Nhắc việc: {game.medical!.conditions[0]!.name} chưa điều trị — bệnh viện trong Khám phá</p>}
              {(game.crime?.prisonYears ?? 0) > 0 && <p className="mt-2 rounded-2xl bg-black/35 p-2.5 text-xs font-bold">🔒 Điện thoại bị giữ trong trại — chỉ xem được thông báo gia đình</p>}
            </div>
            <div className="grid grid-cols-4 gap-3.5">
              {APPS.map(([id, name, Icon, bg, badge]) => (
                <button key={id} type="button" onClick={() => setApp(id)} className="flex flex-col items-center gap-1.5" aria-label={`Mở app ${name}`}>
                  <span className="relative grid h-[62px] w-[62px] place-items-center rounded-[18px] text-white shadow-lg" style={{ background: bg }}>
                    <Icon size={29} />
                    {!!badge && <span className="num absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-red-500 px-1 text-xs font-black">{badge}</span>}
                  </span>
                  <span className="text-center text-[11px] font-semibold leading-tight text-white">{name}</span>
                </button>
              ))}
            </div>
            <div className="sticky bottom-0 mt-5 flex justify-around rounded-[28px] bg-white/18 px-3 py-2.5 backdrop-blur" aria-label="Dock điện thoại">
              {APPS.filter(a => ["tin-nhan","danh-ba","mang-xa-hoi","shopping"].includes(a[0])).map(([id, name, Icon, bg, badge]) => (
                <button key={id} type="button" onClick={() => setApp(id)} aria-label={`Dock: ${name}`} className="relative grid h-[58px] w-[58px] place-items-center rounded-[17px] text-white shadow-lg" style={{ background: bg }}>
                  <Icon size={28} />{!!badge && <span className="num absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-red-500 px-1 text-xs font-black">{badge}</span>}
                </button>
              ))}
            </div>
            <p className="pt-2 text-center text-[11px] font-bold text-white/75">● ○ · Kho App: {APPS.length} app · vuốt để tìm</p>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col bg-[var(--bg)]">
            <div className="flex items-center gap-2 border-b border-[var(--border)] px-3 py-2">
              <button type="button" aria-label="Về màn hình chính điện thoại" onClick={() => setApp(null)} className="grid h-10 w-10 place-items-center rounded-full bg-white/8"><ChevronLeft size={18} /></button>
              <b>{APPS.find(a => a[0] === app)?.[1]}</b>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {(app === "tin-nhan" || app === "danh-ba") && (
                <div className="space-y-2">
                  {!game.rels.filter(r => !r.blocked).length && <p className="text-sm text-[var(--dim)]">Chưa có liên hệ. Gặp người mới trong Quan hệ → Gặp gỡ mới.</p>}
                  {game.rels.filter(r => !r.blocked).map(r => (
                    <button key={r.id} type="button" onClick={() => { onClose(); openNpc(r.id); }} className="flex w-full items-center gap-3 rounded-3xl bg-[var(--surface)] p-3 text-left">
                      <Avatar npc={r} size={48} />
                      <span className="min-w-0 flex-1">
                        <b className="block truncate text-sm">{r.name}</b>
                        <span className="block truncate text-xs text-[var(--dim)]">{r.chats?.at(-1)?.t ?? r.source ?? r.job}</span>
                      </span>
                      <span className="shrink-0 text-[10px] font-bold text-[var(--dim)]">{r.city}</span>
                    </button>
                  ))}
                  <button type="button" onClick={() => jump("quanhe")} className={`${btn} bg-white/9 text-sm`}>Mở Quan hệ / Danh bạ đầy đủ</button>
                </div>
              )}
              {app === "mang-xa-hoi" && (
                <div>
                  <div className="flex items-center gap-3">
                    <PlayerPortrait appearance={game.appearance} age={game.age} female={game.female} seed={game.seed} size={54} custom={game.avatar || undefined} />
                    <div><b>{game.name}</b><p className="num text-xs text-[var(--dim)]">{(game.social?.followers ?? ri(200, 900)).toLocaleString("vi-VN")} người theo dõi · {game.social?.posts ?? 0} bài · danh tiếng {game.stats.fame}</p></div>
                  </div>
                  <button type="button" className={`${btn} mt-4 bg-[var(--accent)] text-[var(--on-accent)] disabled:opacity-40`}
                    onClick={() => update(g => {
                      g.social ??= { followers: 420, posts: 0, unread: 0, chats: [] };
                      const viral = Math.random() < 0.14 + g.stats.fame / 500 + diffOf(g).luck;
                      const gain = viral ? ri(4000, 60000) : ri(20, 420);
                      g.social.followers += gain; g.social.posts += 1;
                      applyFx(g, viral ? { fame: 9, happy: 9, money: ri(300, 2400), stress: 5 } : { fame: 2, happy: 4, stress: 2 });
                      const m = viral ? `Bài đăng viral! +${gain.toLocaleString("vi-VN")} follower, nhãn hàng bắt đầu nhắn tin.` : `Đăng một khoảnh khắc thật ở ${g.city}: +${gain} follower. Chậm mà thật.`;
                      log(g, m); return m;
                    }, { act: "post", cost: 1 })}>Đăng bài / video</button>
                  <div className="mt-4 space-y-2.5">
                    {game.log.slice(0, 5).map((l, i) => (
                      <article key={i} className="rounded-3xl bg-[var(--surface)] p-3.5">
                        <b className="text-xs text-[var(--dim)]">{l.age} tuổi · {l.year}</b>
                        <p className="pt-1 text-sm leading-relaxed">{l.text}</p>
                        <p className="num pt-1.5 text-xs text-[var(--dim)]">♥ {ri(12, 900)} · 💬 {ri(0, 60)}</p>
                      </article>
                    ))}
                  </div>
                </div>
              )}
              {app === "dating" && (
                <div className="text-center">
                  <Heart size={44} className="mx-auto text-[var(--coral)]" />
                  <b className="mt-2 block">{game.age >= 18 ? "Người quanh " + game.city : "Dating khóa dưới 18"}</b>
                  <p className="pt-1 text-sm text-[var(--dim)]">App dating, cafe, bar, bạn chung — tất cả kênh gặp gỡ nằm trong Quan hệ, với tỷ lệ người địa phương thật.</p>
                  <button type="button" onClick={() => jump("quanhe")} className={`${btn} mt-4 bg-[var(--coral)] text-[var(--on-coral)]`}>Mở Gặp gỡ mới</button>
                </div>
              )}
              {app === "ngan-hang" && (
                <div>
                  <div className="rounded-3xl bg-gradient-to-br from-[#3f6f70] to-[#223337] p-5 text-white">
                    <p className="text-xs font-bold text-white/75">SỐ DƯ · {game.name.toUpperCase()}</p>
                    <p className="num pt-1 text-3xl font-black">{moneyFmt(game.money, c)}</p>
                    <p className="num pt-2 text-xs text-white/80">Tiết kiệm {moneyFmt(game.bank?.savings ?? 0, c)} · Nợ {moneyFmt(game.bank?.debt ?? 0, c)} · Tín dụng {game.creditScore ?? 70}/100</p>
                  </div>
                  <button type="button" onClick={() => jump("hoatdong")} className={`${btn} mt-3 border border-[var(--border)] bg-[var(--surface2)] text-[var(--text)]`}>Ngân hàng & đầu tư chi tiết</button>
                </div>
              )}
              {app === "lich" && (
                <div className="space-y-2 text-sm">
                  {[["Sinh nhật", game.birthInfo?.date ?? ""],
                    ["Bệnh cần khám", game.medical?.conditions?.map(x => x.name).join(", ") || "Không"],
                    ["Passport hết hạn", game.docs?.passport ? String(game.docs.passport.expires) : "Chưa có passport"],
                    ["Vé sắp đi", (game.tickets ?? []).filter(t => !t.used).map(t => t.to).join(", ") || "Không"],
                    ["Án / quản chế", (game.crime?.prisonYears ?? 0) > 0 ? `Còn ${game.crime!.prisonYears - game.crime!.served} năm` : "Tự do"]].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3 rounded-2xl bg-[var(--surface)] p-3.5"><span className="text-[var(--dim)]">{k}</span><b className="text-right">{v}</b></div>
                  ))}
                </div>
              )}
              {app === "suc-khoe" && (
                <div>
                  <div className="space-y-2">
                    <Bar label="Sức khỏe" value={game.stats.health} color="var(--teal)" />
                    <Bar label="Stress" value={game.stats.stress} color="var(--coral)" />
                    <Bar label="Burnout" value={game.burnout ?? 20} color="var(--accent)" />
                  </div>
                  <p className="pt-3 text-sm text-[var(--soft)]">{game.medical?.conditions?.length ? `Đang theo dõi: ${game.medical.conditions.map(x => `${x.name} (${x.sev}/100)`).join(", ")}.` : "Không có bệnh đang theo dõi."}</p>
                  <button type="button" onClick={() => jump("choi")} className={`${btn} mt-3 bg-[var(--teal)] text-[var(--on-teal)]`}>Đến bệnh viện (Khám phá)</button>
                </div>
              )}
              {app === "anh" && (
                <div className="grid grid-cols-3 gap-1.5">
                  {game.log.slice(0, 12).map((l, i) => (
                    <div key={i} className="grid aspect-square place-items-center rounded-2xl p-2 text-center text-[10px] font-black text-white"
                      style={{ background: ["linear-gradient(140deg,#2b2a55,#c65d3b)", "linear-gradient(140deg,#173a52,#3ec6b8)", "linear-gradient(140deg,#33182a,#f06a6a)", "linear-gradient(140deg,#1e332c,#8ad48a)"][i % 4] }}>
                      {l.age} tuổi<br />{l.year}
                    </div>
                  ))}
                  <p className="col-span-3 pt-2 text-xs text-[var(--dim)]">Life Recap ảnh chụp diorama nằm trong Living Diorama (Khám phá).</p>
                </div>
              )}
              {app === "creator" && (
                <div>
                  <b className="flex items-center gap-2"><Sparkles size={18} className="text-[var(--accent)]" /> Creator</b>
                  <p className="pt-1.5 text-sm text-[var(--soft)]">Livestream, affiliate, nền tảng creator{game.age >= 18 ? " và pack 18+ opt-in trong Living Diorama" : " (18+ khóa dưới 18)"}. Thu nhập biến động theo thuật toán, phí nền tảng và hoàn hàng.</p>
                  <button type="button" onClick={() => jump("nghe")} className={`${btn} mt-3 border border-[var(--border)] bg-[var(--surface2)] text-[var(--text)]`}>Nghề creator / livestream</button>
                  <button type="button" onClick={() => jump("choi")} className={`${btn} mt-2 bg-white/9 text-sm`}>Living Diorama & nền tảng</button>
                </div>
              )}
              {[["ban-do", "bando", "Bản đồ thế giới, visa và vé"], ["viec-lam", "nghe", "Việc làm, chứng chỉ, nhiệm vụ"], ["shopping", "shopping", "Shopping đầy đủ"], ["dau-tu", "hoatdong", "Cổ phiếu, ngân hàng, thể thao"], ["cai-dat", "them", "Cài đặt, 18+, lưu trữ, avatar 2D"], ["video","quanhe","Video ngắn, livestream, làm quen creator"], ["hoc-tap","kynang","Kỹ năng, chứng chỉ, khóa học"], ["tin-tuc","lichsu","Tin đời bạn, lịch sử và chương đời"], ["email","nghe","Email tuyển dụng, phỏng vấn, công ty"], ["ghi-chu","lichsu","Nhật ký và ghi chú dòng đời"], ["giai-tri","hoatdong","Thể thao, mini-game, giải trí"], ["tai-san","taisan","Nhà, xe, inventory, tài sản"], ["giay-to","thutuc","Bằng lái, passport, ngân hàng, bảo hiểm, CV"], ["du-lich","bando","Du lịch, visa, vé máy bay/tàu"], ["dieu-khien","them","Trung tâm điều khiển: tốc độ đồng hồ, tự pause, giờ yên lặng"]].map(([id, t, d]) => app === id && (
                <div key={id} className="text-center">
                  <p className="pt-6 text-sm text-[var(--soft)]">{d}</p>
                  <button type="button" onClick={() => jump(t!)} className={`${btn} mt-4 border border-[var(--border)] bg-[var(--surface2)] text-[var(--text)]`}>Mở {d}</button>
                </div>
              ))}
            </div>
          </div>
        )}
        <button type="button" aria-label="Đóng điện thoại" onClick={onClose}
          className="absolute right-3 top-12 z-20 grid h-10 w-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur">
          <X size={17} />
        </button>
      </div>
    </div>
  );
}
