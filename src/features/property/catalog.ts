const buildCar = (..._a: unknown[]) => "car";
 const buildMotorbike = (..._a: unknown[]) => "bike";
const buildLaptop = (..._a: unknown[]) => "laptop";
 const buildPhone = (..._a: unknown[]) => "phone";

export interface OwnedItem {
  id: string; catalogId: string; name: string; kind: string; year: number; price: number;
  color: string; condition: number; km?: number; battery?: number; plate?: string; upgrades: string[];
}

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
