// Cảnh 0–5 tuổi viết tay: mỗi cảnh có lựa chọn và hệ quả của riêng nó.
// Trẻ nhỏ không quyết tiền bạc/nghề nghiệp — chúng quyết bằng tò mò,
// bám người thân, thử và khóc; người lớn quanh chúng đỡ lấy phần còn lại.
export type ToddlerBeat = [string, string, string, number, number, [string, string][]];
export const TODDLER_BEATS: ToddlerBeat[] = [
  ["be2-thap-go", "Tháp gỗ cao nhất đời", "Chín khối gỗ chồng lên nhau, khối thứ mười run run trong tay bạn. Cả nhà nín thở như xem chung kết.", 1, 5, [
    ["Đặt thật khẽ", "Tháp đứng! Tiếng vỗ tay làm nó đổ ngay sau đó, nhưng ảnh đã chụp kịp."],
    ["Xô đổ cho vui", "Rầm! Bạn cười to nhất nhà. Phá cũng là một cách học trọng lực."],
    ["Gọi người lớn đỡ", "Hai bàn tay lớn giữ chân tháp, tay bạn đặt đỉnh. Việc khó làm cùng nhau dễ hơn."]]],
  ["be2-mua-dau", "Cơn mưa đầu tiên bạn nhớ", "Mưa gõ trên mái, mùi đất ướt tràn vào cửa. Một vũng nước đang lớn dần ngoài sân.", 2, 5, [
    ["Xin ra giẫm vũng nước", "Ủng vàng, nước bắn tới gối, và một trận cười không ai nỡ ngăn."],
    ["Ngồi cửa sổ đếm giọt", "Bạn đếm tới mười rồi bắt đầu lại. Mưa kiên nhẫn hơn bạn nhiều."],
    ["Sợ tiếng sấm, chui vào lòng mẹ", "Tiếng sấm qua đi trong vòng tay ấm. Sau này mưa luôn có mùi an toàn."]]],
  ["be2-cho-hang-xom", "Con chó nhà hàng xóm", "Nó to gần bằng bạn, đuôi vẫy như quạt. Nó đang ngửi tay bạn rất nghiêm túc.", 2, 5, [
    ["Đưa tay cho nó ngửi", "Nó liếm tay bạn một cái. Hiệp ước hòa bình được ký."],
    ["Nấp sau chân người lớn", "Từ sau chân bố, con chó trông nhỏ hơn hẳn. Mai bạn sẽ dạn hơn."],
    ["Chia nửa cái bánh", "Bạn mất nửa bánh, được một người bạn bốn chân nhớ mặt bạn nhiều năm."]]],
  ["be2-tu-mac-ao", "Tự mặc áo", "Cái áo có ba lỗ và bạn chỉ có một cái đầu. Bài toán khó nhất buổi sáng này.", 2, 5, [
    ["Tự làm đến cùng", "Áo ngược mặt trong, nhưng là bạn tự mặc. Cả nhà để yên cho bạn tự hào."],
    ["Nhờ một nửa", "Người lớn giữ áo, bạn chui đầu. Đội này phối hợp ngày càng tốt."],
    ["Đổi sang áo dễ hơn", "Chiến lược cũng là thông minh. Áo chui đầu thắng áo cài nút hôm nay."]]],
  ["be2-truyen-ba", "Bà kể chuyện ngày xưa", "Bà kể về một con sông, một chiếc thuyền và một cô bé rất giống ai đó trong nhà này.", 3, 5, [
    ["Hỏi tới cùng", "Mỗi câu trả lời đẻ ra ba câu hỏi. Bà cười: con giống hệt bà hồi nhỏ."],
    ["Ngủ gật giữa chuyện", "Bạn ngủ trong tiếng bà. Đoạn kết bà để dành mai kể tiếp."],
    ["Kể lại cho gấu bông nghe", "Câu chuyện qua miệng bạn có thêm một con rồng. Bà bảo thế mới hay."]]],
  ["be2-sieu-thi", "Lạc ba mươi giây ở siêu thị", "Bạn quay lại và chân người lớn quen thuộc đã biến mất giữa rừng kệ hàng.", 3, 5, [
    ["Đứng yên gọi to", "Ba mươi giây dài nhất đời, rồi vòng tay quen thuộc xuất hiện. Bài học: đứng yên là đúng."],
    ["Chạy đi tìm", "Bạn chạy ba dãy kệ và đâm sầm vào xe đẩy nhà mình. Nước mắt và cười cùng lúc."],
    ["Nhờ cô nhân viên", "Loa siêu thị đọc tên bạn. Bạn thấy mình quan trọng như trên tivi."]]],
  ["be2-cay-kem", "Cây kem rơi", "Một giây trước còn là kem dâu, một giây sau là vũng hồng trên vỉa hè.", 2, 5, [
    ["Khóc thật to", "Khóc xong, người lớn mua cây nhỏ hơn và dạy bạn cầm hai tay."],
    ["Nhìn vũng kem rất lâu", "Kiến kéo đến mở tiệc. Mất mát của bạn là lễ hội của cả một đàn."],
    ["Xin ăn chung cây của người lớn", "Kem của bố ngon hơn hẳn, như mọi thứ của bố."]]],
  ["be2-ve-tuong", "Bức tranh trên tường", "Tường phòng khách trắng quá. Bút màu trong tay bạn thì không.", 2, 5, [
    ["Vẽ cả gia đình", "Năm người que và một mặt trời góc tường. Mẹ chụp ảnh trước khi lau."],
    ["Vẽ rồi thú nhận", "Bạn tự dẫn người lớn ra xem. Họ giận ít hơn bạn tưởng nhiều."],
    ["Chuyển sang giấy khổ to", "Người lớn dán giấy kín một mảng tường: từ nay đây là phòng tranh của bạn."]]],
  ["be2-dem-dien", "Cúp điện buổi tối", "Cả nhà tối om, rồi nến và đèn pin biến phòng khách thành hang động.", 2, 5, [
    ["Chơi bóng tay trên tường", "Chó, chim, rồi một con quái vật rất hiền. Tối nay không ai xem điện thoại."],
    ["Nằm nghe kể chuyện ma nhẹ", "Sợ vừa đủ để bám chặt tay người bên cạnh."],
    ["Cầm đèn pin đi tuần", "Bạn kiểm tra mọi góc nhà. An toàn, báo cáo hết."]]],
  ["be2-em-be-hang-xom", "Em bé mới sinh nhà bên", "Một người tí hon hơn cả bạn, ngủ trong khăn, và mọi người nói thì thầm quanh nó.", 3, 5, [
    ["Sờ nhẹ ngón tay em", "Em nắm lấy ngón tay bạn. Bạn đứng yên rất lâu, rất tự hào."],
    ["Hỏi em bé từ đâu ra", "Câu trả lời của người lớn dài và vòng vo. Bạn ghi nhớ để hỏi lại sau."],
    ["Tặng em đồ chơi cũ", "Món bạn từng ôm ngủ giờ có chủ mới. Lớn lên là thế này đây."]]],
  ["be2-xe-dap-ba-banh", "Xe ba bánh và con dốc nhỏ", "Con dốc trước nhà cao đúng một gang, nhưng với bạn là cả ngọn núi.", 3, 5, [
    ["Thả dốc không phanh", "Gió, tiếng hét, và một cú dừng bằng bụi cỏ. Không sao, chỉ bẩn."],
    ["Đạp lên từng chút", "Chân mỏi nhừ ở đỉnh dốc. Chiến thắng chậm vẫn là chiến thắng."],
    ["Nhờ đẩy rồi tự xuống", "Lên thì có người giúp, xuống thì một mình. Phân công hợp lý."]]],
  ["be2-banh-sinh-nhat", "Thổi nến sinh nhật", "Nến cháy, mọi người hát, và bạn được một điều ước không được nói ra.", 2, 5, [
    ["Ước một con khủng long", "Nến tắt trong một hơi. Khủng long chưa tới, nhưng bánh thì ngon."],
    ["Thổi mãi không tắt", "Người lớn thổi phụ từ phía sau. Bạn biết, nhưng giả vờ không biết."],
    ["Chấm kem trước khi cắt", "Ngón tay vào lớp kem góc bánh. Chủ tiệc có đặc quyền."]]],
  ["be2-ngay-dau-mam-non", "Ngày đầu ở mầm non", "Cửa lớp, cô giáo cúi xuống ngang tầm mắt bạn, và bàn tay người thân sắp buông ra.", 3, 5, [
    ["Khóc rồi nín khi thấy đồ chơi", "Nước mắt mười phút, sau đó là cả một thế giới xe và khối gỗ."],
    ["Bám cô giáo cả buổi", "Cô đi đâu bạn theo đó. Cuối ngày bạn đã dám ngồi cạnh bạn khác."],
    ["Vào thẳng, không ngoái lại", "Người lớn ở cửa hụt hẫng một chút. Bạn thì bận rộn ngay."]]],
  ["be2-ban-dau-tien", "Người bạn đầu tiên", "Một bạn ở lớp đưa cho bạn nửa hộp bút màu mà không cần lý do.", 3, 5, [
    ["Chia lại giấy vẽ đẹp nhất", "Tình bạn đầu đời bắt đầu bằng bút màu và giấy. Đơn giản vậy thôi."],
    ["Rủ bạn chơi cầu trượt", "Hai đứa trượt tới khi cô gọi vào lớp ba lần."],
    ["Vẽ tặng bạn một bức", "Bức tranh được dán lên tủ lạnh nhà bạn ấy. Bạn có triển lãm đầu tiên."]]],
  ["be2-sot-dem", "Đêm sốt", "Người nóng, trần nhà quay chậm, và có một bàn tay mát đặt trên trán bạn suốt đêm.", 0, 5, [
    ["Ngủ trong vòng tay", "Sáng ra sốt hạ. Bạn không nhớ đêm qua, người lớn thì nhớ từng giờ."],
    ["Uống thuốc ngoan", "Đắng, nhăn mặt, rồi được một thìa mật ong. Anh hùng cũng cần mật ong."],
    ["Chỉ chịu cháo của bà", "Cháo bà nấu chữa được nửa bệnh, nửa còn lại là được cưng."]]],
  ["be2-tieng-dau", "Từ mới mỗi ngày", "Hôm nay bạn nói được một từ dài và cả nhà phản ứng như bạn vừa phát minh ra lửa.", 0, 3, [
    ["Nói lại mười lần", "Mỗi lần cả nhà lại vỗ tay. Bạn học được sức mạnh của ngôn ngữ."],
    ["Chỉ mọi thứ và gọi tên", "Đèn, chó, cơm, trăng. Thế giới đang có tên từng thứ một."],
    ["Bịa từ riêng", "Từ của bạn không có trong từ điển nhưng cả nhà dùng theo nhiều năm."]]],
  ["be2-buoc-dau", "Những bước chân xa hơn", "Từ ghế tới bàn là cả một hành trình, và hôm nay bạn không vịn tay nữa.", 0, 2, [
    ["Đi thẳng vào vòng tay đang chờ", "Bảy bước, một cú ngã vào đúng chỗ êm nhất nhà."],
    ["Ngã, đứng dậy, đi tiếp", "Không khóc. Cả nhà ngạc nhiên hơn cả bạn."],
    ["Chuyển sang bò cho nhanh", "Tốc độ là tốc độ. Đi bộ để mai tính."]]],
  ["be2-guong", "Em bé trong gương", "Đứa bé trong gương bắt chước bạn mọi thứ. Nó cũng đang ngạc nhiên y hệt.", 0, 3, [
    ["Vỗ tay với nó", "Nó vỗ lại. Người bạn này hiểu bạn nhất nhà."],
    ["Hôn lên mặt gương", "Vết môi nhỏ trên kính. Mẹ để nguyên mấy ngày không lau."],
    ["Nấp rồi ló ra", "Ú òa với chính mình — trò chơi không bao giờ chán."]]],
  ["be2-cho-sang", "Đi chợ sáng với bà", "Chợ ồn, thơm, đầy màu, và bà quen mọi sạp hàng như người nhà.", 3, 5, [
    ["Cầm giỏ phụ bà", "Giỏ nặng dần, bạn tự hào dần. Cô bán rau cho thêm quả quýt."],
    ["Đứng xem hàng cá rất lâu", "Cá quẫy trong chậu. Bạn hỏi chúng có tên không."],
    ["Xin một món quà vặt", "Bà mặc cả thay bạn và thắng. Bạn học được nghề của bà."]]],
  ["be2-gau-bong-mat", "Gấu bông biến mất trước giờ ngủ", "Không có gấu thì không ngủ được. Cả nhà mở cuộc tìm kiếm lúc chín giờ tối.", 2, 5, [
    ["Tìm trong máy giặt", "Gấu đang tắm dở, thơm mùi xà phòng. Tối nay gấu hơi ẩm nhưng vẫn ôm được."],
    ["Khóc tới khi tìm thấy", "Gấu ở dưới gầm giường, chỗ bạn đã tìm hai lần. Gấu giỏi trốn."],
    ["Ôm tạm cái gối", "Gối không phải gấu, nhưng mệt quá rồi. Sáng mai gấu xuất hiện cạnh bạn."]]],
  ["be2-boi-dau", "Lần đầu xuống nước", "Bể bơi xanh và lạnh, phao tay căng phồng, người lớn dang tay trong nước chờ bạn.", 3, 5, [
    ["Nhảy thẳng xuống", "Ùm! Sặc một chút, cười rất nhiều. Bạn là người của nước."],
    ["Xuống từng bậc thang", "Mỗi bậc một lần lấy can đảm. Bậc cuối cùng cũng tới."],
    ["Ngồi bờ đá nước", "Hôm nay làm khán giả. Nước không đi đâu cả, mai tính."]]],
  ["be2-dem-sao", "Đêm nhiều sao", "Mất điện cả khu hoặc một chuyến về quê — bầu trời bỗng đầy sao như ai làm đổ muối.", 3, 5, [
    ["Đếm sao tới khi mỏi cổ", "Bạn đếm được bốn mươi ba ngôi và tuyên bố đó là tất cả."],
    ["Hỏi sao có tắt không", "Câu trả lời làm bạn nghĩ mãi tới lúc ngủ."],
    ["Chọn một ngôi sao của riêng mình", "Ngôi sáng nhất phía trên mái nhà. Từ nay nó là của bạn."]]],
  ["be2-nau-an-choi", "Bếp đồ chơi mở hàng", "Thực đơn hôm nay: súp lá cây, bánh đất sét và trà không khí. Khách là cả nhà.", 3, 5, [
    ["Phục vụ thật chu đáo", "Khách khen ngon và trả bằng tiền giấy tự vẽ. Quán đông nhất phố."],
    ["Chỉ nấu món mình thích", "Quán chỉ bán một món nhưng là món tủ. Khách vẫn xếp hàng."],
    ["Mời gấu bông làm phụ bếp", "Phụ bếp không làm gì nhưng quán trông chuyên nghiệp hẳn."]]],
  ["be2-xe-cuu-hoa", "Tiếng còi xe cứu hỏa", "Còi hú ngoài phố và bạn chạy ra cửa nhanh hơn mọi người lớn trong nhà.", 2, 5, [
    ["Vẫy tay với các chú lính cứu hỏa", "Một chú vẫy lại. Ngày hôm nay thế là trọn vẹn."],
    ["Tuyên bố lớn lên làm lính cứu hỏa", "Nghề mơ ước đầu tiên được ghi vào sổ của mẹ."],
    ["Lấy xe đồ chơi ra diễn lại", "Cả phòng khách thành hiện trường, gấu bông được cứu hai lần."]]],
];
