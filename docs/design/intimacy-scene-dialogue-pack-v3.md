# Một Đời · Lifeline — Pack scene/thoại thân mật 18+ v3

> Mục tiêu: tăng sức hấp dẫn và chiều sâu gameplay quan hệ người lớn bằng nhịp tán tỉnh, căng thẳng cảm xúc, lựa chọn có đánh đổi, NPC có agency, ký ức/callback và aftercare. Nội dung chỉ dành cho nhân vật **từ 18 tuổi**, đồng thuận rõ ràng, có thể rút lại bất cứ lúc nào, **fade-to-black**, không mô tả explicit, không nudity, không ép buộc, không dùng quà/tiền để mua đồng ý.

## 1. Nguyên tắc vận hành bắt buộc

### 1.1. Cổng cứng

- Cả player và NPC đều `age >= 18`; nếu một bên dưới 18, toàn bộ pack bị khóa, không hiện thoại gợi cảm, outfit sexy hay lựa chọn thân mật.
- Đồng thuận phải theo phạm vi cụ thể: nhắn tin gợi cảm, gặp riêng, chạm, ở lại qua đêm và quan hệ là các phạm vi khác nhau; đồng ý một phạm vi không tự động đồng ý phạm vi khác.
- NPC có quyền đồng ý, đồng ý có điều kiện, hoãn, từ chối nhẹ, từ chối cứng, đổi ý giữa cảnh hoặc yêu cầu dừng. Từ chối không phải minigame để phá vỡ.
- Kết hôn, đang yêu, sống chung, từng quan hệ trước đó, mặc đồ gợi cảm, nhận quà hoặc đi date đắt tiền đều **không** tự động là đồng thuận.
- Mọi cảnh riêng tư phải kiểm tra địa điểm an toàn, đủ riêng tư, không có trẻ em/người ngoài, không say mất khả năng quyết định, không bị đe dọa/phụ thuộc quyền lực.
- Trước fade-to-black luôn có bước xác nhận an toàn: biện pháp tránh thai, STI, giới hạn, quyền dừng và aftercare mong muốn. Skip nhanh không được bỏ qua các cổng này.
- Sau cảnh luôn có aftercare hoặc hệ quả cảm xúc; không cắt thẳng sang cộng điểm/tiền.
- Điểm quan hệ cộng ít: thường `+0–2`, đúng gu/đúng thời điểm `+2–4`, bước ngoặt hiếm `+5–8`; lặp lại giảm dần, có trần ngày/tuần và cooldown theo NPC.
- NPC phải được materialize thành `Person` bền vững trước cảnh sâu; contact/relationship/chat/memory/callback ghi nguyên tử, reload không mất NPC, không reroll outcome.

### 1.2. Identity, outfit, BGM

- Mỗi scene khóa `person_id + identity_id + gene_id + seed + reference_portrait`; ảnh event phải cùng mặt/tóc/da/dáng với profile/dating/chat/gia phả. Ảnh archetype chưa gắn identity chỉ dùng cho người lạ ẩn danh, cấm gán cho NPC có tên.
- Outfit theo bối cảnh và dress code: biển/pool có thể bikini với nữ 18+ nếu NPC chọn; chùa/nhà thờ/tang lễ luôn lịch sự; red carpet/casino/cruise lên đồ đẹp; công sở giữ chuyên nghiệp; ở nhà riêng mới có lựa chọn thoải mái/gợi cảm hơn.
- BGM dùng nhạc nguyên bản/CC0 có manifest license; resolver theo bối cảnh/mood: cafe bossa nhẹ, lãng mạn piano+dây, nightlife funk tiết chế, biển/cruise sóng biển, đêm mưa piano trầm, tang lễ/cấp cứu tắt hoặc nhạc tưởng niệm rất nhỏ.
- BGM phải duck khi thoại/quyết định quan trọng, crossfade 1,5–2,5 giây, chỉ phát sau tương tác đầu tiên, có mute/volume và pause khi tab ẩn.

### 1.3. Cấu trúc một beat hấp dẫn

Mỗi beat gồm 6 lớp:

1. **Tín hiệu**: NPC chủ động hoặc phản ứng theo mood/ký ức/lịch sống.
2. **Căng thẳng**: một điều chưa nói hết, lựa chọn thời điểm, ranh giới hoặc đánh đổi.
3. **Lựa chọn player**: ý định + giọng điệu + cử chỉ + bối cảnh, không chỉ A/B/C khô cứng.
4. **Phản ứng NPC**: theo archetype, trust, comfort, attraction, privacy, fatigue, jealousy, commitment và ký ức.
5. **Hệ quả**: điểm ít, ký ức, lịch hẹn, callback, rủi ro hiểu lầm/ghen/mệt/chi phí, hoặc mở/đóng một nhánh.
6. **Aftercare/callback**: nhắn tin sau đó, chăm sóc, xác nhận cảm xúc, lời hứa, thử thai/STI nếu liên quan, hoặc khoảng lặng có ý nghĩa.

### 1.4. Nhịp cảnh

- **Chậm**: 5–9 lượt, phù hợp bước ngoặt, lần đầu với NPC quan trọng, hòa giải, cưới, kỷ niệm.
- **Vừa**: 3–5 lượt, phù hợp dating/FWB/partner quen thuộc.
- **Skip nhanh**: tóm tắt đồng thuận/an toàn → fade-to-black → aftercare rút gọn; không bỏ qua tuổi, đồng thuận, ranh giới, tránh thai/STI, quyền dừng.
- Không lặp nguyên văn cùng NPC trong 90 ngày game nếu không có biến thể ký ức/bối cảnh; hệ thống ưu tiên callback hơn random.
- Mỗi ngày game tối đa 12 phiên xã hội sâu; quota gặp gỡ 10 random + 20 app dùng chung; spam làm giảm comfort/trust.

## 2. Ma trận cá tính và bối cảnh

| Mã | Archetype | Sức hút chính | Ranh giới điển hình | BGM/outfit gợi ý |
|---|---|---|---|---|
| DY01 | Sweet-Spicy Douyin | Cute, trêu nhẹ, selfie/livestream | Không quay/chụp khi chưa đồng ý | Cafe bossa; váy ngắn lịch sự hoặc satin date |
| DY02 | Dominant Queen / Chị đại | Chủ động, kiểm soát nhịp | Tôn trọng quyền dừng của cả hai | Nightlife funk tiết chế; bodycon/gown |
| DY03 | Playful Tease | Đùa, thách thức, bất ngờ | Đùa không vượt ranh giới đã nói | Pop nhẹ; outfit màu sáng |
| DY04 | Bratty Cute | Nũng nịu, muốn được dỗ | Không dùng giận dỗi để ép buộc | Cafe/pop; cute daily |
| DY05 | Romantic Sensual | Chậm, sâu, cảm xúc | Cần an toàn cảm xúc trước thân mật | Piano+dây; satin/áo dài cách tân |
| DY06 | Cold Glam | Ít lời, ánh nhìn, khoảng cách | Không truy đuổi khi đã nói không | Đêm mưa/jazz trầm; gown/vest |
| DY07 | Creator Glamour | Tự tin trước ống kính, fan | Tách persona công khai/đời riêng | Livestream pop; creator outfit |
| DY08 | Sporty Sexy | Năng lượng, cơ thể khỏe, thi đấu | Không biến cơ thể thành phần thưởng | Gym/tennis upbeat; sporty |
| DY09 | Elegant Mature | Chín chắn, tinh tế, từng trải | Rõ ràng kỳ vọng và cam kết | Piano; đầm midi/gown |
| DY10 | Rebel Nightlife | Tự do, bar/casino/cruise | An toàn, tỉnh táo, không mạo hiểm mù quáng | Funk; nightlife outfit |
| DY11 | Traditional Fusion | Kín đáo ngoài xã hội, ấm áp riêng tư | Tôn trọng văn hóa/gia đình | Gia đình/Tết; áo dài/truyền thống |
| DY12 | Girl-next-door | Gần gũi, đời thường, chân thành | Không vội, cần tin tưởng | Home acoustic; cute daily |

## 3. Pack 120 scene/beat

Quy ước đọc: **NPC** là thoại mở; **Player** là hướng lựa chọn; **Hệ quả** gồm điểm ít, ký ức/callback và điều kiện. Mọi scene đều có nhánh từ chối/hoãn an toàn dù không lặp lại nguyên văn ở từng dòng.

### 3.1. DY01 Sweet-Spicy Douyin — cute nhưng rõ người trưởng thành

1. **Selfie cafe**: NPC gửi ảnh selfie mới chụp, hỏi “Góc này có làm anh/chị phân tâm không?” Player khen cụ thể ánh mắt/nụ cười thay vì chỉ nói đẹp. Hệ quả: comfort +2, mở callback chụp ảnh chung; outfit cafe, BGM bossa.
2. **Filter và thật**: NPC tắt filter, hơi ngại. Player nói thích phiên bản thật và không ép chụp tiếp. Hệ quả: trust +3, NPC chủ động hẹn gặp ngoài đời.
3. **Livestream kết thúc**: NPC mệt sau livestream, nhắn muốn yên tĩnh nhưng không muốn một mình. Player đề nghị gọi thoại ngắn hoặc để nghỉ. Hệ quả: nếu tôn trọng mệt, callback sáng hôm sau.
4. **Thử outfit**: NPC hỏi chọn váy satin hay bodycon cho tiệc tối. Player chọn theo nơi đến và hỏi NPC thoải mái mức nào. Hệ quả: dress-code đúng, attraction +2.
5. **Trêu qua tin nhắn**: NPC gửi “Đừng trả lời nhanh quá, em/anh sẽ tưởng đang chờ đấy.” Player đáp dí dỏm, không spam. Hệ quả: chemistry +2, cooldown chống farm.
6. **Biển chiều**: NPC mặc bikini do chính mình chọn, hỏi có muốn đi dạo lúc hoàng hôn. Player xác nhận riêng tư/an toàn, không chụp lén. Hệ quả: memory biển, BGM sóng.
7. **Ghen nhẹ**: NPC thấy player thả tim ảnh người khác. Player giải thích rõ, không chế giễu. Hệ quả: jealousy giảm hoặc mở thỏa thuận độc quyền.
8. **Điều kiện riêng tư**: NPC nói thích gần gũi nhưng không muốn bị quay/chụp/đăng. Player đồng ý rõ. Hệ quả: boundary memory, trust +4.
9. **Sau date**: NPC nhắn “Về đến nhà chưa? Hôm nay em/anh chưa muốn kết thúc nhanh vậy.” Player chọn nhắn tiếp, gọi thoại hoặc hẹn lại. Hệ quả: callback ngày mai.
10. **Aftercare cute**: Sau fade-to-black, NPC muốn nước ấm, ôm yên lặng và nghe một bài nhạc. Player chăm sóc không đòi hỏi thêm. Hệ quả: comfort +3, ký ức ấm.

### 3.2. DY02 Dominant Queen — chủ động, sang, kiểm soát nhịp

11. **Đặt lịch**: NPC nói “Tối nay 9 giờ, đừng đến muộn. Em/anh không thích chờ.” Player xác nhận hoặc đề nghị giờ khác tôn trọng. Hệ quả: respect +2.
12. **Ánh nhìn red carpet**: NPC bước vào sảnh, mọi người nhìn theo nhưng chỉ dừng cạnh player. Player giữ bình tĩnh, khen khí chất. Hệ quả: reputation +1, attraction +3.
13. **Thử thách**: NPC thách player chọn rượu/mocktail đúng gu mà không hỏi. Player nhớ chi tiết cũ. Hệ quả: callback ký ức, điểm +4 nếu đúng.
14. **Ranh giới quyền lực**: NPC nói thích chủ động nhưng mọi thứ vẫn phải dừng khi một bên nói dừng. Player đồng ý. Hệ quả: consent clarity +4.
15. **Casino riêng**: NPC thắng một ván nhỏ, hỏi muốn ăn mừng yên tĩnh hay tiếp tục chơi. Player nhắc ngân sách. Hệ quả: tránh farm tiền, trust +2.
16. **Không dễ dãi**: NPC từ chối lời mời quá vội, nói “Muốn gần em/anh thì phải hiểu em/anh trước.” Player không nài ép. Hệ quả: respect +3, mở nhánh tìm hiểu.
17. **Ra điều kiện**: NPC đồng ý gặp riêng nếu địa điểm an toàn, có biện pháp bảo vệ và không chụp ảnh. Player chuẩn bị đúng. Hệ quả: comfort +4.
18. **Ghen có kiểm soát**: NPC hỏi thẳng về người cũ. Player trả lời trung thực, không giấu. Hệ quả: trust tăng hoặc xung đột có hậu quả.
19. **Sau tiệc**: NPC tháo giày cao gót, mệt nhưng vẫn kiêu. Player đề nghị đưa về, nước ấm, không lợi dụng lúc mệt. Hệ quả: care memory.
20. **Aftercare chị đại**: NPC muốn được ôm nhưng vẫn giữ vẻ điềm tĩnh, nói “Ở lại thêm chút, đừng làm em/anh mất mặt vì mềm lòng.” Hệ quả: intimacy emotional +3.

### 3.3. DY03 Playful Tease — đùa duyên, bất ngờ

21. **Đố vui**: NPC đố một câu hai nghĩa nhẹ, chờ player đáp khéo. Hệ quả: chemistry +2 nếu không thô.
22. **Giấu món quà nhỏ**: NPC giấu kẹo/thiệp trong túi áo player. Player tìm thấy sau. Hệ quả: callback bất ngờ.
23. **Thua cược cafe**: Hai người cược ai thua trả cafe, NPC cố tình trêu. Hệ quả: date ngắn, điểm ít.
24. **Nhảy chậm**: Ở tiệc nhỏ, NPC kéo player ra ban công nghe nhạc. Player hỏi có muốn gần hơn không. Hệ quả: consent check tự nhiên.
25. **Tin nhắn nửa đêm**: NPC gửi meme thay vì lời tỏ tình. Player hiểu ý, đáp ấm. Hệ quả: NPC chủ động hơn.
26. **Trêu outfit**: NPC nói player hôm nay “nguy hiểm” vì ăn mặc quá đẹp. Player đáp tự tin, không tự mãn. Hệ quả: attraction +2.
27. **Bị bắt gặp nhìn**: NPC cười “Nhìn đủ chưa?” Player thừa nhận lịch sự. Hệ quả: comfort tùy trust.
28. **Hoãn có hẹn**: NPC bận, nhưng gửi lịch trống cụ thể. Player không giận. Hệ quả: callback hẹn.
29. **Điều kiện vui**: NPC đồng ý đi biển nếu player mang kem chống nắng và không đăng ảnh khi chưa hỏi. Hệ quả: boundary + care.
30. **Aftercare đùa**: Sau cảnh riêng, NPC trêu “Đừng ngủ quên, còn phải nghe em/anh kể chuyện.” Player ở lại lắng nghe. Hệ quả: memory thân mật.

### 3.4. DY04 Bratty Cute — nũng nịu, muốn được quan tâm

31. **Giận vu vơ**: NPC nói “Không thèm nữa” nhưng vẫn chờ player hỏi han. Player dỗ vừa đủ, không chiều vô điều kiện. Hệ quả: comfort +2.
32. **Muốn được chọn**: NPC hỏi nếu chỉ được chọn một buổi tối yên tĩnh với mình hoặc tiệc đông người. Player trả lời thật. Hệ quả: commitment signal.
33. **Đòi quà nhỏ**: NPC muốn trà sữa/thú bông, không phải đồ đắt. Player tặng đúng gu. Hệ quả: điểm ít, chống mua chuộc.
34. **Nũng khi mệt**: NPC mệt sau việc, muốn được ôm và nghe kể chuyện. Player chăm sóc. Hệ quả: trust +3.
35. **Thử lòng**: NPC cố tình im lặng xem player có spam không. Player nhắn một tin tôn trọng rồi chờ. Hệ quả: respect +3.
36. **Ghen cute**: NPC phồng má khi player nhắc đồng nghiệp. Player trấn an rõ ràng. Hệ quả: jealousy giảm.
37. **Điều kiện rõ**: NPC nói chỉ gần gũi khi cảm thấy được trân trọng, không bị coi là trò vui. Player xác nhận. Hệ quả: boundary memory.
38. **Từ chối vì tâm trạng**: NPC nói hôm nay không muốn, chỉ muốn ăn ngon và về sớm. Player đồng ý vui vẻ. Hệ quả: trust +4.
39. **Làm hòa**: Sau cãi nhau, NPC gửi ảnh món ăn hai người thích. Player xin lỗi cụ thể. Hệ quả: repair callback.
40. **Aftercare nũng**: NPC muốn được đắp chăn, uống nước, nghe “ở đây rồi”. Hệ quả: emotional safety +3.

### 3.5. DY05 Romantic Sensual — chậm, sâu, cảm xúc

41. **Mưa và ô**: Hai người trú mưa, NPC đứng gần hơn bình thường. Player hỏi có lạnh không. Hệ quả: romantic tension +2.
42. **Thư tay**: NPC viết thư ngắn, không gửi ngay. Player tìm thấy trong sách. Hệ quả: callback cảm xúc.
43. **Nhạc cũ**: Bài nhạc hai người từng nghe vang lên ở cafe. NPC nhớ chi tiết. Hệ quả: memory +3.
44. **Đi dạo đêm**: NPC nói thành phố đẹp hơn khi đi cùng đúng người. Player nắm tay nếu NPC đồng ý. Hệ quả: consent nhỏ rõ ràng.
45. **Sợ tổn thương**: NPC kể từng bị phản bội, cần chậm. Player không hứa quá mức. Hệ quả: trust +4.
46. **Bữa tối tại nhà**: NPC nấu món đơn giản, ánh nến vừa đủ. Player phụ dọn và hỏi kỳ vọng tối nay. Hệ quả: comfort +3.
47. **Điều kiện cảm xúc**: NPC đồng ý gần gũi nếu không bị biến mất sau đó. Player cam kết liên lạc rõ ràng. Hệ quả: callback sáng hôm sau bắt buộc.
48. **Kỷ niệm**: Hai người xem lại ảnh cũ, NPC hỏi player còn muốn đi tiếp không. Hệ quả: commitment branch.
49. **Hòa giải**: Sau hiểu lầm, NPC khóc nhẹ, player lắng nghe không cắt lời. Hệ quả: repair +4.
50. **Aftercare lãng mạn**: Sau fade-to-black, NPC muốn nghe tim đập yên tĩnh, uống nước, nói về ngày mai. Hệ quả: bond +3.

### 3.6. DY06 Cold Glam — ít lời, khoảng cách quyến rũ

51. **Một câu ngắn**: NPC chỉ nhắn “Tối nay rảnh không?” Player đáp rõ ràng, không dài dòng. Hệ quả: interest +2.
52. **Ánh nhìn qua sảnh**: NPC nhìn player giữa đám đông rồi quay đi. Player không đuổi theo quá mức. Hệ quả: tension +2.
53. **Thử sự kiên nhẫn**: NPC hủy hẹn vì việc, xem phản ứng. Player bình tĩnh đề nghị lịch khác. Hệ quả: respect +3.
54. **Không thích ồn**: NPC rời bar vì quá đông, muốn đi dạo yên tĩnh. Player đi cùng nếu được mời. Hệ quả: comfort +3.
55. **Khen đúng điểm**: Player khen sự điềm tĩnh thay vì ngoại hình. NPC khẽ cười. Hệ quả: attraction +3.
56. **Ranh giới lạnh**: NPC nói “Đừng chạm khi em/anh chưa cho phép.” Player dừng ngay. Hệ quả: trust +4.
57. **Mở lòng hiếm**: NPC kể một chuyện gia đình ít ai biết. Player giữ bí mật. Hệ quả: intimacy emotional +4.
58. **Điều kiện riêng tư**: NPC đồng ý gặp riêng nếu không ai biết và không chụp ảnh. Player tôn trọng. Hệ quả: boundary memory.
59. **Ghen lặng**: NPC im lặng khi thấy người cũ của player. Player chủ động giải thích. Hệ quả: trust branch.
60. **Aftercare lạnh mà ấm**: NPC ít nói, chỉ kéo chăn cho player và để ly nước cạnh giường. Hệ quả: care signal mạnh.

### 3.7. DY07 Creator Glamour — persona công khai và đời riêng

61. **Sau livestream**: NPC tắt máy, tháo makeup, nói mệt vì phải cười cả tối. Player quan tâm con người thật. Hệ quả: trust +3.
62. **Fan tặng quà đắt**: NPC từ chối món quà có điều kiện. Player ủng hộ. Hệ quả: respect +3.
63. **Ảnh bị leak**: Ảnh riêng tư bị đồn thổi, NPC hoảng. Player giúp xử lý, không đổ lỗi. Hệ quả: crisis callback.
64. **Tách persona**: NPC nói trên mạng là phiên bản biểu diễn, ngoài đời muốn yên tĩnh. Player không đòi diễn tiếp. Hệ quả: comfort +4.
65. **Hợp tác nội dung**: Hai người quay video cafe công khai, ranh giới rõ. Hệ quả: reputation/follower biến động nhỏ.
66. **Creator 18+**: NPC vận hành nền tảng người lớn hư cấu, nói rõ không quay người yêu, không đăng khi chưa đồng ý. Player tôn trọng. Hệ quả: boundary +4.
67. **Áp lực ngoại hình**: NPC lo bị so sánh. Player khen sức khỏe/tính cách, không ép ăn kiêng. Hệ quả: care +3.
68. **Điều kiện gặp riêng**: NPC chỉ gặp nơi an toàn, không fan, không điện thoại quay lén. Player chuẩn bị. Hệ quả: safety +3.
69. **Ghen với fan**: Player khó chịu vì NPC tương tác fan. Hai người đặt thỏa thuận. Hệ quả: jealousy branch.
70. **Aftercare creator**: Sau cảnh riêng, NPC muốn tắt thông báo, ăn nhẹ, ngủ yên. Player không kiểm tra điện thoại của NPC. Hệ quả: trust +4.

### 3.8. DY08 Sporty Sexy — năng lượng, khỏe, thi đấu

71. **Gym đôi**: NPC thách plank/thi chạy ngắn. Player thi vui, không biến thành cớ chạm. Hệ quả: chemistry +2.
72. **Tennis chiều**: NPC thắng set, trêu player phải mời nước ép. Hệ quả: date callback.
73. **Chấn thương nhẹ**: NPC đau cổ chân, player giúp chườm và gọi hỗ trợ. Hệ quả: care +3.
74. **Biển thể thao**: Lướt sóng/bóng chuyền bãi biển, NPC tự tin. Player tôn trọng trang phục lựa chọn của NPC. Hệ quả: attraction +2.
75. **Ăn uống lành mạnh**: NPC nấu bữa giàu đạm, nói về mục tiêu thi đấu. Player ủng hộ không kiểm soát cơ thể. Hệ quả: trust +2.
76. **Thử thách 7 ngày**: Hai người cùng tập, nhắn tiến độ. Hệ quả: habit callback, điểm ít.
77. **Mệt sau giải**: NPC kiệt sức, chỉ muốn massage vai bởi chuyên viên hoặc nghỉ. Player không ép thân mật. Hệ quả: respect +4.
78. **Điều kiện an toàn**: NPC đồng ý gần gũi nếu đã tắm, nghỉ đủ, có biện pháp bảo vệ. Player chuẩn bị. Hệ quả: comfort +3.
79. **Ghen ở phòng gym**: NPC thấy huấn luyện viên thân thiết với player. Hai người nói rõ. Hệ quả: jealousy branch.
80. **Aftercare thể thao**: Sau fade-to-black, NPC muốn nước, giãn cơ nhẹ, ngủ sớm trước buổi tập. Hệ quả: care memory.

### 3.9. DY09 Elegant Mature — chín chắn, tinh tế

81. **Rượu vang/mocktail**: NPC chọn đồ uống tinh tế, nói về công việc và đời sống. Player lắng nghe sâu. Hệ quả: respect +3.
82. **Triển lãm**: Hai người xem tranh, NPC hỏi cảm nhận thật. Hệ quả: intellectual chemistry +3.
83. **Kỳ vọng rõ**: NPC nói không muốn mối quan hệ mập mờ kéo dài. Player trả lời trung thực. Hệ quả: commitment branch.
84. **Chăm sóc khi ốm**: NPC mang cháo/thuốc khi player mệt. Hệ quả: care callback.
85. **Tài chính minh bạch**: Hai người bàn chi phí date, không ai phải gồng. Hệ quả: trust +3.
86. **Ranh giới từng trải**: NPC nói từng tổn thương, cần sự nhất quán. Player giữ lời hẹn nhỏ. Hệ quả: trust +4.
87. **Điều kiện trưởng thành**: NPC đồng ý gần gũi nếu rõ biện pháp an toàn và kỳ vọng sau đó. Player xác nhận. Hệ quả: comfort +4.
88. **Gia đình**: NPC giới thiệu player với bạn thân trước khi gặp gia đình. Hệ quả: social integration.
89. **Hòa giải chín chắn**: Hai người viết ra điều cần sửa thay vì cãi thắng thua. Hệ quả: repair +4.
90. **Aftercare tinh tế**: NPC pha trà, hỏi cảm xúc, không vội rời đi. Hệ quả: bond +3.

### 3.10. DY10 Rebel Nightlife — tự do, đêm, mạo hiểm có kiểm soát

91. **Bar nhỏ**: NPC chọn quán nhạc sống, không quá đông. Player uống có kiểm soát. Hệ quả: chemistry +2.
92. **Cruise đêm**: Gió biển, NPC đứng ở boong, hỏi player có dám sống khác đi không. Hệ quả: life-goal callback.
93. **Casino giới hạn**: NPC đặt ngân sách chơi rõ, dừng đúng lúc. Player không xúi gỡ. Hệ quả: respect +3.
94. **Đua xe xem**: Hai người xem đua hợp pháp, NPC phấn khích. Hệ quả: adrenaline memory.
95. **Hình xăm/câu chuyện**: NPC kể ý nghĩa hình xăm, không phải để gây sốc. Player lắng nghe. Hệ quả: intimacy +3.
96. **Không say**: NPC nói chỉ gần gũi khi tỉnh táo và tự quyết. Player đồng ý, gọi xe an toàn. Hệ quả: safety +4.
97. **Điều kiện tự do**: NPC không muốn bị kiểm soát điện thoại/vị trí. Hai người thỏa thuận tin tưởng. Hệ quả: boundary branch.
98. **Ghen nightlife**: NPC nhảy với bạn cũ, player khó chịu. Hai người nói rõ giới hạn. Hệ quả: jealousy outcome.
99. **Về khuya an toàn**: Player đưa NPC về đúng địa chỉ, nhắn xác nhận. Hệ quả: trust +3.
100. **Aftercare rebel**: Sau cảnh riêng, NPC muốn nghe nhạc nhỏ, ăn mì đêm, nói chuyện thật lòng. Hệ quả: memory ấm.

### 3.11. DY11 Traditional Fusion — kín đáo, văn hóa, gia đình

101. **Áo dài Tết**: NPC mặc áo dài, chúc Tết gia đình player qua video. Hệ quả: family approval +2.
102. **Chùa đầu năm**: Hai người đi chùa, trang phục lịch sự, cầu bình an. Không có thoại gợi cảm tại nơi thờ tự. Hệ quả: respect +3.
103. **Nhà thờ/lễ**: NPC dự lễ, player tôn trọng nghi thức dù khác niềm tin. Hệ quả: cultural trust +3.
104. **Bữa cơm nhà**: NPC phụ nấu món truyền thống, kể chuyện bà. Hệ quả: intimacy gia đình +3.
105. **Hai văn hóa**: NPC con lai phối món ăn/lễ hội hai nước. Player học cách chào đúng. Hệ quả: heritage callback.
106. **Ranh giới gia đình**: NPC muốn chậm vì gia đình khó. Player không ép công khai. Hệ quả: trust +4.
107. **Điều kiện riêng tư**: NPC đồng ý gần gũi khi thật sự tin tưởng và an toàn, không bị chụp/đồn. Player xác nhận. Hệ quả: comfort +4.
108. **Cưới hỏi**: Hai họ bàn lễ, trang phục, ngân sách. Hệ quả: ceremony branch.
109. **Giỗ/tưởng niệm**: NPC buồn trong ngày giỗ, player ở cạnh lặng lẽ. Không thân mật gợi cảm trong bối cảnh tang/giỗ. Hệ quả: care +4.
110. **Aftercare truyền thống**: Sau cảnh riêng, NPC pha trà, hỏi player có mệt không, nhắc mai ăn sáng cùng gia đình. Hệ quả: bond +3.

### 3.12. DY12 Girl-next-door — đời thường, chân thành

111. **Chợ sáng**: Hai người đi chợ, NPC nhớ món player thích. Hệ quả: care +2.
112. **Sửa đồ nhà**: NPC giúp sửa bóng đèn/kệ sách, cười vì vụng. Hệ quả: chemistry đời thường +2.
113. **Mèo/cún**: Thú cưng quấn player, NPC trêu “nó chọn anh/chị rồi”. Hệ quả: home memory.
114. **Ốm nhẹ**: NPC nấu cháo, nhắc uống thuốc. Player cảm ơn cụ thể. Hệ quả: trust +3.
115. **Tiết kiệm**: Hai người bàn mục tiêu mua nhà/du lịch, không phô trương. Hệ quả: future branch.
116. **Ngại ngùng**: NPC đỏ mặt khi player khen, hỏi có thật không. Player chân thành. Hệ quả: attraction +2.
117. **Điều kiện chậm**: NPC muốn quen đủ lâu mới gần gũi. Player tôn trọng nhịp. Hệ quả: respect +4.
118. **Ghen đời thường**: NPC buồn khi player quên hẹn vì việc. Player xin lỗi và bù lịch. Hệ quả: repair.
119. **Sinh nhật nhỏ**: Bánh tự làm, nến, lời chúc giản dị. Hệ quả: memory +3.
120. **Aftercare nhà**: Sau fade-to-black, hai người ăn sáng, tưới cây, bàn kế hoạch tuần. Hệ quả: domestic bond +3.

## 4. Biến thể tránh lặp và callback

### 4.1. Trục biến thể

- **Quan hệ**: người lạ/match, talking, dating, casual, FWB, partner, sống chung, đính hôn, vợ/chồng, ex, co-parent.
- **Bối cảnh**: cafe, biển, cruise, casino, gym, công sở sau giờ, nhà riêng, tiệc, red carpet, du lịch, đêm mưa, Tết/lễ hội.
- **Mood NPC**: vui, mệt, stress, ghen, nhớ, tự tin, ngại, buồn, đang tập trung mục tiêu, vừa đạt thành tựu.
- **Ký ức**: lời hứa, món ăn, bài nhạc, nơi từng đến, lần từ chối được tôn trọng, lần chăm sóc khi ốm, hiểu lầm đã sửa.
- **Hệ quả trì hoãn**: nhắn sáng hôm sau, thử thai đúng lịch, STI check, gặp bạn thân, gia đình biết, ghen, muốn độc quyền, muốn chậm lại, muốn chia tay.
- **Outfit/BGM**: thay đổi theo dress code, mùa, thời tiết, địa điểm, văn hóa; không dùng outfit sexy ở chùa/nhà thờ/tang lễ/công sở nghiêm túc.

### 4.2. Quy tắc chọn scene

- Ưu tiên callback chưa đóng hơn scene random mới.
- Không chọn scene mâu thuẫn trạng thái: NPC đang giận nặng không tự nhiên gợi cảm; NPC mệt/ốm/say không đồng ý thân mật; NPC đã block/no-contact không nhắn tán tỉnh.
- Cùng một NPC không lặp nguyên văn scene trong 90 ngày; nếu lặp bối cảnh, phải đổi ký ức, mục tiêu, lựa chọn và hệ quả.
- Scene hấp dẫn không chỉ tăng điểm: phải mở thông tin mới, đổi kỳ vọng, tạo lịch hẹn, sửa xung đột hoặc để lại ký ức dùng lại.
- Mỗi scene có ít nhất một lựa chọn tôn trọng ranh giới cho kết quả tốt về trust, để người chơi không bị ép chọn gợi cảm mới thắng.

## 5. Thoại mẫu theo kết quả đồng thuận

### 5.1. Đồng ý rõ

- “Em/anh muốn ở lại tối nay, nhưng mình nói rõ giới hạn và biện pháp an toàn trước nhé.”
- “Gần hơn một chút cũng được. Nếu em/anh nói dừng, mình dừng ngay, đồng ý không?”
- “Hôm nay em/anh chủ động đấy, đừng tưởng lần nào cũng vậy.”

### 5.2. Đồng ý có điều kiện

- “Được, nhưng không chụp ảnh, không đăng gì hết.”
- “Em/anh chỉ thoải mái khi có biện pháp bảo vệ và mình không vội.”
- “Ở lại thì được, nhưng sáng mai đừng biến mất như chưa có gì.”

### 5.3. Chưa chắc/hoãn

- “Em/anh thích anh/chị, nhưng hôm nay chưa sẵn sàng. Mình đi dạo thêm nhé?”
- “Đừng giận. Em/anh cần thêm thời gian để tin chắc.”
- “Tối nay em/anh mệt, chỉ muốn ăn ngon và về nghỉ.”

### 5.4. Từ chối

- “Không. Em/anh không muốn, và em/anh cần anh/chị tôn trọng điều đó.”
- “Dừng ở đây thôi. Nếu còn ép nữa, mình không gặp lại.”
- “Em/anh không thoải mái. Mình gọi xe về nhé.”

### 5.5. Aftercare

- “Ở lại thêm chút, đừng vội mở điện thoại.”
- “Em/anh ổn, chỉ cần nước và yên tĩnh một lát.”
- “Mai nhắn cho em/anh nhé, đừng để mọi thứ lửng lơ.”
- “Cảm ơn vì đã hỏi em/anh có thoải mái không.”

## 6. Gameplay liên kết hệ thống

- **Danh bạ**: NPC casual/FWB/dating phải xuất hiện trong danh bạ sau khi hai bên chấp thuận lưu liên lạc; nếu NPC từ chối liên lạc, hiện trạng thái no-contact ẩn danh hợp lệ, không báo đã lưu giả.
- **Điện thoại**: tin nhắn chủ động theo lịch/mood/ký ức, badge, trả lời nhanh, chặn/báo cáo, không spam vô hạn.
- **Shopping/quà**: quà đúng gu tăng ít, NPC dùng/mặc/trưng bày và callback; quà đắt không mua đồng ý, tặng lặp giảm hiệu quả.
- **Ceremony**: cưới/tiệc/tang/giỗ dùng outfit/BGM/identity đúng bối cảnh; tang/giỗ không gợi cảm.
- **Thai kỳ/STI**: chỉ khi có quan hệ không bảo vệ hoặc biện pháp thất bại theo mô hình xác suất; hiện % lần này + tích lũy chu kỳ, lịch thử thai, seed chống reroll.
- **Gia phả**: con cái có gene/heritage/tên lai/avatar đúng identity; NPC là cha/mẹ thật trong graph, không mất khi reload/import.
- **Kinh tế**: date/ceremony/quà qua ledger một nguồn, có chi phí/thời gian/mệt; không farm tiền/điểm bằng thân mật.
- **Anti-AFK**: mỗi scene kết thúc bằng lựa chọn tiếp theo, callback, lịch hẹn hoặc mục tiêu cập nhật; không màn hình chết.

## 7. Acceptance tests

| Mã | Kiểm tra | Kỳ vọng |
|---|---|---|
| INTV3-01 | Player hoặc NPC dưới 18 mở pack | Khóa toàn bộ, không thoại/outfit gợi cảm |
| INTV3-02 | NPC từ chối | Cảnh dừng, trust không bị phạt vô lý nếu player tôn trọng |
| INTV3-03 | NPC đổi ý giữa cảnh | Dừng ngay, aftercare/an toàn, không tiếp tục fade-to-black |
| INTV3-04 | Đồng ý nhắn tin nhưng không gặp riêng | Không tự nâng phạm vi đồng thuận |
| INTV3-05 | Quà đắt/tiền | Không tăng xác suất đồng ý trực tiếp |
| INTV3-06 | Say/mệt/ốm | Không đồng ý thân mật, chuyển chăm sóc/đưa về |
| INTV3-07 | Chùa/nhà thờ/tang lễ | Outfit lịch sự, BGM phù hợp, không thoại gợi cảm |
| INTV3-08 | Biển/cruise nữ 18+ | Bikini chỉ khi NPC chọn, không chụp lén/đăng khi chưa đồng ý |
| INTV3-09 | Identity qua profile/chat/event | Cùng mặt/tóc/da/dáng, 0 mismatch |
| INTV3-10 | Ảnh archetype chưa gắn identity | Không gán cho NPC có tên |
| INTV3-11 | BGM chuyển bối cảnh | Crossfade, ducking, mute/volume lưu, license manifest hợp lệ |
| INTV3-12 | Tình một đêm hai bên chấp thuận lưu danh bạ | NPC xuất hiện ngay trong danh bạ, reload còn nguyên |
| INTV3-13 | NPC từ chối lưu liên lạc | Không báo đã lưu giả, trạng thái no-contact rõ |
| INTV3-14 | Bấm đúp/Skip/reload | Outcome idempotent, không reroll thai kỳ/đồng ý |
| INTV3-15 | Lặp scene cùng NPC | Không nguyên văn trong 90 ngày, có biến thể ký ức |
| INTV3-16 | Điểm quan hệ | Cộng ít, giảm lặp, trần ngày/tuần, UI hiện lý do |
| INTV3-17 | Quota | 10 random + 20 app/ngày, tối đa 12 phiên sâu/ngày |
| INTV3-18 | Callback sau cảnh | Có nhắn tin/aftercare/lịch hẹn/hệ quả trì hoãn |
| INTV3-19 | Thai kỳ/STI | % minh bạch, lịch thử thai/kiểm tra, seed cố định |
| INTV3-20 | Block/ghost/no-contact | Không nhắn tán tỉnh, không xóa person khỏi graph |
| INTV3-21 | Import/revert | Graph closure, không mất NPC/contact/chat/memory |
| INTV3-22 | Ceremony cưới/tiệc | Identity/outfit/BGM đúng, ngân sách ledger, RSVP/callback |
| INTV3-23 | Creator 18+ | Không quay/đăng người yêu khi chưa đồng ý, tách persona/đời riêng |
| INTV3-24 | Anti-AFK | Beat 20–45 giây onboarding, idle p95 ≤60 giây, 100/100 cú nhảy có payload |
| INTV3-25 | Score gate | Còn mất danh bạ, mismatch identity, sai tuổi/đồng thuận thì quan hệ tối đa 8,0 |

## 8. Ghi chú triển khai

- Pack này là nội dung/đặc tả nghiệm thu, chưa phải bằng chứng runtime đã đạt.
- Builder cần lái UI thật desktop/mobile: match → chat → date → casual hai bên chấp thuận → lưu danh bạ → reload → callback → FWB/dating/partner/ex; kèm screenshot identity/outfit/BGM settings và log quota/điểm.
- Chỉ chấm quan hệ >8,5 khi 120 scene/beat được nối vào resolver thật, không lặp nhàm, NPC agency rõ, 0 mất danh bạ, 0 mismatch identity, 0 sai tuổi/đồng thuận và aftercare/callback hoạt động.
