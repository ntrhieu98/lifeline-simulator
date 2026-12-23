// Dữ liệu mở rộng đời sống: kỹ năng, chứng chỉ, địa điểm, shopping, bệnh,
// thư giãn, nhiệm vụ nghề, đối thoại NPC, mặt tối. Mọi thứ dùng chung tiền/
// chỉ số/thời gian/quan hệ của nhân vật — không có "điểm riêng" rời rạc.
import {
Baby, BookOpen, Briefcase, Camera, Car, Coffee, Coins, Cpu, Crown, Dumbbell, Film, Gamepad2,
Gem, GraduationCap, Guitar, Heart, HeartPulse, Home, Landmark, Laptop, Leaf, Mic, Moon,
Music, Palette, PawPrint, Plane, Scale, Shield, Shirt, ShoppingBag, Sparkles, Stethoscope,
Swords, TreePine, Trophy, UtensilsCrossed, Wrench, type LucideIcon,
} from "lucide-react";

export const ICONS: Record<string, LucideIcon> = {
  baby: Baby, book: BookOpen, work: Briefcase, camera: Camera, car: Car, coffee: Coffee,
  coins: Coins, cpu: Cpu, crown: Crown, gym: Dumbbell, film: Film, game: Gamepad2, gem: Gem,
  edu: GraduationCap, guitar: Guitar, heart: Heart, pulse: HeartPulse, home: Home,
  bank: Landmark, laptop: Laptop, leaf: Leaf, mic: Mic, moon: Moon, music: Music,
  art: Palette, pet: PawPrint, plane: Plane, scale: Scale, shield: Shield, shirt: Shirt,
  shop: ShoppingBag, spark: Sparkles, med: Stethoscope, vo: Swords, tree: TreePine,
  trophy: Trophy, food: UtensilsCrossed, tool: Wrench,
};
export const TINTS = [
  "linear-gradient(135deg,#3a2c44,#7a4a6e)", "linear-gradient(135deg,#1c2a44,#2e6e7a)",
  "linear-gradient(135deg,#2c2118,#8a5a2e)", "linear-gradient(135deg,#1e332c,#3a6e4a)",
  "linear-gradient(135deg,#33182a,#7a2e44)", "linear-gradient(135deg,#22262e,#4a5a7a)",
  "linear-gradient(135deg,#2e2a14,#6e6a2e)", "linear-gradient(135deg,#141e33,#3a4a8a)",
];
export const tintOf = (id: string) => TINTS[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length]!;

/* ---------------- Kỹ năng ---------------- */
export interface Skill { id: string; name: string; kind: "mềm" | "cứng" | "nghệ thuật" | "thể chất"; icon: string; where: string; cost: number; minAge: number; opens: string; desc: string }
export const SKILLS: Skill[] = [
  { id: "thanh-nhac", name: "Thanh nhạc", kind: "nghệ thuật", icon: "mic", where: "Lớp thanh nhạc / nhạc viện", cost: 420, minAge: 6, opens: "Ca sĩ, idol, MC", desc: "Hơi thở, quãng giọng, cảm xúc — hát đúng trước khi hát hay." },
  { id: "vo", name: "Võ thuật", kind: "thể chất", icon: "vo", where: "Võ đường", cost: 300, minAge: 6, opens: "Võ sĩ, cảnh sát, tự vệ", desc: "Kỷ luật, phản xạ, tôn trọng đối thủ." },
  { id: "nhay", name: "Nhảy / vũ đạo", kind: "nghệ thuật", icon: "spark", where: "Studio nhảy", cost: 340, minAge: 6, opens: "Vũ công, idol", desc: "Nhịp, cơ thể và sân khấu." },
  { id: "dien-xuat", name: "Diễn xuất", kind: "nghệ thuật", icon: "film", where: "Lớp diễn xuất / sân khấu", cost: 520, minAge: 10, opens: "Diễn viên, đạo diễn", desc: "Sống nhiều cuộc đời trong một cuộc đời." },
  { id: "lap-trinh", name: "Lập trình & AI", kind: "cứng", icon: "cpu", where: "Bootcamp / tự học + mentor", cost: 800, minAge: 12, opens: "Developer, AI engineer, freelance", desc: "Code, hệ thống và ra lệnh cho AI." },
  { id: "ngoai-ngu", name: "Ngoại ngữ", kind: "cứng", icon: "book", where: "Trung tâm ngoại ngữ", cost: 460, minAge: 6, opens: "Dịch thuật, ngoại giao, du lịch", desc: "Mỗi ngôn ngữ là một cuộc đời nữa." },
  { id: "giao-tiep", name: "Giao tiếp & thuyết trình", kind: "mềm", icon: "heart", where: "Câu lạc bộ nói trước công chúng", cost: 260, minAge: 10, opens: "MC, bán hàng, quản lý", desc: "Nói rõ, nghe sâu, thuyết phục không ép buộc." },
  { id: "ban-hang", name: "Bán hàng & marketing", kind: "mềm", icon: "shop", where: "Khóa thực chiến + chợ thật", cost: 380, minAge: 14, opens: "Livestream, affiliate, shop online", desc: "Hiểu người mua hơn chính họ." },
  { id: "kinh-doanh", name: "Kinh doanh & quản trị", kind: "cứng", icon: "work", where: "MBA ngắn hạn / mentor doanh nhân", cost: 1200, minAge: 18, opens: "Khởi nghiệp, CEO, agency", desc: "Dòng tiền, con người, chiến lược." },
  { id: "tai-chinh", name: "Tài chính & đầu tư", kind: "cứng", icon: "coins", where: "Khóa tài chính cá nhân / CFA", cost: 640, minAge: 16, opens: "Ngân hàng, môi giới, trader", desc: "Tiền làm việc thay bạn — nếu bạn hiểu nó." },
  { id: "thiet-ke", name: "Thiết kế & hình ảnh", kind: "nghệ thuật", icon: "art", where: "Studio thiết kế", cost: 480, minAge: 10, opens: "UX/UI, nhiếp ảnh, kiến trúc", desc: "Mắt nhìn, bố cục, màu sắc." },
  { id: "viet", name: "Viết & kể chuyện", kind: "mềm", icon: "book", where: "Xưởng viết", cost: 300, minAge: 10, opens: "Nhà văn, biên kịch, luật", desc: "Chữ đúng chỗ đổi được lòng người." },
  { id: "nau-an", name: "Nấu ăn", kind: "cứng", icon: "food", where: "Trường ẩm thực / bếp nhà hàng", cost: 440, minAge: 12, opens: "Đầu bếp, chủ quán", desc: "Dao, lửa, nêm nếm và ký ức vị giác." },
  { id: "ky-thuat", name: "Kỹ thuật & sửa chữa", kind: "cứng", icon: "tool", where: "Trường nghề", cost: 420, minAge: 14, opens: "Kỹ sư, thợ, xe điện", desc: "Hiểu máy móc từ bên trong." },
  { id: "the-luc", name: "Thể lực & thể thao", kind: "thể chất", icon: "gym", where: "Gym / sân tập", cost: 320, minAge: 8, opens: "PT, vận động viên, cứu hỏa", desc: "Sức mạnh, bền bỉ, kỷ luật cơ thể." },
  { id: "y", name: "Y học & chăm sóc", kind: "cứng", icon: "med", where: "Trường y / bệnh viện thực tập", cost: 1500, minAge: 18, opens: "Bác sĩ, điều dưỡng, dược sĩ", desc: "Kiến thức gánh sinh mạng người khác." },
  { id: "nhac-cu", name: "Nhạc cụ", kind: "nghệ thuật", icon: "guitar", where: "Nhạc viện / thầy riêng", cost: 500, minAge: 6, opens: "Nhạc sĩ, ban nhạc", desc: "Piano, guitar, violin — mười nghìn giờ bắt đầu từ giờ đầu." },
  { id: "lanh-dao", name: "Lãnh đạo & đàm phán", kind: "mềm", icon: "crown", where: "Chương trình lãnh đạo trẻ", cost: 700, minAge: 16, opens: "Quản lý, CEO, ngoại giao", desc: "Khiến người khác muốn đi cùng hướng." },
];
export const skillOf = (id?: string) => SKILLS.find(s => s.id === id);
export const skillLevel = (v: number) => v >= 85 ? "Bậc thầy" : v >= 65 ? "Chuyên gia" : v >= 45 ? "Thành thạo" : v >= 25 ? "Khá" : v > 0 ? "Mới học" : "Chưa học";

/* ---------------- Chứng chỉ / giấy phép hành nghề ---------------- */
export interface Cert { id: string; name: string; cost: number; edu: number; skill?: string; skillMin: number; time: string; where: string }
export const CERTS: Cert[] = [
  { id: "hanh-nghe-y", name: "Chứng chỉ hành nghề y", cost: 2600, edu: 4, skill: "y", skillMin: 35, time: "18 tháng thực hành + kỳ thi quốc gia", where: "Bệnh viện thực tập + Bộ Y tế" },
  { id: "luat", name: "Chứng chỉ hành nghề luật sư", cost: 2200, edu: 4, skill: "viet", skillMin: 30, time: "12 tháng tập sự + thi", where: "Đoàn luật sư" },
  { id: "su-pham", name: "Chứng chỉ sư phạm", cost: 700, edu: 3, skill: "giao-tiep", skillMin: 20, time: "6 tháng", where: "Trường sư phạm" },
  { id: "phi-cong", name: "Bằng phi công thương mại", cost: 24000, edu: 3, skill: "ky-thuat", skillMin: 30, time: "24 tháng + 250 giờ bay", where: "Học viện hàng không" },
  { id: "cloud", name: "Chứng chỉ Cloud / AI chuyên sâu", cost: 900, edu: 2, skill: "lap-trinh", skillMin: 30, time: "4 tháng", where: "Hãng cloud + phòng thi" },
  { id: "ke-toan", name: "Chứng chỉ kế toán trưởng", cost: 800, edu: 3, skill: "tai-chinh", skillMin: 25, time: "8 tháng", where: "Hội kế toán" },
  { id: "moi-gioi", name: "Chứng chỉ môi giới", cost: 600, edu: 2, skill: "ban-hang", skillMin: 20, time: "3 tháng", where: "Sở quản lý ngành" },
  { id: "ngoai-ngu", name: "Chứng chỉ ngoại ngữ C1", cost: 350, edu: 1, skill: "ngoai-ngu", skillMin: 35, time: "1 kỳ thi", where: "Hội đồng khảo thí quốc tế" },
  { id: "an-toan-thuc-pham", name: "An toàn thực phẩm + bếp trưởng", cost: 400, edu: 1, skill: "nau-an", skillMin: 25, time: "3 tháng", where: "Trường ẩm thực" },
  { id: "huan-luyen", name: "Chứng chỉ huấn luyện viên", cost: 500, edu: 1, skill: "the-luc", skillMin: 30, time: "4 tháng", where: "Liên đoàn thể thao" },
  { id: "nghiep-vu", name: "Nghiệp vụ an ninh / cứu hộ", cost: 300, edu: 1, skill: "the-luc", skillMin: 25, time: "9 tháng huấn luyện", where: "Trường nghiệp vụ" },
  { id: "hanh-nghe", name: "Chứng chỉ hành nghề kỹ sư/kiến trúc", cost: 1400, edu: 3, skill: "ky-thuat", skillMin: 30, time: "24 tháng kinh nghiệm + thi", where: "Hội nghề nghiệp" },
  { id: "quan-tri", name: "MBA / quản trị điều hành", cost: 6000, edu: 4, skill: "kinh-doanh", skillMin: 35, time: "18 tháng", where: "Trường kinh doanh" },
  { id: "huong-dan", name: "Thẻ hướng dẫn viên", cost: 350, edu: 2, skill: "ngoai-ngu", skillMin: 25, time: "4 tháng", where: "Sở du lịch" },
  { id: "an-toan", name: "Chứng chỉ an toàn điện", cost: 280, edu: 1, skill: "ky-thuat", skillMin: 20, time: "2 tháng", where: "Trường nghề" },
  { id: "nghe", name: "Chứng chỉ nghề làm đẹp", cost: 300, edu: 0, skill: "giao-tiep", skillMin: 10, time: "6 tháng", where: "Trường nghề" },
];
export const certOf = (id?: string) => CERTS.find(c => c.id === id);

/* ---------------- Địa điểm Khám phá (option theo nhóm) ---------------- */
export interface PlaceAction { t: string; d: string; cost: number; hours: string; fx: Record<string, number>; skill?: string; out: string; minAge?: number }
export interface Place { id: string; name: string; group: string; icon: string; minAge: number; desc: string; npc: string; npcLine: string; hours: string; actions: PlaceAction[]; special?: "hospital" | "casino" | "race" | "prison" | "dark" | "skills" }
const A = (t: string, d: string, cost: number, hours: string, fx: Record<string, number>, out: string, x: Partial<PlaceAction> = {}): PlaceAction => ({ t, d, cost, hours, fx, out, ...x });
export const PLACES: Place[] = [
  { id: "benh-vien", name: "Bệnh viện thành phố", group: "Sức khỏe", icon: "med", minAge: 0, special: "hospital", hours: "24/7 cấp cứu · khám 7:00–17:00", desc: "Tiếp nhận, phòng khám, xét nghiệm, nhà thuốc — bác sĩ và y tá thật trong game.", npc: "BS. Lan Anh", npcLine: "“Em thấy khó chịu từ khi nào? Cứ kể hết, đừng ngại.”", actions: [] },
  { id: "spa", name: "Spa & thiền", group: "Sức khỏe", icon: "leaf", minAge: 14, hours: "9:00–22:00", desc: "Massage lành mạnh, yoga, thiền hơi thở — hồi sức khỏe tinh thần.", npc: "Thầy Minh", npcLine: "“Thở ra chậm thôi. Hôm nay cơ thể em muốn nói gì?”", actions: [
    A("Massage thư giãn", "90 phút thả lỏng toàn thân", 90, "1,5 giờ", { stress: -18, health: 5, happy: 8 }, "Vai gáy nhẹ như chưa từng gánh deadline."),
    A("Khóa thiền cuối tuần", "Tắt điện thoại, ngồi với chính mình", 180, "2 ngày", { stress: -26, happy: 10, smart: 3 }, "Im lặng đủ lâu để nghe được mình."),
    A("Yoga bình minh", "Lớp 6 giờ sáng nhìn ra sông", 35, "1 giờ", { health: 6, stress: -10 }, "Ngày bắt đầu bằng hơi thở thay vì thông báo.")] },
  { id: "cong-vien", name: "Công viên & bờ sông", group: "Ngoài trời", icon: "tree", minAge: 0, hours: "5:00–22:00", desc: "Chạy bộ, picnic, câu lạc bộ sách và những cuộc gặp tình cờ.", npc: "Chú Tư bán nước", npcLine: "“Chạy đều vậy là hơn nửa thành phố rồi đó con.”", actions: [
    A("Chạy bộ ven sông", "5 km lúc hoàng hôn", 0, "45 phút", { health: 6, stress: -9, happy: 5 }, "Mồ hôi và gió sông — thuốc rẻ nhất thế giới."),
    A("Picnic với người thân", "Thảm, đồ ăn nhà làm, không màn hình", 40, "nửa ngày", { happy: 11, social: 7, stress: -8 }, "Tiếng cười dưới tán cây, ảnh không cần filter."),
    A("Câu lạc bộ chạy bộ", "Làm quen cả một cộng đồng", 0, "2 giờ", { social: 9, health: 5 }, "Từ người lạ thành bạn chạy mỗi cuối tuần.")] },
  { id: "ngoai-o", name: "Du lịch ngoại ô", group: "Du lịch", icon: "tree", minAge: 0, hours: "Cuối tuần", desc: "Nông trại, cắm trại, núi và bầu trời đầy sao cách phố một giờ.", npc: "Cô chủ homestay", npcLine: "“Ở đây sóng yếu, nhưng sao thì mạnh lắm.”", actions: [
    A("Cắm trại qua đêm", "Lều, lửa trại, sao băng", 140, "2 ngày", { happy: 14, stress: -18, health: 5 }, "Đêm không wifi, sáng dậy bằng tiếng chim."),
    A("Nông trại & hái trái", "Tay lấm đất, ăn trái tại vườn", 60, "1 ngày", { happy: 10, health: 6 }, "Vị ngọt của thứ mình tự hái."),
    A("Leo núi bình minh", "Xuất phát 4 giờ sáng", 80, "1 ngày", { health: 8, happy: 12, stress: -12 }, "Đỉnh núi lúc mặt trời lên — thành phố nhỏ xíu dưới chân.", { minAge: 10 })] },
  { id: "thu-vien", name: "Thư viện & hiệu sách", group: "Học tập", icon: "book", minAge: 6, hours: "8:00–21:00", desc: "Sách, phòng đọc yên tĩnh và câu lạc bộ đọc sách.", npc: "Chị thủ thư", npcLine: "“Cuốn này em sẽ thích. Tin chị.”", actions: [
    A("Đọc sâu một chủ đề", "Ba cuốn sách, một cuốn sổ tay", 20, "nửa ngày", { smart: 7, stress: -5 }, "Đầu óc sáng ra như cửa sổ vừa lau.", { skill: "viet" }),
    A("Câu lạc bộ sách", "Tranh luận vui với người lạ thành bạn", 0, "2 giờ", { social: 8, smart: 4 }, "Một buổi tối không ai nhìn điện thoại.")] },
  { id: "truong", name: "Trường học / Đại học", group: "Học tập", icon: "edu", minAge: 3, hours: "7:00–18:00", desc: "Lớp học, thư viện, câu lạc bộ, học bổng và những kỳ thi.", npc: "Thầy cố vấn", npcLine: "“Em muốn trở thành ai trong mười năm nữa?”", actions: [
    A("Học chăm một kỳ", "Bài vở, đồ án, thi cử", 0, "1 kỳ", { smart: 8, stress: 6 }, "Bảng điểm đẹp lên, thầy cô nhớ tên bạn."),
    A("Câu lạc bộ trường", "Âm nhạc, robot, tranh biện", 30, "mỗi tuần", { social: 9, happy: 7, smart: 3 }, "Nơi tình bạn dài nhất đời thường bắt đầu."),
    A("Săn học bổng", "Hồ sơ, bài luận, phỏng vấn", 0, "1 tháng", { smart: 4, stress: 8, money: 1200 }, "Học bổng về tay — hoặc một bài học về lần sau.", { minAge: 15 })] },
  { id: "lop-ky-nang", name: "Trung tâm kỹ năng", group: "Học tập", icon: "spark", minAge: 6, special: "skills", hours: "8:00–21:00", desc: "Thanh nhạc, võ, ngoại ngữ, lập trình, nấu ăn… 18 kỹ năng có cấp độ.", npc: "Cô giáo vụ", npcLine: "“Muốn đổi đời thì bắt đầu bằng một kỹ năng.”", actions: [] },
  { id: "cafe2", name: "Cafe & coworking", group: "Sinh hoạt", icon: "coffee", minAge: 12, hours: "7:00–23:00", desc: "Làm việc từ xa, hẹn hò đầu, networking.", npc: "Barista quen", npcLine: "“Vẫn latte ít đá như mọi khi chứ?”", actions: [
    A("Làm việc sâu 4 giờ", "Tai nghe, laptop, không họp", 25, "4 giờ", { smart: 5, money: 220, stress: 4 }, "Xong việc khó nhất tuần trong một buổi sáng."),
    A("Networking khởi nghiệp", "Gặp founder, freelancer, nhà đầu tư", 40, "2 giờ", { social: 10, fame: 3 }, "Ba danh thiếp, một cơ hội thật.", { minAge: 18 })] },
  { id: "cho", name: "Chợ & siêu thị", group: "Sinh hoạt", icon: "shop", minAge: 8, hours: "6:00–22:00", desc: "Thực phẩm tươi, mặc cả và bữa cơm nhà.", npc: "Dì bán rau", npcLine: "“Lấy thêm mớ hành đi, dì cho.”", actions: [
    A("Đi chợ nấu bữa ngon", "Nguyên liệu tươi, tự nấu", 55, "3 giờ", { health: 6, happy: 8 }, "Bữa cơm nhà ngon hơn nhà hàng vì có người chờ.", { skill: "nau-an" }),
    A("Mua sắm tiết kiệm tháng", "Lên danh sách, săn khuyến mãi", 160, "2 giờ", { stress: -6, happy: 4 }, "Tủ lạnh đầy, ví không rỗng.")] },
  { id: "tttm", name: "Trung tâm thương mại", group: "Mua sắm", icon: "shop", minAge: 10, hours: "9:30–22:00", desc: "Thời trang, rạp phim, ăn uống — cửa vào Shopping đầy đủ.", npc: "Nhân viên tư vấn", npcLine: "“Bộ này sinh ra là để cho anh/chị đó.”", actions: [
    A("Xem phim bom tấn", "Bắp rang lớn, ghế đẹp", 35, "3 giờ", { happy: 9, stress: -7 }, "Hai giờ sống trong một thế giới khác."),
    A("Làm mới tủ đồ", "Stylist tư vấn phong cách", 260, "nửa ngày", { looks: 8, happy: 7 }, "Bước ra phố như phiên bản mới của mình.")] },
  { id: "nha-hang", name: "Nhà hàng & phố ẩm thực", group: "Giải trí", icon: "food", minAge: 10, hours: "10:00–23:00", desc: "Từ quán vỉa hè huyền thoại tới fine dining.", npc: "Bếp trưởng", npcLine: "“Món này ngoài menu — chỉ cho khách quen.”", actions: [
    A("Food tour đường phố", "Mười món trong một tối", 45, "1 tối", { happy: 11, social: 6, health: -2 }, "Thành phố ngon nhất khi đi bộ và ăn đứng."),
    A("Fine dining", "Bảy món, rượu vang, kỷ niệm", 240, "1 tối", { happy: 13, looks: 2, social: 5 }, "Một bữa tối sẽ được kể lại nhiều năm.", { minAge: 18 })] },
  { id: "karaoke", name: "Karaoke & phòng thu", group: "Giải trí", icon: "mic", minAge: 14, hours: "12:00–24:00", desc: "Hát với bạn bè hoặc thu bản demo đầu tiên.", npc: "Kỹ thuật viên thu âm", npcLine: "“Giọng em có màu riêng đó. Thu thử một bản không?”", actions: [
    A("Karaoke cùng bạn", "Hát hết mình, quên hết mệt", 60, "3 giờ", { happy: 12, social: 8, stress: -10 }, "Giọng khàn đi, tình bạn đậm lên."),
    A("Thu bản demo", "Một bài hát của riêng bạn", 220, "nửa ngày", { fame: 6, happy: 9 }, "Nghe giọng mình qua loa kiểm âm — rùng mình thật.", { skill: "thanh-nhac" })] },
  { id: "san-khau", name: "Sân khấu / Trường quay", group: "Giải trí", icon: "film", minAge: 12, hours: "Theo lịch diễn", desc: "Kịch, hòa nhạc, casting và ánh đèn.", npc: "Đạo diễn casting", npcLine: "“Diễn lại lần nữa — nhưng thật hơn.”", actions: [
    A("Xem kịch / hòa nhạc", "Ghế đẹp, đêm đáng nhớ", 70, "1 tối", { happy: 10, smart: 3 }, "Nghệ thuật trực tiếp không màn hình nào thay được."),
    A("Thử casting", "Vai phụ trong một dự án thật", 0, "1 ngày", { fame: 5, stress: 7, happy: 6 }, "Đậu hay rớt, bạn đã dám đứng trước ống kính.", { skill: "dien-xuat", minAge: 16 })] },
  { id: "the-thao", name: "Khu thể thao", group: "Thể thao", icon: "trophy", minAge: 8, hours: "5:00–22:00", desc: "Bóng đá, cầu lông, tennis, hồ bơi, võ đường.", npc: "Huấn luyện viên", npcLine: "“Thêm một hiệp nữa. Em làm được.”", actions: [
    A("Đá bóng với đội", "Sân cỏ nhân tạo, kèo chầu nước", 15, "2 giờ", { health: 8, social: 8, happy: 8 }, "Mồ hôi, tiếng cười và một bàn thắng kể mãi."),
    A("Bơi 1 km", "Hồ bơi sáng sớm vắng người", 12, "1 giờ", { health: 9, stress: -11 }, "Nước rửa sạch cả tuần."),
    A("Tập võ đối kháng", "Sparring có bảo hộ", 40, "2 giờ", { health: 7, stress: -8 }, "Mệt rã rời mà đầu óc trong veo.", { skill: "vo", minAge: 12 })] },
  { id: "game-esports", name: "Phòng game / Esports", group: "Giải trí", icon: "game", minAge: 12, hours: "9:00–24:00", desc: "PC cấu hình cao, giải đấu cộng đồng, stream.", npc: "Đội trưởng team", npcLine: "“Vào team không? Thiếu đúng một người như cậu.”", actions: [
    A("Leo rank cùng team", "Phối hợp, call team, clutch", 20, "3 giờ", { happy: 9, social: 7 }, "Thắng chuỗi năm trận — cả phòng game vỗ tay."),
    A("Giải đấu cộng đồng", "Giải thưởng nhỏ, áp lực thật", 30, "1 ngày", { fame: 6, money: 180, stress: 6 }, "Tên bạn lên bảng đấu, clip highlight lan truyền.")] },
  { id: "bao-tang", name: "Bảo tàng & triển lãm", group: "Giải trí", icon: "art", minAge: 6, hours: "9:00–17:30", desc: "Lịch sử, nghệ thuật và những buổi hẹn có gu.", npc: "Hướng dẫn viên", npcLine: "“Bức này có một bí mật ít người để ý…”", actions: [
    A("Xem triển lãm mới", "Đi chậm, nhìn kỹ", 18, "2 giờ", { smart: 6, happy: 7 }, "Ra về với con mắt khác về thành phố.")] },
  { id: "ngan-hang", name: "Ngân hàng", group: "Pháp lý & tiền", icon: "bank", minAge: 15, hours: "8:00–16:30", desc: "Tài khoản, tiết kiệm, vay vốn, tư vấn tài chính.", npc: "Chuyên viên tín dụng", npcLine: "“Hồ sơ của anh/chị khá đẹp. Mình xem hạn mức nhé?”", actions: [
    A("Tư vấn tài chính cá nhân", "Kế hoạch tiết kiệm 5 năm", 0, "1 giờ", { smart: 5, stress: -6 }, "Tiền bạc bớt đáng sợ khi có bản đồ.", { skill: "tai-chinh" }),
    A("Vay tiêu dùng nhỏ", "Duyệt nhanh, lãi thật — cân nhắc kỹ", 0, "1 giờ", { money: 3000, stress: 8 }, "Tiền vào tài khoản, lịch trả nợ vào đầu.", { minAge: 18 })] },
  { id: "co-quan", name: "Cơ quan giấy tờ / Tòa án", group: "Pháp lý & tiền", icon: "scale", minAge: 14, hours: "8:00–17:00", desc: "Hộ tịch, giấy tờ, tư vấn pháp lý. Passport/visa ở Hồ sơ giấy tờ.", npc: "Cán bộ một cửa", npcLine: "“Hồ sơ đủ rồi, hẹn anh/chị tuần sau nhận kết quả.”", actions: [
    A("Tư vấn pháp lý", "Hợp đồng, thừa kế, kinh doanh", 120, "1 giờ", { smart: 4, stress: -7 }, "Hiểu luật trước khi luật hiểu bạn.", { minAge: 18 })] },
  { id: "san-bay", name: "Sân bay / Ga tàu", group: "Du lịch", icon: "plane", minAge: 0, hours: "24/7", desc: "Cửa ngõ đi mọi nơi — đặt vé thật ở Bản đồ / Di chuyển.", npc: "Nhân viên quầy vé", npcLine: "“Chuyến sớm nhất còn ghế cửa sổ đó ạ.”", actions: [
    A("Ngắm máy bay & cà phê", "Đài quan sát sân bay", 15, "2 giờ", { happy: 7, stress: -6 }, "Những chuyến bay của người khác, giấc mơ của mình.")] },
  { id: "casino", name: "Casino hợp pháp", group: "Mặt tối & may rủi", icon: "coins", minAge: 18, special: "casino", hours: "24/7", desc: "Slot, roulette, blackjack — nhà cái luôn có lợi thế. Có tự khóa.", npc: "Dealer", npcLine: "“Đặt cược có trách nhiệm nhé. Nhà cái không vội đâu.”", actions: [] },
  { id: "dua", name: "Trường đua xe & đua ngựa", group: "Mặt tối & may rủi", icon: "car", minAge: 18, special: "race", hours: "Cuối tuần", desc: "Đua xe hợp pháp trên đường đua, đua ngựa có phong độ và cược.", npc: "Bình luận viên", npcLine: "“Ngựa số 7 đang vào phom — nhưng đường đua không hứa gì đâu!”", actions: [] },
  { id: "mat-toi", name: "Khu phố mặt tối", group: "Mặt tối & may rủi", icon: "moon", minAge: 18, special: "dark", hours: "Đêm", desc: "Tiền nhanh và cái giá của nó: điều tra, tòa án, nhà tù. Mô phỏng hệ quả, không hướng dẫn phạm pháp.", npc: "Người không tên", npcLine: "“Việc nhẹ, tiền nhanh. Đừng hỏi nhiều.”", actions: [] },
  { id: "nha-tu", name: "Nhà tù / Trại cải tạo", group: "Pháp lý & tiền", icon: "shield", minAge: 18, special: "prison", hours: "Theo nội quy", desc: "Thụ án, lao động, học nghề, nhiệm vụ cải tạo để xét giảm án.", npc: "Quản giáo", npcLine: "“Ở đây thời gian là thứ duy nhất cậu có nhiều. Dùng cho đáng.”", actions: [] },
  { id: "bar2", name: "Bar / Club đêm", group: "Giải trí", icon: "music", minAge: 18, hours: "19:00–2:00", desc: "Nhạc, bạn mới và những câu chuyện bắt đầu lúc nửa đêm.", npc: "Bartender", npcLine: "“Ly này tôi pha theo tâm trạng của cậu.”", actions: [
    A("Đêm thành phố", "Nhảy, cười, làm quen", 90, "1 đêm", { happy: 12, social: 10, health: -4 }, "Về nhà lúc trời hửng sáng, điện thoại thêm ba số mới."),
    A("Nghe nhạc sống", "Ban nhạc nhỏ, rượu vang nhẹ", 55, "1 tối", { happy: 10, stress: -9 }, "Âm nhạc thật ở khoảng cách hai mét.")] },
  { id: "thu-cung", name: "Công viên thú cưng & trại cứu hộ", group: "Ngoài trời", icon: "pet", minAge: 6, hours: "8:00–18:00", desc: "Chơi với chó mèo, tình nguyện, nhận nuôi.", npc: "Chị cứu hộ", npcLine: "“Bé này chờ nhà mới ba tháng rồi đó.”", actions: [
    A("Tình nguyện chăm thú", "Tắm, dắt đi dạo, dọn chuồng", 0, "nửa ngày", { happy: 12, social: 6, stress: -10 }, "Mệt mà lòng nhẹ tênh.")] },
  { id: "van-phong", name: "Khu văn phòng / Coworking", group: "Công việc", icon: "work", minAge: 16, hours: "8:00–20:00", desc: "Công ty, startup, hội thảo nghề nghiệp.", npc: "HR một startup", npcLine: "“Bên mình đang tìm đúng người như bạn.”", actions: [
    A("Hội thảo nghề nghiệp", "Xu hướng AI, kỹ năng 2026", 35, "nửa ngày", { smart: 6, social: 7 }, "Về nhà với sổ tay kín chữ và hai lời mời cà phê."),
    A("Ngày hội việc làm", "Rải CV, phỏng vấn nhanh", 0, "1 ngày", { social: 8, stress: 5 }, "Ba công ty xin số điện thoại của bạn.", { minAge: 18 })] },
  { id: "nha-cha-me", name: "Nhà cha mẹ / họ hàng", group: "Gia đình", icon: "home", minAge: 0, hours: "Cả ngày", desc: "Cơm nhà, chuyện cũ, người luôn chờ bạn về.", npc: "Mẹ", npcLine: "“Ăn thêm bát nữa đi, gầy đi đấy.”", actions: [A("Về ăn cơm nhà","Cả nhà quây quần",0,"1 buổi",{happy:12,social:9,stress:-8},"Hương vị không nhà hàng nào có."),A("Sửa nhà giúp cha mẹ","Điện nước, sơn lại cổng",120,"1 ngày",{social:11,happy:8},"Cha mẹ khoe khắp xóm.",{minAge:16})] },
  { id: "mam-non", name: "Trường mầm non / tiểu học", group: "Học tập", icon: "baby", minAge: 3, hours: "7:00–17:00", desc: "Sân chơi, lớp học đầu đời, bạn thân đầu tiên.", npc: "Cô giáo", npcLine: "“Hôm nay con muốn làm nghề gì khi lớn?”", actions: [A("Ngày hội ở trường","Văn nghệ, trò chơi, bạn mới",0,"1 ngày",{happy:11,social:8,smart:3},"Ảnh lớp học sẽ theo bạn cả đời.")] },
  { id: "bai-bien", name: "Bãi biển & bờ hồ", group: "Ngoài trời", icon: "tree", minAge: 0, hours: "Cả ngày", desc: "Tắm biển, hải sản, hoàng hôn trên mặt nước.", npc: "Chú cứu hộ", npcLine: "“Sóng hôm nay hiền, bơi trong cờ nhé.”", actions: [A("Tắm biển & hải sản","Cả ngày nắng gió",70,"1 ngày",{happy:14,health:6,stress:-14},"Da rám nắng, lòng nhẹ tênh."),A("Chèo SUP bình minh","Mặt nước như gương",45,"2 giờ",{health:7,happy:10},"Thành phố còn ngủ, bạn đã ở giữa hồ.",{minAge:12})] },
  { id: "be-boi", name: "Bể bơi / sân bóng / võ đường", group: "Sức khỏe", icon: "gym", minAge: 6, hours: "6:00–21:00", desc: "Bơi, bóng đá phủi, võ thuật và yoga.", npc: "Huấn luyện viên", npcLine: "“Kỷ luật thắng động lực, nhớ nhé.”", actions: [A("Bơi 1km","Toàn thân, nhẹ khớp",15,"1 giờ",{health:8,stress:-10},"Nước rửa sạch cả tuần mệt."),A("Bóng đá phủi","Đội xóm, mồ hôi và tiếng cười",10,"2 giờ",{health:7,social:10,happy:9},"Một bàn thắng kể cả tháng."),A("Buổi võ thuật","Đòn thế và tôn trọng",25,"2 giờ",{health:7,smart:3},"Mạnh hơn và điềm tĩnh hơn.",{skill:"vo"})] },
  { id: "cinema", name: "Rạp phim / rạp hát", group: "Giải trí", icon: "film", minAge: 6, hours: "9:00–23:00", desc: "Phim mới, kịch, hòa nhạc — hẹn hò kinh điển.", npc: "Nhân viên rạp", npcLine: "“Suất này ghế đẹp còn ít lắm ạ.”", actions: [A("Xem phim bom tấn","Bắp rang lớn, màn hình khổng lồ",35,"3 giờ",{happy:11,stress:-8},"Hai giờ sống trong thế giới khác."),A("Kịch / hòa nhạc","Nghệ thuật trực tiếp",60,"1 tối",{happy:12,smart:4},"Tiếng vỗ tay thật khác hẳn loa điện thoại.")] },
  { id: "khach-san", name: "Khách sạn / resort", group: "Du lịch", icon: "home", minAge: 18, hours: "24/7", desc: "Staycation, hồ bơi vô cực, bữa sáng lười.", npc: "Lễ tân", npcLine: "“Phòng view thành phố của anh chị đã sẵn sàng.”", actions: [A("Staycation cuối tuần","Ngủ nướng, spa, buffet",420,"2 ngày",{happy:15,stress:-20},"Du lịch không cần đi xa.")] },
  { id: "chua", name: "Chùa / nhà thờ / nơi thờ tự", group: "Gia đình", icon: "leaf", minAge: 0, hours: "5:00–20:00", desc: "Tĩnh tâm, lễ hội, cộng đồng và từ thiện.", npc: "Người trông coi", npcLine: "“Vào đây ai cũng chậm lại một chút.”", actions: [A("Tĩnh tâm & làm công quả","Quét sân, nấu cơm từ thiện",0,"nửa ngày",{stress:-16,happy:9,social:7},"Lòng yên như mặt hồ sáng sớm.")] },
  { id: "salon", name: "Salon tóc & làm đẹp", group: "Sức khỏe", icon: "spark", minAge: 12, hours: "9:00–21:00", desc: "Cắt nhuộm, chăm da, đổi diện mạo.", npc: "Stylist", npcLine: "“Tin em, kiểu này sinh ra cho khuôn mặt này.”", actions: [A("Đổi diện mạo","Tóc mới, da mới, tự tin mới",120,"3 giờ",{looks:9,happy:8},"Gương thang máy hôm nay rất thân thiện.")] },
  { id: "nong-trai", name: "Nông trại / xưởng / garage", group: "Công việc", icon: "tool", minAge: 12, hours: "6:00–18:00", desc: "Đất, máy móc, độ xe và nghề thủ công.", npc: "Chú thợ cả", npcLine: "“Máy móc không nói dối, chỉ người mới nói dối.”", actions: [A("Học sửa máy / độ xe","Tay lấm dầu, đầu sáng ra",60,"1 ngày",{smart:6,happy:7},"Tiếng máy nổ đều là âm nhạc.",{skill:"ky-thuat"}),A("Một ngày làm nông","Gieo, tưới, thu hoạch",0,"1 ngày",{health:6,happy:9,stress:-10},"Mồ hôi thật, cơm ngon thật.")] },
  { id: "canh-sat", name: "Đồn cảnh sát / bưu điện / hành chính", group: "Pháp lý & tiền", icon: "shield", minAge: 14, hours: "Giờ hành chính", desc: "Giấy tờ, khai báo, thủ tục đời thường.", npc: "Cán bộ tiếp dân", npcLine: "“Hồ sơ đủ rồi, hẹn anh chị tuần sau.”", actions: [A("Làm thủ tục giấy tờ","Xếp hàng và kiên nhẫn",20,"nửa ngày",{stress:6,smart:3},"Xong một việc treo lơ lửng cả tháng.")] },
  { id: "nghia-trang", name: "Nghĩa trang / nhà tang lễ", group: "Gia đình", icon: "leaf", minAge: 6, hours: "6:00–18:00", desc: "Thăm người đã khuất, nhớ mình từ đâu tới.", npc: "Ông quản trang", npcLine: "“Người ta sống tiếp trong chuyện mình kể.”", actions: [A("Thăm mộ người thân","Hoa tươi, chuyện cũ",25,"nửa ngày",{happy:4,stress:-8,social:6},"Buồn mà ấm — gia đình dài hơn một đời người.")] },
  { id: "khu-dan-cu", name: "Khu dân cư & hàng xóm", group: "Gia đình", icon: "home", minAge: 0, hours: "Cả ngày", desc: "Hẻm nhỏ, quán nước, người biết tên nhau.", npc: "Bà hàng xóm", npcLine: "“Lớn tướng rồi! Vào uống nước con.”", actions: [A("Trà đá đầu hẻm","Chuyện xóm chuyện đời",5,"2 giờ",{social:10,happy:8},"Cộng đồng thật bắt đầu từ cái ghế nhựa.",{minAge:10})] },
];

/* ---------------- Shopping ---------------- */
export interface ShopItem { id: string; name: string; cat: string; icon: string; price: number; desc: string; use: string; fx: Record<string, number>; minAge?: number; kind: string; specs: string;
  /** Phân loại nhiều cấp + chi tiết nguồn thực tế (catalogReal.ts). */
  dept?: string; sub?: string; brand?: string; year?: string; detail?: [string, string][];
  source?: string; checked?: string; priceNote?: string; sourceDate?: string }
const SI = (id: string, name: string, cat: string, icon: string, price: number, specs: string, use: string, fx: Record<string, number>, x: Partial<ShopItem> = {}): ShopItem =>
  ({ id, name, cat, icon, price, specs, use, fx, desc: specs, kind: cat, ...x });
export const SHOP_ITEMS: ShopItem[] = [
  SI("ao-da", "Áo khoác da thật", "Thời trang", "shirt", 420, "Da cừu, lót lụa, form cropped", "Mặc đi phố/hẹn hò: +ngoại hình, tự tin", { looks: 6, happy: 5 }),
  SI("vest", "Vest may đo", "Thời trang", "shirt", 680, "Len Ý, may theo số đo, hai lần thử", "Phỏng vấn, họp lớn, đám cưới", { looks: 7, social: 4 }),
  SI("vay-da-hoi", "Váy dạ hội", "Thời trang", "spark", 540, "Chiffon nhiều lớp, đính tay", "Tiệc, thảm đỏ, kỷ niệm", { looks: 8, happy: 6 }),
  SI("sneaker", "Sneaker giới hạn", "Thời trang", "spark", 280, "Bản collab, hộp đánh số", "Street style, sưu tầm, giữ giá", { looks: 5, fame: 3 }),
  SI("tui-xach", "Túi xách da cao cấp", "Thời trang", "shop", 890, "Da bê, khóa mạ vàng", "Đi làm, tiệc, tín hiệu đẳng cấp", { looks: 6, fame: 4 }),
  SI("dong-ho", "Đồng hồ cơ Thụy Sĩ", "Trang sức", "gem", 4200, "Máy cơ tự động, kính sapphire", "Phòng họp, di sản, giữ giá", { looks: 5, fame: 6 }),
  SI("nhan-bac", "Nhẫn bạc kỷ niệm", "Trang sức", "gem", 160, "Bạc 925, khắc tên", "Tặng người yêu — cột mốc nhỏ", { happy: 4 }, { kind: "nhan" }),
  SI("nhan-vang", "Nhẫn cầu hôn vàng 18K", "Trang sức", "gem", 1800, "Vàng 18K, kim cương 0,5 ct", "Cầu hôn khi đủ cam kết + tin tưởng", { happy: 6 }, { kind: "nhan-cuoi" }),
  SI("nhan-kim-cuong", "Nhẫn kim cương 1,5 ct", "Trang sức", "crown", 9500, "Kim cương 1,5 ct, kiểm định GIA", "Cầu hôn trong mơ, tài sản giữ giá", { happy: 9, fame: 5 }, { kind: "nhan-cuoi" }),
  SI("day-chuyen", "Dây chuyền ngọc trai", "Trang sức", "gem", 640, "Ngọc trai nước ngọt tuyển chọn", "Tặng mẹ/người yêu, tiệc tối", { looks: 5 }),
  SI("laptop-pro2", "Laptop trạm làm việc", "Điện tử & công cụ", "laptop", 2400, "64GB RAM, GPU rời, OLED 240Hz", "Code, AI, dựng phim, freelance kiếm tiền", { smart: 5, money: 0 }, { kind: "laptop" }),
  SI("pc-gaming", "PC gaming + màn 4K", "Điện tử & công cụ", "game", 3100, "GPU flagship, tản nước, 4K 165Hz", "Game, stream, render 3D", { happy: 9, fame: 3 }),
  SI("may-anh", "Máy ảnh full-frame", "Điện tử & công cụ", "camera", 1900, "45MP, quay 8K, ống 24-70 f/2.8", "Creator, nhiếp ảnh dịch vụ", { fame: 6, smart: 3 }),
  SI("mic-thu", "Bộ thu âm tại nhà", "Điện tử & công cụ", "mic", 720, "Mic condenser, interface, tiêu âm", "Podcast, ca hát, livestream", { fame: 5 }),
  SI("guitar", "Guitar acoustic gỗ thịt", "Nhạc cụ & sáng tạo", "guitar", 560, "Gỗ spruce/rosewood", "Tập nhạc, biểu diễn, sáng tác", { happy: 7, smart: 3 }),
  SI("piano", "Piano điện phím nặng", "Nhạc cụ & sáng tạo", "music", 1400, "88 phím, mẫu grand piano", "Nhạc cụ, sáng tác, dạy kèm", { happy: 8, smart: 4 }),
  SI("bo-dung-cu", "Bộ dụng cụ sửa chữa pro", "Điện tử & công cụ", "tool", 380, "240 món, máy khoan không chổi than", "Sửa nhà, nghề tay, tiết kiệm thợ", { smart: 3, happy: 4 }),
  SI("xe-dap", "Xe đạp thể thao carbon", "Xe cộ", "car", 1600, "Khung carbon 7,4kg, group điện", "Thể thao, đi làm, đua phong trào", { health: 8, happy: 6 }),
  SI("sofa", "Sofa da phòng khách", "Nội thất", "home", 1500, "Da thật, 3 chỗ, đệm lông vũ", "Nhà đẹp hơn, tiếp khách, thư giãn", { happy: 7, stress: -5 }),
  SI("giuong", "Giường + nệm cao cấp", "Nội thất", "moon", 1200, "Nệm memory foam, khung gỗ sồi", "Ngủ sâu: hồi sức khỏe mỗi đêm", { health: 7, stress: -8 }),
  SI("bep", "Bếp thông minh", "Nội thất", "food", 2600, "Bếp từ, lò nướng hơi, tủ lạnh AI", "Nấu ăn ngon, tiệc tại nhà", { happy: 8, health: 4 }),
  SI("gym-nha", "Phòng gym tại nhà", "Nội thất", "gym", 1900, "Rack, tạ điều chỉnh, máy chạy", "Tập mỗi ngày không cần ra phố", { health: 10, looks: 5 }),
  SI("studio", "Studio livestream", "Nội thất", "camera", 2200, "Đèn, phông, 3 camera, bàn mixer", "Livestream/creator chuyên nghiệp", { fame: 9 }),
  SI("hoa", "Bó hoa tươi lớn", "Quà tặng", "heart", 65, "Hoa nhập, giao trong ngày", "Tặng người yêu/mẹ: +sức hút, tin tưởng", { happy: 3 }, { kind: "qua" }),
  SI("socola", "Hộp socola thủ công", "Quà tặng", "heart", 48, "24 viên, cacao đơn nguồn", "Quà nhỏ đúng lúc", { happy: 3 }, { kind: "qua" }),
  SI("nuoc-hoa", "Nước hoa niche", "Quà tặng", "spark", 240, "100ml, lưu hương 10 giờ", "Quà sang, dấu ấn cá nhân", { looks: 4 }, { kind: "qua" }),
  SI("chuyen-du-lich", "Kỳ nghỉ biển 5 ngày cho hai người", "Quà tặng", "plane", 1600, "Resort 5 sao, vé + phòng", "Kỷ niệm, hâm nóng quan hệ", { happy: 12 }, { kind: "qua" }),
  SI("cho-corgi", "Chó corgi (nhận nuôi có giấy)", "Thú cưng", "pet", 700, "Đã tiêm phòng, huấn luyện cơ bản", "Bạn đồng hành 12+ năm", { happy: 12, stress: -9 }, { kind: "thu-cung" }),
  SI("meo", "Mèo Anh lông ngắn", "Thú cưng", "pet", 520, "Hiền, hợp căn hộ", "Ấm nhà, giảm stress", { happy: 10, stress: -8 }, { kind: "thu-cung" }),
  SI("khoa-hoc", "Khóa học online trọn đời", "Dịch vụ", "edu", 300, "AI, kinh doanh, ngoại ngữ", "Học mọi lúc: +trí tuệ", { smart: 7 }),
  SI("pt-rieng", "Gói PT riêng 3 tháng", "Dịch vụ", "gym", 900, "Giáo án + dinh dưỡng cá nhân", "Lột xác cơ thể", { health: 11, looks: 8 }),
  SI("tham-my", "Liệu trình da chuyên sâu", "Dịch vụ", "spark", 1100, "Bác sĩ da liễu, 6 buổi", "Da khỏe, tự tin trước ống kính", { looks: 9, happy: 5 }, { minAge: 18 }),
  SI("bao-hiem", "Bảo hiểm sức khỏe cao cấp / năm", "Dịch vụ", "shield", 850, "Khám chữa bệnh, viện tư, nha khoa", "Bệnh viện giảm 80% chi phí", { stress: -8 }, { kind: "bao-hiem" }),
  SI("xe-may2", "Xe máy ga 160cc", "Xe cộ", "car", 2400, "ABS, smart key — model 3D ở showroom", "Đi phố, shipper (cần bằng lái)", { happy: 7, social: 4 }, { minAge: 18, kind: "motorbike" }),
  SI("o-to2", "Ô tô điện gia đình", "Xe cộ", "car", 36000, "602 km/lần sạc — model 3D ở showroom", "Gia đình, road trip, dịch vụ", { happy: 11, social: 5 }, { minAge: 18, kind: "car" }),
  SI("can-ho2", "Căn hộ trung tâm", "Nhà đất", "home", 145000, "2 phòng ngủ, xem dollhouse ở Nhà của tôi", "Ở, cho thuê, di sản", { happy: 14, stress: -6 }, { minAge: 18, kind: "nha" }),
  SI("nha-pho2", "Nhà phố 4 tầng", "Nhà đất", "crown", 390000, "Mặt tiền, sân thượng, garage", "Đa thế hệ, mặt bằng, di sản", { happy: 15, fame: 8 }, { minAge: 18, kind: "nha" }),
  SI("dat-ven", "Đất ven đô 300 m²", "Nhà đất", "leaf", 68000, "Sổ riêng, gần vành đai mới", "Đầu tư dài hạn, nhà vườn", { happy: 6 }, { minAge: 18, kind: "nha" }),
  SI("xe-so", "Xe số phổ thông 110cc", "Xe máy", "car", 1100, "110cc, 65 km/l, bền bỉ · đăng ký + biển số + bảo hiểm", "Đi làm, shipper, phượt; cần bằng lái xe máy", { happy: 8, social: 4 }, { minAge: 18 }),
  SI("tay-ga", "Tay ga đô thị 125cc", "Xe máy", "car", 1800, "125cc, cốp lớn, ABS · đăng ký + biển số + bảo hiểm", "Đi làm, shipper, phượt; cần bằng lái xe máy", { happy: 8, social: 4 }, { minAge: 18 }),
  SI("con-tay", "Côn tay 150cc", "Xe máy", "car", 2400, "150cc, 6 số, thể thao · đăng ký + biển số + bảo hiểm", "Đi làm, shipper, phượt; cần bằng lái xe máy", { happy: 8, social: 4 }, { minAge: 18 }),
  SI("naked", "Naked bike 300cc", "Xe máy", "car", 5200, "300cc, 2 xi-lanh · đăng ký + biển số + bảo hiểm", "Đi làm, shipper, phượt; cần bằng lái xe máy", { happy: 8, social: 4 }, { minAge: 18 }),
  SI("sport-bike", "Sportbike 650cc", "Xe máy", "car", 9800, "650cc, 67 mã lực · đăng ký + biển số + bảo hiểm", "Đi làm, shipper, phượt; cần bằng lái xe máy", { happy: 8, social: 4 }, { minAge: 18 }),
  SI("cruiser", "Cruiser 500cc", "Xe máy", "car", 7600, "500cc, dáng cổ điển · đăng ký + biển số + bảo hiểm", "Đi làm, shipper, phượt; cần bằng lái xe máy", { happy: 8, social: 4 }, { minAge: 18 }),
  SI("xe-dien", "Xe máy điện", "Xe máy", "car", 2100, "Pin 120 km, sạc nhanh · đăng ký + biển số + bảo hiểm", "Đi làm, shipper, phượt; cần bằng lái xe máy", { happy: 8, social: 4 }, { minAge: 18 }),
  SI("xe-may-cu", "Xe máy cũ đã kiểm định", "Xe máy", "car", 550, "Đã qua 3 đời chủ, máy còn êm · đăng ký + biển số + bảo hiểm", "Đi làm, shipper, phượt; cần bằng lái xe máy", { happy: 8, social: 4 }, { minAge: 18 }),
  SI("hatchback", "Hatchback đô thị", "Ô tô", "car", 14000, "1.2L, nhỏ gọn, tiết kiệm · biển số, bảo hiểm, bảo dưỡng định kỳ", "Đưa đón, road trip, vị thế; cần bằng lái ô tô, vay trả góp được", { happy: 10, looks: 4, social: 5 }, { minAge: 18 }),
  SI("sedan", "Sedan gia đình", "Ô tô", "car", 24000, "1.5L turbo, 5 sao an toàn · biển số, bảo hiểm, bảo dưỡng định kỳ", "Đưa đón, road trip, vị thế; cần bằng lái ô tô, vay trả góp được", { happy: 10, looks: 4, social: 5 }, { minAge: 18 }),
  SI("suv", "SUV 7 chỗ", "Ô tô", "car", 38000, "2.0L AWD, cốp khổng lồ · biển số, bảo hiểm, bảo dưỡng định kỳ", "Đưa đón, road trip, vị thế; cần bằng lái ô tô, vay trả góp được", { happy: 10, looks: 4, social: 5 }, { minAge: 18 }),
  SI("mpv", "MPV 7 chỗ", "Ô tô", "car", 30000, "Cửa lùa, ghế thương gia · biển số, bảo hiểm, bảo dưỡng định kỳ", "Đưa đón, road trip, vị thế; cần bằng lái ô tô, vay trả góp được", { happy: 10, looks: 4, social: 5 }, { minAge: 18 }),
  SI("pickup", "Pickup bán tải", "Ô tô", "car", 34000, "Diesel, chở 1 tấn · biển số, bảo hiểm, bảo dưỡng định kỳ", "Đưa đón, road trip, vị thế; cần bằng lái ô tô, vay trả góp được", { happy: 10, looks: 4, social: 5 }, { minAge: 18 }),
  SI("ev", "Ô tô điện tầm xa", "Ô tô", "car", 36000, "Pin 480 km, tự lái cấp 2 · biển số, bảo hiểm, bảo dưỡng định kỳ", "Đưa đón, road trip, vị thế; cần bằng lái ô tô, vay trả góp được", { happy: 10, looks: 4, social: 5 }, { minAge: 18 }),
  SI("coupe", "Coupe thể thao", "Ô tô", "car", 62000, "3.0L, 0-100 trong 4,6 giây · biển số, bảo hiểm, bảo dưỡng định kỳ", "Đưa đón, road trip, vị thế; cần bằng lái ô tô, vay trả góp được", { happy: 10, looks: 4, social: 5 }, { minAge: 18 }),
  SI("xe-sang", "Sedan hạng sang", "Ô tô", "car", 98000, "Ghế massage, loa 18 kênh · biển số, bảo hiểm, bảo dưỡng định kỳ", "Đưa đón, road trip, vị thế; cần bằng lái ô tô, vay trả góp được", { happy: 10, looks: 4, social: 5 }, { minAge: 18 }),
  SI("o-to-cu", "Ô tô cũ 8 năm", "Ô tô", "car", 8000, "120.000 km, đã kiểm định · biển số, bảo hiểm, bảo dưỡng định kỳ", "Đưa đón, road trip, vị thế; cần bằng lái ô tô, vay trả góp được", { happy: 10, looks: 4, social: 5 }, { minAge: 18 }),
  SI("corgi", "Chó Corgi", "Thú cưng", "pet", 900, "Chân ngắn, thông minh, rụng lông · sức khỏe tốt, sổ tiêm", "Bạn đồng hành; tốn thức ăn/thú y mỗi năm, chăm sóc và huấn luyện", { happy: 12, stress: -9 }, { kind: "thu-cung" }),
  SI("golden", "Chó Golden Retriever", "Thú cưng", "pet", 1100, "Hiền, yêu trẻ em, cần vận động · sức khỏe tốt, sổ tiêm", "Bạn đồng hành; tốn thức ăn/thú y mỗi năm, chăm sóc và huấn luyện", { happy: 12, stress: -9 }, { kind: "thu-cung" }),
  SI("shiba", "Chó Shiba", "Thú cưng", "pet", 1300, "Độc lập, sạch, cứng đầu đáng yêu · sức khỏe tốt, sổ tiêm", "Bạn đồng hành; tốn thức ăn/thú y mỗi năm, chăm sóc và huấn luyện", { happy: 12, stress: -9 }, { kind: "thu-cung" }),
  SI("poodle", "Chó Poodle", "Thú cưng", "pet", 800, "Ít rụng lông, lanh lợi · sức khỏe tốt, sổ tiêm", "Bạn đồng hành; tốn thức ăn/thú y mỗi năm, chăm sóc và huấn luyện", { happy: 12, stress: -9 }, { kind: "thu-cung" }),
  SI("meo-anh", "Mèo Anh lông ngắn", "Thú cưng", "pet", 700, "Tròn, điềm tĩnh · sức khỏe tốt, sổ tiêm", "Bạn đồng hành; tốn thức ăn/thú y mỗi năm, chăm sóc và huấn luyện", { happy: 12, stress: -9 }, { kind: "thu-cung" }),
  SI("meo-muop", "Mèo mướp nhận nuôi", "Thú cưng", "pet", 80, "Từ trại cứu hộ, đã tiêm phòng · sức khỏe tốt, sổ tiêm", "Bạn đồng hành; tốn thức ăn/thú y mỗi năm, chăm sóc và huấn luyện", { happy: 12, stress: -9 }, { kind: "thu-cung" }),
  SI("chim", "Vẹt cảnh", "Thú cưng", "pet", 350, "Nói được vài câu · sức khỏe tốt, sổ tiêm", "Bạn đồng hành; tốn thức ăn/thú y mỗi năm, chăm sóc và huấn luyện", { happy: 12, stress: -9 }, { kind: "thu-cung" }),
  SI("ca-canh", "Bể cá thủy sinh", "Thú cưng", "pet", 500, "60 lít, đèn LED, lọc ngoài · sức khỏe tốt, sổ tiêm", "Bạn đồng hành; tốn thức ăn/thú y mỗi năm, chăm sóc và huấn luyện", { happy: 12, stress: -9 }, { kind: "thu-cung" }),
  SI("hamster", "Hamster", "Thú cưng", "pet", 60, "Nhỏ, đêm chạy bánh xe · sức khỏe tốt, sổ tiêm", "Bạn đồng hành; tốn thức ăn/thú y mỗi năm, chăm sóc và huấn luyện", { happy: 12, stress: -9 }, { kind: "thu-cung" }),
  SI("tho", "Thỏ cảnh", "Thú cưng", "pet", 120, "Mềm, cần không gian chạy · sức khỏe tốt, sổ tiêm", "Bạn đồng hành; tốn thức ăn/thú y mỗi năm, chăm sóc và huấn luyện", { happy: 12, stress: -9 }, { kind: "thu-cung" }),
  SI("rua", "Rùa cảnh", "Thú cưng", "pet", 150, "Sống lâu hơn cả kế hoạch của bạn · sức khỏe tốt, sổ tiêm", "Bạn đồng hành; tốn thức ăn/thú y mỗi năm, chăm sóc và huấn luyện", { happy: 12, stress: -9 }, { kind: "thu-cung" }),
  SI("sneaker", "Sneaker giới hạn", "Thời trang", "shirt", 260, "Da thật, đế êm, bản giới hạn", "Phố, hẹn hò, sưu tầm", { happy: 8 }),
  SI("tui-xach", "Túi xách da", "Thời trang", "shop", 540, "Da nguyên tấm, thủ công", "Đi làm, tặng người thương", { happy: 8 }),
  SI("dong-ho-co", "Đồng hồ cơ", "Trang sức", "gem", 1800, "Máy tự động, kính sapphire", "Vị thế thầm lặng", { happy: 8 }),
  SI("phone-pro", "Điện thoại flagship", "Điện tử & công cụ", "cpu", 1150, "Camera 200MP, chip mới nhất", "Chụp, quay, creator, làm việc", { happy: 8 }),
  SI("pc-gaming", "PC gaming / AI", "Điện tử & công cụ", "cpu", 2400, "GPU lớn, 64GB RAM", "Game, render, train model nhỏ", { happy: 8 }),
  SI("camera", "Máy ảnh mirrorless", "Điện tử & công cụ", "camera", 1600, "Full-frame, ống 35mm", "Nhiếp ảnh, content", { happy: 8 }),
  SI("sofa", "Sofa da phòng khách", "Nội thất", "home", 1300, "Da thật 3 chỗ", "Nhà thành tổ ấm", { happy: 8 }),
  SI("smart-home", "Bộ nhà thông minh", "Nội thất", "cpu", 700, "Đèn, khóa, rèm, cảm biến", "Tiện nghi mỗi ngày", { happy: 8 }),
  SI("dan-gym", "Giàn gym tại nhà", "Thể thao", "gym", 1500, "Rack, tạ 140kg, ghế", "Tập không cần ra phố", { happy: 8 }),
  SI("xe-dap", "Xe đạp đường trường", "Thể thao", "gym", 900, "Khung carbon, 8,2 kg", "Sức khỏe, cộng đồng", { happy: 8 }),
  SI("piano", "Piano điện cao cấp", "Nhạc cụ & sáng tạo", "music", 1900, "88 phím nặng, âm thanh grand", "Thanh nhạc, sáng tác", { happy: 8 }),
  SI("khoa-sau", "Khóa học chuyên sâu 1 năm", "Học tập & dịch vụ", "edu", 1200, "Mentor, chứng chỉ, dự án thật", "Thăng hạng nghề nghiệp", { happy: 8 }),
  SI("goi-kham", "Gói khám sức khỏe toàn diện", "Học tập & dịch vụ", "med", 450, "Xét nghiệm, tầm soát, bác sĩ riêng", "Phòng bệnh hơn chữa", { happy: 8 }),
  SI("dat-nen", "Đất nền ngoại ô", "Nhà đất", "home", 65000, "120 m², sổ riêng", "Tích lũy dài hạn", { happy: 8 }),
  SI("can-ho-cao", "Căn hộ view sông", "Nhà đất", "home", 180000, "3 phòng ngủ, tầng cao", "Sống hoặc cho thuê", { happy: 8 }),
];
export const SHOP_CATS = ["Tất cả", ...new Set(SHOP_ITEMS.map(i => i.cat))];

/* ---------------- Bệnh & điều trị ---------------- */
export const DISEASES: Record<string, { doctor: string; test: string; med: string; cost: number; advice: string }> = {
  "can-thi": { doctor: "Bác sĩ mắt", test: "Đo khúc xạ, soi đáy mắt", med: "Kính đúng độ + thuốc nhỏ", cost: 160, advice: "20-20-20: mỗi 20 phút nhìn xa 20 giây." },
  "sot": { doctor: "Bác sĩ nội", test: "Xét nghiệm máu, CRP", med: "Hạ sốt, bù nước, nghỉ ngơi", cost: 90, advice: "Ngủ đủ, uống nước, tái khám nếu sốt quá 3 ngày." },
  "di-ung": { doctor: "Bác sĩ dị ứng", test: "Test dị nguyên", med: "Kháng histamin + xịt mũi", cost: 140, advice: "Tránh tác nhân, mang thuốc theo mùa." },
  "sau-rang": { doctor: "Nha sĩ", test: "X-quang răng", med: "Trám / điều trị tủy", cost: 220, advice: "Chỉ nha khoa mỗi tối, khám 6 tháng/lần." },
  "dau-lung": { doctor: "Bác sĩ cơ xương khớp", test: "X-quang cột sống, đánh giá tư thế", med: "Vật lý trị liệu 8 buổi", cost: 340, advice: "Ghế đúng, đứng dậy mỗi 45 phút, tập core." },
  "da-day": { doctor: "Bác sĩ tiêu hóa", test: "Nội soi, test HP", med: "Thuốc giảm acid 8 tuần", cost: 380, advice: "Ăn đúng giờ, bớt cay/rượu/cà phê lúc đói." },
  "mat-ngu": { doctor: "Bác sĩ giấc ngủ", test: "Nhật ký ngủ, đo giấc ngủ", med: "Liệu pháp CBT-I + vệ sinh giấc ngủ", cost: 300, advice: "Tắt màn hình trước ngủ 1 giờ." },
  "tram-cam": { doctor: "Bác sĩ tâm thần + nhà tâm lý", test: "Thang đánh giá PHQ-9, buổi trò chuyện", med: "Trị liệu tâm lý, thuốc nếu cần", cost: 420, advice: "Bạn không phải gánh một mình. Tái khám đều." },
  "beo-phi": { doctor: "Bác sĩ nội tiết + dinh dưỡng", test: "Mỡ máu, đường huyết, gan", med: "Phác đồ ăn + vận động 6 tháng", cost: 360, advice: "Đi bộ 8.000 bước, nửa đĩa là rau." },
  "huyet-ap": { doctor: "Bác sĩ tim mạch", test: "Holter huyết áp, điện tim", med: "Thuốc huyết áp hằng ngày", cost: 320, advice: "Bớt muối, đo tại nhà, không tự bỏ thuốc." },
  "tieu-duong": { doctor: "Bác sĩ nội tiết", test: "HbA1c, chức năng thận, mắt", med: "Thuốc + máy đo đường huyết", cost: 460, advice: "Ăn theo đĩa, đi bộ sau ăn 15 phút." },
  "xuong-khop": { doctor: "Bác sĩ cơ xương khớp", test: "X-quang khớp gối", med: "Vật lý trị liệu + giảm cân", cost: 400, advice: "Bơi và đạp xe nhẹ tốt cho khớp." },
  "tim": { doctor: "Bác sĩ tim mạch", test: "Holter ECG, siêu âm tim", med: "Thuốc nhịp + theo dõi sát", cost: 680, advice: "Đau ngực/khó thở là cấp cứu ngay." },
};

/* ---------------- Nhiệm vụ nghề theo loại hình ---------------- */
export interface JobTask {
  track?: { id: import("./careerTracks").TrackId; job: string; step: number };
  t: string; d: string; who: string; line: string; xp: number; fx: Record<string, number>; money?: number }
export const JOB_TASKS: Record<string, JobTask[]> = {
  default: [
    { t: "Dự án quan trọng của quý", d: "Deadline thật, cả đội nhìn vào bạn", who: "Sếp", line: "“Anh giao việc này vì tin em. Cần gì cứ nói sớm, đừng im lặng tới phút cuối.”", xp: 22, fx: { stress: 8, smart: 3 } },
    { t: "Cứu đồng nghiệp khỏi khủng hoảng", d: "Hệ thống sập lúc 23 giờ", who: "Đồng nghiệp", line: "“May có cậu. Nợ cậu một chầu lớn.”", xp: 16, fx: { social: 7, stress: 6 } },
    { t: "Khách hàng khó tính nhất", d: "Phàn nàn, đổi yêu cầu, vẫn phải mỉm cười", who: "Khách hàng", line: "“Tôi trả tiền cho sự hoàn hảo. Chứng minh đi.”", xp: 18, fx: { stress: 9, social: 3 }, money: 600 },
    { t: "Đề xuất cải tiến", d: "Ý tưởng của bạn trước ban lãnh đạo", who: "Mentor", line: "“Ý hay. Giờ hãy làm nó thành con số.”", xp: 20, fx: { smart: 5, fame: 3 } },
    { t: "Đào tạo người mới", d: "Dạy lại là học lần hai", who: "Nhân viên mới", line: "“Anh/chị giảng dễ hiểu hơn cả tài liệu.”", xp: 14, fx: { social: 6, happy: 5 } },
  ],
  gig: [
    { t: "Giờ cao điểm mưa bão", d: "Đơn dồn, đường ngập, tiền thưởng gấp đôi", who: "Khách hàng", line: "“Mưa vậy mà vẫn giao đúng giờ, năm sao!”", xp: 18, fx: { health: -4, stress: 8 }, money: 480 },
    { t: "Đơn hàng dễ vỡ", d: "Bánh kem ba tầng qua mười ổ gà", who: "Chủ tiệm", line: "“Cẩn thận nhé, cái bánh này là đám cưới người ta.”", xp: 14, fx: { stress: 6 }, money: 260 },
    { t: "Lên hạng đối tác", d: "Giữ 4,9 sao suốt một tháng", who: "Điều phối", line: "“Hạng vàng rồi đó, đơn ngon sẽ ưu tiên cậu.”", xp: 22, fx: { happy: 8 }, money: 700 },
    { t: "Bảo dưỡng xe đúng hẹn", d: "Thay nhớt, phanh, lốp trước mùa mưa", who: "Thợ sửa xe", line: "“Xe chăm tốt thì nó nuôi mình lâu.”", xp: 10, fx: { stress: -5 } },
  ],
  freelance: [
    { t: "Khách nước ngoài đầu tiên", d: "Họp lệch múi giờ, hợp đồng tiếng Anh", who: "Khách hàng (Berlin)", line: "“Your portfolio stood out. When can you start?”", xp: 24, fx: { smart: 4, stress: 6 }, money: 1800 },
    { t: "Khách chậm thanh toán", d: "Nhắc khéo mà vẫn giữ quan hệ", who: "Khách hàng", line: "“Xin lỗi, kế toán bên mình kẹt. Tuần này nhé.”", xp: 12, fx: { stress: 9, social: 3 } },
    { t: "Tăng giá giờ công", d: "Định giá lại chính mình", who: "Mentor", line: "“Rẻ không phải là tử tế. Rẻ là kiệt sức.”", xp: 18, fx: { happy: 7 }, money: 900 },
    { t: "Dự án tâm huyết", d: "Làm thứ mình tự hào khoe", who: "Cộng đồng", line: "“Cái này đẹp quá, ai làm vậy?”", xp: 20, fx: { fame: 7, happy: 8 } },
  ],
  creator: [
    { t: "Phiên live kỷ lục", d: "Chuẩn bị sản phẩm, kịch bản, quà tặng", who: "Trợ lý live", line: "“Mười nghìn người đang xem! Giữ nhịp!”", xp: 24, fx: { fame: 9, stress: 9 }, money: 1600 },
    { t: "Thuật toán quay lưng", d: "View tụt một nửa không lý do", who: "Bạn creator", line: "“Ai cũng qua đoạn này. Đừng bỏ kênh.”", xp: 14, fx: { stress: 10, smart: 4 } },
    { t: "Thương hiệu mời hợp tác", d: "Chọn tiền hay uy tín?", who: "Brand manager", line: "“Ngân sách lớn, nhưng kịch bản bên mình viết.”", xp: 18, fx: { fame: 6 }, money: 2200 },
    { t: "Fan meeting nhỏ", d: "Gặp người thật sau màn hình", who: "Người hâm mộ", line: "“Video của anh/chị giúp em qua năm khó nhất.”", xp: 16, fx: { happy: 12, social: 8 } },
  ],
  art: [
    { t: "Casting / thử giọng lớn", d: "Ba trăm người, một vai", who: "Đạo diễn", line: "“Lại lần nữa. Lần này đừng diễn — hãy sống.”", xp: 24, fx: { stress: 10, fame: 5 } },
    { t: "Đêm diễn cháy vé", d: "Ánh đèn, tiếng vỗ tay, encore", who: "Khán giả", line: "“Nữa đi! Nữa đi!”", xp: 26, fx: { fame: 11, happy: 12, health: -4 }, money: 1400 },
    { t: "Scandal trên mạng", d: "Một câu bị cắt khỏi ngữ cảnh", who: "Quản lý", line: "“Im lặng 24 giờ, rồi mình nói một lần cho đúng.”", xp: 12, fx: { stress: 14, fame: -4 } },
    { t: "Tác phẩm để đời", d: "Tháng ngày trong phòng thu/trường quay", who: "Nhà sản xuất", line: "“Cái này sẽ còn được nhắc sau mười năm.”", xp: 28, fx: { fame: 13, happy: 10 }, money: 2000 },
  ],
  biz: [
    { t: "Dòng tiền âm", d: "Lương nhân viên đến trước tiền khách", who: "Kế toán trưởng", line: "“Còn sáu tuần tiền mặt. Mình phải quyết hôm nay.”", xp: 22, fx: { stress: 14, smart: 5 } },
    { t: "Tuyển người chủ chốt", d: "Một người đúng đổi cả công ty", who: "Ứng viên", line: "“Tôi không tìm việc. Tôi tìm nơi đáng để dốc sức.”", xp: 20, fx: { social: 7 } },
    { t: "Khách hàng lớn đầu tiên", d: "Hợp đồng nuôi cả đội nửa năm", who: "Đối tác", line: "“Ký nhé. Đừng làm chúng tôi thất vọng.”", xp: 26, fx: { happy: 11, fame: 6 }, money: 6000 },
    { t: "Gọi vốn", d: "Pitch trước năm nhà đầu tư", who: "Nhà đầu tư", line: "“Thị trường đủ lớn không? Và vì sao là cậu?”", xp: 24, fx: { stress: 11, fame: 7 }, money: 12000 },
    { t: "Khủng hoảng truyền thông", d: "Sản phẩm lỗi, mạng xã hội dậy sóng", who: "Trưởng truyền thông", line: "“Xin lỗi thật, sửa thật, nhanh hơn tin đồn.”", xp: 18, fx: { stress: 13, social: 4 } },
  ],
  pro: [
    { t: "Ca khó nhất tháng", d: "Chuyên môn và bản lĩnh cùng lúc", who: "Đồng nghiệp senior", line: "“Cậu xử lý tốt hơn tôi hồi bằng tuổi cậu.”", xp: 26, fx: { stress: 11, smart: 5, fame: 4 } },
    { t: "Đạo đức nghề bị thử thách", d: "Một lời đề nghị không nên nhận", who: "Người quen", line: "“Chỉ lần này thôi, không ai biết đâu…”", xp: 16, fx: { stress: 8, happy: 6 } },
    { t: "Hội nghị chuyên ngành", d: "Báo cáo trước đồng nghiệp cả nước", who: "Giáo sư đầu ngành", line: "“Câu hỏi hay. Gửi tôi bản đầy đủ nhé.”", xp: 20, fx: { fame: 7, smart: 5 } },
    { t: "Người được bạn giúp quay lại cảm ơn", d: "Lý do bạn chọn nghề này", who: "Bệnh nhân / thân chủ", line: "“Nhờ bác sĩ/luật sư mà gia đình tôi còn nguyên.”", xp: 18, fx: { happy: 13, stress: -6 } },
  ],
};

/* ---------------- Mặt tối (mô phỏng hệ quả, trừu tượng) ---------------- */
export const DARK_JOBS = [
  { id: "cho-den", name: "Môi giới chợ đen", pay: 2400, heat: 9, desc: "Hàng không rõ nguồn, tiền mặt, không giấy tờ." },
  { id: "vay-nang", name: "Cho vay nặng lãi", pay: 3200, heat: 12, desc: "Lãi cắt cổ và những cuộc đòi nợ không vui." },
  { id: "lua-online", name: "Lừa đảo online", pay: 4200, heat: 15, desc: "Kịch bản giả, nạn nhân thật ở đầu kia màn hình." },
  { id: "trom", name: "Trộm cắp", pay: 1800, heat: 13, desc: "Đêm, khóa, camera — và xác suất bị quay lại." },
  { id: "buon-lau", name: "Buôn lậu", pay: 6500, heat: 19, desc: "Tuyến đường, người gác, rủi ro biên giới." },
  { id: "bao-ke", name: "Bảo kê khu phố", pay: 3600, heat: 16, desc: "Uy tín ngầm mua bằng sợ hãi của người khác." },
  { id: "ca-cuoc-lau", name: "Chủ tụ điểm cá cược trái phép", pay: 5200, heat: 17, desc: "Kèo, nợ, và những gia đình tan vì nó." },
  { id: "dua-lau", name: "Đua xe trái phép", pay: 2600, heat: 14, desc: "Nửa đêm, đường vắng, một sai lầm là hết." },
  { id: "toi-pham-mang", name: "Tội phạm mạng", pay: 8000, heat: 21, desc: "Dữ liệu người khác thành tiền — dấu vết số không bao giờ biến mất hẳn." },
];
export const PRISON_TASKS: { id: string; t: string; d: string; good: number; fx: Record<string, number> }[] = [
  { id: "hoc-nghe-tu", t: "Học nghề trong trại", d: "Mộc, may, điện — nghề thật cho ngày ra", good: 14, fx: { smart: 5 } },
  { id: "lao-dong", t: "Lao động cải tạo tốt", d: "Xưởng trại, đúng giờ, không vi phạm", good: 12, fx: { health: 4 } },
  { id: "hoc-van-hoa", t: "Học văn hóa / đọc sách thư viện", d: "Lấy lại những năm bỏ lỡ", good: 11, fx: { smart: 7 } },
  { id: "tri-lieu", t: "Tư vấn tâm lý & cai nghiện hành vi", d: "Nhìn thẳng vào lý do mình ở đây", good: 15, fx: { stress: -10, happy: 5 } },
  { id: "giup-ban-tu", t: "Giúp bạn tù học chữ", d: "Dạy người khác đọc lá thư đầu tiên", good: 13, fx: { social: 7, happy: 7 } },
  { id: "boi-thuong", t: "Bồi thường nạn nhân từ tiền lao động", d: "Chuộc lỗi bằng hành động, không phải lời", good: 18, fx: { happy: 6, money: -400 } },
  { id: "the-thao-tu", t: "Thể thao & kỷ luật sinh hoạt", d: "Chạy sân trại mỗi sáng", good: 9, fx: { health: 8 } },
];

export const xpNeed = (level: number) => 60 + level * 55;
