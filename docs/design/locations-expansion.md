# Một Đời — Hệ địa điểm mở rộng (BitLife × The Sims)

> Mục đích: đặc tả triển khai/nghiệm thu cho tab **Khám phá** và mọi scene địa điểm trong game “Một Đời”. File này là chuẩn thiết kế; không tự nó chứng minh tính năng đã có trong artifact. Builder phải báo cáo địa điểm nào đã chơi được thật, địa điểm nào mới là card/dữ liệu, kèm bằng chứng lái UI.

## 0. Định hướng bám BitLife / The Sims / Life Simulator

### 0.1. Ba lớp trải nghiệm phải hợp nhất

| Lớp | Lấy gì | Thể hiện trong Một Đời |
|---|---|---|
| **BitLife** | Nhịp quyết định nhanh, menu hành động theo bối cảnh, biến cố bất ngờ, hệ quả đời người dài hạn | Vào địa điểm → danh sách hành động rõ chi phí/rủi ro → câu hỏi/tình huống → chọn đáp án → hệ quả tiền/chỉ số/quan hệ/pháp lý → ghi timeline, ký ức, callback |
| **The Sims** | Không gian sống, nhu cầu, vật phẩm thông minh, NPC sinh hoạt, nhà/phòng phản ánh đời sống | Scene diorama đúng bản chất nơi chốn, hotspot bấm được, Smart Items có `anchor_point` + hiệu ứng, NPC có lịch trình/mood, nhà bừa/sạch, đồ đạc đổi theo thu nhập và lịch sử |
| **Life Simulator thực tế** | Tuổi, quốc gia, giấy tờ, tiền, nghề, gia phả, độ khó, thời gian realtime | Khóa tuổi/luật quốc gia, giờ mở cửa, khoảng cách/di chuyển, giá theo thành phố/tầng lớp, NPC địa phương, hậu quả kinh tế/pháp lý/sức khỏe sát thực tế |

### 0.2. Bất biến

- [ ] **Nhà của tôi** luôn ghim nổi bật đầu Khám phá; các địa điểm còn lại nằm trong nhóm/Option của Khám phá, không phình menu chính quá 5–6 mục.
- [ ] **Shell-first:** bấm Khám phá hiện ngay tìm kiếm + nhóm + card địa điểm; không mount canvas/model/NPC mặc định trước khi người chơi chọn nơi. Tải lạnh không được treo UI.
- [ ] Mỗi địa điểm là **scene đúng bản chất**, không dùng nền chung chung đổi tên: gym có rack/dumbbell/treadmill, trường có lớp/bảng/bàn học, bệnh viện có quầy tiếp nhận/phòng khám/bác sĩ/y tá, chợ có sạp hàng, sân bay có quầy check-in/bảng chuyến bay.
- [ ] Mỗi lượt hành động quan trọng có **tương tác câu hỏi – đáp án**: bối cảnh → câu hỏi/lời thoại NPC → 2–5 đáp án có sắc thái/đánh đổi → NPC phản ứng → hệ quả → ký ức/timeline. Hành động lặp đơn giản có chế độ nhanh nhưng vẫn có micro-choice khi phù hợp.
- [ ] NPC tại địa điểm là **character bền vững** khi tương tác sâu: avatar/model nhất quán, tên, tuổi, nghề/vai trò, tính cách, mood, lịch trình, quan hệ, ký ức/callback; NPC nền nhẹ phải nâng thành character khi được chọn nói chuyện/lưu danh bạ.
- [ ] Mọi khóa phải giải thích: thiếu tuổi, tiền, giấy tờ, chứng chỉ, thành viên, quan hệ, sức khỏe hay luật quốc gia — kèm điều kiện mở và ngày dự kiến đủ điều kiện nếu là tuổi.
- [ ] Nội dung 18+/rượu/cờ bạc/mặt tối chỉ mở khi đủ tuổi theo luật mô phỏng quốc gia + opt-in pack tương ứng; trẻ em không bao giờ vào dating tình dục, creator 18+, casino, nghề phạm pháp/nguy hiểm.
- [ ] Không sao chép asset/text/logo của BitLife/The Sims/thương hiệu thật; chỉ học cơ chế. Tên cửa hàng/hãng trong game là hư cấu tương đương, asset có license rõ và ghi attribution.
- [ ] Địa điểm dùng chung trạng thái: tiền, nợ, thời gian realtime, nhu cầu, kỹ năng, nghề/KPI, quan hệ/gia phả, tài sản/inventory, bệnh án, giấy tờ/visa, danh tiếng, độ khó, save/revert/nhánh timeline.

### 0.3. Nhu cầu kiểu The Sims gắn với địa điểm

Mỗi địa điểm phải tác động ít nhất một nhu cầu/chỉ số và ghi rõ trước khi hành động:

`energy` (năng lượng), `hunger` (đói), `hygiene` (vệ sinh), `bladder` (nhu cầu vệ sinh cá nhân, mức nhẹ), `fun` (giải trí), `social` (xã giao), `comfort` (thoải mái), `health`, `stress`, `happiness`, `cleanliness` (phòng/nhà), `safety` (an toàn), `reputation`.

- [ ] `dominant_mood` (Inspired/Anxious/BurnedOut/Content/Heartbroken…) đổi tư thế/biểu cảm, ánh sáng scene và khóa/mở lựa chọn: BurnedOut không tăng ca cày dự án, nhưng mở lựa chọn nghỉ ngơi/tìm hỗ trợ.
- [ ] Smart Items tại địa điểm có hiệu ứng thụ động và mở storylet: máy pha cà phê giảm stress, nệm tốt tăng energy, bộ tạ tăng cơ hội gặp NPC gym, PC cấu hình cao mở freelance/streaming, phòng bừa giảm thiện cảm khi dẫn NPC về nhà.
- [ ] Môi trường kể chuyện: khung ảnh gia đình, bằng khen, đồ kỷ niệm, vết sửa nhà, phòng trẻ em khi có con, bàn thờ/giỗ, đồ đạc xuống cấp khi nghèo/stress cao.

---

## 1. Mô hình dữ liệu địa điểm

### 1.1. `LocationDef` (định nghĩa loại địa điểm)

```ts
interface LocationDef {
  id: string;                    // vd: "gym", "primary_school", "hospital"
  nameVi: string;
  category: LocationCategory;
  icon: string;                  // icon nhất quán, không emoji làm icon chính
  coverImage?: string;           // ảnh/render minh họa + license/attribution
  sceneTemplate: string;         // template diorama 3D/2.5D
  tier: "P0" | "P1" | "P2";
  access: AccessRule[];          // tuổi, giấy tờ, tiền, thành viên, nghề, enrollment...
  openingHours: ScheduleRule;    // theo thứ/ngày lễ/quốc gia
  priceTier: 0 | 1 | 2 | 3 | 4;  // miễn phí → xa xỉ
  crowdProfile: CrowdProfile;    // mật độ theo giờ/mùa/sự kiện
  npcRoles: NpcRoleSlot[];       // vai trò NPC cố định + khách vãng lai
  hotspots: HotspotDef[];
  actions: LocationActionDef[];
  storyletTags: string[];
  ambient: AmbientDef;           // âm thanh/ánh sáng/thời tiết/hoạt cảnh nền
  countryVariants?: Record<string, Partial<LocationDef>>;
}
```

### 1.2. `LocationInstance` (địa điểm cụ thể trong thành phố đang sống)

```ts
interface LocationInstance {
  instanceId: string;            // ổn định cho save/revert
  defId: string;
  displayName: string;           // tên hư cấu địa phương hóa
  countryCode: string;
  provinceId?: string;
  cityGeonameId: number;
  district?: string;
  distanceKm: number;
  travelMinutes: number;
  travelCost: number;
  quality: 1 | 2 | 3 | 4 | 5;    // chất lượng/dịch vụ
  priceMultiplier: number;       // theo thành phố/khu vực/tầng lớp
  safety: number;                // 0–100
  cleanliness: number;           // 0–100, đổi theo thời gian/sự kiện
  knownNpcIds: string[];         // NPC quen thuộc tại nơi này
  visitCount: number;
  lastVisitedAt?: string;        // thời gian game
  favorite: boolean;
  stateFlags: Record<string, unknown>; // vd: membership, enrolled, employedHere
}
```

- [ ] Mỗi thành phố sinh instance theo quy mô dân số/thu nhập/du lịch: thị trấn nhỏ có chợ, trường, trạm y tế, bến xe; đô thị lớn có mall, đại học, bệnh viện lớn, sân bay, casino nếu hợp pháp.
- [ ] Cùng loại địa điểm có nhiều instance khác chất lượng/giá/khoảng cách: gym bình dân vs gym cao cấp, bệnh viện công vs tư, trường công vs tư/quốc tế.
- [ ] Instance giữ trạng thái qua save/reload/revert: thành viên, nhân viên quen, nợ/hóa đơn, lịch hẹn, đồ gửi giữ, tiến độ học/điều trị/cải tạo.
- [ ] Chuyển thành phố/quốc gia sinh bộ instance mới; địa điểm cũ vẫn trong lịch sử/timeline và có thể quay lại khi du lịch.

### 1.3. Hotspot và Smart Item

```ts
interface HotspotDef {
  id: string;
  labelVi: string;
  anchorPoint: { x: number; y: number; z: number; facing?: number };
  animation?: string;            // sit, workout, talk, examine, pay...
  smartItemId?: string;
  actions: string[];             // action ids mở khi bấm hotspot
  condition?: ConditionExpr;     // tuổi/tiền/kỹ năng/quan hệ/giờ
  passiveEffects?: Effect[];     // hiệu ứng mỗi quý/giờ khi sở hữu/ở gần
  storyletUnlocks?: string[];
  weightModifiers?: Record<string, number>;
}
```

- [ ] Hotspot bấm được trên scene và có danh sách tương đương dạng nút cho mobile/accessibility; không bắt buộc bấm trúng pixel 3D mới chơi được.
- [ ] Bấm hotspot hiện card: tên vật/khu vực, mô tả, thông số nếu là thiết bị/xe/máy, hành động khả dụng/khóa và lý do khóa.
- [ ] Vật phẩm quan trọng có model/ảnh, tên dòng/phiên bản hư cấu, tình trạng, giá, công dụng gameplay; mua được thì vào inventory/tài sản, tặng/bán lại được.

### 1.4. Hành động địa điểm và câu hỏi – đáp án

```ts
interface LocationActionDef {
  id: string;
  labelVi: string;
  icon: string;
  durationMinutes: [number, number];
  cost: CostExpr;                // tiền, năng lượng, lượt quý nếu có
  conditions: ConditionExpr[];
  riskTags: string[];            // chấn thương, lừa đảo, pháp lý, bệnh...
  interactionId: string;         // mở Interaction Turn câu hỏi-đáp án
  effects: Effect[];             // nhu cầu/chỉ số/tiền/quan hệ/kỹ năng
  memoryWrites: MemoryTemplate[];
  cooldown?: string;
  repeatDecay?: number;          // giảm hiệu quả khi farm lặp
}
```

- [ ] Trước khi chọn: hiện thời lượng, chi phí, điều kiện, rủi ro chính, nhu cầu sẽ đổi.
- [ ] Sau khi chọn: hiện phản ứng NPC (nếu có), chênh lệch trước/sau, vật phẩm/tiền/kiến thức nhận được, ký ức/timeline đã ghi.
- [ ] Đáp án có sắc thái: ấm áp, hài hước, thẳng thắn, chuyên nghiệp, lãng mạn, thận trọng, hào phóng, tiết kiệm, né tránh, từ chối/đặt ranh giới, mạo hiểm, hợp pháp/trái luật khi phù hợp.
- [ ] Đáp án khóa vẫn hiển thị khi là mục tiêu phấn đấu, ghi thiếu gì và cách mở; không hiện đáp án 18+/phạm pháp cho trẻ em như lựa chọn khả dụng.

### 1.5. Khóa truy cập `AccessRule`

| Loại khóa | Ví dụ | UI phải hiện |
|---|---|---|
| Tuổi | Casino, bar, lái xe, lao động, creator 18+ | “Đủ X tuổi tại [quốc gia] mới được vào/làm” + ngày dự kiến |
| Giấy tờ | Passport/visa sân bay quốc tế, CCCD ngân hàng/cơ quan, bằng lái garage thuê xe | Thiếu giấy gì + nút đi đăng ký/gia hạn |
| Tiền/thành viên | Gym cao cấp, club, spa, trường tư, bệnh viện tư | Giá vé/thành viên + lựa chọn nơi rẻ hơn |
| Ghi danh/việc làm | Lớp học, phòng ban công ty, khu vực nhân viên | Cần nhập học/apply + nút mở luồng tương ứng |
| Quan hệ/lời mời | Nhà NPC, tiệc riêng, phòng VIP, đám cưới | Cần thân thiết/lời mời + cách xây quan hệ |
| Sức khỏe/an toàn | Thể thao mạnh khi bệnh, khu vực nguy hiểm ban đêm | Cảnh báo rủi ro + lựa chọn an toàn/thay thế |
| Luật quốc gia | Casino, rượu, nơi thờ tự, nghề mặt tối | Hợp pháp/cấm tại nước đang sống, hệ quả nếu cố tình |
| Giờ mở cửa | Trường, cơ quan, ngân hàng, chợ | Giờ mở/đóng + hẹn/đặt lịch/quay lại sau |

---

## 2. Taxonomy địa điểm

### 2.1. Nhóm trong Khám phá (UX)

Menu chính giữ gọn; trong Khám phá chia nhóm có tìm kiếm/chip lọc:

1. **Nhà của tôi** (ghim đầu, card lớn)
2. **Học tập** — nhà trẻ, mẫu giáo, tiểu học, THCS, THPT, đại học, học nghề, thư viện, trung tâm ngoại ngữ/kỹ năng
3. **Công việc** — công ty/văn phòng, coworking, nhà máy, studio, phim trường, sân khấu, chợ lao động/freelance hub
4. **Đời sống** — công viên, cafe, nhà hàng, chợ, siêu thị, mall, salon/spa, nơi thờ tự, nghĩa trang
5. **Sức khỏe & thể thao** — gym, sân bóng, hồ bơi, sân tennis/cầu lông, bệnh viện, phòng khám, nhà thuốc, trung tâm thư giãn
6. **Mua sắm & dịch vụ** — cửa hàng điện máy, thời trang, trang sức, showroom xe, garage/sửa xe, ngân hàng, bưu điện, thú y/pet shop
7. **Di chuyển & lưu trú** — sân bay, ga tàu, bến xe, cảng, khách sạn, homestay, khu du lịch/biển/núi/cắm trại
8. **Giải trí** — rạp phim, nhà hát, karaoke, arcade/game center, bar/club, casino, trường đua xe, trường đua ngựa, lễ hội/sự kiện
9. **Cơ quan & pháp lý** — ủy ban/cơ quan hành chính, đồn cảnh sát, tòa án, trại giam/cải tạo, cứu hỏa, trung tâm việc làm/bảo hiểm xã hội
10. **Ngoài trời & sản xuất** — nông trại, vườn, khu công nghiệp, bến cảng lao động, garage tại nhà, xưởng thủ công

### 2.2. Danh mục tối thiểu theo ưu tiên

| Ưu tiên | Địa điểm | Ghi chú |
|---|---|---|
| **P0** | Nhà của tôi; nhà người thân/bạn; mẫu giáo; tiểu học; THCS; THPT; đại học/học nghề; công ty/văn phòng; công viên; cafe; nhà hàng; chợ; siêu thị; mall; gym; bệnh viện; phòng khám; nhà thuốc; ngân hàng; cơ quan hành chính; sân bay; ga tàu; bến xe; khách sạn; cửa hàng điện máy; thời trang; showroom xe máy/ô tô; garage sửa xe; thư viện | Vòng đời cốt lõi từ sơ sinh đến trưởng thành, học–làm–ăn–mua–khám–di chuyển |
| **P1** | Nhà trẻ; trung tâm ngoại ngữ/kỹ năng; coworking; studio/phim trường/sân khấu; sân bóng/rổ/tennis/cầu lông; hồ bơi; spa/salon/barber; rạp phim; karaoke; arcade; bar/club; casino; trường đua xe; trường đua ngựa; đồn cảnh sát; tòa án; trại giam/cải tạo; nơi thờ tự; nghĩa trang/nhà tang lễ; nông trại; biển/núi/cắm trại; thú y/pet shop; bưu điện; trung tâm việc làm | Mở rộng BitLife: giải trí, mặt tối, tôn giáo, thể thao, thú cưng, thiên nhiên |
| **P2** | Trường quốc tế; viện nghiên cứu; nhà máy; khu công nghiệp; cảng biển; sân vận động lớn; bảo tàng; nhà hát lớn; khu nghỉ dưỡng; casino resort; trại dưỡng lão; trung tâm cai nghiện/hỗ trợ; xưởng thủ công; chợ đêm/lễ hội theo mùa; nhà đấu giá; câu lạc bộ riêng | Chiều sâu theo thành phố/quốc gia/sự kiện, không chặn vòng đời chính |

### 2.3. Biến thể theo quốc gia/thành phố/tầng lớp

- [ ] Kiến trúc, biển hiệu/ngôn ngữ, trang phục NPC, món ăn, phương tiện, giờ sinh hoạt đổi theo quốc gia/khu vực; tránh caricature, có biến thiên vùng miền/nhập cư/du khách.
- [ ] Giá/chất lượng theo thành phố và khu vực: trung tâm đắt, ngoại ô rẻ, khu du lịch giá cao, khu nghèo dịch vụ thiếu nhưng rẻ.
- [ ] Luật địa phương quyết định casino/rượu/tuổi lao động/kết hôn/lái xe/nơi thờ tự/trang phục vào nơi linh thiêng.
- [ ] Thời tiết/mùa/ngày-đêm/lễ hội đổi scene, mật độ NPC, hành động khả dụng và rủi ro: mưa ngập chợ, nắng nóng công viên, tuyết sân bay trễ chuyến, lễ hội đông người.
- [ ] NPC chủ yếu là người địa phương/nơi đang sống; tỷ lệ nước ngoài/nhập cư/du khách nhỏ và tăng ở sân bay, khu du lịch, trường quốc tế, công ty đa quốc gia.


---

## 3. Chi tiết từng nhóm địa điểm

> Quy ước mỗi mục: **Scene** = bối cảnh/hotspot phải thấy; **NPC** = vai trò cố định + khách; **Hành động** = lượt chơi có câu hỏi–đáp án; **Khóa** = điều kiện tuổi/quốc gia/giấy tờ/tiền. Mọi hành động đều tốn thời gian realtime, đổi nhu cầu/chỉ số và ghi ký ức khi đáng nhớ.

### 3.1. Nhà ở và nhà người khác

#### Nhà của tôi (P0, ghim đầu Khám phá)
- **Scene:** mặt tiền/ngoại thất, dollhouse cắt mái/cắt tường, floor plan 2D, chuyển tầng/phòng: khách, bếp/ăn, ngủ chính, trẻ em/nôi, làm việc/gaming/stream, tắm, giặt phơi, kho, thờ/thiền nếu phù hợp văn hóa, gym tại nhà, garage, sân/ban công. Nội thất bấm được đúng vị trí.
- **NPC:** thành viên gia đình/bạn đời/con cái/hàng xóm ghé thăm/người giúp việc/thợ sửa, sinh hoạt theo giờ; avatar/model đúng tuổi/trang phục ở nhà.
- **Hành động:** ngủ, nấu ăn, ăn cùng gia đình, tắm, dọn phòng, làm việc/học, chơi game, tập tại nhà, chăm con, tiếp khách, sửa đồ, trang trí/mua nội thất, cho thuê phòng, bán/cho thuê nhà. Mỗi hành động có micro-choice: nấu món gì, dọn kỹ hay qua loa, tiếp khách nhiệt tình hay giữ riêng tư.
- **Storylet:** hàng xóm phàn nàn tiếng ồn, rò nước/hỏng điện, mất điện, khách không mời, con ốm đêm, kỷ niệm gia đình, phòng bừa khi stress cao, khung ảnh đổi theo chặng đời.
- **Khóa:** trẻ nhỏ cần người chăm sóc; sửa lớn/mua bán cần tuổi pháp lý/tiền/vay; dẫn NPC về nhà phụ thuộc quan hệ, độ sạch, riêng tư, gia đình đang ở cùng.

#### Nhà cha mẹ / họ hàng / bạn bè / người yêu (P0–P1)
- **Scene:** layout theo gia cảnh/quốc gia của chủ nhà; phòng khách, bếp, phòng riêng của NPC, ảnh gia đình, vật kỷ niệm.
- **NPC:** chủ nhà, người thân/bạn cùng nhà, thú cưng.
- **Hành động:** thăm hỏi, ăn cơm, tặng quà, vay/cho tiền, xin ở nhờ, ngủ lại (người lớn đồng thuận nếu là người yêu), giúp việc nhà, hòa giải mâu thuẫn, dự sinh nhật/giỗ.
- **Khóa:** cần quan hệ/lời mời; đến khuya không hẹn giảm thiện cảm; trẻ em cần người giám hộ đồng ý ngủ lại.

### 3.2. Học tập

#### Nhà trẻ / mẫu giáo (P0–P1)
- **Scene:** lớp màu sắc, góc đồ chơi, sân chơi, giường ngủ trưa, tủ đồ cá nhân, bảng tên trẻ.
- **NPC:** cô giáo, bảo mẫu, bạn cùng lớp đúng tuổi, phụ huynh đưa đón.
- **Hành động:** chơi cùng bạn, học hát/vẽ, ăn/ngủ trưa, khóc nhớ nhà, được cô khen/nhắc, kết bạn đầu đời. Người chơi lớn tuổi có thể đưa con đi học, họp phụ huynh, đóng học phí.
- **Khóa:** chỉ trẻ đúng độ tuổi ghi danh; phụ huynh/người giám hộ làm thủ tục, học phí theo trường công/tư.

#### Tiểu học / THCS / THPT (P0)
- **Scene:** cổng trường, sân chào cờ/thể dục, lớp học bàn ghế/bảng, thư viện, căn tin, phòng thí nghiệm/tin học, nhà vệ sinh, phòng giáo viên, bảng thông báo/điểm.
- **NPC:** giáo viên chủ nhiệm/bộ môn, bạn cùng lớp, bạn thân, đối thủ học tập, crush tuổi học trò (chỉ lãng mạn nhẹ đúng tuổi, không 18+), bảo vệ, cô căn tin.
- **Hành động:** học bài, giơ tay phát biểu, làm bài kiểm tra/thi, chép bài hay tự làm, tham gia câu lạc bộ/thể thao/văn nghệ, ăn căn tin, bị bắt nạt/bảo vệ bạn, yêu sớm, trốn học, thi học bổng, chọn ban/ngành, tốt nghiệp.
- **Câu hỏi mẫu:** “Bạn thân rủ trốn tiết đi chơi net trước ngày thi” → đi theo / rủ học nhóm / báo giáo viên / giả ốm; hệ quả điểm, quan hệ, kỷ luật, ký ức.
- **Khóa:** ghi danh theo tuổi/học bạ/khu vực/học phí; trường tư/quốc tế cần tiền/thi đầu vào; lao động bán thời gian chỉ khi đủ tuổi luật quốc gia.

#### Đại học / cao đẳng / học nghề (P0)
- **Scene:** giảng đường, thư viện lớn, phòng lab/xưởng thực hành, ký túc xá, căn tin, sân thể thao, văn phòng khoa, bảng việc làm thêm/học bổng.
- **NPC:** giảng viên, cố vấn học tập, bạn cùng lớp/phòng, đàn anh/chị, nhà tuyển dụng thực tập, người yêu đại học.
- **Hành động:** chọn ngành, đăng ký môn, học nhóm, làm đồ án, thi lại, thực tập, việc làm thêm, câu lạc bộ, khởi nghiệp sinh viên, vay học phí, học bổng, tốt nghiệp/đình chỉ.
- **Khóa:** bằng THPT/thi đầu vào/học phí/visa du học; ngành y/luật/kỹ thuật có điều kiện điểm/chứng chỉ hành nghề sau tốt nghiệp.

#### Thư viện / trung tâm ngoại ngữ – kỹ năng (P0–P1)
- **Scene:** kệ sách, bàn đọc, máy tính tra cứu, phòng học nhóm, lớp ngoại ngữ/nhạc/võ/lập trình/thanh nhạc.
- **NPC:** thủ thư, giáo viên kỹ năng, học viên, bạn học.
- **Hành động:** đọc sách tăng trí tuệ, mượn/trả sách, học ngoại ngữ/chứng chỉ, luyện thanh nhạc/võ/nhảy, thi chứng chỉ, dạy kèm kiếm tiền.
- **Khóa:** thẻ thư viện/phí khóa học; chứng chỉ nghề cần tuổi/học vấn tối thiểu.

### 3.3. Công việc

#### Công ty / văn phòng (P0)
- **Scene:** lễ tân, open space bàn làm việc/màn hình, phòng họp, pantry, phòng sếp, bảng KPI, thang máy, bãi xe; logo/tên công ty hư cấu.
- **NPC:** sếp trực tiếp, đồng nghiệp cùng phòng, HR, khách hàng, nhân viên cấp dưới, bảo vệ/lễ tân; danh sách nhân viên theo phòng ban/level/vị trí.
- **Hành động:** apply/phỏng vấn nhiều câu, onboarding, làm nhiệm vụ KPI, họp, tăng ca, xin nghỉ, thương lượng lương, học training, mentoring, networking, xung đột đồng nghiệp, đánh giá/thăng chức/PIP/sa thải.
- **Khóa:** bằng cấp/chứng chỉ/kinh nghiệm/portfolio/phỏng vấn đạt; khu vực nhân viên chỉ khi đã nhận việc; trẻ chưa đủ tuổi lao động bị khóa kèm giải thích.

#### Coworking / freelance hub / chợ lao động (P1)
- **Scene:** bàn chung, phòng họp thuê giờ, bảng tin việc, quán cà phê trong khu, máy in.
- **NPC:** freelancer, startup founder, khách hàng, shipper/tài xế chờ đơn.
- **Hành động:** thuê chỗ, nhận job, thương lượng giá, làm việc tập trung, networking, tìm cộng sự, nhận đơn shipper/livestream bán hàng.
- **Khóa:** phí thuê/thiết bị; nghề lái xe/shipper cần bằng lái/phương tiện/đủ tuổi.

#### Nhà máy / khu công nghiệp / xưởng (P1–P2)
- **Scene:** dây chuyền, máy móc có thông số, kho, phòng an toàn lao động, nhà ăn công nhân, ký túc xá.
- **NPC:** quản đốc, công nhân, kỹ sư, thanh tra an toàn.
- **Hành động:** ca làm, tăng ca, học vận hành máy, báo sự cố, đình công/thương lượng, tai nạn lao động và phòng ngừa.
- **Khóa:** tuổi lao động, sức khỏe, chứng chỉ an toàn; nghề nguy hiểm khóa trẻ em và có cảnh báo rủi ro.

#### Studio / phim trường / sân khấu (P1)
- **Scene:** trường quay, đèn/máy quay, phòng hóa trang, sân khấu, khán giả, poster phim/show hư cấu.
- **NPC:** đạo diễn, bạn diễn, ca sĩ, quản lý, fan, nhà báo.
- **Hành động:** casting phim A/B/C, tập thoại/thanh nhạc/võ, quay/ biểu diễn, phỏng vấn truyền thông, scandal, giải thưởng, ký hợp đồng.
- **Khóa:** casting đạt, hợp đồng, tuổi lao động biểu diễn theo luật; nội dung người lớn chỉ người lớn đồng thuận/opt-in.

### 3.4. Đời sống cộng đồng

#### Công viên / quảng trường / bờ hồ (P0)
- **Scene:** cây xanh, ghế đá, đường chạy, sân chơi trẻ em, hồ, tượng đài, xe bán đồ ăn, người tập thể dục/dắt chó.
- **NPC:** hàng xóm, người chạy bộ, gia đình picnic, nghệ sĩ đường phố, người bán hàng rong, bạn hẹn hò.
- **Hành động:** đi dạo, chạy bộ, picnic, hẹn hò, chơi với con/thú cưng, biểu diễn kiếm tiền, dọn rác tình nguyện, gặp người mới random theo nơi sống.
- **Khóa:** miễn phí; ban đêm an toàn thấp hơn ở khu vắng; trẻ nhỏ cần người lớn đi cùng khi xa nhà.

#### Cafe / trà sữa / tiệm bánh (P0)
- **Scene:** quầy pha chế, menu giá, bàn ghế, wifi, góc sống ảo, máy pha cà phê, bánh trưng bày.
- **NPC:** barista, khách quen, bạn hẹn, người làm việc laptop, người lạ làm quen.
- **Hành động:** gọi món, làm việc/học, hẹn hò, gặp gỡ random, xin việc part-time, mở quán/cloud kitchen sau này.
- **Khóa:** tiền mua món; rượu chỉ nơi có phép + đủ tuổi.

#### Nhà hàng / quán ăn / bar – club (P0–P1)
- **Scene:** bàn ăn, bếp mở, menu, sân khấu nhỏ; bar/club có quầy rượu, DJ, sàn nhảy, bảo vệ kiểm tra tuổi.
- **NPC:** phục vụ, đầu bếp, bạn ăn cùng, người yêu, khách say, DJ/bảo vệ.
- **Hành động:** ăn tối, tiệc sinh nhật, cầu hôn tại nhà hàng, networking, nhảy, làm quen, uống rượu có lựa chọn an toàn, gọi xe về.
- **Khóa:** bar/club/rượu theo tuổi luật quốc gia; say xỉn tăng rủi ro tai nạn/xung đột, có lựa chọn dừng/gọi người thân.

#### Chợ / siêu thị / trung tâm thương mại (P0)
- **Scene:** chợ sạp rau/thịt/hải sản/quần áo, cân, bảng giá, mặc cả; siêu thị kệ hàng/xe đẩy/quầy thanh toán; mall nhiều tầng, thang cuốn, food court, rạp phim, cửa hàng thương hiệu hư cấu.
- **NPC:** tiểu thương, nhân viên bán hàng, bảo vệ, khách mua sắm, người yêu/bạn đi shopping, kẻ móc túi ở nơi đông.
- **Hành động:** mua thực phẩm/đồ dùng/quà, mặc cả, so giá, shopping cùng NPC tăng quan hệ, mua nhẫn/thời trang/trang sức, ăn food court, xem phim, bị lừa giá/chất lượng.
- **Khóa:** tiền; hàng cấm/rượu/thuốc theo tuổi/luật; mall đóng cửa ban đêm.

#### Salon tóc / spa / barber / xăm (P1)
- **Scene:** ghế cắt, gương, bảng kiểu tóc/màu, giường spa, dụng cụ vô trùng, mẫu hình xăm.
- **NPC:** thợ tóc, chuyên viên spa, thợ xăm, khách chờ.
- **Hành động:** cắt/nhuộm tóc đổi ngoại hình, chăm sóc da/massage thư giãn, xăm hình có hệ quả nghề nghiệp/gia đình, học nghề làm đẹp.
- **Khóa:** tiền; xăm theo tuổi luật quốc gia + đồng thuận, cảnh báo vệ sinh/dị ứng.

#### Nơi thờ tự / nghĩa trang / nhà tang lễ (P1)
- **Scene:** chùa/nhà thờ/đền/thánh đường theo quốc gia, sân lễ, bàn thờ, nghĩa trang bia mộ/cây xanh, nhà tang lễ vòng hoa/ảnh người mất.
- **NPC:** sư/thầy/mục sư/imam, người đi lễ, họ hàng dự giỗ/tang lễ, quản trang.
- **Hành động:** cầu nguyện/thiền, quyên góp, lễ cưới/tang lễ/giỗ, thăm mộ, tưởng niệm NPC đã mất, tìm bình yên giảm stress, xung đột niềm tin gia đình.
- **Khóa:** trang phục/quy tắc nơi linh thiêng theo văn hóa; không biến tôn giáo thành buff máy móc, hệ quả chủ yếu tinh thần/quan hệ/cộng đồng.

### 3.5. Sức khỏe và thể thao

#### Phòng gym / trung tâm fitness (P0)
- **Scene:** sàn cao su, gương lớn, rack squat, ghế bench, dàn dumbbell ghi kg, barbell/đĩa tạ, cable/lat pulldown/leg press, treadmill/elliptical có màn hình, thảm yoga, locker, bảng lịch lớp, poster.
- **NPC:** huấn luyện viên, người tập quen, bạn tập, người yêu tiềm năng, nhân viên lễ tân.
- **Hành động:** bấm từng máy chọn nhóm cơ/mức tạ/hiệp/reps/calo/nguy cơ chấn thương, lớp yoga/cardio, thuê PT, mua gói thành viên, thi thể hình, quay content fitness.
- **Khóa:** phí thành viên/tuổi tối thiểu; bệnh/tim mạch/chấn thương cảnh báo cường độ.

#### Sân bóng đá / bóng rổ / tennis / cầu lông / hồ bơi / sân vận động (P1–P2)
- **Scene:** mặt sân/vạch kẻ, khán đài, phòng thay đồ, bảng điểm, hồ bơi làn bơi/ghế cứu hộ.
- **NPC:** đồng đội, huấn luyện viên, đối thủ, trọng tài, khán giả, cứu hộ.
- **Hành động:** tập luyện, thi đấu giải phong trào/chuyên nghiệp, bơi thư giãn, học bơi cho con, chấn thương, chuyển nhượng/sự nghiệp vận động viên.
- **Khóa:** phí thuê sân/vé; thi chuyên nghiệp cần kỹ năng/thể lực/độ tuổi; bơi trẻ em cần giám sát.

#### Bệnh viện / phòng khám / trạm y tế (P0)
- **Scene:** quầy tiếp nhận, phòng chờ, phòng khám, giường bệnh, máy đo huyết áp/X-quang/xét nghiệm, nhà thuốc bệnh viện, xe cấp cứu, khoa sản/nhi/cấp cứu.
- **NPC:** bác sĩ, y tá, điều dưỡng, bệnh nhân, người thân đi cùng, nhân viên bảo hiểm.
- **Hành động:** khám tổng quát, khám bệnh cụ thể, xét nghiệm, phẫu thuật, cấp cứu, khám thai/sinh con, tiêm chủng, trị liệu tâm lý, mua bảo hiểm y tế, thăm người bệnh.
- **Câu hỏi mẫu:** bác sĩ hỏi triệu chứng/lối sống → trả lời thật / giấu thói quen xấu / xin ý kiến thứ hai / chọn điều trị đắt–rẻ; hệ quả chẩn đoán, chi phí, hồi phục/di chứng.
- **Khóa:** tiền/bảo hiểm; cấp cứu luôn tiếp nhận nhưng hóa đơn/nợ sau; phẫu thuật cần đồng thuận/người giám hộ với trẻ em.

#### Nhà thuốc / trung tâm thư giãn – trị liệu (P0–P1)
- **Scene:** kệ thuốc có nhãn, quầy dược sĩ, phòng massage/trị liệu, trà thảo mộc, khu thiền.
- **NPC:** dược sĩ, chuyên viên trị liệu, khách mua thuốc.
- **Hành động:** mua thuốc theo đơn/không kê đơn, hỏi tư vấn, massage/thiền/yoga hồi phục stress, cai nghiện/hỗ trợ tâm lý.
- **Khóa:** thuốc kê đơn cần đơn bác sĩ; thuốc nguy hiểm/rượu/thuốc lá theo tuổi/luật, không hướng dẫn lạm dụng.

### 3.6. Mua sắm chuyên sâu và dịch vụ

#### Cửa hàng điện máy / điện thoại / máy tính (P0)
- **Scene:** kệ laptop/PC/điện thoại/máy ảnh/TV, bàn trải nghiệm, bảng thông số CPU/GPU/RAM/SSD/màn hình/pin, quầy trả góp/bảo hành.
- **NPC:** nhân viên tư vấn, kỹ thuật viên, khách so máy.
- **Hành động:** xem model 3D xoay/zoom, so thông số, dùng thử, mua/trả góp, nâng cấp RAM/SSD, sửa chữa, bán máy cũ, tặng người thân/bạn.
- **Khóa:** tiền/tín dụng trả góp; trẻ em mua đồ đắt cần người giám hộ.

#### Thời trang / trang sức / đồng hồ / quà tặng (P0–P1)
- **Scene:** ma-nơ-canh, phòng thử đồ, tủ kính nhẫn/đồng hồ, quầy gói quà.
- **NPC:** nhân viên bán hàng, người yêu/bạn đi cùng, thợ kim hoàn.
- **Hành động:** thử đồ đổi phong cách, mua quà sinh nhật, mua nhẫn cầu hôn/cưới, định giá/bán trang sức, tặng bạn bè/người thân tăng quan hệ.
- **Khóa:** tiền; hàng xa xỉ có khấu hao/bảo hiểm/chứng nhận.

#### Showroom xe máy / ô tô / xe đạp điện (P0)
- **Scene:** xe trưng bày model cụ thể, bảng thông số động cơ/pin/mã lực/an toàn, khu lái thử, quầy vay/trả góp/bảo hiểm/đăng ký biển số.
- **NPC:** nhân viên bán xe, kỹ thuật viên, khách lái thử.
- **Hành động:** xem xe 3D, lái thử, mua/trả góp, đăng ký biển số, bảo hiểm, độ xe, bán/tặng xe, thuê xe du lịch.
- **Khóa:** bằng lái theo loại xe/tuổi/quốc gia, tiền/vay xét duyệt; chưa đủ tuổi chỉ xem/đi cùng người lớn.

#### Garage / tiệm sửa xe – sửa đồ (P0)
- **Scene:** cầu nâng, hộp dụng cụ, lốp/dầu nhớt/phụ tùng có giá, xe đang sửa, bảng công thợ.
- **NPC:** thợ sửa, chủ garage, khách chờ.
- **Hành động:** bảo dưỡng, sửa hỏng, đăng kiểm, độ xe, học nghề cơ khí, mở garage riêng, tranh chấp chất lượng sửa.
- **Khóa:** tiền; xe không giấy tờ/bảo hiểm có rủi ro pháp lý.

#### Ngân hàng / bưu điện / thú y – pet shop (P0–P1)
- **Scene:** quầy giao dịch, máy ATM, phòng tư vấn vay; bưu điện quầy gửi hàng/hộp thư; thú y bàn khám, lồng thú cưng, kệ thức ăn/đồ chơi.
- **NPC:** giao dịch viên, chuyên viên tín dụng, nhân viên bưu điện, bác sĩ thú y, khách nuôi pet.
- **Hành động:** mở tài khoản, gửi/rút, vay mua nhà/xe/kinh doanh, thẻ tín dụng/điểm tín dụng, gửi quà/hàng, khám/tiêm phòng/mua thú cưng, nhận nuôi.
- **Khóa:** tuổi mở tài khoản/vay theo quốc gia, CCCD/passport, thu nhập/lịch sử tín dụng; trẻ em tài khoản giám hộ.

### 3.7. Di chuyển và lưu trú

#### Sân bay (P0)
- **Scene:** sảnh check-in, bảng chuyến bay, quầy hãng hư cấu, an ninh, cửa boarding, máy bay qua kính, khu duty-free, bãi taxi.
- **NPC:** nhân viên check-in/an ninh, phi hành đoàn, hành khách, người thân tiễn/đón.
- **Hành động:** mua vé, check-in nhận boarding pass, ký gửi hành lý, qua an ninh/hải quan, chờ/trễ/hủy chuyến, mua duty-free, đón người thân.
- **Khóa:** quốc tế cần passport còn hạn + visa đúng mục đích; nội địa không cần passport; trẻ em cần người giám hộ/giấy tờ đi cùng.

#### Ga tàu / bến xe / cảng / trạm metro-bus (P0–P1)
- **Scene:** bảng lịch trình, quầy vé, sân ga/bến đỗ, tàu/xe khách, hàng quán, người bán vé rong.
- **NPC:** nhân viên ga, tài xế/lơ xe, hành khách, người thân tiễn.
- **Hành động:** mua vé tàu/xe/metro, chọn ghế/giường, đổi/hủy vé, sự kiện trên đường, gặp người lạ, mất đồ/móc túi nơi đông.
- **Khóa:** tiền/vé; tuyến quốc tế cần giấy tờ biên giới; đi đêm an toàn thấp hơn.

#### Khách sạn / homestay / khu nghỉ dưỡng (P0–P2)
- **Scene:** lễ tân, phòng ngủ/tắm, buffet, hồ bơi, phòng gym khách sạn, view thành phố/biển.
- **NPC:** lễ tân, buồng phòng, khách du lịch, người yêu/bạn đi cùng, hướng dẫn viên.
- **Hành động:** đặt phòng, nhận/trả phòng, nghỉ dưỡng, trăng mật, công tác, tiệc hồ bơi, khiếu nại dịch vụ, làm việc khách sạn.
- **Khóa:** tiền/CCCD/passport nhận phòng, tuổi thuê phòng theo luật; nội dung thân mật chỉ người lớn đồng thuận/fade-to-black.

#### Biển / núi / cắm trại / khu du lịch ngoại ô (P1)
- **Scene:** bãi cát/sóng/dù, đường mòn núi, lều/lửa trại, thác/hồ, bảng cảnh báo an toàn, quầy thuê đồ.
- **NPC:** bạn đồng hành, hướng dẫn viên, cứu hộ, du khách, người bán hải sản/đồ lưu niệm.
- **Hành động:** bơi, leo núi, cắm trại, câu cá, chụp ảnh, picnic gia đình, lạc đường/thời tiết xấu, dọn rác bảo vệ môi trường.
- **Khóa:** vé/thuê đồ, sức khỏe/thời tiết; hoạt động nguy hiểm cần hướng dẫn/bảo hiểm/đủ tuổi.

### 3.8. Giải trí, casino và đua

#### Rạp phim / nhà hát / bảo tàng / karaoke / arcade (P1–P2)
- **Scene:** sảnh vé/bắp nước, phòng chiếu ghế đỏ; sân khấu nhà hát; hiện vật bảo tàng; phòng karaoke màn hình/micro; máy arcade/gắp thú/đua xe mô phỏng.
- **NPC:** nhân viên vé, bạn hẹn, nghệ sĩ, khách tham quan, đối thủ game.
- **Hành động:** xem phim/kịch, hẹn hò, học lịch sử/văn hóa, hát karaoke, chơi mini-game thắng quà, thi đấu esports/arcade.
- **Khóa:** vé; phim/nội dung theo độ tuổi phân loại; arcade cược tiền thật chuyển sang luật cờ bạc.

#### Bar / club / lễ hội / chợ đêm (P1)
- **Scene:** quầy bar, DJ/sân khấu, đèn màu, gian hàng chợ đêm, sân khấu lễ hội, đám đông theo mùa.
- **NPC:** bartender, DJ, bạn bè, người lạ làm quen, bảo vệ, tiểu thương.
- **Hành động:** nhảy, uống có kiểm soát, làm quen/hẹn hò người lớn, biểu diễn, bán hàng lễ hội, xung đột đám đông, gọi xe an toàn về nhà.
- **Khóa:** tuổi rượu/club theo quốc gia, kiểm tra giấy tờ; say/nghiện/xung đột có hệ quả sức khỏe/pháp lý/quan hệ.

#### Casino / sòng bài (P1)
- **Scene:** bàn poker/blackjack/roulette/máy slot hư cấu, quầy đổi chip, camera an ninh, khu VIP, bảng giới hạn cược/cảnh báo nghiện.
- **NPC:** dealer, người chơi khác, bảo vệ, nhân viên VIP, kẻ cho vay nặng lãi (biến cố cảnh báo).
- **Hành động:** đặt cược giới hạn theo tài sản, chơi bài mini-game, tự khóa/giới hạn cược, bị cấm vào nếu gian lận, thắng/thua ảnh hưởng tiền/stress/quan hệ.
- **Khóa:** tuổi cờ bạc + hợp pháp quốc gia + opt-in; quốc gia cấm thì địa điểm không xuất hiện hoặc chỉ là biến cố phi pháp có rủi ro pháp lý, không hướng dẫn phạm pháp.

#### Trường đua xe / trường đua ngựa (P1)
- **Scene:** đường đua/khán đài, pit xe đua/mã lực/thông số, chuồng ngựa, bảng tỷ lệ cược, phòng y tế.
- **NPC:** tay đua, kỹ thuật viên, nài ngựa, huấn luyện viên, khán giả cá cược.
- **Hành động:** xem đua, cược hợp pháp giới hạn, tập lái đua, thi đấu nghiệp dư/chuyên nghiệp, chăm ngựa/học cưỡi, tai nạn và bảo hiểm.
- **Khóa:** cược theo tuổi/luật; lái đua cần bằng/chứng chỉ/bảo hiểm/sức khỏe; ngựa cần chăm sóc phúc lợi động vật.

### 3.9. Cơ quan, pháp lý và mặt tối

#### Cơ quan hành chính / trung tâm việc làm – bảo hiểm xã hội (P0–P1)
- **Scene:** quầy lấy số, bàn hồ sơ, bảng thủ tục/phí/thời gian, phòng chờ, máy photocopy.
- **NPC:** cán bộ tiếp nhận, người dân làm giấy tờ, tư vấn viên việc làm.
- **Hành động:** khai sinh, CCCD/ID, passport/visa, đăng ký kết hôn/khai tử, giấy phép kinh doanh/lái xe, trợ cấp thất nghiệp/bảo hiểm, tìm việc/học nghề.
- **Khóa:** tuổi/giấy tờ nền tảng theo quốc gia; sơ sinh chỉ hồ sơ bệnh viện/khai sinh do giám hộ làm, chưa có giấy tờ cá nhân.

#### Đồn cảnh sát / cứu hỏa / tòa án (P1)
- **Scene:** bàn trực ban, phòng lấy lời khai, xe cứu hỏa; tòa án phòng xử, ghế thẩm phán/luật sư, hành lang chờ.
- **NPC:** cảnh sát, lính cứu hỏa, thẩm phán, luật sư, nhân chứng, người thân.
- **Hành động:** báo mất đồ/tố giác, nộp phạt, làm nhân chứng, kiện/ly hôn/tranh chấp tài sản/quyền nuôi con, xin lệnh bảo vệ, cứu hỏa/cháy nhà.
- **Khóa:** giấy tờ tùy thân, phí luật sư; trẻ em có người giám hộ/luật sư bảo vệ.

#### Trại giam / trại cải tạo (P1)
- **Scene:** cổng kiểm soát, buồng giam, sân tập, nhà ăn, lớp học nghề, phòng thăm gặp, thư viện.
- **NPC:** quản giáo, bạn tù, giáo viên nghề, người thân thăm, luật sư.
- **Hành động:** chấp hành án, lao động cải tạo, học nghề/chữ, nhiệm vụ giảm án có trần, xung đột bạn tù, thăm gặp, chuẩn bị tái hòa nhập, mãn hạn/án tích ảnh hưởng việc làm.
- **Khóa:** chỉ vào qua bản án/biến cố pháp lý; thăm tù cần giấy tờ/lịch; nội dung bạo lực mức trừu tượng, không hướng dẫn phạm pháp.

### 3.10. Ngoài trời, sản xuất và chăm sóc

#### Nông trại / vườn / trang trại chăn nuôi (P1)
- **Scene:** ruộng/vườn cây, chuồng gà/bò, nhà kho, máy cày, giếng/tưới tiêu, chợ nông sản.
- **NPC:** nông dân, người làm thuê, thương lái, thú y, gia đình.
- **Hành động:** trồng/thu hoạch theo mùa, chăn nuôi, bán nông sản, học nông nghiệp, thiên tai/dịch bệnh cây trồng, mở trang trại du lịch.
- **Khóa:** đất/vốn/thuê đất, lao động theo tuổi; thuốc bảo vệ thực vật an toàn.

#### Nhà trẻ tư / trại dưỡng lão / trung tâm hỗ trợ (P1–P2)
- **Scene:** phòng sinh hoạt, giường nghỉ, vườn, phòng y tế, bảng lịch thăm.
- **NPC:** bảo mẫu, điều dưỡng, người cao tuổi, gia đình thăm, tình nguyện viên.
- **Hành động:** gửi con, thăm cha mẹ già, tình nguyện, làm việc chăm sóc, quyết định dưỡng lão cho người thân, chi phí/chất lượng chăm sóc.
- **Khóa:** phí/hồ sơ sức khỏe; quyết định thay người thân cần quan hệ/pháp lý.

#### Garage tại nhà / xưởng thủ công / kho (P1–P2)
- **Scene:** bàn thợ, dụng cụ, xe/máy đang độ, kệ vật liệu, sản phẩm thủ công.
- **NPC:** bạn thợ, khách đặt hàng, hàng xóm.
- **Hành động:** sửa/độ xe, làm đồ handmade bán online, học kỹ năng cứng, khởi nghiệp xưởng nhỏ, tai nạn dụng cụ.
- **Khóa:** nhà có garage/xưởng hoặc thuê mặt bằng; dụng cụ nguy hiểm cần kỹ năng/bảo hộ.


---

## 4. UX Khám phá và vào scene

### 4.1. Hub Khám phá (shell-first)

- [ ] Mở Khám phá: hiện ngay **Nhà của tôi** card lớn (ảnh nhà, địa chỉ/thành phố, thành viên đang ở nhà, độ sạch, hóa đơn sắp tới), ô tìm kiếm, chip nhóm, mục **Gần đây / Yêu thích / Đang mở cửa / Miễn phí / Gần tôi**.
- [ ] Card địa điểm: icon + ảnh/render, tên, nhóm, khoảng cách + thời gian di chuyển, chi phí vào cửa dự kiến, giờ mở/đóng, chất lượng, an toàn, badge khóa tuổi/giấy tờ/thành viên, NPC quen đang có mặt.
- [ ] Lọc/sắp xếp: gần nhất, rẻ nhất, chất lượng, đang mở, phù hợp tuổi, có NPC quen, có nhiệm vụ/storylet; tìm kiếm không dấu + alias (“bệnh viện”, “khám bệnh”, “gym”, “phòng tập”).
- [ ] Địa điểm phụ nằm trong nhóm/Option của Khám phá; không thêm tab chính mới cho từng nơi.
- [ ] Mobile: bottom sheet danh sách, card bấm tối thiểu ~44px, một lớp scroll chính, nút Sống tiếp không bị che; desktop: panel phải 320–380px + canvas diorama bên trái.

### 4.2. Màn hình scene địa điểm

- [ ] Header scene: tên nơi, thành phố, giờ địa phương, thời tiết, mật độ người, tiền/nhu cầu chính, nút quay lại/bản đồ.
- [ ] Canvas diorama: nhân vật chính + NPC theo vai trò, hotspot có nhãn khi hover/chạm, camera preset (toàn cảnh, cận NPC, cận vật phẩm), ánh sáng ngày/đêm.
- [ ] Panel hành động: nhóm **Làm ngay / Nói chuyện / Mua sắm – dịch vụ / Nhiệm vụ / Rời đi**; mỗi hành động hiện thời lượng, chi phí, rủi ro, điều kiện khóa.
- [ ] Bấm NPC mở hồ sơ rút gọn: avatar, tên, tuổi, vai trò, mood, quan hệ, hành động nói chuyện/tặng quà/lưu danh bạ/hẹn gặp.
- [ ] Loading scene có skeleton/progress + nút hủy/quay lại; WebGL yếu chuyển fallback 2.5D/ảnh + danh sách hotspot, gameplay không mất.
- [ ] Rời địa điểm tính thời gian di chuyển về nhà/nơi tiếp theo, trừ tiền vé/xăng, cập nhật nhu cầu và sự kiện trên đường nếu có.

### 4.3. Di chuyển giữa địa điểm

| Cách đi | Điều kiện | Hệ quả |
|---|---|---|
| Đi bộ/xe đạp | Gần, sức khỏe đủ, thời tiết ổn | Rẻ, tăng thể lực, mệt/ướt mưa |
| Xe máy/ô tô riêng | Có xe + bằng lái + nhiên liệu/bảo hiểm | Nhanh, chi phí xăng/gửi xe, rủi ro tai nạn |
| Taxi/xe công nghệ | Tiền, app điện thoại | Nhanh, đắt giờ cao điểm, tài xế NPC trò chuyện |
| Bus/metro/tàu | Vé, tuyến/giờ | Rẻ, đông giờ cao điểm, gặp người lạ |
| Tàu/xe khách liên tỉnh | Vé, giấy tờ nếu tuyến đặc biệt | Thời gian dài, sự kiện trên đường, jet lag nhẹ |
| Máy bay nội địa/quốc tế | Vé; quốc tế thêm passport/visa | Check-in, hành lý, trễ/hủy, jet lag, múi giờ |

- [ ] Trẻ nhỏ đi xa cần người giám hộ; sơ sinh chỉ đi cùng cha mẹ/người chăm sóc tới bệnh viện/nhà họ hàng/công viên gần.
- [ ] Độ khó cao: tắc đường, giá vé biến động, trễ hẹn ảnh hưởng KPI/quan hệ; luôn có lựa chọn đi sớm/đi muộn/hủy.

---

## 5. NPC tại địa điểm

### 5.1. Vai trò cố định và khách vãng lai

- [ ] Mỗi P0 location có tối thiểu **3 vai trò NPC cố định** (vd bệnh viện: bác sĩ, y tá, lễ tân) + pool khách vãng lai theo giờ/mùa.
- [ ] NPC cố định giữ lịch làm việc, ngày nghỉ, thăng chức/nghỉ việc/chuyển nơi; gặp lại nhận ra người chơi qua ký ức.
- [ ] Khách vãng lai random theo thành phố/quốc gia/địa điểm/giờ: công viên sáng nhiều người già/tập thể dục, club đêm người lớn trẻ, trường học đúng độ tuổi học sinh, sân bay nhiều du khách/nước ngoài hơn.
- [ ] Tỷ lệ bản địa mặc định cao khi sống tại Việt Nam (khu dân cư ~84–90% người đang sống tại VN); khu du lịch/sân bay/trường quốc tế tăng tỷ lệ nước ngoài/du khách.
- [ ] Ngoại hình/tên/ngôn ngữ/trang phục NPC phù hợp nguồn gốc + vai trò + thời tiết; avatar/model nhất quán qua chat, danh bạ, scene, gia phả, công ty.

### 5.2. Tương tác NPC tại chỗ

- [ ] Nói chuyện mở đối thoại nhiều lượt câu hỏi–đáp án; chủ đề theo địa điểm, nghề, mood, quan hệ, ký ức, thời tiết, tin tức, tiền/sức khỏe người chơi.
- [ ] Hành động xã giao: làm quen, xin số/lưu danh bạ, tặng quà, mời cafe/ăn, hẹn gặp lại, nhờ giúp, xin lỗi, tỏ tình khi phù hợp tuổi/quan hệ, chặn/báo cáo quấy rối.
- [ ] NPC chủ động bắt chuyện/nhắn tin sau khi gặp nếu có lý do; giới hạn inbox/giờ yên lặng, có từ chối/ghosting/đặt ranh giới.
- [ ] Chống farm: khen/tặng quà/nhắn lặp giảm hiệu quả, NPC nhận ra hành vi máy móc, cooldown theo NPC/chủ đề.

---

## 6. Storylet địa điểm theo 6 trụ cột

1. **Storylet theo trạng thái:** chỉ kích hoạt khi khớp tuổi, tiền, sức khỏe, nghề, quan hệ, địa điểm, giờ, mùa, lịch sử. Vd tiền thấp + ở chợ → mặc cả/gặp người quen cho vay; stress cao + ở công viên → gặp bạn cũ rủ đi dạo.
2. **NPC ký ức/callback:** nhân viên quen nhớ lần trước, giáo viên nhớ lỗi cũ, bác sĩ nhớ bệnh nền, bạn tù nhớ ân tình; lời hứa/nợ/ơn/xung đột quay lại đúng nơi.
3. **Đánh đổi không đáp án hoàn hảo:** tăng ca ở công ty được KPI nhưng mất hẹn gia đình; mua đồ rẻ ở chợ tiết kiệm nhưng rủi ro chất lượng; cược casino có thể thắng nhưng nghiện/nợ.
4. **Nhịp vi mô–chu kỳ–bước ngoặt:** vi mô (kẹt xe, mưa, gặp hàng xóm), chu kỳ (thi học kỳ, đánh giá KPI, khám định kỳ, lễ hội), bước ngoặt (tốt nghiệp, thăng chức, sinh con ở bệnh viện, bản án tòa, mãn hạn tù).
5. **Tương phản đời thường/kịch tính:** cafe yên bình, cơm nhà, công viên chiều làm phông nền; sau biến cố lớn Story Director ưu tiên khoảng lặng hồi phục, không dồn drama.
6. **Bản sắc/môi trường:** thói quen đi gym, học thư viện, la cà club, quyên góp nơi thờ tự tạo trait/danh tiếng/lời đồn; nhà/phòng/vật phẩm phản ánh lịch sử.

- [ ] Storylet có `once/cooldown_turns/variants/delayed_consequences/foreshadowing`: dấu hiệu nhỏ trước biến cố lớn, hệ quả trì hoãn nổ sau vài quý/năm.
- [ ] Mỗi P0 location tối thiểu **8 storylet** (3 vi mô, 3 chu kỳ, 2 bước ngoặt/đánh đổi); P1 tối thiểu 5; tổng mục tiêu đợt mở rộng ≥ **320 storylet địa điểm** có biến thể câu chữ.
- [ ] Stage Director dàn dựng từ metadata: camera, ánh sáng, biểu cảm, animation, vị trí NPC, thời gian; cảnh thân mật chỉ lãng mạn điện ảnh rồi fade-to-black.

---

## 7. Kinh tế, độ khó và chống farm tại địa điểm

- [ ] Giá vé/dịch vụ/hàng hóa theo quốc gia–thành phố–khu vực–chất lượng–độ khó; gia đình giàu hưởng trường/bệnh viện/gym tốt, nghèo phải chọn nơi rẻ/xa/chờ lâu, trung bình cân nhắc tiết kiệm/vay.
- [ ] Kiếm tiền tại địa điểm khó sát thực tế: lương part-time, bán hàng, biểu diễn, freelance, shipper, creator đều có chi phí, cạnh tranh, biến động, thuế/phí nền tảng; casino/đua/mặt tối không phải máy in tiền.
- [ ] Hành động lặp giảm hiệu quả: tập gym quá mức chấn thương, học thư viện cần nghỉ, tặng quà lặp giảm thiện cảm, cược lặp tăng nghiện/nợ.
- [ ] Hóa đơn/thành viên/học phí/viện phí/vay trả góp ghi ledger, nhắc hạn qua điện thoại, quá hạn có phí/ảnh hưởng tín dụng/quan hệ.
- [ ] UI hiện dòng tiền dự kiến trước hành động lớn và chênh lệch sau hành động; cảnh báo vàng/đỏ khi quỹ dự phòng thấp, nợ cao, burnout, sức khỏe kém.

---

## 8. Hiệu năng và asset

- [ ] Lazy-load scene/model/texture/NPC theo địa điểm; hủy tải khi rời cảnh; giải phóng geometry/material/texture khi đóng scene.
- [ ] Mobile giảm pixel ratio, tắt/giảm shadow, giới hạn fps khi scene tĩnh, ngừng render ngoài màn hình; model tĩnh chỉ render khi kéo/zoom/tương tác.
- [ ] LOD/instancing cho vật lặp (ghế, sách, dumbbell, cây, kệ hàng); nén mesh/texture nếu pipeline hỗ trợ, báo trung thực nếu chưa dùng Draco/KTX2 thật.
- [ ] Ảnh/icon có fallback khi lỗi tải; icon nhất quán một bộ, ảnh cover địa điểm rõ bản chất, không danh sách toàn chữ.
- [ ] Asset ngoài phải có license/attribution trong màn hình nguồn dữ liệu; không dùng logo/thương hiệu thật trên model nếu license không cho phép.

---

## 9. Ưu tiên triển khai

### Đợt 1 — Vòng đời cốt lõi chơi được (P0)
Nhà của tôi, nhà họ hàng/bạn, mẫu giáo–THPT, đại học/học nghề, công ty, công viên, cafe, nhà hàng, chợ, siêu thị, mall, gym, bệnh viện, phòng khám, nhà thuốc, ngân hàng, cơ quan hành chính, sân bay, ga/bến xe, khách sạn, điện máy, thời trang, showroom xe, garage, thư viện.
- Mỗi nơi: scene/hotspot/NPC vai trò/hành động Q&A/khóa tuổi–quốc gia/storylet tối thiểu.
- Nghiệm thu lái UI trọn luồng: sơ sinh ở nhà → mẫu giáo/tiểu học → THPT → đại học → công ty → chợ/mall mua đồ → gym → bệnh viện → ngân hàng → sân bay nội địa/quốc tế.

### Đợt 2 — BitLife mở rộng (P1)
Nhà trẻ, trung tâm kỹ năng, coworking, studio/phim trường, sân thể thao/hồ bơi, salon/spa, rạp phim/karaoke/arcade, bar/club, casino, đua xe/ngựa, cảnh sát/tòa án/tù cải tạo, nơi thờ tự, nghĩa trang, nông trại, biển/núi/cắm trại, thú y, bưu điện, trung tâm việc làm.
- Nghiệm thu: giải trí người lớn khóa tuổi, casino hợp pháp/cấm theo quốc gia, tù–cải tạo–tái hòa nhập, tang lễ/giỗ, thể thao thi đấu.

### Đợt 3 — Chiều sâu thành phố/quốc gia (P2)
Trường quốc tế, viện nghiên cứu, nhà máy/khu công nghiệp, cảng, sân vận động, bảo tàng/nhà hát, resort, dưỡng lão, hỗ trợ cai nghiện/tâm lý, xưởng thủ công, chợ đêm/lễ hội mùa, đấu giá, câu lạc bộ riêng.
- Nghiệm thu: instance khác nhau theo quy mô thành phố, sự kiện mùa/lễ hội, địa điểm hiếm chỉ ở đô thị lớn/du lịch.

---

## 10. Acceptance tests

### Hub, UX và hiệu năng
- [ ] **LOC-01:** Bấm Khám phá khi tải lạnh: shell + Nhà của tôi + tìm kiếm/nhóm hiện trước 3D, không timeout, không mount canvas mặc định.
- [ ] **LOC-02:** Nhà của tôi luôn ghim đầu; địa điểm còn lại trong nhóm/Option, menu chính không quá 6 mục.
- [ ] **LOC-03:** Tìm “phong tap”, “khám bệnh”, “san bay” không dấu ra đúng gym/bệnh viện/sân bay; lọc đang mở/miễn phí/gần tôi hoạt động.
- [ ] **LOC-04:** Card địa điểm hiện ảnh/icon, khoảng cách, thời gian, chi phí, giờ mở, chất lượng, an toàn, badge khóa.
- [ ] **LOC-05:** Mobile 390px: danh sách bottom sheet, vùng bấm ~44px, không tràn ngang/scroll lồng, nút Sống tiếp bấm được.
- [ ] **LOC-06:** Desktop landscape: canvas diorama + panel phải 320–380px, hotspot và danh sách hành động tương đương nhau.
- [ ] **LOC-07:** Rời scene rồi vào lại: model/NPC tải lại đúng, không rò bộ nhớ rõ rệt, trạng thái thành viên/lịch hẹn giữ nguyên.
- [ ] **LOC-08:** WebGL yếu/lỗi asset: fallback ảnh/2.5D + nút hành động vẫn chơi được, không trắng màn hình.

### Nhà ở
- [ ] **LOC-09:** Nhà của tôi xem được mặt tiền, dollhouse, floor plan, số tầng/phòng, nội thất bấm được từng phòng.
- [ ] **LOC-10:** Ngủ/nấu ăn/dọn phòng/chăm con/tiếp khách đổi nhu cầu, độ sạch, quan hệ và ghi timeline; phòng bừa ảnh hưởng thiện cảm NPC.
- [ ] **LOC-11:** Mua nội thất/smart item đặt vào phòng, hiệu ứng thụ động áp dụng mỗi quý; bán/tặng đồ cập nhật inventory/tiền.
- [ ] **LOC-12:** Nhà họ hàng/bạn cần quan hệ/lời mời; đến khuya không hẹn có hệ quả quan hệ.

### Học tập
- [ ] **LOC-13:** Mẫu giáo/tiểu học/THCS/THPT ghi danh đúng tuổi, scene lớp học/căn tin/sân trường, NPC giáo viên/bạn đúng tuổi.
- [ ] **LOC-14:** Hành động học/thi/câu lạc bộ/trốn học có câu hỏi–đáp án, đổi điểm/kỹ năng/kỷ luật/quan hệ và callback giáo viên.
- [ ] **LOC-15:** Đại học/học nghề chọn ngành, học phí/vay/học bổng, thực tập, tốt nghiệp mở điều kiện nghề/chứng chỉ.
- [ ] **LOC-16:** Thư viện/trung tâm kỹ năng học ngoại ngữ/thanh nhạc/võ/chứng chỉ, thi đạt/trượt có feedback.

### Công việc
- [ ] **LOC-17:** Công ty hiện phòng ban, danh sách nhân viên NPC theo level/vị trí, sếp/đồng nghiệp tương tác được.
- [ ] **LOC-18:** Apply thiếu bằng/chứng chỉ bị loại kèm gợi ý học; phỏng vấn nhiều câu đạt mới vào khu vực nhân viên.
- [ ] **LOC-19:** Nhiệm vụ KPI/training/đánh giá tại công ty ảnh hưởng thăng chức/tăng lương/PIP/sa thải.
- [ ] **LOC-20:** Studio/phim trường casting phim A/B/C, training diễn xuất/thanh nhạc, filmography/danh tiếng cập nhật.

### Đời sống và mua sắm
- [ ] **LOC-21:** Công viên/cafe/nhà hàng gặp NPC random chủ yếu địa phương, làm quen/lưu danh bạ/hẹn lại được.
- [ ] **LOC-22:** Chợ mặc cả, siêu thị so giá, mall shopping cùng NPC; mua quà/nhẫn/thời trang vào inventory, tặng được.
- [ ] **LOC-23:** Điện máy xem laptop model/thông số CPU/GPU/RAM/SSD/pin, mua/trả góp/nâng cấp/sửa/bán lại trọn luồng.
- [ ] **LOC-24:** Showroom xe xem thông số, lái thử, mua cần bằng lái/tiền/vay; garage bảo dưỡng/đăng kiểm/độ xe đổi tình trạng.
- [ ] **LOC-25:** Salon/spa đổi tóc/ngoại hình/thư giãn; xăm khóa tuổi và có hệ quả gia đình/nghề nghiệp.
- [ ] **LOC-26:** Nơi thờ tự/nghĩa trang dự lễ/giỗ/tang, thăm mộ NPC đã mất, giảm stress/tăng gắn kết cộng đồng.

### Sức khỏe và thể thao
- [ ] **LOC-27:** Gym bấm dumbbell/máy tập chọn kg/hiệp/reps, calo/chấn thương/thể lực đổi đúng; PT/lớp học hoạt động.
- [ ] **LOC-28:** Sân thể thao/hồ bơi tập/thi đấu, chấn thương, giải thưởng, sự nghiệp vận động viên mở theo kỹ năng.
- [ ] **LOC-29:** Bệnh viện khám/xét nghiệm/điều trị/cấp cứu/khám thai-sinh con trọn luồng, bác sĩ/y tá đối thoại Q&A, hóa đơn/bảo hiểm rõ.
- [ ] **LOC-30:** Nhà thuốc mua thuốc kê đơn cần đơn; thư giãn/trị liệu hồi stress có giới hạn, không chữa mọi bệnh.

### Di chuyển và lưu trú
- [ ] **LOC-31:** Sân bay quốc tế chưa passport/visa bị chặn kèm nút đăng ký; đủ giấy tờ check-in ra boarding pass và bay thành công.
- [ ] **LOC-32:** Đi nội địa tàu/xe/máy bay không cần passport; vé đổi/hủy, trễ chuyến, sự kiện trên đường hoạt động.
- [ ] **LOC-33:** Khách sạn đặt/nhận/trả phòng, chi phí/nhu cầu/quan hệ đổi; homestay/resort khác giá/chất lượng.
- [ ] **LOC-34:** Biển/núi/cắm trại theo thời tiết/mùa, hoạt động nguy hiểm cảnh báo và cần hướng dẫn/bảo hiểm.

### Giải trí, casino, đua
- [ ] **LOC-35:** Rạp phim/karaoke/arcade hẹn hò/bạn bè, mini-game thắng thua, phân loại tuổi nội dung đúng.
- [ ] **LOC-36:** Bar/club khóa tuổi rượu theo quốc gia, kiểm tra giấy tờ; say/xung đột/gọi xe an toàn có hệ quả.
- [ ] **LOC-37:** Casino chỉ hiện/mở khi hợp pháp + đủ tuổi + opt-in; giới hạn cược, tự khóa, thắng thua không thành máy in tiền.
- [ ] **LOC-38:** Đua xe/ngựa xem/cược hợp pháp/thi đấu; lái đua cần bằng/bảo hiểm, tai nạn có cấp cứu/di chứng.

### Cơ quan và pháp lý
- [ ] **LOC-39:** Cơ quan hành chính làm khai sinh/CCCD/passport/visa/kết hôn theo tuổi/quốc gia; sơ sinh không có giấy tờ cá nhân.
- [ ] **LOC-40:** Ngân hàng mở tài khoản/vay/thẻ tín dụng theo tuổi/giấy tờ/thu nhập; quá hạn nợ ảnh hưởng tín dụng.
- [ ] **LOC-41:** Cảnh sát/tòa án báo án, nộp phạt, ly hôn/tranh chấp/quyền nuôi con có luật sư/phí/hệ quả.
- [ ] **LOC-42:** Trại giam/cải tạo nhiệm vụ học nghề/lao động giảm án có trần, thăm gặp, mãn hạn tái hòa nhập khó xin việc.

### NPC, storylet và khóa tuổi/quốc gia
- [ ] **LOC-43:** Mỗi P0 location có ≥3 NPC vai trò cố định + khách vãng lai; avatar/model nhất quán chat/danh bạ/scene.
- [ ] **LOC-44:** Nói chuyện NPC tại 5 địa điểm khác nhau đều mở đối thoại nhiều lượt câu hỏi–đáp án, phản ứng theo tính cách/mood/ký ức.
- [ ] **LOC-45:** NPC quen tại địa điểm nhớ lần gặp trước, lời hứa/nợ/quà; callback xuất hiện đúng ngữ cảnh sau nhiều quý/năm.
- [ ] **LOC-46:** Sống tại Việt Nam: NPC công viên/cafe/chợ phần lớn người địa phương; sân bay/khu du lịch tỷ lệ nước ngoài cao hơn rõ.
- [ ] **LOC-47:** Nhân vật 0 tuổi chỉ ở nhà/bệnh viện/nhà họ hàng/công viên cùng giám hộ; không hiện nghề/casino/bar/dating như hành động khả dụng.
- [ ] **LOC-48:** Trẻ em/thiếu niên bị khóa rượu/casino/creator 18+/nghề nguy hiểm kèm tuổi yêu cầu và ngày đủ điều kiện.
- [ ] **LOC-49:** Đổi quốc gia: luật casino/rượu/lái xe/lao động, giá, kiến trúc/biển hiệu, NPC địa phương đổi theo nước mới.
- [ ] **LOC-50:** Storylet địa điểm cân bằng vi mô/chu kỳ/bước ngoặt; sau biến cố lớn có khoảng lặng đời thường, không spam drama.

### Kinh tế, save và tích hợp
- [ ] **LOC-51:** Giá địa điểm theo thành phố/tầng lớp/độ khó; nghèo khó tiếp cận dịch vụ tốt, giàu hưởng chất lượng cao, trung bình phải cân nhắc.
- [ ] **LOC-52:** Hành động kiếm tiền tại địa điểm có chi phí/cạnh tranh/biến động; farm lặp giảm hiệu quả, mô phỏng seed không giàu vô lý.
- [ ] **LOC-53:** Mua bán/tặng tài sản tại cửa hàng cập nhật tiền/inventory/quan hệ/timeline; bán lại khấu hao đúng tình trạng.
- [ ] **LOC-54:** Save/reload/revert/nhánh timeline giữ instance, thành viên, lịch hẹn, NPC quen, tiến độ học/điều trị/cải tạo.
- [ ] **LOC-55:** Chuyển thành phố/quốc gia sinh instance mới, địa điểm cũ còn trong lịch sử và quay lại du lịch được.
- [ ] **LOC-56:** Giờ mở cửa/ngày lễ/thời tiết/mùa đổi hành động khả dụng; ngoài giờ hiện lựa chọn thay thế/hẹn lại.
- [ ] **LOC-57:** Điện thoại nhận thông báo lịch hẹn/hóa đơn/kết quả khám/thi/phỏng vấn từ địa điểm, bấm mở đúng nơi/liên hệ.
- [ ] **LOC-58:** Timeline/Life Recap ghi mốc địa điểm quan trọng kèm ảnh/avatar NPC, lựa chọn và hệ quả.
- [ ] **LOC-59:** Kiểm chứng 3 đời mẫu (nghèo/trung bình/giàu) qua học–làm–mua–khám–di chuyển: cơ hội/chi phí khác nhau rõ nhưng đều có đường tiến.
- [ ] **LOC-60:** Báo cáo builder liệt kê từng địa điểm P0/P1/P2: scene thật hay card, số hotspot/NPC/hành động/storylet, bằng chứng lái UI và giới hạn còn lại; không tuyên bố đủ nếu chỉ có danh sách tên.
