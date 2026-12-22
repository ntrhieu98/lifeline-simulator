// Nhịp đời event-driven: mỗi cú nhảy thời gian kết thúc bằng một cảnh có
// hình và lựa chọn đánh đổi — không toast trống, không thời gian chết.
// Chống lặp 10 cảnh gần nhất, phần thưởng qua applyFx (trần ngày + giảm
// dần), một số lựa chọn gieo "móc" để hệ quả quay lại ở cú nhảy sau.
import { useState } from "react";
import { CTX } from "@/components/Character3D";
import { applyFx, countryOf, fxText, gameDay, log, type Game, type UpdateFn } from "@/game/engine";
import { CATALOG_BEATS, DAILY_BEATS, loadBeatsData, type DailyBeatRow } from "@/data/beats/beatsData";
import { EXTRA_BEATS, EXTRA_BEATS2, EXTRA_BEATS3, EXTRA_BEATS4 } from "@/data/beats/beatsExtra";
import { TODDLER_BEATS } from "@/data/beats/beatsToddler";
import { ADULT_BEATS } from "@/data/beats/beatsAdult";

type Choice = { t: string; out: string | ((g: Game) => string); fx: Record<string, number>; hook?: string; go?: string; goLabel?: string };
export type Beat = { id: string; img: string; cat: string; title: string; body: (g: Game) => string; when: (g: Game) => boolean; choices: Choice[]; hookFor?: string };
const B = (id: string, img: string, cat: string, title: string, when: Beat["when"], body: Beat["body"], choices: Choice[], hookFor?: string): Beat =>
  ({ id, img, cat, title, when, body, choices, hookFor });
const kid = (g: Game) => g.age < 6, school = (g: Game) => g.age >= 6 && g.age < 13;
const teen = (g: Game) => g.age >= 13 && g.age < 18, adult = (g: Game) => g.age >= 18;
const npcOf = (g: Game) => g.rels.filter(r => !r.ex && !r.blocked)[0];
const h = (g: Game) => g.clock?.hour ?? 8;
const buoi = (g: Game) => h(g) < 11 ? "sáng" : h(g) < 14 ? "trưa" : h(g) < 18 ? "chiều" : "tối";

export const BEATS: Beat[] = [
  // ---- 0–5: người chăm sóc quyết định, đời bé đổi thật ----
  B("be-cong-vien", "park-picnic", "Tuổi thơ", "Buổi công viên đầu đời", kid, g => `Cả nhà bế bạn ra công viên ở ${g.city}. Nắng ${buoi(g)}, tiếng chim, và một đứa trẻ lớn hơn đang chìa cho bạn quả bóng màu đỏ.`,
    [{ t: "Để bé với tay lấy bóng", out: "Bạn nắm quả bóng, cười khanh khách. Đứa trẻ kia từ hôm nay thành \"anh/chị công viên\" — người bạn đầu tiên của đời bạn.", fx: { happy: 5, social: 4 }, hook: "ban-cong-vien" },
     { t: "Bế bé đi dạo dưới bóng cây", out: "Bạn ngủ thiếp trong tiếng lá. Giấc ngủ sâu nhất tuần, và cả nhà có một buổi chiều yên bình hiếm hoi.", fx: { health: 4, happy: 3 } }]),
  B("be-sach", "newborn-nursery", "Tuổi thơ", "Quyển sách tranh đầu tiên", kid, () => "Người thân mở một quyển sách tranh đầy màu. Bạn đập tay lên trang có con voi — ba lần, rất dứt khoát.",
    [{ t: "Đọc đi đọc lại trang con voi", out: "Từ đầu tiên bạn bắt chước được không phải \"mẹ\" hay \"bố\" mà là tiếng voi kêu. Cả nhà quay video lại, sau này sẽ chiếu trong đám cưới của bạn.", fx: { smart: 5, happy: 4 }, hook: "video-con-voi" },
     { t: "Chuyển sang hát ru", out: "Bạn ngủ trước khi hết bài thứ hai. Nhịp sinh học của bạn từ bé đã rất nề nếp.", fx: { health: 5, happy: 2 } }]),
  B("be-sot", "doctor-consult", "Sức khỏe", "Đêm sốt đầu tiên", kid, () => "Nửa đêm, trán bạn nóng ran. Cả nhà thức trắng — khăn ấm, nhiệt kế, và những cuộc gọi thì thầm.",
    [{ t: "Đưa đi khám ngay trong đêm", out: "Bác sĩ nói chỉ là sốt siêu vi, nhưng sự cẩn thận ấy thành nếp nhà: sức khỏe của bạn luôn được theo dõi kỹ.", fx: { health: 6, stress: -3 } },
     { t: "Hạ sốt tại nhà, theo dõi tới sáng", out: "Sáng ra bạn đã cười toe, ăn hết bát cháo. Cả nhà thì ngủ gật trên ghế sofa.", fx: { health: 3, happy: 3 } }]),
  B("be-hang-xom", "family-house", "Tuổi thơ", "Bà hàng xóm và bát chè", kid, g => `Bà hàng xóm ở ${g.city} mang sang bát chè, ngồi nựng bạn cả buổi và tuyên bố bạn \"có tướng làm nên chuyện\".`,
    [{ t: "Nhận bà làm bà đỡ đầu", out: "Từ nay mỗi Tết bạn có thêm một nhà để về, và một người luôn để phần ngon nhất cho bạn.", fx: { happy: 6, social: 4 }, hook: "ba-do-dau" },
     { t: "Cảm ơn rồi giữ nếp nhà", out: "Bát chè ngon, buổi chiều ấm. Hàng xóm tốt là một dạng tài sản.", fx: { happy: 4 } }]),
  // ---- 6–12 ----
  B("hs-doi-ban", "primary-school", "Trường học", "Đứa bạn mới ngồi cạnh", school, () => "Lớp có bạn mới chuyển tới, ngồi ngay cạnh bạn, chưa quen ai và đang giả vờ bận rộn với cây bút chì.",
    [{ t: "Rủ bạn ăn trưa cùng nhóm", out: "Một tuần sau hai đứa đã có biệt danh cho nhau. Có những tình bạn bắt đầu chỉ bằng một chỗ ngồi.", fx: { social: 6, happy: 5 }, hook: "ban-cung-ban" },
     { t: "Giữ vòng bạn cũ cho chắc", out: "Nhóm cũ vẫn thân, nhưng bạn mới dần thân với nhóm khác. Đời là những ngã rẽ nhỏ như vậy.", fx: { happy: 2 } }]),
  B("hs-cuoc-thi", "primary-school", "Trường học", "Cô giáo gọi tên bạn", school, () => "Cô giáo hỏi ai muốn đại diện lớp thi kể chuyện trước toàn trường. Tim bạn đập thình thịch — bạn thuộc lòng câu chuyện ấy.",
    [{ t: "Giơ tay, dù run", out: "Bạn kể vấp một chỗ, cả sân trường vẫn vỗ tay. Từ hôm đó, đứng trước đám đông không còn là nỗi sợ lớn nhất nữa.", fx: { smart: 4, social: 5, fame: 3 }, hook: "ke-chuyen" },
     { t: "Cúi xuống vở", out: "Bạn khác giơ tay. Tối về bạn kể câu chuyện ấy cho cả nhà nghe — hay hơn cả bản trên sân khấu.", fx: { smart: 3, happy: 2 } }]),
  B("hs-heo-dat", "family-house", "Tiền đầu đời", "Con heo đất đầy", school, () => "Heo đất của bạn cuối cùng cũng đầy. Số tiền không lớn, nhưng là của bạn — từng đồng một.",
    [{ t: "Mua món đồ chơi mơ ước", out: "Bạn ôm nó ngủ cả tuần. Niềm vui tự mua bằng tiền mình dành dụm có vị rất khác.", fx: { happy: 7 } },
     { t: "Gửi tiết kiệm, mở sổ đầu tiên", out: "Nhân viên ngân hàng đóng dấu rất trang trọng. Bạn vừa học bài học mà nhiều người lớn chưa học xong.", fx: { smart: 5, money: 60 }, hook: "so-tiet-kiem" }]),
  B("hs-da-bong", "park-picnic", "Tuổi thơ", "Trận bóng sân đất", school, g => `Chiều ở ${g.city}, sân đất, hai viên gạch làm gôn. Đội bạn thiếu một người và đang thua.`,
    [{ t: "Vào sân, đá hết mình", out: "Bạn ghi bàn gỡ hòa bằng đầu gối. Vết xước ấy bạn khoe cả tháng.", fx: { health: 5, social: 5, happy: 5 } },
     { t: "Làm bình luận viên", out: "Bạn bình luận hay tới mức cả sân cười lăn. Hóa ra bạn có khiếu nói.", fx: { social: 6, smart: 3 } }]),
  // ---- 13–17 ----
  B("tn-dinh-huong", "high-school", "Thiếu niên", "Câu hỏi của thầy chủ nhiệm", teen, () => "\"Em muốn thành người thế nào?\" Thầy hỏi thật, không phải để viết văn. Cả lớp im lặng lạ thường.",
    [{ t: "Nói thật tham vọng của mình", out: "Thầy gật đầu: \"Vậy từ hôm nay làm như người đó đi.\" Câu nói ấy bám theo bạn nhiều năm.", fx: { smart: 5, fame: 2 }, hook: "loi-thay" },
     { t: "Cười trừ: \"Em chưa biết ạ\"", out: "Thật thà cũng là một khởi đầu. Thầy để lại cho bạn một danh sách sách.", fx: { smart: 3, happy: 2 } }]),
  B("tn-nhom-ban", "cafe", "Thiếu niên", "Lời rủ của nhóm bạn", teen, g => `Tan học, cả nhóm rủ đi lang thang ${g.city} tới tối. Mai có bài kiểm tra.`,
    [{ t: "Đi — tuổi trẻ không chờ", out: "Một buổi tối bạn sẽ kể lại suốt đời. Bài kiểm tra thì… vừa đủ qua.", fx: { happy: 7, social: 6, smart: -2 } },
     { t: "Về học, hẹn cuối tuần", out: "Điểm cao nhất lớp. Nhóm bạn vẫn chờ bạn cuối tuần — bạn tốt là vậy.", fx: { smart: 6, social: 2 } }]),
  B("tn-ky-nang", "museum-library", "Thiếu niên", "Thứ bạn giỏi hơn mọi người", teen, () => "Bạn nhận ra có một thứ mình làm tốt hơn hẳn bạn bè — và lần đầu tiên có người lớn nghiêm túc nói: \"Đừng bỏ phí nó.\"",
    [{ t: "Luyện nó mỗi ngày", out: "Ba tháng sau, kỹ năng ấy bắt đầu mở ra những cánh cửa đầu tiên.", fx: { smart: 6, fame: 3, stress: 3 }, go: "kynang", goLabel: "Mở Kỹ năng" },
     { t: "Để đó, còn nhiều thứ khác", out: "Bạn giỏi đều mọi thứ một chút. Cũng là một cách sống.", fx: { happy: 3 } }]),
  B("tn-rung-dong", "high-school", "Thiếu niên", "Ánh nhìn trong thư viện", teen, () => "Có người hay ngồi bàn đối diện trong thư viện. Hôm nay họ để quên một quyển sách — có kẹp một tờ giấy ghi số trang hay nhất.",
    [{ t: "Đọc đúng trang đó, mai trả sách", out: "Cuộc trò chuyện đầu tiên kéo dài tới lúc thư viện đóng cửa. Rung động tuổi học trò, trong trẻo và thật.", fx: { happy: 7, social: 4, smart: 3 }, hook: "thu-vien" },
     { t: "Gửi sách cho thủ thư", out: "Bạn tự nhủ học trước đã. Nhưng bạn vẫn nhớ số trang ấy rất lâu.", fx: { smart: 4 } }]),
  // ---- 18+ đời thường / cơ hội / đánh đổi ----
  B("ln-cafe-la", "cafe", "Gặp gỡ", "Người lạ ở quán quen", adult, g => `Quán cà phê quen ở ${g.city} hết chỗ. Một người lạ chỉ vào ghế trống đối diện: \"Ngồi đi, tôi cũng đang cần người để khoe tin vui.\"`,
    [{ t: "Ngồi xuống, nghe tin vui", out: "Họ vừa được nhận vào công việc mơ ước. Hai người lạ ăn mừng bằng hai ly cà phê — và trao đổi số điện thoại.", fx: { social: 6, happy: 5 }, hook: "nguoi-la-cafe", go: "quanhe", goLabel: "Mở Quan hệ" },
     { t: "Cảm ơn, mua mang đi", out: "Bạn đi dạo với ly cà phê và một cái đầu nhẹ. Không phải ngày nào cũng cần nhân vật mới.", fx: { happy: 3, stress: -4 } }]),
  B("ln-co-hoi", "office-meeting", "Sự nghiệp", "Lời nhắn lúc nửa đêm", g => adult(g) && !!g.career, () => "Đồng nghiệp nhắn: \"Dự án khó nhất quý này đang thiếu người dẫn. Tôi đã nhắc tên cậu. Đừng từ chối vội.\"",
    [{ t: "Nhận — khó mới lên được", out: "Vài tuần căng như dây đàn, nhưng tên bạn bắt đầu xuất hiện trong những cuộc họp quan trọng.", fx: { fame: 5, smart: 4, stress: 6 }, hook: "du-an-kho", go: "nghe", goLabel: "Vào Nghề nghiệp" },
     { t: "Giữ nhịp, bảo vệ sức khỏe", out: "Bạn ngủ đủ, làm tốt phần của mình. Không phải cơ hội nào cũng đáng giá bằng sức khỏe.", fx: { health: 4, stress: -5 } }]),
  B("ln-tim-viec", "home-office", "Sự nghiệp", "Tin tuyển dụng hợp lạ thường", g => adult(g) && !g.career, g => `Một tin tuyển dụng ở ${g.city} khớp gần như từng dòng với hồ sơ của bạn. Hạn nộp: tuần này.`,
    [{ t: "Nộp ngay, viết thư thật kỹ", out: "Hồ sơ của bạn nằm trong nhóm đầu. Giờ là lúc vào tab Nghề và chuẩn bị phỏng vấn.", fx: { smart: 3, happy: 4 }, go: "nghe", goLabel: "Xem việc làm" },
     { t: "Để mai tính", out: "Mai bạn vẫn còn cơ hội — nhưng bạn biết mình hay để mai. Hôm nay hãy khác đi một chút.", fx: { stress: 3 } }]),
  B("ln-gia-dinh-goi", "family-dinner", "Gia đình", "Cuộc gọi video của nhà", adult, () => "Gia đình gọi video đúng giờ cơm. Mâm cơm nhà hiện đầy màn hình, và câu hỏi quen thuộc: \"Bao giờ về?\"",
    [{ t: "Chốt ngày về thật", out: "Cả nhà vui ra mặt. Có những món nợ tình cảm lãi bằng hạnh phúc.", fx: { happy: 7, social: 4 }, hook: "ve-nha" },
     { t: "Hứa \"sớm thôi\" như mọi lần", out: "Cuộc gọi vẫn ấm, nhưng bạn biết \"sớm thôi\" đã nói hơi nhiều lần.", fx: { happy: 3, stress: 2 } }]),
  B("ln-suc-khoe", "gym", "Sức khỏe", "Cơ thể lên tiếng", g => adult(g) && (g.stats.health < 62 || (g.burnout ?? 0) > 45), () => "Leo cầu thang mà thở dốc, ngủ dậy vẫn mệt. Cơ thể bạn đang gửi hóa đơn của những tháng bỏ bê.",
    [{ t: "Khám tổng quát + tập lại từ hôm nay", out: "Chỉ số vàng được xử lý trước khi thành đỏ. Tuần đầu đau cơ, tuần sau nhẹ người.", fx: { health: 8, stress: -4, money: -250 } },
     { t: "Ngủ một giấc dài trước đã", out: "Đỡ hơn thật. Nhưng bạn biết đây chỉ là hoãn nợ.", fx: { health: 3, stress: -6 } }]),
  B("ln-tien-bat-ngo", "bank", "Tiền bạc", "Khoản tiền không ngờ", adult, () => "Một khoản hoàn thuế / thưởng cũ / nợ cũ được trả bỗng về tài khoản. Không lớn, nhưng là tiền trời cho.",
    [{ t: "Bỏ vào quỹ dự phòng", out: "Tương lai của bạn vừa an toàn hơn một chút. Cảm giác ấy gây nghiện theo cách tốt.", fx: { money: 700, stress: -4 } },
     { t: "Tự thưởng một trải nghiệm", out: "Một bữa ngon, một chuyến ngắn, một kỷ niệm. Tiền cũng cần được sống.", fx: { money: 150, happy: 8 } }]),
  B("ln-hoa-don", "apartment-living", "Tiền bạc", "Hóa đơn đến không đúng lúc", g => adult(g) && g.money < 6000, () => "Tiền nhà, điện nước và một khoản sửa chữa dồn vào cùng một tuần. Cuộc sống người lớn là đây.",
    [{ t: "Cắt chi tiêu, nhận thêm việc", out: "Một tháng thắt lưng buộc bụng và bạn qua được. Bạn giỏi sinh tồn hơn mình tưởng.", fx: { money: 500, stress: 5, smart: 3 }, go: "nghe", goLabel: "Tìm việc kiếm thêm" },
     { t: "Vay tạm rồi tính sau", out: "Thở được ngay, nhưng khoản nợ sẽ ngồi đó nhìn bạn mỗi sáng.", fx: { money: 900, stress: 4 }, hook: "no-tam" }]),
  B("ln-thanh-pho", "city-night", "Thành phố", "Thành phố lên đèn", adult, g => `${g.city} buổi ${buoi(g)} đẹp lạ thường. Bạn đứng nhìn đời mình từ bên ngoài một lúc — và thấy rõ một việc mình đã trì hoãn quá lâu.`,
    [{ t: "Làm việc đó ngay tối nay", out: "Xong. Nhẹ hơn bạn tưởng rất nhiều. Trì hoãn mới là phần mệt nhất.", fx: { happy: 6, stress: -6, smart: 3 } },
     { t: "Ghi vào sổ, đi dạo tiếp", out: "Một buổi tối đẹp, một danh sách dài thêm một dòng. Ít nhất bạn đã thành thật với mình.", fx: { happy: 4, stress: -3 } }]),
  B("ln-ban-cu", "restaurant-date", "Quan hệ", "Người bạn cũ nhắn tin", adult, g => npcOf(g) ? `💬 ${npcOf(g)!.name}: "Tự nhiên nhớ bạn. Tuần này gặp nhau thật nhé, đừng chỉ nhắn tin."` : "Một người bạn cũ lâu không gặp bỗng nhắn: \"Còn nhớ tôi không? Tôi vừa về thành phố.\"",
    [{ t: "Chốt hẹn ngay trong tuần", out: "Ba tiếng trôi như ba mươi phút. Có những người, thời gian không làm lạ được.", fx: { social: 7, happy: 6 }, go: "quanhe", goLabel: "Mở Quan hệ" },
     { t: "Nhắn qua lại vài câu", out: "Ấm áp, nhưng cả hai đều biết tin nhắn không thay được một buổi gặp.", fx: { social: 3, happy: 3 } }]),
  B("ln-y-tuong", "startup-night", "Tham vọng", "Ý tưởng lúc 2 giờ sáng", adult, () => "Bạn tỉnh giấc với một ý tưởng rõ mồn một — một sản phẩm, một kênh, một cách kiếm tiền chưa ai làm đúng.",
    [{ t: "Dậy viết hết ra, mai thử bản nhỏ nhất", out: "Bản thử đầu tiên thô kệch nhưng có người dùng thật. Mọi thứ lớn đều bắt đầu xấu xí như vậy.", fx: { smart: 5, fame: 3, stress: 4 }, hook: "y-tuong-2h" },
     { t: "Ngủ tiếp, sáng mai tính", out: "Sáng ra ý tưởng còn một nửa. Nửa còn lại, bạn sẽ phải sống thêm mới tìm lại được.", fx: { health: 3 } }]),
  B("ln-mua", "city-night", "Đời thường", "Cơn mưa bất chợt", adult, g => `Mưa đổ xuống ${g.city} không báo trước. Bạn trú dưới mái hiên cùng vài người lạ, ai cũng bỗng thân thiện.`,
    [{ t: "Bắt chuyện với người bên cạnh", out: "Hóa ra họ làm đúng ngành bạn đang tò mò. Mưa tạnh, bạn có thêm một mối quan hệ.", fx: { social: 6, smart: 3 }, hook: "nguoi-mai-hien" },
     { t: "Ngắm mưa, nghe nhạc", out: "Mười lăm phút không làm gì cả — thứ xa xỉ nhất của người lớn.", fx: { stress: -7, happy: 4 } }]),
  B("ln-the-thao", "yoga", "Sức khỏe", "Lời rủ vận động", adult, () => "Một người quen rủ bạn vào nhóm chạy bộ / yoga / đá bóng cuối tuần. \"Không cần giỏi, chỉ cần đến.\"",
    [{ t: "Đến thật, từ tuần này", out: "Cơ thể khỏe lên, vòng bạn rộng ra. Hai thứ ấy thường đi cùng nhau.", fx: { health: 6, social: 5, looks: 3 } },
     { t: "Hẹn tháng sau", out: "Tháng sau họ vẫn rủ. Người tốt thường kiên nhẫn.", fx: { happy: 2 } }]),
  B("ln-hoc-moi", "museum-library", "Phát triển", "Khóa học bạn để dành mãi", adult, () => "Khóa học bạn lưu từ năm ngoái đang giảm giá và sắp đóng đăng ký. Tab trình duyệt ấy đã mở quá lâu.",
    [{ t: "Đăng ký, học bài đầu tối nay", out: "Bài đầu tiên hay hơn bạn tưởng. Kiến thức mới là cách rẻ nhất để đổi đời.", fx: { smart: 7, money: -180 }, go: "kynang", goLabel: "Mở Kỹ năng" },
     { t: "Đóng tab cho nhẹ đầu", out: "Nhẹ thật. Nhưng bạn biết mình sẽ mở lại nó vào một đêm mất ngủ.", fx: { stress: -3 } }]),
  B("ln-du-lich", "airport", "Khám phá", "Vé rẻ bất ngờ", g => adult(g) && g.money > 2500, () => "Một chặng bay bạn theo dõi bỗng rẻ một nửa. Chỉ còn vài ghế, và lịch của bạn vừa khéo trống.",
    [{ t: "Đặt vé — đời ngắn lắm", out: "Chuyến đi ấy cho bạn ảnh đẹp, người mới và một phiên bản mình bạn chưa gặp.", fx: { happy: 9, social: 4, money: -650 }, go: "bando", goLabel: "Mở Bản đồ / Di chuyển" },
     { t: "Để tiền đó cho mục tiêu lớn", out: "Kỷ luật cũng là một dạng tự do. Mục tiêu lớn của bạn gần hơn một bước.", fx: { smart: 3, stress: -2 } }]),
  B("ln-hang-xom", "family-house", "Đời thường", "Hàng xóm mới", adult, () => "Căn bên cạnh có người mới dọn tới, đang vật lộn với chiếc tủ ở cầu thang.",
    [{ t: "Xắn tay giúp một tay", out: "Tủ vào được nhà, bạn được mời bữa tối đầu tiên của họ. Hàng xóm tốt bắt đầu như vậy.", fx: { social: 6, happy: 4, health: 2 }, hook: "hang-xom-moi" },
     { t: "Chào hỏi lịch sự rồi đi", out: "Một cái gật đầu thân thiện. Đôi khi thế là đủ.", fx: { social: 2 } }]),
  B("ln-thu-cung", "pets-home", "Đời thường", "Ánh mắt ở tiệm thú cưng", adult, () => "Bạn chỉ định ghé xem. Một đôi mắt trong lồng nhìn bạn như đã chờ bạn từ lâu.",
    [{ t: "Vào Shopping xem nghiêm túc", out: "Nuôi một sinh linh là cam kết thật — chi phí, thời gian, và một tình yêu không điều kiện.", fx: { happy: 5 }, go: "shopping", goLabel: "Xem thú cưng" },
     { t: "Vuốt ve rồi ra về", out: "Bạn về nhà một mình, nhưng nghĩ về đôi mắt ấy cả tối.", fx: { happy: 3 } }]),
  B("ln-dau-tu", "bank", "Tiền bạc", "Thị trường rung lắc", g => adult(g) && g.money > 4000, () => "Tin tức tài chính đỏ rực, ai cũng có ý kiến. Một người quen khoe vừa \"ăn\" một kèo lớn và rủ bạn vào kèo tiếp theo.",
    [{ t: "Giữ kỷ luật, đầu tư dài hạn như kế hoạch", out: "Nhàm chán và hiệu quả — hai từ bạn bè của giàu có thật.", fx: { money: 450, smart: 4 }, go: "hoatdong", goLabel: "Mở Tài chính" },
     { t: "Thử một khoản nhỏ cho biết", out: "Lên rồi xuống như tàu lượn. Bạn học được cảm giác của mình trước rủi ro — bài học đáng giá.", fx: { money: -200, smart: 5, stress: 5 } }]),
  B("ln-ky-uc", "bedroom", "Nội tâm", "Tấm ảnh cũ rơi ra", adult, () => "Dọn tủ, một tấm ảnh cũ rơi ra: bạn của nhiều năm trước, cười không phòng bị. Bạn ngồi xuống sàn rất lâu.",
    [{ t: "Gọi cho người trong ảnh", out: "\"Trời, lâu quá!\" Cuộc gọi ấy nối lại một sợi dây bạn tưởng đã đứt.", fx: { social: 6, happy: 7 } },
     { t: "Để ảnh lên bàn làm việc", out: "Một lời nhắc mỗi ngày: mình đã đi được bao xa.", fx: { happy: 5, stress: -3 } }]),
  B("ln-thanh-tich", "office-meeting", "Sự nghiệp", "Việc bạn làm được nhắc tên", g => adult(g) && !!g.career, () => "Trong cuộc họp, sếp nhắc tên bạn như một ví dụ tốt — trước mặt mọi người.",
    [{ t: "Nhân đà, đề xuất ý tưởng của mình", out: "Ý tưởng được duyệt thử. Uy tín là tiền, và bạn vừa đầu tư đúng lúc.", fx: { fame: 6, smart: 3, stress: 3 }, go: "nghe", goLabel: "Vào Nghề nghiệp" },
     { t: "Khiêm tốn, chia công cho nhóm", out: "Nhóm nhớ điều đó rất lâu. Người ta theo người như vậy.", fx: { social: 6, fame: 3 } }]),
  // ---- Callback: hệ quả quay lại ----
  B("cb-cafe", "cafe", "Hệ quả", "Người lạ ở quán cà phê quay lại", adult, () => "Người lạ bạn ăn mừng cùng hôm nào nhắn tin: công ty họ đang mở một vị trí / một dự án, và người đầu tiên họ nghĩ tới là bạn.",
    [{ t: "Gặp nghe chi tiết", out: "Một ly cà phê tình cờ hóa thành một ngã rẽ nghề nghiệp. Đời thưởng người chịu ngồi xuống.", fx: { fame: 5, social: 4, money: 600 }, go: "nghe", goLabel: "Xem cơ hội" },
     { t: "Cảm ơn, giữ liên lạc", out: "Chưa phải lúc, nhưng cánh cửa ấy sẽ còn mở.", fx: { social: 4 } }], "nguoi-la-cafe"),
  B("cb-du-an", "office-meeting", "Hệ quả", "Dự án khó ngày ấy", adult, () => "Dự án khó nhất quý mà bạn nhận đã về đích. Trong buổi tổng kết, mọi người nhìn về phía bạn.",
    [{ t: "Đề nghị thăng tiến / tăng lương", out: "Bạn có bằng chứng, và bạn dùng nó. Cuộc đàm phán đi theo hướng của bạn.", fx: { money: 1200, fame: 6 }, go: "nghe", goLabel: "Vào Nghề nghiệp" },
     { t: "Xin nghỉ phép xứng đáng", out: "Một tuần không email. Bạn trở lại là một người khác.", fx: { health: 7, stress: -9, happy: 6 } }], "du-an-kho"),
  B("cb-y-tuong", "startup-night", "Hệ quả", "Ý tưởng 2 giờ sáng lớn lên", adult, () => "Bản thử thô kệch ngày ấy giờ có người dùng thật và doanh thu đầu tiên. Một người muốn hùn vốn.",
    [{ t: "Nhận vốn, làm nghiêm túc", out: "Từ dự án đêm khuya thành một việc thật. Áp lực thật, cơ hội cũng thật.", fx: { money: 2500, fame: 7, stress: 7 }, go: "hoatdong", goLabel: "Mở Tài chính" },
     { t: "Giữ nhỏ mà của mình", out: "Thu nhập phụ đều đặn, đầu óc thảnh thơi. Không phải ai cũng cần thành kỳ lân.", fx: { money: 900, happy: 5 } }], "y-tuong-2h"),
  B("cb-ve-nha", "family-dinner", "Hệ quả", "Ngày về nhà đã đến", adult, () => "Ngày bạn chốt với gia đình đã tới. Mâm cơm đầy món bạn thích từ bé — họ nhớ hết.",
    [{ t: "Ở lại thêm vài ngày", out: "Những câu chuyện chưa từng kể được kể. Bạn hiểu cha mẹ mình hơn cả chục năm trước cộng lại.", fx: { happy: 9, social: 6, stress: -6 } },
     { t: "Về đúng lịch, lòng đầy", out: "Vali nặng thêm đồ ăn nhà làm. Bạn giàu theo cách ngân hàng không đo được.", fx: { happy: 7 } }], "ve-nha"),
  B("cb-no", "bank", "Hệ quả", "Khoản vay tạm ngày ấy", adult, () => "Khoản nợ tạm hôm nào đến hạn. Nó nhỏ thôi, nhưng cách bạn xử lý nó nói nhiều về bạn.",
    [{ t: "Trả hết, cảm ơn đàng hoàng", out: "Uy tín của bạn trong mắt mọi người vừa tăng một bậc — thứ tiền không mua được.", fx: { money: -900, social: 6, stress: -5 } },
     { t: "Xin khất thêm một tháng", out: "Họ đồng ý, nhưng giọng đã khác. Bạn tự hứa đây là lần cuối.", fx: { stress: 5, social: -3 } }], "no-tam"),
  B("cb-ban-be", "restaurant-date", "Hệ quả", "Người bạn từ những ngày đầu", g => g.age >= 16, () => "Người bạn từ thuở nhỏ / thời đi học bỗng xuất hiện trong đời bạn lần nữa — trưởng thành hơn, và vẫn nhớ mọi chuyện.",
    [{ t: "Nối lại thật sự", out: "Có những người biết bạn trước khi bạn thành bạn của hôm nay. Giữ họ lại.", fx: { social: 8, happy: 7 }, go: "quanhe", goLabel: "Mở Quan hệ" },
     { t: "Một buổi cà phê rồi ai về đời nấy", out: "Đẹp và vừa đủ. Không phải sợi dây nào cũng cần nối lại.", fx: { happy: 4 } }], "ban-cung-ban"),
];

/* ==== Story Director v2 + 360 ngữ cảnh catalog + tuổi thơ/thiếu niên ====
   Novelty: beat đã thấy trong 90 ngày game bị loại khỏi vòng chọn (chỉ
   quay lại khi pool cạn), nhóm vừa xuất hiện bị phạt điểm, callback chín
   được ưu tiên hơn random. NPC trong cảnh là người thật trong danh bạ
   (đúng tên/ký ức), không phải nhân vật bịa mới mỗi lần. */
const relNpc = (g: Game, min = 1) => g.rels.filter(r => !r.ex && !r.blocked && r.age >= 18 && r.stage >= min)
  .sort((a, b) => b.stage - a.stage || b.intimacy - a.intimacy)[0];
const GROUPS: Record<string, { cat: string; img: string; go?: string; goLabel?: string; when: (g: Game) => boolean }> = {
  "REL-DATE1": { cat: "Hẹn hò", img: "cafe", go: "quanhe", goLabel: "Mở Quan hệ", when: g => adult(g) && !!relNpc(g) },
  "REL-DATE2": { cat: "Hẹn hò", img: "restaurant-date", go: "quanhe", goLabel: "Mở Quan hệ", when: g => adult(g) && !!relNpc(g, 2) },
  "REL-CASUAL": { cat: "Thân mật", img: "city-night", go: "quanhe", goLabel: "Mở Quan hệ", when: g => adult(g) && g.rating === "adult" && g.rels.some(r => !r.ex && r.age >= 18 && (r.stage >= 2 || r.oneNight || r.kind === "fwb")) },
  "REL-PARTNER": { cat: "Bạn đời", img: "apartment-living", go: "quanhe", goLabel: "Mở Quan hệ", when: g => adult(g) && !!relNpc(g, 3) },
  "SOC-FAMILY": { cat: "Gia đình", img: "family-dinner", when: g => g.age >= 13 },
  "CER-WEDDING": { cat: "Hôn lễ", img: "wedding-ceremony", go: "quanhe", goLabel: "Chuẩn bị cưới", when: g => adult(g) && (!!g.wedding || !!g.marriage || g.flags.includes("engaged")) },
  "CER-FUNERAL": { cat: "Tưởng niệm", img: "family-house", when: g => g.age >= 13 },
  "CER-PARTY": { cat: "Đám tiệc", img: "birthday-family", when: g => g.age >= 13 },
  "TRV-CRUISE": { cat: "Du thuyền", img: "villa-pool", go: "thuyen", goLabel: "Mở Du thuyền", when: g => adult(g) && g.money > 3000 },
  "TRV-ISLAND": { cat: "Biển đảo", img: "beach-family", go: "bando", goLabel: "Mở Bản đồ", when: g => adult(g) },
  "SOC-CASINO": { cat: "Đêm", img: "casino", when: g => adult(g) && g.rating === "adult" },
  "CER-FESTIVAL": { cat: "Lễ hội", img: "city-night", when: g => g.age >= 6 },
  "TRV-CITY": { cat: "Du lịch", img: "airport", go: "bando", goLabel: "Mở Bản đồ", when: g => adult(g) },
  "SOC-WORK": { cat: "Sự nghiệp", img: "office-meeting", go: "nghe", goLabel: "Vào Nghề", when: g => adult(g) && !!g.career },
  "SOC-PHONE": { cat: "Điện thoại", img: "cafe", go: "quanhe", goLabel: "Mở Quan hệ", when: g => g.age >= 13 && g.rels.length > 0 },
};
const STYLES: [string, (n: string) => string, Record<string, number>][][] = [
  [["Ấm áp, để ý cảm xúc của họ trước", n => `${n} nhận ra bạn thật sự để ý. Khoảnh khắc nhỏ ấy thành một sợi dây mới giữa hai người.`, { happy: 5, social: 4 }],
   ["Hài hước, biến nó thành chuyện cười chung", n => `Cả hai cười tới mức người xung quanh cũng cười theo. ${n} nói: "Ở cạnh bạn không bao giờ nhàm."`, { happy: 6, social: 3 }],
   ["Thẳng thắn nói điều mình nghĩ", n => `Sự thẳng thắn làm ${n} bất ngờ một nhịp, rồi gật đầu: "Vậy mới là bạn."`, { social: 4, smart: 3, stress: 2 }]],
  [["Chủ động nhận phần khó về mình", n => `Bạn không nói nhiều, chỉ làm. ${n} nhớ điều đó lâu hơn mọi lời hay.`, { social: 5, happy: 4, stress: 3 }],
   ["Chia việc, cùng xử lý", _n => `Hai người phối hợp ăn ý lạ thường. Hóa ra đây là một đội tốt.`, { social: 5, smart: 3 }],
   ["Hoãn lại, hẹn một mốc rõ ràng", n => `Chưa giải quyết hôm nay, nhưng có ngày giờ cụ thể. ${n} tôn trọng sự rõ ràng ấy.`, { stress: -3, smart: 3 }]],
  [["Biến nó thành kỷ niệm — chụp lại, ghi lại", _n => `Tấm ảnh ấy sau này sẽ được lôi ra đúng lúc cả hai cần nhớ vì sao mình bắt đầu.`, { happy: 6, social: 3 }],
   ["Giữ riêng cho hai người", n => `Không đăng, không kể. ${n} mỉm cười: "Của mình thôi nhé."`, { happy: 5, social: 4 }],
   ["Hỏi ý họ trước khi chia sẻ với ai", n => `Một câu hỏi nhỏ, một điểm tin tưởng lớn. ${n} tự tay chọn tấm đẹp nhất.`, { social: 5, happy: 4 }]],
  [["Chi thêm một chút cho trọn vẹn", _n => `Đáng từng đồng. Có những buổi tối không nên tiết kiệm cảm xúc.`, { happy: 7, money: -220 }],
   ["Đổi sang niềm vui đơn giản, rẻ mà thật", n => `Vỉa hè, gió mát, chuyện không dứt. ${n} nói đây mới là phần hay nhất.`, { happy: 6, money: 60 }],
   ["Để họ chọn, tôn trọng gu của họ", n => `${n} chọn một nơi bạn không bao giờ tự nghĩ tới — và nó tuyệt vời.`, { social: 5, happy: 5 }]],
  [["Nói thật điều đang ngại", n => `Nói ra rồi mới thấy nó nhỏ hơn trong đầu rất nhiều. ${n} ở lại, và gần hơn.`, { social: 5, stress: -4 }],
   ["Đùa nhẹ rồi mới nói thật", _n => `Tiếng cười mở cửa cho câu chuyện thật. Hai người hiểu nhau thêm một lớp.`, { happy: 5, social: 4 }],
   ["Im lặng nghe hết câu chuyện của họ", n => `${n} kể điều chưa kể với ai. Bạn không cắt lời lần nào.`, { social: 6, smart: 3 }]],
  [["Tạo bất ngờ nhỏ đúng sở thích của họ", n => `Mắt ${n} sáng lên: "Sao bạn nhớ được cả chuyện đó?"`, { happy: 6, social: 5, money: -90 }],
   ["Làm đúng điều đã hứa, không phô trương", _n => `Không ồn ào, chỉ nhất quán. Đó là thứ người ta tin.`, { social: 5, smart: 3 }],
   ["Thừa nhận giới hạn, cùng tìm cách khác", n => `Kế hoạch B hóa ra hay hơn kế hoạch A. ${n} thích phiên bản thật của bạn.`, { smart: 4, happy: 4 }]],
  [["Đứng về phía họ trước mọi người", n => `${n} không nói cảm ơn ngay, nhưng bàn tay tìm tay bạn dưới gầm bàn.`, { social: 6, happy: 5, stress: 3 }],
   ["Giữ bình tĩnh, bảo vệ riêng tư của họ", n => `Bạn lái câu chuyện đi chỗ khác khéo léo. ${n} thở phào.`, { social: 5, smart: 4 }],
   ["Kéo họ ra chỗ yên tĩnh hỏi ý", _n => `Hai phút riêng tư giải quyết điều cả buổi ồn ào không giải được.`, { social: 5, happy: 4 }]],
  [["Đáp lại bằng chi tiết chỉ hai người biết", n => `${n} bật cười ngay lập tức. Mật mã riêng của hai người vừa dài thêm một dòng.`, { happy: 6, social: 5 }],
   ["Chuyển sang chủ đề nhẹ, giữ nhịp vui", _n => `Buổi tối trôi êm. Không phải khoảnh khắc nào cũng cần đào sâu.`, { happy: 5, stress: -3 }],
   ["Hỏi thẳng điều họ thật sự muốn", n => `Câu trả lời của ${n} rõ ràng hơn bạn tưởng. Giờ thì không ai phải đoán.`, { smart: 4, social: 4, stress: 2 }]],
  [["Dốc lòng cho khoảnh khắc này", n => `Bạn tắt điện thoại. ${n} nhận ra ngay — và buổi tối đổi màu từ đó.`, { happy: 7, social: 4 }],
   ["Ghi lại để sau này kể cho con cháu", _n => `"Ngày xưa ở thành phố này…" Câu chuyện của hai người vừa có thêm một chương.`, { happy: 5, smart: 3 }],
   ["Chậm lại, tận hưởng không vội", n => `Chậm mà sâu. ${n} nói khẽ: "Cứ thế này thôi."`, { happy: 6, stress: -5 }]],
  [["Nhận lời thách, chơi hết mình", n => `Thắng thua không quan trọng bằng cách ${n} nhìn bạn lúc bạn cố hết sức.`, { happy: 6, health: 3, social: 4 }],
   ["Thương lượng một kèo công bằng hơn", n => `${n} nheo mắt: "Khôn đấy." Kèo mới vui gấp đôi.`, { smart: 5, happy: 4 }],
   ["Nhường một bước, giữ hòa khí", _n => `Bạn thua một ván nhỏ và thắng một người.`, { social: 5, happy: 4 }]],
];
const nameIn = (g: Game, s: string) => {
  const n = relNpc(g) ?? g.rels.find(r => !r.ex && !r.blocked);
  return s.replaceAll("NPC", n?.name ?? "người ấy");
};
const makeCatBeats = (): Beat[] => CATALOG_BEATS.map(([id, hook, uniq, cons], i) => {
  const grp = GROUPS[id.replace(/-\d+$/, "")]!;
  const style = STYLES[i % STYLES.length]!;
  return B(id, grp.img, grp.cat, hook.split(",")[0]!.replaceAll("NPC", "Người ấy"), grp.when,
    g => {
      const n = relNpc(g) ?? g.rels.find(r => !r.ex && !r.blocked);
      const mem = n?.lastMemory ? ` ${n.name} vẫn nhớ ${n.lastMemory}.` : "";
      const mood = n?.mood ? ` Hôm nay họ ${n.mood.toLowerCase()}.` : "";
      return `${g.city}, buổi ${buoi(g)}. ${nameIn(g, hook)}.${mood}${mem} Một khoảnh khắc nhỏ — nhưng đời người được dệt bằng đúng những khoảnh khắc như thế này, và cách bạn đáp lại sẽ được nhớ.`;
    },
    uniq.map((t, k) => ({
      t: t.replaceAll("NPC", "họ"),
      out: (g: Game) => `${style[k % style.length]![1](nameIn(g, "NPC"))} ${nameIn(g, cons)}.`,
      fx: style[k % style.length]![2],
      ...(k === 0 ? { hook: `cat-${id}` } : {}),
      ...(k === 0 && grp.go ? { go: grp.go, goLabel: grp.goLabel } : {}),
    })));
});
const YOUNG: [string, string, string][] = [
  ["be-mua-dau", "Cơn mưa đầu đời", "Mưa gõ lên mái, bạn áp tay vào kính lạnh và cười với những giọt nước chạy đua."],
  ["be-cho", "Buổi chợ trên vai người thân", "Màu sắc, tiếng rao, mùi bánh mới. Cả chợ đều muốn nựng bạn."],
  ["be-tap-di", "Những bước đầu tiên", "Cả nhà nín thở ở hai đầu tấm thảm. Bạn buông tay khỏi ghế."],
  ["be-sinh-nhat", "Sinh nhật và ngọn nến", "Mọi người hát, bạn nhìn ngọn nến như nhìn một phép màu nhỏ."],
  ["be-meo", "Con mèo nhà hàng xóm", "Nó chọn nằm cạnh bạn. Người lớn nói trẻ con và mèo luôn biết chọn nhau."],
  ["be-nhac", "Bài hát ru mới", "Một giai điệu lạ khiến bạn im bặt rồi đung đưa theo nhịp."],
  ["hs-thu-vien", "Thẻ thư viện đầu tiên", "Tấm thẻ có tên bạn. Bạn được mượn hai quyển — quyền lực thật sự."],
  ["hs-cay", "Cây bạn trồng ở sân trường", "Cô giáo giao mỗi bạn một chậu cây. Của bạn là cây duy nhất chưa nảy mầm."],
  ["hs-mat-but", "Cây bút yêu thích biến mất", "Nó ở đâu đó trong lớp. Một cuộc điều tra nhỏ bắt đầu."],
  ["hs-nguoi-moi", "Học sinh mới từ nơi xa", "Bạn ấy nói giọng khác và mang theo những câu chuyện cả lớp chưa nghe."],
  ["hs-mua-he", "Ngày hè dài nhất", "Không bài tập, không đồng hồ. Cả xóm trẻ con đều ở ngoài sân."],
  ["hs-thi-ve", "Cuộc thi vẽ của trường", "Chủ đề: thành phố của em sau 20 năm. Bạn cầm bút màu rất lâu."],
  ["hs-ba-ke", "Chuyện bà kể", "Bà kể về thời bà bằng tuổi bạn — một thế giới khác hẳn, mà vẫn là nhà này."],
  ["hs-doi-gio", "Đội trực nhật", "Lau bảng, tưới cây, và một bí mật của lớp bạn tình cờ biết."],
  ["hs-sach-cu", "Quyển sách cũ trong tủ", "Có chữ ký của một người trong nhà từ rất lâu trước khi bạn ra đời."],
  ["hs-dua-xe", "Cuộc đua xe đạp trong xóm", "Vạch đích là cây bàng. Khán giả là mấy con chó và một bà cụ."],
  ["tn-ban-nhac", "Ban nhạc / nhóm nhảy của trường", "Họ thiếu đúng một người, và có người đã nhắc tên bạn."],
  ["tn-lam-them", "Việc làm thêm đầu tiên", "Một quán nhỏ cần người phụ cuối tuần. Tiền tự kiếm có mùi rất khác."],
  ["tn-thi-hsg", "Đội tuyển của trường", "Thầy cô gọi bạn vào đội tuyển. Lịch học sẽ dày lên, cơ hội cũng vậy."],
  ["tn-du-lich-lop", "Chuyến đi của lớp", "Xe buýt, đồ ăn vặt, và người ngồi cạnh bạn suốt chuyến đi."],
  ["tn-mang-xh", "Tài khoản mạng xã hội đầu tiên", "Cả lớp đều ở đó. Bạn sẽ là ai trên mạng?"],
  ["tn-cai-nha", "Trận cãi nhau với gia đình", "Về giờ giấc, về điểm số, về việc bạn không còn là trẻ con nữa."],
  ["tn-thay-co", "Người thầy thay đổi bạn", "Một câu nói sau giờ học khiến bạn nghĩ khác về tương lai."],
  ["tn-ky-nang-so", "Dự án đầu tiên trên máy tính", "Một trang web, một video, một đoạn code — thứ đầu tiên bạn tự làm ra."],
  ["tn-the-thao", "Giải thể thao học đường", "Tên bạn trong danh sách thi đấu. Tim đập từ hôm nay."],
  ["tn-sach-doi", "Quyển sách đổi cách bạn nghĩ", "Bạn đọc xong lúc 2 giờ sáng và nằm nhìn trần nhà rất lâu."],
  ["tn-ban-than", "Bí mật của bạn thân", "Người bạn thân nhất kể điều họ chưa kể với ai, và xin bạn giữ kín."],
  ["tn-dinh-nghe", "Ngày hội hướng nghiệp", "Mười gian hàng, mười tương lai. Bạn đứng lâu nhất ở một gian."],
];
const YOUNG_BEATS: Beat[] = YOUNG.map(([id, title, body], i) => {
  const when = id.startsWith("be-") ? kid : id.startsWith("hs-") ? school : teen;
  const img = id.startsWith("be-") ? "family-house" : id.startsWith("hs-") ? "primary-school" : "high-school";
  const style = STYLES[(i + 3) % STYLES.length]!;
  return B(id, img, id.startsWith("tn-") ? "Thiếu niên" : "Tuổi thơ", title, when,
    g => `${body} (${g.city}, ${g.age} tuổi — những ngày này sau này sẽ thành ký ức bạn kể mãi.)`,
    style.map(([t, out, fx], k) => ({ t, out: out("Cả nhà"), fx: Object.fromEntries(Object.entries(fx).filter(([x]) => x !== "money" || id.startsWith("tn-"))), ...(k === 0 && i % 4 === 0 ? { hook: "ban-cung-ban" } : {}) })));
});
/** Effect gắn đúng nội dung lựa chọn (không xoay vòng): đọc chữ của lựa
    chọn + kết quả để cộng đúng trục — học thì trí tuệ, giúp người thì xã
    hội, nghỉ thì stress giảm, chi tiền thì tiền giảm thật. */
const fxFor = (t: string, out: string): Record<string, number> => {
  const s = `${t} ${out}`.toLowerCase();
  const fx: Record<string, number> = { happy: 4 };
  if (/học|đọc|sách|khóa|kỹ năng|tập luyện|nghiên cứu|tính thật|số liệu|chuẩn bị/.test(s)) fx.smart = 4;
  if (/bạn|gia đình|người|họ|nhóm|gặp|gọi điện|nhắn|chia sẻ|giúp|xin lỗi|cảm ơn|nghe/.test(s)) fx.social = 4;
  if (/ngủ|nghỉ|thư giãn|dạo|yên|bình tĩnh|chậm/.test(s)) { fx.stress = -5; fx.health = 3; }
  if (/tập|chạy|vận động|khám|sức khỏe|ăn|nấu/.test(s)) fx.health = (fx.health ?? 0) + 3;
  if (/tiền|mua|chi|vay|tiết kiệm|quỹ|lương|thưởng|bán/.test(s)) fx.money = /tiết kiệm|quỹ|thưởng|bán|tăng lương/.test(s) ? 180 : -140;
  if (/căng|áp lực|về muộn|nửa đêm|gánh|ôm việc|tranh luận|cãi/.test(s)) fx.stress = (fx.stress ?? 0) + 4;
  if (/thẳng|thật lòng|thành thật|nói rõ|đề nghị|đàm phán/.test(s)) fx.fame = 2;
  return fx;
};
const makeDaily = (rows: DailyBeatRow[]): Beat[] => rows.map(([id, title, body, lo, hi, cs], i) => {
  const p = id[4]!;
  const cat = p === "D" ? "Đời thường" : p === "F" ? "Gia đình" : p === "S" ? "Trường học" : p === "R" ? "Quan hệ" : "Sự nghiệp";
  const img = p === "C" ? "office-meeting" : p === "R" ? "restaurant-date" : p === "S" ? (hi <= 12 ? "primary-school" : hi <= 18 ? "high-school" : "university-library")
    : lo < 3 ? "newborn-nursery" : p === "F" ? "family-dinner" : ["family-house", "apartment-living", "cafe", "park-picnic", "city-night"][i % 5]!;
  return B(id, img, cat, title, g => g.age >= lo && g.age <= hi && ((p !== "C" && p !== "R") || g.age >= 18),
    g => `${body} (${g.city}, ${g.age} tuổi.)`,
    cs.map(([t, out], k) => ({ t, out, fx: fxFor(t, out), ...(k === 0 && i % 3 === 0 ? { hook: `dfc-${id}` } : {}) })));
});
const TODDLER: Beat[] = TODDLER_BEATS.map(([id, title, body, lo, hi, cs], i) => {
  const FXS: Record<string, number>[] = [{ happy: 5, social: 3 }, { smart: 4, happy: 3 }, { health: 3, happy: 4, stress: -3 }];
  return B(id, lo === 0 && hi <= 3 ? "newborn-nursery" : "family-house", "Tuổi thơ", title,
    g => g.age >= lo && g.age <= hi,
    g => `${body} (${g.city}, ${g.age} tuổi.)`,
    cs.map(([t, out], k) => ({ t, out, fx: FXS[(i + k) % 3]!, ...(k === 0 && i % 5 === 0 ? { hook: "ban-cung-ban" } : {}) })));
});
/* ---- Chuỗi truyện 3 hồi: lựa chọn hồi 1 gieo móc, hồi 2–3 chỉ xuất
   hiện khi móc chín (≥2 ngày) — một mạch chuyện dài hơi giữa các cảnh
   rời, nhân vật phụ quay lại và kết cục phụ thuộc cách bạn đã chọn. ---- */
const ARC_BEATS: Beat[] = [
  B("arc-ytuong-1", "startup-night", "Chuỗi truyện · Hồi 1/3", "Ý tưởng lúc 2 giờ sáng",
    g => g.age >= 18 && g.age <= 55,
    g => `2 giờ sáng ở ${g.city}, bạn tỉnh giấc với một ý tưởng rõ ràng đến lạ: một sản phẩm/dịch vụ giải quyết đúng nỗi đau bạn gặp mỗi tuần. Điện thoại còn 12% pin.`,
    [{ t: "Viết hết ra giấy, đặt tên cho nó", out: "Ba trang giấy nguệch ngoạc và một cái tên. Ý tưởng vừa có hình hài — và một cái hẹn với tương lai.", fx: { smart: 5, happy: 4 }, hook: "arc-ytuong-2" },
     { t: "Ngủ tiếp, mai tính", out: "Sáng ra ý tưởng còn một nửa. Bạn ghi lại phần còn nhớ — vẫn đủ để bắt đầu, nếu bạn dám.", fx: { health: 3, smart: 2 }, hook: "arc-ytuong-2" }]),
  B("arc-ytuong-2", "home-office", "Chuỗi truyện · Hồi 2/3", "Người đầu tiên nói “không”",
    g => g.age >= 18, () => "Bạn kể ý tưởng cho một người bạn tin tưởng. Họ nghe hết, rồi nói thẳng: “Hay, nhưng ai sẽ trả tiền cho nó?” Câu hỏi đau mà đúng.",
    [{ t: "Hỏi 10 người lạ thật, ghi lại câu trả lời", out: "Bảy người nói có nỗi đau đó, ba người hỏi bao giờ ra mắt. Dữ liệu đầu tiên của đời khởi nghiệp của bạn.", fx: { smart: 6, social: 4, stress: 3 }, hook: "arc-ytuong-3" },
     { t: "Tự làm bản thử nhỏ trong một cuối tuần", out: "Bản thử xấu xí nhưng chạy được. Bạn gửi cho đúng người đã nói “không” — họ im lặng một lúc lâu.", fx: { smart: 5, fame: 3, stress: 5 }, hook: "arc-ytuong-3" }], "arc-ytuong-2"),
  B("arc-ytuong-3", "office-meeting", "Chuỗi truyện · Hồi 3/3", "Khách hàng đầu tiên",
    g => g.age >= 18, g => `Một người lạ ở ${g.city} nhắn: “Tôi nghe về thứ bạn làm. Tôi muốn thử — và tôi sẽ trả tiền thật.” Khoản tiền đầu tiên từ ý tưởng 2 giờ sáng.`,
    [{ t: "Nhận, làm thật tốt cho một người", out: "Khách hàng đầu tiên hài lòng và giới thiệu thêm hai người. Ý tưởng không còn là ý tưởng nữa.", fx: { money: 900, fame: 6, happy: 8 }, go: "nghe", goLabel: "Vào Nghề nghiệp" },
     { t: "Chưa sẵn sàng — hẹn họ một tháng", out: "Bạn chọn chất lượng thay vì vội. Họ chờ — và sự chờ đợi ấy là một lời khen.", fx: { smart: 5, stress: -3 } }], "arc-ytuong-3"),

  B("arc-thay-1", "museum-library", "Chuỗi truyện · Hồi 1/3", "Người thầy ở thư viện",
    g => g.age >= 13 && g.age <= 30,
    g => `Ở thư viện ${g.city}, một người lớn tuổi thấy bạn loay hoay với một vấn đề khó và ngồi xuống cạnh: “Ngày xưa tôi cũng kẹt đúng chỗ này. Nghe cách tôi gỡ không?”`,
    [{ t: "Nghe hết, ghi chép cẩn thận", out: "Một giờ trôi qua như mười phút. Trước khi đi, họ để lại số điện thoại: “Kẹt nữa thì gọi.”", fx: { smart: 6, social: 4 }, hook: "arc-thay-2" },
     { t: "Cảm ơn, tự gỡ cho nhớ lâu", out: "Bạn gỡ được sau hai ngày. Nhưng bạn vẫn nhớ gương mặt người đã muốn giúp.", fx: { smart: 5, happy: 3 }, hook: "arc-thay-2" }]),
  B("arc-thay-2", "cafe", "Chuỗi truyện · Hồi 2/3", "Cuộc gọi khó nhất",
    g => g.age >= 13, () => "Bạn đang đứng trước một quyết định lớn và không ai xung quanh hiểu đủ để khuyên. Số điện thoại hôm ấy vẫn nằm trong danh bạ.",
    [{ t: "Gọi, kể thật cả phần mình sai", out: "Họ không cho đáp án. Họ cho bạn ba câu hỏi — và đáp án tự hiện ra trong lúc bạn trả lời.", fx: { smart: 6, stress: -5 }, hook: "arc-thay-3" },
     { t: "Tự quyết, không làm phiền ai", out: "Quyết định của riêng bạn, đúng hay sai đều là của bạn. Trưởng thành có vị như vậy.", fx: { smart: 4, stress: 3 }, hook: "arc-thay-3" }], "arc-thay-2"),
  B("arc-thay-3", "park-picnic", "Chuỗi truyện · Hồi 3/3", "Đến lượt bạn ngồi xuống",
    g => g.age >= 16, () => "Nhiều năm sau, ở một thư viện khác, một bạn trẻ đang loay hoay đúng chỗ bạn từng kẹt. Bạn nhận ra ánh mắt ấy ngay lập tức.",
    [{ t: "Ngồi xuống: “Ngày xưa tôi cũng kẹt đúng chỗ này”", out: "Vòng tròn khép lại. Kiến thức được truyền đi là kiến thức không bao giờ mất.", fx: { social: 7, happy: 8, fame: 3 } },
     { t: "Để lại một tờ giấy gợi ý rồi đi", out: "Bạn trẻ ngẩng lên tìm người viết. Một hạt giống nữa đã được gieo, lặng lẽ.", fx: { happy: 6, smart: 3 } }], "arc-thay-3"),

  B("arc-hangxom-1", "family-house", "Chuỗi truyện · Hồi 1/3", "Bà cụ tầng dưới",
    g => g.age >= 18,
    g => `Bà cụ tầng dưới ở ${g.city} xách túi chợ nặng leo cầu thang, dừng lại thở ở mỗi chiếu nghỉ. Bà xua tay: “Bà tự làm được, con đừng lo.”`,
    [{ t: "Xách giúp, không tranh cãi", out: "Bà cằn nhằn suốt đường lên, rồi dúi cho bạn một quả cam: “Ăn đi, gầy quá.”", fx: { social: 5, happy: 5 }, hook: "arc-hangxom-2" },
     { t: "Đi cùng chậm rãi, để bà tự xách", out: "Bà kể chuyện khu phố năm xưa suốt đường lên. Bạn vừa học được lịch sử của nơi mình sống.", fx: { social: 4, smart: 4 }, hook: "arc-hangxom-2" }]),
  B("arc-hangxom-2", "family-dinner", "Chuỗi truyện · Hồi 2/3", "Mâm cơm một người",
    g => g.age >= 18, () => "Tối cuối tuần, bạn nghe tiếng tivi nhà bà cụ mở to hơn thường lệ — cách người già lấp khoảng trống. Mâm cơm của bà chỉ có một bộ chén.",
    [{ t: "Gõ cửa, mang theo món bạn nấu", out: "Bà giả vờ giận vì bị làm phiền, rồi ăn hết hai bát. “Lần sau nấu ít muối thôi.”", fx: { happy: 7, social: 6, money: -60 }, hook: "arc-hangxom-3" },
     { t: "Nhắn hỏi thăm, hẹn cuối tuần sau", out: "Bà nhắn lại bằng chữ to đùng: “Ừ. Bà chờ.” Một cái hẹn nhỏ mà nặng.", fx: { social: 4, happy: 4 }, hook: "arc-hangxom-3" }], "arc-hangxom-2"),
  B("arc-hangxom-3", "family-house", "Chuỗi truyện · Hồi 3/3", "Chìa khóa dự phòng",
    g => g.age >= 18, () => "Một sáng, bà cụ gõ cửa nhà bạn, chìa ra một chiếc chìa khóa: “Bà để con giữ một cái. Lỡ bà có chuyện gì… con là người bà tin.”",
    [{ t: "Nhận, và ghi số của bà vào danh sách khẩn cấp", out: "Từ hôm nay bạn có thêm một người thân không cùng huyết thống. Khu phố bỗng thành nhà.", fx: { social: 8, happy: 7 } },
     { t: "Nhận nhưng giới thiệu thêm ban quản lý tòa nhà", out: "Một mạng lưới an toàn cho bà, không chỉ một người. Bà gật gù: “Con này khôn.”", fx: { social: 6, smart: 4 } }], "arc-hangxom-3"),

  B("arc-banthan-1", "cafe", "Chuỗi truyện · Hồi 1/3", "Người bạn cũ nhắn tin",
    g => g.age >= 22,
    () => "Một người bạn thân thời đi học — đã mất liên lạc nhiều năm — bất ngờ nhắn: “Tao sắp cưới. Mày phải đến đấy.” Kèm theo là một tấm ảnh hai đứa ngày xưa.",
    [{ t: "Trả lời ngay, hỏi hết chuyện những năm qua", out: "Cuộc trò chuyện kéo dài tới nửa đêm. Hóa ra tình bạn thật không hết hạn, chỉ tạm dừng.", fx: { social: 6, happy: 6 }, hook: "arc-banthan-2" },
     { t: "Chúc mừng ngắn gọn, giữ khoảng cách", out: "Bạn lịch sự, họ cũng lịch sự. Nhưng tấm ảnh ấy cứ ở lại trong đầu bạn.", fx: { happy: 2, stress: 2 }, hook: "arc-banthan-2" }]),
  B("arc-banthan-2", "wedding-reception", "Chuỗi truyện · Hồi 2/3", "Đám cưới của bạn cũ",
    g => g.age >= 22, () => "Ngày cưới, bạn gặp lại cả nhóm bạn cũ. Ai cũng đã khác — công việc, con cái, những nếp nhăn đầu tiên — mà tiếng cười thì y nguyên.",
    [{ t: "Ở lại tới cuối, nhảy với cả nhóm", out: "Một đêm bạn sẽ kể lại nhiều năm. Nhóm chat cũ được lập lại ngay trong đêm.", fx: { happy: 9, social: 7, money: -180 }, hook: "arc-banthan-3" },
     { t: "Chúc phúc rồi về sớm", out: "Bạn về với một cảm giác lạ: vui cho họ, và một câu hỏi cho chính mình.", fx: { happy: 4, smart: 3 }, hook: "arc-banthan-3" }], "arc-banthan-2"),
  B("arc-banthan-3", "park-picnic", "Chuỗi truyện · Hồi 3/3", "Hẹn nhau mỗi năm một lần",
    g => g.age >= 22, () => "Nhóm bạn cũ đề xuất: mỗi năm một chuyến đi, không hủy vì bận. Năm nay là năm đầu tiên — và lịch của bạn đang kín.",
    [{ t: "Chốt lịch, đặt vé, không bàn nữa", out: "Chuyến đi đầu tiên thành truyền thống. Có những thứ phải giữ bằng lịch, không bằng lời hứa.", fx: { happy: 8, social: 7, money: -420 } },
     { t: "Năm nay bận thật, hẹn năm sau", out: "Nhóm vẫn đi và gửi ảnh về. Bạn nhìn ảnh và tự hứa: năm sau, bằng mọi giá.", fx: { stress: 3, happy: 2 } }], "arc-banthan-3"),

  B("arc-suckhoe-1", "gym", "Chuỗi truyện · Hồi 1/3", "Lời thách 10 km",
    g => g.age >= 18 && g.age <= 65,
    () => "Một người bạn đăng ký giải chạy 10 km và thách bạn: “Mày mà chạy nổi, tao bao một bữa ra trò.” Thể lực hiện tại của bạn… chưa sẵn sàng.",
    [{ t: "Nhận thách, lập lịch tập 8 tuần", out: "Buổi chạy đầu tiên: 800 mét và thở như cá. Nhưng lịch đã dán lên tủ lạnh.", fx: { health: 4, stress: 3 }, hook: "arc-suckhoe-2" },
     { t: "Đi bộ nhanh thay vì chạy, vẫn nhận kèo", out: "Chậm mà chắc. Bạn bắt đầu bằng những vòng đi bộ lúc bình minh.", fx: { health: 3, happy: 3 }, hook: "arc-suckhoe-2" }]),
  B("arc-suckhoe-2", "park-picnic", "Chuỗi truyện · Hồi 2/3", "Tuần thứ năm, đầu gối lên tiếng",
    g => g.age >= 18, () => "Tuần thứ năm, đầu gối đau âm ỉ và động lực tụt xuống đáy. Lịch tập trên tủ lạnh nhìn bạn như một lời trách.",
    [{ t: "Giảm tải, tập bổ trợ, không bỏ", out: "Bạn học bài học của người chạy bền: nghỉ đúng cách cũng là tập.", fx: { health: 5, smart: 3 }, hook: "arc-suckhoe-3" },
     { t: "Cắn răng chạy tiếp như lịch", out: "Đau hơn, nhưng bạn qua được tuần khó nhất. Cơ thể ghi nhớ cả hai điều.", fx: { health: 2, stress: 5 }, hook: "arc-suckhoe-3" }], "arc-suckhoe-2"),
  B("arc-suckhoe-3", "city-night", "Chuỗi truyện · Hồi 3/3", "Vạch đích lúc bình minh",
    g => g.age >= 18, () => "Sáng giải chạy, hàng nghìn người cùng xuất phát. Kilômét thứ tám là lúc bạn muốn bỏ nhất — và cũng là lúc tiếng cổ vũ vang nhất.",
    [{ t: "Về đích, dù chậm hơn dự tính", out: "Huy chương nhựa, niềm tự hào thật. Bữa bao của bạn kia ngon nhất năm.", fx: { health: 9, happy: 10, fame: 3 } },
     { t: "Dừng ở km 8 để đỡ một người bị chuột rút", out: "Bạn không có huy chương, nhưng có một người bạn mới và một câu chuyện đẹp hơn.", fx: { health: 6, social: 7, happy: 8 } }], "arc-suckhoe-3"),

  B("arc-doithu-1", "office-meeting", "Chuỗi truyện · Hồi 1/3", "Đối thủ cùng phòng",
    g => g.age >= 20 && !!g.career,
    () => "Đồng nghiệp cùng cấp vừa được giao dự án bạn mơ ước. Họ giỏi thật — và họ biết bạn cũng muốn dự án đó. Ánh mắt trong phòng họp hơi khó đọc.",
    [{ t: "Chúc mừng thật lòng, xin tham gia một phần", out: "Họ bất ngờ, rồi gật đầu. Đối thủ hóa đồng minh — ít nhất là lần này.", fx: { social: 5, smart: 4 }, hook: "arc-doithu-2" },
     { t: "Im lặng, dồn sức vào dự án của mình", out: "Bạn làm việc như một lời tuyên bố không thành tiếng. Kết quả sẽ nói thay.", fx: { smart: 5, stress: 4 }, hook: "arc-doithu-2" }]),
  B("arc-doithu-2", "office-meeting", "Chuỗi truyện · Hồi 2/3", "Dự án của họ gặp bão",
    g => g.age >= 20 && !!g.career, () => "Dự án của đối thủ gặp sự cố lớn trước hạn chót. Sếp nhìn quanh phòng. Bạn là người duy nhất từng xử lý đúng loại sự cố này.",
    [{ t: "Đứng ra giúp, không điều kiện", out: "Hai người thức trắng một đêm và cứu được dự án. Sếp ghi nhớ điều đó lâu hơn mọi KPI.", fx: { fame: 6, social: 6, stress: 5 }, hook: "arc-doithu-3" },
     { t: "Giúp nhưng ghi rõ công sức của mình", out: "Vừa tử tế vừa tỉnh táo. Tên bạn xuất hiện trong báo cáo tổng kết — đúng chỗ.", fx: { fame: 5, smart: 4, stress: 4 }, hook: "arc-doithu-3" }], "arc-doithu-2"),
  B("arc-doithu-3", "cafe", "Chuỗi truyện · Hồi 3/3", "Ly cà phê sau bão",
    g => g.age >= 20, () => "Đối thủ cũ mời bạn cà phê: “Sắp tới có một vị trí lớn mở ra. Tôi sẽ giới thiệu cậu — hoặc chúng ta cùng lập một nhóm.”",
    [{ t: "Bắt tay lập nhóm hai người", out: "Hai người từng cạnh tranh giờ là cặp bài trùng đáng gờm nhất công ty.", fx: { fame: 6, social: 6, money: 600 }, go: "nghe", goLabel: "Vào Nghề nghiệp" },
     { t: "Cảm ơn, chọn đường riêng của mình", out: "Bạn giữ độc lập và một mối quan hệ tôn trọng lẫn nhau. Cả hai đều thắng.", fx: { smart: 5, happy: 5 } }], "arc-doithu-3"),
];
BEATS.push(...ARC_BEATS, ...YOUNG_BEATS, ...makeDaily([...EXTRA_BEATS, ...EXTRA_BEATS2, ...EXTRA_BEATS3, ...EXTRA_BEATS4, ...ADULT_BEATS] as DailyBeatRow[]), ...TODDLER);
/** Tải 680 beat catalog/đời thường ngoài bundle rồi nhập vào pool một lần.
    Gọi lúc rảnh khi vào game; trước đó pickBeat dùng pool còn lại. */
let beatsMerged = false;
export function preloadBeats(): void {
  if (beatsMerged) return;
  void loadBeatsData().then(ok => {
    if (!ok || beatsMerged) return;
    beatsMerged = true;
    BEATS.push(...makeCatBeats(), ...makeDaily(DAILY_BEATS));
  });
}

const histRaw = (g: Game) => (g.flags.find(f => f.startsWith("beat-hist:"))?.slice(10).split(",").filter(Boolean) ?? []);
const histOf = (g: Game) => histRaw(g).map(x => x.split("@")[0]!);
export function pickBeat(g: Game): Beat {
  const hooks = g.flags.filter(f => f.startsWith("hook:"))
    .filter(f => gameDay(g) >= Number(f.split("@")[1] ?? 0) + 2).map(f => f.slice(5).split("@")[0]!);
  const cb = BEATS.filter(b => b.hookFor && hooks.includes(b.hookFor) && b.when(g));
  if (cb.length && Math.random() < 0.75) return cb[Math.floor(Math.random() * cb.length)]!;
  // Callback catalog: móc cat-<id> chín sau ≥2 ngày → cảnh hệ quả của đúng ngữ cảnh ấy
  const catHook = hooks.find(x => x.startsWith("cat-"));
  if (catHook && Math.random() < 0.7) {
    const entry = CATALOG_BEATS.find(x => x[0] === catHook.slice(4));
    const src = BEATS.find(b => b.id === catHook.slice(4));
    if (entry && src) return { ...src, id: `cb-${entry[0]}`, cat: "Hệ quả", hookFor: catHook,
      title: "Chuyện hôm ấy quay lại",
      body: x => `${nameIn(x, entry[4])}. Hạt giống từ "${nameIn(x, entry[1])}" hôm nào giờ mới nảy mầm — đời nhớ những gì bạn làm, kể cả khi bạn đã quên.`,
      choices: src.choices.map(c => ({ ...c, hook: undefined })) };
  }
  const dfcHook = hooks.find(x => x.startsWith("dfc-"));
  if (dfcHook && Math.random() < 0.7) {
    const e = [...DAILY_BEATS, ...EXTRA_BEATS, ...EXTRA_BEATS2, ...EXTRA_BEATS3, ...EXTRA_BEATS4, ...ADULT_BEATS].find(x => x[0] === dfcHook.slice(4));
    const src = BEATS.find(b => b.id === dfcHook.slice(4));
    if (e && src) return { ...src, id: `cb-${e[0]}`, cat: "Hệ quả", hookFor: dfcHook, title: "Dấu vết của ngày ấy",
      body: () => `${e[6]} Không có lựa chọn nào trong đời này biến mất hẳn — chúng chỉ chờ đúng lúc để quay lại.`,
      choices: src.choices.map(c => ({ ...c, hook: undefined })) };
  }
  const today = gameDay(g);
  const seen = new Map(histRaw(g).map(x => { const [id, d] = x.split("@"); return [id!, Number(d ?? 0)] as const; }));
  const recentCats = histOf(g).slice(-3).map(id => BEATS.find(b => b.id === id)?.cat);
  let pool = BEATS.filter(b => !b.hookFor && b.when(g));
  // Cửa sổ 90 ngày: không lặp nguyên văn nếu còn cảnh khác
  const fresh = pool.filter(b => !seen.has(b.id) || today - seen.get(b.id)! > 90);
  if (fresh.length >= 4) pool = fresh;
  const scored = pool.map(b => ({ b, s: Math.random()
    + (seen.has(b.id) ? 0 : 1.2)                       // chưa từng thấy: ưu tiên mạnh
    + (recentCats.includes(b.cat) ? -0.7 : 0.35)       // đổi nhóm ngữ cảnh
    + (b.cat === "Hệ quả" ? 0.5 : 0) }));
  scored.sort((a, b) => b.s - a.s);
  return scored[0]?.b ?? BEATS[13]!;
}

function Overlay({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/68 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-label={label}>
      <div className="rise max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-[1.8rem] border border-[var(--border)] bg-[var(--surface)] shadow-2xl sm:rounded-[1.8rem]">{children}</div>
    </div>
  );
}

export function BeatModal({ beat, game, update, onClose, goTab }: {
  beat: Beat; game: Game; update: UpdateFn; onClose: () => void; goTab: (id: string) => void;
}) {
  const [done, setDone] = useState<{ text: string; fx: string; go?: string; goLabel?: string } | null>(null);
  const c = countryOf(game.country);
  const choose = (ch: Choice) => {
    let fxS = "";
    const outText = typeof ch.out === "function" ? ch.out(game) : ch.out;
    update(g => {
      const wk = Math.floor(gameDay(g) / 7);
      const t = g.telemetry ??= { beats: 0, repeats90: 0, callbacks: 0, jumps: 0, decisions: 0, week: wk, weekDecisions: 0 };
      const prev = histRaw(g).map(x => x.split("@")).filter(([id]) => id === beat.id).at(-1);
      t.beats++; if (prev && gameDay(g) - Number(prev[1] ?? 0) <= 90) t.repeats90++;
      if (beat.cat === "Hệ quả" || beat.hookFor) t.callbacks++;
      g.flags = [...g.flags.filter(f => !f.startsWith("beat-hist:")), `beat-hist:${[...histRaw(g), `${beat.id}@${gameDay(g)}`].slice(-420).join(",")}`];
      if (beat.hookFor) g.flags = g.flags.filter(f => !f.startsWith(`hook:${beat.hookFor}`));
      if (ch.hook && !g.flags.some(f => f.startsWith(`hook:${ch.hook}`))) g.flags.push(`hook:${ch.hook}@${gameDay(g)}`);
      const dayKey = `beat-reward-${gameDay(g)}`;
      const used = g.flags.filter(f => f.startsWith(dayKey)).length;
      g.flags = [...g.flags.filter(f => !/^beat-reward-/.test(f) || f.startsWith(dayKey)), `${dayKey}-${used}`];
      const fx = used < 5 ? ch.fx : Object.fromEntries(Object.entries(ch.fx).filter(([k]) => k !== "money").map(([k, v]) => [k, Math.round(v / 2)]));
      fxS = fxText(applyFx(g, fx), c, true);
      log(g, `${beat.title}: ${outText}`, beat.cat === "Hệ quả" ? "win" : "life");
      return "";
    }, { silent: true });
    setDone({ text: outText, fx: fxS, go: ch.go, goLabel: ch.goLabel });
  };
  return (
    <Overlay label={beat.title}>
      <div className="relative">
        <img src={CTX[beat.img]} alt="" className="h-44 w-full object-cover sm:h-52" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-black/10 to-transparent" />
        <span className="absolute left-4 top-3.5 rounded-full bg-black/62 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#ffd9a0] backdrop-blur">
          {beat.cat === "Hệ quả" ? "↩ Hệ quả quay lại" : `✨ ${beat.cat}`} · {game.age} tuổi
        </span>
      </div>
      <div className="px-5 pb-5">
        <h2 className="text-2xl font-black leading-tight">{beat.title}</h2>
        {!done ? (
          <>
            <p className="mt-2 leading-relaxed text-[#d3d9e8]">{beat.body(game)}</p>
            <div className="mt-4 space-y-2">
              {beat.choices.map(ch => (
                <button key={ch.t} type="button" onClick={() => choose(ch)}
                  className="min-h-14 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-left font-bold leading-snug transition hover:border-[var(--accent)]/70 active:scale-[.99]">
                  {ch.t}
                  {ch.hook && <span className="ml-2 rounded-full bg-[var(--accent)]/18 px-2 py-0.5 align-middle text-[10px] font-black text-[var(--accent)]">có hệ quả sau</span>}
                </button>
              ))}
            </div>
            <p className="pt-3 text-center text-xs text-[var(--dim)]">Đồng hồ đang dừng ở khoảnh khắc này — không có gì trôi qua mất.</p>
          </>
        ) : (
          <>
            <p className="mt-2 text-[16px] leading-relaxed">{done.text}</p>
            {done.fx && <p className="num mt-2.5 rounded-2xl bg-[var(--teal)]/12 px-3.5 py-2 text-sm font-black text-[var(--teal)]">{done.fx}</p>}
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {done.go && (
                <button type="button" onClick={() => { onClose(); goTab(done.go!); }}
                  className="min-h-13 rounded-2xl bg-[var(--accent)] px-4 py-3 font-black text-[var(--on-accent)]">{done.goLabel ?? "Đi tiếp"} →</button>
              )}
              <button type="button" onClick={onClose} className={`min-h-13 rounded-2xl px-4 py-3 font-black ${done.go ? "bg-white/9" : "bg-[var(--accent)] text-[var(--on-accent)] sm:col-span-2"}`}>Sống tiếp</button>
            </div>
          </>
        )}
      </div>
    </Overlay>
  );
}

/* ---- Màn mở đầu: 3 khoảnh khắc, không tutorial. Lựa chọn gieo móc
   hệ quả và định hình đời ngay từ phút đầu tiên. ---- */
type Step = { img: string; kicker: string; title: string; body: (g: Game) => string; choices: Choice[] };
function openingSteps(g: Game): Step[] {
  if (g.age < 6) return [
    { img: "newborn-nursery", kicker: "01/01/2026 · khoảnh khắc đầu tiên", title: `Chào đời, ${g.name.split(" ").at(-1)}`,
      body: x => `${x.city}, ngày đầu năm. Bạn mở mắt nhìn trần nhà lạ lẫm, và những gương mặt đầu tiên của đời mình đang cúi xuống. ${x.guardian ?? "Gia đình"} sẽ là cả thế giới của bạn một thời gian dài.`,
      choices: [
        { t: "Nắm chặt ngón tay người thân", out: "Cái nắm tay ấy được kể lại trong nhà suốt nhiều năm: \"Nó chọn nhà này từ ngày đầu tiên.\"", fx: { happy: 6, social: 5 }, hook: "ba-do-dau" },
        { t: "Khóc thật to cho cả phòng biết", out: "Y tá cười: \"Đứa này sau này không ai bắt nạt được đâu.\"", fx: { health: 6, fame: 3 } }] },
    { img: "family-house", kicker: "Ngôi nhà đầu tiên", title: "Về nhà",
      body: x => `${x.family} Căn nhà ở ${x.city} có mùi cơm, tiếng quạt và một góc nhỏ vừa được dọn riêng cho bạn.`,
      choices: [
        { t: "Góc gần cửa sổ, nhiều ánh sáng", out: "Bạn lớn lên cùng nắng sáng và tiếng phố. Sự tò mò của bạn bắt đầu từ khung cửa ấy.", fx: { smart: 5, happy: 4 } },
        { t: "Góc trong cùng, sát vòng tay nhà", out: "Ấm và yên. Bạn ngủ sâu, lớn nhanh, và tin người từ rất sớm.", fx: { health: 5, social: 4 } }] },
    { img: "park-picnic", kicker: "Lời hứa của đời", title: "Đời này sẽ không nhàm chán",
      body: () => "Trước mặt bạn là cả một đời: trường học, bạn bè, nghề nghiệp, tình yêu, tiền bạc, những thành phố chưa tới và những người chưa gặp. Đồng hồ ở trên luôn nhảy thẳng tới sự kiện tiếp theo — bạn chỉ cần quyết định.",
      choices: [
        { t: "✨ Bắt đầu sống", out: "Chương đầu tiên mở ra. Bấm \"Sự kiện tiếp theo\" bất cứ lúc nào để đời chuyển động.", fx: { happy: 5 } }] },
  ];
  if (g.age < 18) return [
    { img: "high-school", kicker: "01/01/2026 · chương mới", title: `${g.age} tuổi ở ${g.city}`,
      body: x => `${x.family} Năm mới bắt đầu, và bạn biết mình không muốn một năm giống hệt năm ngoái.`,
      choices: [
        { t: "Năm nay mình sẽ giỏi lên thật", out: "Bạn viết mục tiêu vào trang đầu quyển vở. Chữ hơi xấu, ý chí thì không.", fx: { smart: 6 }, hook: "loi-thay" },
        { t: "Năm nay mình sẽ sống hết mình", out: "Bạn bè, sân bóng, những buổi chiều không lịch. Tuổi này chỉ đến một lần.", fx: { happy: 6, social: 5 } }] },
    { img: "cafe", kicker: "Người đầu tiên của năm", title: "Một lời rủ",
      body: () => "Nhóm bạn đang chờ ở quán quen, và có một gương mặt mới trong nhóm hôm nay.",
      choices: [
        { t: "Đi, và bắt chuyện với người mới", out: "Hóa ra hai đứa hợp nhau lạ thường. Năm nay vừa có thêm một nhân vật quan trọng.", fx: { social: 7, happy: 5 }, hook: "ban-cung-ban" },
        { t: "Ở nhà chuẩn bị cho tuần đầu", out: "Bạn vào năm mới với cái đầu rõ ràng nhất lớp.", fx: { smart: 5, stress: -3 } }] },
    { img: "city-night", kicker: "Lời hứa của đời", title: "Đời này sẽ không nhàm chán",
      body: () => "Học tập, kỹ năng, rung động, những lựa chọn định hình cả đời — đồng hồ luôn nhảy thẳng tới sự kiện tiếp theo, không bắt bạn chờ.",
      choices: [{ t: "✨ Bắt đầu sống", out: "Chương đầu tiên mở ra.", fx: { happy: 5 } }] },
  ];
  return [
    { img: "city-night", kicker: "01/01/2026 · 00:07", title: `Năm mới ở ${g.city}`,
      body: x => `Pháo hoa vừa tắt. ${x.name}, ${x.age} tuổi${x.career ? ", đang đi làm" : ""}, đứng giữa ${x.city} và tự hỏi: năm nay mình thật sự muốn gì?`,
      choices: [
        { t: "Sự nghiệp và tiền bạc đi lên", out: "Bạn ghi một con số cụ thể vào điện thoại. Mục tiêu có số mới là mục tiêu thật.", fx: { smart: 5, fame: 3 }, hook: "y-tuong-2h" },
        { t: "Người bên cạnh và đời sống thật", out: "Bạn nhắn cho người đầu tiên bạn nghĩ tới. Họ trả lời ngay.", fx: { social: 7, happy: 5 }, hook: "nguoi-la-cafe" },
        { t: "Đi xa, thấy thế giới lớn hơn", out: "Bạn mở bản đồ lúc 1 giờ sáng. Có những thành phố đang chờ tên bạn.", fx: { happy: 6, smart: 3 } }] },
    { img: "cafe", kicker: "Sáng đầu năm", title: "Ly cà phê đầu tiên",
      body: x => `Quán quen ở ${x.city} vắng lạ. Chủ quán nhớ đúng món của bạn và hỏi: \"Năm nay có gì mới không?\"`,
      choices: [
        { t: "\"Có. Năm nay tôi làm thật.\"", out: "Nói ra thành tiếng khiến nó thành thật hơn. Chủ quán tặng bạn chiếc bánh đầu năm.", fx: { happy: 6, social: 4 } },
        { t: "Cười: \"Cứ xem đã\"", out: "Bạn giữ kế hoạch cho riêng mình. Người âm thầm thường đi xa.", fx: { smart: 4, stress: -3 } }] },
    { img: "airport", kicker: "Lời hứa của đời", title: "Đời này sẽ không nhàm chán",
      body: () => "Nghề nghiệp, tình yêu, nhà cửa, những chuyến đi và những ngã rẽ không báo trước. Đồng hồ luôn nhảy thẳng tới sự kiện tiếp theo — mỗi cú nhảy đều có chuyện, và lựa chọn của bạn sẽ quay lại tìm bạn.",
      choices: [{ t: "✨ Bắt đầu sống", out: "Chương đầu tiên mở ra. Bấm \"Sự kiện tiếp theo\" bất cứ lúc nào.", fx: { happy: 5 } }] },
  ];
}

export function OpeningModal({ game, update, onDone }: { game: Game; update: UpdateFn; onDone: () => void }) {
  const steps = openingSteps(game);
  const [i, setI] = useState(0);
  const [out, setOut] = useState("");
  const s = steps[Math.min(i, steps.length - 1)]!;
  const choose = (ch: Choice) => {
    update(g => {
      if (ch.hook && !g.flags.some(f => f.startsWith(`hook:${ch.hook}`))) g.flags.push(`hook:${ch.hook}@${gameDay(g)}`);
      applyFx(g, ch.fx); log(g, `${s.title}: ${typeof ch.out === "function" ? ch.out(g) : ch.out}`, "year"); return "";
    }, { silent: true });
    setOut(typeof ch.out === "function" ? ch.out(game) : ch.out);
  };
  const next = () => {
    setOut("");
    if (i + 1 >= steps.length) { update(g => { g.flags = [...g.flags.filter(f => f !== "opening-pending"), "opened"]; return ""; }, { silent: true }); onDone(); }
    else setI(i + 1);
  };
  return (
    <Overlay label="Khoảnh khắc mở đầu cuộc đời">
      <div className="relative">
        <img src={CTX[s.img]} alt="" className="h-52 w-full object-cover sm:h-64" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-black/10 to-transparent" />
        <span className="absolute left-4 top-3.5 rounded-full bg-black/62 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#ffd9a0] backdrop-blur">{s.kicker}</span>
        <span className="absolute right-4 top-3.5 flex gap-1.5" aria-hidden>
          {steps.map((_, n) => <span key={n} className={`h-1.5 w-6 rounded-full ${n <= i ? "bg-[var(--accent)]" : "bg-white/30"}`} />)}
        </span>
      </div>
      <div className="px-5 pb-5">
        <h2 className="text-[26px] font-black leading-tight">{s.title}</h2>
        {!out ? (
          <>
            <p className="mt-2 leading-relaxed text-[#d3d9e8]">{s.body(game)}</p>
            <div className="mt-4 space-y-2">
              {s.choices.map(ch => (
                <button key={ch.t} type="button" onClick={() => choose(ch)}
                  className="min-h-14 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-left font-bold leading-snug transition hover:border-[var(--accent)]/70 active:scale-[.99]">{ch.t}</button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="mt-2 text-[16px] leading-relaxed">{out}</p>
            <button type="button" onClick={next} className="mt-4 min-h-14 w-full rounded-2xl bg-[var(--accent)] font-black text-[var(--on-accent)]">
              {i + 1 >= steps.length ? "Vào cuộc đời của tôi" : "Tiếp theo →"}
            </button>
          </>
        )}
      </div>
    </Overlay>
  );
}
