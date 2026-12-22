# Một Đời — Hệ gặp gỡ, làm quen và danh bạ

> Đặc tả triển khai cho builder. Mục tiêu: người chơi gặp người mới qua app mạng xã hội/dating, cafe và địa điểm thật; NPC được random theo nơi đang sống, có đời sống/ký ức riêng, được lưu vào danh bạ và tiếp tục diễn biến thành bạn bè, hẹn hò, tình một đêm người lớn đồng thuận, người yêu, bạn đời, người quen cũ hoặc mối quan hệ rạn nứt. File này không tự chứng minh tính năng đã có trong game.

## 1. Nguyên tắc bất biến

- [ ] Gặp gỡ là một hệ thống sống, không phải nút bấm sinh NPC dùng một lần. Mọi NPC đã match, trò chuyện đáng kể, gặp ngoài đời hoặc trao đổi liên lạc đều có `id` bền vững và có thể quay lại sau nhiều tháng/năm.
- [ ] NPC có quốc tịch/nguồn gốc, nơi cư trú hiện tại, thành phố gốc, ngôn ngữ, nghề/học tập, lịch sinh hoạt, tính cách, mục tiêu, ranh giới, trạng thái quan hệ và ký ức riêng.
- [ ] Random theo **nơi nhân vật chính đang sống/đang có mặt**, không chỉ quốc tịch của nhân vật chính. Sống ở Việt Nam thì phần lớn người gặp là người đang sống tại Việt Nam; đi du lịch/du học/chuyển cư thì pool thay đổi theo thành phố hiện tại.
- [ ] “Người nước ngoài” được hiểu theo nhiều lớp: quốc tịch khác, sinh ra ở nước khác, mới chuyển đến, du khách, du học sinh, lao động nước ngoài, con lai/nhập cư thế hệ hai. Không suy quốc tịch chỉ từ ngoại hình.
- [ ] Tỷ lệ theo bối cảnh phải có nhiễu tự nhiên theo seed, giờ, mùa, địa điểm, sự kiện và mạng lưới xã hội; không ra đúng một tỷ lệ cứng trong mọi phiên.
- [ ] Người chơi có quyền lọc, bỏ qua, chặn, báo cáo, đặt ranh giới và dừng tương tác. NPC cũng có quyền từ chối, ghost, bận, không hợp hoặc rút đồng thuận.
- [ ] Dating/tình một đêm/thoại 18+ chỉ dành cho nhân vật và NPC trưởng thành theo tuổi hợp lệ trong game, pack 18+ đã opt-in; cảnh thân mật fade-to-black, không explicit trên model 3D.
- [ ] Không thưởng quấy rối, ép buộc, theo dõi, lừa đảo, phát tán ảnh riêng tư hoặc quan hệ khi một bên say/không đủ khả năng đồng thuận.
- [ ] Mọi random dùng seed lưu trong save; cùng seed + cùng lựa chọn tái lập được để kiểm thử, nhưng UI không lộ công thức thô.

## 2. Kênh gặp gỡ

### 2.1. App mạng xã hội

- [ ] Gặp qua bài đăng, bình luận, story, livestream, nhóm sở thích, cộng đồng nghề nghiệp, sự kiện online, bạn chung, gợi ý kết bạn và hashtag địa phương.
- [ ] Hồ sơ hiển thị ảnh/avatar/model, tên hiển thị, tuổi trưởng thành nếu thuộc dating, thành phố/khoảng cách tương đối, nghề/học tập, sở thích, ngôn ngữ, trạng thái quan hệ công khai, mức xác minh và bạn chung.
- [ ] Hành động: theo dõi, thích, bình luận, nhắn tin làm quen, gửi lời mời kết bạn, tham gia nhóm, mời cafe/sự kiện, bỏ qua, chặn/báo cáo.
- [ ] NPC phản hồi theo lịch online, tính cách, mức độ quen biết, nội dung tin nhắn và danh tiếng của người chơi; không phải ai cũng trả lời ngay.
- [ ] Tin nhắn đầu tiên có lựa chọn phong cách: lịch sự, hài hước, hỏi về sở thích chung, thẳng thắn tìm hẹn hò, chỉ kết bạn. Lời mở đầu thô lỗ/spam làm giảm thiện cảm và có thể bị báo cáo.
- [ ] Có cơ chế thuật toán: tương tác đều, nội dung chất lượng và sở thích chung tăng cơ hội; spam, đăng nội dung gây tranh cãi, scandal hoặc bị báo cáo làm giảm hiển thị.

### 2.2. App dating

- [ ] Chỉ mở cho người trưởng thành; hồ sơ có mục đích rõ: kết bạn, hẹn hò nghiêm túc, tìm hiểu nhẹ nhàng, tình một đêm, chưa xác định. Người chơi và NPC đều khai báo mục đích, ranh giới và mức sẵn sàng gặp ngoài đời.
- [ ] Bộ lọc: khoảng cách, độ tuổi trưởng thành, ngôn ngữ, mục đích, sở thích, lối sống, hút thuốc/rượu, con cái, tôn giáo/lối sống nếu NPC công khai, chỉ người địa phương/du khách, đã xác minh.
- [ ] Swipe/thích/bỏ qua/siêu thích có giới hạn lượt theo ngày và độ khó; không biến thành máy farm match vô hạn.
- [ ] Match hai chiều mới mở chat đầy đủ. Trước match chỉ có tương tác giới hạn theo luật app.
- [ ] Điểm tương thích hiển thị dạng gợi ý, không phải bảo đảm: sở thích, mục đích, khoảng cách, ngôn ngữ, lịch sống, giá trị, tính cách và lịch sử tương tác.
- [ ] NPC có thể unmatch, tạm ẩn hồ sơ, đổi mục đích, bận công việc, đang tìm hiểu người khác hoặc ngừng dùng app.
- [ ] Cảnh báo an toàn trước gặp ngoài đời: gặp nơi công cộng, báo bạn bè, tự di chuyển, không chuyển tiền, xác minh danh tính.

### 2.3. Cafe và địa điểm ngoài đời

- [ ] Gặp tại cafe, quán ăn, công viên, thư viện, gym, lớp học, workshop, concert, lễ hội, chợ, trung tâm thương mại, nơi làm việc, trường học, câu lạc bộ, sự kiện thể thao, du lịch ngoại ô, quán bar/club nếu đủ tuổi.
- [ ] Mỗi địa điểm có pool NPC riêng theo giờ, ngày trong tuần, mùa, sự kiện, mức giá và khu vực. Cafe gần trường nhiều sinh viên; cafe business nhiều dân văn phòng; khu du lịch nhiều du khách; gym nhiều người tập đều; thư viện yên tĩnh và khó bắt chuyện hơn.
- [ ] Hành động bắt chuyện phải hợp bối cảnh: hỏi món/gợi ý sách/thiết bị/lớp học/sự kiện, nhờ chụp ảnh, tham gia hoạt động chung, giới thiệu qua bạn chung. Không phải địa điểm nào cũng cho tán tỉnh trực tiếp.
- [ ] NPC đang bận, đi cùng người yêu/gia đình, đeo tai nghe, làm việc hoặc không muốn giao tiếp có thể từ chối lịch sự; tiếp tục làm phiền gây mất thiện cảm, bị nhân viên/bảo vệ nhắc hoặc báo cáo.
- [ ] Gặp ngoài đời có thể trao đổi mạng xã hội/số điện thoại, hẹn lần sau, chỉ chào rồi thôi, hoặc trở thành người quen hay gặp lại tại địa điểm quen.
- [ ] Địa điểm quen tạo callback: nhân viên cafe nhớ món, bạn tập gym hỏi tiến độ, người ở thư viện nhắc cuốn sách, hàng xóm gặp ở chợ.

### 2.4. Kênh gián tiếp

- [ ] Bạn chung giới thiệu, đồng nghiệp, bạn học, họ hàng mai mối, cộng đồng tôn giáo/từ thiện, câu lạc bộ, lớp kỹ năng, sự kiện nghề nghiệp, du lịch nhóm.
- [ ] Giới thiệu qua người quen tăng tin tưởng ban đầu nhưng cũng tăng áp lực xã hội nếu xử lý tệ.
- [ ] NPC trong danh bạ có thể giới thiệu người mới, cảnh báo về người có lịch sử xấu hoặc ghen/tò mò tùy quan hệ.

## 3. Pool random theo quốc gia/thành phố và tỷ lệ đề xuất

### 3.1. Cách tính pool

Pool ứng viên được tạo theo thứ tự:

1. Thành phố/khu vực nhân vật đang có mặt.
2. Kênh gặp: app, cafe, địa điểm, sự kiện, bạn chung.
3. Giờ/ngày/mùa và lịch NPC.
4. Bộ lọc người chơi và mục đích của NPC.
5. Mạng lưới xã hội: bạn chung, nghề, trường, sở thích, cộng đồng.
6. Độ khó và seed.

Mỗi ứng viên có các trường tối thiểu:

- `residenceCountry`, `residenceCity`, `nationality`, `originCountry`, `migrationStatus`: bản địa, nhập cư lâu năm, mới chuyển đến, du học sinh, lao động nước ngoài, du khách, con lai/thế hệ hai.
- `languages`, `languageFluency`, `localKnowledge`, `stayUntil` nếu là du khách/du học sinh.
- `age`, `occupationOrStudy`, `schedule`, `personality`, `goals`, `boundaries`, `relationshipStatus`, `datingIntent`.
- `appearanceProfile` phù hợp nguồn gốc/gia đình/văn hóa, có biến thiên tự nhiên; không dùng một khuôn mẫu cho cả quốc gia.
- `verification`, `trustSignals`, `riskFlags` ẩn/hiện tùy mức độ quen biết.

### 3.2. Tỷ lệ nền đề xuất

Tỷ lệ dưới đây là **trọng số khởi điểm để cân bằng**, không phải số liệu nhân khẩu học thật của từng thành phố. Builder nên cho phép dữ liệu thành phố ghi đè khi có thông tin mô phỏng riêng.

| Bối cảnh | Người bản địa/định cư lâu năm | Nhập cư/con lai/thế hệ hai | Du học/lao động nước ngoài | Du khách ngắn hạn |
|---|---:|---:|---:|---:|
| Thành phố thường, khu dân cư | 86% | 8% | 4% | 2% |
| Thủ đô/đô thị lớn | 76% | 12% | 8% | 4% |
| Khu trung tâm/business | 70% | 13% | 12% | 5% |
| Khu du lịch/phố Tây/bãi biển nổi tiếng | 55% | 10% | 10% | 25% |
| Sân bay/khách sạn/hub quốc tế | 45% | 10% | 15% | 30% |
| Trường quốc tế/đại học lớn | 62% | 12% | 22% | 4% |
| Công ty đa quốc gia/khu công nghiệp FDI | 68% | 10% | 20% | 2% |
| Thị trấn/nông thôn ít du lịch | 94% | 4% | 1% | 1% |
| Lễ hội quốc tế/sự kiện lớn | 60% | 10% | 10% | 20% |
| App dating bật chế độ du lịch/passport | 45% | 10% | 15% | 30% |

Ví dụ Việt Nam:

- Sống ở khu dân cư TP.HCM/Hà Nội/Đà Nẵng: khoảng **84–90%** người Việt hoặc định cư lâu năm tại Việt Nam, **10–16%** còn lại chia cho nhập cư, du học/lao động nước ngoài và du khách.
- Cafe khu du lịch Đà Nẵng/Nha Trang/Phú Quốc/phố cổ: người nước ngoài/du khách có thể lên **20–35%**.
- App dating tại Việt Nam mặc định: khoảng **80–88%** hồ sơ đang sống tại Việt Nam, **12–20%** nước ngoài/du khách/người sắp đến; nếu bật bộ lọc “chỉ người địa phương” thì tỷ lệ nước ngoài giảm mạnh nhưng không tuyệt đối bằng 0 nếu hồ sơ khai sai vị trí.
- Khi nhân vật đi nước ngoài, tỷ lệ đảo theo nước đến: phần lớn là người bản địa/định cư tại nước đó, nhân vật chính là thiểu số nước ngoài và có thể gặp cộng đồng đồng hương với tỷ lệ nhỏ.

### 3.3. Điều chỉnh tỷ lệ theo kênh

- **Bạn chung/gia đình/đồng nghiệp:** thiên về cùng quốc gia, thành phố, ngôn ngữ và vòng xã hội; người nước ngoài ít hơn nền khoảng 30–60% tương đối.
- **App mạng xã hội:** phụ thuộc ngôn ngữ giao diện, nhóm tham gia và nội dung người chơi đăng; tham gia nhóm expat/du học/ngoại ngữ làm tăng người nước ngoài.
- **App dating:** phụ thuộc bộ lọc khoảng cách/mục đích/ngôn ngữ; hồ sơ du lịch xuất hiện nhiều hơn ở thành phố du lịch và cuối tuần/lễ.
- **Cafe/địa điểm:** phụ thuộc khu vực, giá, giờ và sự kiện; không dùng cùng pool cho mọi quán.
- **Sự kiện quốc tế:** tăng du khách, diễn giả, nghệ sĩ, vận động viên và người làm việc ngắn hạn.
- **Cộng đồng đồng hương ở nước ngoài:** tăng người cùng quốc tịch/ngôn ngữ nhưng vẫn là nhóm thiểu số trừ khi địa điểm chuyên biệt.

### 3.4. Chống lặp và chống pool vô lý

- [ ] Không sinh trùng khuôn mặt/tên/tính cách liên tục; có bộ nhớ ứng viên đã bỏ qua, đã chặn, đã match và đã gặp.
- [ ] Người đã chặn/báo cáo không quay lại bằng tài khoản mới trừ biến cố quấy rối có lựa chọn xử lý an toàn.
- [ ] NPC du khách có ngày rời đi; NPC du học/lao động có thời hạn visa/hợp đồng; quan hệ xa phải xử lý múi giờ, chi phí, visa và kế hoạch gặp lại.
- [ ] Ngôn ngữ không tương thích làm giảm chất lượng chat, tăng hiểu lầm; học ngoại ngữ hoặc dùng dịch tự động cải thiện nhưng không hoàn hảo.
- [ ] Khoảng cách ảnh hưởng thời gian/chi phí hẹn; app không gợi ý người ở quá xa trừ chế độ du lịch hoặc bộ lọc mở rộng.
- [ ] Độ tuổi, mục đích và ranh giới không khớp bị loại khỏi dating; app xã hội/kết bạn vẫn có thể gặp đa dạng tuổi nhưng khóa nội dung người lớn.

## 4. Hồ sơ NPC và chỉ số quan hệ

### 4.1. Hồ sơ hiển thị theo mức quen biết

- **Người lạ:** ảnh/avatar, tên hiển thị, thành phố/khoảng cách, sở thích công khai, mục đích, ngôn ngữ, dấu xác minh.
- **Đã match/làm quen:** nghề/học tập, lịch rảnh tương đối, tính cách thể hiện qua chat, bạn chung, sở thích sâu hơn.
- **Đã lưu danh bạ:** số điện thoại/mạng xã hội trong game, sinh nhật nếu đã chia sẻ, nơi sống, nghề, ghi chú người chơi tự thêm, lịch sử gặp/chat/hẹn.
- **Thân thiết:** mục tiêu, nỗi sợ, giá trị, gia đình, bí mật phù hợp ngữ cảnh, vùng nhạy cảm, kế hoạch tương lai.
- Thông tin nhạy cảm không tự lộ chỉ vì tăng điểm; NPC chia sẻ khi tin tưởng và đúng thời điểm.

### 4.2. Chỉ số hai chiều

Quan hệ không chỉ là một thanh “thích”. Tối thiểu gồm:

- `familiarity`: mức quen biết.
- `attraction`: sức hút lãng mạn/thể chất, chỉ áp dụng người lớn và đúng định hướng/mục đích.
- `trust`: tin tưởng.
- `respect`: tôn trọng.
- `intimacy`: thân mật cảm xúc/thể chất theo giai đoạn.
- `compatibility`: tương thích giá trị/lối sống.
- `comfort`: thoải mái/an toàn khi ở cạnh.
- `jealousy`: ghen tuông.
- `commitment`: cam kết.
- `resentment`: oán giận/tổn thương chưa giải quyết.
- `debtOrFavor`: nợ ân tình/tiền/bữa hẹn chưa đáp lại.
- `risk`: dấu hiệu lừa đảo/quấy rối/kiểm soát, chỉ lộ dần qua hành vi.

NPC cũng có chỉ số riêng về người chơi; hai phía có thể lệch nhau. Người chơi thích nhiều không đồng nghĩa NPC đáp lại.


## 5. State machine quan hệ

### 5.1. Trạng thái chính

```text
STRANGER
  -> SEEN_PROFILE / MET_IN_PERSON
  -> MATCHED or INTRODUCED
  -> CHATTING
  -> CONTACT_SAVED
  -> ACQUAINTANCE
  -> FRIEND / DATING / CASUAL / PROFESSIONAL
  -> EXCLUSIVE / PARTNER / SPOUSE
  -> STRAINED
  -> BREAKUP / NO_CONTACT / BLOCKED
  -> EX / OLD_ACQUAINTANCE
  -> RECONNECTED
```

Các trạng thái phụ chạy song song:

- `contactLevel`: chưa có liên lạc, chỉ app, mạng xã hội, số điện thoại, liên lạc khẩn cấp.
- `intent`: kết bạn, hẹn hò, casual/tình một đêm, công việc, chưa rõ, không tìm quan hệ.
- `availability`: online, bận, đang đi du lịch, tạm ẩn, đã rời thành phố, không còn dùng app.
- `safetyStatus`: bình thường, cần xác minh, đã báo cáo, đã chặn, đang bị điều tra trong game.
- `exclusivity`: chưa thỏa thuận, đang tìm hiểu nhiều người, độc quyền, quan hệ mở có thỏa thuận, đã kết hôn.

### 5.2. Điều kiện chuyển trạng thái

- **STRANGER → MATCHED:** hai bên cùng thích/chấp nhận giới thiệu; mục đích không xung đột nghiêm trọng.
- **MATCHED → CHATTING:** một bên gửi tin và bên kia phản hồi; match để lâu có thể hết hạn hoặc nguội.
- **CHATTING → CONTACT_SAVED:** hai bên đồng ý trao đổi mạng xã hội/số điện thoại, hoặc gặp ngoài đời và đồng ý giữ liên lạc. Không tự lưu số riêng tư khi NPC chưa chia sẻ.
- **CONTACT_SAVED → ACQUAINTANCE:** có ít nhất một tương tác có ý nghĩa ngoài app hoặc nhiều cuộc trò chuyện chất lượng.
- **ACQUAINTANCE → FRIEND:** tương tác lặp lại, tin tưởng/tôn trọng đủ, cùng tham gia hoạt động hoặc giúp đỡ nhau.
- **ACQUAINTANCE/FRIEND → DATING:** cả hai trưởng thành, sức hút và đồng thuận hẹn hò; bạn bè không tự động thành người yêu chỉ vì tặng quà nhiều.
- **DATING → EXCLUSIVE/PARTNER:** cần đối thoại xác định quan hệ, tương thích/cam kết đủ và không còn thỏa thuận mập mờ trái ngược.
- **PARTNER → SPOUSE:** đủ tuổi/pháp lý, cam kết, tài chính/gia đình/nhẫn/cầu hôn hoặc đăng ký theo bối cảnh; NPC có thể từ chối/hoãn.
- **Bất kỳ trạng thái nào → STRAINED:** thất hứa, ghen, nói dối, ngoại tình, xung đột tiền/gia đình, bỏ bê, vi phạm ranh giới.
- **STRAINED → BREAKUP/NO_CONTACT:** không sửa chữa, một bên quyết định dừng, hoặc vi phạm nghiêm trọng.
- **EX → RECONNECTED:** gặp lại qua app/bạn chung/địa điểm, ký ức cũ ảnh hưởng; không reset quan hệ về người lạ.

### 5.3. Nhánh casual/tình một đêm

```text
MATCHED/MET_IN_PERSON
  -> MUTUAL_CASUAL_INTENT
  -> CONSENT_AND_BOUNDARIES
  -> PRIVATE_MEETUP
  -> FADE_TO_BLACK
  -> AFTERCARE_OR_DEPARTURE
  -> CONTACT_SAVED / NO_CONTACT / FRIENDS / DATING / AWKWARD / REGRET / REPEAT_CASUAL
```

Điều kiện bắt buộc:

- Cả hai trưởng thành, pack 18+ opt-in, mục đích casual rõ ràng hoặc đối thoại xác nhận.
- Đồng thuận cụ thể, có thể rút lại bất cứ lúc nào; rượu/chất kích thích làm giảm/khóa khả năng đồng thuận nếu một bên không tỉnh táo.
- Thỏa thuận giới hạn, an toàn tình dục, địa điểm riêng tư, thời gian, việc lưu liên lạc và kỳ vọng sau đó.
- Không ép buộc bằng tiền, quà, danh tiếng, đe dọa, vị thế công việc hoặc việc đã trả tiền hẹn.
- Sau cảnh fade-to-black có aftercare/lời tạm biệt, cảm xúc hai phía, nguy cơ mang thai/STI nếu lựa chọn không an toàn, khả năng bị người quen thấy, scandal nếu là người nổi tiếng/đã có bạn đời.
- Tình một đêm không tự biến thành tình yêu; diễn biến tiếp phụ thuộc tương thích, cảm xúc, mục đích ban đầu, cách ứng xử sau đó và lịch sử liên lạc.
- Nếu một bên đã có bạn đời và không có thỏa thuận quan hệ mở, đây là ngoại tình với rủi ro bị phát hiện, ghen, chia tay/ly hôn, mất danh tiếng.

### 5.4. Diễn biến sau khi lưu danh bạ

Sau khi vào danh bạ, NPC bước vào vòng đời xã hội:

- Nhắn tin chủ động theo lịch, mood, ký ức, sự kiện và mức thân thiết; không spam vô hạn.
- Mời cafe, ăn uống, xem phim, tập gym, học nhóm, sự kiện, du lịch, giới thiệu bạn bè.
- Nhờ giúp việc nhỏ/lớn, vay tiền, giới thiệu việc, hỗ trợ khi bệnh/khủng hoảng.
- Chúc sinh nhật, nhắc kỷ niệm lần đầu gặp/match/hẹn, callback câu chuyện cũ.
- Ghen/tò mò nếu thấy người chơi hẹn người khác, tùy cam kết và tính cách.
- Chuyển nhà, đổi việc, đi du học, kết hôn với NPC khác, có con, bệnh, mất liên lạc hoặc quay lại sau nhiều năm.
- Người chơi có thể phân loại danh bạ: Gia đình, Bạn bè, Hẹn hò, Casual, Công việc, Người quen, Cần tránh, Đã chặn.
- Có ghi chú riêng, ghim liên lạc, tắt thông báo, ẩn khỏi gợi ý, xóa liên lạc nhưng vẫn giữ ký ức lịch sử nếu đã có sự kiện quan trọng.

## 6. Luồng match/chat/hẹn chi tiết

### 6.1. Match

- [ ] Thẻ hồ sơ có ảnh/model, tên, tuổi trưởng thành, khoảng cách/thành phố, mục đích, sở thích, ngôn ngữ, xác minh và một chi tiết mở đầu cá nhân.
- [ ] Hành động: Bỏ qua, Thích, Siêu thích, Báo cáo, Xem chi tiết. Bỏ qua có thể hoàn tác giới hạn.
- [ ] Match hiện màn hình chúc mừng gọn, gợi ý mở đầu dựa trên sở thích chung, không tự gửi tin thay người chơi.
- [ ] Match có thời hạn mềm: nếu không nhắn trong vài ngày, NPC có thể nguội/unmatch; độ khó cao thời hạn ngắn hơn nhưng có nhắc.
- [ ] Tỷ lệ match phụ thuộc tương thích, chất lượng hồ sơ, ảnh, mục đích, khoảng cách, ngôn ngữ, danh tiếng, độ khó và tính chọn lọc của NPC; ngoại hình không phải yếu tố duy nhất.

### 6.2. Chat

- [ ] Chat có lựa chọn trả lời theo phong cách và ô nhập tự do nếu hệ thống hỗ trợ; NPC phản hồi theo tính cách, ký ức, giờ giấc và nội dung.
- [ ] Chủ đề mở dần: sở thích, công việc/học tập, thành phố, gia đình, giá trị, kế hoạch, ranh giới, mục đích quan hệ.
- [ ] Có tín hiệu chất lượng hội thoại: hỏi đáp cân bằng, nhớ chi tiết, hài hước hợp gu, tôn trọng ranh giới; spam, hỏi dồn dập, đòi ảnh riêng tư, vay tiền sớm làm giảm tin tưởng.
- [ ] NPC có thể gửi ảnh đời thường, voice note mô phỏng, vị trí quán, lịch rảnh; ảnh riêng tư 18+ chỉ khi trưởng thành, opt-in, đồng thuận và không bị ép.
- [ ] Có nút đề nghị trao đổi liên lạc, mời cafe/hẹn, gọi video, tạm dừng, unmatch, chặn/báo cáo.
- [ ] Chat không thay thế gặp thật mãi mãi: để quá lâu không hẹn có thể nguội; hẹn quá sớm khi chưa tin tưởng có thể bị từ chối.

### 6.3. Hẹn gặp

- [ ] Chọn địa điểm, thời gian, ngân sách, phương tiện, ai trả, hoạt động và kế hoạch dự phòng.
- [ ] NPC chấp nhận/đề xuất lại/từ chối dựa trên lịch, khoảng cách, an toàn, mục đích, mức tin tưởng và trải nghiệm chat.
- [ ] Trước hẹn có nhắc lịch, chuẩn bị trang phục/vệ sinh/quà nhỏ; đến muộn, hủy sát giờ, thất hứa tạo ký ức xấu.
- [ ] Trong buổi hẹn có mini-tương tác: chọn chủ đề, đọc tín hiệu, gọi món, chia hóa đơn, đi dạo, chụp ảnh, kết thúc lịch sự, đề nghị gặp lại, trao đổi liên lạc, hôn/tình một đêm chỉ khi đủ điều kiện và đồng thuận.
- [ ] Sau hẹn NPC nhắn cảm ơn, im lặng, muốn gặp lại, chỉ muốn làm bạn, hoặc nói rõ không hợp; người chơi đáp lại ảnh hưởng diễn biến.
- [ ] Hẹn hò tốn tiền/thời gian/năng lượng; quà đắt không bảo đảm tình cảm và có thể gây áp lực nếu quá sớm.

## 7. Ký ức, callback và đời sống NPC

### 7.1. Ký ức có cấu trúc

Mỗi ký ức gồm:

- `who`, `what`, `where`, `when`, `channel`, `emotion`, `importance`, `promise`, `debt`, `boundary`, `secret`, `callbackWindow`.
- Ví dụ: lần đầu match vì cùng thích nhạc indie; cafe đầu tiên bị mưa; NPC từng nói sợ bị bỏ rơi; người chơi hứa giới thiệu việc; tình một đêm nhưng sáng hôm sau ứng xử tử tế; người chơi từng ghost rồi gặp lại.

### 7.2. Callback

- [ ] NPC nhắc chi tiết cũ đúng ngữ cảnh, không đọc lại toàn bộ lịch sử như robot.
- [ ] Ký ức tốt tăng tin tưởng khi người chơi nhớ sinh nhật, món thích, nỗi sợ, kế hoạch thi/phỏng vấn.
- [ ] Ký ức xấu gây cảnh giác: thất hứa, nói dối tuổi/nghề, ngoại tình, đòi tiền, vi phạm ranh giới, ghost sau tình một đêm.
- [ ] Callback dài hạn: gặp lại sau nhiều năm, NPC đã đổi nghề/thành phố/quan hệ; thái độ phụ thuộc cách chia tay/lần cuối liên lạc.
- [ ] Bạn chung và mạng xã hội lan truyền danh tiếng có giới hạn: người chơi cư xử tệ với nhiều người có thể bị cảnh báo trong vòng xã hội, nhưng không biến thành hệ thống trừng phạt toàn cầu vô lý.

### 7.3. Đời sống riêng

- [ ] NPC có lịch học/làm/ngủ/gia đình/bạn bè; không online 24/7.
- [ ] NPC có mục tiêu: học xong, thăng chức, mở quán, đi du học, chữa bệnh, chăm cha mẹ, tìm người yêu nghiêm túc, chỉ muốn casual.
- [ ] NPC có thể đang tìm hiểu người khác, quay lại với ex, kết hôn, chuyển thành phố hoặc ngừng dating.
- [ ] Sự kiện đời NPC tạo storylet: mất việc, bệnh, gia đình phản đối, được học bổng, chuyển nhà, bị lừa, nổi tiếng, khủng hoảng.

## 8. Chống spam, quấy rối, lừa đảo và an toàn

### 8.1. Spam/quấy rối

- [ ] Giới hạn tin nhắn đầu, lượt thích, lời mời kết bạn và bắt chuyện lặp lại theo ngày/độ khó.
- [ ] Gửi nhiều tin khi chưa được trả lời làm giảm thiện cảm; NPC có thể mute/unmatch/chặn.
- [ ] Nội dung thô tục, đe dọa, đòi ảnh, theo dõi địa điểm, xuất hiện bất ngờ tại nhà/nơi làm việc kích hoạt cảnh báo, chặn/báo cáo, hậu quả danh tiếng/pháp lý.
- [ ] Người chơi bị NPC quấy rối có lựa chọn chặn, báo cáo app, lưu bằng chứng trong game, nhờ bạn bè, báo cơ quan chức năng nếu leo thang.
- [ ] Chặn là tuyệt đối trong kênh thường; NPC bị chặn không nhắn tiếp, không xuất hiện trong gợi ý, không dùng tài khoản phụ trừ biến cố an toàn hiếm có cách xử lý.

### 8.2. Lừa đảo/catfish

- [ ] Dấu hiệu rủi ro: ảnh quá hoàn hảo/thiếu nhất quán, từ chối xác minh/video call, câu chuyện thương cảm, rủ đầu tư/crypto, vay tiền sớm, gửi link lạ, thúc giục chuyển tiền, vị trí không khớp.
- [ ] Có hành động xác minh: gọi video, hỏi chi tiết địa phương, gặp nơi công cộng, kiểm tra bạn chung, báo cáo hồ sơ.
- [ ] Lừa đảo thành công gây mất tiền/danh tiếng/stress; nhận diện sớm tăng kỹ năng xã hội/an toàn số.
- [ ] Không biến mọi người nước ngoài thành lừa đảo; rủi ro phân bổ theo hành vi và tín hiệu, không theo quốc tịch/nguồn gốc.
- [ ] App có hệ thống kiểm duyệt mô phỏng: cảnh báo, khóa tài khoản, hoàn tiền một phần nếu báo cáo kịp, thông báo cho người từng tương tác.

### 8.3. An toàn gặp ngoài đời

- [ ] Trước hẹn đầu: gợi ý nơi công cộng, giờ ban ngày/đông người, tự di chuyển, chia sẻ lịch trình với bạn bè, giữ điện thoại/pin.
- [ ] Có nút hủy/hoãn, rời đi sớm, gọi bạn, nhờ nhân viên địa điểm hỗ trợ.
- [ ] Địa điểm riêng tư chỉ mở khi tin tưởng/đồng thuận đủ; NPC từ chối không bị phạt và người chơi không được ép.
- [ ] Rượu/chất kích thích, mệt mỏi, bệnh, chênh lệch quyền lực công việc làm tăng rủi ro và có thể khóa cảnh thân mật.

## 9. UI/UX và tích hợp hệ thống

### 9.1. Điểm vào

- **Điện thoại:** app Mạng xã hội, Dating, Tin nhắn, Danh bạ.
- **Quan hệ:** tab Gặp gỡ, Danh bạ, Bạn bè, Hẹn hò, Gia đình, Đã chặn.
- **Khám phá:** tại mỗi địa điểm có hành động “Quan sát/Bắt chuyện/Tham gia hoạt động” khi hợp bối cảnh.
- **Profile:** mục đích quan hệ, bộ lọc gặp gỡ, mức riêng tư, trạng thái xác minh, danh tiếng xã hội.

### 9.2. Màn hình cần có

- [ ] Feed/gợi ý người mới với lý do gợi ý: gần bạn, bạn chung, cùng sở thích, cùng sự kiện, mới đến thành phố.
- [ ] Thẻ hồ sơ và chi tiết hồ sơ.
- [ ] Danh sách match/chat chưa đọc, trạng thái online/bận, thời hạn match.
- [ ] Danh bạ có tìm kiếm, lọc nhóm, ghim, ghi chú, lịch sử tương tác, lần liên lạc cuối, trạng thái quan hệ.
- [ ] Lịch hẹn và nhắc hẹn.
- [ ] Hồ sơ NPC có timeline ký ức, chỉ số quan hệ dễ hiểu, hành động chính và menu phụ.
- [ ] Cảnh báo an toàn/lừa đảo rõ nhưng không hù dọa quá mức.
- [ ] Icon/ảnh cho kênh gặp, địa điểm, mục đích, xác minh, khoảng cách, ngôn ngữ và trạng thái quan hệ; không dùng danh sách chữ khô.

### 9.3. Tích hợp

- Đồng hồ realtime quyết định online, giờ mở cửa, lịch hẹn, thời hạn match và múi giờ.
- Độ khó ảnh hưởng tỷ lệ match, chọn lọc NPC, lừa đảo, ghost, chi phí hẹn và hậu quả danh tiếng.
- Save/revert lưu toàn bộ NPC, danh bạ, chat tóm tắt, ký ức, trạng thái chặn/báo cáo và seed pool; revert tạo nhánh không làm NPC ở nhánh cũ biến mất khỏi save cũ.
- Shopping nối tặng quà/nhẫn; Khám phá nối địa điểm hẹn; Nghề nghiệp nối đồng nghiệp/khách hàng; Bệnh viện nối chăm sóc khi NPC bệnh; Gia phả nối giới thiệu/mai mối và phản ứng gia đình.

## 10. Cân bằng đề xuất

- Người chơi không thể match/hẹn với mọi hồ sơ; NPC có tiêu chuẩn và lịch riêng.
- Tỷ lệ match nền gợi ý: Dễ 35–50% hồ sơ phù hợp, Thường 22–38%, Khó 12–25%, Sinh tồn 7–18%; điều chỉnh bởi tương thích/hồ sơ/danh tiếng, không chỉ ngoại hình.
- Tỷ lệ chat thành hẹn đầu gợi ý: Thường 20–40% match có hội thoại tốt; hẹn quá sớm hoặc mục đích lệch làm giảm mạnh.
- Tình một đêm không phải phần thưởng mặc định của dating; chỉ xảy ra khi mục đích/đồng thuận/tương thích phù hợp, và luôn có diễn biến sau.
- Quà/tiền có diminishing returns; tặng quà đắt sớm có thể gây nghi ngờ/áp lực.
- Spam bắt chuyện ở địa điểm làm giảm danh tiếng khu vực; địa điểm quen có bộ nhớ xã hội.
- Người nước ngoài/du khách tạo cơ hội ngôn ngữ/văn hóa/du lịch nhưng đi kèm thời hạn lưu trú, khoảng cách và thủ tục; không phải “NPC hiếm” luôn tốt hơn người địa phương.
- Lừa đảo đủ thường để người chơi cảnh giác nhưng không biến mọi match thành bẫy; tín hiệu phải công bằng và có cách xác minh.

## 11. Acceptance tests

### Pool và địa lý

- [ ] **ENC-GEO-01:** Nhân vật sống khu dân cư Việt Nam, sinh 1.000 ứng viên app/cafe thường: đa số đang sống tại Việt Nam, người nước ngoài/du khách là thiểu số trong dải cấu hình, không phải 0% tuyệt đối.
- [ ] **ENC-GEO-02:** Cùng nhân vật đến cafe khu du lịch: tỷ lệ du khách/nước ngoài tăng rõ so với khu dân cư.
- [ ] **ENC-GEO-03:** Chuyển sống sang Nhật Bản: pool mới đa số người đang sống tại Nhật; NPC cũ ở Việt Nam vẫn trong danh bạ và chuyển sang quan hệ xa.
- [ ] **ENC-GEO-04:** Bật bộ lọc chỉ người địa phương/ngôn ngữ cụ thể: kết quả khớp bộ lọc, thời gian chờ có thể tăng, UI giải thích nếu pool ít.
- [ ] **ENC-GEO-05:** Du khách có ngày rời đi; sau ngày đó không còn hẹn trực tiếp tại thành phố cũ trừ khi gia hạn/quay lại.
- [ ] **ENC-GEO-06:** Cùng seed tái lập pool; đổi seed thay đổi ứng viên nhưng giữ dải tỷ lệ.

### Kênh gặp và match/chat

- [ ] **ENC-CH-01:** Gặp người mới qua mạng xã hội, dating, cafe và bạn chung; mỗi kênh có hồ sơ, hành động và ký ức nguồn gặp riêng.
- [ ] **ENC-CH-02:** Dating chỉ match hai chiều mới mở chat đầy đủ; bỏ qua/chặn không bị gợi ý lại ngay.
- [ ] **ENC-CH-03:** Gửi tin mở đầu lịch sự dựa trên sở thích chung có phản hồi tốt hơn spam/thô lỗ trong cùng seed kiểm thử.
- [ ] **ENC-CH-04:** NPC bận/ngủ/khác múi giờ trả lời chậm; UI hiện trạng thái và không phạt người chơi vì chờ.
- [ ] **ENC-CH-05:** Match để lâu nguội/unmatch có thông báo; người chơi có thể match lại sau thời gian nếu NPC còn dùng app và chưa chặn.
- [ ] **ENC-CH-06:** Trẻ vị thành niên không xuất hiện trong dating/tình một đêm/thoại 18+; app kết bạn khóa nội dung người lớn.

### Danh bạ và diễn biến

- [ ] **ENC-CON-01:** Sau khi hai bên đồng ý trao đổi liên lạc, NPC vào danh bạ với nguồn gặp, thành phố, ngôn ngữ, mục đích và lịch sử chat/hẹn.
- [ ] **ENC-CON-02:** NPC chưa chia sẻ số điện thoại thì danh bạ chỉ có kênh app/mạng xã hội, không tự lộ thông tin riêng tư.
- [ ] **ENC-CON-03:** Lưu danh bạ xong NPC có thể nhắn chủ động, mời hoạt động, nhờ giúp, chúc sinh nhật và callback ký ức.
- [ ] **ENC-CON-04:** Phân loại/ghim/ghi chú/tắt thông báo/xóa liên lạc hoạt động; xóa liên lạc không xóa lịch sử sự kiện quan trọng.
- [ ] **ENC-CON-05:** NPC chuyển thành phố/đổi việc/kết hôn với người khác; danh bạ và trạng thái quan hệ cập nhật, không đứng yên.
- [ ] **ENC-CON-06:** Save/load, export/import và revert theo năm giữ đúng danh bạ, ký ức, chặn/báo cáo và nhánh dòng thời gian.

### Hẹn hò và tình một đêm

- [ ] **ENC-DATE-01:** Chat tốt → mời cafe → NPC chấp nhận/đề xuất lại/từ chối theo lịch và tin tưởng; hẹn diễn ra tốn thời gian/tiền và tạo ký ức.
- [ ] **ENC-DATE-02:** Đến muộn/hủy sát giờ/thất hứa làm giảm tin tưởng; xin lỗi/bù hẹn có thể phục hồi một phần.
- [ ] **ENC-DATE-03:** Hai người lớn cùng mục đích casual, đồng thuận/ranh giới/an toàn rõ ràng mới mở tình một đêm fade-to-black.
- [ ] **ENC-DATE-04:** Một bên từ chối/rút đồng thuận/say không tỉnh táo thì dừng ngay, không phạt vì từ chối và không mở cảnh thân mật.
- [ ] **ENC-DATE-05:** Sau tình một đêm có ít nhất các nhánh: lưu danh bạ và nhắn tiếp, chỉ làm bạn, hẹn hò nghiêm túc, lặp lại casual, ngại ngùng/no-contact, hối tiếc, bị bạn đời phát hiện nếu ngoại tình.
- [ ] **ENC-DATE-06:** Quan hệ không an toàn có rủi ro mang thai/STI và lựa chọn xét nghiệm/điều trị/thông báo bạn tình; quan hệ an toàn giảm rủi ro rõ rệt.
- [ ] **ENC-DATE-07:** Tặng quà/nhẫn/shopping nối đúng NPC; quà đắt sớm không tự tăng cam kết và có thể gây áp lực.

### An toàn và chống lạm dụng

- [ ] **ENC-SAFE-01:** Spam tin nhắn/bắt chuyện lặp lại bị giới hạn, NPC mute/unmatch/chặn và danh tiếng giảm.
- [ ] **ENC-SAFE-02:** Chặn NPC thì NPC không nhắn/gợi ý/xuất hiện trong pool thường nữa.
- [ ] **ENC-SAFE-03:** Hồ sơ lừa đảo có tín hiệu hành vi, lựa chọn xác minh/video call/báo cáo; không gắn rủi ro theo quốc tịch.
- [ ] **ENC-SAFE-04:** NPC đòi tiền/đầu tư sớm: cảnh báo, từ chối/báo cáo không làm mất quan hệ tốt với NPC hợp lệ khác.
- [ ] **ENC-SAFE-05:** Hẹn đầu có gợi ý an toàn, rời đi sớm/gọi bạn/nhờ nhân viên; hủy hẹn vì an toàn không bị phạt nặng.
- [ ] **ENC-SAFE-06:** Phát tán ảnh riêng tư/đe dọa bị xử lý là vi phạm nghiêm trọng, có báo cáo/pháp lý/danh tiếng; không thưởng hành vi này.

### UI/UX và hiệu năng

- [ ] **ENC-UI-01:** Từ Điện thoại mở Dating/Mạng xã hội/Tin nhắn/Danh bạ trong tối đa 2 chạm; từ Quan hệ thấy Gặp gỡ và Danh bạ rõ ràng.
- [ ] **ENC-UI-02:** Thẻ hồ sơ quét được trong 3 giây: ảnh, tên, thành phố/khoảng cách, mục đích, sở thích, ngôn ngữ, xác minh.
- [ ] **ENC-UI-03:** Danh bạ tìm kiếm/lọc/ghim được khi có ít nhất 100 NPC, không lag đáng kể, không tràn mobile.
- [ ] **ENC-UI-04:** Pool ứng viên tải lười theo trang; mở app không mount 3D nặng và không chặn UI.
- [ ] **ENC-UI-05:** Mọi trạng thái khóa/rủi ro có giải thích và nút xử lý: chưa đủ tuổi, chưa opt-in 18+, bị chặn, thiếu xác minh, quá xa, khác ngôn ngữ.

## 12. Thứ tự triển khai đề xuất

1. **Đợt 1 — Nền tảng:** pool theo thành phố/quốc gia, hồ sơ NPC, app mạng xã hội/dating, match/chat, lưu danh bạ, cafe bắt chuyện, state machine cơ bản, chặn/báo cáo.
2. **Đợt 2 — Diễn biến:** hẹn gặp, ký ức/callback, NPC chủ động nhắn, bạn bè/hẹn hò/casual/tình một đêm/aftercare, quan hệ xa, du khách rời đi, lừa đảo/xác minh.
3. **Đợt 3 — Chiều sâu:** mạng lưới bạn chung/danh tiếng, sự kiện địa điểm, NPC đời sống dài hạn, gặp lại ex/người quen cũ, gia đình phản ứng, scandal/ngoại tình, cân bằng theo độ khó và mô phỏng seed lớn.

## 13. Điều kiện nghiệm thu tổng thể

- [ ] Lái UI thật ít nhất 4 đời mẫu: sống Việt Nam khu dân cư, sống khu du lịch Việt Nam, chuyển cư nước ngoài, nhân vật trưởng thành dùng dating/casual.
- [ ] Mỗi đời mẫu đi trọn: gặp → match/bắt chuyện → chat → lưu danh bạ → hẹn/gặp lại → diễn biến sau đó → callback sau thời gian.
- [ ] Kiểm chứng tỷ lệ pool bằng script mẫu lớn và bằng UI; report số liệu thật, không chỉ mô tả.
- [ ] Không có NPC vị thành niên trong dating/18+, không ép buộc đồng thuận, không thưởng quấy rối/lừa đảo.
- [ ] Save cũ migrate được; NPC/quan hệ cũ được đưa vào danh bạ với nguồn gặp mặc định hợp lý.
