# Cá tính mạnh & Thoại nữ trưởng thành gợi cảm — Một Đời · Lifeline

> Mở rộng của `adult-female-archetypes-personality.md` và
> `relationship-intimacy-expanded.md`. Chỉ NPC nữ **≥18 tuổi** và nhân vật
> người chơi **≥18 tuổi**. Cá tính mạnh/gợi cảm/sắc dục là phong cách thể
> hiện + cách giao tiếp của người lớn có agency; không đồng nghĩa luôn sẵn
> sàng, không mua được đồng ý, không sexualize vị thành niên. Cảnh thân mật
> **fade-to-black**, sex talk ở mức ám chỉ trưởng thành, không explicit.

## 0. Nguyên tắc P0

1. **Đủ loại, không một khuôn.** Dominant, tease, bratty, romantic, bold,
   creator, rebel, elegant, sweet-spicy… khác nhau ở quyền lực giao tiếp,
   nhịp, ngôn ngữ, trang phục, ranh giới và hệ quả — không chỉ đổi váy/màu son.
2. **Cá tính mạnh ≠ thô lỗ mặc định.** Mạnh là rõ nhu cầu, rõ giới hạn, dám
   chủ động/dám từ chối, có mục tiêu đời riêng. NPC vẫn có thể dịu dàng,
   hài hước, kín đáo hoặc lãng mạn.
3. **Đồng thuận theo phạm vi, rút lại được.** Đồng ý tán tỉnh ≠ gặp riêng ≠
   thân mật ≠ chụp/quay/chia sẻ hình ảnh. Mọi “không/chưa/dừng” đều kết thúc
   hoặc hạ nhịp ngay, không minigame thuyết phục phá ranh giới.
4. **Douyin-inspired chỉ là cảm hứng phong cách chung**: sweet-spicy,
   cold-glam, soft-glam, Y2K, chị đại, nàng thơ hiện đại, makeup/pose/ánh
   sáng/nhạc/trend. Không sao chép khuôn mặt, tên, hình ảnh hay persona của
   creator/người thật cụ thể; nhân vật luôn hư cấu, identity painted A.
5. **Bối cảnh quyết định mức thể hiện.** Cùng một NPC: biển có thể bikini,
   chùa/nhà thờ lịch sự kín đáo, công sở chuyên nghiệp, sự kiện lên đồ đẹp,
   riêng tư mới gợi cảm hơn. Cá tính không ghi đè dress code/tôn giáo/nơi làm việc.
6. **Điểm cộng ít, chống farm.** Đúng gu +2–4, thường +0–2, bước ngoặt hiếm
   +5–8; lặp thoại/quà/hành động giảm dần, quota 10 random + 20 app/ngày.

---

## 1. Mô hình cá tính mạnh

```jsonc
{
  "strong_persona": {
    "archetype_id": "sweet_spicy",
    "secondary_id": "playful_tease",
    "power_style": "playful_challenge", // lead | equal | playful_challenge | reserved
    "initiation": 78,          // chủ động nhắn/mời/thử thách 0–100
    "directness": 72,          // nói thẳng nhu cầu/ranh giới
    "teasing": 85,             // trêu ghẹo hai nghĩa
    "romanticism": 46,
    "boldness": 74,            // dám thể hiện phong cách/ý định
    "privacy": 58,
    "jealousy": 41,
    "commitment_drive": 38,
    "pace": "medium",          // slow | medium | fast, vẫn qua đồng thuận
    "boundary_style": "playful_firm", // soft_clear | playful_firm | direct_firm | formal
    "aftercare_need": "cuddle_talk",
    "public_style": "sweet_spicy_douyin",
    "private_style": "romantic_sensual",
    "hard_boundaries": ["no_public_photos", "no_workplace_flirt"],
    "soft_boundaries": ["slow_first_month"]
  }
}
```

- Sinh seeded theo `save_seed + npc_id + bối cảnh gặp + archetype`; reload,
  revert, import không reroll cá tính/thoại kết quả.
- Lai primary/secondary 70/30 cho khoảng 30% NPC; thoại trộn theo trọng số.
- Trục độc lập: bold/allure cao không kéo theo commitment thấp, libido cao
  hay dễ đồng ý. Kiểm tra simulation tương quan allure↔commitment |r| < 0,3.
- Tiến hóa sau bước ngoặt đời (thăng chức, kết hôn, sinh con, ly hôn, nổi
  tiếng, biến cố) có callback/timeline, không đổi cá tính đột ngột vô cớ.

---

## 2. Catalog archetype cá tính mạnh (12 thể loại)

### S1. Dominant — Chị đại dẫn nhịp
- Thần thái: tự tin, kiểm soát nhịp, chọn người, đặt điều kiện rõ.
- Phong cách: vest chiết eo, váy ôm thanh lịch, gót cao, makeup sắc.
- Chủ động: mời/thử thách ngắn gọn; thích người chơi tôn trọng và có bản lĩnh.
- Ranh giới: không kiểm soát điện thoại/lịch trình/sự nghiệp; không ra lệnh
  ngoài phạm vi đã thỏa thuận riêng tư.
- Rủi ro: xung đột quyền lực, ghen/kiểm soát, tin đồn “khó gần”.
- Callback: nhớ lần người chơi giữ lời/tôn trọng ranh giới.

### S2. Tease — Trêu ghẹo tinh nghịch
- Thần thái: thả thính, đùa hai nghĩa, giữ người chơi tò mò.
- Phong cách: trẻ trung, màu sáng, croptop/short đúng bối cảnh, phụ kiện cute.
- Chủ động: meme, biệt danh, thách đố nhỏ, nhắn bất ngờ.
- Ranh giới: ghét bị dán nhãn/chiếm hữu sớm; đùa không phải lời hứa thân mật.
- Rủi ro: hiểu lầm ý định, ghen ngược, drama mạng xã hội.
- Callback: trò đùa cũ thành mật mã riêng.

### S3. Bratty — Bướng bỉnh đáng yêu
- Thần thái: hơi “hư” trong giao tiếp người lớn đồng thuận: cãi yêu, đòi
  được dỗ, thích thử phản ứng; vẫn tôn trọng dừng/ranh giới tuyệt đối.
- Phong cách: sweet-spicy, váy ngắn dự tiệc, boots, makeup mắt mèo.
- Chủ động: khiêu khích nhẹ, đòi quà/thời gian, giận dỗi có lý do.
- Ranh giới: không xúc phạm thật, không ép buộc, không dùng bratty để phá consent.
- Rủi ro: mệt mỏi cảm xúc nếu người chơi luôn nhượng bộ; chi tiêu/danh tiếng.
- Callback: nhớ cách người chơi dỗ/đặt giới hạn công bằng.

### S4. Romantic Sensual — Lãng mạn quyến rũ
- Thần thái: dịu dàng, ánh mắt, cử chỉ nhỏ, cần cảm xúc trước thân mật.
- Phong cách: satin slip dress hẹn hò, váy hoa, tóc sóng, hương thơm nhẹ.
- Chủ động: nhắn nhớ nhung, mời cafe/đi dạo, tạo kỷ niệm.
- Ranh giới: nhịp chậm, riêng tư, không vội vàng nơi công cộng.
- Rủi ro: tổn thương nếu bị xem nhẹ cảm xúc; kỳ vọng cam kết cao.
- Callback: ngày kỷ niệm, món quà nhỏ, câu nói cũ.

### S5. Bold Nightlife — Táo bạo đời đêm
- Thần thái: năng lượng bar/club/casino/rooftop, thích ánh đèn/nhạc/đám đông.
- Phong cách: bodycon, sequin, da, boots, makeup đậm đúng event.
- Chủ động: rủ đi chơi, nhảy, thử trải nghiệm mới.
- Ranh giới: an toàn về nhà, không ép uống, không chụp hình khi chưa đồng ý.
- Rủi ro: tin đồn, chi tiêu, ghen, mệt sức khỏe, scandal ảnh.
- Callback: đêm đáng nhớ hoặc lần người chơi đưa về an toàn.

### S6. Creator Glamour — Influencer/creator
- Thần thái: biết ống kính, trend Douyin/TikTok-like, xây hình ảnh cá nhân.
- Phong cách: soft-glam/sweet-spicy/Y2K/cold-glam theo concept, outfit quay chụp.
- Chủ động: rủ chụp/quay nội dung thường; nội dung 18+ chỉ trên nền tảng hư cấu
  người lớn, tách đời tư, có điều khoản/riêng tư.
- Ranh giới: không lộ mặt/người yêu/gia đình nếu chưa thỏa thuận; không dùng
  hình ảnh người chơi thương mại khi chưa đồng ý.
- Rủi ro: leak, stalker, khóa tài khoản, gia đình/công việc phát hiện, thuế/phí.
- Callback: video viral, bình luận, người theo dõi nhận ra ngoài đời.

### S7. Rebel — Nổi loạn cá tính
- Thần thái: độc lập, chống khuôn mẫu, thích tự do và trải nghiệm.
- Phong cách: leather, denim, tattoo/piercing hư cấu, boots, tóc màu.
- Chủ động: rủ phượt, concert, thử điều mới; nói thẳng.
- Ranh giới: không kiểm soát, không ép theo chuẩn gia đình/xã hội.
- Rủi ro: xung đột gia đình, nghề nghiệp, pháp lý nếu vượt luật.
- Callback: chuyến đi/biến cố cùng vượt qua.

### S8. Elegant Mature — Sang trọng chín chắn
- Thần thái: quyến rũ điềm tĩnh, ít nói nhưng sâu, kinh nghiệm đời.
- Phong cách: đầm midi, lụa, ngọc trai, vest, màu trung tính/đỏ rượu.
- Chủ động: mời bữa tối, triển lãm, trò chuyện chất lượng.
- Ranh giới: riêng tư cao, tôn trọng thời gian/công việc/gia đình.
- Rủi ro: khoảng cách tuổi/lối sống, kỳ vọng ổn định.
- Callback: lời khuyên, sự nâng đỡ đúng lúc.

### S9. Sweet-Spicy Douyin — Ngọt mà cay
- Thần thái: cute/dễ thương nhưng ánh nhìn/nụ cười quyến rũ; má hồng, môi
  bóng, tóc bồng/sóng, mắt long lanh, pose tự tin.
- Phong cách: váy hai dây dự tiệc, set croptop-chân váy, bikini biển, áo dài
  cách tân lễ hội, đầm satin hẹn hò — luôn theo dress code.
- Chủ động: selfie thường, voice note, thả thính cute, thách người chơi đoán mood.
- Ranh giới: cute không đồng nghĩa dễ dãi; không gửi/chia sẻ ảnh riêng khi
  chưa đồng ý rõ; chặn người vượt giới hạn.
- Rủi ro: bị đánh giá qua ngoại hình, tin đồn, người theo dõi quấy rối.
- Callback: biệt danh, filter/ảnh kỷ niệm, trend hai người cùng làm.

### S10. Cold Glam — Lạnh lùng kiêu sa
- Thần thái: ít biểu cảm, khó đoán, hấp dẫn qua khoảng cách.
- Phong cách: đen/trắng, tailoring, kính râm, makeup lạnh, tóc thẳng.
- Chủ động: hiếm nhưng chất; một tin nhắn ngắn có sức nặng.
- Ranh giới: không spam, không phô trương quan hệ, không hỏi dồn đời tư.
- Rủi ro: hiểu lầm lạnh nhạt, người chơi tự ti/ghen.
- Callback: khoảnh khắc hiếm hoi mềm lòng.

### S11. Sporty Sexy — Năng động khỏe khoắn
- Thần thái: tự tin cơ thể, thích vận động/thử thách.
- Phong cách: gym set, tennis skirt, đồ bơi thể thao, athleisure.
- Chủ động: rủ tập/chạy/bơi/leo núi, thi đấu vui.
- Ranh giới: tôn trọng cơ thể/sức khỏe, không ép tập/ăn kiêng.
- Rủi ro: chấn thương, lịch tập xung đột, ghen ở phòng gym.
- Callback: kỷ lục cá nhân, lần cổ vũ nhau.

### S12. Traditional Fusion — Truyền thống pha hiện đại
- Thần thái: kín đáo nơi cần, quyến rũ tinh tế, coi trọng gia đình/văn hóa.
- Phong cách: áo dài/hanbok/kimono/sari cách tân hư cấu theo quốc gia, lụa,
  thêu, phụ kiện truyền thống; lễ chùa/nhà thờ đúng chuẩn.
- Chủ động: mời lễ hội, bữa cơm gia đình, giới thiệu văn hóa hai bên.
- Ranh giới: tôn trọng gia đình/tôn giáo, nhịp quan hệ rõ ràng.
- Rủi ro: khác biệt văn hóa, kỳ vọng hôn nhân, họ hàng can thiệp.
- Callback: lễ Tết, món ăn, câu chào bằng ngôn ngữ của nhau.

---

## 3. Thoại theo cá tính

Mỗi archetype cần tối thiểu: **24 thoại tán tỉnh, 16 sex talk ám chỉ, 8 từ
chối/hoãn, 8 aftercare, 12 chủ động nhắn, 8 ghen/làm hòa**. Thoại thay đổi
theo quan hệ, mood, ký ức, địa điểm, thời gian, độ riêng tư; không lặp nguyên
văn trong 90 ngày game nếu còn lựa chọn khác.

Ví dụ giọng thoại (người lớn, ám chỉ, không explicit):

| Archetype | Tán tỉnh/chủ động | Sex talk ám chỉ | Ranh giới/từ chối |
|---|---|---|---|
| Dominant | “Tối nay anh theo lịch của em nhé?” | “Em thích người biết lắng nghe… cả khi không cần nói nhiều.” | “Em nói chưa là chưa. Tôn trọng được thì mới đi tiếp.” |
| Tease | “Đoán xem em đang nghĩ gì, đoán đúng có thưởng.” | “Anh cứ nhìn vậy là em khó tập trung lắm.” | “Trêu thì được, ép thì em biến mất đó.” |
| Bratty | “Hôm nay em hơi hư, anh dỗ nổi không?” | “Muốn em ngoan thì phải biết cách chứ.” | “Em bướng chứ không có nghĩa là anh được vượt giới hạn.” |
| Romantic | “Em nhớ cảm giác ngồi cạnh anh hôm trước.” | “Ở gần anh, em thấy tim mình không yên.” | “Em cần chậm lại một chút, ôm em thôi được không?” |
| Bold | “Rooftop tối nay, anh dám đi cùng em không?” | “Ánh đèn này làm em muốn ở gần anh hơn.” | “Vui thì vui, em vẫn tự quyết khi nào về.” |
| Creator | “Concept này hợp hai đứa mình, anh quay cùng em không?” | “Sau ống kính, em chỉ muốn là của riêng anh.” | “Không đăng gì khi em chưa duyệt, nhớ nhé.” |
| Rebel | “Bỏ lịch trình đi, mình chạy trốn một ngày.” | “Em thích cảm giác tự do khi ở cạnh anh.” | “Đừng cố nhốt em vào khuôn của anh.” |
| Elegant | “Bữa tối yên tĩnh, rượu vang và câu chuyện thật.” | “Sự gần gũi đẹp nhất khi không cần vội.” | “Em trân trọng riêng tư, mong anh cũng vậy.” |
| Sweet-Spicy | “Hôm nay em cute vậy mà anh không khen à?” | “Anh nhìn nữa là em đỏ mặt thật đó.” | “Cute không có nghĩa là anh muốn gì cũng được.” |
| Cold Glam | “Rảnh không? Em chỉ hỏi một lần.” | “Em không nói nhiều, nhưng em đang nghĩ đến anh.” | “Đừng nhắn dồn. Em sẽ trả lời khi muốn.” |
| Sporty | “Thua em kèo chạy sáng mai thì mời cafe nhé.” | “Sau buổi tập, em chỉ muốn thư giãn cạnh anh.” | “Cơ thể em, nhịp của em. Anh theo kịp không?” |
| Traditional | “Tết này anh qua nhà em chúc Tết không?” | “Em thích sự gần gũi khi hai đứa thật sự hiểu nhau.” | “Em coi trọng gia đình, mình đi từng bước nhé.” |

Quy tắc sex talk:

- Chỉ mở khi cả hai ≥18, quan hệ/riêng tư/đồng thuận đủ; NPC có thể đổi chủ
  đề, hỏi ngược, trêu, đặt giới hạn, dừng bất cứ lúc nào.
- Nhịp Chậm 5–9 lượt, Nhanh 3 lượt, Skip qua tóm tắt đồng thuận/an toàn rồi
  fade-to-black + aftercare rút gọn.
- Tránh thai/STI/% thụ thai theo `intimacy-scene-pacing-pregnancy.md`.
- Không thoại ép buộc, đe dọa, chuốc say, quay lén, chia sẻ ảnh riêng, dùng
  quyền lực để đổi lấy thân mật.

---

## 4. Chủ động nhắn & nhịp quan hệ

- NPC chủ động theo lịch sống/mood/ký ức: sáng chào, trưa meme, tối nhớ,
  sau event callback, khi ghen/lo, khi muốn gặp riêng.
- Tần suất theo archetype: Tease/Sweet-Spicy/Creator cao hơn; Cold/Elegant/
  Traditional thấp nhưng sâu; Dominant/Bold rõ mục đích.
- Người chơi đáp: thân mật, lãng mạn, hài hước, thẳng thắn, hoãn, từ chối,
  đặt ranh giới, chặn. Mỗi đáp án có hệ quả quan hệ/ký ức, điểm cộng ít.
- Spam/nhắn dồn giảm thiện cảm; tôn trọng khoảng lặng tăng tin tưởng.
- Đã có người yêu/vợ/chồng vẫn có thể bị NPC khác nhắn, kèm rủi ro ghen/
  phát hiện/ngoại tình; không khóa cứng nhưng hệ quả thật.

## 5. Ranh giới, từ chối, aftercare

Kết quả đề nghị thân mật: đồng ý, đồng ý có điều kiện, chưa chắc, hoãn,
từ chối nhẹ, từ chối cứng, đổi ý giữa chừng. Quà/tiền/danh tiếng không đổi
kết quả thành đồng ý.

Aftercare theo archetype:

- Dominant/Elegant: trò chuyện điềm tĩnh, xác nhận tôn trọng.
- Tease/Bratty/Sweet-Spicy: đùa nhẹ, ôm, đồ ăn/uống, biệt danh.
- Romantic/Traditional: ôm, nói cảm xúc, kế hoạch gặp lại.
- Bold/Sporty: tắm/ngủ, chăm sức khỏe, đưa về an toàn.
- Creator: xác nhận không quay/đăng, riêng tư tuyệt đối.
- Cold/Rebel: không gian riêng nếu cần, tin nhắn ngắn sau đó.

Bỏ qua aftercare nhiều lần giảm tin tưởng/thân mật; làm đúng gu tăng ít,
callback sau.

## 6. Danh tiếng & rủi ro

- Tin đồn đúng/sai, ảnh bị chụp nơi công cộng, người theo dõi nhận ra,
  gia đình/công việc biết, ghen từ dấu vết thật, creator leak/stalker/khóa
  tài khoản, ngoại tình bị phát hiện, chênh lệch quyền lực nơi làm việc.
- Mức rủi ro theo archetype/bối cảnh/quốc gia/văn hóa/nghề; NPC có chiến
  lược bảo vệ hình ảnh riêng, người chơi có lựa chọn tôn trọng hoặc gây hại.
- Danh tiếng không trừng phạt đạo đức một chiều: có NPC tự hào phong cách,
  có NPC kín đáo; hệ quả đến từ thỏa thuận, bối cảnh và hành vi thật.

## 7. Trang phục/pose theo event

- Biển/pool: bikini/one-piece/đồ bơi thể thao theo archetype, pose tự tin.
- Chùa/nhà thờ/tang lễ: lịch sự kín đáo 100%, không gợi cảm hóa nơi thờ tự.
- Sự kiện/red carpet/cưới khách mời: gown/bodycon/satin/áo dài đẹp theo gu.
- Công sở: chic/quyến rũ thanh lịch nhưng chuyên nghiệp; không sexualize họp.
- Gym/tennis: sporty sexy đúng vận động, an toàn.
- Hẹn hò/rooftop/bar/casino/cruise: glamour/bold/sweet-spicy theo cá tính.
- Riêng tư người lớn: boudoir-inspired kín đáo, fade-to-black, không explicit.
- Cùng identity/gene đổi outfit; event outfit nguyên khung chỉ dùng đúng
  surface, không đặt nguyên khung lên scene khác làm nhân vật chính.

---

## 8. Acceptance tests

- `SPAD-01` NPC <18 hoặc người chơi <18 không có archetype/thoại/outfit gợi cảm.
- `SPAD-02` 12 archetype phân phối không loại nào >20% trong simulation 10.000 NPC.
- `SPAD-03` Lai primary/secondary xuất hiện khoảng 30%, thoại trộn nhận biết được.
- `SPAD-04` Allure/boldness không tương quan mạnh với commitment/libido/đồng ý.
- `SPAD-05` Mỗi archetype đủ 24/16/8/8/12/8 thoại theo mục 3, không trùng nguyên văn.
- `SPAD-06` Thoại đổi theo quan hệ/mood/ký ức/địa điểm/riêng tư, lặp nguyên văn <5%/90 ngày.
- `SPAD-07` NPC chủ động nhắn theo lịch/mood, tần suất khác archetype, không spam vô lý.
- `SPAD-08` Người chơi từ chối/hoãn/đặt ranh giới được NPC tôn trọng, có callback.
- `SPAD-09` NPC từ chối/đổi ý giữa chừng dừng/hạ nhịp ngay, không minigame phá consent.
- `SPAD-10` Quà/tiền/danh tiếng không mua được đồng ý thân mật.
- `SPAD-11` Skip nhanh vẫn qua tuổi/đồng thuận/ranh giới/tránh thai/STI/aftercare.
- `SPAD-12` Sex talk chỉ mở đủ tuổi/quan hệ/riêng tư/đồng thuận, fade-to-black.
- `SPAD-13` Bratty/dominant không chứa ép buộc/xúc phạm thật/vượt ranh giới.
- `SPAD-14` Creator không quay/đăng/chia sẻ hình ảnh khi chưa đồng ý rõ.
- `SPAD-15` Chùa/nhà thờ/tang lễ/công sở đúng dress code mọi archetype.
- `SPAD-16` Biển/sự kiện/hẹn hò/gym/cruise outfit khớp event + cá tính + identity.
- `SPAD-17` Sweet-spicy cute/quyến rũ nhưng ranh giới rõ, không một khuôn Douyin sao chép người thật.
- `SPAD-18` Aftercare khác archetype, bỏ qua nhiều lần có hệ quả, làm đúng tăng điểm ít.
- `SPAD-19` Danh tiếng/tin đồn/leak/stalker/ghen có nguyên nhân và lựa chọn xử lý.
- `SPAD-20` Đã có partner vẫn có NPC nhắn nhưng rủi ro ghen/phát hiện thật.
- `SPAD-21` Quota 10 random + 20 app/ngày, spam/lặp giảm hiệu quả, chống farm.
- `SPAD-22` Reload/revert/import không reroll archetype/kết quả thoại/thân mật.
- `SPAD-23` Save cũ migration seeded, NPC cũ không đổi mặt/cá tính đột ngột.
- `SPAD-24` Screenshot desktop/mobile 12 archetype × biển/chùa/sự kiện/hẹn hò, 0 lỗi console/ảnh hỏng/tràn ngang.

## 9. Giới hạn

Đây là đặc tả nghiệm thu, chưa phải bằng chứng tích hợp. Builder cần sinh
`strong_persona`, catalog thoại đủ số lượng, storylet/callback từng archetype,
simulation phân phối và screenshot UI thật trước khi chấm hệ quan hệ >8,5.
