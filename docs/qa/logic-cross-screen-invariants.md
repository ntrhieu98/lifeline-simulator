# Một Đời · Lifeline — Audit logic xuyên màn: ledger thời gian / tiền / năng lượng / quota / tuổi / đồng thuận / identity

Ngày: 22/12/2026 · Phạm vi: S01–S33 desktop + mobile · Gate: mọi hệ và mọi màn >8,5 riêng, không lấy trung bình che mục yếu.

> **Phán quyết:** logic xuyên màn hiện khoảng **7,4/10, trần 8,0 — chưa qua gate >8,5**.
> Tiến bộ thật đã có bằng chứng một phần: hybrid routine/must-stop, lương tháng kết toán
> từng tháng, quota tuần 35 random/70 app, chống farm chia nhỏ cú nhảy, sim 600 đời
> 0 vi phạm vòng đời, reload còn NPC danh bạ, thân mật hoãn đúng đồng thuận,
> catalog 360 beat unique. Nhưng chưa có bằng chứng E3/E4 rằng **cùng một hành động
> đi qua mọi màn hình đều cho cùng một kết quả ledger**, chưa lái trọn tình một đêm
> tới aftercare/callback, agency đồng tính chưa chứng minh runtime, routine chưa có
> lịch theo giờ, migration/import file thật và screenshot 33 màn chưa đủ.
> File này là chuẩn nghiệm thu, không phải bằng chứng đã đạt.

Tài liệu nền: `realism-logic-audit.md` (~190 lỗi, C1–C12, 15 invariant),
`time-scale-activity-rebalance.md` (TIMEBAL-01..30), `age-lifecycle-events-matrix.md`
(AGE-01..72), `identity-consistency-match.md` (IDM-01..72),
`relationship-bug-audit.md` (RELBUG-01..30), `same-sex-relationship-agency.md`,
`point-balance-context.md`, `money-time-balance.md`, các `fast-review-*.md`.

---

## 1. Nguyên tắc kiến trúc: màn hình không sở hữu sự thật

Lỗi xuyên màn sinh ra khi mỗi màn tự giữ một bản sự thật: Quan hệ báo "đã lưu danh bạ"
nhưng Danh bạ không có NPC; điện thoại có badge nhưng Chat không có thread; Shopping
trừ tiền nhưng sổ cái không ghi; nhảy tháng ở Header bỏ qua kỳ lương mà màn Nghề
vẫn hiện đã trả. Chuẩn sửa gốc:

1. **Một ledger, nhiều view.** S01–S33 chỉ là view + nơi phát lệnh (command).
   Mọi mutation đi qua một command bus duy nhất; không màn nào ghi thẳng state.
2. **Một transaction cho một hành động đời sống.** Hành động chạm nhiều hệ
   (tình một đêm = person + contact + relationship + chat + memory + callback +
   quota + thời gian + năng lượng) commit nguyên tử hoặc không commit gì cả.
   UI chỉ báo thành công **sau** commit.
3. **Read model suy ra, không lưu trùng.** Danh bạ, badge điện thoại, timeline,
   Life Recap, dashboard cho thuê, hồ sơ NPC đều suy ra từ graph/ledger.
   Nếu hai màn hiện khác nhau về cùng một sự kiện → P0, không phải "lệch hiển thị".
4. **Resolver là cổng duy nhất.** Tuổi, đồng thuận, identity, quota, tiền, lịch trống
   kiểm ở resolver/command layer, không kiểm riêng ở từng nút bấm. Đường vào nào
   (UI, import pack, revert, nhảy thời gian, action trực tiếp, hai tab) cũng qua cùng cổng.
5. **Kết quả khóa theo seed + idempotency.** Bấm đúp, Skip, reload, revert, đổi màn
   không reroll xúc xắc, không nhân đôi tiền/quota/điểm, không xóa lặng lẽ.

### 1.1. Transaction envelope bắt buộc

Mọi write vào ledger mang đủ:

| Trường | Ý nghĩa |
|---|---|
| `tx_id` + `idempotency_key` | Chống bấm đúp/reload/tai nạn hai tab |
| `save_id` + `branch_id` + `revision` | Revert/nhánh không ghi đè nhánh khác |
| `game_time_start` / `game_time_end` | Khoảng thời gian tuyệt đối của hành động |
| `actor_person_id` / `target_person_ids` | Người thật trong graph, không object tạm |
| `identity_ids` | Khóa mặt dùng cho mọi surface của transaction |
| `command` + `source_screen` | Màn phát lệnh chỉ để truy vết, không đổi logic |
| `precondition_versions` | Tuổi/quota/tiền/lịch/đồng thuận tại thời điểm quyết định |
| `deltas` | Thời gian, tiền từng túi, năng lượng, quota, điểm, quan hệ, ký ức |
| `seed` + `outcome_lock` | Kết quả đã chốt, reload không quay lại |
| `callback_ids` | Hệ quả trì hoãn sinh ra từ transaction này |

Thiếu một trường cốt lõi (thời gian, actor, delta, idempotency) → transaction bị từ chối
ở tầng ghi, không "ghi tạm rồi sửa sau".

### 1.2. Tính chất tương đương xuyên màn (metamorphic)

Ba tính chất này là bài test rẻ nhất bắt lỗi xuyên màn, phải chạy tự động:

- **Đổi màn không đổi kết quả:** cùng hành động phát từ Hub, Điện thoại, Hồ sơ NPC
  hay Notification cho cùng delta ledger (trừ `source_screen`).
- **Chia nhỏ không đổi tổng:** nhảy 30 ngày một lần = nhảy 30 lần 1 ngày = nhảy
  tuần + ngày, về tiền/quota/điểm/trôi chỉ số/callback đã chín (must-stop được phép
  dừng sớm nhưng không được mất/thêm kết toán).
- **Reload ở bất kỳ điểm nào không đổi kết quả:** reload trước commit → chưa có gì;
  reload sau commit → đủ mọi hệ quả; không trạng thái nửa vời.

---

## 2. Invariant toàn cục (TX)

| ID | Invariant | Ví dụ vi phạm phải chặn |
|---|---|---|
| TX-01 | Mọi mutation qua command bus + transaction envelope; màn hình không ghi thẳng state | Màn Quan hệ tự set cờ `saved=true` mà graph không có contact |
| TX-02 | Transaction nguyên tử: đủ mọi delta hoặc không delta nào | Trừ tiền mua nhẫn nhưng nhẫn không vào túi đồ/quà |
| TX-03 | Idempotent: cùng `idempotency_key` chạy lại cho cùng kết quả, không nhân đôi | Bấm đúp "Lưu danh bạ" tạo 2 contact; reload nhân đôi lương |
| TX-04 | Revision chống ghi đè: write cũ hơn revision hiện tại bị từ chối/hòa giải rõ | Hai tab cùng nhảy tháng, tab cũ ghi đè save mới |
| TX-05 | Outcome khóa seed: reload/revert/đổi màn không reroll | Reload để quay lại kết quả tỏ tình/visa/thụ thai |
| TX-06 | Read model suy ra từ ledger/graph; hai màn không hiện hai sự thật | Badge điện thoại báo tin nhắn mà Chat trống |
| TX-07 | Mọi delta truy vết được tới transaction nguồn (tiền, điểm, quota, ký ức) | Điểm thân mật tăng không rõ từ hành động nào |
| TX-08 | Xóa là sự kiện có lý do, không xóa lặng lẽ; orphan vào quarantine khôi phục được | NPC biến mất khỏi danh bạ không dấu vết |
| TX-09 | Import/revert/migration qua cùng resolver như chơi thường | Pack import lách cổng tuổi/đồng thuận/quota |
| TX-10 | Điểm cộng ít theo ngữ cảnh, giảm dần khi lặp, có trần ngày/tuần (chuẩn point-balance) | Spam tặng quà/chat farm điểm thân mật vô hạn |

---

## 3. Ledger thời gian (TIME-X)

Chuẩn nhịp: hybrid Scene → Day → Week → Month/Season → Year/Chapter, mặc định
"Sống thường" theo tuần (tuần 5–8 phút thật, 3–7 beat; năm đầy đủ 1,5–3 giờ,
Chương đời 25–45 phút). Đồng hồ realtime chỉ là ambient trong scene/ngày.

| ID | Invariant |
|---|---|
| TIME-X01 | Thời gian game đơn điệu trong một nhánh; chỉ revert mới quay lại và phải tạo/đánh dấu nhánh, không sửa lịch sử đã commit của nhánh cũ |
| TIME-X02 | Mọi hành động có `duration > 0` hoặc là quyết định tức thời có lý do; không hành động "miễn phí thời gian" ngoài xem thông tin |
| TIME-X03 | Một người không ở hai nơi/làm hai việc chồng khoảng thời gian; lịch actor + NPC không chồng chéo |
| TIME-X04 | Ngày ≤ 24 giờ: ngủ + học/làm + di chuyển + ăn + chăm con + việc nhà + giờ trống cộng đúng; bỏ suy luận thô kiểu `d * 5 / 7` |
| TIME-X05 | Routine tự chạy 80–92% đời sống nhưng sinh ledger/ký ức/biến động/callback thật, không chỉ dòng tóm tắt |
| TIME-X06 | Jump dừng ở must-stop gần nhất (sinh nở, thi, phỏng vấn, hạn visa, nợ lớn, đồng thuận 18+, cấp cứu, ceremony, callback hạn cứng, kỳ lương) và nói rõ lý do; 0 xuyên must-stop |
| TIME-X07 | Kết toán chu kỳ (lương, học kỳ, thai kỳ, thuê nhà, lãi nợ) theo mốc tuyệt đối, đúng một lần, chia nhỏ jump không đổi tổng |
| TIME-X08 | Cooldown/deadline lưu bằng timestamp tuyệt đối; nhảy qua hạn thì thành hệ quả lỡ hẹn, không biến mất |
| TIME-X09 | Tuổi suy ra từ ngày sinh + thời gian game, không lưu tuổi mutable riêng từng màn |
| TIME-X10 | Đổi múi giờ/nơi sống không tạo/mất giờ để farm quota; ngày quota tính theo lịch nơi sống có quy tắc chuyển đổi rõ |
| TIME-X11 | Tab ẩn/AFK không trôi vô nghĩa và không farm; quay lại không phát sự kiện dồn dập không kiểm soát |
| TIME-X12 | 100/100 cú nhảy có payload (beat/callback/tóm tắt có hệ quả), 0 hai khoảng lặng liên tiếp |

P0 hiện tại: routine chưa có lịch theo giờ/ca/kíp/lịch học/chăm con; Week loop và
năm chưa đo thật; must-stop ngoài danh sách đã cài chưa chứng minh 0 xuyên trên log dài.

---

## 4. Ledger tiền (MONEY-X)

| ID | Invariant |
|---|---|
| MONEY-X01 | Bảo toàn tiền: mọi khoản chi/thu có túi đối ứng (tiền mặt, ngân hàng, escrow/cọc, pending, collateral/ký quỹ, frozen, nợ); không tiêu hai lần cùng một khoản |
| MONEY-X02 | Số dư túi không âm trừ khi có hạn mức thấu chi/nợ tường minh kèm lãi và hạn trả |
| MONEY-X03 | Lương kết toán theo kỳ tháng thật (gross → thuế/bảo hiểm → net → sinh hoạt), ghi sổ từng kỳ, cuối năm chỉ bù phần còn lại, không trả hai lần |
| MONEY-X04 | Giá/lương/trần neo lạm phát + lương tham chiếu theo năm/quốc gia; không giá VND 2026 cố định cho nhiều thập kỷ/250 nước |
| MONEY-X05 | Trần tiền nhanh/side-income theo tuần + sàn lương tháng; nghề chính gig/creator/kinh doanh tính thu nhập nghề, không bị trần side-income bóp |
| MONEY-X06 | DSR tổng ≤ 0,40 xuyên hệ (thế chấp + margin + crypto + vay tiêu dùng); DSCR BĐS ≥ 1,20; margin tối đa 2x kèm ký quỹ duy trì |
| MONEY-X07 | Tài sản một chủ, một nơi, một trạng thái (đang dùng/cho thuê/đang bán/ký gửi); bán lại có khấu hao < giá mua, không vòng mua-bán sinh lời |
| MONEY-X08 | Quà/tiền mừng/phúng điếu có sổ nghĩa vụ đáp lễ + trần chống farm; quà không mua đồng thuận/thân mật |
| MONEY-X09 | Đầu tư có rủi ro thật: phí/thuế/trượt giá/thanh khoản; staking/APY phải có nguồn trả; giá theo seed thời gian tuyệt đối, tua qua lại không farm |
| MONEY-X10 | Ceremony/cruise/du lịch: cọc/hủy/hoàn theo hợp đồng vào túi escrow; hủy không hoàn 100% vô điều kiện, không mất tiền lặng lẽ |
| MONEY-X11 | Registry hệ số độ khó: mỗi biến một lớp sở hữu, độ khó nhân đúng một lần |
| MONEY-X12 | Mọi màn tiền (Shopping, BĐS, Nghề, Ngân hàng, Ceremony, Đầu tư) hiện cùng số dư/túi tại cùng revision |

P0 hiện tại: payroll chưa có payslip đối soát thuế/bảo hiểm/tăng ca/nghỉ phép;
túi escrow/pending/collateral/frozen, DSR xuyên hệ, khấu hao/tiền mừng/staking
chưa có simulation/exploit probes = 0 vi phạm.

---

## 5. Năng lượng và lịch sống (ENERGY-X)

| ID | Invariant |
|---|---|
| ENERGY-X01 | Mọi hành động tốn thời lượng + năng lượng + lịch trống của cả player và NPC liên quan |
| ENERGY-X02 | Ngày làm/học 8 giờ + ngủ đủ thì không còn chỗ cho 30 tương tác sâu; tương tác sâu bị giới hạn bởi giờ trống thật, không chỉ quota |
| ENERGY-X03 | Năng lượng xã hội có trần ngày (chuẩn hiện tại 20/ngày trưởng thành, tối đa 12 phiên sâu) và hồi theo ngủ/nghỉ, không hồi khi nhảy giờ trong ngày |
| ENERGY-X04 | NPC có lịch sống: bận/ngủ/làm việc thì không phản hồi tức thì vô hạn; trả lời chậm/hoãn theo lịch + quan hệ |
| ENERGY-X05 | Quá sức tích lũy mệt/burnout/bệnh; nghỉ phục hồi có đánh đổi (lỡ việc, giảm KPI, chi phí) |
| ENERGY-X06 | Trẻ nhỏ/chăm con/người bệnh tiêu năng lượng của người chăm; routine gia đình phản ánh đúng gánh nặng |
| ENERGY-X07 | Ceremony/cruise/du lịch/ca đêm chiếm lịch thật; quota đời thường giảm tương ứng trong thời gian đó |
| ENERGY-X08 | Skip/Chậm/Nhanh không đổi thời lượng game, năng lượng, cooldown hay xác suất của cảnh |

P0 hiện tại: chưa chứng minh action duration/energy/calendar áp cho mọi màn;
NPC schedule và burnout chưa đo runtime.

---

## 6. Quota và chống farm (QUOTA-X)

Chuẩn vận hành phải **một bộ số duy nhất** trong config có version. Hiện runtime:
10 random + 20 app/ngày (trần kỹ thuật), trần tuần 35 random/70 app. Spec vận hành
chặt hơn từng đề xuất 25/60/15/5 — phải chốt một bộ, test theo bộ đã chốt,
không để hai spec cùng đúng.

| ID | Invariant |
|---|---|
| QUOTA-X01 | Quota là bộ đếm toàn cục theo cửa sổ thời gian tuyệt đối; mọi màn (Quan hệ, Điện thoại, app dating, Khám phá) trừ cùng một bộ đếm |
| QUOTA-X02 | Nhảy thời gian chỉ hồi quota theo thời gian đã trôi thật; nhảy tuần không cộng dồn quota chưa dùng của các ngày đã qua |
| QUOTA-X03 | Đổi chế độ nhịp (Sống chậm/Thường/Chương), đổi màn, reload, hai tab không reset quota |
| QUOTA-X04 | Revert về checkpoint khôi phục quota của nhánh đó; phần thưởng đã nhận ở nhánh khác không mang sang để farm chéo nhánh |
| QUOTA-X05 | Hành động sâu có cooldown riêng theo NPC + loại hành động; spam cùng NPC giảm thiện cảm, không tăng điểm |
| QUOTA-X06 | Trần tuần áp cả tiền nhanh, điểm, quà, side income; không chỉ quota làm quen |
| QUOTA-X07 | Kỳ vọng nhịp thật thấp hơn trần: ngày đi làm 3–8 tương tác quan hệ, tối đa 1–2 sâu; trần là hàng rào, không phải mục tiêu |
| QUOTA-X08 | Quota hết thì UI nói rõ khi nào mở lại + việc khác làm được; không nút chết, không gợi ý lách bằng nhảy ngày |

---

## 7. Tuổi và vòng đời (AGE-X)

| ID | Invariant |
|---|---|
| AGE-X01 | Ba cổng độc lập cùng phải qua: phát triển theo tuổi, pháp lý theo quốc gia/thời điểm, bối cảnh/giám hộ/đồng thuận |
| AGE-X02 | 0 tuổi: không trường lớp, điện thoại, tiền/ngân hàng, nghề, dating, lái xe, giấy tờ cá nhân; đời sống qua giám hộ, y tế, ăn ngủ, gia đình |
| AGE-X03 | Agency tăng dần: trẻ nhỏ người chơi quyết qua giám hộ; không giả vờ bé tự quyết như người lớn ở bất kỳ màn nào |
| AGE-X04 | Sàn game 18+ cho sex/creator/kết hôn/con/casino/rượu/việc nguy hiểm không hạ thấp khi đổi quốc gia, import pack hay revert |
| AGE-X05 | Storylet/NPC/outfit/avatar đúng tuổi: bạn học cùng lứa, NPC người lớn không tán tỉnh trẻ em, dưới 18 không sexualize mọi surface |
| AGE-X06 | Giấy tờ theo tuổi/quốc gia: chưa đủ tuổi khóa cứng + hiện tuổi/ngày đủ điều kiện; sơ sinh chỉ hồ sơ chào đời/khai sinh qua giám hộ |
| AGE-X07 | Sinh nhật/chuyển mốc/năm học/mất giám hộ/đổi nước kích hoạt chuyển trạng thái đúng một lần, có callback |
| AGE-X08 | Custom start 0–49 sinh backstory đúng tuổi; nhập ≥50 bị chặn; preview cao tuổi không phải tuổi bắt đầu |
| AGE-X09 | Fuzz 1.000 đời qua mọi đường vào (UI/import/revert/jump/action trực tiếp) = 0 event sai tuổi; một event lọt là P0, logic trần 8,0 |

Bằng chứng hiện tại: sim 600 đời 0 vi phạm vòng đời (một phần E4); chưa fuzz
1.000 đời mọi đường vào, chưa lái UI đủ 11 mốc tuổi × nhiều nước.

---

## 8. Đồng thuận và agency, gồm quan hệ đồng tính (CONSENT-X)

| ID | Invariant |
|---|---|
| CONSENT-X01 | Đồng thuận theo phạm vi cụ thể (làm quen, hẹn hò, thân mật, quay/đăng, sống chung, kết hôn là các phạm vi riêng); đồng ý phạm vi này không suy ra phạm vi khác |
| CONSENT-X02 | Đồng thuận rút lại được bất kỳ lúc nào, có hiệu lực ngay giữa cảnh; kết hôn/đang yêu không phải đồng thuận thân mật mặc định |
| CONSENT-X03 | Cả hai phía ≥18 cho mọi nội dung thân mật/18+; không ngoại lệ theo quốc gia, quan hệ hay pack import |
| CONSENT-X04 | Mọi nhân vật có thông số riêng: xu hướng, hấp dẫn lãng mạn, hấp dẫn tình dục, ranh giới, mức riêng tư — không một cờ `gay: boolean`, không mặc định mọi NPC chấp nhận mọi giới |
| CONSENT-X05 | Quan hệ đồng tính chỉ tiến triển khi đối phương tự quyết đồng ý/hoãn/từ chối theo thông số của họ + chemistry/trust/comfort/boundary; player cũng có thông số/lựa chọn riêng và được từ chối |
| CONSENT-X06 | Cấm suy diễn xu hướng từ ngoại hình, nghề, archetype, phong cách Douyin hay outfit; tín hiệu chỉ đến từ tự khai, hồ sơ hẹn hò tự nguyện, hành vi/đối thoại trong quan hệ |
| CONSENT-X07 | Thông tin xu hướng khám phá theo lớp riêng tư; coming out là quyết định của chủ thông tin, hệ thống không tự công khai cho gia đình/xã hội |
| CONSENT-X08 | Từ chối/hoãn không phải vòng lặp farm: tôn trọng, cooldown, vẫn làm bạn được khi phù hợp, không phạt oan, quà/tiền không mua đồng ý |
| CONSENT-X09 | Say/rượu, ép buộc, chênh lệch quyền lực, spam đều làm giảm/hủy khả năng đồng thuận hợp lệ; cảnh phải dừng hoặc hoãn |
| CONSENT-X10 | Skip không bỏ qua tuổi, đồng thuận, riêng tư, tránh thai/STI, quyền dừng, aftercare |
| CONSENT-X11 | Hôn nhân/gia đình đồng tính theo luật quốc gia/thời điểm có phiên bản; nơi chưa công nhận thì có nhánh sống chung/di chúc/nhận nuôi đúng thực tế, không giả vờ đăng ký được |
| CONSENT-X12 | Thai kỳ chỉ từ cơ chế sinh học/nhận nuôi/hỗ trợ sinh sản phù hợp; quan hệ đồng tính không tự sinh con sinh học vô lý, gene con lai vẫn đúng nguồn gốc |

P0 hiện tại: agency đồng tính mới chốt yêu cầu + spec; chưa có bằng chứng runtime
thông số player/NPC và quyết định đối phương. Đây là mục yếu nhất của cụm quan hệ
(trần 6,5 ở fast review) và chặn >8,5.

---

## 9. Identity và hình ảnh nhân vật (IDENTITY-X)

| ID | Invariant |
|---|---|
| IDENTITY-X01 | Mỗi nhân vật khóa `person_id + identity_id + gene_id + seed + reference portrait`; không random lại mặt theo màn/event/reload/revert/import |
| IDENTITY-X02 | Cùng nhân vật cùng mặt/tóc nền/da/dáng ở profile, dating, danh bạ, chat, gia phả, outfit, ceremony, album; tiến hóa tuổi hợp lệ theo mốc |
| IDENTITY-X03 | Ảnh chưa gắn `identity_id` là archetype/anonymous; cấm gán cho player/NPC có tên; không fallback mặt khác — thiếu variant thì cutout đúng identity trên event plate hoặc portrait đúng identity |
| IDENTITY-X04 | Painted ↔ photoreal chỉ thay nhau khi có style bridge chứng minh cùng mặt; photoreal theo quốc gia chỉ gán khi mặt khớp identity |
| IDENTITY-X05 | Outfit theo dress code bối cảnh (biển bikini chỉ 18+, chùa/nhà thờ/tang lễ lịch sự, sự kiện đồ đẹp) mà không đổi identity |
| IDENTITY-X06 | Crop theo face safe zone/focal point: 0 mất đầu/chân/cằm, 0 nền trắng trống, 0 khung trắng ở avatar/profile/danh bạ/chat/dating/gia phả |
| IDENTITY-X07 | Migration save cũ map B/C→A idempotent, không trùng mặt anh chị em mặc định, không đổi mặt nhân vật đã có quan hệ |
| IDENTITY-X08 | Ingest ảnh theo allowlist manifest (2.122 entry hợp nhất, 2.074 allowlist); cấm glob đệ quy nuốt sheet/rejected/nền trắng |
| IDENTITY-X09 | Còn một surface lệch mặt cho nhân vật có tên → identity trần 8,0, không tuyên bố >8,5 |

P0 hiện tại: chưa audit runtime 0 mismatch trên nhiều lượt mở surface, chưa screenshot
gate CIL-SS-01..32, `face_box` đo thật chưa có nên crop phải bảo thủ.

---

## 10. Graph quan hệ và danh bạ (GRAPH-X)

| ID | Invariant |
|---|---|
| GRAPH-X01 | NPC tương tác sâu materialize thành `Person` bền vững trước khi báo lưu danh bạ; không object tạm |
| GRAPH-X02 | Lưu danh bạ là transaction nguyên tử: person + contact + relationship + chat thread + memory + callback + quota |
| GRAPH-X03 | Bốn trục độc lập: nhận biết/liên lạc, loại quan hệ, đồng thuận thân mật, hệ quả; block/ghost ≠ xóa Person; từ chối liên lạc không tạo contact giả |
| GRAPH-X04 | Danh bạ/chat/badge/timeline suy ra từ cùng graph; filter/tìm kiếm không ẩn contact hợp lệ |
| GRAPH-X05 | Reload/revert/import/export giữ graph closure: không orphan, không duplicate, không mất thread/memory/callback |
| GRAPH-X06 | Fuzz ≥1.000 chuỗi quan hệ: 0 mất NPC, 0 orphan, 0 duplicate, 0 identity mismatch, 0 reroll, 0 xóa lặng lẽ |

Ca gốc bắt buộc lái trọn: tình một đêm cả hai chấp thuận → lưu danh bạ → thấy ngay
đúng tên/mặt → reload còn → chat → nhảy thời gian aftercare/callback.

---

## 11. Ma trận 33 màn: đọc gì, ghi gì, cổng nào

Quy tắc đọc bảng: "Ghi" = command được phát từ màn đó, vẫn qua ledger/resolver chung.
Màn nào tự ghi state riêng ngoài command bus là vi phạm TX-01.

| Màn | Đọc từ ledger/graph | Ghi qua command | Cổng cứng xuyên màn |
|---|---|---|---|
| S01 Home chưa save | Không có nhân vật thì không bịa hình | Tạo đời mới | Không nhân vật mặc định |
| S02 Home có save | Save/branch/revision, identity khóa | Chơi tiếp, checkpoint | Migration không đổi mặt/quota/tiền |
| S03 Tạo nhân vật | Identity pool A, quốc gia, tuổi 0–49 | Tạo person + gene + gia đình | Chặn ≥50; 0 tuổi là sơ sinh thật |
| S04 Avatar picker/sticker | Identity/background allowlist | Khóa identity/recipe | 0 nền trắng, 0 crop mất đầu/chân |
| S05 Cuộc sống/Sự kiện tiếp theo | Lịch, routine, callback, quota, năng lượng | Beat, jump, hành động ngày/tuần | Must-stop, 100/100 jump payload |
| S06 Header clock/menu | Thời gian tuyệt đối, chế độ nhịp | Pause/tốc độ/jump preview | Jump hiện chi phí + must-stop có thể dừng |
| S07 Điện thoại lock/Home/badge | Thread/callback suy ra từ graph | Mở app, trả lời nhanh | Badge = số thread chưa đọc thật |
| S08 Notification/quick reply | Callback/notification queue | Reply qua command quan hệ | Không orphan callback, quota chung |
| S09 Quan hệ + quota | Graph, quota ngày/tuần, xu hướng đã biết | Làm quen, match, lưu danh bạ | Agency đối phương, quota một bộ đếm |
| S10 Hồ sơ NPC + Thân mật 18+ | Identity, thông số, ranh giới, ký ức | Đề nghị/đồng thuận/hoãn/từ chối | 18+ hai phía, đồng thuận theo phạm vi |
| S11 Chat NPC | Thread/memory/identity cùng graph | Tin nhắn, sex talk, hẹn | NPC lịch sống, spam giảm thiện cảm |
| S12 Gia phả đa quốc gia | Heritage/quốc tịch/gene/tên lai | Xem, lọc, tiếp tục bằng con cháu | Dual-flag/heritage đúng, mặt đúng identity |
| S13 Shopping hub | Catalog 713 SKU + hero join | Lọc, xem chi tiết | Giá neo năm/nước, 0 flat/icon sót |
| S14 Chi tiết sản phẩm/mua/tặng | Túi tiền, túi đồ, quan hệ NPC | Mua/dùng/mặc/tặng/bán lại | Bảo toàn tiền, quà không mua đồng thuận |
| S15 Bất động sản listing | Listing, vay, DSR/DSCR | Mua/thuê/góp vốn | DSR tổng, pháp lý, một chủ một trạng thái |
| S16 Cho thuê/dashboard | Hợp đồng, khách thuê, NOI | Đăng tin, bảo trì, thu tiền | Ledger thuê/bảo trì/thuế truy vết được |
| S17 Du thuyền catalog | Tuyến/cảng/cabin/giá/mùa | Chọn tuyến, giữ chỗ escrow | Lịch chiếm thời gian thật, quota giảm |
| S18 Cabin/vé/visa/scene tàu đảo | Giấy tờ, visa, vé, outfit | Đặt vé, lên tàu, scene đảo | Must-stop hạn visa, identity outfit |
| S19 Map quốc gia→thành phố | GeoNames, nơi sống, giấy tờ | Chọn điểm đến, so sánh | Attribution CC BY, lazy-load đo được |
| S20 So sánh thành phố | Chi phí/việc/học/an toàn/visa | Chuyển sống/du học/làm việc | Chi phí sinh hoạt khớp ledger nơi mới |
| S21 Khám phá/Nhà của tôi/scene | Địa điểm, dress code, identity | Hành động theo bối cảnh | Outfit đúng nơi, cùng mặt, tuổi đúng |
| S22 Nghề + cooldown | Hồ sơ, bằng cấp, cooldown tuyệt đối | Ứng tuyển | Ngày mở lại + lý do, age gate |
| S23 Phỏng vấn/test/offer | Lịch hẹn, must-stop | Test/phỏng vấn/đàm phán | Tốn thời lượng/năng lượng, không reroll |
| S24 Ngày làm việc/KPI | Routine giờ, KPI, payroll kỳ | Việc trong ca, tăng ca, nghỉ | Lương tháng một lần, burnout tích lũy |
| S25 Giáo dục/trường/thi/GPA | Tuổi, lịch học, học kỳ | Học, thi, chọn ngành | 0 tuổi không trường; học kỳ kết toán đúng mốc |
| S26 Giấy tờ tuổi/quốc gia | Tuổi suy ra, luật nước | Đăng ký giấy tờ | Khóa + ngày đủ điều kiện |
| S27 Passport/visa/vé | Giấy tờ, giám hộ, hạn visa | Xin visa, mua vé, bay | Trẻ em qua giám hộ; hoàn vé theo hợp đồng |
| S28 Save/checkpoint/revert/nhánh | Branch/revision/checkpoint | Lưu, revert, undo, nhánh | Không reroll, không farm chéo nhánh |
| S29 Import `.lifechar` | File, schema, identity | Preview, cài, rollback | Resolver tuổi/đồng thuận/identity như chơi thường |
| S30 Import pack + rollback | Manifest/hash/license | Cài pack, rollback nguyên tử | 8 invalid chặn ở preview, allowlist |
| S31 Life Recap/timeline | Ledger + callback + ký ức | Xem, lọc, export | Nhân-quả đúng thứ tự, 0 event sai tuổi |
| S32 Option/accessibility/3D disabled | Cài đặt thiết bị, BGM | Đổi nhịp/âm lượng/hiển thị | 3D tắt cứng 0 GLB; đổi nhịp không reset quota |
| S33 Empty/error/locked/tải lạnh | Lý do khóa từ resolver | Bước tiếp theo hợp lệ | Lý do + tuổi/ngày/quota mở lại rõ ràng |

---

## 12. Acceptance tests xuyên màn (LXS-01..96)

Mỗi test ghi: setup → hành động qua màn hình thật → assert ledger. Test chỉ đạt khi
có log/screenshot desktop + mobile hoặc simulation lặp lại (E3/E4); spec/code là E1/E2.

### Transaction và tương đương xuyên màn (LXS-01..12)

- LXS-01 Cùng hành động tặng quà phát từ S10, S11, S14 cho cùng delta tiền/quan hệ/quota.
- LXS-02 Bấm đúp mọi CTA ghi tiền/quota/danh bạ: đúng một transaction commit.
- LXS-03 Reload ngay trước và ngay sau commit tình một đêm: không trạng thái nửa vời.
- LXS-04 Hai tab cùng nhảy tháng: tab revision cũ bị chặn, lương/quota không nhân đôi.
- LXS-05 Skip/Chậm/Nhanh cùng cảnh thân mật: cùng thời lượng game, năng lượng, cooldown, seed kết quả.
- LXS-06 Đổi chế độ nhịp giữa tuần: quota/tiền/điểm không reset, must-stop không bị xuyên.
- LXS-07 Chia nhỏ jump 30 ngày thành 1/7/30 cú: tổng tiền/quota/điểm/callback chín bằng nhau.
- LXS-08 Badge S07 = thread chưa đọc S11 = notification S08 tại mọi revision kiểm tra.
- LXS-09 Timeline S31 hiện đúng thứ tự nhân-quả của 20 transaction mẫu xuyên 8 màn.
- LXS-10 Mọi delta tiền/điểm/quota truy vết được tới `tx_id` nguồn trong UI/debug log.
- LXS-11 Xóa/block/ghost NPC: Person còn trong graph, lý do ghi rõ, không orphan.
- LXS-12 Import pack chứa action sai tuổi/đồng thuận: resolver chặn như chơi thường.

### Thời gian, routine, must-stop (LXS-13..24)

- LXS-13 Ngày đi làm mẫu: ngủ + ca 8 giờ + di chuyển + ăn + việc nhà + giờ trống = 24 giờ, không chồng lịch.
- LXS-14 Tuần Sống thường đo thật 5–8 phút, 3–7 beat, tóm tắt truy vết ledger từng ngày.
- LXS-15 Năm Sống thường 1,5–3 giờ và Chương đời 25–45 phút, không bỏ must-stop nào.
- LXS-16 Jump tháng dừng đúng must-stop gần nhất trong 9 loại: sinh, thi, phỏng vấn, visa, nợ lớn, đồng thuận, cấp cứu, ceremony, callback hạn cứng.
- LXS-17 Lương ngày 28 kết toán đúng một lần khi jump qua, jump chia nhỏ, reload, revert đúng nhánh.
- LXS-18 Học kỳ/thai kỳ/thuê nhà kết toán theo mốc tuyệt đối, không phụ thuộc số cú jump.
- LXS-19 Cooldown ứng tuyển/quan hệ hết đúng timestamp; nhảy qua hạn thành hệ quả, không biến mất.
- LXS-20 Đổi múi giờ khi du lịch: quota ngày không nhân đôi, lịch hẹn hiển thị đúng giờ nơi đến.
- LXS-21 Tab ẩn 10 phút thật rồi quay lại: không farm, không dồn sự kiện vô kiểm soát.
- LXS-22 100 cú nhảy log đủ payload, 0 hai khoảng lặng liên tiếp, idle p50 ≤35s/p95 ≤60s ngoài modal.
- LXS-23 Routine quá sức 4 tuần: mệt/burnout/bệnh tích lũy; nghỉ phục hồi giảm KPI/chi phí rõ ràng.
- LXS-24 Ceremony/cruise chiếm lịch: quota đời thường và giờ trống giảm tương ứng.

### Tiền và tài sản (LXS-25..36)

- LXS-25 Mua nhẫn S14 tặng S10: tiền, túi đồ, quà, ký ức, callback cùng một transaction.
- LXS-26 Cọc ceremony/cruise vào escrow; hủy theo hợp đồng hoàn đúng phần, không tiêu hai lần.
- LXS-27 Vay thế chấp + margin + crypto chồng nhau bị chặn khi DSR tổng >0,40.
- LXS-28 BĐS cho thuê S16: tiền thuê, bảo trì, thuế, trống phòng vào ledger; NOI/DSCR khớp số gốc.
- LXS-29 Mua-bán lại cùng sản phẩm vòng lặp không sinh lời; khấu hao áp đúng.
- LXS-30 Tiền mừng cưới/tang có trần + sổ đáp lễ; farm tổ chức tiệc lặp bị giảm/chặn.
- LXS-31 Staking/APY không nguồn trả bị loại; đầu tư thua lỗ thật khi thị trường xấu theo seed.
- LXS-32 Payslip mẫu đối soát gross/thuế/bảo hiểm/tăng ca/nghỉ phép/net khớp từng đồng.
- LXS-33 Giá/lương sau 20 năm game và khi đổi quốc gia neo đúng lạm phát/lương tham chiếu.
- LXS-34 Số dư hiện ở S13/S15/S22/S24/S16 tại cùng revision bằng nhau từng túi.
- LXS-35 Thấu chi chỉ khi có hạn mức tường minh; lãi/phạt/hạn trả hiện rõ và kết toán đúng kỳ.
- LXS-36 Exploit probes tiền mừng, staking, BRRRR, revert biết tương lai: 0 vi phạm.

### Năng lượng và quota (LXS-37..46)

- LXS-37 Ngày làm 8 giờ + ngủ đủ: không thực hiện được 30 tương tác sâu trong giờ trống còn lại.
- LXS-38 NPC đang ca/ngủ không trả lời tức thì; hoãn đúng lịch và quan hệ.
- LXS-39 Quota trừ chung khi làm quen qua S09, S07 app, S21 Khám phá: một bộ đếm duy nhất.
- LXS-40 Nhảy ngày liên tục không vượt trần tuần đã chốt; quota chưa dùng không cộng dồn.
- LXS-41 Reload/revert/đổi nhịp/hai tab không reset quota ngày/tuần.
- LXS-42 Spam chat/tặng quà cùng NPC: điểm giảm dần, thiện cảm giảm, cooldown áp đúng.
- LXS-43 Trần tuần tiền nhanh/điểm/quà áp đồng thời với quota quan hệ.
- LXS-44 Quota hết: UI hiện giờ/ngày mở lại và hành động thay thế hợp lệ ở S09/S33.
- LXS-45 Năng lượng xã hội hồi theo ngủ/nghỉ, không hồi khi nhảy giờ trong ngày.
- LXS-46 Chăm con nhỏ/bệnh nhân giảm giờ trống và năng lượng của người chăm trong routine.

### Tuổi và vòng đời (LXS-47..56)

- LXS-47 0 tuổi mở mọi màn S05/S07/S09/S13/S22/S25/S26: chỉ hành động qua giám hộ/y tế/gia đình.
- LXS-48 Đủ 11 mốc tuổi lái UI: hành động bị chặn/mở đúng lý do từng mốc.
- LXS-49 Sinh nhật 18 mở 18+ đúng ngày; trước sinh nhật một ngày vẫn khóa mọi đường vào.
- LXS-50 Đổi quốc gia không hạ sàn 18+ và giấy tờ xét lại theo luật nước mới.
- LXS-51 Custom start 0/17/18/49 backstory đúng tuổi; nhập 50 bị chặn ở S03.
- LXS-52 Storylet trường học chỉ NPC cùng lứa; NPC người lớn không tán tỉnh trẻ em trong fuzz.
- LXS-53 Avatar/outfit trẻ em đúng tuổi, không sexualize ở picker/profile/event/ceremony.
- LXS-54 Mất giám hộ/khủng hoảng gia đình chuyển agency đúng luật, có callback dài hạn.
- LXS-55 Fuzz 1.000 đời mọi đường vào: 0 event sai tuổi.
- LXS-56 Migration save cũ không đổi tuổi suy ra, giấy tờ, identity hay quota.

### Đồng thuận và agency đồng tính (LXS-57..70)

- LXS-57 NPC xu hướng không khớp đề nghị đồng tính: từ chối/hoãn lịch sự, vẫn làm bạn được, không phạt oan.
- LXS-58 NPC khớp xu hướng nhưng chemistry/trust thấp: hoãn, không mặc định đồng ý.
- LXS-59 NPC khớp + đủ điều kiện: tự chủ động/đồng ý theo cá tính; player từ chối thì NPC tôn trọng.
- LXS-60 Không suy diễn xu hướng từ outfit/nghề/archetype: đổi outfit không đổi quyết định nền.
- LXS-61 Coming out chỉ khi nhân vật chọn; gia đình/xã hội không tự biết qua màn khác.
- LXS-62 Đồng thuận rút giữa cảnh dừng ngay; aftercare/echo vẫn đúng, không phạt điểm vô lý.
- LXS-63 Kết hôn/sống chung không tự mở thân mật; mỗi lần vẫn cần đồng thuận phạm vi.
- LXS-64 Say/ép buộc/spam làm cảnh hoãn/dừng; quà/tiền không đổi quyết định từ chối thành đồng ý.
- LXS-65 Skip giữ nguyên cổng tuổi/đồng thuận/riêng tư/tránh thai/STI/aftercare.
- LXS-66 Dưới 18 mọi đường vào thân mật/creator/sex talk bị khóa, kể cả import/revert.
- LXS-67 Hôn nhân đồng tính ở nước công nhận và nước chưa công nhận cho nhánh thủ tục đúng luật từng nơi.
- LXS-68 Con cái cặp đồng tính qua nhận nuôi/hỗ trợ sinh sản đúng gene/nguồn gốc, không thụ thai vô lý.
- LXS-69 Reload/revert không reroll quyết định đồng ý/từ chối đã khóa.
- LXS-70 Fuzz 1.000 NPC: phân phối xu hướng hợp lý, 0 ca ép buộc, 0 mặc định chấp nhận toàn bộ.

### Identity và graph danh bạ (LXS-71..82)

- LXS-71 Cùng NPC mở S09/S10/S11/S12/event/ceremony: cùng mặt, tóc nền, da, dáng.
- LXS-72 Photoreal archetype khác mặt không bao giờ gán cho NPC có tên trong audit 100 lượt mở surface.
- LXS-73 Thiếu variant event: cutout đúng identity hoặc portrait đúng identity, không mặt khác.
- LXS-74 Outfit biển/chùa/công sở/cưới đúng dress code mà identity không đổi; dưới 18 không bikini gợi cảm.
- LXS-75 Crop profile/danh bạ/chat/dating/gia phả desktop+mobile: 0 mất đầu/chân/cằm, 0 nền trắng.
- LXS-76 Ca gốc tình một đêm trọn luồng desktop+mobile tới aftercare/callback, reload còn đúng NPC.
- LXS-77 Fuzz 1.000 chuỗi quan hệ: 0 mất NPC/orphan/duplicate/mismatch/reroll/xóa lặng lẽ.
- LXS-78 Block/ghost/từ chối liên lạc không tạo contact giả, không xóa Person/thread lịch sử.
- LXS-79 Gia phả Việt–Hàn 3 thế hệ: dual-flag, heritage 50/50 → 75/25, gene/avatar/tên lai đúng.
- LXS-80 Anh chị em mặc định không trùng identity; migration B/C→A không trùng mặt người thân.
- LXS-81 Import `.lifechar` giữ identity/gene/seed; pack xung đột ID bị preview chặn/hòa giải rõ.
- LXS-82 Screenshot CIL-SS-01..32 + identity proof sheet đạt 0 mismatch.

### Save, import, simulation và gate (LXS-83..96)

- LXS-83 Migration 6 fixture save cũ lái UI: đời/tiền/quota/identity/graph còn nguyên, idempotent.
- LXS-84 Import valid `.lifechar/.lifepack/.zip` thật qua UI, reload bền, chơi tiếp được.
- LXS-85 Tám fixture invalid bị chặn ở preview, rollback về đúng trạng thái trước import.
- LXS-86 Crash giữa transaction/checksum hỏng/quota đầy: shadow khôi phục, không xóa lặng lẽ.
- LXS-87 Revert/undo/nhánh: kết quả khóa theo nhánh, không farm chéo nhánh, không reroll.
- LXS-88 Shopping 17 danh mục screenshot + join 713 SKU runtime, mua/dùng/tặng/bán lại trọn.
- LXS-89 Cruise/map trọn tuyến→cabin→visa/vé→scene→cập cảng, must-stop hạn visa đúng.
- LXS-90 Ceremonies cưới/tang/tiệc lái trọn: ngân sách/RSVP/dress code/sự cố/đáp lễ/callback.
- LXS-91 BGM đúng bối cảnh, crossfade/ducking/mute/tab ẩn/lazy-load/credits/license gate trên UI thật.
- LXS-92 Repeat nguyên văn <5% mọi cửa sổ trượt 90 ngày; callback thật ≥75%, đúng hạn ≥95%.
- LXS-93 Simulation smoke 36 / chuyên sâu 390 / chính 360–480×10 năm / long-run 144×30 năm / holdout 240 báo phân phối + lát cắt xấu nhất.
- LXS-94 Monte Carlo thụ thai trần fecundability, hệ số dư tránh thai, STI riêng; không cộng dồn vượt trần sinh học.
- LXS-95 Network/console log tải lạnh + mở từng hub: 0 lỗi, 0 ảnh vỡ, 0 tràn ngang, 0 WebGL/GLB, lazy-load theo surface.
- LXS-96 Bảng điểm từng hệ + S01–S33 desktop/mobile kèm bằng chứng; mục <8,5 sửa tiếp, không nâng điểm bằng tài liệu.

---

## 13. Hành trình xuyên màn bắt buộc lái trọn (journey tests)

1. **Tình một đêm:** S09 làm quen → S11 chat → S10 đồng thuận → cảnh thân mật →
   lưu danh bạ → reload → S09/S11 còn đúng NPC → nhảy tuần aftercare/callback.
2. **Đồng tính agency:** S09 gặp NPC cùng giới → tín hiệu qua đối thoại → NPC
   đồng ý/hoãn/từ chối theo thông số → dating hoặc làm bạn → coming out tự chọn →
   hôn nhân/gia đình theo luật nước.
3. **Nghề và lương:** S22 ứng tuyển → S23 phỏng vấn → S24 routine tuần →
   nhảy tháng dừng kỳ lương → payslip → tiền vào đúng túi → S13 mua sắm.
4. **Tuổi lớn lên:** S03 sơ sinh → routine giám hộ → mầm non → trường → điện thoại
   đúng tuổi → sinh nhật 18 mở cổng trưởng thành, identity tiến hóa cùng người.
5. **Shopping tặng quà:** S13 chọn SKU → S14 mua → tặng NPC S10 → NPC dùng/mặc →
   callback, điểm cộng ít, không mua đồng thuận.
6. **Cruise/visa:** S19 map → S20 so sánh → S27 passport/visa/vé → S17/S18 cruise →
   must-stop hạn visa → outfit biển đúng identity → về nhà ledger khớp.
7. **Ceremony:** lên kế hoạch cưới/tang/tiệc → escrow cọc → RSVP từ graph →
   ngày lễ nhiều beat → tiền mừng/đáp lễ → ký ức/callback dài hạn.
8. **Thai kỳ/gia đình:** đồng thuận → tránh thai/% thụ thai → khám thai must-stop →
   sinh → khai sinh/gia phả/gene/tên → chăm con chiếm lịch/năng lượng thật.
9. **Nợ/đầu tư:** vay nhiều hệ bị DSR chặn → đầu tư thua lỗ thật → nợ lớn must-stop →
   trả nợ/khủng hoảng có đường phục hồi.
10. **Save/import/revert:** checkpoint → import valid/invalid → rollback → revert nhánh →
    quota/tiền/identity/graph không reroll, không farm chéo nhánh.

---

## 14. P0 đóng theo thứ tự và cổng >8,5

1. **Command bus + transaction nguyên tử + idempotency** cho quan hệ/danh bạ/tiền/quota;
   lái trọn ca gốc tình một đêm và fuzz graph 1.000 chuỗi.
2. **Agency đồng tính runtime:** thông số player/NPC, quyết định đối phương,
   riêng tư/coming out, fuzz 1.000 NPC 0 ép buộc.
3. **Lịch routine theo giờ + action duration/energy/calendar** mọi màn;
   Week/Year loop đo thật, must-stop 0 xuyên, log 100 jump.
4. **Một chuẩn quota vận hành** trong config version; chống farm xuyên
   reload/revert/đổi nhịp/hai tab/chia nhỏ jump.
5. **Identity resolver 0 mismatch** + screenshot CIL-SS; cấm archetype khác mặt.
6. **Age/consent fuzz 1.000 đời** mọi đường vào; 0 event sai tuổi, 0 lách 18+.
7. **Ledger tiền đủ túi** escrow/pending/collateral/frozen, DSR xuyên hệ,
   payslip đối soát, exploit probes 0 vi phạm.
8. **Migration/import file thật/rollback** + save crash/checksum/quota/hai tab.
9. **Telemetry repeat/callback + simulation dài** báo phân phối và lát cắt xấu nhất.
10. **Screenshot S01–S33 desktop/mobile** + bảng điểm từng màn; GitHub CI/Pages/license
    là blocker phát hành riêng cần quyền Workflows + Pages Source = GitHub Actions của user.

Chỉ tuyên bố >8,5 khi: 0 P0 mở; mọi hệ và S01–S33 đạt ≥8,6 riêng desktop/mobile
bằng E3/E4; LXS-01..96 đạt hoặc có ngoại lệ được user chấp nhận rõ; invariant
TX/TIME-X/MONEY-X/ENERGY-X/QUOTA-X/AGE-X/CONSENT-X/IDENTITY-X/GRAPH-X
không vi phạm trong fuzz/simulation. Hiện tại giữ **~7,4/10, trần 8,0**.
