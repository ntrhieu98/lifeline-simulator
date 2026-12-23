// 6 trụ cột cốt truyện: storylet module + Story Director + ký ức NPC/callback
// + đánh đổi có trọng lượng + nhịp 3 tầng + đời thường ấm áp + bản sắc tích lũy.
// Storylet là dữ liệu khai báo: content pack .lifepack dùng cùng schema Scenario,
// storylet nội bộ thêm điều kiện trạng thái, tầng nhịp, cooldown và ký ức.
import type { Choice, Scenario } from "./content";
import type { Game } from "@/game/types";

export type Tier = "micro" | "cycle" | "turning";
export interface Memory {
  npcId?: string;
  arc?: "neighbor" | "recipe" | "scholarship";
  id: string; who: string; what: string; year: number; emotion: "ấm áp" | "biết ơn" | "tổn thương" | "tự hào" | "day dứt";
  importance: number; kind: "promise" | "broken" | "kindness" | "conflict" | "milestone" | "debt"; resolved?: boolean;
}
export interface StoryChoice extends Choice {
  risk?: string;                       // gợi ý loại rủi ro, không lộ đáp án
  memory?: Omit<Memory, "id" | "year" | "who"> & { who?: string };
  habit?: string;                      // thói quen tích lũy -> trait
}
export interface Storylet extends Omit<Scenario, "choices"> {
  tier: Tier; weight: number; cooldown: number; tags: string[]; warm?: boolean;
  when?: {
    moneyBelow?: number; moneyAbove?: number; stressAbove?: number; stressBelow?: number;
    healthBelow?: number; debt?: boolean; hasJob?: boolean; hasChild?: boolean; hasPartner?: boolean;
    inheritedPhoto?: boolean; performed?: boolean;
    hasHome?: boolean; fameAbove?: number; monthIn?: number[]; habit?: [string, number]; flag?: string; noFlag?: string;
  };
  choices: StoryChoice[];
}

const S = (o: Storylet) => o;
export const STORYLETS: Storylet[] = [
  S({ id: "st-family-print", cat: "Gia đình", tier: "turning", weight: 12, cooldown: 10, tags: ["gia đình"], title: "Nét chữ sau tấm ảnh", minAge: 10, rating: "safe",
    when: { inheritedPhoto: true },
    body: "Trong hộp ảnh người nhà để lại, bạn tìm thấy một tấm có dòng chữ nhỏ phía sau. Cả nhà tranh luận xem ai đã viết.",
    choices: [
      { t: "Gọi mọi người tới kể lại", out: "Mỗi người nhớ một phiên bản. Bạn chép cả ba vào cuốn sổ.", fx: { social: 5, stress: 3 } },
      { t: "Cất ảnh vào khung bên bàn", out: "Mỗi sáng ngồi xuống, bạn lại nhìn thấy nét chữ quen.", fx: { happy: 4, stress: -3 } },
    ] }),
  S({ id: "st-street-duet", cat: "Âm nhạc", tier: "cycle", weight: 10, cooldown: 3, tags: ["âm nhạc"], title: "Người hát bè", minAge: 6, rating: "safe",
    when: { performed: true },
    body: "Bạn vừa dạo câu đầu thì nghe tiếng hát bè từ phía hàng ghế đá. Người ấy ngừng lại khi bạn quay nhìn.",
    choices: [
      { t: "Dịch sang một bên, nhường chỗ", out: "Hai giọng lệch nhau một nhịp rồi cùng vào điệp khúc.", fx: { social: 5, happy: 3 } },
      { t: "Thử đoạn độc tấu vừa tập", out: "Bạn khựng ở đoạn khó. Lần thứ hai, những nốt cuối vang lên rõ ràng.", fx: { fame: 4, stress: 3 } },
    ] }),
  /* ---- vi mô ấm áp ---- */
  S({ id: "st-neighbor", cat: "Đời thường", tier: "micro", warm: true, weight: 10, cooldown: 2, tags: ["ấm áp", "hàng xóm"], title: "Bát chè của cô hàng xóm", minAge: 16, rating: "safe",
    body: "Tối muộn, cô hàng xóm gõ cửa với bát chè đậu xanh còn ấm: “Thấy đèn phòng con sáng hoài, ăn đi rồi ngủ sớm.” Cô không hỏi gì thêm.",
    choices: [
      { t: "Nhận và ngồi ăn cùng cô một lát", out: "Cô kể chuyện khu phố ba mươi năm trước. Thành phố bỗng bớt xa lạ.", fx: { happy: 7, stress: -8, social: 4 }, habit: "chăm gia đình", memory: { arc: "neighbor", who: "Cô hàng xóm", what: "bát chè đậu xanh tối muộn", emotion: "ấm áp", importance: 5, kind: "kindness" } },
      { t: "Cảm ơn rồi quay lại deadline", out: "Bát chè nguội dần cạnh laptop. Việc xong, nhưng có gì đó cũng nguội theo.", fx: { smart: 3, stress: 4, happy: -2 }, habit: "thức khuya", risk: "Đánh đổi: tiến độ ↔ kết nối" },
    ] }),
  S({ id: "st-traffic", cat: "Đời thường", tier: "micro", weight: 8, cooldown: 3, tags: ["đô thị"], title: "Kẹt xe dưới mưa", minAge: 16, rating: "safe",
    body: "Mưa rào giờ tan tầm. Dòng xe đứng yên bốn mươi phút, điện thoại rung vì cuộc hẹn sắp tới.",
    choices: [
      { t: "Nhắn thật lòng và nghe hết một album", out: "Người kia chỉ nhắn lại: “Không sao, em đợi được.” Mưa tạnh lúc nào không hay.", fx: { stress: -5, happy: 4, trust: 5 } },
      { t: "Leo lề, luồn lách bằng mọi giá", out: "Đến sớm năm phút, người ướt sũng và cáu kỉnh suốt buổi tối.", fx: { stress: 8, happy: -4 }, habit: "nóng tính", risk: "Rủi ro: an toàn và tâm trạng" },
    ] }),
  S({ id: "st-mom-call", cat: "Đời thường", tier: "micro", warm: true, weight: 10, cooldown: 2, tags: ["gia đình"], title: "Cuộc gọi không có việc gì", minAge: 18, rating: "safe",
    body: "Mẹ gọi chỉ để hỏi bạn ăn cơm chưa, rồi kể chuyện con mèo nhà hàng xóm suốt mười lăm phút.",
    choices: [
      { t: "Nghe hết, hỏi thêm chuyện ở nhà", out: "Mẹ cười qua điện thoại. Những cuộc gọi không có việc gì hóa ra là việc quan trọng nhất.", fx: { happy: 8, stress: -7, social: 3 }, habit: "chăm gia đình", memory: { who: "Mẹ", what: "cuộc gọi chỉ để hỏi ăn cơm chưa", emotion: "ấm áp", importance: 6, kind: "kindness" } },
      { t: "“Con bận, lát con gọi lại” — rồi quên", out: "Ba ngày sau bạn mới nhớ. Mẹ vẫn nói không sao, giọng nhỏ hơn mọi khi.", fx: { happy: -5, stress: 5 }, habit: "thất hứa", memory: { who: "Mẹ", what: "lời hứa gọi lại bị quên", emotion: "day dứt", importance: 6, kind: "broken" }, risk: "Ký ức này sẽ quay lại" },
    ] }),
  S({ id: "st-room-mess", cat: "Đời thường", tier: "micro", weight: 12, cooldown: 2, tags: ["stress", "nhà"], title: "Căn phòng nói hộ bạn", minAge: 16, rating: "safe",
    when: { stressAbove: 62 },
    body: "Quần áo trên ghế, ly cà phê cũ, hộp đồ ăn chưa vứt. Căn phòng đã ghi lại đúng tháng vừa rồi của bạn, không sót chi tiết nào.",
    choices: [
      { t: "Dọn sạch, mở cửa sổ, thay ga giường", out: "Một giờ sau, phòng sáng và đầu cũng sáng theo. Hồi phục bắt đầu từ việc nhỏ nhất.", fx: { stress: -13, happy: 7, health: 3 }, habit: "kỷ luật" },
      { t: "Kệ, ngủ tiếp giữa đống bừa", out: "Bạn ngủ được, nhưng mỗi sáng thức dậy đều thấy mình thua một chút.", fx: { stress: 6, health: -3 }, habit: "thức khuya" },
    ] }),
  /* ---- tiền thấp + stress cao ---- */
  S({ id: "st-rent-vs-family", cat: "Đánh đổi", tier: "cycle", weight: 18, cooldown: 3, tags: ["tiền", "gia đình"], title: "Tiền nhà hay tiền gửi về?", minAge: 18, rating: "safe",
    when: { moneyBelow: 3500, stressAbove: 45 },
    body: "Tài khoản còn vừa đủ một việc: đóng tiền nhà đúng hạn, hoặc gửi về nhà vì mẹ vừa nhắc khéo tiền thuốc của bố. Không có đáp án nào làm bạn ngủ ngon hoàn toàn.",
    choices: [
      { t: "Gửi về nhà, xin chủ nhà chậm 10 ngày", out: "Mẹ không nói cảm ơn, chỉ hỏi bạn có đủ ăn không. Chủ nhà cau mày nhưng gật đầu.", fx: { money: -700, stress: 7, happy: 5, social: 5 }, habit: "chăm gia đình", memory: { who: "Cha mẹ", what: "tháng bạn chậm tiền nhà để gửi tiền thuốc", emotion: "biết ơn", importance: 8, kind: "kindness" }, risk: "Rủi ro: uy tín thuê nhà" },
      { t: "Đóng tiền nhà, hứa tháng sau gửi gấp đôi", out: "Bạn giữ được mái nhà và mang theo một lời hứa có hạn chót.", fx: { money: -700, stress: 9, happy: -4 }, memory: { who: "Cha mẹ", what: "lời hứa tháng sau gửi gấp đôi", emotion: "day dứt", importance: 8, kind: "promise" }, risk: "Lời hứa này sẽ đến hạn" },
      { t: "Vay bạn thân, lo cả hai", out: "Bạn ấy chuyển tiền không hỏi một câu. Chính điều đó làm món nợ nặng hơn con số.", fx: { stress: 4, social: 3 }, memory: { who: "Bạn thân", what: "món nợ ân tình tháng kẹt tiền", emotion: "biết ơn", importance: 8, kind: "debt" }, risk: "Nợ ân tình" },
    ] }),
  S({ id: "st-burnout", cat: "Đánh đổi", tier: "turning", weight: 14, cooldown: 5, tags: ["sức khỏe", "nghề"], title: "Cơ thể gửi tối hậu thư", minAge: 20, rating: "safe",
    when: { stressAbove: 78, hasJob: true },
    body: "Bạn choáng trong phòng họp. Bác sĩ nói thẳng: kiệt sức, không phải yếu đuối. Dự án lớn nhất sự nghiệp thì còn sáu tuần nữa là ra mắt.",
    choices: [
      { t: "Nghỉ phép thật sự hai tuần", out: "Dự án trễ một nhịp, sếp không vui. Nhưng bạn ngủ được giấc đầu tiên sau nhiều tháng.", fx: { health: 14, stress: -22, happy: 6 }, habit: "kỷ luật", risk: "Đánh đổi: thăng tiến ↔ sức khỏe" },
      { t: "Cắn răng đi hết sáu tuần", out: "Ra mắt thành công. Đêm ăn mừng bạn ngồi trong xe một mình, tay run vì cà phê và thiếu ngủ.", fx: { fame: 8, money: 6000, health: -13, stress: 10 }, habit: "thức khuya", chance: { p: 0.3, out: "Rồi bạn nhập viện ba ngày — hóa đơn và một bài học không ai muốn học kiểu này.", fx: { health: -10, money: -4000 } }, risk: "Rủi ro sức khỏe thật" },
    ] }),
  /* ---- lương cao xa gia đình ---- */
  S({ id: "st-far-offer", cat: "Đánh đổi", tier: "turning", weight: 13, cooldown: 6, tags: ["nghề", "gia đình", "xa nhà"], title: "Lời mời gấp đôi lương, cách nhà 9.000 km", minAge: 22, maxAge: 55, rating: "safe",
    when: { hasJob: true },
    body: "Một công ty nước ngoài mời bạn với lương gấp đôi, cổ phần và visa. Cha mẹ thì đang già đi thấy rõ, và người thương vừa mới ổn định ở đây. Đây là kiểu quyết định không có phiên bản đúng — chỉ có phiên bản bạn chọn sống cùng.",
    choices: [
      { t: "Đi. Ba năm, rồi tính tiếp", out: "Sân bay, cái ôm dài hơn mọi lần. Sự nghiệp cất cánh; những bữa cơm nhà thành cuộc gọi video lệch múi giờ.", fx: { money: 38000, fame: 9, smart: 7, happy: -6, stress: 10, social: -6 }, flag: "worked_abroad", memory: { who: "Gia đình", what: "ngày bạn bay đi làm xa 9.000 km", emotion: "day dứt", importance: 10, kind: "milestone" }, risk: "Lợi: tiền và sự nghiệp · Giá: thời gian bên người thân" },
      { t: "Ở lại, đàm phán tăng lương tại chỗ", out: "Công ty tăng một phần. Tối đó bạn ăn cơm nhà, bố gắp cho bạn miếng cá ngon nhất như hồi nhỏ.", fx: { money: 9000, happy: 9, social: 7, stress: -4 }, habit: "chăm gia đình", memory: { who: "Gia đình", what: "bữa cơm tối bạn quyết định ở lại", emotion: "ấm áp", importance: 9, kind: "milestone" }, risk: "Giá: một ngã rẽ sự nghiệp đóng lại" },
      { t: "Đề xuất làm remote nửa năm, bay qua nửa năm", out: "Cả hai phía đều không trọn vẹn, nhưng không phía nào bị bỏ rơi. Lịch sống của bạn thành hai múi giờ.", fx: { money: 22000, smart: 5, stress: 8, happy: 2 }, risk: "Thỏa hiệp: mệt ở cả hai đầu" },
    ] }),
  /* ---- chu kỳ ---- */
  S({ id: "st-tet", cat: "Chu kỳ", tier: "cycle", warm: true, weight: 16, cooldown: 1, tags: ["lễ", "gia đình"], title: "Mùa đoàn viên", minAge: 10, rating: "safe",
    when: { monthIn: [0, 1, 11] },
    body: "Cả nhà lại đông đủ quanh một mâm cơm. Ông bà chậm hơn năm ngoái, lũ trẻ cao hơn, và câu hỏi “bao giờ cưới / bao giờ sinh thêm” vẫn đúng giờ như lịch.",
    choices: [
      { t: "Về sớm, phụ bếp và nghe chuyện cũ", out: "Bạn thuộc lòng câu chuyện của ông, vẫn nghe như lần đầu. Có những thứ chỉ còn vài mùa nữa.", fx: { happy: 11, stress: -9, social: 7 }, habit: "chăm gia đình", memory: { who: "Cả nhà", what: "mùa đoàn viên bạn về sớm phụ bếp", emotion: "ấm áp", importance: 7, kind: "milestone" } },
      { t: "Về đúng ngày, đi ngay sau bữa chính", out: "Đủ mặt, đủ lễ. Trên đường về bạn tự hỏi sao mình luôn vội với những người không đợi được mãi.", fx: { happy: 3, stress: 3 }, risk: "Thời gian không hoàn lại" },
    ] }),
  S({ id: "st-review", cat: "Chu kỳ", tier: "cycle", weight: 12, cooldown: 2, tags: ["nghề"], title: "Đánh giá cuối năm", minAge: 20, rating: "safe",
    when: { hasJob: true, monthIn: [10, 11, 0] },
    body: "Sếp mở bảng đánh giá: “Năm nay em làm tốt. Nhưng anh cần em nhận phần khó nhất của năm tới.” Phần khó nhất cũng là phần nuốt cuối tuần.",
    choices: [
      { t: "Nhận, kèm điều kiện rõ ràng về thưởng và người", out: "Bạn không chỉ chăm — bạn bắt đầu biết định giá sức mình.", fx: { fame: 5, money: 5000, stress: 8, smart: 4 }, habit: "kỷ luật" },
      { t: "Từ chối để giữ đời sống", out: "Thăng tiến chậm lại một nhịp. Buổi tối của bạn vẫn là của bạn.", fx: { happy: 8, stress: -8, fame: -2 } },
    ] }),
  S({ id: "st-birthday-kid", cat: "Chu kỳ", tier: "cycle", warm: true, weight: 14, cooldown: 2, tags: ["con cái"], title: "Sinh nhật của con", minAge: 22, rating: "safe",
    when: { hasChild: true },
    body: "Con bạn chỉ xin một điều: “Ba/mẹ đừng nhìn điện thoại hôm nay.” Công việc thì đang cháy trong túi.",
    choices: [
      { t: "Tắt máy trọn một ngày", out: "Bánh kem, nến, và một đứa trẻ cười bằng cả khuôn mặt. Ảnh hôm nay sẽ ở trên tường nhà bạn rất lâu.", fx: { happy: 13, stress: -8, social: 6 }, habit: "chăm gia đình", memory: { who: "Con", what: "sinh nhật bạn tắt điện thoại trọn ngày", emotion: "ấm áp", importance: 9, kind: "milestone" } },
      { t: "Vừa dự vừa xử lý việc gấp", out: "Con thổi nến lúc bạn đang trả lời tin nhắn. Video quay lại được, khoảnh khắc thì không.", fx: { money: 2000, happy: -6, stress: 7 }, habit: "thất hứa", memory: { who: "Con", what: "sinh nhật bạn nhìn điện thoại lúc thổi nến", emotion: "tổn thương", importance: 8, kind: "broken" }, risk: "Con sẽ nhớ" },
    ] }),
  /* ---- bước ngoặt ---- */
  S({ id: "st-layoff-ai", cat: "Bước ngoặt", tier: "turning", weight: 9, cooldown: 8, tags: ["nghề", "AI"], title: "Cuộc họp mười lăm phút", minAge: 22, maxAge: 60, rating: "safe",
    when: { hasJob: true },
    body: "Tái cấu trúc. AI làm được phần việc cũ của cả nhóm, công ty giữ lại một nửa. Tên bạn nằm ở nửa còn lại — kèm gói hỗ trợ và một cái bắt tay khó xử.",
    choices: [
      { t: "Dùng tiền hỗ trợ học lại từ đầu", out: "Ba mươi mấy tuổi ngồi lớp với các em hai mươi. Xấu hổ một tuần, rồi tò mò thắng.", fx: { smart: 12, stress: 8, happy: -3, money: -3000 }, flag: "quit", habit: "kỷ luật", memory: { who: "Bản thân", what: "năm bị sa thải và học lại từ đầu", emotion: "tự hào", importance: 10, kind: "milestone" } },
      { t: "Nhận việc thấp hơn ngay để giữ dòng tiền", out: "An toàn, nhưng mỗi sáng bạn phải tự thuyết phục mình rằng đây chỉ là tạm thời.", fx: { money: 4000, happy: -8, stress: 6 }, risk: "Tạm thời dễ thành vĩnh viễn" },
      { t: "Mở thứ của riêng mình", out: "Không lương, không sếp, không đường lùi. Bạn chưa từng sợ và tỉnh táo đến thế.", fx: { money: -8000, smart: 8, stress: 14, happy: 5 }, flag: "quit", chance: { p: 0.45, out: "Sáu tháng sau, khách hàng đầu tiên ký hợp đồng. Bạn chụp màn hình và gửi cho mẹ trước tiên.", fx: { money: 18000, fame: 7, happy: 12 } }, risk: "Rủi ro cao, trần cũng cao" },
    ] }),
  S({ id: "st-parent-hospital", cat: "Bước ngoặt", tier: "turning", weight: 10, cooldown: 6, tags: ["gia đình", "sức khỏe"], title: "Cuộc gọi lúc 2 giờ sáng", minAge: 25, rating: "safe",
    body: "Bố nhập viện cấp cứu. Mẹ nói “không sao đâu con” bằng giọng rõ ràng là có sao. Sáng mai bạn có buổi trình bày quan trọng nhất năm.",
    choices: [
      { t: "Bỏ hết, về ngay trong đêm", out: "Bạn có mặt khi bố tỉnh. Buổi trình bày người khác làm thay — công việc vẫn chạy, gia đình thì không có người thay.", fx: { stress: 10, happy: 4, social: 8, money: -2500 }, habit: "chăm gia đình", memory: { who: "Bố", what: "đêm bạn về bệnh viện lúc 2 giờ sáng", emotion: "biết ơn", importance: 10, kind: "milestone" } },
      { t: "Xong buổi sáng rồi bay chuyến trưa", out: "Buổi trình bày thành công. Ở bệnh viện, bố đã ổn — và bạn vẫn tự hỏi nếu không ổn thì sao.", fx: { fame: 6, money: 5000, stress: 12, happy: -5 }, memory: { who: "Bố", what: "lần bạn đến bệnh viện chậm nửa ngày", emotion: "day dứt", importance: 9, kind: "conflict" }, risk: "Day dứt ở lại lâu hơn thành tích" },
    ] }),
  S({ id: "st-rich-emptiness", cat: "Bước ngoặt", tier: "turning", weight: 10, cooldown: 6, tags: ["tiền", "ý nghĩa"], title: "Căn nhà đẹp và buổi tối trống", minAge: 28, rating: "safe",
    when: { moneyAbove: 120000 },
    body: "Mọi thứ bạn từng mơ đều đã có: nhà, xe, tài khoản. Tối nay bạn ăn một mình trong căn bếp đẹp như tạp chí và nhận ra mình không biết gọi cho ai.",
    choices: [
      { t: "Mở cửa nhà: nấu cho bạn bè và gia đình mỗi tuần", out: "Căn bếp bắt đầu có tiếng cười và vết xước. Đẹp hơn hẳn.", fx: { happy: 12, social: 10, stress: -8, money: -4000 }, habit: "hào phóng" },
      { t: "Lao vào mục tiêu tiền tiếp theo", out: "Con số lớn hơn. Buổi tối vẫn dài như cũ.", fx: { money: 20000, stress: 9, happy: -5 }, habit: "thức khuya" },
      { t: "Tài trợ học bổng mang tên cha mẹ", out: "Đứa trẻ đầu tiên nhận học bổng viết thư tay cảm ơn. Bạn đóng khung lá thư đó.", fx: { money: -25000, happy: 14, fame: 6, social: 6 }, habit: "hào phóng", memory: { arc: "scholarship", who: "Học sinh học bổng", what: "lá thư tay đầu tiên", emotion: "tự hào", importance: 9, kind: "milestone" } },
    ] }),
  /* ---- trait / lời đồn ---- */
  S({ id: "st-reputation-generous", cat: "Bản sắc", tier: "micro", warm: true, weight: 14, cooldown: 4, tags: ["danh tiếng"], title: "Người ta nhắc tên bạn như thế nào", minAge: 20, rating: "safe",
    when: { habit: ["hào phóng", 3] },
    body: "Một người bạn cũ của bạn cũ tìm đến: “Nghe nói anh/chị là người không bao giờ để ai một mình lúc khó.” Danh tiếng đi trước bạn vào phòng.",
    choices: [
      { t: "Giúp trong khả năng, rõ ràng giới hạn", out: "Hào phóng có ranh giới mới bền. Mạng lưới của bạn dày thêm một sợi thật.", fx: { social: 8, happy: 7, fame: 4 }, habit: "hào phóng" },
      { t: "Lần này xin phép từ chối", out: "Bạn học câu khó nhất của người tốt bụng: không.", fx: { stress: -6, happy: 2 } },
    ] }),
  S({ id: "st-reputation-broken", cat: "Bản sắc", tier: "cycle", weight: 14, cooldown: 4, tags: ["danh tiếng"], title: "“Để xem lần này có đến không”", minAge: 18, rating: "safe",
    when: { habit: ["thất hứa", 3] },
    body: "Trong nhóm chat, khi bạn xác nhận sẽ đến, ai đó đùa: “Để xem lần này có đến không.” Mọi người thả haha. Bạn thì không cười được.",
    choices: [
      { t: "Đến sớm nhất, và bắt đầu giữ lời từ việc nhỏ", out: "Uy tín không sửa bằng một lần, nhưng bắt đầu bằng một lần.", fx: { social: 6, happy: 6, stress: -4 }, habit: "kỷ luật" },
      { t: "Giận và không đến nữa", out: "Bạn chứng minh câu đùa đó đúng.", fx: { social: -8, happy: -7 }, habit: "nóng tính" },
    ] }),
  S({ id: "st-old-photo", cat: "Đời thường", tier: "micro", warm: true, weight: 9, cooldown: 3, tags: ["ký ức", "nhà"], title: "Tấm ảnh trong ngăn kéo", minAge: 30, rating: "safe",
    body: "Dọn nhà, bạn thấy tấm ảnh cũ: những người trẻ hơn bạn bây giờ rất nhiều, cười vì những chuyện không ai còn nhớ. Một vài người trong ảnh đã không còn trong đời bạn nữa.",
    choices: [
      { t: "Đóng khung, treo ở hành lang", out: "Nhà bạn bắt đầu kể chuyện của chính nó.", fx: { happy: 8, stress: -6 }, memory: { who: "Bản thân", what: "tấm ảnh cũ được đóng khung ở hành lang", emotion: "ấm áp", importance: 6, kind: "milestone" } },
      { t: "Nhắn cho một người trong ảnh", out: "“Trời, lâu lắm rồi!” — cuộc hẹn cà phê được chốt trong bốn tin nhắn.", fx: { happy: 10, social: 8 } },
    ] }),
];

export function memoryScene(mem: Memory, years: number): Storylet {
  const common = {
    id: `callback-${mem.id}`, cat: "Ký ức quay lại", weight: 30, cooldown: 99, tags: ["callback"],
    tier: "cycle" as const, rating: "safe" as const,
  };
  const flag = `resolved:${mem.id}`;
  if (mem.arc === "neighbor") return S({
    ...common, minAge: 19, title: "Trang sổ dính đường",
    body: "Cô hàng xóm sắp chuyển nhà. Giữa mấy thùng giấy, cô chìa cho bạn cuốn sổ bếp. “Còn nhớ bát chè hôm ấy không? Cô chưa ghi cách canh lửa.”",
    choices: [
      {
        t: "Ở lại nấu một nồi, ghi nốt công thức", flag,
        out: "Bạn đứng khuấy đến mỏi tay. Cô gõ thìa vào thành nồi hai tiếng. “Bây giờ mới tắt bếp.” Bạn ghi cả hai tiếng gõ vào sổ.",
        fx: { smart: 3, happy: 5, stress: 3 },
        memory: { arc: "recipe", who: "Cô hàng xóm", what: "công thức chè có hai tiếng gõ thìa", kind: "kindness", emotion: "ấm áp", importance: 6 },
      },
      {
        t: "Giúp cô đóng đồ rồi cùng đi ăn", flag,
        out: "Cô cất sổ vào thùng. Hai người ngồi bên quán quen đến khi xe chuyển nhà tới.",
        fx: { social: 5, stress: -5 },
      },
    ],
  });
  if (mem.arc === "recipe") return S({
    ...common, minAge: 21, title: "Hai tiếng gõ thìa",
    body: "Khu phố mở bếp chung. Đậu xanh đã ngâm từ tối qua, cả bếp vẫn chưa ai nhận nấu chè. Bạn giở trang sổ cũ.",
    choices: [
      {
        t: "Chỉ cho cả nhóm cách canh lửa", flag,
        out: "Mẻ đầu hơi khê. Đến mẻ sau, cả bếp cùng gõ thìa hai tiếng. Bạn gửi đoạn ghi âm cho cô.",
        fx: { social: 8, stress: 4 }, habit: "hào phóng",
      },
      {
        t: "Tự nấu rồi gọi video cho cô", flag,
        out: "Qua màn hình, cô bảo bạn múc một thìa lên cho cô xem. “Đúng độ rồi đấy.”",
        fx: { happy: 6, stress: -4 },
      },
    ],
  });
  if (mem.arc === "scholarship") return S({
    ...common, minAge: 33, title: "Lá thư thứ hai",
    body: "Người từng nhận suất học bổng đầu tiên của bạn vừa tốt nghiệp. Trong thư có lời mời cùng hướng dẫn lứa học sinh mới.",
    choices: [
      {
        t: "Nhận hướng dẫn vào cuối tuần", flag,
        out: "Buổi đầu kéo dài quá giờ. Trên đường về bạn nhận được ba bản nháp xin góp ý.",
        fx: { social: 7, smart: 4, stress: 5 }, habit: "hào phóng",
      },
      {
        t: "Gửi lại lá thư đầu tiên để bạn ấy đọc cho lớp", flag,
        out: "Bạn tháo khung, chụp lại từng trang. Tối đó có tin nhắn gửi về. “Em quên mất hồi ấy mình đã lo đến thế.”",
        fx: { happy: 5, stress: -3 },
      },
    ],
  });
  return S({
    id: `callback-${mem.id}`, cat: "Ký ức quay lại", tier: "cycle", weight: 30, cooldown: 99, tags: ["callback"],
    title: mem.kind === "debt" ? "Món nợ không ai nhắc" : "Chuyện cũ gõ cửa",
    minAge: 0, rating: "safe",
    body: `Hôm nay ${mem.who} xuất hiện lại trong đời bạn — không trách móc, chỉ là cả hai đều nhớ. Ký ức không hết hạn, nó chỉ đợi đúng lúc.`,
    choices: [
      { t: "Chủ động nhắc và sửa cho trọn", out: `Bạn nói câu đã nợ ${years} năm. ${mem.who} im lặng một lúc rồi mỉm cười: “Cảm ơn vì đã nhớ.”`, fx: { happy: 11, stress: -10, social: 8, money: mem.kind === "debt" ? -1500 : 0 }, habit: "kỷ luật", flag: `resolved:${mem.id}` },
      { t: "Giả vờ như chưa từng có chuyện đó", out: "Buổi gặp lịch sự và lạnh. Có những cánh cửa đóng lại rất khẽ.", fx: { happy: -7, stress: 8, social: -6 }, flag: `resolved:${mem.id}`, risk: "Mất một người, giữ một sự thoải mái ngắn" },
    ],
  });
}

export const HABIT_TRAITS: Record<string, [string, string]> = {
  "thức khuya": ["Cú đêm", "Đèn phòng bạn là ngọn đèn cuối cùng tắt trong khu"],
  "thất hứa": ["Hay quên lời hẹn", "Mọi người bắt đầu nhắc bạn hai lần"],
  "hào phóng": ["Người không để ai một mình", "Danh tiếng đi trước bạn vào phòng"],
  "kỷ luật": ["Người giữ lời", "Việc khó người ta nghĩ đến bạn đầu tiên"],
  "nóng tính": ["Dễ bùng", "Người thân học cách đọc thời tiết của bạn"],
  "chăm gia đình": ["Trụ cột của nhà", "Mọi mùa đoàn viên đều có bạn ở bếp"],
};
export const earnedTraits = (g: Game) =>
  Object.entries(g.habits ?? {}).filter(([, n]) => n >= 3).map(([h, n]) => ({ habit: h, n, name: HABIT_TRAITS[h]?.[0] ?? h, desc: HABIT_TRAITS[h]?.[1] ?? "" }));
