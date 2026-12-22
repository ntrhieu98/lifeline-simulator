# Một Đời · Identity Consistency Match

## 0. Mục đích và nguyên tắc không thương lượng

Tài liệu này là chuẩn thiết kế/QC để **mọi hình ảnh của cùng một nhân vật phải match với nhau**, không bị lệch sang nhân vật khác khi đổi màn hình, trang phục, bối cảnh, sự kiện, phong cách render hoặc tuổi.

Áp dụng cho nhân vật chính, NPC có tên, người thân, bạn đời, con cái, đồng nghiệp bền vững và mọi nhân vật người chơi có thể gặp lại. Áp dụng trên:

- tạo nhân vật và preview;
- profile/hồ sơ;
- Quan hệ/dating;
- chat/điện thoại/mạng xã hội;
- gia đình/gia phả;
- Khám phá/scene/live-action;
- outfit theo event;
- hôn lễ, đám tang, đám tiệc và mọi ceremony;
- ảnh kỷ niệm, Life Recap, timeline, album;
- import/export nhân vật và asset pack cộng đồng.

### 0.1. Luật cứng

1. **Một người = một `person_id` = một identity bundle đã khóa.** Không random lại mặt theo surface, event, outfit, lần mở màn hình, reload, revert hoặc import.
2. **Cấm dùng ảnh event random khác mặt cho cùng NPC.** Ảnh trong thư viện event/photoreal/Douyin/ceremony nếu chưa gắn `identity_id` chỉ là **archetype/reference/anonymous illustration**, không được gán cho nhân vật có tên.
3. Đổi outfit, makeup, kiểu tóc tạm thời, pose, background, ánh sáng, crop hoặc phong cách painted/photoreal **không được đổi cấu trúc mặt, tông da nền, màu mắt nền, dáng cơ thể nền, dấu vết nhận diện hoặc tuổi biểu kiến ngoài tiến hóa hợp lệ**.
4. Nếu chưa có variant đúng identity cho event, resolver phải dùng **cutout/portrait của chính identity đó** ghép trên background/event plate trống người, hoặc dùng khung scene không lộ mặt người khác. **Không fallback sang mặt khác**, kể cả mặt “giống giống”, cùng quốc gia, cùng archetype hay cùng outfit.
5. Variant mới chỉ vào runtime khi manifest, hash, age gate, dress code và QC identity đều đạt. Variant bị reject phải bị quarantine, không được âm thầm thay bằng ảnh gần giống.
6. Tuổi tiến hóa là thay đổi có kiểm soát theo cùng gene/identity; không phải cơ hội random một người mới ở mỗi mốc tuổi.
7. Anh chị em/con cái có thể giống cha mẹ theo gene nhưng vẫn là identity riêng. Chỉ sinh đôi cùng trứng mới được phép rất giống; vẫn phải có `person_id` và dấu phân biệt ổn định nếu gameplay cần phân biệt.
8. Không dùng nhận diện khuôn mặt để nhận diện người thật. QC embedding/landmark trong tài liệu này chỉ dùng nội bộ trên nhân vật hư cấu/asset của game để kiểm tra tính nhất quán; không lưu template sinh trắc của người thật vào save.

### 0.2. Định nghĩa “match”

Một variant được coi là match khi người chơi nhìn cạnh reference portrait và variant sẽ nhận ra ngay là cùng một người, đồng thời dữ liệu chứng minh:

- cùng `identity_id + gene_id + seed`;
- variant khai báo `derived_from_identity_id` đúng;
- khuôn mặt, tỷ lệ mắt/mũi/miệng/hàm, tông da, màu tóc nền, màu mắt nền và dáng nền nằm trong ngưỡng QC;
- khác biệt còn lại giải thích được bằng tuổi, outfit, makeup, tóc tạo kiểu, biểu cảm, pose, ánh sáng, bệnh/tổn thương/tăng giảm cân có trạng thái gameplay;
- không xuất hiện dấu hiệu của identity khác như nốt ruồi, sẹo, hình xăm, màu mắt hoặc cấu trúc mặt không thuộc hồ sơ.

“Cùng phong cách”, “cùng quốc gia”, “cùng archetype” hoặc “đều xinh” **không** phải match.

---

## 1. Identity bundle chuẩn

### 1.1. Ba lớp định danh

| Lớp | Khóa | Ý nghĩa | Được đổi khi nào |
|---|---|---|---|
| Người trong save | `person_id` | Cá nhân cụ thể trong một cuộc đời/dòng thời gian | Không đổi; revert/branch giữ nguyên hoặc tạo branch mapping rõ ràng |
| Identity hình ảnh | `identity_id` | Bộ mặt/dáng gốc đã chọn hoặc sinh ra | Chỉ đổi qua migration có kiểm soát hoặc người chơi chủ động đổi diện mạo gốc trong creator trước khi khóa |
| Gene | `gene_id` + `seed` | Nguồn sinh phenotype, tiến hóa tuổi và quan hệ huyết thống | Không reroll sau khi nhân vật đã xuất hiện |

`person_id` không thay thế `identity_id`: hai save khác nhau có thể dùng cùng một identity asset cho hai người khác nhau, nhưng trong cùng một save, hai NPC đang cùng tồn tại mặc định không được trùng identity trừ sinh đôi/bản sao cốt truyện có chủ đích.

### 1.2. Schema nhân vật tối thiểu

```ts
type IdentityLock = {
  person_id: string;
  identity_id: string;              // ví dụ painted-0001 hoặc pack namespace
  gene_id: string;
  seed: string;                     // lưu dạng string để tránh mất độ chính xác số lớn
  identity_version: number;
  locked_at_game_date: string;
  lock_source:
    | "creator_confirm"
    | "npc_spawn"
    | "birth"
    | "migration"
    | "import"
    | "story_clone";

  reference: {
    portrait_asset_id: string;
    full_body_asset_id?: string;
    cutout_asset_id?: string;
    reference_age: number;
    reference_style: "painted" | "photoreal" | "semi_photoreal";
    sha256: string;
  };

  phenotype: {
    age_stage: string;
    gender_presentation: string;
    origin_region: string;
    country_preset?: string;
    heritage: Record<string, number>;
    skin_tone_base: string;
    eye_color_base: string;
    hair_color_base: string;
    hair_texture_base: string;
    face_shape: string;
    body_build_base: string;
    height_cm?: number;
    distinguishing_marks: string[]; // nốt ruồi/sẹo/xăm cố định, nếu có
  };

  appearance_state: {
    current_age: number;
    hairstyle_id?: string;
    hair_color_current?: string;    // nhuộm phải có sự kiện/trạng thái
    makeup_level?: string;
    facial_hair?: string;
    glasses_id?: string;
    weight_state?: string;
    pregnancy_state?: string;
    injury_state?: string;
    disguise_state?: string;
  };

  variant_policy: {
    allow_painted: boolean;
    allow_photoreal: boolean;
    adult_only_surfaces: boolean;
    anonymous_event_images_allowed: false;
  };
};
```

### 1.3. Reference portrait

Mỗi identity phải có một **reference portrait chuẩn** dùng làm neo QC:

- mặt rõ, không che mắt/mũi/miệng, không kính râm/mặt nạ;
- ánh sáng trung tính hoặc ít màu;
- crop portrait ổn định, không bóp méo tỷ lệ;
- ghi tuổi tham chiếu, style, hash và nguồn asset;
- ưu tiên có thêm full-body và cutout cùng identity;
- reference không bị ghi đè bởi ảnh event đẹp hơn. Nếu nâng cấp reference, phải tăng `identity_version`, giữ reference cũ trong lịch sử migration và QC lại toàn bộ variant đang dùng.

Với kho hiện tại, `relationship-avatar-fix` và `avatar-picker-expansion` đã có nền đúng hướng: `identity_id`, `seed`, `gene_id`, full-body/portrait/cutout và khóa không random lại theo surface. Chuẩn này mở rộng khóa đó sang mọi event/outfit/ceremony/photoreal variant.

### 1.4. Thuộc tính bất biến và thuộc tính được đổi

**Bất biến nếu không có sự kiện gameplay đặc biệt:**

- cấu trúc xương mặt, khoảng cách mắt, dáng mũi, dáng môi, hàm/cằm;
- tông da nền và undertone;
- màu mắt nền;
- màu tóc nền và chất tóc nền;
- chiều cao/dáng cơ thể nền;
- nốt ruồi, sẹo, bớt, hình xăm cố định;
- heritage/gene và các nét nguồn gốc đã khóa.

**Được đổi theo ngữ cảnh nhưng phải có trạng thái:**

- outfit, phụ kiện, kính, trang sức;
- makeup, son, má hồng, eyeliner;
- kiểu tóc, độ dài tóc, tóc búi/xõa, nhuộm tóc;
- râu, lông mày tạo kiểu;
- biểu cảm, pose, góc máy, ánh sáng, background;
- tăng/giảm cân, mang thai, bệnh, chấn thương, già đi;
- hóa trang/disguise trong cốt truyện, nhưng UI hồ sơ vẫn phải cho thấy đó là cùng người khi người chơi được phép biết.

Mọi thay đổi lớn phải truy vết được tới một trạng thái/sự kiện. Ví dụ tóc đen thành tóc bạch kim ở ảnh dating mà không có nhuộm tóc là lỗi identity, không phải “biến thể thời trang”.

---

## 2. Manifest identity variants

### 2.1. Mọi ảnh nhân vật có tên phải là variant đã khai báo

Không surface nào được tự lấy file ảnh chỉ theo `event`, `personality`, `country` hoặc `sexy_level`. Mọi ảnh hiển thị cho nhân vật có tên phải đi qua manifest variant.

```json
{
  "variant_id": "painted-0001__beach__adult__v1",
  "identity_id": "painted-0001",
  "gene_id": "GENE-...",
  "seed": "106991205771544",
  "derived_from": {
    "reference_asset_id": "painted-0001-portrait",
    "reference_sha256": "..."
  },
  "person_scope": "named_character_only",
  "surface": ["dating", "event", "album"],
  "event": "beach",
  "outfit_id": "swimwear-floral-01",
  "pose_id": "standing-smile-01",
  "expression_id": "soft-smile",
  "style": "photoreal",
  "age_min": 18,
  "age_max": 29,
  "age_stage": "young_adult",
  "dress_code": "beach",
  "modesty": "swimwear",
  "adult_only": true,
  "file": "variants/painted-0001/beach-adult-v1.webp",
  "cutout_file": "variants/painted-0001/beach-adult-v1-cutout.webp",
  "width": 768,
  "height": 1024,
  "sha256": "...",
  "qc": {
    "status": "approved",
    "identity_match_score": 0.93,
    "face_structure_score": 0.94,
    "skin_tone_delta": 0.03,
    "hair_color_match": true,
    "body_build_match": true,
    "human_review": "approved",
    "reviewed_against_reference_sha256": "..."
  },
  "license": {
    "source": "owned_generated",
    "redistribution": "allowed"
  }
}
```

### 2.2. Trường bắt buộc

Mỗi variant của nhân vật có tên bắt buộc có:

- `variant_id` duy nhất toàn cục hoặc có namespace pack;
- `identity_id`, `gene_id`, `seed`;
- `derived_from.reference_asset_id` và hash reference;
- `surface`, `event`, `outfit_id`, `pose_id`, `expression_id`;
- `style`: painted/photoreal/semi-photoreal;
- `age_min`, `age_max`, `age_stage`;
- `dress_code`, `modesty`, `adult_only`;
- file, kích thước, SHA-256;
- trạng thái QC và điểm match;
- license/nguồn/attribution;
- `runtime_ready: true` chỉ khi mọi gate đạt.

Thiếu `identity_id` đồng nghĩa **không được dùng cho nhân vật có tên**.

### 2.3. Phân loại thư viện ảnh hiện có

| Loại asset | Cách dùng hợp lệ | Cách dùng bị cấm |
|---|---|---|
| 530 identity painted A có portrait/full-body/cutout | Reference và variant gốc của nhân vật có tên | Random lại identity khác cho cùng người |
| Ảnh event/outfit/Douyin/photoreal chưa gắn identity | Archetype, moodboard, anonymous NPC chưa có tên, ảnh minh họa không gắn người cụ thể | Gán cho NPC/player đã có mặt ở profile |
| Ảnh ceremony chưa gắn identity | Plate/bối cảnh tham khảo, khách vô danh ở nền xa nếu không gây hiểu nhầm | Cô dâu/chú rể/người thân chính khác mặt |
| Background/event plate trống người | Ghép cutout đúng identity | Đặt nguyên ảnh người khác lên scene |
| Sticker part | Ghép trên base đúng identity khi part QC đạt | Đổi base/mặt để vừa part |

Muốn biến một ảnh event archetype thành variant của NPC, phải **sinh lại/paint-over theo reference của NPC đó**, cấp `variant_id`, QC match và ghi manifest. Không được chỉ sửa metadata để “nhận” ảnh khác mặt thành cùng identity.

### 2.4. Namespace và chống trùng

- Identity/variant từ pack cộng đồng dùng namespace: `pack:<pack_id>:<identity_id>`.
- Không ghi đè identity lõi bằng cùng ID nhưng hash/mặt khác.
- Cùng `variant_id` nhưng hash khác là xung đột import; phải reject hoặc tạo bản sao namespace mới sau khi người chơi xác nhận, không âm thầm thay mặt nhân vật trong save.
- Hash file phải khớp manifest trước khi hiển thị. Hash sai thì quarantine variant và dùng fallback đúng identity.

---

## 3. Resolver chọn ảnh: cùng identity trước, không mặt khác

### 3.1. Đầu vào resolver

```ts
type ResolveCharacterImageInput = {
  person_id: string;
  identity_id: string;
  gene_id: string;
  seed: string;
  age: number;
  surface:
    | "creator" | "profile" | "dating" | "chat" | "family"
    | "scene" | "event" | "ceremony" | "album" | "timeline";
  event?: string;
  outfit_id?: string;
  dress_code?: string;
  pose_id?: string;
  expression_id?: string;
  preferred_style?: "painted" | "photoreal" | "semi_photoreal";
  background_id?: string;
  adult_context: boolean;
};
```

Resolver không nhận “personality/country/sexy_level” làm khóa chọn mặt. Các trường đó chỉ lọc outfit/pose sau khi identity đã cố định.

### 3.2. Thứ tự ưu tiên bắt buộc

1. **Variant đúng identity + đúng tuổi/giai đoạn + đúng event/outfit + QC approved.**
2. Variant đúng identity + đúng tuổi + cùng dress code, khác pose/expression gần nhất.
3. Variant đúng identity + đúng tuổi ở style còn lại nếu style đó đã QC match với reference. Ví dụ painted profile sang photoreal event chỉ khi photoreal variant thật sự cùng mặt.
4. **Cutout đúng identity** ở tuổi phù hợp, ghép outfit layer đã QC hoặc giữ outfit gốc nếu không có layer, đặt trên background/event plate trống người.
5. Portrait/full-body đúng identity với khung event, caption và background phù hợp; không bịa rằng nhân vật đang mặc outfit event nếu ảnh không thể hiện điều đó.
6. Silhouette/icon trung tính không lộ mặt chỉ khi nhân vật chưa được giới thiệu, đang che mặt có chủ đích trong cốt truyện, hoặc asset lỗi tạm thời. Phải ghi log thiếu variant để sản xuất bổ sung.

**Không có bước fallback “ảnh event đẹp của người khác”.**

### 3.3. Pseudocode

```ts
function resolveCharacterImage(input) {
  const lock = getIdentityLock(input.person_id);
  assert(lock.identity_id === input.identity_id);
  assert(lock.gene_id === input.gene_id);
  assert(lock.seed === input.seed);

  const candidates = variantManifest.filter(v =>
    v.identity_id === lock.identity_id &&
    v.gene_id === lock.gene_id &&
    v.seed === lock.seed &&
    v.qc.status === "approved" &&
    v.runtime_ready === true &&
    input.age >= v.age_min &&
    input.age <= v.age_max &&
    ageGateAllows(input, v) &&
    dressCodeAllows(input, v)
  );

  return (
    bestExactEventVariant(candidates, input) ??
    bestSameDressCodeVariant(candidates, input) ??
    compositeCutoutOnEventPlate(lock, input) ??
    referencePortraitWithEventFrame(lock, input) ??
    neutralSilhouetteWithMissingVariantLog(lock, input)
  );
}
```

Mọi nhánh trả về phải kèm `identity_id`, `variant_id` hoặc `composite_recipe_id` để QA truy vết. UI không tự suy luận identity từ tên file.

### 3.4. Composite cutout trên event plate

Khi ghép cutout đúng identity lên background:

- cutout phải cùng tuổi/giai đoạn và cùng dáng/mặt;
- scale theo chiều cao nhân vật và phối cảnh plate, không kéo giãn mặt/thân;
- ánh sáng, bóng đổ, color grade và độ nét phải hòa hợp;
- outfit layer chỉ dùng khi anchor/QC đạt; nếu outfit layer làm lộ tay/chân/mặt của base khác thì reject;
- không đặt nguyên ảnh còn nền trắng lên plate;
- không dùng plate đã có người ở vị trí nhân vật chính;
- khách nền vô danh phải đủ xa/mờ hoặc được khai báo anonymous, tránh người chơi tưởng đó là NPC quen nhưng khác mặt.

Composite recipe phải lưu `identity_id + cutout_variant_id + background_id + outfit_layer_id + transform + grade_id` để reload/revert cho cùng kết quả.

### 3.5. Cache và deterministic

- Cache key gồm `person_id + identity_version + age_stage + surface + event + outfit_id + style + appearance_state_hash`.
- Reload, mở lại màn hình, quay lại timeline hoặc import cùng save phải cho cùng variant/composite.
- Random pose/expression nếu có phải seed theo `save_seed + person_id + event_instance_id`, không random theo lần render.
- Khi appearance state đổi thật, cache cũ bị vô hiệu theo version; ảnh album quá khứ giữ variant lịch sử, không tự cập nhật thành mặt/outfit hiện tại.

---

## 4. Ma trận surface

| Surface | Ảnh chuẩn | Điều cấm |
|---|---|---|
| Creator preview | Reference/full-body đúng identity đang chọn; đổi filter không đổi mặt | Thumbnail một người, preview người khác |
| Profile | Portrait/full-body đúng identity, background lung linh | Ảnh photoreal archetype khác mặt |
| Dating/Quan hệ | Hero đúng identity, outfit theo bối cảnh hẹn | Mỗi lần swipe/reload đổi mặt |
| Chat/điện thoại | Crop portrait cùng identity, badge/avatar nhỏ vẫn nhận ra | Avatar chat khác profile |
| Gia đình/gia phả | Portrait đúng identity + cờ/heritage; con lai đúng gene | Dùng mặt theo quốc gia thay cho gene đã khóa |
| Scene/live-action | Cutout/variant đúng identity, NPC phụ đúng identity của họ | Pose mẫu đổi mặt nhân vật chính |
| Event outfit | Variant đúng identity đúng dress code hoặc composite cutout | Bikini/áo dài/gown của người khác gán cho NPC |
| Ceremony | Nhân vật chính/gia đình đúng identity; khách quen đúng identity | Cô dâu/chú rể/người thân khác mặt |
| Album/Life Recap | Variant lịch sử tại thời điểm sự kiện | Cập nhật ảnh cũ thành diện mạo hiện tại |
| Timeline/checkpoint | Snapshot identity version tại mốc đó | Revert làm reroll mặt |
| Import/export | Identity bundle + variant manifest/hash đi cùng | Import chỉ có tên nhưng mặt bị thay |

### 4.1. Ảnh nhóm

- Mỗi người có tên trong ảnh nhóm phải map tới một `person_id/identity_id` riêng.
- Manifest ảnh nhóm khai báo danh sách người, vị trí/khung mặt và variant nguồn của từng người.
- Không dùng một ảnh nhóm archetype rồi đặt tên các gương mặt trong đó thành gia đình của người chơi.
- Nếu chưa có ảnh nhóm đúng identity, ghép từng cutout đúng identity lên plate hoặc dùng collage portrait đúng identity.
- Người vô danh trong nền không được gắn tên/quan hệ về sau trừ khi identity của họ được khóa từ lần xuất hiện đầu và QC lại.

### 4.2. Nhân vật chưa có tên và NPC nền

- NPC nền thật sự vô danh có thể dùng archetype, nhưng không được có hồ sơ/quan hệ/ký ức cá nhân.
- Ngay khi NPC nền được đặt tên, lưu danh bạ, hẹn hò, kết hôn hoặc xuất hiện lại có chủ đích, hệ thống phải khóa identity của lần xuất hiện đầu tiên và dùng nó về sau.
- Không “nâng cấp” NPC nền thành NPC quan trọng bằng cách thay mặt đẹp hơn.

---

## 5. Tuổi tiến hóa và thay đổi diện mạo

### 5.1. Age stage

Identity phải có variant theo giai đoạn tuổi hoặc quy tắc chọn mốc gần nhất không vượt quá tuổi hiện tại:

`0 sơ sinh → 1 nhũ nhi → 3 chập chững → 6 mẫu giáo/tiểu học → 10 thiếu niên sớm → 14 thiếu niên → 18 trưởng thành → 25 → 35 → 45 → 55 → 65 → 75 → 85 → 95 → 100+`.

- Sơ sinh/trẻ em phải đúng tuổi, không dùng người lớn thu nhỏ.
- Khi lớn lên, nét mặt/gene/da/tóc nền/dáng nền phải có quan hệ nhận diện với mốc trước/sau.
- Không dùng identity người lớn cho trẻ em chỉ vì cùng quốc gia/giới.
- Variant 18+ gợi cảm chỉ mở khi nhân vật và ngữ cảnh đều trưởng thành; identity trẻ em không bao giờ được map sang variant sexualized.
- Ảnh quá khứ giữ age stage tại thời điểm đó.

### 5.2. Lão hóa

Lão hóa được phép thay đổi:

- nếp nhăn, độ đàn hồi da, tóc bạc/thưa, dáng cong, cân nặng;
- kính, gậy, trang phục theo tuổi;
- biểu cảm và thần thái.

Lão hóa không được đổi cấu trúc mặt thành người khác, đổi heritage, đổi màu mắt nền hoặc xóa dấu vết nhận diện không có lý do.

### 5.3. Thay đổi có trạng thái

Các thay đổi sau phải có event/trạng thái và thời gian hiệu lực:

- nhuộm/cắt tóc lớn;
- phẫu thuật thẩm mỹ;
- xăm/xóa xăm, sẹo mới;
- tăng/giảm cân rõ;
- mang thai/sau sinh;
- bệnh, điều trị, chấn thương;
- chuyển đổi trình bày giới;
- hóa trang/disguise.

Variant trước và sau đều thuộc cùng identity bundle, có `appearance_version` khác nhau. Album quá khứ không bị viết lại.

---

## 6. Painted ↔ photoreal

User đã chốt photoreal cho hero/profile/dating/event và painted cho catalog lớn. Hai style chỉ được dùng thay nhau cho cùng nhân vật khi đã chứng minh cùng mặt.

### 6.1. Style bridge

Mỗi identity có thể có:

- `painted_reference`;
- `photoreal_reference`;
- bảng đối chiếu phenotype;
- điểm match chéo style;
- variant painted và photoreal cùng outfit/event để QC.

Photoreal variant phải sinh từ reference/identity descriptor của chính nhân vật. Không lấy một ảnh photoreal đẹp bất kỳ rồi coi là “bản thật” của avatar painted.

### 6.2. Khi chưa có style bridge

- Profile painted và event photoreal khác mặt: **cấm hiển thị như cùng người**.
- Resolver quay về variant/cutout painted đúng identity trên event plate, hoặc portrait đúng identity trong khung event.
- UI có thể ghi nội bộ `missing_photoreal_variant` để sản xuất bổ sung, nhưng không làm người chơi thấy mặt khác.
- Nhân vật mới có thể được khóa ngay bằng photoreal reference nếu toàn bộ surface chính của họ có variant photoreal/cutout đủ dùng.

### 6.3. Chất lượng hình

Match không được đánh đổi bằng hình xấu:

- mặt/tay không lỗi rõ;
- không mờ, không bóp méo, không crop mất đầu/chân ngoài ý đồ;
- da/tóc/vải/ánh sáng đạt chuẩn đẹp, nét, cute/xinh/có nét theo hướng hiện tại;
- background không nền trắng trống ở profile/dating/event hero;
- dress code đúng bối cảnh: biển bikini, chùa/nhà thờ/tang lễ lịch sự, sự kiện đồ đẹp theo cá tính.

---

## 7. QC so mặt và ngưỡng reject

### 7.1. QC nhiều lớp

Một variant chỉ `approved` khi qua đủ:

1. **Metadata gate:** identity/gene/seed/reference/hash/license/age/dress code đầy đủ.
2. **File gate:** decode được, đúng kích thước, hash khớp, không trùng variant khác, không nền trắng lỗi, không chữ/logo/watermark đọc được.
3. **Phenotype gate:** da, mắt, tóc nền, dáng, tuổi biểu kiến và dấu vết nhận diện khớp hồ sơ.
4. **Face-structure gate:** so landmark/tỷ lệ mặt với reference.
5. **Similarity gate:** embedding similarity trên nhân vật hư cấu nếu pipeline có công cụ phù hợp.
6. **Human visual gate:** người review đặt reference và variant cạnh nhau ở kích thước thật trên desktop/mobile.
7. **Surface gate:** screenshot trong UI thật, không chỉ contact sheet asset.

Không một điểm số tự động nào được ghi đè lỗi nhìn thấy rõ bằng mắt người.

### 7.2. Ngưỡng khởi điểm

Ngưỡng embedding phụ thuộc model/crop/style, nên phải hiệu chuẩn trên tập identity của game. Ngưỡng khởi điểm để vận hành:

| Chỉ số | Approved | Review lại | Reject |
|---|---:|---:|---:|
| Identity match tổng hợp | ≥ 0,88 | 0,80–0,879 | < 0,80 |
| Face-structure score | ≥ 0,86 | 0,78–0,859 | < 0,78 |
| Embedding cosine cùng style | ≥ 0,72 | 0,62–0,719 | < 0,62 |
| Embedding cosine chéo painted/photoreal | ≥ 0,64 | 0,55–0,639 | < 0,55 |
| Skin-tone delta chuẩn hóa | ≤ 0,06 | 0,061–0,10 | > 0,10 |
| Tuổi biểu kiến lệch | ≤ 3 năm ở người lớn | 4–5 năm | > 5 năm hoặc sai age stage |

Các ngưỡng trên là **cổng vận hành ban đầu**, không phải hằng số sinh trắc phổ quát. Khi đổi model QC, phải chạy lại tập chuẩn gồm:

- cùng identity khác outfit/pose/ánh sáng;
- cùng identity painted ↔ photoreal;
- anh chị em/con lai giống nhau;
- người khác nhưng cùng quốc gia/archetype;
- cùng identity khác mốc tuổi;
- makeup Douyin mạnh, tóc búi/xõa, kính, biểu cảm khác.

Nếu model không tách được các nhóm trên, human review và phenotype gate quyết định; không hạ ngưỡng chỉ để đủ số lượng asset.

### 7.3. Reject cứng bất kể điểm

Reject ngay nếu:

- `identity_id/gene_id/seed` không khớp;
- variant lấy từ ảnh archetype khác mặt;
- màu mắt nền, tông da nền hoặc cấu trúc mặt đổi rõ;
- nốt ruồi/sẹo/xăm cố định biến mất hoặc xuất hiện dấu của người khác;
- tuổi biểu kiến sai giai đoạn, đặc biệt trẻ em bị trưởng thành hóa;
- outfit vi phạm dress code/age gate;
- tay/mặt lỗi, mắt lệch, răng/miệng méo rõ;
- crop làm mất nhận diện hoặc bóp méo tỷ lệ;
- hash/manifest/license không khớp;
- ảnh nhóm có người có tên không map được identity;
- human reviewer không nhận ra là cùng người ở kích thước hiển thị thật.

### 7.4. Trạng thái QC

```ts
type IdentityQcStatus =
  | "draft"
  | "metadata_ok"
  | "auto_qc_pass"
  | "human_review"
  | "approved"
  | "rejected"
  | "quarantined";
```

- Chỉ `approved + runtime_ready` mới được resolver chọn.
- `rejected/quarantined` vẫn giữ trong manifest nội bộ để tránh tái nhập, nhưng không hiển thị.
- Khi reference thay version, variant cũ chuyển về `human_review` cho tới khi QC lại.
- Báo cáo QC phải ghi model/version, crop dùng để so, điểm số, reviewer và reference hash.

### 7.5. Kiểm tra trùng identity trong cùng save

- Hai NPC đang sống/có quan hệ trong cùng save không trùng `identity_id` mặc định.
- Nếu kho identity cạn, ưu tiên sinh identity mới hoặc dùng NPC nền vô danh; không tái dùng mặt của NPC quen cho người khác.
- Sinh đôi cùng trứng, clone cốt truyện hoặc nhân vật đóng giả phải khai báo ngoại lệ và có dấu phân biệt/trạng thái riêng.
- Gia phả nhiều thế hệ không được lặp cùng một mặt cho ông/bà/con/cháu chỉ vì thiếu asset.

---

## 8. Quy trình sản xuất variant đúng identity

### 8.1. Đầu vào bắt buộc

Mỗi yêu cầu sinh variant phải kèm:

- reference portrait + full-body/cutout;
- `identity_id/gene_id/seed`;
- phenotype descriptor;
- tuổi/age stage;
- event/outfit/dress code;
- pose/expression;
- style painted/photoreal;
- background/plate;
- giới hạn age/modesty;
- negative constraints: không đổi mặt, không đổi da/mắt/tóc nền, không thêm dấu vết, không logo/chữ, không nền trắng trống.

Prompt chỉ ghi “cô gái Việt Nam cute mặc bikini” là prompt archetype, không phải prompt variant của NPC cụ thể.

### 8.2. Vòng sản xuất

1. Chọn identity và reference.
2. Sinh ứng viên variant theo event/outfit.
3. Lọc file/hash/dress code/age.
4. So phenotype/landmark/embedding với reference.
5. Human review cạnh reference và variant đã approved gần nhất.
6. Reject ứng viên lệch mặt; sinh lại hoặc paint-over, không sửa metadata cho qua.
7. Ghi manifest, hash, QC và license.
8. Đưa vào resolver sau identity flag; chụp screenshot UI thật.
9. Theo dõi log thiếu variant để ưu tiên sản xuất event người chơi hay gặp.

### 8.3. Ưu tiên sản xuất

Ưu tiên variant cho:

1. nhân vật chính và bạn đời/gia đình gần;
2. NPC dating/quan hệ đang hoạt động;
3. đồng nghiệp/gia phả xuất hiện lặp lại;
4. event phổ biến: dating cafe, biển, công sở, chùa/nhà thờ, cưới, sinh nhật, du lịch;
5. ceremony lớn và Life Recap;
6. NPC nền ít gặp.

Không cần mọi identity có mọi outfit ngay từ đầu. Thiếu variant được xử lý bằng composite cutout đúng identity, không bằng mặt khác.

---

## 9. Migration save cũ

### 9.1. Nguyên tắc

Migration phải giữ người chơi nhận ra nhân vật của mình. Không reroll toàn bộ save chỉ vì schema mới.

### 9.2. Các trường hợp

| Save cũ | Cách migration |
|---|---|
| Đã có `identity_id + seed + gene_id` hợp lệ | Giữ nguyên, bổ sung reference/manifest |
| Có `identity_id` nhưng thiếu gene/seed | Tra manifest; nếu không tra được, sinh gene/seed deterministic từ `person_id + identity_id` một lần rồi khóa |
| Identity B/C bị denylist | Map sang identity A gần nhất theo tuổi/giới/vùng/dáng một lần, ghi replacement map và identity version |
| Chỉ có ảnh event archetype | Không coi ảnh đó là reference nếu đã có profile identity khác; giữ profile identity, quarantine ảnh event lệch mặt |
| Chưa có identity | Gán deterministic theo `save_seed + person_id + phenotype` một lần, khóa ngay |
| Hai NPC trùng identity | Giữ identity cho người xuất hiện trước/quan trọng hơn; người còn lại map sang identity chưa dùng gần phenotype, ghi migration log |
| Ảnh album cũ khác mặt | Giữ như artifact lịch sử nếu cần, nhưng không dùng làm reference; đánh dấu `legacy_mismatch` và không lặp lại ở surface mới |
| Save import thiếu variant | Giữ identity bundle, resolver dùng cutout/reference fallback đúng identity |

### 9.3. An toàn migration

- Chạy migration trên bản sao, kiểm tra số người, quan hệ, gia phả và ảnh trước khi ghi đè.
- Lưu `migration_id`, schema cũ/mới, replacement map và hash trước/sau.
- Có rollback về save trước migration.
- Migration idempotent: chạy lại không đổi mặt lần nữa.
- Revert/branch không reroll identity; branch giữ mapping của mốc gốc.
- Export/import giữ identity bundle, variant manifest và hash; thiếu file variant không được thay bằng mặt khác.

### 9.4. Asset pack cộng đồng

- Pack phải khai báo identity/variant, reference, license, hash và QC.
- Import kiểm tra path traversal, zip bomb, symlink, script/HTML, MIME giả, hash mismatch và xung đột ID.
- Pack không được ghi đè identity của save hiện tại.
- Variant pack chỉ dùng cho nhân vật có tên khi identity khớp hoặc người chơi chủ động tạo nhân vật mới từ identity đó.
- Gỡ pack không làm mất `person_id`; resolver quay về reference/cutout còn available hoặc silhouette trung tính kèm cảnh báo, không thay mặt.

---

## 10. Telemetry, audit và screenshot nghiệm thu

### 10.1. Log bắt buộc

Mỗi lần resolver chọn ảnh, log nội bộ tối thiểu:

```json
{
  "person_id": "...",
  "identity_id": "...",
  "surface": "dating",
  "event": "beach",
  "variant_id": "...",
  "resolver_tier": 1,
  "qc_status": "approved",
  "fallback_reason": null
}
```

Audit phải phát hiện:

- variant hiển thị không khớp identity;
- fallback mặt khác;
- thiếu variant theo event;
- trùng identity trong cùng save;
- variant rejected vẫn lọt runtime;
- hash mismatch;
- ảnh event archetype bị gán cho nhân vật có tên.

Mục tiêu audit: **0 mismatch identity**, **0 fallback mặt khác**, **0 variant rejected hiển thị**.

### 10.2. Identity proof sheet

Mỗi identity quan trọng phải có proof sheet gồm reference và cùng nhân vật qua ít nhất:

1. profile;
2. dating;
3. chat avatar;
4. gia phả/family;
5. biển/bikini hoặc đồ bơi phù hợp;
6. chùa/nhà thờ lịch sự;
7. công sở/trường học;
8. hẹn hò cafe/rooftop;
9. hôn lễ/ceremony;
10. album/Life Recap.

Proof sheet phải ghi `identity_id`, tuổi, variant ID và QC score từng ô. Nhìn proof sheet phải nhận ra cùng một người mà không cần đọc caption.

### 10.3. Screenshot UI thật

Nghiệm thu tối thiểu cho một nhân vật nữ trưởng thành, một nam trưởng thành, một trẻ em đúng tuổi và một gia đình đa quốc gia/con lai:

- desktop và mobile;
- profile → dating → chat;
- biển → chùa/nhà thờ → công sở → cưới;
- gia phả ba thế hệ;
- reload/revert/import vẫn cùng mặt;
- thiếu variant event vẫn composite đúng identity;
- painted ↔ photoreal không lệch mặt.

Screenshot phải lấy từ UI thật của game, không chỉ contact sheet asset rời.

### 10.4. Gate điểm

Identity consistency chỉ được chấm **>8,5** khi:

- 0 mismatch trong audit runtime;
- proof sheet và screenshot UI thật đạt;
- resolver không có nhánh fallback mặt khác;
- migration/import/revert giữ mặt;
- variant event/ceremony/photoreal của nhân vật có tên đều có manifest identity;
- thiếu variant vẫn hiển thị đúng người bằng composite/reference.

Còn một surface dùng ảnh random khác mặt cho NPC có tên thì identity consistency tối đa **8,0**, bất kể thư viện ảnh đẹp đến đâu.

---

## 11. Acceptance tests

### 11.1. Khóa identity và manifest

- **IDM-01:** Tạo nhân vật, xác nhận creator; `person_id/identity_id/gene_id/seed/reference` được khóa và không đổi khi mở lại creator/profile.
- **IDM-02:** NPC spawn lần đầu được khóa identity; gặp lại sau nhiều ngày vẫn cùng mặt.
- **IDM-03:** Mọi variant runtime của nhân vật có tên đều có `identity_id/gene_id/seed/reference/hash/QC`.
- **IDM-04:** Variant thiếu `identity_id` bị resolver từ chối cho nhân vật có tên.
- **IDM-05:** Ảnh event archetype chưa gắn identity không xuất hiện dưới tên NPC/player.
- **IDM-06:** Sửa metadata của ảnh khác mặt thành identity của NPC vẫn bị QC reject.
- **IDM-07:** Cùng `variant_id` nhưng hash khác bị quarantine, không ghi đè ảnh đang dùng.
- **IDM-08:** Hai NPC đang tồn tại trong cùng save không trùng identity ngoài ngoại lệ sinh đôi/clone đã khai báo.

### 11.2. Resolver và fallback

- **IDM-09:** Có variant đúng identity/event thì resolver chọn variant đó trước mọi ảnh archetype.
- **IDM-10:** Không có variant biển đúng identity thì dùng cutout đúng identity trên plate biển, không dùng bikini của người khác.
- **IDM-11:** Không có cutout phù hợp thì dùng portrait/full-body đúng identity với khung event, không bịa outfit.
- **IDM-12:** Asset lỗi/hash sai thì fallback đúng identity hoặc silhouette trung tính, không thay mặt.
- **IDM-13:** Reload 20 lần cùng event cho cùng variant/composite recipe.
- **IDM-14:** Revert/checkpoint/branch không reroll mặt.
- **IDM-15:** Đổi outfit/makeup/pose không đổi `identity_id` và cấu trúc mặt.
- **IDM-16:** Resolver log ghi đúng tier, variant và lý do fallback; audit phát hiện được mismatch giả lập.

### 11.3. Surface consistency

- **IDM-17:** Cùng nhân vật ở profile, dating và chat là cùng mặt ở desktop/mobile.
- **IDM-18:** Avatar chat crop nhỏ vẫn nhận ra cùng người với profile.
- **IDM-19:** Gia phả/family dùng cùng identity với profile, cờ/heritage không ghi đè mặt.
- **IDM-20:** Scene/live-action giữ mặt nhân vật chính và từng NPC có tên.
- **IDM-21:** Album/Life Recap giữ variant lịch sử, không cập nhật thành mặt hiện tại.
- **IDM-22:** Timeline/checkpoint tại các mốc tuổi dùng đúng age stage của cùng identity.
- **IDM-23:** Ảnh nhóm map từng người có tên tới đúng identity; khách vô danh không bị gắn tên tùy tiện.
- **IDM-24:** NPC nền được nâng thành NPC quan trọng vẫn giữ mặt lần đầu xuất hiện.

### 11.4. Event, outfit và ceremony

- **IDM-25:** Cùng nữ trưởng thành qua biển bikini, chùa áo dài, nhà thờ đầm midi, công sở và red carpet vẫn cùng mặt/dáng/da/tóc nền.
- **IDM-26:** Cùng nhân vật qua dating cafe, rooftop, cruise và casino vẫn cùng identity.
- **IDM-27:** Cô dâu/chú rể trong hôn lễ đúng identity của bạn đời trong profile/dating.
- **IDM-28:** Người thân trong đám tang/giỗ đúng identity gia phả, dress code trang nghiêm.
- **IDM-29:** Khách quen dự sinh nhật/tân gia/tiệc công ty đúng identity đã lưu danh bạ.
- **IDM-30:** Thiếu variant cưới đúng identity thì composite cutout đúng người, không dùng cô dâu/chú rể archetype.
- **IDM-31:** Outfit gợi cảm chỉ dùng cho nhân vật 18+ và đúng bối cảnh; dưới 18 không sexualize.
- **IDM-32:** Dress code chùa/nhà thờ/tang lễ luôn lịch sự dù archetype cá tính mạnh/gợi cảm.

### 11.5. Tuổi, gene và gia đình

- **IDM-33:** Identity tiến hóa 0→1→3→6→10→14→18→25→45→65→85 giữ quan hệ nhận diện và đúng tuổi.
- **IDM-34:** Sơ sinh/trẻ em không dùng mặt/dáng người lớn thu nhỏ.
- **IDM-35:** Lão hóa không đổi heritage, màu mắt nền hoặc cấu trúc mặt thành người khác.
- **IDM-36:** Con lai Việt–Hàn có heritage/gene/avatar nhất quán, không random mặt theo một quốc gia duy nhất làm mất gene còn lại.
- **IDM-37:** Anh chị em cùng cha mẹ giống nhau hợp lý nhưng là identity riêng, không trùng mặt mặc định.
- **IDM-38:** Sinh đôi cùng trứng rất giống nhưng vẫn phân biệt được bằng dấu/trạng thái đã khai báo.
- **IDM-39:** Con cái lớn lên giữ gene/identity của chính mình, không biến thành cha/mẹ.
- **IDM-40:** Đổi tên/họ, quốc tịch, nơi sống hoặc ngôn ngữ không đổi mặt/gene.

### 11.6. Painted ↔ photoreal và chất lượng

- **IDM-41:** Photoreal hero của NPC match với painted profile theo QC chéo style và human review.
- **IDM-42:** Chưa có photoreal variant đúng identity thì resolver không dùng photoreal archetype khác mặt.
- **IDM-43:** Makeup Douyin mạnh vẫn giữ cấu trúc mặt, da nền, mắt nền và dấu vết nhận diện.
- **IDM-44:** Tóc búi/xõa/đuôi ngựa không làm đổi identity; nhuộm tóc lớn chỉ xuất hiện sau trạng thái nhuộm.
- **IDM-45:** Composite cutout không kéo giãn mặt/thân, không nền trắng, ánh sáng/bóng đổ hòa hợp.
- **IDM-46:** Variant approved không có lỗi mặt/tay rõ, không mờ/bóp méo ở kích thước hiển thị thật.
- **IDM-47:** Background lung linh không che mặt và không chứa người khác gây hiểu nhầm là nhân vật chính.
- **IDM-48:** Proof sheet 10 surface nhận ra cùng người mà không cần caption.

### 11.7. QC và reject

- **IDM-49:** Variant dưới ngưỡng identity/face-structure bị reject hoặc đưa human review, không tự approved.
- **IDM-50:** Variant điểm tự động cao nhưng human reviewer thấy khác mặt vẫn bị reject.
- **IDM-51:** Đổi màu mắt/da/tóc nền không có trạng thái gameplay bị reject.
- **IDM-52:** Nốt ruồi/sẹo/xăm cố định biến mất hoặc dấu vết lạ xuất hiện bị reject.
- **IDM-53:** Tuổi biểu kiến sai age stage bị reject, đặc biệt trẻ em bị trưởng thành hóa.
- **IDM-54:** Variant rejected/quarantined không bao giờ lọt resolver runtime.
- **IDM-55:** Đổi reference version buộc QC lại variant đang dùng.
- **IDM-56:** Tập chuẩn QC tách được cùng identity, anh chị em giống nhau và người khác cùng archetype.

### 11.8. Migration, import/export và pack

- **IDM-57:** Save cũ có identity hợp lệ migration xong giữ nguyên mặt.
- **IDM-58:** Save cũ thiếu gene/seed được bổ sung deterministic một lần; chạy migration lại không đổi mặt.
- **IDM-59:** Identity B/C map sang A gần nhất một lần, có replacement map và rollback.
- **IDM-60:** Save cũ có ảnh event lệch mặt thì ảnh đó bị quarantine khỏi surface mới, profile identity được giữ.
- **IDM-61:** Hai NPC trùng identity trong save cũ được tách identity có log, quan hệ/gia phả không mất.
- **IDM-62:** Export/import cùng save giữ `person_id/identity_id/gene_id/seed/reference/variant`.
- **IDM-63:** Import pack xung đột ID/hash không ghi đè mặt nhân vật hiện tại.
- **IDM-64:** Gỡ asset pack không thay mặt nhân vật; resolver fallback đúng identity còn available hoặc silhouette kèm cảnh báo.

### 11.9. Screenshot và audit cuối

- **IDM-65:** Screenshot desktop cùng nhân vật qua profile/dating/chat/biển/chùa/công sở/cưới đạt proof sheet.
- **IDM-66:** Screenshot mobile cùng chuỗi trên không crop lệch mặt, không tràn ngang, avatar nhỏ vẫn nhận ra.
- **IDM-67:** Screenshot gia phả ba thế hệ đa quốc gia/con lai đúng identity từng người.
- **IDM-68:** Screenshot thiếu variant event chứng minh composite đúng identity, không mặt khác.
- **IDM-69:** Audit runtime 100 lần mở surface/event có 0 mismatch và 0 fallback mặt khác.
- **IDM-70:** Audit manifest 100% variant runtime có identity/reference/hash/QC/license.
- **IDM-71:** Console 0 lỗi ảnh, 0 ảnh hỏng, 0 variant rejected hiển thị trong vòng QA.
- **IDM-72:** Báo cáo cuối tách rõ variant đúng identity, composite fallback, thiếu variant cần sản xuất và mismatch còn lại; còn mismatch thì không tuyên bố >8,5.

---

## 12. Thứ tự triển khai

### P0 — chặn lệch mặt ngay

1. Khóa identity bundle cho player/NPC có tên.
2. Gắn `identity_id` vào mọi variant runtime; ảnh chưa gắn identity chuyển sang anonymous/archetype.
3. Resolver bỏ mọi nhánh fallback mặt khác.
4. Composite cutout/reference fallback đúng identity.
5. Audit log mismatch và quarantine variant rejected/hash sai.
6. Migration save cũ idempotent + rollback.

### P1 — phủ variant quan trọng

1. Proof sheet cho nhân vật chính, bạn đời, gia đình gần và NPC dating hoạt động.
2. Variant biển/chùa/nhà thờ/công sở/dating/cưới cho identity ưu tiên.
3. Style bridge painted ↔ photoreal cho hero/profile/dating/event.
4. Ảnh nhóm/ceremony map từng identity.
5. QC tập chuẩn và hiệu chuẩn ngưỡng.

### P2 — mở rộng thư viện

1. Sản xuất variant theo log thiếu event.
2. Age-stage variant đầy đủ cho identity quan trọng.
3. Pack cộng đồng có identity manifest/QC/license.
4. Album/timeline identity version và appearance history.

---

## 13. Giới hạn trung thực

- Thư viện event/photoreal/ceremony hiện có nhiều ảnh đẹp nhưng phần lớn chưa gắn `identity_id`; chúng chưa tự động thành ảnh của NPC có tên.
- Muốn cùng một nhân vật mặc nhiều outfit/bối cảnh ở mức hero, cần sinh variant theo reference của chính nhân vật hoặc composite cutout chất lượng cao. Không có đường tắt bằng metadata.
- Điểm embedding chỉ hỗ trợ QC; quyết định cuối cần human review ở kích thước hiển thị thật, đặc biệt chéo painted/photoreal và makeup mạnh.
- Thiếu variant không phải lỗi nếu resolver hiển thị đúng người bằng composite/reference và ghi log sản xuất bổ sung. Dùng mặt khác mới là lỗi P0.
- Tài liệu này là đặc tả/QC nghiệm thu, chưa phải bằng chứng runtime đã đạt. Chỉ kết luận đạt khi audit, proof sheet và screenshot UI thật qua các test IDM.
