# Map / Địa lý / UX chọn nơi sống — Game “Một Đời”

Ngày thiết kế: 21/12/2026  
Phạm vi: 250 quốc gia/lãnh thổ, tỉnh/bang/vùng hành chính, thành phố/thị trấn, GeoNames, lazy-load/chunk/index/search, globe clustering/zoom, breadcrumb, tìm kiếm không dấu/tên thay thế, lọc gameplay, chọn quê quán/nơi sống/du lịch/du học/chuyển đến, UX desktop/mobile, hiệu năng tải lạnh và acceptance tests.  
Tài liệu này là chuẩn thiết kế/nghiệm thu cho builder; không sửa artifact.

## 0. Bối cảnh đã biết và vấn đề cần giải quyết

- Bản build lớn đã báo cáo có **250 quốc gia/lãnh thổ** và **237.873 thành phố GeoNames**.
- Trước đó game từng có 44 thành phố curated của 10 quốc gia với dữ liệu gameplay chi tiết hơn.
- Rủi ro chính không còn là “thiếu dữ liệu”, mà là:
  1. Người chơi không tìm nổi thành phố trong 237.873 địa danh.
  2. Globe render quá nhiều marker gây lag, đặc biệt mobile/WebGL yếu.
  3. Danh sách tỉnh/thành dài, trùng tên, tên có dấu/không dấu, tên thay thế gây khó chọn.
  4. Dữ liệu gameplay của thành phố nhỏ bị suy diễn như dữ liệu thật.
  5. Chọn quê quán, du lịch, du học, chuyển đến sống dùng cùng một UI nhưng điều kiện giấy tờ/tiền/tuổi khác nhau.
  6. Tải lạnh Khám phá/Bản đồ từng chậm; map không được chặn shell UI.

Nguyên tắc: **dữ liệu toàn cầu đầy đủ, trải nghiệm chọn phải đơn giản như chọn vài thành phố nổi bật**.

---

## 1. Mục tiêu sản phẩm

### 1.1. Người chơi phải làm được nhanh

1. Chọn quê quán/nơi sinh khi tạo nhân vật trong dưới 30 giây nếu biết tên nơi muốn chọn.
2. Tìm bất kỳ quốc gia/tỉnh/thành phố nào bằng tên có dấu, không dấu, tên tiếng Anh, tên cũ/tên thay thế phổ biến.
3. Khám phá bằng globe mà không bị ngập marker.
4. So sánh nơi sống theo chi phí, việc làm, học tập, an toàn, nightlife, khí hậu, visa, khoảng cách và ngôn ngữ.
5. Phân biệt rõ hành động: đặt quê quán, du lịch, du học, chuyển đến sống, tìm việc remote/local, gặp NPC địa phương.
6. Biết trước điều kiện còn thiếu: passport, visa, tiền, tuổi, giấy phép, vé, nơi ở, trường học/công việc.
7. Quay lại nơi gần đây/yêu thích/nơi đã đến mà không tìm lại từ đầu.

### 1.2. Không mục tiêu

- Không render 237.873 marker cùng lúc.
- Không nhúng toàn bộ dữ liệu thành phố vào bundle khởi động.
- Không tuyên bố mọi chỉ số gameplay của mọi thị trấn là dữ liệu thật.
- Không dùng bản đồ vệ tinh/đường phố thật nếu license và hiệu năng chưa rõ.
- Không biến map thành bảng tính; globe và thẻ thành phố phải có hình ảnh, khí hậu, văn hóa, NPC và bối cảnh.

---

## 2. Mô hình dữ liệu địa lý

### 2.1. Cấp bậc chuẩn

```text
Châu lục / Khu vực lớn
└── Quốc gia hoặc lãnh thổ (ISO 3166-1 alpha-2/alpha-3)
    └── Vùng hành chính cấp 1: tỉnh / bang / state / province / region / prefecture / emirate...
        └── Vùng hành chính cấp 2 nếu có dữ liệu đáng tin: quận/huyện/district/county...
            └── Thành phố / thị trấn / làng / thủ phủ / trung tâm hành chính
```

Breadcrumb hiển thị:

```text
Châu Á > Việt Nam > Thành phố Hồ Chí Minh > Thành phố Hồ Chí Minh
Bắc Mỹ > Hoa Kỳ > California > Los Angeles
Châu Âu > Đức > Bavaria > Munich
```

Lưu ý: một số quốc gia không có cấp tỉnh/bang rõ ràng hoặc thành phố trực thuộc trung ương. UI phải bỏ qua cấp trống, không hiện “Không rõ tỉnh” như một lựa chọn thật.

### 2.2. Quốc gia/lãnh thổ

Mỗi quốc gia/lãnh thổ cần:

| Trường | Ý nghĩa |
|---|---|
| `country_code` | ISO alpha-2, khóa chính ổn định |
| `country_code_alpha3` | ISO alpha-3 |
| `name_vi`, `name_en`, `native_name` | Tên hiển thị và tìm kiếm |
| `aliases[]` | Tên thay thế, tên cũ, viết tắt phổ biến |
| `continent`, `subregion` | Châu lục/khu vực |
| `capital_geoname_id` | Thủ đô |
| `population`, `area_km2` | Dân số/diện tích, kèm năm nguồn nếu có |
| `languages[]`, `currencies[]` | Ngôn ngữ/tiền tệ |
| `timezones[]` | Múi giờ |
| `calling_code` | Mã gọi |
| `flag_asset` | Cờ/icon |
| `sovereignty_type` | Quốc gia có chủ quyền, lãnh thổ, vùng phụ thuộc, tranh chấp... |
| `playable_birthplace` | Có cho chọn quê quán hay không |
| `travel_status` | Mở, hạn chế, cần visa, cảnh báo an toàn trong game |
| `gameplay_profile` | Chi phí, thu nhập, giáo dục, y tế, an toàn, tự do, thuế, luật tuổi... |
| `data_quality` | Curated / suy diễn / thiếu dữ liệu |

### 2.3. Tỉnh/bang/vùng hành chính

| Trường | Ý nghĩa |
|---|---|
| `admin1_code` | Mã GeoNames/ISO 3166-2 nếu có |
| `country_code` | Quốc gia cha |
| `name`, `name_vi`, `name_en`, `aliases[]` | Tên và tìm kiếm |
| `admin_type` | Tỉnh, bang, vùng, quận tự trị, prefecture... |
| `capital_city_id` | Thủ phủ/trung tâm hành chính |
| `population` | Nếu có |
| `bbox`, `centroid` | Khung bao và tâm để zoom globe |
| `city_count` | Số thành phố/thị trấn trong dữ liệu |
| `largest_city_ids[]` | Thành phố lớn nhất |
| `gameplay_modifiers` | Điều chỉnh chi phí/việc/học/an toàn so với quốc gia |

### 2.4. Thành phố/thị trấn

| Trường | Ý nghĩa |
|---|---|
| `geoname_id` | ID ổn định, khóa chính |
| `name`, `ascii_name`, `name_vi`, `aliases[]` | Tên chính, không dấu, tiếng Việt, tên thay thế |
| `country_code`, `admin1_code`, `admin2_code` | Cha hành chính |
| `latitude`, `longitude`, `elevation_m` | Tọa độ/độ cao |
| `population` | Dân số GeoNames, có thể bằng 0/thiếu |
| `feature_code` | Thủ đô, thủ phủ tỉnh, thành phố, thị trấn... |
| `timezone` | Múi giờ IANA |
| `is_capital`, `is_admin_capital` | Vai trò hành chính |
| `coastal`, `island`, `mountain` | Đặc điểm suy diễn nếu có |
| `climate_zone` | Khí hậu ước lượng |
| `gameplay` | Chi phí, việc, học, nightlife, an toàn, nhà ở, giao thông, y tế, creator, du lịch |
| `data_quality` | Curated / modeled / sparse |
| `image_asset` | Ảnh bìa curated hoặc ảnh sinh theo vùng/khí hậu |
| `npc_profile` | Phân bố dân cư, ngôn ngữ, nghề, tỷ lệ người nước ngoài |

### 2.5. Chất lượng dữ liệu gameplay

Mỗi chỉ số thành phố phải có nguồn gốc:

- **Curated:** thành phố lớn/nổi bật, dữ liệu game được biên tập riêng.
- **Modeled:** suy diễn từ quốc gia + tỉnh/bang + dân số + vị trí + thủ đô/cảng/đại học/du lịch.
- **Sparse:** thị trấn nhỏ, chỉ có tọa độ/dân số/múi giờ; chỉ số gameplay là ước lượng rộng.

UI hiển thị nhãn nhỏ:

- “Dữ liệu game chi tiết”
- “Ước lượng theo khu vực”
- “Thị trấn nhỏ — dữ liệu hạn chế”

Không hiển thị độ chính xác giả như “an toàn 73,42%” cho thị trấn sparse; dùng mức **Thấp / Trung bình / Cao** hoặc khoảng.

---

## 3. Nguồn dữ liệu và pipeline

### 3.1. Nguồn chính

- **GeoNames `cities500`**: nền thành phố/thị trấn, tọa độ, dân số, quốc gia, admin1/admin2, múi giờ, tên thay thế. Ghi công CC BY 4.0 trong màn hình Nguồn dữ liệu.
- **GeoNames country/admin data**: quốc gia, admin1, feature codes.
- **REST Countries hoặc snapshot tương đương**: thủ đô, khu vực, ngôn ngữ, tiền tệ, mã gọi, biên giới; chỉ dùng nếu điều kiện sử dụng phù hợp, ưu tiên snapshot có nguồn/license rõ.
- **Curated game data**: 44 thành phố cũ và mở rộng dần các thành phố lớn; chi phí/việc/học/nightlife/an toàn/visa gameplay.
- **Tên tiếng Việt**: bảng đối chiếu thủ công cho quốc gia và thành phố lớn; thành phố nhỏ giữ tên gốc + ascii.

### 3.2. Pipeline build dữ liệu

1. Tải snapshot nguồn, lưu phiên bản/ngày tải/hash.
2. Chuẩn hóa Unicode, tạo `search_key` không dấu.
3. Loại trùng theo `geoname_id`; không loại trùng theo tên vì nhiều thành phố trùng tên.
4. Gắn quốc gia/admin1/admin2; báo cáo bản ghi mồ côi.
5. Tính `population_rank` trong quốc gia/tỉnh.
6. Gắn gameplay curated/modeled/sparse.
7. Tạo chunk theo quốc gia; quốc gia lớn chia tiếp theo admin1 hoặc chữ cái đầu/search shard.
8. Tạo index tìm kiếm toàn cầu nhẹ: tên chuẩn hóa, alias, quốc gia, admin1, dân số, tọa độ, ID.
9. Tạo manifest: phiên bản dữ liệu, số quốc gia, số admin1, số thành phố, dung lượng từng chunk, hash.
10. Kiểm tra tự động: không thiếu thủ đô, không tọa độ ngoài phạm vi, không trùng ID, mọi thành phố có quốc gia, mọi quốc gia playable có ít nhất một thành phố.

### 3.3. Cập nhật dữ liệu

- Save chỉ lưu `geoname_id`, `country_code`, `admin1_code`, không lưu toàn bộ object thành phố.
- Khi dữ liệu cập nhật, migration theo ID; nếu ID biến mất, giữ snapshot tên/tọa độ trong save và báo “địa danh cũ”.
- Không đổi ID thành phố curated đã dùng trong save cũ.
- Manifest dữ liệu có version; client biết chunk nào cần tải lại.

---

## 4. Kiến trúc lazy-load / chunk / index / search

### 4.1. Lớp dữ liệu tải theo nhu cầu

| Lớp | Khi tải | Nội dung | Mục tiêu |
|---|---|---|---|
| L0 Shell | Mở game/map | UI, breadcrumb rỗng, nơi hiện tại, yêu thích/gần đây | Hiện ngay |
| L1 Country index | Mở map lần đầu | 250 quốc gia, cờ, thủ đô, dân số, centroid | Nhẹ, cache lâu |
| L2 Global city search index | Khi người chơi gõ tìm kiếm | Tên/alias chuẩn hóa + ID + quốc gia/admin + dân số | Tìm toàn cầu không tải mọi chi tiết |
| L3 Country chunk | Chọn quốc gia | Admin1 + thành phố của quốc gia đó | Chỉ tải nước cần |
| L4 Admin/city detail | Chọn tỉnh/thành phố | Chi tiết gameplay, NPC, địa điểm, nhà ở, việc/học | Chỉ tải chi tiết cần |
| L5 Scene assets | Vào địa điểm | Model/texture/ảnh/NPC | Không tải khi chỉ xem map |

### 4.2. Chunk theo quốc gia

- Quốc gia nhỏ: một chunk.
- Quốc gia lớn như Hoa Kỳ, Ấn Độ, Trung Quốc, Brazil, Indonesia, Nga, Nhật Bản, Đức, Pháp, Việt Nam: chia theo admin1 hoặc nhóm admin1.
- Mỗi chunk có metadata riêng để UI hiện tiến độ: “Đang tải thành phố tại Hoa Kỳ — California”.
- Cache chunk trong IndexedDB/Cache Storage nếu kiến trúc artifact hỗ trợ; nếu không, cache bộ nhớ phiên và báo rõ giới hạn.
- Prefetch chỉ khi có tín hiệu mạnh: hover/focus quốc gia trên desktop, hoặc quốc gia quê quán/nơi sống; không prefetch toàn cầu.
- Hủy request/chunk load khi người chơi đổi quốc gia nhanh; kết quả cũ không ghi đè lựa chọn mới.

### 4.3. Search index

Index toàn cầu cần hỗ trợ:

- Tìm không dấu: `da nang` → Đà Nẵng.
- Tìm có dấu: `Đà Nẵng`, `Hà Nội`, `München`.
- Tên tiếng Anh: `Ho Chi Minh City`, `Munich`, `Tokyo`.
- Tên thay thế/cũ: `Sai Gon`, `Saigon`, `Peking` nếu alias có trong dữ liệu.
- Viết tắt quốc gia: `VN`, `USA`, `UK`, `UAE`.
- Tìm theo tỉnh/bang: `California`, `Bavaria`, `Quang Ninh`.
- Tìm kết hợp: `Paris Texas`, `Cambridge UK`, `San Jose Costa Rica`.
- Lỗi gõ nhẹ: thiếu một ký tự, đảo ký tự, thiếu khoảng trắng.
- Tiền tố: `ho chi` gợi ý Hồ Chí Minh.

Chuẩn hóa tìm kiếm:

1. Unicode normalize.
2. Bỏ dấu tiếng Việt và dấu phụ Latin.
3. Chuyển `đ/Đ` thành `d`.
4. Hạ chữ thường, bỏ dấu câu thừa, gộp khoảng trắng.
5. Giữ bản gốc để hiển thị và xếp hạng khớp chính xác cao hơn khớp không dấu.

### 4.4. Xếp hạng kết quả

Điểm xếp hạng đề xuất:

- Khớp chính xác tên chính: cao nhất.
- Khớp tiền tố tên chính.
- Khớp alias chính xác.
- Khớp không dấu.
- Dân số/thủ đô/trung tâm hành chính.
- Cùng quốc gia/tỉnh với nơi hiện tại hoặc quê quán.
- Gần vị trí hiện tại nếu người chơi tìm nơi đi.
- Yêu thích/đã đến/gần đây.
- Chất lượng dữ liệu curated.

Kết quả trùng tên phải hiện ngữ cảnh đầy đủ:

```text
Paris — Île-de-France, Pháp · Thủ đô · 2,1 triệu dân
Paris — Texas, Hoa Kỳ · 24 nghìn dân
Cambridge — England, Vương quốc Anh
Cambridge — Massachusetts, Hoa Kỳ
```

### 4.5. Hiệu năng search

- Gõ phím không chặn UI; debounce ngắn khoảng 80–150 ms.
- Hiển thị tối đa 20–30 kết quả đầu, cuộn ảo hoặc “Xem thêm”.
- Không render toàn bộ danh sách thành phố của quốc gia lớn; virtualized list.
- Search chạy trong worker nếu khả thi; nếu không, index phải đủ nhẹ và chia shard theo ký tự đầu/quốc gia.
- Kết quả đầu tiên hiện trước khi chunk chi tiết tải xong.

---

## 5. Globe, clustering và zoom

### 5.1. Nguyên tắc hiển thị theo mức zoom

| Mức | Phạm vi | Hiển thị |
|---|---|---|
| Z0 | Toàn cầu | Châu lục, quốc gia lớn, thủ đô/thành phố mega-city chọn lọc |
| Z1 | Khu vực/quốc gia lớn | Thủ đô, thành phố > 1 triệu dân, cluster theo quốc gia/vùng |
| Z2 | Quốc gia | Thành phố lớn, thủ phủ tỉnh/bang, cluster tỉnh |
| Z3 | Tỉnh/bang | Thành phố/thị trấn chính, cluster theo mật độ |
| Z4 | Thành phố | Marker thành phố đang chọn, địa điểm trong thành phố nếu vào Khám phá |

Giới hạn marker nhìn thấy: khoảng **80–180 marker/cluster** tùy thiết bị. Mobile thấp hơn desktop.

### 5.2. Clustering

- Cluster theo lưới địa lý + mức zoom, không chỉ theo khoảng cách pixel.
- Cluster hiện số lượng và tên đại diện: `California · 128 nơi`, `Đông Nam Á · 42 thành phố lớn`.
- Bấm cluster: zoom vào vùng và tách cluster; không mở danh sách dài ngay nếu còn zoom được.
- Ở mức sâu, bấm cluster mở bottom sheet/danh sách các thành phố trong cluster.
- Marker thủ đô, nơi hiện tại, quê quán, yêu thích, điểm đến đang chọn có kiểu riêng và không bị cluster nuốt mất.
- Arc đường bay chỉ hiện cho hành trình đang xem, không vẽ hàng loạt arc.

### 5.3. Điều khiển globe

Desktop:

- Kéo xoay, cuộn zoom, double-click zoom vào điểm.
- Hover marker hiện tooltip tên + quốc gia + dân số.
- Click marker chọn thành phố; click quốc gia chọn quốc gia.
- Phím `+ / -` zoom, mũi tên xoay nhẹ, `Esc` đóng thẻ chi tiết/quay cấp trên.
- Nút “Về nơi hiện tại”, “Toàn cầu”, “Quốc gia đang chọn”.

Mobile:

- Kéo một ngón xoay, chụm zoom, chạm marker chọn.
- Không yêu cầu hover để hiểu marker.
- Thẻ chi tiết dạng bottom sheet, kéo lên xem thêm, kéo xuống đóng.
- Nút zoom lớn tối thiểu khoảng 44px.
- Globe không chiếm toàn bộ màn hình khi danh sách/tìm kiếm đang mở.

### 5.4. Chuyển động camera

- Chọn quốc gia/thành phố: camera bay mượt tới centroid/bbox, thời lượng ngắn, có thể bỏ qua bằng chạm/click.
- Không xoay globe quá nhanh gây chóng mặt; tôn trọng reduced motion.
- Khi quay lại breadcrumb cấp trên, camera zoom ra đúng phạm vi.
- Marker không nhấp nháy liên tục; chỉ điểm đến/nơi hiện tại có pulse nhẹ.

### 5.5. Fallback khi WebGL yếu

- Nếu WebGL không khả dụng hoặc FPS thấp: chuyển sang bản đồ 2D đơn giản/danh sách + tìm kiếm.
- Shell tìm kiếm/breadcrumb/danh sách vẫn dùng được trước khi globe sẵn sàng.
- Không để màn hình trắng chờ texture/model.

---

## 6. UX chọn địa điểm

### 6.1. Bố cục desktop

```text
┌──────────────────────────────────────────────────────────────┐
│ Tìm quốc gia, tỉnh/bang, thành phố...        [Lọc] [Yêu thích]│
│ Châu Á > Việt Nam > TP. Hồ Chí Minh > TP. Hồ Chí Minh        │
├───────────────────────────────┬──────────────────────────────┤
│                               │ Thẻ quốc gia/tỉnh/thành phố │
│ Globe / bản đồ                │ Ảnh, dân số, ngôn ngữ       │
│ marker + cluster              │ Chi phí/việc/học/an toàn     │
│                               │ Visa/khoảng cách/thời gian   │
│                               │ [Du lịch] [Du học] [Chuyển đến]│
├───────────────────────────────┴──────────────────────────────┤
│ Gần đây · Yêu thích · Đã đến · Thành phố lớn · Gợi ý cho bạn │
└──────────────────────────────────────────────────────────────┘
```

- Panel phải khoảng 340–420px khi xem chi tiết.
- Danh sách quốc gia/tỉnh/thành phố có thể thay panel phải hoặc mở drawer trái.
- Globe vẫn nhìn thấy khi chọn; thẻ chi tiết không che marker đang chọn.

### 6.2. Bố cục mobile

- Thanh tìm kiếm cố định trên cùng.
- Breadcrumb cuộn ngang, cấp hiện tại nổi bật.
- Globe chiếm khoảng 38–55% chiều cao khi khám phá.
- Danh sách/thẻ chi tiết là bottom sheet có 3 nấc: gọn, nửa màn hình, toàn màn hình.
- Hành động chính cố định cuối bottom sheet, không bị bàn phím che.
- Khi bàn phím mở, ưu tiên kết quả tìm kiếm; globe thu nhỏ hoặc ẩn tạm.

### 6.3. Luồng chọn theo cấp

1. **Châu lục/khu vực:** thẻ gợi ý quốc gia nổi bật, tìm kiếm vẫn toàn cầu.
2. **Quốc gia:** hiện cờ, thủ đô, dân số, ngôn ngữ, tiền tệ, múi giờ, số tỉnh/thành phố, thành phố lớn nhất, điều kiện visa tổng quan.
3. **Tỉnh/bang:** hiện thủ phủ, số thành phố, thành phố lớn, đặc điểm vùng, chi phí/việc/học tương đối.
4. **Thành phố:** hiện ảnh, dân số, khí hậu, múi giờ, chi phí, nhà ở, việc, học, nightlife, an toàn, y tế, giao thông, NPC/ngôn ngữ, khoảng cách và hành động.

Người chơi có thể nhảy thẳng bằng tìm kiếm tới thành phố mà không phải đi từng cấp; breadcrumb tự điền đầy đủ.

### 6.4. Thẻ thành phố

Thông tin lớp 1:

- Ảnh bìa/icon khí hậu/đô thị.
- Tên thành phố, tỉnh/bang, quốc gia.
- Dân số, múi giờ, ngôn ngữ chính.
- Khoảng cách/thời gian từ nơi hiện tại.
- Chi phí sống, việc làm, học tập, an toàn dạng mức/điểm.
- Trạng thái: quê quán, nơi sống, đã đến, yêu thích, đang chọn.

Thông tin lớp 2:

- Nhà ở, giao thông, y tế, nightlife, creator/du lịch, khí hậu/mùa.
- Visa/giấy tờ cần cho mục đích đang chọn.
- Ước tính chi phí chuyến đi/chuyển đến.
- NPC địa phương: ngôn ngữ, nghề phổ biến, tỷ lệ người nước ngoài.
- Địa điểm khám phá nổi bật trong thành phố.

Hành động tùy ngữ cảnh:

- Tạo nhân vật: **Chọn làm quê quán**, **Chọn nơi bắt đầu sống**.
- Trong game: **Du lịch**, **Du học**, **Chuyển đến sống**, **Tìm việc**, **Gặp người địa phương**, **Lưu yêu thích**.
- Hành động bị khóa phải ghi lý do và nút xử lý: thiếu passport → đăng ký; thiếu visa → nộp hồ sơ; thiếu tiền → xem việc/vay; chưa đủ tuổi → ngày đủ điều kiện.

### 6.5. So sánh địa điểm

- Cho ghim tối đa 3 thành phố để so sánh.
- Bảng so sánh: chi phí, thuê nhà, việc, học, an toàn, nightlife, khí hậu, khoảng cách, visa, ngôn ngữ.
- Điểm tốt nhất từng hàng được nhấn nhẹ; không tuyên bố một nơi “tốt nhất tuyệt đối”.
- Từ bảng so sánh chọn thẳng hành động du lịch/du học/chuyển đến.

### 6.6. Gần đây, yêu thích, đã đến

- **Gần đây:** tối đa khoảng 12 nơi, mới nhất trước.
- **Yêu thích:** người chơi tự lưu, đồng bộ save.
- **Đã đến:** tự ghi khi du lịch/chuyển đến/du học.
- **Quê quán/nơi sống:** ghim riêng, không lẫn yêu thích.
- Xóa từng mục hoặc xóa lịch sử gần đây; không xóa dữ liệu đời thật trong timeline.

---

## 7. Tìm kiếm và lọc

### 7.1. Tìm kiếm hợp nhất

Một ô tìm kiếm tìm đồng thời:

- Quốc gia/lãnh thổ.
- Tỉnh/bang/vùng.
- Thành phố/thị trấn.
- Thủ đô/thủ phủ.
- Alias/tên cũ/tên tiếng Việt/tên tiếng Anh.

Kết quả nhóm theo loại khi còn ít; khi nhiều, xếp hạng chung nhưng có nhãn loại.

Ví dụ:

```text
da nang
→ Đà Nẵng — Việt Nam · Thành phố trực thuộc trung ương
→ Quảng Nam — Việt Nam · Tỉnh lân cận nếu dữ liệu liên quan
```

```text
cali
→ California — Hoa Kỳ · Bang
→ Cali — Valle del Cauca, Colombia · Thành phố
```

### 7.2. Bộ lọc

- Châu lục/khu vực.
- Quốc gia.
- Tỉnh/bang.
- Dân số: thị trấn nhỏ, 50k+, 200k+, 1M+, 5M+.
- Khoảng cách từ nơi hiện tại: trong nước, < 500 km, < 2.000 km, liên lục địa.
- Chi phí sống: thấp/trung bình/cao.
- Việc làm: tổng thể, công nghệ, creator, du lịch, y tế, giáo dục, freelance/remote.
- Học tập: đại học, học phí thấp, ngôn ngữ giảng dạy.
- An toàn.
- Nightlife/giải trí.
- Khí hậu: nóng, ôn hòa, lạnh, biển, núi, đảo.
- Visa: miễn visa, eVisa, visa cửa khẩu, cần xin trước, không rõ.
- Ngôn ngữ.
- Chỉ nơi đã đến/yêu thích/curated.

### 7.3. Sắp xếp

- Phù hợp nhất.
- Dân số giảm dần.
- Gần nhất.
- Chi phí thấp nhất.
- Việc làm tốt nhất.
- Học tập tốt nhất.
- An toàn nhất.
- Tên A–Z.

### 7.4. Trạng thái rỗng và lỗi

- Không có kết quả: gợi ý bỏ dấu, kiểm tra chính tả, tìm theo quốc gia/tỉnh, hiển thị nơi gần giống.
- Chunk tải lỗi: giữ kết quả index, hiện nút thử lại, không mất lựa chọn hiện tại.
- Dữ liệu sparse: vẫn cho chọn, ghi rõ chỉ số ước lượng.
- Quốc gia/lãnh thổ hạn chế du lịch: vẫn xem được, hành động bị khóa có lý do trong game.

---

## 8. Gameplay theo hành động chọn nơi

### 8.1. Quê quán/nơi sinh

- Chọn quốc gia → tỉnh/bang → thành phố hoặc tìm thẳng.
- Random quê quán có khóa từng cấp: khóa quốc gia, random tỉnh/thành; khóa châu lục, random quốc gia.
- Ngoại hình, tên, ngôn ngữ, gia đình, giấy tờ và văn hóa sinh theo quê quán/nguồn gốc.
- Sơ sinh không có nghề/tiền riêng; gia cảnh quyết định nơi ở ban đầu.
- Đổi quê quán trong creator cập nhật preview nhân vật/gia đình, nhưng không tự đổi gene nếu người chơi đã khóa ngoại hình/nguồn gốc.

### 8.2. Nơi bắt đầu sống khi custom tuổi

- Có thể khác quê quán nếu backstory hợp lý: nhập cư, du học, làm việc xa nhà.
- Kiểm tra tuổi, giấy tờ, visa cư trú, tiền, nhà ở, nghề/học vấn.
- Nếu chưa đủ điều kiện, gợi ý nơi sống hợp lệ hoặc tạo backstory người giám hộ/gia đình.

### 8.3. Du lịch

- Kiểm tra passport/visa, vé, tiền, thời gian, sức khỏe, tuổi/người giám hộ.
- Hiện tuyến đi, quá cảnh, thời gian, chi phí, jet lag, mùa/thời tiết, rủi ro an toàn.
- Đến nơi mở địa điểm khám phá, NPC địa phương, khách sạn/nhà thuê ngắn hạn.
- Ghi timeline, đã đến, ảnh/Life Recap nếu là chuyến lớn.

### 8.4. Du học

- Lọc theo trường/ngành/học phí/ngôn ngữ/học bổng.
- Kiểm tra hồ sơ, visa sinh viên, chứng minh tài chính, nhà ở, bảo hiểm.
- Thành phố nhỏ có thể rẻ nhưng ít việc làm thêm; thành phố lớn đắt nhưng nhiều cơ hội.
- NPC bạn học/giảng viên theo quốc gia/thành phố.

### 8.5. Chuyển đến sống

- Kiểm tra visa cư trú/lao động, công việc/học tập, tiền đặt cọc/thuê nhà, giấy tờ địa phương.
- So sánh chi phí trước/sau, lương kỳ vọng, thuế, bảo hiểm, ngôn ngữ.
- Chuyển nhà có thời gian, chi phí vận chuyển, chia tay NPC cũ, mạng lưới xã hội mới.
- Nơi sống mới ảnh hưởng encounter NPC, việc làm, shopping, bệnh viện, trường học và storylet.

### 8.6. Tìm việc remote/local

- Remote: không cần chuyển nơi, nhưng múi giờ/ngôn ngữ/thuế/pháp lý ảnh hưởng.
- Local: cần quyền lao động/visa, bằng cấp/chứng chỉ, phỏng vấn.
- Map lọc việc theo thành phố/ngành/lương/cạnh tranh.

### 8.7. Gặp người địa phương

- Pool NPC theo thành phố/quốc gia/địa điểm.
- Tỷ lệ bản địa/người nước ngoài thay đổi theo khu dân cư, du lịch, sân bay, đại học quốc tế, công ty đa quốc gia.
- Lưu danh bạ với nguồn gặp và thành phố.

---

## 9. Chỉ số gameplay thành phố

### 9.1. Nhóm chỉ số

| Chỉ số | Ảnh hưởng |
|---|---|
| Chi phí sống | Thuê nhà, ăn uống, đi lại, shopping |
| Nhà ở | Giá thuê/mua, diện tích, chất lượng, khu vực |
| Việc làm | Số tin tuyển, lương, cạnh tranh, ngành mạnh |
| Học tập | Trường, học phí, học bổng, chất lượng |
| An toàn | Tội phạm, lừa đảo, rủi ro đêm, mặt tối |
| Y tế | Bệnh viện, chi phí, bảo hiểm, thời gian chờ |
| Giao thông | Metro/bus/xe máy/ô tô, kẹt xe, sân bay |
| Nightlife | Bar/club, hẹn hò, creator, rủi ro |
| Du lịch | Khách, giá dịch vụ, NPC nước ngoài, việc thời vụ |
| Creator/Internet | Tốc độ mạng, fan, livestream, affiliate |
| Khí hậu | Sức khỏe, mood, trang phục, hoạt động ngoài trời |
| Văn hóa/ngôn ngữ | Hòa nhập, quan hệ, giấy tờ, storylet |
| Pháp lý | Tuổi rượu/casino/lái xe/lao động, thuế, visa |

### 9.2. Công thức modeled

Chỉ số modeled nên kết hợp:

```text
Quốc gia nền
+ điều chỉnh tỉnh/bang
+ quy mô dân số
+ thủ đô/thủ phủ/cảng/sân bay/đại học/khu du lịch
+ vị trí biển/núi/đảo/biên giới
+ biến động seed ổn định theo geoname_id
```

Seed ổn định để cùng thành phố không đổi chỉ số mỗi lần mở game. Khi cập nhật dữ liệu, thay đổi chỉ số phải có version và không phá save đột ngột.

### 9.3. Độ khó

Độ khó tác động chi phí, cạnh tranh việc, visa, an toàn và giá nhà; không thay đổi dữ liệu địa lý gốc. UI hiện hệ số độ khó trong thẻ thành phố khi relevant.

---

## 10. Hiệu năng tải lạnh và ngân sách kỹ thuật

### 10.1. Mục tiêu trải nghiệm

| Hạng mục | Mục tiêu |
|---|---|
| Mở tab Bản đồ, shell + tìm kiếm + breadcrumb | Hiện ngay, không chờ globe/chunk thành phố |
| Country index | Tải nền, dùng cache; không chặn UI |
| Gõ tìm kiếm, kết quả đầu tiên | Cảm giác tức thì, debounce 80–150 ms |
| Chọn quốc gia nhỏ | Danh sách tỉnh/thành hiện nhanh sau chunk |
| Chọn quốc gia lớn | Hiện admin1/thành phố lớn trước, chi tiết tải dần |
| Globe tương tác | Kéo/zoom mượt; giảm marker/texture trên mobile yếu |
| Chọn thành phố | Thẻ tóm tắt hiện từ index trước, chi tiết bổ sung sau |
| Quay lại map | Khôi phục cấp chọn, tìm kiếm, lọc, vị trí camera |

Các mốc thời gian cụ thể phải đo trên desktop và mobile thật/probe; không tuyên bố đạt nếu chưa đo tải lạnh sau reload.

### 10.2. Kỹ thuật bắt buộc

- Shell-first: UI tìm kiếm/breadcrumb/danh sách trước WebGL.
- Lazy-load globe, texture, scene địa điểm và chunk quốc gia.
- Virtualized list cho quốc gia/tỉnh/thành phố/kết quả tìm kiếm.
- Marker clustering và giới hạn marker theo thiết bị.
- Hủy request cũ, chống race condition khi đổi lựa chọn nhanh.
- Cache country index, chunk đã tải, kết quả tìm kiếm gần đây.
- Không parse JSON lớn trên main thread trong một khối dài; chia chunk/parse dần/worker nếu khả thi.
- Giải phóng geometry/material/texture khi rời map/scene.
- Giảm pixel ratio, shadow, texture trên mobile; ngừng render khi tab/map không nhìn thấy.
- Ảnh bìa thành phố lazy-load, kích thước phù hợp, placeholder màu/khí hậu.

### 10.3. Đo hiệu năng

Builder phải báo:

- Thời gian mở map tải lạnh desktop/mobile.
- Thời gian tới shell tương tác được.
- Thời gian tới globe tương tác được.
- Thời gian tìm `da nang`, `paris`, `california`, một thị trấn nhỏ.
- Thời gian chọn Việt Nam, Hoa Kỳ, Ấn Độ và một quốc gia nhỏ.
- Số marker/cluster tối đa ở từng zoom.
- Dung lượng country index, search index, chunk Việt Nam/Hoa Kỳ/Ấn Độ.
- FPS hoặc dấu hiệu giật khi kéo/zoom globe.
- Lỗi console, tràn ngang mobile, scroll lồng.

---

## 11. Accessibility và chất lượng UX

- Mọi marker quan trọng có tương đương trong danh sách/tìm kiếm; không bắt buộc dùng globe.
- Điều hướng bàn phím: Tab tới tìm kiếm/breadcrumb/danh sách/hành động, Enter chọn, Esc quay cấp.
- Focus visible rõ trên nền globe/panel.
- Icon luôn có nhãn ở hành động chính; tooltip không thay thế nhãn mobile.
- Màu marker/cluster không phải tín hiệu duy nhất; có hình dạng/nhãn/số lượng.
- Chữ trên thẻ thành phố đủ tương phản, không đặt trực tiếp lên texture globe.
- Reduced motion: tắt bay camera dài, pulse marker, arc animation.
- Vùng bấm mobile tối thiểu khoảng 44px.
- Breadcrumb dài cuộn ngang nhưng cấp hiện tại luôn thấy.
- Khi đổi quốc gia/thành phố, thông báo trạng thái tải/lỗi rõ ràng cho screen reader nếu khả thi.

---

## 12. Dữ liệu mẫu kiểm chứng bắt buộc

Builder nên lái các trường hợp:

1. Việt Nam → Thành phố Hồ Chí Minh, Hà Nội, Đà Nẵng, Cần Thơ, Huế, một thị trấn nhỏ.
2. Hoa Kỳ → California → Los Angeles, San Francisco, Paris (Texas).
3. Pháp → Île-de-France → Paris; so sánh Paris Texas.
4. Nhật Bản → Tokyo; tìm `tokyo`, `toukyou` nếu alias có.
5. Đức → Bavaria → Munich; tìm `munchen`, `münchen`, `munich`.
6. Ấn Độ → Maharashtra → Mumbai; kiểm tra chunk quốc gia lớn.
7. Một quốc đảo nhỏ và một lãnh thổ phụ thuộc.
8. Một quốc gia không có cấp tỉnh/bang rõ ràng.
9. Thành phố trùng tên: Cambridge, San Jose, Victoria, Springfield.
10. Thị trấn sparse dân số thấp, chỉ số ước lượng.
11. Tìm không dấu tiếng Việt và tên cũ Sài Gòn.
12. Chọn quê quán, du lịch thiếu passport/visa, du học, chuyển đến sống, tìm việc và gặp NPC.

---

## 13. Acceptance tests

### 13.1. Dữ liệu và phạm vi

- **MAP-01:** Manifest báo đúng số quốc gia/lãnh thổ, admin1, thành phố/thị trấn đã nạp; mục tiêu 250 quốc gia/lãnh thổ và khoảng 237.873 địa danh GeoNames hoặc số thực tế mới có giải thích.
- **MAP-02:** Mọi thành phố có `geoname_id` duy nhất, quốc gia hợp lệ, tọa độ hợp lệ và múi giờ hoặc trạng thái thiếu rõ ràng.
- **MAP-03:** Mọi quốc gia playable có thủ đô hoặc lý do không có, ít nhất một thành phố chọn được và breadcrumb đầy đủ.
- **MAP-04:** Tỉnh/bang hiển thị đúng loại hành chính; quốc gia không có cấp này không hiện cấp giả.
- **MAP-05:** Thành phố curated giữ dữ liệu gameplay chi tiết; thành phố modeled/sparse có nhãn ước lượng.
- **MAP-06:** Nguồn GeoNames và giấy phép CC BY 4.0 được ghi công trong game.

### 13.2. Tìm kiếm

- **MAP-07:** Tìm `da nang`, `Đà Nẵng`, `ha noi`, `sai gon`, `ho chi minh` ra đúng nơi, kết quả chính xác xếp trước.
- **MAP-08:** Tìm `munchen`, `münchen`, `munich` đều ra Munich, Bavaria, Đức.
- **MAP-09:** Tìm `paris` hiện Paris Pháp và Paris Texas với ngữ cảnh phân biệt.
- **MAP-10:** Tìm `california` ra bang California và thành phố/thị trấn liên quan có nhãn loại.
- **MAP-11:** Tìm kết hợp `cambridge uk` và `cambridge massachusetts` phân biệt đúng.
- **MAP-12:** Gõ sai nhẹ một ký tự vẫn gợi ý nơi gần đúng; không có kết quả thì có gợi ý sửa.
- **MAP-13:** Tìm kiếm không tải toàn bộ chi tiết thành phố và không chặn UI khi gõ nhanh.

### 13.3. Breadcrumb và chọn cấp

- **MAP-14:** Breadcrumb luôn đúng `Châu lục > Quốc gia > Tỉnh/Bang > Thành phố`; bấm cấp trên quay lại đúng danh sách/camera.
- **MAP-15:** Nhảy thẳng từ tìm kiếm tới thành phố tự điền breadcrumb đầy đủ.
- **MAP-16:** Chọn quốc gia hiện tỉnh/bang và thành phố lớn; chọn tỉnh/bang lọc đúng thành phố thuộc tỉnh/bang.
- **MAP-17:** Quốc gia nhỏ/lãnh thổ/đảo vẫn chọn được quê quán/du lịch nếu điều kiện gameplay cho phép.
- **MAP-18:** Đổi lựa chọn nhanh nhiều lần không bị kết quả chunk cũ ghi đè.

### 13.4. Globe/clustering/zoom

- **MAP-19:** Globe toàn cầu không render hàng trăm nghìn marker; số marker/cluster nằm trong ngân sách thiết bị.
- **MAP-20:** Zoom vào quốc gia/tỉnh tách cluster dần; bấm cluster zoom hoặc mở danh sách đúng vùng.
- **MAP-21:** Marker thủ đô, quê quán, nơi sống, yêu thích và điểm đến không bị cluster làm mất.
- **MAP-22:** Kéo/zoom desktop và mobile dùng được; thẻ chi tiết không che hành động chính.
- **MAP-23:** WebGL yếu/không khả dụng vẫn tìm/chọn bằng danh sách được.
- **MAP-24:** Reduced motion tắt bay camera/pulse gây khó chịu.

### 13.5. Lọc, sắp xếp, so sánh

- **MAP-25:** Lọc dân số, khoảng cách, chi phí, việc, học, an toàn, nightlife, khí hậu, visa và ngôn ngữ cho kết quả đúng ngữ cảnh.
- **MAP-26:** Sắp xếp gần nhất/rẻ nhất/việc tốt nhất/học tốt nhất/an toàn nhất thay đổi thứ tự hợp lý và giải thích tiêu chí.
- **MAP-27:** So sánh tối đa 3 thành phố, chọn hành động trực tiếp từ bảng so sánh.
- **MAP-28:** Gần đây/yêu thích/đã đến/quê quán/nơi sống hiển thị đúng và bền vững sau reload.

### 13.6. Hành động gameplay

- **MAP-29:** Chọn quê quán cập nhật tên/ngôn ngữ/gia đình/ngoại hình/giấy tờ phù hợp; sơ sinh nghề trống.
- **MAP-30:** Du lịch quốc tế thiếu passport/visa bị chặn đúng lý do và có nút xử lý; đủ giấy tờ mới mua vé/đi được.
- **MAP-31:** Du lịch nội địa không yêu cầu passport/visa, có vé máy bay/tàu/xe phù hợp khoảng cách.
- **MAP-32:** Du học kiểm tra trường/học phí/visa sinh viên/tài chính/nhà ở.
- **MAP-33:** Chuyển đến sống kiểm tra visa cư trú/lao động, nhà ở, tiền, công việc/học tập và cập nhật nơi sống/NPC/storylet.
- **MAP-34:** Tìm việc local/remote phân biệt quyền lao động, múi giờ, ngôn ngữ và cạnh tranh.
- **MAP-35:** Gặp NPC địa phương dùng pool theo thành phố; ở Việt Nam phần lớn NPC đang sống tại Việt Nam, khu du lịch/sân bay tỷ lệ quốc tế cao hơn.
- **MAP-36:** Hành động bị khóa theo tuổi/tiền/giấy tờ ghi rõ điều kiện mở và ngày dự kiến nếu có.

### 13.7. Hiệu năng và responsive

- **MAP-37:** Mở map tải lạnh hiện shell/tìm kiếm/breadcrumb trước globe/chunk; không màn hình trắng chờ WebGL.
- **MAP-38:** Chọn Việt Nam, Hoa Kỳ, Ấn Độ và quốc gia nhỏ không treo UI; danh sách lớn dùng virtualized list.
- **MAP-39:** Tìm kiếm toàn cầu và chọn thành phố nhỏ không tải scene/model không cần thiết.
- **MAP-40:** Desktop 1440×900: globe, panel chi tiết, breadcrumb và hành động không chồng chéo.
- **MAP-41:** Mobile khoảng 390×844: tìm kiếm, breadcrumb, bottom sheet, nút hành động và zoom dùng được, không tràn ngang/scroll lồng.
- **MAP-42:** Quay lại map khôi phục lựa chọn/lọc/camera; reload giữ yêu thích/đã đến/quê quán/nơi sống.
- **MAP-43:** Save cũ migrate sang `country_code/admin1_code/geoname_id` mà không mất nơi sống/quê quán.
- **MAP-44:** Revert theo năm khôi phục nơi sống, đã đến, yêu thích và lịch sử di chuyển theo nhánh.

### 13.8. Chất lượng cảm nhận

- **MAP-45:** Thẻ quốc gia/tỉnh/thành phố có cờ/ảnh/icon, thông tin lớp 1 quét nhanh, không phải danh sách chữ dài.
- **MAP-46:** Thành phố lớn có bối cảnh văn hóa/khí hậu/địa điểm/NPC khác biệt; thị trấn nhỏ không bị gán nightlife/việc làm như mega-city.
- **MAP-47:** Chỉ số gameplay thay đổi hợp lý theo dân số/thủ đô/cảng/đại học/du lịch và ổn định giữa các lần mở.
- **MAP-48:** Người chơi mới chọn được quê quán và một điểm du lịch mà không cần đọc hướng dẫn dài.

---

## 14. Thứ tự triển khai đề xuất

### Đợt 1 — Chọn được nhanh và không lag

1. Manifest dữ liệu + country index + search index nhẹ.
2. Breadcrumb châu lục > quốc gia > tỉnh/bang > thành phố.
3. Tìm kiếm không dấu/alias/trùng tên.
4. Shell-first, virtualized list, chunk theo quốc gia.
5. Globe clustering/zoom, marker giới hạn, fallback danh sách.
6. Thẻ quốc gia/tỉnh/thành phố lớp 1 và hành động chính.

### Đợt 2 — Gameplay nơi sống

1. Lọc/sắp xếp/so sánh 3 thành phố.
2. Quê quán/du lịch/du học/chuyển đến/tìm việc/gặp NPC nối giấy tờ/visa/vé/tiền/tuổi.
3. Gần đây/yêu thích/đã đến.
4. Chỉ số modeled/sparse có nhãn chất lượng dữ liệu.
5. NPC pool theo thành phố và tỷ lệ người nước ngoài theo bối cảnh.

### Đợt 3 — Chiều sâu và polish

1. Ảnh bìa/curated thêm thành phố lớn.
2. Biểu đồ so sánh, gợi ý nơi sống theo mục tiêu đời.
3. Arc hành trình, lịch sử di chuyển trên timeline.
4. Tối ưu cache/worker/WebGL yếu.
5. Kiểm chứng seed mô phỏng phân bố NPC, chi phí/việc/học và hiệu năng tải lạnh.

---

## 15. Điều kiện nghiệm thu tổng thể

Chỉ nghiệm thu khi builder lái UI thật và báo bằng chứng:

1. Số quốc gia/lãnh thổ, tỉnh/bang, thành phố/thị trấn thực tế đã nạp.
2. Tìm không dấu/alias/trùng tên với các ví dụ bắt buộc.
3. Breadcrumb và chọn từng cấp ở Việt Nam, Hoa Kỳ, Đức, Ấn Độ, quốc đảo/lãnh thổ.
4. Globe clustering/zoom desktop/mobile, số marker tối đa.
5. Lọc/sắp xếp/so sánh thành phố.
6. Chọn quê quán, du lịch thiếu/đủ giấy tờ, du học, chuyển đến sống, tìm việc, gặp NPC.
7. Tải lạnh map, chọn quốc gia lớn/nhỏ, tìm thị trấn nhỏ, quay lại map sau reload.
8. Save cũ/revert giữ nơi sống/quê quán/đã đến/yêu thích.
9. Lỗi console, tràn mobile, scroll lồng và giới hạn còn lại.

Không nghiệm thu chỉ bằng tuyên bố “đã có 250 quốc gia và 237.873 thành phố” nếu người chơi không tìm/chọn được nhanh hoặc globe lag.
