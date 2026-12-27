// Thân mật 18+ v3: vòng đọc tín hiệu → không khí → NPC đáp → thương lượng
// → fade-to-black → aftercare → callback. 5 trục hóa học/căng thẳng/mong
// muốn/thoải mái/tin tưởng, 12 cá tính NPC với giọng/ranh giới riêng,
// 120 beat từ pack intimacy v3, nhịp Chậm/Nhanh/Skip (Skip không bao giờ
// bỏ đồng thuận/an toàn). Không explicit; NPC có thể hoãn, đặt điều kiện,
// đổi ý hoặc dừng — từ chối không phải minigame để phá vỡ. Ảnh là chính
// NPC đã khóa identity, nhạc lãng mạn nguyên bản của game.
import { useState } from "react";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { npcDecision } from "@/game/npc";
import { fertility, twinsChance } from "@/game/relationships";
import { applyFx, clamp, fxText } from "@/game/stats";
import type { Game, Npc, UpdateFn } from "@/game/types";
import { CTX } from "@/components/Character3D";
import { Avatar2D } from "@/components/Avatar2D";
import { music } from "@/services/music";

type Style = "cham" | "dua" | "thang" | "lang" | "tao";
const ARCH: { name: string; style: Style; signal: string; talk: string; boundary: string; after: string; outfit: string }[] = [
  { name: "Sweet-Spicy", style: "dua", signal: "nghiêng đầu, cười nửa miệng: “Nhìn mình vậy là có ý đồ gì đúng không?”", talk: "“Nói nữa đi. Mình thích nghe bạn thật lòng lúc này.”", boundary: "“Một điều thôi: không chụp, không đăng gì hết. Tối nay là của hai đứa.”", after: "muốn nước ấm, ôm yên lặng và nghe một bài nhạc", outfit: "váy satin ngắn lịch sự, tóc xoăn nhẹ" },
  { name: "Chị đại chủ động", style: "thang", signal: "đặt ly xuống, nhìn thẳng: “Mình không thích đoán. Bạn muốn ở lại không?”", talk: "“Tốt. Mình thích người biết mình muốn gì — và biết dừng khi mình nói dừng.”", boundary: "“Mình dẫn nhịp. An toàn đầy đủ, không ảnh, và sáng mai đừng biến mất.”", after: "vẫn điềm tĩnh nhưng kéo bạn lại gần: “Ở lại thêm chút”", outfit: "đầm ôm sang, giày cao gót đã tháo" },
  { name: "Trêu ghẹo tinh nghịch", style: "dua", signal: "cười: “Đố bạn biết mình đang nghĩ gì. Gợi ý: không phải chuyện công việc.”", talk: "“Hư đó. Nhưng duyên. Lại gần đây xem nào.”", boundary: "“Đùa thì đùa, ranh giới mình nói là thật nhé.”", after: "trêu: “Đừng ngủ quên, còn phải nghe mình kể chuyện”", outfit: "outfit màu sáng, nụ cười không tắt" },
  { name: "Nũng nịu", style: "cham", signal: "tựa nhẹ vào vai bạn: “Hôm nay mình chỉ muốn được quan tâm thôi…”", talk: "“Bạn nói vậy mình mềm lòng mất. Nhưng chậm thôi nhé?”", boundary: "“Mình chỉ gần khi cảm thấy được trân trọng, không phải trò vui.”", after: "muốn được đắp chăn, uống nước, nghe “ở đây rồi”", outfit: "đồ cute đời thường, tóc buộc nửa" },
  { name: "Lãng mạn sâu", style: "lang", signal: "đứng gần hơn bình thường, giọng nhỏ: “Thành phố đẹp hơn khi đi cùng đúng người.”", talk: "“Mình sợ tổn thương… nhưng tối nay mình muốn tin bạn.”", boundary: "“Nếu ở lại, sáng mai đừng biến mất như chưa có gì.”", after: "muốn yên tĩnh nghe tim đập, nói về ngày mai", outfit: "satin mềm, ánh nến trên da" },
  { name: "Lạnh mà cuốn", style: "cham", signal: "chỉ nói một câu ngắn: “Tối nay rảnh không?” rồi chờ.", talk: "khẽ cười — nụ cười hiếm hoi ấy đáng giá cả buổi tối.", boundary: "“Đừng chạm khi mình chưa cho phép. Giờ thì… được.”", after: "ít nói, chỉ kéo chăn cho bạn và để ly nước cạnh giường", outfit: "gown tối giản, khoảng cách quyến rũ" },
  { name: "Creator tự tin", style: "tao", signal: "tắt máy quay, tháo lớp persona: “Giờ mới là mình thật này.”", talk: "“Trên mạng mình diễn cho cả thế giới. Tối nay không diễn cho ai hết.”", boundary: "“Không điện thoại, không fan, không đăng. Đời riêng là đời riêng.”", after: "muốn tắt thông báo, ăn nhẹ, ngủ yên", outfit: "creator glam đã cởi bỏ lớp sân khấu" },
  { name: "Thể thao năng lượng", style: "tao", signal: "nháy mắt: “Hôm nay bạn tập hơn mình một hiệp. Tối nay tính sao?”", talk: "“Mình thích năng lượng này. Đừng phí nó.”", boundary: "“Đã tắm, nghỉ đủ, có bảo vệ — đủ ba điều đó mới tính.”", after: "muốn nước, giãn cơ nhẹ, ngủ sớm", outfit: "sporty khỏe khoắn, da còn ấm sau buổi tập" },
  { name: "Chín chắn tinh tế", style: "lang", signal: "rót thêm trà, nói chậm: “Mình không muốn mập mờ. Tối nay, bạn muốn gì?”", talk: "“Sự nhất quán của bạn là thứ quyến rũ nhất, biết không?”", boundary: "“Rõ biện pháp an toàn và kỳ vọng sau đó, rồi mình là của tối nay.”", after: "pha trà, hỏi cảm xúc, không vội rời đi", outfit: "đầm midi tinh tế, nước hoa nhẹ" },
  { name: "Tự do nightlife", style: "tao", signal: "gió đêm thổi tung tóc: “Dám sống khác đi một tối không?”", talk: "“Mình tỉnh táo, mình tự quyết — và mình chọn bạn tối nay.”", boundary: "“Tự do nhưng an toàn. Không kiểm soát điện thoại, không mạo hiểm mù.”", after: "muốn nhạc nhỏ, mì đêm, nói chuyện thật lòng", outfit: "nightlife outfit, đèn phố trên vai" },
  { name: "Kín đáo ấm áp", style: "cham", signal: "đỏ mặt khi tay chạm tay: “Mình… chưa từng thấy mình thế này.”", talk: "“Chậm thôi. Mình tin bạn, nên mình mới ở đây.”", boundary: "“Thật riêng tư, thật an toàn, không đồn thổi. Hứa nhé?”", after: "pha trà, hỏi bạn có mệt không, nhắc mai ăn sáng", outfit: "áo dài cách tân / đồ nhà ấm áp" },
  { name: "Girl-next-door", style: "lang", signal: "cười ngượng trong bếp nhỏ: “Ở lại ăn thêm chút nữa đi, nhà còn bánh.”", talk: "“Bạn khen thật không đấy? …Vậy lại gần đây.”", boundary: "“Mình cần quen đủ lâu — và với bạn thì đủ rồi.”", after: "ăn sáng cùng nhau, tưới cây, bàn kế hoạch tuần", outfit: "đồ nhà xinh xắn, mùi bánh mới" },
];
const PACK_BEATS: [string, string][] = [
["Selfie cafe", "{n} gửi ảnh selfie mới chụp, hỏi “Góc này có làm bạn phân tâm không?”."],
["Filter và thật", "{n} tắt filter, hơi ngại."],
["Livestream kết thúc", "{n} mệt sau livestream, nhắn muốn yên tĩnh nhưng không muốn một mình."],
["Thử outfit", "{n} hỏi chọn váy satin hay bodycon cho tiệc tối."],
["Trêu qua tin nhắn", "{n} gửi “Đừng trả lời nhanh quá, mình sẽ tưởng đang chờ đấy.”."],
["Biển chiều", "{n} mặc bikini do chính mình chọn, hỏi có muốn đi dạo lúc hoàng hôn."],
["Ghen nhẹ", "{n} thấy bạn thả tim ảnh người khác."],
["Điều kiện riêng tư", "{n} nói thích gần gũi nhưng không muốn bị quay/chụp/đăng."],
["Sau date", "{n} nhắn “Về đến nhà chưa? Hôm nay mình chưa muốn kết thúc nhanh vậy.”."],
["Aftercare cute", "Sau fade-to-black, {n} muốn nước ấm, ôm yên lặng và nghe một bài nhạc."],
["Đặt lịch", "{n} nói “Tối nay 9 giờ, đừng đến muộn. Em/anh không thích chờ.”."],
["Ánh nhìn red carpet", "{n} bước vào sảnh, mọi người nhìn theo nhưng chỉ dừng cạnh bạn."],
["Thử thách", "{n} thách bạn chọn rượu/mocktail đúng gu mà không hỏi."],
["Ranh giới quyền lực", "{n} nói thích chủ động nhưng mọi thứ vẫn phải dừng khi một bên nói dừng."],
["Casino riêng", "{n} thắng một ván nhỏ, hỏi muốn ăn mừng yên tĩnh hay tiếp tục chơi."],
["Không dễ dãi", "{n} từ chối lời mời quá vội, nói “Muốn gần mình thì phải hiểu mình trước.”."],
["Ra điều kiện", "{n} đồng ý gặp riêng nếu địa điểm an toàn, có biện pháp bảo vệ và không chụp ảnh."],
["Ghen có kiểm soát", "{n} hỏi thẳng về người cũ."],
["Sau tiệc", "{n} tháo giày cao gót, mệt nhưng vẫn kiêu."],
["Aftercare chị đại", "{n} muốn được ôm nhưng vẫn giữ vẻ điềm tĩnh, nói “Ở lại thêm chút, đừng làm mình mất mặt vì mềm lòng.”."],
["Đố vui", "{n} đố một câu hai nghĩa nhẹ, chờ bạn đáp khéo."],
["Giấu món quà nhỏ", "{n} giấu kẹo/thiệp trong túi áo bạn."],
["Thua cược cafe", "Hai người cược ai thua trả cafe, {n} cố tình trêu."],
["Nhảy chậm", "Ở tiệc nhỏ, {n} kéo bạn ra ban công nghe nhạc."],
["Tin nhắn nửa đêm", "{n} gửi meme thay vì lời tỏ tình."],
["Trêu outfit", "{n} nói bạn hôm nay “nguy hiểm” vì ăn mặc quá đẹp."],
["Bị bắt gặp nhìn", "{n} cười “Nhìn đủ chưa?”."],
["Hoãn có hẹn", "{n} bận, nhưng gửi lịch trống cụ thể."],
["Điều kiện vui", "{n} đồng ý đi biển nếu bạn mang kem chống nắng và không đăng ảnh khi chưa hỏi."],
["Aftercare đùa", "Sau cảnh riêng, {n} trêu “Đừng ngủ quên, còn phải nghe mình kể chuyện.”."],
["Giận vu vơ", "{n} nói “Không thèm nữa” nhưng vẫn chờ bạn hỏi han."],
["Muốn được chọn", "{n} hỏi nếu chỉ được chọn một buổi tối yên tĩnh với mình hoặc tiệc đông người."],
["Đòi quà nhỏ", "{n} muốn trà sữa/thú bông, không phải đồ đắt."],
["Nũng khi mệt", "{n} mệt sau việc, muốn được ôm và nghe kể chuyện."],
["Thử lòng", "{n} cố tình im lặng xem bạn có spam không."],
["Ghen cute", "{n} phồng má khi bạn nhắc đồng nghiệp."],
["Điều kiện rõ", "{n} nói chỉ gần gũi khi cảm thấy được trân trọng, không bị coi là trò vui."],
["Từ chối vì tâm trạng", "{n} nói hôm nay không muốn, chỉ muốn ăn ngon và về sớm."],
["Làm hòa", "Sau cãi nhau, {n} gửi ảnh món ăn hai người thích."],
["Aftercare nũng", "{n} muốn được đắp chăn, uống nước, nghe “ở đây rồi”."],
["Mưa và ô", "Hai người trú mưa, {n} đứng gần hơn bình thường."],
["Thư tay", "{n} viết thư ngắn, không gửi ngay."],
["Nhạc cũ", "Bài nhạc hai người từng nghe vang lên ở cafe. {n} nhớ chi tiết."],
["Đi dạo đêm", "{n} nói thành phố đẹp hơn khi đi cùng đúng người."],
["Sợ tổn thương", "{n} kể từng bị phản bội, cần chậm."],
["Bữa tối tại nhà", "{n} nấu món đơn giản, ánh nến vừa đủ."],
["Điều kiện cảm xúc", "{n} đồng ý gần gũi nếu không bị biến mất sau đó."],
["Kỷ niệm", "Hai người xem lại ảnh cũ, {n} hỏi bạn còn muốn đi tiếp không."],
["Hòa giải", "Sau hiểu lầm, {n} khóc nhẹ, bạn lắng nghe không cắt lời."],
["Aftercare lãng mạn", "Sau fade-to-black, {n} muốn nghe tim đập yên tĩnh, uống nước, nói về ngày mai."],
["Một câu ngắn", "{n} chỉ nhắn “Tối nay rảnh không?”."],
["Ánh nhìn qua sảnh", "{n} nhìn bạn giữa đám đông rồi quay đi."],
["Thử sự kiên nhẫn", "{n} hủy hẹn vì việc, xem phản ứng."],
["Không thích ồn", "{n} rời bar vì quá đông, muốn đi dạo yên tĩnh."],
["Khen đúng điểm", "Bạn khen sự điềm tĩnh thay vì ngoại hình. {n} khẽ cười."],
["Ranh giới lạnh", "{n} nói “Đừng chạm khi mình chưa cho phép.”."],
["Mở lòng hiếm", "{n} kể một chuyện gia đình ít ai biết."],
["Điều kiện riêng tư", "{n} đồng ý gặp riêng nếu không ai biết và không chụp ảnh."],
["Ghen lặng", "{n} im lặng khi thấy người cũ của bạn."],
["Aftercare lạnh mà ấm", "{n} ít nói, chỉ kéo chăn cho bạn và để ly nước cạnh giường."],
["Sau livestream", "{n} tắt máy, tháo makeup, nói mệt vì phải cười cả tối."],
["Fan tặng quà đắt", "{n} từ chối món quà có điều kiện."],
["Ảnh bị leak", "Ảnh riêng tư bị đồn thổi, {n} hoảng."],
["Tách persona", "{n} nói trên mạng là phiên bản biểu diễn, ngoài đời muốn yên tĩnh."],
["Hợp tác nội dung", "Hai người quay video cafe công khai, ranh giới rõ."],
["Creator 18+", "{n} vận hành nền tảng người lớn hư cấu, nói rõ không quay người yêu, không đăng khi chưa đồng ý."],
["Áp lực ngoại hình", "{n} lo bị so sánh."],
["Điều kiện gặp riêng", "{n} chỉ gặp nơi an toàn, không fan, không điện thoại quay lén."],
["Ghen với fan", "Bạn khó chịu vì {n} tương tác fan. Hai người đặt thỏa thuận."],
["Aftercare creator", "Sau cảnh riêng, {n} muốn tắt thông báo, ăn nhẹ, ngủ yên."],
["Gym đôi", "{n} thách plank/thi chạy ngắn."],
["Tennis chiều", "{n} thắng set, trêu bạn phải mời nước ép."],
["Chấn thương nhẹ", "{n} đau cổ chân, bạn giúp chườm và gọi hỗ trợ."],
["Biển thể thao", "Lướt sóng/bóng chuyền bãi biển, {n} tự tin."],
["Ăn uống lành mạnh", "{n} nấu bữa giàu đạm, nói về mục tiêu thi đấu."],
["Thử thách 7 ngày", "Hai người cùng tập, nhắn tiến độ."],
["Mệt sau giải", "{n} kiệt sức, chỉ muốn massage vai bởi chuyên viên hoặc nghỉ."],
["Điều kiện an toàn", "{n} đồng ý gần gũi nếu đã tắm, nghỉ đủ, có biện pháp bảo vệ."],
["Ghen ở phòng gym", "{n} thấy huấn luyện viên thân thiết với bạn. Hai người nói rõ."],
["Aftercare thể thao", "Sau fade-to-black, {n} muốn nước, giãn cơ nhẹ, ngủ sớm trước buổi tập."],
["Rượu vang/mocktail", "{n} chọn đồ uống tinh tế, nói về công việc và đời sống."],
["Triển lãm", "Hai người xem tranh, {n} hỏi cảm nhận thật."],
["Kỳ vọng rõ", "{n} nói không muốn mối quan hệ mập mờ kéo dài."],
["Chăm sóc khi ốm", "{n} mang cháo/thuốc khi bạn mệt."],
["Tài chính minh bạch", "Hai người bàn chi phí date, không ai phải gồng."],
["Ranh giới từng trải", "{n} nói từng tổn thương, cần sự nhất quán."],
["Điều kiện trưởng thành", "{n} đồng ý gần gũi nếu rõ biện pháp an toàn và kỳ vọng sau đó."],
["Gia đình", "{n} giới thiệu bạn với bạn thân trước khi gặp gia đình."],
["Hòa giải chín chắn", "Hai người viết ra điều cần sửa thay vì cãi thắng thua."],
["Aftercare tinh tế", "{n} pha trà, hỏi cảm xúc, không vội rời đi."],
["Bar nhỏ", "{n} chọn quán nhạc sống, không quá đông."],
["Cruise đêm", "Gió biển, {n} đứng ở boong, hỏi bạn có dám sống khác đi không."],
["Casino giới hạn", "{n} đặt ngân sách chơi rõ, dừng đúng lúc."],
["Đua xe xem", "Hai người xem đua hợp pháp, {n} phấn khích."],
["Hình xăm/câu chuyện", "{n} kể ý nghĩa hình xăm, không phải để gây sốc."],
["Không say", "{n} nói chỉ gần gũi khi tỉnh táo và tự quyết."],
["Điều kiện tự do", "{n} không muốn bị kiểm soát điện thoại/vị trí. Hai người thỏa thuận tin tưởng."],
["Ghen nightlife", "{n} nhảy với bạn cũ, bạn khó chịu. Hai người nói rõ giới hạn."],
["Về khuya an toàn", "Bạn đưa {n} về đúng địa chỉ, nhắn xác nhận."],
["Aftercare rebel", "Sau cảnh riêng, {n} muốn nghe nhạc nhỏ, ăn mì đêm, nói chuyện thật lòng."],
["Áo dài Tết", "{n} mặc áo dài, chúc Tết gia đình bạn qua video."],
["Chùa đầu năm", "Hai người đi chùa, trang phục lịch sự, cầu bình an. Không có thoại gợi cảm tại nơi thờ tự."],
["Nhà thờ/lễ", "{n} dự lễ, bạn tôn trọng nghi thức dù khác niềm tin."],
["Bữa cơm nhà", "{n} phụ nấu món truyền thống, kể chuyện bà."],
["Hai văn hóa", "{n} con lai phối món ăn/lễ hội hai nước."],
["Ranh giới gia đình", "{n} muốn chậm vì gia đình khó."],
["Điều kiện riêng tư", "{n} đồng ý gần gũi khi thật sự tin tưởng và an toàn, không bị chụp/đồn."],
["Cưới hỏi", "Hai họ bàn lễ, trang phục, ngân sách."],
["Giỗ/tưởng niệm", "{n} buồn trong ngày giỗ, bạn ở cạnh lặng lẽ. Không thân mật gợi cảm trong bối cảnh tang/giỗ."],
["Aftercare truyền thống", "Sau cảnh riêng, {n} pha trà, hỏi bạn có mệt không, nhắc mai ăn sáng cùng gia đình."],
["Chợ sáng", "Hai người đi chợ, {n} nhớ món bạn thích."],
["Sửa đồ nhà", "{n} giúp sửa bóng đèn/kệ sách, cười vì vụng."],
["Mèo/cún", "Thú cưng quấn bạn, {n} trêu “nó chọn bạn rồi”."],
["Ốm nhẹ", "{n} nấu cháo, nhắc uống thuốc."],
["Tiết kiệm", "Hai người bàn mục tiêu mua nhà/du lịch, không phô trương."],
["Ngại ngùng", "{n} đỏ mặt khi bạn khen, hỏi có thật không."],
["Điều kiện chậm", "{n} muốn quen đủ lâu mới gần gũi."],
["Ghen đời thường", "{n} buồn khi bạn quên hẹn vì việc."],
["Sinh nhật nhỏ", "Bánh tự làm, nến, lời chúc giản dị."],
["Aftercare nhà", "Sau fade-to-black, hai người ăn sáng, tưới cây, bàn kế hoạch tuần."]
];
const CONTEXTS = [
  { id: "Phòng ngủ nến thơm", img: "bedroom", bgm: "romance" as const, air: "Nến thơm, ga giường mới, thành phố ngoài cửa sổ đã nhỏ lại thành những chấm sáng." },
  { id: "Sau bữa tối lãng mạn", img: "restaurant-date", bgm: "cafe" as const, air: "Bữa tối vừa tàn, ly cuối cùng còn ấm, không ai muốn gọi xe về." },
  { id: "Kỳ nghỉ biển", img: "villa-pool", bgm: "travel" as const, air: "Gió biển, muối trên da, tiếng sóng làm mọi câu nói nhỏ lại." },
  { id: "Đêm mưa ở nhà", img: "apartment-living", bgm: "night" as const, air: "Mưa gõ kính, chăn ấm, một bộ phim đang chiếu mà không ai xem nữa." },
  { id: "Kỷ niệm của hai người", img: "wedding-night", bgm: "romance" as const, air: "Ảnh cũ trên bàn, bài nhạc của hai người, và cảm giác mình đã đi cùng nhau rất xa." },
  { id: "Rooftop thành phố", img: "city-night", bgm: "casino" as const, air: "Đèn thành phố dưới chân, gió cao tầng, khoảng cách giữa hai người cứ ngắn dần." },
];
const INTENTS = ["Dịu dàng", "Nồng nhiệt", "Chơi đùa", "Lãng mạn", "Làm hòa"];
type Beat = { phase: string; text: (n: string, a: typeof ARCH[number]) => string; choices: [string, Style, number][] };
const BEATS: Beat[] = [
  { phase: "Đọc tín hiệu", text: (n, a) => `${n} ${a.signal}`, choices: [
    ["“Ở lại. Nhưng mình muốn nghe bạn nói bạn muốn gì.”", "thang", 8],
    ["Nắm tay, không nói gì vội — để khoảng lặng làm việc", "cham", 7],
    ["Cười: “Bị bắt quả tang rồi. Còn bạn, có ý đồ gì không?”", "dua", 8],
    ["“Tối nay mình không muốn về. Mình muốn ở cạnh bạn.”", "lang", 8]] },
  { phase: "Không khí", text: (n, a) => `Không khí đặc lại. ${n} trong ${a.outfit}, gần tới mức bạn nghe rõ nhịp thở. Nhạc nhỏ, đèn thấp, điện thoại úp xuống bàn.`, choices: [
    ["Chỉnh nhạc nhỏ hơn, rót nước, chậm rãi", "cham", 6],
    ["Kéo họ vào một điệu nhảy chậm không cần sàn nhảy", "lang", 9],
    ["Trêu: “Nhịp tim này là của ai vậy?”", "dua", 7],
    ["Nhìn thẳng, không né: “Bạn đẹp tới mức khó tập trung.”", "tao", 9]] },
  { phase: "Lời nói", text: (n, a) => `${n}: ${a.talk}`, choices: [
    ["Kể điều bạn nhớ nhất về họ — chi tiết chỉ hai người biết", "lang", 9],
    ["“Mình nghĩ về tối nay lâu rồi. Về bạn.”", "tao", 9],
    ["Hỏi khẽ điều làm họ thoải mái nhất", "cham", 7],
    ["“Vậy đừng chỉ nói. Cho mình biết nhịp của bạn.”", "thang", 8]] },
  { phase: "Cử chỉ", text: n => `Khoảng cách chỉ còn một câu hỏi. ${n} không lùi lại — nhưng quyền quyết định vẫn là của cả hai, từng bước một.`, choices: [
    ["Hỏi khẽ: “Mình hôn bạn được không?”", "cham", 9],
    ["Vén tóc họ ra sau tai, chờ tín hiệu đáp lại", "lang", 8],
    ["Cười nhỏ: “Bạn đang chờ mình hay mình đang chờ bạn?”", "dua", 7],
    ["Tiến lại gần chậm rãi, dừng ở đúng khoảng họ chọn", "tao", 9]] },
  { phase: "Thương lượng", text: (n, a) => `${n} nói rõ, không vòng vo: ${a.boundary}`, choices: [
    ["“Luôn luôn. Bạn nói dừng là dừng, không cần lý do.”", "cham", 8],
    ["“Rõ ràng vậy mới quyến rũ. Mình đồng ý hết.”", "thang", 9],
    ["“Vậy tối nay là của hai đứa, trọn vẹn.”", "lang", 8],
    ["“Điều kiện của bạn, nhịp của bạn. Mình theo.”", "tao", 7]] },
];
const REPLIES: Record<Style, string[]> = {
  cham: ["“Cảm ơn vì không vội. Chính điều đó làm mình muốn gần hơn.”", "Họ thở ra, vai thả lỏng — an toàn cũng là một dạng quyến rũ."],
  dua: ["Tiếng cười tắt dần thành một ánh nhìn rất khác.", "“Bạn nguy hiểm thật đấy. Lại đây.”"],
  thang: ["“Rõ ràng. Mình thích.” Khoảng cách ngắn lại một nửa.", "Họ gật đầu chậm rãi, mắt không rời bạn."],
  lang: ["“Bạn nhớ cả điều đó sao…” Giọng họ mềm hẳn đi.", "Một khoảng lặng đầy điện, rồi họ chủ động gần hơn."],
  tao: ["Nhịp tim cả hai cùng tăng. Không ai giả vờ bình tĩnh nữa.", "“Táo bạo đấy. Nhưng đúng lúc.”"],
};

export function Intimacy({ game, npc, update }: { game: Game; npc: Npc; update: UpdateFn }) {
  const [ctx, setCtx] = useState(CONTEXTS[0]!);
  const [intent, setIntent] = useState("Lãng mạn");
  const [mode, setMode] = useState<null | "cham" | "nhanh" | "skip">(null);
  const [step, setStep] = useState(0);
  const [fade, setFade] = useState(false);
  const [note, setNote] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [protection, setProtection] = useState<string | null>(null);
  const [axes, setAxes] = useState(() => ({
    chem: Math.round(npc.compat * .5 + npc.attraction * .3 + npc.intimacy * .2),
    tension: Math.round(npc.attraction * .45 + npc.intimacy * .25),
    desire: Math.round(npc.attraction * .55 + npc.intimacy * .3 - (/mệt|buồn/i.test(npc.mood ?? "") ? 18 : 0)),
    comfort: Math.round(npc.trust * .6 + npc.compat * .25),
    trust: Math.round(npc.trust),
  }));
  if (game.age < 18 || npc.age < 18 || npc.stage < 1) return null;
  const seedH = Math.abs((npc.appearance.gene ?? 7) * 31 + npc.name.length * 977);
  const arch = ARCH[seedH % ARCH.length]!;
  const packBeat = PACK_BEATS[(seedH % ARCH.length) * 10 + (gameDay(game) + seedH) % 10]!;
  const consentPct = Math.max(2, Math.min(94, Math.round(npc.intimacy * .42 + npc.attraction * .26 + npc.trust * .2 + npc.compat * .1 + npc.stage * 11 - 12 + (npc.oneNight || npc.kind === "fwb" ? 10 : 0) - (/mệt|buồn|stress/i.test(npc.mood ?? "") ? 18 : 0))));
  const cooled = (game.relCooldown?.[`intimacy:${npc.id}`] ?? 0) > gameDay(game);
  const beats = mode === "skip" ? [] : mode === "nhanh" ? [BEATS[0]!, BEATS[2]!, BEATS[4]!] : BEATS;
  const quality = axes.chem + axes.tension + axes.comfort;

  const start = (m: "cham" | "nhanh" | "skip") => {
    let h = (gameDay(game) * 2654435761 + game.seed * 40503 + npc.id.length * 131) >>> 0; h ^= h >> 13;
    music.unlock(); music.hold(ctx.bgm);
    const dec = npcDecision(game, npc, "intimacy");
    if (dec.verdict !== "yes") { // hoãn/từ chối/chỉ làm bạn chặn ở MỌI giai đoạn — kết hôn cũng không phải đồng thuận tự động
      setNote(dec.reason); setMode(null);
      update(g => { g.relCooldown ??= {}; g.relCooldown[`intimacy:${npc.id}`] = gameDay(g) + 2;
        const n = g.rels.find(x => x.id === npc.id);
        if (n) { applyFx(g, { trust: 3 }, n); n.lastMemory = "lần bạn tôn trọng câu trả lời của họ mà không nài nỉ"; }
        return ""; }, { silent: true });
      return;
    }
    if ((h % 100) >= consentPct) {
      const outs = [`${npc.name} mỉm cười nhưng lắc đầu: “Mình thích bạn, nhưng chưa phải tối nay. Đừng vội với mình.”`,
        `${npc.name} đặt giới hạn rõ: “Ôm và nói chuyện thôi nhé. Mình cần tin tưởng hơn nữa.”`,
        `${npc.name} hoãn: “Hôm nay mình mệt và đầu óc ở chỗ khác. Hôm khác, khi mình thật sự muốn.”`];
      setNote(outs[h % 3]!); setMode(null);
      update(g => { g.relCooldown ??= {}; g.relCooldown[`intimacy:${npc.id}`] = gameDay(g) + 2;
        const n = g.rels.find(x => x.id === npc.id); if (n) { applyFx(g, { trust: 3 }, n); n.lastMemory = "lần bạn tôn trọng lời hoãn của họ"; } return ""; }, { silent: true });
      return;
    }
    setNote(""); setHistory([]); setStep(0); setProtection(null); setMode(m);
  };
  const choose = (t: string, style: Style, v: number) => {
    const match = style === arch.style;
    setAxes(a => ({
      chem: clamp(a.chem + (match ? 7 : 3)), tension: clamp(a.tension + v + (match ? 3 : 0)),
      desire: clamp(a.desire + (match ? 6 : 3)), comfort: clamp(a.comfort + (style === "cham" ? 7 : match ? 4 : 1)),
      trust: clamp(a.trust + (style === "cham" || style === "thang" ? 4 : 2)),
    }));
    setHistory(x => [...x, `${t} → ${REPLIES[style][(step + seedH) % 2]}${match ? " ✦ Đúng gu của họ." : ""}`]);
    setStep(step + 1);
  };
  const finish = (after: string) => {
    const t = protection ?? "condom";
    const hug = t === "hug";
    const tier = quality > 215 ? "một đêm khó quên — kiểu đêm người ta nhớ cả khi đã già" : quality > 165 ? "một đêm ấm và gần, đúng nhịp của cả hai" : "một đêm hơi gượng ở vài nhịp, nhưng tử tế và thật";
    const out = hug
      ? `Hai bạn ôm nhau ngủ, nói chuyện tới khi giọng nhỏ dần. Sáng hôm sau ${npc.name} vẫn nắm tay bạn.`
      : `${ctx.air} Cửa khép lại, đèn tắt — ${tier}, của hai người trưởng thành đồng thuận (fade-to-black). Sau đó, ${npc.name} ${arch.after}. ${after}`;
    setFade(true); setTimeout(() => setFade(false), 1600);
    setMode(null); setStep(0); setNote(out);
    update(g => {
      const n = g.rels.find(x => x.id === npc.id); if (!n) return "";
      g.relCooldown ??= {}; g.relCooldown[`intimacy:${npc.id}`] = gameDay(g) + 1;
      const got = applyFx(g, { intimacy: quality > 215 ? 8 : 6, trust: 5, attraction: 4, happy: 6, stress: -5 }, n);
      n.lastMemory = `${intent.toLowerCase()} ở ${ctx.id.toLowerCase()} (${packBeat[0].toLowerCase()}) năm ${g.year}`;
      n.chats = [...(n.chats ?? []), { t: quality > 215 ? "Tối qua… mình vẫn nghĩ về nó cả sáng nay. Đừng để mình chờ lâu nhé." : "Cảm ơn vì tối qua, và vì đã hỏi mình có thoải mái không." }].slice(-30);
      if (!g.flags.includes("had_sex") && !hug) g.flags.push("had_sex");
      log(g, `Một tối thân mật với ${npc.name} — ${ctx.id.toLowerCase()}, đồng thuận, an toàn, aftercare tử tế.`, "love");
      if (t === "none" && !g.pregnancy) {
        const fp = fertility(g, n, "none");
        let h = (gameDay(g) * 2654435761 + g.seed * 40503 + n.id.length * 977) >>> 0; h ^= h >> 13;
        if ((h % 1000) / 10 < fp.pct) { g.pregnancy = { npcId: n.id, npcName: n.name, sinceDay: gameDay(g), checks: 0, planned: false, twins: (h % 100) / 100 < twinsChance(g.female ? g.age : n.age) };
          return `${out} Không phòng tránh: cơ hội thụ thai hôm nay ${fp.pct}% (${fp.note}) — và que thử ít tuần sau hiện hai vạch. Theo dõi thai kỳ ở Quan hệ → Gia đình.`; }
        if (h % 100 < 7 && !(g.medical?.conditions ?? []).some(x => x.id === "sti")) {
          g.medical ??= { conditions: [] }; g.medical.conditions.push({ id: "sti", name: "Nhiễm khuẩn lây qua đường tình dục (cần điều trị)", sev: 34, since: g.year });
          return `${out} Xét nghiệm sau đó dương tính STI — điều trị được ở bệnh viện, và phải báo cho bạn tình.`;
        }
        return `${out} Không phòng tránh: cơ hội thụ thai hôm nay ${fp.pct}% (${fp.note}) — lần này không có thai.`;
      }
      return `${out} ${fxText(got, countryOf(g.country), true)}`;
    }, { act: "intimacy" });
  };
  const AX: [string, number, string][] = [["Hóa học", axes.chem, "var(--rose)"], ["Căng thẳng", axes.tension, "var(--coral)"], ["Mong muốn", axes.desire, "var(--accent)"], ["Thoải mái", axes.comfort, "var(--teal)"], ["Tin tưởng", axes.trust, "var(--sky)"]];
  return (
    <section className="relative mt-4 overflow-hidden rounded-3xl border border-[var(--coral)]/35 bg-[var(--coral)]/6">
      {fade && <div className="fadeblack pointer-events-none fixed inset-0 z-[90] bg-black" aria-hidden />}
      <div className="relative">
        <img src={CTX[ctx.img]} alt="" loading="lazy" className="h-36 w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1218] via-black/15 to-transparent" />
        <div className="absolute bottom-2 right-3 w-20 overflow-hidden rounded-2xl ring-2 ring-white/30">
          <Avatar2D appearance={npc.appearance} age={npc.age} female={npc.female} height={104} mood={npc.mood} fill />
        </div>
        <div className="absolute bottom-2.5 left-3.5 right-28">
          <b className="text-[15px] text-white drop-shadow">Thân mật 18+ · {ctx.id}</b>
          <p className="text-[11px] font-bold text-[#ffd9a0]">{npc.name} · {arch.name} · “{packBeat[0]}”</p>
        </div>
      </div>
      <div className="p-3.5 pt-2.5">
        <div className="grid grid-cols-5 gap-1.5" aria-label="Năm trục thân mật">
          {AX.map(([t, v, c]) => (
            <div key={t}><div className="flex justify-between text-[10px] font-black"><span className="truncate text-[var(--dim)]">{t}</span><span className="num" style={{ color: c }}>{Math.round(v)}</span></div>
              <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full transition-all duration-500" style={{ width: `${v}%`, background: c }} /></div></div>
          ))}
        </div>
        {note && <p className="mt-2.5 rounded-2xl bg-black/30 p-3 text-sm leading-relaxed">{note}</p>}
        {cooled ? <p className="pt-2.5 text-sm text-[var(--dim)]">Hôm nay {npc.name} đã nói rõ nhịp của họ — tôn trọng và quay lại ngày game khác.</p>
        : !mode ? (<>
          <p className="pt-2.5 text-sm leading-relaxed text-[var(--soft)]">{packBeat[1].replaceAll("{n}", npc.name)} {ctx.air}</p>
          <div className="flex flex-wrap gap-1.5 py-2" role="group" aria-label="Bối cảnh thân mật">
            {CONTEXTS.map(x => <button key={x.id} type="button" aria-pressed={ctx.id === x.id} onClick={() => setCtx(x)} className={`min-h-9 rounded-full px-3 text-xs font-bold ${ctx.id === x.id ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{x.id}</button>)}
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Ý định">
            {INTENTS.map(x => <button key={x} type="button" aria-pressed={intent === x} onClick={() => setIntent(x)} className={`min-h-9 rounded-full px-3 text-xs font-bold ${intent === x ? "bg-[var(--coral)] text-[var(--on-coral)]" : "bg-white/8"}`}>{x}</button>)}
          </div>
          <p className="num pt-2 text-xs font-bold text-[var(--coral)]">Tín hiệu: thân mật {Math.round(npc.intimacy)} · hấp dẫn {Math.round(npc.attraction)} · tin tưởng {Math.round(npc.trust)} · mood {npc.mood ?? "bình thường"} → khả năng đồng ý ≈{consentPct}% (NPC luôn có thể hoãn/từ chối/đặt điều kiện; quà và tiền không mua đồng ý)</p>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {([["cham", "Chậm", "5 lượt, đủ nhịp"], ["nhanh", "Nhanh", "3 lượt"], ["skip", "Skip", "đồng thuận + fade"]] as const).map(([m, t, d]) => (
              <button key={m} type="button" onClick={() => start(m)} className="min-h-13 rounded-2xl bg-[var(--coral)] px-2 py-2 text-sm font-black text-[var(--on-coral)] active:scale-[.98]">{t}<span className="block text-[10px] font-bold opacity-70">{d}</span></button>
            ))}
          </div>
        </>) : step < beats.length ? (<>
          {history.slice(-2).map((x, i) => <p key={i} className="mt-2 rounded-2xl bg-white/6 p-2.5 text-[13px] text-[var(--dim)]">{x}</p>)}
          <p className="pt-2.5 text-[11px] font-black uppercase tracking-wider text-[var(--coral)]">{beats[step]!.phase} · lượt {step + 1}/{beats.length} · {intent}</p>
          <p className="pt-1 text-[15px] leading-relaxed">{beats[step]!.text(npc.name, arch)}</p>
          <div className="mt-2.5 grid gap-1.5">
            {beats[step]!.choices.map(([t, st, v]) => (
              <button key={t} type="button" onClick={() => choose(t, st, v)} className="min-h-12 rounded-2xl bg-white/8 px-3.5 py-2 text-left text-sm font-bold active:scale-[.99]">{t}</button>
            ))}
            <button type="button" onClick={() => { setMode(null); setNote(`${npc.name} gật đầu, mỉm cười: “Cảm ơn vì đã dừng khi cần. Điều đó làm mình tin bạn hơn.”`); }}
              className="min-h-11 rounded-2xl px-3.5 text-left text-sm font-bold text-[var(--dim)]">Dừng lại tối nay — tôn trọng nhịp của nhau</button>
          </div>
        </>) : !protection ? (<>
          <p className="pt-2.5 text-[15px] leading-relaxed">Cả hai đều rõ ràng, tỉnh táo và tự nguyện. {npc.name}: “Mình thống nhất nhé? An toàn đầy đủ, và sáng mai cà phê là của bạn.”</p>
          <div className="mt-2.5 grid gap-1.5">
            {([["condom", "Bao cao su — an toàn là một phần của lãng mạn"], ["pill", "Thuốc tránh thai đều đặn + kiểm tra sức khỏe chung"], ["hug", "Chỉ ôm nhau tối nay, thân mật theo cách chậm"], ["none", "Không biện pháp — cả hai hiểu rõ rủi ro thụ thai/STI"]] as const).map(([k, t]) => (
              <button key={k} type="button" onClick={() => setProtection(k)} className="min-h-12 rounded-2xl bg-white/8 px-3.5 py-2 text-left text-sm font-bold">{t}</button>
            ))}
          </div>
        </>) : (<>
          <p className="pt-2.5 text-[15px] leading-relaxed">Đèn sắp tắt. Điều cuối cùng quyết định một đêm được nhớ thế nào không phải là đêm — mà là cách bạn ở lại sau đó.</p>
          <div className="mt-2.5 grid gap-1.5">
            {["Ở lại trọn vẹn: nước ấm, ôm yên lặng, điện thoại tắt tới sáng.",
              "Pha trà / nấu món khuya, hỏi họ có thoải mái không và nghe thật.",
              "Hẹn rõ sáng mai: cà phê, một tin nhắn đầu ngày, không lửng lơ."].map(t => (
              <button key={t} type="button" onClick={() => finish(t)} className="min-h-12 rounded-2xl bg-[var(--coral)]/85 px-3.5 py-2 text-left text-sm font-black text-black">{t}</button>
            ))}
          </div>
        </>)}
      </div>
    </section>
  );
}
