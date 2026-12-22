# Một Đời — Random NPC Quan hệ: ngành nghề, tài sản và gia đình

> Phạm vi: hệ sinh NPC gặp qua Quan hệ/random/app/địa điểm — mỗi NPC là một con người có nghề thật, thu nhập, danh tiếng/follower (nếu thuộc nghề công chúng), tài sản/nợ, gia đình/gia phả, lịch sống, tính cách, sở thích và ranh giới riêng.
> Chuẩn thắng tài liệu cũ: 18+ mặc định không option/opt-in, chỉ người lớn đồng thuận, khóa tuyệt đối dưới 18; quota 10 random + 20 app/ngày game; điểm cộng ít; avatar 2D painted A cute/xinh/có nét, background lung linh họa tiết random theo nhân vật, không nền trắng trống; 3D disable chờ phát triển.

## 0. Nguyên tắc cốt lõi

1. **NPC không phải thẻ nghề.** Nghề chỉ là một lớp của đời sống: cùng một nghề phải có nhiều hoàn cảnh — giàu/nghèo, nổi tiếng/vô danh, gia đình êm ấm/rạn nứt, tham vọng/an phận, đang lên/đang xuống.
2. **Mọi con số phải khớp nhau.** Thu nhập, follower, danh tiếng, nhà/xe/đồ, nợ, chi tiêu và lối sống hiển thị phải nhất quán theo một ledger duy nhất; không có NPC lương thấp mà sở hữu siêu xe không nợ, không có influencer triệu follower mà thu nhập bằng 0 không lý do.
3. **Thông tin mở dần theo quan hệ.** Hồ sơ công khai chỉ hiện lớp bề mặt; tài sản thật, nợ, gia đình sâu, ranh giới thân mật chỉ lộ qua trò chuyện, hẹn hò, về nhà, gặp gia đình, sống chung/hôn nhân. Người chơi phải "biết người" qua tương tác, không đọc hết đời NPC trong một thẻ.
4. **NPC có đời sống riêng.** Lịch làm việc, ca trực, lịch quay/đấu/tour, nghĩa vụ gia đình quyết định khi nào họ rảnh, mệt, hủy hẹn, chủ động nhắn hay im lặng. NPC không đứng chờ người chơi.
5. **Không khuôn mẫu cứng theo nghề/giới/vùng.** Model không mặc định giàu/xấu tính; lập trình viên không mặc định hướng nội nghèo giao tiếp; cầu thủ không mặc định trăng hoa. Nghề ảnh hưởng xác suất và bối cảnh, không quyết định tính cách.
6. **Giàu nghèo phân phối sát thực tế.** Đa số NPC thuộc tầng thu nhập thấp–trung bình; giàu thật và nổi tiếng thật là thiểu số có điều kiện gặp khó hơn, cạnh tranh cao hơn, ranh giới chặt hơn. Không farm được NPC giàu để "bào" tiền.
7. **Seed ổn định, không reroll.** Cùng NPC giữ nguyên nghề/tài sản/gia đình/avatar/background qua mọi surface và save/reload; reload/revert không sinh lại NPC "ngon" hơn trong cùng nhánh.
8. **Tài sản/gia đình tạo gameplay, không chỉ trang trí.** Nhà/xe/nợ/gia đình NPC ảnh hưởng hẹn hò, sống chung, cưới, vay/cho tiền, thừa kế, xung đột, chăm sóc cha mẹ già, con riêng và callback dài hạn.

## 1. Pipeline sinh NPC (seeded, theo thứ tự)

Sinh theo chuỗi phụ thuộc, không random độc lập từng trường:

```text
seed NPC
 → quốc gia/thành phố/khu vực sống + ngôn ngữ
 → tuổi/giới + giai đoạn đời
 → tầng lớp xuất thân (gia đình gốc) → học vấn/chứng chỉ
 → ngành nghề + vị trí/cấp bậc + thâm niên + nơi làm việc/CLB/kênh
 → thu nhập (lương/giờ/tháng, thưởng, thu nhập phụ) + độ ổn định
 → danh tiếng/follower (chỉ nghề công chúng hoặc có hiện diện số)
 → tài sản: nhà ở, xe, đồ giá trị, tiết kiệm/đầu tư
 → nợ/nghĩa vụ: vay nhà/xe, thẻ tín dụng, nuôi con/cha mẹ, cấp dưỡng
 → gia đình hiện tại: cha mẹ, anh chị em, bạn đời/con (nếu có), hoàn cảnh
 → lịch sống tuần + tính cách + sở thích + giá trị + ranh giới
 → avatar painted A + background lung linh theo seed/nghề/văn hóa
 → tín hiệu quan hệ: mục đích, cởi mở, khả dụng, điều kiện làm quen
```

Quy tắc khớp:

- Tuổi ↔ thâm niên ↔ cấp bậc: bác sĩ chuyên khoa, giáo sư, CEO, cầu thủ kỳ cựu không thể 19 tuổi; sinh viên/người mới đi làm không có 15 năm kinh nghiệm.
- Học vấn ↔ nghề có giấy phép: bác sĩ, luật sư, giáo viên, phi công, dược sĩ phải có bằng/chứng chỉ tương ứng; khai gian nghề là một biến cố riêng có xác suất bị lộ, không phải mặc định.
- Thu nhập ↔ tài sản ↔ nợ: tài sản ròng = tài sản − nợ; mua nhà/xe lớn phải đi kèm tích lũy lâu năm, thừa kế, thu nhập cao hoặc khoản vay tương ứng.
- Follower ↔ thu nhập creator: follower cao nhưng tương tác thấp/thu nhập thấp là trường hợp có thật (mua follower, hết thời) và phải có dấu hiệu nhận biết; follower thật + thương hiệu tốt → thu nhập quảng cáo/affiliate/livestream tương xứng.
- Gia đình ↔ lịch ↔ chi tiêu: NPC nuôi con nhỏ/cha mẹ bệnh có ít thời gian rảnh, chi tiêu cố định cao, hẹn hò cần sắp xếp; NPC độc thân sống một mình linh hoạt hơn nhưng có thể cô đơn/áp lực gia đình.
- Nơi sống ↔ chi phí: cùng thu nhập, NPC ở trung tâm TP.HCM/Hà Nội/thành phố lớn nước ngoài có nhà nhỏ hơn, chi phí cao hơn NPC ở tỉnh/thành phố nhỏ.

## 2. Phân phối tầng lớp, thu nhập, danh tiếng

### 2.1 Tầng lớp xuất thân và hiện tại

Phân phối mặc định cho pool random phổ thông (điều chỉnh theo quốc gia/kênh/địa điểm, không theo ý muốn farm của người chơi):

| Tầng | Tỷ lệ pool | Đặc điểm |
|---|---:|---|
| Nghèo/thiếu thốn | 18% | Thu nhập bấp bênh, thuê trọ/phòng nhỏ, nợ tiêu dùng, ít đệm tài chính |
| Lao động ổn định thấp | 27% | Lương đủ sống, xe máy/xe cũ, thuê nhà hoặc ở cùng gia đình |
| Trung bình | 32% | Có tích lũy, nhà thuê tốt/căn hộ trả góp, xe máy tốt/ô tô phổ thông |
| Khá | 15% | Nhà/căn hộ sở hữu, ô tô, đầu tư nhỏ, du lịch định kỳ |
| Giàu | 6% | Nhiều tài sản, thu nhập thụ động, nhà đẹp/xe sang |
| Rất giàu/giới tinh hoa | 2% | Doanh nhân lớn, ngôi sao, thừa kế lớn; gặp qua bối cảnh đặc biệt, ranh giới rất chặt |

- Xuất thân và hiện tại lệch nhau có xác suất: con nhà giàu sa sút, người nghèo vươn lên, trung bình tụt hạng vì bệnh/nợ/ly hôn. Di truyền tầng lớp: xuất thân giàu → đệm tài chính, quan hệ, học vấn tốt hơn; xuất thân nghèo → phải tự bươn, ít đệm, rủi ro cao hơn.
- Độ khó game ảnh hưởng tỷ lệ gặp NPC khá/giàu qua kênh phổ thông và mức cạnh tranh, không xóa hẳn cơ hội.
- Kênh/địa điểm lệch phân phối có lý do: app hẹn hò phổ thông ≈ bảng trên; sự kiện doanh nhân, sân golf, triển lãm xa xỉ lệch giàu; khu công nghiệp, chợ, bến xe lệch lao động; trường đại học lệch sinh viên/giảng viên trẻ.

### 2.2 Thu nhập

- Mỗi NPC có: thu nhập chính (theo giờ/ngày/tháng/sản phẩm/mùa giải/hợp đồng), thu nhập phụ, độ ổn định (ổn định/biến động/theo mùa/phiêu lưu), kỳ nhận tiền, thuế/bảo hiểm đã trừ hay chưa.
- Hiển thị công khai theo khoảng mờ ("thu nhập ổn định", "khá", "cao", "biến động theo dự án") cho tới khi thân thiết mới lộ số gần đúng; số chính xác chỉ khi sống chung/cưới/chung tài chính.
- Nghề thu nhập cao nhưng ngắn hạn (cầu thủ, model, diễn viên, streamer) phải có đường cong tuổi nghề: đỉnh sớm, rủi ro tụt nhanh, cần nghề thứ hai/đầu tư.
- NPC có thể thất nghiệp, đang tìm việc, làm tự do, nghỉ thai sản, về hưu — trạng thái việc làm là một phần hồ sơ, không phải mọi NPC đều có việc đẹp.

### 2.3 Danh tiếng và follower

- Chỉ NPC nghề công chúng/creator mới có follower đáng kể; NPC thường có tài khoản mạng xã hội nhỏ (vài trăm–vài nghìn) hoặc không dùng.
- Follower phân phối lệch mạnh: đa số creator nhỏ (<50k), một phần trung (50k–500k), ít người lớn (500k–5M), rất ít ngôi sao (>5M) và gần như không gặp qua random phổ thông.
- Danh tiếng tách khỏi follower: uy tín nghề, tai tiếng/scandal, mức được công chúng nhận ra ngoài đời, áp lực paparazzi/fan, quản lý hình ảnh.
- NPC nổi tiếng có ranh giới riêng: không hẹn nơi đông, kiểm tra người lạ, trợ lý/quản lý lọc tin nhắn, nguy cơ lộ ảnh hẹn hò, fan ghen, truyền thông soi.

## 3. Catalog ngành nghề

Mỗi nghề có: vị trí/cấp bậc, nơi làm việc, lịch điển hình, dải thu nhập tương đối, danh tiếng/follower, tài sản điển hình theo tầng, sở thích/bối cảnh gặp, ranh giới/áp lực riêng, biến cố nghề.

### 3.1 Creator / influencer / TikToker / streamer / YouTuber

- Phân nhánh: TikToker giải trí, beauty/fashion influencer, food/travel reviewer, streamer game, YouTuber giáo dục/công nghệ, livestream bán hàng, creator 18+ (chỉ người lớn, nền tảng hư cấu, tách đời tư).
- Hồ sơ: nền tảng chính/phụ, follower từng nền tảng, tương tác trung bình, niche, lịch đăng/livestream, hợp đồng thương hiệu, ekip/trợ lý, thu nhập quảng cáo/affiliate/quà tặng.
- Lịch sống: quay dựng theo trend, livestream giờ cố định (thường tối), sự kiện brand, áp lực thuật toán, burnout, drama.
- Tài sản: điện thoại/máy quay/đèn/studio tại nhà; creator lớn có nhà/xe/đội ngũ; creator nhỏ ở trọ, thu nhập bấp bênh, nợ mua thiết bị.
- Ranh giới: không quay người yêu khi chưa đồng ý, sợ lộ địa chỉ, fan quá khích, quản lý tài khoản; hẹn hò với creator có nguy cơ thành nội dung.
- Biến cố: viral bất ngờ, flop, bị bóc phốt, mất kênh, brand hủy hợp đồng, fan nhận ra khi hẹn hò.

### 3.2 Model / diễn viên / ca sĩ / nghệ sĩ biểu diễn

- Model: runway, quảng cáo, lookbook, fitness, người mẫu ảnh; chiều cao/số đo chỉ là dữ kiện nghề, không dùng để chấm giá trị con người. Lịch casting, chụp hình, giữ dáng, agency quản lý.
- Diễn viên: phim truyền hình/điện ảnh/web drama/sân khấu/lồng tiếng; vai chính/phụ/quần chúng, lịch quay đêm, đoàn phim, cát-xê theo dự án.
- Ca sĩ/nhạc sĩ/DJ: biểu diễn, phòng thu, tour, fan meeting; thu nhập theo show/streaming/bản quyền.
- Danh tiếng/follower theo mức nổi tiếng; nghệ sĩ vô danh thu nhập thấp, làm thêm nghề phụ là phổ biến.
- Ranh giới: cảnh thân mật trong nghề ≠ đồng thuận ngoài đời; quản lý/agency, lịch trình kín, áp lực hình ảnh, scandal hẹn hò.
- Biến cố: casting đậu/rớt, vai diễn đổi đời, scandal, hết thời, chuyển nghề đạo diễn/sản xuất/giảng dạy.

### 3.3 Cầu thủ bóng đá và vận động viên chuyên nghiệp

- Cầu thủ: vị trí, CLB/hạng đấu, chỉ số/tiềm năng, hợp đồng, lương/thưởng, lịch tập/trận/di chuyển, chấn thương, chuyển nhượng/cho mượn, đội tuyển, giải nghệ sớm.
- Vận động viên khác: võ sĩ, tay vợt, vận động viên điền kinh/bơi, esports tuyển thủ (rank, đội, giải đấu, stream phụ).
- Thu nhập đỉnh cao ngắn hạn; cầu thủ hạng thấp lương khiêm tốn, phải làm thêm; chấn thương có thể cắt đứt sự nghiệp.
- Lịch sống: tập luyện, ăn ngủ kỷ luật, cấm trại trước trận, mùa giải/mùa nghỉ rõ rệt; hẹn hò phải né lịch thi đấu.
- Tài sản: xe/nhà theo hạng đấu; cầu thủ trẻ thường ở ký túc xá/CLB hoặc cùng gia đình, gửi tiền về nhà.
- Ranh giới: HLV/CLB quản lý đời tư, truyền thông thể thao, fan, cá độ/dàn xếp là rủi ro pháp lý không khuyến khích.

### 3.4 Y tế: bác sĩ / điều dưỡng / dược sĩ / nha sĩ / thú y

- Chuyên khoa, bệnh viện/phòng khám, ca trực đêm, trực cấp cứu, bệnh nhân, áp lực, thu nhập theo cấp bậc/nơi làm.
- Lịch sống thất thường, mệt sau ca trực, hủy hẹn vì cấp cứu là tình huống thật.
- Ranh giới: đạo đức nghề, không tư vấn y tế tùy tiện qua chat, kiệt sức cảm xúc.
- Tài sản: trung bình–khá theo thâm niên; bác sĩ trẻ còn nợ học phí, trực nhiều, ít thời gian.

### 3.5 Công nghệ: lập trình viên / kỹ sư / data / AI / thiết kế sản phẩm

- Cấp bậc junior→lead/architect, công ty/startup/freelance/remote nước ngoài, stack, KPI, on-call, deadline.
- Thu nhập khá–cao nhưng biến động theo thị trường; layoff, burnout, chuyển việc.
- Lịch: hybrid/remote, họp, code đêm khi sự cố; sở thích game/công nghệ/du lịch.
- Tài sản: laptop/thiết bị tốt, căn hộ thuê/mua trả góp, đầu tư cổ phiếu/crypto có rủi ro.

### 3.6 Kinh doanh: doanh nhân / quản lý / bán hàng / môi giới / chủ quán

- Doanh nhân startup, chủ doanh nghiệp gia đình, giám đốc, sales, môi giới bất động sản/bảo hiểm, chủ quán cafe/nhà hàng/shop.
- Thu nhập biến động, tài sản gắn với doanh nghiệp, nợ vay kinh doanh, áp lực dòng tiền.
- Lịch: gặp khách, networking, cuối tuần vẫn làm; ranh giới tiền bạc rõ, dễ nghi ngờ người đến vì tiền.
- Biến cố: gọi vốn, phá sản, mở rộng, đối tác tranh chấp, scandal kinh doanh.

### 3.7 Giáo dục: giáo viên / giảng viên / gia sư / huấn luyện viên

- Cấp học, môn dạy, trường công/tư/trung tâm, lịch dạy, chấm bài, phụ huynh/học viên.
- Thu nhập ổn định vừa; dạy thêm/gia sư là thu nhập phụ phổ biến.
- Ranh giới: hình ảnh nhà giáo, không hẹn hò học trò, áp lực phụ huynh/mạng xã hội.
- Tài sản: tiết kiệm đều, nhà ở vừa, chi tiêu cho con cái/học hành.

### 3.8 Các nhóm nghề khác bắt buộc có trong pool

- Pháp lý/công quyền mô phỏng: luật sư, công chứng, cán bộ, cảnh sát mô phỏng (không lạm dụng quyền lực trong quan hệ).
- Tài chính: ngân hàng, kế toán, kiểm toán, chứng khoán, bảo hiểm.
- Kỹ thuật/xây dựng: kỹ sư xây dựng/cơ điện, kiến trúc sư, thợ lành nghề, quản lý dự án.
- Dịch vụ: đầu bếp, barista, lễ tân khách sạn, tiếp viên, hướng dẫn viên, tài xế công nghệ, shipper, nhân viên bán lẻ.
- Nông nghiệp/ngư nghiệp/thủ công: nông dân, chủ trang trại, ngư dân, thợ mộc/gốm/may.
- Nghệ thuật/sáng tạo phi biểu diễn: họa sĩ, nhiếp ảnh gia, nhà văn, biên kịch, stylist, makeup artist.
- Giao thông/hàng không: phi công, kỹ thuật viên, điều phối.
- Sinh viên/học viên: ngành học, trường, làm thêm, ở ký túc xá/trọ/cùng gia đình, thu nhập thấp, gia đình chu cấp một phần.
- Nội trợ/chăm sóc gia đình, người về hưu, người đang tìm việc: đời sống và tài chính riêng, không bị coi là "không nghề".

Mỗi nhóm nghề phải có tối thiểu nhiều vị trí/cấp bậc và nhiều bối cảnh gặp; pool random không được dồn vào vài nghề "hào nhoáng" — nghề phổ thông chiếm đa số như đời thật.

## 4. Tài sản và nợ của NPC

### 4.1 Cấu trúc tài sản

Mỗi NPC có ledger tài sản rút gọn, đồng bộ với Shopping/bất động sản của game:

| Hạng mục | Nội dung |
|---|---|
| Nhà ở | Ở cùng gia đình / thuê trọ / thuê căn hộ / sở hữu căn hộ / nhà phố / biệt thự / nhà quê; khu vực, diện tích cảm nhận, ở với ai, vay mua nhà còn bao nhiêu |
| Xe | Không xe / xe máy phổ thông / xe máy tốt / ô tô phổ thông / ô tô sang / nhiều xe; xe vay hay sở hữu, chi phí nuôi xe |
| Đồ giá trị | Điện thoại, laptop, máy ảnh, nhạc cụ, trang sức, đồng hồ, thiết bị nghề; gắn với nghề/sở thích, có thể tặng/bán/hỏng/mất |
| Tiền/đầu tư | Tiết kiệm, cổ phiếu/ETF, crypto, bất động sản cho thuê, cổ phần doanh nghiệp; mức rủi ro |
| Nợ/nghĩa vụ | Vay nhà/xe, thẻ tín dụng, vay tiêu dùng, nợ học phí, nợ kinh doanh, cấp dưỡng con, chu cấp cha mẹ, bảo lãnh người thân |
| Tài sản ròng | Tính từ ledger; hiển thị mờ theo lớp thông tin, không hiện số chính xác khi mới quen |

### 4.2 Quy tắc nhất quán và gameplay

- Tài sản lớn phải có nguồn: thu nhập tích lũy, thừa kế, gia đình hỗ trợ, vay nợ, trúng thưởng hiếm. Nguồn này là một phần câu chuyện NPC, lộ dần khi thân.
- NPC giàu có ranh giới tài chính: kiểm tra động cơ, không cho vay/tặng lớn sớm, có thể thử lòng, thỏa thuận tiền nong khi cưới; NPC nghèo có lòng tự trọng, không mặc định xin tiền.
- Cho/vay tiền, tặng quà đắt, sống chung chia chi phí, cưới hỏi tài sản chung/riêng, ly hôn phân chia, thừa kế khi NPC qua đời đều đọc từ ledger này.
- Tài sản thay đổi theo thời gian: NPC thăng chức/mất việc/viral/phá sản/mua nhà/bán xe/trả nợ; hồ sơ cập nhật, callback nhắc thay đổi.
- Không hiển thị "giá trị con người" bằng tiền; UI trình bày lối sống/hoàn cảnh, không xếp hạng NPC theo tài sản ròng như bảng giá.

## 5. Gia đình và gia phả của NPC

### 5.1 Cấu trúc gia đình

Mỗi NPC có gia đình gốc và gia đình hiện tại:

- Cha mẹ: còn/mất, nghề/tầng lớp, sống ở đâu, quan hệ tốt/xa cách/xung đột, kỳ vọng hôn nhân/nghề nghiệp, sức khỏe.
- Anh chị em: số lượng, thứ bậc, thân thiết/cạnh tranh, nghĩa vụ hỗ trợ.
- Hoàn cảnh đặc biệt có xác suất: chỉ còn bố/mẹ, mồ côi ở với ông bà, cha mẹ ly hôn/tái hôn, con nuôi, gia đình nhiều thế hệ sống chung, gia đình ở nước ngoài, gia đình kinh doanh chung.
- Gia đình hiện tại: độc thân/đang yêu/đã cưới/ly hôn/góa; con cái (số lượng, tuổi, sống cùng ai, cấp dưỡng); bạn đời cũ còn liên lạc hay không.
- Gia phả rút gọn: ông bà/nguồn gốc vùng miền, nghề truyền thống gia đình, tài sản thừa kế tiềm năng hoặc nợ gia đình.

### 5.2 Ảnh hưởng gameplay

- Gia đình là cổng quan hệ: ra mắt gia đình, cha mẹ phản đối/ủng hộ, áp lực cưới/sinh con, chăm cha mẹ già, sống chung với nhà chồng/vợ, thừa kế, tranh chấp tài sản.
- NPC có con riêng: lịch chăm con, người yêu cũ, chi phí, điều kiện chấp nhận bạn đời mới; người chơi phải tôn trọng vai trò làm cha/mẹ của NPC.
- Gia đình NPC có NPC phụ bền vững (cha mẹ/anh chị em có tên, avatar, tính cách) khi quan hệ sâu; trước đó chỉ hiện mô tả mờ.
- Hoàn cảnh gia đình ảnh hưởng ranh giới: NPC gánh gia đình ít thời gian/tiền; NPC gia đình kiểm soát cần kín đáo; NPC xa nhà dễ cô đơn, cần quan tâm.
- Khi cưới/sinh con/ly hôn/thừa kế, gia đình hai bên hợp nhất vào gia phả chung của game, không sinh lại người mới mâu thuẫn hồ sơ cũ.

## 6. Lịch sống, tính cách, sở thích, ranh giới

### 6.1 Lịch sống tuần

- Mẫu lịch theo nghề: giờ làm/ca trực, ngày nghỉ, lịch quay/livestream, lịch tập/trận, lịch dạy, mùa cao điểm.
- Trạng thái theo thời gian game: đang làm, đang nghỉ, đang mệt, đang bận gia đình, đang đi công tác/tour/thi đấu, đang online.
- Khả dụng hẹn hò/chat suy ra từ lịch + năng lượng + tâm trạng; hủy/hoãn hẹn có lý do cụ thể và đề xuất lại nếu NPC còn hứng thú.
- NPC chủ động nhắn theo lịch/mood/ký ức, không spam; giờ giấc tôn trọng múi giờ nơi NPC sống.

### 6.2 Tính cách và giá trị

- Trục tính cách: hướng nội/ngoại, tham vọng/an phận, lãng mạn/thực tế, độc lập/gắn bó, tiết kiệm/tiêu xài, truyền thống/cởi mở, ghen tuông, trung thực, hài hước, nóng tính/điềm tĩnh.
- Giá trị sống: gia đình, sự nghiệp, tự do, tiền bạc, danh tiếng, tôn giáo/tâm linh (chỉ khi NPC tự bộc lộ), con cái, lối sống.
- Tương thích với người chơi tính từ giá trị/sở thích/nhịp sống, không chỉ ngoại hình/thu nhập.

### 6.3 Sở thích và bối cảnh gặp

- Sở thích gắn địa điểm/hoạt động thật: cafe, gym, chạy bộ, bóng đá, âm nhạc, phim, sách, du lịch, nấu ăn, game, thú cưng, thiện nguyện.
- Random gặp NPC phải khớp bối cảnh: gặp cầu thủ ở sân tập/quán cafe gần CLB, model ở studio/sự kiện, bác sĩ ở bệnh viện/quán ăn gần viện, TikToker ở địa điểm quay trend — không random vô bối cảnh.
- Sở thích chung mở chủ đề thoại, hẹn hò đúng gu, quà tặng đúng ý; sở thích lệch tạo ma sát thú vị.

### 6.4 Ranh giới và tín hiệu quan hệ

- Mỗi NPC có: mục đích hiện tại (bạn bè/tìm hiểu/hẹn hò nghiêm túc/casual người lớn/chưa sẵn sàng), mức cởi mở, tốc độ thân mật mong muốn, điều kiện an toàn, giới hạn không thương lượng.
- Tín hiệu đọc được qua hồ sơ/thoại/hành vi: hứng thú, thoải mái, khả dụng, ranh giới — không hiện thanh "đồng ý %" thô; người chơi học cách đọc người.
- Khối Thân mật/Have sex có ngay từ giai đoạn tìm hiểu với NPC trưởng thành theo chuẩn hồ sơ quan hệ hiện hành: NPC có nhu cầu/tín hiệu riêng, có thể đồng ý/có điều kiện/hoãn/từ chối; quà/tiền/danh tiếng không mua đồng ý.
- NPC nổi tiếng/giàu có thêm lớp bảo vệ: lọc tin nhắn, hẹn kín đáo, kiểm tra động cơ, thỏa thuận riêng tư.

## 7. Lớp thông tin hồ sơ và UI

Hồ sơ NPC mở theo 4 lớp, gắn với mức quan hệ:

| Lớp | Khi nào thấy | Nội dung |
|---|---|---|
| 1. Công khai | Thẻ random/app | Avatar + background lung linh, tên, tuổi, thành phố, nghề/vị trí ngắn, follower nếu công chúng, sở thích nổi bật, mục đích quan hệ, tín hiệu cởi mở |
| 2. Làm quen | Sau vài lượt chat/gặp | Nơi làm việc/CLB/kênh, lịch bận rộn khái quát, lối sống, nhà ở khái quát (ở riêng/cùng gia đình/thuê), gia đình khái quát, giá trị sống |
| 3. Thân thiết | Hẹn hò đều/về nhà/gặp bạn bè | Thu nhập khoảng, nhà/xe thật, nợ/nghĩa vụ chính, gia đình chi tiết, con riêng, ranh giới sâu, quá khứ quan hệ |
| 4. Chung sống | Sống chung/cưới/chung tài chính | Ledger tài sản/nợ đầy đủ, thu nhập chính xác, thỏa thuận tài sản, thừa kế, nghĩa vụ gia đình hai bên |

UI yêu cầu:

- Thẻ NPC đẹp như profile thật: avatar painted A lớn, background lung linh họa tiết random theo seed/nghề/văn hóa (không nền trắng), chip nghề/follower/thành phố, sở thích, nút hành động rõ quota.
- Hồ sơ chi tiết có tab: Tổng quan / Nghề & lịch sống / Tài sản & lối sống (mờ theo lớp) / Gia đình / Thân mật (người lớn) / Ký ức chung.
- Thông tin chưa biết hiện dạng gợi mở ("Chưa rõ — trò chuyện thêm để hiểu") thay vì số 0/trống trơn.
- Desktop/mobile không tràn ngang, chữ tiếng Việt rõ, vùng bấm tối thiểu khoảng 44px, quota 10 random + 20 app luôn nhìn thấy khi gặp người mới.

## 8. Sinh theo kênh, địa điểm và vòng đời NPC

- **Random ngoài đời (10/ngày):** NPC khớp địa điểm/giờ/mùa/nghề của nơi người chơi đang ở; đa số người phổ thông, thỉnh thoảng gặp người nổi tiếng/giàu với xác suất thấp và bối cảnh hợp lý.
- **App (20/ngày dùng chung):** Facebook-like lệch bạn chung/cộng đồng; TikTok-like lệch creator/influencer theo niche người chơi hay xem; Tinder-like lệch mục đích hẹn hò/casual người lớn; app nghề nghiệp lệch đồng nghiệp/ngành.
- **NPC chủ động:** người cũ, đồng nghiệp, bạn của bạn, fan/creator từng tương tác, gia đình giới thiệu — không trừ quota gặp người mới, vẫn chống spam.
- **Vòng đời:** NPC thăng tiến/tụt hạng, đổi nghề, viral/hết thời, cưới/ly hôn, sinh con, bệnh, chuyển thành phố, qua đời; hồ sơ và gia phả cập nhật, ký ức/callback nhắc lại.
- **Chống farm:** không reroll pool bằng reload; gặp NPC giàu/nổi tiếng không bảo đảm match; tặng quà/cho tiền lặp giảm hiệu quả; NPC nhận ra hành vi săn giàu/săn fame và đặt ranh giới.
- **Đa dạng:** phân phối giới/tuổi/vùng/văn hóa/nghề đủ rộng; avatar/background khớp tuổi/giới/vùng/nghề; trẻ em/thiếu niên không vào pool hẹn hò/thân mật.

## 9. Mô hình dữ liệu tối thiểu

```ts
type NpcLifeProfile = {
  npcId: string; seed: string;
  identity: { name: string; age: number; gender: string; city: string; country: string; languages: string[] };
  originClass: ClassTier; currentClass: ClassTier;
  education: { level: string; field?: string; credentials: string[] };
  career: {
    group: string; role: string; level: string; employerOrClubOrChannel?: string;
    tenureYears: number; employmentStatus: string; schedulePattern: string;
    income: { main: number; side: number; period: string; stability: string; payday?: string };
    fame: { followersByPlatform: Record<string, number>; recognition: number; reputation: number; scandalRisk: number };
  };
  assets: { housing: object; vehicles: object[]; valuables: object[]; savings: number; investments: object[] };
  debts: { type: string; balance: number; monthlyPayment: number }[];
  family: {
    parents: object[]; siblings: object[]; circumstance: string;
    maritalStatus: string; children: object[]; exPartners: object[];
    expectations: string[]; obligations: string[];
  };
  life: { weeklySchedule: object; personality: Record<string, number>; values: string[]; hobbies: string[] };
  boundaries: { goal: string; openness: number; pace: string; hardLimits: string[]; privacyLevel: string };
  visual: { avatarIdentityId: string; backgroundSeed: string; backgroundTheme: string };
  disclosure: { layer: 1 | 2 | 3 | 4; knownFacts: string[] };
};
```

- Lưu ID/seed và ledger, không lưu base64 ảnh trong save; migration save cũ sinh bổ sung nghề/tài sản/gia đình một lần rồi khóa, không đổi mặt/tên/quan hệ đã có.
- Mọi thay đổi tài sản/gia đình/nghề ghi vào timeline NPC để callback và Life Recap dùng lại.

## 10. Acceptance tests

- **NPCC-01:** Sinh 1.000 NPC random phổ thông, phân phối tầng lớp khớp mục 2.1 trong sai số hợp lý; giàu/rất giàu là thiểu số.
- **NPCC-02:** Pool có đủ creator/influencer/TikToker/model/diễn viên/ca sĩ/cầu thủ/bác sĩ/lập trình viên/doanh nhân/giáo viên và các nhóm mục 3.8; nghề phổ thông chiếm đa số.
- **NPCC-03:** Không NPC nào có tuổi/thâm niên/cấp bậc mâu thuẫn (bác sĩ chuyên khoa 19 tuổi, CEO 30 năm kinh nghiệm ở tuổi 25).
- **NPCC-04:** Nghề có giấy phép luôn có học vấn/chứng chỉ tương ứng, trừ biến cố khai gian có dấu hiệu và hệ quả.
- **NPCC-05:** Tài sản ròng mọi NPC tính đúng từ ledger nhà/xe/đồ/tiết kiệm/đầu tư trừ nợ; không tài sản lớn không nguồn.
- **NPCC-06:** Thu nhập, chi phí nơi sống, nhà/xe và nợ nhất quán; lương thấp + siêu xe phải kèm vay/thừa kế/thu nhập phụ giải thích được.
- **NPCC-07:** Chỉ NPC công chúng/creator có follower lớn; NPC thường follower nhỏ hoặc không hiện follower.
- **NPCC-08:** Follower và thu nhập creator tương xứng, hoặc có lý do lệch (mua follower, hết thời, niche khó kiếm tiền) đọc được qua tương tác.
- **NPCC-09:** Influencer/TikToker có niche, lịch đăng/livestream, hợp đồng brand, áp lực thuật toán và ranh giới quay chụp đời tư.
- **NPCC-10:** Model/diễn viên/ca sĩ có agency/lịch casting/quay/diễn, thu nhập theo dự án, mức nổi tiếng tách khỏi tài năng/thu nhập.
- **NPCC-11:** Cầu thủ có vị trí/CLB/hạng đấu/chỉ số/hợp đồng/lịch tập-trận/chấn thương/chuyển nhượng; lương khớp hạng đấu.
- **NPCC-12:** Bác sĩ/điều dưỡng có chuyên khoa/ca trực; hủy hẹn vì cấp cứu xảy ra có lý do và NPC đề xuất lại khi còn hứng thú.
- **NPCC-13:** Lập trình viên có cấp bậc/stack/nơi làm/on-call; doanh nhân có dòng tiền/nợ kinh doanh; giáo viên có cấp học/môn/lịch dạy.
- **NPCC-14:** Sinh viên, người tìm việc, nội trợ, người về hưu xuất hiện trong pool với đời sống/tài chính riêng, không bị coi là lỗi dữ liệu.
- **NPCC-15:** Mỗi NPC có gia đình gốc: cha mẹ, anh chị em hoặc hoàn cảnh đặc biệt (mồ côi, chỉ còn bố/mẹ, ở với ông bà, cha mẹ ly hôn).
- **NPCC-16:** NPC có thể đã cưới/ly hôn/góa/có con riêng; lịch chăm con, cấp dưỡng và người cũ ảnh hưởng hẹn hò thật.
- **NPCC-17:** Gia đình NPC có kỳ vọng/nghĩa vụ (chu cấp, chăm cha mẹ, áp lực cưới) tác động thời gian/tiền/quyết định quan hệ.
- **NPCC-18:** Ra mắt gia đình, sống chung, cưới, thừa kế dùng đúng người trong gia phả NPC, không sinh lại gia đình mâu thuẫn.
- **NPCC-19:** Lịch sống theo nghề quyết định khả dụng chat/hẹn; NPC bận ca trực/livestream/trận đấu không trả lời tức thì như robot.
- **NPCC-20:** Tính cách/giá trị/sở thích không suy diễn cứng từ nghề/giới/vùng; cùng nghề có nhiều tính cách khác nhau rõ rệt.
- **NPCC-21:** Sở thích gắn địa điểm/hoạt động; random gặp NPC khớp bối cảnh địa điểm/giờ/mùa.
- **NPCC-22:** Hồ sơ mở 4 lớp thông tin đúng mức quan hệ; mới quen không thấy nợ/thu nhập chính xác/tài sản ròng.
- **NPCC-23:** Thẻ NPC hiện avatar painted A + background lung linh họa tiết random theo seed/nghề/văn hóa, không nền trắng, không flat/procedural/B/C.
- **NPCC-24:** Cùng NPC giữ nguyên mặt/avatar/background/nghề/tài sản/gia đình qua random/app/chat/profile/gia đình và save/reload.
- **NPCC-25:** Quota gặp người mới đúng 10 random + 20 app/ngày; NPC chủ động/danh bạ cũ không trừ quota; reload không hồi quota/reroll pool.
- **NPCC-26:** Kênh app lệch pool đúng bản chất: TikTok-like nhiều creator, Tinder-like lệch mục đích hẹn hò, Facebook-like lệch bạn chung/cộng đồng.
- **NPCC-27:** Gặp NPC giàu/nổi tiếng qua random phổ thông là hiếm, có bối cảnh hợp lý và cạnh tranh/ranh giới cao hơn NPC phổ thông.
- **NPCC-28:** Quà/tiền/danh tiếng không mua đồng ý làm quen/thân mật; NPC nhận ra săn giàu/săn fame và đặt ranh giới.
- **NPCC-29:** Khối Thân mật/Have sex có từ giai đoạn tìm hiểu với NPC trưởng thành; NPC đồng ý/có điều kiện/hoãn/từ chối theo tín hiệu, khóa tuyệt đối dưới 18.
- **NPCC-30:** NPC nổi tiếng có lớp bảo vệ riêng tư: lọc tin nhắn, hẹn kín đáo, nguy cơ lộ ảnh/fan/truyền thông khi hẹn hò.
- **NPCC-31:** NPC thay đổi theo thời gian: thăng chức/mất việc/viral/hết thời/mua nhà/trả nợ/cưới/ly hôn/sinh con; hồ sơ cập nhật và có callback.
- **NPCC-32:** Cho/vay tiền, tặng quà đắt, sống chung chia chi phí, cưới tài sản chung/riêng, ly hôn/thừa kế đọc đúng ledger NPC.
- **NPCC-33:** Điểm quan hệ cộng ít theo ngữ cảnh, lặp lại giảm dần; biết thêm thông tin NPC không cộng điểm ồ ạt.
- **NPCC-34:** UI hồ sơ có tab Tổng quan/Nghề & lịch/Tài sản & lối sống/Gia đình/Thân mật/Ký ức; thông tin chưa biết hiện gợi mở, không trống trơn.
- **NPCC-35:** Desktop/mobile screenshot thẻ NPC, hồ sơ 4 lớp, NPC creator, cầu thủ, bác sĩ, NPC giàu, NPC có con riêng; 0 tràn ngang, 0 lỗi console.
- **NPCC-36:** Save cũ migration bổ sung nghề/tài sản/gia đình một lần rồi khóa; không đổi tên/mặt/quan hệ/ký ức đã có.
- **NPCC-37:** Mô phỏng tối ưu 30 ngày không farm được NPC giàu/nổi tiếng thành nguồn tiền; thu nhập từ quan hệ bị trần bởi ranh giới/cooldown/ledger.
- **NPCC-38:** Phân phối giới/tuổi/vùng/văn hóa/nghề đủ đa dạng; avatar/background khớp nhân vật; trẻ em/thiếu niên không vào pool hẹn hò/thân mật.

## 11. Thứ tự triển khai gợi ý

1. Ledger NPC thống nhất: nghề/thu nhập/danh tiếng/tài sản/nợ/gia đình/lịch/ranh giới + seed/migration.
2. Pipeline sinh theo chuỗi phụ thuộc + phân phối tầng lớp/kênh/địa điểm + chống reroll/farm.
3. UI thẻ/hồ sơ 4 lớp + avatar painted A/background lung linh + tab nghề/tài sản/gia đình/thân mật.
4. Gameplay nối hệ: lịch khả dụng, ra mắt gia đình, cho/vay/tặng, sống chung/cưới/ly hôn/thừa kế, biến cố nghề/danh tiếng.
5. QA lái UI thật: sinh pool lớn kiểm phân phối, hẹn NPC creator/cầu thủ/bác sĩ/giàu/có con riêng, save cũ, screenshot desktop/mobile.
