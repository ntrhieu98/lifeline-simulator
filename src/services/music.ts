// Nhạc nền thích ứng của Một Đời — 16 loop NGUYÊN BẢN, CC0 nội bộ.
// Toàn bộ nhạc được soạn và tổng hợp từ code cho riêng game này (oscillator
// toán học + noise tổng hợp, motif chủ đề Một Đời xuyên suốt): không sample,
// không loop, không bản ghi, không giai điệu của bất kỳ ai. Manifest +
// giấy phép đi kèm trong assets/bgm/ (manifest.json, LICENSE-BGM.md).
// LicenseGate: chỉ bản có trong manifest nguyên bản mới phát được — không
// có đường nào nạp nhạc ngoài vào game.
//
// Adaptive theo bối cảnh thật (tab, tuổi, giờ, sự kiện), crossfade 1,8 giây
// giữa hai thẻ audio, ducking xuống 35% khi có sự kiện/quyết định, tải lười
// từng cảnh (OGG, MP3 khi trình duyệt không đọc OGG), chỉ bắt đầu sau tương
// tác đầu tiên, tab ẩn thì tạm dừng, tắt tiếng/âm lượng lưu trên máy.
import o0 from "@/assets/bgm/01-menu-main-theme.ogg";
import m0 from "@/assets/bgm/01-menu-main-theme.mp3";
import o1 from "@/assets/bgm/02-home-daily.ogg";
import m1 from "@/assets/bgm/02-home-daily.mp3";
import o2 from "@/assets/bgm/03-childhood.ogg";
import m2 from "@/assets/bgm/03-childhood.mp3";
import o3 from "@/assets/bgm/04-school.ogg";
import m3 from "@/assets/bgm/04-school.mp3";
import o4 from "@/assets/bgm/05-office.ogg";
import m4 from "@/assets/bgm/05-office.mp3";
import o5 from "@/assets/bgm/06-cafe-date.ogg";
import m5 from "@/assets/bgm/06-cafe-date.mp3";
import o6 from "@/assets/bgm/07-romantic.ogg";
import m6 from "@/assets/bgm/07-romantic.mp3";
import o7 from "@/assets/bgm/08-wedding.ogg";
import m7 from "@/assets/bgm/08-wedding.mp3";
import o8 from "@/assets/bgm/09-funeral.ogg";
import m8 from "@/assets/bgm/09-funeral.mp3";
import o9 from "@/assets/bgm/10-party.ogg";
import m9 from "@/assets/bgm/10-party.mp3";
import o10 from "@/assets/bgm/11-beach-cruise.ogg";
import m10 from "@/assets/bgm/11-beach-cruise.mp3";
import o11 from "@/assets/bgm/12-casino-nightlife.ogg";
import m11 from "@/assets/bgm/12-casino-nightlife.mp3";
import o12 from "@/assets/bgm/13-hospital.ogg";
import m12 from "@/assets/bgm/13-hospital.mp3";
import o13 from "@/assets/bgm/14-rainy-night.ogg";
import m13 from "@/assets/bgm/14-rainy-night.mp3";
import o14 from "@/assets/bgm/15-family.ogg";
import m14 from "@/assets/bgm/15-family.mp3";
import o15 from "@/assets/bgm/16-tet-festival.ogg";
import m15 from "@/assets/bgm/16-tet-festival.mp3";

export type MusicScene = "menu" | "home" | "childhood" | "school" | "office" | "cafe" | "romance" | "wedding"
  | "funeral" | "party" | "travel" | "casino" | "hospital" | "night" | "family" | "festival";

export const MUSIC: Record<MusicScene, { title: string; ogg: string; mp3: string }> = {
  menu: { title: "Menu chính — chủ đề Một Đời", ogg: o0, mp3: m0 },
  home: { title: "Nhà — đời thường ấm", ogg: o1, mp3: m1 },
  childhood: { title: "Thơ ấu — hộp nhạc", ogg: o2, mp3: m2 },
  school: { title: "Trường học — giờ ra chơi", ogg: o3, mp3: m3 },
  office: { title: "Công sở — tập trung nhẹ", ogg: o4, mp3: m4 },
  cafe: { title: "Cafe hẹn hò — bossa nhẹ", ogg: o5, mp3: m5 },
  romance: { title: "Lãng mạn — piano và dây", ogg: o6, mp3: m6 },
  wedding: { title: "Hôn lễ — chuông và dây", ogg: o7, mp3: m7 },
  funeral: { title: "Đám tang — tưởng niệm", ogg: o8, mp3: m8 },
  party: { title: "Đám tiệc — pop vui", ogg: o9, mp3: m9 },
  travel: { title: "Biển và du thuyền — gió mát", ogg: o10, mp3: m10 },
  casino: { title: "Casino / nightlife — funk đêm", ogg: o11, mp3: m11 },
  hospital: { title: "Bệnh viện — tĩnh lặng", ogg: o12, mp3: m12 },
  night: { title: "Đêm mưa — piano khuya", ogg: o13, mp3: m13 },
  family: { title: "Gia đình — quây quần", ogg: o14, mp3: m14 },
  festival: { title: "Tết / lễ hội — ngũ cung rộn ràng", ogg: o15, mp3: m15 },
};
export const MUSIC_MANIFEST = Object.entries(MUSIC).map(([scene, t]) => ({
  scene, title: t.title, license: "CC0-1.0 — nguyên bản, tổng hợp từ code cho Một Đời, không sample/bản ghi của bên thứ ba",
}));

class MusicEngine {
  els: [HTMLAudioElement, HTMLAudioElement] | null = null;
  active = 0; scene: MusicScene | null = null; wanted: MusicScene = "menu";
  volume = .6; muted = false; ducked = false; started = false; fade = 0;
  listeners = new Set<() => void>();
  constructor() {
    try {
      const s = JSON.parse(localStorage.getItem("lifeline-music") ?? "{}") as { volume?: number; muted?: boolean };
      if (typeof s.volume === "number") this.volume = Math.min(1, Math.max(0, s.volume));
      this.muted = !!s.muted;
    } catch { /* máy không cho lưu thì dùng mặc định */ }
    document.addEventListener("visibilitychange", () => {
      if (!this.els) return;
      if (document.hidden) this.els.forEach(e => e.pause());
      else if (this.started && !this.muted && this.scene) void this.els[this.active]!.play().catch(() => {});
    });
  }
  save() { try { localStorage.setItem("lifeline-music", JSON.stringify({ volume: this.volume, muted: this.muted })); } catch { /* bỏ qua */ } this.listeners.forEach(f => f()); }
  target() { return this.muted ? 0 : this.volume * .55 * (this.ducked ? .35 : 1); }
  /** Chỉ gọi từ một tương tác thật của người chơi (luật autoplay). */
  unlock() {
    if (this.started) { if (!document.hidden && !this.muted && this.scene) void this.els?.[this.active]?.play().catch(() => {}); return; }
    const mk = () => { const a = new Audio(); a.loop = true; a.preload = "none"; a.volume = 0; return a; };
    this.els = [mk(), mk()];
    this.started = true;
    this.play(this.wanted);
  }
  held: { scene: MusicScene; until: number } | null = null;
  /** Giữ nhạc của một cảnh đang diễn ra (lễ cưới/tang, thân mật) — vòng
      nhạc nền theo tab không được giành lại ở lần render kế tiếp. */
  hold(scene: MusicScene, ms = 20 * 60_000) { this.held = { scene, until: Date.now() + ms }; this.play(scene, true); }
  release() { this.held = null; }
  play(scene: MusicScene, force = false) {
    if (!force && this.held && Date.now() < this.held.until && scene !== this.held.scene) return;
    if (this.held && Date.now() >= this.held.until) this.held = null;
    this.wanted = scene;
    if (!this.els || scene === this.scene) return;
    const t = MUSIC[scene]; // LicenseGate: ngoài manifest nguyên bản thì không phát
    if (!t) return;
    this.scene = scene;
    const from = this.els[this.active]!;
    this.active = 1 - this.active;
    const to = this.els[this.active]!;
    to.src = to.canPlayType('audio/ogg; codecs="vorbis"') ? t.ogg : t.mp3; // tải lười đúng cảnh này
    to.volume = 0;
    if (!this.muted && !document.hidden) void to.play().catch(() => {});
    this.crossfade(from, to);
    this.listeners.forEach(f => f());
  }
  crossfade(from: HTMLAudioElement, to: HTMLAudioElement) {
    cancelAnimationFrame(this.fade);
    const t0 = performance.now(), v0 = from.volume;
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - t0) / 1800));
      from.volume = Math.max(0, v0 * (1 - k));
      to.volume = Math.min(1, Math.max(0, this.target() * k));
      if (k < 1) this.fade = requestAnimationFrame(step);
      else { from.pause(); from.removeAttribute("src"); from.load(); }
    };
    this.fade = requestAnimationFrame(step);
  }
  apply() {
    if (!this.els) return;
    const el = this.els[this.active]!;
    cancelAnimationFrame(this.fade);
    const t0 = performance.now(), v0 = el.volume, v1 = this.target();
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - t0) / 450));
      el.volume = Math.max(0, Math.min(1, v0 + (v1 - v0) * k));
      if (k < 1) this.fade = requestAnimationFrame(step);
    };
    this.fade = requestAnimationFrame(step);
  }
  duck(on: boolean) { if (this.ducked !== on) { this.ducked = on; this.apply(); } }
  setVolume(v: number) { this.volume = Math.min(1, Math.max(0, v)); this.muted = this.volume === 0; this.apply(); this.save(); }
  toggle() {
    this.muted = !this.muted;
    if (!this.muted) { this.unlock(); if (this.scene) void this.els?.[this.active]?.play().catch(() => {}); }
    this.apply(); this.save();
  }
}
export const music = new MusicEngine();

/** Bối cảnh nhạc từ trạng thái game thật: tuổi, giờ, tab, sự kiện. */
export function sceneFor(x: { tab: string; age: number; hour: number; eventCat?: string; sick?: boolean; alive?: boolean }): MusicScene {
  if (x.alive === false) return "funeral";
  const cat = (x.eventCat ?? "").toLowerCase();
  if (/tang|mất mát|chia tay/.test(cat)) return "funeral";
  if (/cưới|hôn/.test(cat)) return "wedding";
  if (/hẹn hò|thân mật|gặp gỡ/.test(cat)) return "romance";
  if (/casino|mặt tối/.test(cat)) return "casino";
  if (/sức khỏe|bệnh/.test(cat) || x.sick) return "hospital";
  if (/lễ|tết|chu kỳ|đoàn viên/.test(cat)) return "festival";
  if (/tuổi thơ|trẻ thơ/.test(cat)) return "childhood";
  if (x.hour >= 22 || x.hour < 5) return x.tab === "choi" && x.age >= 18 ? "casino" : "night";
  switch (x.tab) {
    case "menu": return "menu";
    case "kynang": return x.age < 13 ? "childhood" : x.age < 18 ? "school" : "cafe";
    case "nghe": return x.age < 18 ? "school" : "office";
    case "quanhe": return x.age < 18 ? "family" : "romance";
    case "giapha": return "family";
    case "bando": case "thuyen": case "giayto": return "travel";
    case "shopping": case "bds": case "taisan": return "cafe";
    case "choi": return x.age < 13 ? "childhood" : x.age < 18 ? "school" : "travel";
    case "hoatdong": return x.age >= 18 ? "party" : "school";
    case "lichsu": case "dong-thoi-gian": return "night";
    default: return x.age < 6 ? "childhood" : x.age < 13 ? "family" : "home";
  }
}
