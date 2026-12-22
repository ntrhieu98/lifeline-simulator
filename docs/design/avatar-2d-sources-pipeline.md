# Avatar/character 2D cho “Một Đời” — nguồn, license và pipeline >500 nhân vật

Ngày research: 21/12/2026  
Phạm vi: avatar/nhân vật 2D đẹp, semi-realistic như ảnh mẫu nam châu Á áo da/cargo; random avatar cho nhân vật chính/NPC; khung/sườn 2D trước, cơ chế tạo nhân vật 3D để trong Option bật/tắt và làm sau; không thay đổi hình ảnh sản phẩm Shopping.  
Lưu ý: đây là research kỹ thuật/license, không phải tư vấn pháp lý. Giá/điều khoản AI và asset pack thay đổi nhanh; phải lưu snapshot điều khoản tại thời điểm mua/tạo và kiểm tra lại trước phát hành thương mại.

## 1. Kết luận ngắn

### 1.1. Không có nguồn CC0/CC BY sẵn nào đạt chất lượng ảnh mẫu

Ảnh mẫu là full-body semi-realistic, tỷ lệ người thật thanh mảnh, mặt/tóc/da/vải có shading chi tiết, nền trắng/trong suốt, pose đứng chính diện. Các thư viện mở an toàn nhất hiện nay:

- **Open Peeps / Humaaans:** CC0, layered rất tốt, nhưng flat/hand-drawn, không semi-realistic.
- **DiceBear:** SVG deterministic, nhiều style CC0/CC BY, nhưng chủ yếu bust/avatar cartoon/flat/pixel.
- **Kenney / LPC:** CC0 hoặc license hỗn hợp, nhưng pixel/toon, không hợp ảnh mẫu.
- **itch.io visual-novel sprite packs:** có semi-realistic đẹp và biểu cảm/trang phục, nhưng mỗi pack ít nhân vật, style không đồng nhất, license thường cấm redistribute file gốc. Game web tải PNG công khai có thể xung đột điều khoản “không phân phối asset standalone” nếu người chơi tải trực tiếp từng file; cần quyền phân phối web rõ ràng hoặc chỉ dùng làm tham khảo/mua commission.
- **Openverse/Wikimedia:** chỉ nên tìm texture/pose/reference phụ; ảnh người thật/illustration rời rạc không tạo hệ nhân vật nhất quán, license từng item và quyền hình ảnh cá nhân/trademark không tự động được cấp.

### 1.2. Phương án khuyến nghị

**Hybrid owned-asset pipeline:**

1. Tạo thư viện gốc thuộc sở hữu dự án bằng AI image generation có điều khoản thương mại rõ, cộng retouch/QC thủ công; hoặc commission họa sĩ vẽ layered base/part.
2. Chuẩn hóa mọi nhân vật trên cùng canvas, pose, ánh sáng, tỷ lệ, palette và style guide.
3. Mỗi “identity” có gene/seed và các biến thể tuổi, biểu cảm, trang phục, tóc; không đếm recolor đơn thuần là nhân vật mới.
4. Dùng layered raster cho phần thay đổi được: body/face base, hair back/front, outfit, accessory, expression overlay; đồng thời xuất ảnh full-body đã composite cho màn hình chính/danh bạ.
5. Chỉ tải ảnh theo nhân vật/địa điểm/gia đình đang hiển thị; không bundle toàn bộ >500 ảnh vào lần tải đầu.
6. Giữ toggle **Nhân vật 2D / Tạo hình 3D (thử nghiệm)** trong Option. Mặc định 2D; 3D không chặn gameplay và không thay ảnh sản phẩm.

Mục tiêu chất lượng thực tế: **semi-realistic stylized 2D**, không hứa photoreal/y chang người thật. Ảnh mẫu là chuẩn style/pose/ánh sáng, không sao chép danh tính, logo hoặc chi tiết độc quyền.

## 2. Định nghĩa “>500 hình nhân vật”

Để tránh thổi số lượng, nên nghiệm thu theo hai lớp:

| Lớp | Mục tiêu tối thiểu | Cách đếm |
|---|---:|---|
| Identity gốc | 160–220 | Khuôn mặt/cấu trúc gene khác nhau rõ, không chỉ đổi màu tóc/áo |
| Ảnh nhân vật dùng được | >500 | Identity × giai đoạn tuổi/trang phục/biểu cảm/pose có khác biệt thị giác rõ |
| Thumbnail/avatar | >500 | Crop mặt/bán thân từ cùng identity, không tính trùng vào tổng ảnh full-body |
| Layer/part | 300–800 | Tóc, trang phục, phụ kiện, biểu cảm, tuổi; không tính là nhân vật hoàn chỉnh |

Ví dụ sản xuất khả thi:

- 180 identity trưởng thành/thiếu niên/người lớn tuổi.
- Mỗi identity có 2–4 biến thể: tuổi gần, trang phục thường/nghề/lễ, biểu cảm neutral/happy/sad/angry.
- 60 identity trẻ em/thiếu niên có biến thể tuổi phù hợp.
- 40 identity cao tuổi.
- Tổng ảnh full-body/bán thân đã composite: khoảng 560–720.
- Random NPC không cần sinh ảnh mới mỗi lần; chọn identity + gene modifier + outfit/hair/expression từ thư viện, lưu `avatarSeed` và `identityId` để nhất quán qua save/reload/revert.

Không nên tạo 500 ảnh AI rời rạc không metadata: sẽ trùng mặt, lệch style, khó già đi, khó làm gia đình giống nhau và khó kiểm soát license/chất lượng.

## 3. Nguồn asset và đánh giá

### 3.1. Bảng tổng hợp

| Nguồn | Dạng asset | License/quyền | Chất lượng so với mẫu | Độ phù hợp |
|---|---|---|---|---|
| Open Peeps | Vector layered: đầu, tóc, mặt, thân, pose đứng/ngồi/bust | CC0; thương mại, sửa, phân phối, không cần credit | Hand-drawn đen trắng, xa semi-realistic | Tốt cho prototype/fallback, không làm art chính |
| Humaaans | Vector layered flat: tóc, áo, quần, pose, scene | CC0; thương mại, không cần credit | Flat corporate, xa mẫu | Prototype/fallback |
| DiceBear | SVG avatar deterministic theo seed, 69 style theo trang hiện tại | Code MIT; style gồm CC0, CC BY 4.0, MIT và điều khoản riêng; hosted API chỉ non-commercial, thương mại phải dùng library/self-host | Cartoon/flat/pixel/bust | Avatar phụ, placeholder, icon NPC xa |
| Kenney | Sprite/toon/pixel/modular parts | Phần lớn CC0, không cần credit; logo Kenney là ngoại lệ | Toon/pixel, xa mẫu | UI/mini-game/fallback |
| Universal LPC | Pixel paperdoll 64×64, nhiều layer/animation | Hỗn hợp CC0/CC BY/CC BY-SA/OGA-BY/GPL theo layer; phải giữ credits từng layer | Pixel RPG, xa mẫu | Không khuyến nghị cho art chính; rủi ro SA/GPL/DRM |
| itch.io VN sprite packs | PNG trong suốt semi-realistic/anime, biểu cảm/trang phục | Từng creator; thường cho dùng trong game thương mại nhưng cấm resell/redistribute raw asset, cấm AI training ở một số pack | Gần nhất trong asset sẵn | Chỉ mua chọn lọc nếu có quyền web distribution rõ; khó đủ >500 đồng nhất |
| Openverse/Wikimedia | Ảnh/illustration rời rạc, lọc license | Từng item; Openverse không tự xác minh license; CC không cấp trademark/publicity/privacy rights | Không đồng nhất | Reference/texture phụ, không làm cast chính |
| AI API thương mại | Full-body/bán thân, edit/reference, biểu cảm/trang phục | Tùy provider/plan; thường cấp quyền dùng output nhưng không bảo đảm độc quyền/copyright/likeness | Gần mẫu nhất nếu prompt/style/QC tốt | Khuyến nghị cho thư viện gốc |
| Stable Diffusion/Flux local | Generate/edit/LoRA/ControlNet/IP-Adapter | Tùy base model, checkpoint, LoRA, ControlNet và dữ liệu train | Có thể gần mẫu, kiểm soát pose tốt | Khuyến nghị nếu có GPU/cloud và audit model |
| Commission họa sĩ | Layered PSD/SVG/PNG theo style guide | Hợp đồng chuyển giao/license độc quyền hoặc rộng | Ổn định nhất, sửa tuổi/gene tốt | Tốt nhất dài hạn, chi phí/thời gian cao |

### 3.2. Open Peeps

- Nguồn: https://www.openpeeps.com/
- Thư viện vector modular của Pablo Stanley, gồm arms/legs/emotions/bodies/poses; trang nguồn tuyên bố CC0, được copy/modify/distribute/remix và dùng thương mại không cần xin phép.
- DiceBear cũng có style Open Peeps CC0: https://www.dicebear.com/styles/open-peeps/
- Ưu điểm: layered thật, số tổ hợp lớn, license sạch, dễ recolor và xuất SVG/PNG.
- Nhược điểm: nét sketch/flat, không có da/tóc/vải semi-realistic; không đạt kỳ vọng “đẹp như hình mẫu”.
- Vai trò đề xuất: fallback khi ảnh chính chưa tải, avatar NPC nền, prototype hệ gene/layer.

### 3.3. Humaaans

- Nguồn bán/tải: https://pablostanley.gumroad.com/l/humaaans?layout=profile&recommended_by=discover
- Mix-and-match tóc, tops, pants, poses; CC0, thương mại/personal, không cần credit.
- Ưu điểm: màu sắc, pose đa dạng, hợp UI đời thường.
- Nhược điểm: flat illustration, tỷ lệ và shading xa mẫu; file nguồn thiên về design tool, cần pipeline trích SVG/part.
- Vai trò: fallback/prototype, không làm cast chính.

### 3.4. DiceBear

- License: https://www.dicebear.com/licenses
- Tổng quan: https://www.dicebear.com/start/what-is-dicebear/
- Code MIT; từng style có license riêng. Trang license hiện ghi 50 style CC0, 14 style CC BY 4.0, 1 style MIT và 4 style theo điều khoản họa sĩ. Hosted HTTP API chỉ dùng non-commercial; sản phẩm thương mại phải dùng library hoặc self-host.
- Ưu điểm: seed deterministic, SVG nhẹ, không cần lưu ảnh, dễ tạo hàng nghìn avatar phụ; một số style có tóc/biểu cảm/phụ kiện.
- Nhược điểm: chủ yếu đầu/bán thân cartoon; không full-body semi-realistic; trộn nhiều style sẽ vỡ art direction.
- Vai trò: avatar danh bạ nhỏ, NPC ambient, placeholder, icon chat khi chưa có ảnh chính. Nếu dùng CC BY phải có màn hình Credits/Attribution trong game.

### 3.5. Kenney

- Ví dụ bundle/license: https://kenney.itch.io/kenney-game-assets?ac=LvmTKnLSZvG
- Asset Kenney thường CC0, dùng thương mại không cần attribution; không dùng logo Kenney như của dự án.
- Ưu điểm: sạch, nhất quán, sprite sheet/atlas tốt.
- Nhược điểm: toon/pixel, không hợp nhân vật semi-realistic và đời sống hiện đại chi tiết.
- Vai trò: mini-game, icon, NPC nền phong cách phụ nếu cần.

### 3.6. Universal LPC

- Research license: https://doppingcastle.com/en/lpc-character-generator-license-guide/
- Layered pixel paperdoll rất mạnh về tổ hợp/animation, nhưng license theo từng layer: CC0, CC BY, CC BY-SA, OGA-BY, GPL. Export phải kèm credits; CC BY-SA/GPL có nghĩa vụ share-alike đối với phần phái sinh, CC BY/CC BY-SA có điều kiện về biện pháp kỹ thuật/DRM.
- Không nên đưa vào art chính của game thương mại nếu chưa có quyết định pháp lý và hệ thống credits theo layer.
- Nếu chỉ dùng CC0/OGA-BY thì pool bị thu hẹp mạnh và vẫn là pixel art.

### 3.7. itch.io visual-novel sprite packs

Ví dụ semi-realistic gần nhu cầu:

- Mei Qipao: https://aiart97.itch.io/mei-qipao-character-sprite-pack-2-outfits-10-expressions-each-20-portraits
- Golden Adonis: https://trinesstudio.itch.io/golden-adonis-male-anime-character-sprite
- Eastern Character Sprite Pack: https://yeobaekatelier.itch.io/eastern-character-sprite-pack
- VN Heroines: https://bornicy.itch.io/vn-heroines-character-sprite-pack-vol-1

Điểm chung:

- PNG trong suốt, pose/biểu cảm/trang phục nhất quán trong từng pack.
- Nhiều pack cho dùng/sửa trong game thương mại, credit tùy chọn.
- Hầu hết cấm resell/redistribute raw file hoặc đưa vào asset pack khác; một số cấm AI training.
- Nhiều pack là AI-generated/AI-assisted và có disclosure; vẫn phải kiểm tra likeness/trademark/style của nhân vật.
- itch.io không có license toàn sàn; mỗi creator/pack tự đặt điều khoản. Research phụ: https://oryn.dev/blog/itch-io-assets

Rủi ro riêng với web game:

- Nếu PNG được phục vụ qua URL công khai và người chơi có thể tải từng sprite gốc, điều khoản “no redistribution” có thể bị hiểu là vi phạm dù asset nằm trong game.
- Đóng gói atlas, hash filename, không để link tải trực tiếp chỉ giảm khả năng trích xuất, không tự tạo quyền pháp lý.
- Trước khi mua số lượng lớn, cần hỏi creator bằng văn bản: quyền dùng trong web game, CDN/cache, atlas, crop/resize/recolor, biểu cảm phái sinh, số dự án, team/contractor, quảng cáo, và việc file có thể bị người dùng trích xuất.
- Không mua 500 sprite từ nhiều creator nếu chưa có style bible; mặt/pose/ánh sáng/tỷ lệ sẽ lệch mạnh.

### 3.8. Openverse/Wikimedia/CC

- Openverse cho lọc `license=cc0` hoặc `license_type=commercial`, mỗi kết quả có creator/license/attribution. Tuy nhiên Openverse không xác minh tính đúng của license do nguồn khai báo.
- CC0/CC BY chỉ xử lý quyền tác giả; không tự cấp trademark, quyền riêng tư, quyền hình ảnh cá nhân hoặc quyền của người/địa điểm trong ảnh.
- CC BY: thương mại được nhưng phải attribution, ghi thay đổi, không gợi ý endorsement.
- Tránh CC BY-NC cho game có khả năng thương mại; tránh CC BY-ND vì cần crop/recolor/composite; cân nhắc kỹ CC BY-SA vì nghĩa vụ share-alike.
- Vai trò: reference pose/trang phục văn hóa, texture, ảnh nền phụ; không dùng ảnh người thật làm NPC nếu chưa có model release/quyền hình ảnh.

## 4. AI image generation

### 4.1. API thương mại

Ưu điểm:

- Chất lượng semi-realistic/full-body gần mẫu nhất.
- Có thể dùng reference image để giữ identity, đổi outfit/biểu cảm/tuổi.
- Không cần GPU local; batch theo identity và biến thể.
- Một số provider cấp quyền sở hữu/chuyển giao quyền output cho khách hàng và có indemnity ở gói API/doanh nghiệp, nhưng phạm vi và loại trừ khác nhau.

Rủi ro bắt buộc kiểm tra:

- Điều khoản theo đúng plan/API, không dựa trang marketing.
- Output có thể không độc nhất; người khác có thể nhận ảnh tương tự.
- Quyền sở hữu output không bảo đảm ảnh đủ điều kiện copyright ở mọi quốc gia.
- Không tự động xóa rủi ro likeness người thật, nhân vật có bản quyền, logo/trademark trên quần áo, biển hiệu, sản phẩm.
- Watermark/provenance như SynthID/C2PA có thể tồn tại; không tìm cách loại bỏ nếu điều khoản cấm.
- Dữ liệu prompt/reference có được dùng train hay không tùy plan; ảnh người dùng upload cần consent và chính sách riêng tư.
- Chi phí tính theo ảnh/độ phân giải/edit/reference; phải tính cả ảnh hỏng, retry, upscale, background removal và QC.

Không khóa pipeline vào một provider. Tạo adapter nội bộ với metadata `provider`, `model`, `modelVersion`, `promptHash`, `referenceIds`, `seed`, `termsSnapshotId`, `generatedAt`, `cost`, `reviewer`, `licenseStatus`.

### 4.2. Stable Diffusion/Flux local hoặc cloud GPU

Ưu điểm:

- Kiểm soát pose bằng ControlNet/OpenPose/depth/canny.
- Giữ identity bằng IP-Adapter/FaceID/PuLID/InstantID hoặc character LoRA.
- Batch lớn, không phụ thuộc rate limit; có thể chạy style LoRA riêng của dự án.
- Dễ tạo biến thể outfit/biểu cảm trên cùng khung/sườn.

Rủi ro:

- License phải audit từng lớp: base model, checkpoint fine-tune, LoRA, ControlNet, IP-Adapter, face embedding model, upscaler, background remover.
- Model “free download” không đồng nghĩa thương mại không điều kiện; một số license có ngưỡng doanh thu hoặc cấm một số use case.
- LoRA train từ ảnh người thật/nhân vật có bản quyền tạo rủi ro likeness/IP; chỉ train từ asset dự án sở hữu hoặc có quyền rõ.
- Cần GPU/VRAM và thời gian vận hành; chất lượng tay/mắt/tóc/trang phục vẫn cần QC/retouch.
- Không có indemnity như một số API doanh nghiệp.

Khuyến nghị kỹ thuật nếu đi local:

- Một base model family duy nhất cho toàn bộ cast.
- Style LoRA nhẹ train từ ảnh gốc dự án đã duyệt, không train từ ảnh mẫu nếu chưa có quyền.
- ControlNet pose/depth để khóa khung 2D: đứng chính diện, A-pose nhẹ, chân trên baseline.
- IP-Adapter/reference cho identity; character LoRA chỉ cho nhân vật chính/NPC quan trọng, không train LoRA cho 500 NPC.
- Inpaint mặt/tay/trang phục, background removal, alpha matting, color normalization.

### 4.3. Commission/layered illustration

Đây là cách ổn định nhất cho hệ tuổi/gene/layer:

- Họa sĩ vẽ 12–20 base body/face archetype, 40–80 tóc, 60–120 outfit, 30–60 biểu cảm/phụ kiện.
- Hợp đồng cần ghi: chuyển giao quyền hoặc license độc quyền/không độc quyền, thương mại, sửa/crop/recolor/composite, phân phối qua web/CDN, atlas, quảng cáo, sequel/DLC, team/contractor, quyền dùng file nguồn, cam kết không sao chép người thật/nhân vật/logo, nghĩa vụ sửa lỗi.
- Chi phí ban đầu cao nhưng giảm retry AI và rủi ro license.
- Có thể kết hợp: họa sĩ tạo style bible/base/part chính; AI tạo biến thể phụ rồi retouch theo cùng style.

## 5. Pipeline sản xuất >500 nhân vật

### 5.1. Style bible và khung/sườn 2D

Chuẩn hóa trước khi tạo hàng loạt:

- Canvas master: 1024×1536 hoặc 1200×1800, RGBA, nhân vật chiếm 88–94% chiều cao.
- Baseline chân cố định, tâm cơ thể cố định, đầu/mắt/vai/hông ở vùng tọa độ chuẩn theo nhóm tuổi.
- Pose chính: đứng chính diện, A-pose nhẹ, tay rời thân, nhìn camera; pose phụ: 3/4, ngồi, khoanh tay, cầm điện thoại, nghề nghiệp.
- Ánh sáng studio mềm, hướng sáng cố định, bóng tiếp đất tách layer hoặc bỏ bóng.
- Palette da/tóc/mắt/trang phục có mã màu; tránh logo/thương hiệu thật trên quần áo.
- Tỷ lệ theo tuổi:
  - Sơ sinh: nằm nôi/quấn khăn, không dùng pose đứng.
  - 1–3: đầu lớn, thân ngắn, trang phục trẻ em.
  - 4–11: tỷ lệ trẻ em, không makeup/trang phục người lớn.
  - 12–17: thiếu niên, trang phục phù hợp tuổi, khóa nội dung người lớn.
  - 18–39: trưởng thành.
  - 40–59: dấu tuổi nhẹ, tóc/da/dáng thay đổi.
  - 60+: tóc bạc/thưa, nếp nhăn, dáng/kính/phụ kiện phù hợp.
- Biểu cảm tối thiểu: neutral, happy, sad, angry, surprised, shy/blush, tired, thinking. Trẻ em chỉ dùng biểu cảm phù hợp.

### 5.2. Gene và identity

Mỗi NPC lưu gene thay vì chỉ lưu file ảnh:

```json
{
  "identityId": "idn_000123",
  "avatarSeed": "npc-...",
  "ageStage": "adult",
  "presentation": "masculine",
  "ancestryRegion": "east-asia",
  "skinTone": "warm-medium",
  "faceShape": "oval",
  "eyeShape": "almond",
  "hairStyle": "two-block",
  "hairColor": "black",
  "bodyType": "slim",
  "heightClass": "tall",
  "outfitId": "leather-jacket-cargo",
  "expression": "neutral",
  "poseId": "standing-front",
  "familyResemblance": {
    "parentA": "idn_000010",
    "parentB": "idn_000011",
    "inheritanceWeights": {}
  },
  "assetVersion": "avatar2d-v1"
}
```

Nguyên tắc:

- Quốc gia/nơi sống ảnh hưởng phân bố ngoại hình, tên, ngôn ngữ, trang phục và phong cách; không gán một khuôn mặt khuôn mẫu cho cả quốc gia.
- Gene quyết định mặt/da/tóc/mắt/chiều cao; chuyển quốc gia chỉ đổi outfit/phong cách, không đổi chủng tộc/khuôn mặt.
- Con cái pha trộn đặc điểm cha mẹ và có biến dị; anh chị em dùng identity gần nhau nhưng không trùng ảnh.
- Cùng một người qua tuổi phải giữ `identityId`, màu mắt/tóc gốc, nốt ruồi/sẹo nhẹ nếu có, cấu trúc mặt và tỷ lệ nhận diện.
- Random có seed để save/reload/revert không đổi mặt.

### 5.3. Layered raster

Layer đề xuất, từ dưới lên:

1. `hair-back`
2. `body-base` hoặc `outfit-lower`
3. `outfit-upper`
4. `neck/face-base`
5. `ears/nose/mouth`
6. `eyes/brows/lashes`
7. `hair-front`
8. `accessory` kính, mũ, trang sức, túi
9. `expression-overlay` má hồng, nước mắt, mồ hôi, quầng thâm
10. `foreground-prop` điện thoại, sách, dụng cụ nghề

Mỗi layer cần:

- Cùng canvas/anchor với base.
- Alpha sạch, không viền trắng/đen.
- Mask vùng da/tóc/vải để recolor.
- Metadata nhóm tuổi, presentation, outfit category, mùa, nghề, quốc gia/văn hóa, mức trang trọng.
- Kiểm tra va chạm: tóc dài với áo khoác, mũ với tóc, kính với mắt, túi với tay.

AI tạo từng layer riêng thường lệch mép/ánh sáng. Cách an toàn hơn:

- Tạo full-body hoàn chỉnh cho identity/outfit chính.
- Tạo biểu cảm bằng edit/inpaint vùng mặt từ cùng ảnh gốc.
- Tạo outfit variant bằng edit có mask thân/quần áo, giữ mặt/tóc/pose.
- Chỉ tách layer thật cho tóc/phụ kiện/biểu cảm nếu QC mép đạt chuẩn.
- Với commission, yêu cầu file layered gốc ngay từ đầu.

### 5.4. Quy trình batch

1. **Brief ma trận cast:** tuổi, presentation, khu vực nguồn gốc, body type, nghề, tầng lớp, phong cách, mùa.
2. **Tạo identity sheet:** mặt chính diện, bán thân, full-body neutral; duyệt không giống người nổi tiếng/nhân vật có bản quyền.
3. **Khóa identity:** reference/seed/LoRA nhẹ nếu cần.
4. **Sinh biến thể:** tuổi, outfit, biểu cảm, pose; mỗi biến thể ghi parent asset.
5. **QC tự động:** kích thước, alpha, baseline, mặt/tay, trùng lặp perceptual hash, màu da/tóc lệch, logo/chữ lạ.
6. **QC người:** mặt, mắt, tay, tóc, trang phục, tuổi, văn hóa, tính phù hợp trẻ em, likeness.
7. **Retouch:** sửa tay/mắt, xóa logo/chữ, chuẩn màu, alpha matting, crop.
8. **Xuất derivative:** full, medium, thumb, bust crop; AVIF/WebP/PNG fallback.
9. **Manifest/license ledger:** nguồn, provider/model hoặc họa sĩ, điều khoản, chi phí, người duyệt, hash file.
10. **Đóng gói theo chunk:** tuổi/khu vực/gia đình/địa điểm; lazy-load và cache.

### 5.5. Ma trận cast gợi ý

| Nhóm | Identity | Ảnh dùng được mục tiêu |
|---|---:|---:|
| Sơ sinh/nhũ nhi | 24 | 48 |
| Trẻ 1–11 | 48 | 96 |
| Thiếu niên 12–17 | 48 | 96 |
| Trưởng thành 18–39 | 120 | 300 |
| Trung niên 40–59 | 60 | 150 |
| Cao tuổi 60+ | 40 | 80 |
| Tổng | 340 identity/biến thể gốc | 770 ảnh mục tiêu |

Nếu ngân sách thấp hơn, giảm identity nhưng giữ >500 ảnh bằng outfit/biểu cảm/tuổi; không giảm QC/license.

Phân bổ khu vực nên theo gameplay và nơi nhân vật sống, không cần mọi quốc gia có cast riêng ngay từ đầu. Ưu tiên Đông Nam Á/Đông Á, Nam Á, Trung Đông/Bắc Phi, châu Phi, châu Âu, Bắc Mỹ, Mỹ Latin/Caribbean, châu Đại Dương; trong mỗi khu vực có biến thiên da/tóc/mắt/trang phục và thiểu số/nhập cư.

## 6. Tối ưu web và lazy-load

### 6.1. Kích thước file

Không bundle >500 ảnh full-size vào artifact lần đầu.

- Master lưu ngoài bundle: PNG/TIFF/PSD 1024×1536 hoặc lớn hơn.
- Derivative hiển thị:
  - Full-body lớn: 768×1152 WebP/AVIF alpha, mục tiêu 80–180 KB.
  - Card/danh bạ: 384×576, mục tiêu 30–80 KB.
  - Thumbnail: 192×288 hoặc crop mặt 192×192, mục tiêu 8–25 KB.
  - Bust/chat: 256×256 hoặc 384×384.
- 500 ảnh full derivative ở 120 KB/ảnh ≈ 60 MB tổng thư viện; chỉ tải theo nhu cầu.
- 500 thumbnail ở 15 KB/ảnh ≈ 7,5 MB; vẫn nên chia chunk/virtualized list.
- Ngân sách tải đầu: shell + nhân vật chính + gia đình gần + NPC màn hình hiện tại, mục tiêu <2–4 MB ảnh.
- Dùng `srcset/sizes`, `width/height` hoặc aspect-ratio để tránh layout shift; ảnh hero/nhân vật chính không lazy-load, ảnh dưới fold dùng `loading="lazy"`.

### 6.2. Atlas/sprite sheet

- Atlas phù hợp thumbnail/icon/biểu cảm nhỏ và nhiều sprite cùng màn hình; giúp giảm request/draw call trong canvas.
- Không nhét toàn bộ full-body 768×1152 vào một atlas khổng lồ: tốn RAM/GPU, khó lazy-load, một nhân vật cũng phải tải cả sheet.
- Chia atlas theo ngữ cảnh: `family-core`, `contacts-page-01`, `location-cafe`, `school`, `office`, mỗi atlas 1024×1024 hoặc 2048×2048, padding 2–4 px chống bleeding.
- Ảnh full-body hero dùng file riêng AVIF/WebP; thumbnail dùng atlas hoặc file riêng tùy số lượng hiển thị.
- Manifest JSON chứa frame, anchor, baseline, crop mặt, kích thước, hash, version.

### 6.3. Cache và versioning

- Filename chứa content hash; cache immutable dài hạn.
- Manifest version riêng; save game lưu `identityId`, `variantId`, `assetVersion`, không lưu URL tạm.
- Khi đổi art, giữ mapping identity cũ → variant mới để save cũ không mất mặt.
- Prefetch có giới hạn: nhân vật chính, bạn đời/gia đình, NPC địa điểm sắp vào; hủy prefetch khi chuyển màn hình.
- Fallback khi ảnh lỗi/chưa tải: silhouette/SVG DiceBear/Open Peeps cùng tỷ lệ khung, không nhảy layout.
- Không hotlink ảnh từ nguồn ngoài; tải về, kiểm tra license, tự host/CDN của dự án.

## 7. License ledger bắt buộc

Mỗi asset/identity phải có bản ghi:

```json
{
  "assetId": "char_000123_adult_neutral",
  "identityId": "idn_000123",
  "sourceType": "ai-api|local-model|commission|cc0|cc-by|asset-pack",
  "creatorOrProvider": "",
  "modelOrPack": "",
  "sourceUrl": "",
  "license": "",
  "licenseVersion": "",
  "termsSnapshot": "licenses/2026-12-21/provider-terms.pdf",
  "commercialUse": true,
  "webDistribution": true,
  "modification": true,
  "redistributionRaw": false,
  "attributionText": "",
  "aiGenerated": true,
  "referenceRights": "",
  "likenessReview": "passed",
  "trademarkReview": "passed",
  "reviewer": "",
  "fileHash": "",
  "createdAt": "2026-12-21"
}
```

Build phải chặn asset nếu:

- Thiếu nguồn/license/điều khoản.
- License NC/ND hoặc không rõ quyền sửa/phân phối web.
- Có logo/thương hiệu/chữ lạ chưa xóa.
- Giống người thật/người nổi tiếng/nhân vật có bản quyền.
- Trẻ em có trang phục/pose/biểu cảm không phù hợp tuổi.
- File alpha lỗi, mặt/tay lỗi nặng, baseline lệch.

## 8. Rủi ro chính

### 8.1. License và quyền hình ảnh

- CC0 không bảo đảm người tải lên thật sự có quyền cấp CC0.
- CC BY cần attribution đúng; CC BY-SA có share-alike; NC/ND không phù hợp.
- Asset pack “commercial use” không đồng nghĩa được redistribute raw file, dùng cho nhiều dự án, team/contractor hoặc quảng cáo.
- AI output có thể giống người thật/nhân vật/logo; quyền dùng output không xóa rủi ro bên thứ ba.
- Không dùng ảnh mẫu user gửi để train LoRA hoặc sao chép danh tính nếu chưa rõ quyền; chỉ dùng làm style/pose reference nội bộ theo phạm vi user cho phép.

### 8.2. Nhất quán tuổi/gene

- AI edit “già đi/trẻ lại” thường đổi mặt, tóc, tỷ lệ và trang phục.
- Identity trẻ em không thể chỉ thu nhỏ người lớn; cần base tỷ lệ riêng.
- Gia đình giống nhau cần gene/reference chung, không random độc lập.
- Biểu cảm edit có thể làm lệch mắt/miệng; cần khóa vùng mặt và QC.
- Outfit edit có thể đổi tay/chân/baseline; cần mask và pose control.

### 8.3. Đa dạng và stereotype

- Không dùng một mặt đại diện cho cả quốc gia/dân tộc.
- Trang phục truyền thống/tôn giáo phải đúng ngữ cảnh, không biến thành costume caricature.
- Phân bố ngoại hình theo nơi sống nhưng vẫn có nhập cư, con lai, thiểu số và biến thiên cá nhân.
- Tránh prompt/preset gắn tính cách, nghề, giàu nghèo hoặc đạo đức với chủng tộc/giới tính/tuổi.

### 8.4. Hiệu năng

- 500 ảnh full-size có thể làm artifact nặng, tải lạnh chậm, tốn RAM mobile.
- Atlas quá lớn gây decode/GPU memory spike.
- Ảnh alpha AVIF/WebP cần fallback và kiểm tra viền trên nền sáng/tối.
- Danh bạ/gia phả dài phải virtualize, chỉ render thumbnail trong viewport.

## 9. Lộ trình triển khai đề xuất

### Đợt 0 — Style/prototype

- 12 identity mẫu: nam/nữ, trẻ em, thiếu niên, trưởng thành, trung niên, cao tuổi, nhiều khu vực.
- Mỗi identity 1 full-body, 1 bust, 3 biểu cảm, 2 outfit.
- So với ảnh mẫu về pose, tỷ lệ, ánh sáng, tóc, vải, alpha.
- Chốt provider/họa sĩ, style bible, canvas, manifest, license ledger.

### Đợt 1 — Cast lõi

- 120 identity, khoảng 300 ảnh dùng được.
- Ưu tiên Việt Nam/Đông Á/Đông Nam Á và các NPC thường gặp.
- Tích hợp random avatar, danh bạ, gia đình, quan hệ, công sở/cafe/gym.
- Toggle 2D/3D trong Option; mặc định 2D.

### Đợt 2 — Mở rộng >500

- Tăng lên 220–340 identity/biến thể gốc, >500 ảnh full/bán thân.
- Bổ sung khu vực, nghề, tầng lớp, mùa, lễ hội, trang phục địa phương.
- Atlas thumbnail theo chunk, prefetch theo địa điểm/gia đình.

### Đợt 3 — Layer/custom sâu

- Tách hair/outfit/accessory/expression layer đạt chuẩn.
- Custom nhân vật chính bằng gene/slider 2D.
- 3D creator vẫn là option thử nghiệm riêng, không thay 2D mặc định cho tới khi chất lượng vượt rõ.

## 10. Acceptance tests

- **AV2D-01:** Có >500 ảnh nhân vật dùng được, đếm theo manifest; không tính recolor đơn thuần, thumbnail trùng hoặc layer rời.
- **AV2D-02:** Có tối thiểu 160 identity gốc khác mặt/gene rõ.
- **AV2D-03:** Random avatar theo seed tái lập; reload/revert giữ đúng mặt/outfit.
- **AV2D-04:** Cùng identity qua các mốc tuổi nhận ra được, tỷ lệ tuổi đúng, trẻ em không dùng pose/trang phục người lớn.
- **AV2D-05:** Gia đình có nét giống nhau; con lai/nhập cư không bị đổi gene khi chuyển quốc gia.
- **AV2D-06:** Cast phủ nhiều khu vực, presentation, body type, nghề, tầng lớp; không một khuôn mặt cho cả quốc gia.
- **AV2D-07:** Ảnh full-body/bán thân/bust/thumbnail cùng identity nhất quán.
- **AV2D-08:** Biểu cảm neutral/happy/sad/angry/surprised/shy/tired/thinking không làm lệch identity.
- **AV2D-09:** Outfit thường/nghề/lễ/mùa không xuyên tóc/tay, không logo/thương hiệu lạ.
- **AV2D-10:** Alpha sạch trên nền trắng, đen, scene cafe/gym/văn phòng; không viền halo.
- **AV2D-11:** Baseline/anchor ổn định khi đổi biểu cảm/outfit; nhân vật không nhảy vị trí.
- **AV2D-12:** License ledger đủ 100% asset; build chặn asset thiếu quyền.
- **AV2D-13:** CC BY có attribution trong Credits; không dùng NC/ND/SA trái quyết định dự án.
- **AV2D-14:** Asset pack có quyền web/CDN/atlas bằng văn bản nếu không phải CC0/owned.
- **AV2D-15:** AI asset có provider/model/prompt hash/reference rights/terms snapshot/reviewer.
- **AV2D-16:** Không asset nào giống người nổi tiếng/nhân vật có bản quyền theo QC.
- **AV2D-17:** Tải đầu chỉ gồm shell + nhân vật chính/gia đình/NPC hiện tại; không tải toàn bộ >500 ảnh.
- **AV2D-18:** Danh bạ/gia phả virtualized, thumbnail lazy-load, không tràn ngang/nhảy layout.
- **AV2D-19:** AVIF/WebP alpha có fallback; ảnh lỗi dùng silhouette cùng khung.
- **AV2D-20:** Atlas thumbnail chia chunk hợp lý, padding chống bleeding, không atlas full-body khổng lồ.
- **AV2D-21:** Toggle 2D/3D trong Option hoạt động; mặc định 2D, tắt 3D không mất save/gene.
- **AV2D-22:** Ảnh sản phẩm Shopping giữ nguyên, không bị thay bởi hệ avatar 2D.
- **AV2D-23:** Screenshot desktop/mobile: tạo nhân vật, màn hình chính, danh bạ, gia phả, quan hệ, công sở, cafe, gym.
- **AV2D-24:** Đo dung lượng tải đầu, số request ảnh, thời gian hiện nhân vật chính, RAM/decode trên mobile yếu.

## 11. Nguồn đã kiểm tra

- Open Peeps: https://www.openpeeps.com/
- DiceBear licenses: https://www.dicebear.com/licenses
- DiceBear overview: https://www.dicebear.com/start/what-is-dicebear/
- DiceBear Open Peeps: https://www.dicebear.com/styles/open-peeps/
- Humaaans: https://pablostanley.gumroad.com/l/humaaans?layout=profile&recommended_by=discover
- Kenney bundle: https://kenney.itch.io/kenney-game-assets?ac=LvmTKnLSZvG
- LPC license guide: https://doppingcastle.com/en/lpc-character-generator-license-guide/
- itch.io asset license guide: https://oryn.dev/blog/itch-io-assets
- Mei sprite pack: https://aiart97.itch.io/mei-qipao-character-sprite-pack-2-outfits-10-expressions-each-20-portraits
- Golden Adonis: https://trinesstudio.itch.io/golden-adonis-male-anime-character-sprite
- Eastern Character Sprite Pack: https://yeobaekatelier.itch.io/eastern-character-sprite-pack
- VN Heroines: https://bornicy.itch.io/vn-heroines-character-sprite-pack-vol-1
- Modular Pixel Characters CC0: https://riclmbr.itch.io/modular-pixel-characters-character-creator-pack-350-items-48x48
- SpriteCanvas CC0 packs: https://spritecanvas.itch.io/free-cc0-2d-and-pixel-character-packs
- Image optimization: https://rgdev.studio/resources/blog/image-optimization-guide/
- PixiJS sprite sheets: https://www.eazystudio.com/blog/sprite-sheets-pixijs/
- Openverse license research: https://agentapilist.com/agent-tools/openverse-api/
- AI commercial rights research: https://cuta.app/blog/ai-image-generator-free-tiers-commercial-rights-synthid-guide
- Stable Diffusion consistency research: https://iimagined.ai/blog/stable-diffusion-consistent-character

## 12. Quyết định cần parent/builder chốt

1. Ngân sách và thời gian cho AI API/cloud GPU/commission.
2. Mức thương mại dự kiến để chọn điều khoản AI/asset pack.
3. Có chấp nhận attribution CC BY trong Credits hay chỉ dùng CC0/owned.
4. Số identity gốc tối thiểu ngoài tổng >500 ảnh.
5. Khu vực/quốc gia ưu tiên cho cast đợt đầu.
6. Mức layer custom: chỉ random outfit/biểu cảm hay cho người chơi nặn mặt/tóc/trang phục 2D sâu.
7. 3D creator trong Option là ẩn hoàn toàn, thử nghiệm beta hay vẫn hiện preset hiện tại.
