import { TODDLER_BEATS } from "@/data/beats/beatsToddler";
import { STYLES } from "./beatFactories";
import { B, kid, school, teen, type Beat } from "./beatTypes";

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

export const YOUNG_BEATS: Beat[] = YOUNG.map(([id, title, body], i) => {
  const when = id.startsWith("be-") ? kid : id.startsWith("hs-") ? school : teen;
  const img = id.startsWith("be-") ? "family-house" : id.startsWith("hs-") ? "primary-school" : "high-school";
  const style = STYLES[(i + 3) % STYLES.length]!;
  return B(id, img, id.startsWith("tn-") ? "Thiếu niên" : "Tuổi thơ", title, when,
    g => `${body} (${g.city}, ${g.age} tuổi — những ngày này sau này sẽ thành ký ức bạn kể mãi.)`,
    style.map(([t, out, fx], k) => ({ t, out: out("Cả nhà"), fx: Object.fromEntries(Object.entries(fx).filter(([x]) => x !== "money" || id.startsWith("tn-"))), ...(k === 0 && i % 4 === 0 ? { hook: "ban-cung-ban" } : {}) })));
});

export const TODDLER: Beat[] = TODDLER_BEATS.map(([id, title, body, lo, hi, cs], i) => {
  const FXS: Record<string, number>[] = [{ happy: 5, social: 3 }, { smart: 4, happy: 3 }, { health: 3, happy: 4, stress: -3 }];
  return B(id, lo === 0 && hi <= 3 ? "newborn-nursery" : "family-house", "Tuổi thơ", title,
    g => g.age >= lo && g.age <= hi,
    g => `${body} (${g.city}, ${g.age} tuổi.)`,
    cs.map(([t, out], k) => ({ t, out, fx: FXS[(i + k) % 3]!, ...(k === 0 && i % 5 === 0 ? { hook: "ban-cung-ban" } : {}) })));
});

/* ---- Chuỗi truyện 3 hồi: lựa chọn hồi 1 gieo móc, hồi 2–3 chỉ xuất
   hiện khi móc chín (≥2 ngày) — một mạch chuyện dài hơi giữa các cảnh
   rời, nhân vật phụ quay lại và kết cục phụ thuộc cách bạn đã chọn. ---- */
export const ARC_BEATS: Beat[] = [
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
