import { useRef, useState } from "react";
import { Download, Globe2, Home, Landmark, Layers, Plus, Settings2, Sparkles, Upload, Zap } from "lucide-react";
import { Avatar2D } from "@/components/Avatar2D";
import { PRESET_AGES } from "@/components/avatar2dParts";
import { type CameraView, Character3D } from "@/components/Character3D";
import { ModalSheet } from "@/components/ModalSheet";
import { btn, card } from "@/components/ui";
import { DATING, LIFE, type Scenario } from "@/data/content";
import { CharacterCreator } from "@/features/create/CharacterCreator";
import { AssetPacks, BackgroundGallery, StickerStudio } from "@/features/library/Library2D";
import { countryOf } from "@/game/lookup";
import type { Game } from "@/game/types";
import { type DisplayPrefs, loadDisplay, saveDisplay } from "@/services/display";
import { download } from "@/services/files";

export function MoreTab({ game, setGame, setNotice, onMenu, onNew }: {
  game: Game; setGame: (g: Game) => void; setNotice: (s: string) => void; onMenu: () => void; onNew: () => void;
}) {
  const c = countryOf(game.country);
  const packRef = useRef<HTMLInputElement>(null);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [disp, setDisp] = useState<DisplayPrefs>(() => loadDisplay());
  const setDisplay = (p: DisplayPrefs) => { setDisp(p); saveDisplay(p); };
  const dispRows: [string, [string, boolean, () => void][]][] = [
    ["Nhân vật ở màn Đời", [["2D", disp.view === "2d", () => setDisplay({ ...disp, view: "2d" })], ["3D", disp.view === "3d", () => setDisplay({ ...disp, view: "3d" })]]],
    ["Cỡ chữ", ([100, 112, 125] as const).map(f => [`${f}%`, disp.font === f, () => setDisplay({ ...disp, font: f })] as [string, boolean, () => void])],
    ["Tương phản", [["Thường", disp.contrast === "standard", () => setDisplay({ ...disp, contrast: "standard" })], ["Cao", disp.contrast === "high", () => setDisplay({ ...disp, contrast: "high" })]]],
    ["Chuyển động", [["Đầy đủ", disp.motion === "auto", () => setDisplay({ ...disp, motion: "auto" })], ["Giảm", disp.motion === "reduced", () => setDisplay({ ...disp, motion: "reduced" })]]],
  ];
  const [pose, setPose] = useState("idle");
  const [view, setView] = useState<CameraView>("body");
  const [confirmAdult, setConfirmAdult] = useState(false);
  const upd = (fn: (g: Game) => void) => { const g = structuredClone(game); fn(g); setGame(g); };
  const importPack = async (f: File) => {
    try {
      const raw = JSON.parse(await f.text()) as { name?: string; scenarios?: Scenario[] };
      if (!Array.isArray(raw.scenarios) || !raw.scenarios.length) throw new Error();
      if (f.size > 2 * 1024 * 1024) throw new Error("Pack kịch bản quá 2MB — hãy chia nhỏ.");
      const scenarios = raw.scenarios.slice(0, 300).map((s, i) => {
        if (!s.title || !s.body || !Array.isArray(s.choices) || s.choices.length < 2) throw new Error(`Kịch bản ${i + 1} thiếu title/body/choices`);
        const rating = (["safe", "romance", "adult"] as const).includes(s.rating) ? s.rating : "romance";
        // Pack ngoài không lách được cổng tuổi hay in tiền: 18+ cứng cho
        // adult/romance, hiệu ứng kẹp trong khung cân bằng của game.
        const clampFx = (fx: Record<string, number> = {}) => Object.fromEntries(Object.entries(fx)
          .filter(([, v]) => Number.isFinite(v)).map(([k, v]) => [k, k === "money" ? Math.max(-20000, Math.min(20000, v)) : Math.max(-22, Math.min(22, v))]));
        return { ...s, title: String(s.title).slice(0, 140), body: String(s.body).slice(0, 1200),
          choices: s.choices.slice(0, 6).map(ch => ({ ...ch, fx: clampFx(ch.fx) })),
          id: s.id || `custom_${Date.now()}_${i}`, cat: s.cat || "Tùy chỉnh",
          minAge: Math.max(rating === "adult" ? 18 : rating === "romance" ? 16 : 0, s.minAge ?? 18), rating } as Scenario;
      });
      upd(g => { g.packs.push({ name: raw.name || f.name.replace(/\.(lifepack|json)$/i, ""), enabled: true, scenarios }); });
      setNotice(`Đã nạp pack "${raw.name || f.name}": ${scenarios.length} kịch bản — ${scenarios.slice(0, 3).map(s => s.title).join(", ")}…`);
    } catch (e) { setNotice(e instanceof Error && e.message ? e.message : "File .lifepack không hợp lệ."); }
  };
  const H = ({ icon: Icon, t }: { icon: typeof Zap; t: string }) => (
    <h3 className="mb-2 mt-7 flex items-center gap-2 font-black"><Icon size={18} className="text-[var(--accent)]" />{t}</h3>
  );
  return (
    <main className="px-4 pt-4">
      <h2 className="text-xl font-black">Cài đặt</h2>

      <H icon={Settings2} t="Hiển thị và nội dung" />
      <div className={card}>
        <p className="pb-2 text-xs text-[var(--dim)]">Mức nội dung hiện tại: <b>{game.rating === "adult" ? "Người lớn 18+" : game.rating === "romance" ? "Lãng mạn" : "An toàn"}</b>. Nội dung 18+ cần xác nhận tuổi người chơi thật, đồng thuận và luôn khóa cứng khi nhân vật hoặc NPC dưới 18.</p>
        <div className="mb-3 grid grid-cols-3 gap-2" role="group" aria-label="Mức nội dung">
          {([["safe", "An toàn"], ["romance", "Lãng mạn"], ["adult", "18+"]] as const).map(([r, label]) => (
            <button key={r} type="button" aria-pressed={game.rating === r} onClick={() => {
              if (r === "adult" && !game.ageVerified) { setConfirmAdult(true); return; }
              if (r === "safe") setConfirmAdult(false);
              upd(g => { g.rating = r; });
            }} className={`min-h-10 rounded-xl text-xs font-bold ${game.rating === r ? r === "adult" ? "bg-[var(--coral)] text-[var(--on-coral)]" : "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{label}</button>
          ))}
        </div>
        {confirmAdult && (
          <div className="mb-3 rounded-2xl border border-[var(--coral)]/60 bg-white/5 p-3 text-xs">
            <p>Xác nhận bạn (người chơi thật) đủ 18 tuổi để bật mức Người lớn (fade-to-black, khóa cứng dưới 18)?</p>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => { upd(g => { g.ageVerified = true; g.rating = "adult"; }); setConfirmAdult(false); }} className="min-h-9 rounded-lg bg-[var(--coral)] px-3 font-black text-[var(--on-coral)]">Tôi đủ 18 tuổi</button>
              <button type="button" onClick={() => setConfirmAdult(false)} className="min-h-9 rounded-lg bg-white/10 px-3 font-bold">Hủy</button>
            </div>
          </div>
        )}
        <button type="button" aria-pressed={game.lowQuality} onClick={() => upd(g => { g.lowQuality = !g.lowQuality; })}
          className="mt-3 flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-white/6 px-3.5 py-3 text-left text-sm font-semibold">
          Chế độ máy yếu (giảm hiệu ứng chuyển động)<span className={game.lowQuality ? "text-[var(--teal)]" : "text-[var(--dim)]"}>{game.lowQuality ? "Bật" : "Tắt"}</span>
        </button>
        <button type="button" aria-pressed={!!disp.freshStories}
          onClick={() => setDisplay({ ...disp, freshStories: !disp.freshStories })}
          className="mt-3 flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-white/6 px-3.5 py-3 text-left text-sm font-semibold">
          Giảm lặp chuyện từ các cuộc đời khác đã lưu trên máy
          <span className={disp.freshStories ? "text-[var(--teal)]" : "text-[var(--dim)]"}>{disp.freshStories ? "Bật" : "Tắt"}</span>
        </button>
        <div className="mt-4 border-t border-[var(--border)] pt-3" aria-label="Cài đặt hiển thị">
          <p className="pb-2 text-sm font-black">Hiển thị <span className="font-semibold text-[var(--dim)]">— áp ngay, nhớ trên máy này</span></p>
          <div className="grid gap-2.5">
            {dispRows.map(([label, opts]) => (
              <div key={label} className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">{label}</span>
                <div className="flex gap-1.5" role="group" aria-label={label}>
                  {opts.map(([t, on, fn]) => (
                    <button key={t} type="button" aria-pressed={on} onClick={fn}
                      className={`min-h-10 rounded-full px-3.5 text-[13px] font-black ${on ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8 text-[var(--dim)]"}`}>{t}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="pt-2 text-xs text-[var(--dim)]">3D dùng cho nhân vật từ 18 đến 59 tuổi và tải thêm khoảng 5 MB. Tuổi khác hoặc máy không mở được 3D vẫn hiện tranh 2D.</p>
        </div>
        <button type="button" onClick={() => setCreatorOpen(true)}
          className="mt-4 flex min-h-14 w-full items-center justify-between rounded-2xl border border-[var(--accent)]/45 bg-gradient-to-r from-[var(--surface)] to-[var(--surface2)] px-4 text-left">
          <span><span className="block font-black">Phòng tạo hình · Nặn mặt</span>
          <span className="text-xs text-[var(--dim)]">34 slider mặt, trang điểm, 30 kiểu tóc, tiên y, 16 chuyển động, face code</span></span>
          <Sparkles size={20} className="shrink-0 text-[var(--accent)]" />
        </button>
      </div>

      <H icon={Landmark} t="Lưu trữ" />
      <div className="space-y-2">
        <p className="text-sm text-[var(--dim)]">Game tự lưu sau mỗi thay đổi. Nhiều cuộc đời song song ở màn hình chính.</p>
        <button type="button" onClick={() => download(`${game.name.replaceAll(" ", "-")}.lifechar`, JSON.stringify(game, null, 2))}
          className={`${btn} border border-[var(--border)] bg-[var(--surface)] text-sm`}><Download size={16} /> Xuất nhân vật .lifechar</button>
        <button type="button" onClick={onMenu} className={`${btn} border border-[var(--border)] bg-[var(--surface)] text-sm`}><Home size={16} /> Màn hình chính / đổi cuộc đời</button>
        <button type="button" onClick={onNew} className={`${btn} bg-white/8 text-sm`}><Plus size={16} /> Cuộc đời mới</button>
      </div>
      <H icon={Globe2} t={`${c.name} — ${game.city}`} />
      <div className={card}>
        <p className="text-sm leading-relaxed text-[var(--soft)]">{c.culture}<br />{c.family}<br />{c.dating}</p>
        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
          <span className="rounded-full bg-white/6 px-2.5 py-1">Tiền tệ {c.currency}</span>
          <span className="rounded-full bg-white/6 px-2.5 py-1">Chi phí sống ×{c.cost}</span>
          <span className="rounded-full bg-white/6 px-2.5 py-1">Cơ hội {Math.round(c.opportunity * 100)}/100</span>
          <span className="rounded-full bg-white/6 px-2.5 py-1">Ngoài cửa sổ: {c.landmark}</span>
        </div>
        <p className="mt-4 rounded-2xl bg-white/5 p-3 text-sm text-[var(--soft)]">Chuyển nước không còn bấm là đi: vào <b>Khám phá / Bản đồ → Bản đồ / Di chuyển</b>, game kiểm tra passport, visa đúng mục đích và vé máy bay trước khi xuất cảnh. Trong nước chỉ cần vé xe/tàu/máy bay.</p>
      </div>

      <H icon={Layers} t="Content Packs" />
      <div className={card}>
        <div className="flex justify-between py-1.5 text-sm"><span>Hẹn hò & 18+ (gốc)</span><b className="num">{DATING.length} kịch bản</b></div>
        <div className="flex justify-between border-t border-[var(--border)] py-1.5 text-sm"><span>Đời sống 2026 (gốc)</span><b className="num">{LIFE.length} kịch bản</b></div>
        {game.packs.map((p, i) => (
          <div key={i} className="flex items-center justify-between gap-2 border-t border-[var(--border)] py-2 text-sm">
            <span>{p.name} <span className="text-[var(--dim)]">· {p.scenarios.length} kịch bản</span></span>
            <button type="button" aria-pressed={p.enabled} onClick={() => upd(g => { g.packs[i]!.enabled = !g.packs[i]!.enabled; })}
              className={`min-h-9 rounded-full px-3 text-xs font-bold ${p.enabled ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/10"}`}>{p.enabled ? "Đang bật" : "Đã tắt"}</button>
          </div>
        ))}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => packRef.current?.click()} className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface2)] text-sm font-bold text-[var(--text)]"><Upload size={15} /> Nhập .lifepack</button>
          <button type="button" onClick={() => download("mau-kich-ban.lifepack", JSON.stringify({
            name: "Pack của tôi",
            scenarios: [{ id: "cua_toi_01", cat: "Hẹn hò", title: "Tiêu đề kịch bản", body: "{npc} xuất hiện trong câu chuyện của bạn…", minAge: 18, rating: "romance", need: "dating",
              choices: [{ t: "Lựa chọn A", out: "Hệ quả A.", fx: { happy: 6, trust: 8 } }, { t: "Lựa chọn B", out: "Hệ quả B.", fx: { stress: 6 }, next: "cua_toi_01" }] }],
          }, null, 2))} className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-white/8 text-sm font-bold"><Download size={15} /> Tải file mẫu</button>
        </div>
        <input ref={packRef} type="file" accept=".lifepack,.json,application/json" className="hidden" aria-label="Chọn file content pack"
          onChange={e => { const f = e.target.files?.[0]; if (f) void importPack(f); e.target.value = ""; }} />
        <p className="pt-2 text-xs text-[var(--dim)]">Kịch bản bạn viết sau này chỉ cần đúng schema này — engine tự lọc theo tuổi, mức nội dung, điều kiện và nối hệ quả qua <code>next</code>.</p>
      </div>

      <details className="mt-7 border-t border-[var(--border)]">
        <summary className="cursor-pointer py-4 font-bold">Thư viện hình: nhân vật, nhãn dán, ảnh nền</summary>
      <p className="pb-2 text-xs leading-relaxed text-[var(--dim)]">Mẫu nam châu Á áo da đen ở 16 mốc tuổi: cùng một người, lớn lên chỉ đổi mốc, không random lại mặt khác. Chọn preset này trong phòng tạo hình để chơi cả đời với bộ hình này.</p>
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
        {PRESET_AGES.map(([a, src]) => (
          <figure key={a} className="overflow-hidden rounded-2xl bg-[var(--surface2)]">
            <img src={src} alt={`Preset áo da, ${a} tuổi`} loading="lazy" className="aspect-[3/4] w-full object-cover" />
            <figcaption className="num py-0.5 text-center text-[10px] font-black text-[var(--dim)]">{a} tuổi</figcaption>
          </figure>
        ))}
      </div>
      <p className="pb-2 pt-4 text-xs leading-relaxed text-[var(--dim)]">Random/NPC theo seed: mặt, tóc, silhouette trang phục, bảng màu, họa tiết, phụ kiện và giày đều lấy từ hash của nhân vật nên khác seed là khác người, khác bộ đồ — và vẫn là chính họ khi già đi.</p>
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
        {[6, 14, 22, 30, 42, 56, 72, 88].flatMap(a => [true, false].map(f => (
          <figure key={`${a}-${f}`} className="overflow-hidden rounded-2xl bg-[var(--surface2)]">
            <Avatar2D appearance={{ ...game.appearance, preset: "random-mau", outfit: "" }} age={a} female={f} seed={a * 7919 + (f ? 104729 : 1299709)} height={150} />
            <figcaption className="num py-0.5 text-center text-[10px] font-black text-[var(--dim)]">{f ? "Nữ" : "Nam"} {a}</figcaption>
          </figure>
        )))}
      </div>

      <StickerStudio appearance={game.appearance} female={game.female} age={game.age} seed={game.seed}
        onChange={a => upd(g => { g.appearance = a; })} />
      <AssetPacks game={game} update={(fn) => { const g = structuredClone(game); fn(g); setGame(g); return true; }} />
      <BackgroundGallery />
      </details>

      <p className="px-1 pb-4 pt-6 text-xs leading-relaxed text-[var(--dim)]">
        Nhân vật: tranh 2D painted semi-realistic nguyên bản — 530 mẫu tạo hình, tiến hóa 0–102 tuổi, sticker nhiều lớp, 360 nền và cảnh đời sống; 3D là tuỳ chọn thử nghiệm. Dữ liệu chơi lưu cá nhân trên máy bạn (IndexedDB), export/import để chuyển máy — không cloud. Địa lý: 250 quốc gia & lãnh thổ (mledoze/countries + GeoNames), 237.873 thành phố/thị trấn/làng từ GeoNames cities500, CC BY 4.0 (geonames.org) — mọi nơi từ 500 dân hoặc trung tâm hành chính ở 246 nước; GDP PPP từ World Bank. Chỉ số thành phố là thang game suy ra từ dân số/GDP/vĩ độ, tọa độ và dân số là thật.
      </p>
      {creatorOpen && (
        <ModalSheet wide onClose={() => setCreatorOpen(false)}>
          <div className="sticky top-0 z-10 bg-[var(--surface)]">
            <Character3D appearance={game.appearance} age={game.age} female={game.female} sky={c.sky}
              seed={game.seed} wealth={1} lowQuality={game.lowQuality} height={348} studio pose={pose} view={view} />
          </div>
          <div className="p-3">
            <CharacterCreator a={game.appearance} female={game.female} pose={pose} setPose={setPose} view={view} setView={setView}
              onChange={next => upd(g => { g.appearance = next; })} />
            <button type="button" onClick={() => setCreatorOpen(false)} className={`${btn} mt-3 min-h-13 bg-[var(--accent)] text-[var(--on-accent)]`}>Xong — giữ tạo hình này</button>
          </div>
        </ModalSheet>
      )}
    </main>
  );
}
