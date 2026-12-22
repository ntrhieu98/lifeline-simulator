# Một Đời — Tên con lai đa quốc gia: họ cha / họ mẹ / họ kép, tên đệm lai và nickname hai ngôn ngữ

> Phạm vi: thiết kế đặt tên cho con của các cặp hôn nhân đa quốc gia (và con nuôi/đổi tên sau này) trong game **Một Đời · Lifeline**: chọn họ cha, họ mẹ, họ kép/họ ghép; tên đệm và tên gọi lai văn hóa hai bên; thứ tự họ–tên theo quốc gia cư trú/quốc tịch; phiên âm, dấu, nickname hai ngôn ngữ; UI đặt tên lúc khai sinh; random seeded cho NPC.  
> Liên kết: `family-nationality-flags.md` (heritage %, dual-flag, avatar theo quốc gia), `multinational-gene-random.md` (gene con lai), `relationship-family-nextgen.md` (sinh con, khai sinh), `procedures-interactive.md` (thủ tục giấy tờ).  
> Nguyên tắc xuyên suốt: **tên là lựa chọn của gia đình, không phải chỉ số gene**. Heritage 50/50 không ép tên phải lai 50/50; có gia đình chọn tên thuần một bên, có gia đình lai rõ, có gia đình chọn tên trung tính quốc tế. Game gợi ý và random có trọng số theo bối cảnh, người chơi luôn sửa được.

---

## 0. Chốt yêu cầu

1. Con lai có tên "lai lai một chút": họ lấy theo **cha hoặc mẹ tùy chọn**, hoặc **họ kép** ghép cả hai.
2. Tên đệm/tên gọi pha trộn văn hóa hai bên, ví dụ cha Việt Nam + mẹ Hàn Quốc → con có thể là **Nguyễn Ji-woo**, **Kim Minh Tuấn**, **Nguyễn-Kim Seo-yeon**, **Kim Ha Linh**…
3. Thứ tự hiển thị đúng quốc gia: Việt/Hàn/Trung/Nhật họ đứng trước; phương Tây tên đứng trước họ; Tây Ban Nha/Bồ Đào Nha hai họ; Iceland họ theo tên cha/mẹ…
4. Nickname hai ngôn ngữ: ở nhà gọi một kiểu, ở trường/nước ngoài gọi kiểu dễ đọc hơn, ví dụ "Bin" ↔ "Ben", "Ji-woo" ↔ "Woo".
5. Áp dụng cho cả con của người chơi (người chơi chọn) và con NPC trong gia phả random (hệ thống random seeded, ổn định qua reload/revert).

---

## 1. Nguyên tắc bất biến

### 1.1. Tách bốn lớp tên

Mỗi nhân vật có tối đa bốn lớp, không ghi đè lẫn nhau:

| Lớp | Ý nghĩa | Ví dụ |
|---|---|---|
| **Tên khai sinh** (legal name) | Tên trên giấy tờ, cố định, đổi phải qua thủ tục | Nguyễn-Kim Seo-yeon |
| **Tên hiển thị** (display name) | Cách game hiện trên card/UI theo ngôn ngữ giao diện và nơi sống | Seo-yeon Nguyễn-Kim (khi sống ở Mỹ) |
| **Tên gọi ở nhà** (home name) | Gia đình gọi, thường theo ngôn ngữ của cha/mẹ | Yeon-i, bé Yeon |
| **Nickname xã hội** (social nickname) | Bạn bè/trường/công ty gọi, có thể đổi theo giai đoạn đời | Sarah, Yeon |

- Đổi nơi sống chỉ đổi **tên hiển thị** (thứ tự, bỏ dấu nếu cần), không đổi tên khai sinh.
- Nhập tịch có thể mở sự kiện "đổi tên cho dễ hòa nhập" nhưng không tự đổi.
- Gia phả luôn hiện tên khai sinh; hồ sơ chi tiết hiện cả bốn lớp kèm cờ heritage.

### 1.2. Không suy diễn tính cách/quốc tịch từ tên

- Tên Hàn không có nghĩa quốc tịch Hàn; tên Việt không có nghĩa heritage Việt 100%. UI không gắn nhãn quốc tịch theo tên.
- Không dùng tên để cộng/trừ điểm, mở/khóa nghề hay quan hệ. Tên chỉ ảnh hưởng hội thoại (NPC hỏi "tên bạn nghĩa là gì?", phát âm sai gây tình huống hài/nhẹ) và thủ tục giấy tờ.

### 1.3. Tôn trọng quy ước thật, đơn giản hóa có ghi chú

- Mỗi quốc gia có `name_profile` mô tả quy ước phổ biến; phần mô phỏng pháp lý ghi rõ "mô phỏng đơn giản hóa" ở màn hình khai sinh khi luật thật phức tạp (họ kép bị giới hạn, cấm tên nước ngoài, bắt buộc họ cha…).
- Không bịa họ/tên xúc phạm hoặc vô nghĩa trong ngôn ngữ gốc; pool tên phải qua kiểm tra nghĩa và phát âm (mục 9).

---

## 2. Mô hình dữ liệu

```ts
type NamePartRole =
  | "family"        // họ
  | "family_second" // họ thứ hai (Tây Ban Nha/Bồ Đào Nha/họ kép không gạch nối)
  | "middle"        // tên đệm
  | "given"         // tên gọi chính
  | "given_second"  // tên gọi thứ hai (Hàn/Trung hai âm tiết, tên kép phương Tây)
  | "patronymic"    // họ theo tên cha/mẹ (Iceland, Nga, Ả Rập…)
  | "honorific";    // hậu tố tôn xưng không thuộc tên pháp lý

interface NamePart {
  text: string;            // dạng gốc có dấu/ký tự gốc: "Nguyễn", "서연", "Seo-yeon"
  romanized?: string;      // phiên âm Latin: "Nguyen", "Seo-yeon"
  script: "latin" | "hangul" | "hanzi" | "kanji" | "kana" | "cyrillic" | "arabic" | "thai" | "other";
  role: NamePartRole;
  origin_country: string;  // ISO 3166-1 alpha-2 của văn hóa tên này: "VN", "KR"
  origin_parent?: "father" | "mother" | "both" | "neutral" | "adoptive";
  meaning?: string;        // nghĩa ngắn để hiện tooltip: "hoa sen", "duyên dáng"
}

interface CharacterName {
  parts: NamePart[];                    // thứ tự khai sinh gốc
  surname_source:
    | "father" | "mother" | "both_hyphen" | "both_space"
    | "patronymic_father" | "patronymic_mother"
    | "new_family" | "adoptive" | "kept_birth";
  naming_culture: string[];             // ["VN","KR"] — văn hóa đã dùng để đặt tên
  legal_country: string;                // nước cấp giấy khai sinh
  display_order: "family_first" | "given_first" | "as_registered";
  home_name?: string;                   // tên ở nhà
  nicknames: Nickname[];                // theo ngữ cảnh/ngôn ngữ
  name_seed: string;                    // seed sinh tên, khóa chống reroll
  name_history: NameChangeEvent[];      // đổi tên, thêm họ, nhập tịch…
}

interface Nickname {
  text: string;
  language: string;                     // "vi", "ko", "en"
  context: "home" | "school" | "work" | "friends" | "online" | "partner";
  from_age?: number;
  to_age?: number;
  affectionate: boolean;                // biệt danh thân mật hay trung tính
}
```

Quy tắc dữ liệu:

- `parts` giữ **dạng gốc** (dấu tiếng Việt, Hangul, Kanji…) và `romanized` song song; UI chọn hiển thị theo ngôn ngữ giao diện và nơi sống, không mất dữ liệu gốc khi export/import/GEDCOM.
- `origin_parent` chỉ để giải thích/gợi ý ("họ mẹ", "tên đệm theo quê ngoại"), không dùng để tính heritage — heritage tính từ cha mẹ sinh học như `family-nationality-flags.md` mục 3.
- Anh chị em ruột chia sẻ `surname_source` mặc định của gia đình (mục 6.3), trừ khi người chơi cố ý đổi cho từng bé.

---

## 3. Họ: cha, mẹ, họ kép và các hệ họ đặc biệt

### 3.1. Bốn lựa chọn chính khi khai sinh

| Lựa chọn | Ví dụ (cha Nguyễn Văn Hùng 🇻🇳 + mẹ Kim Ji-yeon 🇰🇷) | Ghi chú |
|---|---|---|
| **Họ cha** | Nguyễn Seo-yeon | Phổ biến nhất ở VN/KR/CN/JP |
| **Họ mẹ** | Kim Minh Tuấn | Khi mẹ là người bảo lãnh chính, gia đình mẹ ít con, hoặc cha mẹ thỏa thuận |
| **Họ kép gạch nối** | Nguyễn-Kim Seo-yeon | Rõ cả hai dòng họ; phổ biến ở phương Tây, ngày càng gặp ở VN/KR đô thị |
| **Họ kép cách khoảng** | Nguyễn Kim Seo-yeon | Kiểu hai họ nối tiếp; cần phân biệt với tên đệm (UI gắn nhãn vai trò từng phần) |

Thứ tự trong họ kép tùy chọn: họ cha trước hoặc họ mẹ trước; mặc định theo thứ tự đã chọn ở bé đầu tiên và giữ cho các bé sau.

### 3.2. Trọng số random cho NPC (không áp cho người chơi)

Random seeded theo bối cảnh, không chia đều máy móc:

| Bối cảnh gia đình | Họ cha | Họ mẹ | Họ kép |
|---|---:|---:|---:|
| Sống ở nước của cha, văn hóa họ cha mạnh (VN/KR/CN/JP) | 78% | 10% | 12% |
| Sống ở nước của mẹ | 45% | 35% | 20% |
| Sống ở nước thứ ba / đô thị quốc tế | 40% | 30% | 30% |
| Mẹ là người thu nhập chính / gia đình mẹ không có con trai nối họ (sự kiện thỏa thuận) | 35% | 50% | 15% |
| Cha mẹ cùng giới / nhận nuôi | chia đều hai họ + họ kép cao hơn | | |

- Sự kiện hội thoại trước sinh có thể dịch trọng số: ông bà nội/ngoại gây áp lực, thỏa thuận tiền hôn nhân, "con đầu họ cha, con sau họ mẹ" (mở tùy chọn anh chị em khác họ, mục 6.3).
- Người chơi không bị random ép: màn hình khai sinh hiện sẵn một gợi ý theo trọng số nhưng sửa tự do, không tốn điểm/quota.

### 3.3. Hệ họ đặc biệt theo quốc gia (name_profile)

| Hệ | Quốc gia tiêu biểu | Cách game xử lý |
|---|---|---|
| Họ trước tên | VN, KR, CN, TW, HK, JP, HU | `display_order = family_first`; khi sống ở nước tên-trước thì đảo hiển thị, giữ nguyên khai sinh |
| Tên trước họ | Đa số châu Âu, Mỹ, Úc, Philippines… | `given_first` |
| Hai họ (cha + mẹ) | ES, PT, nhiều nước Mỹ Latinh | Mặc định `both_space`: tên + họ cha + họ mẹ (ES) hoặc họ mẹ + họ cha (PT); con lai với nước khác vẫn giữ được hai họ |
| Họ theo tên cha/mẹ (patronymic) | IS (Jónsson/Jónsdóttir), RU/UA (tên đệm phụ danh), nhiều nước Ả Rập (ibn/bint) | Sinh họ từ tên cha hoặc mẹ tùy chọn; anh chị em khác giới có hậu tố khác nhau ở Iceland |
| Tên đệm là họ mẹ | PH (middle name = họ mẹ), một số vùng VN xưa | Gợi ý mặc định: tên đệm lấy họ của bên không làm họ chính |
| Một tên duy nhất | ID (một bộ phận), một số cộng đồng | Cho phép `parts` chỉ một phần; khi cần họ trên giấy tờ nước ngoài thì dùng tên cha làm họ tạm, ghi chú rõ |
| Họ mới hoàn toàn | JP khi kết hôn (một họ chung), một số cặp chọn họ mới | `surname_source = new_family`; con mang họ mới, heritage/cờ không đổi |
| Giữ họ khai sinh khi kết hôn | VN, KR, CN, đa số hiện đại | Mặc định không ai đổi họ khi cưới; đổi họ là lựa chọn riêng có thủ tục |

### 3.4. Ràng buộc pháp lý mô phỏng

- Một số nước giới hạn họ kép hoặc ký tự nước ngoài trên giấy tờ: game hiện cảnh báo mềm ("Nước X thường chỉ ghi một họ; họ còn lại sẽ nằm ở tên đệm trên giấy tờ") và tự chuyển họ thứ hai thành `middle` trong bản ghi pháp lý, nhưng tên hiển thị trong gia đình vẫn giữ họ kép. Không chặn cứng người chơi.
- Tên chứa ký tự ngoài hệ chữ của nước khai sinh: lưu song song dạng gốc + phiên âm; giấy tờ hiện phiên âm, hồ sơ hiện cả hai.

---

## 4. Tên đệm và tên gọi lai văn hóa

### 4.1. Bảy mẫu lai (naming pattern)

Cha/mẹ hai văn hóa A và B; mỗi mẫu là một "công thức" để random và gợi ý:

| # | Mẫu | Ví dụ VN–KR | Cảm giác |
|---|---|---|---|
| P1 | Họ A + tên B | Nguyễn Ji-woo | Lai rõ, dễ nhận diện hai nguồn gốc |
| P2 | Họ B + tên A | Kim Minh Tuấn | Lai ngược, thường khi sống ở nước B |
| P3 | Họ kép A-B + tên A hoặc B | Nguyễn-Kim Seo-yeon | Trang trọng, rõ gia phả |
| P4 | Họ A + đệm B + tên A | Nguyễn Ji Minh | Đệm là dấu ấn bên ngoại/nội |
| P5 | Họ A + đệm là họ B + tên A | Nguyễn Kim Anh | Kiểu Philippines/Việt xưa, kín đáo |
| P6 | Tên hai âm tiết ghép A+B | Nguyễn Ha Linh (Ha từ Hana/Ha-eun + Linh) | Tên gọi tự nó đã lai |
| P7 | Tên trung tính quốc tế + đệm A/B | Nguyễn-Kim Emma Linh | Dễ sống ở nước thứ ba, vẫn giữ gốc ở đệm |

Trọng số mẫu phụ thuộc nơi sống và mức độ hai bên giữ văn hóa (chỉ số văn hóa gia đình ở `family-nationality-flags.md` mục 7.2): sống ở nước A → P1/P4/P5 cao; nước thứ ba → P3/P7 cao; hai bên đều giữ văn hóa mạnh → P3/P6 cao.

### 4.2. Tên đệm lai

- Đệm có thể là: tên gọi ngắn của bên kia (Ji, Seo, Ha, Min…), họ của bên còn lại (Kim, Park, Trần…), chữ lót truyền thống (Văn, Thị, Hữu, Ngọc…), hoặc tên ông bà để tưởng nhớ.
- Giới hạn độ dài: tổng tên hiển thị trên card gia phả mobile phải đọc được; tên quá dài rút gọn đệm thành chữ cái đầu ở card, mở chi tiết hiện đầy đủ.
- Không ghép đệm tạo nghĩa xấu/vô nghĩa khi đọc liền trong cả hai ngôn ngữ (kiểm tra ở mục 9.2).

### 4.3. Tên gọi hai âm tiết ghép

- Pool "âm tiết cầu nối" đọc được ở cả hai ngôn ngữ: VN–KR có Ha, Min, Ji, Seo, Linh, An, Yeon…; VN–JP có Aki, Hana, Ren, Mai, Linh…; VN–EN có An/Ann, Linh/Lynn, Mai/Maya, Tuấn/Tuan→Tony (nickname).
- Tên ghép phải có nghĩa ở ít nhất một bên và không vô nghĩa/xúc phạm ở bên còn lại; tooltip hiện nghĩa từng phần.

### 4.4. Tránh trùng và tránh kỵ

- Không trùng tên gọi + họ với anh chị em ruột còn sống; trùng với ông bà/họ hàng gần thì cảnh báo mềm (một số văn hóa kiêng trùng tên người lớn tuổi trong họ).
- Không dùng tên của người thân vừa mất trong cùng năm trừ khi người chơi chọn "đặt tên tưởng nhớ" (mở callback gia đình).
- Random NPC tránh trùng tên đầy đủ trong cùng gia phả ba thế hệ; trùng tên gọi khác họ thì được.

---

## 5. Thứ tự tên theo quốc gia và hiển thị

### 5.1. Bảng thứ tự mặc định

| Nhóm | Thứ tự khai sinh | Hiển thị khi sống ở nước tên-trước |
|---|---|---|
| VN, KR, CN, TW, HK, JP, HU | Họ – Đệm – Tên | Tên – Đệm – Họ (đảo hiển thị) |
| EN/EU/Úc/NZ… | Tên – Đệm – Họ | giữ nguyên |
| ES/Mỹ Latinh | Tên – Họ cha – Họ mẹ | giữ nguyên, có thể rút họ mẹ thành chữ cái đầu |
| PT/Brazil | Tên – Họ mẹ – Họ cha | giữ nguyên |
| IS | Tên – (Đệm) – Patronymic | giữ nguyên, không gọi bằng patronymic như họ |
| Ả Rập | Tên – Tên cha – Họ gia đình | rút gọn Tên + Họ khi hiển thị ngắn |
| TH | Tên – Họ (họ mới từ 1913, thường dài) | giữ nguyên; nickname dùng gần như luôn (mục 7) |

### 5.2. Quy tắc hiển thị trong game

- **Card gia phả:** tên khai sinh đúng thứ tự gốc + dual-flag; ví dụ `Nguyễn-Kim Seo-yeon 🇻🇳🇰🇷`.
- **Hội thoại/NPC gọi:** theo văn hóa nơi sống và quan hệ: ở VN gọi tên gọi ("Seo-yeon ơi" / "Yeon ơi"), ở KR gọi tên + hậu tố thân mật nếu thân, ở Mỹ gọi given name/nickname.
- **Giấy tờ:** họ viết hoa hoặc gạch chân theo quy ước nước cấp; phiên âm không dấu khi hệ thống giấy tờ yêu cầu, kèm ghi chú dạng gốc.
- **Sắp xếp danh sách:** theo họ đối với nước họ-trước, theo tên gọi đối với nước tên-trước; tìm kiếm không dấu và theo cả phiên âm (gõ "seoyeon", "seo yeon", "서연" đều ra).
- Đảo thứ tự chỉ là hiển thị: export GEDCOM giữ `parts` gốc, không sinh tên mới.

---

## 6. Quy trình đặt tên trong gameplay

### 6.1. Màn hình khai sinh (con của người chơi)

Mở khi sinh con/nhận nuôi, gồm:

1. **Chọn họ:** bốn thẻ Họ cha / Họ mẹ / Họ kép gạch nối / Họ kép cách khoảng, mỗi thẻ hiện ví dụ đầy đủ với tên gợi ý và cờ hai bên; nước có hệ đặc biệt (ES/PT/IS…) hiện thẻ tương ứng thay thế/bổ sung.
2. **Tên đệm + tên gọi:** ba gợi ý theo mẫu lai P1–P7 (nút "Gợi ý khác" random lại không tốn quota, tối đa hiện nghĩa và nguồn gốc từng phần), ô nhập tự do, chọn từ pool hai nước với lọc giới tính/trung tính và nghĩa.
3. **Xem trước đa ngữ cảnh:** card gia phả, giấy khai sinh, cách gọi ở nhà hai ngôn ngữ, cách hiển thị khi sống ở nước cha/mẹ/nước thứ ba.
4. **Nickname ở nhà:** gợi ý tự động (mục 7), sửa được.
5. Xác nhận → ghi `CharacterName`, khóa `name_seed`, sinh callback: ông bà hai bên phản ứng theo lựa chọn họ/tên (vui, tủi, thỏa hiệp), không cộng/trừ điểm lớn (tối đa ±2 thân mật theo chuẩn điểm ít).

### 6.2. Con NPC và gia phả random

- Sinh tên bằng seed từ `family_id + birth_order + parents_id`; reload/revert/import không đổi tên.
- Mẫu lai và họ chọn theo trọng số mục 3.2/4.1 + nơi sống + văn hóa gia đình; gia phả ba thế hệ phải thấy được sự đa dạng (không phải mọi con lai đều họ kép).
- Tên NPC hiện nghĩa khi mở hồ sơ để người chơi hiểu, không hiện tooltip dài trên card.

### 6.3. Anh chị em

- Mặc định cùng `surname_source` và cùng thứ tự họ kép; mẫu tên gọi có thể khác nhau từng bé.
- Tùy chọn thỏa thuận "con đầu họ cha, con sau họ mẹ" (hoặc ngược lại) mở qua hội thoại vợ chồng/ông bà; khi bật, UI ghi rõ để không tưởng lỗi dữ liệu.
- Anh chị em cùng cha khác mẹ/cùng mẹ khác cha đặt tên theo cặp cha mẹ của từng bé, không ép cùng họ.

### 6.4. Đổi tên về sau

- **Thêm họ bên còn lại** khi trưởng thành (sự kiện bản sắc): Nguyễn Seo-yeon → Nguyễn-Kim Seo-yeon, qua thủ tục đổi tên, tốn thời gian/phí nhỏ, có callback gia đình.
- **Đổi tên khi nhập tịch / đi học nước ngoài:** thêm nickname xã hội trước; đổi pháp lý là lựa chọn riêng.
- **Kết hôn:** giữ họ khai sinh mặc định; chọn lấy họ bạn đời/họ kép/họ mới tùy nước và thỏa thuận; con sinh sau dùng họ đã chốt của gia đình.
- Mọi đổi tên ghi `name_history`; gia phả hiện tên hiện tại, hồ sơ xem được tên cũ; giấy tờ cũ vẫn tra được.

### 6.5. Con nuôi và cha mẹ kế

- Con nuôi: giữ tên khai sinh gốc, thêm họ gia đình nuôi thành họ kép, hoặc đổi hẳn — ba lựa chọn có hội thoại theo tuổi của bé; heritage/cờ không đổi theo tên.
- Cha mẹ kế không tự thêm họ vào tên con riêng; chỉ khi nhận nuôi hợp pháp hoặc bé trưởng thành tự chọn.

---

## 7. Nickname hai ngôn ngữ

### 7.1. Sinh nickname tự động

| Cách sinh | Ví dụ | Ngữ cảnh |
|---|---|---|
| Rút âm tiết cuối (VN) | Minh Tuấn → Tuấn, Tún | Ở nhà VN |
| Thêm hậu tố thân mật (KR) | Seo-yeon → Yeon-i, Ji-woo → Woo-ya | Ở nhà KR |
| Âm tiết cầu nối | Ha Linh → Ha, Linh, Hana | Cả hai nhà |
| Tên tiếng Anh gần âm | Tuấn → Tony, Linh → Lynn, Ji-woo → Woo/Jay, Seo-yeon → Sarah/Yeon | Trường/công ty nước ngoài |
| Tên đệm làm tên gọi | Emma Linh → Linh (ở VN), Emma (ở Mỹ) | Hai môi trường |
| Biệt danh gia đình | Bé Bin, Mochi, Gấu | Ở nhà, có thể theo tới lớn gây callback hài |

### 7.2. Quy tắc dùng

- Mỗi nickname gắn `language + context + độ tuổi`; NPC chọn đúng ngữ cảnh: bà ngoại Hàn gọi "Yeon-i", bạn học Mỹ gọi "Sarah", mẹ Việt gọi "bé Yeon".
- Nhân vật lớn lên có thể bỏ nickname trẻ con, giữ nickname bạn bè, hoặc ghét một nickname (sự kiện ranh giới: "đừng gọi con là Mochi nữa") — NPC tôn trọng sau khi được nhắc, callback nếu cố tình gọi lại.
- Người chơi sửa/thêm nickname bất cứ lúc nào ở hồ sơ; nickname không ảnh hưởng giấy tờ.
- Thái Lan và một số văn hóa nickname là tên gọi chính hằng ngày: `home_name` hiển thị thay tên gọi trong hội thoại, tên khai sinh chỉ hiện ở giấy tờ/gia phả.

---

## 8. Ví dụ chuẩn theo cặp quốc gia

| Cha × Mẹ | Họ cha | Họ mẹ | Họ kép | Nickname hai ngôn ngữ |
|---|---|---|---|---|
| 🇻🇳 Nguyễn Văn Hùng × 🇰🇷 Kim Ji-yeon | Nguyễn Ji-woo | Kim Minh Tuấn | Nguyễn-Kim Seo-yeon | Yeon-i ↔ bé Yeon ↔ Sarah |
| 🇰🇷 Park Min-jun × 🇻🇳 Trần Ngọc Mai | Park Ha Linh | Trần Min-jae | Park-Trần Ji-ho | Ji-ho ↔ Hổ ↔ Jay |
| 🇻🇳 Lê Quốc Bảo × 🇯🇵 Tanaka Yuki | Lê Hana Linh | Tanaka Minh | Lê-Tanaka Ren An | Ren ↔ An ↔ Ren-chan |
| 🇻🇳 Phạm Thu Hằng × 🇺🇸 James Smith | Smith Linh Marie | Phạm Emma Ngọc | Phạm-Smith Tuấn James | Tuấn ↔ Tony |
| 🇻🇳 Đỗ Văn Nam × 🇫🇷 Claire Dubois | Đỗ Linh Claire | Dubois Minh Anh | Đỗ-Dubois Anouk Linh | Linh ↔ Lina |
| 🇪🇸 García × 🇻🇳 Nguyễn | García Nguyễn Linh (hai họ ES) | — | García-Nguyễn Tuấn | Tuấn ↔ Juan (gần âm, tùy chọn) |
| 🇮🇸 Jón × 🇻🇳 Nguyễn | Linh Jónsdóttir (con gái) / Tuấn Jónsson (con trai) | Linh Nguyễn (nếu chọn họ mẹ) | Nguyễn Jónsdóttir | Linh ↔ Lína |
| 🇰🇷 Kim × 🇺🇸 Johnson | Kim Seo-yeon | Johnson Ji-woo | Kim-Johnson Emma Seo | Seo ↔ Emma |
| 🇨🇳 Wang × 🇻🇳 Trần | Vương Minh Tuấn (phiên âm Hán-Việt tùy chọn) / Wang Mingjun | Trần Wei Linh | Trần-Wang An Qi | An ↔ Anna |
| 🇹🇭 Chai × 🇻🇳 Nguyễn | Chai Linh (khai sinh) | Nguyễn Niran | Nguyễn-Chai Mali Linh | Mali (gọi hằng ngày) ↔ Linh |

Ghi chú ví dụ: mọi ví dụ chỉ là gợi ý mẫu; pool thật phải có đủ tên theo giới/trung tính, thời đại (tên thập niên 1990 khác 2020) và vùng.

---

## 9. Pool tên và kiểm tra chất lượng

### 9.1. Pool theo quốc gia

- Mỗi quốc gia/vùng có pool họ, tên đệm, tên gọi theo giới trình bày/trung tính, kèm nghĩa, phiên âm, độ phổ biến theo thập niên sinh.
- Nước chưa có pool riêng dùng pool vùng văn hóa gần nhất và ghi `naming_culture` theo vùng, không random tên của nước xa lạ.
- Họ của cha/mẹ luôn lấy từ chính cha/mẹ, không random họ mới cho con (trừ `new_family`).

### 9.2. Kiểm tra nghĩa và phát âm chéo

- Tên ghép/đệm lai phải qua danh sách chặn: nghĩa xấu, tiếng lóng xúc phạm, đọc lái thành từ tục ở một trong hai ngôn ngữ.
- Kiểm tra độ dài, ký tự đặc biệt, dấu thanh khi bỏ dấu có thành từ khác gây hiểu lầm lớn không (cảnh báo mềm, không chặn).
- Tên người nổi tiếng nguyên họ+tên: tránh trùng nguyên văn với nhân vật công chúng còn sống trong cùng nước.

### 9.3. Thời đại và di cư

- Tên gọi random theo thập niên sinh của bé, không dùng tên "hot" 2025 cho bé sinh 1970 trong gia phả tổ tiên.
- Gia đình di cư lâu năm có xu hướng tên trung tính/nước sở tại tăng dần qua thế hệ; gia đình giữ văn hóa mạnh thì ngược lại — thể hiện qua chỉ số văn hóa gia đình, không ép.

---

## 10. UI/UX

- **Màn hình khai sinh:** xem trước trực tiếp bốn ngữ cảnh (gia phả, giấy tờ, gọi ở nhà, hiển thị nước ngoài); cờ hai bên cạnh từng phần tên để thấy phần nào của cha/mẹ; nút gợi ý khác không giới hạn nhưng gợi ý khóa theo seed bé (tránh reroll vô hạn lấy tên "đẹp nhất" cho NPC — người chơi nhập tự do thì không khóa).
- **Card gia phả:** tên khai sinh + dual-flag; tên dài rút đệm; hover/chạm hiện nghĩa và nguồn gốc từng phần.
- **Hồ sơ nhân vật:** mục "Tên & cách gọi" gồm tên khai sinh, tên hiển thị, tên ở nhà, nickname theo ngữ cảnh, lịch sử đổi tên.
- **Tìm kiếm:** không dấu, phiên âm, nickname đều tìm ra người; kết quả hiện tên khai sinh để phân biệt trùng nickname.
- **Accessibility:** đọc màn hình đọc đúng thứ tự và phát âm gần đúng theo `romanized`; không chỉ dùng màu cờ để phân biệt nguồn gốc phần tên, có nhãn chữ "họ mẹ", "tên đệm quê ngoại".

---

## 11. Acceptance tests

| Mã | Kiểm tra |
|---|---|
| MIXNAME-01 | Cha VN + mẹ KR: bốn lựa chọn họ (cha/mẹ/họ kép gạch nối/họ kép cách khoảng) đều chọn được, xem trước đúng |
| MIXNAME-02 | Họ kép đảo thứ tự cha–mẹ được; bé sau giữ cùng thứ tự mặc định |
| MIXNAME-03 | Mẫu lai P1–P7 đều sinh được gợi ý hợp lệ cho cặp VN–KR, VN–JP, VN–US |
| MIXNAME-04 | Tên đệm lấy họ bên còn lại (P5) hiển thị đúng vai trò, không nhầm là họ chính khi sắp xếp |
| MIXNAME-05 | Thứ tự họ-trước (VN/KR) và tên-trước (US) hiển thị đúng; chuyển nơi sống chỉ đảo hiển thị, khai sinh không đổi |
| MIXNAME-06 | Cặp ES–VN sinh hai họ đúng thứ tự ES; cặp PT đúng thứ tự PT |
| MIXNAME-07 | Cặp IS–VN sinh patronymic đúng giới (son/dóttir) và tùy chọn họ mẹ hoạt động |
| MIXNAME-08 | Nickname hai ngôn ngữ sinh đúng ngữ cảnh; NPC hai bên gọi đúng nickname của mình |
| MIXNAME-09 | Nhân vật bỏ/ghét nickname trẻ con: NPC tôn trọng sau khi nhắc, callback khi cố tình gọi lại |
| MIXNAME-10 | Anh chị em ruột cùng họ mặc định; thỏa thuận chia họ hai bé hoạt động và có ghi chú UI |
| MIXNAME-11 | Anh chị em cùng cha khác mẹ đặt tên theo từng cặp cha mẹ, không ép cùng họ |
| MIXNAME-12 | Random NPC seeded: reload/revert/import không đổi tên; 100 gia phả con lai có đủ họ cha/họ mẹ/họ kép theo trọng số, không lệch 100% một kiểu |
| MIXNAME-13 | Không trùng tên đầy đủ anh chị em ruột; trùng tên ông bà cảnh báo mềm |
| MIXNAME-14 | Tên ghép qua danh sách chặn nghĩa xấu/phát âm lái ở cả hai ngôn ngữ |
| MIXNAME-15 | Dấu tiếng Việt/Hangul/Kanji giữ dạng gốc + phiên âm; tìm kiếm không dấu/phiên âm/nickname đều ra |
| MIXNAME-16 | Nước giới hạn họ kép: cảnh báo mềm, họ thứ hai chuyển thành đệm trên giấy tờ, tên gia đình giữ họ kép |
| MIXNAME-17 | Con nuôi ba lựa chọn tên hoạt động, heritage/cờ không đổi theo tên |
| MIXNAME-18 | Trưởng thành thêm họ bên còn lại qua thủ tục, `name_history` ghi đủ, giấy tờ cũ tra được |
| MIXNAME-19 | Kết hôn mặc định giữ họ khai sinh; lấy họ bạn đời/họ kép/họ mới là lựa chọn riêng |
| MIXNAME-20 | Tên theo thập niên sinh: tổ tiên 1970 không mang tên hot 2025 |
| MIXNAME-21 | Card gia phả mobile tên dài rút đệm gọn, không tràn, mở chi tiết đủ |
| MIXNAME-22 | GEDCOM export/import giữ nguyên `parts`, thứ tự gốc và nickname |
| MIXNAME-23 | Chọn họ/tên sinh callback ông bà hai bên, điểm thân mật thay đổi tối đa ±2 |
| MIXNAME-24 | Tên không ảnh hưởng quốc tịch/heritage/điểm số: đổi tên không đổi cờ, gene, avatar |
| MIXNAME-25 | Pool nước chưa có riêng dùng vùng gần nhất, không xuất hiện tên nước xa lạ |
| MIXNAME-26 | Người chơi nhập tên tự do bất kỳ (kể cả không lai) đều được, không bị ép mẫu lai |
| MIXNAME-27 | Sắp xếp danh sách đúng quy ước nước họ-trước/tên-trước |
| MIXNAME-28 | Hội thoại gọi tên đúng văn hóa nơi sống và quan hệ, không gọi họ như tên ở nước họ-trước |
| MIXNAME-29 | Save cũ chưa có `CharacterName`: migration suy ra từ tên hiện tại, không đổi tên nhân vật cũ |
| MIXNAME-30 | Hai tab/reload giữa màn hình khai sinh không sinh hai tên khác nhau cho cùng một bé |

---

## 12. Giới hạn và việc cần làm tiếp

- Pool tên đầy đủ cho 250 quốc gia là việc dữ liệu lớn: ưu tiên pool riêng cho các nước hay kết hôn với VN và nước người chơi chọn nhiều (KR, JP, CN, US, AU, FR, DE, TW, TH, SG…), còn lại dùng pool vùng.
- Luật tên thật từng nước thay đổi theo thời gian; game dùng mô phỏng đơn giản hóa và ghi chú rõ, không thay tư vấn pháp lý.
- Phát âm TTS hai ngôn ngữ cho tên lai phụ thuộc giọng đọc sẵn có; tối thiểu hiển thị phiên âm dễ đọc.
- Chưa gồm: tên tôn giáo rửa tội/thêm sức, tên pháp danh, tên nghệ danh/creator — các lớp này cộng thêm vào `nicknames` theo ngữ cảnh khi triển khai, không đổi tên khai sinh.
