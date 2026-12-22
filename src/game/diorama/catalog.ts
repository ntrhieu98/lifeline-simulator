import type { Fx, Mood } from "./types";

export const MOOD_VI: Record<Mood, string> = {
  Inspired: "Hứng khởi", Anxious: "Lo âu", BurnedOut: "Kiệt sức", Content: "Bình yên", Heartbroken: "Tan vỡ",
};

export interface SmartItem {
  id: string; name: string; price: number; anchor: string; animation: string;
  desc: string; passive: Fx; unlocks: string; roomMin?: number;
}

export const SMART_ITEMS: SmartItem[] = [
  { id: "coffee", name: "Máy pha cà phê espresso", price: 180, anchor: "bếp", animation: "pha cà phê", desc: "Buổi sáng có nghi thức. Khách đến nhà cũng ở lại lâu hơn.", passive: { stress: -3, happiness: 2 }, unlocks: "storylet cà phê sáng, khách ghé nhà" },
  { id: "mattress", name: "Nệm memory-foam", price: 420, anchor: "phòng ngủ", animation: "ngủ sâu", desc: "Ngủ thật sự thay vì chợp mắt lo âu.", passive: { energy: 7, health: 2 }, unlocks: "hồi phục sau biến cố nhanh hơn" },
  { id: "weights", name: "Bộ tạ điều chỉnh 2×24 kg", price: 350, anchor: "góc cửa sổ", animation: "workout", desc: "Gym tại nhà và lý do để bạn tập ghé qua.", passive: { health: 4, stress: -2 }, unlocks: "NPC gym, storylet tập chung" },
  { id: "pc", name: "PC AI/creator cao cấp", price: 1900, anchor: "bàn làm việc", animation: "gõ phím, dựng video", desc: "Freelance, streaming và dựng nội dung tại nhà.", passive: { money: 260, reputation: 1 }, unlocks: "freelance, streaming, creator" },
  { id: "camera", name: "Máy ảnh + đèn studio", price: 1250, anchor: "góc studio", animation: "chụp/quay", desc: "Ánh sáng đẹp là nửa thuật toán.", passive: { reputation: 2 }, unlocks: "nội dung chất lượng cao, tài trợ" },
  { id: "plant", name: "Góc cây + đèn hoàng hôn", price: 140, anchor: "ban công", animation: "tưới cây", desc: "Căn phòng trông như có người sống tử tế ở đó.", passive: { happiness: 3, stress: -2 }, unlocks: "ảnh đẹp, khách có thiện cảm" },
  { id: "robot", name: "Robot hút bụi", price: 390, anchor: "sàn nhà", animation: "tự chạy dọn", desc: "Phòng sạch cả khi bạn kiệt sức.", passive: { cleanliness: 16 }, unlocks: "tránh storylet phòng bẩn" },
  { id: "sofa", name: "Sofa + máy chiếu", price: 980, anchor: "phòng khách", animation: "xem phim", desc: "Đêm phim, hẹn hò tại nhà, bạn bè kéo đến.", passive: { happiness: 4 }, unlocks: "đêm phim, qua đêm lãng mạn", roomMin: 1 },
  { id: "piano", name: "Piano điện", price: 760, anchor: "tường phòng khách", animation: "chơi nhạc", desc: "Một kỹ năng không ai lấy mất được.", passive: { happiness: 3, stress: -3 }, unlocks: "podcast/nhạc, biểu diễn nhỏ" },
];

export const ROOMS = [
  { name: "Phòng trọ 18 m²", rent: 750, desc: "Một giường, một bàn, cửa sổ nhìn sang tường nhà bên. Mọi thứ bắt đầu ở đây." },
  { name: "Căn hộ chung cư 58 m²", rent: 1500, cost: 4500, desc: "Phòng khách riêng, ban công thật, bếp nấu được bữa tử tế." },
  { name: "Studio/villa nhỏ", rent: 2900, cost: 16000, desc: "Góc studio, sân nhỏ, khung ảnh cả một chặng đời trên tường." },
];
export interface PlatformDef { id: string; name: string; kind: string; adult?: boolean; fee: number; desc: string }

export const PLATFORMS: PlatformDef[] = [
  { id: "viewtube", name: "ViewTube", kind: "Video dài", fee: 45, desc: "Video, quảng cáo, hội viên kênh." },
  { id: "toktok", name: "TokTok", kind: "Video ngắn", fee: 50, desc: "Thuật toán nhanh, nổi tiếng qua đêm hoặc chìm nghỉm." },
  { id: "instasnap", name: "InstaSnap", kind: "Ảnh / lifestyle", fee: 0, desc: "Hình tượng, tài trợ thương hiệu, story." },
  { id: "xtra", name: "Xtra", kind: "Microblog", fee: 30, desc: "Quan điểm, drama, cộng đồng trung thành." },
  { id: "streamlive", name: "StreamLive", kind: "Livestream", fee: 50, desc: "Game, trò chuyện, donate trực tiếp." },
  { id: "patro", name: "Patro", kind: "Hội viên creator", fee: 12, desc: "Nội dung độc quyền mainstream theo gói tháng." },
  { id: "circle", name: "Circle", kind: "Cộng đồng", fee: 0, desc: "Server riêng, fan ruột, sự kiện cộng đồng." },
  { id: "heartswipe", name: "HeartSwipe", kind: "Dating", fee: 0, desc: "Hẹn hò người trưởng thành, hồ sơ xác minh." },
  { id: "shoplive", name: "ShopLive", kind: "TMĐT / live selling", fee: 8, desc: "Bán hàng trực tiếp, hoa hồng, đánh giá." },
  { id: "gigmarket", name: "GigMarket", kind: "Freelance", fee: 15, desc: "Dự án freelance, đánh giá khách hàng." },
  { id: "learnhub", name: "LearnHub", kind: "Học trực tuyến", fee: 35, desc: "Khóa học của bạn, học viên thật." },
  { id: "podwave", name: "PodWave", kind: "Podcast / nhạc", fee: 20, desc: "Tập podcast, nhạc, tài trợ theo lượt nghe." },
  { id: "velora", name: "VeloraFans", kind: "Creator 18+ (kiểu OnlyFans)", adult: true, fee: 20, desc: "Subscription, PPV, tip, DM trả phí, livestream riêng — xác minh tuổi/danh tính, chỉ 18+." },
  { id: "fanslite", name: "FansLite", kind: "Creator 18+ (kiểu Fansly)", adult: true, fee: 18, desc: "Gói VIP nhiều tầng, chặn vùng, watermark chống leak — chỉ 18+." },
];
