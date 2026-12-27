// Lưu & quay lại thời gian: checkpoint tự động (sinh nhật, quyết định lớn,
// trước khi revert) + thủ công có tên/ghi chú, dòng thời gian, revert theo
// năm/tuổi hoặc số năm, nhánh mới không phá bản cũ, export/import có kiểm tra.
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, FileUp, GitBranch, History, RotateCcw, Save, Search, ShieldCheck, Trash2, Upload } from "lucide-react";
import { local as api, serializeGame } from "@/services/localdb";
import { DIFFICULTIES } from "@/game/difficulty";
import { log } from "@/game/log";
import { careerOf, countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { uid } from "@/game/random";
import { migrateSave } from "@/game/save";
import type { Game } from "@/game/types";
import { Chips, Sheet, btn, card } from "@/components/ui";
// Giới hạn nhập liệu checkpoint (trước đây lấy từ schema server; bản export
// không có backend nên ghi thẳng tại đây, khớp localdb).

export const lifeIdOf = (g: Game) => (g.lifeId ??= `life-${g.seed}-${uid()}`);
export const summaryOf = (g: Game) => ({
  name: g.name, age: g.age, year: g.year, city: g.city, country: countryOf(g.country).name,
  career: g.career ? careerOf(g.career.id)?.name ?? "" : g.age === 0 ? "Sơ sinh — chưa có nghề" : "Chưa có nghề",
  money: g.money, health: g.stats.health, happy: g.stats.happy, children: g.children,
  partner: g.rels.filter(r => !r.ex && r.stage >= 2).sort((a, b) => b.stage - a.stage)[0]?.name ?? "Độc thân",
  assets: (g.inventory?.length ?? 0) + g.assets.length,
  difficulty: DIFFICULTIES[g.difficulty ?? "thuong"].label, branch: g.branch ?? "Dòng chính",
  prison: g.crime?.prisonYears ?? 0,
});
type Summary = ReturnType<typeof summaryOf>;

/** Checkpoint dùng khắp game (sinh nhật, mặt tối, casino lớn, hôn nhân…). */
export async function makeCheckpoint(g: Game, kind: "auto" | "manual" | "milestone", label: string, note = "") {
  try {
    await api.saveCheckpoint({
      lifeId: lifeIdOf(g), branch: g.branch ?? "Dòng chính", kind, label, note,
      age: g.age, year: g.year, summary: JSON.stringify(summaryOf(g)), state: serializeGame(g),
    });
    return true;
  } catch { return false; }
}

function download(name: string, text: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export function Timeline({ game, setGame, setNotice }: { game: Game; setGame: (g: Game) => void; setNotice: (s: string) => void }) {
  const qc = useQueryClient();
  const lifeId = lifeIdOf(game);
  const rows = useQuery({ queryKey: ["checkpoints", lifeId], queryFn: () => api.listCheckpoints({ lifeId }) });
  const [filter, setFilter] = useState("Tất cả");
  const [q, setQ] = useState("");
  const [label, setLabel] = useState("");
  const [note, setNote] = useState("");
  const [years, setYears] = useState("5");
  const [confirm, setConfirm] = useState<{ id: number; label: string; s: Summary; branch: string } | null>(null);
  const [delId, setDelId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const c = countryOf(game.country);
  const all = rows.data?.rows ?? [];
  const parse = (s: string): Summary | null => { try { return JSON.parse(s) as Summary; } catch { return null; } };
  const shown = all.filter(r =>
    (filter === "Tất cả" || (filter === "Tự động" && r.kind === "auto") || (filter === "Thủ công" && r.kind === "manual") || (filter === "Cột mốc" && r.kind === "milestone"))
    && `${r.label} ${r.note} ${r.branch} ${r.year} ${r.age}`.toLowerCase().includes(q.toLowerCase()));
  const branches = [...new Set(all.map(r => r.branch))];
  const refresh = () => qc.invalidateQueries({ queryKey: ["checkpoints", lifeId] });

  const revertTo = async (id: number, targetLabel: string) => {
    setBusy(true);
    try {
      // undo revert: chụp hiện tại trước khi quay lại; thất bại thì hủy hẳn để tránh mất save
      const saved = await makeCheckpoint(game, "milestone", `Trước khi quay lại · ${game.age} tuổi (${game.year})`, "Tự động tạo để hoàn tác lần revert này.");
      if (!saved) {
        setNotice("Không thể lưu bản sao lưu hiện tại (bộ nhớ trình duyệt có thể đã đầy). Đã hủy quay lại để bảo vệ save.");
        setBusy(false);
        return;
      }
      const r = await api.getCheckpoint({ id });
      const { game: g } = migrateSave(JSON.parse(r.state)); // checkpoint cũ mọi phiên bản đều quay lại được
      const branch = `Nhánh từ ${g.year} · ${new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}`;
      g.branch = branch; g.lifeId = lifeId; g.reverts = (game.reverts ?? 0) + 1;
      log(g, `⏪ Quay lại thời gian về “${targetLabel}” (${g.age} tuổi, ${g.year}). Nhánh cũ vẫn nguyên trong Dòng thời gian — đây là ${branch}.${(g.difficulty === "kho" || g.difficulty === "sinh-ton") ? " Thành tích độ khó cao ghi dấu: đã dùng quay lại thời gian." : ""}`, "year");
      setGame(g); setConfirm(null); refresh();
      setNotice(`Đã quay lại ${g.age} tuổi (${g.year}) trên nhánh mới. Bản “trước khi quay lại” nằm trong Dòng thời gian để undo.`);
    } catch { setNotice("Không quay lại được: checkpoint hỏng hoặc đã bị xóa. Save hiện tại không bị đụng vào."); }
    setBusy(false);
  };

  const revertYears = () => {
    const n = Math.max(1, Math.min(60, parseInt(years, 10) || 0));
    const target = game.year - n;
    const cand = [...all].filter(r => r.year <= game.year).sort((a, b) => Math.abs(a.year - target) - Math.abs(b.year - target) || b.id - a.id)[0];
    if (!cand) { setNotice("Chưa có checkpoint nào. Hãy lưu thủ công hoặc tăng tuổi — mỗi sinh nhật tự lưu một bản."); return; }
    const s = parse(cand.summary);
    if (s) setConfirm({ id: cand.id, label: `${cand.label} (gần nhất với ${n} năm trước)`, s, branch: cand.branch });
  };

  const diffRow = (s: Summary) => [
    ["Tuổi / năm", `${s.age} tuổi · ${s.year}`, `${game.age} tuổi · ${game.year}`],
    ["Nơi sống", `${s.city}, ${s.country}`, `${game.city}, ${c.name}`],
    ["Nghề", s.career, game.career ? careerOf(game.career.id)?.name ?? "" : "Chưa có nghề"],
    ["Tiền", moneyFmt(s.money, c), moneyFmt(game.money, c)],
    ["Sức khỏe / hạnh phúc", `${s.health} / ${s.happy}`, `${game.stats.health} / ${game.stats.happy}`],
    ["Quan hệ", `${s.partner}${s.children ? ` · ${s.children} con` : ""}`, `${summaryOf(game).partner}${game.children ? ` · ${game.children} con` : ""}`],
    ["Tài sản", `${s.assets} món`, `${summaryOf(game).assets} món`],
  ];


  const [dragOver, setDragOver] = useState(false);
  const [lastFile, setLastFile] = useState("");
  const [storage, setStorage] = useState<{ usedMb: number; quotaMb: number } | null>(null);
  const [lastBackup, setLastBackup] = useState(() => { try { return localStorage.getItem("mot-doi-last-backup") ?? ""; } catch { return ""; } });
  useEffect(() => {
    navigator.storage?.estimate?.().then(e => {
      if (e.usage !== undefined && e.quota) setStorage({ usedMb: Math.round(e.usage / 104857.6) / 10, quotaMb: Math.round(e.quota / 1048576) });
    }).catch(() => undefined);
  }, []);
  /* Báo cáo toàn vẹn save hiện tại: checksum + đếm bản ghi + chuỗi sổ cái.
     Tính từ chính state đang chơi — người chơi tự kiểm chứng được bản lưu. */
  const integrity = useMemo(() => {
    const text = serializeGame(game);
    let h1 = 0x811c9dc5, h2 = 0x01000193;
    for (let i = 0; i < text.length; i++) { const ch = text.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 0x01000193) >>> 0; h2 = Math.imul(h2 ^ (ch + i % 251), 0x85ebca6b) >>> 0; }
    const ledger = game.ledger ?? [];
    const broken = ledger.filter((r, i) => i > 0 && Math.abs(ledger[i - 1]!.balance + r.delta - r.balance) > 1).length;
    const lastBal = ledger.at(-1)?.balance;
    return {
      checksum: `${h1.toString(16).padStart(8, "0")}-${h2.toString(16).padStart(8, "0")}`,
      sizeKb: Math.round(text.length / 102.4) / 10,
      rels: game.rels.length, ledger: ledger.length, broken,
      balOk: lastBal === undefined || Math.abs(lastBal - game.money) <= 1,
      items: game.inventory?.length ?? 0, props: game.properties?.length ?? 0,
      logRows: game.log?.length ?? 0, version: game.saveVersion ?? 1,
      dupRels: game.rels.length - new Set(game.rels.map(r => r.id)).size,
      dupFlags: game.flags.length - new Set(game.flags).size,
      badStats: Object.values(game.stats).filter(v => !Number.isFinite(v) || v < 0 || v > 100).length
        + (Number.isFinite(game.money) ? 0 : 1)
        + game.rels.filter(r => ![r.trust, r.intimacy, r.attraction, r.jealousy].every(Number.isFinite)).length,
    };
  }, [game]);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [paste, setPaste] = useState("");
  const [pendingBackup, setPendingBackup] = useState<{ raw: never; saves: number; checkpoints: number; packs: number; titles: string[] } | null>(null);
  /** Một đường nhập duy nhất cho file lẫn nội dung dán: kiểm tra định dạng,
      chụp bản trước import để rollback, không bao giờ ghi đè khi hỏng. */
  const importText = async (text: string) => {
    try {
      if (text.length > 30_000_000) throw new Error("nội dung lớn hơn 30 MB");
      const raw = JSON.parse(text) as { format?: string; version?: number; game?: Game; saves?: never[]; character?: unknown } & Game;
      if (raw.format === "mot-doi-backup") {
        const b = raw as unknown as { saves?: { title?: string }[]; checkpoints?: unknown[]; packs?: unknown[] };
        setPendingBackup({
          raw: raw as never,
          saves: b.saves?.length ?? 0, checkpoints: b.checkpoints?.length ?? 0, packs: b.packs?.length ?? 0,
          titles: (b.saves ?? []).slice(0, 6).map(s => s.title ?? "(không tên)"),
        });
        setNotice("Đã đọc file sao lưu toàn bộ — xem trước bên dưới rồi xác nhận khôi phục. Chưa có gì bị ghi vào máy.");
        return;
      }
      if (raw.character && !(raw.game ?? raw).country) { setNotice("Đây là file tạo hình .lifechar (chỉ có ngoại hình), không phải bản lưu cuộc đời. Hãy áp nó ở Thư viện 2D → Asset pack trong một cuộc đời đang chơi. Save hiện tại không bị đụng vào."); return; }
      if (!(raw.game ?? raw).country) throw new Error("thiếu trường bắt buộc (country)");
      const { game: g, notes: migNotes } = migrateSave(raw.game ?? raw);
      const saved = await makeCheckpoint(game, "milestone", `Trước khi import · ${game.age} tuổi`);
      if (!saved) {
        setNotice("Không thể lưu bản sao lưu hiện tại (bộ nhớ trình duyệt có thể đã đầy). Đã hủy import để bảo vệ save.");
        return;
      }
      g.lifeId = lifeId; g.branch = `Nhánh import ${g.year}`;
      setGame(g); refresh();
      setNotice(`Đã import ${g.name}, ${g.age} tuổi${migNotes.length ? ` — nâng cấp: ${migNotes.join(" · ")}` : ""}. Bản trước import vẫn còn trong dòng thời gian.`);
    } catch (err) { setNotice(`File save hỏng hoặc sai định dạng (${err instanceof Error ? err.message : "không đọc được"}). Save hiện tại không bị ghi đè.`); }
  };
  /** Hộp file thật + kéo-thả đi chung một đường: kiểm tra rỗng/quá lớn/đuôi
      file, báo tên + dung lượng, không bao giờ ghi đè khi file hỏng. */
  const handleFiles = async (files: FileList | File[] | null | undefined, source: string) => {
    const list = files ? Array.from(files) : [];
    const f = list[0];
    if (!f) { setNotice("Chưa chọn file nào — save hiện tại không bị đụng vào."); return; }
    const kb = Math.max(1, Math.round(f.size / 102.4) / 10);
    setLastFile(`${f.name} · ${kb >= 1024 ? `${Math.round(kb / 102.4) / 10} MB` : `${kb} KB`} · qua ${source}${list.length > 1 ? ` · bỏ qua ${list.length - 1} file còn lại` : ""}`);
    if (f.size === 0) { setNotice(`File “${f.name}” rỗng (0 byte) — không phải file save. Save hiện tại không bị đụng vào.`); return; }
    if (f.size > 30_000_000) { setNotice(`File “${f.name}” lớn hơn 30 MB — không phải file save của Một Đời. Save hiện tại không bị đụng vào.`); return; }
    if (!/\.(lifesave|lifechar|json)$/i.test(f.name))
      setNotice(`Đang thử đọc “${f.name}” dù đuôi file lạ — nếu không phải save JSON sẽ bị từ chối, save hiện tại không bị ghi đè.`);
    try { await importText(await f.text()); }
    catch { setNotice(`Không đọc được file “${f.name}” từ máy. Save hiện tại không bị ghi đè.`); }
  };
  return (
    <main className="px-4 pt-4"
      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={e => { e.preventDefault(); setDragOver(false); void handleFiles(e.dataTransfer.files, "kéo-thả"); }}>
      {dragOver && (
        <div className="pointer-events-none fixed inset-3 z-[60] grid place-items-center rounded-[2rem] border-2 border-dashed border-[var(--teal)] bg-[var(--bg)]/88 backdrop-blur-sm" role="status">
          <p className="flex items-center gap-2 text-lg font-black text-[var(--teal)]"><FileUp size={24} /> Thả file save vào đây để import</p>
        </div>
      )}
      <h2 className="flex items-center gap-2 text-xl font-black"><History size={21} className="text-[var(--accent)]" /> Dòng thời gian & lưu</h2>
      <p className="text-sm text-[var(--dim)]">Nhánh hiện tại: <b className="text-[var(--text)]">{game.branch ?? "Dòng chính"}</b> · {all.length} checkpoint · tự lưu mỗi sinh nhật và trước quyết định lớn (giữ 40 bản tự động gần nhất, thủ công/cột mốc giữ mãi).
        {(game.reverts ?? 0) > 0 && <> Đã quay lại thời gian {game.reverts} lần{(game.difficulty === "kho" || game.difficulty === "sinh-ton") ? " (ghi dấu thành tích độ khó cao)" : ""}.</>}</p>

      <section className={`${card} mt-3`}>
        <b>Lưu thủ công</b>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input aria-label="Tên bản lưu" maxLength={160} value={label} onChange={e => setLabel(e.target.value)} placeholder={`Ví dụ: Trước khi khởi nghiệp (${game.age} tuổi)`}
            className="min-h-12 min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-sm" />
          <input aria-label="Ghi chú bản lưu" maxLength={400} value={note} onChange={e => setNote(e.target.value)} placeholder="Ghi chú (tùy chọn)"
            className="min-h-12 min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-sm" />
          <button type="button" disabled={busy} className="flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-black text-[var(--on-accent)] disabled:opacity-40"
            onClick={async () => {
              setBusy(true);
              const ok = await makeCheckpoint(game, "manual", label.trim() || `${game.age} tuổi · ${game.city} ${game.year}`, note);
              setBusy(false); setLabel(""); setNote(""); refresh();
              setNotice(ok ? "Đã lưu checkpoint thủ công — quay lại được bất cứ lúc nào." : "Lưu không thành công, thử lại nhé.");
            }}><Save size={17} /> Lưu ngay</button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
          <b className="text-sm">Quay lại</b>
          {[1, 3, 5, 10].map(n => (
            <button key={n} type="button" onClick={() => setYears(String(n))} aria-pressed={years === String(n)}
              className={`num min-h-10 rounded-full px-3.5 text-sm font-black ${years === String(n) ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{n} năm</button>
          ))}
          <input aria-label="Số năm muốn quay lại" type="number" min={1} max={60} value={years} onChange={e => setYears(e.target.value)}
            className="num min-h-11 w-20 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 text-center font-black" />
          <button type="button" onClick={revertYears} className="flex min-h-11 items-center gap-2 rounded-xl bg-[var(--coral)] px-4 text-sm font-black text-[var(--on-coral)]">
            <RotateCcw size={16} /> Tìm checkpoint gần nhất
          </button>
          <span className="text-xs text-[var(--dim)]">Xem trước khác biệt rồi mới xác nhận. Revert tạo nhánh mới, không phá bản cũ.</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="flex min-h-10 items-center gap-1.5 rounded-xl bg-white/8 px-3.5 text-sm font-bold"
            onClick={() => download(`${game.name.replaceAll(" ", "-")}-${game.year}.lifesave`, JSON.stringify({ format: "mot-doi-save", version: 2, exportedAt: new Date().toISOString(), game }, null, 2))}>
            <Download size={15} /> Export save</button>
          <button type="button" className="flex min-h-10 items-center gap-1.5 rounded-xl bg-white/8 px-3.5 text-sm font-bold" onClick={() => fileRef.current?.click()}>
            <Upload size={15} /> Import save</button>
          <button type="button" className="flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--teal)]/15 px-3.5 text-sm font-black text-[var(--teal)]"
            onClick={async () => { download(`mot-doi-sao-luu-toan-bo-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(await api.exportAll())); const now = new Date().toISOString(); try { localStorage.setItem("mot-doi-last-backup", now); } catch { /* riêng tư */ } setLastBackup(now); setNotice("Đã sao lưu toàn bộ: mọi cuộc đời, checkpoint và asset pack trong một file. Dữ liệu chơi chỉ nằm trên máy này (IndexedDB) — file này là đường chuyển máy."); }}>
            <Download size={15} /> Sao lưu toàn bộ</button>
          <span className="text-xs text-[var(--dim)]">Lưu cá nhân trên máy này (IndexedDB), không cloud. Import file sao lưu sẽ cộng thêm, không ghi đè bản hiện có.</span>
          <input ref={fileRef} type="file" accept=".lifesave,.lifechar,.json,application/json" className="hidden" aria-label="Chọn file save để nhập"
            onChange={e => { const files = e.target.files; e.target.value = ""; void handleFiles(files, "hộp chọn file"); }} />
          <button type="button" aria-expanded={pasteOpen} className="flex min-h-10 items-center gap-1.5 rounded-xl bg-white/8 px-3.5 text-sm font-bold"
            onClick={() => setPasteOpen(!pasteOpen)}>
            <Upload size={15} /> Dán nội dung save</button>
          {pasteOpen && (
            <div className="w-full">
              <textarea aria-label="Nội dung file save dạng JSON" value={paste} onChange={e => setPaste(e.target.value)} rows={4}
                placeholder="Dán toàn bộ nội dung file .lifesave / sao lưu JSON vào đây (hữu ích khi chuyển máy qua tin nhắn, không cần gửi file)…"
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] p-3.5 text-xs" />
              <button type="button" disabled={!paste.trim()} className="mt-2 min-h-11 rounded-xl bg-[var(--accent)] px-4 text-sm font-black text-[var(--on-accent)] disabled:opacity-40"
                onClick={async () => { await importText(paste); setPaste(""); setPasteOpen(false); }}>Nhập nội dung đã dán</button>
            </div>
          )}
        </div>
      </section>

      <section className={`${card} mt-3`} aria-label="Toàn vẹn bản lưu hiện tại">
        <b className="flex items-center gap-2"><ShieldCheck size={17} className="text-[var(--teal)]" /> Toàn vẹn bản lưu hiện tại</b>
        <div className="num mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px] sm:grid-cols-3">
          <span className="text-[var(--dim)]">Checksum <b className="text-[var(--text)]">{integrity.checksum}</b></span>
          <span className="text-[var(--dim)]">Dung lượng <b className="text-[var(--text)]">{integrity.sizeKb} KB</b></span>
          <span className="text-[var(--dim)]">Phiên bản save <b className="text-[var(--text)]">v{integrity.version}</b></span>
          <span className="text-[var(--dim)]">Quan hệ <b className="text-[var(--text)]">{integrity.rels} người</b></span>
          <span className="text-[var(--dim)]">Vật phẩm / BĐS <b className="text-[var(--text)]">{integrity.items} / {integrity.props}</b></span>
          <span className="text-[var(--dim)]">Dòng đời đã ghi <b className="text-[var(--text)]">{integrity.logRows}</b></span>
        </div>
        <p className="pt-2 text-xs leading-relaxed text-[var(--dim)]">
          Sổ cái {integrity.ledger} dòng — {integrity.broken === 0 ? "✓ chuỗi số dư khớp từng dòng" : `⚠ ${integrity.broken} dòng lệch chuỗi (thường do kết toán năm gộp khoản)`};
          số dư cuối sổ {integrity.balOk ? "✓ khớp tiền hiện có" : "⚠ chưa khớp tiền hiện có (kết toán tháng/năm sẽ đối soát)"}.
          Kéo-thả file .lifesave / sao lưu JSON vào màn này để import nhanh; file hỏng không bao giờ ghi đè save hiện tại.
        </p>
        <p className="num pt-1.5 text-xs leading-relaxed text-[var(--dim)]">
          Kiểm tra sâu: {integrity.dupRels === 0 && integrity.dupFlags === 0 && integrity.badStats === 0
            ? "✓ không trùng ID quan hệ, không cờ trùng, mọi chỉ số trong khoảng hợp lệ."
            : `⚠ ${integrity.dupRels} quan hệ trùng ID · ${integrity.dupFlags} cờ trùng · ${integrity.badStats} chỉ số hỏng/ngoài khoảng — bấm sửa an toàn bên dưới (có checkpoint trước khi sửa).`}
        </p>
        {(integrity.dupRels > 0 || integrity.dupFlags > 0 || integrity.badStats > 0 || integrity.broken > 0) && (
          <button type="button" disabled={busy} className="mt-2 min-h-11 rounded-xl bg-[var(--teal)] px-4 text-sm font-black text-[var(--on-teal)] disabled:opacity-40"
            onClick={async () => {
              setBusy(true);
              await makeCheckpoint(game, "milestone", `Trước khi sửa toàn vẹn · ${game.age} tuổi`, "Tự động tạo để hoàn tác lần sửa toàn vẹn.");
              const g = JSON.parse(serializeGame(game)) as Game;
              const seen = new Set<string>();
              g.rels = g.rels.filter(r => seen.has(r.id) ? false : (seen.add(r.id), true));
              g.flags = [...new Set(g.flags)];
              const clamp100 = (v: number) => Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : 50;
              (Object.keys(g.stats) as (keyof Game["stats"])[]).forEach(k => { g.stats[k] = clamp100(g.stats[k]); });
              if (!Number.isFinite(g.money)) g.money = 0;
              for (const r of g.rels) { r.trust = clamp100(r.trust); r.intimacy = clamp100(r.intimacy); r.attraction = clamp100(r.attraction); r.jealousy = clamp100(r.jealousy); }
              if (g.ledger?.length) { // nối lại chuỗi số dư từ delta, neo dòng cuối vào tiền hiện có
                let bal = g.money - g.ledger.reduce((s, r) => s + r.delta, 0);
                for (const r of g.ledger) { bal += r.delta; r.balance = bal; }
              }
              log(g, "🛠 Đã sửa toàn vẹn bản lưu: khử trùng ID/cờ, đưa chỉ số về khoảng hợp lệ, nối lại chuỗi sổ cái. Bản trước khi sửa nằm trong Dòng thời gian.", "year");
              setGame(g); refresh();
              setNotice("Đã sửa toàn vẹn an toàn. Checkpoint “Trước khi sửa toàn vẹn” đã được tạo để hoàn tác nếu cần.");
              setBusy(false);
            }}>Sửa toàn vẹn an toàn (có checkpoint trước)</button>
        )}
        <p className="num pt-1.5 text-xs leading-relaxed text-[var(--dim)]">
          {lastFile && <>File gần nhất: <b className="text-[var(--text)]">{lastFile}</b>. </>}
          {storage && <>Bộ nhớ trình duyệt đã dùng <b className="text-[var(--text)]">{storage.usedMb} MB</b> / hạn mức ~{storage.quotaMb.toLocaleString()} MB. </>}
          {lastBackup
            ? <>Sao lưu toàn bộ gần nhất: <b className="text-[var(--text)]">{new Date(lastBackup).toLocaleDateString("vi-VN")}</b>{Date.now() - +new Date(lastBackup) > 7 * 86400000 ? " — đã quá 7 ngày, nên sao lưu lại trước khi đổi máy/xóa dữ liệu trình duyệt." : "."}</>
            : <>Chưa từng sao lưu toàn bộ trên máy này — dữ liệu chơi chỉ nằm trong IndexedDB của trình duyệt, hãy bấm “Sao lưu toàn bộ” để có file chuyển máy.</>}
        </p>
      </section>

      {pendingBackup && (
        <section className="mt-3 rounded-3xl border border-[var(--teal)]/50 bg-[var(--teal)]/7 p-4" aria-label="Xem trước sao lưu">
          <b>Xem trước sao lưu toàn bộ</b>
          <p className="num pt-1 text-sm text-[var(--soft)]">{pendingBackup.saves} cuộc đời · {pendingBackup.checkpoints} checkpoint · {pendingBackup.packs} asset pack.
            {pendingBackup.titles.length > 0 && <> Gồm: {pendingBackup.titles.join(" · ")}{pendingBackup.saves > pendingBackup.titles.length ? "…" : ""}</>}</p>
          <p className="pt-1 text-xs text-[var(--dim)]">Khôi phục cộng thêm vào máy này, không ghi đè cuộc đời hiện tại; bản đã có nguyên văn sẽ được bỏ qua thay vì nhân đôi. Một checkpoint “trước khi khôi phục” sẽ được tạo để rollback.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={busy} className="min-h-11 rounded-xl bg-[var(--teal)] px-4 text-sm font-black text-[var(--on-teal)] disabled:opacity-40"
              onClick={async () => {
                setBusy(true);
                try {
                  await makeCheckpoint(game, "milestone", `Trước khi khôi phục sao lưu · ${game.age} tuổi`);
                  const n = await api.importAll(pendingBackup.raw);
                  setPendingBackup(null); refresh();
                  setNotice(`Đã khôi phục sao lưu: +${n.saves} cuộc đời, +${n.checkpoints} checkpoint, +${n.packs} pack${n.skipped ? `, bỏ qua ${n.skipped} bản đã có/hỏng` : ""}. Mở menu chính để chọn cuộc đời đã khôi phục.`);
                } catch { setNotice("Khôi phục thất bại giữa chừng — dữ liệu hiện có không bị xóa. Thử lại với file sao lưu nguyên vẹn."); }
                setBusy(false);
              }}>Khôi phục {pendingBackup.saves} cuộc đời này</button>
            <button type="button" className="min-h-11 rounded-xl bg-white/9 px-4 text-sm font-bold" onClick={() => setPendingBackup(null)}>Hủy, không khôi phục</button>
          </div>
        </section>
      )}

      {!!branches.length && <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-[var(--dim)]"><GitBranch size={14} /> Các nhánh: {branches.map(b => <span key={b} className={`rounded-full px-2.5 py-1 font-bold ${b === (game.branch ?? "Dòng chính") ? "bg-[var(--accent)] text-black" : "bg-white/8"}`}>{b}</span>)}</p>}

      <label className="mt-3 flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5">
        <Search size={16} className="text-[var(--dim)]" />
        <input aria-label="Tìm checkpoint" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm theo năm, tuổi, tên, nhánh…" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </label>
      <Chips items={["Tất cả", "Tự động", "Thủ công", "Cột mốc"]} value={filter} onChange={setFilter} label="Lọc checkpoint" />
      {rows.isPending && <p className="text-sm text-[var(--dim)]">Đang tải dòng thời gian…</p>}
      {!rows.isPending && !shown.length && <p className="rounded-3xl bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">Chưa có checkpoint nào ở đây. Lưu thủ công ở trên, hoặc tăng tuổi — mỗi sinh nhật game tự chụp lại toàn bộ cuộc đời.</p>}
      <div className="relative ml-2 border-l-2 border-[var(--border)] pl-5">
        {shown.map(r => {
          const s = parse(r.summary);
          return (
            <article key={r.id} className="relative mb-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <span className={`absolute -left-[29px] top-5 h-4 w-4 rounded-full border-4 border-[var(--bg)] ${r.kind === "manual" ? "bg-[var(--accent)]" : r.kind === "milestone" ? "bg-[var(--coral)]" : "bg-[var(--teal)]"}`} />
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <b className="leading-tight">{r.label}</b>
                  <p className="text-xs text-[var(--dim)]">{r.kind === "manual" ? "Thủ công" : r.kind === "milestone" ? "Cột mốc" : "Tự động"} · {r.branch} · lưu {new Date(r.created_at).toLocaleString("vi-VN")}</p>
                </div>
                <span className="num shrink-0 rounded-full bg-white/8 px-3 py-1.5 text-xs font-black">{r.age} tuổi · {r.year}</span>
              </div>
              {s && <p className="num pt-2 text-sm text-[var(--soft)]">{s.city}, {s.country} · {s.career} · {moneyFmt(s.money, c)} · sức khỏe {s.health} · {s.partner}{s.children ? ` · ${s.children} con` : ""} · độ khó {s.difficulty}{s.prison ? ` · đang án ${s.prison} năm` : ""}</p>}
              {r.note && <p className="pt-1 text-xs italic text-[var(--dim)]">“{r.note}”</p>}
              <div className="mt-3 flex flex-wrap gap-1.5">
                <button type="button" disabled={!s} onClick={() => s && setConfirm({ id: r.id, label: r.label, s, branch: r.branch })}
                  className="flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-sm font-black text-[var(--text)] disabled:opacity-40"><RotateCcw size={14} /> Quay lại năm này</button>
                <button type="button" className="min-h-10 rounded-xl bg-white/8 px-3.5 text-sm font-bold"
                  onClick={async () => { const x = await api.getCheckpoint({ id: r.id }); download(`checkpoint-${r.year}.lifesave`, JSON.stringify({ format: "mot-doi-save", version: 2, game: JSON.parse(x.state) }, null, 2)); }}>
                  Export bản này</button>
                {delId === r.id
                  ? <button type="button" className="min-h-10 rounded-xl bg-[var(--coral)] px-3.5 text-sm font-black text-[var(--on-coral)]"
                      onClick={async () => { await api.deleteCheckpoint({ id: r.id }); setDelId(null); refresh(); }}>Xác nhận xóa vĩnh viễn</button>
                  : <button type="button" aria-label={`Xóa checkpoint ${r.label}`} onClick={() => setDelId(r.id)} className="grid h-10 w-10 place-items-center rounded-xl bg-white/6 text-[var(--coral)]"><Trash2 size={15} /></button>}
              </div>
            </article>
          );
        })}
      </div>

      {confirm && (
        <Sheet onClose={() => setConfirm(null)} label="Xác nhận quay lại thời gian">
          <p className="text-[11px] font-black uppercase tracking-[.18em] text-[var(--coral)]">Quay lại thời gian</p>
          <h3 className="mt-1 text-2xl font-black">{confirm.label}</h3>
          <p className="pt-1 text-sm text-[var(--dim)]">Toàn bộ trạng thái được khôi phục nhất quán: tuổi/đồng hồ, gia phả, NPC và ký ức, nghề/kỹ năng/chứng chỉ, tiền/nợ/tài sản, giấy tờ/visa, bệnh án, tù/án, tin nhắn, cooldown storylet và seed. Nhánh hiện tại không bị xóa — một bản “trước khi quay lại” sẽ được lưu để undo.</p>
          <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--border)]">
            <table className="w-full text-sm">
              <thead><tr className="bg-white/6 text-left text-xs text-[var(--dim)]"><th className="p-2.5">Hạng mục</th><th className="p-2.5">Bản sẽ quay về</th><th className="p-2.5">Hiện tại</th></tr></thead>
              <tbody>{diffRow(confirm.s).map(([k, a, b]) => (
                <tr key={k} className="border-t border-[var(--border)]"><td className="p-2.5 text-xs font-bold text-[var(--dim)]">{k}</td><td className="num p-2.5 font-semibold">{a}</td><td className="num p-2.5 text-[var(--dim)]">{b}</td></tr>
              ))}</tbody>
            </table>
          </div>
          <button type="button" disabled={busy} onClick={() => void revertTo(confirm.id, confirm.label)} className={`${btn} mt-4 min-h-14 bg-[var(--coral)] text-[var(--on-coral)] disabled:opacity-40`}>
            <RotateCcw size={18} /> {busy ? "Đang quay lại…" : `Quay lại ${confirm.s.age} tuổi (${confirm.s.year}) — tạo nhánh mới`}
          </button>
          <button type="button" onClick={() => setConfirm(null)} className={`${btn} mt-2 bg-white/8 text-sm`}>Thôi, ở lại hiện tại</button>
        </Sheet>
      )}
    </main>
  );
}
