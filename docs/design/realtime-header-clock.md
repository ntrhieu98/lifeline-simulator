> **Superseded note:** the current header hides seconds and shows only daypart/weather icon + HH:MM + short date; tapping opens details. Older seconds-first wording below is historical.

# Đồng hồ realtime trên header — Game “Một Đời”

Ngày audit/thiết kế: 21/12/2026  
Phạm vi: sửa lỗi người chơi không nhìn thấy thời gian realtime; đặc tả UI header, mô hình thời gian, tốc độ, tự pause, lưu/tải/revert, tab nền và nghiệm thu đo thời gian.  
Trạng thái: tài liệu thiết kế/nghiệm thu cho builder; nhiệm vụ này không sửa artifact.

## 1. Kết luận audit và quyết định sản phẩm

### 1.1. Vấn đề cần sửa

Người chơi phản hồi: **“Chưa thấy thời gian realtime đâu hết? hiển thị ở header đi, nó sẽ tự chạy như thời gian thật khi bắt đầu game… show ra cho user thấy đang mấy giờ, ngày nào.”**

Điều này được coi là lỗi P0 về khả năng khám phá tính năng, bất kể đồng hồ có tồn tại ở một màn hình phụ hay trong dữ liệu mô phỏng hay không. Nếu người chơi phải mở Option, cuộn xuống, vào một tab khác hoặc bấm Sống tiếp mới thấy thời gian thay đổi thì chưa đạt.

Các nguyên nhân builder cần kiểm tra và loại bỏ:

- Đồng hồ bị ẩn trong menu/Option/drawer hoặc nằm dưới nếp gấp.
- Header chỉ hiện tuổi/quý/năm, không hiện ngày và giờ:phút:giây.
- Đồng hồ chỉ cập nhật khi bấm hành động/Sống tiếp, không tự chạy theo thời gian thật.
- Đồng hồ chạy trong state nhưng UI không re-render mỗi giây thật.
- Đồng hồ bị pause mặc định mà không có nhãn/trạng thái rõ ràng.
- Đồng hồ bị che bởi top bar, right panel, bottom dock, modal hoặc bị bóp chữ trên mobile.
- Tốc độ quá chậm đến mức người chơi tưởng đứng yên, hoặc giây game không hiển thị.
- Reload/load save làm đồng hồ reset về 01/01/2026, nhảy thời gian hoặc mất tốc độ đã chọn.
- Tab nền/thiết bị ngủ làm thời gian nhảy dồn, sự kiện hết hạn âm thầm hoặc nhân vật già đi ngoài ý muốn.

### 1.2. Dùng thời gian game hay giờ thật ngoài đời?

**Quyết định: header chính hiển thị thời gian của thế giới game, chạy realtime theo tốc độ mô phỏng. Không đồng bộ ngày giờ game với đồng hồ thật của thiết bị.**

Lý do:

- Đời nhân vật bắt đầu từ **01/01/2026** và có thể tua quý/năm, revert, đổi thành phố/múi giờ; nếu ép theo giờ thật hiện tại sẽ phá lịch sinh, tuổi, mùa, lịch hẹn, giấy tờ, KPI và timeline.
- “Realtime” trong game nghĩa là thời gian game tự trôi liên tục khi người chơi đang chơi, không phải sao chép giờ ngoài đời.
- Tốc độ mặc định **1x = 1 giây thật = 2 phút game** giúp nhìn thấy đồng hồ chạy rõ, một ngày game trôi trong khoảng 12 phút thật nếu để chạy liên tục.
- Giờ thật ngoài đời chỉ là thông tin phụ tùy chọn: tooltip/popover khi bấm đồng hồ hoặc mục nhỏ trong Cài đặt, ghi rõ **“Giờ thật trên thiết bị”** để không nhầm với giờ game.
- Không dùng giờ thật ngoài đời để tính tuổi, hạn visa, lịch hẹn, lương, bệnh, quan hệ hay tử vong.

Ví dụ header desktop:

```text
⏸  −  1x  +   Thứ Năm, 01/01/2026 · 08:24:16
               25 tuổi · Quý 1 · Mùa xuân · TP.HCM (GMT+7)
```

Ví dụ mobile rút gọn nhưng vẫn luôn thấy:

```text
⏸ 1x   01/01/2026 · 08:24:16
        25 tuổi · Q1 · TP.HCM
```

Bấm vào cụm đồng hồ mở popover chi tiết:

```text
Thời gian trong game
Thứ Năm, 01 tháng 01 năm 2026 — 08:24:16
25 tuổi 0 tháng · Quý 1/2026 · Mùa xuân
TP.HCM, Việt Nam · Asia/Saigon (GMT+7)
Tốc độ: 1x — 1 giây thật = 2 phút game
Trạng thái: Đang chạy

Giờ thật trên thiết bị: 23:43:50 · 21/12/2026
[Pause] [0.25x] [0.5x] [1x] [2x] [4x] [16x]
```

### 1.3. Nguyên tắc không thương lượng

1. **Luôn hiện trên header** ở mọi màn hình gameplay chính; không giấu trong Option.
2. **Tự chạy ngay khi vào game** nếu không có storylet/modal quan trọng đang chờ; trạng thái Pause phải có lý do.
3. **Hiện đủ thứ/ngày/tháng/năm/giờ:phút:giây game**, tuổi, quý, mùa, thành phố và múi giờ.
4. **Một nguồn thời gian duy nhất** cho header, điện thoại, lịch, timeline, NPC, giấy tờ, nghề, bệnh viện và sự kiện.
5. **Không nhảy thời gian âm thầm** khi reload, tab nền, thiết bị ngủ hoặc đổi tốc độ.
6. **Không trừng phạt người chơi đọc chậm:** quyết định quan trọng tự pause và khôi phục đúng tốc độ cũ sau khi xử lý.
7. **Đo được bằng test:** tốc độ, pause, reload, revert và tab nền đều có tiêu chí số học rõ ràng.

---

## 2. UI spec header

### 2.1. Vị trí và thứ bậc

- Đồng hồ nằm trong **top bar/header cố định**, ưu tiên vùng trái hoặc giữa-trái, trước tiền/chỉ số.
- Không bị right panel, bottom dock, nút Sống tiếp, toast hoặc modal thông thường che mất.
- Khi mở modal quyết định quan trọng, header có thể bị làm mờ theo modal nhưng trạng thái `Đang tạm dừng — chờ quyết định` vẫn phải đọc được trong modal hoặc ngay trên header.
- Khi chuyển tab Cuộc sống/Khám phá/Quan hệ/Sự nghiệp/Shopping/Option, đồng hồ không biến mất và không reset animation.
- Phòng tạo hình trước khi bắt đầu đời có thể hiện đồng hồ ở trạng thái `Chưa bắt đầu` hoặc ngày bắt đầu dự kiến; sau khi bấm bắt đầu đời, đồng hồ chạy ngay.
- Màn hình tải game hiện skeleton đồng hồ cùng vị trí để tránh nhảy layout; khi dữ liệu sẵn sàng, thay bằng thời gian thật của save.

### 2.2. Nội dung bắt buộc

Desktop hiển thị hai dòng hoặc một dòng dài có phân cấp:

- Dòng chính, đậm, dễ quét:
  - Thứ trong tuần.
  - Ngày/tháng/năm dạng `DD/MM/YYYY`.
  - Giờ:phút:giây dạng 24 giờ `HH:mm:ss`.
- Dòng phụ, nhỏ hơn:
  - Tuổi chính xác tối thiểu `X tuổi`; nếu dưới 2 tuổi hiện thêm tháng, ví dụ `0 tuổi 3 tháng`.
  - Quý hiện tại `Quý 1–4/YYYY`.
  - Mùa theo bán cầu/vĩ độ của thành phố đang sống.
  - Thành phố đang sống.
  - Múi giờ dạng offset dễ hiểu `GMT+7`, kèm tên IANA trong popover như `Asia/Saigon`.
- Cụm điều khiển:
  - Nút Pause/Play có icon và nhãn truy cập.
  - Nút giảm tốc `−`, nhãn tốc độ hiện tại, nút tăng tốc `+`.
  - Badge trạng thái khi pause: `Tạm dừng`, `Chờ quyết định`, `Tab không hoạt động` hoặc `Đang tua`.
- Không dùng màu làm tín hiệu duy nhất; pause/chạy phải phân biệt bằng icon + chữ.

Mobile:

- Vẫn hiện tối thiểu `DD/MM/YYYY · HH:mm:ss`, tuổi/quý/thành phố rút gọn và nút Pause/tốc độ.
- Không cắt mất giây; nếu thiếu ngang, rút gọn thứ/mùa/múi giờ trước, không rút gọn ngày/giờ.
- Vùng bấm Pause, giảm/tăng tốc và mở popover tối thiểu khoảng 44×44px.
- Header không gây tràn ngang, không che nhân vật quá mức và không đẩy nút Sống tiếp ra ngoài màn hình.
- Khi bàn phím ảo mở, đồng hồ có thể thu gọn nhưng không reset; đóng bàn phím khôi phục layout.

### 2.3. Popover chi tiết đồng hồ

Bấm cụm ngày giờ mở popover/sheet gồm:

- Thời gian game đầy đủ: thứ, ngày, tháng, năm, giờ:phút:giây.
- Tuổi chính xác năm/tháng/ngày, giai đoạn đời, ngày sinh nhật tiếp theo.
- Quý/năm, mùa, thành phố/quốc gia, múi giờ IANA và offset hiện tại.
- Tốc độ hiện tại và quy đổi: ví dụ `1x — 1 giây thật = 2 phút game`.
- Dự kiến thời gian thật để qua 1 ngày/quý game ở tốc độ hiện tại.
- Trạng thái chạy/pause và lý do pause.
- Lịch mốc gần nhất: sinh nhật, lịch hẹn, hạn giấy tờ/visa, chuyến bay, kỳ thi, đánh giá KPI nếu có.
- Giờ thật trên thiết bị ở mục phụ, ghi nhãn rõ và không trộn với giờ game.
- Nút chọn trực tiếp Pause/0.25x/0.5x/1x/2x/4x/16x.
- Tùy chọn: tự pause quyết định quan trọng, hiện giờ thật phụ, tốc độ mặc định khi bắt đầu đời.

### 2.4. Chuyển động và khả năng đọc

- Giây game cập nhật ít nhất mỗi giây thật; ở 1x, mỗi giây thật tăng 2 phút game nên phần giây game có thể nhảy theo bước 120 giây. UI vẫn phải nhích đều mỗi giây thật, không đứng yên nhiều giây rồi nhảy lớn.
- Nếu muốn cảm giác kim giây mượt hơn, nội bộ lưu mili-giây game và hiển thị giây nguyên; không làm tròn tích lũy gây sai tốc độ.
- Dùng font số tabular/monospaced cho giờ để chữ không rung ngang khi số thay đổi.
- Không nhấp nháy toàn bộ header mỗi giây; chỉ số giây/phút thay đổi.
- Tôn trọng `prefers-reduced-motion`: bỏ animation trang trí nhưng vẫn cập nhật số.
- Screen reader không đọc đồng hồ mỗi giây; chỉ thông báo khi đổi ngày, pause/play, đổi tốc độ hoặc tới mốc quan trọng.
- Tooltip nút Pause/Play, giảm/tăng tốc ghi rõ hành động và tốc độ đích.

---

## 3. Mô hình thời gian chuẩn

### 3.1. Nguồn sự thật duy nhất

Lưu thời gian tuyệt đối của đời nhân vật bằng số nguyên mili-giây game hoặc phút game có phần thập phân tích lũy, ví dụ:

```ts
type GameClockState = {
  lifeId: string;
  branchId: string;
  gameTimeMs: number;          // thời gian tuyệt đối trong lịch game
  birthGameTimeMs: number;
  cityId: string;
  countryId: string;
  timezoneId: string;          // IANA, ví dụ Asia/Saigon
  speed: 0 | 0.25 | 0.5 | 1 | 2 | 4 | 16;
  preferredSpeed: 0.25 | 0.5 | 1 | 2 | 4 | 16;
  runState: "running" | "paused_user" | "paused_decision" |
            "paused_hidden" | "paused_modal" | "fast_forward";
  pauseReason?: string;
  lastBoundaryKeys: string[];  // chống kích hoạt trùng ngày/quý/năm
  version: number;
};
```

Quy tắc:

- `gameTimeMs` là nguồn sự thật; chuỗi ngày giờ trên header chỉ là kết quả format.
- Tuổi, quý, mùa, ngày/đêm, lịch NPC, hạn giấy tờ, lịch hẹn, timeline và Life Recap đều suy ra từ cùng `gameTimeMs`.
- Đổi thành phố/múi giờ không đổi `gameTimeMs`; chỉ đổi cách hiển thị giờ địa phương và lịch sinh hoạt địa phương. Nếu bay qua múi giờ, thời gian di chuyển vẫn cộng vào `gameTimeMs`, giờ đến hiển thị theo múi giờ đích.
- Custom tuổi bắt đầu 0–49: ngày sinh/backstory được neo sao cho thời điểm bắt đầu chơi vẫn thuộc lịch game hiện hành; tuổi hiển thị khớp tuổi đã chọn.
- Sơ sinh bắt đầu 0 tuổi: header hiện `0 tuổi` hoặc `0 tuổi 0 tháng`, nghề nghiệp trống, đồng hồ vẫn chạy.
- Không dùng `Date.now()` của thiết bị làm thời gian game; chỉ dùng đồng hồ đơn điệu của trình duyệt để đo khoảng thời gian thật đã trôi giữa các frame/tick.

### 3.2. Tốc độ chuẩn

Định nghĩa:

```text
1x = 1 giây thật = 2 phút game = 120 giây game
gameSecondsPerRealSecond = 120 × speed
```

| Mức | Hệ số | 1 giây thật | 1 phút thật | 1 ngày game | 1 quý game xấp xỉ |
|---|---:|---:|---:|---:|---:|
| Pause | 0x | 0 | 0 | Không trôi | Không trôi |
| Rất chậm | 0.25x | 30 giây game | 30 phút game | 48 phút thật | ~6 ngày thật |
| Chậm | 0.5x | 1 phút game | 1 giờ game | 24 phút thật | ~3 ngày thật |
| Trung bình chậm | 1x | 2 phút game | 2 giờ game | 12 phút thật | ~1,5 ngày thật |
| Nhanh vừa | 2x | 4 phút game | 4 giờ game | 6 phút thật | ~18 giờ thật |
| Nhanh | 4x | 8 phút game | 8 giờ game | 3 phút thật | ~9 giờ thật |
| Rất nhanh | 16x | 32 phút game | 32 giờ game | 45 giây thật | ~2,25 giờ thật |

Mặc định đời mới: **1x**. Người chơi có thể đổi tốc độ mặc định trong Cài đặt; save cũ giữ tốc độ ưa thích đã lưu.

### 3.3. Thuật toán tick không trôi sai số

- Dùng `performance.now()` hoặc đồng hồ đơn điệu tương đương để đo `deltaRealMs` giữa các lần tick.
- Cộng dồn phần lẻ vào accumulator; không làm tròn từng frame thành giây/phút nguyên.
- Công thức:

```text
deltaGameMs = deltaRealMs × 120 × speed
gameTimeMs += deltaGameMs
```

- Giới hạn một bước tick hiển thị để tránh nhảy lớn khi frame bị khựng; phần thời gian thật vượt ngưỡng an toàn khi tab ẩn không được cộng dồn âm thầm.
- UI cập nhật số mỗi frame hoặc tối thiểu 4 lần/giây thật; state mô phỏng nặng chỉ xử lý khi qua ranh giới phút/giờ/ngày/sự kiện.
- Không tạo nhiều interval chồng nhau khi đổi tab, mở modal, reload component hoặc load save; chỉ một clock loop cho đời đang chơi.
- Khi đổi tốc độ, chốt thời gian đã trôi ở tốc độ cũ trước, sau đó áp tốc độ mới từ thời điểm bấm; không hồi tố.
- Khi pause, lưu `preferredSpeed`; khi play, khôi phục đúng tốc độ ưa thích, không tự nhảy lên 1x nếu người chơi đang dùng 0.25x/0.5x.

### 3.4. Ranh giới thời gian và sự kiện

Khi đồng hồ qua ranh giới, hệ thống kích hoạt đúng một lần theo thứ tự:

1. Phút/giờ: lịch NPC, giờ mở cửa, thông báo, lịch hẹn.
2. Ngày: ngủ/thức, ăn uống, sức khỏe, chi phí ngày, tin nhắn, thời tiết.
3. Tuần/tháng: lương/phụ cấp, thuê nhà, hóa đơn, KPI ngắn hạn, bệnh tiến triển.
4. Quý/năm: đánh giá nghề, học tập, thuế, lạm phát, sinh nhật, tuổi, chương đời.
5. Mốc cá nhân: sinh nhật, hạn passport/visa/bằng lái/bảo hiểm, chuyến bay, kỳ thi, lịch khám, ngày cưới/giỗ.

Ở 4x/16x hoặc Sống tiếp:

- Xử lý sự kiện theo thứ tự thời gian, không bỏ qua mốc quan trọng.
- Dừng hoặc giảm tốc trước quyết định quan trọng và hiện lý do.
- Ghi timeline với thời gian game cụ thể của từng mốc, không gán mọi sự kiện vào cuối quý.
- Chống kích hoạt trùng bằng `lastBoundaryKeys`/sequence sau reload, đổi tốc độ và revert.

### 3.5. Mùa, múi giờ và tuổi

- Mùa suy ra từ tháng + bán cầu/vĩ độ thành phố; thành phố nhiệt đới có thể hiện mùa mưa/khô hoặc mùa xuân/hạ/thu/đông theo quy ước game, nhưng phải nhất quán và ghi rõ trong popover.
- Offset múi giờ tính tại thời điểm game hiện tại, gồm DST nếu quốc gia áp dụng; không hard-code offset cố định cho mọi năm.
- Tuổi chính xác tính từ ngày sinh game đến `gameTimeMs`; qua sinh nhật mới tăng tuổi, không tăng tuổi chỉ vì đổi quý.
- Quý tính theo lịch: Q1 tháng 1–3, Q2 tháng 4–6, Q3 tháng 7–9, Q4 tháng 10–12.
- Thứ trong tuần tính từ lịch game, không lấy thứ của thiết bị.

---

## 4. Tự chạy, pause và quyết định quan trọng

### 4.1. Khi bắt đầu game

- Tạo đời mới xong và vào màn hình gameplay: đồng hồ tự chạy ở tốc độ mặc định 1x, trừ khi storylet mở đầu cần quyết định ngay.
- Load save: khôi phục đúng ngày giờ, tuổi, quý, mùa, thành phố/múi giờ, tốc độ ưa thích và trạng thái pause có lý do.
- Nếu save đang ở giữa storylet/modal quan trọng: mở lại đúng trạng thái chờ quyết định và pause; không tự chạy làm hết hạn lựa chọn.
- Nếu save không có quyết định đang chờ: đồng hồ tự chạy lại sau khi load, không bắt người chơi bấm Play mới thấy thời gian trôi.
- Chuyển slot/nhánh: dừng clock loop của đời cũ, nạp clock của đời/nhánh mới, không cộng thời gian của đời cũ sang đời mới.

### 4.2. Tự pause bắt buộc

Tự pause và hiện lý do khi:

- Storylet quyết định/bước ngoặt, câu hỏi-đáp án quan trọng đang chờ chọn.
- Phỏng vấn/casting/test nghề, thi bằng lái/chứng chỉ, phỏng vấn visa.
- Mua bán lớn, vay/cầm cố, ký hợp đồng, kết hôn/ly hôn, nhận con nuôi, thừa kế.
- Xuất cảnh/check-in, casino/mặt tối/tòa án/tù, cấp cứu/bệnh viện chẩn đoán quan trọng.
- Cuộc gọi/tin nhắn khẩn cần trả lời, NPC tỏ tình/cầu hôn/chia tay.
- Mở lưu/revert, Phòng tạo hình, Shopping chi tiết, Profile, timeline hoặc modal dài mà người chơi cần đọc.
- Tab/cửa sổ bị ẩn, thiết bị ngủ, game mất focus dài hoặc trình duyệt đóng băng trang.

Sau khi xử lý xong:

- Khôi phục đúng tốc độ trước khi tự pause.
- Không cộng thời gian thật đã trôi trong lúc pause vào game.
- Nếu nhiều lý do pause chồng nhau, chỉ chạy lại khi mọi lý do đã hết; ví dụ đóng Shopping nhưng storylet vẫn mở thì vẫn pause.
- Người chơi bấm Pause thủ công thì hệ thống không tự play khi đóng modal.

### 4.3. Tab nền, thiết bị ngủ và mất focus

Mặc định an toàn:

- Khi `document.hidden`, cửa sổ blur dài, thiết bị ngủ hoặc trang bị đóng băng: chuyển sang `paused_hidden`, chốt `gameTimeMs` tại thời điểm cuối còn hoạt động.
- Khi quay lại: hiện trạng thái `Đã tạm dừng khi bạn rời game`, giữ nguyên ngày giờ; người chơi bấm Play hoặc game tự chạy lại theo tùy chọn, nhưng **không mô phỏng dồn** toàn bộ thời gian thật đã vắng mặt.
- Không để lịch hẹn, chuyến bay, hạn giấy tờ, bệnh, nợ hoặc quan hệ hết hạn âm thầm vì tab nền.
- Nếu sau này có tùy chọn chạy nền: phải opt-in rõ ràng, giới hạn bước nhảy tối đa, xử lý sự kiện theo thứ tự, dừng ở quyết định quan trọng đầu tiên và hiện tóm tắt thời gian đã trôi.

### 4.4. Sống tiếp và tua nhanh

- Nút **SỐNG TIẾP (+1 Quý)** là tua mô phỏng có kiểm soát, không thay thế đồng hồ realtime header.
- Trong lúc Sống tiếp, header hiện trạng thái `Đang tua tới Quý X/YYYY`, ngày giờ tăng dần hoặc thanh tiến trình; không đứng yên không lý do.
- Sống tiếp dừng ở storylet quyết định, biến cố sinh tử, lịch hẹn quan trọng hoặc mốc người chơi đã đặt nhắc.
- Sau Sống tiếp, header hiện ngày giờ cuối cùng chính xác và tốc độ realtime được khôi phục.
- Hành động tốn thời gian như ngủ, học, làm việc, khám bệnh, du lịch hiện thời lượng dự kiến và giờ kết thúc dự kiến trước khi xác nhận.

---

## 5. Save, reload, revert và nhánh thời gian

### 5.1. Dữ liệu phải lưu

Mỗi save/checkpoint/nhánh lưu tối thiểu:

- `gameTimeMs`, ngày sinh, tuổi suy ra, quý, thành phố/quốc gia/múi giờ.
- `preferredSpeed`, trạng thái chạy/pause và lý do pause.
- Storylet/modal đang chờ nếu có, hàng đợi sự kiện/lịch hẹn chưa xử lý.
- `lastBoundaryKeys`/sequence để không kích hoạt trùng ngày/quý/năm/sinh nhật.
- Seed/RNG và trạng thái sự kiện trì hoãn liên quan thời gian.
- Thời điểm lưu thật ngoài đời chỉ để hiển thị “đã lưu lúc…”, không dùng để cộng thời gian game khi load.

### 5.2. Reload/load

- Reload trang rồi load cùng save: ngày giờ game giữ nguyên tại thời điểm lưu, sai số hiển thị tối đa 1 giây game do làm tròn.
- Không cộng thời gian thật giữa lúc đóng game và mở lại vào đời nhân vật theo mặc định.
- Tốc độ ưa thích giữ nguyên; nếu trước khi đóng đang chạy và không có quyết định chờ, sau load đồng hồ tự chạy lại ở tốc độ đó.
- Nếu trước khi đóng đang pause thủ công, sau load vẫn pause và hiện đúng lý do.
- Load save cũ thiếu trường clock: migration suy ra ngày giờ từ tuổi/quý/ngày lưu gần nhất, ghi rõ trong log kiểm thử; không reset mọi save về 01/01/2026 00:00 nếu đã có tiến trình.

### 5.3. Revert/checkpoint/nhánh

- Revert về checkpoint năm/tuổi: header chuyển ngay về ngày giờ, tuổi, quý, mùa, thành phố/múi giờ của checkpoint.
- Revert tạo nhánh mới; nhánh cũ giữ clock riêng và xem lại được.
- Undo revert khôi phục đúng clock của nhánh trước đó.
- Chuyển qua lại nhánh không cộng thời gian thật đã chơi ở nhánh này sang nhánh kia.
- Sự kiện/lịch hẹn sau điểm revert không rò sang nhánh mới; ký ức/timeline phân biệt theo `branchId`.
- Checkpoint tự động trước quyết định lớn lưu cả trạng thái pause/storylet để quay lại đúng khoảnh khắc.

---

## 6. Đồng bộ với các hệ thống khác

- **Điện thoại kiểu iPhone:** status bar/lock screen hiện cùng giờ game với header; thông báo tin nhắn ghi giờ game, badge/lịch hẹn dùng cùng clock.
- **Lịch/nhắc việc:** sinh nhật, hẹn hò, phỏng vấn, chuyến bay, hạn giấy tờ, khám bệnh đếm ngược theo thời gian game.
- **NPC:** lịch trình ngủ/thức/đi học/đi làm, chủ động nhắn tin và callback kích hoạt theo giờ game, không theo giờ thiết bị.
- **Địa điểm:** giờ mở cửa, ngày/đêm, mùa, thời tiết và NPC tại trường/công ty/công viên/cafe/gym/bệnh viện khớp header.
- **Nghề/KPI:** ca làm, deadline, đánh giá quý/năm và lương kích hoạt đúng ranh giới.
- **Giấy tờ/visa/vé:** ngày cấp/hết hạn, thời gian chờ xét, check-in và khởi hành dùng cùng lịch game.
- **Sức khỏe/tử vong:** bệnh tiến triển, cấp cứu và nguy cơ theo hoàn cảnh tiến triển theo thời gian game; tự pause ở quyết định sinh tử.
- **Shopping/tài sản:** giao hàng, bảo hành, trả góp, khấu hao và khuyến mãi theo ngày game.
- **Timeline/Life Recap:** mốc ghi ngày giờ game chính xác; snapshot không ghi giờ thật ngoài đời thay cho giờ game.

---

## 7. Acceptance tests đo thời gian

Quy ước đo:

- Dùng fake clock/đồng hồ đơn điệu kiểm soát được trong test tự động; không dựa vào chờ thật dài cho mọi mức tốc độ.
- Sai số cho phép do frame/làm tròn: tối đa **±2 giây game** cho test ngắn, hoặc **±0,5%** tổng thời gian game kỳ vọng cho test dài, lấy mức lớn hơn.
- Mọi test ghi: thời gian game bắt đầu, tốc độ, thời gian thật mô phỏng, thời gian game kỳ vọng, thời gian game thực tế, trạng thái pause và screenshot header nếu là test UI.

### 7.1. Hiển thị và tự chạy

- **RTC-01 — Header luôn hiện desktop:** vào gameplay ở 1440×900, không mở Option/cuộn trang vẫn thấy thứ, `DD/MM/YYYY`, `HH:mm:ss`, tuổi, quý, mùa, thành phố, múi giờ và nút Pause/tốc độ.
- **RTC-02 — Header luôn hiện mobile:** ở 390×844, vẫn thấy tối thiểu ngày, giờ:phút:giây, tuổi/quý/thành phố rút gọn, Pause và tốc độ; không tràn ngang, không mất giây.
- **RTC-03 — Tự chạy khi bắt đầu đời:** tạo đời mới, không bấm Play/Sống tiếp; sau 5 giây thật ở 1x, giờ game tăng khoảng 10 phút game và header đã nhích ít nhất 5 lần.
- **RTC-04 — Không giấu trong Option:** đóng mọi drawer/modal, chuyển qua Cuộc sống/Khám phá/Quan hệ/Sự nghiệp/Shopping; đồng hồ vẫn ở header và không reset.
- **RTC-05 — Đúng thứ/ngày:** đời bắt đầu 01/01/2026 tại TP.HCM hiển thị **Thứ Năm, 01/01/2026**, không lấy thứ/ngày của thiết bị.
- **RTC-06 — Phân biệt giờ thật:** mở popover đồng hồ, giờ game và “Giờ thật trên thiết bị” là hai mục riêng, nhãn rõ; đổi giờ thiết bị trong test không làm giờ game nhảy.
- **RTC-07 — Tuổi/quý/mùa/thành phố:** custom 25 tuổi tại TP.HCM quý 1 hiển thị 25 tuổi, Quý 1, mùa và TP.HCM/GMT+7 khớp dữ liệu đời.
- **RTC-08 — Sơ sinh:** bắt đầu 0 tuổi hiển thị 0 tuổi/tháng, nghề trống, đồng hồ tự chạy và tuổi tăng đúng theo ngày sinh.

### 7.2. Tốc độ

- **RTC-09 — Pause:** đang chạy 1x, bấm Pause; chờ mô phỏng 10 giây thật, `gameTimeMs` không đổi và badge hiện `Tạm dừng`.
- **RTC-10 — 0.25x:** chạy mô phỏng 60 giây thật, thời gian game tăng 30 phút game trong sai số cho phép.
- **RTC-11 — 0.5x:** chạy mô phỏng 60 giây thật, thời gian game tăng 1 giờ game.
- **RTC-12 — 1x mặc định:** đời mới mặc định 1x; chạy mô phỏng 60 giây thật, thời gian game tăng 2 giờ game.
- **RTC-13 — 2x:** chạy mô phỏng 60 giây thật, thời gian game tăng 4 giờ game.
- **RTC-14 — 4x:** chạy mô phỏng 60 giây thật, thời gian game tăng 8 giờ game.
- **RTC-15 — 16x:** chạy mô phỏng 60 giây thật, thời gian game tăng 32 giờ game, qua ranh giới ngày đúng một lần.
- **RTC-16 — Giảm/tăng nấc:** nút `−/+` đi đúng dãy 0.25 → 0.5 → 1 → 2 → 4 → 16 và ngược lại; không vượt ngoài dãy.
- **RTC-17 — Đổi tốc độ không hồi tố:** chạy 1x trong 30 giây thật rồi đổi 4x trong 30 giây thật; tổng tăng bằng 1 giờ + 4 giờ = 5 giờ game, không tính lại 30 giây đầu theo 4x.
- **RTC-18 — Khôi phục tốc độ ưa thích:** đặt 0.5x, Pause rồi Play; đồng hồ chạy lại 0.5x, không tự về 1x.
- **RTC-19 — Không nhân đôi loop:** đổi tab/modal/tốc độ nhiều lần rồi đo 60 giây thật ở 1x; chỉ tăng 2 giờ game, không tăng gấp đôi do nhiều interval.
- **RTC-20 — Frame khựng ngắn:** mô phỏng frame khựng 250ms khi tab vẫn active; accumulator cộng đúng phần thời gian thật trong ngưỡng an toàn, không mất hoặc nhân đôi thời gian.

### 7.3. Tự pause và quyết định

- **RTC-21 — Storylet tự pause:** storylet quyết định mở khi đang chạy 4x; đồng hồ dừng, hiện `Chờ quyết định`, chờ mô phỏng 60 giây thật không tăng thời gian game.
- **RTC-22 — Khôi phục sau storylet:** chọn xong storylet ở RTC-21; đồng hồ chạy lại đúng 4x nếu đó là tốc độ trước pause.
- **RTC-23 — Pause thủ công không tự play:** người chơi Pause, mở/đóng Shopping hoặc Profile; đồng hồ vẫn pause đến khi người chơi bấm Play.
- **RTC-24 — Nhiều lý do pause:** mở Shopping chi tiết trong lúc storylet đang chờ; đóng Shopping vẫn pause vì storylet chưa xử lý.
- **RTC-25 — Phỏng vấn/thi/visa:** phỏng vấn việc, thi bằng lái và phỏng vấn visa đều tự pause hoặc chạy theo lượt câu hỏi có kiểm soát, không hết hạn vì đồng hồ nền.
- **RTC-26 — Quyết định sinh tử/tài chính:** cấp cứu, vay lớn, kết hôn/ly hôn, xuất cảnh, casino/mặt tối xác nhận đều tự pause và hiện lý do.
- **RTC-27 — Tắt tự pause tùy chọn:** nếu người chơi tắt tự pause cho modal thường, storylet bước ngoặt/sinh tử vẫn pause; cài đặt không phá an toàn quyết định quan trọng.

### 7.4. Tab nền, reload, save và revert

- **RTC-28 — Tab ẩn không nhảy dồn:** đang chạy 1x, ẩn tab mô phỏng 10 phút thật rồi quay lại; mặc định giờ game giữ tại thời điểm ẩn, hiện `Đã tạm dừng khi bạn rời game`.
- **RTC-29 — Thiết bị ngủ:** mô phỏng khoảng trống đồng hồ đơn điệu dài khi trang bị đóng băng; không cộng dồn toàn bộ khoảng trống vào game.
- **RTC-30 — Reload giữ giờ:** lưu tại 15/06/2026 14:30:00 game, reload/load lại; header hiện đúng thời điểm đó trong sai số 1 giây game.
- **RTC-31 — Reload giữ tốc độ:** đặt 0.5x, reload/load save không có quyết định chờ; đồng hồ tự chạy lại 0.5x.
- **RTC-32 — Reload giữ pause:** Pause thủ công rồi reload; sau load vẫn pause đúng lý do, không tự chạy.
- **RTC-33 — Reload giữa storylet:** đóng/reload khi storylet đang chờ; mở lại đúng storylet, đồng hồ pause, lựa chọn không hết hạn.
- **RTC-34 — Không cộng thời gian offline:** đóng game mô phỏng 1 ngày thật rồi mở lại; mặc định giờ game không tăng 1 ngày thật quy đổi.
- **RTC-35 — Revert đúng clock:** chơi tới 2030, revert checkpoint 2028; header, tuổi, quý, mùa, thành phố/múi giờ chuyển về checkpoint 2028.
- **RTC-36 — Nhánh độc lập:** chơi tiếp nhánh mới 1 giờ thật mô phỏng, chuyển về nhánh cũ; clock nhánh cũ không bị cộng thời gian của nhánh mới.
- **RTC-37 — Undo revert:** undo revert khôi phục đúng ngày giờ/tốc độ/trạng thái pause của nhánh trước.
- **RTC-38 — Migration save cũ:** load save thiếu trường clock nhưng có tuổi/quý/tiến trình; game suy ra thời gian hợp lý, không reset toàn bộ về 01/01/2026 00:00 và ghi log migration.

### 7.5. Ranh giới, múi giờ và đồng bộ hệ thống

- **RTC-39 — Qua nửa đêm:** bắt đầu 23:59:00 game ở 1x, chạy mô phỏng 1 giây thật; header qua ngày mới, thứ/ngày cập nhật, sự kiện ngày kích hoạt đúng một lần.
- **RTC-40 — Qua quý/năm:** tua qua 31/12 sang 01/01 năm sau; quý chuyển Q4 → Q1, năm tăng, đánh giá năm/sinh nhật không kích hoạt trùng sau reload.
- **RTC-41 — Sinh nhật tăng tuổi:** đặt đồng hồ trước sinh nhật 1 phút game; qua sinh nhật tuổi tăng đúng 1, trước đó không tăng sớm theo quý.
- **RTC-42 — Đổi múi giờ:** bay TP.HCM → Tokyo, thời gian di chuyển cộng vào clock tuyệt đối, header đổi thành phố/múi giờ đích, timeline giữ giờ địa phương nơi xảy ra.
- **RTC-43 — DST:** thành phố có DST qua mốc đổi giờ; offset hiển thị thay đổi đúng, không mất/nhân đôi sự kiện lịch hẹn.
- **RTC-44 — Mùa bán cầu:** cùng tháng, thành phố Bắc bán cầu và Nam bán cầu hiển thị mùa đối ngược hoặc quy ước nhiệt đới nhất quán, không hard-code một mùa cho toàn cầu.
- **RTC-45 — Điện thoại đồng bộ:** giờ status bar/lock screen điện thoại bằng giờ header trong sai số 1 giây game; thông báo tin nhắn ghi cùng ngày giờ game.
- **RTC-46 — Địa điểm/NPC đồng bộ:** 08:00 game trường/công ty mở và NPC đi học/đi làm; 23:00 game địa điểm đóng hoặc NPC ngủ theo lịch, khớp header.
- **RTC-47 — Lịch hẹn/hạn giấy tờ:** đặt lịch hẹn/hạn visa sau 2 giờ game; ở 1x sau mô phỏng 60 giây thật, nhắc việc kích hoạt đúng mốc, không sớm/muộn quá sai số.
- **RTC-48 — Sống tiếp dừng quyết định:** bấm Sống tiếp +1 Quý, header hiện trạng thái tua và ngày giờ tiến triển; gặp storylet quyết định thì dừng đúng thời điểm storylet, không nhảy thẳng cuối quý.
- **RTC-49 — Timeline khớp header:** thực hiện hành động tại giờ hiển thị trên header; mốc timeline/Life Recap ghi cùng ngày giờ game trong sai số 1 giây.
- **RTC-50 — Accessibility:** screen reader không đọc mỗi giây; thông báo khi Pause/Play, đổi tốc độ, qua ngày hoặc tới mốc quan trọng; nút có nhãn truy cập rõ.

---

## 8. Thứ tự sửa cho builder

### P0 — sửa ngay để người chơi thấy đồng hồ

1. Đưa cụm đồng hồ lên header cố định desktop/mobile, hiện ngày + giờ:phút:giây + tuổi/quý/thành phố.
2. Tự chạy 1x khi vào gameplay, cập nhật UI mỗi giây thật.
3. Thêm Pause/Play, giảm/tăng tốc, nhãn tốc độ và badge lý do pause.
4. Đảm bảo không bị che/bóp chữ/tràn ngang ở desktop và mobile.

### P1 — đúng mô hình và an toàn

1. Một `GameClockState` duy nhất, accumulator không trôi sai số, chống nhiều loop.
2. Tự pause quyết định quan trọng, tab ẩn/thiết bị ngủ không nhảy dồn.
3. Lưu/reload/revert/nhánh giữ đúng clock, tốc độ và trạng thái pause.
4. Đồng bộ điện thoại, lịch, NPC, địa điểm, giấy tờ, nghề, timeline.

### P2 — polish

1. Popover chi tiết, giờ thật phụ, mốc gần nhất, dự kiến qua ngày/quý.
2. Phím tắt, reduced motion, screen reader, toast đổi tốc độ.
3. Tùy chọn tốc độ mặc định, tự pause, hiện giờ thật phụ.

## 9. Báo cáo builder phải nộp

Builder không được chỉ báo “đã thêm đồng hồ”. Báo cáo nghiệm thu phải gồm:

- Screenshot header desktop và mobile khi đang chạy, khi pause và khi storylet chờ quyết định.
- Số đo RTC-03, RTC-09 đến RTC-15: thời gian thật mô phỏng, thời gian game kỳ vọng/thực tế và sai số.
- Bằng chứng reload giữ giờ/tốc độ/pause, tab ẩn không nhảy dồn, revert đúng clock.
- Xác nhận đồng hồ tự chạy khi bắt đầu đời/load save không có quyết định chờ.
- Xác nhận giờ header, điện thoại, timeline và lịch hẹn đồng bộ.
- Danh sách test chưa đạt và lý do, không tuyên bố realtime hoàn thành nếu người chơi vẫn phải mở Option mới thấy đồng hồ.
