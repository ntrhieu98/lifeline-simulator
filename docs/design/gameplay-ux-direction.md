# Định hướng gameplay và giao diện Một Đời

## Mục tiêu thiết kế

Ưu tiên kể chuyện qua lựa chọn (50%), mô phỏng đời sống (30%) và tự do thử nghiệm (20%). Các tỷ lệ thể hiện ưu tiên thiết kế, không quy định tần suất sự kiện hay thời lượng chơi.

Theo thứ tự ưu tiên, cần làm rõ ảnh hưởng lâu dài của lựa chọn, tăng gắn bó với nhân vật, giảm lặp lại, giúp người chơi tìm việc tiếp theo và đào sâu các hệ thống hiện có.

## Phạm vi

- Thiết kế lại vòng lặp chơi và giao diện theo từng hệ thống. Tận dụng luật hiện có và giữ khả năng mở bản lưu cũ.
- Cho phép chơi từng ngày hoặc tua đến cột mốc. Người chơi giữ quyền quyết định ở những bước ngoặt lớn.
- Dùng minh họa 2D và hội thoại để kể chuyện. Phân cấp thông tin rõ ràng. Mặc định là 2D; 3D là tuỳ chọn trong Cài đặt.
- Trên điện thoại, ưu tiên thao tác một tay và lựa chọn phù hợp với tình huống. Trên máy tính, cho phép theo dõi nhân vật, thế giới và diễn biến cuộc đời cùng lúc.

## Tiêu chí đánh giá khi chơi thử

1. Trong 10 giây đầu, người chơi có thể chỉ ra một việc mình muốn làm và cách thực hiện.
2. Mỗi năm, người chơi có điều để mong chờ.
3. Người chơi nhận ra hậu quả lâu dài của quyết định quan trọng.
4. Hai cuộc đời với những lựa chọn khác nhau tạo ra hai câu chuyện khác biệt.
5. Khi nhân vật qua đời, người chơi cảm thấy tiếc nuối và muốn bắt đầu cuộc đời mới.

## Vòng lặp chơi mục tiêu

Các mục dưới đây mô tả hướng thiết kế đã chốt. Phần giai đoạn 2 ở cuối tài liệu mô tả cách tính thời gian cho hành động.

1. Khi vào game, người chơi thấy tình huống hiện tại, các hành động liên quan đến mục tiêu cá nhân và đường dẫn để tự khám phá.
2. Trước khi chọn, người chơi biết chi phí, thời gian và mức rủi ro. Kết quả bất ngờ vẫn được giữ kín.
3. [Thời gian và năng lượng thay thế hạn mức lượt năm](../adr/0003-time-and-energy.md). Tùy hoạt động, người chơi còn phải trả tiền và đáp ứng điều kiện riêng.
4. Người chơi có thể đặt lịch sinh hoạt lặp lại và tự động tiết kiệm. Khi tua qua ngày thường, game dừng ở quyết định cần người chơi hoặc cơ hội đáng chú ý.
5. Lựa chọn có thể tạo hệ quả tức thời, ngắn hạn, dài hạn hoặc xuyên thế hệ. Ví dụ, đi làm sớm giúp gia đình trang trải hôm nay, có thể thu hẹp cơ hội học tập sau này và ảnh hưởng cách nhân vật nuôi dạy con.

### Con người và thất bại

NPC chủ động liên lạc, theo đuổi mong muốn riêng, ghi nhớ lời hứa, sự giúp đỡ và phản bội. Quan hệ có thể thay đổi ngay cả khi người chơi vắng mặt. Mức độ mô phỏng tùy tầm quan trọng của NPC.

Mặc định, thất bại có hậu quả và mở ra cơ hội phục hồi. Chế độ nhẹ nhàng giúp người chơi phục hồi dễ hơn. Chế độ khắc nghiệt có thể để lại hậu quả vĩnh viễn.

### Trọng tâm theo tuổi

| Tuổi | Trải nghiệm ưu tiên |
| --- | --- |
| 0–5 | Gia đình, khám phá, hình thành tính cách |
| 6–11 | Trường học, bạn bè, năng khiếu |
| 12–17 | Bản sắc, áp lực, định hướng tương lai |
| 18–25 | Tự lập, tình yêu, học tập, sự nghiệp |
| 26–40 | Gia đình, tài sản, tham vọng |
| 41–60 | Thành tựu, khủng hoảng, trách nhiệm |
| 61–80 | Sức khỏe, nghỉ hưu, truyền lại di sản |
| 80+ | Ký ức, gia đình, nguyện vọng cuối đời |

Các trọng tâm có thể giao nhau ở tuổi 80 và thay đổi theo hoàn cảnh. Người chơi vẫn có thể chọn con đường khác trong phạm vi quy định về độ tuổi và sự đồng thuận.

## Giao diện mục tiêu — Nhật ký cuộc đời

Giao diện ấm áp, trưởng thành, có chế độ sáng và tối. Dùng chữ dễ đọc, ít đường viền, hạn chế thẻ lồng nhau và emoji trang trí. Biểu tượng cùng phong cách. Minh họa 2D thể hiện tuổi, tâm trạng nhân vật, địa điểm, buổi trong ngày và thời tiết.

### Màn hình Đời

Trên điện thoại, hiển thị ngày giờ, địa điểm, cảnh sống, tên, tuổi, vai trò và tâm trạng nhân vật. Phần Hôm nay đưa tình huống và lựa chọn liên quan lên trước, kèm lối mở các hoạt động khác. Đặt nút tạm dừng, Sống tiếp và tua gần thanh điều hướng dưới để dễ thao tác một tay.

| Mục trên điện thoại | Nội dung |
| --- | --- |
| Đời | Nhân vật, tình huống, thời gian, lịch trình và hành động thường dùng |
| Khám phá | Bản đồ, địa điểm, hoạt động và du lịch |
| Quan hệ | Gia đình, bạn bè, tình yêu và tin nhắn |
| Tôi | Hồ sơ, học tập, nghề nghiệp, tài sản, kỹ năng và nhật ký |

Trên máy tính, cột trái điều hướng trực tiếp đến Cuộc sống, Khám phá, Quan hệ, Học tập, Sự nghiệp, Tài sản, Gia đình, Nhật ký và Cài đặt. Cột giữa dành cho cảnh sống, nhân vật, câu chuyện, lựa chọn và điều khiển thời gian. Cột phải hiển thị lịch, tin nhắn, việc cần làm và tiến độ mục tiêu. Có thể thu gọn hai cột bên.

Ba chỉ số thường trực là sức khỏe, năng lượng và tiền khả dụng. Hiển thị thêm chỉ số theo tình huống, chẳng hạn kiến thức và căng thẳng khi thi. Hồ sơ cho phép xem toàn bộ chỉ số nhân vật.

### Sự kiện và phản hồi

- Chuyện thường ngày hiện dưới dạng thông báo nhỏ.
- Tình huống cần lựa chọn mở bảng tương tác trượt lên.
- Bước ngoặt lớn như tốt nghiệp, kết hôn hoặc mất người thân có cảnh toàn màn hình với minh họa, hội thoại và lựa chọn phù hợp.
- Chuyển cảnh nhẹ khi di chuyển. Thể hiện thay đổi tiền, chỉ số và phản ứng của NPC ngay sau lựa chọn. Cho phép giảm chuyển động, bỏ qua hiệu ứng và tắt riêng âm thanh môi trường.

### Lần chơi đầu

Cho phép tạo nhân vật nhanh hoặc tùy chỉnh chi tiết. Bắt đầu ngay bằng một tình huống. Mở dần tính năng theo tuổi và hoàn cảnh, kèm hướng dẫn ngắn tại nơi sử dụng. Người chơi có thể bỏ qua hướng dẫn.

## Thế giới sống và ký ức

### Cuộc đời NPC

NPC quan trọng có đường học tập, công việc, gia đình, nơi ở, tài chính và sức khỏe riêng. Ngoại hình và tính cách thay đổi theo tuổi. Họ có thể chủ động tìm đến hoặc rời xa người chơi. Năm yếu tố định hình phản ứng của họ gồm tính cách cốt lõi, giá trị sống, mong muốn, nỗi sợ và trạng thái hiện tại.

NPC có thể yêu nhau, cạnh tranh, hợp tác, giới thiệu việc làm, mâu thuẫn hoặc hòa giải. Tin đồn cần có nguồn và cơ hội truyền tin hợp lý.

| Nhóm | Quy mô mục tiêu | Mức mô phỏng |
| --- | --- | --- |
| Người thân thiết | 10–30 | Chi tiết |
| Bạn bè, đồng nghiệp | 30–100 | Theo ngày hoặc tuần |
| Người quen | 100–300 | Theo tháng hoặc năm |
| Dân cư nền | Theo nhu cầu | Tạo khi gặp |

NPC có thể chuyển nhóm khi vai trò thay đổi. Đây là mục tiêu cần đo trên trình duyệt máy tính và điện thoại. Chưa có kết quả kiểm chứng hiệu năng.

### Ký ức, quan hệ và hội thoại

NPC ghi nhớ kỷ niệm tuổi thơ, lời hứa, sự giúp đỡ, tổn thương, cột mốc chung và lựa chọn tác động trực tiếp đến họ. Ký ức nhỏ phai dần. Ký ức quan trọng có thể tồn tại suốt đời và được nhắc lại đúng hoàn cảnh.

Thiện cảm, tin tưởng, tôn trọng, gắn bó, biết ơn và oán giận có thể thay đổi độc lập. Sự hấp dẫn chỉ áp dụng khi phù hợp với độ tuổi và loại quan hệ. Giữ các giới hạn về độ tuổi và đồng thuận hiện hành.

Hội thoại chạy hoàn toàn ngoại tuyến, dựa vào tính cách, hoàn cảnh, ký ức và lịch sử quan hệ. Chẳng hạn, khi bạn thân mất việc, người chơi có thể hỏi nguyên nhân, lắng nghe, giới thiệu việc làm hoặc hỗ trợ tài chính.

Nhân vật chính có thể cô đơn, nhớ nhà, tự hào, mãn nguyện, hối tiếc, thấy có lỗi, chịu áp lực thành công, trải qua khủng hoảng tuổi trưởng thành hoặc hoài niệm khi về già. Cảm xúc mở thêm lựa chọn và người chơi giữ quyền quyết định.

### Biến động và di sản

Kinh tế, thị trường lao động, giá nhà, công nghệ, lối sống, mùa, thời tiết và thiên tai tạo cơ hội hoặc khó khăn cho cả người chơi và NPC theo năm và khu vực.

Theo [ranh giới giữa di sản và trạng thái cá nhân](../adr/0001-age-gates-and-heir-state-boundary.md), người thừa kế có thể tiếp nhận gia phả, tài sản hợp lệ, danh tiếng gia đình, chuyện kể, kỷ vật, ảnh, nhật ký, quan hệ giữa các gia đình và hệ quả xã hội. Ví dụ, con có thể biết cha từng thất hứa qua nhật ký. Cảm giác tội lỗi của cha thuộc về cha. Bệnh đang mắc, hôn nhân và tiền án của cha cũng không chuyển sang con.

## Giáo dục, sự nghiệp và kinh tế

### Học tập và nghề nghiệp

Trường công, trường tư và trường quốc tế tạo những trải nghiệm học đường khác nhau. Bạn học, giáo viên, câu lạc bộ, năng khiếu, môn yêu thích, áp lực thành tích và bắt nạt đều có thể ảnh hưởng đến hành trình học tập. Thi cử, học bổng và du học mở thêm cơ hội. Nhân vật có thể học đại học, học nghề, tự học hoặc nghỉ học. Bằng cấp và năng lực thực hành có giá trị riêng.

Mỗi ngành có lộ trình phân nhánh, kỹ năng, đồng nghiệp, cấp trên, nhiệm vụ, thu nhập, biến cố và lựa chọn đạo đức riêng. Ví dụ, bác sĩ chuyên khoa có thể quản lý khoa, nghiên cứu, mở phòng khám hoặc giảng dạy.

Nhân vật có thể kết hợp việc chính, việc bán thời gian, làm tự do, sáng tạo nội dung, kinh doanh, cho thuê, nhận cổ tức và tiền bản quyền. Thời gian, năng lượng, năng lực, độ tuổi và điều kiện công việc giới hạn những việc có thể làm đồng thời.

### Doanh nghiệp và tài chính cá nhân

Người chơi có thể điều hành doanh nghiệp độc lập với nghề chính. Họ chọn ngành, vốn và sản phẩm, sau đó quản lý giá, nhân viên và tiếp thị. Doanh nghiệp có thể gọi vốn, mở chi nhánh, đối mặt với nợ, cạnh tranh và mất khách. Chủ sở hữu có thể thuê quản lý, bán hoặc chuyển giao doanh nghiệp.

Báo cáo tháng hiển thị tài sản ròng, thu nhập, chi tiêu, phần còn lại và phân bổ ngân sách theo nhóm. Người chơi có thể xem lịch sử giao dịch, tự động phân bổ ngân sách, vay, trả góp, mua bảo hiểm, theo dõi thuế và lập quỹ dự phòng.

Thị trường mô phỏng trong game gồm tiết kiệm ngân hàng, cổ phiếu doanh nghiệp giả lập, quỹ, trái phiếu, bất động sản, tài sản đầu cơ và vốn góp vào doanh nghiệp của NPC. Biến động kinh tế và khủng hoảng có thể dẫn đến lãi hoặc lỗ.

### Đời sống vật chất và địa phương

Nhà ảnh hưởng đến không gian sống và tiện nghi gia đình. Xe ảnh hưởng thời gian di chuyển và cần bảo trì. Máy tính hỗ trợ học tập, làm việc và sáng tạo. Quần áo ảnh hưởng ấn tượng theo hoàn cảnh. Nhạc cụ mở cơ hội luyện tập và biểu diễn. Tài sản có vòng đời, chi phí, hao mòn và khả năng bán lại khi phù hợp. Chăm sóc thú cưng tạo trách nhiệm, gắn bó và kỷ niệm.

Ưu tiên phát triển Việt Nam trước khi mở rộng dần. Khác biệt giữa các quốc gia bao gồm chi phí sinh hoạt, lương và cơ hội nghề nghiệp, giáo dục, thuế, phúc lợi, văn hóa, lễ hội, ẩm thực, ngôn ngữ, nhà ở, giao thông và điều kiện nhập cư.

### Thành công và độ khó

Tổng kết cuộc đời dựa trên điều nhân vật theo đuổi, thành tựu, tình cảm và việc còn dang dở. Các hướng sống gồm làm giàu, vun đắp gia đình, nghệ thuật, khoa học, sống tối giản, khám phá thế giới, cống hiến cho cộng đồng và xây dựng di sản nhiều thế hệ.

| Chế độ mục tiêu | Trải nghiệm |
| --- | --- |
| Thư thái | Dễ kiếm sống, ít áp lực, phục hồi nhanh |
| Cuộc sống | Cân bằng cơ hội và thử thách |
| Khắc nghiệt | Cạnh tranh cao, chi phí lớn, hậu quả sâu |

Giữ khả năng mở bản lưu cũ và tương thích với các mức khó hiện có.

## Nội dung, khám phá và chơi lại

### Nhịp kể chuyện

Phân biệt chuyện đời thường, sự kiện theo hoàn cảnh, chuỗi câu chuyện, hệ quả quá khứ và biến cố hiếm. Mỗi loại có điều kiện, tần suất và mức ảnh hưởng riêng. Một chuỗi có thể kéo dài vài ngày hoặc nhiều thế hệ. Lựa chọn có thể mở nhánh, đổi hướng hoặc kết thúc chuỗi sớm.

Sự kiện đặc biệt chỉ xảy ra một lần trong hoàn cảnh tương ứng. Chuyện thường ngày có thời gian chờ. Hạn chế các sự kiện liên tiếp cùng chủ đề và cho phép những khoảng bình yên. Nội dung phản ánh tuổi, địa điểm, nghề nghiệp, người liên quan và lựa chọn trước đó. Người chơi có thể bật tùy chọn giảm tần suất sự kiện từng gặp ở những cuộc đời trước.

Những khoảnh khắc như mẹ gọi hỏi thăm, bạn cũ gửi ảnh lớp hay quán quen đóng cửa có thể diễn ra mà không đòi hỏi người chơi phản hồi.

### Không gian và du lịch

- Bản đồ thế giới phục vụ du lịch quốc tế và nhập cư. Bản đồ thành phố cho thấy khu dân cư, trường học, bệnh viện và công ty. Tại từng địa điểm, người chơi tương tác với cảnh 2D và NPC theo giờ mở cửa, giá, điều kiện tiếp cận và người thường lui tới.
- Người chơi có thể sống cùng gia đình, thuê phòng hoặc mua nhà. Không gian 2D thay đổi theo tuổi và hoàn cảnh, cho phép trang trí, chọn nội thất, nâng cấp tiện nghi, mời bạn, tổ chức sinh nhật và tiệc gia đình, nuôi thú cưng và trồng cây.
- Chuyến đi gồm chuẩn bị ngân sách, hộ chiếu, hành trình, phương tiện, chỗ ở và người đồng hành. Người chơi khám phá văn hóa, món ăn, địa danh, gặp người địa phương, mua quà và chụp ảnh. Chuyến đi có thể mở ra cơ hội việc làm hoặc định cư.

### Sở thích và ký ức

Âm nhạc, thể thao, nấu ăn, nhiếp ảnh, du lịch, làm vườn và chơi game đều có lộ trình phát triển riêng. Tùy sở thích, người chơi có thể biểu diễn, thi đấu, triển lãm, kinh doanh, hành nghề hoặc đơn giản là tận hưởng thời gian rảnh.

Album cuộc đời sắp xếp kỷ niệm theo năm và tuổi, kèm minh họa, địa điểm, người liên quan, câu chuyện và lựa chọn quan trọng. Nhân vật có thể xem lại khi về già. Các thế hệ sau có thể xem lại kỷ niệm gia đình theo ranh giới di sản đã chốt.

### Chơi lại

Đa dạng hóa xuất thân, tính cách, năng khiếu bẩm sinh và chuỗi chuyện hiếm. Cho phép khởi đầu theo kịch bản đặc biệt, theo đuổi thành tựu, chọn thử thách hoặc tiếp tục bằng con cháu. Ví dụ thử thách gồm Từ hai bàn tay trắng, Một đời không công nghệ, Gia đình năm thế hệ, Nghệ sĩ đường phố, Vòng quanh thế giới và Nghỉ hưu ở tuổi 35.

## Lộ trình triển khai

| Giai đoạn | Ưu tiên | Phạm vi |
| --- | --- | --- |
| 1 | P0 | Màn hình Đời, điều hướng và giao diện |
| 2 | P0 | Thời gian, năng lượng, lịch sinh hoạt và bỏ lượt năm |
| 3 | P0 | Sự kiện theo hoàn cảnh, hệ quả và chống lặp |
| 4 | P1 | NPC, ký ức, hội thoại và cảm xúc |
| 5 | P1 | Giáo dục, nghề nghiệp, kinh tế và kinh doanh |
| 6 | P1 | Bản đồ, không gian sống, khám phá và sở thích |
| 7 | P2 | Album cuộc đời, di sản và chơi lại |
| 8 | P2 | Hoàn thiện nội dung, cân bằng và tối ưu tổng thể |

Giai đoạn 1 giữ luật lượt hiện tại. Ưu tiên cảnh 2D từ tài nguyên có sẵn, ba chỉ số, gợi ý Hôm nay kèm chi phí và thời lượng, phản hồi sau hành động, điều khiển thời gian và hồ sơ có thể mở rộng.

Dùng xanh ngọc trầm, hổ phách, nền trắng ngà hoặc xanh than, chữ hỗ trợ tiếng Việt và biểu tượng Lucide. Khoảng cách theo bội số 4 px, vùng chạm tối thiểu 44 px và chuyển động tương tác 150–250 ms.

Giữ React 19, TypeScript strict, Vite, Tailwind 4, pnpm và IndexedDB. Luật chơi tách khỏi giao diện. Tái sử dụng thành phần và helper có sẵn, chia module theo hệ thống và dùng seed ổn định cho ngẫu nhiên trong luật mới. Mỗi giai đoạn phải chơi được và qua kiểm thử trước khi chuyển tiếp.

### Nghiệm thu

- Đối chiếu chức năng với phạm vi, cập nhật tài liệu, bổ sung kiểm thử hồi quy và chạy typecheck, test, build.
- Kiểm tra điện thoại từ 320 px và máy tính, cả hai chế độ màu, cảm ứng, bàn phím, trường hợp từ chối và giới hạn tuổi liên quan.
- Kiểm tra bản lưu cũ, không mất dữ liệu khi nâng cấp, không có lỗi console mới và không cuộn ngang ngoài ý muốn.
- Đo trên thiết bị mục tiêu. Phản hồi thao tác thông thường dưới 100 ms, chuyển tab đã tải dưới 200 ms và chuyển động gần 60 khung hình mỗi giây.

### Giai đoạn 2 — Xếp lịch cho hoạt động tính theo giờ

Phần lịch hiển thị số phút rảnh còn lại từ giờ đang xem. Những khoảng học, làm việc, ăn và ngủ không tính vào thời gian rảnh. Năng lượng đã dùng chỉ thuộc về ngày hiện tại và được xóa khi sang năm.

Khi xếp một hoạt động tính theo giờ, ưu tiên khoảng rảnh liên tục trong ngày. Nếu cần, chia hoạt động giữa các khoảng rảnh cùng ngày để giữ lịch cố định. Nếu thiếu năng lượng hoặc thời gian, tìm ngày phù hợp tiếp theo trong vòng một tuần, dừng ở cuối năm. Khi không xếp được lịch, thông báo lý do trước khi thực hiện hành động hay ghi giao dịch.

### Giai đoạn 2 — Thời gian thay thế lượt năm

Mỗi hành động dài ngày giữ nguyên giờ bắt đầu khi tiến đủ số ngày. Ví dụ, nếu còn đúng 7 ngày trọn vẹn, nghỉ ngơi 7 ngày kết thúc vào cùng giờ của ngày cuối năm. Nếu chỉ còn 6 ngày, game từ chối trước khi trừ tiền, ghi hội thoại hoặc tính thời gian chờ. Trong ngày cuối năm, người chơi vẫn có thể làm việc tính theo giờ nếu lịch và năng lượng cho phép.

Số ngày trên thanh trạng thái là số ngày trọn vẹn có thể dùng trước khi sang năm. Mục Hôm nay chỉ gợi ý việc còn đủ thời gian. Khi còn ngày trọn vẹn, người chơi cần xác nhận trước khi tăng tuổi.

Bản lưu cũ có thể còn số lượt năm, kể cả 0. Giá trị này không tham gia xét điều kiện, tính thời gian hay chọn kết quả. Các giới hạn riêng như hai học kỳ mỗi năm, số lần làm quen, điều kiện tuổi, thời gian chờ và giới hạn giao dịch vẫn áp dụng. Lượt trong Living Diorama thuộc chế độ riêng.

### Giai đoạn 2 — Lịch sinh hoạt tuần

Tại màn hình Đời, mở Lịch sinh hoạt tuần để đặt tối đa một buổi cho mỗi thứ. Lưu và hủy chỉnh sửa đều không tốn thời gian. Khi không đặt lịch, các khoảng rảnh được giữ nguyên. Buổi đã đặt chiếm một giờ rảnh đầu tiên đủ dài, sau khi xếp lịch ngủ, học, làm việc và sinh hoạt bắt buộc. Người chơi có thể để trống từng ngày.

| Thói quen | Tuổi tối thiểu | Năng lượng mỗi buổi | Tác động sau mỗi 30 buổi |
| --- | ---: | ---: | --- |
| Vận động | 6 | 15 | Tăng sức khỏe |
| Học ngoại ngữ | 6 | 9 | Tăng trí tuệ |
| Bên gia đình | 0 | 5 | Tăng hạnh phúc |
| Thư giãn | 0 | 0 | Giảm căng thẳng |

Mỗi mốc áp dụng một điểm qua quy tắc chỉ số chung. Có thể xem số buổi đã hoàn thành trên màn hình Đời và các mốc trong Dòng đời. Lịch mới không tính bù cho buổi đã bắt đầu. Nếu thiếu năng lượng, buổi đó bị bỏ qua. Lịch tạm dừng trong thời gian thụ án. Khi đồng hồ chạy, thực hiện hành động dài ngày, tua thời gian hoặc sang năm, mỗi buổi chỉ được tính một lần.

Tự động tiết kiệm mặc định tắt. Người có tài khoản ngân hàng hợp lệ có thể chọn từ 5% đến 30% lương sau thuế, theo bước 5%. Khi quyết toán lương tháng hoặc trả phần lương còn thiếu cuối năm, game chuyển tối đa số tiền mặt còn lại sang tiết kiệm. Sổ cái ghi khoản gửi tháng riêng và gộp phần cuối năm vào kết toán năm. Không tự mở tài khoản hay vay tiền để gửi.

Lịch, số buổi tích lũy và lựa chọn tiết kiệm thuộc trạng thái cá nhân. Bản lưu chưa có lịch bắt đầu với tuần trống. Người thừa kế không tiếp nhận lịch của nhân vật cũ.

### Giai đoạn 3 — Nhịp sự kiện và ký ức

- Khi nhảy thời gian hoặc sang năm, ưu tiên chuyện nối tiếp hợp lệ rồi tới ký ức đến hạn. Hai lần gợi lại ký ức cách nhau ít nhất 30 ngày trong game. Khi không còn cảnh hợp lệ, người chơi có thể tiếp tục sinh hoạt.
- Cảnh thông thường có thời gian chờ 90 ngày. Khi có lựa chọn khác, tránh hai nhóm chủ đề gần nhất. Năng khiếu, kỳ thi định mệnh, thừa kế, bát chè và căn nhà đẹp chỉ được chọn ngẫu nhiên một lần mỗi cuộc đời.
- Chuyện tàu bị hủy cần một chuyến du lịch trong năm. Chủ nhà tăng tiền thuê chỉ áp dụng khi nhân vật chưa sở hữu căn nhà đang ở. Câu hỏi nghỉ hưu cần nhân vật còn làm việc và chưa nghỉ hưu.
- Từ 16 tuổi, ăn chè cùng cô hàng xóm mở cơ hội nhận sổ bếp sau ba năm. Nếu ở lại học nấu, hai năm sau người chơi có thể chia sẻ công thức tại bếp chung. Giúp cô chuyển nhà khép lại nhánh này.
- Từ 28 tuổi và có ít nhất 120.000 tiền trong game, nhân vật có thể gặp câu chuyện căn nhà đẹp. Tài trợ học bổng mở lá thư thứ hai sau năm năm. Các mốc chờ là thời điểm sớm nhất.
- Trong Cài đặt, “Giảm lặp chuyện” mặc định tắt. Khi bật, game ưu tiên nội dung chưa gặp ở những cuộc đời khác trong danh sách lưu trên máy. Không loại bỏ hệ quả cần thiết. Lịch sử giữa các thế hệ thuộc giai đoạn 7.

### Giai đoạn 4 — Lời hứa và trò chuyện trong hồ sơ

- Trong Danh bạ, mỗi người có một lời hứa đang mở. Đặt hoặc giữ lời mất 90 phút mỗi lần. Sau 7 ngày, lời hứa được ưu tiên trong tin nhắn chủ động và khi mở Nhắn tin trò chuyện. Nói lời xin lỗi vẫn để người chơi tự chọn lúc giữ lời.
- Trò chuyện theo ký ức có hai lượt. Chọn “Để lúc khác” không tính thời gian và không ghi đoạn hội thoại dở dang. Hoàn tất dùng thời lượng 2 ngày của hành động nhắn tin hiện có. Nội dung được lưu trong 30 tin gần nhất.
- Khi căng thẳng từ 70 và tin tưởng từ 50, NPC có thể hỏi thăm theo tính cách và tâm trạng. Tin nhắn chủ động chỉ dành cho hai người cùng từ 10 đến 17 tuổi hoặc cùng từ 18 tuổi trở lên.
- Kỷ niệm cà phê phai khỏi hồ sơ và hội thoại sau hai năm. Giữ lời, hỗ trợ, tặng vật phẩm, hòa giải và tổn thương do phát hiện phản bội được lưu lâu dài. Mốc mới gắn với mã NPC. Nếu nhiều người trùng tên, ký ức cũ chỉ có tên vẫn nằm trong nhật ký chung.

### Giai đoạn 4.2 — Cuộc sống riêng của người quen

- Mỗi năm, người quen còn sống tiến thêm một tuổi. Trẻ em vào mẫu giáo từ 3 tuổi, vào lớp một lúc 6 tuổi. Sau phổ thông, NPC có thể đi làm hoặc học tiếp. Sinh viên tốt nghiệp từ 22 tuổi. Từ 67 tuổi, NPC có thể nghỉ hưu.
- Công việc, kinh nghiệm, sức khỏe, thu nhập năm và tiết kiệm được lưu riêng. Tiền của NPC không tác động tới ví người chơi. Bản lưu cũ khởi tạo các ước tính từ tuổi, nghề và quốc gia. Không suy diễn lịch sử trước khi nâng cấp.
- Hai người lớn đang liên lạc ở cùng thành phố có thể kết bạn. Mỗi NPC có tối đa một quan hệ kiểu này tại một thời điểm. Đôi bạn có thể cộng tác, bất hòa, làm hòa hoặc giới thiệu việc cho nhau. NPC đang tìm việc và có độ tin tưởng từ 50 có thêm hội thoại hai lượt trong hồ sơ.
- Hồ sơ giữ sáu mốc gần nhất. Danh bạ dẫn tới mốc mới trong năm. Tổng kết năm hiển thị tối đa bốn tin riêng về đời sống người quen, ưu tiên người thân thiết.
- Thử riêng bước cập nhật mạng lưới với 300 người qua 20 năm trên Chrome máy tính cho kết quả trung bình khoảng 0,52 ms mỗi năm. Phép đo không bao gồm dựng giao diện, lưu dữ liệu hay các bước khác khi tăng tuổi. Chưa đo trên điện thoại thật.

### Giai đoạn 4.3 — Gia đình riêng và tin truyền miệng

- Ở chế độ có tình cảm, hai NPC trưởng thành cùng thành phố đã quen từ năm trước có thể bắt đầu hẹn hò nếu phù hợp xu hướng, cả hai đồng ý và không có cam kết khác. Liên kết đôi tách khỏi quan hệ bạn bè hoặc cộng tác.
- Sau ít nhất hai năm hẹn hò, cả hai phải đủ tuổi cưới theo luật trong game và cùng đồng ý mới kết hôn. Từ năm sau đám cưới, khi cả hai đủ 21 tuổi, họ có thể nhận con nuôi. Các mốc này thuộc hồ sơ NPC, tách khỏi gia phả và tài chính của người chơi.
- Một người bạn trưởng thành cùng thành phố dự cưới có thể kể tin chưa xác nhận về việc chuyển nhà. Năm sau, game đối chiếu nơi ở thật của hai người. Mỗi năm tối đa một tin truyền miệng loại này.

### Giai đoạn 5.1 — Lộ trình học theo nghề

- Chọn nghề trong Học tập hoặc mở “Lộ trình học” trên thẻ nghề. Lộ trình hiển thị các bậc học còn thiếu, số kỳ còn lại, chứng chỉ và kỹ năng liên quan. Chọn nghề chỉ thay đổi giao diện trong phiên chơi. Điều kiện tuyển dụng khác vẫn áp dụng.
- Một kỳ ở trường kéo dài 75 ngày. Học phí kỳ tới tính theo quốc gia, độ khó và học bổng hiện tại. Khi đăng ký, phần học phí thiếu được vay tự động. Thi trượt chiếm một kỳ và vẫn có chi phí sinh hoạt, nhưng không thu học phí.
- Trường và hành động học lên trong nhật ký dùng chung hai suất học lấy bằng mỗi năm. Thi trượt hay tốt nghiệp giữa năm không đặt lại số suất. Các hoạt động phổ thông và chứng chỉ chuyên sâu giữ quy tắc riêng.

### Giai đoạn 5.2 — Hướng phát triển trong nghề

- Từ 18 tuổi và đủ tuổi làm nghề, người đang đi làm có thể chọn chuyên môn theo ngành, quản lý hoặc đào tạo. Bác sĩ có thêm hướng quản trị phòng khám. Đây là chuỗi nhiệm vụ nghề, chưa bao gồm quyền sở hữu phòng khám.
- Mỗi hướng gồm ba nhiệm vụ. Mỗi lần thực hiện dùng 18 ngày theo lịch nhiệm vụ hiện tại. Chỉ thành công mới mở bước sau. Thất bại vẫn nhận một phần XP. Chọn từ chối để nghỉ vẫn dùng 18 ngày. Có thể đóng hộp thoại trước khi quyết định.
- Các nhánh lưu tiến độ riêng trong công việc hiện tại. Khi chuyển việc qua tuyển dụng, tên các nhánh hoàn tất được ghi vào lịch sử nghề. Công việc mới bắt đầu với các nhánh trống.
- Nhiệm vụ và đào tạo cần đủ XP, hiệu suất từ 58 và kỹ năng đạt ngưỡng của bậc. Kiệt sức trên 75 giảm xác suất hoàn thành nhiệm vụ, trên 85 chặn thăng cấp theo hướng này. Đánh giá kỳ tính riêng theo KPI, hiệu suất, kỹ năng, XP và cạnh tranh. Khi tổng kết năm, hiệu suất trên 72 vẫn có thể mang lại cơ hội thăng tiến nếu giữ được việc.

### Giai đoạn 5.3 — Kinh doanh riêng

- Từ 18 tuổi, vào Sự nghiệp → Kinh doanh riêng. Chọn một trong bốn sản phẩm thuộc hai ngành và góp vốn gấp hai hoặc ba lần phí mở cơ sở. Phần vốn còn lại vào quỹ riêng. Nghề chính vẫn giữ nguyên.
- Mỗi 30 ngày kể từ khi mở, doanh nghiệp chốt doanh thu và chi phí theo cấu hình tại thời điểm chốt. Nếu một thao tác đi qua ngày chốt, kỳ đó dùng cấu hình trước khi hoàn tất thao tác. Có thể xem 12 kỳ gần nhất. Khi quỹ âm, hoạt động dừng cho đến khi đủ vốn, không tự trừ tiền trong ví.
- Có ba mức giá. Lượng khách phụ thuộc vào nhu cầu, tiếp thị, cạnh tranh và khả năng phục vụ. Mỗi cơ sở có tối đa ba nhân viên. Mở thêm cơ sở cần quản lý, đủ nhân viên theo số cơ sở hiện có và đủ phí mở. Giới hạn năm cơ sở.
- Sau kỳ đầu, có thể gọi vốn một lần bằng phí mở cơ sở để đổi lấy 25% quyền sở hữu. Khi rút lãi, quỹ giữ lại ít nhất một kỳ chi phí cố định. Khi bán, giá trị thanh lý gồm quỹ và một nửa phí mở mỗi cơ sở. Hoàn vốn nhà đầu tư trước khi chia phần còn lại. Bán cần xác nhận và bị hủy nếu giá giảm dưới mức đã xác nhận.
- Chuyển giao áp dụng khi tiếp tục chơi với người thừa kế từ 18 tuổi. Người thừa kế nhỏ tuổi không tiếp quản doanh nghiệp. Chưa có thao tác chuyển nhượng trực tiếp cho NPC khi chủ sở hữu còn sống.

### Giai đoạn 5.4 — Báo cáo tháng và góp vốn

- Tài sản hiển thị tài sản ròng ước tính với giá thanh lý doanh nghiệp và giá vốn khoản góp cùng người quen. Báo cáo tháng đối chiếu tiền vào, tiền ra, thuế đã khấu trừ, phân bổ lương và nhóm chi từ sổ cái. Thuế không trừ lần thứ hai. Khi nhảy nhiều tháng, kỳ lương và khoản tiết kiệm được xếp theo tháng phát sinh.
- Báo cáo xem được tối đa 36 tháng. Khi vượt 300 dòng sổ cái, giá trị của giao dịch cũ được cộng vào tổng theo tháng và nhóm chi trước khi bỏ dòng chi tiết. Các khoản tổng hợp không được tính lại khi tải bản lưu. Nếu bản lưu cũ còn phiếu lương, báo cáo có thể phục hồi chi tiết khi các khoản khấu trừ khớp và đúng một giao dịch cùng kỳ có số tiền tương ứng. Khi chỉ thiếu một kỳ và tổng năm khớp, game có thể tách lương thực nhận và sinh hoạt bằng phép trừ. Nếu vẫn chưa đủ dữ liệu, báo cáo chỉ hiện chênh lệch ghi sổ. Thuế thiếu chứng từ hiển thị “Chưa rõ”. Từ báo cáo của kỳ đó, chọn tệp .lifesave cùng cuộc đời, thế hệ và nhánh để bổ sung phiếu lương nếu ngày, số tiền và số dư khớp. Không thay đổi số dư hoặc tiến độ. Giá trị tài sản ròng là ước tính hiện tại. Quỹ dự phòng dùng tài khoản tiết kiệm và cùng tỷ lệ tự gửi 0–30% trong lịch tuần.
- Từ 18 tuổi, có thể góp 500 USD quy đổi cùng một người quen trưởng thành có độ tin tưởng từ 50. Mỗi lần chỉ có một dự án. Sau 90 ngày, nhận về cả vốn lẫn kết quả là 200, 550 hoặc 720 USD, xác suất tương ứng 30%, 40% và 30%. Kết quả được lưu lúc góp vốn.
- Màn hình kinh doanh tính số khách hòa vốn theo giá và chi phí hiện tại. Nếu phục vụ hết công suất vẫn lỗ, bảng quản lý hiển thị cảnh báo.

### Giai đoạn 6 — Khám phá và sở thích

- Sơ đồ khu phố trong Khám phá mở nhanh chín địa điểm theo tuổi và giờ. Bệnh viện có cấp cứu 24 giờ. Sơ đồ dùng tọa độ thành phố và các địa danh GeoNames cùng quốc gia trong bán kính 1–45 km. Tám hướng hiển thị tên và khoảng cách đường chim bay ước tính. Khu đông dân gần trung tâm được ưu tiên cho dịch vụ thương mại. Vị trí dịch vụ là mô phỏng. Khi thiếu tọa độ, sơ đồ vẫn dùng được và không đoán địa danh lân cận. Danh sách địa điểm chi tiết vẫn có bên dưới.
- Âm nhạc, thể thao, nấu ăn, nhiếp ảnh, du lịch, làm vườn và chơi game có tiến độ riêng. Mỗi buổi dùng một ngày. Buổi thứ tư mở cột mốc một lần. Các buổi sau dành cho thư giãn. Trẻ em được miễn phí trong phạm vi hoạt động đủ tuổi. Hà Nội, TP.HCM, Huế và Đà Nẵng có tên món ăn riêng.
- Người trưởng thành có thể rủ người quen trưởng thành với độ tin tưởng từ 40. Chuyến đi qua bản đồ lưu một ảnh minh họa tại điểm đến, mỗi người tự trả chi phí.

### Giai đoạn 7 — Album và chơi lại

- Nhật ký lưu tối đa 120 ảnh minh họa từ sở thích, chuyến đi và lựa chọn bước ngoặt an toàn. Mỗi tranh được vẽ từ địa điểm, hoạt động, lời kể, tuổi, thế hệ và tác giả. Kỷ niệm mới còn giữ ngày, giờ, màu da, màu tóc và tên người đi cùng nếu có. Ảnh cũ dùng các thông tin còn trong bản lưu. Có thể tải từng tranh dưới dạng PNG 1200 × 720. Khi đầy, ảnh riêng cũ nhất được thay trước. Có thể chọn hoặc bỏ chọn tối đa 60 ảnh truyền cho gia đình. Màn hình kết thúc liệt kê tất cả con và cháu đủ điều kiện. Người thừa kế chỉ nhận ảnh đã chọn. Kỹ năng, chứng chỉ, vé và các điểm từng đến của nhân vật trước không chuyển sang người thừa kế. Sổ giao dịch, dự án góp vốn và tiến độ sở thích là của từng nhân vật.
- Có sáu thử thách. Từ hai bàn tay trắng chỉ chọn khi tạo nhân vật từ 18 tuổi. Nhân vật khởi đầu không tiền, nghề hay tài sản và hướng tới khoản dự trữ ba tháng sinh hoạt sau khi trừ nợ ngân hàng. Gia đình năm thế hệ tiếp tục khi đổi người thừa kế. Các thử thách còn lại theo dõi biểu diễn, quốc gia từng đến, bảy sở thích và ảnh gia đình. Tổng kết cuộc đời ghi lại mục tiêu đã chọn cùng tiến độ.

### Giai đoạn 8 — Nội dung, cân bằng và tốc độ tải

- Người hát bè có thể xuất hiện từ 6 tuổi sau buổi biểu diễn đường phố. Nét chữ sau tấm ảnh mở từ 10 tuổi khi có ảnh gia đình từ thế hệ trước và chỉ xuất hiện một lần trong đời nhân vật.
- Màn hình nghề nghiệp, bản đồ và giấy tờ được tải khi mở. Album hiển thị theo nhóm sáu ảnh và tải hình khi cần. Khi mở cửa sổ địa điểm, phím Escape đóng cửa sổ và trả tiêu điểm về nơi đã mở.
