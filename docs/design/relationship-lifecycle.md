# Vòng đời quan hệ — Game mô phỏng cuộc đời “Một Đời”

Ngày thiết kế: 21/12/2026  
Phạm vi: làm quen, bạn bè, hẹn hò, bạn trai/bạn gái, sống chung, cầu hôn, hôn nhân, cho tiền/vay/quà/shopping, have sex giữa người lớn đồng thuận, tránh thai/mang thai/sinh con/chăm con/gia phả, ngoại tình, chia tay, ly hôn, quyền nuôi con/cấp dưỡng, NPC chủ động, ký ức/callback, timeline/save/revert và độ khó.

Tài liệu này là chuẩn thiết kế/nghiệm thu cho builder. Không sửa artifact trong nhiệm vụ này.

---

## 1. Nguyên tắc cốt lõi

### 1.1. Quan hệ là hệ thống sống, không phải thanh điểm

Mỗi quan hệ phải có:

- Hai character bền vững, có avatar/model, tuổi, quốc gia/nơi sống, tính cách, mục tiêu, giá trị, ranh giới, lịch trình, sức khỏe, tài chính, gia đình và đời sống riêng.
- Trạng thái quan hệ hiện tại, lịch sử chuyển giai đoạn và thỏa thuận độc quyền/mở.
- Chỉ số nhiều chiều, không gộp thành một số “tình cảm” duy nhất.
- Ký ức có cấu trúc: lần đầu gặp, hẹn hò, quà, tiền/vay, lời hứa, xung đột, have sex, mang thai, con cái, ngoại tình, chia tay, làm hòa.
- NPC có quyền chủ động, từ chối, đặt ranh giới, ghosting, chia tay, cầu hôn, xin tiền, trả tiền, ngoại tình hoặc rời đi theo tính cách/mục tiêu/hoàn cảnh.
- Mọi hành động tốn thời gian realtime, năng lượng và đôi khi tiền; không farm quan hệ bằng bấm lặp vô hạn.

### 1.2. An toàn tuổi và đồng thuận

- Hẹn hò lãng mạn tuổi teen, nếu game cho phép, phải tách hoàn toàn khỏi nội dung tình dục.
- **Have sex, tình một đêm, FWB, threesome, quan hệ mở có yếu tố tình dục và thoại 18+ chỉ khi mọi bên từ 18 tuổi**, pack 18+ đã opt-in và đồng thuận rõ ràng.
- NPC trẻ em không bao giờ xuất hiện trong dating tình dục/18+.
- Đồng thuận có thể rút lại bất cứ lúc nào. Ép buộc, kiểm soát, chuốc say, đe dọa, trả thù bằng ảnh riêng tư không được thưởng; phải có hậu quả pháp lý/danh tiếng/quan hệ.
- Cảnh have sex thể hiện fade-to-black, nhật ký/lời thoại/aftercare; không hiển thị hành vi tình dục explicit trên model 3D.
- Quan hệ đồng tính, song tính, dị tính và các xu hướng khác dùng cùng hệ thống, không phạt/kỳ thị mặc định; bối cảnh gia đình/xã hội có thể tạo storylet nhưng người chơi có lựa chọn an toàn/tôn trọng.

### 1.3. Đúng 6 trụ cột cốt truyện

1. **Storylet theo trạng thái:** tiền, stress, sức khỏe, nghề, địa điểm, con cái, gia đình, danh tiếng và lịch sử quyết định sự kiện.
2. **NPC có đời sống/trí nhớ/callback:** NPC nhớ quà, tiền, lời hứa, lần hẹn, ngoại tình, con chung và nhắc lại đúng ngữ cảnh.
3. **Đánh đổi:** tiền cho người yêu giảm dự phòng; sống chung tiết kiệm nhưng mất riêng tư; có con tăng ý nghĩa nhưng tốn thời gian/tiền/sức khỏe; ngoại tình có hấp dẫn nhưng rủi ro.
4. **Nhịp vi mô–chu kỳ–bước ngoặt:** nhắn tin/hẹn cafe, kỷ niệm/sinh nhật/lễ, cầu hôn/mang thai/ly hôn.
5. **Tương phản đời thường/kịch tính:** nấu ăn, chăm con, đi chợ làm nền cho biến cố.
6. **Bản sắc/môi trường:** thói quen tặng quà, thất hứa, chăm sóc, kiểm soát để lại trait/danh tiếng; nhà có ảnh, nhẫn, đồ trẻ em, phòng riêng phản ánh lịch sử.

### 1.4. Minh bạch nhưng không lộ máy móc quá mức

UI hiển thị:

- Giai đoạn quan hệ và điều kiện gần nhất để tiến triển.
- Mức thân thiết, thích, tin tưởng, tôn trọng, hấp dẫn, tương thích, cam kết, ghen, xung đột, nợ ân tình/tiền.
- Chi phí/thời gian/rủi ro dự kiến trước hành động lớn.
- Lý do NPC đồng ý/từ chối/chia tay ở mức người chơi có thể hiểu.
- Xác suất mang thai theo mô hình game trước khi chọn không tránh thai/muốn có con, ghi rõ đây là mô phỏng game, không phải tư vấn y tế.

Không hiển thị mọi trọng số nội bộ nếu làm mất cảm xúc, nhưng không để kết quả lớn hoàn toàn vô cớ.

---

## 2. Mô hình dữ liệu

### 2.1. Relationship

```ts
type RelationshipStage =
  | "stranger"
  | "matched"
  | "acquaintance"
  | "friend"
  | "close_friend"
  | "talking"
  | "dating"
  | "exclusive"
  | "partner"          // bạn trai/bạn gái chính thức
  | "cohabiting"       // sống chung
  | "engaged"          // đã cầu hôn/đính hôn
  | "married"
  | "separated"
  | "divorced"
  | "ex"
  | "co_parent"        // không còn yêu nhưng cùng nuôi con
  | "no_contact"
  | "blocked";

type RelationshipAgreement =
  | "undefined"
  | "casual"
  | "friends_with_benefits"
  | "exclusive"
  | "open"
  | "polyamorous"
  | "married_exclusive"
  | "married_open";

interface Relationship {
  id: string;
  personAId: string;
  personBId: string;
  stage: RelationshipStage;
  agreement: RelationshipAgreement;
  source: string;              // app, cafe, work, school, family, event...
  metAt: GameDateTime;
  metPlaceId?: string;
  stageSince: GameDateTime;
  publicStatus: "private" | "friends_know" | "family_know" | "public";
  metrics: RelationshipMetrics;
  flags: RelationshipFlags;
  childrenIds: string[];
  sharedHomeId?: string;
  sharedFinance?: SharedFinance;
  memories: RelationshipMemory[];
  promises: PromiseRecord[];
  moneyLedger: MoneyRecord[];
  sexualHealth?: SexualHealthRecord; // chỉ người lớn, riêng tư
  pregnancyIds: string[];
  breakupHistory: BreakupRecord[];
  marriage?: MarriageRecord;
  divorce?: DivorceRecord;
  custody?: CustodyRecord[];
}
```

### 2.2. Chỉ số quan hệ

Mỗi chỉ số 0–100, có xu hướng tăng/giảm và nguyên nhân gần nhất:

| Chỉ số | Ý nghĩa | Tăng bởi | Giảm bởi |
|---|---|---|---|
| `familiarity` | Mức quen biết | Chat, gặp, hoạt động chung | Xa cách lâu |
| `friendship` | Tình bạn | Giúp đỡ, chia sẻ, tôn trọng | Thất hứa, lợi dụng |
| `attraction` | Sức hút | Ngoại hình, tính cách, bối cảnh, chăm sóc | Vệ sinh kém, hành vi phản cảm |
| `romanticInterest` | Muốn hẹn hò | Tán tỉnh đúng lúc, tương thích | Ép buộc, sai thời điểm |
| `intimacy` | Thân mật cảm xúc/thể chất phù hợp tuổi | Tâm sự, hẹn hò, aftercare | Lạnh nhạt, phản bội |
| `trust` | Tin tưởng | Giữ lời, minh bạch, trả tiền | Nói dối, ngoại tình, vay không trả |
| `respect` | Tôn trọng | Lắng nghe, ranh giới | Kiểm soát, xúc phạm |
| `compatibility` | Hợp lối sống/giá trị | Sở thích, tiền bạc, con cái, nơi sống | Khác mục tiêu lớn |
| `commitment` | Cam kết | Thời gian, thử thách vượt qua, kế hoạch chung | Né tránh, nhiều lựa chọn khác |
| `jealousy` | Ghen | Mập mờ, ngoại tình, thiếu an toàn | Minh bạch, reassurance hợp lý |
| `conflict` | Xung đột tích lũy | Tiền, con cái, gia đình, việc nhà | Giao tiếp, thỏa hiệp |
| `safety` | Cảm giác an toàn | Tôn trọng, ổn định | Đe dọa, bạo lực, stalking |
| `gratitudeDebt` | Nợ ân tình | Được giúp lớn | Đã đáp lại |
| `financialTrust` | Tin tưởng tiền bạc | Cho/vay/trả minh bạch | Quỵt, giấu nợ, cờ bạc |

Không dùng một ngưỡng duy nhất cho mọi NPC. Tính cách, mục tiêu, văn hóa, tuổi, kinh nghiệm quá khứ và độ khó thay đổi ngưỡng.

### 2.3. Ký ức quan hệ

```ts
interface RelationshipMemory {
  id: string;
  type: string;
  at: GameDateTime;
  placeId?: string;
  title: string;
  summary: string;
  emotion: string;
  importance: 1 | 2 | 3 | 4 | 5;
  participants: string[];
  choiceMade?: string;
  moneyAmount?: number;
  itemIds?: string[];
  childId?: string;
  callbackTags: string[];
  resolvedAt?: GameDateTime;
}
```

Ký ức quan trọng không bị xóa khi chia tay/revert nhánh khác; mỗi nhánh timeline có bản sao trạng thái riêng.

---

## 3. State machine vòng đời quan hệ

### 3.1. Sơ đồ chính

```text
Người lạ
  ├─ match/gặp mặt → Người quen
  ├─ bị từ chối/ghosting → Người lạ hoặc No-contact
  └─ chặn/báo cáo → Blocked

Người quen
  ├─ tương tác tốt → Bạn bè → Bạn thân
  ├─ tán tỉnh/tìm hiểu → Talking
  ├─ casual/FWB (18+) → Casual/FWB
  └─ xa cách → Người quen cũ/No-contact

Bạn bè/Bạn thân
  ├─ phát triển tình cảm → Talking/Dating
  ├─ giữ bạn bè lâu dài
  └─ xung đột → Rạn nứt → Ex-friend/No-contact

Talking
  ├─ hẹn hò → Dating
  ├─ chỉ casual/FWB (18+)
  ├─ quay lại bạn bè
  └─ ghosting/chia tay sớm

Dating
  ├─ độc quyền → Bạn trai/Bạn gái chính thức
  ├─ quan hệ mở/polyamory theo thỏa thuận
  ├─ sống thử/sống chung
  ├─ mang thai/có con
  └─ chia tay → Ex/Co-parent/No-contact

Bạn trai/Bạn gái
  ├─ sống chung
  ├─ cầu hôn → Đính hôn → Hôn nhân
  ├─ có con trước hôn nhân
  └─ chia tay

Sống chung
  ├─ cầu hôn/hôn nhân
  ├─ tách nhà nhưng vẫn yêu
  ├─ có con
  └─ chia tay/phân chia tài sản

Đính hôn
  ├─ cưới → Hôn nhân
  ├─ hoãn/hủy hôn
  └─ chia tay

Hôn nhân
  ├─ có con/nuôi con
  ├─ ly thân → hòa giải hoặc ly hôn
  ├─ ngoại tình → rạn nứt/ly hôn/hòa giải có điều kiện
  └─ bạn đời mất → góa, gia phả/thừa kế

Ly hôn/Chia tay có con
  └─ Co-parent: quyền nuôi, cấp dưỡng, lịch thăm, quyết định chung

Ex
  ├─ làm bạn
  ├─ quay lại Talking/Dating
  ├─ no-contact
  └─ chặn
```

### 3.2. Điều kiện chuyển giai đoạn

Các ngưỡng dưới đây là mặc định mức Thường; NPC/độ khó điều chỉnh ±10–20 điểm và thời gian tối thiểu.

| Chuyển giai đoạn | Điều kiện gợi ý | NPC có thể từ chối khi |
|---|---|---|
| Người lạ → Người quen | Match/gặp mặt, chat hoặc hoạt động chung đầu tiên | Hồ sơ không hợp, bận, đã có người yêu, red flag |
| Người quen → Bạn bè | `familiarity ≥ 25`, `friendship ≥ 35`, ít nhất 3 tương tác chất lượng | Không hợp tính, chỉ muốn công việc/casual |
| Bạn bè → Bạn thân | `friendship ≥ 65`, `trust ≥ 55`, có ký ức giúp đỡ/chia sẻ | Ranh giới cá nhân, xa cách |
| Người quen/Bạn bè → Talking | Cả hai độc thân hoặc thỏa thuận cho phép, `attraction ≥ 35`, `romanticInterest ≥ 40`, tôn trọng ranh giới | Không có cảm xúc, khác xu hướng/mục tiêu, đang yêu người khác |
| Talking → Dating | Ít nhất 2–4 lần hẹn/chat sâu, `romanticInterest ≥ 55`, `trust ≥ 40`, `compatibility ≥ 40` | Muốn chậm lại, chưa sẵn sàng, phát hiện red flag |
| Dating → Bạn trai/bạn gái | `commitment ≥ 55`, `trust ≥ 55`, thỏa thuận độc quyền/mở rõ, thời gian tìm hiểu đủ theo NPC | Sợ cam kết, muốn casual, gia đình/công việc cản trở |
| Partner → Sống chung | `commitment ≥ 65`, `trust ≥ 60`, tài chính/nhà ở khả thi, bàn việc nhà/chi phí/riêng tư | Muốn không gian riêng, tiền chưa ổn, gia đình phản đối |
| Partner/Sống chung → Cầu hôn | `commitment ≥ 75`, `trust ≥ 65`, `compatibility ≥ 60`, không khủng hoảng chưa giải quyết lớn, NPC có mong muốn kết hôn | Chưa sẵn sàng, khác quan điểm con cái/tiền/nơi sống |
| Đính hôn → Hôn nhân | Đủ tuổi luật quốc gia, giấy tờ, chi phí/lễ cưới hoặc đăng ký, không còn hôn nhân khác chưa ly hôn | Hủy/hoãn vì xung đột, tiền, gia đình, phát hiện bí mật |
| Bất kỳ giai đoạn yêu → Chia tay | Một bên quyết định, hoặc `trust/respect/safety` thấp, xung đột cao kéo dài | NPC có thể xin cơ hội, nhưng không ép ở lại |
| Hôn nhân → Ly thân | Xung đột/ngoại tình/bạo lực/tiền/con cái vượt ngưỡng hoặc một bên yêu cầu | Hòa giải nếu cả hai đồng ý và an toàn |
| Ly thân → Ly hôn | Thời gian/thủ tục theo quốc gia, phân chia tài sản/nợ/con cái | Tranh chấp kéo dài, một bên không hợp tác |

### 3.3. Không khóa cứng theo một con số

- NPC lãng mạn có thể tiến nhanh nhưng dễ vỡ nếu nền tảng yếu.
- NPC thận trọng cần thời gian/ký ức, không chỉ quà/tiền.
- NPC tham vọng ưu tiên nghề/tiền; NPC gia đình ưu tiên ổn định/con cái; NPC tự do sợ ràng buộc.
- Khác biệt văn hóa/ngôn ngữ/nơi sống tạo storylet, không tự động chặn.
- Độ khó cao tăng cạnh tranh, ghosting, chi phí, xung đột và hậu quả; không làm NPC phi lý.

---

## 4. Làm quen và bạn bè

### 4.1. Kênh làm quen

- App mạng xã hội/dating, cafe, gym, trường/đại học, công ty, thư viện, công viên, sự kiện, hội nhóm sở thích, bạn chung, du lịch, hàng xóm, livestream/creator, shopping, bệnh viện khi phù hợp.
- NPC random theo nơi đang sống: chủ yếu bản địa/định cư, tỷ lệ nhỏ người nước ngoài/du khách tùy bối cảnh.
- Hồ sơ có avatar, tên, tuổi, nơi sống, nghề/học vấn, tính cách, sở thích, mục tiêu quan hệ, trạng thái độc thân/không rõ, khoảng cách/ngôn ngữ.

### 4.2. Hành động làm quen/bạn bè

- Xem hồ sơ, thích/bỏ qua, match, nhắn tin, gọi, lưu danh bạ.
- Hẹn cafe, ăn uống, đi dạo, xem phim, chơi game, thể thao, học nhóm, làm việc chung, du lịch ngắn.
- Tâm sự, hỏi thăm, chúc sinh nhật/lễ, giúp chuyển nhà, hỗ trợ việc/học, giới thiệu việc/người quen.
- Tặng quà nhỏ, mời ăn, chia hóa đơn, cho mượn đồ.
- Đặt ranh giới, giảm liên lạc, chặn/báo cáo.

### 4.3. Diễn biến bạn bè

- Bạn bè có thể thân hơn, xa cách, ghen tị, vay tiền, nhờ vả, giới thiệu người yêu, mâu thuẫn vì tiền/người yêu/công việc.
- Bạn thân có thể thành người yêu, nhưng cũng có rủi ro mất tình bạn nếu tỏ tình thất bại.
- NPC chủ động nhắn, mời hoạt động, hỏi thăm khi nhân vật bệnh/thất nghiệp/chia tay, nhớ sinh nhật và kỷ niệm.
- Không liên lạc lâu làm `familiarity` giảm, nhưng ký ức quan trọng vẫn callback khi gặp lại.

---

## 5. Hẹn hò, bạn trai/bạn gái

### 5.1. Talking và hẹn hò

Hành động:

- Nhắn tin tán tỉnh, gọi điện/video, hẹn cafe/ăn tối/xem phim/du lịch.
- Tặng hoa/quà, shopping cùng nhau, nấu ăn, gặp bạn bè.
- Hỏi mục tiêu quan hệ, độc quyền, quan điểm tiền/con cái/nơi sống/gia đình.
- Giới thiệu bạn bè/gia đình khi đủ thân.
- Xin lỗi/làm hòa, reassurance khi ghen, đặt ranh giới.

Mỗi buổi hẹn có:

- Địa điểm/scene, chi phí, thời gian realtime, NPC avatar/biểu cảm.
- Chủ đề đối thoại và lựa chọn đánh đổi.
- Kết quả thân thiết/thích/tin tưởng/xung đột, ký ức và lịch hẹn tiếp theo.
- NPC có thể hủy hẹn, đến muộn, ghosting, đề nghị gặp lại hoặc dừng tìm hiểu.

### 5.2. Chính thức bạn trai/bạn gái

- Thỏa thuận độc quyền/mở/polyamory phải rõ; không tự suy diễn.
- Công khai hay giữ riêng tư ảnh hưởng gia đình/bạn bè/mạng xã hội.
- Kỷ niệm, sinh nhật, lễ, kế hoạch tương lai, gặp gia đình, du lịch chung.
- Ghen tuông, kiểm soát điện thoại, bạn khác giới, người yêu cũ, khoảng cách địa lý là storylet theo trạng thái.
- NPC có thể đề nghị chính thức, sống chung, cầu hôn hoặc chia tay trước người chơi.

### 5.3. Yêu xa và chuyển nơi sống

- Khoảng cách tăng chi phí/thời gian gặp, giảm thân mật nếu không chăm sóc.
- Video call, quà gửi xa, thăm nhau, visa/du lịch, chuyển thành phố/quốc gia.
- Một bên chuyển đi vì nghề/học/gia đình tạo lựa chọn: yêu xa, chuyển theo, chia tay, cưới sớm.
- NPC nước ngoài có ngôn ngữ, visa, văn hóa, gia đình và kế hoạch định cư riêng.

---

## 6. Cho tiền, vay tiền, quà và shopping

### 6.1. Cho tiền

Hành động “Cho tiền” phải phân biệt:

- Cho không hoàn lại.
- Cho vay có hạn trả/lãi hoặc không lãi.
- Trả giúp hóa đơn/học phí/y tế/thuê nhà.
- Góp tiền hẹn hò, du lịch, sống chung, cưới, nuôi con.
- Đầu tư/kinh doanh chung.
- Bảo lãnh/nợ chung, chỉ khi đủ tuổi/pháp lý và cảnh báo rủi ro.

UI trước khi gửi:

- Số tiền, mục đích, số dư còn lại, dự phòng tháng, quan hệ/giai đoạn.
- Đây là cho hay vay, hạn trả, điều kiện, hậu quả nếu không trả.
- NPC có thể nhận, từ chối vì tự trọng, xin ít hơn/nhiều hơn, nghi ngờ động cơ hoặc lợi dụng tùy tính cách.

Hệ quả:

- Cho đúng lúc tăng tin tưởng/ân tình; cho quá mức tạo lệ thuộc, kỳ vọng, ghen tị hoặc bị lợi dụng.
- Tiền không mua đứt tình cảm/cam kết/đồng thuận tình dục.
- Vay không trả làm giảm `financialTrust`, sinh callback nhắc nợ, xung đột, chia tay, pháp lý nếu lớn.
- NPC cũng có thể cho/vay tiền cho người chơi, đòi nợ, tha nợ hoặc cắt quan hệ.

### 6.2. Sổ tiền quan hệ

`moneyLedger` ghi:

- Ngày giờ, người cho/nhận, số tiền, mục đích, cho/vay/trả, hạn trả, trạng thái, ghi chú.
- Tổng đã cho/nhận, nợ còn lại, lần trả gần nhất.
- Liên kết timeline, danh bạ, ngân hàng/điện thoại và save/revert.

### 6.3. Quà và shopping

- Mua quà từ Shopping: hoa, sách, thời trang, trang sức, điện tử, nước hoa, đồ sở thích, nhẫn, quà trẻ em.
- Quà có ảnh/model, giá, chất lượng, mức hợp sở thích/tính cách/dịp, thời gian giao, thiệp/ghi chú.
- Shopping cùng NPC: chọn ngân sách, ai trả/chia, thử đồ, ý kiến NPC, mua cho mình/cho NPC/cho nhà/con.
- Quà đắt không luôn tốt: NPC giản dị có thể khó chịu; NPC thực dụng thích giá trị; quà đúng sở thích hiệu quả hơn giá.
- Lặp quà/khen giảm hiệu quả; tặng sai dịp/sai người gây ghen/xung đột.
- Nhẫn cầu hôn/cưới có chất liệu, giá, kích cỡ, ý nghĩa, bảo hành, khả năng trả/đổi/bán sau chia tay/ly hôn.

### 6.4. Tài chính chung

Khi sống chung/kết hôn:

- Tài khoản/quỹ chung tùy chọn, tỷ lệ góp, ngân sách nhà, thuê/mua nhà, điện nước, ăn uống, con cái, bảo hiểm, nợ.
- Tài sản riêng/chung, giấy tờ đứng tên, thỏa thuận tiền hôn nhân nếu quốc gia cho phép.
- Giấu nợ, cờ bạc, mua sắm quá mức, thất nghiệp, cho gia đình hai bên tiền tạo storylet.
- Ly hôn phân chia theo thỏa thuận/luật mô phỏng, đóng góp, con cái và bằng chứng.

---

## 7. Sống chung

### 7.1. Điều kiện và chuẩn bị

- Cả hai đồng ý, đủ tuổi pháp lý/thuê nhà, có nơi ở, ngân sách, bàn chi phí, việc nhà, riêng tư, khách, thú cưng, gia đình hai bên.
- Chọn nhà của ai, thuê/mua mới, chuyển đồ, hợp đồng, đặt cọc, chìa khóa, phòng riêng/chung.
- Nếu chưa kết hôn, quyền tài sản/con cái theo quốc gia mô phỏng phải hiển thị khác hôn nhân.

### 7.2. Đời sống chung

- Scene nhà/diorama thay đổi: đồ của NPC, ảnh, tủ đồ, phòng, thói quen, lịch sinh hoạt.
- Việc nhà, nấu ăn, dọn dẹp, tiếng ồn, giờ ngủ, bạn bè đến chơi, gia đình ghé thăm.
- Chi phí chung, tiết kiệm, mua nội thất/smart items, sửa nhà, chuyển nhà.
- Thân mật tăng nếu chăm sóc; xung đột tăng nếu kiểm soát, bừa bộn, tiền bạc, thiếu riêng tư.
- NPC có lịch làm việc/học, bạn bè, gia đình, bệnh, mood và nhu cầu riêng.

### 7.3. Tách nhà/chia tay khi sống chung

- Ai rời đi, chia đồ/tài sản/nợ/đặt cọc, thời gian chuyển, con/thú cưng.
- Có thể vẫn yêu nhưng sống riêng, ly thân thử, hoặc chia tay.
- Timeline, nhà ở, inventory, danh bạ và gia phả cập nhật nhất quán.

---

## 8. Cầu hôn và hôn nhân

### 8.1. Cầu hôn

Điều kiện gợi ý:

- Đang partner/sống chung hoặc quan hệ tương đương, cả hai đủ tuổi kết hôn theo quốc gia, không đang kết hôn với người khác.
- `commitment`, `trust`, `compatibility` đủ cao; đã bàn con cái, tiền, nơi sống, gia đình, nghề nghiệp.
- Có nhẫn hoặc hình thức cầu hôn không nhẫn theo tính cách/văn hóa.
- Địa điểm/bối cảnh: nhà, cafe, du lịch, nơi kỷ niệm, trước gia đình/bạn bè hoặc riêng tư.

Kết quả:

- Đồng ý → đính hôn, ký ức/Life Recap/timeline.
- Hoãn → giữ quan hệ, điều kiện cần giải quyết.
- Từ chối → tổn thương, có thể vẫn yêu, chia tay hoặc cầu hôn lại sau thời gian/thay đổi thật.
- NPC cũng có thể cầu hôn người chơi; người chơi chọn đồng ý/hoãn/từ chối.

Cầu hôn bất ngờ trước đám đông khi NPC ngại/không sẵn sàng có thể phản tác dụng.

### 8.2. Đính hôn và chuẩn bị cưới

- Chọn ngày, ngân sách, địa điểm, khách mời, gia đình hai bên, trang phục, nhẫn cưới, chụp ảnh, tuần trăng mật.
- Giấy tờ đăng ký kết hôn, quốc tịch/visa nếu khác nước, thỏa thuận tài sản, đổi họ nếu muốn/luật cho phép.
- Xung đột chi phí, gia đình, tôn giáo/văn hóa, người yêu cũ, bí mật tiền/nợ/con riêng.
- Hoãn/hủy hôn có chi phí đặt cọc, danh tiếng, quan hệ gia đình.

### 8.3. Hôn nhân

- Đăng ký pháp lý và/hoặc lễ cưới; trạng thái bạn đời trong Profile, gia phả, giấy tờ, bảo hiểm, thừa kế, bệnh viện, thuế mô phỏng.
- Tài chính chung/riêng, nhà ở, con cái, gia đình hai bên, kỷ niệm, kế hoạch hưu trí.
- Hôn nhân không khóa hạnh phúc: chăm sóc, giao tiếp, tiền, con, nghề, sức khỏe, ngoại tình, bạo lực/kiểm soát ảnh hưởng.
- Bạn đời NPC có nghề, thu nhập, sức khỏe, mục tiêu, gia đình và có thể thăng chức/thất nghiệp/bệnh/mất.
- Kết hôn đồng giới/khác quốc tịch theo luật mô phỏng từng quốc gia; nếu nơi sống không công nhận, có lựa chọn đăng ký nơi khác/sống chung/hôn nhân biểu tượng và hệ quả giấy tờ.

---

## 9. Have sex giữa người lớn đồng thuận

### 9.1. Điều kiện mở

- Mọi bên từ 18 tuổi, pack 18+ opt-in, mức nội dung cho phép.
- Đồng thuận rõ, tỉnh táo, không ép buộc/đe dọa/lợi dụng quyền lực.
- Quan hệ/thỏa thuận cho phép: độc quyền, casual, FWB, quan hệ mở, hôn nhân; nếu ngoài thỏa thuận thì là ngoại tình.
- Địa điểm riêng tư/an toàn, thời gian/năng lượng/sức khỏe phù hợp.
- NPC có thể chủ động đề nghị, từ chối, hoãn, đặt giới hạn hoặc dừng giữa chừng.

### 9.2. Lựa chọn trước cảnh fade-to-black

- Đồng thuận/giới hạn, địa điểm, thời gian.
- Bao cao su, biện pháp tránh thai khác, không tránh thai, đang muốn có con.
- Kiểm tra STI/thảo luận an toàn nếu quan hệ mới/casual.
- Rủi ro bị phát hiện nếu nơi công cộng/ngoại tình/sống chung gia đình.
- Dừng lại/đổi sang ôm hôn/ngủ chung không have sex.

### 9.3. Hệ quả

- Thân mật, tin tưởng, hạnh phúc, stress, năng lượng, ghen, cam kết thay đổi theo chất lượng/aftercare/ký ức.
- Aftercare: ôm, nói chuyện, nước/ăn nhẹ, ngủ lại, nhắn tin sáng hôm sau, đưa về, chăm sóc khi khó chịu.
- Không aftercare hoặc thái độ lạnh nhạt có thể giảm tin tưởng, đặc biệt lần đầu/casual/tình một đêm.
- Mang thai, STI, scandal, bị phát hiện, hối tiếc, phát triển thành hẹn hò/FWB/no-contact.
- Lặp lại quá thường xuyên giảm hiệu quả chỉ số, tốn năng lượng/thời gian, có thể gây mệt/bệnh nếu sức khỏe kém.
- Thoại 18+ biến thể theo tính cách/giai đoạn quan hệ, có cài đặt Tắt/Lãng mạn/18+; NPC không gửi thoại 18+ khi chưa opt-in.

### 9.4. Tình một đêm và FWB

- Mục đích casual phải rõ; không hứa hẹn giả để đạt đồng thuận.
- Sau tình một đêm: lưu danh bạ hoặc không, nhắn tin, làm bạn, FWB, hẹn hò, ngại ngùng/no-contact, mang thai/STI, bị bạn đời phát hiện.
- FWB có thỏa thuận tần suất, độc quyền tình dục hay không, ranh giới cảm xúc, kiểm tra sức khỏe, điều kiện dừng.
- Một bên phát sinh tình cảm trong khi bên kia không muốn là storylet đánh đổi.

### 9.5. Threesome/quan hệ mở

- Chỉ người lớn đồng thuận, thỏa thuận rõ mọi bên, ranh giới/an toàn/tránh thai/STI.
- Ghen, so sánh, hối tiếc, scandal, mang thai và xác định cha/mẹ sinh học nếu liên quan.
- Không dùng threesome như phần thưởng farm chỉ số; hậu quả quan hệ thật.

---

## 10. Tránh thai, mang thai và sinh con

### 10.1. Ý định sinh con

Trước khi have sex có thể có con, game phân biệt:

- Không muốn con, dùng tránh thai.
- Không chủ động tránh thai, chấp nhận khả năng.
- Đang cố gắng có con.
- Một bên muốn, bên kia chưa muốn/không muốn.
- Không thể mang thai tự nhiên do tuổi/sức khỏe/giới tính sinh học; lựa chọn nhận nuôi, mang thai hộ/hỗ trợ sinh sản nếu game mở và luật/quốc gia/chi phí phù hợp.

NPC có mong muốn con riêng, thay đổi theo tuổi, tiền, nghề, sức khỏe, quan hệ, gia đình và trải nghiệm.

### 10.2. Xác suất mang thai minh bạch trong mô hình game

Đây là mô hình gameplay đơn giản hóa, không phải dự đoán y tế cá nhân.

Mỗi lần have sex có khả năng thụ thai:

```text
p = p_base(age_of_pregnant_person)
  × fertility_factor
  × cycle_factor
  × contraception_factor
  × health_factor
  × difficulty_factor
p = clamp(p, 0, 0.45)
```

Xác suất nền mỗi lần trong mô hình game:

| Tuổi người có thể mang thai | `p_base` khi không tránh thai |
|---:|---:|
| 18–24 | 0,18 |
| 25–29 | 0,16 |
| 30–34 | 0,12 |
| 35–39 | 0,07 |
| 40–44 | 0,03 |
| 45–49 | 0,008 |
| 50+ | 0,001 hoặc 0 tùy hồ sơ sinh sản game |

Hệ số tránh thai:

| Biện pháp trong game | Hệ số còn lại |
|---|---:|
| Không tránh thai | 1,00 |
| Bao cao su dùng đúng | 0,08 |
| Thuốc tránh thai đều | 0,03 |
| Vòng/cấy/tiêm dài hạn | 0,01 |
| Triệt sản/thắt ống dẫn tinh | 0,001 |
| Dùng không đều/sự cố | 0,35–0,70 tùy storylet |

Hệ số khác:

- Đang cố gắng có con/đúng thời điểm: `cycle_factor = 1,25`.
- Không rõ chu kỳ: `1,00`.
- Sức khỏe sinh sản thấp/bệnh/stress nặng: `0,4–0,8`.
- Điều trị hỗ trợ sinh sản: tăng theo gói/chi phí, có thất bại và tác dụng phụ.
- Độ khó không nên biến xác suất sinh học thành phi lý; chỉ điều chỉnh nhẹ `0,9–1,1` và hậu quả kinh tế/sức khỏe.

UI hiển thị khoảng xác suất ước tính trước lựa chọn, ví dụ “Mô hình game: khoảng 1–2% lần này” hoặc “khoảng 15–20%”, cùng biện pháp đang dùng. Sau nhiều lần, xác suất tích lũy phải đúng toán học, không reset giả tạo.

Nếu nhiều bạn tình trong cùng chu kỳ, game lưu khả năng cha/mẹ sinh học và xét nghiệm xác nhận khi cần; không tự khẳng định sai.

### 10.3. Phát hiện mang thai

- Trễ kinh/triệu chứng, que thử, khám thai, siêu âm, xác nhận tuổi thai.
- Thời điểm biết tin phụ thuộc chăm sóc sức khỏe/tiền/triệu chứng.
- Phản ứng hai bên, gia đình, bạn đời, người tình, công việc/học tập.
- Lựa chọn tiếp tục thai kỳ, chuẩn bị nuôi con, nhận nuôi sau sinh, hoặc chấm dứt thai kỳ chỉ trong khuôn khổ luật mô phỏng quốc gia, tuổi thai, sức khỏe, chi phí và cài đặt nội dung; trình bày tôn trọng, không ép buộc.
- Nếu một bên giấu thai, bỏ đi, phủ nhận trách nhiệm hoặc đòi xét nghiệm, sinh storylet/callback/pháp lý.

### 10.4. Thai kỳ

Theo tuần/tháng realtime:

- Khám thai, xét nghiệm, siêu âm, vitamin, dinh dưỡng, nghỉ ngơi, chi phí, bảo hiểm.
- Triệu chứng, sức khỏe, stress, năng lượng, công việc/học tập, nghỉ thai sản, hỗ trợ bạn đời/gia đình.
- Biến chứng, nguy cơ sảy thai/sinh non, bệnh thai kỳ; có cảnh báo, phòng ngừa, cấp cứu, không random mất thai vô cớ không tín hiệu.
- Chuẩn bị nhà, phòng trẻ em, đồ sơ sinh, tên con, người đỡ đầu, kế hoạch sinh, giấy tờ/bảo hiểm.
- NPC mang thai có lịch khám, mood, nhu cầu, công việc và phản ứng riêng; người chơi có thể đi khám cùng, cho tiền, chăm sóc, né tránh.

### 10.5. Sinh con

- Chuyển dạ, bệnh viện/nhà hộ sinh, bác sĩ/y tá, bạn đời/gia đình có mặt, chi phí, biến chứng, hồi phục.
- Em bé sơ sinh thật: giới tính, cân nặng/chiều dài, sức khỏe, gene ngoại hình/tính cách/năng khiếu từ cha mẹ, tên, quốc tịch/nơi sinh, giấy khai sinh.
- Gia phả cập nhật cha/mẹ/ông bà/anh chị em; timeline/Life Recap snapshot.
- Sinh đôi/ba hiếm, có chi phí/chăm sóc cao hơn.
- Nếu cha/mẹ không rõ, xét nghiệm, đăng ký khai sinh, trách nhiệm cấp dưỡng và quan hệ sau đó.

### 10.6. Nhận nuôi/hỗ trợ sinh sản

- Nhận nuôi: điều kiện tuổi, thu nhập, nhà ở, hồ sơ, phỏng vấn, thời gian chờ, chi phí, trẻ có tuổi/gia phả/gene riêng, thích nghi gia đình.
- IVF/mang thai hộ: chỉ khi game mở, luật quốc gia, chi phí lớn, xác suất thành công, sức khỏe, đạo đức/pháp lý, quan hệ với người hiến/mang thai hộ.
- Con riêng/con nuôi/con chung phân biệt trong gia phả, quyền thừa kế/custody theo mô phỏng.

---

## 11. Chăm con và gia đình

### 11.1. Trẻ sơ sinh và trẻ nhỏ

- Cho bú/pha sữa, ru ngủ, thay tã, tắm, khám tiêm chủng, bệnh, quấy khóc, thiếu ngủ cha mẹ.
- Chi phí sữa/tã/quần áo/y tế/giữ trẻ; nghỉ làm, giảm KPI, stress, quan hệ bạn đời.
- Chia việc chăm con, thuê bảo mẫu, ông bà hỗ trợ, nhà trẻ.
- Mốc phát triển: cười, lẫy, bò, đi, nói, mẫu giáo, tiểu học.

### 11.2. Con lớn dần

- Trường học, bạn bè, tính cách, năng khiếu, sức khỏe, kỷ luật, tiền tiêu vặt, công nghệ, tuổi teen, nghề nghiệp.
- Cha mẹ tương tác: chơi, dạy học, nói chuyện, tặng quà, cho tiền, đặt giới hạn, xin lỗi, tham dự sự kiện.
- Con là NPC character có avatar/model theo tuổi, mục tiêu, ký ức, quan hệ riêng với từng cha/mẹ/anh chị em.
- Con có thể yêu quý, xa cách, nổi loạn, chăm sóc cha mẹ khi già, thừa kế hoặc tranh chấp.

### 11.3. Nhiều con và gia đình ghép

- Anh chị em ruột/cùng cha khác mẹ/cùng mẹ khác cha/con nuôi/con riêng.
- Ghen tị, chia sẻ phòng/tiền/thời gian, bảo vệ nhau, xung đột.
- Bạn đời mới làm cha/mẹ kế, ranh giới kỷ luật, ex và lịch thăm con.
- Gia phả, họ tên, quốc tịch, giấy tờ, thừa kế nhất quán.

### 11.4. Chi phí và đánh đổi

- Mỗi con tăng chi phí nhà, ăn uống, y tế, giáo dục, thời gian và stress; cũng tăng hạnh phúc/ý nghĩa/ký ức nếu chăm sóc tốt.
- Không chăm con làm giảm quan hệ, sức khỏe/tâm lý trẻ, can thiệp gia đình/trường học/pháp lý nếu bỏ bê nghiêm trọng.
- Độ khó cao tăng chi phí/bệnh/thiếu hỗ trợ nhưng vẫn có đường phục hồi.

---

## 12. Ngoại tình, ghen tuông và quan hệ mở

### 12.1. Định nghĩa theo thỏa thuận

- Độc quyền/hôn nhân độc quyền: nhắn tin tán tỉnh, hẹn hò, have sex, tình cảm sâu với người khác có thể là ngoại tình tùy ranh giới đã bàn.
- Quan hệ mở/polyamory: chỉ là vi phạm khi vượt thỏa thuận, giấu giếm, không an toàn, bỏ bê bạn đời.
- FWB/casual: phát sinh người khác không tự động là ngoại tình nếu không độc quyền.

### 12.2. Cơ hội và lựa chọn

- NPC chủ động tán tỉnh, người yêu cũ quay lại, đồng nghiệp, app dating, du lịch, creator/fan, tình một đêm.
- Người chơi/NPC có thể từ chối, đặt ranh giới, thú nhận cám dỗ, thỏa thuận lại, giấu giếm, ngoại tình cảm xúc/thể chất.
- Dấu vết: tin nhắn, ảnh, lịch trình, tiền, quà, bạn chung, STI, mang thai, danh tiếng.
- Xác suất phát hiện tăng theo thời gian, mức giấu giếm, ghen, kỹ năng quan sát NPC, công nghệ, người chứng kiến; không phát hiện tức thì vô cớ mọi lần.

### 12.3. Khi bị phát hiện/thú nhận

- Đối thoại, bằng chứng, phủ nhận/thú nhận/xin lỗi, yêu cầu cắt liên lạc, tư vấn cặp đôi, ly thân, chia tay/ly hôn, trả thù không được thưởng.
- Ảnh hưởng tin tưởng, tôn trọng, ghen, an toàn, gia đình/con cái/tài sản/danh tiếng.
- Hòa giải cần thời gian, minh bạch, thay đổi hành vi, callback; không mua chuộc bằng một món quà.
- NPC cũng có thể ngoại tình, thú nhận, giấu giếm, bỏ đi với người khác hoặc xin cơ hội.

---

## 13. Chia tay, ly thân, ly hôn

### 13.1. Chia tay

- Một bên hoặc cả hai quyết định; lý do chính/phụ, đối thoại, thời điểm/địa điểm, trả đồ, tiền/vay, nhà ở, thú cưng, con cái.
- Phản ứng NPC theo tính cách: buồn, giận, nhẹ nhõm, níu kéo, ghosting, làm bạn, chặn, quay lại sau.
- Giai đoạn hậu chia tay: stress, hạnh phúc, ngủ, công việc, bạn bè/gia đình hỗ trợ, người yêu cũ nhắn tin, rebound dating.
- Không ép quay lại; stalking/quấy rối có hậu quả.

### 13.2. Ly thân

- Sống riêng, tài chính tạm thời, lịch con, tư vấn, thử hòa giải, hẹn hò người khác theo thỏa thuận/luật.
- Thời gian ly thân ảnh hưởng ly hôn, tài sản, custody, cảm xúc.

### 13.3. Ly hôn

- Hồ sơ/tòa án/hòa giải theo quốc gia, chi phí, thời gian, luật sư, bằng chứng ngoại tình/bạo lực/tài sản/nợ.
- Phân chia nhà, tiền, tài sản, nợ, doanh nghiệp, hưu trí, nhẫn/quà, thú cưng.
- Cấp dưỡng bạn đời nếu chênh lệch thu nhập, thời gian hôn nhân, chăm con, sức khỏe.
- Đổi họ, giấy tờ, bảo hiểm, thừa kế, trạng thái hôn nhân, gia phả.
- NPC có thể khởi kiện, trì hoãn, giấu tài sản, thỏa thuận hòa bình hoặc tranh chấp.

---

## 14. Quyền nuôi con và cấp dưỡng

### 14.1. Custody

Yếu tố mô phỏng:

- Tuổi/sức khỏe/nhu cầu trẻ, quan hệ với từng cha/mẹ, thời gian chăm sóc trước đó.
- Thu nhập, nhà ở, lịch làm việc, sức khỏe tâm thần/thể chất, bạo lực/bỏ bê/lạm dụng chất.
- Nơi sống/trường học, anh chị em, mong muốn trẻ đủ lớn, khả năng hợp tác co-parent.
- Quốc gia/luật mô phỏng và thỏa thuận hai bên.

Hình thức:

- Nuôi chung 50/50 hoặc tỷ lệ khác.
- Một bên nuôi chính, bên kia thăm/gặp cuối tuần/lễ.
- Giám hộ pháp lý chung/riêng, quyền quyết định y tế/giáo dục.
- Hạn chế thăm nếu nguy hiểm, giám sát thăm, thay đổi custody khi hoàn cảnh đổi.

### 14.2. Cấp dưỡng con

```text
child_support =
  base_child_cost(age, city, health, education)
  × custody_share_adjustment
  × income_share_adjustment
  × difficulty_factor
```

- Hiển thị số tiền/tháng, ngày trả, người nhận, chi phí con, thu nhập hai bên.
- Trả đúng hạn tăng tin tưởng/co-parent; chậm/quỵt gây nợ cấp dưỡng, xung đột, pháp lý, giảm quan hệ con.
- Thay đổi thu nhập/thất nghiệp/bệnh/con đủ tuổi làm điều chỉnh cấp dưỡng.
- Cho tiền thêm, quà, học phí, y tế ghi riêng, không tự thay cấp dưỡng trừ thỏa thuận.

### 14.3. Co-parenting

- Lịch đón/trả, trường học, bệnh viện, sinh nhật/lễ, du lịch, giấy tờ/passport cho con.
- Bạn đời mới, chuyển thành phố/quốc gia, kỷ luật khác nhau, con bị kẹt giữa hai bên.
- NPC ex có đời sống, người yêu mới, công việc, sức khỏe; callback ký ức hôn nhân/con chung.

---

## 15. NPC chủ động và ký ức/callback

### 15.1. NPC chủ động theo giai đoạn

| Giai đoạn | NPC có thể chủ động |
|---|---|
| Người quen | Nhắn hỏi thăm, mời cafe, giới thiệu bạn |
| Bạn bè | Rủ hoạt động, nhờ giúp, vay tiền, chúc mừng |
| Talking/Dating | Tán tỉnh, hẹn, ghen, hỏi độc quyền, ghosting |
| Partner | Đề nghị sống chung, gặp gia đình, cầu hôn, chia tay |
| Sống chung/Hôn nhân | Bàn tiền/nhà/con, chăm sóc khi bệnh, xung đột, kỷ niệm |
| Mang thai/Nuôi con | Đi khám, chuẩn bị đồ, chăm con, xin hỗ trợ |
| Rạn nứt | Xin lỗi, tư vấn, ly thân, ngoại tình, đòi ly hôn |
| Ex/Co-parent | Nhắn về con, tiền, gặp lại, quay lại hoặc cắt liên lạc |

Giới hạn inbox/giờ yên lặng, không spam; tin quan trọng tự pause hoặc vào hàng đợi.

### 15.2. Callback

NPC nhắc lại:

- Lần đầu gặp, buổi hẹn đáng nhớ, quà, tiền/vay, lời hứa, lần have sex/aftercare nếu phù hợp riêng tư.
- Cầu hôn, cưới, mang thai, sinh con, bệnh, thất nghiệp, ngoại tình, chia tay.
- Kỷ niệm ngày quen/yêu/cưới/sinh con; sinh nhật bạn đời/con.
- Ân tình, nợ tiền, xung đột chưa giải quyết, bí mật.

Callback phải đúng thời gian, quan hệ, cảm xúc và không lộ thông tin NPC không thể biết.

### 15.3. Đời sống NPC ngoài người chơi

- NPC học/làm, thăng chức/thất nghiệp, chuyển nhà, yêu người khác, kết hôn, có con, bệnh, mất.
- Khi người chơi xa cách, quan hệ nguội; gặp lại có cập nhật đời sống.
- NPC trong gia phả/công ty/danh bạ dùng cùng character/avatar, không tạo bản sao mâu thuẫn.

---

## 16. UI/UX quan hệ

### 16.1. Hub Quan hệ

Phân tầng:

- Gia đình
- Bạn bè
- Hẹn hò/Bạn đời
- Con cái
- Ex/Co-parent
- Công việc/Người quen
- Danh bạ

Mỗi NPC card:

- Avatar, tên, tuổi, nơi sống, nghề, giai đoạn quan hệ, mood.
- 3–5 chỉ số quan trọng nhất, ký ức gần nhất, việc cần làm/lịch hẹn.
- Hành động chính: Nhắn, Hẹn, Tặng quà, Cho tiền, Tương tác; hành động phụ trong menu.
- Badge mang thai, nợ tiền, sinh nhật, tin chưa đọc, xung đột, cấp dưỡng.

### 16.2. Hồ sơ quan hệ

- Timeline riêng của cặp đôi/gia đình.
- Chỉ số, thỏa thuận, lịch sử giai đoạn, tiền/vay/quà, con chung, nhà chung, giấy tờ hôn nhân/ly hôn/custody.
- Điều kiện tiến triển gần nhất và rủi ro hiện tại.
- Nút Shopping/quà/nhẫn, cho tiền, hẹn, sống chung, cầu hôn, have sex 18+, chia tay theo điều kiện.

### 16.3. Điện thoại

- Chat, dating, mạng xã hội, ngân hàng chuyển tiền, lịch hẹn, ảnh, danh bạ.
- Tin nhắn NPC có avatar, trạng thái chưa đọc, lựa chọn trả lời, chặn/báo cáo.
- Chuyển tiền hiển thị xác nhận, mục đích, cho/vay, số dư.

### 16.4. Timeline/Life Recap

Mốc quan hệ lớn tự ghi:

- Gặp, match, hẹn đầu, chính thức, sống chung, cầu hôn, cưới, have sex lần đầu nếu riêng tư cho phép, mang thai, sinh con, ngoại tình phát hiện, chia tay, ly hôn, custody.
- Ảnh/avatar, địa điểm, lựa chọn, hệ quả, checkpoint gần mốc.
- Ẩn chi tiết 18+/y tế khi export/chia sẻ nếu người chơi chọn.

---

## 17. Độ khó và cân bằng

| Yếu tố | Dễ | Thường | Khó | Sinh tồn |
|---|---|---|---|---|
| Match/hẹn thành công | Cao | Trung bình | Cạnh tranh | Cạnh tranh mạnh |
| Ghosting/xung đột | Thấp | Trung bình | Cao | Cao nhưng có tín hiệu |
| Chi phí hẹn/cưới/con | Thấp | Thực tế | Cao | Rất cao |
| NPC lợi dụng tiền | Hiếm | Có thể | Thường hơn | Rủi ro rõ |
| Mang thai ngoài kế hoạch | Xác suất sinh học gần như nhau, hỗ trợ nhiều | Chuẩn | Ít hỗ trợ, chi phí cao | Áp lực lớn |
| Ngoại tình bị phát hiện | Thấp hơn | Chuẩn | Cao hơn | Cao, hậu quả nặng |
| Ly hôn/custody | Hòa bình hơn | Chuẩn | Tranh chấp | Tranh chấp/chi phí cao |
| Phục hồi sau chia tay | Nhanh | Chuẩn | Chậm | Chậm, cần hỗ trợ |

Chống farm:

- Quà/tiền/khen/nhắn/have sex lặp giảm hiệu quả.
- Cooldown hẹn, nhu cầu riêng tư, năng lượng, lịch NPC.
- NPC nhớ hành vi thao túng, hứa suông, vay không trả, ngoại tình.
- Không thể mua cam kết, đồng thuận, custody hoặc tha thứ bằng tiền đơn thuần.

---

## 18. Save, revert, timeline và nhánh

- Relationship, tiền/vay, quà, thỏa thuận, thai kỳ, con, hôn nhân/ly hôn/custody lưu trong checkpoint.
- Revert về trước cầu hôn/mang thai/ngoại tình/ly hôn tạo nhánh mới; nhánh cũ giữ lịch sử/con cái/quan hệ.
- Undo revert khôi phục nhánh trước.
- Seed chống reroll reload cho match, cầu hôn, mang thai, giới tính/sức khỏe con, phát hiện ngoại tình, custody; revert hợp lệ tạo nhánh nhưng ghi dấu đã dùng quay lại thời gian nếu độ khó yêu cầu.
- Export/import giữ ID NPC/con/gia phả, ẩn dữ liệu 18+/y tế/tài chính theo lựa chọn.

---

## 19. Thứ tự triển khai

### Đợt 1 — Vòng đời cốt lõi

- State machine làm quen → bạn bè → talking → dating → partner → sống chung → cầu hôn → hôn nhân → chia tay/ly hôn.
- Chỉ số, thỏa thuận, NPC chủ động, ký ức, timeline.
- Cho tiền/vay/quà/shopping/nhẫn.

### Đợt 2 — Sex, thai kỳ, con cái

- Have sex 18+ đồng thuận, tránh thai/mang thai minh bạch, thai kỳ/sinh con/chăm con/gia phả.
- Ngoại tình/phát hiện, FWB/tình một đêm/quan hệ mở.
- Con là NPC character lớn dần.

### Đợt 3 — Pháp lý và đời sống dài hạn

- Ly thân/ly hôn/tài sản/cấp dưỡng/custody/co-parent.
- Nhận nuôi/hỗ trợ sinh sản, gia đình ghép, yêu xa/visa, NPC đời sống dài hạn.
- Cân bằng seed, UI polish, export/import, nhánh timeline.

---

## 20. Acceptance tests

### State machine và điều kiện

- **REL-01:** Người lạ qua app/cafe match, chat, lưu danh bạ và thành người quen; NPC có avatar/character bền vững.
- **REL-02:** Người quen đủ tương tác thành bạn bè/bạn thân; xa cách lâu làm nguội nhưng ký ức còn.
- **REL-03:** Bạn bè có thể thành talking/dating nếu tương thích; tỏ tình thất bại có thể giữ bạn hoặc xa cách.
- **REL-04:** Talking qua nhiều buổi hẹn mới thành dating; NPC có thể từ chối/hoãn/ghosting có lý do.
- **REL-05:** Dating thỏa thuận độc quyền/mở rõ trước khi thành bạn trai/bạn gái chính thức.
- **REL-06:** Partner đủ điều kiện sống chung; thiếu nhà/tiền/cam kết thì UI giải thích và NPC có thể từ chối.
- **REL-07:** Cầu hôn thành công/hoãn/từ chối đều có đối thoại, ký ức, timeline và hệ quả quan hệ.
- **REL-08:** Đính hôn chuẩn bị cưới, giấy tờ/chi phí/gia đình; hủy hôn có hệ quả.
- **REL-09:** Hôn nhân cập nhật Profile, gia phả, giấy tờ, tài chính, nhà ở, bảo hiểm/thừa kế mô phỏng.
- **REL-10:** NPC chủ động nhắn, hẹn, đề nghị chính thức/sống chung/cầu hôn/chia tay theo tính cách và trạng thái.

### Tiền, quà, shopping

- **REL-11:** Cho tiền không hoàn lại trừ đúng số dư, ghi ledger/timeline, NPC nhận/từ chối theo hoàn cảnh.
- **REL-12:** Cho vay có hạn trả; trả đúng/trả chậm/quỵt sinh callback, xung đột và thay đổi financialTrust.
- **REL-13:** NPC cho/vay tiền cho người chơi và đòi nợ/tha nợ hợp lý.
- **REL-14:** Mua quà/shopping cùng NPC, quà hợp sở thích hiệu quả hơn quà đắt sai gu; lặp quà giảm hiệu quả.
- **REL-15:** Mua nhẫn cầu hôn/cưới, dùng trong cầu hôn, xử lý nhẫn sau từ chối/chia tay/ly hôn.
- **REL-16:** Sống chung/kết hôn có quỹ chung, chi phí nhà, tài sản riêng/chung và storylet giấu nợ/cờ bạc.

### Have sex, tránh thai, mang thai

- **REL-17:** Dưới 18 tuổi hoặc chưa opt-in 18+ không xuất hiện have sex/tình một đêm/thoại 18+.
- **REL-18:** Have sex chỉ khi mọi bên đồng thuận; NPC từ chối/dừng thì cảnh dừng, không phạt ép buộc.
- **REL-19:** Lựa chọn bao cao su/tránh thai/không tránh thai/muốn con hiển thị xác suất mang thai mô hình game minh bạch.
- **REL-20:** Xác suất mang thai thay đổi đúng theo tuổi, biện pháp, sức khỏe sinh sản và tích lũy nhiều lần.
- **REL-21:** Tình một đêm/FWB có aftercare, lưu danh bạ, diễn biến bạn bè/hẹn hò/no-contact/mang thai/STI.
- **REL-22:** Threesome/quan hệ mở chỉ người lớn đồng thuận, vi phạm thỏa thuận sinh ghen/xung đột.
- **REL-23:** Phát hiện mang thai qua que thử/khám, phản ứng hai bên/gia đình/công việc và lựa chọn tiếp tục thai kỳ hợp lệ.
- **REL-24:** Thai kỳ tiến triển theo realtime, khám thai/chi phí/triệu chứng/biến chứng có cảnh báo và chăm sóc.
- **REL-25:** Sinh con tạo em bé sơ sinh thật, gene cha mẹ, giấy khai sinh, gia phả, timeline/Life Recap.
- **REL-26:** Mang thai với người tình/ngoại tình có xét nghiệm cha/mẹ, trách nhiệm, phát hiện và hệ quả quan hệ/pháp lý.
- **REL-27:** Nhận nuôi/hỗ trợ sinh sản có điều kiện, chi phí, xác suất/thời gian chờ và gia phả đúng loại quan hệ.

### Chăm con/gia đình

- **REL-28:** Chăm sơ sinh tốn thời gian/tiền/năng lượng, ảnh hưởng công việc/KPI/bạn đời; chia việc/bảo mẫu/ông bà hỗ trợ.
- **REL-29:** Con lớn dần qua tuổi, avatar/model, trường học, tính cách, ký ức và quan hệ riêng với cha/mẹ.
- **REL-30:** Nhiều con/gia đình ghép có anh chị em, con riêng/con nuôi, ghen tị, chi phí và gia phả nhất quán.
- **REL-31:** Bỏ bê con làm giảm quan hệ/sức khỏe và kích hoạt hỗ trợ/can thiệp; chăm sóc tốt tạo callback tích cực.

### Ngoại tình/chia tay/ly hôn/custody

- **REL-32:** Ngoại tình chỉ tính theo thỏa thuận độc quyền/mở; quan hệ mở đúng thỏa thuận không bị phạt sai.
- **REL-33:** Dấu vết ngoại tình tích lũy, xác suất phát hiện tăng hợp lý, không phát hiện vô cớ ngay lập tức mọi lần.
- **REL-34:** Bị phát hiện/thú nhận có đối thoại, hòa giải có điều kiện, ly thân/chia tay/ly hôn và callback dài hạn.
- **REL-35:** Chia tay xử lý trả đồ, tiền/vay, nhà ở, thú cưng, con, hậu chia tay và khả năng làm bạn/quay lại.
- **REL-36:** Ly thân có sống riêng, tài chính tạm thời, lịch con, hòa giải hoặc tiến tới ly hôn.
- **REL-37:** Ly hôn phân chia tài sản/nợ/nhà/doanh nghiệp, chi phí/thời gian/luật sư và cập nhật giấy tờ/gia phả.
- **REL-38:** Custody quyết định theo lợi ích trẻ, lịch chăm sóc, thu nhập/nhà ở/an toàn; có lịch thăm và thay đổi khi hoàn cảnh đổi.
- **REL-39:** Cấp dưỡng con tính minh bạch, trả đúng/chậm/quỵt có nợ, pháp lý, quan hệ co-parent và con.
- **REL-40:** Co-parenting có lịch đón/trả, trường/y tế/lễ/du lịch, bạn đời mới và xung đột lịch trình.

### NPC, ký ức, UI, save

- **REL-41:** NPC nhớ lần gặp, hẹn, quà, tiền, lời hứa, cầu hôn, mang thai, con, ngoại tình, chia tay và callback đúng ngữ cảnh.
- **REL-42:** NPC có đời sống riêng: nghề, chuyển nhà, yêu/kết hôn/có con/bệnh/mất khi xa người chơi.
- **REL-43:** Hub Quan hệ phân tầng gia đình/bạn bè/hẹn hò/con/ex/công việc/danh bạ, card có avatar/chỉ số/ký ức/hành động.
- **REL-44:** Hồ sơ quan hệ hiện timeline, thỏa thuận, tiền/quà, con, nhà, giấy tờ, điều kiện tiến triển và rủi ro.
- **REL-45:** Điện thoại chat/dating/chuyển tiền/lịch hẹn/danh bạ nối đúng NPC và trạng thái quan hệ.
- **REL-46:** Timeline/Life Recap ghi mốc quan hệ lớn, ẩn chi tiết riêng tư khi export nếu chọn.
- **REL-47:** Save/reload/revert giữ quan hệ, tiền/vay, thai kỳ, con, hôn nhân/ly hôn/custody và ký ức; nhánh mới không phá nhánh cũ.
- **REL-48:** Độ khó thay đổi cạnh tranh, chi phí, xung đột, hậu quả và phục hồi nhưng không phá khóa tuổi/đồng thuận.
- **REL-49:** Mô phỏng nhiều seed báo tỷ lệ match, chính thức, sống chung, cầu hôn, cưới, mang thai, chia tay, ly hôn, custody theo độ khó.
- **REL-50:** Lái UI thật trọn luồng: làm quen → bạn bè → hẹn hò → bạn trai/bạn gái → cho tiền/quà → sống chung → cầu hôn → cưới → have sex/tránh thai hoặc muốn con → mang thai → sinh/chăm con → xung đột/ngoại tình hoặc hòa giải → chia tay/ly hôn/custody nếu chọn nhánh đó.

---

## 21. Điều kiện nghiệm thu tổng thể

Không nghiệm thu chỉ vì có nút “Hẹn hò”, “Cầu hôn”, “Have sex” hay “Sinh con”. Builder phải chứng minh bằng lái UI và mô phỏng seed:

- Quan hệ tiến triển qua nhiều giai đoạn có điều kiện, NPC từ chối/chủ động và ký ức.
- Tiền/vay/quà/shopping/nhẫn tác động thật lên tài chính và quan hệ, không mua đứt tình cảm.
- Have sex chỉ người lớn đồng thuận, tránh thai/mang thai minh bạch, thai kỳ/sinh/chăm con nối gia phả/timeline.
- Sống chung/cầu hôn/hôn nhân có nhà, tài chính, giấy tờ, gia đình và đời sống NPC.
- Ngoại tình/chia tay/ly hôn/custody/cấp dưỡng có hậu quả dài hạn và co-parenting.
- Save/revert/nhánh timeline giữ toàn bộ trạng thái quan hệ/con cái.
