# Một Đời · Sắp xếp ảnh nhân vật: avatar / background / profile / danh bạ

## 0. Phạm vi và kết luận thiết kế

Tài liệu này chỉ đặc tả **bố cục hình nhân vật** trên các surface:

- avatar nhỏ ở header, thông báo và trạng thái;
- tạo nhân vật / chọn avatar;
- profile nhân vật chính và hồ sơ NPC;
- Quan hệ / danh bạ dạng list và grid;
- chat, danh sách hội thoại, bong bóng tin nhắn, cuộc gọi;
- dating / làm quen;
- gia đình / gia phả;
- background đi kèm các surface trên.

Không đặc tả lại Shopping, bất động sản, scene khám phá, ceremony hoặc gameplay. Các hệ đó chỉ được nhắc khi cần giữ cùng identity.

### 0.1. Mục tiêu cảm nhận

1. **Nhìn thấy người trước, thấy trang trí sau.** Mặt là điểm neo thị giác số một; background tạo chiều sâu và cá tính nhưng không tranh chi tiết với mặt/tóc/trang phục.
2. **Cùng một người ở mọi nơi.** Profile, danh bạ, chat, dating và gia phả phải nhận ra ngay là cùng identity, chỉ khác crop, outfit hợp lệ hoặc tuổi tiến hóa.
3. **Không còn khung trắng.** Không đặt ảnh avatar còn nền trắng nguyên khối lên background màu. Ảnh chính phải là cutout trong suốt, ảnh nguyên khung có bối cảnh thật, hoặc portrait đã mask sạch.
4. **Không crop mất đầu/chân.** Full-body luôn thấy tóc, tay quan trọng và giày/chân; portrait không cắt cằm, đỉnh tóc hoặc hai bên mặt.
5. **Danh bạ dễ quét, dating giàu cảm xúc, profile là hero.** Cùng kho ảnh nhưng mỗi surface có hierarchy riêng, không dùng một card cho mọi nơi.
6. **Đẹp trên cả desktop và mobile.** Mobile không phải bản desktop thu nhỏ; tỷ lệ, mật độ và vùng chữ được thiết kế riêng.

### 0.2. Luật cứng

- Một nhân vật khóa `person_id + identity_id + gene_id + seed`; đổi surface/background/crop không được random lại mặt.
- Ảnh photoreal/Douyin/event chưa gắn `identity_id` chỉ là archetype/anonymous, **cấm gán cho nhân vật/NPC có tên**.
- Thiếu variant đúng identity thì dùng portrait/cutout của chính identity đó trên background phù hợp; **không fallback sang mặt khác**, kể cả cùng quốc gia/archetype/phong cách.
- Avatar chính chỉ dùng painted A hoặc photoreal/semi-photoreal đã QC identity. Flat-vector, procedural, fashion SVG và tier B/C bị quarantine khỏi profile/danh bạ/chat/dating/gia phả.
- Chưa có save/chưa chọn nhân vật thì không hiển thị nhân vật mặc định ở màn chính/profile.
- Dưới 18 tuổi: avatar, outfit, pose, background và crop luôn đúng tuổi, kín đáo; không dating/thân mật, không makeup/pose người lớn.
- Background không được chứa chữ/logo/watermark gây nhiễu, không có khuôn mặt người khác lớn hơn nhân vật chính.
- Không dùng `object-fit: cover` mù quáng cho full-body. Crop phải dựa trên focal point và bounding box đầu/chân trong metadata.

---

## 1. Kiến trúc lớp hình

Mỗi card nhân vật gồm tối đa 5 lớp, theo thứ tự từ sau ra trước:

| Lớp | Nội dung | Quy tắc |
|---|---|---|
| 1. Background | Motif/scene 768×1024 hoặc crop suy ra | Mềm hơn nhân vật; chi tiết mạnh ở mép/góc, giảm sau mặt/thân |
| 2. Ánh sáng nền | Vòm sáng, gradient, bokeh/sparkle | Không tạo đường cắt ngang mắt/mặt; không nhấp nháy |
| 3. Nhân vật | Cutout/portrait/full-body đúng identity | Nét nhất trong card; có bóng tiếp đất hoặc bóng mềm theo crop |
| 4. Scrim/chữ | Gradient đáy, pill kính mờ, tên/trạng thái | Chỉ phủ vùng chữ; không phủ mặt |
| 5. Badge/CTA | Cờ, tuổi, quan hệ, online, yêu thích, nút hành động | Không che mắt/miệng/cằm; tối đa 3 badge nổi bật trên card nhỏ |

### 1.1. Ba chế độ ghép ảnh

| Chế độ | Dùng khi | Cách hiển thị |
|---|---|---|
| `cutout_on_background` | Có cutout trong suốt sạch | Background riêng + cutout + bóng mềm/rim-light nhẹ |
| `framed_scene` | Ảnh nguyên khung đúng identity và đúng bối cảnh | Dùng nguyên ảnh, không đặt thêm background phía sau; crop theo focal point |
| `portrait_mask` | Chỉ có portrait đúng identity | Mask bo góc/tròn, background blur/motif nhẹ phía sau; không giả vờ là full-body |

Cấm chế độ thứ tư: ảnh nền trắng nguyên khối đặt lên nền màu. Nếu asset chưa tách nền đạt chuẩn, phải đưa vào hàng đợi xử lý hoặc dùng khung portrait có chủ đích với nền trung tính hài hòa, không để lộ hình chữ nhật trắng.

### 1.2. Metadata bắt buộc cho mỗi variant

```ts
type CharacterImageVariant = {
  asset_id: string;
  identity_id: string;
  person_scope: "named" | "archetype" | "anonymous";
  variant_kind: "full_body" | "portrait" | "bust" | "face" | "framed_scene";
  style: "painted" | "semi_photoreal" | "photoreal";
  age_min: number;
  age_max: number;
  width: number;
  height: number;
  has_alpha: boolean;
  focal_point: { x: number; y: number };       // 0..1, ưu tiên giữa hai mắt
  face_box: { x: number; y: number; w: number; h: number };
  head_top_y: number;                          // 0..1
  chin_y: number;
  foot_bottom_y?: number;
  body_box: { x: number; y: number; w: number; h: number };
  outfit_tags: string[];
  context_tags: string[];
  palette_family: string;
  qc_grade: "A" | "B" | "C";
  identity_match_score?: number;
  sha256: string;
};
```

- `face_box`, `head_top_y`, `chin_y` và `foot_bottom_y` là dữ liệu nghiệm thu, không phải trang trí. Thiếu các trường này thì asset chưa được dùng cho crop tự động.
- Focal point mặc định nằm giữa hai mắt; nếu mặt nghiêng, focal point vẫn nằm trong `face_box`, không lấy tâm ảnh.
- Variant full-body phải khai báo `foot_bottom_y`; variant portrait/bust không được quảng bá là full-body.

---

## 2. Hệ tỷ lệ crop chuẩn

### 2.1. Bảng tỷ lệ theo surface

| Surface | Desktop | Mobile | Kiểu crop | Ghi chú |
|---|---:|---:|---|---|
| Profile hero nhân vật chính | 3:4 | 4:5 | Full-body hoặc 3/4 người | Desktop preview chiếm khoảng 34–40% chiều ngang vùng nội dung |
| Hồ sơ NPC chi tiết | 3:4 | 4:5 | Full-body/bust lớn | Tên và trạng thái ở scrim đáy |
| Tạo nhân vật preview | 3:4 | 4:5 | Full-body | Mobile cao khoảng 38–45vh, sticky vừa đủ, không che CTA |
| Picker avatar grid | 3:4 | 3:4 | Portrait/full-body nhỏ | Thumbnail không cắt đầu/chân |
| Danh bạ grid | 4:5 | 4:5 | Bust/portrait lớn | 3–4 cột desktop, 2 cột mobile |
| Danh bạ list | 1:1 | 1:1 | Face/bust | Avatar 56–72px desktop, 52–64px mobile |
| Chat list | 1:1 tròn | 1:1 tròn | Face | 48–56px; nền blur rất nhẹ |
| Chat header | 1:1 tròn | 1:1 tròn | Face | 40–48px; không dùng full-body thu nhỏ |
| Bong bóng chat | 1:1 tròn | 1:1 tròn | Face | 28–36px; chỉ hiện khi đổi người gửi/nhóm |
| Dating card chính | 3:4 | 3:4 hoặc 4:5 | Full-body/3/4 người | Ảnh chiếm phần lớn card; thông tin ở đáy |
| Dating thumbnail/queue | 4:5 | 4:5 | Bust | Không cắt cằm/tóc |
| Gia phả node | 1:1 hoặc 4:5 | 1:1 | Face/bust | Node nhỏ ưu tiên nhận diện mặt |
| Gia phả chi tiết | 3:4 | 4:5 | Full-body/bust | Dual-flag và heritage ngoài vùng mặt |
| Header nhân vật | 1:1 tròn | 1:1 tròn | Face | 32–40px; chỉ hiện khi đã có nhân vật |
| Thông báo/toast | 1:1 tròn | 1:1 tròn | Face | 36–44px; không dùng ảnh event khác mặt |

### 2.2. Quy tắc `cover`, `contain` và crop an toàn

- **Face/chat/list:** dùng `cover` trong khung vuông/tròn nhưng tâm crop phải suy ra từ `face_box`, không dùng `center center` mặc định.
- **Portrait/bust:** dùng `cover` có kiểm soát; đỉnh tóc cách mép trên tối thiểu 4% chiều cao khung, cằm không nằm trong 18% đáy nếu có chữ/badge.
- **Full-body:** ưu tiên `contain` trên background cùng tỷ lệ hoặc crop 3:4/4:5 đã QC. Đầu cách mép trên 3–6%, giày/chân cách mép đáy 3–7%; không chạm sát mép.
- **Framed scene:** dùng `cover` theo focal point; nếu crop làm mất đầu/chân hoặc nhân vật phụ lấn át, chuyển sang tỷ lệ gần ảnh gốc hơn thay vì phóng quá mức.
- Không kéo giãn khác tỷ lệ. Không upscale hiển thị quá 1,35× chiều rộng nguồn cho hero; ảnh nguồn 512px chỉ nên hiển thị tối đa khoảng 512–640px tùy độ nét QC, lớn hơn cần bản hero riêng.
- Khi đổi desktop/mobile, giữ cùng `identity_id` và variant; chỉ đổi crop recipe, không đổi người/outfit/background family một cách bất ngờ.

### 2.3. Face safe zone

Face safe zone là vùng không đặt chữ, badge, sparkle mạnh, đường viền trang trí hoặc nhân vật phụ:

| Crop | Vùng mặt mục tiêu | Khoảng trống tối thiểu |
|---|---|---|
| Face vuông/tròn | Tâm mặt x 42–58%, y 40–56%; mặt rộng 52–72% khung | Đỉnh tóc ≥5%, cằm ≥12% từ đáy |
| Bust 4:5 | Mặt ở 1/3 trên; tâm mặt y 24–38% | Đỉnh tóc ≥4%, hai bên mặt ≥10% |
| Full-body 3:4 | Tâm mặt y 12–24%; thân người cao 82–90% khung | Đầu ≥3%, chân ≥3%, hai bên thân ≥6% |
| Dating 3:4/4:5 | Mặt nằm trên vùng scrim; tâm mặt y 18–34% | Scrim chữ bắt đầu dưới ngực/eo tùy pose, không chạm cằm |
| Gia phả node | Mặt rộng 55–75% node | Cờ/badge ở góc ngoài, không phủ mặt |

Background 768×1024 hiện có face safe-zone tham chiếu x 34–66%, y 3,5–33,5%. Khi crop 4:5 hoặc 1:1, resolver phải tính lại safe zone theo crop thực tế, không giả định tọa độ gốc còn đúng.

### 2.4. Crop recipe

Mỗi surface lưu recipe, không lưu ảnh crop rời cho từng NPC:

```ts
type CropRecipe = {
  surface: string;
  aspect_ratio: "1:1" | "4:5" | "3:4" | "16:10";
  fit: "cover" | "contain";
  anchor: "face" | "body" | "full_body";
  face_center_y?: number;
  padding: { top: number; right: number; bottom: number; left: number };
  max_upscale: number;
  background_blur_px?: number;
  scrim: "none" | "bottom_soft" | "bottom_strong";
};
```

Resolver tính `object-position` hoặc vùng crop từ `face_box/body_box`. Nếu không thỏa padding tối thiểu, thứ tự xử lý là:

1. chọn variant khác **cùng identity** phù hợp hơn;
2. đổi sang tỷ lệ khung gần ảnh gốc hơn;
3. dùng `contain` trên background hài hòa;
4. dùng portrait đúng identity thay full-body;
5. báo thiếu asset trong QA. Không lấy mặt khác và không crop cưỡng bức.

---

## 3. Background 360: phân bổ và chọn theo identity/context

### 3.1. Kho hiện có

- **120 background motif** 768×1024: 12 họ họa tiết × 10 palette, kèm thumbnail 192×256.
- **240 background scene/context** 768×1024: 24 bối cảnh × 10 biến thể ánh sáng/mùa, kèm thumbnail.
- Tổng **360 background** cho avatar/profile/danh bạ/chat/dating/gia phả. Không cần tải toàn bộ khi mở game; chỉ tải manifest rút gọn và ảnh theo surface.

### 3.2. Phân bổ theo surface

| Surface | Loại nền ưu tiên | Mức chi tiết | Lý do |
|---|---|---|---|
| Profile hero | Scene/context hoặc motif cao cấp | Trung bình–cao ở mép, mềm sau người | Tạo cá tính và cảm giác “poster nhân vật” |
| Tạo nhân vật | Motif/scene người chơi chọn được | Trung bình | Preview đẹp nhưng không che outfit |
| Hồ sơ NPC | Scene theo nghề/nơi sống/sở thích | Trung bình | Kể câu chuyện nhân vật |
| Dating card | Scene theo bối cảnh hẹn/cá tính | Trung bình–cao | Tăng hấp dẫn, nhưng mặt vẫn là điểm neo |
| Danh bạ grid | Motif nhẹ hoặc scene đã làm mềm | Thấp–trung bình | Quét nhanh nhiều người, tránh rối |
| Danh bạ list | Màu/palette suy ra từ background, blur mạnh | Rất thấp | Avatar nhỏ, chi tiết nền không còn giá trị |
| Chat | Palette/blur từ background profile | Rất thấp | Nhận diện mặt và trạng thái online quan trọng hơn |
| Gia phả node | Nền trung tính/motif gia đình rất nhẹ | Thấp | Cây phả cần rõ quan hệ, cờ và thế hệ |
| Gia phả chi tiết | Motif văn hóa/gia đình | Trung bình | Nhấn heritage mà không biến node thành poster |

Không dùng cùng một background chi tiết cao cho mọi card trong danh bạ. Grid cần nhịp thị giác: palette đa dạng nhưng độ sáng/độ bão hòa được chuẩn hóa để không card nào “cháy” hơn hẳn các card còn lại.

### 3.3. Resolver chọn background

Đầu vào tối thiểu:

```ts
type BackgroundRequest = {
  person_id: string;
  identity_id: string;
  surface: "profile" | "creator" | "npc_profile" | "contacts_grid" |
           "contacts_list" | "chat" | "dating" | "family_node" | "family_detail";
  age: number;
  context_tags: string[];       // cafe, beach, temple, office, family...
  personality_tags: string[];
  outfit_palette_family: string;
  culture_tags: string[];
  season_or_event?: string;
  user_background_id?: string;
  recent_background_ids: string[];
};
```

Thứ tự ưu tiên:

1. **An toàn tuổi/bối cảnh:** loại nền casino/bar/creator/18+ cho trẻ em; loại nền tiệc tối nếu profile trẻ em; chùa/nhà thờ/tang lễ dùng nền trang nghiêm.
2. **Lựa chọn của người chơi:** `user_background_id` cho profile nhân vật chính thắng seed tự động.
3. **Đúng bối cảnh:** dating cafe dùng cafe/rooftop; biển dùng biển; công sở dùng office; gia phả dùng family/culture.
4. **Hài hòa outfit/palette:** áo dài hồng → rose-lotus/peach-dawn/lavender; đen/vàng → midnight-gold/noir-champagne; xanh ngọc → jade/ocean/sage. Tránh nền cùng màu da/tóc làm mất viền.
5. **Cá tính/nghề/nơi sống:** influencer/creator có studio/livestream nhẹ; bác sĩ có clinic sáng; cầu thủ có stadium; nghệ sĩ có gallery. Không biến nghề thành nhãn cứng nếu NPC đã đổi đời.
6. **Seed ổn định:** `hash(person_id + identity_id + surface_family + season_or_event)`. Cùng nhân vật/cùng ngữ cảnh phải ra cùng nền sau reload.
7. **Chống lặp gần:** tránh tối đa 5 `background_id` gần nhất của nhân vật khi đổi event/mùa; không đổi nền mỗi lần mở màn hình.

`surface_family` nên gom `profile + npc_profile + dating` thành một họ thị giác gần nhau; `contacts + chat` dùng bản làm mềm của cùng palette. Như vậy người chơi nhận ra “màu của nhân vật” xuyên surface mà không bị lặp nguyên một ảnh ở mọi nơi.

### 3.4. Xử lý background theo kích thước hiển thị

| Kích thước hiển thị | Xử lý |
|---|---|
| Hero ≥320px | Ảnh 768×1024, chi tiết gốc, vignette nhẹ, sparkle ngoài face safe zone |
| Card 160–320px | Thumbnail/ảnh trung, giảm sparkle, tăng tương phản viền nhân vật |
| Avatar 72–160px | Blur nền 2–6px hoặc motif alpha thấp; mặt chiếm tỷ lệ lớn hơn |
| Avatar <72px | Không hiện họa tiết nhỏ; dùng gradient/palette blur 6–12px sau mặt |
| Gia phả node nhỏ | Nền phẳng/motif rất nhẹ; ưu tiên cờ, tên và đường nối |

- Background sáng + tóc/da/trang phục sáng: thêm bóng mềm/rim-light tối rất nhẹ quanh cutout.
- Background tối + trang phục tối: thêm rim-light sáng mảnh, không tạo hào quang giả.
- Chữ trên ảnh luôn nằm trên scrim 35–55% hoặc pill kính mờ; tương phản chữ thường tối thiểu 4,5:1.
- Tôn trọng `prefers-reduced-motion`: tắt parallax/twinkle/sparkle chuyển động, giữ ảnh tĩnh.

---

## 4. Profile hero

### 4.1. Desktop

- Vùng ảnh trái chiếm **34–40%** chiều ngang nội dung, tỷ lệ 3:4; thông tin và hành động ở phải.
- Nhân vật cao 82–90% khung, mặt ở 1/3 trên, chân không chạm đáy.
- Tên, tuổi, nơi sống và trạng thái chính nằm ngoài ảnh hoặc trên scrim đáy; không đặt tên ngang mặt/ngực.
- Tối đa 3 badge trên ảnh: quan hệ/trạng thái, quốc tịch/cờ, cảnh báo quan trọng. Nghề, tiền, chỉ số và lịch sử nằm ở panel thông tin.
- CTA chính nằm ngoài vùng mặt, không che chân nếu full-body là điểm nhấn outfit.
- Nếu có nhiều variant cùng identity, profile ưu tiên photoreal/semi-photoreal hero; catalog/danh bạ có thể dùng painted cùng identity nếu đã chứng minh style bridge.

### 4.2. Mobile

- Ảnh 4:5, cao khoảng **38–45vh** ở màn tạo nhân vật/profile đầu; không chiếm toàn màn hình làm mất CTA và thông tin chính.
- Tên + tuổi + trạng thái nằm trên scrim đáy hoặc ngay dưới ảnh; tối đa 2 dòng chữ trên ảnh.
- CTA chính sticky ở đáy hoặc ngay dưới hero, không che mặt/chân và không bị bottom nav che.
- Khi cuộn, có thể thu hero thành header nhỏ 56–72px với avatar tròn cùng identity; không đổi background/mặt khi thu gọn.

### 4.3. Thứ tự thông tin trên profile

1. Ảnh nhân vật + background.
2. Tên, tuổi, nơi sống/quốc tịch.
3. Quan hệ/trạng thái hiện tại.
4. Một câu cá tính/mục tiêu ngắn.
5. CTA chính theo ngữ cảnh.
6. Chỉ số, nghề, tài sản, ký ức, gia đình ở tab/section dưới.

Không biến profile thành bảng chỉ số phủ lên ảnh. Ảnh phải có “khoảng thở” quanh đầu và hai bên thân.

---

## 5. Danh bạ / Quan hệ

### 5.1. Hai chế độ xem

Danh bạ có **List** và **Grid**, người chơi chuyển được; lựa chọn lưu theo thiết bị, không lưu vào save cuộc đời.

- Mặc định mobile: **List** khi danh bạ nhiều người hoặc cần chat nhanh; **Grid** khi vào từ Quan hệ/dating discovery.
- Mặc định desktop: **Grid** cho Quan hệ, **List** cho điện thoại/danh bạ thuần.
- Chuyển list/grid giữ nguyên vị trí cuộn theo `person_id` đang nhìn, không nhảy về đầu danh sách.
- Tìm kiếm/lọc không đổi avatar/background của người còn lại.

### 5.2. Grid card 4:5

- Desktop 3–4 cột tùy chiều rộng; mobile 2 cột; khoảng cách card 10–16px.
- Ảnh bust/portrait chiếm toàn card; mặt ở 1/3 trên, không dùng full-body quá nhỏ khiến mặt bé.
- Scrim đáy chứa tên, tuổi/nơi sống hoặc quan hệ; tối đa 2 dòng.
- Badge góc trên: online/yêu thích/cảnh báo; cờ/quốc tịch ở góc dưới hoặc cạnh tên, không phủ mặt.
- Trạng thái quan hệ dùng nhãn chữ + màu, không chỉ dựa vào màu background.
- Card NPC đã lưu danh bạ, match, bạn bè, người yêu, gia đình và ex phải phân biệt bằng nhãn/icon rõ, không đổi mặt để biểu thị trạng thái.
- Hover desktop: nâng nhẹ bóng/scale ảnh tối đa 1,02; không đổi crop làm mất đầu. Mobile không phụ thuộc hover.

### 5.3. List row

- Avatar tròn/vuông bo góc 52–64px mobile, 56–72px desktop; crop face, nền blur/palette.
- Tên là dòng chính; dòng phụ là quan hệ + bối cảnh gặp gần nhất hoặc tin nhắn cuối.
- Badge chưa đọc/online nằm ngoài avatar hoặc ở mép dưới phải, không che mắt.
- Hàng cao tối thiểu 68px mobile để chạm thoải mái; toàn hàng bấm được, nút chat/gọi riêng tối thiểu 44×44px.
- NPC casual/tình một đêm đã chấp thuận lưu danh bạ phải xuất hiện ngay trong cả list và grid, giữ nguyên sau reload; không bị filter mặc định ẩn đi.

### 5.4. Empty/loading/error

- Chưa có liên hệ: hiện minh họa trống không mặt người hoặc icon danh bạ, kèm CTA tìm người; không bịa NPC mẫu.
- Loading: skeleton đúng tỷ lệ card/avatar, không hiện mặt ngẫu nhiên.
- Ảnh lỗi: giữ khung, hiện initials trên palette của nhân vật và ghi lỗi QA; không thay bằng avatar người khác. Initials chỉ là fallback kỹ thuật tạm thời, không tính là đạt visual gate.

---

## 6. Chat và điện thoại

- Danh sách hội thoại: avatar tròn 48–56px, crop face; tên, tin cuối, thời gian và badge chưa đọc rõ hierarchy.
- Header chat: avatar 40–48px + tên + trạng thái; bấm avatar mở hồ sơ NPC cùng identity.
- Bong bóng chat: avatar 28–36px chỉ ở đầu chuỗi tin nhắn hoặc khi đổi người gửi; không lặp avatar cạnh mọi bong bóng.
- Tin nhắn hệ thống/sự kiện không dùng mặt NPC nếu NPC không phải người gửi.
- Cuộc gọi/video: portrait/bust 4:5 hoặc 3:4, mặt lớn, background blur; nút điều khiển ở đáy, không che cằm/miệng.
- Ảnh đính kèm trong chat là nội dung riêng, không thay avatar; nếu ảnh đính kèm có người, vẫn phải đúng identity/ngữ cảnh và age gate.
- Online/typing/đã xem dùng chấm/icon/nhãn, không đổi màu mặt hoặc làm mờ toàn bộ avatar.
- Block/ghost/no-contact: vẫn giữ đúng identity trong lịch sử nếu người chơi mở lại; trạng thái được ghi bằng nhãn, không xóa người khỏi danh bạ một cách lặng lẽ.

---

## 7. Dating card

### 7.1. Bố cục

- Card chính 3:4 desktop, 3:4 hoặc 4:5 mobile; ảnh là yếu tố lớn nhất.
- Ưu tiên full-body/3/4 người đúng identity, outfit đúng bối cảnh hẹn và dress code. Biển có thể bikini/đồ bơi cho nữ trưởng thành 18+; chùa/nhà thờ luôn lịch sự; cafe/red carpet/casino/cruise theo cá tính.
- Mặt nằm trên scrim; tên, tuổi, nơi sống, nghề/cá tính ngắn ở đáy. Tối đa 3 chip thông tin trên card đầu.
- CTA Thích/Bỏ qua/Nhắn tin nằm dưới ảnh hoặc ở đáy card, không che mặt/chân; target tối thiểu 44×44px.
- Queue/thumbnail phía sau chỉ lộ mép, không dùng mặt khác làm nền trang trí gây nhầm identity.
- Khi mở hồ sơ chi tiết, giữ cùng variant/background family; gallery chỉ gồm ảnh cùng identity hoặc ảnh bối cảnh không người.

### 7.2. Hấp dẫn nhưng không gây hiểu sai

- Photoreal/Douyin/cute-sexy chỉ dùng khi đã gắn identity của NPC; ảnh archetype đẹp không được mượn mặt cho NPC có tên.
- Outfit gợi cảm không đồng nghĩa đồng thuận; UI vẫn hiện ranh giới/trạng thái quan hệ bằng thoại và hành động, không suy diễn từ ảnh.
- Không crop tập trung cơ thể làm mất mặt ở card chính. Dating bán “con người + cá tính”, không chỉ outfit.
- NPC dưới 18 không xuất hiện trong dating; không có ngoại lệ theo quốc gia/import pack.

---

## 8. Gia đình / gia phả

### 8.1. Node

- Node nhỏ dùng face/bust 1:1; node lớn/chi tiết dùng 4:5 hoặc 3:4.
- Mặt chiếm 55–75% chiều rộng node nhỏ; tên nằm dưới ảnh, không phủ mặt.
- Dual-flag con lai, ví dụ 🇻🇳 + 🇰🇷, đặt ở góc dưới hoặc cạnh tên; heritage % nằm trong tooltip/chi tiết hoặc dòng phụ, không che mặt.
- Quốc tịch hiện tại, heritage, nơi sinh và nơi sống là nhãn riêng; không suy ra mặt/gene chỉ từ cờ.
- Người đã mất: giảm bão hòa nhẹ + nhãn năm sống; không làm mờ đến mức không nhận ra, không đổi identity.
- Con nuôi/cha mẹ kế/unknown heritage dùng badge/đường nối riêng; avatar vẫn đúng người, không ép giống huyết thống.

### 8.2. Tiến hóa tuổi

- Cùng `identity_id + gene_id`, avatar đổi theo mốc tuổi gần nhất không vượt quá tuổi hiện tại.
- Sơ sinh là em bé thật trong nôi/quấn khăn; trẻ nhỏ không makeup/tóc idol/pose người lớn.
- Khi xem lại mốc quá khứ, dùng variant đúng tuổi tại thời điểm đó; không dùng mặt trưởng thành cho node trẻ em.
- Anh chị em mặc định không trùng identity; sinh đôi cùng trứng vẫn có dấu phân biệt ổn định nếu gameplay cần.

### 8.3. Layout cây

- Desktop: node đủ lớn để thấy mặt, đường nối không cắt qua avatar; zoom/pan không làm ảnh vỡ hoặc đổi crop.
- Mobile: ưu tiên danh sách thế hệ + cây thu gọn; bấm node mở sheet chi tiết 4:5. Không ép toàn bộ cây lớn vào một màn hình khiến mặt bé hơn 40px.
- Lọc theo quốc gia/ngôn ngữ/thế hệ không đổi avatar/background của node còn hiển thị.

---

## 9. Tạo nhân vật và picker

- Desktop: preview trái 34–40%, panel chọn/lọc/slider phải; preview 3:4 full-body.
- Mobile: preview 4:5 cao 38–45vh, sticky vừa đủ; picker cuộn bên dưới, CTA “Chào đời” sticky không che nội dung.
- Thumbnail picker 3:4, thấy đầu và chân hoặc bust rõ ràng; không crop mất đầu/chân.
- Đổi background không đổi mặt/outfit; đổi outfit không đổi identity; đổi tuổi preview phải ghi rõ là tiến hóa cùng gene.
- Random avatar tránh lặp 12 mẫu gần nhất trong phiên; random background tránh 5 nền gần nhất.
- Lọc giới/tuổi/vùng/quốc gia/phong cách/trang phục không làm preview nhảy sang người khác cho đến khi người chơi chọn.
- Người chơi có thể chọn background hoặc để “Theo cá tính/bối cảnh”; lựa chọn được lưu `background_id` trong save.

---

## 10. Hierarchy thị giác và design token

### 10.1. Thứ tự nổi bật

1. Mặt và biểu cảm.
2. Tên + trạng thái quan hệ.
3. Outfit/dáng người ở hero/dating.
4. Background/palette.
5. Badge, cờ, chip phụ.
6. Họa tiết/sparkle.

Nếu screenshot thu nhỏ 25% mà người xem nhận ra background trước mặt, card đó chưa đạt hierarchy.

### 10.2. Kích thước và khoảng cách

| Token | Desktop | Mobile |
|---|---:|---:|
| Card radius | 18–24px | 16–20px |
| Avatar list | 56–72px | 52–64px |
| Avatar chat list | 52–56px | 48–54px |
| Touch target | ≥40px, ưu tiên 44px | ≥44px |
| Grid gap | 14–18px | 10–14px |
| Tên trên card | 17–20px | 16–18px |
| Dòng phụ | 13–15px | 13–14px |
| Badge chữ | ≥11px | ≥11px |

- Không dùng chữ nhỏ hơn 11px cho thông tin quan trọng trên ảnh.
- Tên dài tiếng Việt/có dấu không bị cắt dấu; cho phép 2 dòng hoặc rút gọn có ellipsis ở dòng phụ trước.
- Số tuổi/cờ/quan hệ không nhảy layout khi dữ liệu thay đổi.

### 10.3. Màu và tương phản

- Mỗi card tối đa 1 màu accent chính + 1 màu trạng thái nổi bật.
- Background được chuẩn hóa độ sáng để grid không bị card quá tối/quá sáng chen nhau.
- Scrim đáy dùng gradient trong suốt → đen/nâu đậm 45–65% tùy ảnh; chữ trắng phải đạt tương phản 4,5:1.
- Không đặt chữ đen trực tiếp lên background nhiều họa tiết; dùng pill/surface kính mờ.
- Trạng thái online/đã lưu/yêu thích/cảnh báo luôn có icon hoặc nhãn, không chỉ đổi màu viền.

---

## 11. Resolver ảnh nhân vật

### 11.1. Thứ tự chọn variant

1. Variant đúng `identity_id`, đúng tuổi, đúng context/outfit, QC A.
2. Variant đúng identity, đúng tuổi, context gần nhất.
3. Cutout/portrait đúng identity ghép background đúng context.
4. Portrait đúng identity với background palette làm mềm.
5. Initials/skeleton chỉ khi lỗi tải kỹ thuật; ghi QA và không tính đạt.

Không có bước “ảnh archetype gần giống”. Không có bước “random NPC khác cho đỡ trống”.

### 11.2. Dữ liệu lưu trong save

```ts
type CharacterPresentationState = {
  person_id: string;
  identity_id: string;
  gene_id: string;
  seed: string;
  reference_variant_id: string;
  profile_background_id?: string;
  background_family: string;
  recent_background_ids: string[]; // tối đa 5
  outfit_variant_by_context?: Record<string, string>;
  presentation_version: number;
};
```

- Save lưu ID và recipe, không lưu base64 ảnh.
- Reload/revert/import giữ nguyên identity/background đã khóa; branch timeline có mapping rõ nếu rẽ nhánh.
- Save cũ dính tier B/C hoặc nền trắng: migration một lần sang A/cutout gần nhất cùng giới/tuổi/vùng rồi khóa lại; không đổi mặt mỗi lần mở.
- Import pack thiếu asset: báo thiếu pack và giữ placeholder initials; không tự thay mặt khác.

### 11.3. Hiệu năng

- Shell hiện trước, ảnh lazy-load theo surface; danh bạ grid dùng thumbnail, profile/dating mới tải hero.
- Prefetch tối đa 1 card dating kế tiếp và background của profile sắp mở.
- Cache theo `asset_id + crop_recipe + device_pixel_ratio`; không cache theo tên hiển thị.
- Danh bạ dài dùng virtualization; avatar ngoài viewport không tải full-size.
- Không tải toàn bộ 360 background hoặc toàn bộ 530 identity khi mở một màn hình.
- Skeleton giữ đúng tỷ lệ để không nhảy layout; ảnh tải xong không đổi chiều cao card.

---

## 12. Chống lỗi thị giác

### 12.1. Chống nền trắng

- Kiểm tra alpha/cutout: viền tóc, vai, tay, váy/áo dài, giày không còn quầng trắng.
- Kiểm tra bốn góc và vùng quanh thân: không xuất hiện hình chữ nhật trắng/near-white đặt trên background màu.
- Ảnh nguyên khung có nền sáng thật vẫn được dùng nếu đó là bối cảnh có chủ đích, không phải nền trắng trống.
- Contact sheet QC phải đặt cutout trên nền sáng, nền tối và nền bão hòa để lộ fringe.

### 12.2. Chống lệch mặt

- Audit theo `person_id`: profile, danh bạ list/grid, chat, dating, gia phả phải cùng `identity_id`.
- Screenshot đối chiếu đặt reference portrait cạnh từng surface; người chấm phải nhận ra cùng người không cần đọc tên.
- Đổi outfit/background/pose không đổi cấu trúc mặt, tông da nền, màu mắt nền, dấu vết nhận diện.
- Painted ↔ photoreal chỉ thay nhau khi có style bridge/QC match; chưa chứng minh thì giữ một style cho nhân vật có tên.

### 12.3. Chống crop đầu/chân

- Tự động kiểm tra `head_top_y`, `chin_y`, `foot_bottom_y` sau crop recipe.
- Full-body fail nếu mất đỉnh tóc, giày/chân hoặc tay quan trọng bị cắt không chủ đích.
- Portrait fail nếu cắt cằm, một bên mặt hoặc đỉnh tóc.
- Face avatar fail nếu mặt lệch tâm quá ngưỡng, mắt bị badge che hoặc mặt nhỏ hơn 45% khung.
- Dating/profile fail nếu scrim/chữ phủ cằm/miệng hoặc CTA che chân làm mất outfit chính.

---

## 13. Acceptance tests

### Identity và asset

- **CIL-01:** Cùng NPC mở profile → danh bạ grid → list → chat → dating → gia phả giữ nguyên `person_id + identity_id + gene_id + seed`.
- **CIL-02:** Reload, revert, import/export không đổi mặt/background đã khóa.
- **CIL-03:** Ảnh archetype/photoreal/Douyin chưa gắn identity không xuất hiện cho NPC có tên.
- **CIL-04:** Thiếu variant event thì dùng cutout/portrait đúng identity; audit 0 fallback mặt khác.
- **CIL-05:** Flat-vector/procedural/fashion SVG/tier B/C không xuất hiện ở surface chính.
- **CIL-06:** Chưa có save/chưa chọn nhân vật thì màn chính/profile không hiện nhân vật mặc định.
- **CIL-07:** Hai NPC cùng tồn tại mặc định không trùng identity, trừ sinh đôi/bản sao cốt truyện có dấu phân biệt.
- **CIL-08:** Save cũ B/C/nền trắng migration một lần rồi khóa; mở lại 10 lần không đổi mặt.

### Crop và safe zone

- **CIL-09:** Profile desktop 3:4 thấy đủ đầu/chân, đầu cách mép trên 3–6%, chân cách đáy 3–7%.
- **CIL-10:** Profile mobile 4:5 cao 38–45vh, không che CTA/bottom nav, mặt không bị scrim phủ.
- **CIL-11:** Picker thumbnail 3:4 không cắt đầu/chân trên desktop và mobile.
- **CIL-12:** Danh bạ grid 4:5 thấy mặt ở 1/3 trên, cằm không bị tên/badge che.
- **CIL-13:** Danh bạ list avatar vuông/tròn crop đúng face box, mặt rộng 52–72% khung.
- **CIL-14:** Chat list/header/bong bóng dùng face crop cùng identity, không dùng full-body thu nhỏ.
- **CIL-15:** Dating card 3:4/4:5 không cắt đầu/chân, scrim không chạm cằm/miệng.
- **CIL-16:** Gia phả node nhỏ mặt rộng 55–75%, cờ/badge không phủ mặt.
- **CIL-17:** Crop recipe dùng focal point/face box; đổi variant tóc dài/ngắn vẫn giữ padding tối thiểu.
- **CIL-18:** Không ảnh hero nào bị kéo giãn khác tỷ lệ hoặc upscale quá ngưỡng QC.

### Background 360

- **CIL-19:** Manifest runtime nhận đủ 120 motif + 240 scene, mỗi mục có id/file/thumbnail/tags/safe-zone/hash/license.
- **CIL-20:** Cùng nhân vật/cùng context/mùa ra cùng background sau reload; đổi event/mùa mới được đổi nền.
- **CIL-21:** Background chọn theo outfit palette, cá tính, nghề/nơi sống và bối cảnh; không random mỗi lần mở.
- **CIL-22:** Trẻ em không nhận nền casino/bar/creator/tiệc tối/18+; chùa/nhà thờ/tang lễ dùng nền trang nghiêm.
- **CIL-23:** Avatar nhỏ <72px dùng palette/blur, không hiện họa tiết/sparkle gây nhiễu mặt.
- **CIL-24:** Danh bạ grid có palette đa dạng nhưng độ sáng/bão hòa chuẩn hóa, không card nào lấn át toàn grid.
- **CIL-25:** Background không chứa chữ/logo/watermark/khuôn mặt phụ lớn hơn nhân vật chính.
- **CIL-26:** Cutout trên nền sáng/tối/bão hòa không lộ khung trắng, quầng trắng hoặc bóng cắt cứng.
- **CIL-27:** Người chơi chọn background ở creator/profile thì lựa chọn thắng seed và được lưu vào save.
- **CIL-28:** Chống lặp 5 nền gần nhất khi đổi context/mùa; không đổi nền chỉ vì chuyển list/grid.

### Profile, danh bạ, chat, dating, gia phả

- **CIL-29:** Profile desktop ảnh chiếm 34–40% chiều ngang nội dung; hierarchy ảnh → tên → trạng thái → CTA rõ trong 3 giây.
- **CIL-30:** Profile mobile tên/tuổi/trạng thái/CTA nhìn thấy không cần cuộn quá một màn hình đầu.
- **CIL-31:** Danh bạ chuyển list/grid giữ vị trí theo `person_id`, không đổi avatar/background.
- **CIL-32:** Tìm kiếm/lọc danh bạ không làm người còn lại đổi mặt/nền/crop.
- **CIL-33:** Tình một đêm hai bên chấp thuận lưu danh bạ thì NPC xuất hiện ngay ở list/grid, reload còn nguyên và chat tiếp được.
- **CIL-34:** Block/ghost/no-contact hiện nhãn trạng thái, không xóa lặng lẽ hoặc thay avatar.
- **CIL-35:** Chat header bấm avatar mở đúng hồ sơ NPC; gallery hồ sơ chỉ có ảnh cùng identity/bối cảnh không người.
- **CIL-36:** Dating queue không lộ mặt NPC khác gây nhầm; card sau chỉ là mép trang trí hoặc thumbnail đã ghi rõ.
- **CIL-37:** Dating outfit đúng bối cảnh/dress code; dưới 18 không xuất hiện trong dating.
- **CIL-38:** Gia phả con lai hiện dual-flag/heritage ngoài vùng mặt; quốc tịch và heritage không trộn thành một nhãn.
- **CIL-39:** Avatar gia phả đúng tuổi tại mốc xem; sơ sinh/trẻ nhỏ không dùng mặt/makeup/pose người lớn.
- **CIL-40:** Node gia phả mobile mặt không nhỏ hơn 40px ở chế độ đọc chính; cây lớn chuyển sang danh sách thế hệ/sheet chi tiết.

### Hierarchy, accessibility, hiệu năng

- **CIL-41:** Thu screenshot còn 25%, mặt vẫn là điểm nhận ra đầu tiên trên profile/dating/grid.
- **CIL-42:** Chữ trên ảnh đạt tương phản 4,5:1; tên tiếng Việt có dấu không bị cắt.
- **CIL-43:** Touch target chính tối thiểu 44×44px mobile; CTA không bị bottom nav/sheet che.
- **CIL-44:** Trạng thái quan hệ/online/cảnh báo có nhãn/icon, không chỉ dựa vào màu.
- **CIL-45:** `prefers-reduced-motion` tắt parallax/twinkle; ảnh tĩnh vẫn giữ hierarchy.
- **CIL-46:** Danh bạ dài virtualized, grid dùng thumbnail, không tải full-size cho avatar nhỏ.
- **CIL-47:** Mở profile/dating chỉ tải hero hiện tại + tối đa 1 ảnh prefetch kế tiếp.
- **CIL-48:** Skeleton đúng tỷ lệ, ảnh tải xong không nhảy layout; lỗi ảnh không thay mặt khác.
- **CIL-49:** Desktop 1440×900, laptop 1280×720, mobile 390×844 và 360×800 không tràn ngang/che CTA.
- **CIL-50:** Console error = 0, ảnh hỏng = 0, request 3D/GLB = 0 trong luồng nghiệm thu hình nhân vật.

---

## 14. Screenshot gates

Screenshot phải lấy từ **game thật**, không dùng contact sheet/prototype thay runtime. Mỗi gate chụp desktop và mobile trừ khi ghi khác.

| Gate | Nội dung bắt buộc |
|---|---|
| **CIL-SS-01** | Màn chính chưa save: không nhân vật mặc định |
| **CIL-SS-02** | Tạo nhân vật desktop: preview 34–40%, full-body đủ đầu/chân |
| **CIL-SS-03** | Tạo nhân vật mobile: preview 38–45vh, CTA sticky không che |
| **CIL-SS-04** | Picker grid: thumbnail 3:4, không crop đầu/chân, background đa dạng |
| **CIL-SS-05** | Profile nhân vật chính desktop 3:4 |
| **CIL-SS-06** | Profile nhân vật chính mobile 4:5 |
| **CIL-SS-07** | Hồ sơ NPC nữ trưởng thành cute/quyến rũ đúng identity |
| **CIL-SS-08** | Hồ sơ NPC nam trưởng thành đúng identity |
| **CIL-SS-09** | Danh bạ grid desktop 3–4 cột |
| **CIL-SS-10** | Danh bạ grid mobile 2 cột |
| **CIL-SS-11** | Danh bạ list mobile, avatar face crop + badge chưa đọc |
| **CIL-SS-12** | Chuyển list/grid giữ vị trí và identity |
| **CIL-SS-13** | Chat list + header + bong bóng cùng NPC |
| **CIL-SS-14** | Cuộc gọi/video portrait, nút không che mặt |
| **CIL-SS-15** | Dating card biển/bikini nữ 18+ đúng identity |
| **CIL-SS-16** | Dating card cafe/red carpet/cruise đúng dress code |
| **CIL-SS-17** | Dating card chùa/nhà thờ lịch sự, không gợi cảm sai bối cảnh |
| **CIL-SS-18** | Hồ sơ dating chi tiết + gallery cùng identity |
| **CIL-SS-19** | Gia phả desktop nhiều thế hệ, mặt node rõ |
| **CIL-SS-20** | Gia phả mobile danh sách thế hệ + sheet chi tiết |
| **CIL-SS-21** | Gia phả con lai Việt–Hàn dual-flag/heritage |
| **CIL-SS-22** | Tiến hóa tuổi cùng identity: sơ sinh → trẻ em → trưởng thành → cao tuổi |
| **CIL-SS-23** | Cùng NPC qua profile/list/grid/chat/dating/gia phả đặt cạnh nhau để chấm match |
| **CIL-SS-24** | Cutout trên nền sáng/tối/bão hòa, không khung trắng/fringe |
| **CIL-SS-25** | Background theo outfit/cá tính: áo dài, đen/vàng, xanh ngọc, creator, công sở |
| **CIL-SS-26** | Tên dài tiếng Việt + badge/cờ không che mặt, không cắt dấu |
| **CIL-SS-27** | Empty danh bạ, loading skeleton, lỗi ảnh initials |
| **CIL-SS-28** | Tình một đêm lưu danh bạ → list/grid → reload → chat tiếp |
| **CIL-SS-29** | Block/ghost/no-contact vẫn đúng identity và nhãn trạng thái |
| **CIL-SS-30** | Reduced-motion + cỡ chữ lớn, hierarchy vẫn rõ |
| **CIL-SS-31** | Mobile 360×800 profile/danh bạ/chat/dating không tràn ngang |
| **CIL-SS-32** | Desktop 1440×900 và laptop 1280×720 không khoảng đen thừa quanh hero |

### 14.1. Mẫu nhân vật cho screenshot

Bộ screenshot nghiệm thu tối thiểu gồm:

- 1 nữ Việt Nam trưởng thành cute-quyến rũ;
- 1 nữ Đông Á cá tính mạnh/Douyin-inspired;
- 1 nam Việt Nam tóc two-block/áo da;
- 1 nhân vật con lai Việt–Hàn;
- 1 trẻ em đúng tuổi;
- 1 người cao tuổi;
- 1 nhân vật da/tóc/trang phục sáng trên nền sáng;
- 1 nhân vật trang phục tối trên nền tối;
- 1 NPC casual vừa lưu danh bạ;
- 1 gia đình đa quốc gia ba thế hệ.

Không dùng cùng một nhân vật đẹp nhất cho mọi screenshot để che lỗi crop/background của các identity khác.

---

## 15. Gate điểm >8,5 cho bố cục ảnh nhân vật

Chỉ chấm >8,5 khi đồng thời đạt:

- 0 lệch mặt/fallback mặt khác;
- 0 khung trắng/nền trắng nguyên khối ở surface chính;
- 0 crop mất đầu/chân/cằm trong screenshot gates;
- profile, danh bạ list/grid, chat, dating, gia phả đều >8,5 riêng trên desktop và mobile;
- background 360 được chọn theo identity/context, không random mỗi lần mở;
- lái UI thật trọn luồng tạo nhân vật → profile → danh bạ → chat → dating → gia phả → reload;
- console error = 0, ảnh hỏng = 0, tràn ngang = 0.

Điểm trần cứng:

| Tình trạng | Trần |
|---|---:|
| Còn một surface dùng mặt khác cho nhân vật có tên | **8,0** |
| Còn nền trắng nguyên khối ở profile/dating/danh bạ | **8,0** |
| Crop mất đầu/chân/cằm ở hero/dating/picker | **8,0** |
| Danh bạ mất NPC đã lưu hoặc reload đổi mặt/nền | **8,0** |
| Chỉ có contact sheet/design, chưa screenshot game thật | **8,0** |
| Chỉ chấm desktop hoặc chỉ chấm mobile | **8,0** |
| Ảnh trẻ em sexualize/sai tuổi hoặc dating có dưới 18 | **7,0 và P0** |

Tài liệu này là đặc tả nghiệm thu, không tự nó chứng minh runtime đã đạt >8,5.
