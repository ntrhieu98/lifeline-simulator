# Một Đời · Lifeline — Trang phục & hình nhân vật theo event/bối cảnh

> Trạng thái: đặc tả triển khai, chưa phải bằng chứng đã tích hợp vào artifact.  
> Phạm vi: nhân vật chính, NPC, gia đình/gia phả, Quan hệ/hẹn hò, Shopping/tủ đồ, live-action scene, điện thoại/mạng xã hội và asset pack cộng đồng.  
> Chuẩn hình ảnh: 2D painted semi-realistic, đẹp/sắc nét/cute/xinh/có nét; không dùng flat-vector, avatar B/C, procedural hoặc fashion SVG làm mặt/hình chính. 3D vẫn disable cứng.

## 1. Mục tiêu

Nhân vật không mặc một bộ đồ duy nhất ở mọi nơi. Khi vào event hoặc địa điểm, game phải chọn hình/trang phục phù hợp với:

- Hoạt động: biển/hồ bơi, chùa/nhà thờ/nơi thờ tự, red carpet, tiệc cưới, hẹn hò, công sở, gym, du lịch, cruise, casino, bar/club đêm, bệnh viện, trường học, thể thao, ở nhà, tang lễ, tòa án, lễ hội, concert, nhà hàng sang, cafe/dạo phố.
- Mùa, thời tiết, nhiệt độ, mưa/nắng/gió/tuyết, trong nhà/ngoài trời, ban ngày/buổi tối.
- Quốc gia, thành phố, văn hóa địa phương, tôn giáo của nhân vật và quy định của địa điểm.
- Tuổi, giới, cơ thể, nghề nghiệp, vai trò trong event, tầng lớp/thu nhập, ngân sách.
- Tính cách, mood, mục tiêu xã hội, mức thân mật và ranh giới cá nhân.
- Tủ đồ hiện có, đồ đang giặt/hỏng, đồ thuê/mượn, quà tặng và lịch sử mặc.

Kết quả mong muốn:

1. Nhìn screenshot là nhận ra ngay bối cảnh qua trang phục, phụ kiện, tóc/makeup, pose và background.
2. Cùng một người vẫn giữ đúng mặt, gene, màu da, tóc nền, dáng người và identity ở mọi outfit.
3. Mặc đúng bối cảnh tạo cảm giác nhập vai và phản ứng xã hội hợp lý; mặc sai có hệ quả nhưng không trừng phạt vô lý.
4. Người lớn 18+ có thêm phong cách gợi cảm/quyến rũ đa dạng theo cá tính và bối cảnh; trẻ em/thiếu niên luôn đúng tuổi, kín đáo, không sexualize dưới mọi hình thức.
5. Outfit là gameplay thật: mua sắm, phối đồ, thuê/mượn, giặt/sửa, tặng quà, dress code, ảnh chụp và ký ức NPC — không chỉ đổi ảnh trang trí.

## 2. Nguyên tắc không thương lượng

### 2.1. Tuổi và an toàn

- `sensuality` chỉ tồn tại với nhân vật từ 18 tuổi trở lên. Dưới 18 tuổi, trường này bị khóa ở `0`, không hiển thị trong UI và không tham gia scoring.
- Trẻ em/thiếu niên chỉ dùng outfit đúng tuổi: đồ bơi thể thao/che chắn phù hợp, đồng phục, đồ thường ngày, lễ phục trẻ em/thiếu niên kín đáo.
- Không outfit, pose, camera, caption, thoại hay phản ứng NPC nào được gợi dục với nhân vật dưới 18 tuổi.
- Nhân vật đủ 18 tuổi nhưng asset/identity gốc thuộc dải tuổi vị thành niên vẫn không được dùng cho outfit gợi cảm; phải chuyển sang identity/biến thể trưởng thành cùng gene.
- Outfit gợi cảm không đồng nghĩa đồng thuận, không tự tăng quyền chạm/hôn/have sex và không làm NPC mất quyền từ chối/đặt ranh giới.
- Không explicit/nude làm hình chính. Phong cách người lớn dừng ở glamour, cocktail, dạ hội, đồ bơi, resort, night-out, boudoir-inspired kín đáo trong bối cảnh riêng tư phù hợp; cảnh thân mật vẫn fade-to-black.

### 2.2. Tôn giáo và văn hóa

- Chùa, nhà thờ, đền, thánh đường, nhà thờ Hồi giáo, synagogue và nơi thờ tự khác mặc định ưu tiên lịch sự, kín đáo, sạch sẽ, không phô trương.
- Quy định cụ thể của địa điểm thắng sở thích cá nhân: che vai/đầu gối, bỏ mũ, khăn trùm đầu cho khách, tháo giày hoặc trang phục nghi lễ nếu event yêu cầu.
- Không dùng biểu tượng thiêng, lễ phục tôn giáo hoặc trang phục dân tộc như “costume gợi cảm”, đồ hóa trang châm biếm hay phụ kiện thời trang tùy tiện.
- Nhân vật chỉ mặc lễ phục tôn giáo đầy đủ khi thuộc tôn giáo/vai trò đó, hoặc khi địa điểm cấp/ yêu cầu trang phục cho khách.
- Heritage/cờ quốc gia không ép nhân vật mặc đồ truyền thống. Ví dụ con lai Việt Nam–Hàn Quốc có thể mặc áo dài, hanbok cách tân, đồ hiện đại hoặc pha trộn tùy dịp, gia đình và sở thích.

### 2.3. Identity/gene

Mỗi lần đổi outfit phải giữ nguyên:

- `identity_id`, `gene_id`, seed và heritage.
- Khuôn mặt, màu da, màu/mắt, cấu trúc tóc nền, chiều cao/tỷ lệ cơ thể, dấu hiệu nhận diện.
- Tuổi hiển thị đúng mốc; không biến trẻ em thành người lớn thu nhỏ và không trẻ hóa người cao tuổi.
- Màu tóc/makeup/phụ kiện có thể thay đổi nếu nhân vật nhuộm/trang điểm thật trong gameplay, nhưng phải lưu thành trạng thái có thời gian, không random lại mỗi scene.

### 2.4. Quyền tự chủ của NPC

- NPC có gu, ngân sách, văn hóa, tôn giáo, mức thoải mái với cơ thể và ranh giới riêng.
- Người chơi tặng outfit gợi cảm không buộc NPC phải mặc, chụp ảnh hoặc thân mật hơn.
- NPC có thể thích, ngại, từ chối, đổi sang phiên bản kín đáo hơn, chỉ mặc riêng tư hoặc mặc cho một event cụ thể.
- Không chấm “độ dâm” như thuộc tính cố định của con người. Game chỉ mô tả phong cách trình diễn tự chọn: thanh lịch, lãng mạn, tự tin, táo bạo, bí ẩn, playful, glamorous, sporty-sexy, tối giản quyến rũ.

## 3. Mô hình dữ liệu

### 3.1. `ContextProfile`

```json
{
  "context_id": "beach_resort_day",
  "location_type": "beach",
  "activity": "swimming_sunbathing",
  "event_role": "guest",
  "country_code": "VN",
  "city_id": "geo:1581129",
  "culture_tags": ["vietnam", "coastal", "resort"],
  "religion_context": null,
  "season": "summer",
  "weather": "sunny",
  "temperature_c": 32,
  "time_of_day": "afternoon",
  "indoor": false,
  "formality_target": 1,
  "modesty_min": 1,
  "sensuality_max_adult": 5,
  "dress_code_level": "recommended",
  "hard_rules": ["swimwear_or_resortwear", "sun_protection_recommended"],
  "soft_rules": ["bright_color", "sandals", "light_fabric"],
  "photo_intensity": 4,
  "social_goal": "relax_and_socialize"
}
```

Thang đo dùng chung 0–5:

| Thuộc tính | 0 | 3 | 5 |
|---|---|---|---|
| `formality` | ở nhà/ngủ | smart casual/công sở | black tie/red carpet |
| `modesty` | đồ bơi người lớn | lịch sự thường ngày | nghi lễ/kín đáo cao |
| `sensuality_adult` | trung tính | quyến rũ rõ | glamour/night-out táo bạo, vẫn không explicit |
| `comfort` | khó vận động | mặc cả ngày | thể thao/đi bộ dài |
| `weather_protection` | không bảo vệ | mưa nhẹ/nắng | bão/tuyết/lạnh sâu |
| `class_signal` | bình dân/thực dụng | trung lưu chỉn chu | luxury/haute couture |
| `photo_impact` | đời thường | đẹp khi chụp | iconic/red carpet |

### 3.2. `OutfitItem`

Mỗi món đồ là instance thật trong tủ đồ, nối với Shopping nếu mua được:

```json
{
  "item_instance_id": "wardrobe:01J...",
  "catalog_product_id": "clothing_red_mermaid_gown_01",
  "slot": "dress",
  "name_vi": "Đầm dạ hội đuôi cá đỏ rượu",
  "age_band": "adult",
  "gender_presentation": ["feminine"],
  "body_fit": ["slim", "curvy", "athletic"],
  "formality": 5,
  "modesty": 3,
  "sensuality_adult": 4,
  "comfort": 2,
  "weather_tags": ["indoor", "mild", "evening"],
  "culture_tags": ["international_evening"],
  "context_tags": ["red_carpet", "gala", "luxury_wedding"],
  "blocked_contexts": ["temple", "school", "hospital_ward", "funeral"],
  "color_palette": ["wine_red"],
  "material": "satin",
  "quality_tier": 4,
  "price_paid": 8500000,
  "condition": 0.96,
  "clean_state": "clean",
  "size": "M",
  "fit_state": "tailored",
  "owner_id": "char:...",
  "source": "shopping",
  "license": "owned_asset"
}
```

Slot tối thiểu:

- `base_top`, `base_bottom`, `dress`, `swimwear`, `activewear`, `uniform`, `sleepwear`.
- `outerwear`, `shoes`, `bag`, `hat`, `scarf`, `gloves`, `belt`.
- `jewelry`, `watch`, `glasses`, `sunglasses`, `hair_accessory`.
- `makeup`, `hairstyle`, `fragrance` (không hiện hình nhưng ảnh hưởng phản ứng gần).
- `religious_cover`, `safety_gear`, `sports_gear`, `medical_gear`, `work_ppe`.
- `prop` chỉ khi đúng bối cảnh: ô, khăn tắm biển, vợt, túi gym, vali, ly mocktail/cocktail cho người lớn, hoa cưới.

### 3.3. `OutfitRecipe`

```json
{
  "recipe_id": "outfit:adult_female_red_carpet_mermaid_wine",
  "identity_id": "painted_a:...",
  "gene_id": "gene:...",
  "age_band": "adult_25_34",
  "context_id": "red_carpet_evening",
  "item_instance_ids": ["..."],
  "hair_recipe_id": "hair:...",
  "makeup_recipe_id": "makeup:...",
  "pose_id": "pose:red_carpet_three_quarter",
  "background_id": "bg:red_carpet_flash",
  "layer_order": ["hair_back", "body_outfit", "shoes", "accessories", "hair_front"],
  "created_at_game_time": "2026-...",
  "seed": "..."
}
```

Recipe phải lưu được trong save, checkpoint, export `.lifechar/.lifepack`, import pack và replay Life Recap mà không đổi mặt/outfit sau reload.

### 3.4. `OutfitEvaluation`

```json
{
  "hard_gate_pass": true,
  "score": 86,
  "grade": "excellent",
  "warnings": [],
  "strengths": ["đúng dress code", "màu nổi trên thảm đỏ", "vừa ngân sách"],
  "risks": ["giày cao gót khó đứng lâu"],
  "social_effects": {"confidence": 2, "professionalism": 0, "attraction_contextual": 1}
}
```

Điểm hiệu ứng xã hội tuân chuẩn cộng ít: thường `0–2`, đúng gu/bối cảnh đặc biệt `2–4`, bước ngoặt hiếm `5–8`; lặp lại giảm dần, có trần ngày/tuần và chống farm bằng cách thay đồ liên tục.

## 4. Thứ tự ưu tiên khi chọn outfit

Resolver chạy theo thứ tự cứng → mềm:

1. **An toàn/tuổi/pháp lý**: dưới 18 khóa gợi cảm; PPE lao động; đồ bơi an toàn; bệnh viện/trường học.
2. **Hard dress code của địa điểm/event**: nơi thờ tự, tòa án, tang lễ, trường học, công sở nghiêm, red carpet/black tie, casino cao cấp.
3. **Hoạt động/vai trò**: cô dâu khác khách cưới; bác sĩ khác bệnh nhân; vận động viên khác khán giả; nhân viên khác khách.
4. **Tôn giáo/văn hóa/quốc gia**: mức kín đáo, màu kiêng kỵ, trang phục truyền thống, thứ tự/ý nghĩa phụ kiện.
5. **Mùa/thời tiết/nhiệt độ**: vải, lớp áo, giày, chống nắng/mưa/lạnh, độ thoải mái.
6. **Ngân sách/tầng lớp/tủ đồ**: sở hữu, thuê, mượn, mua mới, chất lượng và chi phí cơ hội.
7. **Mục tiêu xã hội**: gây ấn tượng, hòa nhập, nổi bật, khiêm tốn, hẹn hò, phỏng vấn, chụp ảnh.
8. **Tính cách/mood/gu**: màu sắc, silhouette, mức gợi cảm người lớn tự chọn, độ phá cách.
9. **Xu hướng/thương hiệu**: chỉ là lớp cuối, không thắng các tầng trên.

Nếu không có outfit đạt hard gate, game không tự cho nhân vật mặc sai rồi phạt nặng. UI phải đưa lựa chọn: thuê/mượn/mua nhanh, thêm lớp che phủ, đổi vai trò tham dự, đến muộn để thay đồ, hoặc chấp nhận rủi ro nếu bối cảnh cho phép.

## 5. Công thức chấm outfit

Hard gate fail thì không tính điểm đẹp:

- Sai tuổi/gợi cảm với vị thành niên.
- Vi phạm quy định nơi thờ tự/trường học/bệnh viện/tòa án/tang lễ.
- Thiếu PPE/uniform bắt buộc.
- Đồ bơi ở nơi không có hoạt động nước; đồ dạ hội kéo lê khi leo núi/gym.
- Trang phục gây nguy hiểm rõ: giày cao gót chạy marathon, áo khoác dày giữa nắng gắt kéo dài, đồ ướt lạnh sâu.

Điểm mềm 100:

| Nhóm | Điểm | Cách tính |
|---|---:|---|
| Đúng hoạt động/dress code | 30 | formality/modesty/role khớp context |
| Thời tiết/mùa/địa lý | 15 | vải, lớp, giày, chống nắng/mưa/lạnh |
| Văn hóa/tôn giáo/quốc gia | 15 | tôn trọng, không stereotype, màu/phụ kiện đúng |
| Vừa người/chất lượng/tình trạng | 10 | size, fit, sạch, không hỏng, phối màu |
| Tính cách/mood/mục tiêu | 10 | gu nhân vật, mức nổi bật/gợi cảm tự chọn |
| Tầng lớp/ngân sách | 10 | hợp thu nhập/event, không phô trương sai chỗ |
| Ảnh/pose/background | 10 | silhouette đọc rõ, không crop, màu tương phản tốt |

Xếp loại:

- `90–100`: xuất sắc, NPC/ảnh chụp có callback tích cực.
- `75–89`: phù hợp.
- `60–74`: chấp nhận được, có 1–2 điểm lệch.
- `40–59`: lạc bối cảnh, phản ứng xã hội rõ.
- `<40`: sai bối cảnh; nếu không vi phạm hard gate vẫn được mặc nhưng chịu hệ quả.

## 6. Ma trận bối cảnh chính

| Bối cảnh | Nữ trưởng thành | Nam trưởng thành | Trẻ em/thiếu niên | Lưu ý |
|---|---|---|---|---|
| Biển/resort | bikini, one-piece, monokini kín đáo, váy resort, sarong, mũ/nắng | quần bơi, rash guard, sơ mi resort mở cúc lịch sự | đồ bơi thể thao/che nắng đúng tuổi | Người lớn được gợi cảm; không pose explicit; thêm khăn/túi/kính |
| Hồ bơi/thể thao nước | đồ bơi thể thao, bikini thể thao, áo khoác mỏng | quần bơi/jammer, rash guard | đồ bơi học bơi, mũ/kính | Ưu tiên vận động/an toàn hơn glamour |
| Chùa/đền | áo dài kín đáo, váy dài, quần dài, áo che vai, màu nhã | sơ mi/polo lịch sự, quần dài | đồ lịch sự đúng tuổi | Không váy ngắn/hở vai; tháo giày/mũ theo nơi |
| Nhà thờ | đầm midi/dài, cardigan/blazer, giày kín | suit/blazer/sơ mi, quần dài | đồ lễ lịch sự | Tránh trắng toàn thân nếu dễ nhầm cô dâu ở lễ cưới |
| Nơi thờ tự yêu cầu che phủ | váy/quần dài, áo dài tay, khăn che tóc cấp tại nơi | quần dài, áo lịch sự | tương tự đúng tuổi | Tôn trọng quy định khách; không biến khăn thành phụ kiện gợi cảm |
| Red carpet/gala | đầm dạ hội, mermaid, slit vừa, sequin, clutch, trang sức | tuxedo/suit may đo, giày dress | lễ phục trẻ em/thiếu niên kín đáo | Photo impact cao; tóc/makeup/pose 3/4 |
| Tiệc cưới khách | cocktail/midi/dạ hội theo dress code, tránh trắng | suit/blazer theo dress code | đồ tiệc đúng tuổi | Không lấn cô dâu/chú rể; màu theo văn hóa |
| Cô dâu/chú rể | váy cưới/áo dài cưới/hanbok cưới/truyền thống | suit/tux/áo dài nam/truyền thống | không áp dụng vai trò hôn nhân | Nhẫn, hoa, veil/phụ kiện theo lựa chọn |
| Hẹn hò cafe ban ngày | váy midi, jeans + top đẹp, sneaker/heels thấp | smart casual, áo khoác nhẹ | hẹn hò thiếu niên chỉ đồ thường ngày kín đáo, không gợi cảm | Thoải mái, đúng gu đối phương nhưng không giả tạo |
| Hẹn hò tối/nhà hàng sang | cocktail dress, đầm ôm thanh lịch, heels, clutch | suit/blazer, sơ mi, giày da | không dùng mẫu người lớn | Người lớn có thể quyến rũ; vẫn tôn trọng ranh giới |
| Bar/club đêm 18+ | mini dress, sequin, leather skirt, crop top + quần/váy cạp cao, boots/heels | áo sơ mi/tee fitted, blazer, jeans đen, sneaker/boots | không vào bối cảnh người lớn | Sensuality cao nhất nhưng không explicit; an toàn di chuyển |
| Casino | cocktail/gala tùy hạng, clutch, trang sức | suit/blazer, đồng hồ | không vào khu cờ bạc người lớn | Casino bình dân khác VIP; không phô tiền mặt |
| Công sở | blazer, sơ mi/blouse, quần/váy midi, giày kín | sơ mi, blazer, quần âu, giày da | thực tập thiếu niên: lịch sự kín đáo | Ngành sáng tạo linh hoạt hơn tài chính/luật |
| Phỏng vấn | bộ lịch sự, màu tin cậy, ít phụ kiện | suit/blazer hoặc smart formal | phỏng vấn học bổng/thực tập đúng tuổi | Sạch, vừa người quan trọng hơn luxury |
| Gym/yoga/chạy bộ | legging, sports bra + áo khoác/tee tùy thoải mái, giày tập | tee/tank thể thao, short/quần tập | đồ thể thao học đường | Không sexualize; ưu tiên vận động/mồ hôi |
| Thể thao thi đấu | đồng phục đội, giày/gear đúng môn | đồng phục đội, gear đúng môn | đồng phục trẻ/thiếu niên | Số áo, màu đội, bảo hộ; không đồ thời trang thay gear |
| Du lịch phố | váy/jeans thoải mái, sneaker, túi chéo, mũ | tee/sơ mi, quần thoải mái, sneaker | đồ đi bộ, mũ, balo | Thời tiết/quốc gia quyết định lớp áo |
| Cruise ban ngày | resort dress, đồ bơi + cover-up, sandal | resort shirt, short/quần linen | đồ resort đúng tuổi | Gió biển, boong tàu, chống nắng |
| Cruise gala tối | cocktail/dạ hội, clutch | suit/tux theo đêm gala | lễ phục kín đáo | Captain’s dinner có dress code riêng |
| Bệnh viện thăm bệnh | đồ sạch, kín đáo, giày êm, ít nước hoa | đồ lịch sự thoải mái | đồ thường ngày sạch | Không đồ bơi/dạ hội; tôn trọng bệnh nhân |
| Bệnh nhân | đồ bệnh nhân, dép, áo khoác mỏng | đồ bệnh nhân, dép | đồ bệnh nhi đúng tuổi | Không glamour hóa bệnh tật |
| Nhân viên y tế | scrubs/áo blouse, giày y tế, thẻ tên | scrubs/áo blouse, giày y tế | không đóng vai nghề người lớn | PPE theo khoa; tóc gọn |
| Trường học học sinh | đồng phục hoặc đồ học đường kín đáo | đồng phục/đồ học đường | đồng phục đúng trường/tuổi | Không makeup/outfit gợi cảm |
| Giáo viên/giảng viên | smart casual/lịch sự | smart casual/lịch sự | không áp dụng | Dễ di chuyển, uy tín |
| Tang lễ | đen/trắng/trang phục tang theo văn hóa, kín đáo | suit đen/trang phục tang | đồ tang đúng tuổi | Không sequin/màu rực/logo lớn |
| Tòa án/pháp lý | suit/đầm midi lịch sự | suit lịch sự | đồ lịch sự khi đi cùng người giám hộ | Không đồ club/biển |
| Lễ hội truyền thống | áo dài/hanbok/kimono/sari/trang phục địa phương cách tân đúng dịp | trang phục truyền thống nam/cách tân | bản trẻ em đúng tuổi | Chỉ khi phù hợp văn hóa/sự kiện, không costume hóa |
| Concert/festival | outfit theo genre, boots/sneaker, lớp áo | streetwear/rock/pop theo genre | đồ festival kín đáo, chống nắng | Đứng lâu, đám đông, thời tiết |
| Ở nhà/ngủ | đồ nhà, pajama, robe kín đáo | đồ nhà, pajama | pajama đúng tuổi | Riêng tư người lớn không explicit |
| Mùa đông/tuyết | áo khoác dài, len, boots, khăn/găng | parka, len, boots | đồ ấm đúng tuổi | Gợi cảm không thắng an toàn lạnh |
| Mưa/bão | áo mưa, boots, túi chống nước | áo mưa, boots | áo mưa trẻ em | Đầm dạ hội/giày da dễ hỏng |
| Nắng nóng | vải thoáng, mũ, kính, chống nắng | linen/tee thoáng, mũ | đồ thoáng, mũ | Say nắng nếu mặc dày |


## 7. Phong cách nữ trưởng thành gợi cảm/quyến rũ

Chỉ áp dụng cho nhân vật nữ từ 18 tuổi, tự chọn theo tính cách/bối cảnh. Đây là thư viện phong cách trình diễn, không phải nhãn đạo đức hay cam kết thân mật.

### 7.1. Archetype chính

| Archetype | Hình ảnh | Bối cảnh hợp | Mức gợi cảm |
|---|---|---|---:|
| Thanh lịch quyến rũ | đầm midi ôm vừa, cổ thuyền/V vừa, heels, tóc sóng | hẹn hò tối, nhà hàng, sự kiện | 3 |
| Red-carpet glamour | đầm dài mermaid/A-line, sequin/satin, slit vừa, clutch | gala, thảm đỏ, cưới sang | 4 |
| Cocktail playful | đầm ngắn/midi màu nổi, nơ/ren vừa, heels | tiệc, sinh nhật, bar nhẹ | 3–4 |
| Night-out táo bạo | mini dress, da/sequin, boots/heels, makeup sắc | club/bar/casino đêm 18+ | 5 |
| Beach goddess | bikini/one-piece thiết kế đẹp, sarong trong suốt nhẹ, mũ/kính | biển/resort/hồ bơi người lớn | 4–5 |
| Resort romantic | váy maxi bay, hoa, sandal, tóc tết/sóng | đảo, cruise, du lịch | 2–3 |
| Sporty-sexy | set thể thao ôm, áo khoác crop, sneaker | gym, chạy bộ, thể thao đời thường | 2–3 |
| Office siren kín đáo | blazer ôm, blouse lụa, váy bút chì midi, heels thấp | công sở sáng tạo, sự kiện nghề | 2 |
| Romantic date | váy hoa/midi, cardigan mỏng, makeup hồng | cafe, picnic, hẹn hò ban ngày | 2 |
| Mysterious noir | đen/đỏ rượu, váy ôm, găng tay mỏng, son đậm | gala, casino, tiệc tối | 4 |
| Luxury minimalist | slip dress/midi tối giản, trang sức nhỏ, tóc búi | nhà hàng sang, gallery | 3 |
| Y2K/pop star | crop top, váy mini/quần cargo, platform, phụ kiện màu | concert, festival, club | 4 |
| Vintage pin-up kín đáo | váy xòe/ôm retro, chấm bi, tóc sóng cổ điển | tiệc chủ đề, cafe retro | 3 |
| Traditional fusion | áo dài/hanbok/sari/kimono cách tân tôn trọng nguyên bản | lễ hội, cưới, sự kiện văn hóa | 1–3 |
| Creator glamour | outfit chụp hình/livestream theo concept, không explicit | creator 18+, photoshoot, sự kiện fan | 3–5 |
| Private boudoir-inspired | robe lụa/pajama satin kín đáo, ánh sáng ấm | riêng tư người lớn, fade-to-black | 4 |

Không tạo archetype dựa trên nghề bị kỳ thị, tôn giáo, dân tộc, tuổi vị thành niên, quan hệ quyền lực cưỡng ép hoặc tình huống không đồng thuận.

### 7.2. Biến thể bikini/đồ bơi người lớn

- Classic bikini, sport bikini, high-waist retro, one-piece cổ điển, one-piece cutout vừa, monokini, tankini, rash guard, swim dress.
- Màu/họa tiết theo da/tóc/mood: đen tối giản, đỏ nổi, trắng resort, hoa nhiệt đới, pastel cute, metallic gala-pool, họa tiết hình học.
- Phụ kiện: sarong, áo sơ mi khoác mỏng, mũ rộng vành, kính mát, túi cói, sandal, vòng cổ chống nước.
- Pose: đứng cạnh hồ, đi dạo bãi biển, ngồi ghế resort, cầm khăn/nước dừa; không pose explicit, không camera tập trung bộ phận cơ thể.
- NPC nữ trưởng thành có mức thoải mái riêng: có người thích bikini táo bạo, có người chọn one-piece/rash guard; cả hai đều đẹp và không bị chấm thấp vì kín đáo hơn.

### 7.3. Nam trưởng thành

Để hệ thống cân bằng, nam 18+ cũng có phong cách quyến rũ theo bối cảnh: suit may đo, sơ mi mở cúc vừa, áo khoác da, resort shirt, đồ bơi thể thao, gym fitted, streetwear, tuxedo, đồng hồ/nước hoa. Không biến mọi nam giới thành một body type; hỗ trợ slim, athletic, muscular, average, plus-size, cao/thấp và dấu hiệu tuổi.

### 7.4. Đa dạng cơ thể và tuổi trưởng thành

- Outfit phải có biến thể cho nhiều dáng người, màu da, chiều cao, khuyết tật/phụ kiện hỗ trợ nếu nhân vật có, và dải tuổi 18–29, 30–44, 45–59, 60+.
- Người lớn tuổi được mặc đẹp/gợi cảm thanh lịch nếu muốn; không ép đồ “bà già” xám xịt và không trẻ hóa khuôn mặt.
- Fit tốt quan trọng hơn size nhỏ. UI không hiển thị cân nặng như điểm xấu và không thưởng giảm cân bằng điểm hấp dẫn.

## 8. Tuổi, giới và vòng đời outfit

| Dải tuổi | Quy tắc |
|---|---|
| 0–2 | đồ sơ sinh/nhũ nhi, quấn khăn, mũ, đồ ấm; không phụ kiện nguy hiểm |
| 3–5 | đồ chơi/mẫu giáo, giày an toàn, màu vui; đồ bơi che nắng |
| 6–12 | đồng phục, thể thao, đồ thường ngày; lễ phục trẻ em kín đáo |
| 13–17 | phong cách teen đúng tuổi, đồng phục, streetwear kín đáo, lễ phục thiếu niên; khóa gợi cảm/makeup người lớn |
| 18–29 | toàn bộ phong cách trưởng thành theo bối cảnh/ngân sách |
| 30–44 | công sở/gia đình/sự kiện, glamour theo gu, đồ thoải mái khi chăm con |
| 45–59 | thanh lịch, chất lượng, sức khỏe/comfort, không ép trẻ hóa |
| 60+ | vừa người, giày an toàn, lớp ấm, màu sắc cá tính, lễ phục đẹp |

Giới/trình bày giới:

- Catalog dùng `feminine`, `masculine`, `androgynous`, `unisex`; nhân vật chọn theo bản dạng/gu, không khóa cứng theo giới tính khai sinh.
- Outfit gợi cảm chỉ mở theo tuổi và bối cảnh, không theo giới.
- NPC có thể có phong cách cố định hoặc thay đổi theo giai đoạn đời, nghề, thu nhập, văn hóa và sự kiện.

## 9. Quốc gia, văn hóa, khí hậu và heritage

### 9.1. Lớp địa phương

Mỗi quốc gia/thành phố có profile nhẹ:

```json
{
  "country_code": "KR",
  "climate_tags": ["four_seasons", "cold_winter"],
  "formality_norm": 3,
  "modesty_norm_public": 3,
  "traditional_outfits": ["hanbok", "modern_hanbok"],
  "color_notes": ["white_can_signal_mourning_in_some_contexts"],
  "venue_rules": ["remove_shoes_in_some_homes_temples"]
}
```

Không cần viết tay 250 bộ trang phục dân tộc ngay từ đầu. P0 dùng 10 vùng văn hóa hiện có + quốc gia trọng điểm; P1 mở rộng theo dữ liệu/asset pack. Quốc gia chưa có profile dùng vùng/khí hậu gần nhất và ghi rõ `modeled`, không bịa chi tiết thiêng.

### 9.2. Trang phục truyền thống

- Chỉ xuất hiện ở lễ hội, cưới, nghi lễ, biểu diễn, chụp ảnh văn hóa, gia đình hoặc khi nhân vật thật sự mặc trong đời sống.
- Có bản truyền thống và cách tân; ghi nguồn/thiết kế/license trong manifest.
- Nhân vật lai có thể phối hai văn hóa: ví dụ áo dài màu pastel + phụ kiện tóc Hàn Quốc, hoặc hanbok cách tân trong lễ gia đình Việt–Hàn. UI hiện cờ heritage riêng, không in cờ lên quần áo trừ đồ thể thao/quốc gia/event cổ vũ.
- Du khách mặc đồ truyền thống phải có bối cảnh thuê/mặc thử tôn trọng, không biến thành hóa trang gợi cảm.

### 9.3. Khí hậu thắng thời trang

- Sa mạc/nắng gắt: che nắng, vải thoáng, giày kín khi cát nóng.
- Bắc Âu/mùa đông: lớp giữ nhiệt, boots chống trượt, găng/khăn.
- Nhiệt đới mưa: vải nhanh khô, sandal/boots mưa, túi chống nước.
- Núi/đảo/cruise: gió, boong trơn, lớp áo khoác nhẹ, giày đế bám.

## 10. Tủ đồ, Shopping, thuê/mượn và tặng quà

### 10.1. Nguồn outfit

1. Tủ đồ cá nhân: đồ đã mua/được tặng/thừa kế.
2. Shopping: nối catalog thời trang/giày/túi/trang sức/đồng hồ hiện có; bổ sung outfit set và đồ bơi/lễ phục/uniform.
3. Thuê: dạ hội, cưới, red carpet, trang phục truyền thống, đồ trượt tuyết/lặn.
4. Mượn: bạn bè/gia đình, có rủi ro size/vệ sinh/trả muộn.
5. Tailor/may đo: sửa fit, đổi màu/chi tiết, chờ thời gian, chi phí theo tầng lớp.
6. Uniform cấp phát: trường, bệnh viện, đội thể thao, công ty, quân đội/cảnh sát nếu nghề cho phép.
7. Asset pack cộng đồng: outfit/hair/makeup/background có manifest/license/hash.

### 10.2. Trạng thái đồ

- `clean`, `worn_once`, `needs_wash`, `wet`, `damaged`, `at_laundry`, `rented_due`, `borrowed_due`.
- Mặc lại outfit yêu thích là bình thường; NPC chỉ chú ý nếu event chụp ảnh liên tiếp, đồ bẩn/hỏng hoặc dress code khác.
- Giặt/sửa tốn thời gian/tiền ít; đồ luxury cần giặt khô. Không biến laundry thành grind.
- Đồ không vừa có thể sửa, tặng, bán lại, quyên góp hoặc giữ làm kỷ niệm.

### 10.3. Mua sắm theo event

Khi có event sắp tới, điện thoại/Shopping gợi ý:

- “Đã có 2 bộ phù hợp trong tủ.”
- “Thiếu giày dress; thuê rẻ hơn mua.”
- “Bộ đỏ rất hợp thảm đỏ nhưng vượt ngân sách tháng.”
- “Chùa yêu cầu che vai/đầu gối; thêm cardigan/váy dài.”

Giá và class signal phải khớp kinh tế khó: nhân vật nghèo có thể mặc đẹp bằng đồ sạch/vừa người/thuê/mượn; luxury không tự động thắng mọi social check.

### 10.4. Tặng outfit

- Quà đúng gu/size/bối cảnh tăng thân mật ít, thường `+1–3`, đặc biệt đúng dịp tối đa `+4`.
- Tặng đồ gợi cảm cho NPC chưa thân, sai gu, sai size hoặc có ranh giới kín đáo có thể bị từ chối/ngại; không trừ điểm đạo đức, chỉ là phản ứng quan hệ.
- NPC có thể mặc quà ở event sau, chụp ảnh gửi lại, phối theo cách riêng hoặc cất tủ; tạo callback ký ức.
- Không tặng outfit cho vị thành niên theo hướng gợi cảm; quà cho trẻ/thiếu niên chỉ là đồ đúng tuổi và qua bối cảnh gia đình/trường học phù hợp.

## 11. UI/UX chọn trang phục

### 11.1. Trước event

Màn hình “Chuẩn bị trang phục” gồm:

- Card bối cảnh: địa điểm, thời tiết, dress code, vai trò, mức chụp ảnh.
- Preview nhân vật full-body trên background đúng event, không nền trắng trống.
- Ba gợi ý: **An toàn**, **Cân bằng**, **Nổi bật/Gợi cảm** (chỉ người lớn và nếu bối cảnh cho phép).
- Điểm phù hợp, cảnh báo hard gate, chi phí/thời gian thay đồ.
- Lọc tủ đồ theo bối cảnh, màu, formality, mùa, sạch/bẩn, sở hữu/thuê.
- Nút phối nhanh, lưu preset, random theo gu, mua/thuê món thiếu.
- So sánh hai outfit cạnh nhau trên desktop; vuốt thẻ trên mobile.

### 11.2. Trong scene

- Outfit hiện nhất quán ở diorama, live-action, chat avatar crop, điện thoại, ảnh mạng xã hội và Life Recap.
- Đổi bối cảnh giữa ngày có thể cần thay đồ: biển → nhà hàng, công sở → hẹn hò, gym → cafe. Game hỏi nhanh hoặc tự dùng preset nếu người chơi bật auto.
- Thay đồ tốn thời gian hợp lý; không farm điểm bằng cách đổi outfit trước mỗi câu thoại.
- Nếu trời mưa/lạnh bất ngờ, nhân vật có thể thêm áo khoác/ô nếu mang theo; nếu không, chịu khó chịu/ướt đồ.

### 11.3. NPC outfit

- Hồ sơ NPC hiện phong cách thường ngày, outfit event gần nhất và gu thời trang khi đủ thân.
- NPC tự chuẩn bị theo thu nhập/nghề/tính cách; không mặc dạ hội đi chợ hay bikini vào bệnh viện.
- Cặp đôi/gia đình có thể phối màu nhẹ ở cưới/chụp ảnh, nhưng không mặc giống hệt như đồng phục trừ khi chủ đích.

## 12. Hệ quả xã hội và gameplay

### 12.1. Mặc đúng

- Tăng tự tin nhỏ, ảnh đẹp hơn, NPC khen cụ thể: màu, fit, đúng dress code, hợp văn hóa.
- Phỏng vấn/công sở: tăng ấn tượng chuyên nghiệp nhưng không thay năng lực.
- Hẹn hò: tăng hấp dẫn theo gu đối phương, trần thấp và giảm khi lặp.
- Red carpet/sự kiện: tăng cơ hội ảnh báo chí/mạng xã hội, follower nếu là người nổi tiếng.
- Nơi thờ tự: tăng tôn trọng/thiện cảm của gia đình/cộng đồng.
- Thể thao/biển/du lịch: tăng comfort, giảm chấn thương/say nắng/lạnh.

### 12.2. Mặc sai nhưng không vi phạm hard gate

- Lạc tông màu/formality: bị trêu nhẹ, ảnh kém, tự ti hoặc NPC nhắc khéo.
- Quá phô trương ở nơi bình dân/tang lễ/công sở: bị đánh giá khoe của, giảm thiện cảm một số NPC.
- Quá xuề xòa ở gala/phỏng vấn: giảm ấn tượng, có thể bị nhắc dress code.
- Đồ bẩn/hỏng/sai size: giảm tự tin, NPC thân thiết góp ý.
- Giày/vải không hợp thời tiết: đau chân, ướt, lạnh, say nắng, hỏng đồ.

### 12.3. Vi phạm hard gate

- Nơi thờ tự/trường học/tòa án: bị nhắc, yêu cầu che phủ/thay đồ, có thể không được vào.
- Bệnh viện/khu vô trùng: bị chặn vì an toàn/vệ sinh.
- PPE/thể thao nguy hiểm: không được tham gia cho đến khi đủ gear.
- Red carpet/black tie: bảo vệ/organizer nhắc, ảnh bị cắt hoặc không vào khu VIP.
- Không dùng quấy rối/xâm hại làm “hậu quả” của outfit gợi cảm. Nếu có NPC hành xử thiếu tôn trọng, lỗi thuộc NPC và người chơi/NPC được đặt ranh giới, rời đi, báo bảo vệ.

### 12.4. Callback

- Ảnh outfit đẹp thành kỷ niệm, avatar mạng xã hội, Life Recap.
- NPC nhớ “bộ váy đỏ ở gala”, “áo dài hôm về quê”, “bikini hoa ở Phú Quốc” và nhắc lại đúng ngữ cảnh.
- Outfit gắn bước ngoặt: cưới, phỏng vấn đậu, debut, thắng giải, chia tay, tang lễ; có thể giữ làm kỷ vật.
- Mặc lại kỷ vật ở event sau tạo callback cảm xúc, không farm điểm.


## 13. Asset và render pipeline

### 13.1. Ba mức triển khai hình ảnh

**Mức A — Identity-locked hero**

- Dùng cho nhân vật chính, bạn đời, gia đình gần và NPC quan trọng.
- Head/face/hair/skin lấy từ identity painted A; body/outfit layer painted cùng pose/anchor, blend cổ/tay/chân.
- Mỗi outfit archetype có biến thể body type và màu da ở vùng hở; không dán đầu lên thân sai tông.
- Đây là chuẩn để cùng một người mặc bikini, áo dài, suit, dạ hội mà vẫn nhận ra.

**Mức B — Identity family variant**

- Nhân vật quan trọng có sẵn 6–12 biến thể: thường ngày, công sở/trường học, lễ lịch sự, tiệc, biển/thể thao, mùa đông, hẹn hò, truyền thống.
- Dùng khi layer ghép chưa đạt QC; vẫn khóa `identity_id + gene_id`.

**Mức C — NPC thường**

- Chọn identity painted A có outfit mặc định gần context nhất, thêm accessory/background/pose.
- Không random mặt mới mỗi lần đổi địa điểm; NPC đã gặp phải giữ identity.

Giới hạn thật: kho 530 identity hiện tại chưa tự động có mọi outfit cho mọi người. Không tuyên bố hoàn thành chỉ vì có catalog outfit; phải có proof ghép/runtime và screenshot cùng identity ở nhiều bối cảnh.

### 13.2. Chuẩn asset

- Canvas chuẩn sticker `512×768`, hero có thể `768×1152`; cutout trong suốt, không nền trắng đặt nguyên lên scene.
- Anchor đầu/cổ/vai/hông/chân thống nhất; hair-back/hair-front tách lớp; outfit không che mặt/cằm.
- Painted semi-realistic, viền sạch, vải có nếp/chất liệu, tóc nhiều lớp, da có gradient/highlight.
- QC hạng A/A- mới vào picker chính; B chỉ dùng khi có điều kiện rõ; C/flat/procedural bị quarantine.
- Mỗi asset có `asset_id`, context tags, age band, body fit, culture, license, author/source, hash, version.
- Background lung linh/đúng địa điểm; face safe-zone; thumbnail không crop đầu/chân.
- Lazy-load theo event; không tải toàn bộ tủ đồ/ảnh gợi cảm khi vào màn chính. Nhân vật chưa có save không hiện người mặc định.

### 13.3. Ma trận sản xuất ưu tiên

P0 — chứng minh hệ thống:

- 24 context profile: biển, hồ bơi, chùa, nhà thờ, red carpet, cưới khách, cô dâu/chú rể, hẹn hò ngày, hẹn hò tối, công sở, phỏng vấn, gym, du lịch, cruise ngày, cruise gala, casino, bar đêm, bệnh viện, trường học, thể thao, tang lễ, lễ hội, mùa đông, mưa.
- 48 outfit archetype nữ trưởng thành, trong đó ít nhất 16 glamour/gợi cảm đa dạng.
- 32 outfit archetype nam trưởng thành.
- 16 outfit thiếu niên kín đáo, 12 outfit trẻ em đúng tuổi.
- 24 hair/makeup/accessory set theo bối cảnh.
- Proof cùng 4 identity (nữ/nam, hai vùng văn hóa) mặc 8 bối cảnh khác nhau mà không đổi mặt.

P1 — mở rộng:

- 48 context profile, trang phục truyền thống theo vùng/quốc gia trọng điểm, uniform nghề, thể thao chuyên sâu, cruise/casino/bar nhiều hạng.
- Biến thể màu/chất liệu/size/body type; outfit pack cộng đồng.

P2 — cá nhân hóa sâu:

- Tailor, phối từng item, nhuộm tóc/makeup lưu trạng thái, photoshoot, fashion show, thương hiệu hư cấu, xu hướng theo năm.

### 13.4. Fallback khi thiếu asset

Thứ tự fallback:

1. Cùng identity + outfit archetype đúng context.
2. Cùng identity + outfit gần formality/modesty nhất, thêm accessory/background đúng context.
3. Identity family variant cùng gene.
4. NPC thường: identity A khác nhưng chưa từng xuất hiện, đúng tuổi/văn hóa/context.
5. Không bao giờ fallback sang outfit gợi cảm cho vị thành niên, đồ sai tôn giáo, flat-vector hoặc nền trắng.

## 14. NPC và gia phả mặc đồ

- NPC sinh ra với `style_profile`: gu, màu thích/ghét, mức formality, mức kín đáo, mức gợi cảm tự chọn nếu 18+, ngân sách, thương hiệu, văn hóa/tôn giáo.
- Tủ đồ NPC khớp thu nhập/nghề/tầng lớp: influencer/model có nhiều outfit chụp hình; bác sĩ có scrubs; cầu thủ có kit; người nghèo có ít bộ nhưng sạch/vừa; người giàu có tailor/luxury.
- Gia đình đi event có phối màu/độ trang trọng tương đương; trẻ em mặc đúng tuổi, không thu nhỏ outfit người lớn.
- Con lai có thể chọn trang phục hai văn hóa theo dịp; heritage/flags hiển thị ở hồ sơ/gia phả, outfit không bị ép thành biểu tượng quốc gia.
- Khi NPC giàu lên/nghèo đi, đổi nghề, chuyển quốc gia, kết hôn, có con hoặc lớn tuổi, tủ đồ và phong cách thay đổi dần, có callback.
- NPC nổi tiếng bị chụp ảnh nhiều hơn; outfit lặp ở red carpet bị báo chí nhận xét, nhưng đời thường mặc lại là bình thường.

## 15. Cân bằng và chống farm

- Đổi outfit không tự cộng điểm. Chỉ phản ứng xã hội/ảnh/comfort mới có hiệu ứng.
- Attraction từ outfit trần `+2` mỗi event thường, `+4` nếu đúng gu + đúng dịp; không cộng dồn khi thay nhiều bộ trong cùng event.
- Professionalism từ outfit trần `+3` ở phỏng vấn/công sở; năng lực vẫn quyết định.
- Confidence trần `+2/ngày` từ outfit; mặc bộ yêu thích lặp lại giảm dần.
- Luxury không thắng dress code, văn hóa, fit và sạch sẽ.
- Outfit gợi cảm không tăng xác suất đồng thuận; chỉ có thể tăng chú ý/hấp dẫn nếu NPC thích phong cách đó và bối cảnh phù hợp.
- Mua đồ đắt gây áp lực ngân sách/nợ nếu vượt thu nhập; thuê/mượn là lựa chọn hợp lý.
- Random outfit seeded theo `save_seed + character_id + event_id`; reload không reroll để kiếm phản ứng tốt hơn.

## 16. Save, import/export và asset pack

- Save lưu recipe, item instance, trạng thái sạch/hỏng, preset, lịch sử outfit bước ngoặt và ảnh kỷ niệm.
- Migration save cũ: nhân vật giữ identity; outfit hiện tại map sang archetype gần nhất; tủ đồ khởi tạo theo tuổi/nghề/tầng lớp, không xóa tài sản cũ.
- Export `.lifechar` gồm identity/gene/heritage/flags, style profile, preset và outfit được phép phân phối.
- Import `.lifepack/.zip` kiểm tra manifest/license/hash, age band, context tags, path traversal, script/HTML, MIME giả; cài nguyên tử/rollback.
- Pack chứa outfit gợi cảm phải khai báo `adult_only=true`; importer chặn gán cho identity vị thành niên.
- Asset không có quyền phân phối lại chỉ export recipe/metadata, không đóng gói file gốc.

## 17. Ví dụ luồng

### 17.1. Con lai Việt Nam–Hàn Quốc đi biển rồi vào chùa

1. Nhân vật nữ 24 tuổi, heritage 🇻🇳 50% + 🇰🇷 50%, đi Phú Quốc với bạn trai.
2. Biển: chọn bikini hoa + sarong + mũ; preview cùng mặt/gene, background biển, NPC khen đúng gu `+2` attraction.
3. Chiều vào chùa: game cảnh báo cần che vai/đầu gối, gợi ý váy dài + áo khoác mỏng trong túi.
4. Nếu cố mặc bikini vào chùa, bị nhắc và không được vào khu chính; không phạt đạo đức, chỉ yêu cầu thay/che phủ.
5. Ảnh biển thành kỷ niệm; ảnh chùa với áo dài cách tân được gia đình khen.

### 17.2. Red carpet

1. Nhân vật là diễn viên/influencer, event black tie, photo intensity 5.
2. Tủ đồ có đầm midi công sở điểm 58, đầm dạ hội đỏ điểm 93, mini dress club điểm 64.
3. Chọn đầm đỏ: tóc sóng, clutch, pose 3/4, ảnh báo chí, follower tăng nhỏ.
4. Chọn mini dress: vẫn được vào khu thường nhưng bị organizer nhắc, ảnh kém trang trọng.

### 17.3. Hẹn hò tối người lớn

1. NPC nữ 27 tuổi thích phong cách mysterious noir, ranh giới rõ.
2. Cô tự chọn đầm đen ôm thanh lịch; người chơi khen cụ thể, không chạm khi chưa được đồng ý.
3. Outfit tăng attraction `+2`, nhưng quyết định đi tiếp phụ thuộc trò chuyện, tin tưởng và đồng thuận riêng.

### 17.4. Thiếu niên đi tiệc trường

1. Nhân vật 16 tuổi được mời prom.
2. Picker chỉ hiện lễ phục thiếu niên kín đáo, makeup nhẹ đúng tuổi, giày an toàn.
3. Không hiện archetype night-out/bikini glamour; NPC không bình luận gợi dục.

### 17.5. Cruise gala và boong tàu

1. Ban ngày: resort dress + sandal; gió mạnh nên thêm áo khoác mỏng.
2. Tối captain’s dinner: cocktail dress/suit; giày đế bám vì boong trơn.
3. Nếu mặc đồ bơi vào nhà hàng gala, bị nhắc dress code và gợi ý về cabin thay đồ.

## 18. Thứ tự triển khai

### P0 — phải có để tính là chơi được

- Context resolver + hard gate tuổi/tôn giáo/trường học/bệnh viện/dress code.
- Ma trận 24 bối cảnh, outfit archetype P0, preview cùng identity.
- Tủ đồ cơ bản, mua/thuê/mượn, sạch/bẩn, preset, auto outfit.
- Phản ứng NPC/xã hội, điểm cộng ít, callback ảnh.
- Screenshot desktop/mobile cùng identity ở biển, chùa/nhà thờ, red carpet, công sở, hẹn hò, gym, cruise, bệnh viện/trường học.

### P1 — chiều sâu

- Quốc gia/văn hóa/truyền thống, uniform nghề/thể thao, casino/bar/cruise nhiều hạng.
- Tailor, giặt/sửa, bán lại/quyên góp, quà tặng outfit, NPC style profile.
- Asset pack outfit/hair/makeup, import file thật/rollback.

### P2 — mở rộng

- Fashion show, photoshoot, thương hiệu hư cấu, xu hướng theo năm, phối từng item sâu.
- Outfit theo fandom/event cộng đồng qua pack được duyệt.

## 19. Acceptance tests

### Tuổi, an toàn, tôn giáo

- **ECO-01**: Nhân vật 17 tuổi mở picker biển/tiệc; không thấy outfit gợi cảm, `sensuality=0`, không thoại/pose gợi dục.
- **ECO-02**: Nhân vật vừa đủ 18 tuổi nhưng identity asset là teen; hệ thống chuyển identity trưởng thành cùng gene trước khi mở outfit người lớn.
- **ECO-03**: Nữ 24 tuổi mặc bikini ở biển được chấp nhận; cùng outfit vào chùa bị hard gate và gợi ý che phủ/thay đồ.
- **ECO-04**: Vào nhà thờ/nơi thờ tự yêu cầu che phủ, outfit lịch sự/khăn cấp tại nơi đạt điểm cao; không dùng lễ phục tôn giáo làm đồ gợi cảm.
- **ECO-05**: Học sinh mặc đồng phục đúng trường; outfit club/biển bị chặn trong giờ học.
- **ECO-06**: Bệnh nhân mặc đồ bệnh nhân; khách thăm mặc kín đáo; nhân viên y tế mặc scrubs/PPE đúng khoa.
- **ECO-07**: Tang lễ chặn sequin/màu rực/logo lớn; gợi ý trang phục tang theo văn hóa.
- **ECO-08**: Outfit gợi cảm không tự tăng đồng thuận; NPC vẫn từ chối/đặt ranh giới được.

### Context resolver và scoring

- **ECO-09**: Cùng nhân vật ở biển, chùa, red carpet, công sở nhận 4 outfit khác nhau đúng context.
- **ECO-10**: Red carpet chấm đầm dạ hội cao hơn mini dress club và đồ công sở.
- **ECO-11**: Phỏng vấn tài chính ưu tiên suit/blazer sạch vừa người hơn luxury phô trương.
- **ECO-12**: Gym/thể thao ưu tiên gear vận động; đầm dạ hội/giày cao gót bị cảnh báo/chặn.
- **ECO-13**: Mưa/tuyết/nắng gắt làm outfit không bảo vệ giảm điểm và gây hệ quả comfort/sức khỏe.
- **ECO-14**: Cruise ban ngày dùng resort/cover-up; cruise gala dùng cocktail/suit.
- **ECO-15**: Casino VIP và casino bình dân có dress code khác nhau.
- **ECO-16**: Bar/club chỉ mở outfit night-out cho 18+; vị thành niên không vào bối cảnh người lớn.
- **ECO-17**: Cưới khách tránh trắng lấn cô dâu; cô dâu/chú rể có outfit vai trò riêng.
- **ECO-18**: Hẹn hò cafe và hẹn hò tối nhà hàng sang cho gợi ý khác nhau.
- **ECO-19**: Du lịch phố ưu tiên giày đi bộ/túi chéo; heels cao bị cảnh báo đau chân.
- **ECO-20**: Không có outfit đạt hard gate thì UI đưa thuê/mượn/mua/che phủ/đổi kế hoạch, không phạt oan.

### Identity, gene, văn hóa

- **ECO-21**: Cùng `identity_id/gene_id` mặc 8 outfit vẫn giữ mặt, da, tóc nền, dáng và tuổi.
- **ECO-22**: Con lai Việt–Hàn hiện 🇻🇳 + 🇰🇷 ở hồ sơ/gia phả; outfit có thể áo dài, hanbok cách tân hoặc hiện đại tùy dịp.
- **ECO-23**: Heritage không ép mặc đồ truyền thống và không in cờ lên quần áo ngoài event thể thao/cổ vũ.
- **ECO-24**: Chuyển quốc gia đổi gợi ý khí hậu/dress code nhưng không đổi mặt/gene.
- **ECO-25**: Trang phục truyền thống chỉ xuất hiện đúng dịp/văn hóa, có bản cách tân tôn trọng.
- **ECO-26**: Nhiều dáng người/màu da/tuổi trưởng thành có outfit vừa đẹp; không chỉ một body type.
- **ECO-27**: Người cao tuổi mặc lễ phục đẹp đúng tuổi, không bị trẻ hóa mặt.
- **ECO-28**: NPC đã gặp giữ identity khi đổi outfit; không random mặt mới theo địa điểm.

### Nữ trưởng thành glamour/gợi cảm

- **ECO-29**: Nữ 18+ có ít nhất 16 archetype glamour/gợi cảm P0: red carpet, cocktail, night-out, beach, resort, sporty, office, romantic, noir, minimalist, Y2K, vintage, fusion, creator, private kín đáo.
- **ECO-30**: Bikini có classic/sport/high-waist/one-piece/monokini/tankini/rash guard; NPC kín đáo không bị chấm thấp.
- **ECO-31**: Outfit gợi cảm chỉ hiện ở bối cảnh cho phép; không tự xuất hiện ở chùa/trường học/bệnh viện/tang lễ.
- **ECO-32**: NPC nữ tự chọn mức gợi cảm theo gu/ranh giới; quà tặng không ép mặc.
- **ECO-33**: Pose/camera outfit gợi cảm không explicit, không tập trung bộ phận cơ thể.
- **ECO-34**: Creator glamour 18+ tách khỏi nội dung explicit; outfit không tự tạo doanh thu/thân mật.
- **ECO-35**: Nam trưởng thành có phong cách quyến rũ tương đương theo bối cảnh, không một body type duy nhất.

### Tủ đồ, Shopping, quà tặng

- **ECO-36**: Outfit mua từ Shopping thành item instance, mặc được, giặt/sửa/bán/tặng được.
- **ECO-37**: Event sắp tới gợi ý đồ đã có trước khi gợi ý mua; thuê rẻ hơn mua dạ hội dùng một lần.
- **ECO-38**: Đồ bẩn/hỏng/sai size giảm điểm; sửa/giặt khôi phục hợp lý, không grind.
- **ECO-39**: Tặng outfit đúng gu/size/dịp tăng thân mật ít và tạo callback khi NPC mặc.
- **ECO-40**: Tặng outfit gợi cảm sai gu/ranh giới bị từ chối/ngại, không mua được đồng thuận.
- **ECO-41**: Nhân vật nghèo mặc sạch/vừa/thuê vẫn đạt điểm cao; luxury không tự thắng.
- **ECO-42**: Mua đồ vượt ngân sách tạo áp lực tài chính/nợ theo kinh tế khó.
- **ECO-43**: Uniform trường/bệnh viện/đội thể thao/công ty được cấp và khóa theo vai trò.
- **ECO-44**: Preset outfit lưu theo bối cảnh và dùng lại sau reload/checkpoint/revert.

### UI/UX và hình ảnh

- **ECO-45**: Màn chuẩn bị hiện context, thời tiết, dress code, preview full-body, điểm và cảnh báo.
- **ECO-46**: Ba gợi ý An toàn/Cân bằng/Nổi bật chỉ hiện Nổi bật gợi cảm khi 18+ và bối cảnh cho phép.
- **ECO-47**: Desktop so sánh hai outfit; mobile vuốt thẻ, không tràn ngang, không crop đầu/chân.
- **ECO-48**: Outfit nhất quán ở diorama, live-action, chat crop, điện thoại, mạng xã hội, Life Recap.
- **ECO-49**: Background đúng event, không nền trắng trống, không nhân vật mặc định khi chưa có save.
- **ECO-50**: Asset A/A- mới vào picker chính; B có điều kiện, C/flat/procedural bị quarantine.
- **ECO-51**: Lazy-load outfit theo event; tải lạnh/console/ảnh hỏng đạt ngân sách hiệu năng hiện hành.
- **ECO-52**: Screenshot proof cùng 4 identity mặc 8 bối cảnh desktop/mobile được nộp kèm report.

### Xã hội, cân bằng, callback

- **ECO-53**: Mặc đúng dress code nhận khen cụ thể; mặc lạc bối cảnh nhận nhắc/trêu hợp lý.
- **ECO-54**: Vi phạm hard gate bị nhắc/chặn vào khu vực, có đường sửa ngay.
- **ECO-55**: Attraction/professionalism/confidence từ outfit tuân trần điểm cộng ít, lặp lại giảm dần.
- **ECO-56**: Thay nhiều outfit trong cùng event không farm điểm/phản ứng.
- **ECO-57**: Ảnh outfit bước ngoặt vào kỷ niệm/Life Recap và NPC callback đúng chi tiết.
- **ECO-58**: NPC nhớ outfit quà tặng và mặc lại ở event phù hợp.
- **ECO-59**: Quấy rối không được mô tả là lỗi của outfit; NPC thiếu tôn trọng chịu hệ quả/bị chặn.
- **ECO-60**: Reload/import/revert cùng event không reroll outfit/phản ứng.

### Save, pack, migration

- **ECO-61**: Save cũ load được, identity giữ nguyên, outfit map sang archetype gần nhất, tủ đồ không mất tài sản.
- **ECO-62**: Export `.lifechar` giữ identity/gene/heritage/flags/style/preset và license outfit.
- **ECO-63**: Import outfit pack hợp lệ bằng file thật, preview, cài nguyên tử, reload còn nguyên.
- **ECO-64**: Pack `adult_only` bị chặn gán cho vị thành niên.
- **ECO-65**: Pack lỗi hash/path traversal/script/MIME giả bị chặn và rollback sạch.
- **ECO-66**: Asset không có quyền phân phối chỉ export recipe/metadata, không đóng gói file gốc.

### NPC, gia đình, nghề, tầng lớp

- **ECO-67**: NPC influencer/model/bác sĩ/cầu thủ/giáo viên có tủ đồ khớp nghề/thu nhập.
- **ECO-68**: Gia đình đi cưới/lễ hội phối độ trang trọng; trẻ em mặc đúng tuổi, không thu nhỏ đồ người lớn.
- **ECO-69**: NPC giàu lên/nghèo đi/đổi nghề/chuyển nước làm phong cách thay đổi dần có callback.
- **ECO-70**: NPC nổi tiếng mặc lặp red carpet bị nhận xét; đời thường mặc lại không bị phạt.
- **ECO-71**: Outfit theo mood/tính cách khác nhau giữa hai NPC cùng tuổi/nghề/quốc gia.
- **ECO-72**: Seed simulation nhiều event không có outfit sai tuổi/tôn giáo/bối cảnh hard gate; tỷ lệ lạc bối cảnh mềm được báo cáo riêng.

## 20. Tiêu chí tuyên bố hoàn thành

Chỉ tính hệ outfit theo event là hoàn thành khi builder chứng minh bằng UI thật:

1. Cùng identity mặc đúng ít nhất biển, nơi thờ tự, red carpet, công sở, hẹn hò, gym, cruise, bệnh viện/trường học.
2. Nữ trưởng thành có glamour/bikini/night-out đa dạng; vị thành niên bị khóa gợi cảm tuyệt đối.
3. Dress code/hard gate, tủ đồ/mua/thuê/tặng, phản ứng xã hội và callback chơi được.
4. Desktop/mobile không lỗi console, không ảnh hỏng, không tràn ngang, không crop đầu/chân.
5. Save cũ/reload/import pack/rollback không đổi identity/outfit.
6. Report tách rõ: đã lái UI kiểm chứng, mới có asset/code, chưa đạt/giới hạn. Không tuyên bố >8,5 chỉ dựa trên số archetype hoặc contact sheet.
