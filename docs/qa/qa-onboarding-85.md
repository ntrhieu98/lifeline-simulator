# QA Onboarding / Callback / Cliffhanger & 100 Cú Nhảy Event — Một Đời · Lifeline

> Trạng thái: spec QA nghiệm thu, không sửa artifact.
> Mục tiêu: chứng minh nhịp mới hết nhàm và đủ điều kiện chấm gameplay/onboarding >8,5 bằng lái UI thật, không chấm theo cảm tính.
> Chuẩn nền: `realtime-event-onboarding.md` (RTE-01..60), `gameplay-upgrade-85.md`, điểm cộng ít, quota 10 random + 20 app/ngày game, save cá nhân IndexedDB, 18+ chỉ người lớn đồng thuận fade-to-black, tuổi bắt đầu 0 hoặc 0–49.

## 1. Cổng chốt >8,5

Chỉ tuyên bố onboarding/nhịp event >8,5 khi **đồng thời** đạt:

| Cổng | Ngưỡng cứng | Bằng chứng |
|---|---|---|
| Hook đầu | ≤30 giây thật có NPC/tin nhắn/lựa chọn | Video hoặc log timestamp desktop + mobile |
| Mật độ beat | Beat có nghĩa mỗi 20–45s onboarding; không khoảng chết >45s khi bấm đều | Log beat có timestamp thật + game |
| Callback | Ít nhất 1 callback trong 10 phút đổi lựa chọn/hệ quả, không chỉ nhắc thoại | Log lựa chọn gốc → callback → delta |
| Cliffhanger | Cuối ngày đầu có hạt giống ngày mai + mục tiêu rõ | Screenshot tóm tắt ngày |
| 100 cú nhảy | 100/100 payload A–G, 0 trống, 0 hai khoảng lặng G liên tiếp | Bảng log 100 dòng |
| Chống lặp | Không NPC/loại event lặp dày vượt ngưỡng mục 6 | Thống kê phân phối |
| Chống farm | Reload/hai tab/bấm đúp không nhân đôi; quota không hồi trong ngày | Log ledger/idempotency |
| UI | 0 console error, 0 ảnh hỏng, 0 tràn ngang, CTA không bị che | Audit desktop/mobile |

Thiếu một cổng: điểm onboarding/nhịp tối đa **8,0**. Thiếu bằng chứng lái UI: không chấm lại, giữ điểm cũ.

## 2. Định nghĩa đo lường

- **Beat có nghĩa:** người chơi phải chọn/trả lời/đi đâu/làm gì, hoặc nhận thông tin làm đổi kế hoạch. Toast trang trí, đồng hồ chạy, animation không tính.
- **Khoảng chết:** thời gian thật liên tiếp không có beat có nghĩa và không có lựa chọn đang chờ người chơi đọc. Thời gian người chơi tự đọc/suy nghĩ ở modal quyết định không tính là lỗi hệ, nhưng phải ghi riêng `playerThinkTime`.
- **Payload cú nhảy:** A quyết định bước ngoặt, B tương tác NPC, C callback/hệ quả, D lịch hẹn/thủ tục, E biến động đời sống, F micro-beat, G khoảng lặng có nội dung.
- **Cú nhảy trống:** nhảy thời gian mà không mở payload nào, hoặc payload chỉ là “Ngày mới bắt đầu/Tiếp tục” không nội dung. Tính là FAIL.
- **Callback thật:** hệ quả trì hoãn từ lựa chọn/trạng thái trước, làm mở/đóng lựa chọn, đổi xác suất/giá/KPI/thân mật/rủi ro/cơ hội. Nhắc lại câu thoại mà không đổi gì = callback trang trí, không đạt cổng.
- **Cliffhanger đạt:** câu hỏi/mục tiêu/lịch hẹn cụ thể cho ngày mai, gắn NPC/mục tiêu đã gieo; không phải “Ngày mai sẽ có điều thú vị” chung chung.

## 3. Ma trận test bắt buộc

Chạy tối thiểu các save/seed sau, mỗi seed lái UI thật, không chỉ gọi hàm nội bộ:

| Mã | Tuổi bắt đầu | Bối cảnh | Mục đích |
|---|---:|---|---|
| ONB-S0 | 0 sơ sinh | Gia đình trung bình, Việt Nam | Hook người giám hộ, không giấy tờ/nghề/18+ |
| ONB-S6 | 6 | Trường tiểu học | Gia đình/trường/bạn bè |
| ONB-S16 | 16 | Thiếu niên | Học/chơi/bạn cùng lớp, không 18+ |
| ONB-S25 | 25 | Đang tìm việc, tầng lớp trung bình | Kịch bản chuẩn người lớn |
| ONB-S35 | 35 | Có nghề, nợ/chi phí | Kinh tế/callback công việc |
| ONB-S49 | 49 | Gia đình/con cái | Callback gia đình/sức khỏe |
| ONB-POOR | 25 | Nghèo | Hóa đơn/cơ hội nhỏ, không farm tiền |
| ONB-RICH | 25 | Giàu | Không nhàm vì quá dễ, đánh đổi xã hội/gia đình |
| ONB-FOREIGN | 25 | Sống nước ngoài/con lai nếu có | Ngôn ngữ/văn hóa/cờ nguồn gốc đúng |
| ONB-OLD-SAVE | Save cũ | Đang giữa đời | Không khóa hub lại, scheduler migration |

Mỗi seed: onboarding 10 phút thật hoặc tua có kiểm soát ghi rõ; sau đó tiếp tục đủ để tổng số cú nhảy toàn bộ đạt mục 6.

## 4. QA onboarding theo phút

### 4.1. Hook 0–30 giây — QAONB-01..08

- **QAONB-01:** Vào đời sống, trong ≤30s thật xuất hiện NPC neo/tin nhắn/lựa chọn; không bắt đầu bằng menu trống.
- **QAONB-02:** Hook khớp tuổi: sơ sinh qua người giám hộ; trẻ em qua gia đình/trường; người lớn qua backstory/nghề/nơi sống.
- **QAONB-03:** Tên NPC/địa điểm/tin nhắn sinh theo nơi sống/tầng lớp/backstory, không giống hệt mọi seed.
- **QAONB-04:** Người chơi có ít nhất 2 cách phản ứng khác giọng điệu/hệ quả, không chỉ “Tiếp tục”.
- **QAONB-05:** Phản ứng đầu tiên được ghi ký ức NPC và đăng ký callback/lịch hẹn.
- **QAONB-06:** Điện thoại/badge/tin nhắn không spam: tối đa 1 banner nổi, còn lại vào Notification Center.
- **QAONB-07:** Mobile 360/390/430px thấy rõ NPC, lựa chọn, CTA; không tràn ngang/che chữ.
- **QAONB-08:** Reload ngay sau hook khôi phục đúng beat, không phát lại hook, không nhân đôi delta.

### 4.2. Beat 0–10 phút — QAONB-09..20

- **QAONB-09:** Beat có nghĩa mỗi 20–45s thật khi người chơi thao tác đều; log đủ timestamp.
- **QAONB-10:** Không khoảng chết hệ thống >45s trong onboarding.
- **QAONB-11:** Có đúng 3 mục tiêu ngắn hiện gọn; xong một mục tick và mở mục kế.
- **QAONB-12:** Ít nhất 1 lựa chọn đánh đổi: lợi ích này đổi giá kia, không đáp án hoàn hảo.
- **QAONB-13:** Ít nhất 1 biến động tiền/tài nguyên khớp tầng lớp; điểm/tiền cộng ít và có lý do.
- **QAONB-14:** Ít nhất 1 địa điểm/NPC mới hoặc app trong quota; quota ngày trừ đúng.
- **QAONB-15:** Gợi ý cơ chế tối đa 1 dòng tại chỗ; không tường chữ tutorial.
- **QAONB-16:** Hub mở khóa dần; save cũ không bị khóa lại.
- **QAONB-17:** Bỏ qua hướng dẫn tắt gợi ý nhưng giữ nội dung/callback/mục tiêu.
- **QAONB-18:** Im lặng >45s chỉ nhắc tối đa 2 lần/phiên đầu, không popup spam.
- **QAONB-19:** Không beat nào chỉ gồm nút Tiếp tục không lựa chọn/thông tin đổi kế hoạch.
- **QAONB-20:** Screenshot phút 0/3/7/10 desktop + mobile, CTA và lựa chọn không bị che.

### 4.3. Nhánh tuổi — QAONB-21..27

- **QAONB-21:** Sơ sinh không giấy tờ cá nhân, nghề, dating, 18+, creator; beat qua người giám hộ/mốc phát triển.
- **QAONB-22:** Trẻ em/thiếu niên không nội dung người lớn; NPC bạn bè nhớ chuyện học/chơi/gia đình.
- **QAONB-23:** Người lớn 18–49 có backstory nghề/tiền/quan hệ khớp tuổi; nhập 50 vẫn bị chặn ở tạo nhân vật.
- **QAONB-24:** Gia phả đa quốc gia/con lai: cờ nguồn gốc, tên/ngôn ngữ/văn hóa hai bên nhất quán nếu seed có.
- **QAONB-25:** Avatar NPC neo nhất quán mặt/identity ở hook, chat, callback, tóm tắt ngày.
- **QAONB-26:** Background/scene đúng bối cảnh, không nền trắng trống, không nhân vật mặc định ở màn chính chưa save.
- **QAONB-27:** Export/import giữa onboarding giữ beat, mục tiêu, callback, quota và seed.

## 5. QA callback & cliffhanger

### 5.1. Callback — QACB-01..14

- **QACB-01:** Mỗi callback truy vết được `sourceChoiceId/sourceEventId → callbackId → outcome`.
- **QACB-02:** Callback trong 10 phút đầu xuất phát từ hook/lựa chọn sáng, không random vô cớ.
- **QACB-03:** Callback đổi ít nhất một thứ đo được: lựa chọn mở/đóng, thân mật, uy tín, tiền, KPI, rủi ro, lịch hẹn.
- **QACB-04:** Giữ lời và đổi kế hoạch cho hệ quả khác nhau; cả hai đều có giá/lợi ích.
- **QACB-05:** NPC nhắc đúng chi tiết đã chọn (giọng điệu, lời hứa, quà, địa điểm), không nhắc sai người/sai việc.
- **QACB-06:** Callback hết hạn thành hệ quả lỡ hẹn, không biến mất lặng lẽ.
- **QACB-07:** Callback được ưu tiên hơn event random cùng hạng trong scheduler.
- **QACB-08:** Reload trước callback không reroll NPC/kết quả; reload sau callback không phát lại.
- **QACB-09:** Revert tạo nhánh mới; callback nhánh cũ không rò sang nhánh mới.
- **QACB-10:** Hai tab/bấm đúp không kích hoạt callback hai lần, không nhân đôi delta.
- **QACB-11:** Callback dài hạn được đăng ký sau onboarding và hiện trong dải mốc sắp tới dạng không spoil.
- **QACB-12:** Callback không cộng điểm/tiền vượt trần; UI hiện tối đa 3 thay đổi chính + lý do.
- **QACB-13:** Callback quan hệ tôn trọng tuổi/đồng thuận/ranh giới; không tự kích hoạt 18+.
- **QACB-14:** Ít nhất 3 seed cho callback khác nhau theo lựa chọn, chứng minh không kịch bản cứng một đường.

### 5.2. Tóm tắt ngày & cliffhanger — QACB-15..22

- **QACB-15:** Tóm tắt ngày đầu hiện đúng 3 thay đổi chính khớp ledger.
- **QACB-16:** Hiện một điều NPC nhớ về người chơi, đúng ký ức đã ghi.
- **QACB-17:** Hạt giống ngày mai cụ thể: ai/việc gì/khi nào, gắn mục tiêu hoặc lịch hẹn.
- **QACB-18:** Cliffhanger không spoil kết quả, không hứa event hệ không thể giao.
- **QACB-19:** Bấm mục tiêu ngày mai/Next Event tới đúng callback/lịch hẹn đã gieo hoặc dừng ở mustStop trước đó.
- **QACB-20:** Sau tóm tắt ngày mở đủ hub chính; không khóa người chơi cũ.
- **QACB-21:** Timeline/Life Recap ghi mốc ngày đầu, lựa chọn gốc và callback.
- **QACB-22:** Phiên sau mở lại thấy mục tiêu/cliffhanger còn nguyên, không mất vì reload.

## 6. QA 100 cú nhảy event

### 6.1. Cách chạy

- Tổng tối thiểu **100 cú Next Event/jump** lái UI thật, phân bổ: ít nhất 40 cú ở save người lớn, 20 cú sơ sinh/trẻ em, 20 cú nghề/kinh tế, 20 cú quan hệ/gia đình/du lịch/thủ tục.
- Gồm các loại nhảy: Next Event, +30 phút, Tối nay, Sáng mai, Cuối tuần, Tuần sau, Tháng sau, tua 8x/16x tới mustStop.
- Mỗi cú ghi một dòng log theo mẫu mục 8. Không chấp nhận báo cáo chỉ nói “đã test 100 lần”.
- Chạy desktop và mobile; ít nhất 30/100 cú trên mobile 360–430px.

### 6.2. Ngưỡng đạt — QAJUMP-01..18

- **QAJUMP-01:** 100/100 cú kết thúc payload A–G; 0 cú trống.
- **QAJUMP-02:** 0 lần hai khoảng lặng G liên tiếp; G chiếm ≤15% tổng payload.
- **QAJUMP-03:** Payload A–D chiếm ≥55% tổng; F micro-beat ≤35%.
- **QAJUMP-04:** Không cùng `storyletId` lặp trong 10 cú liên tiếp, trừ session nhiều lượt có chủ đích.
- **QAJUMP-05:** Không cùng NPC chiếm >25% payload B/C trong 50 cú, trừ NPC neo onboarding/gia đình có lý do.
- **QAJUMP-06:** Không cùng loại event chiếm >35% tổng 100 cú.
- **QAJUMP-07:** Ít nhất 15% payload là callback/hệ quả C hoặc lịch hẹn D từ lựa chọn trước.
- **QAJUMP-08:** Nhãn Next Event đổi theo ngữ cảnh; dải 3 mốc sắp tới không spoil.
- **QAJUMP-09:** Nhảy tuần/tháng có tóm tắt montage và dừng sớm ở mustStop/callback quan trọng.
- **QAJUMP-10:** Tua 8x/16x không xuyên qua sinh nở, phỏng vấn cuối, chuyến bay, hạn visa, nợ lớn, đồng thuận 18+.
- **QAJUMP-11:** Event hết hạn thành hệ quả lỡ hẹn; không biến mất, không phạt vô lý không báo trước.
- **QAJUMP-12:** Trạng thái phẳng được gieo hạt trong tối đa 2 cú nhảy.
- **QAJUMP-13:** Mọi delta nền khi nhảy qua ledger: lương, hóa đơn, KPI, quota, cooldown, quan hệ nguội khớp số dư.
- **QAJUMP-14:** Bấm đúp/reload giữa montage không kích hoạt hai lần.
- **QAJUMP-15:** Hai tab cùng save không nhân đôi tiền/điểm/quota/giao dịch.
- **QAJUMP-16:** Seed deterministic: reload không reroll NPC/kết quả/% thụ thai đã chốt.
- **QAJUMP-17:** Montage 0,8–1,5s, bỏ qua được; reduced-motion vẫn tới đúng event.
- **QAJUMP-18:** 0 console error, 0 ảnh hỏng, 0 tràn ngang trong toàn bộ 100 cú.

### 6.3. Chống farm khi nhảy — QAJUMP-19..26

- **QAJUMP-19:** 50 cú nhảy trong cùng ngày game không hồi quota 10 random + 20 app/năng lượng xã hội.
- **QAJUMP-20:** Qua nửa đêm quota sang ngày mới đúng một lần; không cộng dồn lượt chưa dùng thành farm.
- **QAJUMP-21:** Lặp việc kiếm tiền giảm hiệu quả và chạm trần ngày/tuần.
- **QAJUMP-22:** Lặp micro-beat giảm điểm/thân mật và bị Director hạ ưu tiên.
- **QAJUMP-23:** Tua tháng vẫn trừ chi phí sống/hóa đơn/lãi/KPI/sức khỏe; không giàu chỉ nhờ tua.
- **QAJUMP-24:** Lỡ hẹn do nhảy xa tạo hệ quả uy tín/quan hệ/phí có báo trước.
- **QAJUMP-25:** Next Event không tự kích hoạt 18+, không bỏ qua tuổi/đồng thuận/ranh giới/aftercare.
- **QAJUMP-26:** Điểm mỗi beat đúng chuẩn ít; UI tối đa 3 thay đổi chính + lý do.

## 7. Kịch bản lỗi bắt buộc thử

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| QANEG-01 | Không lịch, không NPC, không mục tiêu | Gieo hạt ≤2 cú nhảy |
| QANEG-02 | Bấm Next Event liên tục 20 lần | Không trống, không spam banner, không farm |
| QANEG-03 | Reload giữa montage/modal | Khôi phục đúng event, không nhân đôi |
| QANEG-04 | Hai tab cùng save bấm cùng lúc | Một outcome, tab cũ bị từ chối/hợp nhất |
| QANEG-05 | Tua 16x qua mustStop | Dừng đúng mustStop đầu tiên |
| QANEG-06 | Nhảy tháng khi nợ/hóa đơn đến hạn | Tóm tắt + hệ quả, số dư khớp ledger |
| QANEG-07 | Bỏ qua hướng dẫn phút 1 | Chơi tiếp, callback vẫn đến |
| QANEG-08 | Im lặng onboarding 2 phút | Nhắc tối đa 2 lần, không spam |
| QANEG-09 | Save cũ thiếu scheduler | Migration giữ tiền/quan hệ/nghề/callback |
| QANEG-10 | Mobile 360px mở event dài | CTA/lựa chọn không che, không tràn ngang |
| QANEG-11 | NPC từ chối/đặt ranh giới | Tôn trọng, không ép callback thân mật |
| QANEG-12 | Revert trước callback | Nhánh mới riêng, không rò outcome |

## 8. Mẫu log bằng chứng

### 8.1. Log onboarding

```csv
seed,ageStart,device,beatIndex,realElapsedSec,gameTime,beatType,npcId,choice,deltaSummary,callbackScheduled,deadTimeSec,pass
ONB-S25,25,desktop,1,18,2026-01-01 07:00,hook,npc_mom,warm_reply,relationship+1,cb_evening,0,yes
```

### 8.2. Log 100 cú nhảy

```csv
jumpIndex,seed,device,jumpType,fromGameTime,toGameTime,payloadClass,eventId,npcId,sourceChoiceId,deltaSummary,ledgerTxId,empty,quietStreak,consoleError,brokenImage,overflow
1,ONB-S25,mobile,next_event,2026-01-01 08:00,2026-01-01 13:00,B,evt_npc_msg,npc_friend,,relationship+1,tx_001,no,0,no,no,no
```

### 8.3. Báo cáo tổng hợp bắt buộc

Builder/QA phải nộp:

1. Bảng điểm từng cổng mục 1: đạt/chưa, số đo thật.
2. Log onboarding ít nhất 3 seed người lớn + 1 sơ sinh + 1 trẻ em/thiếu niên.
3. Log đủ 100 cú nhảy, thống kê payload A–G, lặp NPC/storylet/loại event.
4. Screenshot desktop/mobile phút 0/3/7/10, tóm tắt ngày/cliffhanger, Next Event mobile.
5. Bằng chứng callback truy vết lựa chọn gốc → hệ quả đo được.
6. Bằng chứng chống farm: quota/ledger/idempotency/reload/hai tab.
7. Danh sách lỗi còn mở P0/P1/P2; không giấu lỗi bằng điểm trung bình.

## 9. Chấm điểm

| Trục | Trọng số | >8,5 khi |
|---|---:|---|
| Hook & onboarding | 25% | Hook ≤30s, beat 20–45s, 3 mục tiêu, không tutorial tường chữ |
| Callback có hệ quả | 25% | Callback đổi lựa chọn/delta, truy vết được, khác nhau theo seed |
| Cliffhanger/tóm tắt ngày | 15% | Hạt giống cụ thể, phiên sau tiếp tục đúng |
| 100 cú nhảy không trống | 25% | 100/100 payload, phân phối/lặp đạt ngưỡng |
| Chống farm/UI | 10% | Ledger/idempotency/quota đúng, 0 lỗi UI |

- Điểm tổng >8,5 chỉ khi mọi cổng cứng mục 1 đạt.
- Có cú nhảy trống, callback trang trí, cliffhanger chung chung, hoặc farm được bằng nhảy/reload: trần **8,0**.
- Chỉ có spec/code mà chưa lái UI/log thật: **chưa chấm lại**.
