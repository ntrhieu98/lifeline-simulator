# Một Đời — Gia phả đa quốc gia, avatar theo nguồn gốc và cờ lai

> Phạm vi: thiết kế triển khai cho gia phả nhiều thế hệ, kết hôn với người nước ngoài, con lai, heritage %, quốc tịch, nơi sinh, ngôn ngữ, văn hóa, avatar painted 2D và UI cây gia phả desktop/mobile.  
> Trạng thái: **đặc tả nghiệm thu**, không tự nhận đã tích hợp vào game. Không sửa artifact trong tài liệu này.

## 0. Chốt yêu cầu mới

1. Hình nhân vật trong gia phả phải **phù hợp quốc gia/vùng nguồn gốc của từng người**, không random mặt từ kho toàn cầu một cách vô ngữ cảnh.
2. Gia phả random có thể có ông bà/cha mẹ/anh chị em kết hôn với người nước ngoài theo bối cảnh sống, di cư, học tập, nghề nghiệp và thời đại.
3. Con lai hiển thị rõ **cờ của các nguồn gốc chính**, ví dụ `🇻🇳 Việt Nam + 🇰🇷 Hàn Quốc`, kèm heritage % khi mở chi tiết.
4. Phải tách riêng:
   - **Heritage/nguồn gốc gia đình**: tổ tiên đến từ đâu.
   - **Quốc tịch pháp lý**: giấy tờ công dân nước nào.
   - **Nơi sinh**: sinh ở thành phố/quốc gia nào.
   - **Nơi cư trú**: đang sống ở đâu.
   - **Ngôn ngữ/văn hóa gia đình**: thực tế được nuôi dạy và sử dụng.
   - **Avatar identity**: gương mặt painted đã khóa cho nhân vật.
5. Không suy diễn tính cách, trí tuệ, đạo đức, nghề nghiệp, mức hấp dẫn hay nguy cơ xấu từ quốc tịch/nguồn gốc. Quốc gia chỉ ảnh hưởng bối cảnh: ngôn ngữ, tên gọi, giấy tờ, lễ hội, ẩm thực, trang phục theo dịp, mạng lưới gia đình và cơ hội gặp gỡ.

---

## 1. Nguyên tắc bất biến

### 1.1. Một người, một identity ổn định

- Mỗi thành viên gia phả là nhân vật thật có `person_id`, `seed`, `gene_id`, `identity_id`, tuổi/ngày sinh, quan hệ, ký ức và lịch sống.
- Avatar không random lại khi mở cây, reload, đổi nơi sống, đổi quốc tịch, kết hôn, ly hôn hoặc chuyển nhân vật chính.
- Lớn lên chỉ đổi mốc tuổi của cùng identity/gene; không đổi thành người thuộc vùng khác.
- Chỉ dùng **530 identity painted hạng A** cho mặt chính/NPC/gia đình; chặn B/C, procedural, flat-vector và fashion SVG làm gương mặt chính.
- Background lung linh có thể đổi theo bối cảnh, nhưng không được che mặt hoặc làm sai nhận diện.

### 1.2. Quốc gia không đồng nghĩa khuôn mặt

- Một quốc gia có nhiều vùng, dân tộc, cộng đồng nhập cư và biến thiên ngoại hình. Không có “một khuôn mặt chuẩn” cho cả nước.
- Avatar được chọn theo **phân phối nguồn gốc + vùng + tuổi + giới trình bày + gene gia đình**, không theo quốc tịch pháp lý đơn độc.
- Ví dụ: người quốc tịch Việt Nam có thể có heritage Việt Nam, Hàn Quốc, Hoa, Khmer, Chăm, Pháp hoặc hỗn hợp; UI phải hiển thị đúng dữ liệu của người đó thay vì ép avatar “mẫu Việt Nam”.
- Người nhập tịch không đổi mặt. Người chuyển sang nước khác không đổi heritage.
- Trang phục/tóc/phụ kiện có thể thích nghi theo nơi sống, nghề, thu nhập, mùa và dịp; không biến mọi người cùng nước thành cùng một bộ đồ truyền thống.

### 1.3. Cờ là thông tin nguồn gốc/quốc tịch, không phải nhãn con người

- Cờ trên card gia phả mặc định thể hiện **heritage chính** để người chơi đọc nhanh dòng họ.
- Quốc tịch pháp lý hiển thị riêng trong hồ sơ/giấy tờ; nếu khác heritage, không ghi đè cờ heritage.
- Không dùng cờ để xếp hạng, cộng/trừ chỉ số bẩm sinh hoặc khóa nghề/quan hệ.
- Luôn kèm tên quốc gia bằng chữ, không chỉ dùng emoji cờ; emoji có thể không render giống nhau trên mọi hệ điều hành.

---

## 2. Mô hình dữ liệu

### 2.1. Hồ sơ quốc gia/nguồn gốc của một người

```ts
type CountryCode = string; // ISO 3166-1 alpha-2 khi có; lãnh thổ dùng mã nội bộ ổn định

interface HeritageShare {
  country_code: CountryCode;
  share: number;              // 0..1, tổng các share = 1
  source: "parent_a" | "parent_b" | "founder" | "adoption_unknown" | "migration_record";
  confidence: "known" | "family_record" | "estimated" | "unknown";
}

interface CitizenshipRecord {
  country_code: CountryCode;
  status: "citizen" | "permanent_resident" | "temporary_resident" | "stateless" | "unknown";
  acquired_at?: string;       // ngày game
  acquired_by: "birth" | "descent" | "naturalization" | "marriage" | "investment" | "other";
  lost_at?: string;
  document_ids: string[];
}

interface PersonOriginProfile {
  person_id: string;

  heritage: HeritageShare[];  // nguồn gốc tổ tiên, không tự đổi khi nhập tịch/di cư
  citizenships: CitizenshipRecord[];

  birth_place: {
    country_code: CountryCode;
    admin1_code?: string;
    city_id?: string;         // GeoNames ID nếu có
    display_name: string;
  } | null;

  residence_history: Array<{
    country_code: CountryCode;
    city_id?: string;
    from: string;
    to?: string;
    reason: "birth" | "family" | "study" | "work" | "marriage" | "refuge" | "retirement" | "other";
  }>;

  languages: Array<{
    language_code: string;    // BCP 47, ví dụ vi, ko, en, zh-Hans
    proficiency: 0 | 1 | 2 | 3 | 4 | 5;
    source: "home" | "school" | "work" | "partner" | "migration" | "self_study";
    is_home_language: boolean;
  }>;

  cultural_affiliations: Array<{
    country_code?: CountryCode;
    region_code?: string;
    strength: number;         // 0..1, thay đổi theo đời sống thật
    practices: string[];      // lễ hội, ẩm thực, tôn giáo/tín ngưỡng nếu nhân vật tự nhận, phong tục gia đình
    self_identified: boolean;
  }>;

  avatar: {
    identity_id: string;      // chỉ allowlist painted A
    seed: string;
    gene_id: string;
    origin_region: OriginRegion;
    country_preset?: string;
    age_band: string;
    locked_at: string;
  };
}
```

### 2.2. Mười vùng avatar hiện có

Kho picker hiện có 530 identity painted A, chia 10 `origin_region`:

| Mã vùng | Nhãn UI tiếng Việt |
|---|---|
| `southeast_asia` | Đông Nam Á |
| `east_asia` | Đông Á |
| `south_asia` | Nam Á |
| `central_asia` | Trung Á |
| `middle_east` | Trung Đông |
| `europe` | Châu Âu |
| `africa` | Châu Phi |
| `north_america` | Bắc Mỹ |
| `latin_america` | Mỹ Latinh |
| `oceania` | Châu Đại Dương |

Kho cũng có `country_preset` cho một tập quốc gia, ví dụ Việt Nam, Hàn Quốc, Nhật Bản, Thái Lan, Malaysia, Philippines, Indonesia, Trung Quốc, Ấn Độ, Pháp, Đức, Hoa Kỳ, Mexico, Brazil, Ai Cập, Kenya, Úc, New Zealand. Đây là **preset hỗ trợ chọn avatar**, không phải danh sách đầy đủ 250 quốc gia/lãnh thổ.

Quy tắc fallback:

1. Nếu có identity painted A đúng `country_preset`, tuổi và giới trình bày: ưu tiên nhóm đó.
2. Nếu không có preset quốc gia: chọn từ `origin_region` phù hợp.
3. Nếu quốc gia đa vùng/đa cộng đồng: dùng phân phối vùng của quốc gia + heritage cụ thể của nhân vật.
4. Nếu con lai hai vùng: chọn identity từ vùng của heritage lớn hơn hoặc identity trung gian đã QC; khóa gene để các mốc tuổi nhất quán.
5. Không lấy avatar vùng xa chỉ vì kho còn nhiều mẫu; thiếu mẫu phải ghi nhận coverage gap để bổ sung asset, không lấp bằng mặt sai nguồn gốc.

### 2.3. Bảng ánh xạ quốc gia → vùng avatar

Mỗi quốc gia/lãnh thổ trong dữ liệu địa lý cần thêm:

```ts
interface CountryAvatarProfile {
  country_code: CountryCode;
  primary_origin_regions: Array<{
    region: OriginRegion;
    weight: number;           // phân phối chọn avatar cho founder không có heritage chi tiết
  }>;
  country_preset?: string;
  common_languages: string[];
  name_pools: string[];
  flag_asset_id: string;
  dual_citizenship_policy: "allowed" | "restricted" | "not_allowed" | "unknown";
  citizenship_by_birth: "jus_soli" | "jus_sanguinis" | "mixed" | "unknown";
}
```

- `weight` chỉ dùng khi sinh founder/nhân vật chưa có cha mẹ trong dữ liệu. Khi đã có cha mẹ, heritage của con suy ra từ cha mẹ, không random lại theo nước cư trú.
- Quốc gia đa sắc tộc phải có nhiều vùng với trọng số; không gán 100% một vùng nếu dữ liệu thực tế đa dạng.
- Lãnh thổ không có cờ/emoji riêng dùng cờ asset nội bộ hoặc huy hiệu vùng + tên chữ; không mượn cờ nước khác gây hiểu nhầm.

---

## 3. Tính heritage % cho con lai

### 3.1. Công thức chuẩn

Heritage của con là trung bình heritage của hai cha/mẹ sinh học, chuẩn hóa tổng 100%:

```text
heritage_child[country] =
  (heritage_parent_a[country] + heritage_parent_b[country]) / 2
```

Ví dụ:

- Cha Việt Nam 100%, mẹ Hàn Quốc 100% → con **Việt Nam 50% + Hàn Quốc 50%**.
- Cha Việt Nam 50% + Hàn Quốc 50%, mẹ Việt Nam 100% → con **Việt Nam 75% + Hàn Quốc 25%**.
- Cha Việt Nam 50% + Pháp 50%, mẹ Hàn Quốc 50% + Nhật Bản 50% → con **25% mỗi nước**.
- Ông bà khác nước nhưng cha mẹ đã là con lai: tiếp tục truyền theo công thức, không reset về nước nơi sinh.

### 3.2. Làm tròn và hiển thị

- Lưu số thập phân đầy đủ trong save; UI làm tròn 1 chữ số thập phân hoặc số nguyên tùy ngữ cảnh.
- Sau làm tròn phải điều chỉnh phần dư để tổng hiển thị bằng 100%.
- Card nhỏ chỉ hiện tối đa 2 cờ chính. Nếu có từ 3 nguồn gốc đáng kể, hiện `🇻🇳 🇰🇷 +2` và tooltip/danh sách đầy đủ.
- Ngưỡng hiện trên card: heritage từ **12,5%** trở lên. Nguồn gốc nhỏ hơn vẫn giữ trong hồ sơ chi tiết.
- Không gọi người có heritage 50/50 là “nửa người”; dùng nhãn trung tính: **“Nguồn gốc: Việt Nam 50% · Hàn Quốc 50%”**.
- Thuật ngữ “con lai” chỉ dùng khi người chơi/nhân vật tự mô tả hoặc trong nhãn hệ thống ngắn; hồ sơ chính ưu tiên “đa nguồn gốc”.

### 3.3. Nhận nuôi, cha mẹ kế, hiến tặng sinh học

- Heritage sinh học, cha mẹ pháp lý và người nuôi dưỡng là ba quan hệ khác nhau.
- Con nuôi giữ heritage đã biết của mình; gia phả hiển thị đường nối “con nuôi” và cờ nguồn gốc riêng, không tự đổi thành cờ của cha mẹ nuôi.
- Cha/mẹ kế không truyền heritage cho con riêng.
- Nếu không biết một phía sinh học, ghi `unknown` thay vì bịa quốc gia; UI hiện cờ đã biết + dấu `?` có giải thích.
- Sự kiện khám phá nguồn gốc sau này có thể cập nhật `confidence`, nhưng không đổi avatar đã khóa.

---

## 4. Quốc tịch, nơi sinh và giấy tờ

### 4.1. Tách bốn khái niệm trên UI

Hồ sơ nhân vật phải có bốn dòng riêng:

```text
Nguồn gốc: 🇻🇳 Việt Nam 50% · 🇰🇷 Hàn Quốc 50%
Quốc tịch: Việt Nam
Nơi sinh: TP. Hồ Chí Minh, Việt Nam
Đang sống: Seoul, Hàn Quốc
Ngôn ngữ nhà: Tiếng Việt · Tiếng Hàn
```

Không gộp thành một nhãn mơ hồ như “Người Hàn” khi nhân vật chỉ đang sống ở Hàn Quốc hoặc chỉ có một phần heritage Hàn Quốc.

### 4.2. Sinh con ở nước khác

Khi sinh con, hệ thống xét đồng thời:

1. Heritage từ cha mẹ sinh học.
2. Nơi sinh thực tế.
3. Quốc tịch của cha mẹ pháp lý.
4. Luật mô phỏng của nước nơi sinh và nước của cha mẹ.
5. Đăng ký khai sinh/lãnh sự mà người chơi thực hiện.

Kết quả có thể là:

- Một quốc tịch.
- Hai quốc tịch nếu luật mô phỏng cho phép.
- Quốc tịch chờ đăng ký.
- Cư trú theo cha mẹ nhưng chưa phải công dân.
- Trường hợp hiếm: nguy cơ không quốc tịch, tạo storylet giấy tờ có đường giải quyết, không khóa game.

Ví dụ Việt Nam + Hàn Quốc:

- Con có heritage Việt Nam 50% + Hàn Quốc 50% bất kể sinh ở đâu.
- Nếu sinh tại Việt Nam, hồ sơ ghi nơi sinh Việt Nam; quốc tịch/giấy tờ theo đăng ký và luật mô phỏng.
- Nếu sinh tại Hàn Quốc, nơi sinh là Hàn Quốc; không vì vậy mà heritage thành Hàn Quốc 100%.
- Cờ card vẫn là `🇻🇳 + 🇰🇷`; quốc tịch hiện riêng trong hồ sơ.

### 4.3. Kết hôn không tự đổi quốc tịch/heritage

- Kết hôn với người nước ngoài không đổi heritage, mặt hoặc ngôn ngữ mẹ đẻ của hai người.
- Bạn đời có thể đủ điều kiện cư trú/nhập tịch sau thời gian, thủ tục, ngôn ngữ và điều kiện mô phỏng.
- Đổi họ, thêm họ, giữ họ cũ là lựa chọn/luật nơi đăng ký; không mặc định xóa bản sắc gia đình.
- Ly hôn không xóa heritage của con và không xóa lịch sử hôn nhân khỏi gia phả.

---

## 5. Random gia phả và kết hôn người nước ngoài

### 5.1. Sinh gia phả ban đầu theo bối cảnh

Khi tạo nhân vật, hệ thống sinh tối thiểu ông bà, cha mẹ, anh chị em nếu phù hợp tuổi/gia cảnh. Mỗi founder được sinh theo chuỗi:

```text
thời đại → nơi sống → heritage → ngôn ngữ → học vấn/nghề → gặp bạn đời → hôn nhân → con cái → di cư
```

Không sinh mỗi người một quốc gia ngẫu nhiên độc lập. Quan hệ quốc tế phải có nguyên nhân đời sống:

- Sống ở thành phố cảng, thủ đô, khu du lịch, biên giới hoặc cộng đồng nhập cư.
- Du học, làm việc nước ngoài, công ty đa quốc gia, quân đội/ngoại giao, thể thao, nghệ thuật, hàng không, hàng hải.
- Gặp qua app/quan hệ online rồi chuyển nơi sống.
- Gia đình đã di cư ở thế hệ trước.
- Chiến tranh, tị nạn, lao động xuất khẩu hoặc đoàn tụ gia đình, trình bày tôn trọng và có hệ quả thực tế.

### 5.2. Xác suất bạn đời khác quốc gia

Xác suất nền theo bối cảnh, không cố định toàn cầu:

| Bối cảnh | Gợi ý xác suất bạn đời khác heritage chính |
|---|---:|
| Làng/xã nhỏ, ít di cư, thời kỳ trước 1980 | 1–4% |
| Thị trấn/đô thị nội địa hiện đại | 4–10% |
| Thủ đô/thành phố lớn | 10–20% |
| Thành phố cảng/du lịch/biên giới | 15–30% |
| Du học/công ty quốc tế/sân bay/sự kiện quốc tế | 25–50% |
| Đang sống ở nước ngoài | 35–65% |

Các số trên là **tham số cân bằng game**, không tuyên bố thống kê thật. Điều chỉnh theo:

- Năm sinh/thời đại của thế hệ.
- Nơi sống và lịch sử di cư.
- Nghề/học vấn/ngôn ngữ.
- Mạng lưới bạn bè/gia đình.
- Sở thích hẹn hò của NPC, không gán sở thích theo quốc tịch.
- Luật hôn nhân và khả năng cư trú trong mô phỏng.

### 5.3. Chọn quốc gia của bạn đời nước ngoài

Không random đều 250 nước. Dùng trọng số theo:

1. Nước láng giềng và tuyến di cư phổ biến từ nơi sống.
2. Cộng đồng nhập cư tại thành phố.
3. Nước của trường/công ty/sự kiện nơi gặp.
4. Ngôn ngữ chung.
5. Khoảng cách địa lý và khả năng đi lại theo thời đại.
6. Quan hệ gia đình/bạn bè đã có.

Ví dụ nhân vật sống tại Việt Nam:

- Bạn đời nước ngoài thường đến từ Hàn Quốc, Nhật Bản, Trung Quốc, Đài Loan, Thái Lan, Philippines, Hoa Kỳ, Úc, Pháp hoặc nước liên quan đến nghề/nơi gặp.
- Vẫn có thể gặp người từ nước xa nếu bối cảnh là sân bay, du lịch, app quốc tế, thể thao hoặc công việc đặc thù.
- Không khóa cứng danh sách trên; đây là phân phối trọng số, không phải giới hạn lựa chọn của người chơi.

### 5.4. Gia phả random phải có câu chuyện

Mỗi hôn nhân quốc tế trong gia phả nền cần ít nhất một mẩu ký ức:

- Gặp nhau ở đâu, năm nào.
- Ngôn ngữ giao tiếp ban đầu.
- Ai chuyển đến sống cùng ai.
- Gia đình hai bên phản ứng ra sao.
- Lễ cưới/phong tục nào được giữ.
- Tên con, ngôn ngữ ở nhà và nơi sinh của con.

Ví dụ:

> Ông nội người Việt gặp bà nội người Hàn khi làm việc tại Busan năm 1988. Bà chuyển về TP. Hồ Chí Minh năm 1991; ở nhà nói tiếng Việt và tiếng Hàn. Cha có nguồn gốc Việt Nam 50% · Hàn Quốc 50%.

Câu chuyện này phải nối vào storylet/callback: thăm họ hàng ở Hàn Quốc, học tiếng Hàn, lễ Tết/Chuseok, giấy tờ hai nước, thừa kế nhà ở hai nơi.

---

## 6. Avatar theo quốc gia/vùng và con lai

### 6.1. Thứ tự chọn avatar

Khi sinh nhân vật mới:

1. Xác định tuổi, giới trình bày, heritage và gene cha mẹ.
2. Lọc identity painted A theo tuổi/giới.
3. Ưu tiên `country_preset` của heritage lớn nhất nếu có.
4. Nếu heritage cân bằng hai nước, xét preset của cả hai nước và vùng của cả hai.
5. Dùng gene cha mẹ để chọn identity có nét tương đồng tổng thể, tránh anh chị em ruột trông như không liên quan.
6. Kiểm tra không trùng identity với thành viên gia đình gần, trừ song sinh cố ý dùng gene gần nhưng vẫn khác identity/seed.
7. Khóa `identity_id + seed + gene_id` vào save.

### 6.2. Anh chị em và họ hàng

- Anh chị em ruột dùng cùng phân phối heritage và gene gia đình; có biến thiên cá nhân.
- Anh chị em cùng cha khác mẹ/cùng mẹ khác cha tính heritage theo từng cặp cha mẹ sinh học.
- Họ hàng xa có thể khác vùng nếu hôn nhân quốc tế xảy ra ở nhánh khác.
- Cha mẹ và con không dùng cùng một identity; con không phải bản sao thu nhỏ của cha/mẹ.
- Sơ sinh dùng avatar em bé đúng tuổi; cờ heritage vẫn hiện trên card gia phả của bé.

### 6.3. Trang phục và dấu hiệu văn hóa

- Trang phục thường ngày theo nơi sống, khí hậu, nghề, thu nhập, tuổi và gu cá nhân.
- Trang phục truyền thống chỉ xuất hiện trong lễ hội, cưới hỏi, ảnh gia đình, biểu diễn hoặc khi nhân vật chọn mặc; không mặc thường trực chỉ để báo quốc tịch.
- Background card có thể dùng họa tiết/lễ hội của một hoặc hai nguồn gốc, nhưng phải hài hòa và không che mặt.
- Con lai có thể có background hai lớp họa tiết hoặc khung chia đôi nhẹ; tránh ghép cờ thành hình nền lòe loẹt sau mặt.

### 6.4. Coverage asset cần bổ sung

Kho 530 identity hiện đủ làm nền, nhưng chưa đồng đều cho mọi quốc gia. Cần dashboard coverage:

- Theo 10 vùng, giới trình bày và dải tuổi.
- Theo `country_preset`.
- Số identity còn dùng được sau khi loại trùng trong một gia phả lớn.
- Vùng/tuổi thiếu mẫu, đặc biệt sơ sinh, trẻ em, cao tuổi và các nước ít preset.

Ưu tiên bổ sung identity painted A cho vùng/tuổi thiếu trước khi thêm tính năng chọn mặt theo từng nước nhỏ. Không dùng ảnh B/C/procedural để lấp coverage.

---

## 7. Ngôn ngữ và văn hóa gia đình

### 7.1. Ngôn ngữ

- Trẻ học ngôn ngữ từ người chăm sóc, nơi sống, trường học và cộng đồng.
- Con của cha mẹ Việt Nam + Hàn Quốc sống tại Việt Nam có thể mạnh tiếng Việt, biết tiếng Hàn ở mức gia đình; nếu sống tại Hàn Quốc thì phân phối ngược lại.
- Không tự động thông thạo ngôn ngữ tổ tiên nếu không được dạy/sử dụng.
- NPC bạn đời nước ngoài có ngôn ngữ mẹ đẻ và mức ngôn ngữ nơi sống; giao tiếp ban đầu có thể cần phiên dịch, học ngôn ngữ hoặc chọn cách diễn đạt đơn giản.
- Tên gọi có thể có tên chính, tên ở nhà, tên theo phía cha/mẹ và cách phiên âm; UI cho chọn tên hiển thị.

### 7.2. Văn hóa là thực hành, không phải chỉ số bẩm sinh

`cultural_affiliations.strength` thay đổi theo:

- Nơi lớn lên và thời gian sống.
- Ngôn ngữ ở nhà.
- Lễ hội/ẩm thực/phong tục gia đình thực hành.
- Trường học, bạn bè, bạn đời và cộng đồng.
- Chuyến thăm quê/họ hàng.
- Lựa chọn tự nhận của nhân vật khi trưởng thành.

Gameplay phát sinh:

- Hai lịch lễ Tết/lễ hội trong gia đình.
- Thăm họ hàng nước ngoài, visa/hộ chiếu, quà quê.
- Học ngôn ngữ để gần ông bà/bạn đời.
- Khác biệt kỳ vọng cưới hỏi, chăm cha mẹ già, đặt tên con, ăn uống, tang lễ.
- Con lai tự chọn cách giới thiệu bản thân trong storylet; không có đáp án “đúng” duy nhất.

---

## 8. UI cây gia phả

### 8.1. Card thành viên

Card desktop chuẩn:

```text
┌──────────────────────────────┐
│ [Avatar painted]  Tên        │
│                   34 tuổi    │
│                   🇻🇳 + 🇰🇷    │
│ VN 50% · KR 50% · Sống: Seoul│
│ Con của A + B · Đã kết hôn   │
└──────────────────────────────┘
```

Card nhỏ/mobile:

```text
[Avatar] Tên        🇻🇳🇰🇷
         34 · Seoul
```

Quy tắc:

- Avatar là phần nổi bật nhất; cờ nhỏ ở góc hoặc cạnh tên, không che mặt.
- Tối đa 2 cờ trên card; nguồn gốc thứ ba trở đi hiện `+n`.
- Heritage % hiện ở card desktop hoặc khi nhấn/giữ/hover; mobile hiện trong sheet chi tiết.
- Quốc tịch khác heritage dùng biểu tượng giấy tờ riêng, ví dụ `🪪 Quốc tịch: Việt Nam`, không thêm cờ thứ ba gây nhầm.
- Người đã mất có năm sinh–mất và trạng thái tưởng nhớ; không làm avatar xám đến mức mất nhận diện.
- Nhân vật chính có viền/nhãn “Bạn”; bạn đời, cha mẹ, con cái có nhãn quan hệ rõ.

### 8.2. Dual flag và multi-flag

- Hai cờ đặt cạnh nhau với dấu `+` hoặc đường chia chéo nhẹ trong một huy hiệu.
- Không chồng cờ lên nhau làm mất chi tiết.
- Thứ tự cờ: heritage lớn hơn trước; nếu bằng nhau, thứ tự theo phía cha/mẹ đã ghi trong hồ sơ hoặc bảng chữ cái mã nước để ổn định.
- Tooltip/nhấn vào huy hiệu mở:
  - Danh sách heritage đầy đủ và %.
  - Quốc tịch pháp lý.
  - Nơi sinh/nơi sống.
  - Ngôn ngữ nhà.
  - Giải thích ngắn: “Cờ thể hiện nguồn gốc gia đình, không nhất thiết là quốc tịch.”
- Cờ phải có asset SVG/PNG nội bộ sắc nét; emoji chỉ là fallback.

### 8.3. Bố cục cây

Desktop:

- Cây dọc theo thế hệ: ông bà → cha mẹ → nhân vật/anh chị em → con cháu.
- Bạn đời đặt cạnh nhau, đường nối hôn nhân có năm cưới và biểu tượng nhẫn nếu còn hôn nhân.
- Đường nối con cái đi từ cặp cha mẹ; con nuôi/con riêng/cha mẹ kế dùng kiểu đường và nhãn khác nhau.
- Zoom/pan, thu gọn nhánh, tìm người, lọc theo thế hệ/quốc gia/còn sống/nhánh cha/nhánh mẹ.
- Mini-map hoặc nút “Về nhân vật chính” cho gia phả lớn.
- Panel phải mở hồ sơ người được chọn mà không mất vị trí cây.

Mobile:

- Mặc định xem theo thế hệ dạng danh sách/cây thu gọn, không ép toàn bộ cây lớn vào một màn hình.
- Vuốt ngang có kiểm soát trong canvas cây; không tràn ngang toàn trang.
- Chạm card mở bottom sheet chi tiết; nút quay lại giữ đúng nhánh/vị trí cuộn.
- Bộ lọc quốc gia/cờ dạng chip cuộn ngang.

### 8.4. Bộ lọc và thống kê gia đình

- Lọc: quốc gia heritage, quốc tịch, nơi sinh, nơi sống, ngôn ngữ, thế hệ, còn sống/đã mất, nhánh nội/ngoại.
- Thống kê nhẹ: số thế hệ, số quốc gia trong gia phả, số hôn nhân quốc tế, ngôn ngữ trong nhà, họ hàng ở nước ngoài.
- Không xếp hạng “độ thuần” hay thưởng cho gia phả một quốc gia. Thống kê chỉ để kể chuyện và điều hướng.

### 8.5. Accessibility

- Cờ luôn có `aria-label` dạng “Nguồn gốc Việt Nam 50 phần trăm, Hàn Quốc 50 phần trăm”.
- Không truyền đạt quan hệ chỉ bằng màu đường nối; có nhãn/legend.
- Chữ tối thiểu dễ đọc trên mobile; heritage % không nhỏ hơn meta text chuẩn.
- Focus bàn phím đi theo card; Esc đóng panel; zoom có nút +/- ngoài thao tác pinch.

---

## 9. Gameplay phát sinh

### 9.1. Gặp gỡ và hôn nhân quốc tế của người chơi

- Pool NPC theo nơi sống/bối cảnh như đặc tả quan hệ hiện có; ở Việt Nam chủ yếu gặp người đang sống tại Việt Nam, tỷ lệ người nước ngoài tăng ở sân bay, du lịch, trường/công ty quốc tế.
- Hồ sơ NPC hiện cờ heritage, quốc tịch, nơi sinh, nơi sống và ngôn ngữ riêng.
- Rào cản ngôn ngữ là gameplay đối thoại/học tập, không phải khóa cứng quan hệ.
- Trước cưới có chuỗi giấy tờ, nơi đăng ký, cư trú, họ tên, tài sản, gia đình hai bên và kế hoạch sống ở nước nào.
- Sau cưới có storylet thích nghi, thăm nhà bạn đời, học ngôn ngữ, lễ hội hai phía và quyết định quốc tịch/cư trú.

### 9.2. Con lai và thế hệ sau

- Khai sinh ghi heritage, nơi sinh, quốc tịch mô phỏng và ngôn ngữ dự kiến ở nhà.
- Trẻ có thể học hai ngôn ngữ, thăm họ hàng hai nước, chọn tên gọi và tự nhận văn hóa khi lớn.
- Trường học/bạn bè có thể tạo storylet về khác biệt tên gọi, ẩm thực, ngoại hình hoặc ngôn ngữ; xử lý tôn trọng, có lựa chọn phản ứng và hỗ trợ từ gia đình.
- Khi con trưởng thành và kết hôn, heritage tiếp tục truyền theo công thức; gia phả có thể thành đa quốc gia qua nhiều thế hệ.

### 9.3. Di cư và họ hàng xa

- Họ hàng ở nước ngoài là NPC thật, có lịch sống và liên lạc qua điện thoại/mạng xã hội.
- Chuyển nước không xóa nhánh gia phả; card cập nhật nơi sống, cờ heritage giữ nguyên.
- Thừa kế/tài sản ở nước khác tạo thủ tục, thuế/phí mô phỏng, đi lại và tranh chấp gia đình nếu có.
- Tua thời gian dài phải tóm tắt sinh nở, cưới hỏi, di cư, nhập tịch và mất mát của họ hàng quan trọng.

---

## 10. Save, migration và chống reroll

- Save lưu `heritage`, `citizenships`, `birth_place`, `residence_history`, `languages`, `cultural_affiliations`, `identity_id`, `seed`, `gene_id`.
- Save cũ thiếu dữ liệu:
  1. Suy ra heritage từ cha mẹ nếu có.
  2. Nếu không có cha mẹ, dùng quốc gia quê quán/nơi sinh đã lưu làm heritage founder.
  3. Nếu chỉ có nơi sống, ghi `confidence: estimated`, không khẳng định chắc chắn.
  4. Giữ nguyên avatar cũ nếu thuộc allowlist A; chỉ map lại khi avatar cũ thuộc B/C/procedural và phải chọn vùng gần nhất.
- Reload/revert không reroll quốc gia bạn đời, heritage con, avatar hoặc cờ.
- Export/import gia phả giữ ID, quan hệ, cờ, heritage và identity; import pack không được ghi đè identity của người đã có.
- GEDCOM export ghi nơi sinh, quốc tịch/ghi chú heritage và quan hệ nuôi dưỡng trong giới hạn định dạng; không làm mất dữ liệu gốc trong save game.

---

## 11. Ví dụ chuẩn Việt Nam + Hàn Quốc

### 11.1. Gia phả ba thế hệ

```text
Ông nội 🇻🇳 Việt Nam 100%  +  Bà nội 🇰🇷 Hàn Quốc 100%
                    │
        Cha 🇻🇳50% + 🇰🇷50%  +  Mẹ 🇻🇳 Việt Nam 100%
                    │
        Nhân vật chính 🇻🇳75% + 🇰🇷25%
```

- Card cha hiện `🇻🇳 + 🇰🇷`, chi tiết `Việt Nam 50% · Hàn Quốc 50%`.
- Card nhân vật chính hiện `🇻🇳 + 🇰🇷`, chi tiết `Việt Nam 75% · Hàn Quốc 25%`.
- Nếu nhân vật sinh và sống tại Việt Nam, quốc tịch/nơi sinh/nơi sống hiện riêng; không đổi heritage thành Việt Nam 100%.
- Avatar cha chọn từ preset Việt Nam/Hàn Quốc hoặc vùng Đông Nam Á/Đông Á theo gene; avatar nhân vật chính ưu tiên Việt Nam/Đông Nam Á nhưng giữ nét gene gia đình.

### 11.2. Kết hôn trực tiếp Việt Nam + Hàn Quốc

```text
Bạn đời A 🇻🇳 Việt Nam 100% + Bạn đời B 🇰🇷 Hàn Quốc 100%
                         │
              Con 🇻🇳50% + 🇰🇷50%
```

- Con sinh tại Seoul: nơi sinh Hàn Quốc, heritage vẫn 50/50.
- Con sinh tại Hà Nội: nơi sinh Việt Nam, heritage vẫn 50/50.
- Quốc tịch của con theo đăng ký/luật mô phỏng, hiển thị riêng khỏi dual flag.

---

## 12. Thứ tự triển khai đề xuất

### Đợt 1 — Dữ liệu và hiển thị đúng

- Thêm `PersonOriginProfile`, bảng `CountryAvatarProfile`, tính heritage từ cha mẹ.
- Card gia phả có dual flag, heritage %, quốc tịch/nơi sinh/nơi sống/ngôn ngữ tách riêng.
- Migration save cũ và khóa avatar identity.

### Đợt 2 — Random gia phả có bối cảnh

- Sinh founder/hôn nhân quốc tế theo nơi sống, thời đại, nghề/học vấn/di cư.
- Ký ức gặp gỡ, ngôn ngữ nhà, họ hàng nước ngoài và callback.
- Bộ lọc cây theo quốc gia/ngôn ngữ/thế hệ.

### Đợt 3 — Gameplay đa quốc gia

- Giấy tờ cư trú/nhập tịch, khai sinh con lai, học ngôn ngữ, thăm họ hàng, lễ hội hai phía.
- Thừa kế/tài sản xuyên quốc gia và tóm tắt tua thời gian.
- Bổ sung identity painted A cho vùng/tuổi thiếu coverage.

---

## 13. Acceptance tests

### Dữ liệu và heritage

- **FAMFLAG-01:** Cha Việt Nam 100% + mẹ Hàn Quốc 100% sinh con có heritage Việt Nam 50% + Hàn Quốc 50%.
- **FAMFLAG-02:** Cha Việt Nam/Hàn Quốc 50/50 + mẹ Việt Nam 100% sinh con Việt Nam 75% + Hàn Quốc 25%.
- **FAMFLAG-03:** Tổng heritage lưu trữ luôn bằng 100% sau chuẩn hóa; tổng hiển thị sau làm tròn cũng bằng 100%.
- **FAMFLAG-04:** Con sinh ở nước thứ ba không bị đổi heritage thành nước nơi sinh.
- **FAMFLAG-05:** Nhập tịch/chuyển nơi sống không đổi heritage và avatar.
- **FAMFLAG-06:** Con nuôi giữ heritage riêng; cha mẹ kế không truyền heritage cho con riêng.
- **FAMFLAG-07:** Thiếu dữ liệu một phía sinh học hiển thị `unknown`, không bịa cờ.
- **FAMFLAG-08:** Reload/revert/import không reroll heritage, quốc gia bạn đời hoặc identity.

### Avatar theo quốc gia/vùng

- **FAMFLAG-09:** Founder Việt Nam ưu tiên preset Việt Nam/Đông Nam Á; founder Hàn Quốc ưu tiên preset Hàn Quốc/Đông Á.
- **FAMFLAG-10:** Quốc gia chưa có preset dùng đúng `origin_region`, không random mặt vùng xa.
- **FAMFLAG-11:** Con lai hai vùng chọn avatar theo heritage/gene và khóa identity qua mọi mốc tuổi.
- **FAMFLAG-12:** Anh chị em ruột có gene/heritage nhất quán nhưng không trùng identity.
- **FAMFLAG-13:** Chỉ identity painted A xuất hiện trên card gia phả; B/C/procedural/flat bị chặn.
- **FAMFLAG-14:** Sơ sinh/con lai dùng avatar em bé đúng tuổi, vẫn hiện dual flag.
- **FAMFLAG-15:** Đổi quốc tịch/nơi sống chỉ có thể đổi trang phục/bối cảnh, không đổi mặt.

### Random gia phả/hôn nhân quốc tế

- **FAMFLAG-16:** Gia phả ở làng nhỏ ít di cư có tỷ lệ hôn nhân quốc tế thấp hơn gia phả ở thành phố cảng/du học.
- **FAMFLAG-17:** Bạn đời nước ngoài được chọn theo tuyến di cư/bối cảnh gặp, không random đều 250 nước.
- **FAMFLAG-18:** Mỗi hôn nhân quốc tế nền có ký ức nơi gặp, ngôn ngữ, di cư hoặc lý do đời sống.
- **FAMFLAG-19:** NPC nước ngoài có heritage, quốc tịch, nơi sinh, nơi sống và ngôn ngữ tách riêng.
- **FAMFLAG-20:** Kết hôn không tự đổi heritage/quốc tịch của hai bạn đời.

### Quốc tịch, nơi sinh, ngôn ngữ, văn hóa

- **FAMFLAG-21:** Hồ sơ hiện riêng heritage, quốc tịch, nơi sinh, nơi sống và ngôn ngữ nhà.
- **FAMFLAG-22:** Con Việt Nam + Hàn Quốc sinh tại Seoul ghi nơi sinh Hàn Quốc nhưng heritage vẫn 50/50.
- **FAMFLAG-23:** Con Việt Nam + Hàn Quốc sinh tại Hà Nội ghi nơi sinh Việt Nam nhưng heritage vẫn 50/50.
- **FAMFLAG-24:** Trẻ không tự thông thạo ngôn ngữ tổ tiên nếu không có nguồn học/sử dụng.
- **FAMFLAG-25:** Văn hóa thay đổi theo đời sống/lựa chọn, không cộng chỉ số bẩm sinh theo quốc gia.

### UI cây gia phả

- **FAMFLAG-26:** Card con lai hiện hai cờ + tên/% trong chi tiết, cờ không che mặt.
- **FAMFLAG-27:** Heritage từ ba nước trở lên hiện hai cờ chính + `+n`, mở ra danh sách đầy đủ.
- **FAMFLAG-28:** Quốc tịch khác heritage hiện bằng nhãn giấy tờ riêng, không gây nhầm thành heritage.
- **FAMFLAG-29:** Desktop zoom/pan/thu gọn nhánh/tìm người/lọc quốc gia hoạt động, panel chi tiết không làm mất vị trí cây.
- **FAMFLAG-30:** Mobile xem cây theo thế hệ, chạm card mở bottom sheet, không tràn ngang toàn trang.
- **FAMFLAG-31:** Cờ có tên chữ và `aria-label`; quan hệ không chỉ phân biệt bằng màu.
- **FAMFLAG-32:** Lọc theo heritage/quốc tịch/nơi sống/ngôn ngữ/thế hệ trả đúng thành viên.
- **FAMFLAG-33:** Screenshot nghiệm thu desktop/mobile gồm gia phả Việt Nam + Hàn Quốc ba thế hệ, con lai 50/50, con lai 75/25, họ hàng nhập tịch và con nuôi.

---

## 14. Điều kiện chốt

Chỉ tính hoàn thành khi lái UI thật qua các luồng:

1. Tạo nhân vật có ông bà Việt Nam + Hàn Quốc và xem cây ba thế hệ.
2. Kết hôn với NPC nước ngoài, sinh con, khai sinh và xem dual flag/heritage %.
3. Chuyển nơi sống/nhập tịch mà avatar và heritage không đổi.
4. Reload/save cũ/import vẫn giữ đúng cờ, heritage, quốc tịch, nơi sinh và identity.
5. Desktop/mobile không tràn ngang, avatar painted A rõ mặt, cờ không che nhân vật.

Không tính hoàn thành nếu chỉ gắn emoji cờ lên card mà dữ liệu heritage/quốc tịch/nơi sinh/avatar vẫn random sai ngữ cảnh.
