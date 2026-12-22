import { useEffect, useRef, useState } from "react";
import { Music, Volume2, VolumeX } from "lucide-react";
import { MUSIC, music, type MusicScene } from "@/services/music";

/** Nút nhạc nền: bật/tắt, âm lượng, tên bản đang phát theo bối cảnh. */
export function MusicControl({ compact }: { compact?: boolean }) {
  const [, setTick] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => setTick(x => x + 1);
    music.listeners.add(f);
    return () => { music.listeners.delete(f); };
  }, []);
  const scene = music.scene ?? music.wanted;
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <span ref={box} className="relative shrink-0">
      <button type="button" aria-label={music.muted ? "Bật nhạc nền" : "Nhạc nền và âm lượng"} aria-expanded={open}
        onClick={() => { music.unlock(); setOpen(!open); }}
        className="grid h-11 w-11 place-items-center rounded-2xl bg-white/8">
        {music.muted ? <VolumeX size={19} /> : <Music size={19} className="text-[var(--accent)]" />}
      </button>
      {open && (
        <span className={`absolute ${compact ? "right-0" : "left-0"} top-12 z-50 block w-64 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xl`}>
          <b className="flex items-center gap-2 text-sm"><Volume2 size={15} className="text-[var(--accent)]" /> Nhạc nền theo bối cảnh</b>
          <span className="block pt-1 text-xs leading-relaxed text-[var(--dim)]">
            Đang phát: <b className="text-[var(--text)]">“{MUSIC[scene].title}”</b> — một trong 16 bản nguyên bản soạn riêng cho Một Đời (CC0, không sample hay bản ghi của bất kỳ ai). Nhạc tự đổi theo nhà, trường, công sở, cafe, lãng mạn, cưới, tang, du lịch, đêm…
          </span>
          <label className="mt-3 block text-xs font-bold">Âm lượng {Math.round(music.volume * 100)}%
            <input aria-label="Âm lượng nhạc nền" type="range" min={0} max={100} value={Math.round(music.volume * 100)}
              onChange={e => { music.unlock(); music.setVolume(+e.target.value / 100); }} className="mt-1 w-full" />
          </label>
          <button type="button" onClick={() => music.toggle()}
            className="mt-2 min-h-11 w-full rounded-2xl bg-white/9 text-sm font-black">
            {music.muted ? "Bật nhạc" : "Tắt nhạc"}
          </button>
          <span className="mt-3 block text-xs font-bold">Nghe thử từng bản</span>
          <span className="mt-1.5 grid max-h-44 grid-cols-1 gap-1 overflow-y-auto">
            {(Object.keys(MUSIC) as MusicScene[]).map(s => (
              <button key={s} type="button" aria-pressed={scene === s}
                onClick={() => { music.unlock(); if (music.muted) music.toggle(); music.hold(s, 5 * 60_000); }}
                className={`min-h-9 rounded-xl px-2.5 text-left text-xs font-bold ${scene === s ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/6"}`}>
                {MUSIC[s].title}
              </button>
            ))}
          </span>
          <button type="button" onClick={() => { music.release(); setOpen(false); }}
            className="mt-2 min-h-10 w-full rounded-2xl bg-white/9 text-xs font-black">
            Trả nhạc về theo bối cảnh game
          </button>
        </span>
      )}
    </span>
  );
}
