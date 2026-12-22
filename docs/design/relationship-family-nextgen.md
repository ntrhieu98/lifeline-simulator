# Một Đời — Quan hệ, have sex 18+, hôn nhân, con cái và thế hệ tiếp theo

Ngày thiết kế: 22/12/2026  
Phạm vi: tăng mạnh gameplay cua/làm quen/hẹn hò, have sex giữa người lớn đồng thuận theo dạng fade-to-black, tránh thai/kế hoạch sinh con, mang thai/khám thai/sinh con/đặt tên/khai sinh/chăm con, sống chung/cầu hôn/cưới/tài sản chung/ly hôn/quyền nuôi/cấp dưỡng, con cái lớn lên, thừa kế và tiếp tục chơi bằng thế hệ sau.

Tài liệu này là chuẩn thiết kế/nghiệm thu cho builder. **Không sửa artifact trong nhiệm vụ này.**

Tài liệu liên quan:

- `relationship-lifecycle.md` — vòng đời quan hệ tổng thể.
- `relationship-encounter-quotas-npc.md` — quota gặp gỡ, kênh làm quen và NPC chủ động.
- `npc-contexts-dialogue.md` — character NPC, ký ức và đối thoại nhiều lượt.
- `mortality-six-pillars.md` — tử vong, cáo phó, thừa kế và tiếp tục bằng con cháu.
- `difficulty-balance.md` — Dễ/Thường/Khó/Sinh tồn và kinh tế tầng lớp.

---

## 0. Chốt cập nhật mới nhất của người chơi

### 0.1. Lượt quan hệ tính theo ngày/tuần, không tính theo năm

- Quota làm quen/gặp gỡ phải reset theo **ngày game** hoặc chu kỳ ngắn theo tuần, tuyệt đối không dùng quota “mỗi năm”.
- Chuẩn hiện hành nên giữ:
  - **10 lượt random ngoài đời/ngày game**.
  - **20 lượt khám phá app/ngày game dùng chung** cho mạng xã hội/video ngắn/app hẹn hò.
  - Một số hoạt động sâu có cooldown theo ngày/tuần, ví dụ hẹn lớn, tiệc, chuyến đi, cầu hôn, thủ tục pháp lý; cooldown không được biến thành quota năm.
- Khi hết lượt hôm nay, người chơi vẫn chat/hẹn/chăm sóc quan hệ hiện có, gia đình, đồng nghiệp, NPC chủ động và lịch hẹn đã đặt.
- UI luôn hiện lượt còn lại, thời điểm reset và hành động nào sẽ trừ lượt.

### 0.2. Đã có bạn trai/bạn gái vẫn được tìm người khác

- Có bạn trai/bạn gái, sống chung hoặc đã cưới **không khóa** app hẹn hò, làm quen, tán tỉnh hay tìm bạn trai/bạn gái khác.
- Hệ thống chỉ thay đổi hệ quả theo thỏa thuận:
  - Quan hệ mở/polyamory đúng thỏa thuận: được phép, vẫn có ghen/lịch trình/ranh giới.
  - Độc quyền/hôn nhân độc quyền: tìm người khác là lựa chọn ngoại tình hoặc dấu hiệu muốn chia tay; có dấu vết, rủi ro phát hiện và hậu quả.
  - Chưa rõ thỏa thuận: game gợi ý nói rõ trước, nhưng không chặn cứng người chơi.
- NPC cũng có thể đang có người yêu/vợ/chồng, đang ly thân, quan hệ mở, hoặc giấu trạng thái; người chơi phải khám phá qua hồ sơ/đối thoại/bạn chung/dấu vết.

### 0.3. Gameplay phải “có cua, có cưa, có hậu quả”

Không chấp nhận chuỗi nút phẳng kiểu `Làm quen → Hẹn hò → Have sex → Cưới → Sinh con` luôn thành công.

Mỗi giai đoạn phải có:

- Bối cảnh, mục tiêu, cảm xúc và thông tin chưa đầy đủ.
- Chuỗi đối thoại/lựa chọn nhiều lượt, NPC phản ứng theo tính cách, mood, lịch trình, giá trị, ký ức và hoàn cảnh.
- Tín hiệu xanh/vàng/đỏ quan sát được, nhưng không lộ toàn bộ xác suất nội bộ.
- Chi phí thời gian realtime, năng lượng, tiền, danh tiếng và cơ hội bị bỏ lỡ.
- Khả năng bị từ chối, ghosting, hoãn, đặt ranh giới, ghen, hiểu lầm, quay lại, chia tay hoặc chuyển thành bạn bè.
- Callback sau vài ngày/tuần/năm: NPC nhắc lần hẹn, món quà, lời hứa, lần bị thất hứa, chuyện tiền, con cái, ngoại tình hoặc kỷ niệm.

---

## 1. Nguyên tắc bất biến

### 1.1. Tuổi, đồng thuận và trình bày 18+

- **Have sex, tình một đêm, FWB, quan hệ mở có yếu tố tình dục, thoại tán tỉnh 18+ và creator 18+ chỉ mở khi mọi nhân vật liên quan từ 18 tuổi**, pack 18+ đã opt-in và mức nội dung cho phép.
- Trẻ em/thiếu niên chỉ có bạn bè, gia đình, học đường và tình cảm phù hợp tuổi; không xuất hiện trong pool dating tình dục/18+.
- Đồng thuận phải rõ ràng, tỉnh táo, tự nguyện và có thể rút lại bất cứ lúc nào. Say xỉn nặng, bất tỉnh, bị đe dọa, bị kiểm soát, chênh lệch quyền lực bị lợi dụng hoặc không đủ khả năng quyết định thì không có đồng thuận hợp lệ.
- Cảnh have sex dùng **fade-to-black**: trước cảnh là đối thoại/lựa chọn/ranh giới/an toàn; sau cảnh là aftercare, cảm xúc, ký ức và hệ quả. Không hiển thị hành vi tình dục explicit trên avatar/model.
- Thoại 18+ có mức cài đặt riêng: Tắt / Lãng mạn / 18+. NPC không gửi nội dung vượt mức người chơi đã chọn.
- Ép buộc, chuốc say, đe dọa, tống tiền bằng ảnh riêng tư, stalking và trả thù không được thưởng; phải có hậu quả quan hệ, danh tiếng, pháp lý và an toàn.
- Mọi xu hướng/giới tính dùng cùng hệ thống. Bối cảnh gia đình/xã hội có thể tạo áp lực, nhưng game không mặc định phạt/kỳ thị và luôn có lựa chọn an toàn/tôn trọng.

### 1.2. NPC là người có đời sống riêng

Mỗi bạn tình/bạn đời/con cái quan trọng là character bền vững:

- ID/seed/avatar/gene ổn định; tuổi/ngày sinh; quốc tịch/nơi sống/ngôn ngữ.
- Tính cách, giá trị, mục tiêu, ranh giới, xu hướng quan hệ, mong muốn con cái, quan điểm tiền bạc/hôn nhân.
- Học vấn/nghề/thu nhập/nợ/tài sản; sức khỏe thể chất/tinh thần/sinh sản; lịch trình.
- Gia đình, bạn bè, người yêu cũ, bí mật, ký ức và quan hệ với NPC khác.
- Có thể chủ động nhắn tin, tán tỉnh, hẹn, đề nghị chính thức/sống chung/cầu hôn/muốn con, từ chối, chia tay, ngoại tình, xin ly hôn hoặc rời đi.

### 1.3. Sáu trụ cột cốt truyện

1. **Storylet theo trạng thái:** tiền, stress, nghề, sức khỏe, nhà ở, con cái, gia đình, danh tiếng và lịch sử quyết định sự kiện.
2. **NPC ký ức/callback:** nhớ lần gặp, hẹn, quà, tiền, lời hứa, have sex/aftercare ở mức riêng tư, mang thai, sinh con, ngoại tình, chia tay.
3. **Đánh đổi:** cua người mới tốn thời gian và rủi ro mất người hiện tại; có con tăng ý nghĩa nhưng giảm tiền/ngủ/tự do; cưới chung tài sản có lợi ích và rủi ro.
4. **Nhịp vi mô–chu kỳ–bước ngoặt:** nhắn tin/hẹn cafe, kỷ niệm/khám thai/lịch nuôi con, cầu hôn/sinh con/ly hôn/thừa kế.
5. **Đời thường xen kịch tính:** nấu ăn, đưa con đi học, chăm bệnh làm nền cho biến cố.
6. **Bản sắc/môi trường tích lũy:** thói quen chăm sóc, thất hứa, kiểm soát, hào phóng, né tránh để lại trait/danh tiếng; nhà có ảnh cưới, phòng trẻ em, đồ chơi, giấy tờ, kỷ vật.

### 1.4. Minh bạch vừa đủ

UI phải cho người chơi hiểu:

- Giai đoạn quan hệ, thỏa thuận độc quyền/mở và điều kiện gần nhất để tiến triển.
- Chi phí thời gian/tiền/năng lượng và rủi ro lớn trước hành động quan trọng.
- Lý do NPC đồng ý/từ chối/hoãn/chia tay ở mức quan sát được.
- Xác suất mang thai theo **mô hình game** trước lựa chọn tránh thai/không tránh thai/muốn con.
- Quyền/nghĩa vụ pháp lý mô phỏng trước sống chung, cưới, mua tài sản chung, ly hôn, custody.

Không hiển thị mọi trọng số ẩn; nhưng kết quả lớn không được vô cớ.

---

## 2. Mô hình dữ liệu cốt lõi

### 2.1. Relationship và thỏa thuận

```ts
type RelationshipStage =
  | "stranger" | "matched" | "acquaintance" | "friend" | "close_friend"
  | "talking" | "dating" | "partner" | "cohabiting" | "engaged"
  | "married" | "separated" | "divorced" | "ex" | "co_parent"
  | "no_contact" | "blocked";

type RelationshipAgreement =
  | "undefined" | "casual" | "friends_with_benefits" | "exclusive"
  | "open" | "polyamorous" | "married_exclusive" | "married_open"
  | "separated_dating_allowed" | "separated_dating_not_allowed";

interface Relationship {
  id: string;
  personAId: string;
  personBId: string;
  stage: RelationshipStage;
  agreement: RelationshipAgreement;
  sourceChannel: string;
  metAt: GameDateTime;
  metPlaceId?: string;
  stageSince: GameDateTime;
  publicStatus: "private" | "friends_know" | "family_know" | "public";
  metrics: RelationshipMetrics;
  boundaries: BoundaryRecord[];
  memories: RelationshipMemory[];
  promises: PromiseRecord[];
  moneyLedger: MoneyRecord[];
  childrenIds: string[];
  pregnancyIds: string[];
  sharedHomeId?: string;
  cohabitation?: CohabitationRecord;
  engagement?: EngagementRecord;
  marriage?: MarriageRecord;
  divorce?: DivorceRecord;
  custody?: CustodyRecord[];
  sexualHealthPrivate?: SexualHealthRecord; // chỉ người lớn, ẩn khi export nếu chọn
}
```

Một nhân vật có thể có nhiều Relationship cùng lúc. UI phải phân biệt:

- Người đang tìm hiểu.
- Bạn trai/bạn gái chính thức.
- Bạn đời sống chung/vợ/chồng.
- FWB/casual.
- Người tình bí mật.
- Ex/co-parent.

Không tự xóa quan hệ cũ khi bắt đầu quan hệ mới.

### 2.2. Chỉ số quan hệ nhiều chiều

Mỗi chỉ số 0–100, có xu hướng và nguyên nhân gần nhất:

| Chỉ số | Ý nghĩa |
|---|---|
| `familiarity` | Mức quen biết |
| `friendship` | Tình bạn/quý mến |
| `attraction` | Sức hút, chỉ dùng phù hợp tuổi/ngữ cảnh |
| `romanticInterest` | Muốn hẹn hò/cam kết lãng mạn |
| `intimacy` | Thân mật cảm xúc/thể chất phù hợp tuổi và đồng thuận |
| `trust` | Tin tưởng |
| `respect` | Tôn trọng/ranh giới |
| `compatibility` | Hợp lối sống, tiền, con cái, nơi sống, giá trị |
| `commitment` | Mức sẵn sàng cam kết |
| `jealousy` | Ghen/bất an |
| `conflict` | Xung đột tích lũy |
| `safety` | Cảm giác an toàn |
| `financialTrust` | Tin tưởng tiền bạc |
| `parentingAlignment` | Hợp nhau về con cái/cách nuôi dạy |
| `householdCompatibility` | Hợp sống chung/việc nhà/lịch sinh hoạt |

Không dùng một ngưỡng duy nhất cho mọi NPC. Tính cách, tuổi, văn hóa, kinh nghiệm, mục tiêu, độ khó và hoàn cảnh thay đổi ngưỡng.

### 2.3. Hồ sơ sinh sản và kế hoạch con cái

```ts
interface FertilityProfile {
  canBecomePregnant: boolean;
  canCausePregnancy: boolean;
  fertilityBand: "unknown" | "low" | "typical" | "high" | "infertile" | "sterilized";
  knownConditions: string[];
  contraception?: ContraceptionRecord;
  lastStiTestAt?: GameDateTime;
  stiStatusPrivate?: "unknown" | "negative" | "positive_treated" | "positive_untreated";
  childDesire: "never" | "not_now" | "open" | "want_soon" | "actively_trying" | "undecided";
  desiredChildren?: number;
  preferredTiming?: string;
}
```

- Hồ sơ sinh sản là dữ liệu riêng tư; NPC chỉ chia sẻ theo mức tin tưởng/ngữ cảnh.
- Game không suy diễn khả năng sinh sản chỉ từ giới tính trình bày; dùng hồ sơ sinh học mô phỏng của character.
- Nhận nuôi, hỗ trợ sinh sản, mang thai hộ nếu mở phải có luật/chi phí/xác suất/đạo đức riêng, không thay thế thai kỳ tự nhiên một cách miễn phí.

### 2.4. Thai kỳ, trẻ em và gia đình

```ts
interface Pregnancy {
  id: string;
  pregnantPersonId: string;
  otherBiologicalParentCandidates: string[];
  confirmedOtherBiologicalParentId?: string;
  conceivedAtEstimate: GameDateTime;
  discoveredAt?: GameDateTime;
  dueDateEstimate: GameDateTime;
  status: "unknown" | "suspected" | "confirmed" | "ongoing" | "birth" | "ended" | "lost";
  intentionAtConception: "planned" | "accepted_risk" | "contraception_failure" | "unplanned";
  contraceptionUsed?: string;
  health: PregnancyHealth;
  appointments: MedicalAppointment[];
  birthPlan?: BirthPlan;
  childIds: string[];
  privacy: "private" | "partner_knows" | "family_knows" | "public";
}

interface ChildLink {
  childId: string;
  parentId: string;
  linkType: "biological" | "adoptive" | "step" | "guardian" | "surrogate" | "donor";
  legalStatus: "recognized" | "pending" | "disputed" | "not_recognized";
  custodyShare?: number;
  supportObligationId?: string;
}
```

Con là character đầy đủ, không phải vật phẩm/trạng thái của cha mẹ.

---

## 3. Gameplay cua gái/cua trai/làm quen và hẹn hò

### 3.1. Kênh gặp gỡ

- Random ngoài đời: cafe, công viên, gym, thư viện, siêu thị, trường học người lớn, công sở, sự kiện, du lịch, hàng xóm, bạn chung giới thiệu.
- App mạng xã hội: bài viết, nhóm sở thích, sự kiện, bạn chung, bình luận, livestream.
- App video ngắn: creator, fan, duet/collab, livestream, bình luận.
- App hẹn hò: swipe/match/chat/hẹn cafe an toàn; chỉ người lớn.
- Công sở/trường học: đồng nghiệp, sếp/nhân viên, bạn học, khách hàng; có rủi ro quyền lực/danh tiếng/chính sách nơi làm việc.
- Người yêu cũ, bạn thân lâu năm, hàng xóm, bạn của bạn đời, creator/fan, người nổi tiếng.
- Đang có bạn đời vẫn dùng được mọi kênh; UI cảnh báo thỏa thuận/rủi ro nhưng không khóa.

Pool NPC theo nơi sống: ở Việt Nam chủ yếu người đang sống tại Việt Nam; tỷ lệ người nước ngoài/du khách tăng ở sân bay, khu du lịch, trường/công ty quốc tế và sự kiện quốc tế. Không gắn tính cách/nguy cơ xấu theo quốc tịch/giới tính.

### 3.2. Chuỗi cua/làm quen nhiều lượt

Một cuộc làm quen chất lượng gồm 3–8 lượt, hẹn hò sâu 6–12 lượt:

1. **Tín hiệu đầu:** ngoại hình/avatar, bối cảnh, sở thích, bạn chung, mood, ngôn ngữ cơ thể, trạng thái quan hệ quan sát được.
2. **Mở lời:** chào hỏi, hài hước, hỏi về bối cảnh, giúp đỡ, bình luận, nhắn tin đầu tiên.
3. **Khám phá:** nghề/học, sở thích, quê/nơi sống, mục tiêu, gia đình, quan điểm tiền/con cái ở mức phù hợp.
4. **Tăng thân mật:** chia sẻ chuyện cá nhân, kỷ niệm, nỗi sợ, ước mơ; NPC có thể đáp lại hoặc giữ khoảng cách.
5. **Tán tỉnh/ranh giới:** khen, trêu, chạm nhẹ phù hợp ngữ cảnh, mời hẹn riêng; NPC có thể thích, ngại, từ chối hoặc đặt giới hạn.
6. **Hẹn đầu:** chọn địa điểm/thời gian/ngân sách/phương tiện; đến muộn, hóa đơn, chủ đề, bạn bè/gia đình xuất hiện, thời tiết, sự cố.
7. **Sau hẹn:** nhắn tin, cảm ơn, ghosting, hẹn tiếp, làm bạn, casual, talking hoặc no-contact.
8. **Callback:** NPC nhắc chi tiết buổi hẹn, món ăn, câu đùa, lời hứa, món quà hoặc lần bị thất hứa.

Mỗi lượt có 3–5 đáp án khác sắc thái. Đáp án khóa vẫn hiện nếu là mục tiêu phấn đấu, kèm điều kiện mở. Không có đáp án đúng tuyệt đối; lựa chọn “ngọt” với NPC này có thể phản tác dụng với NPC khác.

### 3.3. Yếu tố ảnh hưởng kết quả cua

- Ngoại hình/avatar, vệ sinh, trang phục, phong cách, sức khỏe, năng lượng.
- Tính cách, hài hước, tự tin, đồng cảm, lắng nghe, ghi nhớ chi tiết.
- Sở thích/giá trị/ngôn ngữ/nơi sống/tuổi/giai đoạn đời tương thích.
- Nghề/thu nhập/danh tiếng nhưng không biến tiền thành nút mua tình cảm.
- Bối cảnh: riêng tư, an toàn, thời gian, địa điểm, có bạn chung, đang vội/mệt/say.
- Lịch sử: đã từng từ chối, bị ghosting, người yêu cũ, bạn đời hiện tại, tin đồn.
- NPC đang có mục tiêu riêng: tập trung sự nghiệp, mới chia tay, muốn cưới, chỉ casual, muốn con, không muốn con, đang ly thân.

### 3.4. Hẹn hò và chính thức

Giai đoạn:

```text
Người lạ → Match/Người quen → Talking → Dating → Bạn trai/Bạn gái
                         ↘ Bạn bè
                         ↘ Casual/FWB (18+)
                         ↘ Ghosting/No-contact
```

Hành động:

- Nhắn tin, gọi/video call, hẹn cafe/ăn tối/phim/du lịch ngắn.
- Tặng quà, cho tiền/vay tiền, shopping cùng, gặp bạn bè/gia đình.
- Bàn độc quyền/mở, công khai hay giữ riêng tư, yêu xa, chuyển nơi sống.
- Đề nghị chính thức, sống thử, sống chung, cầu hôn.
- Chia tay, quay lại, làm bạn, cắt liên lạc.

NPC có thể:

- Chủ động tán tỉnh/hẹn/đề nghị chính thức.
- Ghen khi người chơi mập mờ với người khác.
- Hỏi “chúng ta là gì”, đặt deadline cam kết, rời đi nếu bị treo quá lâu.
- Từ chối vì chưa sẵn sàng, khác mục tiêu, gia đình, khoảng cách, tiền, con cái, người yêu cũ.

### 3.5. Chống farm và chống spam

- Nhắn/khen/tặng quà/hẹn lặp giảm hiệu quả; NPC cần không gian và lịch riêng.
- Quà đắt không bù được thiếu tôn trọng/thất hứa.
- Nhiều người cùng lúc tốn thời gian, lịch hẹn chồng chéo, dấu vết tin nhắn/ảnh/bạn chung.
- NPC chủ động có giới hạn inbox/giờ yên lặng; tin quan trọng vào hàng đợi hoặc tự pause.
- Save/reload không reroll match/ghosting/kết quả hẹn; revert tạo nhánh riêng.

---

## 4. Have sex 18+ đồng thuận, fade-to-black

### 4.1. Điều kiện mở

Tất cả điều kiện sau phải đúng:

- Mọi bên từ 18 tuổi.
- Pack 18+ opt-in và mức nội dung cho phép.
- Đồng thuận rõ ràng, tỉnh táo, không ép buộc/đe dọa/lợi dụng quyền lực.
- Địa điểm đủ riêng tư/an toàn; thời gian/năng lượng/sức khỏe phù hợp.
- Thỏa thuận quan hệ cho phép, hoặc người chơi/NPC chủ động chọn vi phạm thỏa thuận và chấp nhận hậu quả.
- NPC không bị khóa bởi trạng thái bệnh nặng, tang chế, khủng hoảng, đang chăm con sơ sinh không có hỗ trợ, hoặc ranh giới cá nhân.

NPC có thể chủ động đề nghị, từ chối, hoãn, đặt giới hạn, đổi ý hoặc dừng giữa chừng. Từ chối không bị phạt bằng cơ chế ép buộc; phản ứng tôn trọng có thể tăng trust/respect.

### 4.2. Chuỗi lựa chọn trước fade-to-black

Trước cảnh, người chơi chọn qua đối thoại tự nhiên, không hiện bảng kỹ thuật khô cứng:

1. **Đồng thuận và ranh giới:** muốn tiếp tục, chỉ ôm hôn/ngủ chung, dừng lại, điều gì không thoải mái.
2. **Bối cảnh:** nhà riêng, nhà NPC, khách sạn, khi du lịch, nơi rủi ro bị phát hiện.
3. **An toàn:** bao cao su, biện pháp tránh thai đang dùng, không tránh thai, đang muốn có con.
4. **Sức khỏe tình dục:** hỏi/kiểm tra STI nếu quan hệ mới/casual; chia sẻ kết quả nếu tin tưởng.
5. **Kỳ vọng sau đó:** ngủ lại, đưa về, nhắn tin sáng hôm sau, giữ casual, tiến tới hẹn hò, giữ bí mật.
6. **Rủi ro:** bạn đời/gia đình/bạn chung có thể phát hiện; ảnh/tin nhắn riêng tư; danh tiếng/công việc.

Sau lựa chọn, màn hình fade-to-black ngắn, chuyển tới aftercare/sáng hôm sau. Không mô tả hành vi explicit.

### 4.3. Aftercare và hệ quả

Aftercare là gameplay thật:

- Ôm, nói chuyện, nước/ăn nhẹ, tắm/nghỉ, ngủ lại, đưa về, nhắn tin cảm ơn, hỏi cảm xúc.
- Lạnh nhạt/bỏ đi ngay/không nhắn lại có thể giảm trust/intimacy, nhất là lần đầu, casual hoặc khi NPC nhạy cảm.
- Chăm sóc tốt tăng intimacy/trust, mở đối thoại sâu, callback và khả năng chính thức.
- Hệ quả có thể gồm hạnh phúc, stress giảm/tăng, mệt, ghen, hối tiếc, gắn bó, muốn gặp lại, muốn dừng, mang thai, STI, bị phát hiện, scandal.
- Lặp lại quá thường xuyên giảm hiệu quả chỉ số, tốn năng lượng/thời gian, ảnh hưởng công việc/học tập/sức khỏe.
- NPC nhớ thái độ trước/sau, việc tôn trọng ranh giới, dùng biện pháp an toàn và giữ lời hứa.

### 4.4. Các dạng quan hệ tình dục người lớn

- **Trong hẹn hò/bạn đời/hôn nhân:** thân mật gắn với cam kết, con cái, nhà ở, lịch trình, stress.
- **Tình một đêm:** mục đích casual rõ; sau đó có thể lưu danh bạ, làm bạn, FWB, hẹn hò, ngại ngùng/no-contact, mang thai/STI/bị phát hiện.
- **FWB:** thỏa thuận tần suất, độc quyền tình dục hay không, ranh giới cảm xúc, kiểm tra sức khỏe, điều kiện dừng; một bên phát sinh tình cảm là storylet.
- **Quan hệ mở/polyamory:** mọi bên liên quan đồng thuận, ranh giới/lịch/an toàn rõ; vi phạm thỏa thuận vẫn gây ghen/xung đột.
- **Nhiều người cùng lúc:** chỉ người lớn đồng thuận, fade-to-black, không explicit; hệ quả ghen/so sánh/hối tiếc/scandal/mang thai/xác định cha mẹ sinh học nếu liên quan.
- **Ngoại tình:** không bị khóa chỉ vì đang có bạn đời; dấu vết và hậu quả theo mục 9.

Không dùng have sex như nút farm hạnh phúc. Chất lượng phụ thuộc quan hệ, sức khỏe, stress, riêng tư, đồng thuận, aftercare và ký ức.

### 4.5. STI và sức khỏe tình dục

- Quan hệ không an toàn với bạn tình mới/casual/ngoại tình có rủi ro STI mô phỏng.
- Triệu chứng có thể xuất hiện muộn; khám/xét nghiệm/điều trị tốn tiền/thời gian.
- Thông báo cho bạn tình là lựa chọn đạo đức/quan hệ; giấu bệnh gây mất trust và hậu quả sức khỏe/pháp lý nếu cố ý.
- Bao cao su giảm rủi ro STI và mang thai; biện pháp tránh thai nội tiết/dài hạn không tự động chống STI.
- Dữ liệu STI là riêng tư, ẩn khỏi timeline công khai/export nếu người chơi chọn.

---

## 5. Tránh thai và kế hoạch sinh con

### 5.1. Ý định con cái phải là gameplay đối thoại

Trước khi quan hệ có thể thụ thai, game phân biệt:

- Không muốn con và dùng tránh thai.
- Chưa muốn con nhưng chấp nhận rủi ro.
- Mở lòng nếu có con.
- Đang chủ động cố gắng có con.
- Một bên muốn, bên kia chưa/không muốn.
- Không thể thụ thai tự nhiên; cân nhắc nhận nuôi/hỗ trợ sinh sản.
- Đã đủ con, muốn dừng, cân nhắc triệt sản/thắt ống dẫn tinh.

NPC có mong muốn con riêng, thay đổi theo tuổi, sức khỏe, tiền, nhà ở, nghề, quan hệ, gia đình, trải nghiệm nuôi con và độ khó.

Lựa chọn giấu ý định, tháo bao cao su không đồng thuận, nói dối về tránh thai/thuốc hoặc ép có con là vi phạm đồng thuận nghiêm trọng, không được thưởng và có hậu quả quan hệ/pháp lý.

### 5.2. Biện pháp tránh thai trong game

| Biện pháp | Gameplay |
|---|---|
| Bao cao su | Mua/mang theo, dùng đúng/sự cố, giảm STI + thai |
| Thuốc tránh thai | Uống đều/quên liều, chi phí, tác dụng phụ, khám định kỳ |
| Vòng/cấy/tiêm dài hạn | Chi phí đầu, hiệu quả lâu, khám/tháo/đổi |
| Triệt sản/thắt ống dẫn tinh | Quyết định lớn, tư vấn, chi phí, gần như vĩnh viễn |
| Không tránh thai | Rủi ro cao, chỉ khi cả hai hiểu và đồng thuận |
| Đang cố gắng có con | Theo dõi thời điểm, khám sinh sản, stress nếu lâu chưa có |

Mua biện pháp tránh thai qua Shopping/nhà thuốc/bệnh viện; thiếu tiền/không mang theo tạo lựa chọn hoãn/mua/đổi hoạt động/chấp nhận rủi ro có đồng thuận.

### 5.3. Mô hình xác suất mang thai minh bạch

Đây là mô hình gameplay đơn giản hóa, không phải dự đoán/tư vấn y tế cá nhân.

```text
p = p_base(age_of_pregnant_person)
  × fertility_factor
  × cycle_factor
  × contraception_factor
  × health_factor
  × difficulty_factor

p = clamp(p, 0, 0.45)
```

Xác suất nền mỗi lần không tránh thai trong mô hình game:

| Tuổi người có thể mang thai | `p_base` |
|---:|---:|
| 18–24 | 0,18 |
| 25–29 | 0,16 |
| 30–34 | 0,12 |
| 35–39 | 0,07 |
| 40–44 | 0,03 |
| 45–49 | 0,008 |
| 50+ | 0,001 hoặc 0 tùy hồ sơ sinh sản |

Hệ số tránh thai còn lại:

| Biện pháp | Hệ số |
|---|---:|
| Không tránh thai | 1,00 |
| Bao cao su dùng đúng | 0,08 |
| Thuốc tránh thai đều | 0,03 |
| Vòng/cấy/tiêm dài hạn | 0,01 |
| Triệt sản/thắt ống dẫn tinh | 0,001 |
| Dùng không đều/sự cố | 0,35–0,70 tùy storylet |

Hệ số khác:

- Đang cố gắng/đúng thời điểm: `cycle_factor = 1,25`.
- Không rõ chu kỳ: `1,00`.
- Sức khỏe sinh sản thấp/bệnh/stress nặng: `0,4–0,8`.
- Hỗ trợ sinh sản: tăng theo gói/chi phí, có thất bại/tác dụng phụ.
- Độ khó chỉ điều chỉnh nhẹ `0,9–1,1`; chủ yếu thay đổi chi phí/hỗ trợ/hậu quả.

UI hiển thị khoảng ước tính trước lựa chọn, ví dụ “Mô hình game: khoảng 1–2% lần này” hoặc “15–20%”. Xác suất tích lũy nhiều lần phải đúng toán học, không reset giả tạo.

Nếu nhiều bạn tình trong cùng chu kỳ, lưu danh sách cha/mẹ sinh học có thể và xét nghiệm xác nhận khi cần; không tự khẳng định sai.

### 5.4. Kế hoạch sinh con chủ động

Chuỗi gameplay:

1. Bàn mong muốn con, số con, thời điểm, nhà ở, tiền, nghề, người hỗ trợ.
2. Khám sức khỏe/sinh sản, tiêm chủng/vitamin nếu game mô phỏng, điều chỉnh thuốc/lối sống.
3. Tiết kiệm quỹ thai sản/nuôi con, bảo hiểm, nghỉ thai sản, kế hoạch công việc.
4. Theo dõi chu kỳ/thử thai, đối thoại khi chưa có thai, stress/ghen/áp lực gia đình.
5. Nếu khó thụ thai: khám, điều trị, IVF/hỗ trợ sinh sản, nhận nuôi, chấp nhận không con, xung đột bạn đời.
6. Khi có thai: chuyển sang thai kỳ ở mục 6.

Không biến “muốn con” thành thành công tức thì. Thời gian chờ, chi phí và cảm xúc là một phần gameplay.

---

## 6. Mang thai, khám thai, sinh con, đặt tên và khai sinh

### 6.1. Phát hiện mang thai

- Dấu hiệu: trễ kinh, mệt, buồn nôn, nhạy cảm mùi, thay đổi mood; không phải lúc nào cũng rõ.
- Que thử tại nhà, khám xác nhận, siêu âm, tuổi thai, ngày dự sinh.
- Thời điểm biết tin phụ thuộc tiền, chăm sóc sức khỏe, triệu chứng và lựa chọn kiểm tra.
- Phản ứng của người mang thai, bạn đời, người tình, gia đình, công việc/học tập.
- Lựa chọn thông báo ngay, chờ xác nhận, giấu tạm thời, nói với gia đình, công khai.
- Nếu cha/mẹ còn lại phủ nhận, bỏ đi, đòi xét nghiệm hoặc tranh trách nhiệm, sinh storylet/pháp lý/callback.

Quyết định tiếp tục thai kỳ, chuẩn bị nuôi con, gửi nhận nuôi sau sinh hoặc chấm dứt thai kỳ chỉ xuất hiện trong khuôn khổ luật mô phỏng quốc gia, tuổi thai, sức khỏe, chi phí và cài đặt nội dung; trình bày tôn trọng, không ép buộc và không biến thành nút farm.

### 6.2. Thai kỳ theo realtime

Thai kỳ tiến triển theo ngày/tuần game, không nhảy một phát từ que thử tới sinh con trừ khi người chơi tăng tốc thời gian.

Mỗi giai đoạn có:

- Khám thai, xét nghiệm, siêu âm, vitamin, dinh dưỡng, nghỉ ngơi, chi phí, bảo hiểm.
- Triệu chứng, sức khỏe, stress, năng lượng, mood, khả năng làm việc/học tập.
- Nghỉ thai sản, giảm KPI, hỗ trợ bạn đời/gia đình, thuê người giúp.
- Chuẩn bị phòng trẻ em, đồ sơ sinh, xe đẩy, ghế ô tô, bảo hiểm, quỹ dự phòng.
- Chọn tên, họ, người đỡ đầu, kế hoạch sinh, bệnh viện/nhà hộ sinh, người đi cùng.
- Storylet: gia đình hai bên, tiền, nhà chật, công việc, người yêu cũ, giới tính con, song thai, bệnh thai kỳ.

Biến chứng/sảy thai/sinh non không random vô cớ không tín hiệu. Phải có yếu tố nguy cơ, cảnh báo, lựa chọn phòng ngừa/khám/cấp cứu và hậu quả sức khỏe/tâm lý/tài chính.

NPC mang thai có lịch khám, mood, nhu cầu, công việc và phản ứng riêng. Người chơi có thể đi khám cùng, cho tiền, chăm sóc, né tránh, ngoại tình hoặc bỏ rơi; mọi lựa chọn đều có ký ức.

### 6.3. Khám thai là chuỗi tương tác

Mỗi lần khám quan trọng là chuỗi câu hỏi–lựa chọn:

- Đặt lịch, chọn bệnh viện/phòng khám, bảo hiểm, chi phí, người đi cùng.
- Bác sĩ hỏi triệu chứng, thuốc, lối sống, tiền sử; người chơi/NPC trả lời thật/giấu.
- Siêu âm/xét nghiệm: biết giới tính nếu muốn, sức khỏe thai, nguy cơ, lựa chọn điều trị/theo dõi.
- Tư vấn dinh dưỡng, nghỉ ngơi, công việc, sinh thường/mổ, kế hoạch cấp cứu.
- Sau khám: mua thuốc/vitamin, điều chỉnh lịch làm, báo gia đình/công ty, chuẩn bị đồ.

Không phải mọi lần khám đều là minigame dài; khám thường có thể gọn, khám mốc/biến chứng phải sâu.

### 6.4. Sinh con

Chuỗi sinh con gồm:

1. Dấu hiệu chuyển dạ, gọi bạn đời/gia đình, di chuyển tới bệnh viện.
2. Thủ tục nhập viện, bảo hiểm/tiền đặt cọc, người đi cùng, kế hoạch sinh.
3. Biến chứng nếu có, lựa chọn y tế khẩn cấp, chi phí.
4. Em bé chào đời: giới tính, cân nặng/chiều dài, sức khỏe, gene ngoại hình/tính cách/năng khiếu từ cha mẹ.
5. Hồi phục sau sinh, cho bú/pha sữa, thiếu ngủ, stress, hỗ trợ gia đình.
6. Đặt tên, chọn họ, giấy chứng sinh/khai sinh, quốc tịch/nơi sinh, bảo hiểm y tế cho bé.
7. Thông báo gia đình/bạn bè, ảnh/timeline/Life Recap, gia phả cập nhật.

Sinh đôi/ba hiếm, chi phí/chăm sóc cao hơn. Sinh con ngoài hôn nhân, cha/mẹ không rõ, tranh chấp nhận con phải có xét nghiệm/đăng ký/trách nhiệm cấp dưỡng.

### 6.5. Đặt tên và khai sinh

- Người chơi nhập/chọn tên, tên đệm, họ; NPC bạn đời có ý kiến, gia đình có thể đề xuất.
- Gợi ý tên theo quốc gia/ngôn ngữ/gia đình, nhưng không ép stereotype.
- Kiểm tra trùng tên anh chị em, tên đã dùng trong gia phả, ký tự hợp lệ.
- Khai sinh gồm cha/mẹ pháp lý, nơi sinh, ngày giờ sinh, quốc tịch mô phỏng, giấy tờ người giám hộ.
- Sơ sinh chưa có CCCD/ID/passport/bằng lái/thẻ ngân hàng cá nhân; chỉ có hồ sơ chào đời/khai sinh/bảo hiểm qua người giám hộ.
- Đổi tên/họ sau này qua thủ tục, chi phí, phản ứng gia đình/con khi đủ lớn.

---

## 7. Chăm con, gia đình và con lớn lên

### 7.1. Sơ sinh và trẻ nhỏ

Gameplay chăm con không chỉ trừ tiền tự động:

- Cho bú/pha sữa, ru ngủ, thay tã, tắm, khám/tiêm chủng, bệnh, quấy khóc, thiếu ngủ.
- Chia việc giữa cha mẹ, thuê bảo mẫu, ông bà hỗ trợ, nhà trẻ.
- Mua sữa/tã/quần áo/đồ chơi/ghế an toàn; nhà ở chật, tiếng ồn, hàng xóm.
- Ảnh hưởng công việc/KPI, học tập, quan hệ bạn đời, sức khỏe tinh thần.
- Mốc phát triển: cười, lẫy, bò, đi, nói, mẫu giáo, tiểu học.
- Storylet: con bệnh đêm, bảo mẫu nghỉ, ông bà tranh cách nuôi, bạn đời kiệt sức, chi phí bất ngờ.

### 7.2. Nuôi dạy theo tuổi

| Giai đoạn | Gameplay chính |
|---|---|
| 0–2 | Chăm sóc cơ bản, sức khỏe, gắn bó, chi phí, thiếu ngủ |
| 3–5 | Mẫu giáo, ngôn ngữ, kỷ luật nhẹ, bạn bè, năng khiếu |
| 6–11 | Tiểu học, bài tập, thể thao/âm nhạc, tiền tiêu vặt, công nghệ |
| 12–17 | Tuổi teen, bạn bè, trường học, định hướng, xung đột, an toàn mạng |
| 18+ | Đại học/nghề, yêu đương người lớn, tài chính, rời nhà, chăm cha mẹ |
| Trưởng thành | Hôn nhân/con cái riêng, thừa kế, gia đình nhiều thế hệ |

Cha mẹ tương tác qua chơi, dạy học, nói chuyện, tặng quà, cho tiền, đặt giới hạn, xin lỗi, tham dự sự kiện, hỗ trợ khủng hoảng.

Con có tính cách, sức khỏe, năng khiếu, bạn bè, mục tiêu, ký ức và quan hệ riêng với từng cha/mẹ/anh chị em. Cách nuôi dạy ảnh hưởng nhưng không quyết định tuyệt đối tương lai.

### 7.3. Nhiều con và gia đình ghép

- Anh chị em ruột, cùng cha khác mẹ, cùng mẹ khác cha, con nuôi, con riêng.
- Ghen tị, chia sẻ phòng/tiền/thời gian, bảo vệ nhau, xung đột, so sánh.
- Bạn đời mới làm cha/mẹ kế; ranh giới kỷ luật, lịch thăm con, ex can thiệp.
- Gia phả, họ tên, quốc tịch, giấy tờ, thừa kế và custody nhất quán.
- Ông bà, cô dì chú bác, họ hàng có thể hỗ trợ hoặc tạo áp lực.

### 7.4. Bỏ bê, xung đột và phục hồi

- Bỏ bê làm giảm gắn bó/sức khỏe/tâm lý trẻ, kích hoạt hỗ trợ gia đình/trường học/pháp lý nếu nghiêm trọng.
- Kỷ luật khắc nghiệt/bạo lực không được thưởng; có hậu quả quan hệ/pháp lý.
- Xin lỗi, thay đổi hành vi, tư vấn gia đình, dành thời gian chất lượng có thể phục hồi một phần.
- Con trưởng thành có thể gần gũi, xa cách, chăm cha mẹ già, tranh thừa kế hoặc cắt liên lạc tùy lịch sử.

---

## 8. Sống chung, cầu hôn, cưới và tài sản chung

### 8.1. Sống chung

Điều kiện và chuẩn bị:

- Cả hai đồng ý, đủ tuổi thuê/mua nhà theo mô phỏng, có nơi ở và ngân sách.
- Bàn chi phí, việc nhà, riêng tư, khách, thú cưng, gia đình hai bên, lịch ngủ/làm việc.
- Chọn nhà của ai, thuê/mua mới, chuyển đồ, hợp đồng, đặt cọc, chìa khóa, phòng riêng/chung.
- Nếu chưa kết hôn, quyền tài sản/con cái/thừa kế theo quốc gia mô phỏng khác hôn nhân và phải hiển thị rõ.

Đời sống chung:

- Scene nhà/diorama thay đổi: đồ của NPC, ảnh, tủ đồ, phòng, thói quen, lịch sinh hoạt.
- Việc nhà, nấu ăn, dọn dẹp, tiếng ồn, bạn bè đến chơi, gia đình ghé thăm.
- Chi phí chung, tiết kiệm, mua nội thất/smart items, sửa nhà, chuyển nhà.
- Thân mật tăng nếu chăm sóc; xung đột tăng nếu kiểm soát, bừa bộn, tiền bạc, thiếu riêng tư.
- Có thể tách nhà nhưng vẫn yêu, ly thân thử, hoặc chia tay/phân chia đồ/tài sản/nợ/con/thú cưng.

### 8.2. Cầu hôn

Điều kiện gợi ý, không khóa cứng một con số:

- Đang partner/sống chung hoặc quan hệ tương đương; đủ tuổi kết hôn; không đang kết hôn hợp pháp với người khác.
- Commitment/trust/compatibility đủ cao; đã bàn con cái, tiền, nơi sống, gia đình, nghề nghiệp.
- Có nhẫn hoặc hình thức không nhẫn theo tính cách/văn hóa/tài chính.
- Địa điểm: nhà, cafe, du lịch, nơi kỷ niệm, trước gia đình/bạn bè hoặc riêng tư.

Kết quả:

- Đồng ý → đính hôn, ký ức/timeline/Life Recap.
- Hoãn → giữ quan hệ, điều kiện cần giải quyết.
- Từ chối → tổn thương, vẫn yêu/chia tay/cầu hôn lại sau thay đổi thật.
- NPC cũng có thể cầu hôn người chơi; người chơi chọn đồng ý/hoãn/từ chối.
- Cầu hôn bất ngờ trước đám đông khi NPC ngại/chưa sẵn sàng có thể phản tác dụng.

### 8.3. Đính hôn và chuẩn bị cưới

- Chọn ngày, ngân sách, địa điểm, khách mời, gia đình hai bên, trang phục, nhẫn cưới, ảnh, tuần trăng mật.
- Giấy tờ đăng ký kết hôn, quốc tịch/visa nếu khác nước, thỏa thuận tài sản, đổi họ nếu muốn/luật cho phép.
- Xung đột chi phí, gia đình, văn hóa/tôn giáo, người yêu cũ, bí mật tiền/nợ/con riêng.
- Hoãn/hủy hôn có chi phí đặt cọc, danh tiếng, quan hệ gia đình và xử lý nhẫn/quà.

### 8.4. Hôn nhân

- Đăng ký pháp lý và/hoặc lễ cưới; trạng thái bạn đời trong Profile, gia phả, giấy tờ, bảo hiểm, thừa kế, bệnh viện, thuế mô phỏng.
- Tài chính chung/riêng, nhà ở, con cái, gia đình hai bên, kỷ niệm, kế hoạch hưu trí.
- Hôn nhân không khóa hạnh phúc: chăm sóc, giao tiếp, tiền, con, nghề, sức khỏe, ngoại tình, kiểm soát ảnh hưởng.
- Bạn đời NPC có nghề/thu nhập/sức khỏe/mục tiêu/gia đình; có thể thăng chức, thất nghiệp, bệnh, ngoại tình, xin ly hôn, mất.
- Kết hôn đồng giới/khác quốc tịch theo luật mô phỏng từng quốc gia; nếu nơi sống không công nhận, có lựa chọn đăng ký nơi khác/sống chung/hôn nhân biểu tượng và hệ quả giấy tờ.

### 8.5. Tài sản chung và tài chính gia đình

Mỗi tài sản/nợ phải có chủ sở hữu rõ:

```ts
interface AssetOwnership {
  assetId: string;
  owners: { personId: string; sharePercent: number }[];
  acquiredAt: GameDateTime;
  acquiredDuring: "before_relationship" | "cohabiting" | "engaged" | "married" | "separated";
  fundingSource: "personal" | "joint" | "loan" | "gift" | "inheritance";
  legalRegime: string; // theo quốc gia/thỏa thuận mô phỏng
  debtIds: string[];
}
```

Gameplay:

- Quỹ chung, tài khoản riêng, ngân sách nhà, tiền nuôi con, tiết kiệm, đầu tư, bảo hiểm.
- Mua nhà/xe/nội thất chung; đứng tên một người/hai người; vay thế chấp; bảo lãnh nợ.
- Thỏa thuận tiền hôn nhân, tài sản riêng, quà/thừa kế riêng.
- Giấu nợ, cờ bạc, đầu tư thua, cho người yêu cũ tiền, hỗ trợ gia đình hai bên.
- Khi chia tay/ly hôn, phân chia theo đóng góp, thời điểm mua, thỏa thuận, luật mô phỏng và nợ đi kèm.

Không tự biến mọi tài sản thành của chung chỉ vì cưới; UI phải hiện chế độ tài sản đang áp dụng.

---

## 9. Ngoại tình, ghen tuông và quan hệ mở

### 9.1. Định nghĩa theo thỏa thuận

- Độc quyền/hôn nhân độc quyền: tán tỉnh, hẹn hò, have sex, tình cảm sâu với người khác có thể là ngoại tình tùy ranh giới đã bàn.
- Quan hệ mở/polyamory: chỉ vi phạm khi vượt thỏa thuận, giấu giếm, không an toàn hoặc bỏ bê bạn đời.
- FWB/casual: có người khác không tự động là ngoại tình nếu không độc quyền.
- Đã có bạn đời vẫn được tìm người khác; hệ thống không khóa, chỉ tính hậu quả.

### 9.2. Dấu vết và phát hiện

Dấu vết tích lũy từ:

- Tin nhắn, ảnh, lịch trình, tiền, quà, hóa đơn khách sạn, bạn chung, định vị chia sẻ.
- Thay đổi thái độ, về muộn, né tránh, ghen ngược, bí mật điện thoại.
- STI, mang thai, người tình xuất hiện, fan/creator scandal, đồng nghiệp chứng kiến.

Xác suất phát hiện tăng theo thời gian, mức giấu giếm, ghen, khả năng quan sát của NPC, công nghệ và người chứng kiến. Không phát hiện tức thì vô cớ mọi lần, cũng không giấu được mãi nếu lặp lại.

### 9.3. Khi bị phát hiện/thú nhận

Chuỗi đối thoại nhiều lượt:

- Bằng chứng, phủ nhận/thú nhận/xin lỗi, giải thích, đổ lỗi, im lặng.
- Yêu cầu cắt liên lạc, minh bạch điện thoại/tài chính, tư vấn cặp đôi, ly thân.
- Chia tay/ly hôn, tranh con/tài sản, gia đình hai bên can thiệp.
- Hòa giải cần thời gian, minh bạch, thay đổi hành vi và callback; không mua chuộc bằng một món quà.
- NPC cũng có thể ngoại tình, thú nhận, giấu giếm, bỏ đi với người khác hoặc xin cơ hội.

Trả thù bằng bạo lực, tống tiền ảnh riêng tư, phá hoại danh tiếng không được thưởng và có hậu quả pháp lý/an toàn.

---

## 10. Chia tay, ly thân, ly hôn

### 10.1. Chia tay

- Một bên/cả hai quyết định; lý do chính/phụ, đối thoại, thời điểm/địa điểm.
- Trả đồ, tiền/vay, nhà ở, thú cưng, con cái, tài khoản chung, mật khẩu/chìa khóa.
- Phản ứng NPC: buồn, giận, nhẹ nhõm, níu kéo, ghosting, làm bạn, chặn, quay lại sau.
- Hậu chia tay: stress, ngủ, công việc, bạn bè/gia đình hỗ trợ, người yêu cũ nhắn tin, rebound dating.
- Không ép quay lại; stalking/quấy rối có hậu quả.

### 10.2. Ly thân

- Sống riêng, tài chính tạm thời, lịch con, tư vấn, thử hòa giải.
- Hẹn hò người khác theo thỏa thuận/luật mô phỏng; nếu chưa rõ, rủi ro ly hôn/custody/tài sản.
- Thời gian ly thân ảnh hưởng ly hôn, tài sản, custody và cảm xúc.

### 10.3. Ly hôn

Chuỗi thủ tục tương tác:

1. Tư vấn luật sư/hòa giải, chọn lý do và mục tiêu.
2. Hồ sơ tòa án, phí, thời gian chờ, giấy tờ hôn nhân/con/tài sản/nợ.
3. Thương lượng nhà, tiền, tài sản, nợ, doanh nghiệp, hưu trí, nhẫn/quà, thú cưng.
4. Cấp dưỡng bạn đời nếu chênh lệch thu nhập, thời gian hôn nhân, chăm con, sức khỏe.
5. Custody/cấp dưỡng con, lịch thăm, quyền quyết định y tế/giáo dục.
6. Phán quyết/thỏa thuận, đổi họ, giấy tờ, bảo hiểm, thừa kế, trạng thái hôn nhân, gia phả.

NPC có thể khởi kiện, trì hoãn, giấu tài sản, thỏa thuận hòa bình hoặc tranh chấp. Ly hôn không xóa ký ức, con chung, nợ cấp dưỡng hay quan hệ co-parent.

---

## 11. Quyền nuôi con, cấp dưỡng và co-parenting

### 11.1. Custody

Yếu tố mô phỏng:

- Tuổi/sức khỏe/nhu cầu trẻ, quan hệ với từng cha/mẹ, thời gian chăm sóc trước đó.
- Thu nhập, nhà ở, lịch làm việc, sức khỏe tâm thần/thể chất, bạo lực/bỏ bê/lạm dụng chất.
- Nơi sống/trường học, anh chị em, mong muốn trẻ đủ lớn, khả năng hợp tác co-parent.
- Quốc gia/luật mô phỏng và thỏa thuận hai bên.

Hình thức:

- Nuôi chung 50/50 hoặc tỷ lệ khác.
- Một bên nuôi chính, bên kia thăm cuối tuần/lễ.
- Giám hộ pháp lý chung/riêng; quyền quyết định y tế/giáo dục.
- Hạn chế/giám sát thăm nếu nguy hiểm; thay đổi custody khi hoàn cảnh đổi.

Tiền nhiều không tự động thắng custody. Lịch sử chăm sóc, an toàn và lợi ích trẻ quan trọng hơn.

### 11.2. Cấp dưỡng con

```text
child_support =
  base_child_cost(age, city, health, education)
  × custody_share_adjustment
  × income_share_adjustment
  × difficulty_factor
```

UI hiển thị:

- Số tiền/tháng, ngày trả, người nhận, chi phí con, thu nhập hai bên.
- Nợ cấp dưỡng tích lũy, lãi/phí pháp lý mô phỏng nếu chậm.
- Điều chỉnh khi thu nhập/thất nghiệp/bệnh/con đủ tuổi/chi phí giáo dục đổi.

Trả đúng hạn tăng trust/co-parent; chậm/quỵt gây nợ, xung đột, pháp lý, giảm quan hệ con. Cho tiền thêm/quà/học phí/y tế ghi riêng, không tự thay cấp dưỡng trừ thỏa thuận.

### 11.3. Co-parenting

- Lịch đón/trả, trường học, bệnh viện, sinh nhật/lễ, du lịch, giấy tờ/passport cho con.
- Bạn đời mới, chuyển thành phố/quốc gia, kỷ luật khác nhau, con bị kẹt giữa hai bên.
- NPC ex có đời sống, người yêu mới, công việc, sức khỏe; callback ký ức hôn nhân/con chung.
- Con có thể yêu quý/xa cách từng cha/mẹ tùy chăm sóc, cấp dưỡng, xung đột và thời gian.

---

## 12. Thế hệ tiếp theo, thừa kế và tiếp tục chơi

### 12.1. Con cái là nhân vật chơi tiếp được

Khi nhân vật chính già/mất/nghỉ hưu theo lựa chọn, người chơi có thể tiếp tục bằng:

- Con ruột, con nuôi, con riêng có quan hệ pháp lý/gia đình phù hợp.
- Cháu/chắt nếu con đã mất hoặc bỏ qua một thế hệ.
- Bạn đời còn sống nếu game cho phép chế độ tiếp tục gia đình.
- Nhân vật mới không liên quan, hoặc revert checkpoint.

Điều kiện hiển thị rõ: tuổi, sức khỏe, nơi sống, quan hệ, tài sản/thừa kế, giấy tờ, nghề/học vấn, gia đình riêng.

Tiếp tục bằng con không reset thế giới: nhà, tài sản, nợ, gia phả, NPC, danh tiếng gia đình, ký ức và hệ quả đời trước vẫn tồn tại.

### 12.2. Di chúc và thừa kế

Gameplay trước khi mất:

- Lập/sửa di chúc, người thừa kế, tỷ lệ, tài sản cụ thể, người giám hộ cho con nhỏ.
- Quỹ tín thác mô phỏng, bảo hiểm nhân thọ, nợ, doanh nghiệp, nhà đất, tài sản số.
- Thỏa thuận tài sản hôn nhân, tài sản riêng/chung, con riêng/con nuôi.
- Gia đình biết/không biết di chúc; bí mật gây tranh chấp.

Khi nhân vật mất:

- Cáo phó, tang lễ, giấy chứng tử, khóa tài khoản, chi phí cuối đời.
- Kiểm kê tài sản/nợ, thuế/phí mô phỏng, thanh toán nợ, phân chia thừa kế.
- Bạn đời/con/cháu/cha mẹ/họ hàng nhận theo di chúc hoặc luật mô phỏng.
- Tranh chấp: con riêng, người yêu bí mật, di chúc cũ, tài sản giấu, doanh nghiệp gia đình.
- Người thừa kế nhận cả lợi ích và gánh nặng: nhà, nợ, cấp dưỡng, doanh nghiệp, danh tiếng, kẻ thù, nghĩa vụ gia đình.

Không cho thừa kế biến thành tiền miễn phí vô hạn. Thuế/phí/nợ/bảo trì/tranh chấp và tầng lớp gia đình phải đi cùng tài sản.

### 12.3. Di truyền tầng lớp và bản sắc gia đình

- Gia đình giàu: con hưởng nhà, giáo dục, quan hệ, vốn, nhưng có áp lực kỳ vọng/tranh chấp.
- Gia đình nghèo: con chịu thiếu thốn, nợ, nhà chật, ít hỗ trợ, nhưng có thể thăng hạng bằng học/nghề/quan hệ/may mắn có tín hiệu.
- Trung bình: phải tiết kiệm/vay, đánh đổi giáo dục/nhà/con cái.
- Gene ngoại hình/tính cách/năng khiếu pha trộn cha mẹ; môi trường nuôi dạy tạo trait/ký ức riêng.
- Danh tiếng gia đình, nghề truyền thống, quê quán, ngôn ngữ, văn hóa, bí mật gia tộc truyền qua thế hệ.

### 12.4. Chuyển nhân vật chính

Khi chọn con/cháu làm nhân vật chính mới:

- Camera/UI chuyển sang avatar, tuổi, nhà, nghề/học, quan hệ, tiền, giấy tờ của người đó.
- Cha/mẹ đời trước thành NPC ký ức/gia phả; nếu còn sống, họ tiếp tục già đi và tương tác.
- Người chơi giữ quyền xem timeline đời trước, nhưng không điều khiển trực tiếp mọi NPC.
- Save/checkpoint ghi rõ thế hệ, nhân vật chính, nhánh timeline và quan hệ với đời trước.
- Revert về đời trước tạo nhánh mới, không phá nhánh thế hệ sau.

---

## 13. UI/UX quan hệ–gia đình

### 13.1. Hub Quan hệ

Tab gọn:

- Gặp gỡ hôm nay: quota ngày, kênh random/app/công sở/địa điểm.
- Danh bạ: gia đình, bạn bè, hẹn hò, bạn đời, con cái, ex/co-parent, công việc.
- Tin nhắn/lịch hẹn: chưa đọc, sinh nhật, kỷ niệm, khám thai, lịch nuôi con, hạn cấp dưỡng.
- Gia đình/Gia phả: bạn đời, con, cha mẹ, anh chị em, thừa kế, họp mặt.
- Ký ức & mốc: lời hứa, nợ, xung đột, callback, timeline quan hệ.

Mỗi NPC card có avatar, tên, tuổi, nơi sống, nghề, giai đoạn quan hệ, mood, 3–5 chỉ số quan trọng, ký ức gần nhất và hành động chính.

### 13.2. Hồ sơ quan hệ/gia đình

- Timeline riêng của cặp đôi/gia đình.
- Thỏa thuận, chỉ số, lịch sử giai đoạn, tiền/vay/quà, con chung, nhà chung, tài sản chung.
- Giấy tờ hôn nhân/ly hôn/custody/cấp dưỡng/di chúc.
- Điều kiện tiến triển gần nhất và rủi ro hiện tại.
- Nút Nhắn/Hẹn/Tặng quà/Cho tiền/Sống chung/Cầu hôn/Have sex 18+/Bàn con cái/Chia tay theo điều kiện.
- Nếu đang có bạn đời mà mở dating, hiện cảnh báo thỏa thuận/rủi ro nhưng không khóa.

### 13.3. Điện thoại

- App hẹn hò, mạng xã hội, video ngắn, chat, lịch, ngân hàng, ảnh, danh bạ.
- Badge tin chưa đọc, NPC chủ động, trả lời nhanh 3–5 đáp án.
- Chuyển tiền/cấp dưỡng hiển thị xác nhận, mục đích, cho/vay/cấp dưỡng, số dư.
- Lịch khám thai, sinh nhật con, lịch đón/trả con, kỷ niệm cưới, hạn giấy tờ.

### 13.4. Timeline/Life Recap

Mốc lớn tự ghi:

- Gặp, match, hẹn đầu, chính thức, sống chung, cầu hôn, cưới.
- Mang thai, khám thai quan trọng, sinh con, đặt tên/khai sinh, con vào học, con trưởng thành.
- Ngoại tình phát hiện, ly thân, ly hôn, custody, cấp dưỡng.
- Lập di chúc, nhân vật mất, thừa kế, chuyển thế hệ.

Ẩn chi tiết 18+/y tế/tài chính khi export/chia sẻ nếu người chơi chọn. Have sex lần đầu chỉ ghi riêng tư nếu người chơi cho phép.

---

## 14. Độ khó và cân bằng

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
| Thừa kế | Ít tranh chấp | Chuẩn | Thuế/nợ/tranh chấp | Gánh nặng lớn |

Độ khó không phá khóa tuổi/đồng thuận, không biến xác suất sinh học thành phi lý và không khóa dating chỉ vì đã có bạn đời.

Chống farm:

- Quà/tiền/khen/nhắn/have sex lặp giảm hiệu quả.
- Cooldown hẹn, nhu cầu riêng tư, năng lượng, lịch NPC.
- NPC nhớ thao túng, hứa suông, vay không trả, ngoại tình, bỏ bê con.
- Không mua đứt cam kết, đồng thuận, custody, tha thứ hoặc tình yêu của con bằng tiền.

---

## 15. Save, revert, timeline và riêng tư

- Relationship, thỏa thuận, tiền/vay, quà, thai kỳ, con, hôn nhân/ly hôn/custody/cấp dưỡng/di chúc/thừa kế lưu trong checkpoint.
- Revert về trước cầu hôn/mang thai/ngoại tình/ly hôn/chuyển thế hệ tạo nhánh mới; nhánh cũ giữ lịch sử/con cái/quan hệ.
- Undo revert khôi phục nhánh trước.
- Seed chống reroll reload cho match, ghosting, cầu hôn, mang thai, giới tính/sức khỏe con, phát hiện ngoại tình, custody, thừa kế tranh chấp.
- Export/import giữ ID NPC/con/gia phả; ẩn dữ liệu 18+/y tế/tài chính theo lựa chọn.
- Dữ liệu 18+/STI/thai kỳ là riêng tư trong save; UI không lộ cho NPC không liên quan.

---

## 16. Thứ tự triển khai đề xuất

### Đợt 1 — Cua/hẹn hò/quota ngày

- Quota 10 random + 20 app/ngày, không khóa dating khi có bạn đời.
- Chuỗi làm quen/hẹn hò nhiều lượt, NPC chủ động/từ chối/ghosting/ranh giới.
- Thỏa thuận độc quyền/mở, ghen, dấu vết ngoại tình.

### Đợt 2 — Have sex/tránh thai/thai kỳ/con

- Have sex 18+ đồng thuận fade-to-black, aftercare, STI.
- Tránh thai/kế hoạch con/xác suất minh bạch.
- Mang thai/khám thai/sinh/đặt tên/khai sinh/chăm con/gia phả.

### Đợt 3 — Sống chung/cưới/tài sản/ly hôn

- Sống chung, cầu hôn, đính hôn, cưới, tài sản chung/riêng.
- Ly thân/ly hôn/custody/cấp dưỡng/co-parenting.

### Đợt 4 — Thế hệ tiếp theo

- Con lớn lên thành NPC đầy đủ, di chúc/thừa kế/tranh chấp.
- Tiếp tục chơi bằng con/cháu, chuyển nhân vật chính, nhánh timeline.

---

## 17. Acceptance tests

### Quota, cua và hẹn hò

- **FAM-01:** Quota gặp gỡ reset theo ngày game; không tồn tại quota quan hệ theo năm trong UI/logic.
- **FAM-02:** UI hiện 10 lượt random và 20 lượt app còn lại, giờ reset và hành động nào trừ lượt.
- **FAM-03:** Đang có bạn trai/bạn gái vẫn mở được app hẹn hò/làm quen người khác; game cảnh báo thỏa thuận nhưng không khóa.
- **FAM-04:** Đang sống chung/đã cưới vẫn tìm người khác được; nếu độc quyền thì tạo dấu vết/rủi ro ngoại tình, nếu quan hệ mở đúng thỏa thuận thì không phạt sai.
- **FAM-05:** Làm quen qua cafe/app/công sở/sự kiện là chuỗi 3–8 lượt đối thoại, NPC phản ứng theo tính cách/mood/ký ức.
- **FAM-06:** Hẹn đầu có địa điểm/thời gian/ngân sách/sự cố/after-date; kết quả có thể hẹn tiếp, làm bạn, casual, ghosting hoặc no-contact.
- **FAM-07:** NPC chủ động tán tỉnh/hẹn/hỏi chính thức/ghen/chia tay theo trạng thái; không spam vô nghĩa.
- **FAM-08:** Quà/tiền/khen/nhắn lặp giảm hiệu quả; NPC từ chối/đặt ranh giới khi bị ép hoặc không tương thích.
- **FAM-09:** Nhiều người cùng lúc gây lịch chồng chéo, dấu vết tin nhắn/ảnh/bạn chung và ghen theo thỏa thuận.
- **FAM-10:** Pool NPC theo nơi sống hợp lý; ở Việt Nam chủ yếu người sống tại Việt Nam, người nước ngoài tăng ở bối cảnh quốc tế.

### Have sex 18+, đồng thuận, aftercare, STI

- **FAM-11:** Dưới 18 tuổi, chưa opt-in 18+ hoặc vượt mức nội dung đã chọn thì không xuất hiện have sex/tình một đêm/thoại 18+.
- **FAM-12:** Have sex chỉ khi mọi bên từ 18 tuổi, tỉnh táo và đồng thuận rõ; NPC từ chối/hoãn/dừng thì cảnh dừng, tôn trọng ranh giới không bị phạt ép buộc.
- **FAM-13:** Cảnh have sex là fade-to-black; không hiển thị hành vi explicit trên avatar/model.
- **FAM-14:** Trước cảnh có lựa chọn ranh giới, địa điểm, bao cao su/tránh thai/không tránh thai/muốn con, STI và kỳ vọng sau đó.
- **FAM-15:** Aftercare tốt/xấu ảnh hưởng trust/intimacy/ký ức/callback; bỏ đi lạnh nhạt có hậu quả.
- **FAM-16:** Tình một đêm/FWB có thỏa thuận, diễn biến bạn bè/hẹn hò/no-contact/mang thai/STI/bị phát hiện.
- **FAM-17:** Quan hệ mở/nhiều người chỉ người lớn đồng thuận; vi phạm thỏa thuận sinh ghen/xung đột/scandal.
- **FAM-18:** Quan hệ không an toàn có rủi ro STI; khám/điều trị/thông báo bạn tình là gameplay, dữ liệu riêng tư.
- **FAM-19:** Have sex lặp giảm hiệu quả chỉ số, tốn thời gian/năng lượng và không farm hạnh phúc vô hạn.
- **FAM-20:** NPC nhớ tôn trọng ranh giới, biện pháp an toàn, aftercare và lời hứa sau quan hệ.

### Tránh thai và kế hoạch sinh con

- **FAM-21:** Ý định con cái của hai bên hiển thị qua đối thoại: không muốn, chưa muốn, mở lòng, đang cố gắng, bất đồng.
- **FAM-22:** Bao cao su/thuốc/vòng/cấy/tiêm/triệt sản/không tránh thai có chi phí, điều kiện, sự cố và hiệu quả khác nhau.
- **FAM-23:** UI hiện xác suất mang thai mô hình game trước lựa chọn; xác suất đổi đúng theo tuổi/biện pháp/sức khỏe/tích lũy nhiều lần.
- **FAM-24:** Nói dối/tháo bao cao su không đồng thuận/ép có con bị coi là vi phạm đồng thuận nghiêm trọng, có hậu quả.
- **FAM-25:** Kế hoạch sinh con có khám sinh sản, tiết kiệm, bảo hiểm, nghỉ thai sản, chờ thụ thai và stress nếu lâu chưa có.
- **FAM-26:** Khó thụ thai mở lựa chọn điều trị/hỗ trợ sinh sản/nhận nuôi/chấp nhận không con/xung đột bạn đời.
- **FAM-27:** Nhiều bạn tình trong cùng chu kỳ lưu cha/mẹ sinh học có thể và xét nghiệm xác nhận, không khẳng định sai.

### Mang thai, khám thai, sinh, đặt tên, khai sinh

- **FAM-28:** Phát hiện mang thai qua dấu hiệu/que thử/khám/siêu âm; phản ứng hai bên/gia đình/công việc khác nhau.
- **FAM-29:** Thai kỳ tiến triển theo ngày/tuần realtime, có khám thai/xét nghiệm/chi phí/triệu chứng/nghỉ thai sản.
- **FAM-30:** Khám thai quan trọng là chuỗi câu hỏi–lựa chọn với bác sĩ, người đi cùng, bảo hiểm và kết quả.
- **FAM-31:** Biến chứng/sảy thai/sinh non có nguy cơ/cảnh báo/phòng ngừa/cấp cứu, không random vô cớ không tín hiệu.
- **FAM-32:** NPC mang thai có lịch/mood/nhu cầu/công việc riêng; người chơi chăm sóc/né tránh/bỏ rơi đều có ký ức.
- **FAM-33:** Sinh con có chuyển dạ/bệnh viện/chi phí/hồi phục; em bé sơ sinh thật, gene cha mẹ, sức khỏe và gia phả.
- **FAM-34:** Đặt tên/họ có ý kiến bạn đời/gia đình, gợi ý theo ngôn ngữ/gia đình và kiểm tra trùng/hợp lệ.
- **FAM-35:** Khai sinh ghi cha/mẹ pháp lý, nơi/ngày giờ sinh, quốc tịch mô phỏng; sơ sinh không có giấy tờ cá nhân người lớn.
- **FAM-36:** Sinh đôi/ba, sinh ngoài hôn nhân, cha/mẹ không rõ/tranh chấp nhận con có chi phí/xét nghiệm/trách nhiệm riêng.

### Chăm con và con lớn lên

- **FAM-37:** Chăm sơ sinh tốn thời gian/tiền/năng lượng, ảnh hưởng công việc/KPI/bạn đời; chia việc/bảo mẫu/ông bà hỗ trợ.
- **FAM-38:** Con lớn qua 0–2, 3–5, 6–11, 12–17, 18+ với avatar/tính cách/trường học/bạn bè/mục tiêu/ký ức riêng.
- **FAM-39:** Cách nuôi dạy ảnh hưởng gắn bó/sức khỏe/học tập/tính cách nhưng không quyết định tuyệt đối tương lai.
- **FAM-40:** Nhiều con/gia đình ghép có anh chị em, con riêng/con nuôi, ghen tị, chi phí, cha/mẹ kế và gia phả nhất quán.
- **FAM-41:** Bỏ bê/kỷ luật khắc nghiệt có hậu quả quan hệ/sức khỏe/pháp lý; xin lỗi/thay đổi/tư vấn có thể phục hồi một phần.
- **FAM-42:** Con trưởng thành có thể gần gũi/xa cách/chăm cha mẹ già/tranh thừa kế/cắt liên lạc theo lịch sử.

### Sống chung, cầu hôn, cưới, tài sản chung

- **FAM-43:** Sống chung cần đồng ý/nhà/ngân sách/bàn chi phí/việc nhà/riêng tư; thiếu điều kiện thì NPC từ chối/hoãn có lý do.
- **FAM-44:** Đời sống chung đổi scene nhà, lịch sinh hoạt, chi phí, xung đột/thân mật; tách nhà/chia tay phân chia đồ/tài sản/nợ/con/thú cưng.
- **FAM-45:** Cầu hôn thành công/hoãn/từ chối đều có đối thoại/ký ức/timeline; NPC cũng cầu hôn người chơi.
- **FAM-46:** Đính hôn chuẩn bị cưới có ngày/ngân sách/khách/giấy tờ/visa/thỏa thuận tài sản; hủy hôn có chi phí/hậu quả.
- **FAM-47:** Hôn nhân cập nhật Profile/gia phả/giấy tờ/bảo hiểm/thừa kế/thuế mô phỏng; bạn đời NPC có đời sống riêng.
- **FAM-48:** Tài sản/nợ có chủ sở hữu/tỷ lệ/thời điểm mua/nguồn tiền/chế độ pháp lý; không tự biến mọi tài sản thành của chung.
- **FAM-49:** Quỹ chung/tài khoản riêng/giấu nợ/cờ bạc/đầu tư thua/hỗ trợ gia đình hai bên tạo storylet và xung đột thật.

### Ngoại tình, chia tay, ly hôn, custody, cấp dưỡng

- **FAM-50:** Ngoại tình tính theo thỏa thuận; quan hệ mở đúng thỏa thuận không bị phạt sai, độc quyền bị vi phạm có dấu vết.
- **FAM-51:** Dấu vết ngoại tình tích lũy và xác suất phát hiện tăng hợp lý, không phát hiện vô cớ ngay lập tức mọi lần.
- **FAM-52:** Bị phát hiện/thú nhận có đối thoại nhiều lượt, hòa giải có điều kiện, ly thân/chia tay/ly hôn và callback dài hạn.
- **FAM-53:** Chia tay xử lý trả đồ/tiền/vay/nhà/thú cưng/con/hậu chia tay/làm bạn/quay lại; stalking có hậu quả.
- **FAM-54:** Ly thân có sống riêng/tài chính tạm thời/lịch con/hòa giải/hẹn hò người khác theo thỏa thuận.
- **FAM-55:** Ly hôn có luật sư/hòa giải/tòa án/phí/thời gian/phân chia tài sản/nợ/doanh nghiệp/cấp dưỡng bạn đời.
- **FAM-56:** Custody quyết định theo lợi ích trẻ/lịch chăm sóc/thu nhập/nhà ở/an toàn; tiền nhiều không tự thắng.
- **FAM-57:** Cấp dưỡng con tính minh bạch, trả đúng/chậm/quỵt có nợ/pháp lý/ảnh hưởng co-parent và con.
- **FAM-58:** Co-parenting có lịch đón/trả/trường/y tế/lễ/du lịch/bạn đời mới/chuyển nơi sống và xung đột lịch trình.

### Thế hệ tiếp theo và thừa kế

- **FAM-59:** Lập/sửa di chúc, người thừa kế/tỷ lệ/tài sản cụ thể/người giám hộ con nhỏ/bảo hiểm/nợ được lưu và có thể tranh chấp.
- **FAM-60:** Khi nhân vật mất, thừa kế kiểm kê tài sản/nợ/thuế/phí, phân chia theo di chúc/luật mô phỏng và cập nhật gia phả.
- **FAM-61:** Con riêng/con nuôi/bạn đời/người yêu bí mật/di chúc cũ/tài sản giấu có thể gây tranh chấp thừa kế.
- **FAM-62:** Tiếp tục chơi bằng con/cháu giữ thế giới, nhà/tài sản/nợ/gia phả/NPC/danh tiếng/ký ức đời trước.
- **FAM-63:** Chuyển nhân vật chính sang con/cháu đổi avatar/tuổi/nhà/nghề/quan hệ/tiền/giấy tờ đúng người đó; cha mẹ đời trước thành NPC.
- **FAM-64:** Di truyền tầng lớp/gene/bản sắc gia đình truyền qua thế hệ; giàu/nghèo/trung bình có lợi thế và gánh nặng riêng.

### UI, save, mô phỏng và lái thật

- **FAM-65:** Hub Quan hệ hiện quota ngày, danh bạ, tin nhắn/lịch hẹn, gia đình/gia phả, ký ức/callback; card NPC có avatar/chỉ số/mốc gần nhất.
- **FAM-66:** Hồ sơ quan hệ hiện thỏa thuận/timeline/tiền/quà/con/nhà/tài sản/giấy tờ/điều kiện tiến triển/rủi ro.
- **FAM-67:** Điện thoại nối app hẹn hò/chat/lịch khám thai/lịch nuôi con/chuyển tiền/cấp dưỡng đúng NPC và trạng thái.
- **FAM-68:** Timeline/Life Recap ghi mốc quan hệ/gia đình lớn và ẩn chi tiết 18+/y tế/tài chính khi export nếu chọn.
- **FAM-69:** Save/reload/revert giữ quan hệ/thỏa thuận/thai kỳ/con/hôn nhân/ly hôn/custody/cấp dưỡng/di chúc/thừa kế; nhánh mới không phá nhánh cũ.
- **FAM-70:** Độ khó thay đổi cạnh tranh/chi phí/xung đột/hậu quả/phục hồi nhưng không phá tuổi/đồng thuận/quota ngày/không khóa dating khi có bạn đời.
- **FAM-71:** Mô phỏng nhiều seed báo tỷ lệ match/chính thức/sống chung/cầu hôn/cưới/mang thai/chia tay/ly hôn/custody/thừa kế theo độ khó.
- **FAM-72:** Lái UI thật trọn luồng: cua/làm quen → hẹn hò → chính thức → vẫn tìm người khác hoặc giữ độc quyền → have sex/tránh thai hoặc muốn con → mang thai/khám thai → sinh/đặt tên/khai sinh/chăm con → sống chung/cầu hôn/cưới/tài sản chung → xung đột/ngoại tình hoặc hòa giải → chia tay/ly hôn/custody/cấp dưỡng nếu chọn nhánh đó → con lớn/thừa kế/tiếp tục thế hệ sau.

---

## 18. Điều kiện nghiệm thu tổng thể

Không nghiệm thu chỉ vì có nút “Hẹn hò”, “Have sex”, “Cầu hôn”, “Sinh con” hay “Ly hôn”. Builder phải chứng minh bằng lái UI thật và mô phỏng seed:

- Quota quan hệ theo ngày, không theo năm; có bạn đời vẫn tìm người khác được với hậu quả theo thỏa thuận.
- Cua/làm quen/hẹn hò là chuỗi nhiều lượt, NPC chủ động/từ chối/ghosting/ranh giới/ký ức.
- Have sex chỉ người lớn đồng thuận, fade-to-black, aftercare/STI/tránh thai/mang thai minh bạch.
- Thai kỳ/khám thai/sinh/đặt tên/khai sinh/chăm con nối gia phả, giấy tờ, timeline và tài chính.
- Sống chung/cầu hôn/cưới/tài sản chung có nhà, tiền, giấy tờ, gia đình và đời sống NPC.
- Ngoại tình/chia tay/ly hôn/custody/cấp dưỡng/co-parenting có hậu quả dài hạn.
- Con lớn thành character đầy đủ; thừa kế và tiếp tục chơi bằng thế hệ sau giữ thế giới/nhánh timeline.
