# Một Đời · Lifeline — Hệ tổ chức sự kiện đời sống: hôn lễ, đám tang, đám tiệc

> Trạng thái: đặc tả nghiệm thu để builder triển khai, chưa phải bằng chứng đã tích hợp.
> Phạm vi: đính hôn, hôn lễ/đám cưới, đám tang/lễ tưởng niệm/giỗ, sinh nhật, tân gia,
> thôi nôi/đầy tháng, kỷ niệm cưới, tốt nghiệp, Tết/lễ hội, tiệc công ty, baby shower,
> chia tay/retirement và các tiệc đời sống tương đương.
> Bám nội dung hiện tại của Một Đời: cốt truyện 6 trụ cột, NPC có đời sống/ký ức/callback,
> lựa chọn đánh đổi, điểm cộng ít theo ngữ cảnh, sổ cái tiền một nguồn, độ khó/kinh tế khó,
> outfit theo event, photoreal cho hero/profile/dating/event, gia phả đa quốc gia/cờ/gene/tên lai,
> điện thoại mô phỏng, địa điểm đúng bối cảnh, save cá nhân IndexedDB, 18+ mặc định cho người lớn
> đồng thuận và tuyệt đối không sexualize người dưới 18.

## 0. Quan hệ với tài liệu hiện có

- `wedding-intimacy-scenes.md` vẫn là đặc tả sâu riêng cho hôn lễ + cảnh thân mật 18+
  (WED-01..45, INT-01..30). Tài liệu này là **engine sự kiện dùng chung** cho mọi đám/tiệc;
  hôn lễ dùng engine này cộng thêm chi tiết của tài liệu kia, không viết lại hai hệ song song.
- `event-context-outfits.md` (ECO-01..72) là chuẩn dress code/outfit; `adult-female-archetypes-personality.md`
  và `douyin-inspired-adult-style.md` là chuẩn cá tính/hình ảnh nữ trưởng thành.
- `mortality-six-pillars.md` là chuẩn tử vong/di chứng/cáo phó/thừa kế; đám tang ở đây nối tiếp
  hệ đó, không tự sinh cái chết vô cớ.
- `point-balance-context.md`, `money-time-balance.md`, `difficulty-balance.md`,
  `realistic-economy-class.md` là chuẩn điểm/tiền/thời gian/độ khó; mọi chi phí/quà/mừng/phúng điếu
  phải đi qua sổ cái chung.
- `family-nationality-flags.md`, `multinational-gene-random.md`, `mixed-heritage-names.md` là chuẩn
  heritage/cờ/tên lai khi hai gia đình khác quốc gia/văn hóa/tôn giáo.
- `phone-iphone-apps.md`, `locations-expansion.md`, `procedures-interactive.md` là chuẩn điện thoại,
  địa điểm và thủ tục giấy tờ liên quan (đăng ký kết hôn, khai tử, khai sinh, đặt chỗ, hợp đồng).

## 1. Nguyên tắc không được phá

### 1.1. Đám/tiệc là dự án đời sống, không phải nút bấm

- Không có luồng "bấm Tổ chức → trừ tiền → toast +hạnh phúc". Mỗi sự kiện là một dự án có
  giai đoạn: phát sinh lý do → lập kế hoạch → đặt chỗ/nhà cung cấp → mời khách/RSVP →
  chuẩn bị → ngày sự kiện nhiều beat → kết toán → ký ức/callback.
- Sự kiện nhỏ (sinh nhật gia đình 6 người) rút gọn được thành 3–5 quyết định; sự kiện lớn
  (cưới 300 khách, tang lễ nhiều ngày, tiệc công ty) phải có checklist, ngân sách, hợp đồng,
  rủi ro và hậu quả dài hạn tương xứng.
- Người chơi luôn có lựa chọn đánh đổi thật: rẻ mà ấm cúng / sang mà nợ; đông đủ họ hàng /
  riêng tư ít khách; đúng nghi lễ truyền thống / gọn nhẹ hiện đại; hoãn, thu nhỏ hoặc hủy
  đều có hệ quả xã hội/tài chính, không có đáp án hoàn hảo.

### 1.2. Sáu trụ cột cốt truyện áp vào mọi sự kiện

1. **Storylet khớp trạng thái:** nội dung đổi theo tuổi, quan hệ, tầng lớp, nơi sống, tôn giáo,
   sức khỏe, nợ, danh tiếng, lịch sử gia đình; không random tiệc cưới cho trẻ 8 tuổi hay
   baby shower cho người không mang thai/không được mời.
2. **NPC có đời sống/ký ức/callback:** khách mời nhớ mình được mời/không được mời, ngồi bàn nào,
   mừng bao nhiêu, bị say/bị xúc phạm/được cảm ơn; callback sau nhiều tháng/năm.
3. **Đánh đổi:** ngân sách, thời gian chuẩn bị, sức khỏe, quan hệ hai họ, danh tiếng, công việc.
4. **Nhịp vi mô–chu kỳ–bước ngoặt:** beat nhỏ trong ngày, sự kiện theo mùa/năm (Tết, giỗ, sinh nhật),
   bước ngoặt đời (cưới, tang, tốt nghiệp, retirement).
5. **Đời thường ấm áp xen kịch tính và khoảng lặng:** bữa cơm gia đình, phút mặc niệm, lời chúc
   vụng về; không phải beat nào cũng biến cố.
6. **Bản sắc tích lũy:** cách tổ chức đám/tiệc thành danh tiếng gia đình ("nhà này hiếu khách",
   "cưới sang mà nợ", "tang lễ chu đáo", "tiệc công ty keo kiệt") và hiện trong môi trường/ảnh/kỷ niệm.

### 1.3. Điểm, tiền, thời gian

- Điểm quan hệ/tinh thần cộng **ít theo ngữ cảnh**: thường +0–2, đúng sở thích/ý nghĩa +2–4,
  bước ngoặt hiếm +5–8, trần hệ thống +10; lặp lại giảm dần, trần ngày/tuần, chống farm
  (tổ chức tiệc mỗi tuần không cộng dồn vô hạn).
- Mọi khoản chi/thu qua **sổ cái tiền một nguồn**: đặt cọc, thanh toán đợt, tiền mừng/phúng điếu,
  quà hiện vật quy giá trị, hoàn cọc, phạt hủy, vay/ trả nợ sau sự kiện. Không tạo tiền từ hư không:
  tiền mừng của khách là chuyển giao xã hội có nghĩa vụ đáp lễ tương lai, không phải thu nhập farm được.
- Chuẩn bị tốn **thời gian game thật**: đi xem địa điểm, thử đồ, họp gia đình, làm giấy tờ;
  nhảy thời gian tới ngày sự kiện phải dừng ở mustStop (hạn cọc, RSVP chốt, ngày diễn ra).
- Độ khó cao: giá nhà cung cấp biến động, khách hủy sát ngày, thời tiết xấu, họ hàng khó tính
  thường xuyên hơn; độ khó thấp vẫn giữ hệ quả nhưng khoan dung hơn.

### 1.4. Hình ảnh và outfit

- Hero/profile/dating/event dùng **photoreal/semi-photorealistic**; catalog số lượng lớn giữ painted.
  Ảnh sự kiện nguyên khung phải đúng bối cảnh, không đặt nguyên khung lên scene khác, không nền trắng trống.
- Outfit resolver theo ECO: an toàn/tuổi → hard dress code → vai trò (cô dâu/chú rể/chủ tang/khách) →
  tôn giáo/văn hóa → thời tiết/mùa → ngân sách/tủ đồ → mục tiêu xã hội → cá tính/mood.
- Nữ trưởng thành 18+ có thể cute/quyến rũ/cá tính mạnh kiểu Douyin-inspired nguyên bản ở tiệc tối,
  hẹn hò, red carpet; nhưng **chùa/nhà thờ/tang lễ/công sở chính thức luôn đúng dress code lịch sự**.
  Dưới 18 luôn đúng tuổi, kín đáo, không sexualize ở mọi surface.
- Giữ nguyên `identity_id + gene_id + seed` khi đổi outfit/makeup; con lai có thể phối văn hóa hai nước
  mà không bị ép mặc đồ truyền thống.

### 1.5. Văn hóa/tôn giáo/quốc gia

- Nghi lễ theo **quốc gia nơi sống + heritage hai bên + tôn giáo/tín ngưỡng của nhân vật và gia đình**,
  không áp một mẫu Việt Nam cho mọi nước và không random nghi lễ sai bối cảnh.
- Tôn giáo là lựa chọn của nhân vật/gia đình, có thể không tôn giáo/lễ dân sự; NPC tôn trọng hoặc
  xung đột theo tính cách, nhưng game không phán xét đức tin và không biến nghi lễ thành trò cười.
- Hôn nhân/tang lễ đa quốc gia: hai nghi lễ, hai ngôn ngữ thiệp, cờ hai nước trên gia phả/ảnh,
  tên lai/họ cha-mẹ-kép hiển thị đúng từng bối cảnh.

## 2. Catalog loại sự kiện

| Mã | Sự kiện | Kích hoạt | Quy mô điển hình | Chuẩn bị trước | Lặp lại |
|---|---|---|---|---|---|
| CER-ENGAGE | Đính hôn/lễ ăn hỏi/dạm ngõ | Cầu hôn được chấp nhận, hai họ đồng ý | 10–80 khách | 1–8 tuần | Theo quan hệ |
| CER-WED | Hôn lễ/đám cưới | Đính hôn/đăng ký kết hôn | 20–600 khách | 1–12 tháng | Theo hôn nhân |
| CER-FUNERAL | Đám tang/lễ tưởng niệm | NPC/nhân vật qua đời theo hệ tử vong | 20–500 khách | 0–7 ngày (khẩn) | Theo ca tử vong |
| CER-MEMORIAL | Giỗ/tưởng niệm năm | Ngày mất hằng năm, mốc 49/100 ngày, 1/3 năm | 5–60 khách | 1–4 tuần | Hằng năm |
| CER-BIRTHDAY | Sinh nhật | Ngày sinh nhân vật/NPC thân | 2–100 khách | 0–4 tuần | Hằng năm, mốc tròn đặc biệt |
| CER-HOUSE | Tân gia | Mua/thuê nhà mới, sửa nhà xong | 5–80 khách | 1–4 tuần | Theo nhà |
| CER-BABY100 | Đầy tháng/thôi nôi | Con sinh ra đủ 1 tháng/1 tuổi | 10–100 khách | 1–4 tuần | Theo con |
| CER-ANNIV | Kỷ niệm cưới | 1/5/10/25/50 năm hôn nhân | 2–100 khách | 0–8 tuần | Mốc năm |
| CER-GRAD | Tốt nghiệp | Hoàn thành cấp học/chứng chỉ lớn | 5–200 khách | 1–8 tuần | Theo bằng cấp |
| CER-TET | Tết/lễ hội mùa | Lịch quốc gia/tôn giáo/nơi sống | Gia đình–cộng đồng | 1–6 tuần | Hằng năm |
| CER-COMPANY | Tiệc công ty/year-end/team building | Nghề/công ty, thăng chức, dự án xong | 10–1000 người | 2–12 tuần | Theo năm/dự án |
| CER-BABYSHOWER | Baby shower/gender reveal (tùy chọn) | Mang thai, bạn bè tổ chức | 5–50 khách | 2–6 tuần | Theo thai kỳ |
| CER-FAREWELL | Chia tay/retirement | Nghỉ việc, chuyển nơi sống, về hưu | 5–200 khách | 1–6 tuần | Theo mốc nghề |
| CER-REUNION | Họp mặt gia đình/bạn cũ | Gia phả lớn, bạn học cũ, di cư về thăm | 10–200 khách | 2–12 tuần | Theo năm/mốc |

Quy tắc catalog:

- Mỗi loại có biến thể **thân mật / tiêu chuẩn / lớn / xa xỉ** và biến thể theo tầng lớp;
  nghèo vẫn tổ chức được đám ấm cúng, giàu không tự động hạnh phúc hơn.
- Sự kiện do NPC tổ chức và mời người chơi đi dự cũng dùng cùng engine (vai khách), không chỉ
  sự kiện người chơi chủ trì.
- Sự kiện bị từ chối/hoãn/hủy vẫn ghi ký ức và hệ quả; không xóa khỏi lịch sử.

## 3. Engine dự án sự kiện dùng chung

### 3.1. Máy trạng thái

`proposed → planning → booking → invitations → preparation → rehearsal(optional) → event_day → settlement → memory/callback`
Nhánh phụ: `postponed`, `scaled_down`, `cancelled`, `attended_as_guest`, `missed`.

- Mỗi chuyển trạng thái có điều kiện, hạn chót và hệ quả; quá hạn cọc/RSVP/chốt thực đơn
  tự sinh nhắc việc qua điện thoại và storylet xử lý, không im lặng bỏ qua.
- Seed deterministic theo `save_seed + event_id`; reload/revert/import không reroll khách,
  thời tiết, sự cố hay tiền mừng của cùng một sự kiện đã chốt.
- Idempotency: bấm đúp, tua nhanh, Skip không nhân đôi chi phí/quà/điểm; kết toán chỉ chạy một lần.

### 3.2. Checklist lập kế hoạch

Checklist sinh theo loại sự kiện/quy mô/văn hóa, mỗi mục có: người phụ trách (người chơi/bạn đời/
cha mẹ/đồng nghiệp/wedding planner), hạn, chi phí dự kiến, trạng thái, phụ thuộc.

Nhóm việc chuẩn:

1. Chốt lý do, ngày giờ, quy mô, phong cách, ngân sách trần và nguồn tiền (tiết kiệm/vay/gia đình hỗ trợ).
2. Địa điểm + phương án mưa/thời tiết; giấy phép nếu dùng không gian công cộng.
3. Danh sách khách, phân nhóm (họ nội/họ ngoại/bạn/đồng nghiệp/VIP), thiệp, RSVP, sơ đồ bàn/chỗ ngồi.
4. Nhà cung cấp: ẩm thực, trang trí/hoa, âm thanh/ánh sáng, MC/dẫn chương trình, chụp/quay,
   trang phục/makeup, xe đưa đón, bánh, quà cảm ơn, an ninh/vệ sinh nếu lớn.
5. Nghi lễ: người chủ trì, trình tự, vật phẩm nghi lễ, diễn tập, phiên dịch nếu hai ngôn ngữ.
6. Trang phục chủ nhân/khách VIP, dress code ghi trên thiệp, thuê/mua/mượn/tailor từ Shopping/tủ đồ.
7. Hậu cần: đi lại, chỗ đậu xe, phòng chờ/phòng thay đồ, trẻ em/người già/khuyết tật tiếp cận,
   ăn kiêng/dị ứng/tôn giáo trong thực đơn, rượu bia và lái xe an toàn.
8. Dự phòng sự cố: quỹ dự phòng 5–15% ngân sách, danh bạ nhà cung cấp thay thế, kế hoạch hoãn/hủy.
9. Sau sự kiện: cảm ơn khách, trả đồ thuê, thanh toán còn lại, chia ảnh, ghi sổ mừng/phúng điếu,
   xử lý khiếu nại/đồ thất lạc.

### 3.3. Vai trò người chơi

- **Chủ trì:** quyết định chính, chịu chi phí/danh tiếng.
- **Đồng chủ trì:** chia việc và xung đột ý kiến với bạn đời/gia đình/đồng nghiệp.
- **Khách mời:** nhận thiệp, RSVP, chọn quà/mừng, outfit, đi dự hoặc từ chối có lý do,
  tương tác tại sự kiện, nghĩa vụ đáp lễ.
- **Người hỗ trợ:** phù dâu/phù rể, MC, bê tráp, khiêng quan, phát biểu, biểu diễn; tốn thời gian,
  tăng quan hệ ít nhưng có ký ức mạnh.
- **Không được mời:** biết tin qua NPC/mạng xã hội, lựa chọn chúc mừng/ghen/tỏ thái độ;
  hệ quả quan hệ thật, không chỉ thông báo.

## 4. Ngân sách, nhà cung cấp, hợp đồng

### 4.1. Mô hình ngân sách

- Ngân sách trần + dự toán từng hạng mục + đã cọc + đã trả + còn nợ + dự phòng; cảnh báo vượt trần
  theo mức 80%/100%/120% với lựa chọn cắt giảm/vay/xin hỗ trợ/thu nhỏ.
- Giá theo thành phố/quốc gia/mùa cao điểm (mùa cưới, Tết, cuối năm), quy mô khách, tầng lớp địa điểm;
  báo giá có hạn, đặt muộn giá tăng, đặt sớm giảm nhưng rủi ro đổi kế hoạch.
- Nguồn tiền: tiết kiệm, thu nhập, gia đình hai bên đóng góp (kèm điều kiện/áp lực), vay ngân hàng/
  vay người thân, bán tài sản, công ty tài trợ (tiệc công ty). Mỗi nguồn ghi sổ cái và quan hệ.
- Độ khó/kinh tế: tiệc xa xỉ vượt khả năng tạo nợ thật, lãi, áp lực trả sau sự kiện; không có
  "tiền mừng bù hết" đảm bảo.

### 4.2. Nhà cung cấp

- Mỗi nhà cung cấp là NPC/doanh nghiệp có: đánh giá, giá, phong cách, lịch trống, độ tin cậy,
  điều khoản cọc/hủy/hoàn, khả năng phục vụ quy mô/văn hóa/thực đơn đặc biệt.
- So sánh tối thiểu 3 báo giá cho hạng mục lớn; thương lượng bằng tương tác nhiều lượt
  (giá, tặng kèm, giờ phục vụ, điều khoản hủy) chứ không một nút giảm giá.
- Hợp đồng ghi rõ: ngày giờ, địa điểm, số khách tối thiểu/tối đa, hạng mục, cọc, lịch thanh toán,
  phạt hủy hai phía, phương án thời tiết, trách nhiệm sự cố. Hủy/hoãn áp đúng điều khoản đã ký.
- Nhà cung cấp kém có thể đến muộn, sai thực đơn, âm thanh hỏng; nhà cung cấp tốt cứu sự cố.
  Đánh giá sau sự kiện ảnh hưởng lần đặt sau và danh tiếng trong thành phố.

### 4.3. Chống farm tài chính/xã hội

- Tiền mừng/quà không vượt trần hợp lý theo quan hệ/tầng lớp/địa phương; khách giàu mừng nhiều
  kèm kỳ vọng đáp lễ lớn, không phải máy in tiền.
- Tổ chức sự kiện lặp vô cớ (sinh nhật nhiều lần/năm, tân gia không đổi nhà) bị khách nhận ra,
  giảm tham dự/mừng và mất danh tiếng.
- Quà hiện vật vào kho tài sản thật, dùng/tặng lại/bán được với giá trị khấu hao; không quy đổi
  100% thành tiền mặt tức thì.
- Sổ nghĩa vụ xã hội: ai mừng/phúng điếu bao nhiêu, khi nào nhà mình đáp lễ; quên đáp lễ
  khi nhà họ có đám là callback quan hệ.

## 5. Địa điểm, khách mời, thiệp, RSVP

### 5.1. Địa điểm

- Địa điểm đúng bối cảnh chi tiết: nhà riêng/sân vườn, nhà hàng, khách sạn, trung tâm tiệc cưới,
  chùa/nhà thờ/đền/thánh đường, bãi biển, resort, du thuyền/đảo, công ty, trường học, nhà tang lễ,
  nghĩa trang/nhà hỏa táng, công viên, quán cafe, rooftop.
- Thuộc tính: sức chứa, giá thuê, giờ giới nghiêm tiếng ồn, bếp/catering ngoài, bãi xe, tiếp cận
  người già/khuyết tật, phương án mưa, trang trí cho phép, rượu bia cho phép, khoảng cách khách di chuyển.
- Địa điểm xa/đảo/du thuyền nối hệ du lịch: vé, visa nếu quốc tế, phòng nghỉ khách, biển động/hủy chuyến.

### 5.2. Danh sách khách và RSVP

- Khách lấy từ gia phả/danh bạ/đồng nghiệp/bạn bè thật; mỗi khách có quan hệ, tuổi, nơi sống,
  sức khỏe, lịch bận, khả năng di chuyển, ăn kiêng, mâu thuẫn với khách khác, mức thân thiết.
- Mời theo nhóm và mức ưu tiên; giới hạn sức chứa buộc cắt danh sách và hệ quả người bị cắt.
- RSVP nhiều trạng thái: chưa gửi, đã gửi, đã xem, nhận lời, từ chối có lý do, có thể, nhận lời +1,
  đổi ý sát ngày, không phản hồi. Nhắc RSVP qua điện thoại có cooldown, nhắc quá nhiều gây khó chịu.
- Sơ đồ bàn/chỗ ngồi: xếp họ hàng, bạn bè, đồng nghiệp, VIP, người mâu thuẫn tách bàn,
  người già gần lối đi, trẻ em bàn riêng; xếp sai sinh beat khó xử/callback.
- Khách không mời mà đến, khách mời không đến, khách đến muộn/say/gây rối là sự cố có xử lý.

### 5.3. Thiệp mời

- Thiệp giấy, thiệp điện tử/QR, tin nhắn điện thoại, gọi điện mời trực tiếp (họ hàng lớn tuổi
  coi trọng lời mời trực tiếp ở nhiều văn hóa).
- Nội dung thiệp: tên chủ nhân theo đúng thứ tự họ/tên văn hóa, hai ngôn ngữ nếu cần, ngày giờ,
  địa điểm/bản đồ, dress code, RSVP hạn, thông tin mừng/quà (tế nhị theo văn hóa), ghi chú trẻ em/+1,
  cờ/màu sắc/họa tiết hai nước nếu đa quốc gia.
- Thiết kế thiệp chọn mẫu, màu, font, ảnh photoreal của chủ nhân; in ấn tốn tiền/thời gian,
  thiệp điện tử rẻ nhưng một số khách lớn tuổi không xem được.

## 6. Nghi lễ theo quốc gia/tôn giáo/văn hóa

Ma trận nghi lễ tối thiểu phải có dữ liệu, không hard-code một nước:

- **Việt Nam:** dạm ngõ, ăn hỏi (tráp, bê tráp), lễ gia tiên, rước dâu, tiệc cưới; đầy tháng/thôi nôi
  cúng mụ, tân gia cúng nhập trạch, giỗ theo ngày âm, tang lễ phật giáo/công giáo/không tôn giáo,
  phúng điếu, đội tang, đưa tang, cúng 49/100 ngày.
- **Hàn Quốc:** pyebaek, hanbok, lễ cưới hiện đại + truyền thống, doljanchi thôi nôi chọn đồ vật,
  tang lễ 3 ngày, jesa giỗ.
- **Nhật Bản:** lễ cưới shinto/christan-style/dân sự, kimono, tiền mừng phong bì, tang lễ phật giáo,
  shichi-go-san cho trẻ, lễ trưởng thành.
- **Trung Hoa/Đông Nam Á:** trà lễ, áo dài/hanbok/kimono/lehenga/qipao theo đúng nước, lì xì/mừng tuổi,
  Tết Nguyên đán/Seollal/Songkran/Thingyan/Diwali/Eid/Christmas tùy nơi sống và gia đình.
- **Phương Tây/đa tôn giáo:** lễ nhà thờ/dân sự/bãi biển, vows cá nhân, phù dâu/phù rể, registry quà,
  baby shower, retirement party, funeral home/cremation/burial, eulogy.
- **Hồi giáo/Ấn Độ giáo/Do Thái giáo và tôn giáo khác:** nghi lễ, trang phục, thực đơn halal/chay,
  tách giới nếu gia đình chọn, ngày lễ riêng; dữ liệu phải tôn trọng và có lựa chọn lễ dân sự/gọn nhẹ.
- **Không tôn giáo:** lễ dân sự, tiệc thân mật, tưởng niệm bằng ảnh/nhạc/kể chuyện.

Quy tắc:

- Xung đột hai họ khác tôn giáo/văn hóa là storylet thương lượng nhiều lượt, có phương án hai nghi lễ,
  nghi lễ dung hợp, hoặc lễ dân sự + tiệc; không bên nào tự động thắng.
- Vật phẩm nghi lễ mua/thuê/mượn thật (tráp, nhẫn, nến, hoa, bàn thờ gia tiên, ảnh thờ, vòng hoa phúng viếng).
- Ngôn ngữ dẫn lễ/phát biểu theo khách; phiên dịch thuê hoặc nhờ người thân, sai sót dịch là beat nhẹ
  nếu phù hợp, không chế giễu văn hóa.

## 7. Chi tiết từng loại sự kiện

### 7.1. Đính hôn, dạm ngõ, ăn hỏi

- Điều kiện: cầu hôn/đồng thuận hai người, gia đình hai bên biết; có thể đính hôn riêng tư không lễ.
- Quyết định: nhẫn đính hôn từ Shopping, gặp hai họ, sính lễ/tráp theo văn hóa và khả năng,
  ngày cưới dự kiến, ở đâu sau cưới, tài chính chung, con cái, tôn giáo con cái nếu khác đạo.
- Beat: hai họ gặp nhau, hỏi han nghề/thu nhập/nhà cửa, thương lượng sính lễ, chụp ảnh hai họ,
  người thân phát biểu, xung đột kỳ vọng.
- Hệ quả: trạng thái đính hôn mở checklist cưới, áp lực ngày cưới, hủy đính hôn có hệ quả quan hệ/
  tài chính/danh tiếng và xử lý nhẫn/sính lễ.

### 7.2. Hôn lễ/đám cưới

Dùng toàn bộ `wedding-intimacy-scenes.md` cộng engine này:

- Lễ chính + tiệc có thể tách ngày/địa điểm (gia tiên buổi sáng, tiệc tối; lễ ở quê, tiệc ở thành phố;
  hai nước hai tiệc). Đăng ký kết hôn là thủ tục riêng, có thể trước/sau lễ.
- Vai trò: cô dâu/chú rể (mọi giới), phù dâu/phù rể, bê tráp, MC, người phát biểu, cha mẹ hai bên.
- Beat ngày cưới: chuẩn bị/makeup, rước dâu/đón khách, nghi lễ, trao nhẫn, phát biểu, tiệc,
  cắt bánh, tung hoa, khiêu vũ/biểu diễn, chào bàn, chụp ảnh, tiễn khách, kết toán tiền mừng.
- Đêm động phòng/trăng mật nối hệ thân mật 18+ đồng thuận, fade-to-black; kết hôn không tự động
  là đồng thuận. Sau cưới: tài sản chung, nợ cưới, sổ mừng, cảm ơn khách, ảnh cưới vào album/gia phả.

### 7.3. Đám tang, lễ tưởng niệm, giỗ

- Kích hoạt từ hệ tử vong: nguyên nhân, tuổi, hoàn cảnh, di chúc/nguyện vọng người mất,
  bảo hiểm, thừa kế, người chịu tang chính. Không biến cái chết thành sự kiện farm tiền phúng điếu.
- Quyết định khẩn: nơi tổ chức (nhà/nhà tang lễ/chùa/nhà thờ), hình thức an táng/hỏa táng,
  ngày giờ theo văn hóa/tôn giáo và lịch nhà tang lễ/nghĩa trang, cáo phó, vòng hoa, đội tang,
  thực đơn đãi khách, xe đưa tang, mộ/phần mộ/nơi gửi tro.
- Beat: báo tin cho họ hàng, đón khách viếng, phúng điếu/sổ tang, lễ truy điệu/cầu siêu/cầu nguyện,
  phát biểu tưởng niệm, đưa tang, hạ huyệt/hỏa táng, cảm ơn, bữa cơm sau tang, khoảng lặng gia đình.
- Khách viếng theo quan hệ/khoảng cách/sức khỏe; người không đến được gửi phúng điếu/tin nhắn/hoa.
  Mâu thuẫn gia đình, tranh chấp thừa kế, người cũ xuất hiện là storylet nhạy cảm, xử lý tôn trọng.
- Sau tang: giỗ 49/100 ngày, giỗ năm, tảo mộ, bàn thờ/ảnh thờ trong nhà, callback ký ức người mất,
  grief của nhân vật/NPC ảnh hưởng mood/sức khỏe/công việc theo thời gian, có hỗ trợ tâm lý.
- Dress code tang lễ luôn trang trọng/kín đáo đúng văn hóa (đen/trắng/khăn tang theo nơi);
  tuyệt đối không outfit gợi cảm/sexualize ở tang lễ.

### 7.4. Sinh nhật

- Mốc thường: tiệc nhỏ, quà đúng sở thích, lời chúc NPC chủ động qua điện thoại.
- Mốc tròn/đặc biệt: 1, 10, 18, 20, 30, 40, 50, 60, 70, 80, 90, 100 tuổi; lễ trưởng thành theo nước,
  mừng thọ người già, sinh nhật trẻ em đúng tuổi (bánh, trò chơi, bạn cùng lớp, phụ huynh).
- Quên sinh nhật người thân/bạn đời là callback quan hệ; tổ chức bất ngờ cần giữ bí mật và rủi ro lộ.
- Quà/mừng theo quan hệ; tiệc xa xỉ vay nợ có hệ quả như mọi sự kiện.

### 7.5. Tân gia

- Kích hoạt khi mua/thuê nhà mới hoặc sửa lớn; nối hồ sơ nhà, nội thất, hàng xóm mới.
- Nghi lễ nhập trạch/cúng nhà theo văn hóa/tôn giáo hoặc tiệc ra mắt nhà hiện đại; tour xem nhà,
  quà tân gia (cây, đồ bếp, tranh), hàng xóm sang chào, tiếng ồn làm phiền hàng xóm.
- Ảnh nhà trước/sau, danh tiếng khu dân cư, quan hệ hàng xóm mở storylet về sau.

### 7.6. Đầy tháng, thôi nôi, baby shower

- Đầy tháng/thôi nôi theo văn hóa: cúng mụ, chọn đồ vật dự đoán nghề (doljanchi/bốc đồ thôi nôi)
  chỉ là vui/ký ức, không khóa nghề tương lai của trẻ.
- Baby shower do bạn bè/gia đình tổ chức, registry quà em bé, trò chơi nhẹ; gender reveal là tùy chọn,
  có thể từ chối; không ép tiết lộ giới tính/thông tin y tế.
- Trẻ em luôn đúng tuổi/kín đáo; chi phí/ quà vào kho đồ em bé thật, dùng được khi chăm con.

### 7.7. Kỷ niệm cưới

- Mốc 1/5/10/25/50/60 năm: ăn tối riêng, tiệc gia đình, làm lại lời thề, du lịch, album ảnh cưới cũ,
  con cháu tổ chức bất ngờ. Quên kỷ niệm là callback; quan hệ đang rạn nứt thì tiệc lớn không tự hàn gắn.

### 7.8. Tốt nghiệp

- Lễ trường, áo mũ tốt nghiệp, gia đình dự, chụp ảnh, tiệc mừng, quà, định hướng nghề/học tiếp.
- Nối hệ giáo dục: GPA/học bạ, học bổng, nợ học phí, bạn cùng lớp, giáo viên ký ức.
- Tốt nghiệp muộn/vừa làm vừa học/trường nghề vẫn được tôn trọng như đại học.

### 7.9. Tết và lễ hội mùa

- Lịch theo quốc gia/tôn giáo/nơi sống: Tết Nguyên đán, Seollal, Songkran, Diwali, Eid, Christmas,
  New Year, Trung thu, lễ hội địa phương; di cư xa quê có lựa chọn về quê/gọi video/gửi quà.
- Chuẩn bị: dọn nhà, mua sắm Tết, quà biếu cha mẹ/họ hàng/sếp, lì xì/mừng tuổi theo khả năng,
  mâm cúng/bữa cơm đoàn viên, đi chùa/nhà thờ/lễ hội, pháo hoa/trò chơi dân gian.
- Áp lực chi tiêu Tết, họ hàng hỏi lương/hôn nhân/con cái, kẹt xe/vé tàu máy bay, tăng ca Tết;
  điểm/tiền theo chuẩn chống farm, lì xì trẻ em là nghĩa vụ xã hội có trần hợp lý.

### 7.10. Tiệc công ty, year-end, team building

- Ngân sách công ty hoặc tự bỏ tiền tùy vai trò; sếp/đồng nghiệp NPC thật, KPI/danh tiếng nghề.
- Beat: phát biểu, trao thưởng, văn nghệ, bốc thăm, ăn uống, rượu bia và ranh giới nơi làm việc,
  đồng nghiệp say/gây rối, cơ hội networking, tin đồn sau tiệc.
- Quấy rối/ép uống là hành vi có hệ quả, người chơi được từ chối/báo cáo; thân mật 18+ chỉ ngoài
  bối cảnh quyền lực và đồng thuận rõ, không dùng tiệc công ty để farm quan hệ.

### 7.11. Chia tay, retirement, họp mặt

- Chia tay chuyển việc/chuyển nơi sống/du học: quà lưu niệm, lời chúc, giữ liên lạc qua điện thoại,
  quan hệ xa dần hoặc callback gặp lại.
- Retirement: mốc nghề, lương hưu/bảo hiểm, đồng nghiệp nhiều thế hệ, phát biểu, kế hoạch sau hưu;
  nối hệ payroll/hưu trí và sức khỏe tuổi già.
- Họp mặt gia đình/bạn cũ: gia phả nhiều thế hệ, ảnh cũ, người vắng mặt/đã mất được nhắc,
  xung đột cũ và hòa giải.

## 8. Ngày sự kiện: timeline nhiều beat tương tác

### 8.1. Cấu trúc beat

Mỗi sự kiện có timeline theo giờ game, tối thiểu:

- Sự kiện nhỏ: 3–5 beat. Trung bình: 6–10 beat. Lớn/bước ngoặt: 10–16 beat.
- Beat gồm: mở màn/đón khách, nghi lễ chính, tương tác khách quan trọng, ăn uống/biểu diễn,
  khoảnh khắc cảm xúc/khoảng lặng, sự cố hoặc cơ hội, chụp ảnh, kết thúc/tiễn khách.
- Mỗi beat là tương tác thật: chọn cách xử lý, giọng điệu, người nói chuyện, quà/phát biểu,
  hoặc mini-interaction phù hợp; không chỉ bấm "Tiếp" đọc tường chữ.
- Chế độ **Chậm** chơi từng beat; **Nhanh** gộp beat phụ; **Skip** qua tóm tắt nhưng không bỏ qua
  quyết định quan trọng, chi phí, đồng thuận, dress code hard, hay hệ quả sự cố lớn.
- Đồng hồ game chạy trong sự kiện; tự pause ở quyết định quan trọng; khách đến/rời theo lịch riêng.

### 8.2. Tương tác khách trong sự kiện

- Chọn 1–3 khách trọng điểm mỗi beat để nói chuyện sâu; khách còn lại tạo không khí bằng vignette.
- Thoại theo cá tính/quan hệ/ký ức: họ hàng hỏi han, bạn cũ ôn chuyện, đồng nghiệp networking,
  người cũ xuất hiện, trẻ em chạy nhảy, người già kể chuyện.
- Rượu bia: mức say theo lượng uống/sức khỏe/tuổi; say gây beat vui hoặc rủi ro, lái xe sau uống
  là lựa chọn nguy hiểm có hệ quả pháp lý/tai nạn, game luôn gợi ý taxi/người lái hộ.
- Chụp ảnh: chọn nhóm chụp, pose, background; ảnh photoreal hero lưu album, chia sẻ mạng xã hội
  có quyền riêng tư của khách/trẻ em.

### 8.3. Sự cố và cơ hội

Kho sự cố theo loại sự kiện, xác suất theo chuẩn bị/độ khó/thời tiết/nhà cung cấp:

- Thời tiết mưa/bão/nắng nóng, mất điện, âm thanh hỏng, nhà cung cấp muộn/sai món, khách hủy/đến đông hơn,
  trẻ em khóc, người già mệt, say gây rối, mất đồ, xe hỏng, MC vắng, bánh hỏng, hoa héo.
- Tang lễ: khách viếng đông quá sức chứa, tranh chấp chỗ ngồi/thứ tự viếng, mưa khi đưa tang,
  người thân suy sụp cần chăm sóc; xử lý luôn tôn trọng, không hài hước hóa nỗi đau.
- Cơ hội: khách VIP giúp nghề, họ hàng hòa giải, bạn cũ thành cơ hội kinh doanh/hẹn hò 18+,
  nhà cung cấp tặng thêm, ảnh đẹp lan truyền tăng danh tiếng.
- Chuẩn bị tốt giảm xác suất/thiệt hại sự cố; quỹ dự phòng và nhà cung cấp thay thế mở lựa chọn cứu sự kiện.

## 9. Quà, tiền mừng, phúng điếu, sổ nghĩa vụ

- Hình thức theo văn hóa: phong bì tiền mừng, chuyển khoản/QR, quà hiện vật, registry, vòng hoa,
  phúng điếu, lì xì, quà biếu Tết, quà tân gia/sinh nhật/tốt nghiệp.
- Mức mừng gợi ý theo quan hệ/tầng lớp/địa phương/chi phí tiệc; mừng ít vì nghèo không bị phán xét
  nếu quan hệ tốt, mừng nhiều để phô trương có hệ quả kỳ vọng.
- Sổ ghi: người tặng, quan hệ, hình thức, giá trị, ngày, sự kiện, đã cảm ơn chưa, nghĩa vụ đáp lễ.
- Cảm ơn khách sau sự kiện qua điện thoại/thiệp; quên cảm ơn khách VIP/họ hàng lớn tuổi là callback nhẹ.
- Quà đúng sở thích tăng quan hệ ít (+2–4), quà sai gu/trùng lặp giảm hiệu quả; quà đắt không mua
  đồng thuận/thân mật và không xóa xung đột lớn.

## 10. Ký ức, danh tiếng, callback, ảnh kỷ niệm

- Mỗi sự kiện tạo **hồ sơ kỷ niệm**: ngày, địa điểm, chủ nhân, khách chính, ảnh hero photoreal,
  khoảnh khắc đáng nhớ, sự cố, tổng chi, tiền mừng/phúng điếu, cảm xúc chủ đạo.
- Album gia đình/Life Recap/timeline đời hiển thị sự kiện theo chương đời; gia phả gắn ảnh cưới,
  ảnh đầy tháng/thôi nôi, ảnh mừng thọ, ảnh tang/tưởng niệm đúng người.
- NPC callback: nhắc tiệc cưới khi kỷ niệm, nhắc tang lễ khi giỗ, nhắc sinh nhật bị quên,
  nhắc tiệc công ty khi thăng chức, nhắc tân gia khi sang chơi.
- Danh tiếng gia đình/cá nhân cập nhật theo chất lượng tổ chức, độ hào phóng hợp lý, chu đáo,
  sự cố xử lý tốt/xấu; danh tiếng ảnh hưởng lời mời, nhà cung cấp, quan hệ họ hàng, nghề.
- Ảnh chia sẻ mạng xã hội: lượt thích/bình luận NPC theo danh tiếng, quyền riêng tư, trẻ em cần
  phụ huynh đồng ý, tang lễ mặc định không chia sẻ công khai.

## 11. UI/UX và điện thoại

Màn hình tối thiểu, desktop/mobile không tràn ngang, giữ trạng thái:

1. **Lịch sự kiện:** sắp tới, đang chuẩn bị, đã qua; nhắc hạn cọc/RSVP/đi dự.
2. **Dự án sự kiện:** checklist, ngân sách, khách/RSVP, nhà cung cấp/hợp đồng, địa điểm, outfit,
   nghi lễ, timeline ngày sự kiện, sổ mừng/phúng điếu, album.
3. **Tạo sự kiện:** chọn loại, ngày, quy mô, phong cách, ngân sách; gợi ý theo hoàn cảnh,
   không ép tổ chức lớn.
4. **Thiệp/RSVP:** xem thiệp, gửi, nhắc, nhận lời/từ chối, +1, ăn kiêng, bản đồ địa điểm.
5. **Ngày sự kiện:** scene 2D đúng bối cảnh, avatar/NPC photoreal hero, beat tương tác,
   Chậm/Nhanh/Skip, đồng hồ game, khách trọng điểm.
6. **Kết toán/kỷ niệm:** chi phí, mừng/phúng điếu, nợ còn lại, ảnh, cảm ơn khách, callback dự kiến.
7. **Điện thoại:** app Lịch, Tin nhắn, Mạng xã hội, Ngân hàng, Ảnh, Bản đồ, Ghi chú checklist;
   thông báo RSVP/cọc/sự cố qua banner/badge, trả lời nhanh.

- Header đồng hồ gọn như chuẩn hiện tại; sự kiện sắp diễn ra hiện chip nhắc không che nội dung.
- Accessibility: chữ đọc được, tương phản, không nhấp nháy, giảm chuyển động, nút đủ lớn mobile.

## 12. Dữ liệu và trạng thái

Trường tối thiểu của một sự kiện (tên trường gợi ý cho builder):

```text
event_id, type, subtype, status, host_ids[], honoree_ids[], role_of_player,
start_datetime, timezone, venue_id, city/country, scale_tier, style_tags[],
culture_profile {countries[], religions[], languages[], heritage_flags[]},
budget {cap, estimated, deposits_paid, paid, owed, contingency, funding_sources[]},
checklist[] {task, owner_id, due, cost_est, status, depends_on[]},
vendors[] {vendor_id, category, quote, contract_terms, deposit, reliability},
guests[] {npc_id, group, priority, invite_status, rsvp_status, plus_one,
          dietary, seat_id, gift_record_id, attendance, memory_flags[]},
invitation {format, design_id, languages[], dress_code, rsvp_deadline},
ritual {tradition, officiant_id, steps[], items[], rehearsal_done},
outfits[] {character_id, outfit_id, source: owned/rented/bought, dress_code_ok},
timeline_beats[] {beat_id, time, kind, participants[], choices[], outcome_id},
incidents[] {kind, severity, resolution, cost, memory_flags[]},
ledger_entry_ids[], social_obligation_ids[],
photos[] {photo_id, tier: photoreal/painted, participants[], privacy},
memory {headline, emotion, reputation_delta, callbacks_scheduled[]},
seed, idempotency_key, created_from {storylet_id/trigger}
```

- Save cá nhân IndexedDB lưu toàn bộ dự án đang chuẩn bị; export/import save giữ sự kiện,
  sổ mừng, album và nghĩa vụ đáp lễ; migration save cũ không mất quan hệ/tiền.
- Asset pack cộng đồng có thể thêm mẫu thiệp, phong cách trang trí, nghi lễ địa phương,
  outfit sự kiện qua manifest/license/hash như chuẩn open-source hiện tại.

## 13. Cân bằng và khối lượng nội dung tối thiểu

- Mỗi loại sự kiện chính tối thiểu: 12 storylet chuẩn bị, 12 beat ngày sự kiện, 8 sự cố/cơ hội,
  8 thoại khách theo quan hệ, 4 callback sau sự kiện; hôn lễ/tang lễ gấp đôi.
- Tối thiểu 10 hồ sơ văn hóa/nghi lễ (Việt Nam, Hàn, Nhật, Trung Hoa, Thái, Ấn Độ, Hồi giáo,
  phương Tây dân sự, Công giáo, Phật giáo) và cơ chế lai hai hồ sơ.
- Tối thiểu 30 địa điểm sự kiện theo loại, 40 nhà cung cấp mẫu theo hạng mục/thành phố,
  24 mẫu thiệp, 24 phong cách trang trí, outfit event dùng kho hiện có + photoreal hero.
- Simulation cân bằng: chạy nhiều seed theo tầng lớp/độ khó/quy mô; kiểm tra nợ sau cưới/tang,
  tiền mừng không tạo lãi farm, khách tham dự hợp lý, sự cố không phá sự kiện quá thường xuyên,
  điểm quan hệ không phình.

## 14. Acceptance tests

### 14.1. Engine và lập kế hoạch — CER

- CER-01: Tạo được đủ 14 loại sự kiện ở mục 2 đúng điều kiện kích hoạt; loại không đủ điều kiện bị khóa kèm lý do.
- CER-02: Sự kiện nhỏ rút gọn 3–5 quyết định, sự kiện lớn có checklist/ngân sách/hợp đồng đầy đủ.
- CER-03: Máy trạng thái proposed→memory chuyển đúng, hoãn/thu nhỏ/hủy có hệ quả và ghi lịch sử.
- CER-04: Hạn cọc/RSVP/chốt thực đơn sinh nhắc điện thoại và mustStop khi nhảy thời gian.
- CER-05: Reload/revert/import cùng event_id không reroll khách/thời tiết/sự cố/tiền mừng.
- CER-06: Bấm đúp/Skip/tua nhanh không nhân đôi chi phí/quà/điểm; kết toán chạy một lần.
- CER-07: Vai chủ trì/đồng chủ trì/khách/hỗ trợ/không được mời đều chơi được và khác hệ quả.
- CER-08: Checklist có người phụ trách, hạn, chi phí, phụ thuộc; việc quá hạn sinh storylet xử lý.

### 14.2. Ngân sách, nhà cung cấp, chống farm

- CER-09: Ngân sách trần/dự toán/cọc/đã trả/còn nợ/dự phòng khớp sổ cái một nguồn ở mọi bước.
- CER-10: Vượt ngân sách 80/100/120% cảnh báo và mở lựa chọn cắt/vay/hỗ trợ/thu nhỏ.
- CER-11: So sánh ≥3 báo giá hạng mục lớn, thương lượng nhiều lượt đổi giá/điều khoản thật.
- CER-12: Hợp đồng cọc/hủy/hoàn áp đúng khi hoãn/hủy/nhà cung cấp lỗi.
- CER-13: Giá đổi theo thành phố/mùa/quy mô/đặt muộn; độ khó cao biến động mạnh hơn.
- CER-14: Tiền mừng/phúng điếu có trần theo quan hệ/tầng lớp, ghi sổ nghĩa vụ đáp lễ.
- CER-15: Tổ chức tiệc lặp vô cớ bị giảm tham dự/mừng/danh tiếng, không farm tiền/điểm.
- CER-16: Quà hiện vật vào kho tài sản, dùng/tặng lại/bán khấu hao, không đổi 100% tiền mặt.
- CER-17: Điểm quan hệ/tinh thần cộng ít theo chuẩn +0–2/+2–4/+5–8, lặp giảm dần, trần ngày/tuần.

### 14.3. Khách, thiệp, địa điểm, outfit

- CER-18: Khách lấy từ gia phả/danh bạ/đồng nghiệp thật, có lịch bận/sức khỏe/ăn kiêng/mâu thuẫn.
- CER-19: RSVP đủ trạng thái nhận/từ chối/có thể/+1/đổi ý/không phản hồi; nhắc có cooldown.
- CER-20: Sơ đồ bàn tách người mâu thuẫn, ưu tiên người già/VIP/trẻ em; xếp sai sinh beat hệ quả.
- CER-21: Thiệp giấy/điện tử/QR/gọi trực tiếp đúng tên/thứ tự họ/tên, hai ngôn ngữ và cờ khi đa quốc gia.
- CER-22: Địa điểm đúng bối cảnh/sức chứa/giờ ồn/mưa/tiếp cận; địa điểm đảo/du thuyền nối vé/visa/phòng khách.
- CER-23: Outfit resolver đúng dress code: biển bikini, chùa/nhà thờ/tang lễ lịch sự, sự kiện đồ đẹp theo cá tính.
- CER-24: Nữ 18+ cute/quyến rũ/Douyin-inspired ở tiệc phù hợp; dưới 18 và tang lễ tuyệt đối không sexualize.
- CER-25: Đổi outfit/makeup giữ identity/gene/seed; ảnh hero event photoreal, không nền trắng, không sai bối cảnh.

### 14.4. Nghi lễ và từng loại sự kiện

- CER-26: Đính hôn/ăn hỏi có hai họ, sính lễ/tráp theo văn hóa/khả năng, hủy đính hôn có hệ quả.
- CER-27: Hôn lễ tách lễ/tiệc/đăng ký được, hai nước hai tiệc được, dùng chuẩn WED hiện có.
- CER-28: Đám tang nối hệ tử vong/di chúc/thừa kế, an táng/hỏa táng, cáo phó, phúng điếu, đưa tang tôn trọng.
- CER-29: Giỗ 49/100 ngày/giỗ năm/tảo mộ/bàn thờ và grief/callback người mất hoạt động dài hạn.
- CER-30: Sinh nhật mốc tròn/mừng thọ/lễ trưởng thành/quên sinh nhật có hệ quả quan hệ.
- CER-31: Tân gia nối hồ sơ nhà/hàng xóm, nhập trạch theo văn hóa hoặc tiệc hiện đại.
- CER-32: Đầy tháng/thôi nôi/baby shower đúng văn hóa, quà em bé dùng thật, trẻ không bị sexualize/khóa nghề.
- CER-33: Kỷ niệm cưới theo mốc năm, quan hệ rạn nứt không tự hàn gắn chỉ bằng tiệc lớn.
- CER-34: Tốt nghiệp nối GPA/học bổng/nợ học phí/giáo viên/bạn học, mọi loại trường được tôn trọng.
- CER-35: Tết/lễ hội theo lịch nơi sống/tôn giáo, về quê/gọi video/lì xì/áp lực chi tiêu hoạt động.
- CER-36: Tiệc công ty nối KPI/danh tiếng, ép uống/quấy rối có từ chối/báo cáo/hệ quả.
- CER-37: Chia tay/retirement/họp mặt nối nghề/hưu trí/gia phả, giữ liên lạc và callback gặp lại.
- CER-38: Hai họ khác tôn giáo/văn hóa thương lượng được hai nghi lễ/dung hợp/dân sự, không bên nào tự thắng.
- CER-39: Thực đơn tôn trọng halal/chay/dị ứng/kiêng rượu; vật phẩm nghi lễ mua/thuê/mượn thật.

### 14.5. Ngày sự kiện, sự cố, ký ức

- CER-40: Sự kiện nhỏ 3–5 beat, trung bình 6–10, lớn 10–16; mỗi beat có tương tác thật.
- CER-41: Chậm/Nhanh/Skip hoạt động; Skip không bỏ quyết định quan trọng/chi phí/đồng thuận/hệ quả lớn.
- CER-42: Khách trọng điểm thoại theo cá tính/quan hệ/ký ức; khách còn lại tạo vignette không khí.
- CER-43: Say rượu/lái xe sau uống có rủi ro và lựa chọn taxi/người lái hộ; trẻ em không uống rượu.
- CER-44: Sự cố thời tiết/nhà cung cấp/khách/âm thanh/mất đồ xảy ra theo chuẩn bị và xử lý được bằng dự phòng.
- CER-45: Sự cố tang lễ xử lý tôn trọng, không hài hước hóa; người thân suy sụp được chăm sóc.
- CER-46: Hồ sơ kỷ niệm/albums/Life Recap/gia phả gắn đúng ảnh/người/ngày; chia sẻ ảnh tôn trọng riêng tư/trẻ em.
- CER-47: NPC callback nhắc sự kiện sau tháng/năm; danh tiếng gia đình/cá nhân cập nhật và ảnh hưởng về sau.
- CER-48: Cảm ơn khách/sổ mừng/phúng điếu/đáp lễ quên hoặc đúng hạn đều có hệ quả quan hệ.

### 14.6. UI, save, hiệu năng, gate chất lượng

- CER-49: Màn lịch/dự án/tạo sự kiện/thiệp-RSVP/ngày sự kiện/kết toán dùng được desktop/mobile, 0 tràn ngang.
- CER-50: Điện thoại nhận thông báo RSVP/cọc/sự cố, badge/trả lời nhanh, app Lịch/Ảnh/Ngân hàng/Bản đồ nối trạng thái.
- CER-51: Save IndexedDB/export/import/migration giữ dự án đang chuẩn bị, sổ mừng, album, nghĩa vụ đáp lễ.
- CER-52: Ảnh photoreal hero lazy-load, tải lạnh và lỗi console/ảnh hỏng đạt chuẩn hiện tại của game.
- CER-53: Simulation nhiều seed theo tầng lớp/độ khó/quy mô chứng minh không farm tiền/điểm, nợ hợp lý.
- CER-54: Screenshot nghiệm thu desktop/mobile cho cưới, tang, sinh nhật, tân gia, thôi nôi, Tết,
  tiệc công ty, retirement; chỉ chấm >8,5 khi lái UI thật trọn ít nhất một cưới, một tang, một tiệc nhỏ.

## 15. Thứ tự triển khai đề xuất

1. **Đợt 1 — Engine dùng chung:** máy trạng thái, checklist, ngân sách/sổ cái, khách/RSVP,
   địa điểm/nhà cung cấp cơ bản, beat ngày sự kiện, hồ sơ kỷ niệm; áp cho sinh nhật/tân gia/tiệc nhỏ.
2. **Đợt 2 — Bước ngoặt:** đính hôn/cưới nối WED, tang/giỗ nối mortality, đầy tháng/thôi nôi,
   tốt nghiệp, retirement; nghi lễ Việt Nam + 4 hồ sơ văn hóa đầu, outfit/photoreal hero.
3. **Đợt 3 — Mùa và cộng đồng:** Tết/lễ hội theo lịch, tiệc công ty, baby shower, họp mặt,
   kỷ niệm cưới; sổ nghĩa vụ đáp lễ và callback dài hạn.
4. **Đợt 4 — Đa quốc gia sâu:** 10+ hồ sơ nghi lễ, hai nghi lễ/hai ngôn ngữ, địa điểm đảo/du thuyền,
   asset pack mẫu thiệp/trang trí/nghi lễ cộng đồng, simulation cân bằng nhiều seed.

## 16. Điều kiện coi là đạt

- Không tính hoàn thành nếu chỉ có nút "Tổ chức" và toast kết quả; phải lái UI thật trọn luồng
  chuẩn bị → RSVP → ngày sự kiện nhiều beat → kết toán → ký ức/callback cho ít nhất cưới, tang, tiệc nhỏ.
- Report builder tách rõ: đã lái kiểm chứng / mới một phần-code-audit / chưa đạt-giới hạn;
  kèm số loại sự kiện, storylet/beat/sự cố, screenshot desktop/mobile, lỗi console, tải lạnh,
  tình trạng save cũ và điểm từng hệ. Không tuyên bố >8,5 nếu còn P0 farm tiền/điểm, sai dress code
  tang lễ/chùa/nhà thờ, sexualize dưới 18, mất save hoặc nghi lễ sai văn hóa nghiêm trọng.
