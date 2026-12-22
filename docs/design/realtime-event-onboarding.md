# Một Đời · Lifeline — Realtime Event-Driven & Onboarding 10 phút đầu

> Trạng thái: đặc tả triển khai. Không sửa artifact trong tài liệu này.
> Chuẩn mới này **thay chuẩn tốc độ cũ** `1x = 1 giây thật = 1,5 phút game` (một ngày ≈ 16 phút thật).
> Vẫn giữ: đồng hồ game bắt đầu 01/01/2026 theo múi giờ nơi sống; header gọn ẩn giây, nhấn mới mở chi tiết; save cá nhân IndexedDB/local + export/import; điểm cộng ít theo ngữ cảnh; quota quan hệ 10 random + 20 app/ngày game; 18+ chỉ người lớn đồng thuận, fade-to-black.

## 1. Vấn đề cần giải quyết

1. Đồng hồ realtime trôi liên tục nhưng không có gì xảy ra là **thời gian chết**: người chơi nhìn giờ chạy, không ra quyết định, không thấy đời sống đổi.
2. Nhịp cũ quá chậm với người mới: một ngày game 16 phút thật, event thưa, dễ cảm giác game nhàm trước khi chạm được hệ hay (NPC ký ức, nghề, tiền, quan hệ, callback).
3. Tăng tốc đơn thuần chưa đủ: chạy nhanh qua khoảng trống chỉ làm trống nhanh hơn. Cần đổi mô hình từ **“chờ thời gian trôi”** sang **“thời gian nhảy tới khoảnh khắc có chuyện”**.

Nguyên tắc chốt:

> **Không có cú nhảy thời gian nào trống.** Mỗi lần nhảy tới một mốc, phải có ít nhất một event xảy đến: quyết định, tương tác NPC, hệ quả, lịch hẹn, biến động đời sống, hoặc một “khoảng lặng có nội dung” ngắn. Nếu hệ không tìm được event xứng đáng, nó không được nhảy xa; nó rút ngắn cú nhảy và sinh micro-beat khớp trạng thái.

## 2. Tốc độ mới

### 2.1. Bảng tốc độ

| Chế độ | Nhãn UI | Quy đổi | Một ngày game | Dùng khi |
|---|---|---:|---:|---|
| Pause | ⏸ | 0 | — | Đọc, quyết định, mở modal quan trọng |
| Chậm | 0,5x | 1 giây thật = 1,5 phút game | ≈16 phút thật | Ngắm cảnh, scene thân mật/đời thường muốn chậm |
| **Mặc định** | **1x** | **1 giây thật = 3 phút game** | **≈8 phút thật** | Nhịp chuẩn mới |
| Nhanh | 2x | 1 giây thật = 6 phút game | ≈4 phút thật | Qua buổi học/ca làm quen thuộc |
| Rất nhanh | 4x | 1 giây thật = 12 phút game | ≈2 phút thật | Qua nhiều ngày routine |
| Tua | 8x | 1 giây thật = 24 phút game | ≈1 phút thật | Qua tuần ổn định |
| Tua mạnh | 16x | 1 giây thật = 48 phút game | ≈30 giây thật | Qua tháng/quý khi không có lịch quan trọng |

- Đời mới mặc định **1x mới**. Save cũ: giữ tốc độ ưa thích đã lưu nhưng quy đổi theo bảng mới; lần đầu mở save cũ hiện toast một lần: “Nhịp thời gian đã nhanh hơn. Bạn có thể chỉnh trong Cài đặt.” Không tự ép người chơi cũ đổi thói quen nếu họ đã chọn 0,5x.
- Đổi tốc độ không hồi tố. Pause/Play khôi phục đúng tốc độ ưa thích.
- Tab ẩn/modal quyết định quan trọng: tự pause, không nhảy dồn khi quay lại.
- Tốc độ cao **không** được bỏ qua event quan trọng: scheduler luôn dừng ở event kế tiếp thuộc nhóm bắt buộc (mục 4.3), bất kể 8x/16x.

### 2.2. Vì sao 3 phút/giây là điểm cân bằng

- Gấp đôi nhịp cũ: buổi sáng 06:00–12:00 qua trong 2 phút thật thay vì 4 phút; người chơi thấy ngày “sống” rõ.
- Vẫn đủ chậm để đọc toast, thấy NPC nhắn, đổi ý bấm Pause; không biến game thành tua số.
- Kết hợp Next Event (mục 3), phần lớn thời gian chết bị cắt bằng nhảy mốc, nên không cần tăng mặc định lên mức gây choáng.

## 3. Mô hình event-driven: Next Event là nút chính

### 3.1. Ba cách thời gian tiến

1. **Trôi ambient (ngắn):** đồng hồ chạy ở tốc độ đã chọn trong lúc người chơi đang ở scene/hub. Ambient chỉ nên kéo dài tới event kế tiếp; UI luôn cho thấy sắp có chuyện gì (mục 3.3).
2. **Nhảy tới event — nút `▶ Sự kiện tiếp theo`:** nút CTA chính, luôn thấy ở dock/header gameplay (không bị menu che). Bấm là thời gian nhảy thẳng tới mốc event kế tiếp, chạy montage chuyển cảnh 0,8–1,5 giây (sáng→trưa→tối, lịch lật, điện thoại rung…) rồi mở event.
3. **Nhảy theo mốc quen thuộc:** `+30 phút`, `Tối nay`, `Sáng mai`, `Cuối tuần`, `Tuần sau`, `Tháng sau` trong popover đồng hồ/Day Planner. Mọi mốc này đều đi qua scheduler: nếu có event bắt buộc nằm giữa, dừng ở event đó trước, không nhảy xuyên qua.

### 3.2. Bảo đảm “nhảy là có chuyện”

Mỗi cú nhảy phải kết thúc bằng một trong các payload sau, xếp theo ưu tiên:

| Hạng | Payload | Ví dụ |
|---|---|---|
| A | Quyết định bước ngoặt | Nhận việc hay học tiếp; tha thứ hay cắt đứt; vay tiền chữa bệnh |
| B | Tương tác NPC nhiều lượt | Mẹ gọi điện; bạn cùng lớp rủ đi chơi; đồng nghiệp nhờ ca |
| C | Hệ quả/callback | Lựa chọn tuần trước quay lại; NPC nhớ lời hứa; hóa đơn đến hạn |
| D | Lịch hẹn/thủ tục | Phỏng vấn, khám thai, thi bằng lái, chuyến bay, hạn visa |
| E | Biến động đời sống | Giá thuê tăng, công ty cắt ca, thời tiết xấu, hàng xóm mới |
| F | Micro-beat đời thường | Bữa cơm gia đình, tin nhắn ngắn, khoảnh khắc ở công viên |
| G | Khoảng lặng có nội dung | Tóm tắt 2–3 dòng + một chi tiết bản sắc tích lũy; **tối đa 1 lần liên tiếp** |

Luật cứng:

- Không hai payload G liên tiếp. Sau khoảng lặng, cú nhảy kế tiếp bắt buộc A–F.
- Nhảy `Tuần sau/Tháng sau` phải kèm **tóm tắt montage**: tiền/sức khỏe/quan hệ đổi gì, NPC nào đã làm gì, callback nào đang chờ; và vẫn dừng sớm nếu có A/C/D ở giữa.
- Nếu trạng thái quá “phẳng” (không lịch, không NPC, không mục tiêu), Director phải gieo hạt: một NPC mới, một cơ hội nhỏ, một vấn đề nhẹ — không để người chơi tự bơi trong trống rỗng.

### 3.3. UI báo trước, không spoil

- Dưới header/dock hiện **dải mốc sắp tới**: 3 chấm mốc với icon + khoảng cách (“2 giờ nữa · tin nhắn”, “Tối nay · gia đình”, “Mai · công việc”). Chỉ lộ loại và độ quan trọng (màu chấm), không lộ nội dung/kết quả.
- Nút Next Event đổi nhãn theo ngữ cảnh: `▶ Tới tối nay`, `▶ Nghe máy` khi có cuộc gọi chờ, `▶ Vào ca`, `▶ Ngày mai`. Nhãn cụ thể hấp dẫn hơn “Sống tiếp” chung chung.
- Phím tắt desktop: `Space` = Pause/Play khi không focus input; `N` = Next Event. Mobile: CTA dính đáy, cao ≥48px, không bị dock che.
- Sau cú nhảy, toast tóm tắt tối đa 3 thay đổi chính + lý do, đúng chuẩn điểm cộng ít.

### 3.4. Mật độ event mục tiêu

| Giai đoạn | Beat có nghĩa | Quyết định lớn | Khoảng chết tối đa |
|---|---:|---:|---:|
| Onboarding 10 phút đầu | mỗi 20–45 giây thật | mỗi 2–3 phút | 45 giây |
| Chơi thường | mỗi 45–90 giây thật | mỗi 3–6 phút | 90 giây |
| Routine ổn định (tua) | mỗi cú nhảy 1 payload | theo lịch/callback | không áp dụng, nhưng không nhảy trống |

“Beat có nghĩa” = người chơi phải chọn, trả lời, hoặc nhận thông tin đổi kế hoạch. Toast trang trí không tính.

## 4. Event Scheduler / Story Director

### 4.1. Hàng đợi ưu tiên

Mọi nguồn event đăng ký vào một hàng đợi duy nhất theo thời gian game:

```ts
type ScheduledEvent = {
  id: string;                 // ổn định theo save + seed
  saveId: string; branchId: string;
  atGameTime: number;         // mốc kích hoạt
  kind: 'decision'|'npc'|'callback'|'appointment'|'world'|'micro'|'quiet';
  priority: number;           // tính ở 4.2
  mustStop: boolean;          // tua/nhảy không được xuyên qua
  source: 'storylet'|'npc-life'|'career'|'family'|'economy'|'health'|'travel'|'system'|'onboarding';
  payloadRef: string;         // storylet/scene id
  context: Record<string, unknown>; // npcId, địa điểm, lựa chọn gốc của callback...
  expiresAt?: number;         // quá hạn thì thành hệ quả lỡ hẹn, không biến mất lặng lẽ
  idempotencyKey: string;     // chống kích hoạt hai lần khi reload/hai tab
};
```

### 4.2. Chấm ưu tiên

`priority = độ khẩn cấp thời gian + hệ quả + callback đang chờ + độ mới lạ − lặp gần đây − quá tải cùng loại`

- Callback từ lựa chọn của người chơi luôn nặng hơn event random cùng hạng.
- Event cùng NPC/cùng loại vừa diễn ra bị trừ điểm mạnh (chống lặp, nối với Scene Director ở gameplay-upgrade-85).
- Event hết hạn không xóa: chuyển thành hệ quả (lỡ phỏng vấn, NPC giận vì bị cho leo cây, phí trễ hạn) và đăng ký lại ở mốc gần nhất.

### 4.3. Nhóm mustStop (không tua xuyên qua)

Sinh nở, tử vong/nguy kịch, cưới/ly hôn, nhận/mất việc, phỏng vấn vòng cuối, thi cử quyết định, chuyến bay/du thuyền khởi hành, hạn visa/giấy tờ, đáo hạn nợ lớn, NPC thân thiết khủng hoảng, quyết định 18+ cần đồng thuận rõ. Tua 16x hay nhảy tháng đều dừng ở mustStop đầu tiên.

### 4.4. Thuật toán Next Event

```text
1. Lấy event sớm nhất có priority đủ ngưỡng hoặc mustStop.
2. Nếu event cách > ngưỡng trống của giai đoạn hiện tại:
   sinh micro-beat/callback nhẹ khớp trạng thái ở mốc trung gian.
3. Nhảy thời gian tới mốc đó; áp dụng qua ledger mọi thay đổi nền
   (lương, hóa đơn, quota/cooldown theo ngày đã qua, NPC tự sống).
4. Chạy montage ngắn; mở event; tự pause nếu cần quyết định.
5. Ghi outcome + idempotencyKey; đăng ký callback/hệ quả tương lai.
```

- Mọi thay đổi nền trong lúc nhảy đi qua **ledger thống nhất** (thời gian/năng lượng/điểm/tiền/quota/cooldown/KPI/thân mật), không cộng trừ lén ngoài ledger.
- Seed deterministic theo `saveSeed + branchId + eventId`: reload không reroll kết quả, không đổi event đã chốt.

## 5. Onboarding 10 phút đầu: hấp dẫn ngay, học bằng chơi

### 5.1. Nguyên tắc

- **Không tường chữ hướng dẫn.** Mỗi cơ chế được dạy bằng một việc thật trong đời nhân vật, tối đa 1 dòng gợi ý tại chỗ.
- **30 giây đầu phải có hook:** một khuôn mặt NPC, một lựa chọn, hoặc một tin nhắn — không bắt đầu bằng menu trống.
- **Ba mục tiêu ngắn** luôn hiện gọn (ví dụ: “Ăn sáng cùng nhà · Trả lời tin nhắn · Chọn việc hôm nay”), xong một mục là tick + mở mục kế, tạo cảm giác tiến bộ.
- Cho **Bỏ qua hướng dẫn** bất cứ lúc nào; bỏ qua chỉ tắt gợi ý, không bỏ nội dung đời sống.
- Onboarding tính từ lúc vào đời sống (sau tạo nhân vật). Tạo nhân vật giữ layout cân bằng 2D riêng, không tính vào 10 phút này.

### 5.2. Kịch bản theo phút (nhánh người lớn 18–49, mặc định trình diễn)

| Phút thật | Beat | Cơ chế được dạy ngầm |
|---:|---|---|
| 0:00–0:30 | Mở mắt buổi sáng 01/01/2026, điện thoại rung: tin nhắn đầu tiên từ người thân/bạn theo backstory | Điện thoại, NPC có đời sống |
| 0:30–1:30 | Chọn cách trả lời (ấm áp/hài hước/bận rộn) → NPC phản ứng theo tính cách, hẹn một việc tối nay | Đối thoại nhiều lượt, ký ức NPC, lịch hẹn |
| 1:30–2:30 | Day Planner hiện 3 ưu tiên hôm nay; người chơi chọn 1 việc chính | Mục tiêu ngày, đánh đổi thời gian |
| 2:30–4:00 | Next Event nhảy tới việc đã chọn: scene ngắn có lựa chọn + hệ quả nhỏ thấy ngay | Nhảy mốc có event, điểm cộng ít + lý do |
| 4:00–5:30 | Biến động tiền/tài nguyên đầu tiên khớp tầng lớp (hóa đơn, cơ hội việc nhỏ, lời mời) | Kinh tế sát thực tế, không farm |
| 5:30–7:00 | Gặp NPC mới ở địa điểm thật (cafe/công ty/trường/công viên) hoặc qua app trong quota | Khám phá, quan hệ, quota ngày |
| 7:00–8:30 | Callback: tin nhắn sáng quay lại thành lựa chọn tối nay đã hẹn; giữ lời hay đổi kế hoạch | Callback có hệ quả, uy tín |
| 8:30–9:30 | Tóm tắt ngày: 3 thay đổi chính, một điều NPC nhớ về bạn, một hạt giống ngày mai | Timeline/Life Recap, bản sắc tích lũy |
| 9:30–10:00 | Cliffhanger nhẹ + mục tiêu ngày mai; mở khóa dần các hub còn lại | Lý do quay lại phiên sau |

### 5.3. Nhánh theo tuổi bắt đầu

- **Sơ sinh 0 tuổi:** hook là vòng tay cha mẹ/người giám hộ, tiếng động nhà, lựa chọn của người chăm sóc ảnh hưởng môi trường; beat ngắn, ấm, tua nhanh qua tháng đầu bằng montage + mốc phát triển. Không giấy tờ cá nhân, không nghề, không 18+.
- **Trẻ em/thiếu niên:** gia đình + trường học + bạn bè; lựa chọn học/chơi/giúp nhà; NPC bạn cùng lớp nhớ chuyện.
- **18–49:** kịch bản 5.2, điều chỉnh theo nghề/tầng lớp/nơi sống đã random hoặc custom.
- Mọi nhánh đều có: 1 NPC neo cảm xúc, 1 lựa chọn đánh đổi, 1 callback trong 10 phút, 1 tóm tắt ngày.

### 5.4. Mở khóa dần (progressive disclosure)

- Phút 0–3: chỉ Cuộc sống + Điện thoại + Next Event nổi bật; hub khác hiện mờ kèm điều kiện mở (“Mở sau ngày đầu tiên”).
- Phút 3–7: mở Khám phá/Quan hệ khi beat liên quan xuất hiện.
- Sau tóm tắt ngày đầu: mở Nghề/Shopping/Thêm đầy đủ. Người chơi cũ/save cũ không bị khóa lại.

### 5.5. Chống nhàm trong onboarding

- Không beat nào chỉ là “bấm Tiếp tục”. Mỗi beat có chọn/trả lời/đi đâu/làm gì.
- Tên NPC, địa điểm, tin nhắn sinh theo nơi sống/tầng lớp/backstory, không dùng kịch bản mẫu chung cho mọi đời.
- Nếu người chơi im lặng >45 giây thật ở onboarding: NPC ping nhẹ hoặc gợi ý Next Event sáng lên; tối đa 2 lần, không spam popup.
- Đo lường: tỉ lệ qua được phút 2/phút 5/phút 10, số beat hoàn thành, điểm bỏ dở. Mục tiêu nội bộ: ≥80% người thử qua phút 5 trong test nội bộ.

## 6. Chống spam / farm khi thời gian nhảy nhanh

Tăng tốc + Next Event tạo nguy cơ farm mới; các luật sau là bắt buộc:

1. **Phần thưởng gắn với thời gian game và hệ quả, không gắn số lần bấm.** Bấm Next Event liên tục chỉ tiến thời gian; quota/cooldown/điểm/tiền tính theo ngày game đã qua, đúng ledger.
2. **Quota ngày không reset bằng nhảy:** nhảy qua nửa đêm mới sang quota ngày mới; nhảy trong cùng ngày không hồi lượt random/app, năng lượng xã hội hay lượt hành động sâu.
3. **Giảm dần khi lặp:** cùng loại micro-beat/NPC/việc kiếm tiền lặp lại giảm hiệu quả 100% → 65% → 40% → 25% → 10–15% như chuẩn điểm hiện hành; Director đồng thời hạ ưu tiên event lặp.
4. **Trần ngày/tuần giữ nguyên** cho điểm, tiền nhanh, thân mật; phần bị cắt ghi rõ trong ledger và UI giải thích ngắn (“Hôm nay bạn đã làm việc này nhiều lần”).
5. **Idempotency:** mỗi event/outcome có `idempotencyKey`; reload, hai tab, bấm đúp Next Event không nhân đôi tiền/điểm/quota/giao dịch. Tab cũ ghi với `stateVersion` cũ bị từ chối/hợp nhất bằng ledger replay.
6. **Không reroll:** seed deterministic; reload trước khi chọn không đổi NPC/kết quả đã sinh; revert tạo nhánh mới, không sửa nhánh cũ.
7. **Nhảy xa có giá:** qua tuần/tháng vẫn trừ chi phí sống, hóa đơn, lãi, KPI, sức khỏe, quan hệ nguội dần; lỡ hẹn thành hệ quả. Tua không phải nút giàu.
8. **Chống spam thông báo:** tối đa 1 banner nổi tại một thời điểm; tin NPC gom vào Notification Center; ping nhắc onboarding tối đa 2 lần/phiên đầu.
9. **18+ không farm:** thân mật vẫn qua đồng thuận theo phạm vi, cooldown, năng lượng xã hội; Next Event không tự kích hoạt cảnh thân mật, không bỏ qua tuổi/đồng thuận/ranh giới/aftercare.

## 7. UI/UX chi tiết

- Header gọn: icon buổi/thời tiết + `giờ:phút` + ngày ngắn; popover mới có giây, tốc độ, mốc nhảy. Không nhấp nháy gây choáng khi tua.
- Dock gameplay: `▶ Sự kiện tiếp theo` là CTA chính; Pause và tốc độ là phụ; menu chính tối đa 5–6 mục + Thêm/Option như chuẩn hiện hành.
- Montage nhảy mốc: 0,8–1,5 giây, có nút Bỏ qua montage; tôn trọng reduced-motion (chuyển cảnh mờ đơn giản).
- Event card: ảnh/scene 2D painted đúng bối cảnh, NPC có mặt nhất quán, lựa chọn là hành động cụ thể (không A/B/C khô), hiện tối đa 3 thay đổi chính sau khi chọn.
- Mobile 360/390/430px: CTA Next Event dính đáy trên dock, dải mốc sắp tới cuộn ngang gọn, không tràn ngang, không che lựa chọn.
- Màn hình chính khi chưa có save vẫn không hiện nhân vật mặc định.

## 8. Kế hoạch triển khai

1. **Đợt 1 — Đồng hồ + Next Event:** bảng tốc độ mới, hàng đợi scheduler tối thiểu, nút Next Event, mustStop, montage, dải mốc sắp tới.
2. **Đợt 2 — Director chống trống/lặp:** micro-beat khớp trạng thái, khoảng lặng có nội dung, ưu tiên callback, chống lặp NPC/loại event.
3. **Đợt 3 — Onboarding:** kịch bản 10 phút theo 3 nhánh tuổi, 3 mục tiêu, mở khóa dần, đo điểm bỏ dở nội bộ.
4. **Đợt 4 — Cân bằng/chống farm:** mô phỏng nhảy nhanh dài hạn 4 độ khó × tầng lớp, kiểm tra trần điểm/tiền/quota, hai tab/reload/revert.

## 9. Acceptance tests

### Tốc độ & đồng hồ — RTE-01..10

- **RTE-01:** Đời mới mặc định 1x = 1 giây thật = 3 phút game; 60 giây thật tăng 3 giờ game.
- **RTE-02:** 0,5x/2x/4x/8x/16x quy đổi đúng bảng 2.1, đổi tốc độ không hồi tố.
- **RTE-03:** Pause/Play khôi phục tốc độ ưa thích; modal quyết định và tab ẩn tự pause, không nhảy dồn.
- **RTE-04:** Save cũ giữ tốc độ ưa thích, hiện toast đổi nhịp một lần duy nhất.
- **RTE-05:** Header gọn ẩn giây; popover hiện giây/tốc độ/mốc nhảy; không nhấp nháy khi tua 16x.
- **RTE-06:** Không nhân đôi loop khi đổi tab/modal/tốc độ nhiều lần.
- **RTE-07:** Qua nửa đêm kích hoạt sự kiện ngày đúng một lần, quota sang ngày mới đúng một lần.
- **RTE-08:** Tua 16x dừng ở mustStop đầu tiên, không xuyên qua sinh nở/phỏng vấn/chuyến bay/hạn visa.
- **RTE-09:** Nhảy `Tháng sau` dừng sớm ở mustStop/callback quan trọng ở giữa và hiện tóm tắt montage.
- **RTE-10:** Reduced-motion tắt montage chuyển động, vẫn tới đúng event.

### Next Event & chống trống — RTE-11..25

- **RTE-11:** 100 cú Next Event liên tiếp trong save mẫu: 100% kết thúc bằng payload A–G, 0 cú nhảy trống.
- **RTE-12:** Không hai khoảng lặng G liên tiếp trong 100 cú nhảy.
- **RTE-13:** Nhãn Next Event đổi theo ngữ cảnh (tối nay/nghe máy/vào ca/ngày mai).
- **RTE-14:** Dải mốc sắp tới hiện 3 mốc với loại + khoảng cách, không spoil nội dung/kết quả.
- **RTE-15:** Event hết hạn chuyển thành hệ quả lỡ hẹn, không biến mất lặng lẽ.
- **RTE-16:** Callback từ lựa chọn người chơi được ưu tiên hơn event random cùng hạng.
- **RTE-17:** Cùng NPC/cùng loại event không lặp dày: đo tỉ lệ lặp trong 50 beat dưới ngưỡng Director đặt.
- **RTE-18:** Trạng thái phẳng (không lịch/NPC/mục tiêu) được gieo hạt trong tối đa 2 cú nhảy.
- **RTE-19:** Nhảy mốc áp dụng lương/hóa đơn/KPI/quan hệ nguội qua ledger, kiểm tra số dư khớp.
- **RTE-20:** Bấm đúp Next Event/reload giữa montage không kích hoạt event hai lần.
- **RTE-21:** Hai tab cùng save: tab cũ không ghi đè, không nhân đôi outcome.
- **RTE-22:** Seed deterministic: cùng save/branch, reload không reroll NPC/kết quả đã sinh.
- **RTE-23:** Revert tạo nhánh mới; scheduler của nhánh cũ không rò sang nhánh mới.
- **RTE-24:** Mobile: CTA Next Event ≥48px, không bị dock che, không tràn ngang ở 360/390/430px.
- **RTE-25:** Phím `N`/`Space` hoạt động khi không focus input, không xung đột gõ chat.

### Onboarding — RTE-26..45

- **RTE-26:** Trong 30 giây đầu sau vào đời sống có hook NPC/tin nhắn/lựa chọn ở cả 3 nhánh tuổi.
- **RTE-27:** 10 phút đầu có beat mỗi 20–45 giây thật, không khoảng chết >45 giây khi người chơi bấm Next Event đều.
- **RTE-28:** Có đúng 3 mục tiêu ngắn hiện gọn; hoàn thành thì tick và mở mục kế.
- **RTE-29:** Có ít nhất 1 NPC neo, 1 lựa chọn đánh đổi, 1 callback, 1 tóm tắt ngày trong 10 phút.
- **RTE-30:** Không beat onboarding nào chỉ gồm nút Tiếp tục không lựa chọn.
- **RTE-31:** Gợi ý mỗi cơ chế tối đa 1 dòng tại chỗ; không tường chữ hướng dẫn.
- **RTE-32:** Bỏ qua hướng dẫn tắt gợi ý nhưng không bỏ nội dung đời sống; chơi tiếp bình thường.
- **RTE-33:** Hub mở khóa dần đúng mốc; save cũ/người chơi cũ không bị khóa lại.
- **RTE-34:** Sơ sinh: không giấy tờ cá nhân/nghề/18+; beat qua người giám hộ và mốc phát triển.
- **RTE-35:** Trẻ em/thiếu niên: beat gia đình/trường/bạn bè, không nội dung người lớn.
- **RTE-36:** Người lớn: tin nhắn/backstory khớp nơi sống, tầng lớp, nghề; không kịch bản mẫu chung.
- **RTE-37:** Im lặng >45 giây ở onboarding chỉ nhắc tối đa 2 lần, không spam popup.
- **RTE-38:** Tóm tắt ngày đầu hiện 3 thay đổi chính + điều NPC nhớ + hạt giống ngày mai.
- **RTE-39:** Cuối onboarding có cliffhanger/mục tiêu ngày mai và mở đủ hub chính.
- **RTE-40:** Đo được tỉ lệ qua phút 2/5/10 và điểm bỏ dở trong test nội bộ.
- **RTE-41:** Screenshot desktop/mobile onboarding phút 0, 3, 7, 10 không tràn ngang/che CTA.
- **RTE-42:** Tạo nhân vật không tính vào 10 phút; vào đời sống mới bắt đầu đồng hồ onboarding.
- **RTE-43:** Reload giữa onboarding khôi phục đúng beat/mục tiêu, không phát lại hook.
- **RTE-44:** Export/import save giữa onboarding giữ beat, callback và mục tiêu đang chờ.
- **RTE-45:** Onboarding không cộng điểm/tiền vượt trần ngày; phần thưởng nhỏ và có lý do.

### Chống spam/farm — RTE-46..60

- **RTE-46:** Bấm Next Event 50 lần trong cùng ngày game không hồi quota random/app hay năng lượng xã hội.
- **RTE-47:** Nhảy qua nhiều ngày tiêu quota/cooldown đúng số ngày đã qua, không cộng dồn lượt chưa dùng thành farm.
- **RTE-48:** Lặp cùng việc kiếm tiền giảm hiệu quả theo bậc và chạm trần ngày/tuần.
- **RTE-49:** Lặp cùng micro-beat giảm điểm/thân mật và bị Director hạ ưu tiên.
- **RTE-50:** Tua tháng vẫn trừ chi phí sống/hóa đơn/lãi; không giàu lên chỉ nhờ tua.
- **RTE-51:** Lỡ hẹn do nhảy xa tạo hệ quả uy tín/quan hệ/phí, không bỏ qua miễn phí.
- **RTE-52:** Reload/reroll không đổi kết quả event, NPC hay % thụ thai đã chốt.
- **RTE-53:** Hai tab/bấm đúp không nhân đôi tiền, điểm, quota, giao dịch.
- **RTE-54:** Banner nổi tối đa 1 tại một thời điểm; tin NPC gom Notification Center.
- **RTE-55:** Next Event không tự kích hoạt cảnh 18+, không bỏ qua tuổi/đồng thuận/ranh giới/aftercare.
- **RTE-56:** Điểm cộng mỗi beat đúng chuẩn ít theo ngữ cảnh; UI hiện tối đa 3 thay đổi chính + lý do.
- **RTE-57:** Mô phỏng 4 độ khó × tầng lớp với nhảy nhanh: không soft-lock, không giàu phi lý, không max chỉ số sớm.
- **RTE-58:** Save cũ thiếu scheduler được migration, không mất tiền/quan hệ/nghề/callback đang chờ.
- **RTE-59:** Console error = 0, ảnh hỏng = 0, tràn ngang = 0 khi lái onboarding + 50 Next Event desktop/mobile.
- **RTE-60:** Chỉ tuyên bố nhịp mới đạt khi có bằng chứng lái UI thật: video/screenshot onboarding, log 100 cú nhảy không trống, số đo mật độ beat.

## 10. Rủi ro & giảm thiểu

| Rủi ro | Giảm thiểu |
|---|---|
| Nhanh hơn làm mất cảm giác đời thường chậm rãi | Giữ 0,5x cho scene chậm; khoảng lặng có nội dung; Chậm/Skip trong live-action |
| Next Event biến game thành bấm nút xả event | Payload phải có lựa chọn/hệ quả; giảm dần khi lặp; trần ngày; callback nặng hơn random |
| Event sinh máy móc, lặp NPC | Ưu tiên chống lặp, NPC tự sống, callback graph, micro-beat theo trạng thái thật |
| Onboarding thành tutorial ép buộc | Bỏ qua được, học bằng việc thật, mở khóa dần, không tường chữ |
| Tua xa bỏ lỡ drama | mustStop, tóm tắt montage, lỡ hẹn thành hệ quả |
| Farm bằng nhảy/reload/hai tab | Ledger + idempotency + seed deterministic + stateVersion |

## 11. Cổng chốt điểm

- Nhịp thời gian/gameplay loop chỉ được chấm lại cao hơn khi qua RTE-11 (100 cú nhảy không trống), RTE-27/RTE-29 (onboarding có hook/callback), RTE-46..53 (chống farm) bằng lái UI thật desktop/mobile.
- Thiếu một trong ba cổng trên: không tuyên bố đã hết nhàm, dù đồng hồ đã nhanh hơn.
