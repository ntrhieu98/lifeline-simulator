# Một Đời — Hệ avatar 2D hơn 500 biến thể

## 1. Mục tiêu và quyết định sản phẩm

- Trước mắt dùng **avatar 2D bán thực tế, chất lượng render đẹp như ảnh mẫu nam châu Á áo da/cargo** cho nhân vật chính và NPC.
- Cơ chế tạo nhân vật 3D không bị xóa: đưa vào **Option → Hiển thị nhân vật → Avatar 2D / Mô hình 3D**. Mặc định Avatar 2D; người chơi bật 3D khi muốn. Phần hoàn thiện 3D làm sau.
- Avatar 2D là hệ **layered frame/skeleton**: một khung tỷ lệ và các điểm neo cố định, ghép lớp cơ thể, mặt, tóc, trang phục, biểu cảm, phụ kiện và hiệu ứng tuổi. Không dùng một ảnh phẳng duy nhất cho mọi trạng thái.
- Mỗi nhân vật có **gene/seed ổn định** để cùng một người vẫn nhận ra qua tuổi, trang phục, biểu cảm, nghề, thu nhập, sức khỏe và nhiều năm game.
- Mục tiêu phát hành đầu: **600 base portrait được tuyển chọn/kiểm duyệt**, vượt yêu cầu >500, cộng hàng triệu tổ hợp lớp. Không tính đổi màu đơn thuần là một base portrait mới.
- Không sao chép khuôn mặt người thật, nhân vật game/anime, logo, trang phục thương hiệu hoặc asset không rõ quyền. Ảnh mẫu chỉ là chuẩn chất lượng/tỷ lệ/phong cách.

## 2. Chuẩn hình ảnh

### 2.1 Phong cách

- Stylized semi-realistic / game render, tỷ lệ người thật thanh mảnh, không chibi, không hoạt hình phẳng.
- Da mịn có chuyển sắc, bóng nhẹ, má/môi tự nhiên; mắt có iris, catchlight, mí và lông mi rõ.
- Tóc nhiều lớp sợi, highlight theo hướng sợi, viền alpha sạch; không tóc dạng mũ/clump cứng.
- Trang phục có nếp vải, đường may, khóa kéo, túi, chất liệu da/vải/denim/len và tách lớp rõ.
- Ánh sáng studio mềm, nền trắng/trong suốt cho creator; nền scene đổi theo địa điểm trong gameplay.
- Ba khung hình bắt buộc:
  1. **Toàn thân** cho creator, profile, shopping trang phục.
  2. **Nửa người** cho storylet, quan hệ, công sở, hẹn hò.
  3. **Chân dung tròn/vuông** cho danh bạ, chat, thông báo, gia phả, công ty.

### 2.2 Canvas và skeleton

Canvas chuẩn đề xuất `1024×1536` cho toàn thân, vùng an toàn 6% mỗi phía. Điểm neo chuẩn hóa 0–1:

| Điểm neo | x | y | Dùng cho |
|---|---:|---:|---|
| Đỉnh đầu | 0.50 | 0.055 | tóc/mũ |
| Tâm mắt | 0.50 | 0.145 | mặt/kính |
| Cằm | 0.50 | 0.205 | hàm/râu |
| Cổ | 0.50 | 0.235 | cổ áo/dây chuyền |
| Vai trái/phải | 0.36/0.64 | 0.275 | áo/khoác |
| Eo | 0.50 | 0.470 | thắt lưng/áo cropped |
| Hông | 0.50 | 0.535 | quần/váy |
| Đầu gối | 0.44/0.56 | 0.745 | quần/giày |
| Cổ chân | 0.44/0.56 | 0.915 | giày |
| Bàn tay | 0.315/0.685 | 0.535 | phụ kiện/túi |

Mỗi asset lớp khai báo `anchor`, `pivot`, `scaleRange`, `zIndex`, `compatibleFrames`, `ageStages`, `genderPresentation`, `skinToneMask`, `colorChannels`, `licenseId`.

Khung cơ thể tối thiểu:

- Sơ sinh nằm nôi/quấn khăn.
- Nhũ nhi, chập chững, mẫu giáo, tiểu học, thiếu niên.
- Trưởng thành nữ, nam, trung tính; slim, cân đối, cơ bắp, đầy đặn.
- Trung niên, cao tuổi; dáng thẳng, hơi gù, dùng gậy/xe lăn khi phù hợp.
- Thai kỳ theo giai đoạn cho nhân vật nữ trưởng thành khi cốt truyện yêu cầu.

## 3. Taxonomy 600 base portrait

Base portrait là tổ hợp gốc đã kiểm duyệt gồm khung, khuôn mặt, tóc nền và trang phục mặc định. Phân bổ mục tiêu:

| Nhóm | Số base | Phạm vi |
|---|---:|---|
| Sơ sinh–5 tuổi | 48 | sơ sinh, nhũ nhi, chập chững, mẫu giáo; nhiều tông da/nguồn gốc |
| 6–11 tuổi | 48 | tiểu học, đồng phục/thường ngày/thể thao |
| 12–17 tuổi | 72 | thiếu niên, học đường, thể thao, phong cách trẻ |
| Nữ 18–39 | 120 | công sở, đời thường, hẹn hò, creator, nghề nghiệp |
| Nam 18–39 | 120 | gồm preset áo da/cargo, công sở, đời thường, nghề nghiệp |
| Trung tính 18–39 | 36 | trình bày giới trung tính/phi nhị nguyên |
| 40–59 tuổi | 72 | trung niên, nghề nghiệp, gia đình, khá giả/lao động |
| 60+ tuổi | 60 | cao tuổi, hưu trí, sức khỏe/dáng đi đa dạng |
| Nghề/đồng phục đặc thù | 24 | y tế, cảnh sát, bếp, xây dựng, thể thao, biểu diễn |
| **Tổng** | **600** | |

Trong mỗi nhóm phải phủ:

- Đông Á, Đông Nam Á, Nam Á, Trung Á, Tây Á/Trung Đông.
- Bắc/Tây/Đông/Nam Phi.
- Bắc/Tây/Đông/Nam Âu.
- Bắc Mỹ bản địa/nhập cư, Mỹ Latin/Caribbean.
- Châu Đại Dương/Thái Bình Dương.
- Con lai và biến thiên trong cùng quốc gia; tránh một khuôn mẫu cho cả dân tộc.

## 4. Lớp và số tổ hợp

### 4.1 Thư viện lớp tối thiểu

| Lớp | Số asset tối thiểu | Ví dụ |
|---|---:|---|
| Khung cơ thể | 24 | tuổi, giới trình bày, thể hình, dáng |
| Khuôn mặt gốc | 120 | cấu trúc mắt/mũi/môi/hàm/gò má |
| Tông da | 16 | dải màu liên tục + undertone |
| Mắt/mày/mi | 72 | hình mắt, màu iris, mày, mi, mí |
| Mũi/môi/má | 72 | sống mũi, môi, má hồng, tàn nhang |
| Tóc | 160 | two-block, dài gợn, bob, xoăn, tết, búi, hói, bạc |
| Màu/highlight tóc | 32 | đen, nâu, vàng, đỏ, xám, nhuộm |
| Biểu cảm | 24 | trung tính, vui, buồn, giận, ngại, yêu, mệt, đau |
| Trang phục toàn thân | 240 | đời thường, công sở, hẹn hò, nghề, lễ hội, thể thao |
| Giày | 80 | sneaker, giày da, cao gót, sandal, boot |
| Phụ kiện | 120 | kính, mũ, trâm, khăn, túi, đồng hồ, trang sức |
| Trang điểm | 48 | tự nhiên, idol, công sở, tiệc, sân khấu |
| Dấu hiệu tuổi/sức khỏe | 48 | nếp nhăn, quầng thâm, bạc tóc, sẹo, bệnh, mệt |
| Nền/khung | 48 | studio, nhà, cafe, công sở, trường, bệnh viện |

Tổng thư viện lớp tối thiểu: **1.104 asset**. Tổ hợp lý thuyết rất lớn; engine chỉ cho phép tổ hợp tương thích theo tuổi, khung, văn hóa, nghề, mùa, địa điểm và trạng thái quan hệ.

### 4.2 Preset mẫu bắt buộc

Preset **Nam châu Á · áo da & cargo** phải có:

- Mặt trẻ Đông Á, tóc đen two-block nhiều lớp.
- Áo khoác da đen cropped mở khóa kéo kim loại.
- Áo thun trắng bên trong.
- Quần cargo charcoal slim, túi hộp hai đùi.
- Sneaker chunky trắng–đen.
- A-pose chính diện, nền trắng/studio, toàn thân.
- Biến thể biểu cảm, màu áo/quần/giày, tóc và phụ kiện nhưng giữ nhận diện preset.

## 5. Gene, seed và tính ổn định

Mỗi nhân vật lưu:

```json
{
  "avatarVersion": 1,
  "seed": "stable-seed",
  "gene": {
    "ancestryMix": [],
    "faceId": "",
    "skinTone": 0.0,
    "undertone": "",
    "eyeShape": "",
    "eyeColor": "",
    "hairTexture": "",
    "hairColor": "",
    "heightClass": "",
    "bodyClass": ""
  },
  "style": {
    "hairId": "",
    "outfitId": "",
    "makeupId": "",
    "accessoryIds": []
  },
  "state": {
    "ageStage": "",
    "expression": "",
    "healthOverlay": "",
    "backgroundId": ""
  }
}
```

Quy tắc:

- Seed chỉ quyết định gene gốc; thay tóc/trang phục/biểu cảm không đổi khuôn mặt.
- Con cái pha trộn gene cha mẹ có biến dị; anh chị em có nét giống nhau nhưng không trùng mặt.
- Chuyển quốc gia không đổi nguồn gốc/khuôn mặt, chỉ đổi trang phục/phong cách theo môi trường nếu người chơi/NPC thích nghi.
- Reload, save/revert, nhánh timeline và export/import giữ nguyên avatar.
- Random nhân vật có khóa từng nhóm: quốc gia, giới trình bày, tuổi, mặt, tóc, trang phục, tính cách/chỉ số.
- NPC ambient được promote thành character bền vững khi lưu danh bạ/tương tác sâu; avatar không đổi sau promote.

## 6. Tiến hóa tuổi và trạng thái

| Tuổi | Hiển thị bắt buộc |
|---|---|
| 0 | Sơ sinh thật trong nôi/quấn khăn, tóc tơ, không trang điểm/pose đứng |
| 1–3 | Nhũ nhi/chập chững, tỷ lệ đầu lớn, đồ trẻ em |
| 4–5 | Mẫu giáo, tóc/trang phục trẻ em |
| 6–11 | Tiểu học, đồng phục/cặp sách |
| 12–17 | Thiếu niên, thay đổi chiều cao/tóc/phong cách, khóa nội dung người lớn |
| 18–39 | Trưởng thành, nghề/hẹn hò/creator theo điều kiện |
| 40–59 | Trung niên, nếp nhăn nhẹ, tóc bạc dần, dáng/trang phục chín chắn |
| 60+ | Cao tuổi, tóc bạc/thưa, nếp nhăn, kính lão/dáng cong khi phù hợp |

Trạng thái phủ lên avatar:

- Mood: vui, buồn, giận, ngại, yêu, ghen, mệt, burnout, đau bệnh.
- Sức khỏe: quầng thâm, xanh xao, sốt, chấn thương, thai kỳ, hồi phục.
- Thu nhập/tầng lớp: chất lượng trang phục, phụ kiện, chăm sóc tóc/da; không biến người nghèo thành caricature.
- Nghề: đồng phục/công cụ theo ca làm, trang phục thường khi ngoài giờ.
- Mùa/thời tiết/địa điểm: áo khoác, ô, đồ bơi, đồ thể thao, lễ phục.
- Quan hệ: nhẫn đính hôn/cưới, trang phục hẹn hò, quà tặng đeo được.

## 7. Quốc gia, nghề và thu nhập

- Preset theo quốc gia phản ánh phân bố ngoại hình, tên, tóc, trang phục thường ngày/lễ hội và phụ kiện; luôn có biến thiên vùng miền/dân tộc/nhập cư.
- NPC tại nơi đang sống chủ yếu là người địa phương; tỷ lệ nước ngoài thay đổi theo khu dân cư, đô thị, du lịch, sân bay, đại học/công ty quốc tế.
- Nghề có bộ trang phục riêng: văn phòng, y tế, giáo viên, bếp, xây dựng, shipper, tài xế, bán hàng, livestream/creator, ca sĩ/diễn viên, vận động viên, công chức, doanh nhân, mặt tối/tù.
- Thu nhập thấp/trung bình/khá/giàu đổi thương hiệu hư cấu, độ mới, phụ kiện và bối cảnh; sản phẩm thật trong Shopping có thể trang bị lên avatar nếu là thời trang/giày/túi/đồng hồ/trang sức.
- Trang phục truyền thống/lễ hội dùng thiết kế nguyên bản, ghi nguồn cảm hứng văn hóa, tránh sao chép họa tiết thiêng/đặc thù khi chưa rõ quyền.

## 8. Option bật/tắt 3D

Trong **Option → Hiển thị nhân vật**:

- **Avatar 2D (mặc định):** dùng hệ layered portrait cho creator, profile, NPC, storylet, danh bạ, điện thoại, gia phả.
- **Mô hình 3D:** bật Phòng tạo hình/diorama 3D hiện tại; gene/face code ánh xạ sang preset 3D gần nhất.
- **Tự động:** 2D cho UI/chat/danh bạ, 3D cho creator/diorama/scene lớn.
- Đổi chế độ không đổi seed, gene, tuổi, trang phục đã sở hữu hay save.
- Thiết bị yếu tự gợi ý 2D; vẫn cho người chơi ép bật 3D kèm cảnh báo hiệu năng.
- Sản phẩm/tài sản vẫn giữ hình ảnh/model như hiện tại; thay đổi này chỉ áp dụng tạo hình nhân vật.

## 9. Pipeline sản xuất asset

1. Vẽ/dựng base portrait nguyên bản theo style guide, khóa camera/ánh sáng/tỷ lệ.
2. Tách lớp mặt, tóc trước/sau, thân, trang phục, giày, phụ kiện, biểu cảm.
3. Chuẩn hóa anchor/pivot, alpha, color channels và mask tông da.
4. Kiểm tra ghép chéo: tóc không thủng trán, áo không xuyên quần, phụ kiện đúng điểm neo.
5. Render contact sheet toàn thân/nửa người/chân dung ở nền trắng, tối và scene thật.
6. Kiểm duyệt đa dạng tuổi/giới/nguồn gốc/thể hình; loại ảnh trùng mặt, méo tay, mắt lệch, tóc cứng, trang phục xuyên lớp.
7. Nén WebP/AVIF, atlas theo nhóm tuổi/danh mục, lazy-load; thumbnail nhỏ cho danh bạ/chat.
8. Manifest mỗi asset: tác giả/nguồn, license, ngày tạo, hash, phiên bản, attribution nếu cần.

Mục tiêu hiệu năng:

- Avatar chân dung hiển thị dưới 100 ms từ cache.
- Toàn thân creator dưới 300 ms sau khi atlas đã tải.
- Không tải toàn bộ 600 base portrait khi mở game; tải theo tuổi/quốc gia/danh mục.
- Danh sách NPC dùng thumbnail 128–256 px và virtualized list.

## 10. Nguồn/tool tham khảo và license

Kết luận: các thư viện avatar SVG mở hữu ích cho kiến trúc seed/lớp và fallback icon, nhưng **không đủ đẹp/bán thực tế như ảnh mẫu**. Hệ chính phải là asset 2D nguyên bản của dự án.

| Nguồn/tool | License | Cách dùng phù hợp |
|---|---|---|
| DiceBear core | MIT | Tham khảo deterministic seed, API/lớp; tự host/thư viện nếu dùng |
| DiceBear Open Peeps | CC0 1.0 | Fallback minh họa, tham khảo mix-and-match; không làm avatar chính |
| DiceBear Avataaars | Free personal/commercial | Fallback/tham khảo lớp mặt/tóc/trang phục |
| DiceBear style CC BY 4.0 | CC BY 4.0 | Chỉ dùng khi ghi công đúng tác giả |
| Personas/Draftbit | MIT | Tham khảo generator/API; phong cách phẳng, không đạt chuẩn mẫu |
| Multiavatar | MIT | Tham khảo tổ hợp đa văn hóa; không làm avatar chính |
| OpenAssets/Ant Games | CC0 theo trang nguồn | Có thể đánh giá từng pack; kiểm tra manifest/hash trước khi dùng |
| Kenney/KayKit/Quaternius | Chủ yếu CC0 theo pack | Asset 3D/icon phụ, kiểm tra từng pack |

Nguồn kiểm tra ngày 2026-12-21:

- DiceBear licenses: https://v9.dicebear.com/licenses/
- DiceBear Open Peeps: https://v9.dicebear.com/styles/open-peeps/
- DiceBear overview/license API: https://www.dicebear.com/start/what-is-dicebear/
- Personas license summary: https://agentgid.com/assets/personas/
- Multiavatar summary: https://allsvgicons.com/avatar-generators/multiavatar/
- OpenAssets: https://openassets.antgames.ai/

Lưu ý: hosted API DiceBear miễn phí cho mục đích phi thương mại theo trang nguồn; nếu dùng thương mại phải dùng thư viện hoặc tự host và tuân thủ license từng style. Không hotlink avatar từ API ngoài trong bản phát hành.

## 11. Acceptance tests

| Mã | Kiểm chứng |
|---|---|
| AV2D-01 | Catalog có ít nhất 501 base portrait duy nhất; mục tiêu 600, không tính đổi màu là base mới |
| AV2D-02 | Mỗi nhóm tuổi/giới/nguồn gốc đạt quota taxonomy và có contact sheet kiểm duyệt |
| AV2D-03 | Preset nam châu Á áo da/cargo đúng tóc two-block, áo da, thun trắng, cargo túi hộp, sneaker |
| AV2D-04 | Cùng seed/gene cho cùng khuôn mặt sau reload, save/revert, export/import |
| AV2D-05 | Đổi tóc/trang phục/biểu cảm không đổi danh tính khuôn mặt |
| AV2D-06 | Sơ sinh là em bé trong nôi; các mốc 1/3/6/12/16/25/40/60/75 đúng tỷ lệ và trang phục |
| AV2D-07 | Con cái pha trộn gene cha mẹ, anh chị em giống nhau nhưng không trùng mặt |
| AV2D-08 | Nhân vật Việt Nam/Nhật/Ấn Độ/Nigeria/Ai Cập/Thụy Điển/Brazil/Mỹ/Fiji khác biệt tự nhiên, không caricature |
| AV2D-09 | NPC nơi sống chủ yếu địa phương; tỷ lệ nước ngoài đúng bối cảnh |
| AV2D-10 | Nghề/thu nhập/mùa/địa điểm đổi trang phục/phụ kiện đúng ngữ cảnh |
| AV2D-11 | Biểu cảm/mood/sức khỏe/thai kỳ hiển thị rõ ở toàn thân, nửa người và chân dung |
| AV2D-12 | Tóc/trang phục/phụ kiện không thủng, xuyên lớp hoặc lệch anchor trong tổ hợp kiểm thử |
| AV2D-13 | Option Avatar 2D/Mô hình 3D/Tự động đổi qua lại không mất gene/save/trang phục |
| AV2D-14 | Danh bạ/chat/gia phả/công ty/storylet dùng cùng avatar nhất quán |
| AV2D-15 | Random toàn diện và khóa từng nhóm hoạt động; random không tạo trẻ em trong dating/18+ |
| AV2D-16 | Lazy-load/atlas/thumbnail đạt ngân sách hiệu năng, không tải toàn bộ catalog lúc mở game |
| AV2D-17 | Mọi asset có manifest nguồn/license/hash; asset CC BY có attribution |
| AV2D-18 | Screenshot desktop/mobile creator, profile, NPC, danh bạ, điện thoại, gia phả không vỡ layout |
| AV2D-19 | Trang phục/giày/túi/đồng hồ mua trong Shopping trang bị được lên avatar khi tương thích |
| AV2D-20 | Thiết bị yếu dùng 2D mượt; ép bật 3D có cảnh báo và quay lại 2D được |

## 12. Thứ tự triển khai

1. **Đợt 1:** khung/skeleton, preset áo da/cargo, 120 base trưởng thành, biểu cảm, danh bạ/chat/profile, Option 2D/3D.
2. **Đợt 2:** đủ 600 base, tuổi sơ sinh→cao tuổi, quốc gia/nghề/thu nhập, gia phả/con cái, Shopping trang bị.
3. **Đợt 3:** mở rộng tóc/trang phục/phụ kiện, sự kiện/mùa/lễ hội, kiểm duyệt đa dạng và tối ưu atlas.
