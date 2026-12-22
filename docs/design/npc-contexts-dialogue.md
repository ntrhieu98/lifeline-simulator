# Một Đời — Ngữ cảnh đời sống, đối thoại random và character NPC kèm avatar

Ngày lập: 21/12/2026  
Phạm vi: bổ sung nhiều ngữ cảnh đời sống kiểu life-sim/BitLife nhưng **nội dung nguyên bản**, hệ random nói chuyện/tương tác NPC theo trạng thái thật, character NPC đầy đủ và avatar/model nhất quán. Tài liệu này là chuẩn thiết kế/nghiệm thu cho builder; không sửa artifact.

Tài liệu liên quan:

- `content-systems-checklist.md` — hệ thống tổng thể và 75 acceptance tests.
- `encounters-contacts.md` — gặp gỡ, danh bạ, tỷ lệ NPC theo nơi sống.
- `career-depth.md` — tuyển dụng, KPI, công ty, nhân viên NPC.
- `difficulty-balance.md` — Dễ/Thường/Khó/Sinh tồn.
- `ui-ux-audit.md` — điều hướng, mật độ thông tin, mobile/desktop.

---

## 0. Mục tiêu và nguyên tắc bất biến

### 0.1. Cảm giác cần đạt

Người chơi phải thấy NPC là **người có đời sống**, không phải nút tăng điểm:

- NPC xuất hiện đúng nơi, đúng giờ, đúng vai trò: hàng xóm ở hành lang, đồng nghiệp ở văn phòng, bác sĩ ở bệnh viện, bạn học ở trường, người bán ở chợ, bạn đời ở nhà.
- Lời thoại phản ánh tuổi, địa điểm, giờ, nghề, quan hệ, tiền, sức khỏe, mood, gia đình, danh tiếng, độ khó, ký ức và lựa chọn cũ.
- Cùng một NPC nói khác nhau khi mới quen, thân thiết, đang giận, đang nợ ơn, vừa được giúp, vừa bị thất hứa hoặc gặp lại sau nhiều năm.
- Tương tác có lựa chọn đánh đổi: giúp tốn thời gian/tiền, từ chối giữ nguồn lực nhưng mất thiện cảm, nói thật có thể đau lòng, nói dối có rủi ro bị phát hiện.
- Sau tương tác, thế giới đổi thật: quan hệ, ký ức, lịch hẹn, tiền, sức khỏe, danh tiếng, cơ hội nghề, tin đồn, storylet trì hoãn hoặc callback.

### 0.2. Nguyên bản và an toàn nội dung

- Chỉ lấy cảm hứng từ **cơ chế** life-sim: storylet ngắn, lựa chọn, chỉ số, biến cố theo tuổi. Không sao chép tên, câu chữ, nhân vật, giao diện hay asset của BitLife.
- Trẻ em/thiếu niên chỉ có ngữ cảnh gia đình, học đường, bạn bè, sức khỏe, an toàn và phát triển phù hợp tuổi.
- Dating, tình một đêm, thoại 18+, creator 18+, casino, rượu/thuốc, nghề mặt tối chỉ mở khi nhân vật và NPC đủ tuổi theo luật game/quốc gia, pack 18+ đã opt-in nếu là nội dung người lớn, và mọi bên đồng thuận.
- Ép buộc, kiểm soát, quấy rối, lừa đảo không được trình bày như chiến thuật được thưởng. NPC có quyền từ chối, đặt ranh giới, chặn, báo cáo, rời đi.
- Không gắn tính cách, nguy cơ lừa đảo, ngoại hình hay hành vi xấu theo quốc tịch/tôn giáo/giới tính/xu hướng. Biến thiên cá nhân luôn lớn hơn nhãn nhóm.
- Bí mật NPC chỉ lộ theo mức tin tưởng và ngữ cảnh; UI không hiển thị toàn bộ hồ sơ ẩn ngay khi mới gặp.

### 0.3. Ba lớp nội dung

| Lớp | Mục đích | Tần suất | Ví dụ |
|---|---|---:|---|
| Vi mô | Đời thường, hơi thở xã hội | Thường xuyên | Hàng xóm chào, đồng nghiệp than deadline, bạn nhắn rủ cafe |
| Chu kỳ | Mùa, lễ, sinh nhật, kỳ đánh giá, hạn tiền | Theo lịch | Tết/lễ địa phương, họp phụ huynh, review KPI, giỗ, kỷ niệm |
| Bước ngoặt | Đổi giai đoạn đời | Hiếm, có foreshadowing | Mất việc, bệnh nặng, cầu hôn, ly hôn, phá sản, gặp lại người cũ |

Director phải cân nhịp: sau biến cố lớn có khoảng lặng ấm áp; không dồn 3 biến cố nặng liên tiếp nếu người chơi chưa có cơ hội phục hồi, trừ Sinh tồn nhưng vẫn có cảnh báo và trần biến cố.

---

## 1. Mô hình character NPC đầy đủ

### 1.1. Định danh và vòng đời

Mỗi NPC quan trọng là một thực thể bền vững, không sinh lại mỗi lần mở màn hình:

```ts
interface NpcCharacter {
  id: string;
  seed: string;
  givenName: string;
  familyName?: string;
  displayName: string;
  pronouns: string;
  genderIdentity: string;
  sexualOrientation?: string; // chỉ hiển thị khi NPC tự chia sẻ/phù hợp ngữ cảnh
  birthDate: string;
  ageYears: number;
  lifeStage: "newborn"|"infant"|"toddler"|"child"|"teen"|"youngAdult"|"adult"|"middleAge"|"senior";
  nationalityIds: string[];
  ancestryRegionIds: string[];
  residence: { countryId: string; cityId: string; district?: string; since: string; status: "local"|"migrant"|"student"|"worker"|"tourist"|"returnee" };
  languages: { code: string; level: 0|1|2|3|4|5 }[];
  family: FamilyLinks;
  education: EducationState;
  career: CareerState;
  finances: { incomeBand: string; wealthBand: string; debtStress: number };
  health: { physical: number; mental: number; conditions: string[]; energy: number };
  personality: PersonalityProfile;
  values: string[];
  likes: string[];
  dislikes: string[];
  fears: string[];
  goals: NpcGoal[];
  secrets: NpcSecret[];
  schedule: ScheduleTemplate;
  relationships: Record<string, RelationshipState>;
  memories: MemoryRecord[];
  avatar: AvatarSpec;
  voiceStyle: VoiceStyle;
  status: "active"|"movedAway"|"estranged"|"blocked"|"deceased"|"unknown";
}
```

NPC nền ở địa điểm đông người có thể là “extra” nhẹ, nhưng khi người chơi nói chuyện sâu, lưu danh bạ, hẹn gặp, làm việc cùng hoặc storylet gắn ký ức, extra phải được **thăng cấp thành NPC bền vững** với id/seed/avatar ổn định.

### 1.2. Tính cách không phải một nhãn

Dùng vector 0–100, có biến thiên theo mood và hoàn cảnh:

- Hướng ngoại, đồng cảm, thẳng thắn, hài hước, kiên nhẫn, tham vọng, kỷ luật, mạo hiểm, ghen tuông, nhạy cảm từ chối, hào phóng, thực dụng, lãng mạn, bảo thủ/cởi mở, độc lập, kiểm soát.
- Giá trị: gia đình, sự nghiệp, tiền, tự do, danh tiếng, học vấn, đức tin/tâm linh, cộng đồng, phiêu lưu, ổn định.
- Vùng nhạy cảm: bị coi thường, bị bỏ rơi, tiền bạc, ngoại hình, gia đình, quá khứ, bệnh tật, thất bại nghề nghiệp.
- Phong cách xung đột: né tránh, nói thẳng, im lặng, hài hước hóa, tìm trung gian, bùng nổ rồi hối hận.
- Phong cách yêu/quan tâm: lời nói, thời gian, quà, hành động giúp, tiếp xúc thân mật phù hợp tuổi/đồng thuận, ghi nhớ chi tiết.

Tính cách ảnh hưởng **cách nói và điều NPC coi trọng**, không khóa cứng kết quả. NPC ngại ngùng vẫn có thể chủ động khi tin tưởng cao; NPC táo bạo vẫn có thể đặt ranh giới.

### 1.3. Mục tiêu, bí mật và đời sống riêng

Mỗi NPC quan trọng có 1–3 mục tiêu đang chạy:

- Học thi, đổi việc, thăng chức, mở quán, trả nợ, chăm cha mẹ, giảm cân, học nhạc, kết hôn, ly hôn, chuyển thành phố, chữa bệnh, cai nghiện, nổi tiếng, sống yên ổn.
- Mục tiêu có tiến độ, deadline, trở ngại và sự kiện riêng; người chơi có thể giúp, cản, cạnh tranh hoặc chỉ nghe kể.
- Bí mật có mức nhạy cảm, người biết, điều kiện lộ, hậu quả nếu lộ và cách NPC phản ứng khi bị hỏi.
- Lịch trình theo ngày/tuần: ngủ, học/làm, di chuyển, gia đình, sở thích, hẹn hò, nghỉ. NPC không xuất hiện ở hai nơi cùng lúc.
- NPC tự già đi, đổi việc, yêu, chia tay, kết hôn, sinh con, bệnh, chuyển nhà, mất; thay đổi quan trọng tạo tin nhắn/storylet nếu quan hệ đủ gần.

### 1.4. Quan hệ hai chiều

Không dùng một thanh “thân thiết” duy nhất. Tối thiểu:

| Chỉ số | Ý nghĩa |
|---|---|
| Familiarity | Mức quen biết/thời gian đã tương tác |
| Affection | Quý mến |
| Trust | Tin tưởng |
| Respect | Tôn trọng |
| Attraction | Hấp dẫn, chỉ người lớn và khi phù hợp |
| Intimacy | Thân mật cảm xúc/thể chất theo tuổi và đồng thuận |
| Compatibility | Hợp tính cách, giá trị, lối sống |
| Jealousy | Ghen/bất an |
| Resentment | Oán giận |
| Fear | Sợ hãi |
| Debt/Gratitude | Nợ ơn/ân tình |
| ConflictHeat | Mức căng thẳng hiện tại |
| BoundaryClarity | Ranh giới đã rõ đến đâu |

Quan hệ có thể bất đối xứng: NPC thích người chơi nhiều hơn, người chơi tin NPC nhưng NPC chưa tin lại, sếp tôn trọng năng lực nhưng không quý tính cách.

### 1.5. Ký ức có cấu trúc

```ts
interface MemoryRecord {
  id: string;
  npcId: string;
  at: string; // ngày giờ game
  placeId?: string;
  channel: "inPerson"|"chat"|"call"|"social"|"work"|"family"|"rumor";
  summary: string;
  emotion: string;
  importance: 1|2|3|4|5;
  valence: -100..100;
  tags: string[];
  promise?: { text: string; dueAt?: string; kept?: boolean };
  debt?: { kind: "money"|"favor"|"apology"; amount?: number; settled: boolean };
  callbackAfterDays?: number;
  expiresAt?: string;
  sourceStoryletId?: string;
}
```

Ký ức quan trọng không biến mất chỉ vì qua quý. Ký ức nhỏ phai dần; lời hứa, nợ, phản bội, giúp lúc khó, sinh nhật, lần đầu gặp, lần chia tay có callback dài hạn.

---

## 2. Hệ avatar/model NPC nhất quán

### 2.1. Một NPC, một danh tính hình ảnh

Avatar phải sinh từ `seed + gene + tuổi + trạng thái`, lưu trong save và dùng nhất quán ở:

- Danh bạ, chat, điện thoại, mạng xã hội.
- Card storylet và đối thoại.
- Scene 3D/diorama/địa điểm.
- Gia phả, công ty, lớp học, bệnh viện.
- Life Recap và ảnh kỷ niệm.

Không đổi mặt/tóc/màu da ngẫu nhiên mỗi lần mở lại. Thay đổi chỉ khi có lý do: tuổi, cắt/nhuộm tóc, bệnh, tăng/giảm cân, trang phục theo bối cảnh, hóa trang nghề nghiệp, mang thai, chấn thương, lão hóa.

### 2.2. AvatarSpec

```ts
interface AvatarSpec {
  seed: string;
  faceCode: string;
  body: {
    heightCm: number;
    build: "slim"|"average"|"athletic"|"curvy"|"heavy";
    posture: "upright"|"relaxed"|"slouched"|"confident"|"tired";
    skinTone: string;
    undertone: string;
  };
  face: {
    shape: string;
    eyeShape: string;
    eyeColor: string;
    browShape: string;
    noseShape: string;
    lipShape: string;
    jaw: number; cheek: number; chin: number;
    freckles: boolean; molePositions: string[]; scar?: string;
    makeupStyle: "none"|"natural"|"office"|"glam"|"stage"|"traditional";
  };
  hair: {
    styleId: string;
    color: string;
    highlight?: string;
    length: string;
    texture: "straight"|"wavy"|"curly"|"coily";
    grayRatio: number;
    accessoryId?: string;
  };
  outfitByContext: Record<string, string>; // home, work, school, gym, formal, sleep, hospital, prison...
  accessories: string[]; // kính, đồng hồ, khuyên tai, mũ, khăn, nhẫn...
  expressionSet: string[];
  animationSet: string[];
  portraitCacheKey: string;
  modelAssetId: string;
  lod: "hero"|"standard"|"background";
}
```

### 2.3. Ngoại hình theo quốc gia, tuổi, giới tính, nghề

- Nguồn gốc/gene quyết định phổ đặc điểm; nơi sống quyết định trang phục, kiểu tóc thịnh hành, ngôn ngữ cơ thể và phụ kiện. Chuyển quốc gia không đổi khuôn mặt/chủng tộc.
- Trong cùng quốc gia có biến thiên vùng miền, đô thị/nông thôn, dân tộc, nhập cư, lai nguồn gốc, thu nhập và gu cá nhân. Tránh một khuôn mẫu cho cả nước.
- Tuổi đúng giai đoạn: sơ sinh là em bé thật, trẻ em tỷ lệ trẻ em, thiếu niên đang phát triển, trưởng thành, trung niên, cao tuổi tóc bạc/nếp nhăn/dáng đi. Không thu nhỏ người lớn thành trẻ em.
- Giới tính/biểu hiện giới đa dạng, không ép tóc/trang phục/makeup theo khuôn cứng; NPC có gu riêng và bối cảnh văn hóa/nghề.
- Nghề thể hiện qua trang phục/phụ kiện/tư thế: bác sĩ áo blouse/thẻ tên, shipper áo khoác/mũ bảo hiểm, diễn viên trang phục sự kiện, công nhân đồ bảo hộ, giáo viên lịch sự, vận động viên đồ tập, tù nhân trang phục trại giam khi phù hợp.
- Thu nhập/lối sống thể hiện tinh tế: chất liệu, độ mới, đồng hồ/điện thoại, chăm sóc tóc/da; không biến người nghèo thành caricature.

### 2.4. Biểu cảm và animation đối thoại

Tối thiểu 12 biểu cảm dùng lại được:

`neutral, smile, laugh, shy, surprised, sad, tearful, angry, annoyed, worried, tired, sick, embarrassed, affectionate, jealous, proud, thinking, relieved`.

Animation theo ngữ cảnh:

- Chào, gật đầu, lắc đầu, nhún vai, khoanh tay, chống cằm, nhìn điện thoại, uống cafe, gõ phím, cầm hồ sơ, tập gym, nấu ăn, bế em bé, ngồi chờ bệnh viện, cúi đầu xin lỗi, quay đi khi giận.
- Stage Director chọn camera, ánh sáng, khoảng cách đứng/ngồi, biểu cảm và animation từ metadata storylet.
- Chat dùng avatar tròn + trạng thái online/đang nhập/đã xem; storylet dùng bán thân/toàn thân; scene dùng model 3D cùng face code.

### 2.5. Cấp độ chi tiết và hiệu năng

| Cấp | Đối tượng | Yêu cầu |
|---|---|---|
| Hero | Bạn đời, gia đình gần, sếp, NPC cốt truyện | Model/morph riêng, biểu cảm đầy đủ, outfit nhiều bối cảnh |
| Standard | Danh bạ, đồng nghiệp, bạn bè | Avatar 2D/render cache + model modular dùng chung skeleton |
| Background | Người qua đường, khách, đám đông | Biến thể nhẹ, ít animation, không lưu ký ức sâu |

- Cache portrait theo `faceCode + ageStage + outfit + expression`; không render lại mỗi frame.
- Lazy-load model khi vào scene; danh sách dài dùng avatar tĩnh/virtualized list.
- Nếu model 3D chưa tải, hiện portrait/silhouette đúng màu tóc/da/trang phục, không hiện mặt người khác.
- Alt text mô tả ngắn cho avatar quan trọng; không dựa màu sắc duy nhất để phân biệt trạng thái.

---

## 3. Taxonomy ngữ cảnh đời sống

Mỗi ngữ cảnh là một họ storylet/đối thoại, không phải một câu cố định. Cột “điều kiện” là gợi ý kích hoạt; builder phải mã hóa bằng state thật.

### 3.1. Gia đình và nhà ở

| Ngữ cảnh | Điều kiện/trigger | Tương tác mẫu | Hệ quả/callback |
|---|---|---|---|
| Bữa cơm gia đình | Ở nhà, giờ ăn, có người thân | Kể chuyện ngày, hỏi thăm, tranh remote/món ăn | Thân thiết, ký ức ấm áp, lộ tin gia đình |
| Cha mẹ nhắc học/việc | Tuổi học/đầu sự nghiệp, điểm/KPI thấp | Nghe, cãi, hứa cải thiện, xin hỗ trợ | Áp lực, động lực, quan hệ cha mẹ |
| Anh chị em tranh đồ/phòng | Sống chung, trẻ/thiếu niên | Nhường, thương lượng, mách người lớn | Gắn bó hoặc oán giận dài hạn |
| Ông bà kể chuyện xưa | Thăm ông bà, lễ/giỗ | Nghe, ghi âm, hỏi gia phả | Mở ký ức gia đình, trait trân trọng nguồn cội |
| Họ hàng hỏi lương/kết hôn | Lễ tết, họp mặt, tuổi trưởng thành | Đáp khéo, né, nói thẳng, nhờ người thân đỡ lời | Danh tiếng gia đình, stress, đồng minh |
| Cha mẹ bệnh/già yếu | Tuổi/sức khỏe người thân | Đưa khám, thuê chăm sóc, chia việc với anh chị em | Chi phí, ân tình, xung đột trách nhiệm |
| Mâu thuẫn thừa kế/nhà đất | Người thân mất, tài sản lớn | Hòa giải, luật sư, nhường, tranh chấp | Gia phả rạn nứt, tiền, callback nhiều năm |
| Hàng xóm ồn ào/thân thiện | Nhà ở, giờ đêm, sửa nhà, tiệc | Nhắc khéo, tặng quà, báo quản lý, làm quen | Quan hệ khu dân cư, tin đồn |
| Bạn cùng phòng | Thuê chung, sinh viên/đi làm | Chia tiền, dọn dẹp, khách qua đêm, riêng tư | Nợ tiền, thân thiết, chuyển nhà |
| Con cái | Có con, từng giai đoạn tuổi | Chơi, dạy học, kỷ luật tích cực, ốm sốt, họp phụ huynh | Gắn bó, kỹ năng, chi phí, ký ức tuổi thơ |
| Thú cưng | Nuôi thú, bệnh/đi lạc | Chăm, khám thú y, hàng xóm phàn nàn | Hạnh phúc, chi phí, trách nhiệm |

### 3.2. Học đường và trưởng thành

| Ngữ cảnh | Điều kiện | Tương tác | Hệ quả |
|---|---|---|---|
| Bạn mới chuyển lớp | 6–17 tuổi, trường học | Làm quen, rủ chơi, bảo vệ khỏi trêu chọc | Bạn bè dài hạn, danh tiếng lớp |
| Kiểm tra/bài tập nhóm | Kỳ thi, điểm, deadline | Học cùng, chép bài, chia việc, xin gia hạn | Điểm, trung thực, quan hệ bạn học |
| Giáo viên nhận xét | Điểm/hành vi thay đổi | Nghe, giải thích, xin cơ hội sửa | Động lực, kỷ luật, thư giới thiệu |
| Bắt nạt/xung đột bạn bè | Trường, mạng xã hội | Can ngăn, báo giáo viên, đứng ngoài, hòa giải | An toàn, dũng cảm, quan hệ |
| Câu lạc bộ/thể thao/âm nhạc | Sở thích, kỹ năng | Thử vai, tập luyện, thi đấu/biểu diễn | Kỹ năng, bạn bè, học bổng |
| Định hướng nghề | Cuối cấp/đại học | Hỏi cố vấn, thực tập, đổi ngành | Mở nghề, nợ học, gia đình phản đối/ủng hộ |
| Ký túc xá/du học | Xa nhà, quốc gia khác | Nhớ nhà, bạn quốc tế, ngôn ngữ, tiền thuê | Thích nghi, quan hệ xuyên văn hóa |
| Tốt nghiệp/thất nghiệp sau trường | Mốc học vấn | Ăn mừng, apply việc, học tiếp, gap year | Áp lực, cơ hội, danh tiếng |

### 3.3. Công việc và sự nghiệp

| Ngữ cảnh | Điều kiện | Tương tác | Hệ quả |
|---|---|---|---|
| Đồng nghiệp nhờ hỗ trợ | KPI, deadline, quan hệ | Giúp, hướng dẫn, từ chối khéo, đổi ca | Teamwork, burnout, nợ ơn |
| Sếp giao việc gấp | Giờ làm, dự án, độ khó | Nhận, thương lượng deadline, xin nguồn lực | KPI, stress, uy tín |
| Khách hàng khó tính | Nghề dịch vụ/bán hàng/y tế | Lắng nghe, đặt ranh giới, leo thang quản lý | Đánh giá, doanh thu, an toàn |
| Tin đồn văn phòng | Quan hệ, danh tiếng, scandal | Kiểm chứng, im lặng, đính chính, lan truyền | Tin tưởng, phe phái, callback |
| Mentoring/học hỏi | NPC giỏi hơn, training | Xin chỉ dẫn, shadow, làm bài tập | Kỹ năng, quan hệ mentor |
| Cạnh tranh thăng chức | Vị trí trống, đồng cấp | Hợp tác, chứng minh KPI, chơi xấu có rủi ro | Thăng chức, oán giận, đạo đức |
| Sai lầm dự án | Chất lượng thấp, mệt mỏi | Nhận lỗi, sửa, đổ lỗi, che giấu | KPI, kỷ luật, tin tưởng |
| Tiệc công ty/team building | Lịch công ty, rượu nếu đủ tuổi | Giao lưu, về sớm, giúp đồng nghiệp say | Quan hệ, scandal, an toàn |
| Nghề tự do/shipper/livestream | Đơn hàng, thuật toán, khách | Nhận đơn khó, xử lý đánh giá xấu, collab | Thu nhập biến động, fan, burnout |
| Diễn viên/ca sĩ | Casting, quay/biểu diễn | Học thoại, giao tiếp đoàn, truyền thông | Filmography, fan, danh tiếng |
| Khởi nghiệp/doanh nghiệp | Vốn, nhân viên, khách | Tuyển người, gọi vốn, cắt chi phí, pivot | Doanh thu, nợ, đội ngũ |

### 3.4. Tiền bạc, shopping và tài sản

| Ngữ cảnh | Điều kiện | Tương tác | Hệ quả |
|---|---|---|---|
| Bạn mượn tiền | Tiền mặt, quan hệ, lịch sử nợ | Cho vay có giấy, cho ít, từ chối, gợi ý ngân hàng | Nợ, tin tưởng, mất bạn |
| Người thân xin hỗ trợ | Gia đình khó khăn | Giúp, chia sẻ trách nhiệm, đặt giới hạn | Ân tình, dự phòng giảm |
| Mua sắm cùng NPC | Shopping, quà, nhẫn, thời trang | Tư vấn, thử đồ, mặc cả, trả góp | Quan hệ, tiền, gu thẩm mỹ |
| Bán hàng/lừa đảo | App, chợ, đầu tư | Kiểm chứng, báo cáo, mua liều | Mất tiền, danh tiếng, bài học |
| Xe hỏng/nhà sửa chữa | Tài sản, tình trạng thấp | Gọi thợ, tự sửa, vay xe, hoãn | Chi phí, an toàn, lịch trình |
| Chủ nhà tăng thuê | Hợp đồng, lạm phát | Thương lượng, chuyển nhà, ở ghép | Chi phí sống, stress |
| Đầu tư/casino/đua | Đủ tuổi, tiền, độ khó | Dừng lỗ, tất tay, nghe tip NPC | Lãi/lỗ, nghiện, nợ, pháp lý |
| Quà tặng bất ngờ | Sinh nhật, kỷ niệm, xin lỗi | Chọn quà theo sở thích NPC | Thiện cảm nếu đúng gu, phí tiền nếu hời hợt |

### 3.5. Sức khỏe, bệnh viện và thư giãn

| Ngữ cảnh | Điều kiện | Tương tác | Hệ quả |
|---|---|---|---|
| Triệu chứng nhẹ | Sức khỏe giảm, stress | Nghỉ, tự chăm, đi khám, cố làm | Bệnh tiến triển hoặc hồi phục |
| Bác sĩ/y tá tư vấn | Bệnh viện, bệnh án | Hỏi kỹ, xét nghiệm, thuốc, tái khám | Chi phí, niềm tin y tế |
| Người thân nhập viện | Gia đình, bệnh nặng | Trực bệnh, chia chi phí, quyết định điều trị | Gắn bó, tiền, ký ức |
| Sức khỏe tinh thần | Stress/burnout/buồn | Tâm sự, trị liệu, nghỉ phép, vận động | Mood, quan hệ, hiệu suất |
| Gym/thể thao | Địa điểm, kỹ năng | Tập cùng, huấn luyện viên, chấn thương | Thể lực, bạn tập, rủi ro |
| Cafe/du lịch ngoại ô | Thời gian rảnh, tiền | Rủ NPC, chụp ảnh, nói chuyện sâu | Hồi phục, quan hệ, chi phí |
| Spa/thiền/âm nhạc/võ | Kỹ năng, thư giãn | Học lớp, gặp bạn cùng sở thích | Kỹ năng, bình tĩnh, cộng đồng |

### 3.6. Quan hệ xã hội, hẹn hò và gia đình riêng

| Ngữ cảnh | Điều kiện | Tương tác | Hệ quả |
|---|---|---|---|
| Làm quen người mới | App/cafe/địa điểm | Chào, hỏi sở thích, xin liên lạc | Danh bạ, match, từ chối |
| Bạn bè rủ đi chơi | Quan hệ, giờ rảnh, tiền | Đi, hoãn, đề xuất rẻ hơn | Thân thiết, chi phí, FOMO |
| Hẹn đầu | Match, tương thích | Chọn nơi, chia hóa đơn, đọc tín hiệu | Tìm hiểu, ghosting, red/green flag |
| Tỏ tình/độc quyền | Thân mật, tin tưởng | Nói rõ kỳ vọng, hoãn, từ chối | Bạn đời, tổn thương, ranh giới |
| Ghen/bất an | Tin nhắn, người cũ, ngoại hình | Giải thích, minh bạch, kiểm soát có hại | Tin tưởng hoặc rạn nứt |
| Sống chung/cưới | Quan hệ, tiền, gia đình | Chia chi phí, ra mắt, thỏa thuận tài sản | Cam kết, áp lực, hạnh phúc |
| Ngoại tình/cám dỗ | Đã có bạn đời, cơ hội | Từ chối, thú nhận, giấu, thỏa thuận mở | Ly hôn, scandal, ký ức |
| Chia tay/ly hôn | Xung đột, hết yêu, phản bội | Nói chuyện, chia tài sản/con cái, no-contact | Hồi phục, pháp lý, ex callback |
| Quan hệ đồng tính/mở/threesome | Người lớn, đồng thuận, opt-in | Thỏa thuận ranh giới, an toàn, aftercare | Thân mật, ghen, danh tiếng |
| Tình một đêm | Người lớn, mục đích rõ | Đồng thuận, an toàn, lưu danh bạ, sáng hôm sau | FWB/hẹn hò/no-contact, rủi ro sức khỏe |
| Người yêu cũ quay lại | Thời gian, ký ức | Gặp lại, đóng lại quá khứ, tái hợp | Callback cảm xúc, bạn đời hiện tại |

### 3.7. Cộng đồng, pháp lý và mặt tối

| Ngữ cảnh | Điều kiện | Tương tác | Hệ quả |
|---|---|---|---|
| Giúp người lạ | Đường phố, tai nạn, lạc đường | Giúp, gọi hỗ trợ, bỏ qua | Karma, danh tiếng, an toàn |
| Tranh chấp hàng xóm/cộng đồng | Nhà ở, tiếng ồn, rác | Hòa giải, quản lý, pháp lý | Quan hệ khu vực |
| Giấy tờ/visa/công an | Tuổi/quốc gia, di chuyển | Chuẩn bị hồ sơ, phỏng vấn, khiếu nại | Được cấp/rớt, thời gian, phí |
| Bị lừa/catfish | App, đầu tư, việc làm | Kiểm chứng, chặn, báo cáo | Mất tiền, cảnh giác |
| Cám dỗ mặt tối | Nợ, thất nghiệp, quan hệ xấu | Từ chối, báo cáo, tham gia có rủi ro | Tiền nhanh, điều tra, tù |
| Tòa án/tù/cải tạo | Án, giam giữ | Luật sư, lao động, học nghề, thăm nuôi | Giảm án, tái hòa nhập, kỳ thị |
| Từ thiện/tôn giáo/cộng đồng | Giá trị, thời gian | Tình nguyện, quyên góp, lễ hội | Ý nghĩa, quan hệ, danh tiếng |
| Bầu cử/chính sách địa phương | Tuổi, quốc gia | Tìm hiểu, vận động, tranh luận gia đình | Danh tiếng, xung đột giá trị |

### 3.8. Công nghệ, creator và đời sống 2026

| Ngữ cảnh | Điều kiện | Tương tác | Hệ quả |
|---|---|---|---|
| Tin nhắn bất ngờ | Điện thoại, quan hệ, giờ | Trả lời ngay, để sau, gọi lại | Thân thiết, hiểu lầm, lịch hẹn |
| Mạng xã hội viral/scandal | Danh tiếng, creator | Đính chính, im lặng, xin lỗi, tận dụng | Follower, brand, stress |
| Livestream/affiliate | Nghề creator/bán hàng | Collab NPC, xử lý comment, chốt đơn | Doanh thu, burnout, fan |
| AI/công nghệ thay đổi nghề | Ngành, kỹ năng | Học AI, chuyển vai trò, phản đối | Năng suất, nguy cơ mất việc |
| Dating app ảnh AI/catfish | App, xác minh | Video call, gặp nơi công cộng, chặn | An toàn, tin tưởng |
| Creator 18+ | Người lớn, opt-in, nền tảng | Ranh giới fan, leak, gia đình phát hiện | Thu nhập, riêng tư, quan hệ |

### 3.9. Du lịch, địa điểm và thời tiết

| Ngữ cảnh | Điều kiện | Tương tác | Hệ quả |
|---|---|---|---|
| Cafe đông/bàn bên cạnh | Cafe, giờ cao điểm | Nhường bàn, bắt chuyện, làm việc | Người mới, tập trung |
| Mưa bão/kẹt xe | Thời tiết, di chuyển | Đổi lịch, trú mưa cùng NPC, gọi xe | Trễ hẹn, kỷ niệm bất ngờ |
| Du lịch thành phố mới | Bản đồ, visa/vé | Hỏi đường, tour, gặp người địa phương | Ngôn ngữ, danh bạ quốc tế |
| Sân bay/trễ chuyến | Vé, giờ bay | Đổi chuyến, ngủ sân bay, giúp hành khách | Chi phí, quan hệ, jet lag |
| Chợ/siêu thị | Shopping, giá cả | Mặc cả, chọn nguyên liệu, gặp người quen | Tiền, nấu ăn, cộng đồng |
| Bar/club/sự kiện đêm | Đủ tuổi, địa điểm | Giao lưu, về an toàn, ranh giới | Bạn mới, scandal, sức khỏe |

### 3.10. Tuổi già, mất mát và di sản

| Ngữ cảnh | Điều kiện | Tương tác | Hệ quả |
|---|---|---|---|
| Nghỉ hưu | Tuổi, nghề, tiết kiệm | Làm thêm, tình nguyện, du lịch | Thu nhập, ý nghĩa |
| Bạn đời/người thân mất | Tuổi, bệnh | Tang lễ, chia sẻ ký ức, thừa kế | Đau buồn, gia phả, tài sản |
| Cháu chắt | Gia đình nhiều thế hệ | Kể chuyện, chăm cháu, dạy kỹ năng | Di sản, gắn bó |
| Bệnh mạn tính | Sức khỏe cao tuổi | Thuốc, tái khám, hỗ trợ tại nhà | Chi phí, độc lập |
| Hồi tưởng/Life Recap | Cột mốc, ảnh cũ | Xem ảnh, liên lạc người cũ, viết nhật ký | Ý nghĩa, callback cuối đời |

---

## 4. Storylet/đối thoại theo trạng thái

### 4.1. Schema bắt buộc

```ts
interface NpcStorylet {
  id: string;
  version: number;
  title: string;
  category: string;
  tier: "micro"|"cycle"|"turningPoint";
  channels: ("inPerson"|"chat"|"call"|"social"|"work"|"family"|"system")[];
  participants: ParticipantRule[];
  conditions: Condition[];
  exclusions: Condition[];
  baseWeight: number;
  weightModifiers: WeightModifier[];
  cooldownDays: number;
  oncePerLife?: boolean;
  oncePerNpc?: boolean;
  maxPerYear?: number;
  openingVariants: DialogueVariant[];
  choices: StoryletChoice[];
  delayedEffects?: DelayedEffect[];
  memoriesCreated: MemoryTemplate[];
  callbacks?: CallbackRule[];
  stage: {
    placeId?: string;
    camera: string;
    lighting: string;
    npcExpression: string;
    npcAnimation: string;
    playerAnimation?: string;
    props?: string[];
  };
  contentRating: "allAges"|"teen"|"adult18";
  difficultyModifiers: Record<"easy"|"normal"|"hard"|"survival", number>;
}
```

Mỗi lựa chọn phải khai báo:

- Điều kiện mở/khóa và lý do khóa dễ hiểu.
- Chi phí thời gian/tiền/năng lượng, rủi ro và xác suất nếu có.
- Hệ quả tức thì, trì hoãn, ký ức, tin đồn, lịch hẹn, thay đổi quan hệ.
- Phản hồi NPC theo tính cách/quan hệ, không một câu dùng cho mọi NPC.
- Đường sửa sai nếu thất bại: xin lỗi, bồi thường, học thêm, gặp lại, nhờ trung gian.

### 4.2. Điều kiện kích hoạt

Director xét đồng thời:

| Nhóm | Tín hiệu |
|---|---|
| Tuổi/giai đoạn | Tuổi nhân vật, tuổi NPC, học/làm/nghỉ hưu, đủ tuổi pháp lý |
| Địa điểm/giờ | Nhà, trường, văn phòng, cafe, gym, bệnh viện, bar, sân bay; sáng/trưa/tối/đêm; ngày lễ/mùa/thời tiết |
| Nghề/học | Ngành, level, KPI, deadline, thất nghiệp, chứng chỉ, dự án |
| Quan hệ | Vai trò, thân/thích/tin/tôn trọng/ghen/oán, trạng thái độc thân/bạn đời/ex |
| Tiền/tài sản | Tiền mặt, nợ, dự phòng, thu nhập, nhà/xe, shopping gần đây |
| Sức khỏe/mood | Thể chất, tinh thần, stress, năng lượng, bệnh, dominant mood |
| Gia đình | Gia cảnh, người thân bệnh/mất, con cái, sống chung, họp mặt |
| Danh tiếng | Follower, scandal, karma, án tích, thành tích |
| Độ khó | Tần suất biến cố, chi phí, xác suất thất bại, tốc độ hồi phục |
| Ký ức | Lời hứa, nợ ơn, xung đột, sinh nhật, lần gặp đầu, callback đến hạn |
| Lịch NPC | NPC đang ở đâu, bận/rảnh, mục tiêu, mood, quan hệ với người khác |

Ví dụ trọng số:

- Tiền thấp + thuê nhà sắp đến hạn + bạn thân hào phóng → storylet mượn tiền/thương lượng chủ nhà tăng trọng số.
- Stress cao + bạn đời đồng cảm + ở nhà buổi tối → tâm sự/hồi phục tăng; storylet tăng ca bị khóa hoặc cảnh báo burnout.
- KPI thấp + sếp nghiêm khắc + deadline gần → họp khẩn tăng; đồng nghiệp thân có thể đề nghị hỗ trợ.
- Danh tiếng creator tăng + NPC fan → tin nhắn fan/collab/scandal tăng, nhưng có cooldown.
- Lời hứa cũ đến hạn → callback ưu tiên hơn random thường.

### 4.3. Chọn NPC tham gia

Ưu tiên theo thứ tự:

1. NPC có callback/lời hứa/lịch hẹn đến hạn.
2. NPC đang cùng địa điểm/lịch trình.
3. Gia đình/bạn đời/đồng nghiệp/bạn bè liên quan trạng thái.
4. Danh bạ lâu không liên lạc nhưng có ký ức mạnh.
5. NPC mới từ pool địa phương/địa điểm.
6. Extra nền chỉ cho vi mô không cần ký ức sâu.

Không kéo NPC ở thành phố khác xuất hiện trực tiếp nếu không có lý do di chuyển. Chat/gọi điện có thể xuyên khoảng cách, chú ý múi giờ và giờ ngủ.

### 4.4. Đối thoại đa biến thể

Mỗi storylet quan trọng cần tối thiểu:

- 3 mở đầu theo quan hệ: mới quen, thân thiết, đang căng thẳng.
- 3 giọng NPC: dịu dàng, thẳng thắn/hài hước, lạnh lùng/ngại ngùng.
- 2 biến thể theo mood/trạng thái: NPC đang vui/ổn và đang mệt/lo.
- Phản hồi riêng cho từng lựa chọn chính.
- Biến thể callback nếu có ký ức liên quan.
- Biến thể địa phương/ngôn ngữ nhẹ: cách xưng hô, món ăn, lễ, phương tiện; không dùng giọng điệu chế giễu vùng miền/quốc gia.

Template dùng slot có kiểm soát:

```text
{address}, {observation}. {needOrNews}. {questionOrRequest}
```

Ví dụ slot: tên, cách xưng hô theo tuổi/quan hệ, địa điểm, món đồ, deadline, số tiền, bệnh, kỷ niệm. Không ghép ngẫu nhiên đến mức vô nghĩa; mỗi slot có điều kiện và fallback.

### 4.5. Lựa chọn người chơi

Mỗi cuộc nói chuyện quan trọng có 3–5 lựa chọn thuộc các hướng:

- Đồng cảm/lắng nghe.
- Thực tế/giải pháp.
- Hài hước/làm dịu.
- Thẳng thắn/đặt ranh giới.
- Né tránh/hoãn.
- Hành động tốn nguồn lực: giúp, tặng quà, đi cùng, trả tiền, giới thiệu việc.
- Rủi ro: nói dối, hứa quá sức, lan tin đồn, kiểm soát, tham gia mặt tối.

Không có đáp án hoàn hảo tuyệt đối. Lựa chọn tốt về quan hệ có thể tốn thời gian/tiền; lựa chọn tiết kiệm có thể làm NPC thất vọng; nói thật có thể đau ngắn hạn nhưng tăng tin tưởng dài hạn.

### 4.6. NPC chủ động liên lạc

NPC chủ động khi có lý do:

- Nhớ sinh nhật/kỷ niệm/lời hứa.
- Cần giúp, có tin vui/buồn, đổi việc, chuyển nhà, bệnh.
- Muốn rủ cafe, hẹn hò, collab, giới thiệu người mới.
- Lo lắng vì lâu không thấy người chơi, nghe tin đồn/scandal.
- Ghen, nhớ, muốn làm hòa, muốn đặt ranh giới.
- Người lớn đã opt-in: tán tỉnh/thân mật theo mức quan hệ và ranh giới.

Giới hạn inbox: gộp thông báo nhỏ, ưu tiên quan hệ gần/callback, không spam 10 tin cùng lúc. Người chơi có thể tắt chủ động theo NPC/kênh, đặt giờ yên lặng, chặn/báo cáo.

---

## 5. Mẫu storylet/đối thoại nguyên bản

Các mẫu dưới đây là **khung nội dung để builder triển khai**, cần thêm biến thể theo tính cách/quan hệ/địa phương. Không dùng nguyên văn lặp lại cho mọi NPC.

### 5.1. Hàng xóm và đời thường

**ID:** `npc-neighbor-rain`  
**Điều kiện:** ở khu dân cư, mưa lớn, NPC hàng xóm familiarity > 10.  
**Mở đầu dịu dàng:** “Mưa kiểu này chắc sân chung lại ngập. Nhà bạn có cần mình phụ kê đồ lên cao không?”  
**Mở đầu hài hước:** “Mình vừa cứu được đôi dép, còn cái chậu cây thì đang học bơi. Bên nhà bạn ổn không?”  
**Lựa chọn:** phụ nhau kê đồ; mời vào uống trà; cảm ơn và tự xử lý; nhờ trông nhà khi đi vắng.  
**Hệ quả:** quan hệ hàng xóm, ký ức giúp lúc mưa, callback khi sửa nhà/mất điện.

**ID:** `npc-neighbor-noise`  
**Điều kiện:** đêm, nhà có tiệc/sửa chữa, hàng xóm khó ngủ.  
**NPC:** “Mình không muốn làm khó, nhưng mai mình ca sớm. Sau 22 giờ mình giảm tiếng được không?”  
**Lựa chọn:** xin lỗi và giảm ngay; hẹn giờ kết thúc; tặng quà làm hòa; phớt lờ.  
**Hệ quả:** tôn trọng, tin đồn khu dân cư, quản lý tòa nhà can thiệp nếu lặp lại.

### 5.2. Gia đình

**ID:** `npc-parent-career-worry`  
**Điều kiện:** 18–30 tuổi, nghề chưa ổn định hoặc thu nhập thấp, cha/mẹ còn sống.  
**Cha/mẹ:** “Ba/mẹ không cần con giàu nhanh, chỉ sợ con cứ đổi hướng rồi mệt. Con đang tính đường dài thế nào?”  
**Lựa chọn:** trình bày kế hoạch; xin hỗ trợ học/chứng chỉ; nói tránh; cãi vì bị kiểm soát.  
**Hệ quả:** tin tưởng gia đình, mở hỗ trợ tài chính/mentor, stress hoặc động lực.

**ID:** `npc-grandparent-story`  
**Điều kiện:** thăm ông/bà, lễ/giỗ hoặc sức khỏe ông/bà giảm.  
**Ông/bà:** “Cái ảnh này chụp năm nhà mình còn ở căn phòng thuê cạnh chợ. Con có muốn nghe vì sao cả nhà chuyển đi không?”  
**Lựa chọn:** nghe và ghi lại; hỏi về người trong ảnh; rủ chụp ảnh mới; hoãn vì bận.  
**Hệ quả:** mở gia phả, ký ức di sản, Life Recap, callback khi ông/bà mất.

**ID:** `npc-sibling-money`  
**Điều kiện:** anh/chị/em nợ hoặc cần vốn, người chơi có dự phòng.  
**NPC:** “Em/chị biết hỏi tiền là khó. Em/chị cần một khoản để qua tháng này, nhưng chưa chắc trả đúng hẹn.”  
**Lựa chọn:** cho vay có kế hoạch; cho một phần; giúp tìm việc/ngân hàng; từ chối và giải thích giới hạn.  
**Hệ quả:** nợ gia đình, ân tình hoặc oán giận, callback ngày trả.

### 5.3. Học đường

**ID:** `npc-classmate-groupwork`  
**Điều kiện:** học sinh/sinh viên, bài nhóm, bạn học kỷ luật thấp hoặc đang gặp khó.  
**NPC:** “Phần của mình chưa xong. Nhà mình mấy hôm nay có việc, nhưng mình không muốn cả nhóm bị trừ điểm.”  
**Lựa chọn:** chia lại việc; hướng dẫn bạn làm; báo giáo viên; làm thay và ghi nhớ.  
**Hệ quả:** điểm, teamwork, tin tưởng, burnout học tập.

**ID:** `npc-teacher-second-chance`  
**Điều kiện:** điểm giảm, giáo viên tôn trọng người chơi.  
**Giáo viên:** “Thầy/cô thấy em không thiếu khả năng, chỉ đang quá tải. Em muốn sửa bài hay cần nói về chuyện khác trước?”  
**Lựa chọn:** nhận lỗi và xin kế hoạch sửa; tâm sự áp lực; đổ lỗi; im lặng.  
**Hệ quả:** động lực, thư giới thiệu, sức khỏe tinh thần.

### 5.4. Công việc

**ID:** `npc-coworker-deadline`  
**Điều kiện:** KPI/deadline gần, đồng nghiệp thân hoặc đang quá tải.  
**NPC:** “Bản báo cáo còn thiếu số liệu của phòng bên. Mình có thể thức thêm, nhưng mai chắc sập nguồn. Bạn xem giúp phần biểu đồ được không?”  
**Lựa chọn:** giúp 1 giờ; hướng dẫn cách lấy số; thương lượng với sếp; từ chối vì KPI riêng.  
**Hệ quả:** teamwork, nợ ơn, stress, đánh giá cuối quý.

**ID:** `npc-boss-kpi-warning`  
**Điều kiện:** KPI dưới ngưỡng, có tín hiệu cảnh báo trước.  
**Sếp:** “Kết quả quý này chưa đạt. Tôi cần biết nguyên nhân thật và kế hoạch sửa trong hai tuần, không phải lời hứa chung chung.”  
**Lựa chọn:** trình bày số liệu/kế hoạch; xin training; xin giảm phạm vi; đổ lỗi đồng nghiệp.  
**Hệ quả:** PIP, mentor, KPI, quan hệ sếp, nguy cơ sa thải.

**ID:** `npc-actor-director-note`  
**Điều kiện:** diễn viên đang quay phim, kỹ năng diễn xuất trung bình, đạo diễn NPC.  
**Đạo diễn:** “Cảnh này bạn diễn đúng thoại nhưng chưa đúng nỗi sợ của nhân vật. Muốn quay lại ngay hay nghỉ 10 phút để vào tâm lý?”  
**Lựa chọn:** quay lại; xin bạn diễn tập cùng; học lớp diễn xuất sau dự án; tranh luận cách hiểu vai.  
**Hệ quả:** chất lượng phim, quan hệ đoàn, danh tiếng, lịch quay/chi phí.

**ID:** `npc-client-boundary`  
**Điều kiện:** khách hàng nhắn ngoài giờ, nghề dịch vụ/freelance.  
**Khách:** “Việc này gấp, tối nay bạn sửa luôn được không? Mai tôi cần trình sếp.”  
**Lựa chọn:** nhận với phí gấp; hẹn sáng mai; hướng dẫn tạm; từ chối vì ranh giới.  
**Hệ quả:** thu nhập, đánh giá, burnout, khách quay lại.

### 5.5. Tiền bạc và shopping

**ID:** `npc-friend-loan`  
**Điều kiện:** bạn bè cần tiền, người chơi có tiền, lịch sử quan hệ rõ.  
**NPC:** “Mình ngại lắm mới hỏi. Mình cần vay để đóng tiền nhà, tháng sau lương về mình trả. Nếu không tiện, cứ nói thẳng nhé.”  
**Lựa chọn:** cho vay có ghi chú; cho ít hơn; tặng không hoàn lại; từ chối và gợi ý cách khác.  
**Hệ quả:** nợ, tin tưởng, callback trả tiền, mất bạn nếu thất hứa.

**ID:** `npc-shopping-gift-advice`  
**Điều kiện:** shopping cùng NPC hoặc mua quà cho NPC khác.  
**NPC:** “Món này đẹp nhưng không giống gu của người ấy. Lần trước họ nói thích đồ dùng được hằng ngày hơn đồ trưng.”  
**Lựa chọn:** nghe tư vấn; mua món đắt để gây ấn tượng; hỏi trực tiếp người nhận; tự làm quà.  
**Hệ quả:** quà đúng gu tăng quan hệ nhiều hơn giá tiền; ký ức sở thích.

### 5.6. Sức khỏe và thư giãn

**ID:** `npc-doctor-followup`  
**Điều kiện:** bệnh chưa khỏi, bỏ tái khám hoặc thuốc sắp hết.  
**Bác sĩ:** “Triệu chứng đỡ không có nghĩa đã khỏi hẳn. Nếu dừng thuốc sớm, bệnh có thể quay lại nặng hơn. Tuần này bạn có khó khăn gì khi uống thuốc không?”  
**Lựa chọn:** tuân thủ; hỏi tác dụng phụ; xin đổi thuốc rẻ hơn; bỏ qua.  
**Hệ quả:** bệnh tiến triển, chi phí, niềm tin y tế.

**ID:** `npc-friend-burnout-checkin`  
**Điều kiện:** stress cao, bạn thân, lâu không nghỉ.  
**NPC:** “Mấy hôm nay bạn trả lời tin nhắn như robot hết pin. Tối nay không bàn công việc, đi ăn cháo rồi về ngủ sớm được không?”  
**Lựa chọn:** đi; tâm sự thật; hoãn; giả vờ ổn.  
**Hệ quả:** hồi phục, thân thiết, mở trị liệu/nghỉ phép.

**ID:** `npc-gym-partner`  
**Điều kiện:** gym, cùng lịch tập, kỹ năng tương đương.  
**NPC:** “Bạn tập bài này đều ghê. Mình đang kẹt mức tạ, bạn xem form giúp mình một hiệp được không?”  
**Lựa chọn:** hướng dẫn; rủ tập cùng lịch; từ chối lịch sự; thi đua quá sức.  
**Hệ quả:** bạn tập, thể lực, chấn thương nếu liều.

### 5.7. Làm quen, hẹn hò và quan hệ người lớn

**ID:** `npc-cafe-first-talk`  
**Điều kiện:** cafe, NPC người lớn/người cùng giai đoạn phù hợp, không bận.  
**NPC:** “Xin lỗi, ổ cắm bên bàn bạn còn trống không? Mình đang chạy deadline mà laptop sắp tắt.”  
**Lựa chọn:** nhường ổ cắm và bắt chuyện; chỉ gật đầu; hỏi về công việc; xin liên lạc sau cuộc trò chuyện tốt.  
**Hệ quả:** người quen mới, danh bạ, callback cafe.

**ID:** `npc-dating-values`  
**Điều kiện:** hẹn đầu/tìm hiểu, tương thích chưa rõ.  
**NPC:** “Mình thích những buổi tối yên tĩnh hơn tiệc đông. Còn bạn, một tuần lý tưởng của bạn trông thế nào?”  
**Lựa chọn:** trả lời thật; hỏi sâu; đùa nhẹ; nói điều nghĩ NPC muốn nghe.  
**Hệ quả:** compatibility thật hoặc hiểu lầm về sau.

**ID:** `npc-partner-jealousy`  
**Điều kiện:** bạn đời thấy tin nhắn người cũ, trust trung bình.  
**NPC:** “Mình không muốn kiểm soát điện thoại của bạn. Mình chỉ cần biết vì sao người cũ nhắn lúc nửa đêm và bạn định giữ ranh giới thế nào.”  
**Lựa chọn:** minh bạch; cùng đặt ranh giới; giấu; phản ứng phòng thủ.  
**Hệ quả:** tin tưởng, ghen, chia tay hoặc trưởng thành quan hệ.

**ID:** `npc-adult-consent-boundary`  
**Điều kiện:** cả hai trưởng thành, pack 18+ opt-in, thân mật cao, mục đích rõ.  
**NPC:** “Mình thích ở gần bạn, nhưng tối nay mình chỉ muốn ôm và nói chuyện. Nếu bạn ổn với giới hạn đó thì mình ở lại.”  
**Lựa chọn:** tôn trọng; hỏi điều NPC thoải mái; hoãn; gây áp lực bị NPC từ chối và giảm tin tưởng.  
**Hệ quả:** thân mật cảm xúc, ranh giới rõ, aftercare, callback.

**ID:** `npc-after-casual-morning`  
**Điều kiện:** sau tình một đêm người lớn đồng thuận, đã lưu hoặc chưa lưu danh bạ.  
**NPC:** “Tối qua mình vui. Mình không muốn giả vờ như không có gì, nhưng cũng chưa biết mình muốn gì tiếp theo. Bạn nghĩ sao?”  
**Lựa chọn:** làm bạn; hẹn cafe; tiếp tục casual có thỏa thuận; cắt liên lạc lịch sự.  
**Hệ quả:** danh bạ, FWB/hẹn hò/no-contact, ký ức, rủi ro sức khỏe nếu không an toàn.

**ID:** `npc-ex-return`  
**Điều kiện:** ex liên lạc sau 6 tháng–nhiều năm, có ký ức mạnh.  
**NPC:** “Mình đi ngang quán cũ và nhớ lần hai đứa trú mưa. Mình không nhắn để làm rối cuộc sống của bạn, chỉ muốn biết bạn có ổn không.”  
**Lựa chọn:** trả lời ngắn; gặp để đóng lại; chặn/no-contact; giấu bạn đời hiện tại.  
**Hệ quả:** callback cảm xúc, ghen, tái hợp hoặc trưởng thành.

### 5.8. Cộng đồng, pháp lý, mặt tối

**ID:** `npc-stranger-help`  
**Điều kiện:** đường phố/chợ/sân bay, NPC gặp khó.  
**NPC:** “Xin lỗi, mình bị mất ví và điện thoại hết pin. Bạn có thể giúp mình gọi một cuộc không? Mình không xin tiền.”  
**Lựa chọn:** giúp gọi; đưa đến quầy hỗ trợ; cho tiền nhỏ; bỏ qua vì nghi lừa đảo.  
**Hệ quả:** karma, danh tiếng, người quen bất ngờ, an toàn.

**ID:** `npc-dark-temptation`  
**Điều kiện:** nợ/thất nghiệp, NPC mặt tối, đủ tuổi.  
**NPC:** “Có việc giao một gói đồ, tiền nhanh, không hỏi nhiều. Nhưng nếu bị kiểm tra thì bạn tự chịu.”  
**Lựa chọn:** từ chối; báo cáo; hỏi rõ và rút lui; tham gia với rủi ro điều tra/tù.  
**Hệ quả:** tiền nhanh, án tích, quan hệ xấu, callback pháp lý.

**ID:** `npc-prison-rehab`  
**Điều kiện:** đang tù/cải tạo, nhân viên trại giam hoặc bạn tù.  
**NPC:** “Lớp nghề còn một suất. Học thì mệt, nhưng hồ sơ cải tạo của anh/chị sẽ tốt hơn khi xét giảm án.”  
**Lựa chọn:** học nghề; lao động; giúp bạn tù; gây xung đột.  
**Hệ quả:** giảm án có trần, kỹ năng, tái hòa nhập.

### 5.9. Creator, mạng xã hội và danh tiếng

**ID:** `npc-fan-boundary`  
**Điều kiện:** creator có follower, fan nhắn nhiều.  
**NPC:** “Mình xem kênh của bạn mỗi tối. Bạn có thể gọi tên mình trong livestream và cho mình số riêng không?”  
**Lựa chọn:** cảm ơn và giữ ranh giới; tương tác công khai; chặn nếu quấy rối; bán gói riêng hợp lệ.  
**Hệ quả:** fan trung thành, riêng tư, doanh thu, stalker risk.

**ID:** `npc-viral-apology`  
**Điều kiện:** scandal/clip lan truyền, bạn bè/đồng nghiệp biết.  
**NPC:** “Clip đang bị cắt khỏi ngữ cảnh, nhưng phần bạn nói nóng vẫn là thật. Bạn định im lặng hay lên tiếng?”  
**Lựa chọn:** xin lỗi phần sai; đính chính bằng chứng; im lặng; đổ lỗi.  
**Hệ quả:** danh tiếng, brand, quan hệ, stress.

### 5.10. Callback dài hạn

**ID:** `npc-callback-promise`  
**Điều kiện:** lời hứa đến hạn hoặc quá hạn.  
**NPC:** “Hồi tháng trước bạn nói sẽ giới thiệu mình với chị quản lý. Mình vẫn chờ, nhưng nếu không tiện thì cứ nói để mình tự tìm đường khác.”  
**Lựa chọn:** thực hiện ngay; xin lỗi và hẹn lại có ngày; thừa nhận không làm được; né tránh.  
**Hệ quả:** tin tưởng, cơ hội nghề NPC, oán giận.

**ID:** `npc-callback-help-return`  
**Điều kiện:** người chơi từng giúp NPC lúc khó, sau 1–5 năm NPC ổn định.  
**NPC:** “Ngày mình mất việc, bạn là người duy nhất không quay lưng. Giờ công ty mình đang tuyển, mình muốn giới thiệu bạn trước.”  
**Lựa chọn:** nhận giới thiệu; xin mentor; nhường cơ hội cho người khác; từ chối vì tự trọng.  
**Hệ quả:** cơ hội nghề, ân tình được trả, quan hệ sâu.

**ID:** `npc-callback-old-friend`  
**Điều kiện:** bạn học cũ gặp lại sau nhiều năm ở thành phố khác.  
**NPC:** “Không ngờ gặp bạn ở đây. Hồi đó hai đứa còn hứa mở quán nhỏ, giờ mỗi người một ngả.”  
**Lựa chọn:** cafe ôn chuyện; trao đổi danh bạ; hợp tác làm ăn; chào ngắn rồi đi.  
**Hệ quả:** bạn cũ quay lại, cơ hội kinh doanh, ký ức tuổi trẻ.

---

## 6. Chống lặp, chống spam và chống farm quan hệ

### 6.1. Cooldown nhiều tầng

- Storylet: cooldown theo id, NPC, category, địa điểm và kênh.
- Mở đầu: không lặp cùng variant trong 90 ngày game nếu còn variant khác.
- NPC chủ động: tối đa theo quan hệ/độ khó; gộp tin nhỏ thành digest.
- Hành động farm: tặng quà, khen, nhắn tin, rủ cafe, giúp việc có giảm dần hiệu quả nếu lặp liên tục không có ngữ cảnh mới.
- Biến cố nặng: trần mỗi quý, khoảng lặng sau biến cố, foreshadowing trước khi nổ.
- NPC mới: không sinh trùng tên/mặt/tính cách trong cùng pool ngắn hạn; người đã chặn không quay lại bằng id mới để lách chặn.

### 6.2. Độ mới của tương tác

Điểm mới = chủ đề chưa nói + địa điểm mới + mục tiêu NPC thay đổi + ký ức callback + trạng thái người chơi thay đổi.

- Nói chuyện sâu cần chủ đề: gia đình, nghề, sở thích, giá trị, quá khứ, tương lai, nỗi sợ, tin tức địa phương.
- Chủ đề đã khai thác giảm hiệu quả; NPC có thể nói “Mình vừa nói chuyện này hôm qua mà”.
- Quà đúng sở thích mạnh hơn quà đắt; quà lặp lại giảm tác dụng.
- Giúp đúng nhu cầu thật mạnh hơn giúp phô trương.

### 6.3. Random có seed và công bằng

- Random dùng seed đời + ngày + storylet + NPC để save/revert nhất quán, không reroll vô hạn bằng reload.
- Xác suất thành công hiển thị dạng dải/rủi ro, không hứa chắc nếu có yếu tố ẩn.
- Thất bại có lý do: NPC bận, không hợp, đã có bạn đời, mệt, không tin, điều kiện chưa đủ.
- Độ khó tăng chi phí/xung đột/thất bại nhưng không biến NPC thành vô lý hoặc độc ác mặc định.

### 6.4. Ảnh hưởng độ khó

| Hệ | Dễ | Thường | Khó | Sinh tồn |
|---|---|---|---|---|
| NPC chủ động | Nhiều hỗ trợ/cơ hội | Cân bằng | Nhiều yêu cầu/xung đột hơn | Khủng hoảng chồng lớp nhưng có cảnh báo |
| Quan hệ | Tha thứ nhanh | Cần chăm sóc đều | Nhạy cảm thất hứa/ghen | Rạn nứt nhanh, phục hồi tốn công |
| Tiền | NPC giúp dễ | Vay có điều kiện | Ít người cho vay, lãi/áp lực cao | Nợ xã hội nặng, ít phao cứu sinh |
| Công việc | Sếp kiên nhẫn | KPI chuẩn | Cạnh tranh/PIP rõ | Sa thải/burnout rủi ro cao |
| Sức khỏe | Nhắc khám sớm | Bệnh tiến triển vừa | Chi phí/thời gian cao | Biến chứng nếu bỏ khám |
| Mặt tối | Cám dỗ ít | Có lựa chọn rủi ro | Áp lực nợ/việc tăng cám dỗ | Điều tra/tù hậu quả nặng |
| Callback | Ân tình trả sớm | Theo thời gian | Oán giận nhớ lâu | Lời hứa/nợ ảnh hưởng mạnh |

Khóa tuổi, đồng thuận, an toàn trẻ em không thay đổi theo độ khó.

---

## 7. UI/UX đối thoại và hồ sơ NPC

### 7.1. Card đối thoại

- Avatar/model NPC, tên, vai trò/quan hệ, tuổi nếu đã biết, địa điểm/giờ, mood/biểu cảm.
- Bong bóng thoại ngắn, lựa chọn rõ chi phí/rủi ro/điều kiện khóa.
- Chỉ số thay đổi hiện sau lựa chọn bằng toast + nhật ký, không spam số trên mọi câu.
- Nút xem hồ sơ, danh bạ, lịch hẹn, ký ức liên quan, chặn/báo cáo khi phù hợp.
- Storylet quan trọng tự pause đồng hồ realtime; vi mô không chặn nhịp chơi quá lâu.

### 7.2. Hồ sơ NPC theo mức quen biết

| Mức | Hiển thị |
|---|---|
| Người lạ | Avatar, tên nếu đã giới thiệu, vai trò/địa điểm, ấn tượng đầu |
| Người quen | Tuổi khoảng, nghề/học, thành phố, sở thích đã biết, nguồn gặp |
| Bạn bè | Tính cách nổi bật, mục tiêu, gia đình cơ bản, ký ức chung, lịch hẹn |
| Thân thiết/bạn đời | Giá trị, nỗi sợ, bí mật đã chia sẻ, tài chính tương đối, kế hoạch chung |
| Gia đình/công ty | Quan hệ gia phả/phòng ban/level, lịch sử chung, trách nhiệm |

Thông tin chưa biết hiện “Chưa rõ”, không lộ bí mật/chỉ số ẩn chính xác. Người chơi học về NPC qua nói chuyện, quan sát, bạn chung và sự kiện.

### 7.3. Danh bạ và lịch sử

- Lọc: gia đình, bạn bè, hẹn hò, công việc, người quen, ex, đã chặn.
- Tìm theo tên, thành phố, nghề, nguồn gặp, ghi chú.
- Mỗi NPC có timeline: lần đầu gặp, chat/hẹn, quà, lời hứa, xung đột, callback.
- Badge: tin chưa đọc, lịch hẹn, sinh nhật, lời hứa đến hạn, lâu không liên lạc.
- Hành động nhanh: nhắn, gọi, rủ cafe, tặng quà, giới thiệu việc, xin lỗi, đặt ranh giới, chặn.

### 7.4. Scene và Stage Director

- Metadata storylet điều khiển địa điểm, camera, ánh sáng, biểu cảm, animation, đạo cụ và khoảng cách nhân vật.
- Cafe có bàn/cốc/laptop; bệnh viện có ghế chờ/hồ sơ; văn phòng có bàn họp/màn hình KPI; nhà có sofa/bếp/ảnh gia đình.
- NPC mặc trang phục đúng bối cảnh; avatar chat và model scene cùng khuôn mặt/tóc.
- Mobile dùng bottom sheet, avatar không che lựa chọn, chữ không tràn, vùng bấm khoảng 44px.

---

## 8. Nội dung theo giai đoạn đời

| Giai đoạn | Ngữ cảnh ưu tiên | NPC chính | Khóa/giới hạn |
|---|---|---|---|
| 0–2 | Chăm sóc, bệnh, gia đình, hàng xóm | Cha mẹ/người giám hộ, ông bà, bác sĩ nhi | Người chơi không tự chọn đối thoại phức tạp; sự kiện qua người chăm sóc |
| 3–5 | Mẫu giáo, chơi, chia sẻ, sợ hãi | Giáo viên, bạn nhỏ, gia đình | An toàn, không dating/tiền tự do |
| 6–11 | Tiểu học, bạn bè, câu lạc bộ, gia đình | Bạn học, giáo viên, anh chị em | Tiền tiêu vặt, người lạ an toàn |
| 12–17 | Trung học, bản sắc, thi cử, bạn bè | Bạn học, cố vấn, gia đình | Không 18+/casino/rượu; quan hệ tuổi teen lành mạnh, không explicit |
| 18–25 | Đại học, việc đầu, thuê nhà, hẹn hò | Bạn cùng phòng, đồng nghiệp, người yêu | Nợ học, cạnh tranh việc, giấy tờ |
| 26–39 | Sự nghiệp, kết hôn, con cái, nhà | Sếp, bạn đời, khách hàng, gia đình | KPI, burnout, tài chính gia đình |
| 40–59 | Lãnh đạo, cha mẹ già, sức khỏe | Nhân viên, con cái, bác sĩ, bạn đời | Trách nhiệm hai đầu, bệnh mạn tính |
| 60+ | Nghỉ hưu, cháu, mất mát, di sản | Gia đình, bạn già, bác sĩ | Thu nhập cố định, chăm sóc, ký ức |

---

## 9. Thứ tự triển khai đề xuất

### Đợt 1 — Nền NPC/avatar/đối thoại

- `NpcCharacter`, `AvatarSpec`, quan hệ hai chiều, ký ức, lịch trình cơ bản.
- Avatar nhất quán ở danh bạ/chat/storylet/scene.
- Director chọn storylet theo tuổi/địa điểm/giờ/quan hệ/mood/tiền/sức khỏe.
- 60 storylet vi mô/chu kỳ: gia đình, hàng xóm, học, việc, cafe, bệnh viện, shopping, bạn bè.
- Cooldown/variant/chống lặp, NPC chủ động có giới hạn.

### Đợt 2 — Chiều sâu quan hệ và callback

- Mục tiêu/bí mật/đời sống NPC, tin đồn, lời hứa/nợ ơn, ex/bạn cũ quay lại.
- Hẹn hò/gia đình/công việc sâu, đối thoại theo tính cách và ký ức.
- 60 storylet bổ sung: tiền, sức khỏe, creator, du lịch, pháp lý, mặt tối, tuổi già.
- Hồ sơ NPC theo mức quen biết, timeline danh bạ.

### Đợt 3 — Bước ngoặt và cân bằng dài hạn

- Chuỗi storylet nhiều phần, delayed consequences, foreshadowing, biến cố gia đình/nghề/sức khỏe.
- Mô phỏng nhiều seed/độ khó: tần suất lặp, inbox, quan hệ, khủng hoảng, phục hồi.
- Mở rộng content pack để user bổ sung kịch bản bằng dữ liệu, không sửa engine.

---

## 10. Acceptance tests

### Character NPC và avatar

- [ ] **NPC-01:** Tạo NPC mới, mở danh bạ/chat/storylet/scene/gia phả; cùng khuôn mặt, màu da, tóc, face code và tên ở mọi nơi.
- [ ] **NPC-02:** Reload và revert về năm cũ; NPC giữ id/seed/avatar/ký ức đúng mốc thời gian, không sinh mặt mới.
- [ ] **NPC-03:** NPC ở Việt Nam, Nhật Bản, Ấn Độ, Nigeria, Ai Cập, Thụy Điển, Brazil, Mỹ, Fiji có phổ ngoại hình/tên/trang phục hợp lý, biến thiên trong nước và không caricature.
- [ ] **NPC-04:** NPC sơ sinh/trẻ em/thiếu niên/trưởng thành/trung niên/cao tuổi đúng tỷ lệ tuổi; không dùng người lớn thu nhỏ.
- [ ] **NPC-05:** Cùng NPC đổi outfit nhà/việc/gym/bệnh viện/formal; mặt/tóc giữ nguyên, trang phục đúng bối cảnh và nghề.
- [ ] **NPC-06:** Biểu cảm vui/buồn/giận/ngại/mệt/bệnh/thân mật hiển thị đúng mood và nội dung thoại.
- [ ] **NPC-07:** NPC extra được lưu danh bạ/hẹn gặp thì thăng cấp thành NPC bền vững với lịch trình, mục tiêu, ký ức.
- [ ] **NPC-08:** Hồ sơ người lạ không lộ bí mật, tài chính chính xác, xu hướng hoặc chỉ số ẩn; thông tin mở dần theo quen biết.

### Ngữ cảnh theo trạng thái

- [ ] **NPC-09:** Ở nhà buổi tối kích hoạt gia đình/hàng xóm/bạn đời; ở văn phòng giờ làm kích hoạt đồng nghiệp/sếp/khách; ở bệnh viện kích hoạt bác sĩ/y tá/bệnh nhân.
- [ ] **NPC-10:** Đổi giờ sáng/trưa/tối/đêm làm thay đổi pool NPC, lời chào, lịch trình và storylet khả dụng.
- [ ] **NPC-11:** Nhân vật 0–5, 6–11, 12–17, 18–25, 26–39, 40–59, 60+ nhận ngữ cảnh đúng giai đoạn, không lọt nội dung người lớn vào trẻ em.
- [ ] **NPC-12:** Tiền thấp/nợ/thuê nhà đến hạn tăng storylet tiền bạc; tiền dư tăng shopping/quà/đầu tư nhưng không ép chi tiêu.
- [ ] **NPC-13:** Sức khỏe thấp/stress cao tăng khám bệnh, nghỉ ngơi, bạn bè hỏi thăm; BurnedOut khóa/cảnh báo tăng ca.
- [ ] **NPC-14:** KPI thấp/deadline gần tăng họp sếp/đồng nghiệp hỗ trợ; KPI cao tăng cơ hội mentor/thăng chức/cạnh tranh.
- [ ] **NPC-15:** Danh tiếng cao tăng fan/collab/tin đồn; scandal tăng đính chính/xin lỗi; án tích tăng kỳ thị/tái hòa nhập.
- [ ] **NPC-16:** Gia đình có người bệnh/mất/con nhỏ/họp mặt tạo ngữ cảnh tương ứng, không random vô lý với gia cảnh.
- [ ] **NPC-17:** Độ khó Khó/Sinh tồn tăng xung đột/chi phí/thất bại có cảnh báo; Dễ tăng hỗ trợ/phục hồi; khóa tuổi/đồng thuận không đổi.

### Đối thoại và lựa chọn

- [ ] **NPC-18:** Cùng storylet với NPC dịu dàng, hài hước, lạnh lùng, ngại ngùng cho mở đầu/phản hồi khác nhau nhưng cùng logic hệ quả.
- [ ] **NPC-19:** Mới quen, thân thiết, đang giận, đang nợ ơn làm thay đổi cách xưng hô, độ mở lòng và lựa chọn khả dụng.
- [ ] **NPC-20:** Mỗi storylet quan trọng có ít nhất 3 lựa chọn thuộc hướng đồng cảm/thực tế/ranh giới/né tránh/hành động tốn nguồn lực.
- [ ] **NPC-21:** Lựa chọn hiển thị chi phí thời gian/tiền/năng lượng/rủi ro hoặc lý do khóa trước khi bấm.
- [ ] **NPC-22:** Giúp NPC tốn nguồn lực và tạo ký ức/ân tình; từ chối giữ nguồn lực nhưng có thể giảm thiện cảm; nói dối có rủi ro bị phát hiện.
- [ ] **NPC-23:** NPC có thể từ chối, hoãn, đặt ranh giới, ghosting, chặn hoặc báo cáo khi bị quấy rối/gây áp lực.
- [ ] **NPC-24:** Thoại 18+ chỉ xuất hiện khi cả hai trưởng thành, pack opt-in, quan hệ/ranh giới phù hợp; tắt pack thì NPC không gửi thoại 18+.
- [ ] **NPC-25:** Tình một đêm có đồng thuận, an toàn, fade-to-black, aftercare và diễn biến sáng hôm sau; không explicit trên model.

### Ký ức, callback và đời sống NPC

- [ ] **NPC-26:** Lời hứa được lưu với deadline; đến hạn NPC nhắc lại, giữ/thất hứa đổi tin tưởng và mở callback.
- [ ] **NPC-27:** Giúp NPC lúc khó tạo ân tình; sau nhiều tháng/năm NPC có thể trả ơn bằng giới thiệu việc, hỗ trợ tiền hoặc chăm sóc.
- [ ] **NPC-28:** Xung đột/phản bội tạo oán giận; xin lỗi/bồi thường/thời gian có thể phục hồi một phần, không xóa ký ức ngay.
- [ ] **NPC-29:** NPC tự đổi việc, chuyển thành phố, yêu/kết hôn/chia tay, bệnh, sinh con, mất theo lịch trình/mục tiêu; quan hệ gần nhận tin.
- [ ] **NPC-30:** Ex/bạn cũ quay lại sau thời gian dài nhắc đúng kỷ niệm/lý do chia tay, không nói như người lạ.
- [ ] **NPC-31:** Tin đồn lan qua mạng lưới NPC có biến dạng theo người kể; người chơi có thể kiểm chứng/đính chính.
- [ ] **NPC-32:** Bí mật chỉ lộ khi tin tưởng/ngữ cảnh đủ; hỏi dồn sớm làm NPC khó chịu hoặc đóng lòng.

### Chống lặp/spam/farm

- [ ] **NPC-33:** Chơi 4 quý, không lặp cùng mở đầu storylet cho cùng NPC nếu còn variant; category không chiếm toàn bộ sự kiện.
- [ ] **NPC-34:** NPC chủ động không spam inbox; thông báo nhỏ được gộp, callback quan trọng được ưu tiên, giờ yên lặng hoạt động.
- [ ] **NPC-35:** Tặng quà/khen/nhắn tin lặp liên tục giảm hiệu quả; NPC nhận xét hành vi dồn dập và có thể đặt ranh giới.
- [ ] **NPC-36:** Reload không reroll kết quả storylet/phỏng vấn/hẹn hò để farm; revert tạo nhánh nhưng ghi dấu đã quay lại thời gian.
- [ ] **NPC-37:** Sau biến cố lớn có khoảng lặng hồi phục; trần biến cố nặng mỗi quý hoạt động ở mọi độ khó.
- [ ] **NPC-38:** NPC đã chặn không quay lại bằng id/mặt mới để lách chặn; báo cáo lừa đảo/quấy rối có hậu quả.

### Địa lý, nghề và tích hợp hệ thống

- [ ] **NPC-39:** Sống ở Việt Nam, pool gặp gỡ chủ yếu người đang sống tại Việt Nam; khu du lịch/sân bay tỷ lệ quốc tế cao hơn khu dân cư.
- [ ] **NPC-40:** NPC công ty có phòng ban, level, sếp trực tiếp, KPI/hiệu suất, quan hệ; thăng chức/nghỉ việc cập nhật danh sách.
- [ ] **NPC-41:** Diễn viên gặp đạo diễn/bạn diễn/fan theo dự án phim; ca sĩ, shipper, bác sĩ, giáo viên, creator có NPC/ngữ cảnh nghề riêng.
- [ ] **NPC-42:** Shopping cùng NPC dùng sở thích/ký ức để tư vấn quà; mua nhẫn/quà nối đúng NPC nhận.
- [ ] **NPC-43:** Bệnh viện có bác sĩ/y tá/bệnh nhân đúng vai trò; bỏ tái khám tạo callback bệnh tiến triển.
- [ ] **NPC-44:** Gia phả hiển thị NPC cùng avatar/quan hệ; họp mặt, thừa kế, chăm sóc người già nối đúng người thân.
- [ ] **NPC-45:** Điện thoại/danh bạ/chat/dating/mạng xã hội dùng cùng NPC/avatar/lịch sử, không tạo bản sao rời rạc.

### UI/UX và hiệu năng

- [ ] **NPC-46:** Desktop card đối thoại thấy avatar, tên, quan hệ, địa điểm, mood, lựa chọn và chi phí; không che nhân vật/dock quan trọng.
- [ ] **NPC-47:** Mobile khoảng 390×844 dùng bottom sheet, avatar/lựa chọn không tràn, vùng bấm khoảng 44px, đồng hồ pause khi storylet quan trọng.
- [ ] **NPC-48:** Danh sách NPC dài dùng avatar cache/virtualized list; mở danh bạ/khám phá không mount toàn bộ model 3D và không treo UI.

---

## 11. Điều kiện nghiệm thu tổng thể

Chỉ coi hệ ngữ cảnh/NPC đạt khi builder chứng minh bằng lái UI thật và mô phỏng seed:

1. Ít nhất 3 đời mẫu: trẻ em/gia đình, trưởng thành đi làm/hẹn hò, trung niên/cao tuổi hoặc mặt tối.
2. Mỗi đời chơi tối thiểu 4 quý, ghi lại storylet đã kích hoạt, NPC tham gia, variant thoại, lựa chọn, hệ quả và callback.
3. Kiểm tra avatar nhất quán ở danh bạ/chat/storylet/scene/gia phả/công ty.
4. Kiểm tra chống lặp: không cùng mở đầu/NPC/category chiếm ưu thế bất thường trong 4 quý.
5. Kiểm tra khóa tuổi/đồng thuận/pack 18+, chặn/báo cáo, NPC từ chối.
6. Kiểm tra save/reload/revert giữ NPC, avatar, ký ức, lời hứa và quan hệ.
7. Report phải nêu số storylet/variant thực tế, tỷ lệ lặp, inbox NPC chủ động và giới hạn còn lại; không chỉ liệt kê tên tính năng.
