// Headless Simulation Core — Pure TypeScript, không React/Three.js/DOM.
// Living Diorama 22–32 tuổi: 1 quý/lượt ≈40 lượt. UI/3D chỉ subscribe state
// và gửi intent (advanceQuarter / choose / buyItem / ...). Stage Director ở
// tầng UI đọc metadata `stage` của storylet để dàn dựng camera/ánh sáng/
// biểu cảm/animation — không code tay từng kịch bản.

export type Mood = "Inspired" | "Anxious" | "BurnedOut" | "Content" | "Heartbroken";
export type RatingD = "safe" | "romance" | "adult";
export type Fx = Record<string, number>;

export const CAMERAS = ["wide", "two-shot", "close", "profile", "orbit"] as const;
export const LIGHTS = ["dawn", "noon", "golden", "neon", "midnight"] as const;
export const EXPRESSIONS = ["neutral", "smile", "shy", "sad", "angry", "tired", "inlove", "surprised"] as const;
export const ANIMATIONS = ["idle", "talk", "walk", "sit", "phone", "workout", "dance", "happy", "sad", "photo"] as const;

export interface StageMeta {
  scene: "home" | "office" | "cafe" | "gym" | "bar" | "city";
  camera: typeof CAMERAS[number]; light: typeof LIGHTS[number];
  expression: typeof EXPRESSIONS[number]; animation: typeof ANIMATIONS[number];
  npc?: string; hour: number;
}
export interface ChoiceD {
  t: string; out: string; fx: Fx;
  rel?: [string, number]; memory?: [string, string, string];
  delayed?: { inTurns: number; text: string; fx: Fx };
  flag?: string; fadeToBlack?: boolean; lockMood?: Mood[];
  risk?: { p: number; text: string; fx: Fx; flag?: string };
}
export interface StoryletD {
  id: string; title: string; body: string; stage: StageMeta;
  minTurn?: number; maxTurn?: number; once?: boolean; cooldown?: number;
  weight?: number; milestone?: boolean; adult?: boolean; romance?: boolean;
  item?: string; memoryTag?: string; platform?: boolean; dirty?: boolean;
  minRel?: [string, number]; foreshadow?: string[];
  choices: ChoiceD[];
}
export interface NpcD {
  id: string; name: string; role: string; age: number; female: boolean;
  personality: "dịu dàng" | "táo bạo" | "ngại ngùng" | "hài hước" | "lạnh lùng";
  rel: number; trust: number; attraction: number;
  memories: { tag: string; text: string; turn: number }[];
  blocked?: boolean; boundary?: boolean;
  account: string; followers: number;
}
export interface PlatformState {
  joined: boolean; followers: number; views: number; revenue: number;
  posts: number; price: number; anonymous?: boolean; geoBlock?: boolean; watermark?: boolean;
}
export interface DioramaState {
  v: 1; seed: number; name: string; turn: number; // 0..40, turn 0 = Q1/2026, 22 tuổi
  money: number; career: number; room: 0 | 1 | 2; items: string[];
  stats: { health: number; energy: number; stress: number; happiness: number; reputation: number; cleanliness: number };
  npcs: NpcD[]; seen: Record<string, number>; flags: string[];
  pending: { at: number; text: string; fx: Fx }[];
  log: { turn: number; text: string; kind: string }[];
  rating: RatingD; adultConfirmed: boolean; dialogue: "off" | "romance" | "adult";
  platforms: Record<string, PlatformState>;
  inbox: { id: string; npc: string; text: string; turn: number; answered?: string }[];
  snapshots: { id: string; turn: number; age: number; event: string; mood: Mood }[];
  finished: boolean;
}

export const ageOf = (s: DioramaState) => 22 + Math.floor(s.turn / 4);
export const quarterOf = (s: DioramaState) => (s.turn % 4) + 1;
export const yearOf = (s: DioramaState) => 2026 + Math.floor(s.turn / 4);
export const stageOfLife = (s: DioramaState) =>
  s.turn < 8 ? "Vào đời" : s.turn < 20 ? "Tăng tốc" : s.turn < 32 ? "Dựng xây" : "Chín lại";

export function dominantMood(s: DioramaState): Mood {
  const t = s.stats;
  if (s.flags.includes("heartbroken_recent") && t.happiness < 45) return "Heartbroken";
  if (t.energy < 32 || (t.stress > 78 && t.energy < 45)) return "BurnedOut";
  if (t.stress > 62 || s.money < 400) return "Anxious";
  if (t.energy > 62 && t.happiness > 58 && t.stress < 55) return "Inspired";
  return "Content";
}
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

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
export function rng(seed: number) {
  let x = Math.abs(seed) % 2147483647 || 12345;
  return () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
}
export function applyFxD(s: DioramaState, fx: Fx) {
  for (const [k, v] of Object.entries(fx)) {
    if (k === "money") s.money += v;
    else if (k === "career") s.career = Math.max(0, Math.min(6, s.career + v));
    else if (k in s.stats) s.stats[k as keyof DioramaState["stats"]] = clamp(s.stats[k as keyof DioramaState["stats"]] + v);
  }
}

export function newDiorama(seed: number, name: string, rating: RatingD): DioramaState {
  return {
    v: 1, seed, name, turn: 0, money: 7000, career: 1, room: 0, items: [],
    stats: { health: 74, energy: 72, stress: 38, happiness: 62, reputation: 18, cleanliness: 68 },
    npcs: [
      { id: "minh", name: "Minh", role: "Đồng nghiệp cùng đội", age: 24, female: false, personality: "hài hước", rel: 45, trust: 42, attraction: 30, memories: [], account: "@minh.codes", followers: 3200 },
      { id: "an", name: "An", role: "Người ở quán cafe dưới nhà", age: 23, female: true, personality: "dịu dàng", rel: 32, trust: 35, attraction: 58, memories: [], account: "@an.filmphoto", followers: 18400 },
      { id: "lan", name: "Chị Lan", role: "Sếp trực tiếp", age: 31, female: true, personality: "lạnh lùng", rel: 38, trust: 40, attraction: 18, memories: [], account: "@lan.builds", followers: 52000 },
      { id: "khoa", name: "Khoa", role: "Hàng xóm / bạn gym", age: 26, female: false, personality: "táo bạo", rel: 30, trust: 33, attraction: 44, memories: [], account: "@khoa.lifts", followers: 9600 },
    ],
    seen: {}, flags: [], pending: [],
    log: [{ turn: 0, kind: "start", text: "01/01/2026. 22 tuổi, phòng trọ 18 m², một vali và mười năm phía trước." }],
    rating, adultConfirmed: false, dialogue: rating === "adult" ? "adult" : rating === "romance" ? "romance" : "off",
    platforms: {}, inbox: [], snapshots: [], finished: false,
  };
}

/* ---------------- Storylet JSON-like data (conditions/cooldown/stage) ---------------- */
const st = (scene: StageMeta["scene"], camera: StageMeta["camera"], light: StageMeta["light"],
  expression: StageMeta["expression"], animation: StageMeta["animation"], npc?: string, hour = 19): StageMeta =>
  ({ scene, camera, light, expression, animation, npc, hour });
const ch = (t: string, out: string, fx: Fx, extra: Partial<ChoiceD> = {}): ChoiceD => ({ t, out, fx, ...extra });
const AMBITIOUS = { lockMood: ["BurnedOut"] as Mood[] };

export const STORYLETS_D: StoryletD[] = [
  { id: "opening-room", title: "Căn phòng đầu tiên", body: "22 tuổi, một vali, phòng trọ 18 m² và thành phố sáng đèn ngoài cửa sổ. Bạn treo tấm ảnh đầu tiên lên tường — mười năm bắt đầu từ tối nay.", stage: st("home","wide","golden","smile","photo",undefined,19), minTurn: 1, maxTurn: 1, once: true, milestone: true, weight: 99, choices: [
    ch("Chụp tấm ảnh đầu tiên của căn phòng", "Ảnh vào Life Recap: bằng chứng bạn đã bắt đầu từ đâu.", { happiness: 8, stress: -4 }),
    ch("Gọi về nhà khoe chỗ ở mới", "Mẹ hỏi ăn uống thế nào. Bạn nói dối một chút, cười thật nhiều.", { happiness: 10 }) ] },
  { id: "first-pay", title: "Lương đầu tiên", body: "Tiền vào tài khoản lúc 9 giờ sáng. Căn phòng trọ bỗng trông đỡ chật hơn một chút.", stage: st("home","close","dawn","smile","phone",undefined,9), once: true, maxTurn: 4, weight: 5, choices: [
    ch("Gửi về nhà một phần", "Mẹ gọi lại ngay, giả vờ trách nhưng giọng thì không giấu được tự hào.", { money: -400, happiness: 9, stress: -3 }),
    ch("Mua món đồ mình thèm từ lâu", "Niềm vui thật, và một bài học nhỏ về tốc độ tiền biến mất.", { money: -650, happiness: 7 }),
    ch("Khóa vào quỹ dự phòng", "Nhạt. Nhưng đêm đó bạn ngủ sâu hơn mọi đêm từ khi lên thành phố.", { stress: -8, energy: 5 }) ] },
  { id: "overtime", title: "Deadline đỏ lửa", body: "Chị Lan đặt laptop xuống bàn bạn: “Khách đổi yêu cầu. Sáng mai demo.” Cả đội nhìn nhau.", stage: st("office","two-shot","neon","tired","talk","lan",21), cooldown: 5, weight: 3, choices: [
    ch("Ở lại gánh phần khó nhất", "3 giờ sáng, demo chạy. Chị Lan nhớ những chuyện như thế này rất lâu.", { stress: 13, energy: -16, reputation: 6 }, { rel: ["lan", 10], memory: ["lan","ganh-viec","Bạn từng ở lại gánh đêm deadline đỏ lửa"], ...AMBITIOUS }),
    ch("Chia việc rõ ràng rồi về đúng giờ", "Không anh hùng, nhưng hệ thống. Đội học được cách không cháy máy.", { stress: 4, reputation: 3 }, { rel: ["minh", 6] }),
    ch("Từ chối thẳng: việc này không phải lỗi của em", "Đúng. Và lạnh. Phòng họp im lặng hơi lâu.", { stress: -4, reputation: -4 }, { rel: ["lan", -9] }) ] },
  { id: "minh-lunch", title: "Minh và quán cơm hẻm", body: "Minh biết mọi quán ngon rẻ trong bán kính 2 km và mọi tin đồn trong công ty.", stage: st("cafe","two-shot","noon","smile","talk","minh",12), cooldown: 4, choices: [
    ch("Nghe hết tin nội bộ", "Bạn biết trước đợt tái cấu trúc ba tuần. Thông tin là tiền.", { happiness: 5, stress: -3 }, { rel: ["minh", 8], memory: ["minh","tin-noi-bo","Minh từng cảnh báo bạn trước đợt tái cấu trúc"] }),
    ch("Rủ Minh làm side project", "Một ý tưởng trên khăn giấy. Đa số ý tưởng chết ở đó — cái này thì chưa.", { energy: -6, happiness: 6 }, { rel: ["minh", 7], flag: "side_project", delayed: { inTurns: 3, text: "Side project với Minh có khách trả tiền đầu tiên.", fx: { money: 1400, reputation: 4 } } }) ] },
  { id: "an-cafe", title: "An ở bàn cửa sổ", body: "An chụp ảnh film, luôn ngồi bàn cửa sổ quán dưới nhà. Hôm nay cô ấy ngẩng lên trước: “Bạn lại gọi đúng món đó à?”", stage: st("cafe","two-shot","golden","shy","talk","an",17), romance: true, cooldown: 4, weight: 3, choices: [
    ch("Ngồi xuống, hỏi về cuộn film", "Hai tiếng trôi qua như hai mươi phút. Cô ấy ghi số điện thoại vào mặt sau tấm ảnh.", { happiness: 10, stress: -5 }, { rel: ["an", 14], memory: ["an","cafe-dau","Buổi cafe đầu tiên kéo dài hai tiếng"] }),
    ch("Cười, chào rồi đi làm tiếp", "Lịch sự, an toàn, và hơi tiếc trên đường về.", { stress: 2 }, { rel: ["an", 3] }) ] },
  { id: "rent-up", title: "Chủ nhà tăng giá", body: "Tin nhắn ngắn: tháng sau tăng 15%. Căn phòng 18 m² không hề rộng thêm.", stage: st("home","wide","midnight","tired","phone",undefined,22), cooldown: 8, choices: [
    ch("Thương lượng bằng hợp đồng dài hạn", "Tăng một nửa. Bạn học được kỹ năng người lớn: mặc cả mà không mất lòng.", { money: -300, stress: 4 }),
    ch("Cắn răng chịu, cày thêm freelance", "Tiền đủ, người thì mỏng đi.", { money: 500, energy: -12, stress: 9 }, AMBITIOUS),
    ch("Bắt đầu xem căn hộ tử tế hơn", "Bạn lưu 12 căn hộ và một mục tiêu rõ ràng cho năm nay.", { happiness: 4, stress: 3 }) ] },
  { id: "gym-khoa", title: "Khoa chỉnh form squat", body: "Hàng xóm Khoa — vai rộng, miệng nhanh hơn tạ rơi — gõ vào rack: “Lưng kìa. Để tôi chỉ, không lấy tiền.”", stage: st("gym","two-shot","noon","smile","workout","khoa",18), cooldown: 5, choices: [
    ch("Tập cùng Khoa cả quý", "Kỷ luật lây lan. Gương bắt đầu kể câu chuyện khác.", { health: 9, energy: 5, stress: -7 }, { rel: ["khoa", 12], memory: ["khoa","tap-chung","Hai bạn từng tập chung cả một quý"] }),
    ch("Cảm ơn, tự tập một mình", "Yên tĩnh và đều đặn. Không phải ai cũng cần bạn tập.", { health: 5, stress: -4 }) ] },
  { id: "coffee-ritual", title: "Nghi thức espresso", body: "Máy pha cà phê kêu rù rì lúc 6:30. Hàng xóm gõ cửa mượn đường — và ở lại uống hết ly.", stage: st("home","close","dawn","smile","idle","khoa",7), item: "coffee", cooldown: 6, choices: [
    ch("Mở 'quán' cuối tuần cho bạn bè", "Căn phòng nhỏ thành điểm hẹn. Ai cũng mang theo một câu chuyện.", { happiness: 9, reputation: 3 }, { rel: ["khoa", 7] }),
    ch("Giữ buổi sáng cho riêng mình", "Một giờ yên tĩnh mỗi ngày là tài sản thật.", { stress: -8, energy: 6 }) ] },
  { id: "pc-freelance", title: "Khách freelance lúc nửa đêm", body: "PC mới dựng xong video trong 9 phút thay vì 2 giờ. Khách ở múi giờ khác nhắn: “Làm dài hạn không?”", stage: st("home","close","midnight","inlove","phone",undefined,0), item: "pc", cooldown: 5, choices: [
    ch("Nhận hợp đồng dài hạn", "Thu nhập thứ hai thật sự. Giấc ngủ thì phải thương lượng lại.", { money: 2200, energy: -10, stress: 7 }, AMBITIOUS),
    ch("Chỉ nhận dự án chọn lọc", "Ít tiền hơn, đời vẫn là của bạn.", { money: 1100, happiness: 5 }) ] },
  { id: "dirty-room", title: "Căn phòng tố cáo bạn", body: "Chén bát, quần áo, hộp giao đồ ăn. Stress có hình dạng — và nó đang nằm khắp sàn.", stage: st("home","wide","midnight","sad","idle",undefined,23), dirty: true, cooldown: 4, weight: 4, choices: [
    ch("Dọn sâu 3 giờ, mở nhạc lớn", "Phòng sạch không sửa được đời, nhưng sửa được buổi tối này.", { cleanliness: 55, stress: -10, energy: -6, happiness: 6 }),
    ch("Thuê người dọn theo giờ", "Tiền đổi lấy đầu óc trống. Đáng.", { money: -160, cleanliness: 60, stress: -6 }),
    ch("Mặc kệ, ngủ đã", "Sáng mai căn phòng vẫn ở đó. Khách thì sẽ không đến.", { energy: 8, happiness: -5 }) ] },
  { id: "promo-review", title: "Đánh giá thăng tiến", body: "Phòng kính, chị Lan và một bảng số. “Nói cho tôi nghe vì sao là bạn, không phải người khác.”", stage: st("office","close","noon","neutral","talk","lan",10), minTurn: 6, cooldown: 8, weight: 3, choices: [
    ch("Đưa bằng chứng và kế hoạch 90 ngày", "Chị Lan gật đầu rất khẽ. Ở công ty này, thế là pháo hoa.", { career: 1, money: 1800, reputation: 8, stress: 6 }, { rel: ["lan", 8], ...AMBITIOUS }),
    ch("Khiêm tốn, để kết quả tự nói", "Kết quả nói nhỏ hơn bạn nghĩ. Hẹn quý sau.", { stress: 5, happiness: -4 }),
    ch("Đe dọa nghỉ nếu không tăng", "Bạn được tăng lương và mất một thứ khó gọi tên.", { money: 2400, stress: 8 }, { rel: ["lan", -14], memory: ["lan","de-doa-nghi","Bạn từng lấy việc nghỉ ra mặc cả"] }) ] },
  { id: "callback-lan", title: "Chị Lan nhớ đêm đó", body: "“Đêm deadline đỏ lửa, bạn ở lại. Tôi không quên.” Dự án lớn nhất năm được đặt lên bàn bạn.", stage: st("office","two-shot","golden","surprised","talk","lan",18), memoryTag: "ganh-viec", once: true, weight: 6, choices: [
    ch("Nhận dự án, đòi đội và ngân sách rõ ràng", "Tham vọng có điều kiện — phiên bản trưởng thành của cố gắng.", { career: 1, reputation: 9, stress: 10, money: 2000 }, AMBITIOUS),
    ch("Nhận nhưng chia vai chính với Minh", "Hai người cùng lên. Minh nhớ chuyện này cả đời.", { reputation: 6, stress: 5 }, { rel: ["minh", 14] }) ] },
  { id: "date-an", title: "Triển lãm ảnh và mưa", body: "An rủ bạn xem triển lãm ảnh film. Ra về thì mưa như trút, một chiếc ô, hai người.", stage: st("city","two-shot","neon","shy","walk","an",20), romance: true, minRel: ["an", 40], cooldown: 6, choices: [
    ch("Đi bộ chậm lại một chút", "Vai áo ướt một bên. Không ai trong hai bạn nhắc chuyện gọi xe nữa.", { happiness: 12, stress: -6 }, { rel: ["an", 13], memory: ["an","mua-trien-lam","Chiếc ô chung đêm triển lãm"] }),
    ch("Gọi xe cho cô ấy về khô ráo", "Tử tế và đúng mực. Cô ấy nhắn 'về tới nhà rồi' kèm một tấm ảnh mưa.", { happiness: 6 }, { rel: ["an", 7] }) ] },
  { id: "first-kiss", title: "Trước cửa nhà An", body: "Đèn hành lang vàng, tiếng phố xa dần. An không bước vào ngay. “Bạn định đứng đó nhìn tôi bao lâu nữa?”", stage: st("city","close","midnight","inlove","talk","an",23), romance: true, minRel: ["an", 58], once: true, weight: 5, choices: [
    ch("Hỏi khẽ: “Anh/em hôn bạn được không?”", "Cô ấy cười: “Hỏi là điểm cộng đấy.” Rồi thế giới nhỏ lại vừa một hành lang.", { happiness: 15, stress: -8 }, { rel: ["an", 16], flag: "an_kiss", memory: ["an","nu-hon-dau","Nụ hôn đầu dưới đèn hành lang"] }),
    ch("Ôm thật lâu rồi chúc ngủ ngon", "Chậm rãi cũng là một kiểu can đảm.", { happiness: 9 }, { rel: ["an", 9] }) ] },
  { id: "overnight", title: "Qua đêm — đồng thuận và giới hạn", body: "Đêm phim kết thúc lúc 1 giờ. An tựa đầu lên vai bạn: “Em/anh muốn ở lại. Nhưng mình nói rõ trước nhé — giới hạn, và biện pháp an toàn.” Cả hai đều trưởng thành, tỉnh táo và muốn điều này.", stage: st("home","close","midnight","inlove","talk","an",1), adult: true, minRel: ["an", 66], cooldown: 6, weight: 5, choices: [
    ch("Đồng thuận rõ ràng, dùng bao cao su", "[Fade to black] Hai bạn đã quan hệ tình dục an toàn, tôn trọng giới hạn của nhau. Sáng hôm sau là cà phê, áo sơ mi mượn và aftercare tử tế.", { happiness: 14, stress: -9, energy: -4 }, { rel: ["an", 15], flag: "had_sex", fadeToBlack: true, memory: ["an","qua-dem","Đêm đầu tiên ở lại — và bữa sáng vụng về"] }),
    ch("Quan hệ không dùng biện pháp bảo vệ", "[Fade to black] Hai bạn đã quan hệ không an toàn. Đêm nồng nhiệt, sáng hôm sau là khoảng lặng lo lắng cả hai đều cảm nhận được.", { happiness: 7, stress: 12 }, { rel: ["an", 8], flag: "had_sex", fadeToBlack: true, risk: { p: 0.4, text: "Vài tuần sau: que thử và xét nghiệm STI, một cuộc nói chuyện nghiêm túc về trách nhiệm.", fx: { stress: 16, money: -300 }, flag: "pregnancy_scare" }, delayed: { inTurns: 1, text: "Kết quả xét nghiệm đã có. Dù thế nào, hai bạn cũng nói chuyện như người lớn.", fx: { stress: -6 } } }),
    ch("Dừng lại ở ôm hôn, ngủ cạnh nhau", "“Cảm ơn vì đã không vội.” Đôi khi gần gũi nhất là được tôn trọng.", { happiness: 10, stress: -6 }, { rel: ["an", 11] }),
    ch("Đưa cô ấy về nhà an toàn", "Đêm kết thúc bằng tin nhắn: “Bạn làm tôi tin người hơn một chút.”", { happiness: 6 }, { rel: ["an", 8] }) ] },
  { id: "risky-place", title: "Hồi hộp không đúng chỗ", body: "Tiệc công ty, hành lang vắng, men rượu và ánh mắt táo bạo. Camera an ninh thì không uống rượu.", stage: st("office","profile","neon","shy","talk","khoa",23), adult: true, minTurn: 8, cooldown: 10, choices: [
    ch("Kéo nhau về nhà riêng thay vì văn phòng", "[Fade to black] Riêng tư, đồng thuận, an toàn. Sáng hôm sau không có email nào từ HR cả.", { happiness: 11, stress: -5 }, { rel: ["khoa", 10], flag: "had_sex", fadeToBlack: true }),
    ch("Liều ngay tại nơi dễ bị phát hiện", "[Fade to black] Hồi hộp thật. Và một đồng nghiệp về muộn cũng thật.", { happiness: 6, stress: 14 }, { flag: "had_sex", fadeToBlack: true, risk: { p: 0.55, text: "Tin đồn lan nhanh hơn bạn nghĩ. HR muốn gặp, danh tiếng sứt mẻ.", fx: { reputation: -14, stress: 18, money: -800 }, flag: "scandal" } }),
    ch("Cười, uống nước, về nhà một mình", "Phiên bản bạn của sáng mai rất biết ơn.", { stress: -4, health: 3 }) ] },
  { id: "aftercare", title: "Sáng hôm sau", body: "Nắng qua rèm, hai ly cà phê, một sự ngượng ngùng dễ chịu. “Mình là gì của nhau?” — câu hỏi không ai tránh được mãi.", stage: st("home","two-shot","dawn","shy","talk","an",8), adult: true, memoryTag: "qua-dem", once: true, weight: 5, choices: [
    ch("Nói thật: muốn nghiêm túc", "An im lặng ba giây dài nhất đời bạn, rồi cười: “Vậy thì nghiêm túc.”", { happiness: 15, stress: -6 }, { rel: ["an", 16], flag: "partner" }),
    ch("Giữ mọi thứ nhẹ nhàng", "Nhẹ nhàng với người này, hóa ra, không nhẹ chút nào.", { stress: 7, happiness: -4 }, { rel: ["an", -8] }) ] },
  { id: "jealousy", title: "Ghen — và ranh giới", body: "An thấy tin nhắn tán tỉnh từ một người cũ trên điện thoại bạn. Không la hét. Chỉ là: “Kể em/anh nghe sự thật.”", stage: st("home","close","midnight","sad","talk","an",22), romance: true, minRel: ["an", 60], cooldown: 9, choices: [
    ch("Sự thật đầy đủ + ranh giới rõ với người cũ", "Đêm dài, nhưng niềm tin được xây bằng những đêm như thế.", { stress: 6, happiness: 6 }, { rel: ["an", 10] }),
    ch("Giấu bớt cho yên chuyện", "Yên được một quý. Điện thoại thì không quên.", { stress: 9 }, { rel: ["an", -6], delayed: { inTurns: 2, text: "Chuyện bạn giấu tự tìm đường ra ánh sáng.", fx: { stress: 14, happiness: -10 } } }) ] },
  { id: "breakup-risk", title: "Hai lịch trình, một mối quan hệ", body: "Bạn cày dự án, An đi chụp xa. Tin nhắn thưa dần như sóng điện thoại vùng núi.", stage: st("city","profile","golden","sad","phone","an",18), romance: true, minTurn: 16, cooldown: 10, choices: [
    ch("Đặt lịch hẹn cố định, tắt máy thật sự", "Tình yêu người lớn hóa ra là lịch — và giữ lịch.", { happiness: 11, stress: -5, money: -350 }, { rel: ["an", 13] }),
    ch("Để mọi thứ tự trôi", "Nó trôi thật. Một buổi tối, An nói câu bạn sợ nhất bằng giọng bình tĩnh nhất.", { happiness: -16, stress: 12 }, { rel: ["an", -25], flag: "heartbroken_recent" }) ] },
  { id: "layoff-wave", title: "Đợt cắt giảm", body: "Email toàn công ty lúc 8:00. Minh nằm trong danh sách. Bạn thì không.", stage: st("office","wide","noon","sad","idle","minh",8), minTurn: 10, once: true, milestone: true, weight: 6,
    foreshadow: ["Phòng họp kín lịch với nhà đầu tư cả tuần.", "Ngân sách team bị đóng băng không lý do.", "Chị Lan tránh ánh mắt mọi người trong thang máy."], choices: [
    ch("Dùng mọi mối quan hệ giới thiệu việc cho Minh", "Ba tuần sau Minh có việc mới tốt hơn. Nợ ân tình này không ai ghi sổ, nhưng ai cũng nhớ.", { stress: 8, happiness: 8, reputation: 5 }, { rel: ["minh", 18], memory: ["minh","cuu-viec","Bạn đã kéo Minh qua đợt cắt giảm"] }),
    ch("Giữ đầu thấp, bảo vệ vị trí của mình", "An toàn. Bữa trưa từ nay vắng một người.", { stress: 10, happiness: -8 }, { rel: ["minh", -12] }),
    ch("Nhảy việc ngay khi còn giá", "Lương cao hơn, đội mới, và cảm giác mình vừa bỏ lại một con tàu.", { money: 3000, career: 1, stress: 9 }, AMBITIOUS) ] },
  { id: "burnout", title: "Cơ thể gửi hóa đơn", body: "Mất ngủ, tim đập nhanh trong phòng họp, khóc vì một email bình thường. Đây không còn là 'mệt' nữa.", stage: st("home","close","midnight","tired","sit",undefined,2), cooldown: 8, weight: 4, choices: [
    ch("Nghỉ phép thật sự 2 tuần, tắt thông báo", "Thế giới không sụp. Bạn thì dần trở lại.", { energy: 30, stress: -24, health: 8, money: -600 }),
    ch("Đi trị liệu và đặt lại ranh giới công việc", "Chậm, đắt, và là khoản đầu tư tốt nhất bạn từng làm.", { money: -900, stress: -18, energy: 16, happiness: 8 }),
    ch("Cà phê đậm hơn, cố thêm quý nữa", "Quý nữa. Rồi quý nữa. Cơ thể ghi sổ rất kỹ.", { energy: -14, health: -9, stress: 10, money: 900 }) ] },
  { id: "family-call", title: "Cuộc gọi từ nhà", body: "Cha mẹ hỏi khi nào về, khi nào ổn định, khi nào 'có tin vui'. Ba câu hỏi, một áp lực.", stage: st("home","close","golden","neutral","phone",undefined,19), cooldown: 6, choices: [
    ch("Về thăm nhà một chuyến tử tế", "Cơm nhà, chuyện cũ, và nhận ra cha mẹ già đi thật.", { money: -500, happiness: 12, stress: -6 }),
    ch("Gửi tiền thay cho sự hiện diện", "Họ cảm ơn. Câu 'khi nào về' vẫn ở cuối cuộc gọi.", { money: -800, stress: 5 }) ] },
  { id: "viral", title: "Bài đăng bùng nổ", body: "Một video bạn đăng lúc nửa đêm thức dậy với 400 nghìn lượt xem. Nhãn hàng nhắn tin. Người lạ tranh luận về bạn.", stage: st("home","close","dawn","surprised","phone",undefined,7), platform: true, cooldown: 7, weight: 4, choices: [
    ch("Cưỡi sóng: lịch đăng đều, nhận tài trợ chọn lọc", "Thu nhập creator thành thật. Lịch đăng cũng thành ông chủ mới.", { money: 2600, reputation: 12, stress: 9, energy: -8 }, AMBITIOUS),
    ch("Giữ nhịp của mình, từ chối ồn ào", "Ít tiền hơn, còn là mình.", { reputation: 6, happiness: 7 }) ] },
  { id: "leak-risk", title: "Nội dung bị leak", body: "Một ảnh trả phí xuất hiện trên forum lậu. Watermark chỉ ra tài khoản nào đã tải xuống.", stage: st("home","close","midnight","angry","phone",undefined,23), adult: true, platform: true, cooldown: 9, choices: [
    ch("DMCA + chặn vùng + watermark động", "Không xóa hết được internet, nhưng bạn lấy lại quyền kiểm soát phần lớn.", { money: -400, stress: 10, reputation: 2 }),
    ch("Im lặng cho qua", "Nó qua chậm hơn bạn mong. Đồng nghiệp có người đã thấy.", { stress: 16, reputation: -6 }, { risk: { p: 0.5, text: "Gia đình nghe chuyện từ người khác trước khi nghe từ bạn.", fx: { stress: 14, happiness: -10 } } }),
    ch("Chủ động kể câu chuyện của mình", "Khó nhất và sạch nhất. Một số người rời đi, số còn lại ở lại thật.", { stress: 8, reputation: 7, happiness: 5 }) ] },
  { id: "fan-stalker", title: "Fan quá khích", body: "Một subscriber biết quán cafe bạn hay ngồi. Ranh giới số vừa thành ranh giới thật.", stage: st("cafe","profile","neon","angry","phone",undefined,20), platform: true, cooldown: 10, choices: [
    ch("Báo nền tảng + công an, đổi lịch trình", "An toàn không phải nội dung. Tài khoản kia bị khóa vĩnh viễn.", { stress: 12, money: -200 }),
    ch("Thuê manager lọc DM và bảo mật", "Tiền mua lại giấc ngủ.", { money: -700, stress: -6, energy: 6 }) ] },
  { id: "brand-deal", title: "Hợp đồng tài trợ", body: "Một thương hiệu lớn muốn hình tượng của bạn — kèm điều khoản 'sạch' mọi nền tảng 18+.", stage: st("office","close","noon","neutral","talk","lan",11), platform: true, minTurn: 12, cooldown: 10, choices: [
    ch("Ký, chuyển hướng mainstream", "Tiền ổn định, khán giả mới, và một phần đời phải khép lại.", { money: 4200, reputation: 10, happiness: -3 }),
    ch("Từ chối, giữ độc lập creator", "Không ông chủ nào ngoài thuật toán. Thuật toán cũng là ông chủ khó tính.", { reputation: 5, happiness: 6, stress: 6 }) ] },
  { id: "weights-npc", title: "Góc tạ bên cửa sổ", body: "Bộ tạ điều chỉnh biến căn hộ thành phòng tập nhỏ. Khoa mang theo protein và một giáo án.", stage: st("home","two-shot","dawn","smile","workout","khoa",6), item: "weights", cooldown: 6, choices: [
    ch("Giáo án 12 tuần nghiêm túc", "Số đo thay đổi, tư thế thay đổi, cách người ta nhìn bạn cũng vậy.", { health: 11, energy: 7, reputation: 3 }, { rel: ["khoa", 9] }),
    ch("Tập nhẹ cho khỏe", "Đều đặn thắng cường độ.", { health: 6, stress: -5 }) ] },
  { id: "sofa-movie", title: "Đêm phim đầu tiên", body: "Máy chiếu lên tường, sofa mới, bạn bè chật phòng khách. Căn hộ cuối cùng cũng là nhà.", stage: st("home","wide","golden","smile","sit","an",20), item: "sofa", cooldown: 7, choices: [
    ch("Truyền thống đêm phim hằng tháng", "Khung ảnh trên tường bắt đầu có thêm người.", { happiness: 12, reputation: 4 }, { rel: ["an", 8] }),
    ch("Chỉ hai người và bộ phim cũ", "Có những buổi tối không cần khán giả.", { happiness: 10, stress: -7 }, { rel: ["an", 10] }) ] },
  { id: "sick", title: "Sốt một mình", body: "39 độ, tủ lạnh trống, điện thoại đầy thông báo công việc. Sống một mình có những ngày như thế.", stage: st("home","close","midnight","tired","sit",undefined,21), cooldown: 8, choices: [
    ch("Nhắn cho An/Minh nhờ mua thuốc", "Cháo, thuốc và một người ngồi ghế đọc sách tới khi bạn ngủ.", { health: 6, happiness: 8 }, { rel: ["an", 9] }),
    ch("Tự lo hết, giao hàng tận cửa", "Độc lập tuyệt đối, hơi lạnh.", { money: -180, health: 3, happiness: -4 }) ] },
  { id: "course", title: "Khóa học đổi nghề", body: "Một chứng chỉ AI/creator economy 6 tháng, học buổi tối. Đắt và mệt — hoặc là cánh cửa.", stage: st("home","close","neon","neutral","phone",undefined,21), cooldown: 9, choices: [
    ch("Học đến cùng", "Sáu tháng sau, CV của bạn nói một ngôn ngữ mới.", { money: -1600, energy: -10, reputation: 7 }, { ...AMBITIOUS, delayed: { inTurns: 2, text: "Chứng chỉ mới mở ra một lời mời việc làm tốt hơn.", fx: { money: 2400, career: 1 } } }),
    ch("Tự học miễn phí, chậm mà chắc", "Kiến thức thật, không giấy chứng nhận.", { energy: -5, reputation: 3 }) ] },
  { id: "invest-tip", title: "'Kèo chắc thắng'", body: "Bạn cũ rủ all-in một mã cổ phiếu/crypto 'sắp bay'. Nhóm chat đầy ảnh chụp lãi.", stage: st("cafe","close","neon","surprised","phone","minh",15), cooldown: 8, choices: [
    ch("Chỉ đầu tư phần mất được", "Lãi nhỏ hoặc lỗ nhỏ — bài học thì lớn.", { money: 600, stress: 5 }, { risk: { p: 0.45, text: "Mã đó rơi 60%. May là bạn chỉ vào phần mất được.", fx: { money: -900, stress: 8 } } }),
    ch("All-in theo nhóm", "Một tuần làm vua, một quý làm bài học cho người khác.", { stress: 16 }, { risk: { p: 0.7, text: "Cháy tài khoản gần hết. Nhóm chat im lặng lạ thường.", fx: { money: -4500, happiness: -14 } } }),
    ch("ETF đều đặn, tắt nhóm chat", "Nhạt như nệm tốt. Hiệu quả như nệm tốt.", { money: 500, stress: -4 }) ] },
  { id: "wedding-friend", title: "Đám cưới bạn cũ", body: "Cả nhóm đại học gặp lại. Người đã có con, người vừa ly hôn, người vừa gọi vốn. Bạn đứng ở đâu?", stage: st("bar","wide","golden","smile","dance","minh",19), minTurn: 14, cooldown: 10, choices: [
    ch("Ăn mừng thật lòng, không so sánh", "Một đêm nhảy đến mỏi chân và nhẹ đầu.", { happiness: 12, money: -300, energy: -6 }),
    ch("So sánh rồi về nhà với một kế hoạch mới", "Đố kỵ được chuyển hóa thành nhiên liệu.", { stress: 8, reputation: 4 }, AMBITIOUS) ] },
  { id: "parents-health", title: "Kết quả khám của cha", body: "Mẹ gọi, giọng cố bình tĩnh. Cần phẫu thuật, cần tiền, cần một người con có mặt.", stage: st("home","close","dawn","sad","phone",undefined,6), minTurn: 18, once: true, milestone: true, weight: 6,
    foreshadow: ["Cha ho nhiều hơn trong cuộc gọi gần nhất.", "Mẹ nhắc chuyện đi khám rồi đổi chủ đề.", "Ảnh gia đình mới: cha gầy đi thấy rõ."], choices: [
    ch("Về nhà, lo viện phí và ở lại 2 tuần", "Dự án chờ được. Cha thì không. Bạn chọn đúng thứ không chờ.", { money: -3800, stress: 12, happiness: 6, energy: -10 }),
    ch("Gửi tiền và thuê người chăm tốt nhất", "Mọi thứ chu đáo, trừ sự có mặt của bạn.", { money: -4600, stress: 10, happiness: -6 }) ] },
  { id: "startup-offer", title: "Lời mời startup", body: "Lương thấp hơn, cổ phần, và câu 'chúng ta sẽ thay đổi thị trường'. Minh đã ký rồi.", stage: st("cafe","two-shot","neon","surprised","talk","minh",16), minTurn: 16, cooldown: 12, choices: [
    ch("Nhảy: tuổi này không liều thì bao giờ", "18 tháng điên rồ bắt đầu.", { money: -1500, stress: 14, reputation: 8 }, { ...AMBITIOUS, delayed: { inTurns: 6, text: "Startup gọi vốn thành công — cổ phần của bạn có giá thật.", fx: { money: 9000, reputation: 10 } } }),
    ch("Ở lại nơi ổn định, đầu tư nhỏ", "Giấc ngủ ngon cũng là một loại cổ tức.", { money: -800, stress: -3 }) ] },
  { id: "house-dream", title: "Căn hộ trong mơ rao bán", body: "Đúng khu bạn thích, giá đúng mức làm bạn mất ngủ. Ngân hàng nói: vay được, nếu dám.", stage: st("city","wide","golden","inlove","walk",undefined,17), minTurn: 20, cooldown: 12, choices: [
    ch("Vay và mua — nhà của mình", "Nợ 20 năm và một chiếc chìa khóa nặng hơn mọi thứ bạn từng cầm.", { money: -12000, happiness: 16, stress: 12 }, { flag: "homeowner" }),
    ch("Chờ thêm, tích lũy tiếp", "Kỷ luật hoặc sợ hãi? Chỉ thời gian biết.", { stress: 4, money: 800 }) ] },
  { id: "proposal", title: "Câu hỏi lớn", body: "Ba năm, một chiếc ô, vô số bữa sáng. An đang rửa chén và hát sai lời. Khoảnh khắc bình thường nhất lại là khoảnh khắc rõ ràng nhất.", stage: st("home","close","golden","inlove","idle","an",19), romance: true, minRel: ["an", 78], minTurn: 24, once: true, milestone: true, weight: 7,
    foreshadow: ["An để bàn chải ở nhà bạn từ lâu.", "Hai bạn bắt đầu nói 'nhà mình'.", "Mẹ bạn hỏi số đo nhẫn một cách rất không kín đáo."], choices: [
    ch("Cầu hôn ngay trong bếp, không kịch bản", "Cô ấy khóc cười cùng lúc: “Đang rửa chén mà!” Rồi: “Ừ.”", { happiness: 20, money: -2500, stress: -6 }, { rel: ["an", 18], flag: "engaged", memory: ["an","cau-hon","Lời cầu hôn trong bếp"] }),
    ch("Chờ dịp hoàn hảo hơn", "Hoàn hảo là kẻ thù của thật. Nhưng bạn vẫn còn thời gian.", { stress: 5, happiness: 5 }) ] },
  { id: "baby-talk", title: "Chuyện con cái", body: "“Mình có muốn con không — thật lòng ấy?” Không đáp án nào sai, chỉ có đáp án của hai bạn.", stage: st("home","two-shot","golden","neutral","talk","an",20), romance: true, minTurn: 28, minRel: ["an", 74], cooldown: 10, choices: [
    ch("Muốn — lên kế hoạch tài chính và sức khỏe", "Một chương mới được viết bằng bảng tính và hy vọng.", { happiness: 12, stress: 8, money: -600 }, { flag: "planning_child" }),
    ch("Chưa, hoặc không — và nói rõ với nhau", "Trung thực sớm rẻ hơn trung thực muộn.", { stress: 6, happiness: 5 }) ] },
  { id: "mentor", title: "Người trẻ hỏi bạn", body: "Thực tập sinh 22 tuổi nhìn bạn như bạn từng nhìn chị Lan: “Làm sao anh/chị qua được những năm đầu?”", stage: st("office","two-shot","noon","smile","talk",undefined,11), minTurn: 26, cooldown: 8, choices: [
    ch("Mentor tử tế cả quý", "Dạy người khác là cách nhận ra mình đã đi xa đến đâu.", { reputation: 8, happiness: 9, energy: -5 }),
    ch("Cho lời khuyên ngắn rồi bận tiếp", "Đúng, đủ, và hơi tiếc.", { reputation: 2 }) ] },
  { id: "reunion-minh", title: "Minh trả ân tình", body: "“Hồi cắt giảm, cậu kéo tôi lên. Giờ đến lượt tôi.” Một cơ hội bạn không tự xin được.", stage: st("cafe","two-shot","golden","surprised","talk","minh",18), memoryTag: "cuu-viec", once: true, weight: 6, choices: [
    ch("Nhận cơ hội, làm cho xứng", "Mạng lưới thật là những người nhớ bạn lúc khó.", { money: 3600, career: 1, reputation: 8 }, AMBITIOUS),
    ch("Nhường cho người cần hơn", "Minh lắc đầu cười: “Cậu vẫn vậy.”", { reputation: 9, happiness: 8 }) ] },
  { id: "travel", title: "Chuyến đi không laptop", body: "10 ngày, một ba lô, điện thoại chế độ máy bay. Công việc sẽ sống sót. Bạn thì sao?", stage: st("city","wide","dawn","smile","walk",undefined,6), cooldown: 9, choices: [
    ch("Đi thật, tắt máy thật", "Bạn trở về với 400 tấm ảnh và một cái đầu khác.", { money: -1800, energy: 22, stress: -20, happiness: 14 }),
    ch("Đi nhưng vẫn check việc mỗi tối", "Nửa kỳ nghỉ, nửa văn phòng có view đẹp.", { money: -1500, energy: 8, stress: -6 }) ] },
  { id: "rain-quiet", title: "Một buổi tối bình thường", body: "Mưa, mì gói nâng cấp trứng và hành, playlist cũ. Không biến cố nào cả. Đời cũng cần những quý như thế.", stage: st("home","wide","midnight","neutral","sit",undefined,21), cooldown: 3, weight: 2, choices: [
    ch("Nấu tử tế, ăn chậm, ngủ sớm", "Ấm áp là một kỹ năng.", { energy: 12, stress: -9, happiness: 7, cleanliness: 8 }),
    ch("Dọn lại tủ đồ và khung ảnh", "Bạn thấy mình của mấy năm trước và mỉm cười với họ.", { cleanliness: 22, happiness: 8 }) ] },
  { id: "neighbor", title: "Hàng xóm mới", body: "Người mới chuyển đến gõ cửa với một hộp bánh và câu chuyện đời dài hơn dự kiến.", stage: st("home","two-shot","golden","smile","talk","khoa",18), cooldown: 7, choices: [
    ch("Mời trà, nghe hết", "Thành phố bớt vô danh đi một người.", { happiness: 7, reputation: 2 }),
    ch("Chào lịch sự, giữ ranh giới", "Yên tĩnh cũng là hàng xóm tốt.", { stress: -3 }) ] },
  { id: "salary-talk", title: "Biết lương đồng nghiệp", body: "Bạn tình cờ biết người làm ít hơn hưởng nhiều hơn 30%. Kiến thức này không ngủ yên.", stage: st("office","close","noon","angry","phone",undefined,13), cooldown: 9, choices: [
    ch("Đàm phán bằng dữ liệu thị trường", "Khó chịu 30 phút, công bằng hơn nhiều năm.", { money: 2200, stress: 7, reputation: 3 }, AMBITIOUS),
    ch("Âm thầm chuẩn bị nhảy việc", "Sơ yếu lý lịch cập nhật lúc nửa đêm có vị rất riêng.", { stress: 6 }, { delayed: { inTurns: 2, text: "Lời mời mới đến: lương cao hơn 35%.", fx: { money: 3000, career: 1 } } }) ] },
  { id: "creator-collab", title: "Collab với creator lớn", body: "An — giờ có kênh ảnh film 200 nghìn người theo dõi — rủ bạn làm series chung.", stage: st("cafe","two-shot","golden","smile","photo","an",16), platform: true, cooldown: 8, choices: [
    ch("Làm series tử tế 6 tập", "Khán giả của hai người gặp nhau và ở lại.", { money: 1900, reputation: 10, energy: -8 }, { rel: ["an", 9] }),
    ch("Một tập thử nghiệm thôi", "Nhẹ nhàng, không áp lực lịch đăng.", { reputation: 5, happiness: 6 }) ] },
  { id: "tax-bill", title: "Hóa đơn thuế creator", body: "Thu nhập nhiều nền tảng, phí, chargeback, và một tờ khai thuế không quan tâm bạn mệt.", stage: st("home","close","noon","tired","phone",undefined,10), platform: true, cooldown: 8, choices: [
    ch("Thuê kế toán, làm sạch từ đầu", "Đắt một lần, ngủ ngon nhiều năm.", { money: -1100, stress: -8 }),
    ch("Tự khai lúc 2 giờ sáng", "Tiết kiệm tiền, trả bằng thần kinh.", { energy: -12, stress: 12 }, { risk: { p: 0.35, text: "Sai sót tờ khai: phạt và bổ sung hồ sơ.", fx: { money: -1500, stress: 10 } } }) ] },
  { id: "gym-race", title: "Giải chạy thành phố", body: "Khoa đăng ký cho cả hai cự ly 21 km trước khi hỏi ý bạn.", stage: st("city","wide","dawn","smile","workout","khoa",5), cooldown: 9, choices: [
    ch("Tập và về đích", "Huy chương treo cạnh cửa. Cơ thể nhớ nó có thể làm việc khó.", { health: 12, energy: 6, happiness: 11, reputation: 4 }),
    ch("Cổ vũ ở vạch đích với cà phê", "Vai trò quan trọng không kém.", { happiness: 6 }, { rel: ["khoa", 6] }) ] },
  { id: "old-flame", title: "Người cũ nhắn tin", body: "“Em/anh đang ở thành phố này cuối tuần. Cafe không?” Một câu ngắn, nhiều năm lịch sử.", stage: st("cafe","close","neon","shy","phone",undefined,21), romance: true, minTurn: 12, cooldown: 11, choices: [
    ch("Từ chối rõ ràng, tử tế", "Khép cửa cũng là một hành động yêu thương — với hiện tại.", { stress: -4, happiness: 5 }, { rel: ["an", 7] }),
    ch("Cafe công khai, nói rõ ranh giới", "Hóa ra người cũ chỉ còn là một người quen. Nhẹ nhõm.", { happiness: 6, stress: 4 }),
    ch("Gặp lén 'cho biết'", "Biết rồi thì sao? Một số cánh cửa mở ra chỉ để gió lùa.", { stress: 14, happiness: -6 }, { risk: { p: 0.5, text: "An biết chuyện từ một tấm ảnh bạn chung đăng.", fx: { stress: 16, happiness: -12 } } }) ] },
  { id: "piano-night", title: "Piano và hàng xóm", body: "Bạn tập một bản khó ba tháng. Tối nay hàng xóm gõ tường — để xin nghe tiếp.", stage: st("home","profile","golden","smile","sit",undefined,20), item: "piano", cooldown: 8, choices: [
    ch("Đăng bản thu lên PodWave", "Ít lượt nghe, toàn người thật.", { reputation: 5, happiness: 9 }),
    ch("Giữ âm nhạc cho riêng nhà mình", "Không phải thứ gì đẹp cũng cần khán giả.", { stress: -9, happiness: 8 }) ] },
  { id: "camera-studio", title: "Góc studio hoàn thiện", body: "Đèn, phông, máy ảnh. Căn phòng có một góc trông như tương lai bạn muốn.", stage: st("home","orbit","golden","smile","photo",undefined,15), item: "camera", cooldown: 8, choices: [
    ch("Chụp bộ ảnh hình tượng mới", "Thuật toán thích ánh sáng đẹp. Bạn cũng vậy.", { reputation: 8, money: 700, happiness: 7 }),
    ch("Cho bạn bè mượn studio", "Cộng đồng nhỏ quanh một chiếc đèn.", { reputation: 6, happiness: 9 }) ] },
  { id: "thirty", title: "Sinh nhật 30", body: "Không khủng hoảng như phim. Chỉ là một buổi tối nhìn quanh: những người này, căn phòng này, con người này.", stage: st("home","wide","golden","smile","dance","an",19), minTurn: 32, maxTurn: 35, once: true, milestone: true, weight: 8, choices: [
    ch("Tiệc nhỏ với người thật sự quan trọng", "30 tuổi hóa ra là 22 tuổi cộng bằng chứng mình sống sót được.", { happiness: 16, money: -600, stress: -8 }),
    ch("Một chuyến đi lớn đánh dấu thập kỷ", "Ảnh ở nơi xa, hứa với bản thân ở nơi xa.", { money: -2400, happiness: 14, energy: 12 }) ] },
  { id: "finale", title: "Mười năm", body: "32 tuổi. Khung ảnh trên tường kể hết: phòng trọ, deadline, chiếc ô, những người ở lại. Bạn mở Life Recap và thấy một đời — của riêng mình.", stage: st("home","orbit","dawn","smile","photo","an",8), minTurn: 39, once: true, milestone: true, weight: 99, choices: [
    ch("Xem lại mười năm và cảm ơn tất cả", "Không hoàn hảo. Thật. Và là của bạn.", { happiness: 15, stress: -10 }),
    ch("Đặt mục tiêu thập kỷ tiếp theo", "32 chỉ là phòng trọ của một chương lớn hơn.", { happiness: 12, reputation: 5 }) ] },
  { id: "quiet-quarter", title: "Một quý yên ả", body: "Công việc đều, trời đẹp vừa đủ, không ai nhắn tin lúc 2 giờ sáng. Bạn làm gì với sự yên ả hiếm hoi?", stage: st("home","wide","noon","neutral","idle",undefined,10), cooldown: 2, weight: 1, choices: [
    ch("Đầu tư vào sức khỏe và bạn bè", "Những khoản đầu tư không hiện trên app ngân hàng.", { health: 7, happiness: 8, stress: -6 }),
    ch("Cày thêm để bứt phá", "Yên ả là đường băng.", { money: 1300, energy: -8, stress: 6 }, AMBITIOUS),
    ch("Học một thứ hoàn toàn mới", "Vụng về trở lại — cảm giác trẻ trung nhất.", { happiness: 9, reputation: 3 }) ] },
  { id: "city-night", title: "Thành phố về đêm", body: "Đèn neon, quán ăn khuya, cảm giác mọi thứ vẫn có thể xảy ra ở tuổi này.", stage: st("bar","wide","neon","smile","dance","khoa",22), cooldown: 5, choices: [
    ch("Một đêm hết mình với bạn bè", "Sáng mai hơi đắt, ký ức thì rẻ.", { happiness: 12, energy: -12, money: -350, health: -3 }),
    ch("Về sớm, giữ nhịp sống", "Kỷ luật không ồn ào.", { energy: 8, health: 4 }) ] },
  { id: "work-win", title: "Dự án được ghi nhận", body: "Tên bạn trong email cảm ơn toàn công ty. Chị Lan chỉ gật đầu — ở đây thế là huy chương.", stage: st("office","close","golden","smile","talk","lan",17), cooldown: 6, choices: [
    ch("Chia công cho cả đội công khai", "Người ta nhớ người chia ánh đèn.", { reputation: 9, happiness: 8 }, { rel: ["minh", 8] }),
    ch("Nhận hết, đây là lúc của mình", "Ánh đèn gắt hơn bạn tưởng.", { reputation: 6, stress: 5 }, { rel: ["minh", -6] }) ] },
  { id: "health-check", title: "Khám sức khỏe định kỳ", body: "Bác sĩ nhìn chỉ số rồi nhìn bạn: “Ngủ mấy tiếng một đêm, thật lòng?”", stage: st("city","close","noon","neutral","sit",undefined,9), cooldown: 8, choices: [
    ch("Sửa giấc ngủ và vận động thật sự", "Ba tháng sau chỉ số kể chuyện khác.", { health: 12, energy: 10, money: -300 }),
    ch("Hứa sẽ sửa… từ quý sau", "Quý sau là một nơi rất đông.", { health: -4, stress: 4 }) ] },
  { id: "an-exhibition", title: "Triển lãm của An", body: "Tấm ảnh chiếc ô năm nào treo giữa phòng. Chú thích chỉ ghi: 'Người ở lại.'", stage: st("city","two-shot","golden","inlove","photo","an",18), romance: true, memoryTag: "mua-trien-lam", once: true, weight: 6, choices: [
    ch("Đứng cạnh cô ấy cả buổi tối", "Có những thành công mình chỉ cần có mặt.", { happiness: 14, reputation: 4 }, { rel: ["an", 12] }),
    ch("Mua tấm ảnh đầu tiên được bán", "Nó treo trong nhà bạn từ hôm đó.", { money: -700, happiness: 12 }, { rel: ["an", 10] }) ] },
  { id: "boundary-boss", title: "Tin nhắn 23:47", body: "Sếp nhắn việc 'gấp' không hề gấp, lần thứ tư trong tuần.", stage: st("home","close","midnight","angry","phone","lan",23), cooldown: 7, choices: [
    ch("Trả lời sáng mai, kèm ranh giới rõ ràng", "Tôn trọng bắt đầu từ giờ giấc.", { stress: -8, reputation: 3 }, { rel: ["lan", 4] }),
    ch("Làm ngay cho xong", "Xong việc, và dạy mọi người rằng 23:47 là giờ làm việc.", { energy: -12, stress: 10, reputation: 4 }) ] },
  { id: "savings-goal", title: "Quỹ dự phòng đủ 6 tháng", body: "Con số trên app ngân hàng lần đầu làm bạn thở ra thay vì nín thở.", stage: st("home","close","dawn","smile","phone",undefined,8), minTurn: 8, cooldown: 10, choices: [
    ch("Dám nói không với dự án tệ", "Tiền dự phòng mua được chữ 'không'.", { stress: -12, happiness: 9 }),
    ch("Nâng cấp nhà cửa một chút", "Sống tử tế hơn cũng là mục đích của tiền.", { money: -900, happiness: 10, cleanliness: 10 }) ] },
];

export function eligibleD(s: DioramaState, x: StoryletD): boolean {
  if (x.minTurn !== undefined && s.turn < x.minTurn) return false;
  if (x.maxTurn !== undefined && s.turn > x.maxTurn) return false;
  const last = s.seen[x.id];
  if (last !== undefined && (x.once || s.turn - last < (x.cooldown ?? 6))) return false;
  if (x.adult && !(s.rating === "adult" && s.adultConfirmed && ageOf(s) >= 18)) return false; // khóa cứng 18+
  if (x.romance && s.rating === "safe") return false;
  if (x.item && !s.items.includes(x.item)) return false;
  if (x.dirty && s.stats.cleanliness > 42) return false;
  if (x.platform && !Object.values(s.platforms).some(p => p.joined)) return false;
  if (x.memoryTag && !s.npcs.some(n => n.memories.some(m => m.tag === x.memoryTag))) return false;
  if (x.minRel && (s.npcs.find(n => n.id === x.minRel![0])?.rel ?? 0) < x.minRel[1]) return false;
  if (x.stage.npc && s.npcs.find(n => n.id === x.stage.npc)?.blocked) return false;
  return true;
}

/** Intent chính: SỐNG TIẾP (+1 Quý). Tính lương/thuê/passive/nền tảng/hệ quả
    trì hoãn, phát tín hiệu foreshadowing, NPC chủ động nhắn, rồi dừng ở storylet. */
export function advanceQuarter(prev: DioramaState): { state: DioramaState; storylet: StoryletD | null; notes: string[] } {
  const s = structuredClone(prev);
  const notes: string[] = [];
  if (s.finished) return { state: s, storylet: null, notes };
  s.turn = Math.min(40, s.turn + 1);
  const r = rng(s.seed * 7919 + s.turn * 104729);
  const salary = 3400 + s.career * 1250;
  const rent = ROOMS[s.room]!.rent;
  s.money += salary - rent - 950;
  notes.push(`Quý ${quarterOf(s)}/${yearOf(s)}: lương +$${salary.toLocaleString()}, thuê ${ROOMS[s.room]!.name} −$${rent.toLocaleString()}, sinh hoạt −$950.`);
  s.stats.cleanliness = clamp(s.stats.cleanliness - (dominantMood(s) === "BurnedOut" ? 20 : 11));
  s.stats.energy = clamp(s.stats.energy + 6); s.stats.stress = clamp(s.stats.stress - 3);
  for (const id of s.items) {
    const it = SMART_ITEMS.find(x => x.id === id);
    if (it) applyFxD(s, it.passive);
  }
  if (s.items.length) notes.push(`Smart items (${s.items.length}) tác động thầm lặng cả quý: ${s.items.map(id => SMART_ITEMS.find(x => x.id === id)?.name).join(", ")}.`);
  // nền tảng số: tăng trưởng, doanh thu sau phí, churn, rủi ro
  for (const [id, p] of Object.entries(s.platforms)) {
    if (!p.joined) continue;
    const def = PLATFORMS.find(x => x.id === id)!;
    const quality = 1 + (s.items.includes("camera") ? 0.5 : 0) + (s.items.includes("pc") ? 0.35 : 0);
    const growth = Math.round((120 + p.followers * 0.06 + p.posts * 90) * quality * (0.5 + r()));
    p.followers = Math.max(0, p.followers + growth - Math.round(p.followers * 0.02));
    p.views += Math.round(p.followers * (2 + r() * 6));
    const gross = def.adult
      ? Math.round(p.followers * 0.012 * p.price + p.posts * 140 * quality) // subscription + PPV/tip/DM
      : Math.round(p.followers * 0.02 * quality + p.posts * 60);
    const net = Math.round(gross * (1 - def.fee / 100) * 0.9); // phí nền tảng + thuế dự phòng
    p.revenue += net; s.money += net; p.posts = 0;
    if (net > 0) notes.push(`${def.name}: +${growth.toLocaleString()} người theo dõi, doanh thu ròng $${net.toLocaleString()} (sau phí ${def.fee}% và thuế).`);
    if (def.adult && !p.anonymous && r() < 0.12) notes.push("Một người quen cũ nhận ra hồ sơ 18+ của bạn. Ẩn danh/chặn vùng/watermark vẫn còn kịp.");
  }
  for (const p of s.pending.filter(x => x.at <= s.turn)) {
    applyFxD(s, p.fx); notes.push(`Hệ quả đến hạn: ${p.text}`);
    s.log.unshift({ turn: s.turn, kind: "delayed", text: p.text });
  }
  s.pending = s.pending.filter(x => x.at > s.turn);
  // foreshadowing 2–3 tín hiệu trước biến cố lớn
  for (const x of STORYLETS_D) {
    if (!x.foreshadow || x.minTurn === undefined || s.seen[x.id] !== undefined) continue;
    const d = x.minTurn - s.turn;
    if (d >= 1 && d <= 3) notes.push(`Tín hiệu: ${x.foreshadow[3 - d] ?? x.foreshadow[0]}`);
  }
  const msg = npcInitiates(s, r);
  if (msg) { s.inbox.unshift(msg); notes.push(`${s.npcs.find(n => n.id === msg.npc)?.name} vừa chủ động nhắn tin.`); }
  const pool = STORYLETS_D.filter(x => eligibleD(s, x));
  const weighted = pool.flatMap(x => Array.from({ length: Math.max(1, Math.round((x.weight ?? 2) * (x.item ? 1.8 : 1))) }, () => x));
  const storylet = (s.turn === 1 ? pool.find(x => x.id === "opening-room") : undefined)
    ?? weighted[Math.floor(r() * weighted.length)] ?? STORYLETS_D.find(x => x.id === "quiet-quarter") ?? null;
  if (storylet) s.seen[storylet.id] = s.turn;
  if (s.turn >= 40) s.finished = true;
  s.log.unshift({ turn: s.turn, kind: "quarter", text: notes[0]! });
  return { state: s, storylet, notes };
}

export function chooseD(prev: DioramaState, x: StoryletD, c: ChoiceD): { state: DioramaState; outcome: string } {
  const s = structuredClone(prev);
  const mood = dominantMood(s);
  if (c.lockMood?.includes(mood)) return { state: s, outcome: `Bạn đang ${MOOD_VI[mood]} — lựa chọn này khóa cho tới khi hồi phục.` };
  applyFxD(s, c.fx);
  let outcome = c.out;
  if (c.rel) { const n = s.npcs.find(y => y.id === c.rel![0]); if (n) { n.rel = clamp(n.rel + c.rel[1]); n.trust = clamp(n.trust + Math.round(c.rel[1] / 2)); } }
  if (c.memory) s.npcs.find(y => y.id === c.memory![0])?.memories.push({ tag: c.memory[1], text: c.memory[2], turn: s.turn });
  if (c.delayed) s.pending.push({ at: s.turn + c.delayed.inTurns, text: c.delayed.text, fx: c.delayed.fx });
  if (c.flag && !s.flags.includes(c.flag)) s.flags.push(c.flag);
  if (c.risk && rng(s.seed + s.turn * 31337 + x.id.length * 97)() < c.risk.p) {
    applyFxD(s, c.risk.fx); outcome += ` ${c.risk.text}`;
    if (c.risk.flag && !s.flags.includes(c.risk.flag)) s.flags.push(c.risk.flag);
  }
  s.log.unshift({ turn: s.turn, kind: x.milestone ? "milestone" : x.adult ? "adult" : "story", text: `${x.title} — ${outcome}` });
  return { state: s, outcome };
}

export function buyItemD(prev: DioramaState, id: string): { state: DioramaState; msg: string } {
  const s = structuredClone(prev); const it = SMART_ITEMS.find(x => x.id === id)!;
  if (s.items.includes(id)) return { state: s, msg: "Đã có trong nhà." };
  if ((it.roomMin ?? 0) > s.room) return { state: s, msg: `Cần nâng cấp nhà trước: ${it.name} không vừa ${ROOMS[s.room]!.name}.` };
  if (s.money < it.price) return { state: s, msg: `Chưa đủ tiền: cần $${it.price.toLocaleString()}.` };
  s.money -= it.price; s.items.push(id);
  s.log.unshift({ turn: s.turn, kind: "item", text: `${it.name} về nhà, đặt ở ${it.anchor}. Mở: ${it.unlocks}.` });
  return { state: s, msg: `${it.name} đã đặt ở ${it.anchor}. Hiệu ứng mỗi quý và storylet mới đã mở.` };
}
export function upgradeRoomD(prev: DioramaState): { state: DioramaState; msg: string } {
  const s = structuredClone(prev);
  if (s.room >= 2) return { state: s, msg: "Đã ở mức nhà cao nhất của slice này." };
  const next = ROOMS[s.room + 1]!;
  if (s.money < (next.cost ?? 0)) return { state: s, msg: `Cần $${(next.cost ?? 0).toLocaleString()} cọc + chuyển nhà cho ${next.name}.` };
  s.money -= next.cost ?? 0; s.room = (s.room + 1) as 1 | 2; s.stats.cleanliness = 85;
  applyFxD(s, { happiness: 12, stress: -6 });
  s.log.unshift({ turn: s.turn, kind: "milestone", text: `Chuyển tới ${next.name}. ${next.desc}` });
  return { state: s, msg: `Đã chuyển tới ${next.name}! Diorama, ánh sáng và storylet nhà cửa thay đổi theo.` };
}

/* ---------- Nền tảng số / creator economy ---------- */
export function joinPlatformD(prev: DioramaState, id: string): { state: DioramaState; msg: string } {
  const s = structuredClone(prev); const def = PLATFORMS.find(x => x.id === id)!;
  if (def.adult && !(s.rating === "adult" && s.adultConfirmed && ageOf(s) >= 18))
    return { state: s, msg: "Nền tảng 18+ khóa cứng: cần bật pack Người lớn, xác nhận đủ 18 và nhân vật ≥18." };
  s.platforms[id] ??= { joined: true, followers: def.adult ? 40 : 220, views: 0, revenue: 0, posts: 0, price: 12, anonymous: true, geoBlock: true, watermark: true };
  s.platforms[id]!.joined = true;
  return { state: s, msg: def.adult
    ? `Đã xác minh tuổi/danh tính trên ${def.name}. Ẩn danh, chặn vùng và watermark đang bật. Đặt giá subscription, PPV, tip, DM trả phí trong giới hạn bạn chọn.`
    : `Đã tạo kênh ${def.name} (${def.kind}).` };
}
export function postPlatformD(prev: DioramaState, id: string): { state: DioramaState; msg: string } {
  const s = structuredClone(prev); const p = s.platforms[id]; const def = PLATFORMS.find(x => x.id === id)!;
  if (!p?.joined) return { state: s, msg: "Chưa có kênh." };
  if (s.stats.energy < 14) return { state: s, msg: "Kiệt sức rồi — lịch đăng không đáng một lần gục." };
  p.posts += 1; applyFxD(s, { energy: -9, stress: 4, reputation: 1 });
  return { state: s, msg: def.adult
    ? `Đã lên lịch nội dung trả phí trên ${def.name} (thẻ thống kê, không explicit): subscription $${p.price}/tháng, PPV, tip, DM trong giới hạn đồng thuận. Doanh thu tính khi sang quý.`
    : `Đã sản xuất và lên lịch nội dung ${def.name}. Doanh thu/tăng trưởng tính khi sang quý.` };
}

/* ---------- Thoại NPC chủ động (lãng mạn / 18+, đồng thuận, không explicit) ---------- */
const LINES: Record<string, string[]> = {
  "dịu dàng": ["Hôm nay em/anh đi ngang quán cũ. Bàn cửa sổ trống, tự nhiên nhớ bạn.", "Tối nay rảnh không? Em/anh nấu hơi nhiều cho một người.", "Bạn có biết mình cười thế nào khi mệt không? Em/anh thì biết."],
  "táo bạo": ["Đừng giả vờ không thấy em/anh nhìn bạn ở phòng tập.", "Thứ Sáu này. Bạn, tôi, và không nói chuyện công việc. Dám không?", "Ảnh mới của bạn… nguy hiểm đấy."],
  "ngại ngùng": ["À… hôm nay trời đẹp nhỉ. Ý em/anh là, đi dạo không?", "Em/anh viết rồi xóa tin này ba lần rồi đấy.", "Nếu bạn bận thì thôi, thật đấy. Nhưng nếu không bận…"],
  "hài hước": ["Báo cáo: nhớ bạn đạt 73%, vượt ngưỡng an toàn.", "Tôi vừa thắng một vụ cá cược. Phần thưởng là mời bạn ăn tối.", "Thuật toán cứ đề xuất bạn. Tôi đầu hàng."],
  "lạnh lùng": ["Cafe. 18:30. Đừng đến muộn.", "Bạn làm tốt quý này. Tôi không nói câu đó thường đâu.", "Tôi để trống tối thứ Năm. Hiểu sao thì hiểu."],
};
const LINES_ADULT: Record<string, string[]> = {
  "dịu dàng": ["Em/anh vẫn nghĩ về đêm hôm đó. Không vội gì đâu — chỉ là muốn gần bạn nữa, nếu bạn cũng muốn.", "Tối nay ở lại với em/anh nhé? Mình nói rõ giới hạn trước, như mọi lần.", "Sáng mai em/anh muốn thức dậy cạnh bạn và pha cà phê dở tệ của mình."],
  "táo bạo": ["Tôi nhớ tay bạn trên eo tôi. Thứ Sáu này, nhà tôi — chỉ khi bạn thật sự muốn.", "Đừng gửi ảnh kiểu đó rồi giả vờ vô tội. Qua đây, nếu bạn đồng ý.", "Tôi muốn bạn. Rõ ràng vậy thôi. Bạn quyết định nhịp độ."],
  "ngại ngùng": ["Em/anh… muốn hôn bạn nữa. Và có thể hơn thế, nếu bạn thoải mái.", "Đêm qua em/anh mơ thấy bạn. Đừng cười. Kể không?", "Ở lại nhé? Chỉ ôm thôi cũng được, thật đấy."],
  "hài hước": ["Lịch của tôi trống tối nay và gối nhà tôi đang tuyển người nằm cạnh. Ứng tuyển không?", "Cảnh báo: mức nhớ bạn đã vượt giới hạn lãng mạn thông thường.", "Aftercare lần trước: 10/10. Cho phép đặt lịch tập tiếp theo?"],
  "lạnh lùng": ["Tối nay. Nhà tôi. Chỉ khi bạn muốn — tôi không nhắc lại lần hai.", "Bạn biết tôi muốn gì. Câu trả lời là của bạn.", "Đừng đến muộn. Và mang theo thứ cần mang."],
};
export function npcInitiates(s: DioramaState, r: () => number): DioramaState["inbox"][number] | null {
  if (s.dialogue === "off" || s.rating === "safe" || ageOf(s) < 18) return null;
  const adultOk = s.dialogue === "adult" && s.rating === "adult" && s.adultConfirmed;
  const pool = s.npcs.filter(n => !n.blocked && n.age >= 18 && n.rel >= 38 && !(n.boundary && adultOk));
  if (!pool.length || r() < 0.25) return null;
  const n = pool[Math.floor(r() * pool.length)]!;
  const intimate = adultOk && n.rel >= 58 && n.attraction >= 40;
  const bank = (intimate ? LINES_ADULT : LINES)[n.personality]!;
  let text = bank[Math.floor(r() * bank.length)]!;
  const mem = n.memories.at(-1);
  if (mem && r() > 0.45) text += ` (Vẫn nhớ: ${mem.text.toLowerCase()}.)`;
  if (s.inbox.some(m => m.npc === n.id && m.text === text)) text = bank[(bank.indexOf(text) + 1) % bank.length] ?? text;
  return { id: `m${s.turn}-${n.id}-${Math.floor(r() * 999)}`, npc: n.id, text, turn: s.turn };
}
export function replyD(prev: DioramaState, msgId: string, kind: "intimate" | "romance" | "decline" | "boundary" | "later" | "block"): { state: DioramaState; msg: string } {
  const s = structuredClone(prev);
  const m = s.inbox.find(x => x.id === msgId); if (!m) return { state: s, msg: "" };
  const n = s.npcs.find(x => x.id === m.npc)!;
  m.answered = kind;
  if (kind === "block") { n.blocked = true; return { state: s, msg: `Đã chặn và báo cáo ${n.name}. Vượt giới hạn không bao giờ được thưởng.` }; }
  if (kind === "boundary") { n.boundary = true; n.memories.push({ tag: "ranh-gioi", text: "Bạn đã đặt ranh giới rõ ràng và họ tôn trọng", turn: s.turn }); return { state: s, msg: `${n.name}: “Hiểu rồi. Cảm ơn vì đã nói thẳng.” Ranh giới được tôn trọng.` }; }
  if (kind === "decline") { n.rel = clamp(n.rel - 3); n.memories.push({ tag: "tu-choi", text: "Bạn từng từ chối và họ không ép", turn: s.turn }); return { state: s, msg: `${n.name} tôn trọng lời từ chối, không nhắn dồn dập nữa.` }; }
  if (kind === "later") return { state: s, msg: `Hoãn lại. ${n.name}: “Khi nào sẵn sàng thì nhắn tôi.”` };
  if (kind === "intimate") {
    if (!(s.rating === "adult" && s.adultConfirmed && ageOf(s) >= 18 && n.age >= 18)) return { state: s, msg: "Thoại 18+ đang khóa." };
    n.rel = clamp(n.rel + 8); n.attraction = clamp(n.attraction + 7); applyFxD(s, { happiness: 6, stress: -4 });
    return { state: s, msg: `Cuộc trò chuyện thân mật, đồng thuận rõ ràng với ${n.name} — gợi cảm trong lời thoại, tôn trọng giới hạn, và một cái hẹn riêng được chốt.` };
  }
  n.rel = clamp(n.rel + 6); applyFxD(s, { happiness: 5 });
  return { state: s, msg: `Bạn đáp lại lãng mạn. ${n.name} gửi lại một tấm ảnh hoàng hôn và một cái hẹn cafe.` };
}
