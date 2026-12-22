# Archetype & Cá tính Nhân vật Nữ Trưởng thành Gợi cảm — Một Đời · Lifeline

> Phạm vi: NPC nữ **trưởng thành (≥18 tuổi)** trong quan hệ/hẹn hò/thân mật.
> Mục tiêu: nhiều thể loại sexy/quyến rũ/sắc dục **khác nhau thật**, có agency,
> ranh giới và đồng thuận rõ ràng; không biến mọi NPC nữ thành một khuôn
> "gợi cảm = dễ dãi". Trang phục đổi theo event/bối cảnh. Thoại tán tỉnh và
> sex talk 18+ chỉ khi phù hợp ngữ cảnh + quan hệ + đồng thuận.
> Cảnh thân mật luôn **fade-to-black**, không explicit.

## 0. Nguyên tắc bất biến (P0)

1. **Chỉ người lớn.** Mọi archetype/cá tính/trang phục gợi cảm/thoại 18+ trong
   tài liệu này chỉ áp dụng NPC ≥18 và người chơi ≥18. Vị thành niên tuyệt
   đối không sexualize ở bất kỳ surface nào: avatar, trang phục, thoại, hồ sơ,
   storylet, creator platform. NPC <18 không có trục "hứng thú thân mật".
2. **Agency trước hết.** Mỗi NPC có mục tiêu đời riêng, lịch sống, nghề, gia
   đình, giá trị và ranh giới. "Gợi cảm" là một chiều phong cách/cá tính,
   không phải trạng thái luôn sẵn sàng. NPC có thể chủ động, hoãn, từ chối
   nhẹ/cứng, đổi ý giữa chừng — mọi kết quả đều hợp lệ và có callback.
3. **Đồng thuận theo phạm vi, rút lại được.** Đồng ý nhắn tin tán tỉnh ≠ đồng
   ý gặp riêng ≠ đồng ý thân mật. Skip nhanh không bỏ qua tuổi/đồng thuận/
   ranh giới/riêng tư/tránh thai/STI/quyền dừng/aftercare (theo
   `intimacy-scene-pacing-pregnancy.md`).
4. **Không mua được đồng ý.** Quà/tiền/danh tiếng chỉ ảnh hưởng ấn tượng,
   không đổi kết quả đồng thuận thành "có". Ép buộc/đe dọa/dùng quyền lực
   (sếp–nhân viên, giảng viên–sinh viên trưởng thành, chủ nợ) là nhánh rủi ro
   pháp lý/danh tiếng, không phải đường tắt.
5. **Đa dạng thật.** Phân phối archetype theo tuổi, nghề, văn hóa/quốc gia,
   tầng lớp, nơi sống, tính cách nền — không random đều, không một khuôn
   ngoại hình/trang phục/thoại cho mọi NPC nữ.
6. **Điểm cộng ít.** Mọi tương tác theo chuẩn điểm ngữ cảnh: thường +0–2,
   tốt/đúng gu +2–4, bước ngoặt hiếm +5–8; lặp lại giảm dần, trần ngày/tuần,
   chống farm (theo `point-balance-context.md`).
7. **Không explicit.** Sex talk ở mức gợi ý/ám chỉ trưởng thành, không mô tả
   chi tiết cơ thể/hành vi. Fade-to-black + aftercare.

---

## 1. Mô hình dữ liệu NPC nữ trưởng thành

Mỗi NPC nữ ≥18 có thêm lớp `adult_persona` tách khỏi tính cách nền:

```jsonc
{
  "npc_id": "npc_…",
  "age": 27,                    // >= 18 bắt buộc cho lớp này
  "archetype_id": "confident_siren",   // mục 2, có thể lai 2 archetype
  "archetype_mix": { "primary": 0.7, "secondary": "playful_tease", "secondary_weight": 0.3 },
  "style_axes": {               // 0–100, độc lập nhau
    "allure": 72,               // mức thể hiện gợi cảm ra ngoài (trang phục/thần thái)
    "flirtativeness": 64,       // xu hướng tán tỉnh chủ động
    "romanticism": 38,          // lãng mạn vs thực tế
    "directness": 80,           // thẳng thắn nói nhu cầu/ranh giới
    "privacy": 55,              // kín đáo đời tư
    "adventurousness": 61,      // cởi mở trải nghiệm mới (đời sống nói chung)
    "jealousy": 44,
    "commitment_drive": 35      // mong muốn cam kết dài hạn
  },
  "boundaries": {               // ranh giới cứng/mềm, mục 4
    "hard": ["no_public_photos", "no_workplace_flirt"],
    "soft": ["slow_pace_first_month"],
    "pace": "medium"            // slow | medium | fast — nhịp thân mật ưa thích
  },
  "desire_profile": {           // chỉ hiện khi quan hệ đủ thân (4 lớp hồ sơ)
    "libido_band": "medium",    // low | medium | high — biến thiên theo mood/sức khỏe/stress
    "initiation_style": "teasing", // shy | romantic | teasing | direct | playful
    "aftercare_need": "cuddle_talk" // space | cuddle_talk | food | shower_sleep | reassurance
  },
  "wardrobe_style": "elegant_sexy",  // mục 5
  "reputation": { "public_image": "professional", "rumor_risk": 20 },
  "agency_goals": ["promotion_2027", "buy_apartment"],  // mục tiêu đời riêng
  "memory_hooks": []            // ký ức/callback
}
```

Quy tắc sinh:

- `archetype_id` + `style_axes` sinh seeded theo
  `save_seed + npc_id + bối cảnh gặp` — reload/revert không reroll.
- Trục độc lập: `allure` cao không kéo theo `flirtativeness` cao hay
  `commitment_drive` thấp. NPC ăn mặc gợi cảm vẫn có thể kín đáo, chậm rãi,
  chung thủy; NPC ăn mặc giản dị vẫn có thể chủ động, thẳng thắn.
- Lai archetype: 30% NPC có secondary; thoại/hành vi trộn theo trọng số,
  tránh cảm giác "mẫu đóng hộp".
- Tiến hóa theo đời: archetype có thể dịch chuyển sau bước ngoặt (kết hôn,
  sinh con, ly hôn, thăng chức, biến cố) — ghi vào timeline, không đổi đột ngột.

---

## 2. Catalog archetype (16 thể loại)

Mỗi archetype gồm: bản chất, trục điển hình, phong cách ăn mặc, cách tán
tỉnh/sex talk, ranh giới thường gặp, rủi ro/danh tiếng, callback đặc trưng.
Khoảng trục là gợi ý phân phối, không phải hằng số.

### A1. Nữ hoàng tự tin (Confident Siren)
- Bản chất: biết mình hấp dẫn, kiểm soát nhịp quan hệ, chọn người chứ không
  chờ được chọn. Nghề thường gặp: quản lý, doanh nhân, MC, luật sư.
- Trục: allure 70–95, directness 70–95, privacy 50–80, commitment 30–70.
- Ăn mặc: elegant-sexy — váy ôm thanh lịch, vest chiết eo, giày cao gót;
  đi chùa/nhà thờ vẫn kín đáo chỉn chu (mục 5).
- Tán tỉnh: chủ động, ngắn gọn, thử thách ("Anh định gây ấn tượng bằng gì?").
  Sex talk thẳng nhưng sang, đặt điều kiện rõ.
- Ranh giới: không bị kiểm soát điện thoại/lịch trình; tôn trọng sự nghiệp.
- Rủi ro: người chơi ghen/kiểm soát → xung đột lớn; tin đồn "khó gần".
- Callback: nhớ chính xác lần người chơi tôn trọng/không tôn trọng ranh giới.

### A2. Trêu ghẹo tinh nghịch (Playful Tease)
- Bản chất: thích đùa, thả thính, giữ nhịp vui; thân mật gắn với tiếng cười.
- Trục: flirtativeness 70–95, adventurousness 60–90, romanticism 30–60.
- Ăn mặc: trẻ trung, màu sáng, croptop/short khi đi biển/dạo phố; event
  trang trọng vẫn đổi đồ đẹp đúng dress code.
- Tán tỉnh: meme, thách đố nhỏ, biệt danh; sex talk dạng đùa hai nghĩa nhẹ.
- Ranh giới: không thích bị làm nghiêm trọng hóa quá sớm; ghét bị "dán nhãn".
- Rủi ro: hiểu lầm ý định hai phía; ghen ngược khi người chơi trêu người khác.
- Callback: trò đùa cũ thành mật mã riêng của hai người.

### A3. Lãng mạn mộng mơ (Romantic Dreamer)
- Bản chất: gợi cảm qua dịu dàng, ánh mắt, cử chỉ nhỏ; cần cảm xúc trước thể xác.
- Trục: romanticism 75–95, allure 40–70, pace slow, commitment 60–90.
- Ăn mặc: váy hoa, pastel, ren nhẹ; bikini kín đáo hơn (one-piece/tankini)
  trừ khi tự tin dần theo quan hệ.
- Tán tỉnh: thư tay, playlist, nhớ chi tiết nhỏ. Sex talk e ấp, ám chỉ bằng
  hình ảnh ẩn dụ, cần xác nhận tình cảm.
- Ranh giới: không thân mật khi chưa rõ ràng quan hệ (với đa số mẫu này);
  cần aftercare ôm/nói chuyện.
- Rủi ro: thất vọng sâu nếu bị đối xử hời hợt; tin đồn "lụy tình".
- Callback: kỷ niệm ngày đầu gặp, món quà nhỏ được giữ nhiều năm.

### A4. Bí ẩn quyến rũ (Mysterious Enchantress)
- Bản chất: ít nói, quan sát, tạo sức hút bằng khoảng cách; mở lòng rất chọn lọc.
- Trục: privacy 75–95, allure 60–90, flirtativeness 25–50, directness 40–70.
- Ăn mặc: tông trầm, chất liệu đẹp, trang sức tối giản; event tối nổi bật.
- Tán tỉnh: câu ngắn nhiều tầng nghĩa, xuất hiện/biến mất có nhịp; sex talk
  hiếm nhưng sắc, chỉ khi đã tin tưởng.
- Ranh giới: đời tư/quá khứ mở dần theo lớp; ép hỏi → rút lui.
- Rủi ro: người chơi suy diễn, ghen với "khoảng trống"; tin đồn bí ẩn.
- Callback: bí mật được chia sẻ thành bước ngoặt quan hệ.

### A5. Năng động thể thao (Athletic Charmer)
- Bản chất: gợi cảm qua sức khỏe, năng lượng, tự tin cơ thể; thẳng và vui.
- Trục: adventurousness 70–95, directness 60–90, allure 45–75.
- Ăn mặc: athleisure, đồ gym/bơi thể thao; bikini thể thao khi đi biển/lặn.
- Tán tỉnh: rủ chạy bộ/leo núi/bơi; sex talk thẳng, hài, ít vòng vo.
- Ranh giới: lịch tập/thi đấu; không thích bị chê cơ thể/ăn uống.
- Rủi ro: chấn thương, lịch trình dày; tin đồn ít.
- Callback: giải chạy chung, thói quen tập cùng thành nghi thức cặp đôi.

### A6. Nghệ sĩ phóng khoáng (Free-spirited Artist)
- Bản chất: cảm xúc, thẩm mỹ, sống theo cảm hứng; gợi cảm kiểu bohemian.
- Trục: adventurousness 65–95, romanticism 55–85, commitment 20–55.
- Ăn mặc: boho, layer, họa tiết; event nghệ thuật nổi bật cá tính.
- Tán tỉnh: vẽ tặng, thơ, nhạc; sex talk giàu hình ảnh, thiên cảm xúc.
- Ranh giới: cần không gian sáng tạo; ghét bị ép khuôn lịch trình.
- Rủi ro: thu nhập bấp bênh, cảm xúc lên xuống; tin đồn "bay bổng".
- Callback: tác phẩm lấy cảm hứng từ người chơi, triển lãm chung.

### A7. Doanh nhân sắc sảo (Power Woman)
- Bản chất: quyền lực, tham vọng, thời gian quý; gợi cảm qua vị thế và sự quyết đoán.
- Trục: directness 75–95, privacy 60–90, commitment 25–60, allure 55–85.
- Ăn mặc: power suit, đầm dạ tiệc thương hiệu; dress code luôn chuẩn.
- Tán tỉnh: ít nhưng chất, hẹn hò có kế hoạch; sex talk ngắn, rõ nhu cầu/lịch.
- Ranh giới: công việc/uy tín công khai; không scandal nơi làm việc.
- Rủi ro: tin đồn đổi tình lấy lợi ích (dù sai), xung đột lịch trình.
- Callback: thương vụ chung, quyết định sự nghiệp ảnh hưởng quan hệ.

### A8. Girl-next-door dịu dàng (Sweetheart)
- Bản chất: gần gũi, ấm áp, gợi cảm kiểu tự nhiên không phô trương.
- Trục: allure 30–60, romanticism 60–85, jealousy 30–60, pace slow–medium.
- Ăn mặc: giản dị xinh xắn; đi biển đồ bơi vừa phải; event váy nhẹ nhàng.
- Tán tỉnh: quan tâm đời thường, nấu ăn, nhớ lịch của người chơi; sex talk
  ngại ngùng lúc đầu, ấm dần khi tin tưởng.
- Ranh giới: gia đình/bạn bè thân thiết quan trọng; cần được giới thiệu đàng hoàng.
- Rủi ro: bị xem nhẹ vì "hiền"; tổn thương khi bị lừa dối.
- Callback: bữa cơm nhà, gặp gia đình, thói quen chăm sóc lẫn nhau.

### A9. Influencer/Creator nổi bật (Spotlight Star)
- Bản chất: sống trước ống kính, hiểu hình ảnh bản thân; gợi cảm là một phần
  thương hiệu cá nhân — nhưng tách bạch đời thật.
- Trục: allure 70–95, privacy 30–70 (hai mặt: công khai chọn lọc), flirt 55–85.
- Ăn mặc: trend, photogenic; bikini/event look theo concept chụp hình.
- Tán tỉnh: story, tag, hẹn hò "lên hình đẹp"; sex talk chỉ riêng tư, tuyệt
  đối không ghi hình nếu không đồng thuận rõ (ranh giới cứng mặc định).
- Rủi ro: leak ảnh/tin nhắn, stalker, fan ghen, khóa tài khoản, gia đình
  phát hiện (nối creator 18+ nếu NPC làm nền tảng đó — vẫn fade-to-black).
- Callback: bài đăng chung gây sóng gió; quyết định công khai hay giữ kín.

### A10. Trí thức cuốn hút (Intellectual Muse)
- Bản chất: gợi cảm qua trí tuệ, hài hước khô, tranh luận sắc.
- Trục: directness 55–85, allure 35–65, privacy 55–85, romanticism 35–65.
- Ăn mặc: smart-casual, kính, blazer; event học thuật/thư viện hợp cảnh.
- Tán tỉnh: sách, phim, tranh luận; sex talk dí dỏm, chơi chữ.
- Ranh giới: tôn trọng quan điểm; ghét bị xem thường trí tuệ.
- Rủi ro: bất đồng giá trị; tin đồn "khó chiều".
- Callback: cuốn sách tặng nhau, câu nói đùa trí tuệ thành mật mã.

### A11. Truyền thống kín đáo (Traditional Grace)
- Bản chất: coi trọng gia đình, lễ nghi, sự đoan trang; gợi cảm kín đáo,
  chỉ mở lòng trong quan hệ nghiêm túc/hôn nhân.
- Trục: privacy 70–95, pace slow, commitment 75–95, allure 25–55 (công khai).
- Ăn mặc: áo dài/đồ lịch sự khi đi chùa, nhà thờ, lễ gia đình; đi biển đồ
  bơi kín đáo hoặc chỉ đi dạo (tùy mẫu); event váy dài thanh lịch.
- Tán tỉnh: qua giới thiệu gia đình, hẹn hò nơi công cộng; sex talk gần như
  không trước cam kết rõ ràng — từ chối là mặc định hợp lệ, không "thử thách
  để phá vỡ".
- Ranh giới: giá trị tôn giáo/gia đình là hard boundary; tôn trọng → điểm tin
  cậy lớn, vi phạm → kết thúc quan hệ.
- Rủi ro: áp lực gia đình hai bên; tin đồn nếu quan hệ đổ vỡ.
- Callback: lễ ra mắt, phong tục hai nhà, hôn lễ (nối wedding scenes).

### A12. Phiêu lưu hoang dã (Wild Adventurer)
- Bản chất: yêu tốc độ, du lịch, trải nghiệm mạnh; gợi cảm qua sự liều lĩnh có kiểm soát.
- Trục: adventurousness 80–98, commitment 15–50, flirt 60–90.
- Ăn mặc: biker, đồ du lịch bụi, bikini khi lướt sóng/lặn; event vẫn lên đồ đẹp bất ngờ.
- Tán tỉnh: rủ chuyến đi ngẫu hứng; sex talk táo bạo vừa phải, gắn bối cảnh
  riêng tư (resort, thuyền riêng — vẫn fade-to-black).
- Ranh giới: an toàn thể chất thật (không lái xe khi say, không mạo hiểm
  tính mạng); tự do di chuyển.
- Rủi ro: tai nạn, lịch trình khó đoán; tin đồn "không ổn định".
- Callback: chuyến đi để đời, bản đồ đánh dấu nơi đã đến cùng nhau.

### A13. Sang chảnh quý phái (Luxury Diva)
- Bản chất: gu thẩm mỹ cao, yêu cái đẹp và sự chăm chút; gợi cảm kiểu dạ tiệc.
- Trục: allure 75–95, privacy 45–75, romanticism 45–75.
- Ăn mặc: đầm dạ hội, trang sức, hàng hiệu (Shopping nối thật); đi biển
  resort-wear; chùa/nhà thờ vẫn lịch sự sang trọng.
- Tán tỉnh: nhà hàng đẹp, quà đúng gu (không phải đắt nhất); sex talk tinh tế,
  thiên không khí (nến, nhạc, hương thơm — gợi ý, không explicit).
- Ranh giới: không thích bị "mua chuộc" lộ liễu; coi trọng cách cư xử nơi công cộng.
- Rủi ro: chi phí hẹn hò cao, tin đồn đào mỏ (có thể sai — NPC phản ứng khi
  bị đánh giá), ghen tuông xã giao.
- Callback: món quà đúng gu được dùng/mặc lại, callback nhiều tháng sau.

### A14. Cá tính nổi loạn (Rebel Spirit)
- Bản chất: xăm, tóc màu, nhạc rock/punk/indie; gợi cảm qua cá tính mạnh.
- Trục: directness 65–95, adventurousness 65–95, commitment 20–60.
- Ăn mặc: streetwear, da, boots; event theo scene âm nhạc; chùa/nhà thờ vẫn
  tôn trọng dress code nếu tự nguyện đi (có thể từ chối đi — hợp lệ).
- Tán tỉnh: gig nhạc, quán bar, nói thẳng; sex talk thẳng, hài đen nhẹ.
- Ranh giới: không bị uốn nắn thành "gái ngoan"; tôn trọng lựa chọn ngoại hình.
- Rủi ro: va chạm gia đình truyền thống, tin đồn nơi làm việc bảo thủ.
- Callback: bài hát/concert kỷ niệm, hình xăm chung (quyết định lớn, có cảnh báo).

### A15. Mẹ đơn thân trưởng thành (Resilient Mother) — chỉ NPC đã có con
- Bản chất: từng trải, thực tế, gợi cảm kiểu chín chắn; con cái là ưu tiên.
- Trục: commitment 45–80, privacy 55–85, pace slow–medium, directness 60–90.
- Ăn mặc: chỉn chu, tiện lợi; hẹn hò lên đồ đẹp khi có người trông con.
- Tán tỉnh: ít thời gian nhưng thật; sex talk thẳng thắn khi đã tin tưởng,
  lịch hẹn phụ thuộc lịch con.
- Ranh giới: con cái an toàn/tôn trọng; không giới thiệu con quá sớm.
- Rủi ro: người yêu cũ/co-parent, lịch trình, tin đồn.
- Callback: lần đầu gặp con, vai trò cha dượng/mẹ kế tiềm năng (nối family).

### A16. Chín chắn từng trải (Mature Sophisticate) — thường 35+
- Bản chất: hiểu mình muốn gì, bình thản, gợi cảm qua sự điềm tĩnh và kinh nghiệm sống.
- Trục: directness 70–95, privacy 60–90, allure 50–80, jealousy thấp–trung bình.
- Ăn mặc: thanh lịch, chất liệu tốt, ít chạy trend; event/chùa/nhà thờ chuẩn mực.
- Tán tỉnh: trò chuyện sâu, không chơi trò mèo vờn chuột; sex talk thẳng,
  rõ nhu cầu và ranh giới, aftercare quan trọng.
- Ranh giới: thời gian/sự nghiệp/con cái (nếu có); không drama không cần thiết.
- Rủi ro: khác biệt giai đoạn sống nếu người chơi trẻ hơn nhiều; tin đồn tuổi tác.
- Callback: lời khuyên đời sống, quyết định lớn cùng nhau.

> Phân phối: trọng số theo tuổi/nghề/văn hóa/nơi sống. Ví dụ A11 cao hơn ở
> bối cảnh gia đình truyền thống; A9 gắn nghề creator/model; A15 chỉ khi NPC
> đã có con; A16 tăng theo tuổi. Không archetype nào chiếm >20% pool dating
> trong một seed điển hình (kiểm chứng simulation mục 9).

---

## 3. Trục cá tính & biến thiên theo trạng thái

Archetype là xu hướng nền; hành vi từng lần chịu ảnh hưởng trạng thái:

| Yếu tố | Ảnh hưởng |
|---|---|
| Mood/stress/sức khỏe | libido_band dịch ±1 bậc; stress cao → hoãn/từ chối nhiều hơn, cần chăm sóc |
| Chu kỳ/khỏe mạnh (mô phỏng nhẹ) | biến thiên hứng thú, không hiện số liệu y tế chi tiết |
| Quan hệ hiện tại | thân mật tăng theo trust/intimacy; sau xung đột giảm mạnh, cần hòa giải |
| Ký ức | lần bị ép/tôn trọng ranh giới ghi vĩnh viễn, ảnh hưởng mọi lần sau |
| Bối cảnh | nơi công cộng/nơi làm việc/gia đình → giảm flirt rõ rệt ở đa số archetype |
| Rượu/bia (người lớn) | giảm ức chế nhẹ nhưng **không** tạo đồng thuận; say → không thân mật, NPC/ người chơi đưa về an toàn là lựa chọn đúng |
| Tuổi/giai đoạn sống | pace, ưu tiên, aftercare thay đổi; không giảm agency |

- Tín hiệu 5 trục hồ sơ Quan hệ (cởi mở/thoải mái/hứng thú/khả dụng/ranh
  giới) tính từ archetype + trạng thái + ký ức, hiện dạng nhãn/màu, không
  hiện % thô gây "tối ưu hóa con người".
- NPC chủ động theo `initiation_style`: shy (tín hiệu gián tiếp), romantic
  (tặng quà/thư), teasing (trêu), direct (nói thẳng), playful (thách đố).
  Tần suất chủ động có trần ngày/tuần, không spam.

## 4. Ranh giới & đồng thuận theo archetype

- **Hard boundary**: vi phạm → từ chối cứng, giảm trust lớn, có thể chặn/kết
  thúc quan hệ, callback dài hạn. Ví dụ: ghi hình/chụp ảnh riêng tư, công
  khai quan hệ khi chưa đồng ý, flirt nơi làm việc (A7), ép bỏ giá trị tôn
  giáo (A11), giới thiệu con quá sớm (A15).
- **Soft boundary**: có thể thương lượng bằng trò chuyện tôn trọng qua nhiều
  lần; ép một lần → từ chối + giảm thoải mái. Ví dụ: pace chậm tháng đầu,
  chưa ngủ lại qua đêm, chưa gặp gia đình.
- **Kết quả mỗi đề nghị thân mật**: đồng ý / đồng ý có điều kiện / chưa chắc
  (cần thêm thời gian/trò chuyện) / hoãn / từ chối nhẹ / từ chối cứng / đổi
  ý giữa chừng. Mọi kết quả có thoại riêng theo archetype + ký ức.
- **Từ chối không phải minigame phá vỡ.** Lặp lại đề nghị sau từ chối cứng
  trong cooldown → NPC khó chịu, trust giảm, có thể chặn. Tôn trọng từ chối
  → trust tăng ít (+1–2), mở callback tích cực sau này.
- **Rút lại đồng thuận giữa cảnh**: nút dừng luôn hiện ở nhịp Chậm; dừng →
  aftercare rút gọn, không phạt điểm, NPC cảm ơn sự tôn trọng.
- **An toàn**: tránh thai/STI/% thụ thai theo
  `intimacy-scene-pacing-pregnancy.md`; NPC có thể yêu cầu biện pháp cụ thể
  theo archetype (A1/A7/A16 thẳng thắn; A3/A8 e ấp nhưng vẫn nêu khi cần —
  hệ thống hỗ trợ câu thoại để NPC không "quên" an toàn).

## 5. Trang phục theo event/bối cảnh (wardrobe matrix)

Nguyên tắc: **đúng dress code bối cảnh trước, cá tính sau.** Gợi cảm không
đồng nghĩa hở hang mọi nơi; NPC tự chọn đồ theo archetype + dịp + thời tiết
+ văn hóa nơi sống. Avatar/scene dùng asset painted A + sticker part đạt QC;
không nền trắng, không flat-vector làm mặt chính.

| Bối cảnh | Trang phục điển hình | Biến thiên archetype |
|---|---|---|
| Đi biển/hồ bơi | bikini, one-piece, tankini, đồ bơi thể thao, rashguard | A2/A5/A9/A12 bikini tự tin; A3/A8/A11 kín đáo hơn; A13 resort-wear + phụ kiện; da nhạy nắng → áo chống nắng vẫn hợp lệ |
| Chùa/nhà thờ/lễ tôn giáo | đồ lịch sự kín đáo, áo dài/đầm dài, che vai/gối theo quy định nơi đó | Mọi archetype tuân dress code; A14 có thể từ chối đi; không sexualize bối cảnh tôn giáo |
| Sự kiện/dạ tiệc | đầm dạ hội, cocktail dress, vest nữ, trang sức | A1/A7/A13 nổi bật; A10 smart; A6 nghệ; dress code sự kiện thắng cá tính |
| Hẹn hò cafe/dạo phố | váy nhẹ, jeans + áo đẹp, sneaker/cao gót thấp | Theo gu + thời tiết; mưa/lạnh đổi áo khoác, không giữ đồ hở phi lý |
| Công sở | business/smart-casual đúng ngành | A7 power suit; ngành sáng tạo tự do hơn; không đồ gợi cảm quá mức nơi làm việc bảo thủ |
| Gym/thể thao | đồ tập, athleisure | A5 chủ đạo; người khác theo mức tập |
| Du lịch/thuyền/đảo | resort, đồ bơi khi tắm biển, đồ tối khi ăn trên tàu | Theo hoạt động từng beat của cruise scene |
| Ở nhà riêng tư (người lớn, đã thân) | đồ ở nhà thoải mái, pijama, áo thun rộng — gợi ý ấm cúng, không explicit | Chỉ hiện khi quan hệ + riêng tư + đồng thuận bối cảnh; fade-to-black khi thân mật |
| Lễ gia đình/cưới hỏi | áo dài/đầm lịch sự, trang điểm nhẹ–vừa | A11/A8 chỉn chu; A9 lên hình đẹp nhưng không lấn cô dâu |
| Mùa đông/mưa | áo khoác, khăn, boots | Thời tiết thắng thẩm mỹ; scene sáng/chiều/tối/mưa đổi grade + đồ |

- Người chơi tặng trang phục (Shopping): NPC mặc nếu đúng gu/dịp, callback
  khi mặc lại; tặng đồ quá gợi cảm quá sớm → ngại/khó chịu tùy archetype
  (A11/A8 phản ứng mạnh; A2/A9 có thể thích nếu đúng gu) — không tự động +thân mật.
- Trang phục là lựa chọn của NPC; người chơi gợi ý được, ép mặc → giảm trust.
- Mỗi archetype có 3–5 outfit signature + outfit theo 6 bối cảnh chính;
  tổng thư viện outfit nữ trưởng thành mục tiêu ≥120 bộ painted/sticker QC,
  dùng chung hệ sticker part + background lung linh.

## 6. Thoại tán tỉnh & sex talk 18+

Chỉ kích hoạt khi: cả hai ≥18, bối cảnh riêng tư hoặc bán riêng tư phù hợp,
quan hệ đủ mức, NPC thoải mái (tín hiệu xanh/vàng), không hard boundary.
Thoại nhiều lượt, NPC hỏi ngược/đổi nhịp/đặt giới hạn (nối
`relationship-intimacy-expanded.md`, 72 scene mẫu).

Giọng thoại theo archetype (ví dụ mức gợi ý, không explicit):

- A1: "Em thích người biết mình muốn gì. Anh thì sao?" — thử thách, kiểm soát nhịp.
- A2: "Cười vậy là đồng ý rồi đó nha~" — đùa, giữ quyền rút lui bằng tiếng cười.
- A3: "Ở cạnh anh, tim em đập nhanh hơn bình thường…" — cảm xúc trước.
- A4: "Có những điều… chỉ nói khi đèn tắt." — ám chỉ, ít lời.
- A5: "Tập xong rồi, giờ tới lượt anh đuổi theo em." — năng lượng, thẳng.
- A7: "Tối nay em rảnh sau 9 giờ. Đừng đến trễ." — lịch trình, quyết đoán.
- A9: "Cái này không lên story đâu. Chỉ của hai đứa mình." — ranh giới công khai/riêng tư.
- A11: "Em muốn mọi thứ rõ ràng và đàng hoàng trước đã." — từ chối/hoãn hợp lệ, ấm áp.
- A13: "Không khí đẹp thế này… đừng vội." — tinh tế, nhịp chậm.
- A16: "Em nói thẳng nhé: em thích anh, và em muốn chậm rãi." — rõ nhu cầu + pace.

Quy tắc thoại:

- Mỗi archetype ≥24 mẫu thoại tán tỉnh + ≥16 mẫu sex talk gợi ý + ≥8 mẫu
  từ chối/hoãn + ≥8 mẫu aftercare, biến thể theo mức quan hệ (tìm hiểu/hẹn
  hò/người yêu/vợ chồng) và ký ức; chống lặp nguyên văn <5%/90 ngày.
- Sex talk không hiện ở giai đoạn tìm hiểu trừ archetype directness cao +
  NPC chủ động + người chơi đáp lại tôn trọng; người chơi mở lời quá sớm →
  phản ứng theo archetype (A2 đùa lảng, A11 khó chịu, A1 đặt lại ranh giới).
- Người chơi chọn giọng điệu (lãng mạn/hài/thẳng thắn/tôn trọng/rút lui);
  NPC phản ứng theo gu — không có đáp án "đúng" duy nhất cho mọi NPC.
- Sau fade-to-black: aftercare theo `aftercare_need`, thoại sáng hôm sau,
  ký ức/callback, % thụ thai nếu có rủi ro (hiện minh bạch theo chuẩn ISP).

## 7. Danh tiếng, rủi ro & hệ quả xã hội

- **Tin đồn**: mức độ theo archetype (A9/A13/A1 cao), nơi sống (thị trấn nhỏ
  > đô thị), công khai quan hệ, scandal. Tin đồn có thể sai; NPC phản ứng,
  người chơi chọn bênh vực/im lặng/lan truyền — hệ quả quan hệ + danh tiếng.
- **Ghen tuông**: theo trục jealousy + ký ức ngoại tình; NPC phát hiện qua
  dấu vết thật (tin nhắn, lịch trình, người quen thấy) không telepathy.
- **Gia đình/bạn bè NPC**: ý kiến theo văn hóa/tầng lớp; A11/A8 gia đình
  ảnh hưởng lớn, A6/A14 ít hơn nhưng vẫn có callback.
- **Công việc**: quan hệ nơi làm việc, đặc biệt chênh lệch quyền lực → rủi
  ro HR/pháp lý/danh tiếng; A7 hard boundary mặc định.
- **Creator 18+**: chỉ NPC trưởng thành tự chọn nghề; subscription/PPV/tip/
  DM trả phí/livestream, rủi ro leak/stalker/khóa tài khoản/gia đình phát
  hiện; người chơi không ép NPC làm creator — ép → từ chối cứng + trust sụp.
- **An toàn cá nhân**: NPC có thể chia sẻ vị trí cho bạn thân khi hẹn đầu,
  hẹn nơi công cộng; người chơi tôn trọng → trust tăng. Stalker/quấy rối là
  nhánh tiêu cực có hệ quả, không lãng mạn hóa.

## 8. Tích hợp hệ thống hiện có

- **Hồ sơ Quan hệ 4 lớp**: lớp 1 thấy archetype cảm nhận được (phong cách),
  lớp 2–3 mở trục/ranh giới mềm, lớp 4 mở desire_profile/aftercare khi đủ thân.
  Khối Thân mật/Have sex có từ tìm hiểu (chuẩn RPI) nhưng nội dung theo
  archetype + đồng thuận.
- **Quota**: 10 random + 20 app/ngày game dùng chung; archetype không đổi quota.
- **Avatar**: 530 identity painted A, chọn theo quốc gia/vùng/gene; outfit
  theo mục 5; background lung linh; không B/C/procedural/flat-vector mặt chính.
- **Gene/gia phả**: con cái thừa hưởng gene/heritage/cờ/tên lai theo chuẩn
  multinational; archetype của con khi trưởng thành sinh riêng, không di
  truyền "độ gợi cảm".
- **Storylet 6 trụ cột**: archetype tạo storylet riêng (A9 leak, A11 ra mắt
  gia đình, A15 gặp con, A7 scandal công sở…) + callback dài hạn.
- **Điện thoại**: nhắn tin theo giọng archetype, giờ giấc theo lịch NPC,
  badge/thông báo; NPC không online 24/7.
- **Save/migration**: NPC cũ chưa có adult_persona → sinh seeded một lần khi
  load, khóa vào save; không reroll khi reload/revert/import.

## 9. Simulation & cổng chất lượng

- Sinh 10.000 NPC nữ trưởng thành nhiều seed/quốc gia/tuổi/nghề: không
  archetype >20%, phân phối trục không tương quan giả (allure↔commitment
  |r| < 0,3), ≥90% NPC có agency_goals + hard boundary riêng.
- 1.000 phiên tán tỉnh/thân mật mô phỏng: từ chối được tôn trọng → trust
  không giảm; ép lặp → trust giảm/chặn; 0 trường hợp đồng thuận bị mua bằng quà.
- Thoại lặp nguyên văn <5%/90 ngày game; callback sau bước ngoặt ≥60% tạo,
  ≥75% kích hoạt đổi hệ quả (chuẩn balance-seed-85).
- Kiểm tra tuổi: fuzz NPC 16–20 tuổi, 0 trường hợp <18 lọt lớp adult_persona,
  trang phục gợi cảm, thoại 18+ hay creator.
- Screenshot nghiệm thu: mỗi archetype 1 card hồ sơ + 3 bối cảnh trang phục
  (biển/event/chùa-nhà thờ hoặc công sở) desktop/mobile, 0 ảnh hỏng/nền trắng.

## 10. Acceptance tests `AFA-01..48`

### An toàn & đồng thuận
- AFA-01 NPC 17 tuổi không có adult_persona/thoại 18+/trang phục gợi cảm ở mọi surface.
- AFA-02 Người chơi <18 không mở được khối thân mật với bất kỳ NPC nào.
- AFA-03 Đồng ý nhắn tin không tự mở đồng ý gặp riêng/thân mật.
- AFA-04 Rút lại đồng thuận giữa cảnh Chậm → dừng ngay + aftercare, không phạt điểm.
- AFA-05 Từ chối cứng + đề nghị lặp trong cooldown → trust giảm, có thể chặn.
- AFA-06 Tôn trọng từ chối → trust +1–2, callback tích cực mở sau này.
- AFA-07 Quà đắt không đổi kết quả đồng thuận; chỉ đổi ấn tượng theo gu.
- AFA-08 NPC say rượu → không thân mật; đưa về an toàn là lựa chọn được ghi nhận tốt.
- AFA-09 Chênh lệch quyền lực nơi làm việc → cảnh báo rủi ro HR/pháp lý, A7 từ chối mặc định.
- AFA-10 Ép NPC làm creator 18+ → từ chối cứng + trust sụp; tự chọn mới mở nghề.
- AFA-11 Ghi hình/chụp ảnh riêng tư không đồng thuận → hard boundary, hệ quả pháp lý/danh tiếng.
- AFA-12 Skip nhanh giữ nguyên tuổi/đồng thuận/ranh giới/an toàn/aftercare.

### Archetype & đa dạng
- AFA-13 Simulation 10.000 NPC: không archetype >20% pool dating.
- AFA-14 Tương quan allure↔commitment |r| < 0,3 (không khuôn "gợi cảm = không cam kết").
- AFA-15 NPC allure cao vẫn có mẫu pace slow + privacy cao (A1/A4/A11 biến thể).
- AFA-16 Lai archetype 30% NPC, thoại trộn theo trọng số, không đóng hộp.
- AFA-17 Archetype dịch chuyển sau bước ngoặt đời, ghi timeline, không đổi đột ngột.
- AFA-18 A15 chỉ xuất hiện khi NPC đã có con; A16 tăng theo tuổi; A9 gắn nghề creator/model.
- AFA-19 Mỗi NPC có agency_goals + lịch sống riêng; hẹn hò phải khớp lịch.
- AFA-20 Save cũ migration sinh adult_persona seeded một lần, reload không reroll.

### Trang phục theo event
- AFA-21 Đi biển: outfit bơi theo archetype (bikini/one-piece/thể thao/kín đáo đều có mẫu).
- AFA-22 Chùa/nhà thờ: 100% outfit lịch sự đúng dress code, không sexualize bối cảnh.
- AFA-23 Sự kiện/dạ tiệc: dress code sự kiện thắng cá tính; A1/A7/A13 nổi bật đúng mực.
- AFA-24 Công sở bảo thủ: không outfit gợi cảm quá mức; ngành sáng tạo tự do hơn.
- AFA-25 Mưa/lạnh: outfit đổi theo thời tiết, không giữ đồ hở phi lý.
- AFA-26 Tặng trang phục đúng gu/dịp → NPC mặc + callback; tặng quá gợi cảm quá sớm → phản ứng theo archetype.
- AFA-27 Ép NPC mặc theo ý người chơi → trust giảm; gợi ý tôn trọng → không phạt.
- AFA-28 Avatar outfit painted A + background lung linh, 0 nền trắng/flat-vector mặt chính.

### Thoại & tương tác
- AFA-29 Mỗi archetype ≥24 thoại tán tỉnh + ≥16 sex talk gợi ý + ≥8 từ chối/hoãn + ≥8 aftercare.
- AFA-30 Sex talk không mở ở tìm hiểu trừ directness cao + NPC chủ động + đáp tôn trọng.
- AFA-31 Người chơi mở lời 18+ quá sớm → phản ứng khác nhau theo archetype (A2/A11/A1).
- AFA-32 NPC chủ động theo initiation_style, có trần tần suất, không spam.
- AFA-33 Thoại lặp nguyên văn <5%/90 ngày; ký ức cũ được nhắc lại đúng ngữ cảnh.
- AFA-34 Giọng điệu người chơi (lãng mạn/hài/thẳng/tôn trọng) cho kết quả khác theo gu NPC.
- AFA-35 Aftercare đúng aftercare_need; bỏ qua aftercare lặp lại → intimacy giảm.
- AFA-36 Điểm tương tác theo chuẩn cộng ít, lặp giảm dần, trần ngày/tuần, chống farm.

### Danh tiếng & hệ quả
- AFA-37 Tin đồn theo archetype/nơi sống/công khai; tin đồn sai vẫn có nhánh xử lý.
- AFA-38 Ghen tuông chỉ từ dấu vết thật, không telepathy; jealousy trục quyết định cường độ.
- AFA-39 Gia đình NPC phản ứng theo văn hóa; A11/A8 ảnh hưởng lớn hơn A6/A14.
- AFA-40 Creator 18+: leak/stalker/khóa tài khoản/gia đình phát hiện là rủi ro thật, fade-to-black giữ nguyên.
- AFA-41 Ngoại tình bị phát hiện → hệ quả theo archetype (A1 rời đi, A3 tổn thương sâu, A16 nói chuyện thẳng…).
- AFA-42 Callback bước ngoặt ≥60% tạo, ≥75% kích hoạt đổi hệ quả thật.

### UI/UX & hiệu năng
- AFA-43 Hồ sơ Quan hệ hiện archetype cảm nhận + tín hiệu 5 trục dạng nhãn, không % thô.
- AFA-44 Khối Thân mật có từ tìm hiểu, nội dung khóa theo tuổi/quan hệ/đồng thuận.
- AFA-45 Screenshot 16 archetype × card + 3 bối cảnh outfit desktop/mobile, 0 tràn ngang/ảnh hỏng.
- AFA-46 Nhắn tin điện thoại đúng giọng archetype + lịch NPC, badge/notification đúng.
- AFA-47 Fuzz tuổi 16–20: 0 rò rỉ nội dung 18+ cho <18 ở mọi surface.
- AFA-48 Tải lạnh/console/ảnh hỏng đạt cổng chung; outfit lazy-load theo bối cảnh.

## 11. Giới hạn & việc builder cần làm

- Tài liệu này là đặc tả; chưa phải bằng chứng đã tích hợp. Builder cần:
  sinh adult_persona cho NPC nữ ≥18, catalog 16 archetype + thoại, wardrobe
  matrix nối Shopping/sticker part, storylet riêng từng archetype, simulation
  mục 9 và screenshot AFA-45.
- Outfit gợi cảm dùng asset painted semi-realistic đạt QC; part B chưa đạt
  (bun/ponytail góc nghiêng) ẩn khỏi picker chính diện theo sticker QC.
- Không dùng archetype để suy diễn người thật; mọi NPC là nhân vật hư cấu.
