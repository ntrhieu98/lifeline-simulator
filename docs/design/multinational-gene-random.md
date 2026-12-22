# Một Đời — Random gene cho cặp hôn nhân đa quốc gia

> Phạm vi: di truyền ngoại hình/trait gia đình, heritage đa quốc gia, avatar painted 2D, biến thiên anh chị em, sinh đôi, nhiều thế hệ và seeded deterministic.  
> Trạng thái: **đặc tả triển khai/nghiệm thu**, không tự nhận đã tích hợp. Không sửa artifact trong tài liệu này.  
> Tài liệu liên quan: `family-nationality-flags.md` — heritage %, cờ, quốc tịch, nơi sinh, ngôn ngữ và văn hóa.

## 0. Chốt yêu cầu

1. Khi hai nhân vật thuộc các quốc gia/nguồn gốc khác nhau kết hôn và có con, gene của con phải được **random có kiểm soát từ cả hai phía**, không sao chép nguyên một cha/mẹ và không random mặt toàn cầu.
2. Ví dụ cha Việt Nam + mẹ Hàn Quốc:
   - Heritage hiển thị `🇻🇳 Việt Nam 50% · 🇰🇷 Hàn Quốc 50%`.
   - Ngoại hình con có thể giống cha ở một số nét, giống mẹ ở nét khác, hoặc nằm giữa hai người.
   - Anh chị em cùng cha mẹ phải **giống nhau như một gia đình nhưng không phải bản sao**.
3. Gene phải truyền tiếp nhiều thế hệ: con của người Việt–Hàn với người Việt có thể thành heritage Việt 75% + Hàn 25%, nhưng từng trait vẫn phân ly ngẫu nhiên; không phải mọi trait đều “75% giống phía Việt”.
4. Random phải **seeded**: cùng save/seed/cha mẹ/thứ tự sinh cho cùng kết quả; reload, mở gia phả, đổi avatar background hoặc revert không reroll gene.
5. Quốc gia không quyết định tính cách, trí tuệ, đạo đức, nghề nghiệp, mức hấp dẫn hay “chất lượng gene”. Chỉ mô phỏng nguồn gốc gia đình và một số trait ngoại hình/thể chất trung tính.

---

## 1. Nguyên tắc mô hình

### 1.1. Tách bốn lớp dữ liệu

| Lớp | Ý nghĩa | Có random lại không |
|---|---|---|
| `heritage` | Tỷ lệ nguồn gốc tổ tiên theo quốc gia/vùng | Không; tính từ cha mẹ |
| `genome` | Allele/polygenic score nội bộ của cá nhân | Không sau khi sinh |
| `phenotype` | Ngoại hình biểu hiện: tông da, tóc, mắt, chiều cao tiềm năng, dáng mặt/cơ thể | Chỉ đổi theo tuổi/môi trường trong giới hạn |
| `presentation` | Tóc cắt/nhuộm, trang điểm, trang phục, cân nặng hiện tại, phụ kiện | Có thể đổi theo đời sống |

- Quốc tịch, nơi sinh, nơi sống và văn hóa **không ghi đè genome**.
- Con nuôi/cha mẹ kế không nhận gene của người nuôi; quan hệ tình cảm/gia đình vẫn đầy đủ.
- Hiến tinh trùng/trứng, mang thai hộ: genome lấy từ người cho giao tử sinh học; người mang thai/người nuôi không tự truyền gene nếu không phải phía sinh học.
- Không biết một phía sinh học: dùng `unknown_founder_genome` seeded và ghi độ tin cậy thấp; không bịa quốc gia.

### 1.2. Không dùng “gene quốc gia” như khuôn mẫu cứng

- Founder của một nước được sinh từ **phân phối đa dạng của vùng/cộng đồng**, không phải một mặt mẫu duy nhất.
- Hai người cùng quốc gia vẫn khác nhau rõ.
- Người đa nguồn gốc không bị ép thành trung bình máy móc của hai khuôn mặt; từng trait phân ly riêng.
- Trait như màu mắt/tóc/da là phân phối gia đình + biến thiên cá nhân, không gắn nhãn “đẹp/xấu”, “thuần/chưa thuần” hay thứ hạng.
- Không mô phỏng bệnh di truyền nghiêm trọng, khuyết tật hoặc nguy cơ sức khỏe như phần thưởng/hình phạt gene. Nếu sau này có tiền sử gia đình, phải là hệ y tế riêng, có xác suất, phòng ngừa và không dùng để chọn lọc con.

### 1.3. Tính cách không di truyền trực tiếp

- Không có gene “thông minh”, “lãnh đạo”, “chung thủy”, “hướng ngoại” truyền nguyên trạng.
- Có thể có `temperament_seed` rất nhẹ cho nhịp sinh học/độ nhạy cảm ban đầu, nhưng tính cách trưởng thành chủ yếu do nuôi dạy, biến cố, quan hệ và lựa chọn.
- Sở thích nghề nghiệp, ngôn ngữ, tôn giáo, văn hóa và gu thẩm mỹ học từ môi trường, không nằm trong genome.

---

## 2. Mô hình dữ liệu

```ts
type CountryCode = string;
type OriginRegion =
  | "southeast_asia" | "east_asia" | "south_asia" | "central_asia"
  | "middle_east" | "europe" | "africa" | "north_america"
  | "latin_america" | "oceania";

interface HeritageShare {
  country_code: CountryCode;
  share: number;                 // 0..1, tổng = 1
  confidence: "known" | "family_record" | "estimated" | "unknown";
}

interface AllelePair<T extends string = string> {
  maternal: T;
  paternal: T;
  source: "inherited" | "founder" | "unknown_founder" | "mutation";
}

interface PolygenicTrait {
  // Điểm tiềm năng chuẩn hóa, thường -3..+3; không hiển thị thô cho người chơi.
  genetic_value: number;
  // Phần biến thiên phát triển/môi trường đã khóa khi sinh/trưởng thành.
  developmental_noise: number;
  confidence: number;            // 0..1, thấp hơn nếu cha mẹ unknown
}

interface PersonGenome {
  person_id: string;
  gene_id: string;
  genome_seed: string;
  genome_version: number;

  biological_parent_ids: [string | null, string | null];
  conception_id: string;
  sibling_group_id?: string;
  twin_group_id?: string;
  twin_type?: "monozygotic" | "dizygotic" | null;

  heritage: HeritageShare[];

  categorical: {
    eye_color: AllelePair<"brown" | "hazel" | "green" | "blue" | "gray" | "amber">;
    hair_color_base: AllelePair<"black" | "dark_brown" | "brown" | "auburn" | "blond" | "red">;
    hair_texture: AllelePair<"straight" | "wavy" | "curly" | "coily">;
    freckles: AllelePair<"none" | "light" | "visible">;
    dimples: AllelePair<"none" | "one_side" | "both">;
    earlobe: AllelePair<"attached" | "free">;
    cleft_chin: AllelePair<"none" | "subtle" | "visible">;
  };

  polygenic: {
    skin_tone: PolygenicTrait;       // thang liên tục, không theo nhãn chủng tộc
    height_potential: PolygenicTrait;
    body_frame: PolygenicTrait;
    face_width: PolygenicTrait;
    jaw_definition: PolygenicTrait;
    cheekbone: PolygenicTrait;
    nose_bridge: PolygenicTrait;
    nose_width: PolygenicTrait;
    lip_fullness: PolygenicTrait;
    eye_size: PolygenicTrait;
    brow_density: PolygenicTrait;
    hair_density: PolygenicTrait;
    hairline: PolygenicTrait;
    shoulder_width: PolygenicTrait;
    limb_proportion: PolygenicTrait;
    aging_pace: PolygenicTrait;      // chỉ ảnh hưởng mốc ngoại hình, không tuổi thọ cứng
  };

  avatar_match: {
    identity_id: string;             // chỉ 530 identity painted A
    origin_region: OriginRegion;
    country_preset?: string;
    feature_vector_version: number;
    match_score: number;
    locked_at: string;
  };
}
```

### 2.1. Founder genome

Founder là người không có cha mẹ trong dữ liệu game: nhân vật khởi tạo, NPC random, tổ tiên sinh sẵn.

```ts
interface FounderGenomeProfile {
  country_code?: CountryCode;
  origin_regions: Array<{ region: OriginRegion; weight: number }>;
  trait_distributions: Record<string, { mean: number; sd: number; min: number; max: number }>;
  categorical_weights: Record<string, Record<string, number>>;
  diversity_floor: number;
}
```

Quy tắc:

- Phân phối founder lấy từ vùng/cộng đồng và heritage đã biết, có độ lệch đủ lớn để cùng một nước không sinh ra các bản sao.
- Quốc gia đa cộng đồng dùng hỗn hợp nhiều vùng; không gán 100% một vùng nếu không phù hợp.
- Nếu nhân vật chọn avatar trước, genome founder được suy ngược gần đúng từ feature vector của identity đã chọn; không random một genome mâu thuẫn rõ với mặt.
- Nếu random nhân vật trước, sinh genome rồi mới match avatar.
- Founder của cặp đa quốc gia vẫn giữ genome riêng; kết hôn không trộn genome của vợ/chồng.

---

## 3. Thuật toán sinh con seeded

### 3.1. Seed hierarchy

Mỗi lần thụ thai/sinh con có `conception_id` ổn định. Seed con suy ra bằng hash:

```text
child_seed = hash(
  save_seed,
  conception_id,
  biological_parent_a.person_id,
  biological_parent_b.person_id,
  birth_order_in_conception,
  genome_version
)
```

Các stream con độc lập:

```text
heritage_stream  -> chỉ kiểm tra/làm tròn, không random heritage
meiosis_a_stream -> chọn allele từ phía A
meiosis_b_stream -> chọn allele từ phía B
polygenic_stream -> segregation + developmental noise
phenotype_stream -> biểu hiện trait
avatar_stream    -> tie-break khi nhiều identity điểm gần nhau
event_stream     -> biến cố đời sống, tách khỏi gene
```

- Không dùng `Math.random()` trực tiếp cho gene.
- Reload trước/sau sinh không đổi kết quả.
- Revert về trước khi sinh rồi đi lại đúng cùng `conception_id` cho cùng genome; nếu người chơi tạo nhánh và thụ thai ở thời điểm/bối cảnh khác, đó là `conception_id` mới.
- Import/export giữ nguyên `gene_id`, seed và genome; không sinh lại.
- Migration nâng `genome_version` phải giữ phenotype/avatar đã khóa, chỉ bổ sung field thiếu.

### 3.2. Heritage

```text
heritage_child[country] =
  (heritage_parent_a[country] + heritage_parent_b[country]) / 2
```

- Heritage là kỳ vọng phả hệ, không random theo từng trait.
- UI hiển thị tối đa hai cờ chính trên card nhỏ; hồ sơ chi tiết liệt kê mọi share từ 1% trở lên, phần nhỏ hơn gom “nguồn gốc khác” nhưng save vẫn giữ số đầy đủ.
- Ví dụ Việt + Hàn = 50/50; Việt–Hàn + Việt = 75/25; Việt–Pháp + Hàn–Nhật = 25/25/25/25.

### 3.3. Trait phân loại: chọn allele từ mỗi phía

Với mỗi trait phân loại:

1. Phía A truyền một trong hai allele của mình với xác suất 50/50.
2. Phía B truyền một trong hai allele của mình với xác suất 50/50.
3. Phenotype suy ra bằng bảng biểu hiện mềm, không chỉ trội/lặn tuyệt đối.
4. Đột biến thẩm mỹ cực hiếm, tối đa 0,1% mỗi trait và không tạo trait gây hại; chủ yếu để tránh mọi thế hệ giống hệt.

Ví dụ màu mắt:

- Cha nâu/nâu + mẹ nâu/xanh: con thường mắt nâu, một phần nhỏ hazel/xanh tùy allele ẩn và polygenic modifier.
- Hai cha mẹ mắt nâu vẫn có thể có con mắt sáng hơn nếu cả hai mang allele ẩn; game không coi đó là lỗi hay sự kiện ngoại tình.
- Không dùng màu mắt/tóc để suy luận quan hệ cha con trong gameplay.

### 3.4. Trait liên tục/polygenic

Không lấy trung bình cứng của cha mẹ. Dùng:

```text
mid_parent = (genetic_value_a + genetic_value_b) / 2
segregation_sd = base_sd * sqrt(1 - relatedness_penalty)
child_genetic_value = clamp(
  mid_parent + normal(0, segregation_sd),
  trait_min,
  trait_max
)
phenotype_value = child_genetic_value + developmental_noise + environment_modifier
```

Chuẩn đề xuất:

- `base_sd` khoảng 0,45–0,70 tùy trait.
- Anh chị em ruột tương quan phenotype khoảng 0,35–0,60 cho trait liên tục.
- Con với mỗi cha/mẹ tương quan khoảng 0,35–0,55.
- Người không họ hàng tương quan gần 0 sau khi kiểm soát vùng/tuổi/giới trình bày.
- `environment_modifier` chỉ áp dụng trait phù hợp: dinh dưỡng/sức khỏe cho chiều cao, nắng cho tông da biểu hiện tạm thời, cân nặng/luyện tập cho dáng hiện tại; không sửa genome.

### 3.5. Liên kết trait và recombination

- Một số trait gần nhau có tương quan nhẹ: màu tóc–lông mày, độ dày tóc–lông mày, bề rộng mặt–gò má–hàm, chiều cao–vai–tỷ lệ chi.
- Recombination phá liên kết dần qua thế hệ; không truyền nguyên “gói mặt cha” hoặc “gói mặt mẹ”.
- Mỗi con có tổ hợp riêng: có thể mắt/tóc giống mẹ, hàm/mũi giống cha, chiều cao vượt cả hai hoặc thấp hơn cả hai trong giới hạn hợp lý.

---

## 4. Bảng trait và cách biểu hiện

| Nhóm | Trait | Di truyền | Biểu hiện theo tuổi/môi trường |
|---|---|---|---|
| Da | Tông da nền, undertone, tàn nhang, nốt ruồi | Polygenic + allele | Nắng/mùa đổi nhẹ; không đổi identity |
| Mắt | Màu mắt, kích thước, độ sâu, mí/nếp mí mô tả trung tính | Allele + polygenic | Trẻ sơ sinh chưa rõ; ổn định dần |
| Tóc | Màu nền, độ xoăn, độ dày, đường chân tóc | Allele + polygenic | Kiểu cắt/nhuộm là presentation; bạc tóc theo tuổi |
| Mặt | Bề rộng mặt, gò má, hàm, cằm, mũi, môi, lông mày | Polygenic tương quan | Tỷ lệ trẻ em khác người lớn nhưng cùng gene |
| Cơ thể | Chiều cao tiềm năng, khung xương, vai, tỷ lệ chi | Polygenic | Dinh dưỡng/bệnh/tuổi dậy thì ảnh hưởng biểu hiện |
| Dấu riêng | Lúm đồng tiền, dái tai, cằm chẻ, nốt ruồi vị trí | Allele/seeded | Giữ ổn định để nhận diện gia đình |
| Lão hóa | Tốc độ bạc tóc/nếp nhăn biểu hiện | Polygenic nhẹ | Lối sống/nắng/thuốc lá ảnh hưởng presentation, không khóa tuổi thọ |

Giới hạn:

- Không có trait “đẹp”, “xấu”, “quyến rũ bẩm sinh”, “thông minh”, “thể thao bẩm sinh” trong genome.
- Sức khỏe/thể lực hiện tại là trạng thái đời sống; gene chỉ có thể là một yếu tố nhỏ, không quyết định nghề hay tuổi thọ.
- Giới tính sinh học/giới trình bày không bị suy diễn từ quốc gia; avatar chọn theo hồ sơ nhân vật và tuổi.

---

## 5. Avatar matching cho con lai

### 5.1. Feature vector của kho avatar

Mỗi identity painted A cần metadata nội bộ:

```ts
interface AvatarFeatureVector {
  identity_id: string;
  origin_region: OriginRegion;
  country_preset?: string;
  age_bands: string[];
  presentation: string;
  skin_tone: number;
  hair_color: string;
  hair_texture: string;
  eye_color: string;
  face_width: number;
  jaw_definition: number;
  cheekbone: number;
  nose_bridge: number;
  nose_width: number;
  lip_fullness: number;
  eye_size: number;
  brow_density: number;
  body_frame: number;
  quality_grade: "A";
}
```

- Metadata chỉ dùng để match, không hiển thị nhãn phân loại nhạy cảm cho người chơi.
- Chỉ match trong allowlist 530 identity painted A; chặn B/C, procedural, flat-vector, fashion SVG.
- Nếu kho thiếu identity trung gian cho một tổ hợp lai, ghi coverage gap và chọn identity A gần nhất; không dùng mặt sai tuổi/giới trình bày chỉ để đủ số.

### 5.2. Điểm match

```text
match_score =
  0.30 * phenotype_distance
+ 0.20 * heritage_region_distance
+ 0.15 * parent_resemblance_distance
+ 0.15 * age_presentation_fit
+ 0.10 * hair_eye_fit
+ 0.10 * sibling_distinctness_penalty
```

Điểm càng thấp càng tốt. Quy tắc:

1. Lọc cứng theo tuổi/mốc phát triển và giới trình bày phù hợp.
2. Ưu tiên identity có vùng/preset nằm trong heritage của con; con 50/50 được xét cả hai phía và identity trung gian đã QC.
3. Phenotype của con quan trọng hơn cờ: con Việt–Hàn giống phía Hàn hơn vẫn hiện đủ hai cờ 50/50.
4. Không chọn cùng `identity_id` cho anh chị em ruột trừ sinh đôi cùng trứng ở mốc rất nhỏ và vẫn cần dấu phân biệt; mặc định mỗi người một identity.
5. Tránh lặp identity trong cùng gia phả 3 thế hệ nếu kho còn lựa chọn đạt ngưỡng.
6. Tie-break bằng `avatar_stream` seeded, không reroll khi reload.
7. Khóa `identity_id + gene_id + seed` vào save; lớn lên đổi mốc tuổi của cùng identity/gene.

### 5.3. Sticker/part và background

- Tóc/trang phục/phụ kiện sticker là presentation, không thay genome.
- Nếu đổi màu tóc nhuộm, hồ sơ vẫn giữ màu tóc nền gene.
- Background lung linh random ổn định theo `person_id + context`; không dùng background để gợi ý quốc tịch sai.
- Trang phục truyền thống chỉ theo dịp/văn hóa gia đình, không mặc định mọi con lai phải mặc đồ của cả hai nước.

### 5.4. Tiến hóa tuổi

- Sơ sinh: em bé thật trong nôi/quấn khăn; gene đã khóa nhưng phenotype chưa biểu hiện đầy đủ.
- Nhũ nhi/chập chững/mẫu giáo/tiểu học: tỷ lệ mặt/cơ thể trẻ em, không trang điểm/tóc idol.
- Thiếu niên: chiều cao/dáng mặt tiến gần phenotype trưởng thành.
- Trưởng thành: biểu hiện đầy đủ nhất.
- Trung niên/cao tuổi: bạc tóc, nếp nhăn, dáng cơ thể theo `aging_pace` + lối sống; vẫn nhận ra cùng người.
- Không random lại identity ở bất kỳ mốc tuổi nào.

---

## 6. Anh chị em, sinh đôi và quan hệ họ hàng

### 6.1. Anh chị em ruột

- Cùng cha mẹ sinh học, mỗi lần thụ thai là stream meiosis riêng.
- Heritage % giống nhau, genome khác nhau.
- Mức giống nhau mục tiêu:
  - Ít nhất 60% cặp anh chị em chia sẻ từ 2 dấu/trait dễ nhận ra: màu tóc, tông da gần, dáng mặt, lúm đồng tiền, lông mày hoặc khung cơ thể.
  - Không quá 5% cặp anh chị em không phải sinh đôi có phenotype gần như bản sao.
  - Không quá 5% cặp anh chị em trông hoàn toàn không liên quan khi xét feature vector.
- Thứ tự sinh không làm con đầu “thuần” hơn hay con sau “lai” hơn.

### 6.2. Sinh đôi

- **Cùng trứng**: genome gần như giống hệt, heritage giống hệt; phenotype có developmental noise nhỏ, dấu riêng/vị trí nốt ruồi/kiểu tóc presentation khác để phân biệt. Avatar có thể cùng họ identity nhưng phải có biến thể nhận diện; không dùng hai card giống hệt không nhãn.
- **Khác trứng**: như anh chị em ruột sinh cùng lần; genome phân ly độc lập.
- Sinh ba trở lên: mỗi thai có `birth_order_in_conception` và stream riêng, trừ nhóm cùng trứng được khai báo rõ.
- Tỷ lệ sinh đôi có thể tăng nhẹ theo tuổi mẹ/tiền sử gia đình trong mô phỏng, nhưng không thành cơ chế farm nhân vật.

### 6.3. Anh chị em cùng cha khác mẹ/cùng mẹ khác cha

- Chỉ phía chung truyền allele; phía còn lại lấy từ cha/mẹ sinh học tương ứng.
- Heritage tính theo đúng hai phía sinh học của từng người.
- UI gia phả phân biệt quan hệ sinh học, pháp lý và nuôi dưỡng khi mở chi tiết.

### 6.4. Họ hàng gần và đa dạng gene

- Game không khuyến khích quan hệ cận huyết. Nếu dữ liệu gia phả có họ hàng gần kết hôn theo bối cảnh lịch sử/người chơi cố tình tạo, hệ thống phải cảnh báo quan hệ và không biến thành cơ chế tối ưu gene.
- `relatedness` chỉ dùng để giảm đa dạng phenotype trong mô phỏng và kiểm tra trùng lặp; không gán bệnh/tật như hình phạt.
- NPC random không được vô tình sinh ra là họ hàng gần của nhân vật chính nếu bối cảnh hẹn hò không cho phép.

---

## 7. Random cặp hôn nhân đa quốc gia

Gene chỉ bắt đầu khi có con; việc hình thành cặp đôi phải có bối cảnh:

```text
P(partner_country) ∝
  residence_mix
+ migration_history
+ study/work_network
+ language_overlap
+ family_network
+ travel_history
+ era_openness
+ city_diversity
```

Quy tắc:

- Không random đều 250 quốc gia. Người sống ở thành phố quốc tế, du học, làm việc nước ngoài, du lịch dài ngày hoặc có gia đình đa quốc gia có xác suất gặp bạn đời nước ngoài cao hơn.
- Người sống cả đời ở thị trấn nhỏ vẫn có thể kết hôn người nước ngoài qua di cư/lao động/mạng, nhưng cần sự kiện giải thích.
- Mỗi hôn nhân quốc tế lưu: nơi gặp, ngôn ngữ chung, ai di cư, giấy tờ cư trú, phản ứng gia đình và ký ức callback.
- Bạn đời nước ngoài là NPC thật có genome, gia đình, nghề, tài sản, ngôn ngữ và ranh giới riêng; không chỉ là “nguồn gene”.
- Kết hôn không tự đổi heritage/quốc tịch của hai người; quốc tịch/cư trú xử lý theo luật mô phỏng từng nước.
- Ly hôn/tái hôn tạo nhánh gia phả mới; con của mỗi cặp dùng đúng cha mẹ sinh học.

---

## 8. Ví dụ chuẩn

### 8.1. Việt Nam + Hàn Quốc

```text
Cha: heritage Việt Nam 100%, tóc đen thẳng, hàm rõ, chiều cao tiềm năng +0,4
Mẹ: heritage Hàn Quốc 100%, tóc nâu sẫm gợn nhẹ, gò má cao, chiều cao tiềm năng -0,1

Con 1:
- Heritage: Việt Nam 50% · Hàn Quốc 50%
- Tóc đen gợn nhẹ, hàm giống cha, gò má giống mẹ
- Chiều cao tiềm năng +0,35
- Avatar: identity A vùng Đông Á/Đông Nam Á trung gian, khóa gene

Con 2:
- Heritage: Việt Nam 50% · Hàn Quốc 50%
- Tóc nâu sẫm thẳng, mặt hẹp hơn, môi giống mẹ, lông mày giống cha
- Chiều cao tiềm năng -0,25
- Avatar khác anh/chị nhưng cùng họ ngoại hình
```

UI card:

```text
[Avatar] Nguyễn Ji-woo
🇻🇳 Việt Nam 50% · 🇰🇷 Hàn Quốc 50%
Quốc tịch: Việt Nam · Đang sống: Seoul
```

Tên gọi có thể pha trộn theo lựa chọn cha mẹ/văn hóa gia đình; không tự ép tên hai nước cho mọi con lai.

### 8.2. Ba thế hệ

```text
Ông Việt Nam 100% + Bà Hàn Quốc 100%
→ Cha Việt 50% / Hàn 50%
Cha + Mẹ Việt Nam 100%
→ Con Việt 75% / Hàn 25%
```

- Cờ card nhỏ: `🇻🇳 75% · 🇰🇷 25%`.
- Trait tóc/mắt/mặt vẫn có thể giống phía Hàn hơn ở một số nét do phân ly allele; không coi là mâu thuẫn với 75/25.
- Nếu thế hệ sau kết hôn người Pháp: heritage thành Việt 37,5% · Hàn 12,5% · Pháp 50%.

### 8.3. Bốn nguồn gốc

```text
Cha Việt 50% / Pháp 50%
Mẹ Hàn 50% / Nhật 50%
Con: Việt 25% · Pháp 25% · Hàn 25% · Nhật 25%
Card nhỏ: 🇻🇳 🇫🇷 +2
Hồ sơ: liệt kê đủ bốn nước và tỷ lệ
```

---

## 9. UI/UX hiển thị gene và gia phả

### 9.1. Card gia phả

- Avatar painted A, tên, tuổi, quan hệ, cờ heritage chính và % nếu đa nguồn gốc.
- Quốc tịch hiện riêng bằng nhãn giấy tờ khi khác heritage hoặc khi mở chi tiết.
- Không hiện điểm gene thô, allele, “độ thuần”, “chất lượng” hay xếp hạng ngoại hình.
- Tooltip cờ: “Nguồn gốc gia đình”, phân biệt với “Quốc tịch”.

### 9.2. Hồ sơ nhân vật

Hiển thị ngôn ngữ đời thường:

```text
Nguồn gốc: Việt Nam 50% · Hàn Quốc 50%
Giống gia đình: tóc gợn nhẹ giống mẹ, hàm rõ giống cha
Ngôn ngữ nhà: tiếng Việt, tiếng Hàn
Văn hóa gia đình: Tết, Chuseok, ẩm thực Việt–Hàn
```

- “Giống gia đình” chỉ chọn 2–4 nét dễ nhận ra, tính từ phenotype so với cha mẹ.
- Không khẳng định chắc chắn y học; dùng nhãn mô phỏng game.
- Người chơi có thể ẩn heritage % nếu muốn UI gọn, nhưng dữ liệu vẫn giữ.

### 9.3. Tạo nhân vật/random gia phả

- Random gia phả có thể sinh ông bà/cha mẹ đa quốc gia theo bối cảnh; preview hiện cây nhỏ, cờ và avatar đúng vùng.
- Nút random lại trước khi bắt đầu tạo `conception_id`/seed mới; sau khi đã vào đời sống, không có nút reroll gene con.
- Custom nhân vật: chọn quốc gia/avatar trước thì genome founder suy từ avatar; chọn heritage lai thì avatar match theo phenotype sinh ra.
- Không cho chọn từng allele của con như cửa hàng gene; người chơi chỉ quyết định quan hệ, thời điểm, nuôi dạy và presentation.

---

## 10. Kiểm chứng thống kê và cân bằng

### 10.1. Simulation bắt buộc trước khi chấm cao

Chạy tối thiểu:

- 10.000 con từ 100 cặp founder đa quốc gia khác nhau.
- 1.000 gia đình có từ 2–4 anh chị em ruột.
- 200 gia đình ba thế hệ lai tiếp.
- 100 cặp sinh đôi cùng trứng và 100 cặp khác trứng.
- 50 save migration/import/export/reload/revert.

Chỉ số cần báo cáo:

- Phân phối heritage đúng công thức, tổng luôn 100%.
- Tương quan phenotype con–cha, con–mẹ, anh chị em.
- Tỷ lệ anh chị em gần bản sao và tỷ lệ trông không liên quan.
- Tỷ lệ identity avatar trùng trong gia đình/gia phả.
- Coverage avatar theo vùng/tuổi/giới trình bày; số trường hợp phải fallback xa.
- Tỷ lệ trait cực đoan ngoài khoảng cha mẹ; phải có nhưng không quá thường xuyên.
- 0 lần reroll khi reload/import/revert cùng conception.

### 10.2. Ngưỡng đề xuất

| Chỉ số | Ngưỡng đạt |
|---|---:|
| Heritage tổng | 100% ± 0,0001 |
| Tương quan trait liên tục con–mỗi cha/mẹ | 0,35–0,55 |
| Tương quan anh chị em ruột | 0,35–0,60 |
| Anh chị em không sinh đôi gần bản sao | ≤5% |
| Anh chị em trông không liên quan | ≤5% |
| Trùng identity anh chị em ruột | 0% mặc định |
| Trùng identity trong gia phả 3 thế hệ | ≤2% khi kho còn lựa chọn |
| Avatar ngoài allowlist A | 0 |
| Reroll gene cùng seed/conception | 0 |
| Trait ngoài min/max hợp lệ | 0 |

---

## 11. Acceptance tests

### Seed và dữ liệu

- **MGENE-01**: Cùng save seed, cha mẹ và `conception_id` sinh lại cho cùng genome/phenotype/avatar.
- **MGENE-02**: Reload trước và sau sinh không đổi gene, heritage, identity hoặc dấu riêng.
- **MGENE-03**: Export/import `.lifechar`/save bundle giữ nguyên `gene_id`, genome và avatar.
- **MGENE-04**: Revert rồi đi lại cùng conception không reroll; conception mới ở nhánh khác có seed mới.
- **MGENE-05**: Migration save cũ bổ sung genome từ avatar/heritage đã khóa, không đổi mặt nhân vật.
- **MGENE-06**: Hai tab cùng save không sinh hai genome khác nhau cho cùng một conception.
- **MGENE-07**: Đổi background, trang phục, tóc nhuộm hoặc quốc tịch không sửa genome.
- **MGENE-08**: Unknown parent dùng unknown founder seeded và ghi confidence thấp, không bịa cờ.

### Heritage đa quốc gia

- **MGENE-09**: Việt 100% + Hàn 100% cho con Việt 50% + Hàn 50%.
- **MGENE-10**: Việt–Hàn 50/50 + Việt 100% cho con Việt 75% + Hàn 25%.
- **MGENE-11**: Việt–Pháp + Hàn–Nhật cho con bốn nguồn gốc 25% mỗi nước.
- **MGENE-12**: Tổng heritage luôn 100% sau làm tròn hiển thị.
- **MGENE-13**: Card nhỏ hiện tối đa hai cờ chính và `+n`; hồ sơ hiện đủ danh sách.
- **MGENE-14**: Quốc tịch/nơi sinh/nơi sống khác heritage không ghi đè cờ nguồn gốc.
- **MGENE-15**: Con nuôi giữ heritage sinh học đã biết, không nhận cờ/gene cha mẹ nuôi.
- **MGENE-16**: Cha mẹ kế không truyền gene cho con riêng.
- **MGENE-17**: Hiến giao tử/mang thai hộ dùng đúng phía sinh học cho genome và đúng phía pháp lý/nuôi dưỡng cho gia phả.

### Trait inheritance

- **MGENE-18**: Mỗi trait phân loại nhận một allele từ mỗi phía sinh học.
- **MGENE-19**: Allele ẩn có thể biểu hiện ở thế hệ sau mà không bị coi là lỗi quan hệ.
- **MGENE-20**: Trait liên tục không chỉ là trung bình cứng của cha mẹ; có segregation noise seeded.
- **MGENE-21**: Con có thể cao/thấp hơn cả hai cha mẹ trong giới hạn hợp lý.
- **MGENE-22**: Trait tương quan nhẹ như tóc–lông mày, mặt–gò má–hàm không truyền nguyên gói.
- **MGENE-23**: Đột biến thẩm mỹ, nếu có, ≤0,1% mỗi trait và không gây hại.
- **MGENE-24**: Môi trường chỉ đổi phenotype/presentation phù hợp, không sửa genome.
- **MGENE-25**: Không có gene trí tuệ, đạo đức, nghề nghiệp, chung thủy hay hấp dẫn.
- **MGENE-26**: Tính cách trưởng thành không sao chép trực tiếp từ cha mẹ qua genome.
- **MGENE-27**: Founder cùng quốc gia có biến thiên rõ, không sinh bản sao hàng loạt.
- **MGENE-28**: Founder quốc gia đa cộng đồng dùng phân phối nhiều vùng phù hợp.

### Avatar matching

- **MGENE-29**: Con lai được xét identity từ cả hai phía heritage và identity trung gian đã QC.
- **MGENE-30**: Phenotype con quan trọng hơn cờ khi match avatar.
- **MGENE-31**: Chỉ dùng 530 identity painted A; B/C/procedural/flat-vector bị chặn.
- **MGENE-32**: Avatar đúng mốc tuổi và giới trình bày; sơ sinh là em bé thật.
- **MGENE-33**: Lớn lên giữ cùng identity/gene, không đổi vùng nguồn gốc.
- **MGENE-34**: Anh chị em ruột mặc định không trùng identity.
- **MGENE-35**: Gia phả ba thế hệ hạn chế trùng identity khi kho còn lựa chọn.
- **MGENE-36**: Thiếu identity trung gian phải ghi coverage gap, không lấp bằng mặt sai tuổi/giới.
- **MGENE-37**: Sticker tóc/trang phục đổi presentation nhưng không đổi màu tóc nền gene.
- **MGENE-38**: Background lung linh không che mặt và không gợi ý quốc tịch sai.

### Anh chị em và sinh đôi

- **MGENE-39**: Anh chị em ruột cùng heritage % nhưng genome/phenotype khác nhau.
- **MGENE-40**: Ít nhất 60% cặp anh chị em chia sẻ từ hai nét gia đình dễ nhận ra trong simulation.
- **MGENE-41**: Anh chị em không sinh đôi gần bản sao ≤5%.
- **MGENE-42**: Anh chị em trông không liên quan ≤5% theo feature vector.
- **MGENE-43**: Sinh đôi cùng trứng genome gần giống hệt nhưng có dấu/presentation phân biệt.
- **MGENE-44**: Sinh đôi khác trứng phân ly như anh chị em ruột.
- **MGENE-45**: Anh chị em cùng cha khác mẹ/cùng mẹ khác cha chỉ chia sẻ phía sinh học chung.
- **MGENE-46**: Thứ tự sinh không đổi heritage % hay mức “lai”.
- **MGENE-47**: NPC hẹn hò không vô tình là họ hàng gần bị cấm bởi bối cảnh.

### Cặp đôi đa quốc gia và UI

- **MGENE-48**: Xác suất bạn đời nước ngoài phụ thuộc nơi sống/di cư/học tập/nghề/ngôn ngữ/thời đại.
- **MGENE-49**: Không random đều 250 quốc gia cho mọi nhân vật.
- **MGENE-50**: Hôn nhân quốc tế lưu nơi gặp, ngôn ngữ chung, di cư và ký ức callback.
- **MGENE-51**: Bạn đời nước ngoài có genome/gia đình/nghề/tài sản/ranh giới riêng.
- **MGENE-52**: Kết hôn không tự trộn genome vợ/chồng hoặc đổi heritage của họ.
- **MGENE-53**: Card gia phả hiện avatar, cờ heritage, % và quan hệ rõ trên desktop/mobile.
- **MGENE-54**: Hồ sơ tách nguồn gốc, quốc tịch, nơi sinh, nơi sống, ngôn ngữ và văn hóa.
- **MGENE-55**: Hồ sơ “giống gia đình” hiện 2–4 nét đời thường, không hiện điểm gene thô.
- **MGENE-56**: Không hiện “độ thuần”, xếp hạng gene hoặc nhãn đẹp/xấu bẩm sinh.
- **MGENE-57**: Random gia phả preview hiện cây/cờ/avatar đúng vùng trước khi bắt đầu.
- **MGENE-58**: Sau khi vào đời sống không có nút reroll gene con.

### Thống kê và hiệu năng

- **MGENE-59**: Simulation 10.000 con đa quốc gia đạt ngưỡng tương quan/trùng lặp ở mục 10.
- **MGENE-60**: Sinh gene/avatar match không làm chậm UI; tính một lần khi sinh, cache theo `person_id`.
- **MGENE-61**: Gia phả lớn lazy-load avatar; không tải toàn bộ 530 identity chỉ để mở cây.
- **MGENE-62**: Báo cáo coverage gap avatar theo vùng/tuổi/giới để bổ sung asset, không che giấu bằng fallback sai.

---

## 12. Giới hạn và việc builder phải chứng minh

1. Đây là mô phỏng game đơn giản hóa, không phải tư vấn di truyền/y học.
2. Kho 530 identity painted A có thể thiếu tổ hợp trung gian cho một số cặp vùng/tuổi/giới; builder phải báo coverage thật thay vì tuyên bố mọi con lai đều có mặt riêng hoàn hảo.
3. Feature vector avatar cần QC thủ công/bán tự động; metadata sai sẽ làm con lai match mặt không liên quan cha mẹ.
4. Chỉ tính hoàn thành khi builder lái UI thật: random gia phả Việt–Hàn, sinh hai con, mở cây gia phả desktop/mobile, reload/import/revert và kiểm tra gene/avatar/cờ không đổi.
5. Screenshot nghiệm thu tối thiểu:
   - Cây gia phả ba thế hệ Việt–Hàn–Việt.
   - Hai anh chị em con lai khác nhau nhưng cùng họ ngoại hình.
   - Hồ sơ con lai tách heritage/quốc tịch/nơi sinh/nơi sống.
   - Sinh đôi cùng trứng/khác trứng.
   - Save cũ sau migration không đổi mặt.
