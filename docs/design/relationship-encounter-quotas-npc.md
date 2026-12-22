# Một Đời — Gặp gỡ/quan hệ theo quota và tăng mạnh tương tác NPC

> Phạm vi: thiết kế triển khai cho builder. Không sửa artifact trong tài liệu này.  
> Mục tiêu: người chơi luôn cảm thấy thế giới có người thật đang sống, chủ động, nhớ chuyện cũ và va chạm với hoàn cảnh của nhân vật; không còn cảm giác bấm nút “gặp người” rồi nhận một thẻ NPC dùng một lần.

## 0. Quyết định quota cốt lõi

### 0.1. Hai quỹ lượt gặp gỡ mỗi ngày game

| Quỹ | Mặc định | Ý nghĩa một lượt | Reset |
|---|---:|---|---|
| **Random ngoài đời miễn phí** | **10 lượt/ngày game** | Mở một cơ hội gặp NPC mới hoặc NPC cũ xuất hiện bất ngờ tại địa điểm/bối cảnh hiện tại | 00:00 theo múi giờ thành phố nhân vật đang sống |
| **Khám phá trên app** | **20 lượt/ngày game, dùng chung** cho mạng xã hội/Facebook-like/TikTok-like/Tinder-like | Một hành động khám phá có chủ đích trên hồ sơ/nội dung của một NPC | 00:00 theo múi giờ thành phố nhân vật đang sống |

Quy tắc diễn giải bắt buộc:

1. **10 lượt random là 10 cơ hội gặp**, không phải 10 câu thoại. Khi đã mở một cuộc gặp, toàn bộ chuỗi đối thoại 2–15 lượt trong cuộc gặp đó không trừ thêm quota random.
2. **20 lượt app là quỹ chung**, không phải 20 lượt cho từng app. UI phải ghi rõ `App hôm nay: còn 13/20` và phân rã theo kênh, ví dụ Facebook-like 5, TikTok-like 4, Tinder-like 8.
3. Chỉ trừ lượt khi người chơi thực hiện hành động có ý nghĩa:
   - Random: bấm “Bắt chuyện”, “Ngồi cùng”, “Giúp đỡ”, “Nhận lời mời”, hoặc chọn bước vào một tình huống gặp gỡ.
   - App: thích, bỏ qua, siêu thích, theo dõi, bình luận mở đầu, gửi tin đầu tiên, vuốt hồ sơ, hoặc bấm “Làm quen”.
4. Không trừ lượt cho: xem danh sách, mở hồ sơ, xem ảnh/video, đọc bình luận, đổi bộ lọc, quay lại, nhắn tiếp người đã match/đã có trong danh bạ, trả lời NPC chủ động, hoặc tiếp tục chuỗi đang dang dở.
5. NPC chủ động tìm đến vì ký ức, công việc, gia đình, lời hứa, biến cố hoặc quan hệ cũ **không trừ quota**. Đây là phần thưởng của đời sống đã tích lũy, nhưng vẫn bị giới hạn chống spam ở mục 9.
6. Gặp lại NPC đã quen tại công sở/địa điểm không trừ quota random nếu đó là tương tác thường nhật. Chỉ trừ khi hệ thống tạo một **cơ hội làm quen người mới** hoặc một biến cố xã hội ngẫu nhiên mới.
7. Quota không cộng dồn sang ngày sau. Khi đổi múi giờ do di chuyển, ngày quota tính theo thành phố hiện tại nhưng không được reset hai lần trong cùng một chu kỳ 20 giờ game để chống farm bay qua lại.
8. Save/reload không hồi quota. Revert tạo nhánh mới có ledger riêng từ checkpoint; không dùng revert để farm cùng một NPC/quà/match trong cùng nhánh.
9. Hết quota không khóa toàn bộ quan hệ. Người chơi vẫn chat/hẹn/tương tác với danh bạ, gia đình, đồng nghiệp và NPC chủ động; chỉ không mở thêm người mới qua random/app cho tới khi reset hoặc dùng cách mở thêm hợp lệ.
10. Cách mở thêm trong game, không bắt buộc tiền thật:
    - chờ sang ngày mới;
    - tham dự sự kiện, lớp học, câu lạc bộ, tiệc, hội chợ, chuyến đi có sẵn trong lịch;
    - được bạn bè/đồng nghiệp/gia đình giới thiệu;
    - dùng vật phẩm/gói đăng ký trong game mua bằng tiền của nhân vật, ví dụ tăng hiển thị hồ sơ, vé sự kiện, khóa học giao tiếp;
    - đạt mốc danh tiếng/kỹ năng xã hội để nhận thêm tối đa +2 random và +5 app mỗi ngày, hiển thị rõ nguồn cộng thêm.
11. Độ khó không tự ý giảm quota gốc 10/20. Độ khó thay đổi chất lượng match, tỷ lệ ghosting, chi phí thời gian/năng lượng, rủi ro lừa đảo và mức cạnh tranh; quota gốc giữ nguyên để người chơi có đủ tương tác.

### 0.2. UI quota luôn nhìn thấy

- Hub Quan hệ và điện thoại luôn hiện hai thanh gọn:
  - `Gặp gỡ random: 7/10`
  - `Khám phá app: 13/20`
- Mỗi thẻ kênh hiện: còn bao nhiêu lượt, giờ reset, loại NPC có thể gặp, chi phí thời gian/năng lượng, điều kiện tuổi/nơi sống.
- Trước hành động trừ lượt, nút ghi rõ `Dùng 1 lượt random` hoặc `Dùng 1/20 lượt app`; sau hành động hiện toast ngắn `Còn 6 lượt random hôm nay`.
- Khi còn 3 lượt hoặc ít hơn, UI gợi ý dùng cho bối cảnh chất lượng cao thay vì chặn cứng.
- Khi hết lượt, màn hình không trống: hiện danh bạ đang chờ trả lời, NPC chủ động, lịch hẹn sắp tới, sự kiện có thể gặp người không tốn quota và đồng hồ đếm tới reset.

## 1. Nguyên tắc bất biến

1. **NPC là character bền vững**, không phải avatar trang trí: ID ổn định, tên, tuổi/ngày sinh, quốc tịch/nơi sống/ngôn ngữ, ngoại hình/gene/avatar/model nhất quán, tính cách, giá trị, nghề/học vấn, gia đình, mục tiêu, bí mật, lịch trình, sức khỏe, tài chính, quan hệ với NPC khác và ký ức.
2. **Mỗi cuộc gặp là một chuỗi**, không phải một lần bấm. Người lạ/dịch vụ 1–3 lượt; làm quen 3–6 lượt; bạn bè/đồng nghiệp/gia đình 4–8 lượt; hẹn hò/phỏng vấn/khám bệnh/đàm phán 6–12 lượt; biến cố/cầu hôn/tòa án/cấp cứu 8–15 lượt; quan hệ dài hạn là chuỗi nhiều phiên theo ngày/quý/năm.
3. **Mỗi lượt có câu hỏi/lời thoại/tình huống và 3–5 đáp án** khác sắc thái. Đáp án khóa vẫn hiện khi là mục tiêu phấn đấu, kèm điều kiện mở.
4. **Không đáp án đúng tuyệt đối.** Mỗi lựa chọn có lợi ích, cái giá, rủi ro và hệ quả trì hoãn khác nhau.
5. **NPC có quyền từ chối, hoãn, đặt ranh giới, ghosting, chặn/báo cáo, đổi ý và chủ động kết thúc.** Quà/tiền/ngoại hình không mua đứt tình cảm.
6. **Tuổi và đồng thuận là khóa cứng.** Dating tình dục, tình một đêm, have sex, threesome/quan hệ mở và creator 18+ chỉ khi mọi người liên quan từ 18 tuổi, pack 18+ đã opt-in và đồng thuận rõ ràng. Trẻ em/thiếu niên chỉ có bạn bè/gia đình/trường học phù hợp tuổi.
7. **Địa lý quyết định pool.** Đang sống ở Việt Nam thì phần lớn NPC là người đang sống tại Việt Nam; người nước ngoài/du khách là thiểu số và tăng ở sân bay, khu du lịch, trường quốc tế, công ty đa quốc gia, sự kiện quốc tế.
8. **Không copy giao diện/logo/asset của Facebook, TikTok, Tinder.** Chỉ lấy mẫu bố cục quen thuộc: feed, profile, video dọc, swipe card, match, chat; tên app trong game nên là tên hư cấu, ví dụ FaceConnect, ClipTok, Matchly.
9. **Tương tác mạnh nhưng không spam.** Mật độ cao đến từ nhiều NPC có lý do, nhiều bối cảnh và chuỗi sâu; không phải thông báo vô nghĩa mỗi vài giây.

## 2. Kiến trúc hub Quan hệ và gặp gỡ

### 2.1. Điều hướng chính

Hub Quan hệ gồm 6 tab rõ ràng:

1. **Gặp gỡ hôm nay** — quota 10 random + 20 app, gợi ý bối cảnh theo nơi sống/giờ/mùa/nghề/mood.
2. **Danh bạ** — mọi NPC đã lưu, lọc Gia đình/Bạn bè/Hẹn hò/Công việc/Người quen/Ex/Đã chặn.
3. **Tin nhắn** — hộp thư hợp nhất từ điện thoại, app xã hội, dating, công việc; badge chưa đọc và trả lời nhanh.
4. **Lịch hẹn** — hẹn sắp tới, sinh nhật, kỷ niệm, lời hứa, hạn trả lời.
5. **Gia đình/Gia phả** — quan hệ huyết thống/hôn nhân, cây gia phả, thừa kế, họp mặt.
6. **Ký ức & mốc quan hệ** — timeline theo NPC, callback sắp tới, lời hứa/nợ/ân tình/xung đột chưa giải quyết.

Menu chính của game vẫn gọn. Hub này mở từ Quan hệ, điện thoại hoặc địa điểm; không thêm hàng loạt nút cấp cao nhất.

### 2.2. Màn hình “Gặp gỡ hôm nay”

Bố cục desktop:

- Cột trái: quota, bộ lọc mục đích (bạn bè/hẹn hò/công việc/sở thích/casual người lớn), khoảng cách, ngôn ngữ, độ tuổi hợp lệ, sở thích.
- Trung tâm: thẻ bối cảnh lớn có ảnh/scene/avatar NPC, địa điểm, giờ, chi phí, số lượt đối thoại dự kiến, mức rủi ro/cơ hội.
- Cột phải: NPC chủ động đang chờ, lịch hẹn hôm nay, người quen có thể giới thiệu, sự kiện sắp diễn ra.
- Hàng kênh: Random ngoài đời, Facebook-like, TikTok-like, Tinder-like, Công sở, Địa điểm hiện tại, Giới thiệu.

Mobile: quota cố định trên đầu, thẻ bối cảnh vuốt dọc, kênh dạng chip cuộn ngang, chi tiết mở bottom sheet; nút hành động không bị che bởi bottom dock.

### 2.3. Thẻ cơ hội gặp gỡ

Mỗi thẻ phải có:

- ảnh/scene địa điểm hoặc avatar/model NPC;
- tên hoặc mô tả ẩn danh nếu chưa biết tên;
- tuổi hợp lệ, thành phố/khoảng cách, quốc tịch/ngôn ngữ khi phù hợp;
- nghề/học vấn, sở thích, mục đích quan hệ;
- lý do hai người có thể gặp nhau;
- tín hiệu tương thích và cảnh báo red flag/lừa đảo nếu có;
- chi phí thời gian/tiền/năng lượng, quota sẽ dùng;
- số lượt chuỗi dự kiến, ví dụ `Chuỗi 4–6 lượt`;
- nút chính, nút bỏ qua, nút lưu để sau.

Không hiển thị toàn bộ chỉ số ẩn. Chỉ hiện tín hiệu người chơi có thể quan sát: phong cách, chủ đề chung, bạn chung, lịch trình, mức thân thiện ban đầu.

## 3. Bố cục từng kênh app

### 3.1. Facebook-like — mạng xã hội bạn bè/cộng đồng

Tên trong game: **FaceConnect** hoặc tên hư cấu tương đương.

Bố cục:

- Thanh trên: tìm kiếm người/nhóm/sự kiện, thông báo, Messenger-like inbox, avatar nhân vật.
- Cột trái: hồ sơ, bạn bè, nhóm, sự kiện, kỷ niệm, trang/creator đang theo dõi.
- Trung tâm: feed bài viết/ảnh/video ngắn; mỗi bài có NPC tác giả, bạn chung, nhóm chung, địa điểm, chủ đề.
- Cột phải: người có thể quen, bạn bè đang online, sự kiện gần nhà, sinh nhật sắp tới.
- Trang hồ sơ NPC: ảnh bìa/avatar, giới thiệu, quê quán/nơi sống, học vấn/nghề, bạn chung, ảnh, bài viết, sở thích, trạng thái quan hệ nếu công khai.
- Nhóm: câu lạc bộ sách, chạy bộ, công nghệ, nấu ăn, phụ huynh, đồng hương, nghề nghiệp; NPC đăng bài, bình luận qua lại, tổ chức offline.
- Sự kiện: workshop, triển lãm, tiệc sinh nhật, họp lớp, tình nguyện, hội chợ việc làm.

Hành động tốn 1/20 lượt app:

- gửi lời mời kết bạn cho người mới;
- bình luận mở đầu có chủ đích để làm quen;
- nhắn tin đầu tiên cho người chưa quen;
- tham gia nhóm mới nhằm gặp người;
- đăng ký sự kiện xã hội mới qua app.

Không tốn lượt: lướt feed, xem hồ sơ, thả cảm xúc cho bạn đã quen, trả lời bình luận trong chuỗi đang diễn ra.

Chuỗi đặc trưng:

1. Thấy bài viết/bình luận của NPC.
2. Chọn cách phản hồi: đồng cảm, hài hước, hỏi chuyên môn, chia sẻ trải nghiệm, im lặng/lưu lại.
3. NPC hoặc bạn chung phản ứng; có thể xuất hiện NPC phụ.
4. Chuyển sang chat riêng, mời vào nhóm, hẹn cafe/sự kiện, hoặc bị từ chối lịch sự.
5. Sau vài ngày NPC nhắc lại chủ đề cũ, giới thiệu bạn, mời sinh nhật, hoặc xa dần nếu không tương tác.

### 3.2. TikTok-like — video ngắn/creator/livestream

Tên trong game: **ClipTok** hoặc tên hư cấu tương đương.

Bố cục:

- Feed video dọc toàn màn hình, avatar NPC, tên kênh, caption, nhạc/chủ đề, hashtag, địa điểm.
- Cột hành động phải: thích, bình luận, lưu, chia sẻ, theo dõi, tặng quà creator khi hợp lệ.
- Tab: Dành cho bạn, Đang theo dõi, Gần đây, LIVE, Tìm kiếm.
- Hồ sơ creator: video, follower, ngách nội dung, lịch livestream, sản phẩm/affiliate, cộng đồng fan.
- Bình luận là nơi NPC tương tác lẫn nhau: fan, anti-fan, bạn bè creator, người quen của nhân vật.
- Livestream: chat chạy, câu hỏi chọn đáp án, quà, mini-game, collab, drama, bán hàng/affiliate.

Hành động tốn 1/20 lượt app:

- theo dõi creator mới để mở quan hệ;
- bình luận làm quen có chủ đích;
- gửi tin đầu tiên;
- vào livestream và tương tác mở đầu với creator/chủ phòng mới;
- tham gia thử thách/duet/collab với NPC mới.

Không tốn lượt: xem video, vuốt qua, thích video của người đã theo dõi, đọc bình luận, xem lại livestream đã tham gia.

Chuỗi đặc trưng:

1. Video của NPC chạm đúng sở thích/hoàn cảnh hiện tại.
2. Người chơi chọn bình luận, duet, chia sẻ cho bạn, hoặc chỉ lưu lại.
3. NPC ghim bình luận, trả lời video, mời live, hoặc fan của họ phản ứng.
4. Quan hệ có thể thành bạn bè, collab nghề nghiệp, hẹn hò, đối thủ, scandal, hoặc lừa đảo bán hàng.
5. Callback: NPC nhắc bình luận đầu tiên, video cũ viral lại, fan nhận ra nhân vật ngoài đời.

### 3.3. Tinder-like — app hẹn hò swipe/match

Tên trong game: **Matchly** hoặc tên hư cấu tương đương. Chỉ mở dating khi nhân vật đủ 18 tuổi; hồ sơ NPC cũng phải từ 18 tuổi.

Bố cục:

- Thẻ hồ sơ lớn: nhiều ảnh/avatar/model, tên, tuổi, khoảng cách, nghề, bio, sở thích, mục đích quan hệ, ngôn ngữ, trạng thái xác minh.
- Nút bỏ qua, thích, siêu thích; vuốt trái/phải/lên trên mobile, phím tắt trên desktop.
- Bộ lọc: khoảng cách, tuổi, giới tính/xu hướng phù hợp, mục đích, ngôn ngữ, sở thích, chỉ hồ sơ xác minh.
- Màn hình match: hai avatar, chủ đề mở đầu gợi ý từ hồ sơ/ký ức, nút nhắn ngay/để sau.
- Inbox match: tin chưa đọc, lượt trả lời, gợi ý hẹn cafe an toàn, cảnh báo lừa đảo.
- Hồ sơ chi tiết: lối sống, công việc, gia đình, quan điểm con cái/tiền bạc/tôn giáo nếu NPC công khai, red/green flag quan sát được.

Hành động tốn 1/20 lượt app:

- vuốt thích/bỏ qua/siêu thích một hồ sơ mới;
- gửi tin đầu tiên cho match mới nếu chưa từng tương tác;
- dùng boost/tăng hiển thị mở thêm hồ sơ trong ngày.

Không tốn lượt: xem ảnh, mở hồ sơ, đổi bộ lọc, nhắn tiếp match cũ, trả lời NPC chủ động.

Chuỗi đặc trưng:

1. Xem hồ sơ và chọn thích/bỏ qua/siêu thích.
2. Match hoặc không match; NPC có thể match muộn sau vài giờ/ngày game.
3. Mở đầu bằng câu hỏi dựa trên hồ sơ, không dùng câu tán tỉnh máy móc lặp lại.
4. Chat 4–10 lượt: sở thích, công việc, gia đình, ranh giới, mục đích, kế hoạch cuối tuần.
5. Hẹn cafe/gặp mặt, video call, tiếp tục chat, ghosting, chặn/báo cáo, hoặc phát hiện catfish/lừa đảo.
6. Sau gặp mặt: bạn bè, tìm hiểu, hẹn hò, casual/FWB/tình một đêm người lớn đồng thuận, hoặc kết thúc lịch sự.

### 3.4. Mạng xã hội nghề nghiệp/cộng đồng sở thích

Ngoài ba kênh chính, cùng quỹ 20 lượt app dùng cho:

- LinkedIn-like: kết nối đồng nghiệp, mentor, nhà tuyển dụng, đối tác.
- Discord/community-like: server game, học tập, nghề nghiệp, creator.
- App học ngôn ngữ, thể thao, tình nguyện, phụ huynh, đồng hương.
- Marketplace/freelance: khách hàng, cộng tác viên, người bán/mua.

Mỗi kênh có bố cục riêng nhưng dùng chung danh bạ, ký ức, quota và state machine quan hệ.

## 4. Random ngoài đời: 10 cơ hội mỗi ngày

### 4.1. Nguồn sinh cơ hội

10 lượt random không phải 10 lần bấm nút vô bối cảnh. Hệ thống sinh cơ hội từ:

- địa điểm nhân vật đang ở;
- giờ trong ngày, mùa, thời tiết, ngày lễ;
- nghề/học vấn, lịch trình, tiền, sức khỏe, mood, danh tiếng;
- gia đình/bạn bè/đồng nghiệp hiện có;
- vật phẩm/smart item đang sở hữu;
- sự kiện thành phố, biến cố gần đây, lời hứa và ký ức chưa khép;
- tầng lớp gia đình, khu dân cư, phương tiện di chuyển.

Ví dụ cơ hội:

- hàng xóm mới chuyển đến mượn thang, mời trà;
- người lạ ở cafe hỏi ổ cắm, để quên sách;
- đồng nghiệp phòng khác kẹt thang máy cùng nhân vật;
- bạn học cũ gặp lại ở hiệu sách;
- người chạy bộ cùng tuyến công viên bị trẹo chân;
- khách hàng cũ nhận ra nhân vật ở siêu thị;
- phụ huynh khác ở cổng trường;
- du khách hỏi đường bằng ngôn ngữ nhân vật biết;
- người bán hàng nhớ khẩu vị của nhân vật;
- NPC từng giúp đỡ quay lại trả ơn.

### 4.2. Cách tiêu lượt

- Ambient NPC xuất hiện trong scene không tự trừ lượt.
- Khi người chơi chọn bước vào tình huống, trừ 1/10 và mở chuỗi.
- Bỏ qua cơ hội không trừ lượt nhưng cơ hội có thể hết hạn; bỏ qua nhiều lần cùng loại làm giảm tần suất loại đó trong vài ngày.
- Nếu NPC chủ động bắt chuyện vì biến cố/ký ức, không trừ lượt; nếu đó là người lạ random do người chơi chọn tiếp cận, trừ lượt.
- Một cơ hội có thể có 1 NPC chính và 0–3 NPC phụ. NPC phụ chỉ thành character bền vững khi tương tác đủ sâu, được lưu danh bạ hoặc dính biến cố.

### 4.3. Chất lượng cơ hội

Không phải lượt nào cũng là người yêu tiềm năng. Phân bổ mục đích theo tuổi/hoàn cảnh:

- bạn bè/người quen;
- đồng nghiệp/mentor/khách hàng;
- hàng xóm/cộng đồng;
- hẹn hò nếu đủ tuổi và độc thân hoặc thỏa thuận quan hệ cho phép;
- người cần giúp đỡ/người có thể giúp nhân vật;
- đối thủ, người gây rắc rối, lừa đảo, ex/người quen cũ;
- họ hàng xa, bạn của gia đình, phụ huynh, giáo viên, bác sĩ, nhân viên dịch vụ.

Story Director tránh sinh 10 cơ hội giống nhau. Mỗi ngày tối đa 2 cơ hội cùng một archetype, trừ khi địa điểm/sự kiện đặc biệt giải thích được.

## 5. Làm quen công sở và mọi địa điểm

### 5.1. Công sở

Công sở là nguồn NPC bền vững mạnh nhất sau gia đình:

- sơ đồ tổ chức, phòng ban, level, sếp trực tiếp, đồng cấp, cấp dưới, mentor, HR, khách hàng, đối tác, bảo vệ, lao công, nhân viên canteen;
- bối cảnh: onboarding, họp, KPI, deadline, lỗi hệ thống, ăn trưa, cafe, thang máy, tăng ca, tiệc công ty, đào tạo, đánh giá, thăng chức, xung đột, tin đồn, nghỉ việc;
- mỗi ngày làm việc có 1 NPC chính tương tác sâu và 0–3 NPC phụ, không trừ quota random nếu là đồng nghiệp đã biết;
- làm quen người mới trong công ty qua dự án/liên phòng/sự kiện có thể dùng lượt random hoặc không tốn quota nếu do công việc bắt buộc;
- quan hệ công sở ảnh hưởng KPI, mentor, giới thiệu việc, cạnh tranh thăng chức, tình bạn, hẹn hò đồng nghiệp, scandal, nghỉ việc;
- NPC đồng nghiệp tương tác lẫn nhau: phe phái, giúp đỡ, nói xấu, cạnh tranh, yêu nhau, nghỉ việc, lập công ty riêng.

Chuỗi công sở mẫu 7 lượt:

1. Sếp giao KPI khó, đồng nghiệp mới đề nghị chia việc.
2. Người chơi chọn nhận hết, chia đều, nhờ mentor, thương lượng deadline, hoặc giấu lỗi cũ.
3. NPC phụ chen vào với thông tin khách hàng.
4. Giờ ăn trưa, đồng nghiệp hỏi chuyện gia đình/tiền bạc.
5. Khủng hoảng deadline, lựa chọn tăng ca hay giữ hẹn gia đình/người yêu.
6. Đánh giá kết quả, NPC nhớ ai đã giúp/ai đã đổ lỗi.
7. Callback vài tuần sau: giới thiệu dự án, cạnh tranh thăng chức, mời cafe ngoài giờ, hoặc xa cách.

### 5.2. Ma trận địa điểm

| Địa điểm | NPC thường gặp | Bối cảnh mở đầu | Chuỗi điển hình |
|---|---|---|---|
| Nhà/khu dân cư | hàng xóm, chủ nhà, shipper, bảo vệ, họ hàng | mượn đồ, tiếng ồn, mất điện, họp tổ dân phố | 3–8 lượt |
| Trường/đại học | bạn học, giáo viên, phụ huynh, câu lạc bộ | bài tập nhóm, thi cử, thể thao, lễ hội | 4–10 lượt |
| Công ty/coworking | đồng nghiệp, sếp, khách hàng, mentor | KPI, họp, ăn trưa, dự án | 4–12 lượt |
| Cafe/nhà hàng | khách quen, nhân viên, bạn của bạn | bàn bên, gọi món, để quên đồ | 3–8 lượt |
| Gym/sân thể thao | huấn luyện viên, bạn tập, đối thủ | sửa động tác, thách đấu, chấn thương | 3–8 lượt |
| Công viên/biển/núi | người chạy bộ, du khách, gia đình khác | thời tiết, lạc đường, thú cưng, picnic | 2–7 lượt |
| Chợ/siêu thị/mall | người bán, khách mua, nhân viên | mặc cả, hàng hết, thất lạc trẻ, khuyến mãi | 2–6 lượt |
| Bệnh viện/phòng khám | bác sĩ, y tá, bệnh nhân, người nhà | chờ khám, kết quả, chăm sóc, hóa đơn | 5–12 lượt |
| Ngân hàng/cơ quan | nhân viên, khách chờ, cán bộ | thủ tục, vay vốn, giấy tờ, xếp hàng | 3–8 lượt |
| Sân bay/ga/bến xe | du khách, nhân viên, người về quê | trễ chuyến, đổi vé, hành lý, jet lag | 2–8 lượt |
| Khách sạn/du lịch | lễ tân, hướng dẫn viên, khách khác | tour, phòng lỗi, lễ hội địa phương | 3–9 lượt |
| Bar/club/karaoke | bạn nhóm, bartender, người lạ | nhạc, sinh nhật, ghen tuông, an toàn về nhà | 3–9 lượt, khóa tuổi |
| Casino/đua xe/đua ngựa | người chơi, môi giới, nhân viên | thắng thua, vay nóng, nghi gian lận | 4–10 lượt, khóa tuổi/pháp lý |
| Tòa án/cảnh sát/tù | luật sư, thẩm phán, bạn tù, quản giáo | khai báo, cải tạo, thăm nuôi, hòa giải | 6–15 lượt |
| Nơi thờ tự/nghĩa trang | người chăm sóc, họ hàng, cộng đồng | giỗ, lễ, thiện nguyện, tang lễ | 3–8 lượt |
| Nông trại/garage/xưởng | nông dân, thợ, khách sửa xe | mùa vụ, hỏng máy, học nghề | 3–8 lượt |
| Showroom/cửa hàng | nhân viên bán hàng, khách khác | lái thử, mặc cả, bảo hành, quà tặng | 2–7 lượt |

Mỗi địa điểm phải có tối thiểu:

- 6 archetype NPC;
- 12 bối cảnh mở đầu;
- 4 chuỗi trung 4–8 lượt;
- 1 chuỗi dài hoặc biến cố;
- 3 vignette NPC–NPC;
- callback sau 1 ngày, 1 tuần, 1 quý và 1 năm khi phù hợp.

## 6. Tăng mạnh tương tác NPC theo 6 trụ cột

### 6.1. Trụ cột 1 — Storylet mô-đun theo trạng thái

Mỗi storylet gặp gỡ khai báo:

- điều kiện tuổi, địa điểm, giờ, mùa, tiền, stress, sức khỏe, nghề, quan hệ, danh tiếng, tầng lớp, vật phẩm, ký ức;
- trọng số, cooldown, once/repeatable, variant mở đầu;
- NPC chính/phụ, vai trò, mục tiêu, vùng nhạy cảm;
- lựa chọn, hệ quả tức thì/trì hoãn, ký ức tạo ra, callback tương lai;
- metadata dàn dựng camera/ánh sáng/biểu cảm/animation;
- quota cần dùng: random/app/không tốn.

Story Director chọn storylet khớp hoàn cảnh nhất, không random vô cớ. Ví dụ tiền thấp + stress cao thì hàng xóm nhắc tiền nhà, đồng nghiệp rủ tăng ca, người yêu hỏi kế hoạch; không sinh tiệc xa xỉ vô lý.

### 6.2. Trụ cột 2 — NPC đời sống riêng và trí nhớ callback

Mỗi NPC core/recurring có:

- mục tiêu ngắn/dài hạn;
- lịch trình ngày/tuần;
- gia đình, bạn bè, người yêu, đối thủ riêng;
- điều thích/ghét/sợ, giá trị, bí mật, vùng nhạy cảm;
- thay đổi nghề, nơi sống, sức khỏe, tài chính, quan hệ kể cả khi người chơi không tương tác;
- ký ức có cấu trúc: ai, việc gì, khi nào, ở đâu, cảm xúc, mức quan trọng, lời hứa/nợ/ân tình/xung đột.

Callback bắt buộc có lý do và thời điểm:

- sau 1 ngày: cảm ơn, hỏi thăm, gửi ảnh;
- sau 1 tuần: mời cafe, nhắc lời hứa, giới thiệu bạn;
- sau 1 quý: đổi việc, chuyển nhà, sinh nhật, trả nợ, ghen tuông;
- sau 1 năm+: gặp lại, cưới người khác, thành công/thất bại, nhắc chuyện cũ, hòa giải.

### 6.3. Trụ cột 3 — Đánh đổi không đáp án hoàn hảo

Mỗi chuỗi quan trọng có ít nhất một đánh đổi:

- giúp NPC tốn tiền/thời gian nhưng tăng tin tưởng;
- nói thật làm đau lòng nhưng giữ tôn trọng;
- hẹn hò người hấp dẫn nhưng khác giá trị gia đình/tiền bạc;
- thân với đồng nghiệp giúp KPI nhưng bị phe khác nghi ngờ;
- cho vay giữ quan hệ nhưng rủi ro mất tiền;
- từ chối giữ ranh giới nhưng NPC xa cách;
- ngoại tình/casual có lợi ích cảm xúc nhưng rủi ro phát hiện/bệnh/scandal;
- dành thời gian cho bạn bè làm giảm thời gian gia đình/công việc.

UI chỉ gợi ý loại hệ quả bằng icon tiền/thời gian/stress/quan hệ/rủi ro, không lộ toàn bộ kết quả.

### 6.4. Trụ cột 4 — Nhịp vi mô/chu kỳ/bước ngoặt

- **Vi mô hằng ngày:** chào hàng xóm, tin nhắn bất ngờ, đồng nghiệp rủ cafe, bạn cũ thả cảm xúc, NPC phụ nói chuyện trong scene.
- **Chu kỳ tuần/quý/năm:** sinh nhật, họp lớp, đánh giá KPI, lễ hội, kỷ niệm, hạn trả nợ, họp gia đình, mùa du lịch.
- **Bước ngoặt:** tỏ tình, cầu hôn, chia tay, sinh con, mất việc, bệnh nặng, phá sản, tù, chuyển quốc gia, NPC qua đời.
- Sau biến cố lớn có khoảng lặng hồi phục: NPC thân thiết chăm sóc, bữa cơm gia đình, đi dạo, không dồn thêm drama lớn ngay.

Mật độ mục tiêu:

- Mỗi ngày game có 2–5 tương tác vi mô có ý nghĩa ngoài quota gặp người mới.
- Mỗi tuần game có 1–3 chuỗi trung với NPC đã quen.
- Mỗi quý có 1 biến cố quan hệ/công việc/gia đình đáng nhớ, trừ giai đoạn khoảng lặng.
- Không quá 1 biến cố lớn cùng lúc nếu không có chuỗi nguyên nhân rõ ràng.

### 6.5. Trụ cột 5 — Đời thường ấm áp và kịch tính bất ngờ

Nội dung đời thường phải chiếm phần lớn:

- nấu ăn, dọn phòng, cafe, đi chợ, chăm thú cưng, sửa xe, học bài, tập gym, xem phim, về quê;
- NPC nhớ món ăn, bài hát, thói quen, ngày sinh nhật;
- khoảnh khắc nhỏ tạo nền cảm xúc trước biến cố;
- sau drama có hồi phục, xin lỗi, chăm sóc, thay đổi thói quen.

Tỷ lệ đề xuất: 60% đời thường/tích cực, 25% đánh đổi/căng thẳng vừa, 15% biến cố lớn/tiêu cực; điều chỉnh theo độ khó và hoàn cảnh, không biến mọi cuộc gặp thành bi kịch.

### 6.6. Trụ cột 6 — Bản sắc tích lũy và môi trường kể chuyện

Hành vi lặp tạo trait/danh tiếng:

- hay giúp đỡ: NPC tin tưởng, giới thiệu cơ hội;
- hay thất hứa/ghosting: NPC cảnh giác, bạn chung đồn thổi;
- hào phóng/quà đúng gu: quan hệ ấm hơn nhưng kỳ vọng tăng;
- kiểm soát/ghen tuông: NPC đặt ranh giới hoặc rời đi;
- chăm chỉ/mentor tốt: đồng nghiệp tìm đến;
- thức khuya/nghiện điện thoại/casino: gia đình/người yêu phản ứng.

Môi trường thay đổi:

- phòng bừa khi stress cao làm NPC đến nhà đánh giá khác;
- ảnh kỷ niệm, quà, nhẫn, đồ đôi, món đồ của ex xuất hiện trong nhà;
- bàn làm việc có ảnh gia đình/đồng nghiệp;
- điện thoại có wallpaper, chat ghim, thông báo theo quan hệ;
- nhà có thêm nôi/đồ trẻ em khi sinh con, phòng trống khi người thân mất/chuyển đi.

## 7. NPC chủ động và NPC tương tác lẫn nhau

### 7.1. NPC chủ động

NPC chủ động qua: gặp trực tiếp, tin nhắn, gọi điện, email, bình luận, story, livestream, thư mời sự kiện, giới thiệu qua bạn chung.

Lý do bắt buộc thuộc một trong các nhóm:

- nhớ chuyện cũ/callback;
- cần giúp đỡ hoặc muốn trả ơn;
- mục tiêu cá nhân: việc làm, học tập, kinh doanh, hẹn hò, gia đình;
- lịch trình/sự kiện: sinh nhật, lễ, họp, du lịch, chuyển nhà;
- cảm xúc: nhớ nhung, ghen, giận, muốn hòa giải;
- thông tin mới: tin đồn, cơ hội, cảnh báo lừa đảo, biến cố;
- quan hệ với NPC khác thay đổi.

Giới hạn chống spam:

- tối đa 3 thông báo chủ động quan trọng/ngày game ở nhịp thường;
- thông báo thấp gom theo buổi, không rung liên tục;
- giờ yên lặng theo lịch ngủ/làm việc, trừ cấp cứu;
- NPC bị từ chối rõ ràng giảm tần suất; quấy rối bị chặn/báo cáo;
- người chơi có thể chỉnh mức NPC chủ động: Ít/Thường/Nhiều, mặc định Thường.

### 7.2. NPC–NPC vignette

Mỗi scene đông người có thể có 1 vignette quan sát được:

- hai đồng nghiệp tranh luận KPI;
- cặp đôi ở cafe cãi nhau rồi làm hòa;
- fan tranh luận dưới video creator;
- hàng xóm giúp người già;
- bạn của người yêu ghen/đồn thổi;
- sếp khen một đồng nghiệp trước mặt nhân vật;
- gia đình NPC bàn chuyện cưới xin;
- khách hàng phàn nàn nhân viên.

Người chơi chọn: quan sát, chen vào giúp, bênh một phía, ghi nhớ thông tin, bỏ đi. Vignette tạo ký ức, mở quan hệ mới, thay đổi danh tiếng hoặc callback sau này. Không trừ quota nếu chỉ quan sát; nếu chủ động làm quen sâu với NPC mới thì dùng lượt random/app tùy kênh.

### 7.3. Mạng lưới quan hệ

NPC có quan hệ với nhau độc lập:

- bạn chung giới thiệu;
- ex của NPC là đồng nghiệp của nhân vật;
- người yêu ghen vì bạn thân;
- sếp là họ hàng của khách hàng;
- creator collab với đối thủ;
- hàng xóm đồn chuyện gia đình;
- bạn bè lập nhóm, đi du lịch, kinh doanh chung.

UI hồ sơ NPC hiện “Bạn chung”, “Cùng công ty”, “Cùng nhóm”, “Từng gặp tại…” khi người chơi đã biết thông tin đó.

## 8. Danh bạ và diễn biến quan hệ

### 8.1. Khi nào lưu danh bạ

NPC được đề xuất lưu danh bạ khi:

- match và chat qua ngưỡng mở đầu;
- trao đổi số/tài khoản;
- gặp ngoài đời và có tương tác tích cực/trung tính;
- đồng nghiệp/bạn học/hàng xóm cố định;
- được giới thiệu chính thức;
- dính biến cố, lời hứa, nợ, ân tình, xung đột quan trọng.

Người chơi có thể lưu, để sau, chặn, báo cáo. NPC cũng có thể từ chối cho liên lạc.

### 8.2. Hồ sơ danh bạ

Mỗi NPC có:

- avatar/model, tên, tuổi, nơi sống, nghề/học vấn;
- nguồn gặp, ngày gặp, địa điểm/kênh, bạn chung;
- giai đoạn quan hệ, chỉ số thân/thích/tin tưởng/tôn trọng/hấp dẫn/tương thích/ghen/cam kết;
- lịch sử chat/hẹn/quà/tiền/lời hứa;
- ký ức quan trọng và callback sắp tới;
- ghi chú người chơi tự viết, ghim, nhóm danh bạ;
- hành động: nhắn, gọi, hẹn, tặng quà, shopping cùng, cho/vay tiền, giới thiệu, tỏ tình, cầu hôn, chia tay, chặn/xóa.

### 8.3. State machine quan hệ

`Người lạ → Đã thấy hồ sơ/gặp mặt → Match/làm quen → Đã lưu danh bạ → Người quen → Bạn bè/Bạn thân → Talking → Hẹn hò → Bạn trai/bạn gái → Sống chung → Đính hôn → Hôn nhân`

Nhánh phụ:

- casual/FWB/tình một đêm người lớn;
- đồng nghiệp/mentor/đối tác;
- ex, co-parent, no-contact, blocked;
- quan hệ mở/polyamory theo thỏa thuận;
- xa cách, gặp lại sau nhiều năm.

Chuyển giai đoạn dựa trên nhiều chỉ số, lịch sử, mục tiêu NPC, hoàn cảnh và lựa chọn; không chỉ một thanh điểm. NPC có thể chủ động tỏ tình, cầu hôn, xin tiền, muốn có con, ghen, chia tay hoặc hòa giải.

### 8.4. Diễn biến sau gặp gỡ

Sau mỗi cuộc gặp, hệ thống lên lịch diễn biến:

- cảm ơn/nhắn lại;
- mời cafe/sự kiện;
- giới thiệu bạn;
- hỏi giúp đỡ;
- nhớ sinh nhật/kỷ niệm;
- xa cách nếu lâu không liên lạc;
- chuyển nhà/đổi việc/kết hôn với người khác;
- quay lại sau tháng/năm với ký ức cũ.

Không liên lạc lâu làm quan hệ nguội dần nhưng ký ức quan trọng vẫn còn. NPC không đứng yên chờ người chơi.

## 9. Chống spam, lặp, farm và an toàn

1. Cooldown theo NPC, archetype, địa điểm, chủ đề, kênh và loại biến cố.
2. Variant mở đầu theo giờ, mùa, thời tiết, mood, quan hệ, ký ức, nghề, tiền, sức khỏe.
3. Giảm hiệu quả khi lặp khen, tặng quà, nhắn tin, hẹn cùng một kiểu.
4. NPC nhận ra hành vi máy móc: copy câu tán tỉnh, tặng quà không đúng gu, chỉ nhắn khi cần tiền.
5. Seed khóa theo cuộc đời/nhánh/ngày/kênh để reload không reroll hồ sơ tốt hơn.
6. Quota ledger lưu: ngày game, kênh, NPC, hành động, thời gian, nguồn cộng thêm; chống reset bằng đổi múi giờ/reload/revert.
7. Lừa đảo/catfish/romance scam có tín hiệu kiểm chứng: hồ sơ xác minh, video call, bạn chung, yêu cầu tiền/crypto, giấy tờ, gặp nơi công cộng.
8. Quấy rối bị NPC chặn/báo cáo, giảm danh tiếng, có thể dẫn tới pháp lý/mặt tối.
9. Hẹn đầu an toàn: nơi công cộng, chia sẻ lịch trình cho người thân, tự về, không ép uống rượu/đi nơi riêng tư.
10. Nội dung 18+ chỉ người lớn đồng thuận, opt-in, fade-to-black; không explicit trên model 3D.

## 10. Dữ liệu và engine

### 10.1. Quota ledger

```ts
type EncounterQuotaDay = {
  lifeId: string;
  branchId: string;
  localDate: string; // YYYY-MM-DD theo thành phố hiện tại
  timezone: string;
  randomBase: 10;
  randomBonus: number;
  randomUsed: number;
  appBase: 20;
  appBonus: number;
  appUsed: number;
  appUsedByChannel: Record<string, number>;
  lastResetGameTime: string;
  entries: EncounterQuotaEntry[];
};

type EncounterQuotaEntry = {
  id: string;
  gameTime: string;
  pool: "random" | "app" | "free_proactive" | "free_existing" | "event";
  channel: string;
  npcId?: string;
  action: string;
  contextId: string;
  refunded: boolean;
};
```

Hoàn lượt chỉ khi lỗi hệ thống, NPC bị xóa do migration, hoặc hành động chưa thực sự bắt đầu. Không hoàn lượt vì match thất bại, NPC từ chối, ghosting hoặc kết quả xấu.

### 10.2. Encounter session

```ts
type EncounterSession = {
  id: string;
  npcIds: string[];
  primaryNpcId: string;
  channel: string;
  locationId?: string;
  contextTags: string[];
  quotaPool: "random" | "app" | "free";
  plannedTurns: [number, number];
  currentTurn: number;
  state: "opening" | "dialogue" | "choice" | "reaction" | "paused" | "resolved";
  memoriesCreated: string[];
  delayedEffects: string[];
  callbacksScheduled: string[];
};
```

### 10.3. Story Director

Director chấm điểm storylet theo:

- khớp trạng thái nhân vật;
- độ mới và cooldown;
- nhịp vi mô/chu kỳ/bước ngoặt;
- mật độ NPC gần đây;
- quota còn lại;
- địa điểm/giờ/mùa;
- ký ức sắp callback;
- độ khó và khoảng lặng sau biến cố;
- đa dạng archetype/giới tính/độ tuổi hợp lệ/nguồn gốc/mục đích.

Director không được sinh biến cố lớn chỉ vì còn quota. Quota là trần cơ hội, không phải nghĩa vụ phải dùng hết.

## 11. Khối lượng nội dung tối thiểu

Để người chơi cảm nhận rõ tương tác mạnh, bản triển khai đầu tiên cần tối thiểu:

- 10 cơ hội random/ngày và 20 lượt app/ngày hoạt động thật;
- 3 bố cục app riêng: Facebook-like, TikTok-like, Tinder-like;
- 17 nhóm địa điểm có NPC/bối cảnh riêng;
- 60 vai NPC;
- 180 chuỗi ngắn 1–3 lượt;
- 160 chuỗi trung 4–8 lượt;
- 80 chuỗi dài 8–15 lượt;
- 40 chuỗi đời nhiều phiên;
- 120 vignette NPC–NPC;
- 600 biến thể mở đầu;
- 180 callback ký ức;
- 90 bối cảnh công sở/trường học/gia đình;
- 90 bối cảnh app/mạng xã hội/dating;
- mỗi kênh app có ít nhất 30 archetype hồ sơ/bài viết/video và 20 chuỗi chat.

Nội dung phải là storylet dữ liệu có điều kiện/biến thể, không hard-code một đoạn thoại cho mọi NPC.

## 12. Thứ tự triển khai

### Đợt 1 — Quota và kênh gặp gỡ

- Quota ledger 10 random + 20 app, UI quota, reset ngày, chống reload/reroll.
- Hub Gặp gỡ hôm nay, danh bạ, inbox, lịch hẹn.
- Ba bố cục Facebook-like/TikTok-like/Tinder-like nguyên bản.
- Random ngoài đời theo địa điểm hiện tại, công sở, cafe, công viên, trường học, gym, mall.
- Chuỗi đối thoại 3–8 lượt, lưu danh bạ, NPC chủ động cơ bản.

### Đợt 2 — NPC sống và mạng lưới

- NPC core/recurring có lịch trình, mục tiêu, gia đình, quan hệ NPC–NPC.
- Vignette NPC–NPC, bạn chung giới thiệu, tin đồn, phe phái công sở.
- Callback 1 ngày/1 tuần/1 quý/1 năm.
- Mọi địa điểm có archetype/bối cảnh riêng.
- Diễn biến quan hệ đầy đủ từ làm quen tới hôn nhân/ex/gặp lại.

### Đợt 3 — Cân bằng dài hạn

- Mô phỏng nhiều seed/độ khó: số NPC mới, match, ghosting, bạn bè bền, hẹn hò, xung đột, spam, lặp nội dung.
- Điều chỉnh trọng số Story Director, cooldown, chất lượng pool theo thành phố/quốc gia.
- Audit screenshot desktop/mobile từng kênh, địa điểm, quota hết lượt, danh bạ, chat nhiều lượt.

## 13. Acceptance tests

### Quota

- **RQ-01:** Ngày mới bắt đầu với đúng `Random 10/10` và `App 20/20` hiển thị ở hub Quan hệ và điện thoại.
- **RQ-02:** Bấm bắt chuyện một cơ hội random trừ đúng 1 lượt; toàn bộ chuỗi đối thoại sau đó không trừ thêm.
- **RQ-03:** Vuốt/thích/bỏ qua/theo dõi/bình luận làm quen trên app trừ đúng 1/20 lượt app dùng chung.
- **RQ-04:** Dùng lượt ở Facebook-like, TikTok-like và Tinder-like đều giảm cùng quỹ 20, UI phân rã đúng theo kênh.
- **RQ-05:** Xem hồ sơ/video/feed, đổi bộ lọc, mở ảnh không trừ lượt.
- **RQ-06:** Nhắn tiếp match cũ, danh bạ cũ, đồng nghiệp cũ và trả lời NPC chủ động không trừ quota gặp người mới.
- **RQ-07:** Hết 10 random thì không mở thêm người mới qua random, nhưng vẫn tương tác được với danh bạ/gia đình/đồng nghiệp/NPC chủ động.
- **RQ-08:** Hết 20 app thì không vuốt/thích hồ sơ mới, nhưng vẫn chat match cũ và xem nội dung.
- **RQ-09:** Qua 00:00 giờ địa phương game, quota reset đúng 10/20; lượt thừa hôm trước không cộng dồn.
- **RQ-10:** Reload, đổi tab, tua tốc độ, bay đổi múi giờ và revert không farm thêm quota trong cùng chu kỳ/nhánh.
- **RQ-11:** Bonus từ sự kiện/kỹ năng/danh tiếng hiển thị nguồn và trần cộng thêm; không âm thầm thay đổi quota gốc.
- **RQ-12:** NPC từ chối/ghosting/match thất bại không hoàn lượt; lỗi hệ thống chưa mở chuỗi thì hoàn lượt và ghi ledger.

### Bố cục kênh app

- **RQ-13:** Facebook-like có feed, nhóm, sự kiện, hồ sơ, bạn chung, người có thể quen và inbox; bố cục nguyên bản, không logo/asset Facebook.
- **RQ-14:** TikTok-like có feed video dọc, hồ sơ creator, bình luận, livestream, theo dõi/duet/collab; bố cục nguyên bản.
- **RQ-15:** Tinder-like có thẻ hồ sơ, vuốt thích/bỏ qua/siêu thích, bộ lọc, match, inbox và cảnh báo an toàn; chỉ NPC/người chơi từ 18 tuổi.
- **RQ-16:** Mỗi kênh có pool, bối cảnh, archetype và chuỗi chat riêng; không dùng cùng một danh sách NPC đổi màu giao diện.
- **RQ-17:** Hồ sơ NPC trên app nối đúng avatar/model/tính cách/ký ức khi gặp ngoài đời và lưu danh bạ.
- **RQ-18:** App hiển thị quota còn lại, giờ reset, điều kiện tuổi/nơi sống và hành động nào sẽ trừ lượt trước khi bấm.

### Random, công sở và địa điểm

- **RQ-19:** 10 cơ hội random trong ngày sinh từ địa điểm/giờ/mùa/nghề/mood/hoàn cảnh, không phải 10 thẻ giống nhau.
- **RQ-20:** Ambient NPC trong scene không tự trừ lượt; chỉ trừ khi người chơi bước vào cơ hội làm quen mới.
- **RQ-21:** Công sở mỗi ngày làm việc có NPC chính/phụ, sơ đồ tổ chức, KPI, ăn trưa, mentor, xung đột và callback; đồng nghiệp cũ không tốn quota.
- **RQ-22:** Ít nhất 17 nhóm địa điểm có NPC, bối cảnh, hotspot/hành động và chuỗi riêng theo ma trận.
- **RQ-23:** Sống ở Việt Nam thì pool chủ yếu là người đang sống tại Việt Nam; khu du lịch/sân bay/công ty đa quốc gia có tỷ lệ nước ngoài cao hơn rõ ràng.
- **RQ-24:** NPC mới có ngoại hình/tên/ngôn ngữ/trang phục phù hợp nguồn gốc/nơi sống, có biến thiên và thiểu số/nhập cư hợp lý.
- **RQ-25:** Bỏ qua cơ hội không trừ lượt; cơ hội hết hạn hoặc biến đổi theo thời gian, không đứng yên vô hạn.

### Chuỗi tương tác nhiều lượt

- **RQ-26:** Làm quen thường có 3–6 lượt; bạn bè/đồng nghiệp/gia đình 4–8 lượt; hẹn hò/phỏng vấn/khám bệnh 6–12 lượt; biến cố lớn 8–15 lượt.
- **RQ-27:** Mỗi lượt có bối cảnh, avatar/mood NPC, câu hỏi/lời thoại và 3–5 đáp án khác sắc thái.
- **RQ-28:** Đáp án khác nhau dẫn tới phản ứng, chỉ số, ký ức và nhánh tiếp theo khác nhau; không có đáp án đúng tuyệt đối cho mọi NPC.
- **RQ-29:** NPC có thể hỏi tiếp, đổi chủ đề, hoãn, từ chối, đặt ranh giới, ghosting, chặn/báo cáo hoặc chủ động hẹn tiếp.
- **RQ-30:** Reload giữa chuỗi vẫn tiếp tục đúng lượt, NPC, lựa chọn trước và quota đã trừ.
- **RQ-31:** Chuỗi dài có tiến trình, lịch sử hội thoại, quan hệ trước/sau và tóm tắt kết quả/ký ức mới.
- **RQ-32:** Hành động lặp đơn giản có chế độ nhanh, nhưng gặp gỡ/quan hệ quan trọng không bị rút thành một nút bấm.

### 6 trụ cột

- **RQ-33:** Storylet chỉ kích hoạt khi khớp trạng thái tiền/stress/sức khỏe/nghề/địa điểm/quan hệ/ký ức; kiểm chứng bằng ít nhất 3 trạng thái nhân vật khác nhau.
- **RQ-34:** NPC có mục tiêu, lịch trình, gia đình, bí mật, vùng nhạy cảm và thay đổi ngoài màn hình.
- **RQ-35:** Lời hứa/nợ/ân tình/xung đột tạo callback sau 1 ngày, 1 tuần, 1 quý hoặc 1 năm đúng ngữ cảnh.
- **RQ-36:** Chuỗi quan trọng có đánh đổi lợi ích/cái giá và hệ quả trì hoãn, không chỉ cộng điểm quan hệ.
- **RQ-37:** Nhịp vi mô/chu kỳ/bước ngoặt được Story Director điều tiết; sau biến cố lớn có khoảng lặng hồi phục.
- **RQ-38:** Đời thường ấm áp chiếm phần lớn tương tác; drama lớn không spam liên tục.
- **RQ-39:** Thói quen thất hứa/ghosting/hào phóng/kiểm soát/chăm chỉ tạo trait, danh tiếng, tin đồn và phản ứng NPC khác nhau.
- **RQ-40:** Nhà/phòng/điện thoại/vật phẩm phản ánh quan hệ và lịch sử: ảnh, quà, đồ đôi, phòng bừa, nôi trẻ em, đồ của ex.

### NPC chủ động và NPC–NPC

- **RQ-41:** NPC chủ động nhắn/bắt chuyện có lý do rõ ràng từ ký ức, mục tiêu, sự kiện, cảm xúc hoặc thông tin mới.
- **RQ-42:** Thông báo chủ động bị giới hạn chống spam, có giờ yên lặng, gom thông báo thấp và trả lời nhanh bằng đáp án chọn.
- **RQ-43:** NPC bị từ chối rõ ràng giảm tần suất; quấy rối bị chặn/báo cáo và ảnh hưởng danh tiếng/pháp lý.
- **RQ-44:** Scene đông người có vignette NPC–NPC quan sát/chen vào/bênh một phía/bỏ đi.
- **RQ-45:** NPC có quan hệ với nhau: bạn chung, ex, đồng nghiệp, phe phái, creator collab, tin đồn và giới thiệu người mới.
- **RQ-46:** NPC core/recurring đổi việc, chuyển nhà, yêu/kết hôn/chia tay, bệnh, thành công/thất bại khi người chơi không tương tác.

### Danh bạ và diễn biến quan hệ

- **RQ-47:** Match/gặp mặt đủ ngưỡng đề xuất lưu danh bạ; NPC có thể từ chối cho liên lạc.
- **RQ-48:** Danh bạ lọc được Gia đình/Bạn bè/Hẹn hò/Công việc/Người quen/Ex/Đã chặn, có tìm kiếm/ghim/ghi chú/badge.
- **RQ-49:** Hồ sơ NPC hiện nguồn gặp, ngày gặp, bạn chung, giai đoạn, chỉ số, lịch sử chat/hẹn/quà/tiền/lời hứa và callback sắp tới.
- **RQ-50:** Quan hệ diễn biến qua làm quen, bạn bè, talking, hẹn hò, bạn trai/bạn gái, sống chung, cầu hôn, hôn nhân hoặc nhánh casual/ex/no-contact.
- **RQ-51:** NPC chủ động tỏ tình/cầu hôn/xin tiền/muốn có con/ghen/làm hòa/chia tay theo tính cách, mục tiêu và ký ức.
- **RQ-52:** Không liên lạc lâu làm quan hệ nguội dần; NPC có thể chuyển đi, yêu người khác hoặc quay lại sau nhiều năm.
- **RQ-53:** Cho tiền/vay/quà/shopping/nhẫn có lịch sử, phản ứng theo sở thích/quan hệ và hệ quả tin tưởng/danh tiếng.
- **RQ-54:** Tình một đêm/FWB/threesome/quan hệ mở chỉ người lớn đồng thuận, opt-in 18+, fade-to-black, có an toàn/aftercare/hậu quả.
- **RQ-55:** Have sex có lựa chọn tránh thai/muốn con; mang thai/sinh con nối đúng gia phả, chăm con và timeline.

### An toàn, cân bằng, UI và lưu trữ

- **RQ-56:** Trẻ em/thiếu niên không vào dating tình dục, tình một đêm, creator 18+ hoặc bối cảnh người lớn; NPC trẻ em không xuất hiện trong pool hẹn hò.
- **RQ-57:** Catfish/romance scam/lừa đảo tiền/crypto có tín hiệu kiểm chứng, lựa chọn báo cáo và hậu quả nếu bỏ qua cảnh báo.
- **RQ-58:** Hẹn đầu có lựa chọn nơi công cộng, chia sẻ lịch trình, tự về, từ chối rượu/nơi riêng tư và chặn/báo cáo.
- **RQ-59:** Lặp khen/quà/nhắn/vuốt cùng kiểu giảm hiệu quả; NPC nhận ra hành vi máy móc và quota/seed chống farm.
- **RQ-60:** Mô phỏng nhiều seed báo số NPC mới, match, ghosting, bạn bè bền, hẹn hò, xung đột, thông báo chủ động và tỷ lệ lặp nội dung theo độ khó.
- **RQ-61:** Desktop hub Quan hệ hiện quota, kênh, thẻ bối cảnh, NPC chủ động, lịch hẹn và danh bạ mà không che nhân vật/diorama quá mức.
- **RQ-62:** Mobile quota cố định, thẻ vuốt được, bottom sheet không che nút hành động, vùng bấm tối thiểu khoảng 44px, không tràn ngang.
- **RQ-63:** Screenshot nghiệm thu gồm hub quota, Facebook-like, TikTok-like, Tinder-like, công sở, cafe, danh bạ, chat nhiều lượt và trạng thái hết quota.
- **RQ-64:** Save/reload/revert/nhánh giữ đúng quota ledger, NPC, avatar, ký ức, danh bạ, lịch hẹn, callback và chuỗi đang dang dở.
- **RQ-65:** Timeline/Life Recap ghi mốc gặp gỡ, match, lưu danh bạ, hẹn hò, cầu hôn, chia tay, callback quan trọng và NPC qua đời.
- **RQ-66:** Điện thoại, hub Quan hệ, địa điểm, công ty, gia phả và storylet dùng cùng một NPC ID/avatar/ký ức, không sinh bản sao mâu thuẫn.

## 14. Điều kiện nghiệm thu tổng thể

Chỉ nghiệm thu khi builder chứng minh bằng lái UI thật và số đo:

1. Ngày mới có đúng 10 lượt random và 20 lượt app dùng chung, hiển thị rõ và trừ đúng hành động.
2. Ba kênh Facebook-like/TikTok-like/Tinder-like có bố cục, pool và chuỗi riêng.
3. Công sở và các địa điểm chính đều có NPC/bối cảnh/chuỗi nhiều lượt, không chỉ danh sách nút.
4. NPC chủ động, NPC–NPC, ký ức/callback và mạng lưới bạn chung hoạt động thật.
5. Danh bạ và quan hệ diễn biến sau gặp gỡ, không dừng ở match/chat một lần.
6. 6 trụ cột thể hiện trong storylet, đánh đổi, nhịp, đời thường, trait/môi trường và callback.
7. Hết quota vẫn chơi quan hệ cũ được; reload/revert/đổi múi giờ không farm lượt.
8. Screenshot desktop/mobile và mô phỏng seed chứng minh mật độ tương tác cao nhưng không spam/lặp máy móc.
