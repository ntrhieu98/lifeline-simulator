// Chi tiết sinh động: gym đúng thiết bị bấm tập được, cửa hàng điện máy /
// showroom xe với model 3D + thông số cụ thể, nhà dollhouse + floor plan.
// Dòng máy hư cấu tương đương (không logo thương hiệu), thông số theo chuẩn 2026.
import { useState, type ReactNode } from "react";
import { Bike, Car, Dumbbell, Home, Laptop, X } from "lucide-react";
import { CTX } from "@/components/Character3D";
import { LIVE } from "@/art/bg";
import { ART } from "@/art/art";
import { applyFx, clamp, countryOf, diffOf, ensureExtra, fxText, livingOf, log, moneyFmt, ri, salaryOf, type Game, type UpdateFn } from "@/game/engine";
// 3D TẮT CỨNG chờ chốt công nghệ: models3d/Three.js không còn được nạp.
// Các hàm dựng cũ thành mô tả 2D; RoomDef giữ nguyên để floor plan chạy tiếp.
export interface RoomDef { id: string; name: string; floor: number; x: number; z: number; w: number; d: number; kind: string }
const buildCar = (..._a: unknown[]) => "car"; const buildMotorbike = (..._a: unknown[]) => "bike";
const buildLaptop = (..._a: unknown[]) => "laptop"; const buildPhone = (..._a: unknown[]) => "phone";
const buildGym = (..._a: unknown[]) => "gym"; const buildDollhouse = (..._a: unknown[]) => "home";

export interface OwnedItem {
  id: string; catalogId: string; name: string; kind: string; year: number; price: number;
  color: string; condition: number; km?: number; battery?: number; plate?: string; upgrades: string[];
}
export interface HomeState { id: string; style: string; condition: number; boughtYear: number; rented: boolean; decor: string[] }

/* ---------- 2D painted thay viewer 3D (3D disable) ---------- */
export function Model3D({ label, height = 300 }: {
  build?: () => unknown; height?: number; dist?: number; targetY?: number; label: string; deps?: unknown[]; spin0?: number; pitch0?: number;
}) {
  const l = label.toLowerCase();
  const src = /gym|tập|rack|dumbbell/.test(l) ? LIVE["gym-training"]
    : /dollhouse|nhà|căn hộ|biệt thự|phòng/.test(l) ? CTX["apartment-living"]
    : /laptop|máy tính|notebook|pc /.test(l) ? CTX["home-office"]
    : /phone|điện thoại|iphone|galaxy|pixel/.test(l) ? CTX["tech-products"]
    : /xe máy|motor|scooter|honda|yamaha|vespa/.test(l) ? CTX["garage-vehicles"]
    : /ô tô|car|sedan|suv|tesla|bmw|vinfast/.test(l) ? CTX["garage-vehicles"]
    : ART["gift"] ?? CTX["shopping-mall"];
  return (
    <div className="relative overflow-hidden" style={{ height }} role="img" aria-label={label}>
      <img src={src} alt="" loading="lazy" className="bg-pan absolute inset-0 h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[26%] bg-gradient-to-t from-black/65 to-transparent" />
      <span className="absolute bottom-2.5 left-3 max-w-[86%] rounded-2xl bg-black/62 px-3 py-1.5 text-[11px] font-bold text-white/92">{label.replace("Model 3D ", "")} · tranh 2D (3D đang tắt chờ phát triển)</span>
    </div>
  );
}

function Sheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true">
      <div className="rise max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] pb-safe sm:max-w-2xl sm:rounded-3xl">
        <button type="button" aria-label="Đóng" onClick={onClose} className="float-right m-3 grid h-9 w-9 place-items-center rounded-full bg-white/8"><X size={17} /></button>
        {children}
      </div>
    </div>
  );
}
const Specs = ({ rows }: { rows: [string, string][] }) => (
  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px]">
    {rows.map(([k, v]) => <p key={k} className="min-w-0"><span className="block text-[10px] font-bold uppercase tracking-wide text-[var(--dim)]">{k}</span>{v}</p>)}
  </div>
);

/* ---------------- catalog vật phẩm ---------------- */
export interface CatalogItem {
  id: string; kind: "laptop" | "phone" | "car" | "motorbike"; name: string; year: number; price: number;
  color: string; colorName: string; tagline: string; specs: [string, string][]; perf: number; body?: string;
}
export const CATALOG: CatalogItem[] = [
  { id: "lap-air", kind: "laptop", name: "Aurora Air 14 (2026)", year: 2026, price: 1299, color: "#c8ccd4", colorName: "Bạc sao", perf: 78,
    tagline: "Mỏng 11,3 mm, im lặng tuyệt đối, pin cả ngày làm việc.",
    specs: [["CPU", "Aurora M5 · 10 nhân (4P+6E), 4,4 GHz"], ["GPU", "10 nhân tích hợp, ray tracing"], ["NPU / AI", "38 TOPS — chạy LLM 8B tại máy"], ["RAM", "24 GB hợp nhất LPDDR5X"], ["SSD", "1 TB NVMe Gen5 · 7.400 MB/s"], ["Màn hình", "14,2″ mini-LED 3024×1964 · 120 Hz · 1.600 nit"], ["Pin", "72 Wh · 18 giờ · sạc 96W USB-C"], ["Trọng lượng", "1,24 kg · nhôm tái chế"], ["Cổng", "3× Thunderbolt 5, HDMI 2.1, SDXC, MagSafe"], ["Hệ điều hành", "AuroraOS 15"], ["Hiệu năng", "Code/AI 86 · Game 62 · Nhiệt mát, không quạt"], ["Bảo hành", "2 năm, pin dưới 80% thay miễn phí"]] },
  { id: "lap-pro", kind: "laptop", name: "Vortex Pro 16 Studio (2026)", year: 2026, price: 2899, color: "#2c2e35", colorName: "Đen không gian", perf: 96,
    tagline: "Trạm làm việc di động cho AI, 3D và dựng phim 8K.",
    specs: [["CPU", "Vortex Ultra 9 285HX · 24 nhân, 5,5 GHz"], ["GPU", "RTX-class 5080M · 16 GB GDDR7 · 175W"], ["NPU / AI", "1824 TOPS GPU — train/fine-tune tại máy"], ["RAM", "64 GB DDR5-6400 (nâng cấp được)"], ["SSD", "4 TB NVMe Gen5 RAID · 12.000 MB/s"], ["Màn hình", "16″ OLED 3840×2400 · 240 Hz · 100% DCI-P3"], ["Pin", "99,9 Wh · 7 giờ · sạc 330W"], ["Trọng lượng", "2,6 kg · khung magie"], ["Cổng", "2× TB5, 3× USB-A, HDMI 2.1, LAN 2.5G, SD"], ["Hệ điều hành", "Windows 12 Pro / Linux"], ["Hiệu năng", "AI/3D 98 · Game 96 · Quạt 46 dB khi full tải"], ["Bảo hành", "3 năm tại nhà"]] },
  { id: "lap-student", kind: "laptop", name: "Nimbus 15 Học Sinh (2026)", year: 2026, price: 549, color: "#7a9ab8", colorName: "Xanh sương", perf: 52,
    tagline: "Đủ học, code và họp online 4 năm đại học.",
    specs: [["CPU", "Nimbus 5 7535U · 6 nhân"], ["GPU", "Tích hợp 8 nhân"], ["RAM", "16 GB DDR5 (1 khe trống)"], ["SSD", "512 GB NVMe Gen4"], ["Màn hình", "15,6″ IPS 1920×1200 · 90 Hz · 400 nit"], ["Pin", "57 Wh · 11 giờ"], ["Trọng lượng", "1,65 kg"], ["Cổng", "USB-C, 2× USB-A, HDMI, microSD"], ["Hiệu năng", "Học/code 68 · Game nhẹ 40"], ["Bảo hành", "2 năm"]] },
  { id: "phone-pro", kind: "phone", name: "Aurora Phone 18 Pro (2026)", year: 2026, price: 1099, color: "#4a4238", colorName: "Titan sa mạc", perf: 92,
    tagline: "Camera 48MP×3, titan, AI tại máy, quay 4K 120fps.",
    specs: [["Chip", "Aurora A20 Pro · 3nm"], ["RAM / bộ nhớ", "12 GB / 512 GB"], ["Màn hình", "6,9″ OLED 120 Hz · 3.000 nit"], ["Camera", "48+48+48MP · zoom quang 5x · LiDAR"], ["Pin", "5.100 mAh · sạc không dây 25W"], ["Khung", "Titan cấp 5 · IP68"], ["Kết nối", "5G, Wi-Fi 7, vệ tinh SOS"], ["Bảo hành", "2 năm + rơi vỡ 1 lần"]] },
  { id: "car-ev", kind: "car", body: "ev", name: "Voltia Model S3 Long Range (2026)", year: 2026, price: 46900, color: "#2a4a7a", colorName: "Xanh đại dương", perf: 90,
    tagline: "Sedan điện 602 km, tự lái cấp 3, sạc 10–80% trong 18 phút.",
    specs: [["Động cơ", "2 motor điện AWD · 498 mã lực"], ["Mô-men xoắn", "660 Nm · 0–100 km/h 4,2 giây"], ["Pin", "82 kWh LFP · 602 km WLTP"], ["Sạc", "DC 250 kW · AC 11 kW tại nhà"], ["Dẫn động", "AWD · hộp số 1 cấp"], ["Ghế / cốp", "5 ghế · 542 + 88 lít"], ["An toàn", "5 sao · 9 túi khí · ADAS cấp 3"], ["Màn hình", "15,4″ trung tâm + HUD"], ["Chi phí chạy", "~0,04 USD/km điện"], ["Bảo hành", "8 năm pin / 192.000 km"]] },
  { id: "car-suv", kind: "car", body: "suv", name: "Terra X7 Hybrid AWD (2026)", year: 2026, price: 38500, color: "#3d4a42", colorName: "Xanh rừng", perf: 76,
    tagline: "SUV 7 chỗ cho gia đình: rộng, tiết kiệm, đi mọi địa hình nhẹ.",
    specs: [["Động cơ", "2.5L hybrid · 243 mã lực"], ["Mô-men xoắn", "310 Nm · e-CVT"], ["Tiêu thụ", "5,4 lít/100 km"], ["Dẫn động", "AWD điện · gầm 210 mm"], ["Ghế / cốp", "7 ghế · 620–1.890 lít"], ["An toàn", "5 sao · phanh tự động · giữ làn"], ["Tiện nghi", "Điều hòa 3 vùng, ghế sưởi/thông gió, cửa sổ trời"], ["Kéo theo", "1.500 kg"], ["Bảo hành", "5 năm / 150.000 km"]] },
  { id: "car-sedan", kind: "car", body: "sedan", name: "Sakura Accordia 1.5 Turbo (2026)", year: 2026, price: 27400, color: "#8e2434", colorName: "Đỏ rượu", perf: 68,
    tagline: "Sedan hạng D bền bỉ, giữ giá, lái đầm đường dài.",
    specs: [["Động cơ", "1.5L turbo · 192 mã lực"], ["Hộp số", "CVT · dẫn động cầu trước"], ["Tiêu thụ", "6,8 lít/100 km"], ["Ghế / cốp", "5 ghế · 473 lít"], ["An toàn", "8 túi khí · cảnh báo điểm mù"], ["Màn hình", "12,3″ · CarPlay/Android Auto không dây"], ["Bảo dưỡng", "10.000 km/lần · rẻ"], ["Bảo hành", "5 năm"]] },
  { id: "car-sport", kind: "car", body: "sport", name: "Falco GT-R Coupe (2026)", year: 2026, price: 118000, color: "#e8a33d", colorName: "Vàng hoàng hôn", perf: 99,
    tagline: "V6 twin-turbo 565 mã lực. Lý trí nói không, tim nói có.",
    specs: [["Động cơ", "3.8L V6 twin-turbo · 565 mã lực"], ["Mô-men xoắn", "637 Nm · 0–100 trong 2,9 giây"], ["Hộp số", "Ly hợp kép 7 cấp · AWD"], ["Phanh", "Carbon-ceramic 410 mm"], ["Trọng lượng", "1.765 kg · carbon"], ["Tốc độ tối đa", "315 km/h (giới hạn điện tử)"], ["Chi phí", "Bảo hiểm + lốp: rất đau"], ["Bảo hành", "3 năm, trừ đường đua"]] },
  { id: "bike-scooter", kind: "motorbike", body: "scooter", name: "Sakura Vario 160 ABS (2026)", year: 2026, price: 2350, color: "#33506e", colorName: "Xanh nhám", perf: 64,
    tagline: "Xe ga quốc dân đô thị: cốp rộng, phanh ABS, 2,1 lít/100 km.",
    specs: [["Động cơ", "157 cc · 15,2 mã lực · eSP+"], ["Hộp số", "Vô cấp CVT"], ["Phanh", "Đĩa trước ABS · đĩa sau"], ["Bình xăng", "5,5 lít · ~260 km"], ["Cốp", "18 lít · cổng sạc USB"], ["Khóa", "Smart key · chống trộm"], ["Bảo dưỡng", "4.000 km/lần"], ["Bảo hành", "3 năm / 30.000 km"]] },
  { id: "bike-ev", kind: "motorbike", body: "ev", name: "Voltia eScoot S (2026)", year: 2026, price: 1890, color: "#2e7d6b", colorName: "Ngọc lục", perf: 60,
    tagline: "Xe máy điện đổi pin 10 giây, êm như lướt.",
    specs: [["Motor", "3.500W hub · 90 km/h"], ["Pin", "2× 1,8 kWh đổi tại trạm · 180 km"], ["Sạc nhà", "3,5 giờ"], ["Phanh", "Đĩa đôi · CBS · tái sinh"], ["Màn hình", "TFT 5″ · định vị · app"], ["Chi phí", "~1/6 xe xăng"], ["Bảo hành", "5 năm pin"]] },
  { id: "bike-sport", kind: "motorbike", body: "sport", name: "Falco ZX-650R (2026)", year: 2026, price: 9200, color: "#1c5a34", colorName: "Xanh đường đua", perf: 92,
    tagline: "Sportbike 649 cc 68 mã lực, quickshifter, traction control.",
    specs: [["Động cơ", "649 cc 2 xi-lanh · 68 mã lực"], ["Hộp số", "6 cấp · quickshifter 2 chiều"], ["Phanh", "Đĩa đôi 300 mm · ABS trong cua"], ["Điện tử", "TC 3 mức · 2 mode lái · TFT"], ["Trọng lượng", "193 kg ướt"], ["Bình xăng", "15 lít"], ["Bảo dưỡng", "6.000 km/lần · lốp thể thao"], ["Bảo hành", "2 năm"]] },
];
export const itemModel = (it: CatalogItem, plate = "51K-202.68") =>
  it.kind === "laptop" ? buildLaptop(it.color, it.id.includes("pro"))
  : it.kind === "phone" ? buildPhone(it.color)
  : it.kind === "car" ? buildCar(it.color, (it.body ?? "sedan") as "sedan", plate)
  : buildMotorbike(it.color, (it.body ?? "scooter") as "scooter", plate.replace("-", " "));

/* ---------------- gym ---------------- */
const EQUIPMENT = [
  { id: "squat", name: "Rack squat + barbell", muscle: "Đùi trước, mông, lưng dưới, core", unit: "kg", def: 80, max: 200, kcal: 9, risk: "Cao nếu cong lưng — dùng đai và thanh an toàn" },
  { id: "bench", name: "Ghế bench press", muscle: "Ngực, vai trước, tay sau", unit: "kg", def: 60, max: 160, kcal: 7, risk: "Trung bình — cần người đỡ tạ khi nặng" },
  { id: "dumbbell", name: "Dàn dumbbell 2,5–40 kg", muscle: "Toàn thân, cân bằng hai bên", unit: "kg/tay", def: 17.5, max: 40, kcal: 7, risk: "Thấp" },
  { id: "lat", name: "Máy cable · lat pulldown", muscle: "Lưng xô, tay trước", unit: "kg", def: 55, max: 120, kcal: 6, risk: "Thấp" },
  { id: "tread", name: "Treadmill màn hình 21″", muscle: "Tim mạch, chân", unit: "km/h", def: 10, max: 20, kcal: 13, risk: "Thấp–trung bình (gối)" },
  { id: "kettle", name: "Kettlebell 8–32 kg", muscle: "Hông, mông, grip, core", unit: "kg", def: 16, max: 32, kcal: 11, risk: "Trung bình — kỹ thuật swing" },
  { id: "yoga", name: "Thảm yoga + mobility", muscle: "Dẻo dai, thăng bằng, hơi thở", unit: "phút", def: 30, max: 90, kcal: 4, risk: "Rất thấp" },
];
function GymSheet({ game, update, onClose }: { game: Game; update: UpdateFn; onClose: () => void }) {
  const [eq, setEq] = useState(EQUIPMENT[0]!);
  const [load, setLoad] = useState(eq.def);
  const [reps, setReps] = useState(8);
  const [sets, setSets] = useState(4);
  const kcal = Math.round(eq.kcal * (eq.id === "tread" || eq.id === "yoga" ? load * 2.2 : sets * reps * (0.6 + load / eq.max)));
  const train = () => {
    const intensity = load / eq.max;
    update(g => {
      const injury = Math.random() < intensity * intensity * 0.22 + (g.stats.health < 40 ? 0.08 : 0);
      if (injury) {
        applyFx(g, { health: -9, stress: 8, happy: -6 });
        const msg = `Chấn thương nhẹ ở ${eq.name} với mức ${load} ${eq.unit}. Huấn luyện viên chườm đá, dặn nghỉ 2 tuần và giảm tạ — bài học về cái tôi.`;
        log(g, msg); return msg;
      }
      applyFx(g, { health: Math.round(4 + intensity * 7), looks: Math.round(2 + intensity * 5), stress: -9, happy: 7 });
      const msg = `${eq.name}: ${sets} hiệp × ${reps} reps ở ${load} ${eq.unit}, đốt khoảng ${kcal} kcal. ${eq.muscle} rã rời theo cách rất thỏa mãn.`;
      log(g, msg); return msg;
    }, { act: "gym-session", cost: 1 });
    onClose();
  };
  return (
    <Sheet onClose={onClose}>
      <Model3D label={`Phòng gym Iron House ${game.city} — rack squat, dàn dumbbell ghi kg, treadmill, máy cable, locker`}
        build={() => buildGym(game.city)} height={340} dist={8.2} targetY={1.25} spin0={0.12} pitch0={0.2} deps={[game.city]} />
      <div className="p-5">
        <h3 className="text-xl font-black">Iron House · {game.city}</h3>
        <p className="text-sm text-[var(--dim)]">Sàn cao su, gương cả tường, rack squat, bench, dumbbell 2,5–40 kg, cable/lat, 3 treadmill, kettlebell, thảm yoga, locker và bảng lịch lớp. Kéo để đi quanh phòng.</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {EQUIPMENT.map(e => (
            <button key={e.id} type="button" aria-pressed={eq.id === e.id} onClick={() => { setEq(e); setLoad(e.def); }}
              className={`min-h-10 rounded-full px-3 text-xs font-bold ${eq.id === e.id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8"}`}>{e.name}</button>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-white/5 p-4">
          <b>{eq.name}</b>
          <p className="text-[13px] text-[var(--dim)]">Nhóm cơ: {eq.muscle}. Nguy cơ: {eq.risk}.</p>
          {([["Mức tập", load, setLoad, 2.5, eq.max, eq.unit], ["Hiệp", sets, setSets, 1, 8, "hiệp"], ["Reps / hiệp", reps, setReps, 1, 30, "reps"]] as [string, number, (n: number) => void, number, number, string][]).map(([l, v, set, min, max, u]) => (
            <label key={l} className="mt-3 flex items-center gap-3 text-sm">
              <span className="w-24 shrink-0 text-xs text-[var(--dim)]">{l}</span>
              <input aria-label={l} type="range" min={min} max={max} step={l === "Mức tập" ? 2.5 : 1} value={v}
                onChange={e => set(+e.target.value)} className="min-w-0 flex-1" />
              <b className="num w-20 text-right">{v} {u}</b>
            </label>
          ))}
          <p className="pt-2 text-sm">Đốt khoảng <b className="text-[var(--accent)]">{kcal} kcal</b> · cường độ {Math.round(load / eq.max * 100)}% mức tối đa của máy</p>
        </div>
        <button type="button" disabled={game.actionsLeft <= 0} onClick={train}
          className="mt-4 min-h-14 w-full rounded-2xl bg-[var(--accent)] font-bold text-[var(--on-accent)] disabled:opacity-40">
          Tập buổi này (1 lượt)
        </button>
      </div>
    </Sheet>
  );
}

/* ---------------- cửa hàng / showroom ---------------- */
function ShopSheet({ game, update, setNotice, kinds, title, onClose }: {
  game: Game; update: UpdateFn; setNotice: (s: string) => void; kinds: string[]; title: string; onClose: () => void;
}) {
  const items = CATALOG.filter(i => kinds.includes(i.kind));
  const [sel, setSel] = useState(items[0]!);
  const [compare, setCompare] = useState<CatalogItem | null>(null);
  const c = countryOf(game.country);
  const price = Math.round(sel.price * (0.82 + c.cost * 0.3));
  const owned = (game.inventory ?? []).filter(i => kinds.includes(i.kind));
  const buy = (installment: boolean) => {
    const upfront = installment ? Math.round(price * 0.25) : price;
    if (game.money < upfront) { setNotice(`Cần ${moneyFmt(upfront, c)}${installment ? " trả trước" : ""} — chưa đủ.`); return; }
    update(g => {
      ensureExtra(g);
      g.inventory ??= [];
      const plate = sel.kind === "car" || sel.kind === "motorbike"
        ? `${ri(11, 99)}${"ABCDEFGHKM"[ri(0, 9)]}-${ri(100, 999)}.${ri(10, 99)}` : undefined;
      g.inventory.push({
        id: `${sel.id}-${Date.now()}`, catalogId: sel.id, name: sel.name, kind: sel.kind, year: g.year,
        price, color: sel.color, condition: 100, km: 0, battery: 100, plate, upgrades: [],
      });
      if (!g.assets.includes(sel.name)) g.assets.push(sel.name);
      applyFx(g, { money: -upfront, happy: 10, fame: sel.price > 20000 ? 5 : 1, stress: installment ? 4 : -2 });
      const msg = `Bạn ${installment ? "trả góp" : "mua"} ${sel.name} màu ${sel.colorName} với giá ${moneyFmt(price, c)}${plate ? `, biển số ${plate}` : ""}. ${sel.tagline}`;
      log(g, msg, "year"); return msg;
    }, { act: "item-buy", cost: 1 });
    onClose();
  };
  return (
    <Sheet onClose={onClose}>
      <Model3D key={sel.id} label={`Model 3D ${sel.name}`} build={() => itemModel(sel)}
        height={320} dist={sel.kind === "car" ? 4.6 : sel.kind === "motorbike" ? 3.2 : 2.6}
        targetY={sel.kind === "car" ? 0.42 : 0.5} deps={[sel.id]} />
      <div className="p-5">
        <p className="text-xs font-black uppercase tracking-wider text-[var(--dim)]">{title} · {game.city}</p>
        <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 py-2.5">
          {items.map(i => (
            <button key={i.id} type="button" aria-pressed={sel.id === i.id} onClick={() => setSel(i)}
              className={`min-h-11 shrink-0 rounded-full px-3.5 text-xs font-bold ${sel.id === i.id ? "bg-white text-black" : "bg-white/8"}`}>{i.name}</button>
          ))}
        </div>
        <h3 className="text-2xl font-black">{sel.name}</h3>
        <p className="text-sm text-[var(--dim)]">{sel.tagline} Màu {sel.colorName}.</p>
        <p className="num py-2 text-xl font-black text-[var(--accent)]">{moneyFmt(price, c)}
          <span className="pl-2 text-xs font-semibold text-[var(--dim)]">giá tại {c.name} · trả góp từ {moneyFmt(Math.round(price * 0.25), c)} + {moneyFmt(Math.round(price * 0.8 / 36), c)}/tháng ×36</span></p>
        <Specs rows={sel.specs} />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {items.filter(i => i.id !== sel.id).map(i => (
            <button key={i.id} type="button" onClick={() => setCompare(compare?.id === i.id ? null : i)} aria-pressed={compare?.id === i.id}
              className={`min-h-9 rounded-full px-3 text-[11px] font-bold ${compare?.id === i.id ? "bg-[var(--teal)] text-black" : "bg-white/8"}`}>So với {i.name.split(" (")[0]}</button>
          ))}
        </div>
        {compare && (
          <div className="mt-3 rounded-2xl bg-white/5 p-3.5">
            <b className="text-sm">{sel.name} vs {compare.name}</b>
            <p className="pt-1 text-[13px] text-[var(--dim)]">
              Hiệu năng {sel.perf} vs {compare.perf} · Giá {moneyFmt(price, c)} vs {moneyFmt(Math.round(compare.price * (0.82 + c.cost * 0.3)), c)} · {compare.tagline}
            </p>
            <div className="pt-2"><Specs rows={compare.specs.slice(0, 6)} /></div>
          </div>
        )}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" disabled={game.actionsLeft <= 0 || game.age < 16} onClick={() => buy(false)}
            className="min-h-13 rounded-2xl bg-[var(--accent)] px-3 font-bold text-[var(--on-accent)] disabled:opacity-40">Mua đứt</button>
          <button type="button" disabled={game.actionsLeft <= 0 || game.age < 18} onClick={() => buy(true)}
            className="min-h-13 rounded-2xl bg-white px-3 font-bold text-black disabled:opacity-40">Trả góp 36 tháng</button>
        </div>
        {!!owned.length && (
          <div className="mt-5">
            <h4 className="font-black">Đang sở hữu</h4>
            {owned.map(o => {
              const ageY = game.year - o.year;
              const value = Math.round(o.price * Math.pow(o.kind === "car" ? 0.88 : 0.78, ageY) * (o.condition / 100));
              return (
                <div key={o.id} className="mt-2 rounded-2xl border border-[var(--border)] bg-white/[.03] p-3.5 text-sm">
                  <b>{o.name}</b>
                  <p className="text-xs text-[var(--dim)]">
                    Mua {o.year} · tình trạng {o.condition}%{o.plate ? ` · biển ${o.plate} · ${(o.km ?? 0).toLocaleString("vi-VN")} km · đăng kiểm ${game.year + 1}` : ` · pin ${o.battery}%`}
                    {" "}· giá trị nay {moneyFmt(value, c)}{o.upgrades.length ? ` · ${o.upgrades.join(", ")}` : ""}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button type="button" onClick={() => update(g => {
                      const it = g.inventory!.find(x => x.id === o.id)!;
                      const cost = o.kind === "car" ? 650 : o.kind === "motorbike" ? 140 : 180;
                      if (g.money < cost) return "Chưa đủ tiền bảo dưỡng.";
                      it.condition = clamp(it.condition + 22); if (it.battery !== undefined) it.battery = clamp(it.battery + 6);
                      applyFx(g, { money: -cost, stress: -3 });
                      return `Bảo dưỡng ${o.name} xong: tình trạng ${it.condition}%.`;
                    }, { act: "item-maintain", cost: 1 })} className="min-h-9 rounded-full bg-white/8 px-3 text-[11px] font-bold">Bảo dưỡng</button>
                    {(o.kind === "laptop" ? ["RAM 64 GB", "SSD 4 TB", "Pin mới"] : o.kind === "car" ? ["Mâm thể thao", "Phim cách nhiệt", "Độ pô"] : o.kind === "motorbike" ? ["Phuộc sau", "Đèn trợ sáng"] : ["Ốp titan"]).map(u => (
                      <button key={u} type="button" disabled={o.upgrades.includes(u)} onClick={() => update(g => {
                        const it = g.inventory!.find(x => x.id === o.id)!;
                        const cost = o.kind === "car" ? 1800 : 320;
                        if (g.money < cost) return "Chưa đủ tiền nâng cấp.";
                        it.upgrades.push(u); applyFx(g, { money: -cost, happy: 5 });
                        return `${o.name} được nâng cấp: ${u}.`;
                      }, { act: "item-upgrade", cost: 1 })} className="min-h-9 rounded-full bg-white/8 px-3 text-[11px] font-bold disabled:opacity-35">+ {u}</button>
                    ))}
                    <button type="button" onClick={() => update(g => {
                      g.inventory = g.inventory!.filter(x => x.id !== o.id);
                      g.assets = g.assets.filter(a => a !== o.name);
                      applyFx(g, { moneyExact: value });
                      const msg = `Bán ${o.name} được ${moneyFmt(value, c)} sau ${ageY} năm khấu hao.`;
                      log(g, msg); return msg;
                    }, { act: "item-sell", cost: 1 })} className="min-h-9 rounded-full bg-[var(--coral)]/20 px-3 text-[11px] font-bold">Bán {moneyFmt(value, c)}</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Sheet>
  );
}

/* ---------------- nhà ở ---------------- */
interface HomeDef {
  id: string; name: string; floors: number; area: number; land: number; beds: number; baths: number;
  price: number; rent: number; year: number; facing: string; desc: string; rooms: RoomDef[];
}
const R = (id: string, name: string, floor: number, x: number, z: number, w: number, d: number, kind: string): RoomDef =>
  ({ id, name, floor, x, z, w, d, kind });
export const HOMES: HomeDef[] = [
  { id: "tro", name: "Phòng trọ / studio", floors: 1, area: 28, land: 0, beds: 1, baths: 1, price: 0, rent: 320, year: 2016, facing: "Đông",
    desc: "Một phòng gác lửng gần trường và chỗ làm. Chật, nóng, nhưng là tự do đầu tiên.",
    rooms: [R("all", "Phòng đa năng", 0, -3.6, -2.3, 4.6, 4.6, "bedroom"), R("kitchen", "Bếp nhỏ", 0, 1.0, -2.3, 2.6, 2.2, "kitchen"), R("bath", "Vệ sinh", 0, 1.0, -0.1, 2.6, 2.4, "bath")] },
  { id: "canho", name: "Căn hộ 2 phòng ngủ", floors: 1, area: 74, land: 0, beds: 2, baths: 2, price: 165000, rent: 850, year: 2022, facing: "Đông Nam",
    desc: "Tầng 18, ban công nhìn thành phố, hồ bơi và gym dưới nhà.",
    rooms: [R("living", "Phòng khách", 0, -3.6, -2.3, 2.9, 4.6, "living"), R("kitchen", "Bếp + ăn", 0, -0.7, -2.3, 2.0, 2.3, "kitchen"),
      R("office", "Làm việc", 0, -0.7, 0, 2.0, 2.3, "office"), R("bed", "Ngủ chính", 0, 1.3, -2.3, 2.3, 2.4, "bedroom"), R("bath", "Phòng tắm", 0, 1.3, 0.1, 2.3, 2.2, "bath")] },
  { id: "nhapho", name: "Nhà phố 3 tầng", floors: 3, area: 196, land: 68, beds: 4, baths: 4, price: 420000, rent: 1600, year: 2020, facing: "Nam",
    desc: "Mặt tiền 5 m, garage tầng trệt, sân thượng, phòng thờ và phòng trẻ em.",
    rooms: [
      R("living", "Phòng khách + garage", 0, -3.6, -2.3, 3.6, 4.6, "living"), R("kitchen", "Bếp + ăn", 0, 0, -2.3, 3.6, 2.6, "kitchen"), R("bath0", "Vệ sinh khách", 0, 0, 0.3, 3.6, 2.0, "bath"),
      R("bed", "Ngủ chính", 1, -3.6, -2.3, 3.4, 4.6, "bedroom"), R("kids", "Phòng trẻ em", 1, -0.2, -2.3, 2.2, 4.6, "kids"), R("bath1", "Phòng tắm", 1, 2.0, -2.3, 1.6, 4.6, "bath"),
      R("office", "Làm việc / stream", 2, -3.6, -2.3, 2.8, 4.6, "office"), R("altar", "Phòng thờ + thiền", 2, -0.8, -2.3, 2.2, 4.6, "altar"), R("laundry", "Giặt phơi + kho", 2, 1.4, -2.3, 2.2, 4.6, "laundry"),
    ] },
  { id: "bietthu", name: "Biệt thự vườn + hồ bơi", floors: 2, area: 420, land: 510, beds: 5, baths: 6, price: 1450000, rent: 5200, year: 2024, facing: "Đông Nam",
    desc: "Vườn, hồ bơi, rạp phim, gym tại nhà và phòng khách trần cao 6 m.",
    rooms: [
      R("living", "Phòng khách trần cao", 0, -3.6, -2.3, 3.2, 4.6, "living"), R("kitchen", "Bếp đảo + ăn 10 người", 0, -0.4, -2.3, 2.2, 4.6, "kitchen"), R("gym", "Gym tại nhà", 0, 1.8, -2.3, 1.8, 4.6, "gym"),
      R("bed", "Suite chính", 1, -3.6, -2.3, 3.0, 4.6, "bedroom"), R("kids", "Phòng trẻ em", 1, -0.6, -2.3, 2.0, 4.6, "kids"),
      R("office", "Thư viện / làm việc", 1, 1.4, -2.3, 1.2, 2.3, "office"), R("bath", "Spa tắm", 1, 1.4, 0, 2.2, 2.3, "bath"),
    ] },
];
const STYLES: Record<string, { name: string; wall: string; floor: string; accent: string }> = {
  modern: { name: "Hiện đại", wall: "#d8d2c6", floor: "#9a7a5c", accent: "#33506e" },
  minimal: { name: "Tối giản", wall: "#ece8e0", floor: "#c4b096", accent: "#8a8d94" },
  nordic: { name: "Bắc Âu", wall: "#f0ece2", floor: "#d0b898", accent: "#7a9a8e" },
  japan: { name: "Nhật Bản", wall: "#e6dcc8", floor: "#b08a62", accent: "#4a4238" },
  indochine: { name: "Đông Dương", wall: "#e2d4b8", floor: "#7a5a3e", accent: "#2e5a50" },
  classic: { name: "Tân cổ điển", wall: "#dccfb8", floor: "#6e4f34", accent: "#7a2430" },
  xianxia: { name: "Tiên hiệp", wall: "#d4d8dc", floor: "#5e6a72", accent: "#31506e" },
};
function HomeSheet({ game, update, setNotice, onClose }: { game: Game; update: UpdateFn; setNotice: (s: string) => void; onClose: () => void }) {
  const c = countryOf(game.country);
  const current = game.home ?? { id: game.age < 18 ? "nhapho" : "tro", style: "modern", condition: 86, boughtYear: game.year, rented: true, decor: [] };
  const [selId, setSelId] = useState(current.id);
  const [floor, setFloor] = useState(0);
  const [style, setStyle] = useState(current.style);
  const [roomId, setRoomId] = useState("");
  const [plan, setPlan] = useState(false);
  const home = HOMES.find(h => h.id === selId) ?? HOMES[0]!;
  const factor = 0.35 + c.cost * 0.95;
  const price = Math.round(home.price * factor), rent = Math.round(home.rent * factor);
  const room = home.rooms.find(r => r.id === roomId && r.floor === floor) ?? home.rooms.find(r => r.floor === floor);
  const hasBaby = (game.familyTree?.people ?? []).some(p => p.parents.includes(game.familyTree!.selfId) && game.year - p.birthYear < 4) || game.age < 4;
  const ROOM_ITEMS: Record<string, [string, string][]> = {
    living: [["Sofa 3 chỗ + gối", "Ngồi xem phim, tiếp khách"], ["TV OLED 65″ 4K 144Hz", "Phim, bóng đá, game"], ["Bàn trà gỗ óc chó", "Trà và sách đang đọc dở"], ["Cây trầu bà", "Lọc không khí, tưới 2 lần/tuần"]],
    kitchen: [["Bếp từ 4 vùng + hút mùi", "Nấu bữa cơm nhà"], ["Tủ lạnh 610L inverter", "Đồ ăn cả tuần"], ["Bàn ăn + 4 ghế", "Bữa tối gia đình"], ["Máy pha cà phê", "Espresso mỗi sáng"]],
    bedroom: [["Giường king + đệm lò xo túi", "Ngủ 8 tiếng tử tế"], ["Tủ quần áo 3 cánh", "Toàn bộ tủ đồ của bạn"], ["Đèn ngủ ấm", "Đọc sách trước khi ngủ"]],
    kids: [["Giường trẻ em", "Chăn gối và thú bông"], [hasBaby ? "Nôi em bé" : "Bàn học nhỏ", hasBaby ? "Chăm con, ru ngủ" : "Bài tập và vẽ"], ["Khối đồ chơi gỗ", "Chơi cùng con"]],
    office: [["Bàn làm việc + laptop", "Deep work, code, AI"], ["Màn hình 27″ 4K", "Màn hình thứ hai"], ["Ghế công thái học", "Lưng cảm ơn bạn"], ["Kệ sách", "Sách nghề và tiểu thuyết"]],
    bath: [["Bồn tắm", "Ngâm mình cuối tuần"], ["Sen tắm mưa", "Tắm nhanh mỗi sáng"], ["Gương tròn đèn LED", "Chỉnh trang trước khi ra cửa"]],
    gym: [["Thảm tập", "Yoga tại nhà"], ["Kettlebell 8–16 kg", "Tập sức mạnh"], ["Ghế bench gập", "Ngực và tay"]],
    altar: [["Bàn thờ gia tiên", "Thắp hương ngày giỗ, Tết"], ["Đệm thiền", "Ngồi yên 15 phút"]],
    laundry: [["Máy giặt 10 kg inverter", "Giặt phơi"], ["Kho đồ", "Vali, đồ mùa đông, kỷ niệm"]],
  };
  const act = (label: string) => update(g => {
    const fx: Record<string, number> = /Ngủ|Ngâm|thiền|yên/.test(label) ? { health: 5, stress: -12, happy: 5 }
      : /laptop|Deep|code/.test(label) ? { smart: 5, stress: 3 }
      : /Nấu|cơm|Espresso/.test(label) ? { happy: 7, health: 3 }
      : /Tập|Yoga|sức/.test(label) ? { health: 7, looks: 3, stress: -7 }
      : /con|Chơi/.test(label) ? { happy: 10, social: 5 }
      : { happy: 6, stress: -6 };
    applyFx(g, fx);
    const msg = `Ở ${room?.name ?? "nhà"}: ${label}. Nhà không chỉ là chỗ ở — nó là nơi đời sống thật diễn ra.`;
    log(g, msg); return msg;
  }, { act: "home-activity", cost: 1 });
  const moveIn = (rented: boolean) => {
    const upfront = rented ? rent * 3 : Math.round(price * 0.3);
    if (!rented && !price) { setNotice("Phòng trọ chỉ cho thuê."); return; }
    if (game.money < upfront) { setNotice(`Cần ${moneyFmt(upfront, c)} ${rented ? "(cọc 2 tháng + tháng đầu)" : "trả trước 30%, còn lại vay thế chấp"}.`); return; }
    update(g => {
      g.home = { id: home.id, style, condition: 94, boughtYear: g.year, rented, decor: [] };
      applyFx(g, { money: -upfront, happy: 14, stress: rented ? 4 : 9, fame: home.id === "bietthu" ? 8 : 2 });
      if (!rented && !g.assets.includes(home.name)) g.assets.push(home.name);
      const msg = rented
        ? `Bạn thuê ${home.name} ở ${g.city}: ${home.area} m², ${home.floors} tầng, ${home.beds} phòng ngủ, ${moneyFmt(rent, c)}/tháng.`
        : `Bạn mua ${home.name} ở ${g.city} với giá ${moneyFmt(price, c)} (vay thế chấp 70% trong 20 năm). ${home.area} m² sàn, ${home.floors} tầng, hướng ${home.facing}. Ngày nhận chìa khóa, cả nhà đến xem.`;
      log(g, msg, "year"); return msg;
    }, { act: "home-move", cost: 1 });
    onClose();
  };
  return (
    <Sheet onClose={onClose}>
      {plan ? (
        <div className="bg-[#141926] p-4" style={{ height: 340 }}>
          <svg viewBox="-3.9 -2.7 7.8 5.4" className="h-full w-full" role="img" aria-label={`Sơ đồ mặt bằng tầng ${floor + 1}`}>
            {home.rooms.filter(r => r.floor === floor).map(r => (
              <g key={r.id} onClick={() => setRoomId(r.id)} className="cursor-pointer">
                <rect x={r.x} y={r.z} width={r.w} height={r.d} rx={0.06}
                  fill={room?.id === r.id ? "rgba(232,163,61,.35)" : "rgba(255,255,255,.07)"} stroke="#c8a24a" strokeWidth={0.035} />
                <text x={r.x + r.w / 2} y={r.z + r.d / 2} textAnchor="middle" fill="#f2ede4" fontSize={0.24} fontWeight={700}>{r.name}</text>
                <text x={r.x + r.w / 2} y={r.z + r.d / 2 + 0.32} textAnchor="middle" fill="#9aa3b8" fontSize={0.18}>
                  {Math.round(home.area * (r.w * r.d) / (7.2 * 4.6) / home.floors * home.floors / home.floors)} m²
                </text>
              </g>
            ))}
          </svg>
        </div>
      ) : (
        <Model3D label={`${home.name} dollhouse cắt tường tầng ${floor + 1} — nội thất từng phòng`}
          build={() => buildDollhouse(home.rooms, home.floors, STYLES[style]!, floor, hasBaby)}
          height={340} dist={9.5} targetY={floor * 1.2 + 0.7} deps={[selId, floor, style, hasBaby]} />
      )}
      <div className="p-5">
        <div className="flex flex-wrap gap-1.5">
          {HOMES.map(h => (
            <button key={h.id} type="button" aria-pressed={selId === h.id} onClick={() => { setSelId(h.id); setFloor(0); setRoomId(""); }}
              className={`min-h-10 rounded-full px-3 text-xs font-bold ${selId === h.id ? "bg-white text-black" : "bg-white/8"}`}>
              {h.name}{current.id === h.id ? " · đang ở" : ""}
            </button>
          ))}
        </div>
        <h3 className="pt-3 text-2xl font-black">{home.name}</h3>
        <p className="text-sm text-[var(--dim)]">{home.desc} Tại {game.city}, {c.name}.</p>
        {current.id === home.id && <p className="mt-2 rounded-xl bg-white/5 px-3 py-2 text-[13px] italic text-[#d3d9e8]">
          {game.stats.stress > 65 ? "Phòng bừa hơn mọi khi: quần áo trên ghế, ly cà phê cũ — căn nhà đang ghi lại tháng khó của bạn. "
            : game.stats.stress < 35 ? "Nhà gọn và sáng, có hoa tươi trên bàn. " : ""}
          {(game.trophies?.length ?? 0) > 0 ? `Kệ cúp: ${game.trophies!.join(", ")}. ` : ""}
          {hasBaby ? "Đồ chơi và nôi em bé chiếm góc ấm nhất nhà. " : ""}
          {(game.memories?.length ?? 0) > 0 ? `Trên tường là những tấm ảnh của ${game.memories!.length} ký ức đã thành chuyện đời.` : "Tường còn trống — câu chuyện đang được viết."}
        </p>}
        <div className="pt-3">
          <Specs rows={[
            ["Diện tích sàn", `${home.area} m²${home.land ? ` · đất ${home.land} m²` : ""}`],
            ["Tầng / phòng", `${home.floors} tầng · ${home.beds} ngủ · ${home.baths} tắm`],
            ["Hướng / năm xây", `${home.facing} · ${home.year}`],
            ["Tình trạng", `${current.id === home.id ? current.condition : 92}%`],
            ["Giá mua", price ? moneyFmt(price, c) : "Chỉ cho thuê"],
            ["Thuê", `${moneyFmt(rent, c)}/tháng`],
            ["Phí quản lý + điện nước", `${moneyFmt(Math.round(rent * 0.22 + 60), c)}/tháng`],
            ["Vay thế chấp", price ? `70% · 20 năm · ~${moneyFmt(Math.round(price * 0.7 / 180), c)}/tháng` : "—"],
          ]} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {Array.from({ length: home.floors }, (_, f) => (
            <button key={f} type="button" aria-pressed={floor === f} onClick={() => { setFloor(f); setRoomId(""); }}
              className={`min-h-10 rounded-full px-3.5 text-xs font-bold ${floor === f ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8"}`}>Tầng {f + 1}</button>
          ))}
          <button type="button" aria-pressed={plan} onClick={() => setPlan(v => !v)}
            className={`min-h-10 rounded-full px-3.5 text-xs font-bold ${plan ? "bg-[var(--teal)] text-black" : "bg-white/8"}`}>{plan ? "Xem nhà cắt tường" : "Sơ đồ mặt bằng 2D"}</button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {home.rooms.filter(r => r.floor === floor).map(r => (
            <button key={r.id} type="button" aria-pressed={room?.id === r.id} onClick={() => setRoomId(r.id)}
              className={`min-h-9 rounded-full px-3 text-[11px] font-bold ${room?.id === r.id ? "bg-white text-black" : "bg-white/8"}`}>{r.name}</button>
          ))}
        </div>
        {room && (
          <div className="mt-3 rounded-2xl bg-white/5 p-3.5">
            <b className="text-sm">{room.name} — trong phòng có:</b>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {(ROOM_ITEMS[room.kind] ?? ROOM_ITEMS.laundry!).map(([t, d]) => (
                <button key={t} type="button" disabled={game.actionsLeft <= 0 || current.id !== home.id} onClick={() => { act(`${t} — ${d.toLowerCase()}`); onClose(); }}
                  className="rounded-xl bg-white/[.05] px-3 py-2.5 text-left text-[13px] disabled:opacity-55">
                  <b className="block">{t}</b><span className="text-xs text-[var(--dim)]">{d}{current.id === home.id ? " · bấm để dùng (1 lượt)" : ""}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[var(--dim)]">Phong cách trang trí</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {Object.entries(STYLES).map(([id, s]) => (
            <button key={id} type="button" aria-pressed={style === id} onClick={() => {
              setStyle(id);
              if (current.id === home.id) update(g => { g.home = { ...current, style: id }; }, { silent: true });
            }} className={`flex min-h-10 items-center gap-2 rounded-full px-3 text-xs font-bold ${style === id ? "bg-white text-black" : "bg-white/8"}`}>
              <span className="flex"><i className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ background: s.wall }} /><i className="-ml-1 h-3.5 w-3.5 rounded-full border border-black/20" style={{ background: s.accent }} /></span>
              {s.name}
            </button>
          ))}
        </div>
        {current.id !== home.id ? (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" disabled={game.age < 18 || game.actionsLeft <= 0} onClick={() => moveIn(true)}
              className="min-h-13 rounded-2xl bg-white px-3 font-bold text-black disabled:opacity-40">Thuê {moneyFmt(rent, c)}/tháng</button>
            <button type="button" disabled={game.age < 18 || game.actionsLeft <= 0 || !price} onClick={() => moveIn(false)}
              className="min-h-13 rounded-2xl bg-[var(--accent)] px-3 font-bold text-[var(--on-accent)] disabled:opacity-40">Mua · vay 70%</button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-3 gap-2">
            <button type="button" onClick={() => update(g => {
              const cost = Math.round(400 * factor + home.area * 4);
              if (g.money < cost) return "Chưa đủ tiền sửa chữa.";
              g.home = { ...current, condition: clamp(current.condition + 18) };
              applyFx(g, { money: -cost, happy: 6 });
              return `Sửa chữa, sơn lại, chống thấm — nhà về tình trạng ${g.home.condition}%.`;
            }, { act: "home-repair", cost: 1 })} className="min-h-11 rounded-xl bg-white/8 text-xs font-bold">Sửa chữa</button>
            <button type="button" onClick={() => update(g => {
              const cost = Math.round(2500 * factor);
              if (g.money < cost) return "Chưa đủ tiền nâng cấp nội thất.";
              g.home = { ...current, decor: [...current.decor, `Nội thất mới ${g.year}`], condition: clamp(current.condition + 8) };
              applyFx(g, { money: -cost, happy: 9, fame: 2 });
              return "Nội thất mới theo phong cách bạn chọn. Nhà trông như tạp chí — ít nhất tuần đầu.";
            }, { act: "home-decor", cost: 1 })} className="min-h-11 rounded-xl bg-white/8 text-xs font-bold">Nâng cấp nội thất</button>
            <button type="button" disabled={current.rented} onClick={() => update(g => {
              const value = Math.round(price * Math.pow(1.045, g.year - current.boughtYear) * (current.condition / 100));
              g.home = { id: "tro", style: current.style, condition: 85, boughtYear: g.year, rented: true, decor: [] };
              g.assets = g.assets.filter(a => a !== home.name);
              applyFx(g, { moneyExact: Math.round(value * 0.55), happy: -4, stress: 8 });
              const msg = `Bán ${home.name} được ${moneyFmt(value, c)} (sau khi trả phần vay còn lại, bạn cầm về ${moneyFmt(Math.round(value * 0.55), c)}).`;
              log(g, msg, "year"); return msg;
            }, { act: "home-sell", cost: 1 })} className="min-h-11 rounded-xl bg-[var(--coral)]/20 text-xs font-bold disabled:opacity-35">Bán nhà</button>
          </div>
        )}
      </div>
    </Sheet>
  );
}

/* ---------------- lối vào trong tab Khám phá ---------------- */
export function DetailPlaces({ game, update, setNotice }: { game: Game; update: UpdateFn; setNotice: (s: string) => void }) {
  const [open, setOpen] = useState<"gym" | "tech" | "cars" | "bikes" | "home" | null>(null);
  const cards = [
    ["gym", Dumbbell, "Phòng gym thật", "Rack, dumbbell ghi kg, treadmill — bấm máy để tập", game.age >= 12],
    ["home", Home, "Nhà của tôi", "Nhà vẽ painted, sơ đồ phòng, từng phòng, trang trí", true],
    ["tech", Laptop, "Cửa hàng điện máy", "Laptop/điện thoại: hình painted + thông số đầy đủ", game.age >= 12],
    ["cars", Car, "Showroom ô tô", "EV, SUV, sedan, coupe — lái thử trong đầu, mua thật", game.age >= 16],
    ["bikes", Bike, "Showroom xe máy", "Xe ga, xe điện, sportbike + biển số của bạn", game.age >= 16],
  ] as const;
  return (
    <div className="px-4 pt-5">
      <h2 className="font-black">Địa điểm chi tiết</h2>
      <p className="pb-2.5 text-sm text-[var(--dim)]">Không gian và vật phẩm thật: xoay model, đọc thông số, bấm để dùng.</p>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
        {cards.filter(c => c[4]).map(([id, Icon, t, d]) => (
          <button key={id} type="button" onClick={() => setOpen(id)}
            className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-left transition active:scale-[.98]">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--teal)]/15 text-[var(--teal)]"><Icon size={19} /></span>
            <b className="mt-2 block text-sm leading-tight">{t}</b>
            <span className="text-xs text-[var(--dim)]">{d}</span>
          </button>
        ))}
      </div>
      {open === "gym" && <GymSheet game={game} update={update} onClose={() => setOpen(null)} />}
      {open === "home" && <HomeSheet game={game} update={update} setNotice={setNotice} onClose={() => setOpen(null)} />}
      {open === "tech" && <ShopSheet game={game} update={update} setNotice={setNotice} kinds={["laptop", "phone"]} title="Cửa hàng điện máy" onClose={() => setOpen(null)} />}
      {open === "cars" && <ShopSheet game={game} update={update} setNotice={setNotice} kinds={["car"]} title="Showroom ô tô" onClose={() => setOpen(null)} />}
      {open === "bikes" && <ShopSheet game={game} update={update} setNotice={setNotice} kinds={["motorbike"]} title="Showroom xe máy" onClose={() => setOpen(null)} />}
    </div>
  );
}

export type DetailKind = "gym" | "tech" | "cars" | "bikes" | "home";
/** Sheet chi tiết mở trực tiếp từ shell Khám phá (shell vẽ trước, chunk này tải sau). */
export function DetailSheet({ kind, game, update, setNotice, onClose }: {
  kind: DetailKind; game: Game; update: UpdateFn; setNotice: (s: string) => void; onClose: () => void;
}) {
  if (kind === "gym") return <GymSheet game={game} update={update} onClose={onClose} />;
  if (kind === "home") return <HomeSheet game={game} update={update} setNotice={setNotice} onClose={onClose} />;
  if (kind === "tech") return <ShopSheet game={game} update={update} setNotice={setNotice} kinds={["laptop", "phone"]} title="Cửa hàng điện máy" onClose={onClose} />;
  if (kind === "cars") return <ShopSheet game={game} update={update} setNotice={setNotice} kinds={["car"]} title="Showroom ô tô" onClose={onClose} />;
  return <ShopSheet game={game} update={update} setNotice={setNotice} kinds={["motorbike"]} title="Showroom xe máy" onClose={onClose} />;
}

/* ---------------- Tài sản chi tiết: hình/model, công dụng, hành động ---------------- */
const USE_OF: Record<string, { use: string; fx: Record<string, number>; action: string; msg: string }> = {
  laptop: { use: "Học, làm việc, freelance, stream, game, chạy AI tại máy", action: "Làm freelance / học sâu", fx: { smart: 4, money: 650, stress: 5 }, msg: "Một quý cày trên máy của mình: kỹ năng lên, khách freelance trả đúng hẹn." },
  phone: { use: "Creator/mạng xã hội, chụp ảnh, dating, ngân hàng, bản đồ", action: "Sản xuất nội dung", fx: { fame: 5, social: 5, money: 280 }, msg: "Bộ ảnh/video mới lên sóng, người theo dõi tăng thật." },
  car: { use: "Đi lại, road trip, chạy dịch vụ, đưa đón gia đình (cần bằng lái)", action: "Road trip / chạy dịch vụ", fx: { happy: 8, money: 420, stress: -5 }, msg: "Đường dài, nhạc lớn, và vài cuốc dịch vụ bù tiền xăng." },
  motorbike: { use: "Đi phố, shipper, phượt ngắn (cần bằng lái)", action: "Chạy shipper / đi phượt", fx: { money: 380, happy: 6, health: -2 }, msg: "Thành phố nhỏ lại trên hai bánh." },
};
const LEGACY_USE: Record<string, string> = {
  "Laptop xịn": "Học, freelance, stream, AI — nâng cấp lên model chi tiết ở Cửa hàng điện máy",
  "Xe máy": "Đi lại, shipper, phượt — cần bằng lái",
  "Thú cưng": "Bạn đồng hành: giảm stress, tăng hạnh phúc, storylet gia đình",
  "Đồng hồ đẹp": "Danh tiếng, ấn tượng phòng họp, quà tặng, giữ giá",
  "Ô tô": "Đi lại, dịch vụ, road trip — cần bằng lái, bảo hiểm, bảo dưỡng",
  "Căn hộ của mình": "Ở, cho thuê, làm studio/gym tại nhà, thế chấp",
  "Nhà phố": "Ở nhiều thế hệ, cho thuê mặt bằng, di sản gia phả",
};
export function AssetsTab({ game, update, setNotice, goTab }: { game: Game; update: UpdateFn; setNotice: (s: string) => void; goTab?: (t: string) => void }) {
  const [openId, setOpenId] = useState("");
  const [q, setQ] = useState("");
  const c = countryOf(game.country);
  const inv = (game.inventory ?? []).filter(i => i.name.toLowerCase().includes(q.toLowerCase()));
  const home = HOMES.find(h => h.id === game.home?.id);
  const itemValue = (i: NonNullable<Game["inventory"]>[number]) => Math.round(i.price * Math.pow(0.86, Math.max(0, game.year - i.year)) * i.condition / 100);
  const invValue = (game.inventory ?? []).reduce((a, i) => a + itemValue(i), 0);
  const portValue = Object.values(game.portfolio ?? {}).reduce((a, p) => a + p.shares * p.avg, 0);
  const propValue = (game.properties ?? []).reduce((a, p) => a + p.price * Math.pow(1.04, Math.max(0, game.year - p.boughtYear)) * (p.condition / 100) - (p.loan ?? 0), 0);
  const homeFactor = 0.35 + c.cost * 0.95;
  const homeEquity = home && game.home && !game.home.rented && home.price
    ? Math.round(home.price * homeFactor * Math.pow(1.045, Math.max(0, game.year - game.home.boughtYear)) * (game.home.condition / 100) * 0.55) : 0;
  const savings = game.bank?.savings ?? 0;
  const debt = game.bank?.debt ?? 0;
  const netWorth = game.money + savings + invValue + portValue + propValue + homeEquity - debt;
  const allocAll: [string, number, string][] = [
    ["Tiền mặt + tiết kiệm", game.money + savings, "#e8a33d"],
    ["Vật phẩm", invValue, "#3ec6b8"],
    ["Cổ phiếu (giá vốn)", portValue, "#7aa2f7"],
    ["Bất động sản (sau vay)", Math.max(0, propValue), "#c9a6f2"],
    ["Vốn nhà ở", homeEquity, "#f08ac0"],
  ];
  const alloc = allocAll.filter(([, v]) => v > 0);
  const allocTotal = alloc.reduce((a, [, v]) => a + v, 0);
  const netPay = game.age >= 18 && game.career ? Math.round(salaryOf(game) / 12 * (1 - diffOf(game).tax)) : 0;
  const rentIn = Math.round((game.properties ?? []).filter(p => p.tenant).reduce((a, p) => a + p.rentYr, 0) / 12);
  const livingMo = game.age >= 18 ? Math.round(livingOf(game) / 12) : 0;
  const cashflow = netPay + rentIn - livingMo;
  const emergencyMo = livingMo > 0 ? (game.money + savings) / livingMo : 0;
  const alerts = (game.inventory ?? []).filter(i => i.condition < 45 || (i.battery !== undefined && i.battery < 55));
  const depreciateYr = Math.round(invValue * 0.14);
  const starter: [string, string, string][] = game.age < 18
    ? [["Học kỹ năng từ nhỏ", "Kỹ năng là tài sản không khấu hao — mở Kỹ năng", "kynang"], ["Xem trường & học bổng", "Học vấn quyết định lương cả đời", "kynang"]]
    : emergencyMo < 3
      ? [["Dựng quỹ khẩn cấp 3–6 tháng", `Hiện đủ ${emergencyMo.toFixed(1)} tháng sinh hoạt — gửi tiết kiệm ở Tài chính`, "hoatdong"], ["Tăng thu nhập bằng kỹ năng", "Dạy kèm/freelance khi kỹ năng ≥45", "kynang"], ["Mua công cụ làm việc trước đồ chơi", "Laptop tốt trả lại bằng thu nhập", "shopping"]]
      : [["Đa dạng hóa: cổ phiếu/BĐS", "Tiền mặt để yên thì lạm phát ăn mòn", "hoatdong"], ["Bất động sản cho thuê", "Dòng tiền tháng thay vì chỉ lương", "bds"], ["Bảo hiểm & giấy tờ", "Một biến cố không xóa sạch tài sản", "giayto"]];
  return (
    <main className="px-4 pt-4">
      <h2 className="text-xl font-black">Tài sản</h2>
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {([["Tiền mặt", moneyFmt(game.money, c)], ["Tài sản ròng ước tính", moneyFmt(Math.round(netWorth), c)], ["Nợ ngân hàng", debt ? `−${moneyFmt(debt, c)}` : "Không nợ"], ["Vật phẩm chi tiết", String((game.inventory ?? []).length)]] as const).map(([l, v]) => (
          <div key={l} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
            <p className="text-[11px] text-[var(--dim)]">{l}</p><b className="num text-[15px]">{v}</b>
          </div>))}
      </div>
      <section className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4" aria-label="Bảng cân đối tài sản">
        <b>Bảng cân đối của bạn</b>
        {allocTotal > 0 ? (
          <>
            <div className="mt-2.5 flex h-3 overflow-hidden rounded-full bg-white/8" aria-hidden>
              {alloc.map(([l, v, col]) => <span key={l} style={{ width: `${Math.max(1.5, v / allocTotal * 100)}%`, background: col }} />)}
            </div>
            <div className="num mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--dim)]">
              {alloc.map(([l, v, col]) => <span key={l}><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full" style={{ background: col }} />{l} <b className="text-[var(--text)]">{moneyFmt(Math.round(v), c)}</b> ({Math.round(v / allocTotal * 100)}%)</span>)}
              {debt > 0 && <span className="text-[var(--coral)]">Nợ −{moneyFmt(debt, c)} đã trừ vào tài sản ròng</span>}
            </div>
          </>
        ) : <p className="pt-1.5 text-sm text-[var(--dim)]">Chưa có tài sản tích lũy — bảng cân đối bắt đầu từ đồng đầu tiên để dành được.</p>}
        {game.age >= 18 && (
          <p className="num pt-2.5 text-sm">
            Dòng tiền tháng ước tính: lương thực nhận <b className="text-[var(--teal)]">+{moneyFmt(netPay, c)}</b>
            {rentIn > 0 && <> · thuê nhà thu <b className="text-[var(--teal)]">+{moneyFmt(rentIn, c)}</b></>}
            {" "}· sinh hoạt/thuê nhà <b className="text-[var(--coral)]">−{moneyFmt(livingMo, c)}</b>
            {" "}= <b className={cashflow >= 0 ? "text-[var(--teal)]" : "text-[var(--coral)]"}>{cashflow >= 0 ? "+" : "−"}{moneyFmt(Math.abs(cashflow), c)}/tháng</b>
            <span className="block pt-0.5 text-xs text-[var(--dim)]">Quỹ khẩn cấp: tiền mặt + tiết kiệm đủ <b className={emergencyMo >= 3 ? "text-[var(--teal)]" : "text-[var(--accent)]"}>{emergencyMo.toFixed(1)} tháng</b> sinh hoạt (mốc an toàn 3–6 tháng){depreciateYr > 0 ? ` · vật phẩm khấu hao ~${moneyFmt(depreciateYr, c)}/năm nếu không bảo dưỡng` : ""}.</span>
          </p>
        )}
        {!!alerts.length && <p className="pt-2 text-sm text-[var(--accent)]">⚠ Cần chăm sóc: {alerts.map(i => `${i.name} (tình trạng ${i.condition}%${i.battery !== undefined ? `, pin ${i.battery}%` : ""})`).join(" · ")} — bảo dưỡng rẻ hơn thay mới.</p>}
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {starter.map(([t, d, tab]) => (
            <button key={t} type="button" onClick={() => goTab?.(tab)} className="rounded-2xl bg-white/[.05] p-3 text-left transition active:scale-[.98]">
              <b className="block text-[13px] leading-tight">{t}</b>
              <span className="text-xs text-[var(--dim)]">{d}</span>
            </button>
          ))}
        </div>
      </section>
      <input aria-label="Tìm tài sản" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm laptop, xe, điện thoại…"
        className="mt-3 min-h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm" />

      {home && (
        <section className="mt-3 rounded-3xl border border-[var(--teal)]/40 bg-[var(--teal)]/7 p-4">
          <b>{home.name} · {game.city}</b>
          <p className="text-sm text-[#c6cddd]">{home.floors} tầng · {home.area} m² · {home.beds} phòng ngủ · {home.baths} phòng tắm · hướng {home.facing} · tình trạng {game.home?.condition}% · {game.home?.rented ? `thuê ${moneyFmt(home.rent, c)}/tháng` : "sở hữu"}</p>
          <p className="pt-1 text-xs text-[var(--dim)]">Dùng để: ở, tiếp khách, studio/gym tại nhà, cho thuê, thế chấp, di sản. Xem dollhouse/floor plan ở “Nhà của tôi” bên dưới.</p>
          {!game.home?.rented && <button type="button" className="mt-2 min-h-10 rounded-xl bg-white/10 px-3.5 text-sm font-bold"
            onClick={() => update(g => { applyFx(g, { moneyExact: home.rent * 6, stress: 4 }); const m = `Cho thuê một phần ${home.name.toLowerCase()} nửa năm: +${moneyFmt(home.rent * 6, c)}.`; log(g, m); return m; }, { act: "home-rent-part", cost: 1 })}>
            Cho thuê nửa năm</button>}
        </section>
      )}

      <h3 className="mb-2 mt-5 font-black">Đang sở hữu — model, thông số, công dụng</h3>
      {!inv.length && (
        <div className="rounded-3xl bg-[var(--surface)] p-4">
          <b>{q ? `Không thấy “${q}” trong tài sản của bạn.` : "Chưa có vật phẩm chi tiết — và đó không phải là trống rỗng."}</b>
          <p className="pt-1 text-sm text-[var(--dim)]">{q ? "Thử tên khác, hoặc mua mới ở Shopping." : "Tài sản đầu tiên nên là công cụ kiếm tiền (laptop, xe đi làm, kỹ năng) trước đồ thể hiện. Mỗi món mua ở cửa hàng bên dưới có hình painted riêng, thông số, khấu hao theo năm, bảo dưỡng, cho thuê và bán lại thật."}</p>
          {goTab && <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => goTab("shopping")} className="min-h-11 rounded-xl bg-[var(--accent)] px-4 text-sm font-black text-[var(--on-accent)]">Mở Shopping</button>
            <button type="button" onClick={() => goTab("bds")} className="min-h-11 rounded-xl bg-white/9 px-4 text-sm font-bold">Bất động sản</button>
            <button type="button" onClick={() => goTab("hoatdong")} className="min-h-11 rounded-xl bg-white/9 px-4 text-sm font-bold">Tiết kiệm & đầu tư</button>
          </div>}
        </div>
      )}
      <div className="space-y-3">
        {inv.map(o => {
          const cat = CATALOG.find(x => x.id === o.catalogId);
          const use = USE_OF[o.kind] ?? USE_OF.phone!;
          const ageY = Math.max(0, game.year - o.year);
          const value = Math.round(o.price * Math.pow(0.86, ageY) * o.condition / 100);
          const open = openId === o.id;
          return (
            <article key={o.id} className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
              {open && cat
                ? <Model3D label={`Model 3D ${o.name}`} build={() => itemModel(cat, o.plate ?? "51K-202.68")} height={280}
                    dist={o.kind === "car" ? 5.2 : o.kind === "motorbike" ? 3.4 : 2.6} targetY={0.45} deps={[o.id]} />
                : <button type="button" onClick={() => setOpenId(o.id)} aria-label={`Xem chi tiết ${o.name}`}
                    className="grid h-24 w-full place-items-center text-sm font-black text-white/90"
                    style={{ background: `linear-gradient(120deg, ${o.color}, #141926 78%)` }}>
                    {o.name} — bấm để xem chi tiết
                  </button>}
              <div className="p-4">
                <div className="flex flex-wrap justify-between gap-2"><b>{o.name}</b><b className="num text-[var(--accent)]">{moneyFmt(value, c)}</b></div>
                <p className="num text-xs text-[var(--dim)]">
                  Mua {o.year} · {moneyFmt(o.price, c)} · khấu hao {ageY} năm · tình trạng {o.condition}%
                  {o.plate && o.km !== undefined ? ` · ${o.km.toLocaleString()} km` : ""}{o.battery !== undefined ? ` · pin ${o.battery}%` : ""}
                  {o.plate ? ` · biển ${o.plate}` : ""} · để ở {o.kind === "car" || o.kind === "motorbike" ? "garage" : "phòng làm việc"}
                  {o.upgrades.length ? ` · nâng cấp: ${o.upgrades.join(", ")}` : ""}
                </p>
                <p className="pt-1.5 text-sm"><b className="text-[var(--teal)]">Dùng để làm gì:</b> {use.use}.</p>
                <p className="num pt-0.5 text-xs font-bold text-[var(--accent)]">Bấm “{use.action}” (1 lượt): {fxText(use.fx, c)} · tình trạng −3%</p>
                {open && cat && <div className="pt-2"><Specs rows={cat.specs.slice(0, 8)} /></div>}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <button type="button" disabled={game.actionsLeft <= 0} className="min-h-10 rounded-xl bg-[var(--accent)] px-3.5 text-sm font-black text-[var(--on-accent)] disabled:opacity-40"
                    onClick={() => {
                      if ((o.kind === "car" || o.kind === "motorbike") && !game.docs?.license) { setNotice("Cần bằng lái trước — vào Hồ sơ giấy tờ để thi."); return; }
                      update(g => { const it = g.inventory!.find(x => x.id === o.id)!; it.condition = clamp(it.condition - 3); if (it.plate && it.km !== undefined) it.km += ri(600, 2400); if (!it.plate && it.battery !== undefined) it.battery = clamp(it.battery - 2); applyFx(g, use.fx); const m = `${use.msg} (${fxText(use.fx, c)})`; log(g, m); return m; }, { act: "item-use", cost: 1 });
                    }}>{use.action}</button>
                  <button type="button" className="min-h-10 rounded-xl bg-white/9 px-3.5 text-sm font-bold"
                    onClick={() => update(g => { const it = g.inventory!.find(x => x.id === o.id)!; const cost = o.kind === "car" ? 650 : 140; if (g.money < cost) return "Chưa đủ tiền bảo dưỡng."; it.condition = clamp(it.condition + 24); applyFx(g, { money: -cost }); return `Bảo dưỡng ${o.name}: tình trạng ${it.condition}%.`; }, { act: "item-maintain" })}>
                    Sửa / bảo dưỡng</button>
                  <button type="button" className="min-h-10 rounded-xl bg-white/9 px-3.5 text-sm font-bold"
                    onClick={() => update(g => { applyFx(g, { moneyExact: Math.round(value * 0.08), stress: 3 }); return `Cho thuê/cho mượn ${o.name} một thời gian: +${moneyFmt(Math.round(value * 0.08), c)}.`; }, { act: "item-rent" })}>
                    Cho thuê</button>
                  <button type="button" className="min-h-10 rounded-xl bg-[var(--coral)]/18 px-3.5 text-sm font-bold"
                    onClick={() => update(g => { g.inventory = g.inventory!.filter(x => x.id !== o.id); g.assets = g.assets.filter(a => a !== o.name); applyFx(g, { moneyExact: value }); const m = `Bán ${o.name} được ${moneyFmt(value, c)}.`; log(g, m); return m; }, { act: "item-sell" })}>
                    Bán {moneyFmt(value, c)}</button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!!game.assets.filter(a => !(game.inventory ?? []).some(i => i.name === a)).length && (
        <><h3 className="mb-2 mt-5 font-black">Tài sản khác</h3>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {game.assets.filter(a => !(game.inventory ?? []).some(i => i.name === a)).map(a => (
            <div key={a} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <b className="text-sm">{a}</b>
              <p className="pt-1 text-xs text-[#c6cddd]"><b className="text-[var(--teal)]">Dùng để:</b> {LEGACY_USE[a] ?? "Giá trị tích lũy, danh tiếng và storylet đời sống"}</p>
            </div>))}
        </div></>
      )}
      {!!Object.keys(game.portfolio ?? {}).length && (
        <p className="mt-4 rounded-3xl bg-[var(--surface)] p-4 text-sm">
          <b>Danh mục đầu tư:</b> {Object.entries(game.portfolio ?? {}).map(([k, p]) => `${k} ${p.shares} cp`).join(" · ")} — sinh thu nhập/rủi ro, quản lý ở Hoạt động → Cổ phiếu.
        </p>
      )}
      <DetailPlaces game={game} update={update} setNotice={setNotice} />
    </main>
  );
}
