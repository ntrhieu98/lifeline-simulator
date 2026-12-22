# Shopping, tài sản và nguồn asset — Game “Một Đời”

> Mục tiêu: Shopping là hub thật kiểu BitLife x The Sims, mọi món có hình/icon/model, thông số, công dụng và vòng đời sở hữu; mua/bán/tặng/cho mượn/cho thuê/cầm cố/sửa/nâng cấp đều nối quan hệ, tiền, timeline và NPC phản ứng. Chỉ dùng asset có license rõ; không tải asset không rõ quyền, không dùng logo/thương hiệu thật nếu license không cho phép.

## 1. Nguyên tắc nguồn asset

### 1.1 Thứ tự ưu tiên

1. **CC0**: Kenney, KayKit, Poly Haven, ambientCG, Quaternius pack ghi CC0. Ưu tiên cho model/icon/texture đóng gói trong game.
2. **MIT/ISC**: Lucide, Tabler cho icon UI; giữ copyright/license notice trong màn hình Credits/Third-party licenses.
3. **CC BY**: Game-icons.net, Openverse/OpenGameArt/Sketchfab từng item; chỉ dùng khi có attribution đầy đủ theo item.
4. **QAL của Quaternius**: dùng trong game thương mại được, không attribution bắt buộc, nhưng **không** resell/redistribute asset standalone; ghi rõ pack nào QAL, không trộn với CC0.
5. Tránh mặc định: CC BY-NC, CC BY-ND, CC BY-SA/GPL cho asset đóng gói nếu chưa có quyết định pháp lý riêng; Sketchfab Standard/Editorial; ảnh sản phẩm thương hiệu thật; asset itch.io/Unity/Unreal không đọc license từng pack.

### 1.2 Nguồn đã research

| Nguồn | Dùng cho | License/attribution | Lưu ý triển khai |
|---|---|---|---|
| Kenney | Model low-poly xe/nhà/nội thất/props, UI/icon, sprite | CC0, không bắt buộc credit; không dùng logo Kenney | Ưu tiên GLB; giữ texture colormap đi kèm; credit tự nguyện “Assets: Kenney (kenney.nl), CC0” |
| KayKit | Furniture Bits, City Builder Bits, Restaurant Bits, props | CC0 theo từng pack, không bắt buộc credit | Đọc license từng pack khi tải; không resell bản chưa sửa/claim là của mình theo yêu cầu lịch sự của tác giả |
| Quaternius | Model xe, nhà, props, nhân vật/NPC nền | Từng kit CC0 hoặc QAL; QAL cấm redistribute/resell asset standalone | Lưu license file của kit; ưu tiên kit CC0; QAL chỉ nhúng trong game, không xuất asset pack |
| Poly Haven | Model props/nội thất realistic, texture PBR, HDRI | CC0, không bắt buộc credit | Model nặng: decimate, resize texture 1K–2K, Draco/Meshopt/KTX2; API live có điều kiện credit riêng nên snapshot asset thay vì phụ thuộc runtime |
| ambientCG | Texture PBR gỗ/da/vải/kim loại/đá, decal, HDRI, model | CC0 1.0, không bắt buộc credit | Dùng texture 1K/2K cho web; ghi nguồn trong asset manifest |
| Lucide | Icon UI/shopping/tài sản | ISC; một số icon Feather-derived MIT | Giữ toàn bộ LICENSE trong credits; không cần credit hiển thị từng icon |
| Tabler Icons | Icon bổ sung độ phủ lớn | MIT | Giữ copyright/license notice |
| Game-icons.net | Icon vật phẩm/quà/trang sức/công cụ phong cách game | Chủ yếu CC BY 3.0; một số tác giả CC0 | Attribution theo tác giả từng icon: “Icons made by {author}. Available on https://game-icons.net” |
| Openverse | Ảnh tham chiếu/catalog, ảnh nền cửa hàng | Từng item CC0/CC BY/CC BY-SA/NC/ND... | Chỉ lọc `license=cc0,by` + commercial; lưu attribution string, creator, license_url, foreign landing page; Openverse không bảo chứng license nên kiểm tra nguồn gốc |
| OpenGameArt | Sprite/icon/model cộng đồng | Từng item CC0/CC BY/OGA-BY/CC BY-SA/GPL | Ưu tiên CC0/CC BY/OGA-BY; tránh SA/GPL nếu đóng gói thương mại; lưu attribution notice của tác giả |
| Sketchfab | Model đặc thù xe/điện tử/nhà | Từng model CC0/CC BY/NC/ND/SA hoặc Standard | Chỉ CC0/CC BY; attribution theo creator + link model; không coi filter “free” là license chung |

Nguồn kiểm chứng chính: Poly Haven license `https://polyhaven.com/license`; Quaternius QAL `https://quaternius.com/license.html`; Sketchfab download/license `https://help.sketchfab.com/en/articles/16152217-downloading-3d-models`; OpenGameArt FAQ `https://opengameart.org/content/faq`; Openverse attribution docs `https://docs.openverse.org/packages/python/openverse_attribution/index.html`; KayKit bundle `https://kaylousberg.itch.io/bits-bundle-1`.

### 1.3 Asset manifest bắt buộc

Mỗi asset đóng gói phải có record:

```json
{
  "assetId": "kenney_furniture_sofa_01",
  "source": "Kenney",
  "sourceUrl": "...",
  "pack": "Furniture Kit",
  "author": "Kenney",
  "license": "CC0-1.0",
  "licenseUrl": "...",
  "attributionRequired": false,
  "attributionText": "Assets: Kenney (kenney.nl), CC0",
  "downloadedAt": "2026-12-21",
  "originalFile": "sofa.glb",
  "sha256": "...",
  "modifications": ["decimate", "recolor", "resize-texture-1k"],
  "commercialUse": true,
  "redistributeStandalone": true
}
```

- Build fail nếu asset thiếu license/source/hash hoặc license thuộc NC/ND/Editorial.
- Màn hình **Cài đặt → Nguồn & giấy phép** liệt kê attribution CC BY, MIT/ISC notice và credit tự nguyện CC0.
- Không hotlink ảnh/model từ CDN bên thứ ba trong bản phát hành; snapshot, tối ưu và đóng gói/lazy-load từ game.
- Thương hiệu trong catalog dùng tên hư cấu tương đương; model không mang logo thật.

## 2. Cấu trúc Shopping

### 2.1 Hub và điều hướng

- Mục chính **Tài sản/Tài chính** hoặc **Shopping** trong Option nếu menu chính đã đủ 5 mục; tìm kiếm nhanh theo tên/danh mục/công dụng.
- Tab: **Mua sắm | Tài sản của tôi | Quà tặng | Cho thuê/Cầm cố | Lịch sử**.
- Danh mục: Thời trang, Trang sức/Đồng hồ, Điện tử, Nội thất/Smart Items, Công cụ/Thiết bị, Xe, Nhà/Bất động sản, Quà tặng/Hoa, Dịch vụ, Thú cưng/Đồ thú cưng, Học tập/Kỹ năng, Sức khỏe/Làm đẹp, Thể thao/Giải trí.
- Mỗi danh mục có icon, ảnh bìa, số món, khoảng giá và bộ lọc: giá, chất lượng, mới/cũ, công dụng, tuổi, thành phố, trả góp, đang giảm giá, phù hợp NPC/nghề.
- Thẻ món: ảnh/render 3D, icon danh mục, tên/dòng/phiên bản, giá, giá cũ/khuyến mãi, đánh giá, tình trạng, công dụng chính, chi phí vận hành, nút Xem/Mua/Tặng/So sánh.
- Chi tiết món: model 3D xoay/zoom hoặc ảnh lớn, gallery màu/biến thể, thông số, “Dùng để làm gì”, hiệu ứng gameplay, điều kiện tuổi/kỹ năng/giấy phép, bảo hành, trả góp, chi phí bảo trì, khấu hao dự kiến, nơi bán/giao hàng, đánh giá NPC.
- So sánh tối đa 3 món cùng loại: giá, thông số, công dụng, chi phí sở hữu 1/5 năm, giá bán lại dự kiến.

### 2.2 Catalog tối thiểu

| Danh mục | Ví dụ món | Thông số/công dụng |
|---|---|---|
| Thời trang | áo thun, áo da, váy, suit, giày/sneaker, túi, kính | size/màu/chất liệu, ngoại hình/danh tiếng, phù hợp nghề/sự kiện/thời tiết |
| Trang sức | nhẫn thường/đính hôn/cưới, dây chuyền, đồng hồ, vòng | chất liệu/đá, giá trị giữ, quà/cầu hôn/danh tiếng |
| Điện tử | điện thoại, laptop, PC, máy ảnh, tablet, tai nghe, console | CPU/GPU/RAM/SSD/màn hình/pin/camera, học/làm/freelance/stream/game/creator |
| Nội thất | sofa, giường, bàn làm việc, bếp, tủ lạnh, máy giặt, đèn, thảm | kích thước/phòng, mood/năng lượng/sức khỏe, Smart Item passive/storylet unlock |
| Công cụ | bộ đồ nghề, máy khoan, thiết bị gym, nhạc cụ, máy pha cà phê | kỹ năng, sửa nhà/xe, tập luyện, biểu diễn, stress/năng lượng |
| Xe | xe đạp, xe máy, ô tô, xe điện, xe sang | động cơ/motor, công suất, nhiên liệu/pin, an toàn, biển số, km, bảo hiểm/đăng kiểm |
| Nhà | phòng trọ, căn hộ, nhà phố, biệt thự, penthouse, đất | diện tích/tầng/phòng/vị trí, ở/cho thuê/studio/gym, vay thế chấp/phí |
| Quà tặng | hoa, chocolate, sách, nước hoa, gấu bông, vé xem phim/concert, kỳ nghỉ | sở thích NPC, dịp tặng, độ hiếm, hiệu ứng quan hệ |
| Dịch vụ | spa, gym membership, khóa học, bảo hiểm, sửa chữa, vệ sinh nhà, luật sư, bác sĩ | thời hạn, hiệu quả, điều kiện, lịch hẹn |
| Thú cưng | chó/mèo/cá/chim + thức ăn/đồ chơi/bác sĩ thú y | chăm sóc, hạnh phúc/stress, chi phí, trách nhiệm |

- Mỗi danh mục tối thiểu 12 món ở bản mở rộng đầu, tổng catalog tối thiểu 150 món; xe/nhà/điện tử có biến thể theo ngân sách.
- Giá theo quốc gia/thành phố/độ khó/lạm phát; món cũ có tình trạng và lịch sử.
- Món khóa theo tuổi/quốc gia/nghề/giấy phép phải ghi điều kiện mở.

## 3. Vòng đời tài sản

### 3.1 Sở hữu và inventory

Mỗi món sở hữu là instance riêng: `instanceId`, catalogId, biến thể/màu, ngày mua, giá mua, người tặng/bán, tình trạng %, km/giờ dùng, vị trí để, người đang dùng, bảo hành, bảo hiểm, khoản vay/cầm cố, lịch sử sửa/nâng cấp/cho mượn/cho thuê/tặng/bán.

Hành động: **Sử dụng, Trang bị/Mặc, Đặt vào phòng/garage, Nâng cấp, Sửa/Bảo dưỡng, Tặng, Cho mượn, Cho thuê, Bán, Cầm cố/Vay, Bảo hiểm, Vứt/Quyên góp**.

- Sử dụng phải có interaction câu hỏi-đáp án khi là lượt quan trọng và hệ quả chỉ số/tiền/thời gian.
- Tài sản đặt trong nhà/garage hiện đúng model; Smart Items có passive effect và storylet unlock.
- Khấu hao theo tuổi/tình trạng/loại; đồ xa xỉ/trang sức/nhà có thể giữ/tăng giá nhưng biến động.

### 3.2 Mua

Luồng: chọn món/biến thể → xem thông số/công dụng → chọn mua thẳng/trả góp/vay → xác nhận tổng chi phí → giao ngay/giao sau → vào inventory → nhật ký/timeline → NPC liên quan phản ứng nếu mua quà/nhà/xe.

- Kiểm tra tiền, hạn mức tín dụng, tuổi, giấy phép, chỗ để xe/nhà, độ khó.
- Trả góp hiện lãi, kỳ hạn, tiền mỗi kỳ, tổng phải trả, phạt trả chậm, nguy cơ thu hồi.
- Mua nhà/xe có hợp đồng, giấy tờ, bảo hiểm, đăng ký/biển số, phí trước bạ/thuế mô phỏng theo quốc gia.

### 3.3 Bán

- Kênh: bán nhanh cho cửa hàng, rao bán chờ người mua NPC, bán cho bạn bè/người thân, đấu giá đồ hiếm.
- Giá theo tình trạng, tuổi, nhu cầu thành phố, kỹ năng thương lượng, quan hệ người mua.
- NPC hỏi đáp/thương lượng; bán đồ từng được tặng có thể làm người tặng buồn/ghen nếu biết.
- Đồ đang cầm cố/vay/cho thuê/cho mượn không bán được cho tới khi giải quyết.
- Lịch sử bán, lãi/lỗ, thuế/phí nếu áp dụng.

### 3.4 Tặng bạn bè/người thân

- Chọn người nhận từ danh bạ/gia đình/quan hệ; chọn món sở hữu hoặc mua quà mới; viết thiệp/chọn lời nhắn; chọn dịp: sinh nhật, kỷ niệm, xin lỗi, cầu hôn, cảm ơn, không dịp.
- NPC phản ứng theo sở thích, tính cách, quan hệ, giá trị món, tần suất tặng, ký ức: vui/xúc động/ngại/nghi ngờ/từ chối/trả lại/ghen nếu tặng người khác.
- Quà đúng sở thích hiệu quả hơn quà đắt nhưng sai gu; spam quà giảm hiệu quả và có thể bị coi là mua chuộc/kiểm soát.
- Nhẫn cầu hôn/cưới nối state machine quan hệ; quà cho con/cha mẹ/bạn đời có callback và hiện trong nhà/phòng NPC khi phù hợp.
- Tặng tiền riêng với tặng hiện vật; có ledger cho tiền/vay/quà.

### 3.5 Cho mượn, cho thuê, cầm cố

- **Cho mượn**: chọn NPC, thời hạn, điều kiện, đặt cọc; NPC dùng/làm hỏng/trả chậm/không trả; nhắc đòi qua điện thoại/đối thoại; ảnh hưởng tin tưởng.
- **Cho thuê**: nhà/phòng/xe/thiết bị; giá thuê, hợp đồng, người thuê NPC, bảo trì, chậm tiền, hư hỏng, thu nhập thụ động sau chi phí/thuế.
- **Cầm cố/vay thế chấp**: định giá, hạn mức, lãi, kỳ hạn, cảnh báo mất tài sản; trả nợ/chuộc đồ; quá hạn bị bán đấu giá.
- Mọi hợp đồng hiện trong Profile/Tài chính, điện thoại nhắc hạn và timeline.

### 3.6 Sửa và nâng cấp

- Sửa theo tình trạng/hư hỏng: báo giá, thời gian, lựa chọn sửa rẻ/chính hãng/tự sửa bằng kỹ năng/công cụ; rủi ro hỏng thêm.
- Nâng cấp: laptop RAM/SSD, PC GPU, điện thoại pin, xe độ/mâm/âm thanh, nhà sửa bếp/thêm phòng/gym/studio, nội thất đổi chất liệu.
- Nâng cấp đổi thông số/model/màu, giá trị, công dụng và mở storylet/nghề mới.

## 4. NPC phản ứng và cốt truyện

- NPC nhớ món được tặng/cho mượn/bán rẻ/đòi nợ; nhắc lại trong chat, hẹn hò, gia đình, công việc.
- Bạn đời/gia đình phản ứng khi mua xa xỉ lúc nợ, bán kỷ vật, tặng quà cho người khác, mua nhà/xe chung.
- Đồng nghiệp/sếp đánh giá trang phục/thiết bị; khách hàng/fan phản ứng setup creator.
- Hàng xóm/bạn bè ghen tị/ngưỡng mộ/xin mượn; kẻ gian có thể lừa đảo/trộm đồ giá trị nếu phô trương.
- Storylet theo trạng thái: thiếu laptop khi freelance, xe hỏng trước phỏng vấn, nhẫn cầu hôn, quà sinh nhật quên mua, nhà xuống cấp, đồ cầm cố sắp mất.

## 5. UI/UX và hiệu năng

- Card có ảnh/icon nhất quán, không danh sách toàn chữ; skeleton khi lazy-load model.
- Model 3D chỉ tải khi mở chi tiết/đặt vào scene; thumbnail render sẵn cho catalog.
- Mobile bottom sheet, vùng bấm ≥44px, lọc dạng chip, so sánh cuộn ngang có kiểm soát, không tràn ngang toàn trang.
- Tìm kiếm không dấu theo tên/công dụng/danh mục; sắp xếp giá/chất lượng/công dụng/giá bán lại.
- Badge: giảm giá, mới, cũ, trả góp, khóa tuổi, sắp hết bảo hành, đang cho mượn/thuê/cầm cố.
- Accessibility: alt text ảnh, nhãn icon, tương phản, điều hướng bàn phím.

## 6. Acceptance tests

- `SHOP-01`: Catalog có ≥150 món, ≥12 món/danh mục chính, mỗi món có ảnh/icon, giá, thông số, công dụng.
- `SHOP-02`: Mọi asset có manifest license/source/hash; build chặn NC/ND/Editorial/thiếu license.
- `SHOP-03`: Credits hiện attribution CC BY và MIT/ISC notice; CC0 credit tự nguyện.
- `SHOP-04`: Tìm kiếm không dấu, lọc/sắp xếp/so sánh 3 món hoạt động desktop/mobile.
- `SHOP-05`: Mua laptop trả thẳng/trả góp vào inventory, dùng freelance đổi tiền/chỉ số/tình trạng.
- `SHOP-06`: Mua xe/nhà kiểm tra tiền/vay/giấy phép/chỗ để, tạo giấy tờ/bảo hiểm/lịch sử.
- `SHOP-07`: Bán món cũ cho cửa hàng và NPC, giá theo tình trạng/thương lượng, ghi lãi/lỗ.
- `SHOP-08`: Tặng quà đúng/sai sở thích cho bạn/người thân/bạn đời, NPC phản ứng và nhớ callback.
- `SHOP-09`: Tặng nhẫn cầu hôn nối quan hệ; NPC đồng ý/từ chối/hoãn theo điều kiện.
- `SHOP-10`: Cho mượn thiết bị, NPC trả đúng hạn/hỏng/trả chậm, đòi qua điện thoại.
- `SHOP-11`: Cho thuê nhà/xe tạo hợp đồng, thu nhập, bảo trì, chậm tiền/hư hỏng.
- `SHOP-12`: Cầm cố tài sản nhận tiền, trả chuộc và quá hạn mất tài sản có cảnh báo.
- `SHOP-13`: Sửa/nâng cấp đổi tình trạng/thông số/model/giá trị; tự sửa theo kỹ năng/công cụ.
- `SHOP-14`: Đồ đang vay/cầm cố/cho thuê/cho mượn bị khóa bán/tặng với lý do rõ.
- `SHOP-15`: Giá/khấu hao/chi phí vận hành theo thành phố/độ khó/lạm phát; không mua sang dễ khi nghèo.
- `SHOP-16`: Reload/revert giữ inventory, hợp đồng, lịch sử quà/bán/cho mượn và ký ức NPC.
- `SHOP-17`: Model catalog lazy-load, thumbnail không mount 3D hàng loạt, mobile không treo/tràn.
- `SHOP-18`: Mua xa xỉ khi nợ, bán kỷ vật, tặng người khác kích hoạt phản ứng gia đình/bạn đời.
