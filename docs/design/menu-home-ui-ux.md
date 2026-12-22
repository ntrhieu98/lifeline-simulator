# Menu Home, màn hình chính và UI/UX mượt — Game “Một Đời”

Ngày lập: 21/12/2026  
Phạm vi: audit/thiết kế điều hướng, thoát về màn hình chính, tự lưu/xác nhận, bố cục menu, header đồng hồ, nút **SỐNG TIẾP**, chuyển cảnh, skeleton, giữ trạng thái, desktop/mobile, accessibility và hiệu năng.  
Tài liệu này không sửa artifact; builder dùng làm chuẩn triển khai và nghiệm thu.

Tài liệu liên quan:

- `maintainer-local source`
- `maintainer-local source`
- `maintainer-local source`
- `maintainer-local source`
- `maintainer-local source`
- `maintainer-local source`

---

## 1. Kết luận audit

### 1.1. Vấn đề người chơi đang gặp

Người chơi chưa thấy đường thoát rõ ràng về màn hình chính. Đây không chỉ là thiếu một nút: nếu không có Home/menu hệ thống nhất quán, người chơi không biết:

- Đang chơi cuộc đời nào, đã lưu chưa, lưu lúc nào.
- Thoát ra có mất tiến trình, hội thoại, giỏ hàng, lệnh đầu tư hoặc quyết định đang chờ hay không.
- Muốn chơi tiếp, tạo cuộc đời mới, mở cuộc đời đã lưu, đổi cài đặt hoặc xem trợ giúp thì đi đâu.
- Menu **Thêm/Option** là menu tính năng trong game hay menu hệ thống.
- Bấm Back của trình duyệt, Esc, đóng drawer/modal sẽ quay về đâu.
- Đồng hồ realtime có tiếp tục chạy khi đang ở Home, khi mở menu hệ thống hoặc khi chờ xác nhận thoát hay không.

### 1.2. Quyết định sản phẩm

Chuẩn hóa thành **ba lớp điều hướng riêng biệt**:

1. **Màn hình chính/Home:** nơi quản lý các cuộc đời, chơi tiếp, tạo mới, mở bản lưu, import/export, cài đặt và trợ giúp.
2. **HUD trong game:** header đồng hồ + menu chính 5 mục + **Thêm** + nút **SỐNG TIẾP (+1 Quý)** + tiện ích Profile/Điện thoại.
3. **Menu hệ thống:** tạm dừng, lưu, tải, dòng thời gian/revert, cài đặt, trợ giúp và **Về màn hình chính**.

Không gộp ba lớp này thành một danh sách dài. Đặc biệt:

- **Thêm/Option** chỉ chứa tính năng chơi ít dùng hơn.
- **Menu hệ thống** chỉ chứa thao tác phiên chơi/lưu trữ/thoát.
- **Home** không phải một tab gameplay và không được giấu trong Option.
- Nút Home/menu hệ thống phải luôn tìm thấy trong tối đa **1 thao tác** từ mọi màn hình gameplay.
- Thoát về Home phải **pause đồng hồ + tự lưu checkpoint an toàn trước**, sau đó mới xác nhận khi có rủi ro hoặc khi người chơi bật chế độ hỏi trước khi thoát.

### 1.3. Nguyên tắc không thương lượng

- Không mất tiến trình âm thầm khi thoát, reload, bấm Back, đóng tab hoặc chuyển module.
- Không để đồng hồ chạy tiếp trong lúc chờ xác nhận thoát, đang lưu, đang ở Home hoặc đang có quyết định quan trọng.
- Không mount scene 3D nặng trước khi shell/menu/danh sách hiển thị.
- Không che đồng hồ, menu chính hoặc nút **SỐNG TIẾP** bằng panel, toast, bottom sheet hay bàn phím ảo.
- Không dùng xác nhận thừa cho thao tác an toàn; chỉ hỏi khi có dữ liệu chưa lưu, quyết định đang chờ, giao dịch dở dang hoặc hành động không thể hoàn tác.
- Mọi màn hình đều có đường quay lại rõ ràng và khôi phục đúng ngữ cảnh trước đó.
- Menu chính tối đa **5 mục gameplay + Thêm**; tính năng mới phải vào nhóm con/tìm kiếm, không phình dock.

---

## 2. Kiến trúc thông tin tổng thể

### 2.1. Sơ đồ lớp điều hướng

```text
MÀN HÌNH CHÍNH / HOME
├─ Chơi tiếp cuộc đời gần nhất
├─ Cuộc đời mới
│  ├─ Sơ sinh 0 tuổi
│  ├─ Nhập tuổi bắt đầu 0–49
│  └─ Random nhân vật/quốc gia/tính cách/chỉ số
├─ Cuộc đời đã lưu
│  ├─ Slot/checkpoint/nhánh dòng thời gian
│  ├─ Đổi tên/ghi chú/xóa
│  └─ Export/import
├─ Cài đặt
├─ Trợ giúp / Cách chơi
└─ Nguồn dữ liệu / Credits

TRONG GAME
├─ Header: Avatar/Profile · Đồng hồ realtime · Tiền/chỉ số · Điện thoại · Menu hệ thống
├─ Menu chính: Cuộc sống · Khám phá · Quan hệ · Nghề nghiệp · Shopping · Thêm
├─ Nút chính: SỐNG TIẾP (+1 Quý)
└─ Nội dung module + breadcrumb + panel/bottom sheet theo ngữ cảnh

MENU HỆ THỐNG
├─ Tiếp tục chơi
├─ Lưu game
├─ Tải game / Checkpoint / Revert
├─ Dòng thời gian đời người
├─ Cài đặt
├─ Trợ giúp
└─ Về màn hình chính
```

### 2.2. Phân vai từng nút

| Thành phần | Vai trò | Không được dùng để |
|---|---|---|
| Logo/Home nhỏ ở header | Mở menu hệ thống hoặc về Home sau tự lưu/xác nhận | Mở danh sách tính năng gameplay |
| Avatar/Profile | Hồ sơ nhân vật, chỉ số, giấy tờ, thành tựu | Quản lý slot lưu |
| Điện thoại | Tin nhắn, app, thông báo, danh bạ | Thay menu chính |
| Thêm/Option | Tính năng ít dùng, tìm kiếm tính năng | Thoát game, xóa save, cài đặt hệ thống cốt lõi |
| Menu hệ thống | Pause/lưu/tải/cài đặt/thoát | Chứa Shopping, nghề, quan hệ |
| SỐNG TIẾP | Tua 1 quý và dừng ở quyết định quan trọng | Điều hướng module |
| Back/Esc | Đóng lớp trên cùng rồi quay lại ngữ cảnh trước | Thoát thẳng khỏi game làm mất trạng thái |

### 2.3. Quy tắc đặt tên

- Dùng một tên duy nhất cho mỗi tính năng ở mọi nơi.
- Không dùng đồng thời “Option”, “Thêm”, “Menu”, “Hệ thống” cho cùng một nút.
- Nhãn đề xuất:
  - Dock: **Cuộc sống, Khám phá, Quan hệ, Nghề nghiệp, Shopping, Thêm**.
  - Header: **Hồ sơ, Điện thoại, Menu**.
  - Menu hệ thống: **Về màn hình chính**, không ghi mơ hồ “Thoát” nếu không đóng ứng dụng.
  - CTA thời gian: **SỐNG TIẾP (+1 Quý)**.
- Icon luôn đi kèm nhãn chữ ở menu chính; icon đơn độc chỉ dùng cho tiện ích quen thuộc và phải có tooltip/aria-label.

---

## 3. Màn hình chính/Home

### 3.1. Mục tiêu

Home phải trả lời trong 3 giây đầu:

1. Tôi đang có cuộc đời nào chơi dở?
2. Bấm đâu để chơi tiếp ngay?
3. Tạo cuộc đời mới ở đâu?
4. Bản lưu/checkpoint/nhánh nào còn lại?
5. Cài đặt/trợ giúp ở đâu?

### 3.2. Bố cục desktop

```text
┌────────────────────────────────────────────────────────────────────┐
│  MỘT ĐỜI                                      Cài đặt  Trợ giúp    │
│  Một cuộc đời. Nhiều lựa chọn.                                     │
│                                                                    │
│  ┌──────────────────────────────┐  ┌────────────────────────────┐  │
│  │ CHƠI TIẾP                    │  │ CUỘC ĐỜI MỚI               │  │
│  │ [Avatar/model] Tên nhân vật  │  │ Sơ sinh 0 tuổi             │  │
│  │ 27 tuổi · TP.HCM · Nghề      │  │ Nhập tuổi 0–49             │  │
│  │ 14/03/2053 09:42 · Quý 1     │  │ Random toàn diện           │  │
│  │ Tiền · Độ khó · Nhánh        │  │                            │  │
│  │ Đã lưu 2 phút trước          │  │ [Bắt đầu tạo nhân vật]     │  │
│  │ [Chơi tiếp] [Checkpoint]      │  │                            │  │
│  └──────────────────────────────┘  └────────────────────────────┘  │
│                                                                    │
│  Cuộc đời đã lưu                                                   │
│  [Thẻ save 1] [Thẻ save 2] [Thẻ save 3] [Import save]             │
│                                                                    │
│  Nguồn dữ liệu · Credits · Phiên bản                              │
└────────────────────────────────────────────────────────────────────┘
```

### 3.3. Bố cục mobile

- Thứ tự dọc: logo/ngắn gọn → **Chơi tiếp** → **Cuộc đời mới** → **Cuộc đời đã lưu** → Cài đặt/Trợ giúp.
- Thẻ Chơi tiếp chiếm toàn chiều ngang, nút chính cao tối thiểu 48px.
- Danh sách save dạng thẻ dọc hoặc lưới 1 cột; không cuộn ngang bắt buộc.
- Không đặt bottom dock gameplay ở Home.
- Không tự chạy đồng hồ của cuộc đời nào khi đang ở Home.

### 3.4. Thẻ Chơi tiếp

Hiển thị tối thiểu:

- Avatar/model hoặc ảnh snapshot gần nhất.
- Tên nhân vật, tuổi chính xác, giai đoạn đời.
- Thành phố/quốc gia đang sống.
- Nghề/trạng thái học tập; 0 tuổi ghi **Chưa có nghề** hoặc để trống theo chuẩn hiện hành, không bịa nghề.
- Ngày giờ game, quý/năm.
- Tiền mặt/tài sản ròng rút gọn.
- Độ khó, tên nhánh dòng thời gian.
- Thời điểm lưu thật gần nhất và trạng thái **Đã lưu**.
- Cảnh báo nếu có quyết định đang chờ, bệnh nặng, tù, nợ quá hạn hoặc sự kiện khẩn cấp.
- Nút **Chơi tiếp** và nút phụ **Checkpoint/Revert**.

Nếu nhân vật đã mất:

- Thẻ đổi thành **Cuộc đời đã kết thúc**.
- Hiển thị tuổi thọ, nguyên nhân mất, Life Recap.
- Hành động: **Xem Life Recap**, **Tiếp tục bằng con/cháu** nếu có, **Revert checkpoint**, **Cuộc đời mới**.
- Không hiện nút Chơi tiếp gây hiểu nhầm là nhân vật còn sống.

### 3.5. Cuộc đời mới

Ba lối vào rõ ràng:

1. **Sơ sinh 0 tuổi** — mặc định.
2. **Nhập tuổi bắt đầu 0–49** — nhập số, chặn từ 50 trở lên bằng thông báo rõ.
3. **Random** — nhân vật, quốc gia/thành phố, gia đình/tầng lớp, tính cách, chỉ số; cho khóa từng nhóm và random lại từng phần.

Không thêm chip mốc tuổi cố định ngoài quy tắc hiện hành. Preview tiến hóa đến cao tuổi chỉ nằm trong phòng tạo hình, không biến thành tuổi bắt đầu.

### 3.6. Cuộc đời đã lưu

Mỗi thẻ save/checkpoint gồm:

- Thumbnail/avatar.
- Tên slot do người chơi đặt hoặc tên tự động.
- Nhân vật, tuổi, ngày giờ game, thành phố, nghề, tiền, độ khó.
- Nhánh dòng thời gian và checkpoint gần nhất.
- Thời gian lưu thật.
- Badge: Tự động, Thủ công, Trước quyết định lớn, Trước khi revert, Đã kết thúc.
- Hành động: Chơi, Đổi tên, Ghi chú, Nhân bản nhánh, Export, Xóa.

Xóa save/checkpoint/nhánh phải:

- Hiện rõ tên, tuổi, ngày game và số checkpoint con bị ảnh hưởng.
- Yêu cầu xác nhận riêng.
- Không xóa cuộc đời đang mở nếu chưa thoát hoặc chưa chuyển sang save khác.
- Có hoàn tác ngắn hạn nếu kiến trúc lưu trữ cho phép; nếu không, ghi rõ không thể hoàn tác.

### 3.7. Trạng thái rỗng, lỗi và dữ liệu hỏng

- Chưa có save: ẩn thẻ Chơi tiếp, đưa **Cuộc đời mới** lên vị trí chính, giải thích ngắn game tự lưu.
- Save cũ cần migration: hiện tiến trình/skeleton, không treo màn hình trắng.
- Save hỏng: không ghi đè, hiện lỗi dễ hiểu, nút **Thử lại**, **Export dữ liệu lỗi để kiểm tra** nếu khả thi, **Mở save khác**.
- Import thất bại: giữ nguyên save hiện tại, báo trường/version gây lỗi ở mức người chơi hiểu được.
- Hết dung lượng: báo slot/checkpoint chiếm nhiều dung lượng, gợi ý xóa checkpoint tự động cũ, không tự xóa save thủ công.

---

## 4. Thoát về màn hình chính

### 4.1. Điểm vào

Người chơi mở menu hệ thống bằng một trong các cách:

- Nút **Menu** ở header.
- Phím `Esc` khi không có modal/drawer/popover nào đang mở.
- Nút Home/logo nhỏ nếu bố cục desktop đủ chỗ; vẫn phải có nhãn/tooltip **Menu hệ thống**.

Không đặt nút thoát trực tiếp cạnh **SỐNG TIẾP** để tránh bấm nhầm. Đường thoát chuẩn là:

```text
Menu → Về màn hình chính → Tự lưu → Xác nhận nếu cần → Home
```

### 4.2. Luồng chuẩn an toàn

1. Người chơi chọn **Về màn hình chính**.
2. Game pause đồng hồ ngay lập tức và ghi lý do pause `Đang thoát về Home`.
3. Hệ thống tạo checkpoint tự động `Trước khi về Home` hoặc cập nhật autosave của slot hiện tại.
4. UI hiện trạng thái ngắn: `Đang lưu…` rồi `Đã lưu lúc HH:mm`.
5. Nếu không có rủi ro và người chơi đã bật **Thoát nhanh khi đã lưu**, chuyển thẳng về Home.
6. Nếu chưa bật thoát nhanh hoặc có rủi ro, hiện hộp xác nhận tóm tắt.
7. Bấm **Về màn hình chính** mới chuyển cảnh; bấm **Ở lại chơi tiếp** khôi phục đúng màn hình, trạng thái và tốc độ đồng hồ trước đó.

### 4.3. Hộp xác nhận thoát

Nội dung tối thiểu:

```text
Về màn hình chính?

Tên nhân vật · 27 tuổi · TP.HCM
Ngày game: 14/03/2053 09:42 · Quý 1/2053
Trạng thái lưu: Đã tự lưu
Quyết định đang chờ: Không / Có — [tiêu đề]

[Ở lại chơi tiếp]        [Về màn hình chính]
□ Lần sau thoát nhanh khi đã lưu an toàn
```

Quy tắc:

- Nút an toàn **Ở lại chơi tiếp** nhận focus mặc định khi có rủi ro.
- Không dùng màu đỏ cho thoát bình thường; chỉ dùng cảnh báo đỏ khi có dữ liệu sẽ mất.
- Checkbox thoát nhanh chỉ áp dụng khi autosave thành công và không có quyết định/giao dịch dở dang.
- Có thể tắt lại thoát nhanh trong Cài đặt.
- Không hỏi lại nhiều lớp cho cùng một lần thoát.

### 4.4. Ma trận xác nhận theo ngữ cảnh

| Ngữ cảnh | Tự lưu | Xác nhận | Lựa chọn bắt buộc |
|---|---:|---:|---|
| Chơi bình thường, không modal | Có | Chỉ lần đầu hoặc khi chưa bật thoát nhanh | Ở lại / Về Home |
| Storylet/câu hỏi NPC đang chờ | Có trạng thái chờ | Có | Ở lại / Lưu và về Home, quay lại đúng câu hỏi |
| Phỏng vấn/thi bằng lái/visa/tòa án | Có bước hiện tại | Có | Ở lại / Lưu và về Home |
| Giỏ hàng Shopping chưa thanh toán | Lưu giỏ hàng | Không nếu giỏ được giữ | Về Home; giỏ còn nguyên khi chơi tiếp |
| Đang nhập form thủ tục/CV | Lưu nháp | Có nếu còn trường chưa lưu | Lưu nháp và về / Bỏ nháp / Ở lại |
| Lệnh đầu tư chưa gửi | Lưu phiếu lệnh nháp | Có | Giữ nháp / Hủy nháp / Ở lại |
| Giao dịch đang xử lý | Chờ kết quả hoặc khóa thao tác | Không cho thoát giữa chừng | Chờ hoàn tất rồi thoát |
| Phòng tạo hình chưa bắt đầu đời | Lưu nháp nhân vật | Có | Lưu nháp / Bỏ thay đổi / Ở lại |
| Đang xem scene 3D | Lưu camera/vị trí nếu cần | Không | Về Home, giải phóng scene |
| Nhân vật vừa mất | Lưu kết thúc đời | Không hỏi mất tiến trình | Về Home hoặc xem Recap |
| Autosave thất bại | Thử lại | Có, cảnh báo rõ | Thử lưu lại / Export / Vẫn về Home và chấp nhận rủi ro |

### 4.5. Dữ liệu phải tự lưu trước khi thoát

- Nhân vật, tuổi, ngày giờ game, tốc độ và lý do pause.
- Module/route hiện tại, breadcrumb, scroll, bộ lọc, tìm kiếm, mục đang chọn.
- Storylet/hội thoại đang chờ, node hiện tại, đáp án đã chọn trước đó.
- Gia đình/gia phả, NPC, ký ức, danh bạ, quan hệ.
- Nghề, KPI, nhiệm vụ, lịch phỏng vấn/thi.
- Tiền, nợ, tài sản, inventory, giỏ hàng, đơn hàng.
- Giấy tờ, visa, vé, lịch trình.
- Bệnh án, tù/án, casino/đầu tư/lệnh mở.
- Điện thoại: app đang mở, chat đang đọc, thông báo chưa đọc.
- Timeline, checkpoint, nhánh, Life Recap snapshot.
- Seed/RNG và cooldown để reload không reroll kết quả.

### 4.6. Sau khi về Home

- Đồng hồ của cuộc đời vừa thoát dừng hoàn toàn.
- Thẻ Chơi tiếp cập nhật đúng ngày giờ, tuổi, thành phố và thời điểm lưu.
- Toast ngắn: `Đã lưu và về màn hình chính`.
- Không tự mở lại scene 3D nặng ở Home; chỉ dùng avatar/thumbnail nhẹ.
- Bấm Chơi tiếp khôi phục đúng module/ngữ cảnh gần nhất, trừ khi người chơi chọn checkpoint khác.

---

## 5. Menu hệ thống trong game

### 5.1. Bố cục

Desktop: popover/drawer phải rộng khoảng 320–380px hoặc modal trung tâm gọn.  
Mobile: bottom sheet toàn chiều ngang, có thanh kéo và nút đóng.

Thứ tự mục:

1. **Tiếp tục chơi**
2. **Lưu game**
3. **Tải game / Checkpoint / Revert**
4. **Dòng thời gian đời người**
5. **Cài đặt**
6. **Trợ giúp / Cách chơi**
7. Đường phân cách
8. **Về màn hình chính**

Đầu menu hiện tóm tắt cuộc đời: avatar, tên, tuổi, ngày giờ game, thành phố, trạng thái lưu. Điều này giúp người chơi biết mình sắp thoát khỏi cuộc đời nào.

### 5.2. Hành vi

- Mở menu hệ thống thì pause đồng hồ và hiện badge `Tạm dừng — Menu`.
- Đóng menu bằng nút đóng, bấm ngoài, `Esc` hoặc **Tiếp tục chơi** đều khôi phục tốc độ trước đó, trừ khi trước đó đã pause thủ công.
- Không reset tốc độ về 1x sau khi đóng menu.
- Mục nguy hiểm như xóa save không nằm trong menu hệ thống chính; đưa vào màn hình quản lý save.
- Mỗi mục có icon, nhãn, mô tả ngắn một dòng và phím tắt nếu có.
- Badge chỉ dùng cho việc cần chú ý thật: chưa lưu, checkpoint mới, cập nhật cài đặt; không spam badge.

### 5.3. Lưu game trong menu

- **Lưu nhanh:** cập nhật slot hiện tại, hiện `Đang lưu…/Đã lưu`.
- **Lưu thành slot mới:** nhập tên/ghi chú, chọn thumbnail hiện tại.
- **Checkpoint thủ công:** gắn mốc tuổi/ngày/sự kiện.
- Nếu lưu thất bại, giữ menu mở, hiện lý do và nút thử lại/export; không báo đã lưu giả.

---

## 6. Menu chính gameplay

### 6.1. Năm mục chính + Thêm

| Mục | Nội dung chính | Mục con tiêu biểu |
|---|---|---|
| **Cuộc sống** | Storylet, lịch, mục tiêu, nhu cầu, kỹ năng, thư giãn, bệnh viện | Hoạt động, thể thao, trò chơi, học tập |
| **Khám phá** | Nhà của tôi, địa điểm, bản đồ | Tỉnh/thành phố/quốc gia, du lịch, visa/vé |
| **Quan hệ** | Gia đình, bạn bè, hẹn hò, danh bạ | Gia phả, gặp gỡ, quà tặng, hôn nhân |
| **Nghề nghiệp** | Việc hiện tại, KPI, nhiệm vụ, tìm việc | Freelance, kinh doanh, creator, chứng chỉ, mặt tối |
| **Shopping** | Catalog giàu hình ảnh, giỏ hàng, tài sản của tôi | Xe máy, ô tô, thú cưng, nhà, bán/tặng/cho thuê |
| **Thêm** | Tính năng ít dùng + tìm kiếm | Đầu tư, giấy tờ, timeline, Life Recap, hoạt động |

Profile và Điện thoại là tiện ích header, không chiếm chỗ dock:

- Avatar mở **Hồ sơ**.
- Icon điện thoại mở **Điện thoại**, có badge chưa đọc.
- Icon menu mở **Menu hệ thống**.

### 6.2. Option/Thêm

Option mở drawer/popover có nhóm và tìm kiếm:

- **Tôi:** Hồ sơ, Giấy tờ, Kỹ năng, Thành tựu, Life Recap.
- **Đời sống:** Hoạt động, Thể thao/Trò chơi, Bệnh viện, Thư giãn, Thú cưng.
- **Tài chính:** Ngân hàng, Bảo hiểm, Đầu tư cổ phiếu/Crypto/Bất động sản, Thuế.
- **Thế giới:** Bản đồ, Du lịch/Visa/Vé, Nền tảng/Creator, Pháp lý/Mặt tối.
- **Lịch sử:** Dòng thời gian, Checkpoint/Revert, Nhật ký.
- **Hệ thống phụ:** Cài đặt hiển thị, Âm thanh, Trợ giúp, Nguồn dữ liệu.

Lưu/tải/thoát Home vẫn phải có trong menu hệ thống; nếu xuất hiện trong Thêm thì chỉ là lối tắt cùng tên và cùng hành vi, không tạo hai luồng khác nhau.

### 6.3. Tìm kiếm tính năng

- Ô tìm kiếm trong Thêm nhận tiếng Việt có dấu/không dấu và từ đồng nghĩa.
- Ví dụ: `passport`, `hộ chiếu`, `bằng lái`, `casino`, `nhẫn cưới`, `shipper`, `livestream`, `gia phả`, `crypto`, `bất động sản`.
- Kết quả hiện icon, tên, nhóm cha, trạng thái khóa và điều kiện mở.
- Chọn kết quả đi thẳng tới đúng màn hình, breadcrumb vẫn hiện đường quay lại.
- Tính năng khóa theo tuổi/quốc gia không biến mất; hiện lý do như `Đủ 18 tuổi tại Việt Nam mới mở`.
- Gần đây và hay dùng có thể hiện tối đa 6 mục, không làm Option thành danh sách dài không nhóm.

### 6.4. Breadcrumb và quay lại

- Màn hình sâu hiện breadcrumb ngắn: `Khám phá / TP.HCM / Phòng gym`.
- Nút Back trong game quay về cấp trước và khôi phục scroll/bộ lọc.
- Đóng modal/drawer/bottom sheet quay về đúng nút/mục đã mở nó.
- Không dùng Back để nhảy thẳng về Cuộc sống nếu người chơi đang ở sâu trong Shopping/Quan hệ/Nghề.
- Chuyển mục chính không xóa nháp, giỏ hàng, hội thoại hay bộ lọc của mục cũ trong cùng phiên.

---

## 7. Header, đồng hồ và nút SỐNG TIẾP

### 7.1. Header desktop

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ [Avatar] Tên · 27 tuổi │ Thứ Năm 14/03/2053 09:42:18 │ Tiền │ 📱3 │ ☰ │
│          TP.HCM        │ Quý 1/2053 · Mùa xuân · GMT+7 │ Chỉ số      │
│                        │ [⏸] [−] 1x [+] Tạm dừng/Chạy                   │
└──────────────────────────────────────────────────────────────────────────┘
```

Yêu cầu:

- Đồng hồ luôn hiện thứ, ngày/tháng/năm, giờ:phút:giây, tuổi, quý, mùa, thành phố, múi giờ.
- Mặc định **1x = 1 giây thật = 2 phút game**; đủ Pause/0.25x/0.5x/1x/2x/4x/16x.
- Pause/Play, giảm/tăng tốc nằm cạnh đồng hồ; bấm ngày giờ mở popover chi tiết.
- Tiền và 3–4 chỉ số cốt lõi không lấn át đồng hồ.
- Avatar/Profile, Điện thoại, Menu hệ thống ở vùng phải hoặc trái nhất quán, không đổi vị trí theo module.
- Header cố định, không bị right panel/dock/toast che.

### 7.2. Header mobile

```text
┌────────────────────────────────────┐
│ [Avatar] 14/03/2053 09:42:18  📱 ☰ │
│ 27 tuổi · Q1 · TP.HCM   [⏸] 1x    │
└────────────────────────────────────┘
```

- Không cắt ngày/giờ/giây; rút gọn thứ/mùa/múi giờ trước.
- Vùng bấm tối thiểu khoảng 44×44px.
- Không tràn ngang, không che nhân vật quá mức.
- Khi bàn phím ảo mở, header có thể thu gọn nhưng đồng hồ không reset.

### 7.3. Dock và SỐNG TIẾP

Desktop:

- Dock dưới giữa: 5 mục chính + Thêm.
- **SỐNG TIẾP (+1 Quý)** là CTA nổi bật ở góc dưới phải hoặc cuối dock, tách màu/kích thước khỏi mục điều hướng.
- Right panel 320–380px chứa timeline/NPC/storylet; khi mở panel, dock và CTA vẫn bấm được.

Mobile:

- Bottom navigation 5 mục + Thêm, nhãn ngắn, icon rõ.
- **SỐNG TIẾP** là nút nổi phía trên bottom navigation, không che nội dung chính và không bị bottom sheet che mất khi cần quyết định.
- Khi storylet/câu hỏi đang chờ, CTA đổi trạng thái thành **Đang chờ quyết định** hoặc bị khóa kèm lý do; không cho tua qua quyết định quan trọng.
- Safe-area của thiết bị được tôn trọng; nút không dính mép dưới.

### 7.4. Trạng thái SỐNG TIẾP

| Trạng thái | Hiển thị | Hành vi |
|---|---|---|
| Sẵn sàng | `SỐNG TIẾP (+1 Quý)` | Tua quý, dừng ở mốc/quyết định quan trọng |
| Đang tua | Spinner/progress + quý đích | Khóa bấm lặp, cho hủy nếu an toàn |
| Chờ quyết định | `Đang chờ quyết định` | Bấm để quay lại thẻ quyết định |
| Thiếu điều kiện | Icon khóa + lý do ngắn | Mở giải thích điều kiện |
| Nhân vật mất | Ẩn hoặc đổi thành `Xem Life Recap` | Không tua tiếp cuộc đời đã kết thúc |

---

## 8. Bố cục responsive

### 8.1. Desktop/landscape là ưu tiên

- Canvas/diorama full viewport làm nền, UI glass nổi phía trên.
- Header mỏng cố định trên cùng.
- Right panel 320–380px cho storylet/timeline/NPC; có thể thu gọn.
- Dock dưới giữa, CTA Sống tiếp dưới phải.
- Modal quyết định không che toàn bộ nhân vật nếu có thể; camera dịch để thấy nhân vật/NPC.
- Danh sách dài dùng cột nội dung có chiều rộng đọc hợp lý, không dàn chữ hết màn hình siêu rộng.

### 8.2. Tablet

- Right panel thành overlay drawer khi thiếu ngang.
- Dock giữ nhãn chữ, giảm mô tả phụ.
- Shopping/đầu tư chuyển lưới 2 cột; bảng giá cho cuộn ngang trong vùng bảng, không cuộn ngang toàn trang.

### 8.3. Mobile

- Một cột chính, bottom sheet cho chi tiết/lựa chọn.
- Không scroll lồng ba lớp; mỗi màn hình chỉ có một vùng cuộn chính rõ ràng.
- Thẻ sản phẩm/NPC/save vẫn có ảnh/avatar, giá/chỉ số và hành động chính.
- Bảng đầu tư/bảng giá chuyển tab hoặc cuộn ngang cục bộ có cột đầu cố định.
- Modal toàn màn hình phải có nút đóng/quay lại cố định và tiêu đề rõ.

### 8.4. Điểm gãy và kiểm tra kích thước

Kiểm chứng tối thiểu:

- Desktop 1440×900.
- Laptop 1280×720.
- Tablet khoảng 834×1112.
- Mobile 390×844.
- Mobile nhỏ 360×740.
- Landscape mobile nếu game hỗ trợ xoay ngang.

Không nghiệm thu chỉ bằng một screenshot desktop.

---

## 9. Chuyển cảnh, skeleton và cảm giác mượt

### 9.1. Shell-first

Mọi module mở theo thứ tự:

1. Header/dock/breadcrumb giữ nguyên.
2. Shell màn hình + tiêu đề + skeleton đúng bố cục.
3. Dữ liệu nhẹ: danh sách, thẻ, avatar, giá, trạng thái.
4. Ảnh/thumbnail lazy-load.
5. Scene/model 3D chỉ mount khi người chơi chọn địa điểm/sản phẩm/nhân vật cần xem.

Đặc biệt Khám phá, Bản đồ, Shopping, Đầu tư không được chặn UI bằng việc dựng toàn bộ 3D/biểu đồ/danh mục trước khi hiện danh sách.

### 9.2. Chuyển cảnh

- Chuyển module: fade/slide ngắn khoảng 160–240ms, không làm mất header/dock.
- Mở drawer/bottom sheet: trượt từ cạnh tương ứng, nền mờ nhẹ.
- Mở modal quyết định: scale/fade nhẹ, focus chuyển vào tiêu đề/lựa chọn đầu tiên hợp lý.
- Về Home: fade shell game ra, Home hiện với thẻ Chơi tiếp đã cập nhật; không nhấp nháy màn hình trắng.
- Tôn trọng `prefers-reduced-motion`: bỏ slide/scale trang trí, chỉ đổi trạng thái tức thì.
- Không dùng animation dài hơn thao tác thật; người chơi bấm tiếp không phải chờ hiệu ứng kết thúc.

### 9.3. Skeleton và loading

- Nếu dữ liệu sẵn sàng dưới khoảng 150ms, không nhấp nháy skeleton.
- Nếu chờ lâu hơn, skeleton giữ đúng kích thước thẻ/danh sách để tránh nhảy layout.
- Skeleton có nhãn truy cập `Đang tải…`, không chỉ khối xám.
- Ảnh lỗi hiện placeholder có icon/tên sản phẩm, không để ô trống hoặc vỡ layout.
- Loading 3D hiện tiến trình/gợi ý và nút quay lại; không khóa toàn bộ menu.
- Tác vụ lưu/thoát hiện trạng thái riêng, không dùng spinner toàn màn hình che mất ngữ cảnh.

### 9.4. Phản hồi thao tác

- Nút bấm có trạng thái pressed/hover/focus/disabled rõ.
- Hành động tốn tiền/thời gian hiện tóm tắt trước và kết quả sau.
- Toast chỉ cho thông tin ngắn; lỗi quan trọng dùng inline alert/modal có nút xử lý.
- Badge thông báo cập nhật nhưng không giật layout.
- Đồng hồ dùng số tabular để không rung ngang.
- Không render lại toàn bộ danh sách lớn chỉ vì đồng hồ nhảy giây; tách tick đồng hồ khỏi list/catalog.

---

## 10. Giữ trạng thái khi điều hướng

### 10.1. Ma trận giữ trạng thái

| Module | Phải giữ khi rời rồi quay lại |
|---|---|
| Cuộc sống | Storylet đang chờ, mục tiêu, lịch, scroll timeline |
| Khám phá | Quốc gia/tỉnh/thành phố, breadcrumb, bộ lọc, địa điểm đang chọn, camera nếu khả thi |
| Quan hệ | Tab gia đình/bạn bè/hẹn hò, NPC đang chọn, chat/hội thoại, quota gặp gỡ |
| Nghề nghiệp | Công ty/vị trí, KPI, nhiệm vụ, hồ sơ ứng tuyển, nhân viên NPC đang xem |
| Shopping | Danh mục, tìm kiếm, lọc/sắp xếp, sản phẩm đang xem, giỏ hàng, so sánh |
| Đầu tư | Mã/cặp đang xem, khung biểu đồ, watchlist, phiếu lệnh nháp, tab danh mục |
| Điện thoại | App đang mở, chat, thông báo chưa đọc, vị trí cuộn |
| Profile/Giấy tờ | Tab giấy tờ, thủ tục đang làm, nháp form |
| Timeline | Bộ lọc, năm/tuổi đang xem, nhánh, mốc đang mở |
| Phòng tạo hình | Gene, slider, tóc/trang phục, tuổi preview, undo stack nếu khả thi |

### 10.2. Back của trình duyệt và reload

- Back đóng lớp trên cùng theo thứ tự: popover → modal → drawer/bottom sheet → màn hình sâu → menu hệ thống xác nhận.
- Không để Back đưa người chơi ra khỏi artifact làm mất phiên khi vẫn còn trạng thái chưa lưu.
- Reload trong game khôi phục save gần nhất và module/ngữ cảnh an toàn; nếu ngữ cảnh cũ không còn hợp lệ, về Cuộc sống kèm thông báo ngắn.
- Deep link/route nội bộ nếu có phải kiểm tra tuổi/quyền truy cập trước khi mở tính năng khóa.
- Mở nhiều tab cùng save: cảnh báo tab đang ghi dữ liệu, tránh hai tab ghi đè nhau; tab phụ chỉ đọc hoặc yêu cầu tải lại.

### 10.3. Focus và vị trí cuộn

- Đóng modal/drawer trả focus về nút đã mở.
- Quay lại danh sách khôi phục scroll và mục đang chọn.
- Chuyển module bằng dock đưa focus tới tiêu đề module cho screen reader, không tự cuộn xuống cuối.
- Khi nội dung mới tải, không tự nhảy scroll trừ khi người chơi vừa thực hiện hành động gây ra nội dung đó.

---

## 11. Tự lưu, checkpoint và an toàn dữ liệu

### 11.1. Thời điểm tự lưu

- Sau quyết định/storylet quan trọng.
- Sau mua/bán/tặng/giao dịch lớn.
- Trước Sống tiếp, xuất cảnh, kết hôn/ly hôn, mặt tối/tù/casino lớn.
- Khi mở menu hệ thống và trước khi về Home.
- Theo chu kỳ nhẹ khi chơi lâu, nhưng không ghi liên tục mỗi giây đồng hồ.
- Khi tab ẩn/thiết bị sắp ngủ nếu nền tảng cho phép.

### 11.2. Chỉ báo lưu

- Header hoặc menu hệ thống hiện một trong các trạng thái: `Đã lưu`, `Đang lưu…`, `Chưa lưu`, `Lưu thất bại`.
- Không hiện `Đã lưu` trước khi ghi dữ liệu thành công.
- Bấm chỉ báo lưu mở chi tiết slot/checkpoint gần nhất.
- Lỗi lưu phải có hành động: thử lại, export, giải phóng dung lượng.

### 11.3. Checkpoint/revert

- Checkpoint tự động có giới hạn số lượng và chính sách giữ lại rõ ràng.
- Checkpoint thủ công và checkpoint trước quyết định lớn được ưu tiên giữ.
- Revert tạo nhánh mới, không phá nhánh cũ.
- Trước revert tự tạo checkpoint `Trước khi quay lại` để undo.
- Home và menu hệ thống dùng cùng dữ liệu checkpoint, không có hai danh sách lệch nhau.

---

## 12. Accessibility và khả năng đọc

- Mọi nút icon có `aria-label` và tooltip.
- Menu chính, menu hệ thống, modal, drawer dùng được bằng bàn phím: Tab, Shift+Tab, Enter/Space, Esc, phím mũi tên khi phù hợp.
- Focus visible rõ trên nền glass/ảnh/3D.
- Modal bẫy focus; đóng modal trả focus về điểm mở.
- Độ tương phản chữ thường tối thiểu hướng tới WCAG AA; không đặt chữ nhỏ trực tiếp lên ảnh bận mà không có lớp nền.
- Không dùng màu xanh/đỏ làm tín hiệu duy nhất cho tăng/giảm, khóa/mở, pause/chạy.
- Vùng bấm mobile tối thiểu khoảng 44×44px; nút chính khoảng 48px cao.
- Screen reader không đọc đồng hồ mỗi giây; chỉ thông báo đổi ngày, pause/play, đổi tốc độ, mốc quan trọng.
- Hỗ trợ giảm chuyển động, tăng cỡ chữ hệ thống và zoom trình duyệt 200% mà không mất nút chính.
- Nhãn khóa tính năng đọc được bằng screen reader, gồm điều kiện mở.

---

## 13. Hiệu năng và ngân sách trải nghiệm

Mục tiêu đo trên máy thật/thiết bị đại diện, không chỉ WebGL phần mềm:

| Hạng mục | Mục tiêu |
|---|---:|
| Bấm menu/dock thấy phản hồi thị giác | ≤100ms |
| Shell module mới hiện | ≤300ms |
| Danh sách Khám phá/Shopping hiện lần đầu | ≤1 giây sau khi bấm, không chờ 3D |
| Mở menu hệ thống/Option | ≤200ms cảm nhận |
| Chuyển cảnh UI | 160–240ms, không khóa thao tác |
| Tick đồng hồ | Không gây render lại catalog/list lớn |
| Scroll danh sách dài | Ổn định, virtualized khi cần |
| Scene 3D | Lazy-load, LOD/instancing khi phù hợp, giải phóng khi rời |
| Ảnh sản phẩm/avatar | Thumbnail đúng kích thước, lazy-load, placeholder chống nhảy layout |
| Lưu game | Không đóng băng UI; hiện trạng thái và cho thao tác an toàn |

Quy tắc kỹ thuật:

- Tách state đồng hồ tần suất cao khỏi state catalog/danh sách lớn.
- Dữ liệu quốc gia/thành phố/sản phẩm chia chunk/lazy-load theo nhóm.
- Hủy request/tác vụ cũ khi người chơi chuyển màn hình nhanh.
- Không mount nhiều canvas 3D cùng lúc nếu không cần.
- Giải phóng geometry/material/texture khi đóng scene.
- Cache avatar/thumbnail/snapshot có giới hạn dung lượng.
- Đo long task, FPS, thời gian mở module và thời gian lưu trong báo cáo builder.

---

## 14. Chất lượng thị giác và mật độ thông tin

### 14.1. Phân cấp 3 lớp

1. **Lớp quyết định:** đồng hồ, tiền/chỉ số chính, Sống tiếp, hành động chính của màn hình.
2. **Lớp ngữ cảnh:** nhân vật/NPC, địa điểm, nghề, quan hệ, sản phẩm đang chọn.
3. **Lớp chi tiết:** thông số, lịch sử, điều kiện, mô tả dài; mở bằng tab/accordion/chi tiết.

Không đưa mọi thông số lên thẻ đầu tiên. Thẻ danh sách chỉ hiện ảnh/avatar, tên, 2–4 dữ kiện quan trọng, giá/trạng thái và hành động chính.

### 14.2. Icon và hình ảnh

- Dùng một hệ icon nhất quán về nét, kích thước và màu.
- Shopping, địa điểm, nghề, quan hệ, tài sản, timeline đều có ảnh/avatar/thumbnail; tránh danh sách toàn chữ.
- Badge số lượng chỉ hiện khi có việc mới/cần xử lý.
- Ảnh nền/diorama không cạnh tranh với chữ; panel glass có độ mờ và tương phản đủ đọc.
- Khoảng cách theo thang 4/8px, bo góc và bóng nhất quán giữa Home, dock, drawer, modal.

### 14.3. Trạng thái rỗng và khóa

- Trạng thái rỗng phải nói rõ vì sao trống và hành động tiếp theo.
- Tính năng khóa hiện điều kiện mở, tuổi/quốc gia/tiền/kỹ năng còn thiếu.
- Không dùng nút disabled xám mà không có giải thích.
- Nội dung 18+ khóa cứng theo tuổi/opt-in ở mọi đường vào: dock, Option, tìm kiếm, điện thoại, deep link.

---

## 15. Trường hợp biên

- Sơ sinh 0 tuổi: Home/dock không hiện nghề, dating, creator, casino, vay người lớn như thể đã mở.
- Custom 49 tuổi: header/tuổi/preview đúng; nhập 50 bị chặn ở tạo nhân vật.
- Nhân vật trong tù/bệnh viện/du lịch: menu vẫn mở được, hành động bị giới hạn có giải thích theo bối cảnh.
- Đang có quyết định sinh tử: menu hệ thống mở được nhưng đồng hồ pause; thoát Home giữ đúng quyết định chờ.
- Mất mạng/offline nếu PWA sau này: Home/save local vẫn mở, tính năng cần mạng báo rõ và không làm mất dữ liệu.
- Đổi múi giờ/thành phố: header cập nhật thành phố/múi giờ, không nhảy tuổi/ngày sai.
- Qua nửa đêm/quý/năm/sinh nhật khi đang mở menu: mốc được xếp hàng và xử lý sau khi đóng menu, không bỏ sót.
- Xóa save đang là thẻ Chơi tiếp: thẻ cập nhật sang save gần nhất khác hoặc trạng thái rỗng.
- Import save version mới/cũ: migration có báo cáo, không ghi đè khi thất bại.
- Người chơi bấm nhanh nhiều mục: chỉ route cuối cùng thắng, không chồng modal/canvas/request cũ.

---

## 16. Thứ tự triển khai

### P0 — Phải có để người chơi không bị kẹt

1. Nút Menu hệ thống cố định ở header desktop/mobile.
2. Menu hệ thống có Tiếp tục, Lưu, Tải/Checkpoint, Cài đặt, Về màn hình chính.
3. Thoát Home tự pause + tự lưu + xác nhận theo rủi ro.
4. Home có Chơi tiếp, Cuộc đời mới, Cuộc đời đã lưu.
5. Header đồng hồ luôn hiện và không reset khi chuyển module/thoát/quay lại.
6. Dock 5 mục + Thêm + SỐNG TIẾP không che nhau.
7. Back/Esc đóng đúng lớp, không mất trạng thái.
8. Khám phá/Shopping shell-first, không treo vì 3D/catalog.

### P1 — Mượt và dễ tìm

1. Tìm kiếm tính năng trong Thêm.
2. Breadcrumb, giữ scroll/bộ lọc/nháp theo module.
3. Skeleton đúng bố cục, chuyển cảnh ngắn, reduced motion.
4. Chỉ báo lưu và xử lý lỗi lưu/export.
5. Thẻ save giàu thông tin, checkpoint/nhánh/revert.
6. Accessibility bàn phím/focus/screen reader.

### P2 — Polish

1. Gần đây/hay dùng trong Thêm.
2. Snapshot nhân vật/phòng cho thẻ save.
3. Tùy chọn thoát nhanh, mật độ UI, giảm hiệu ứng.
4. Đo hiệu năng thật và tinh chỉnh animation/cache.
5. Deep link nội bộ an toàn cho tính năng.

---

## 17. Acceptance tests

### A. Home và quản lý cuộc đời

- [ ] **MENU-01:** Mở game lần đầu chưa có save thấy Home với Cuộc đời mới là hành động chính, không có thẻ Chơi tiếp giả.
- [ ] **MENU-02:** Có save gần nhất thì Home hiện thẻ Chơi tiếp đúng avatar, tên, tuổi, ngày giờ game, thành phố, nghề/trạng thái, tiền, độ khó và thời điểm lưu.
- [ ] **MENU-03:** Bấm Chơi tiếp vào đúng cuộc đời và ngữ cảnh gần nhất, đồng hồ tiếp tục từ thời gian đã lưu.
- [ ] **MENU-04:** Cuộc đời mới có Sơ sinh 0 tuổi, nhập tuổi 0–49 và Random; nhập 50 bị chặn rõ.
- [ ] **MENU-05:** Danh sách Cuộc đời đã lưu hiện slot/checkpoint/nhánh, đổi tên/ghi chú/export/xóa hoạt động đúng.
- [ ] **MENU-06:** Xóa save yêu cầu xác nhận riêng, nêu đúng cuộc đời bị xóa và không xóa nhầm save đang mở.
- [ ] **MENU-07:** Save hỏng/import lỗi không ghi đè save hiện tại và có đường thử lại/mở save khác.
- [ ] **MENU-08:** Nhân vật đã mất hiện Life Recap/tiếp tục bằng con cháu/revert, không hiện Chơi tiếp gây hiểu nhầm.

### B. Menu hệ thống và thoát Home

- [ ] **MENU-09:** Từ mọi module chính, nút Menu hệ thống thấy được và mở trong 1 thao tác.
- [ ] **MENU-10:** Menu hệ thống có Tiếp tục, Lưu, Tải/Checkpoint/Revert, Timeline, Cài đặt, Trợ giúp, Về màn hình chính.
- [ ] **MENU-11:** Mở menu hệ thống pause đồng hồ; đóng menu khôi phục đúng tốc độ/trạng thái pause trước đó.
- [ ] **MENU-12:** Chọn Về màn hình chính tự tạo autosave/checkpoint trước khi chuyển cảnh.
- [ ] **MENU-13:** Autosave thành công mới hiện `Đã lưu`; lưu thất bại hiện lỗi, thử lại/export và không báo thành công giả.
- [ ] **MENU-14:** Hộp xác nhận thoát hiện đúng nhân vật, tuổi, thành phố, ngày giờ game, trạng thái lưu và quyết định đang chờ.
- [ ] **MENU-15:** Bấm Ở lại chơi tiếp quay về đúng màn hình, scroll, bộ lọc, hội thoại và tốc độ đồng hồ.
- [ ] **MENU-16:** Bật thoát nhanh chỉ bỏ xác nhận khi đã lưu an toàn; quyết định/giao dịch dở dang vẫn phải hỏi.
- [ ] **MENU-17:** Thoát khi storylet/câu hỏi NPC đang chờ rồi Chơi tiếp quay lại đúng node/câu hỏi.
- [ ] **MENU-18:** Thoát khi có giỏ hàng/phiếu lệnh/form nháp giữ nguyên dữ liệu hoặc hỏi rõ giữ/bỏ.
- [ ] **MENU-19:** Không thể thoát giữa giao dịch đang xử lý; UI chờ hoàn tất hoặc khóa thao tác có giải thích.
- [ ] **MENU-20:** Sau khi về Home, đồng hồ cuộc đời dừng và thẻ Chơi tiếp cập nhật đúng trạng thái mới nhất.

### C. Menu chính, Thêm và tìm tính năng

- [ ] **MENU-21:** Desktop/mobile chỉ có 5 mục gameplay + Thêm + SỐNG TIẾP; menu chính không cuộn ngang.
- [ ] **MENU-22:** Profile, Điện thoại, Menu hệ thống là tiện ích header riêng, không làm phình dock.
- [ ] **MENU-23:** Thêm/Option có nhóm rõ ràng, tìm kiếm có dấu/không dấu và kết quả đúng tính năng.
- [ ] **MENU-24:** Tìm passport, bằng lái, casino, nhẫn cưới, shipper, livestream, gia phả, crypto, bất động sản trong tối đa 1 lần tìm kiếm.
- [ ] **MENU-25:** Tính năng khóa hiện điều kiện mở theo tuổi/quốc gia/tiền/kỹ năng ở dock, Option, tìm kiếm và điện thoại.
- [ ] **MENU-26:** Breadcrumb và nút Back quay về đúng cấp, khôi phục scroll/bộ lọc/mục đang chọn.
- [ ] **MENU-27:** Chuyển qua lại các module không xóa nháp, giỏ hàng, hội thoại, bộ lọc hay phiếu lệnh.
- [ ] **MENU-28:** Không có hai tên/hai luồng khác nhau cho cùng một tính năng lưu/thoát/cài đặt.

### D. Header đồng hồ và SỐNG TIẾP

- [ ] **MENU-29:** Header desktop luôn hiện thứ, ngày/tháng/năm, giờ:phút:giây, tuổi, quý, mùa, thành phố, múi giờ.
- [ ] **MENU-30:** Header mobile vẫn hiện ngày, giờ:phút:giây, tuổi/quý/thành phố rút gọn và Pause/tốc độ.
- [ ] **MENU-31:** Đồng hồ tự chạy khi vào game ở mặc định 1x = 1 giây thật = 2 phút game.
- [ ] **MENU-32:** Pause/0.25x/0.5x/1x/2x/4x/16x đổi đúng, không hồi tố và không reset khi chuyển module.
- [ ] **MENU-33:** Mở menu hệ thống, storylet quan trọng, modal xác nhận thoát đều pause và hiện lý do.
- [ ] **MENU-34:** SỐNG TIẾP luôn thấy, bấm được và không bị dock/right panel/bottom sheet che.
- [ ] **MENU-35:** Khi chờ quyết định, SỐNG TIẾP khóa/đổi nhãn và đưa người chơi về đúng quyết định.
- [ ] **MENU-36:** Reload/save/revert/Home/Chơi tiếp giữ đúng ngày giờ, tuổi, quý, mùa, thành phố, múi giờ, tốc độ và pause.

### E. Chuyển cảnh, skeleton và giữ trạng thái

- [ ] **MENU-37:** Mở Khám phá hiện shell/danh sách/Nhà của tôi trước scene 3D, không treo tải lạnh.
- [ ] **MENU-38:** Mở Shopping/Đầu tư hiện shell/thẻ/bảng giá trước ảnh lớn/biểu đồ nặng.
- [ ] **MENU-39:** Skeleton giữ đúng bố cục, không nhảy layout và không nhấp nháy khi tải nhanh.
- [ ] **MENU-40:** Chuyển module/drawer/modal mượt, không màn hình trắng, không khóa thao tác chờ animation.
- [ ] **MENU-41:** Bấm nhanh nhiều mục chỉ mở route cuối, không chồng modal/canvas/request cũ.
- [ ] **MENU-42:** Back trình duyệt đóng popover/modal/drawer/màn hình sâu đúng thứ tự, không mất phiên.
- [ ] **MENU-43:** Reload khôi phục save và ngữ cảnh an toàn; ngữ cảnh không hợp lệ có thông báo và đường về Cuộc sống.
- [ ] **MENU-44:** Đóng modal/drawer trả focus và scroll về đúng điểm mở.

### F. Responsive và accessibility

- [ ] **MENU-45:** Kiểm chứng 1440×900, 1280×720, tablet, 390×844 và 360×740 không tràn ngang/che nút chính.
- [ ] **MENU-46:** Mobile bottom navigation, SỐNG TIẾP, header và bottom sheet tôn trọng safe-area, vùng bấm tối thiểu khoảng 44px.
- [ ] **MENU-47:** Bàn phím dùng được menu/modal/drawer; Esc, Tab, Enter/Space và focus visible hoạt động đúng.
- [ ] **MENU-48:** Screen reader đọc đúng tên nút, trạng thái pause/lưu/khóa; không đọc đồng hồ mỗi giây.
- [ ] **MENU-49:** `prefers-reduced-motion` bỏ animation trang trí nhưng vẫn cập nhật trạng thái/đồng hồ.
- [ ] **MENU-50:** Zoom 200%/cỡ chữ lớn không làm mất Home, đồng hồ, menu chính hoặc SỐNG TIẾP.
- [ ] **MENU-51:** Màu không phải tín hiệu duy nhất cho pause/chạy, khóa/mở, tăng/giảm, lỗi/thành công.
- [ ] **MENU-52:** Chữ trên glass/ảnh/3D đủ tương phản và không bị panel/toast che.

### G. Hiệu năng và độ bền

- [ ] **MENU-53:** Bấm menu/dock có phản hồi thị giác ≤100ms và shell module hiện ≤300ms trên thiết bị đại diện.
- [ ] **MENU-54:** Tick đồng hồ không render lại catalog/danh sách lớn và không gây giật scroll.
- [ ] **MENU-55:** Danh sách thành phố/sản phẩm/NPC dài dùng lazy-load/virtualized, scroll ổn định.
- [ ] **MENU-56:** Rời scene 3D giải phóng tài nguyên; mở/đóng nhiều scene không tăng bộ nhớ vô hạn.
- [ ] **MENU-57:** Lưu/thoát không đóng băng UI; trạng thái lưu và lỗi lưu đo được.
- [ ] **MENU-58:** Mở nhiều tab cùng save không ghi đè âm thầm; có cảnh báo/chế độ chỉ đọc/tải lại.
- [ ] **MENU-59:** Qua nửa đêm/quý/năm/sinh nhật khi menu đang mở không bỏ sót mốc quan trọng.
- [ ] **MENU-60:** Nội dung 18+/casino/vay/creator khóa cứng theo tuổi/opt-in ở mọi đường vào và deep link.

---

## 18. Bằng chứng builder phải nộp

Builder không chỉ báo “đã thêm nút Home”. Báo cáo nghiệm thu phải gồm:

1. Screenshot Home desktop/mobile: có save, chưa có save, nhân vật đã mất nếu khả thi.
2. Screenshot header + dock + SỐNG TIẾP desktop/mobile đang chạy và đang pause.
3. Screenshot menu hệ thống và hộp xác nhận thoát, gồm trạng thái đã lưu/quyết định đang chờ.
4. Video hoặc chuỗi screenshot: chơi → Menu → Về Home → Chơi tiếp → khôi phục đúng ngữ cảnh.
5. Kiểm chứng storylet đang chờ, giỏ hàng/phiếu lệnh nháp, autosave thất bại nếu mô phỏng được.
6. Số đo mở menu/module, tải lạnh Khám phá/Shopping, tick đồng hồ, lưu game và chuyển cảnh.
7. Kết quả kiểm tra Back/Esc/reload/nhiều tab.
8. Danh sách acceptance test `MENU-01` đến `MENU-60`: đạt/chưa đạt, bằng chứng và giới hạn còn lại.
9. Báo rõ phần nào là UI thật đã lái kiểm chứng, phần nào mới là code/chưa kiểm chứng trên máy thật.

---

## 19. Kết luận

Chuẩn cuối cùng là:

- **Home** để quản lý cuộc đời.
- **Menu hệ thống** để pause/lưu/tải/cài đặt/thoát.
- **Thêm/Option** để tìm tính năng ít dùng.
- **Dock 5 mục** để chơi.
- **Header đồng hồ** luôn hiện và tự chạy đúng tốc độ.
- **SỐNG TIẾP (+1 Quý)** luôn là hành động chính, không bị che.
- Thoát về Home luôn **pause + tự lưu + xác nhận theo rủi ro + khôi phục đúng ngữ cảnh khi chơi tiếp**.

Nếu builder chỉ thêm một nút thoát nhưng không có tự lưu, xác nhận theo ngữ cảnh, thẻ Chơi tiếp, giữ trạng thái và kiểm chứng Back/reload/mobile thì chưa đạt yêu cầu UI/UX mượt.
