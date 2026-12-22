# Một Đời — Checklist triển khai nội dung & hệ thống mở rộng

> Mục đích: biến yêu cầu mở rộng thành đầu việc có thể build, lái UI kiểm chứng và nghiệm thu bằng trạng thái thật. File này là đặc tả triển khai; không tự nó chứng minh tính năng đã có trong game.

## 0. Nguyên tắc chung và bất biến

### 0.1. Trải nghiệm mục tiêu

- [ ] Người chơi hiểu ngay: mình là ai, đang ở đâu, mấy giờ/ngày nào, có bao nhiêu tiền/sức khỏe/năng lượng, việc tiếp theo nên làm là gì.
- [ ] Mỗi hệ thống có vòng lặp rõ: **khám phá → chọn hành động → trả chi phí thời gian/tiền/năng lượng → nhận hệ quả → mở nội dung hoặc ký ức mới**.
- [ ] Nội dung mới dùng chung trạng thái nhân vật, tiền, thời gian, quan hệ, gia phả, tài sản, kỹ năng, bệnh, danh tiếng và nhật ký; không tạo “tiền/điểm” riêng không liên thông.
- [ ] Mọi hành động quan trọng đều hiện trước: điều kiện, chi phí, thời lượng, rủi ro chính, hệ quả dự kiến; sau khi làm hiện chênh lệch trước/sau.
- [ ] Có nội dung đời thường ấm áp xen kẽ biến cố; không biến mọi lượt thành drama, bệnh tật, tội phạm hoặc mất tiền.
- [ ] Ưu tiên desktop/landscape theo đặc tả hiện hành, nhưng không vỡ layout ở cửa sổ hẹp/mobile.

### 0.2. An toàn nội dung và khóa tuổi

- [ ] Nội dung hẹn hò tình dục, threesome, creator 18+, rượu/thuốc/cờ bạc chỉ mở khi đủ tuổi theo luật mô phỏng của quốc gia và người chơi đã opt-in pack tương ứng.
- [ ] Mọi cảnh thân mật chỉ giữa người trưởng thành, có đồng thuận rõ ràng, tôn trọng ranh giới, fade-to-black; không hiển thị hành vi tình dục explicit trên model 3D.
- [ ] Threesome/quan hệ mở chỉ khi **tất cả** người tham gia là người lớn, tự nguyện, đã thỏa thuận giới hạn; bất kỳ ai rút đồng thuận thì dừng ngay, không phạt quan hệ vì từ chối.
- [ ] Nghề mặt tối/cờ bạc/tù là mô phỏng hệ quả xã hội-pháp lý ở mức trừu tượng; không đưa hướng dẫn thực hiện hành vi phạm pháp ngoài đời.
- [ ] Casino/đua xe/đua ngựa có giới hạn tuổi, pháp lý theo quốc gia, giới hạn cược theo tài sản, cảnh báo nghiện và lựa chọn tự khóa.
- [ ] Trẻ em không tham gia dating tình dục, creator 18+, cờ bạc, nghề nguy hiểm/phạm pháp; lao động trẻ em nếu xuất hiện phải là biến cố xã hội có lựa chọn bảo vệ, không thưởng bóc lột.

### 0.3. Dữ liệu và khả năng kiểm chứng

- [ ] Mỗi entity có `id` ổn định, `version`, nguồn/license của ảnh/icon/model nếu dùng asset ngoài.
- [ ] Mọi random dùng seed lưu trong save để tái lập lỗi; nhật ký debug ghi seed + lựa chọn + hệ quả, nhưng UI người chơi không lộ công thức thô.
- [ ] Save cũ migrate được: nhân vật cũ không mất tiền, quan hệ, gia phả, tài sản, giấy tờ, snapshot; trường mới có mặc định hợp lý.
- [ ] Không tuyên bố hoàn thành chỉ bằng code/test đơn vị: mỗi luồng chính phải lái UI thật ít nhất một lần và ghi trạng thái trước/sau.
- [ ] Ảnh/icon có trạng thái tải/lỗi/dự phòng; mất mạng hoặc asset lỗi không làm trắng màn hình.

---

## 1. Random nhân vật, quốc gia, tính cách và chỉ số

### 1.1. Luồng tạo nhân vật

- [ ] Có nút **Ngẫu nhiên tất cả** tạo đồng thời: quốc gia/thành phố sinh, nguồn gốc gia đình, giới tính/bản dạng hiển thị, tên, ngoại hình, tính cách, năng khiếu, điểm yếu, gia cảnh, chỉ số, hoàn cảnh gia đình.
- [ ] Có random riêng từng nhóm: **Nơi sinh**, **Ngoại hình**, **Tính cách**, **Chỉ số**, **Gia cảnh**, **Tên**; khóa được nhóm muốn giữ rồi random phần còn lại.
- [ ] Có **Tạo lại** và **Hoàn tác lần random trước**; không mất nhân vật đang chỉnh vì bấm nhầm.
- [ ] Hiển thị thẻ tóm tắt trước khi bắt đầu: nơi sinh, gia đình/người giám hộ, 3 nét tính cách nổi bật, 2 năng khiếu, 1 điểm yếu, chỉ số chính, tiền/gia cảnh nếu bắt đầu lớn tuổi.
- [ ] Tuổi bắt đầu vẫn chỉ gồm **0 tuổi sơ sinh** hoặc nhập **0–49**; random không tạo mốc bắt đầu cố định ngoài quy tắc này.
- [ ] Nếu random ở tuổi >0, backstory phải nhất quán: học vấn, kỹ năng, nghề, tiền, nợ, quan hệ, giấy tờ, bệnh nền và tài sản phù hợp tuổi/quốc gia.
- [ ] Nếu random ở 0 tuổi: chỉ số là tiềm năng/sức khỏe sơ sinh; chưa có nghề, tiền riêng, kỹ năng nghề, quan hệ yêu đương hay giấy tờ cá nhân.

### 1.2. Phân phối random hợp lý

- [ ] Quốc gia/thành phố random theo trọng số có thể cấu hình: cân bằng giữa nơi đông dân và cơ hội khám phá nước nhỏ; không dồn gần như luôn vào vài nước lớn.
- [ ] Tên, ngôn ngữ, ngoại hình, trang phục và phong tục phù hợp quốc gia/nguồn gốc, đồng thời có biến thiên vùng miền, dân tộc, nhập cư và con lai; tránh khuôn mẫu/caricature.
- [ ] Tính cách gồm trục liên tục, ví dụ hướng nội–hướng ngoại, kỷ luật–bốc đồng, đồng cảm–lạnh lùng, tham vọng–an phận, tò mò–thận trọng, hài hước–nghiêm túc.
- [ ] Chỉ số ban đầu có tương quan nhẹ, không độc lập hoàn toàn: gia cảnh tốt tăng cơ hội học/dinh dưỡng nhưng không bảo đảm hạnh phúc; sức khỏe thấp có thể đi cùng ý chí cao.
- [ ] Không random nhân vật “toàn điểm tối đa” hoặc “toàn điểm đáy” trừ biến cố cực hiếm có ghi rõ; dùng ngân sách điểm + biến thiên theo tuổi/gia cảnh.
- [ ] Chỉ số hiển thị 0–100 có tooltip giải thích; chỉ số ẩn như tiềm năng di truyền không lộ số chính xác cho trẻ sơ sinh.

### 1.3. Acceptance tests

- [ ] **RND-01:** Bấm Ngẫu nhiên tất cả 20 lần: mỗi lần có quốc gia, thành phố, tên, tính cách, chỉ số và gia cảnh; không trường bắt buộc nào trống.
- [ ] **RND-02:** Khóa quốc gia + ngoại hình, random phần còn lại 10 lần: hai nhóm đã khóa không đổi, các nhóm khác có thay đổi.
- [ ] **RND-03:** Random ở 0 tuổi: nghề trống, tiền cá nhân 0/không áp dụng, không giấy tờ cá nhân, người giám hộ tồn tại.
- [ ] **RND-04:** Random ở 25 tuổi: học vấn/nghề/tiền/quan hệ/giấy tờ nhất quán, không có bằng đại học nếu backstory chưa học.
- [ ] **RND-05:** Cùng seed + cùng lựa chọn cho cùng kết quả; đổi seed cho kết quả khác trong đa số lần thử.
- [ ] **RND-06:** Kiểm tra mẫu lớn bằng script: không quốc gia nào chiếm tỷ lệ bất hợp lý ngoài trọng số cấu hình; chỉ số nằm trong giới hạn.

---

## 2. Nghề nghiệp trống ở 0 tuổi và trạng thái đời sống

- [ ] Trường nghề của trẻ 0 tuổi là `null`; UI ghi **“Chưa có nghề”**, không ghi “Thất nghiệp”, “Freelancer” hay nghề của cha mẹ.
- [ ] Tách riêng các trạng thái: `lifeStage`, `educationStatus`, `occupation`, `employmentStatus`, `guardian`, `legalCapacity`.
- [ ] Trẻ nhỏ hiển thị trạng thái phù hợp: sơ sinh, ở nhà với người chăm sóc, mẫu giáo, tiểu học, trung học; đây không phải nghề kiếm tiền.
- [ ] Không có lương, nhiệm vụ nghề, thăng chức, sa thải, thuế thu nhập cá nhân hay KPI cho trẻ chưa đủ tuổi lao động.
- [ ] Khi đến tuổi lao động hợp pháp, mở lựa chọn học tiếp, học nghề, việc bán thời gian, thực tập hoặc chưa đi làm; không tự gán nghề.
- [ ] Custom bắt đầu ở tuổi trưởng thành có thể random nghề hoặc để trống/thất nghiệp theo backstory, nhưng phải phân biệt “chưa có nghề” với “đang tìm việc”.

### Acceptance tests

- [ ] **JOB-AGE-01:** Tạo nhân vật 0 tuổi: hồ sơ, top bar, profile và điện thoại đều không hiện nghề/lương.
- [ ] **JOB-AGE-02:** Tăng tuổi qua mẫu giáo/tiểu học: trạng thái học thay đổi, nghề vẫn trống.
- [ ] **JOB-AGE-03:** Đến tuổi lao động: xuất hiện lựa chọn nghề/học nghề; trước khi chọn vẫn không tự có lương.
- [ ] **JOB-AGE-04:** Save/load và export/import giữ đúng `occupation = null`.

---

## 3. Đồng hồ realtime hiển thị bên ngoài

### 3.1. Hiển thị và nhịp thời gian

- [ ] Thanh thời gian luôn nhìn thấy ở top bar: giờ:phút:giây, thứ, ngày/tháng/năm, mùa, múi giờ thành phố hiện tại, tuổi chính xác và giai đoạn đời.
- [ ] Đồng hồ tự chạy từng giây thật ngay khi vào game; không cần bấm Sống tiếp mới nhảy giờ.
- [ ] Mặc định đề xuất: **1 giây thật = 5 phút game** ở tốc độ 1x, đủ thấy đời sống trôi nhưng không đốt hết một ngày quá nhanh; có Pause, 1x, 4x, 16x.
- [ ] Hành động có thời lượng riêng vẫn tua thời gian hợp lý: ăn/uống vài phút, hẹn hò vài giờ, chuyến bay theo lịch trình, khóa học theo buổi/tuần.
- [ ] Nút **SỐNG TIẾP (+1 Quý)** vẫn là nhịp quyết định chính; đồng hồ realtime điều khiển sinh hoạt, giờ mở cửa, NPC, thời tiết, ngày/đêm và sự kiện vi mô.
- [ ] Khi storylet quan trọng, hộp thoại quyết định, cảnh thân mật, khám bệnh, phiên tòa hoặc mua bán lớn xuất hiện: tự pause hoặc giảm tốc, hiện rõ trạng thái pause.
- [ ] Người chơi chỉnh được tốc độ mặc định, tắt tự pause sự kiện nhỏ, chọn định dạng 12/24 giờ.
- [ ] Đổi thành phố/quốc gia cập nhật múi giờ, jet lag, giờ mở cửa và lịch NPC; không làm ngày sinh/tuổi nhảy sai.
- [ ] Thoát game rồi quay lại: chỉ cộng thời gian offline theo trần cấu hình và tóm tắt chuyện đã xảy ra; không phạt nặng vì người chơi nghỉ chơi.

### 3.2. Hệ quả theo giờ

- [ ] NPC có lịch ngủ, học/làm, ăn, giải trí, online; nhắn tin/gọi điện ngoài giờ hợp lý có thể bị chậm trả lời hoặc gây khó chịu.
- [ ] Cửa hàng, trường, bệnh viện, gym, casino, sân bay có giờ mở cửa; ngoài giờ hiện lựa chọn thay thế như cấp cứu, mua online, hẹn hôm sau.
- [ ] Năng lượng, đói, vệ sinh, stress, buồn ngủ thay đổi theo giờ; thức khuya nhiều ngày tạo trait và rủi ro sức khỏe.
- [ ] Sự kiện theo mùa/lễ hội/sinh nhật/hạn đóng tiền/kỳ thi/lịch lương kích hoạt đúng mốc, có nhắc trước khi cần chuẩn bị.

### 3.3. Acceptance tests

- [ ] **CLK-01:** Vào game, chờ 5 giây thật: giây trên đồng hồ nhảy từng giây và phút game tăng theo tốc độ đã chọn.
- [ ] **CLK-02:** Pause: đồng hồ đứng yên nhưng vẫn thao tác UI được; resume chạy tiếp từ đúng mốc.
- [ ] **CLK-03:** Đổi 1x/4x/16x: tốc độ game thay đổi tương ứng, không nhân đôi thu nhập/chi phí.
- [ ] **CLK-04:** Mở storylet quan trọng: đồng hồ pause; chọn xong mới chạy tiếp.
- [ ] **CLK-05:** Bay sang múi giờ khác: giờ địa phương, ngày, jet lag và lịch hẹn cập nhật; tuổi không sai.
- [ ] **CLK-06:** Reload sau thời gian offline mô phỏng: có tóm tắt, không mất tiền/sức khỏe vô lý, không lặp sự kiện.

---

## 4. Khám phá: Nhà của tôi và nhiều địa điểm chi tiết

### 4.1. Cấu trúc menu

- [ ] Tab Khám phá mở ngay danh sách địa điểm dạng shell-first; không chờ dựng toàn bộ scene 3D mới cho bấm.
- [ ] **Nhà của tôi** luôn ghim đầu danh sách, hiện ảnh/model, địa chỉ/thành phố, loại nhà, số tầng/phòng, người đang ở cùng, tình trạng và nút Vào nhà.
- [ ] Các địa điểm còn lại nằm trong nhóm/Option gọn: Sinh hoạt, Học tập, Công việc, Sức khỏe, Giải trí, Mua sắm, Thể thao, Du lịch, Pháp lý, Mặt tối, Ngoài trời.
- [ ] Có tìm kiếm, lọc theo mở cửa/khoảng cách/chi phí/tuổi, mục yêu thích và địa điểm vừa đến.
- [ ] Mỗi thẻ địa điểm có ảnh/icon, tên, khoảng cách, thời gian di chuyển, chi phí dự kiến, giờ mở cửa, mức đông, yêu cầu tuổi/giấy tờ và 2–4 hành động nổi bật.

### 4.2. Danh mục địa điểm tối thiểu

- [ ] Nhà của tôi; nhà cha mẹ/người giám hộ; nhà bạn/người yêu; phòng trọ/ký túc xá.
- [ ] Trường mầm non/tiểu học/trung học; đại học/cao đẳng; trung tâm ngoại ngữ; trường nghề; thư viện; lớp thanh nhạc/võ/nhảy/vẽ.
- [ ] Văn phòng; coworking; nhà máy/xưởng; công trường; bệnh viện/phòng khám; hiệu thuốc; đồn cảnh sát; tòa án; nhà tù/trại cải tạo; ngân hàng; cơ quan giấy tờ.
- [ ] Chợ; siêu thị; trung tâm thương mại; cửa hàng thời trang; trang sức; điện máy; hiệu sách; cửa hàng nhạc cụ; showroom xe; garage/sửa xe; bất động sản.
- [ ] Cafe; nhà hàng; quán ăn đường phố; rạp phim; karaoke; bar/club người lớn; casino hợp pháp; sân bowling/bi-a; phòng game/esports; sân khấu/nhà hát; trường quay; phòng thu.
- [ ] Gym; sân bóng đá/bóng rổ/tennis/cầu lông; hồ bơi; công viên; bờ sông/bãi biển; núi/cắm trại; ngoại ô/nông trại; vườn thú/bảo tàng.
- [ ] Bến xe; ga tàu; sân bay; bến cảng; khách sạn/homestay; điểm du lịch địa phương.
- [ ] Trường đua xe; trường đua ngựa; sân golf; câu lạc bộ võ; spa/massage lành mạnh; trung tâm thiền/yoga.
- [ ] Địa điểm mặt tối chỉ mở theo tuổi/pháp lý/storylet: sòng bạc, tụ điểm cá cược, khu vực rủi ro; không biến thành bản đồ hướng dẫn phạm pháp.

### 4.3. Chi tiết từng scene

- [ ] Scene đúng bản chất: gym có rack, dumbbell ghi kg, bench, cable, treadmill, gương, locker, huấn luyện viên; bệnh viện có tiếp nhận, phòng khám, xét nghiệm, nhà thuốc, bác sĩ/y tá.
- [ ] Hotspot bấm được có nhãn, chi phí/thời lượng/hệ quả; NPC mặc và hoạt động đúng bối cảnh, có tên, vai trò, mood và thoại theo ký ức.
- [ ] Scene đổi theo quốc gia/thành phố, thu nhập khu vực, mùa, thời tiết, ngày/đêm, ngày lễ và trạng thái nhân vật.
- [ ] Nhà của tôi xem được mặt tiền, từng tầng, floor plan, từng phòng, nội thất/smart item, người ở cùng, độ sạch, hư hỏng và việc nhà cần làm.
- [ ] Di chuyển tới địa điểm tính thời gian, tiền, phương tiện, giấy tờ nếu quốc tế, rủi ro kẹt xe/thời tiết; đi gần có đi bộ/xe đạp/xe máy/ô tô/taxi/metro/bus.
- [ ] Địa điểm đóng cửa/khóa tuổi/thiếu tiền/thiếu giấy tờ phải nói rõ lý do và nút xử lý, không im lặng vô hiệu hóa.

### 4.4. Acceptance tests

- [ ] **EXP-01:** Mở Khám phá: Nhà của tôi ở đầu, danh sách/Option hiện nhanh trước khi scene nặng tải xong.
- [ ] **EXP-02:** Vào Nhà của tôi: đổi tầng/phòng, bấm nội thất, thực hiện ngủ/nấu/tắm/làm việc; thời gian và chỉ số đổi đúng.
- [ ] **EXP-03:** Vào gym, bệnh viện, trường học, trung tâm thương mại, sân bay: mỗi nơi có hotspot/NPC/hành động riêng, không dùng chung một mẫu chữ.
- [ ] **EXP-04:** Đến địa điểm đóng cửa hoặc chưa đủ tuổi: bị chặn với lý do và lựa chọn thay thế.
- [ ] **EXP-05:** Tìm kiếm/lọc/yêu thích hoạt động; reload giữ yêu thích và địa điểm gần đây.
- [ ] **EXP-06:** Tải lạnh sau reload: lối vào Nhà của tôi và gym xuất hiện/bấm được kịp thời, không treo main thread.

---

## 5. Gia đình và gia phả nhiều hoàn cảnh

### 5.1. Hoàn cảnh khởi đầu

- [ ] Random/cấu hình được các hoàn cảnh: đủ cha mẹ; chỉ mẹ; chỉ cha; cha mẹ ly hôn/ly thân; cha/mẹ tái hôn có cha dượng/mẹ kế; sống với ông bà; sống với cô/dì/chú/bác/cậu; anh/chị lớn chăm sóc; gia đình nhận nuôi; gia đình bảo trợ; mồ côi trong cơ sở chăm sóc; cha mẹ đi làm xa; gia đình đa thế hệ; gia đình đơn thân thu nhập thấp/cao.
- [ ] Mỗi hoàn cảnh có người giám hộ hợp pháp, nơi ở, nguồn chu cấp, mức ổn định, quan hệ nội/ngoại, khả năng hỗ trợ học tập và storylet riêng.
- [ ] Không mặc định “mồ côi = đời bất hạnh toàn diện” hay “đủ cha mẹ = hạnh phúc”; tính cách, thu nhập, sức khỏe, văn hóa và lựa chọn tạo biến thiên.
- [ ] Trẻ luôn có ít nhất một cơ chế chăm sóc an toàn; nếu biến cố làm mất người giám hộ, hệ thống kích hoạt họ hàng/cơ quan bảo trợ thay vì để trẻ tự sống một mình.
- [ ] Cha mẹ/họ hàng là NPC thật: tuổi, nghề, sức khỏe, tính cách, nơi sống, quan hệ, ký ức, mục tiêu riêng; họ già đi, đổi việc, bệnh, chuyển nhà, kết hôn, sinh con, mất.
- [ ] Anh chị em ruột, cùng cha khác mẹ, cùng mẹ khác cha, con nuôi, con riêng được phân biệt đúng trong cây và cách gọi tiếng Việt.
- [ ] Di truyền ngoại hình/năng khiếu/nguy cơ bệnh từ cha mẹ sinh học; con nuôi thừa hưởng môi trường/giá trị gia đình nuôi, không bị ép giống gene.
- [ ] Gia phả xem được tổ tiên/con cháu nhiều đời, lọc nội/ngoại/còn sống/đã mất/thế hệ; bấm người mở hồ sơ và hành động tương tác.
- [ ] Sự kiện gia đình: sinh nhật, họp mặt, giỗ/tưởng niệm, chăm người bệnh, tranh chấp thừa kế, hòa giải, hỗ trợ tiền/học phí, giới thiệu việc/người yêu, áp lực kết hôn/sinh con.
- [ ] Import/export GEDCOM giữ quan hệ và người giám hộ; dữ liệu người còn sống có tùy chọn ẩn khi chia sẻ.

### 5.2. Acceptance tests

- [ ] **FAM-01:** Random 30 đời sơ sinh: xuất hiện nhiều hoàn cảnh khác nhau, mỗi đời có người giám hộ/nơi ở hợp lệ.
- [ ] **FAM-02:** Tạo đời chỉ mẹ, chỉ cha, mồ côi sống với ông bà, nhận nuôi: cây gia phả, hồ sơ, nhà ở và thoại NPC khớp hoàn cảnh.
- [ ] **FAM-03:** Người giám hộ mất/chuyển đi: hệ thống chuyển quyền chăm sóc và tạo storylet, trẻ không bị kẹt trạng thái.
- [ ] **FAM-04:** Cha mẹ tái hôn/sinh thêm con: quan hệ kế/ruột/nửa ruột hiển thị đúng, ký ức và thừa kế cập nhật.
- [ ] **FAM-05:** Bấm từng họ hàng trong cây: mở đúng hồ sơ, tuổi/nghề/nơi sống/quan hệ khớp dữ liệu mô phỏng.

---

## 6. Nghề nghiệp, nhiệm vụ, training, chứng chỉ và học vấn

### 6.1. Mô hình nghề dùng chung

Mỗi nghề phải có dữ liệu tối thiểu:

- [ ] Tên nghề, ngành, mô tả đời sống thật, nơi làm việc, lịch làm, mức thu nhập theo quốc gia/thành phố, độ ổn định, stress, nguy hiểm, nguy cơ tự động hóa/AI.
- [ ] Điều kiện vào nghề: tuổi, học vấn, bằng cấp/chứng chỉ, kỹ năng, sức khỏe, giấy phép, lý lịch, vốn, thiết bị, quan hệ/giới thiệu.
- [ ] Thang cấp bậc: thực tập/học việc → nhân viên → chuyên viên → senior → lead/quản lý → chuyên gia/chủ doanh nghiệp, tùy nghề.
- [ ] Lương/giờ hoặc lương tháng, thưởng, hoa hồng, tip, cổ phần, chi phí hành nghề, thuế/bảo hiểm, ngày trả lương.
- [ ] Chỉ số hiệu suất, uy tín nghề, quan hệ sếp/đồng nghiệp/khách hàng, burnout, nguy cơ sa thải/kỷ luật.
- [ ] Nhiệm vụ theo ngày/tuần/quý: việc thường, việc khó, khủng hoảng, dự án, khách hàng, đào tạo, thi chứng chỉ, networking.
- [ ] Training/học hỏi: khóa nội bộ, mentor, tự học, workshop, chứng chỉ, đại học/cao đẳng, thực hành; tốn thời gian/tiền/năng lượng, tăng kỹ năng và mở thăng tiến.
- [ ] Đánh giá định kỳ: đạt/vượt/không đạt, tăng lương, thưởng, cảnh cáo, chuyển bộ phận, sa thải; kết quả dựa trên hiệu suất + quan hệ + kinh tế, không chỉ random.
- [ ] Đối thoại NPC nghề nghiệp: sếp giao việc, đồng nghiệp nhờ hỗ trợ, khách hàng phàn nàn, mentor góp ý, đối thủ cạnh tranh; NPC nhớ lời hứa/xung đột cũ.
- [ ] Nghỉ việc, chuyển nghề, nghỉ thai sản/chăm con, nghỉ bệnh, hưu trí, quay lại nghề sau gián đoạn; kỹ năng cũ hao mòn nhưng không mất trắng.

### 6.2. Danh mục nghề cần bổ sung

- [ ] **Kiếm tiền nhanh/gig:** shipper giao đồ ăn/hàng, tài xế công nghệ, giao hàng kho, phụ quán, bán hàng thời vụ, gia sư, dịch thuật tự do, chụp ảnh sự kiện, sửa điện/nước tại nhà, chăm thú cưng, dọn nhà.
- [ ] **Freelance/remote:** lập trình, thiết kế, viết nội dung, dịch thuật, marketing, kế toán từ xa, tư vấn, dựng video, quản trị mạng xã hội, bán template/sản phẩm số.
- [ ] **Creator/thương mại số:** livestreamer, streamer game, bán hàng livestream, KOC/KOL, tiếp thị liên kết/affiliate, chủ shop online, dropshipping hợp pháp, podcaster, YouTuber/TikToker hư cấu, creator 18+ tách pack.
- [ ] **Nghệ thuật/giải trí:** ca sĩ, nhạc sĩ, diễn viên, vũ công, người mẫu, MC, biên kịch, đạo diễn, nhà sản xuất, họa sĩ, nhiếp ảnh gia, game streamer, vận động viên/esports.
- [ ] **Khởi nghiệp/doanh nghiệp:** startup founder, chủ quán/cloud kitchen, chủ shop, agency, công ty công nghệ, nhà sản xuất, nhượng quyền, doanh nghiệp gia đình, nhà đầu tư/angel.
- [ ] **Chuyên môn cần bằng cấp:** bác sĩ, y tá/điều dưỡng, dược sĩ, giáo viên, giảng viên, luật sư, thẩm phán, kỹ sư, kiến trúc sư, kế toán/kiểm toán, nhà khoa học, phi công, cảnh sát, quân nhân, công chức.
- [ ] **Công nghệ/dữ liệu:** software developer, AI engineer, data analyst/scientist, cybersecurity, DevOps, product manager, QA, game developer, UX/UI designer.
- [ ] **Dịch vụ/vận hành:** nhân viên bán hàng, chăm sóc khách hàng, lễ tân, đầu bếp, barista, thợ làm tóc/nail/spa, hướng dẫn viên, nhân viên khách sạn, bảo vệ, kỹ thuật viên xe điện, thợ cơ khí.
- [ ] **Tài chính/bất động sản:** nhân viên ngân hàng, môi giới chứng khoán/bất động sản, bảo hiểm, trader, chuyên viên rủi ro, quản lý tài sản.
- [ ] **Nông nghiệp/môi trường:** nông dân, kỹ sư nông nghiệp, nuôi trồng thủy sản, năng lượng xanh, kiểm lâm, cứu hộ động vật.
- [ ] **Thể thao/sức khỏe:** huấn luyện viên gym, huấn luyện viên võ, vận động viên chuyên nghiệp, trọng tài, chuyên gia dinh dưỡng, vật lý trị liệu.
- [ ] **Mặt tối** được tách ở mục 8, không trộn vào danh sách nghề hợp pháp.

### 6.3. Học vấn, chứng chỉ và giấy phép

- [ ] Lộ trình học: mẫu giáo → tiểu học → trung học → cao đẳng/đại học/trường nghề → sau đại học; có học bổng, vay học phí, học bán thời gian, bảo lưu, bỏ học, học lại.
- [ ] Ngành học liên kết nghề: y, luật, sư phạm, kỹ thuật, kinh tế, nghệ thuật, công nghệ, nông nghiệp, thể thao; đổi ngành tốn thời gian/tiền nhưng giữ một phần kỹ năng.
- [ ] Chứng chỉ ngắn hạn: ngoại ngữ, lái xe, an toàn thực phẩm, kế toán, cloud/AI, huấn luyện viên, sơ cứu, hành nghề môi giới; có hạn dùng và gia hạn.
- [ ] Nghề bị khóa nếu thiếu bằng/chứng chỉ: UI ghi rõ thiếu gì, học ở đâu, thời gian, chi phí, điều kiện thi và nghề trung gian có thể làm trước.
- [ ] Thi cử có chuẩn bị, điểm, đậu/rớt, thi lại, gian lận có rủi ro kỷ luật; không biến mọi kỳ thi thành random thuần túy.
- [ ] Bằng cấp nước ngoài cần công nhận khi chuyển quốc gia; một số nghề phải thi giấy phép lại.

### 6.4. Nhiệm vụ và bối cảnh nghề

- [ ] Mỗi nhóm nghề có ít nhất: nhiệm vụ thường, nhiệm vụ tăng level, nhiệm vụ quan hệ NPC, khủng hoảng, cơ hội thăng tiến, biến cố đạo đức.
- [ ] Ví dụ shipper: nhận đơn, kẹt xe, khách hủy, mưa bão, đánh giá sao, bảo dưỡng xe, lên hạng tài xế, thưởng giờ cao điểm.
- [ ] Ví dụ ca sĩ/diễn viên: luyện thanh/diễn xuất, casting, thu âm/quay phim, fan, scandal, hợp đồng, tour, giải thưởng, burnout.
- [ ] Ví dụ livestream/affiliate: chọn ngách, lịch live, sản phẩm, tương tác, thuật toán, hoàn hàng, quảng cáo sai sự thật, khóa kênh, thuế thu nhập.
- [ ] Ví dụ khởi nghiệp: ý tưởng, vốn, thuê người, sản phẩm, khách hàng, dòng tiền, gọi vốn, khủng hoảng, bán công ty/phá sản.
- [ ] Ví dụ bác sĩ/giáo viên/luật sư: ca trực/lớp học/vụ việc, đạo đức nghề, hồ sơ, đồng nghiệp, người bệnh/học sinh/khách hàng, nguy cơ kiện tụng/kỷ luật.
- [ ] Hoàn thành nhiệm vụ tăng XP nghề, kỹ năng, uy tín, quan hệ và cơ hội lương; thất bại có đường sửa sai, không khóa chết sự nghiệp vì một lựa chọn.

### 6.5. Acceptance tests

- [ ] **CAR-01:** Nhân vật 16–18 tuổi xem nghề: thấy việc bán thời gian/gig phù hợp tuổi; nghề cần bằng đại học bị khóa kèm lộ trình.
- [ ] **CAR-02:** Vào nghề shipper: nhận đơn, hoàn thành/thất bại, tiền/thời gian/năng lượng/đánh giá thay đổi; bảo dưỡng xe ảnh hưởng rủi ro.
- [ ] **CAR-03:** Học chứng chỉ/training: tốn tiền/thời gian, tăng kỹ năng, mở cấp bậc hoặc tăng lương sau đánh giá.
- [ ] **CAR-04:** Ứng tuyển bác sĩ/luật sư khi chưa đủ bằng: bị chặn rõ lý do; sau khi học/thi đạt mới ứng tuyển được.
- [ ] **CAR-05:** Làm ca sĩ/diễn viên/livestreamer/affiliate: có nhiệm vụ, NPC đối thoại, thu nhập biến động, fan/uy tín và rủi ro riêng.
- [ ] **CAR-06:** Khởi nghiệp: thuê người, chi lương, bán sản phẩm/dịch vụ, dòng tiền âm/dương, có thể phá sản hoặc tăng trưởng.
- [ ] **CAR-07:** Thăng chức/tăng lương chỉ xảy ra khi đủ hiệu suất + kỹ năng/chứng chỉ + thời gian; bị cảnh cáo/sa thải có nguyên nhân ghi nhật ký.
- [ ] **CAR-08:** Nghỉ việc/chuyển nghề/hưu trí không làm mất lịch sử nghề, chứng chỉ và quan hệ NPC cũ.

---

## 7. Tài sản và Shopping đầy đủ

### 7.1. Cấu trúc Shopping

- [ ] Đổi “Mua nhanh” thành **Shopping** với danh mục: Thời trang, Trang sức/phụ kiện, Điện tử/công cụ, Nội thất/smart item, Xe cộ, Nhà đất, Sức khỏe/làm đẹp, Thể thao, Nhạc cụ/sáng tạo, Thú cưng, Quà tặng, Dịch vụ.
- [ ] Mỗi danh mục có tìm kiếm, lọc giá/thương hiệu hư cấu/tình trạng/công dụng, sắp xếp, so sánh, yêu thích, giỏ hàng và mua trả góp nếu đủ điều kiện.
- [ ] Thẻ sản phẩm có ảnh/model, tên/dòng/phiên bản, giá, giảm giá, đánh giá, tình trạng, thông số chính, **dùng để làm gì**, hiệu ứng gameplay, chi phí vận hành/bảo trì.
- [ ] Mua hàng kiểm tra tiền, tuổi, giấy phép, nơi chứa/garage, giao hàng, bảo hành, đổi/trả, thuế/phí; không trừ tiền nếu giao dịch thất bại.
- [ ] Inventory hiển thị vị trí đang để, người đang dùng, tình trạng, khấu hao, lịch sử mua/sửa/bán, nút dùng/trang bị/đặt vào phòng/garage/tặng/cho thuê/bán/cầm cố/bảo hiểm.
- [ ] Thời trang/trang sức ảnh hưởng ngoại hình, tự tin, danh tiếng, phù hợp bối cảnh; mặc sai dress code có hệ quả xã hội nhẹ, không khóa cứng vô lý.
- [ ] Công cụ/thiết bị mở hành động: laptop/PC học/làm/stream/AI; máy ảnh creator; nhạc cụ biểu diễn; dụng cụ sửa chữa; thiết bị gym tăng thể lực; bếp tốt nấu ăn ngon hơn.
- [ ] Xe có model/thông số/biển số/km/bảo hiểm/đăng kiểm/bảo dưỡng; dùng đi lại, shipper/tài xế, du lịch, chở gia đình/người yêu.
- [ ] Nhà có tour/floor plan/tầng/phòng/nội thất/giá/thuê/vay/phí; mua/thuê/bán/cho thuê/nâng cấp/sửa chữa.
- [ ] Quà tặng có mức phù hợp theo sở thích NPC, dịp, ngân sách và ký ức; quà đắt không tự động mua tình cảm.

### 7.2. Acceptance tests

- [ ] **SHOP-01:** Mở Shopping: thấy đủ danh mục, tìm/lọc/so sánh hoạt động, mỗi món có ảnh/icon + công dụng.
- [ ] **SHOP-02:** Mua laptop/thời trang/trang sức/công cụ/xe/nhà: tiền giảm đúng, món vào inventory/nhà/garage, dùng được và tạo hệ quả gameplay.
- [ ] **SHOP-03:** Thiếu tiền/chưa đủ tuổi/thiếu giấy phép/không có chỗ chứa: giao dịch bị chặn với lý do, tiền không bị trừ.
- [ ] **SHOP-04:** Sửa/nâng cấp/bán/tặng/cho thuê ít nhất một món: tình trạng, giá trị, quan hệ hoặc thu nhập thay đổi đúng.
- [ ] **SHOP-05:** Reload: inventory, vị trí món đồ, tình trạng và lịch sử giao dịch còn nguyên.

---

## 8. Mặt tối xã hội, tù/cải tạo, casino, đua xe và đua ngựa

### 8.1. Nghề/hoạt động mặt tối

- [ ] Chỉ mở cho người trưởng thành hoặc biến cố xã hội phù hợp tuổi; nội dung ở mức lựa chọn/hệ quả, không hướng dẫn phạm pháp.
- [ ] Nhóm vai trò mô phỏng: môi giới chợ đen, cho vay nặng lãi, lừa đảo online, trộm cắp, buôn lậu, bảo kê, đánh bạc trái phép, đua xe trái phép, rửa tiền, tội phạm mạng; mỗi vai có thu nhập, rủi ro, danh tiếng ngầm, kẻ thù, cảnh sát và đường hoàn lương.
- [ ] Chỉ số riêng: mức bị chú ý, bằng chứng, nợ giang hồ, uy tín ngầm, đồng phạm, nạn nhân bị ảnh hưởng, karma/đạo đức, nguy cơ trả thù.
- [ ] Hành động càng sinh lời càng tăng rủi ro tích lũy; không có vòng lặp “phạm pháp vô hạn, tiền tăng, không hậu quả”.
- [ ] Có lựa chọn từ chối, báo cảnh sát, bảo vệ nạn nhân, trả nợ, rời nhóm, làm chứng, chuộc lỗi; NPC nhớ hành vi cũ.
- [ ] Bị bắt phụ thuộc bằng chứng/mức chú ý/quốc gia/luật sư/quan hệ, không chỉ một lần tung xúc xắc.

### 8.2. Tòa án, nhà tù và cải tạo

- [ ] Luồng đầy đủ: bị điều tra → bắt giữ → luật sư → phiên tòa → tuyên án/trắng án → thi hành án → xét giảm án/phóng thích có điều kiện → tái hòa nhập.
- [ ] Trong tù có lịch sinh hoạt, bạn tù, quản giáo, thăm gặp, thư/tin nhắn gia đình, lao động, học văn hóa/nghề, tư vấn tâm lý, thư viện, thể thao, kỷ luật, bạo lực/bắt nạt ở mức không graphic.
- [ ] Nhiệm vụ cải tạo: học nghề, lao động tốt, giúp bạn tù, tham gia trị liệu, bồi thường nạn nhân, viết thư xin lỗi khi phù hợp; hoàn thành tăng điểm cải tạo.
- [ ] Giảm án có trần theo luật mô phỏng, không xóa án ngay sau vài nhiệm vụ; vi phạm kỷ luật làm mất điểm, kéo dài xét giảm hoặc tăng án.
- [ ] Ra tù có hồ sơ án tích ảnh hưởng việc làm, visa, thuê nhà, quan hệ; có chương trình tái hòa nhập, việc làm hỗ trợ, xóa/giảm ảnh hưởng theo thời gian và hành vi.
- [ ] Gia đình/người yêu phản ứng theo ký ức, mức độ tội, hỗ trợ thăm gặp và khả năng tha thứ.

### 8.3. Casino, cá cược, đua xe, đua ngựa

- [ ] Casino hợp pháp theo quốc gia/tuổi: slot, roulette, blackjack/baccarat mô phỏng đơn giản, poker NPC; hiện tỷ lệ/nhà cái có lợi thế, giới hạn cược, lịch sử thắng thua.
- [ ] Đua xe hợp pháp: xem/cược, tham gia giải, nâng cấp xe, kỹ năng lái, tai nạn/bảo hiểm; đua trái phép thuộc mặt tối và rủi ro cảnh sát.
- [ ] Đua ngựa: lịch đua, ngựa/nài, phong độ, cược thắng/đặt, chăm sóc/sở hữu ngựa nếu đủ giàu; không bảo đảm thắng bằng chỉ số ẩn.
- [ ] Có dấu hiệu nghiện: vay để cược, giấu gia đình, stress, mất ngủ; mở lựa chọn tự khóa, tư vấn, giới hạn tiền, nhờ người thân giữ tài chính.
- [ ] Thắng lớn tạo thuế, chú ý xã hội, nguy cơ lừa đảo/rửa tiền cáo buộc; thua lớn tạo nợ và storylet gia đình.

### 8.4. Acceptance tests

- [ ] **DARK-01:** Nhân vật chưa đủ tuổi không vào casino/nghề mặt tối người lớn; UI giải thích khóa.
- [ ] **DARK-02:** Làm hoạt động mặt tối nhiều lần: tiền tăng nhưng mức chú ý/bằng chứng/karma xấu tăng; cuối cùng có điều tra/bắt giữ.
- [ ] **DARK-03:** Ra tòa với/không luật sư: kết quả và án thay đổi theo bằng chứng, không mất trắng nhân vật vì một random.
- [ ] **DARK-04:** Trong tù làm nhiệm vụ cải tạo: điểm cải tạo tăng, được xét giảm án trong trần; vi phạm kỷ luật làm giảm cơ hội.
- [ ] **DARK-05:** Ra tù: án tích ảnh hưởng xin việc/visa; hoàn lương lâu dài giảm ảnh hưởng.
- [ ] **DARK-06:** Casino/đua xe/đua ngựa: cược, thắng/thua, giới hạn tuổi/tiền, tự khóa và lịch sử giao dịch hoạt động.

---

## 9. Profile và điện thoại giống điện thoại thật

### 9.1. Profile nhân vật

- [ ] Profile gồm ảnh/model, tên, tuổi/ngày sinh, nơi sinh/nơi sống, quốc tịch, ngôn ngữ, gia đình/người giám hộ, học vấn, nghề hoặc “Chưa có nghề”, kỹ năng, tính cách, chỉ số, sức khỏe/bệnh, tài sản/nợ, giấy tờ, danh tiếng, thành tựu, nhật ký chương đời.
- [ ] Có tab Tổng quan, Gia đình, Học vấn/Nghề, Kỹ năng, Sức khỏe, Tài sản, Giấy tờ, Quan hệ, Thành tựu, Nhật ký.
- [ ] Thông tin nhạy cảm có mức riêng tư: công khai/bạn bè/gia đình/chỉ mình tôi; NPC chỉ biết điều họ có lý do biết.
- [ ] Profile cập nhật ngay sau random, sinh nhật, đổi nghề, kết hôn/ly hôn, bệnh, mua nhà/xe, vào tù/ra tù.
- [ ] Có xuất thẻ nhân vật/face code/save; không lộ dữ liệu thật của người chơi.

### 9.2. Điện thoại trong game

- [ ] Giao diện điện thoại có màn hình khóa, giờ/ngày, pin/sóng mô phỏng, thông báo, màn hình chính, dock, tìm kiếm app, cài đặt, chế độ không làm phiền.
- [ ] App tối thiểu: Điện thoại, Tin nhắn, Danh bạ, Mạng xã hội, Video ngắn, Livestream, Dating, Email, Lịch, Bản đồ, Ngân hàng, Shopping, Việc làm, Học tập, Sức khỏe, Ảnh, Ghi chú, Thời tiết, Tin tức, Đầu tư, Creator/18+ nếu opt-in.
- [ ] Tin nhắn NPC có lịch sử, trạng thái đã xem/đang nhập, ảnh/voice note mô phỏng, lựa chọn trả lời, gọi điện/video, chặn/báo cáo; NPC tự nhắn theo lịch/mood/ký ức.
- [ ] Mạng xã hội có đăng bài/ảnh/video, follower, tương tác, bình luận NPC, trending, drama, quảng cáo/affiliate, riêng tư và khóa tài khoản.
- [ ] Dating app có hồ sơ, swipe/match, chat, hẹn gặp, cảnh báo lừa đảo; chỉ người lớn với nội dung người lớn.
- [ ] Ngân hàng có số dư, giao dịch, vay/thẻ tín dụng, hóa đơn, nhắc hạn; shopping/đầu tư đồng bộ tiền thật trong game.
- [ ] Lịch đồng bộ sinh nhật, hẹn hò, ca làm, lớp học, khám bệnh, chuyến bay, phiên tòa, hạn giấy tờ/visa.
- [ ] Trẻ em có điện thoại giới hạn theo tuổi/giám hộ; sơ sinh không có điện thoại cá nhân.
- [ ] Thông báo có mức ưu tiên, gom nhóm, tắt tiếng theo app; không spam che storylet quan trọng.

### 9.3. Acceptance tests

- [ ] **PHONE-01:** Mở profile sau random/đổi nghề/kết hôn/bệnh: mọi trường khớp trạng thái game.
- [ ] **PHONE-02:** Mở điện thoại: vào được tin nhắn, mạng xã hội, dating, ngân hàng, lịch, shopping; dữ liệu đồng bộ với hệ thống chính.
- [ ] **PHONE-03:** NPC tự nhắn theo bối cảnh; trả lời/chặn/báo cáo thay đổi quan hệ và ký ức.
- [ ] **PHONE-04:** Đặt hẹn khám/hẹn hò/ca làm: lịch và thông báo nhắc đúng giờ game.
- [ ] **PHONE-05:** Trẻ chưa đủ tuổi không thấy dating/creator/casino; sơ sinh không có điện thoại cá nhân.

---

## 10. Kỹ năng mềm/cứng, thanh nhạc, võ và du lịch ngoại ô

### 10.1. Hệ kỹ năng

- [ ] Kỹ năng cứng: lập trình, dữ liệu/AI, ngoại ngữ, kế toán, lái xe, nấu ăn, sửa chữa, y tế sơ cứu, thiết kế, dựng video, bán hàng, đầu tư.
- [ ] Kỹ năng mềm: giao tiếp, thuyết trình, đàm phán, lãnh đạo, đồng cảm, quản lý thời gian, kỷ luật, sáng tạo, giải quyết xung đột, networking.
- [ ] Nghệ thuật/thể chất: thanh nhạc, nhạc cụ, diễn xuất, nhảy, vẽ, võ thuật, bơi, chạy, gym, yoga/thiền, thể thao đồng đội.
- [ ] Mỗi kỹ năng có cấp 0–100, XP, nguồn học, giáo viên/trung tâm, chi phí, thời lượng, điều kiện tuổi/sức khỏe, chứng chỉ/biểu diễn/thi đấu, hao mòn nếu bỏ lâu.
- [ ] Học có tiến trình theo buổi, bài tập, kiểm tra, phản hồi giáo viên/NPC, bạn học; không bấm một lần nhảy từ 0 lên chuyên gia.
- [ ] Kỹ năng mở nghề/nhiệm vụ/lựa chọn thoại: thanh nhạc mở ca sĩ/karaoke; võ mở tự vệ/huấn luyện viên/vệ sĩ; giao tiếp mở đàm phán/hẹn hò; lái xe mở shipper/đua xe.
- [ ] Quá tải học/làm giảm hiệu quả, tăng stress/chấn thương; nghỉ ngơi và giáo viên tốt tăng tốc độ học.

### 10.2. Du lịch ngoại ô và trải nghiệm

- [ ] Địa điểm ngoại ô: nông trại, làng nghề, hồ/thác, núi, biển gần, rừng, cắm trại, homestay, chợ phiên, lễ hội địa phương.
- [ ] Chuyến đi có phương tiện, thời gian, chi phí, người đi cùng, thời tiết, hành lý, hoạt động, ảnh kỷ niệm, rủi ro lạc đường/xe hỏng/mưa bão.
- [ ] Đi cùng gia đình/bạn/người yêu tạo ký ức/callback; đi một mình phục hồi tinh thần hoặc mở gặp gỡ mới.
- [ ] Du lịch xa/quốc tế vẫn kiểm tra passport/visa/vé; ngoại ô trong nước không cần passport.

### 10.3. Acceptance tests

- [ ] **SKILL-01:** Học thanh nhạc/võ/giao tiếp/lập trình nhiều buổi: XP/cấp tăng dần, tiền/thời gian/năng lượng giảm đúng.
- [ ] **SKILL-02:** Đạt mốc kỹ năng mở nghề/nhiệm vụ/lựa chọn mới; chưa đạt thì UI chỉ rõ cần bao nhiêu.
- [ ] **SKILL-03:** Bỏ tập lâu: kỹ năng hao mòn nhẹ, học lại nhanh hơn học từ đầu.
- [ ] **SKILL-04:** Đi ngoại ô cùng NPC: chi phí/thời gian/ảnh/ký ức/quan hệ cập nhật; thời tiết xấu có lựa chọn đổi kế hoạch.

---

## 11. Thư giãn, sức khỏe tinh thần, bệnh viện và bệnh tật

### 11.1. Thư giãn/phục hồi

- [ ] Hoạt động thư giãn: ngủ đủ, đi dạo, cafe, đọc sách, nghe nhạc, tắm, spa/massage lành mạnh, yoga/thiền, câu cá, picnic, xem phim, chơi game, gặp bạn/gia đình, du lịch ngoại ô, nghỉ phép.
- [ ] Mỗi hoạt động ghi thời lượng, chi phí, năng lượng/stress/hạnh phúc/sức khỏe tinh thần thay đổi, điều kiện địa điểm/người đi cùng.
- [ ] Thư giãn có hiệu quả giảm dần nếu lặp liên tục; trốn tránh công việc/học tập quá lâu tạo hậu quả nhưng không phạt người chơi vì nghỉ ngơi hợp lý.
- [ ] Dominant mood phản ánh stress/năng lượng/sức khỏe/quan hệ; BurnedOut khóa lựa chọn tăng ca và gợi ý phục hồi/khám.

### 11.2. Bệnh viện và bệnh

- [ ] Bệnh viện/phòng khám có tiếp nhận, khám tổng quát, chuyên khoa, xét nghiệm, chẩn đoán hình ảnh, nhà thuốc, cấp cứu, nhập viện, phẫu thuật, phục hồi chức năng, tư vấn tâm lý.
- [ ] NPC bác sĩ, y tá, dược sĩ, nhân viên tiếp nhận có tên, chuyên môn, thái độ, lịch trực, thoại và ký ức bệnh án.
- [ ] Bệnh/trạng thái gồm cảm cúm, sốt, đau dạ dày, dị ứng, hen, tiểu đường, huyết áp, tim mạch, chấn thương thể thao/tai nạn, bệnh răng, mắt, da liễu, nhiễm trùng, STI, mang thai, trầm cảm/lo âu/burnout, mất ngủ, nghiện cờ bạc/chất kích thích ở mức mô phỏng an toàn.
- [ ] Triệu chứng xuất hiện theo tuổi, gene, lối sống, nghề, môi trường, quan hệ tình dục không an toàn, du lịch, dịch bệnh; không chẩn đoán chắc chắn chỉ từ một triệu chứng.
- [ ] Luồng khám: mô tả triệu chứng → khám/xét nghiệm → chẩn đoán → lựa chọn điều trị → thuốc/lịch tái khám → hồi phục/biến chứng → hóa đơn/bảo hiểm.
- [ ] Thuốc có liều/lịch/ tác dụng phụ/tương tác cơ bản; quên thuốc, tự mua thuốc, bỏ điều trị có hệ quả nhưng luôn có đường quay lại chăm sóc.
- [ ] Bảo hiểm y tế, khám sức khỏe định kỳ, tiêm chủng, tầm soát, hồ sơ bệnh án và giấy nghỉ bệnh đồng bộ nghề/học.
- [ ] Bệnh nặng tạo storylet gia đình/tài chính/công việc; có khoảng lặng hồi phục, không dồn biến cố y tế liên tục.

### 11.3. Acceptance tests

- [ ] **HEALTH-01:** Stress cao/năng lượng thấp: thư giãn/ngủ/nghỉ phép phục hồi chỉ số, đồng hồ và tiền thay đổi đúng.
- [ ] **HEALTH-02:** Nhân vật có triệu chứng: vào bệnh viện, gặp bác sĩ/y tá, xét nghiệm, nhận chẩn đoán và phác đồ.
- [ ] **HEALTH-03:** Uống thuốc/tái khám đúng lịch: bệnh cải thiện; bỏ điều trị có nguy cơ nặng hơn và nhắc quay lại.
- [ ] **HEALTH-04:** Hóa đơn/bảo hiểm/giấy nghỉ bệnh đồng bộ tiền, nghề/học và lịch điện thoại.
- [ ] **HEALTH-05:** Bệnh không lặp vô lý mỗi quý; sau biến cố lớn có thời gian hồi phục và nội dung đời thường.

---

## 12. Quan hệ: làm quen, hẹn hò, quà, nhẫn, hôn nhân, ngoại tình và chia tay

### 12.1. Giai đoạn và chỉ số quan hệ

- [ ] Giai đoạn: người lạ → quen biết → bạn bè → thân thiết → tìm hiểu → hẹn hò → chính thức → sống chung → đính hôn → kết hôn; có bạn thân, đồng nghiệp, hàng xóm, người yêu cũ, vợ/chồng cũ.
- [ ] Chỉ số nhiều chiều: thân thiết, tin tưởng, tôn trọng, hấp dẫn, tương thích, ghen tuông, cam kết, nợ ân tình, oán giận, an toàn cảm xúc, lịch sử chung.
- [ ] NPC có tính cách, giá trị, mục tiêu, lịch trình, gia đình, nghề, sở thích/ghét/sợ, ranh giới, xu hướng tình dục/bản dạng hiển thị và ký ức; không phải mọi NPC đều thích nhân vật.
- [ ] Quan hệ đồng tính, khác giới, song tính/toàn tính, vô tính lãng mạn và bản dạng đa dạng được thể hiện tôn trọng; NPC có xu hướng riêng, từ chối không bị biến thành thử thách để “bẻ cong”.
- [ ] Làm quen qua trường/lớp, công việc, gym/cafe, bạn chung, hội nhóm, du lịch, mạng xã hội, dating app, mai mối, hàng xóm; bối cảnh ảnh hưởng thoại và rủi ro.
- [ ] Đối thoại NPC chủ động: chào hỏi, nhớ chuyện cũ, rủ đi chơi, tán tỉnh người lớn khi phù hợp, hỏi thăm khi bệnh, ghen, xin lỗi, làm hòa, chia tay.

### 12.2. Hẹn hò, quà và tăng quan hệ

- [ ] Hẹn hò có địa điểm, thời gian, chi phí, hoạt động, dress code, người đi cùng, thời tiết, mini-interaction đọc tín hiệu, lựa chọn chia hóa đơn, về sớm/ở lại, đưa về nhà.
- [ ] Tặng quà theo sở thích/dịp/ngân sách/ký ức: hoa, sách, thời trang, trang sức, công nghệ, trải nghiệm, quà tự làm; quà không phù hợp có thể gây khó xử.
- [ ] Shopping cùng nhau, nấu ăn, du lịch, chăm bệnh, hỗ trợ gia đình/công việc, giới thiệu bạn bè/gia đình tạo ký ức sâu hơn quà đắt tiền.
- [ ] Hành động lặp cùng một kiểu giảm hiệu quả; quan hệ cần thời gian, giao tiếp, tôn trọng ranh giới và giải quyết xung đột.
- [ ] Cờ xanh/đỏ: tôn trọng, nhất quán, kiểm soát, ghen bệnh hoạn, bạo lực, lừa tiền; người chơi có lựa chọn rời đi, tìm hỗ trợ, chặn/báo cáo.

### 12.3. Thân mật người lớn, threesome và quan hệ mở

- [ ] Chỉ người lớn, pack 18+ opt-in, đồng thuận rõ ràng, kiểm tra ranh giới, biện pháp an toàn, địa điểm riêng tư, dừng lại bất cứ lúc nào, aftercare; fade-to-black.
- [ ] Hệ quả có thể gồm thân mật/tin tưởng, mang thai, STI, scandal, ghen tuông, thay đổi cam kết; không thưởng ép buộc/kiểm soát.
- [ ] Threesome/quan hệ mở/polyamory chỉ khi mọi người trưởng thành, tự nguyện, thỏa thuận giới hạn, kiểm tra ghen tuông và an toàn; NPC có quyền từ chối/rút lui.
- [ ] Không dùng threesome như phần thưởng mở khóa bằng tiền/quà; trọng tâm là giao tiếp, tin tưởng và hệ quả quan hệ.

### 12.4. Nhẫn, đính hôn, hôn nhân

- [ ] Mua nhẫn trong Shopping: kiểu, chất liệu, giá, kích cỡ, khắc chữ, trả góp; nhẫn đắt không bảo đảm đồng ý.
- [ ] Cầu hôn cần mức cam kết/tin tưởng/thời gian quen, bối cảnh, lời thoại, gia đình hai bên, kế hoạch tài chính/con cái/nơi sống.
- [ ] NPC có thể đồng ý, hoãn, từ chối; từ chối không tự động xóa quan hệ nếu xử lý tôn trọng.
- [ ] Hôn nhân có đăng ký theo quốc gia/tuổi, lễ cưới tùy ngân sách/văn hóa, tài sản chung/riêng, thỏa thuận tiền hôn nhân, sống chung, con cái, họ hàng hai bên.
- [ ] Đời sống hôn nhân có việc nhà, tiền bạc, chăm con, sự nghiệp, thân mật, xung đột, hòa giải, tư vấn hôn nhân.

### 12.5. Ngoại tình, phát hiện, chia tay, ly hôn

- [ ] Ngoại tình gồm cảm xúc, nhắn tin bí mật, hẹn hò, thân mật người lớn; hệ thống lưu bằng chứng, người biết chuyện, nguy cơ bị phát hiện theo hành vi và NPC xung quanh.
- [ ] Khi bị phát hiện: đối chất, thú nhận/phủ nhận, xin lỗi, tư vấn, tạm xa, chia tay, ly hôn, tranh chấp tài sản/quyền nuôi con; NPC phản ứng theo tính cách/ký ức.
- [ ] Chia tay có lý do, cách nói, chia đồ/nhà/thú cưng, chặn liên lạc, người yêu cũ quay lại, làm bạn sau chia tay nếu cả hai muốn.
- [ ] Ly hôn có thủ tục, chi phí, thời gian, tài sản, nợ, con cái, cấp dưỡng, quan hệ gia đình hai bên.
- [ ] Sau chia tay có giai đoạn hồi phục, hỗ trợ bạn bè/gia đình, không ép hẹn hò ngay.

### 12.6. Acceptance tests

- [ ] **REL-01:** Làm quen NPC qua ít nhất 3 bối cảnh; NPC nhớ lần gặp và chủ động nhắn/gặp lại hợp lý.
- [ ] **REL-02:** Hẹn hò + tặng quà phù hợp/không phù hợp: chỉ số, tiền, thời gian, ký ức thay đổi khác nhau.
- [ ] **REL-03:** Quan hệ đồng tính/khác giới đều đi qua cùng giai đoạn; NPC không hợp xu hướng từ chối tôn trọng.
- [ ] **REL-04:** Chưa đủ tuổi hoặc chưa opt-in: không xuất hiện nội dung thân mật 18+/threesome.
- [ ] **REL-05:** Threesome/quan hệ mở chỉ mở khi mọi NPC người lớn đồng thuận; một người từ chối thì không diễn ra.
- [ ] **REL-06:** Mua nhẫn, cầu hôn đủ/chưa đủ điều kiện: đồng ý/hoãn/từ chối hợp lý, không chỉ dựa giá nhẫn.
- [ ] **REL-07:** Kết hôn, sống chung, sinh/nhận nuôi con, xung đột và hòa giải cập nhật gia phả/nhà/tài chính.
- [ ] **REL-08:** Ngoại tình bị phát hiện: đối chất và hệ quả chia tay/ly hôn/tư vấn hoạt động; bằng chứng không tự biến mất.
- [ ] **REL-09:** Chia tay/ly hôn chia tài sản/con cái đúng trạng thái; người yêu cũ còn trong ký ức/gia phả.

---

## 13. Hình ảnh, icon và chất lượng UI/UX

### 13.1. Hình ảnh/icon

- [ ] Mỗi địa điểm, nghề, sản phẩm, kỹ năng, bệnh, app điện thoại và hành động chính có icon/ảnh nhất quán; không để danh sách chữ trần.
- [ ] Dùng bộ icon thống nhất nét/màu/kích thước; ảnh sản phẩm/địa điểm có tỷ lệ cố định, không méo, không che chữ.
- [ ] Icon có nhãn chữ đi kèm ở hành động quan trọng; không bắt người chơi đoán biểu tượng.
- [ ] Ảnh/model có nguồn/license rõ; không dùng logo/thương hiệu thật nếu chưa có quyền.
- [ ] Màu trạng thái nhất quán: xanh = an toàn/hoàn thành, vàng = cảnh báo, đỏ = nguy hiểm/bị chặn, xám = chưa mở; không chỉ dựa vào màu để truyền nghĩa.
- [ ] Có skeleton/loading, ảnh dự phòng, trạng thái trống có hướng dẫn hành động tiếp theo.

### 13.2. Điều hướng và bố cục

- [ ] Menu chính gọn: Cuộc sống, Khám phá/Bản đồ, Quan hệ/Gia đình, Sự nghiệp, Tài sản/Tài chính, SỐNG TIẾP; mục phụ trong Thêm/Option có tìm kiếm.
- [ ] Đồng hồ realtime, tiền, sức khỏe/năng lượng/stress/hạnh phúc luôn thấy nhưng không che nhân vật/scene.
- [ ] Right panel không che mặt nhân vật khi storylet; bottom dock không che hotspot quan trọng; chữ không tràn ở desktop hẹp/mobile.
- [ ] Mọi modal/drawer đóng bằng nút, bấm ngoài và Esc; quay lại giữ vị trí cuộn/lọc/trạng thái trước đó.
- [ ] Hành động phá hủy/tốn nhiều tiền/không quay lui có xác nhận rõ; giao dịch lớn hiện tổng chi phí trước khi chốt.
- [ ] Toast/thông báo không che nút quyết định; nhật ký lưu lại hệ quả quan trọng để xem sau.
- [ ] Hỗ trợ bàn phím, focus rõ, nhãn đọc màn hình, giảm chuyển động, cỡ chữ; tương phản đủ đọc trên nền sáng/tối.
- [ ] Thời gian phản hồi: bấm menu/danh sách hiện shell ngay; scene/model nặng tải lười, có tiến trình và hủy tải khi rời màn hình.

### 13.3. Acceptance tests UI/UX

- [ ] **UX-01:** Lái trọn luồng tạo random → vào game → Khám phá/Nhà của tôi → nghề → Shopping → điện thoại → quan hệ; không màn hình trắng, không nút chết.
- [ ] **UX-02:** Kiểm tra desktop landscape, cửa sổ hẹp và mobile 390px: đồng hồ, menu, right panel, dock không chồng chữ/nút.
- [ ] **UX-03:** Tắt asset/mạng mô phỏng: icon/ảnh dự phòng hiện, nội dung chữ và hành động vẫn dùng được.
- [ ] **UX-04:** Dùng bàn phím đi qua menu/modal/storylet; focus nhìn thấy, Esc đóng đúng lớp trên cùng.
- [ ] **UX-05:** Hành động tốn tiền/thời gian hiện chi phí trước, chênh lệch sau và ghi nhật ký.
- [ ] **UX-06:** Người chơi mới không cần đọc hướng dẫn dài vẫn tìm được Nhà của tôi, nghề, Shopping, điện thoại và SỐNG TIẾP trong lần đầu mở game.

---

## 14. Cân bằng kinh tế, tiến trình và rủi ro

### 14.1. Nguyên tắc cân bằng

- [ ] Thu nhập, giá nhà/xe/học phí/y tế/casino quy đổi theo quốc gia/thành phố và lạm phát; không dùng một mức giá toàn cầu.
- [ ] Nghề kiếm tiền nhanh cho tiền sớm nhưng tốn năng lượng, rủi ro tai nạn/đánh giá, trần thăng tiến thấp nếu không học thêm.
- [ ] Nghề cần bằng cấp tốn thời gian/tiền ban đầu nhưng thu nhập/ổn định/uy tín dài hạn cao hơn.
- [ ] Creator/livestream/affiliate/ca sĩ/diễn viên/khởi nghiệp có trần cao nhưng biến động, phụ thuộc kỹ năng, uy tín, thuật toán/thị trường và burnout.
- [ ] Mặt tối/casino có kỳ vọng dài hạn xấu hoặc rủi ro đuôi lớn; thắng sớm không thành chiến lược tối ưu bền vững.
- [ ] Quà tặng/shopping tăng quan hệ/danh tiếng có trần giảm dần; không mua được hôn nhân, bằng cấp, sức khỏe hoàn hảo hay giảm án vô hạn.
- [ ] Training tăng lương theo cấp bậc và đánh giá, không cộng lương ngay mỗi lần bấm học.
- [ ] Bệnh/tai nạn/tù/ly hôn gây chi phí thật nhưng có bảo hiểm, hỗ trợ gia đình, trả góp, phục hồi và đường quay lại.
- [ ] Đồng hồ realtime không tạo thu nhập thụ động vô hạn khi treo máy; lương/chi phí chốt theo lịch, offline có trần.
- [ ] Random nhân vật không tạo “build thắng chắc”; mọi lợi thế có đánh đổi hoặc biến cố tương ứng.

### 14.2. Rủi ro chính và cách giảm

| Rủi ro | Dấu hiệu | Cách giảm |
|---|---|---|
| Quá nhiều menu/nội dung làm người chơi lạc | Không tìm được Nhà của tôi, nghề, Shopping | Menu chính tối đa 5–6 mục, Option có tìm kiếm, gợi ý việc tiếp theo |
| Đồng hồ realtime gây áp lực/treo máy farm tiền | Người chơi chờ thay vì quyết định | Pause khi storylet, trần offline, thu nhập theo lịch, tốc độ chỉnh được |
| Nghề gig/creator/mặt tối quá lời | Mọi đời đều chọn một nghề | Trần thu nhập, burnout, rủi ro, chi phí thiết bị/thuế, biến động thị trường |
| Học đại học/chứng chỉ quá chậm, nhàm | Bỏ học vì không thấy tiến bộ | Mốc học kỳ, bạn học, thực tập, học bổng, nghề trung gian |
| Shopping thành danh sách vô hạn | Không biết món nào hữu ích | Lọc theo công dụng/ngân sách, so sánh, gợi ý theo nghề/mục tiêu |
| Casino/đua cược gây vòng lặp nghiện | Vay tiền cược liên tục | Giới hạn cược, tự khóa, cảnh báo, storylet hỗ trợ, kỳ vọng âm dài hạn |
| Tù/cải tạo quá dễ giảm án | Phạm pháp rồi “farm” nhiệm vụ | Trần giảm án, điểm cải tạo khó, án tích và hệ quả tái hòa nhập |
| Quan hệ thành thanh điểm mua bằng quà | Tặng quà đắt là kết hôn | Trần quà, tương thích/tin tưởng/ký ức/ranh giới, NPC từ chối |
| Bệnh tật dồn dập, trừng phạt ngẫu nhiên | Mỗi quý một bệnh nặng | Cooldown, yếu tố lối sống/gene, khám định kỳ, khoảng lặng hồi phục |
| Gia cảnh khó bị khắc họa định kiến | Mồ côi/đơn thân luôn tệ | Biến thiên tính cách/thu nhập/hỗ trợ, câu chuyện ấm áp và cơ hội thật |
| Nội dung 18+ xuất hiện sai tuổi/ngữ cảnh | NPC trẻ em hoặc chưa opt-in thấy thoại người lớn | Khóa cứng tuổi + opt-in + kiểm thử tự động mọi storylet |
| Scene/ảnh nặng làm treo Khám phá | Bấm địa điểm chờ lâu, nút không hiện | Shell-first, lazy-load, LOD/instancing, hủy tải, đo tải lạnh |
| Save cũ vỡ khi thêm hệ thống | Mất tiền/quan hệ/tài sản | Migration có version, backup trước migrate, test save mẫu nhiều tuổi |

### 14.3. Chỉ số cân bằng cần đo khi playtest

- [ ] Thời gian từ mở game tới hành động đầu tiên có ý nghĩa.
- [ ] Số lượt/quý trước khi người chơi hiểu nghề, tiền, thời gian và quan hệ.
- [ ] Phân phối nghề được chọn, thu nhập theo tuổi, tỷ lệ phá sản/tù/bệnh nặng/ly hôn.
- [ ] Tỷ lệ hoàn thành training/chứng chỉ/đại học và thời gian tới thăng chức đầu tiên.
- [ ] Mức dùng Shopping, điện thoại, Khám phá, thư giãn, bệnh viện; màn hình nào bị bỏ qua.
- [ ] Số storylet lặp, thời gian giữa hai biến cố lớn, tỷ lệ lựa chọn bị khóa vì mood/tiền/tuổi.
- [ ] FPS, thời gian mở Khám phá/Nhà của tôi/gym, dung lượng save và lỗi console trên desktop/mobile.

---

## 15. Thứ tự triển khai đề xuất

### Đợt 1 — Nền tảng nhìn thấy ngay

- [ ] Random nhân vật/quốc gia/tính cách/chỉ số + khóa nhóm.
- [ ] Nghề trống ở 0 tuổi và trạng thái học/lao động theo tuổi.
- [ ] Đồng hồ realtime trên top bar, pause/tốc độ, pause khi storylet.
- [ ] Khám phá shell-first: Nhà của tôi ghim đầu, Option địa điểm, tìm/lọc.
- [ ] Gia cảnh nhiều hoàn cảnh + người giám hộ.
- [ ] Profile cơ bản và điện thoại app cốt lõi.
- [ ] Icon/ảnh cho menu, địa điểm, nghề, sản phẩm, kỹ năng.

### Đợt 2 — Vòng lặp đời sống

- [ ] Nghề gig/freelance/shipper/livestream/bán hàng/affiliate/ca sĩ/diễn viên/khởi nghiệp.
- [ ] Nhiệm vụ nghề, training, chứng chỉ, đại học, thăng chức/tăng lương.
- [ ] Shopping đầy đủ và inventory dùng được.
- [ ] Kỹ năng mềm/cứng/thanh nhạc/võ, du lịch ngoại ô, thư giãn.
- [ ] Bệnh viện/bệnh/thuốc/bảo hiểm.
- [ ] Quan hệ làm quen/hẹn hò/quà/nhẫn/hôn nhân/ngoại tình/chia tay.

### Đợt 3 — Hệ quả sâu và nội dung đặc biệt

- [ ] Mặt tối, điều tra/tòa án/tù/cải tạo/tái hòa nhập.
- [ ] Casino/đua xe/đua ngựa và nghiện cờ bạc.
- [ ] Quan hệ mở/threesome người lớn đồng thuận, creator 18+ liên thông quan hệ/danh tiếng.
- [ ] Doanh nghiệp sâu, nhân viên, gọi vốn, phá sản/bán công ty.
- [ ] Storylet callback dài hạn cho gia đình, nghề, bệnh, tù, ngoại tình, tài sản và điện thoại.

---

## 16. Điều kiện nghiệm thu tổng thể

- [ ] Tất cả acceptance test RND, JOB-AGE, CLK, EXP, FAM, CAR, SHOP, DARK, PHONE, SKILL, HEALTH, REL và UX có kết quả đạt hoặc lỗi còn mở được ghi rõ.
- [ ] Lái UI thật ít nhất các đời mẫu: sơ sinh đủ cha mẹ; sơ sinh chỉ mẹ; mồ côi sống với ông bà; 18 tuổi học nghề; 25 tuổi shipper/freelancer; 28 tuổi ca sĩ/livestreamer; 30 tuổi khởi nghiệp; người trưởng thành vào tù/cải tạo; cặp đôi hẹn hò → nhẫn → hôn nhân → ngoại tình/chia tay.
- [ ] Mỗi đời mẫu ghi trạng thái trước/sau: tuổi, thời gian, tiền, chỉ số, nghề/cấp bậc, quan hệ, tài sản, sức khỏe, pháp lý.
- [ ] Save/load/reload/export/import không mất trạng thái; save cũ migrate được.
- [ ] Không lỗi console nghiêm trọng, không treo Khám phá, không chồng UI ở desktop/mobile kiểm thử.
- [ ] Báo cáo cuối phân biệt rõ: đã lái UI đạt, mới có code/test đơn vị, chưa làm, giới hạn cân bằng/nội dung.
