# Một Đời · Lifeline — Hệ nhạc nền adaptive, an toàn bản quyền

> Trạng thái: đặc tả nghiệm thu, chưa phải bằng chứng đã tích hợp vào artifact.
> Mục tiêu: nhạc nền đổi theo bối cảnh, tuổi, mood, sự kiện và thời gian trong game; mượt, không gây mệt, không autoplay trái ý người chơi, và chỉ dùng nhạc/sample có quyền sử dụng rõ ràng.

## 0. Quyết định chốt

1. **Nhạc là lớp trình bày, không phải gameplay.** Nhạc không đổi RNG, điểm, tiền, quota, kết quả sự kiện hay trạng thái save cốt lõi.
2. **Không autoplay khi mở trang.** `AudioContext` chỉ chạy sau thao tác rõ ràng của người chơi như bấm **Bật nhạc**, **Chơi tiếp**, **Cuộc đời mới** hoặc nút preview trong Cài đặt. Hover, cuộn trang hay tải xong asset không tính là đồng ý phát nhạc.
3. **Mặc định không lời.** Ưu tiên nhạc cụ nguyên bản để tránh lệch ngôn ngữ/tuổi, tránh lyric có bản quyền và không lấn thoại NPC. Vocalise chỉ dùng khi là bản thu nguyên bản/có license đầy đủ và không mô phỏng giọng ca sĩ thật.
4. **Không có fallback “nhạc na ná”.** Thiếu track đúng bối cảnh thì giảm intensity, dùng bed trung tính đã được cấp quyền hoặc im lặng có chủ đích; tuyệt đối không lấy bài nổi tiếng, bản cover, remix, sample hay loop không rõ quyền để lấp chỗ.
5. **Một resolver trung tâm.** Storylet/hub chỉ gửi `MusicContextSnapshot`; không tự gọi `play(trackId)` rải rác. Ngoại lệ duy nhất là stinger ngắn cho hành động người chơi vừa thực hiện, vẫn đi qua `AudioEngine`.
6. **Cổng tuổi/cảm xúc là hard gate.** Nhạc nightlife, casino, dating gợi cảm hoặc thân mật chỉ được xét khi bối cảnh và mọi nhân vật liên quan đều trưởng thành. Tang lễ, bệnh viện, khủng hoảng và trẻ em luôn thắng nhạc tiệc/romantic.
7. **License là điều kiện runtime.** Track thiếu manifest, thiếu quyền phân phối/sửa/loop, hết hạn hoặc hash không khớp thì không được phát trong bản chính thức, kể cả khi file đã nằm trong repo/cache.
8. **Không tuyên bố “miễn bản quyền” tuyệt đối.** Tài liệu này là quy trình giảm rủi ro; trước khi public/thương mại hóa vẫn cần rà soát pháp lý theo lãnh thổ và điều khoản nguồn tại thời điểm phát hành.

## 1. Mục tiêu và phi mục tiêu

### 1.1. Mục tiêu

- Tạo cảm giác đời sống liền mạch: nhà, trường, công sở, cafe, biển, cruise, cưới, tang, Tết, bệnh viện, điện thoại và các bước ngoặt có màu nhạc riêng nhưng vẫn thuộc cùng một bản sắc âm thanh.
- Đổi nhạc theo **bối cảnh + giai đoạn tuổi + mood + phase sự kiện + giờ/thời tiết/mùa + địa điểm/văn hóa**, không đổi bài mỗi lần bấm nút.
- Crossfade theo nhịp/phách, tăng/giảm lớp nhạc theo căng thẳng; ducking khi có thoại, cuộc gọi, thông báo quan trọng hoặc quyết định lớn.
- Người chơi kiểm soát được: tắt/bật, âm lượng từng bus, giảm cường độ, tắt adaptive, xem bài đang phát và credits.
- Tải lười, nhẹ trên mobile, không chặn shell/gameplay; lỗi mạng/codec chỉ làm mất nhạc, không làm hỏng save hay khóa thao tác.
- Mọi track/stem/sample/ambience đều truy vết được nguồn, quyền, attribution, hash và trạng thái duyệt.

### 1.2. Phi mục tiêu

- Không làm trình phát nhạc/streaming, không nhúng Spotify/YouTube/SoundCloud để né license.
- Không sao chép giai điệu, hòa âm đặc trưng, lyric, giọng hát, sample, stem hoặc “sound-alike” của bài/nghệ sĩ/game/phim có bản quyền.
- Không dùng nhạc để ép người chơi ở lại, gây FOMO, che thông tin quan trọng hoặc làm casino/đầu tư trông như lời hứa thắng tiền.
- Không cá nhân hóa dựa trên dữ liệu nghe nhạc ngoài game, không gửi telemetry nghe nhạc định danh.
- Không tải toàn bộ thư viện nhạc lúc mở game và không lưu nhạc trong save slot.

## 2. Chính sách nguồn nhạc và bản quyền

### 2.1. Thứ tự ưu tiên nguồn

| Hạng | Nguồn được phép | Điều kiện tối thiểu |
|---|---|---|
| A | Nhạc nguyên bản do đội dự án sáng tác/thu âm; nhạc đặt hàng có hợp đồng chuyển giao hoặc license rộng | Quyền dùng trong game/web/app, sửa, cắt loop, phối stem, phân phối, quảng bá, DLC/sequel nếu cần; cam kết không sample/sao chép; lưu file nguồn và biên bản bàn giao |
| B | CC0-1.0 | Lưu trang nguồn, license snapshot, ngày tải, tác giả nếu có, hash file; vẫn ghi credits dù CC0 không bắt buộc |
| C | CC-BY-4.0 | Attribution đúng yêu cầu, link license, ghi thay đổi; kiểm tra bản thu và sáng tác đều thuộc phạm vi license |
| D | Tác phẩm public domain **và** bản thu/arrangement cũng public domain hoặc do dự án tự thu | Phải chứng minh riêng quyền sáng tác, lyric, arrangement và recording; “giai điệu dân gian/cổ điển” không tự động làm bản thu thành public domain |
| E | AI-generated music | Chỉ khi điều khoản nhà cung cấp tại ngày tạo cho phép thương mại, phân phối trong game, sửa/loop; prompt không yêu cầu giống nghệ sĩ/bài hát; lưu model/provider, prompt, ngày, terms snapshot, file gốc và kết quả rà soát tương đồng |
| F | Stock/royalty-free trả phí | License phải ghi rõ game/app, web distribution, commercial, modify/loop/stem, territory, term, số bản/phân phối, quảng cáo; “royalty-free” hoặc “free download” một mình là không đủ |

### 2.2. Nguồn/nhãn bị cấm trong thư viện chính thức

- Bài hát thương mại, cover, remix, mashup, karaoke backing, bản thu live, nhạc phim/game/anime/TikTok/Douyin chưa có license sync + master rõ ràng.
- Sample, loop, preset melodic, stem hoặc vocal chop từ pack không cho phép dùng trong game/phân phối lại/sửa đổi; đặc biệt cấm sample nhận diện được từ bản thu có bản quyền.
- CC BY-NC, CC BY-ND, “chỉ dùng cá nhân”, “free for non-commercial”, license hết hạn, license giới hạn lãnh thổ/thời gian không khớp kế hoạch phát hành.
- CC BY-SA trong catalog lõi, trừ khi có rà soát pháp lý riêng và chấp nhận nghĩa vụ share-alike đối với bản phối/adaptation liên quan.
- Nhạc ghi “no copyright”, “copyright free”, “free music” trên kênh tải nhạc nhưng không có văn bản license và chuỗi quyền.
- AI music tạo bằng prompt kiểu “in the style of [nghệ sĩ]”, “giống bài [tên bài]”, clone giọng, hoặc train/fine-tune từ catalog không có quyền.
- Ghi âm nghi lễ/tôn giáo/dân tộc nhạy cảm lấy từ internet mà không có đồng thuận của cộng đồng/người biểu diễn; không biến nhạc tang lễ/thờ tự thật thành loop trang trí.
- Hotlink file từ CDN của bên thứ ba để né việc lưu license/hosting; bản chính thức phải tự host hoặc dùng CDN dự án kiểm soát.

### 2.3. Bốn lớp quyền phải tách riêng

Mỗi track phải kiểm tra độc lập:

1. **Composition:** giai điệu/hòa âm/lyric thuộc ai.
2. **Arrangement:** bản phối chuyển soạn thuộc ai, có được sửa/loop không.
3. **Master/recording:** bản thu cụ thể thuộc ai.
4. **Embedded material:** sample, loop, vocal, nhạc cụ ảo/preset, ambience và hiệu ứng nằm trong bản thu có quyền gì.

Chỉ một lớp chưa rõ là track chưa đạt `runtime_ready`. Ví dụ: một giai điệu cổ điển public domain nhưng dàn nhạc thu âm hiện đại vẫn có quyền đối với bản thu; dự án phải tự thu/arrange hoặc có license master.

### 2.4. Quyền tối thiểu cho catalog lõi

Track lõi phải cho phép, không giới hạn số người chơi trong phạm vi phát hành dự kiến:

- đồng bộ với game/web/app và phát trực tuyến/tải xuống trong client;
- thương mại hóa, quảng cáo/trailer nếu track dùng trong marketing;
- cắt, loop, crossfade, time-stretch nhẹ, đổi EQ/loudness, tách/ghép stem;
- phân phối lại như một phần của game, bản cập nhật, DLC/sequel nếu dự án muốn giữ lâu dài;
- dùng trên toàn thế giới hoặc lãnh thổ phát hành đã chốt;
- thời hạn đủ dài; nếu có hạn, manifest phải có `expires_at`, cảnh báo gia hạn và track thay thế.

Nếu quyền quảng cáo/DLC/sequel không có, phải ghi giới hạn trong manifest và chặn dùng ở surface tương ứng, không mặc định suy ra là được phép.

### 2.5. Quy trình duyệt một track

1. Nhập nguồn và bằng chứng quyền vào manifest; chưa có đủ trường thì trạng thái `draft`.
2. Kiểm tra composition/arrangement/master/sample; lưu license text hoặc snapshot điều khoản và hash của snapshot.
3. Nghe rà soát: giai điệu quá giống bài quen thuộc, lyric/vocal nhận diện được, watermark, tiếng người thật, logo âm thanh thương hiệu.
4. Chuẩn hóa loudness, loop point, metadata BPM/key/stem; tạo hash cho từng file runtime.
5. Reviewer thứ hai xác nhận `license_status: approved`, `runtime_ready: true`.
6. Đưa vào credits tự động sinh từ manifest; không gõ credits tay rời khỏi dữ liệu.
7. Định kỳ kiểm tra hết hạn/takedown; khi có tranh chấp, đưa track/hash vào denylist và thay bằng track an toàn hoặc im lặng.

## 3. Manifest license và attribution

### 3.1. Schema bắt buộc

```json
{
  "track_id": "bgm_home_morning_01",
  "family_id": "home_morning",
  "title": "Nắng sớm trong căn bếp",
  "version": "1.0.0",
  "runtime_ready": true,
  "origin": "original_commissioned",
  "creators": [
    { "name": "Tên nhạc sĩ", "role": "composer" },
    { "name": "Tên người phối", "role": "arranger" }
  ],
  "source": {
    "provider": "internal",
    "source_url": null,
    "acquired_at": "2026-12-22",
    "evidence_snapshot_hash": "sha256:...",
    "contract_or_invoice_ref": "internal-ref"
  },
  "rights": {
    "composition": { "license_spdx": "LicenseRef-Proprietary-Project", "holder": "Project" },
    "arrangement": { "license_spdx": "LicenseRef-Proprietary-Project", "holder": "Project" },
    "recording": { "license_spdx": "LicenseRef-Proprietary-Project", "holder": "Project" },
    "samples": []
  },
  "permissions": {
    "commercial": true,
    "game_sync": true,
    "web_distribution": true,
    "modify": true,
    "loop": true,
    "stems": true,
    "advertising": true,
    "territory": "worldwide",
    "expires_at": null,
    "attribution_required": true,
    "share_alike": false,
    "non_commercial_only": false,
    "no_derivatives": false
  },
  "attribution_text": "“Nắng sớm trong căn bếp” — Tên nhạc sĩ / Tên người phối",
  "attribution_url": null,
  "license_url": null,
  "changes_made": "Cắt loop 32 bars, chuẩn hóa loudness, tách stem cho adaptive mix",
  "ai_provenance": null,
  "review": {
    "license_status": "approved",
    "reviewer": "reviewer-id",
    "reviewed_at": "2026-12-22",
    "similarity_check": "passed"
  },
  "music": {
    "bpm": 76,
    "key": "D major",
    "mode": "major",
    "time_signature": "4/4",
    "loop_bars": 32,
    "loop_start_sec": 0,
    "loop_end_sec": 101.05,
    "integrated_lufs": -19.0,
    "true_peak_dbtp": -1.5,
    "has_lyrics": false,
    "adult_only": false
  },
  "tags": {
    "contexts": ["home", "morning", "family"],
    "age_bands": ["0-2", "3-5", "6-10", "11-14", "15-17", "18-24", "25-39", "40-59", "60+"],
    "moods": ["warm", "calm"],
    "intensity_min": 0,
    "intensity_max": 2
  },
  "files": [
    {
      "role": "bed",
      "url": "audio/bgm/home_morning_01/bed.opus",
      "sha256": "sha256:...",
      "bytes": 812000,
      "codec": "opus",
      "bitrate_kbps": 80
    }
  ]
}
```

Với CC0/CC BY, `license_spdx` dùng `CC0-1.0` hoặc `CC-BY-4.0`; với AI-generated, `ai_provenance` phải có provider/model, ngày tạo, prompt đã dùng, terms version/snapshot hash và người rà soát. Prompt chứa tên nghệ sĩ/bài hát để bắt chước là lý do loại track.

### 3.2. Cổng phát runtime

`LicenseGate` chỉ cho phát khi tất cả điều kiện sau đúng:

- `runtime_ready === true` và `review.license_status === "approved"`;
- quyền thương mại, game sync, web distribution, modify và loop đều đúng với surface hiện tại;
- không `non_commercial_only`, không `no_derivatives`, không hết hạn;
- attribution text/link đầy đủ nếu license yêu cầu;
- file tải về khớp `sha256`, đúng codec/dung lượng khai báo;
- track/hash không nằm trong denylist/takedown list của phiên bản catalog hiện tại.

Thiếu một điều kiện: bỏ qua track, ghi log nội bộ có mã lý do, chọn fallback an toàn. Không hiện popup pháp lý làm gián đoạn gameplay.

### 3.3. Credits trong game

- Cài đặt → **Âm thanh & bản quyền** có danh sách credits tìm kiếm được, sinh tự động từ manifest.
- Mỗi mục hiện tên track, tác giả/người phối, nguồn, license, link license/nguồn nếu có, thay đổi đã thực hiện và attribution bắt buộc.
- Nút **Đang phát** mở đúng mục credits của track hiện tại; không cần hiện attribution nổi liên tục trên màn hình chơi.
- Bản export/open-source kèm `NOTICE`/`THIRD_PARTY_LICENSES` sinh từ cùng manifest; credits trong game và file phát hành không được lệch nhau.
- Track nguyên bản của dự án vẫn ghi tác giả; không ghi “nhạc miễn bản quyền” nếu thực chất là nhạc có chủ sở hữu nhưng đã cấp quyền cho game.

## 4. Catalog bối cảnh và bản sắc âm thanh

### 4.1. Nguyên tắc phối khí

- Một **motif đời người** nguyên bản, đơn giản, biến tấu theo tuổi: ru ngủ → chơi đùa → học đường → trưởng thành → gia đình → hồi tưởng. Motif chỉ gợi lại ở bước ngoặt, không lặp dày gây mệt.
- Mỗi family có cùng tempo/key hoặc quan hệ hòa âm dễ chuyển; stem gồm `bed`, `bass`, `rhythm`, `melody`, `texture`, `accent` tùy nhu cầu.
- Intensity 0–4: 0 gần như im lặng/bed rất nhẹ, 1 thư giãn, 2 đời thường, 3 sôi nổi/căng, 4 cao trào ngắn. Intensity 4 không duy trì lâu và không dùng để ép hành động.
- Ưu tiên nhạc cụ acoustic/điện tử nhẹ, dynamic vừa; tránh bass quá nặng trên loa điện thoại, tránh tần số chói, tránh stinger giật mình.
- Văn hóa địa phương thể hiện qua nhạc cụ/nhịp nguyên bản và bối cảnh sự kiện, không gán một thang âm “dân tộc” cố định cho mọi nhân vật cùng quốc tịch/heritage. Con lai không tự động bị trộn nhạc hai nước; chỉ phối khi gia đình/sự kiện thật sự có hai văn hóa.
- Ambience (mưa, biển, chợ, chim, tàu) là bus riêng, có manifest/license riêng; không giấu sample ambience không rõ quyền trong track nhạc.

### 4.2. Family tối thiểu

| Nhóm | Family gợi ý | Ghi chú resolver |
|---|---|---|
| Hệ thống | `menu_neutral`, `character_creation`, `life_recap`, `legacy` | Chưa có nhân vật thì trung tính, không dùng nhạc dating/nightlife |
| Tuổi nhỏ | `infancy_lullaby`, `toddler_play`, `kindergarten`, `primary_school` | Êm, sáng, ít kích thích; người giám hộ là trung tâm cảm xúc |
| Thiếu niên | `teen_school`, `teen_friendship`, `teen_reflection` | Không romantic/adult; năng lượng vừa, không “club” |
| Đời thường | `home_morning`, `home_evening`, `neighborhood`, `cafe_day`, `rain_window` | Biến thể theo giờ/thời tiết/mùa |
| Học/nghề | `study_focus`, `office_day`, `workshop`, `hospital_calm`, `career_pressure` | Tập trung, không biến mọi công việc thành nhạc hành động |
| Quan hệ | `friendship`, `dating_light`, `romance_warm`, `relationship_tension`, `breakup_reflection` | Dating/romance chỉ khi đúng tuổi và ngữ cảnh; từ chối/ranh giới chuyển trung tính |
| Sự kiện | `engagement`, `wedding_ceremony`, `wedding_party`, `birthday`, `tet_festival`, `housewarming`, `graduation` | Theo phase; nghi lễ trang trọng khác tiệc |
| Mất mát | `funeral`, `memorial`, `grief_quiet`, `death_silence`, `legacy_warm` | Ưu tiên im lặng/nhạc rất nhẹ, không cheerful |
| Du lịch | `city_walk`, `train_journey`, `flight`, `beach`, `cruise_day`, `cruise_night`, `island` | Cruise night chỉ đúng tuổi/bối cảnh; biển động tăng tension vừa |
| Giải trí người lớn | `nightlife`, `casino_lounge`, `creator_stream`, `party_adult` | Chỉ 18+, không cổ vũ cờ bạc/rượu, có giảm intensity |
| Hệ thống sâu | `shopping_light`, `investment_focus`, `court_somber`, `prison_quiet`, `phone_focus` | Điện thoại thường chỉ duck/motif nhẹ, không đổi bài theo từng app |
| Khủng hoảng | `medical_tension`, `debt_pressure`, `danger_low`, `recovery_hope` | Cảnh báo bằng UI/thoại trước, nhạc không hù dọa quá mức |

P0 cần ít nhất các family lõi cho menu, tạo nhân vật, tuổi nhỏ, trường học, nhà, công sở/học tập, cafe, dating người lớn, cưới, tang, Tết/tiệc, biển/cruise, bệnh viện, khủng hoảng, recap/legacy. P1 mở rộng biến thể theo vùng/mùa/nghề và nhiều track trong cùng family để chống lặp.

## 5. Resolver bối cảnh

### 5.1. Snapshot đầu vào

```ts
type MusicContextSnapshot = {
  version: 1;
  screen: string;                 // menu, creator, life, phone, shopping, map...
  locationId?: string;
  locationTags: string[];         // home, cafe, beach, hospital...
  activityTags: string[];         // study, work, dating, ceremony...
  event?: {
    type: string;                 // wedding, funeral, birthday, tet...
    phase?: string;               // planning, ceremony, party, settlement...
    importance: 0 | 1 | 2 | 3;
  };
  playerAgeYears: number;
  ageBand: "0-2" | "3-5" | "6-10" | "11-14" | "15-17" |
           "18-24" | "25-39" | "40-59" | "60+";
  relevantNpcAges: number[];
  mood: {
    valence: number;              // -1..1
    arousal: number;              // 0..1
    tension: number;              // 0..1
    grief: number;                // 0..1
    romance: number;              // 0..1
    celebration: number;          // 0..1
  };
  gameTime: {
    hour: number;
    season?: string;
    weather?: string;
    timezone?: string;
  };
  place: {
    countryCode?: string;
    cultureTags: string[];
    urbanRural?: "urban" | "suburban" | "rural";
  };
  dangerLevel: 0 | 1 | 2 | 3;
  dialogueActive: boolean;
  phoneForeground: boolean;
  saveSeed: string;
};
```

Snapshot không chứa tên thật, nội dung chat riêng tư hay dữ liệu định danh. Resolver chạy local.

### 5.2. Thứ tự ưu tiên cứng

Resolver lọc theo tầng, không để điểm số thấp hơn lật hard gate:

1. **Người chơi và an toàn:** mute, volume 0, giảm kích thích, tab ẩn, cuộc gọi/thoại đang phát.
2. **Tuổi và đồng thuận:** dưới 18 hoặc có trẻ em liên quan thì loại adult/nightlife/casino/romance gợi cảm; cảnh thân mật mất đồng thuận thì dừng màu romantic ngay.
3. **Sự kiện trọng yếu:** tử vong, tang lễ, cấp cứu, sinh nở, cưới phase nghi lễ, quyết định không quay lui.
4. **Phase sự kiện:** chuẩn bị, nghi lễ, tiệc, kết toán, hồi tưởng có nhạc khác nhau.
5. **Địa điểm/hoạt động hiện tại:** nhà, trường, bệnh viện, công sở, biển, cruise, tòa án...
6. **Mood và nguy cơ:** grief/tension/celebration/romance điều chỉnh family và intensity.
7. **Tuổi/giai đoạn đời:** cùng một địa điểm nhưng trẻ em, thiếu niên, trưởng thành, cao tuổi có phối khí khác.
8. **Giờ/thời tiết/mùa:** sáng/chiều/tối/đêm, mưa/nắng/tuyết, Tết/lễ hội.
9. **Địa điểm/văn hóa:** chỉ là lớp màu cuối, không thắng các tầng trên.
10. **Mặc định:** bed trung tính hoặc im lặng.

Ví dụ: nhân vật 0 tuổi ở “tiệc gia đình” vẫn dùng `infancy_lullaby`/`home_evening` rất nhẹ, không dùng `party_adult`. Người lớn ở casino nhưng vừa nhận tin tang thì `grief_quiet`/im lặng thắng `casino_lounge`. Cưới phase nghi lễ dùng nhạc trang trọng; chỉ phase tiệc mới tăng celebration.

### 5.3. Chấm điểm ứng viên sau hard filter

Sau khi loại track sai tuổi/license/bối cảnh cấm, chấm điểm trong cùng tầng ưu tiên:

```text
score =
  context_exact * 40
+ event_phase_exact * 25
+ mood_match * 20
+ age_band_match * 10
+ time_weather_match * 5
+ place_culture_match * 5
- recent_repeat_penalty
- load_cost_penalty
```

- `mood_match` tính từ khoảng cách valence/arousal/tension/grief/romance/celebration, không chỉ một nhãn “happy/sad”.
- Tie-break bằng hash ổn định của `saveSeed + contextBucket + track_id`; reload/revert không reroll thành bài khác nếu bối cảnh không đổi.
- Track vừa phát trong cùng phiên bị phạt lặp; cooldown mặc định 10 phút thật hoặc đến khi đổi family lớn, trừ motif bước ngoặt.
- Không chọn track chỉ vì đã cache nếu sai bối cảnh; cache chỉ là điểm cộng rất nhỏ sau khi đã đúng hard gate.

### 5.4. Chống đổi nhạc giật cục

- **Hysteresis:** track/family mới phải hơn hiện tại ít nhất 12 điểm, trừ hard context change như vào tang lễ/cấp cứu/đổi phase cưới.
- **Minimum dwell:** giữ family tối thiểu 20 giây thật trong đời thường; mở/đóng điện thoại, hover, chuyển tab phụ không đổi bài.
- **Debounce snapshot:** thay đổi nhỏ gom trong 500–1.000 ms; quyết định quan trọng và hard gate xử lý ngay.
- **Intensity trước, đổi bài sau:** mood/tension thay đổi nhẹ thì thêm/bớt stem; chỉ đổi family khi địa điểm/phase/tuổi đổi rõ.
- **Jump time:** tua tuần/tháng/năm không phát chuỗi nhạc của mọi mốc bị bỏ qua; chỉ crossfade tới bối cảnh đích, kèm tóm tắt. Mốc must-stop mới được dùng stinger/phase riêng.
- **Pause game:** mở modal quyết định thì duck/giảm intensity; pause menu lâu thì hạ xuống bed hoặc im lặng theo cài đặt, không loop cao trào vô hạn.

### 5.5. Tuổi và mood

| Tuổi | Màu nhạc mặc định | Cấm/ hạn chế |
|---|---|---|
| 0–2 | Ru ngủ, piano/guitar nhẹ, nhịp chậm, dynamic thấp | Nightlife, dating, casino, tension cao, stinger lớn |
| 3–5 | Chơi đùa sáng, nhạc cụ mộc, câu ngắn | Romantic/adult, club, nhạc gây sợ |
| 6–10 | Trường học, bạn bè, khám phá | Dating gợi cảm, casino/rượu, horror |
| 11–14 | Học đường, bạn bè, tự khám phá | Adult romance/intimacy, nightlife người lớn |
| 15–17 | Thiếu niên, học tập, ước mơ, căng thẳng thi cử | Sex/creator/casino/nightlife 18+; không dùng nhạc để sexualize |
| 18–24 | Trưởng thành trẻ, học/nghề/dating đúng ngữ cảnh | Vẫn theo đồng thuận và địa điểm |
| 25–39 | Gia đình, nghề, quan hệ, bước ngoặt | Không mặc định “ổn định” nếu mood/kinh tế đang khủng hoảng |
| 40–59 | Chín chắn, trách nhiệm, hồi tưởng nhẹ | Không biến trung niên thành nhạc buồn mặc định |
| 60+ | Ấm, rõ giai điệu, hồi tưởng, legacy | Không dùng nhạc trẻ em hóa hay tang thương mặc định |

Mood không được suy diễn quá mức: nghèo không tự động nhạc bi thảm, giàu không tự động nhạc sang trọng, bệnh không tự động horror, con lai không tự động nhạc “lai văn hóa”. Ưu tiên trạng thái/sự kiện cụ thể.

## 6. Adaptive mix, crossfade và ducking

### 6.1. Cấu trúc audio graph

```text
Track stems -> family gain -> music bus --\
Ambience ----------------> ambience bus ----> master -> limiter -> destination
SFX ---------------------> sfx bus --------/
Voice/TTS/phone ----------> voice bus ------/
```

- Mỗi bus có gain riêng; master có limiter/compressor nhẹ để tránh clipping khi crossfade + stinger + thoại chồng nhau.
- Chuẩn hóa track về khoảng **-20 đến -16 LUFS integrated**, true peak không vượt **-1 dBTP**; chênh lệch loudness giữa hai track liên tiếp mục tiêu dưới 3 LU sau chuẩn hóa.
- Kiểm tra mono compatibility cho loa điện thoại; melody/bed không biến mất khi downmix.
- Không tăng âm lượng đột ngột quá 6 LU trong 400 ms ngoài stinger do người chơi chủ động gây ra và vẫn bị limiter chặn.

### 6.2. Vertical remixing theo intensity

| Intensity | Stem thường dùng | Khi dùng |
|---:|---|---|
| 0 | Texture/bed rất nhẹ hoặc im lặng | Tang, đêm khuya, quyết định nặng, giảm kích thích |
| 1 | Bed + melody thưa | Nhà, đọc sách, bệnh viện, hồi tưởng |
| 2 | Bed + bass + melody | Đời thường, cafe, học/làm việc |
| 3 | Thêm rhythm/accent | Tiệc, du lịch, thể thao, deadline |
| 4 | Full stem + accent ngắn | Cao trào cưới/tốt nghiệp/chiến thắng, tối đa một đoạn ngắn |

Tăng/giảm stem theo bar/phách, ramp 1–4 giây; không bật/tắt stem giữa phách gây hụt nhịp. Nếu track không có stem, dùng EQ/gain/intensity variant đã duyệt, không tự tách stem bằng AI từ bản thu không có quyền.

### 6.3. Horizontal transition và crossfade

- Ưu tiên chuyển ở cuối bar/phrase; track metadata phải có BPM, time signature, loop start/end và điểm chuyển an toàn.
- Crossfade equal-power: gain ra theo cos, gain vào theo sin để tránh hụt/phồng âm lượng.
- Thời lượng mặc định:
  - đổi mood/intensity nhẹ: 1–3 giây, thường chỉ đổi stem;
  - đổi địa điểm: 1,5–3 giây;
  - đổi phase cưới/tiệc/Tết: 3–6 giây, canh bar;
  - vào tang/cấp cứu/mất mát: duck nhanh 300–800 ms rồi fade sang quiet/silence;
  - ngủ/qua đêm/kết thúc phiên: fade 5–10 giây;
  - stinger thành công/thất bại: 0,5–2 giây, duck nhạc nền ngắn, không đổi family nếu bối cảnh chưa đổi.
- Loop phải không click/pop, không lệch nhịp, không có khoảng lặng ngoài ý muốn; kiểm tra loop ít nhất 10 vòng liên tiếp.
- Khi track đích chưa tải xong, giữ bed hiện tại ở intensity thấp hoặc im lặng ngắn; không phát file dở, không restart bài cũ từ đầu gây nhận biết lặp.

### 6.4. Ducking thoại và tín hiệu quan trọng

| Nguồn ưu tiên | Mức duck nhạc | Attack/release gợi ý |
|---|---:|---:|
| Thoại NPC/TTS/voice note/cuộc gọi | -12 dB | Attack 80–150 ms, release 600–1.200 ms |
| Video/livestream trong điện thoại có tiếng | -14 dB hoặc tạm dừng nhạc | Theo thao tác người chơi |
| Thông báo quan trọng/cảnh báo | -6 dB | Attack 50 ms, release 400 ms |
| Stinger quyết định lớn | -8 dB | Trong thời lượng stinger |
| Mở điện thoại, không có tiếng | -3 dB, giảm intensity tối đa 1 nấc | Không đổi bài |

- Ducking dùng sidechain logic theo trạng thái thoại, không phân tích nội dung giọng nói.
- Thoại kết thúc thì nhạc trở lại từ từ; nhiều câu thoại liên tiếp không làm gain “pumping”.
- Nếu người chơi tắt nhạc, ducking không tự bật lại. Nếu voice bus tắt, không duck vô cớ.
- Thông tin quan trọng không chỉ truyền bằng âm thanh; luôn có text/icon/badge tương ứng.

## 7. Cài đặt, autoplay và vòng đời tab

### 7.1. Cài đặt âm thanh

```ts
type AudioSettingsV1 = {
  version: 1;
  soundEnabled: boolean;       // ý định của người chơi, không đồng nghĩa context đang chạy
  musicEnabled: boolean;
  masterVolume: number;        // 0..1
  musicVolume: number;         // 0..1
  ambienceVolume: number;      // 0..1
  sfxVolume: number;           // 0..1
  voiceVolume: number;         // 0..1
  adaptiveMusic: boolean;      // tắt thì giữ family trung tính/đang chọn
  reduceIntensity: boolean;    // trần intensity 1, stinger nhẹ hơn
  allowLyrics: boolean;        // mặc định false
  mono: boolean;
  pauseWhenHidden: boolean;    // mặc định true
};
```

- UI có slider Master/Nhạc/Ambience/SFX/Thoại, nút mute nhanh, bật/tắt adaptive, giảm cường độ, cho phép lyric, mono và xem credits.
- Slider dùng taper cảm nhận âm lượng, ví dụ `gain = value^2`; mute không xóa vị trí slider.
- Phím tắt `M` chỉ hoạt động khi không đang nhập text; icon trạng thái luôn nhìn thấy ở header/menu hoặc Cài đặt.
- Cài đặt lưu ở cấp thiết bị trong IndexedDB `settings.audio.v1`, fallback localStorage; không lưu trong save slot để đổi nhân vật không đổi volume bất ngờ.
- Import save/pack không tự cấp quyền autoplay và không ghi đè mute của thiết bị. Có thể nhập volume nếu người chơi chọn, nhưng vẫn chờ user gesture.
- Migration settings giữ mute/volume; trường mới có mặc định an toàn, không tự bật nhạc cho người từng tắt.

### 7.2. Autoplay và user gesture

Máy trạng thái:

```text
locked -> ready -> playing <-> ducked
   ^        |         |
   |        v         v
muted   suspended  paused-hidden
   \        |         /
    ----> error/silence
```

- Lần đầu mở game: không tạo tiếng, không preload audio chỉ để “lách” chính sách trình duyệt.
- Nếu `soundEnabled` và `musicEnabled` đang bật, nút **Chơi tiếp/Cuộc đời mới** hoặc **Bật nhạc** là gesture để `AudioContext.resume()` và bắt đầu fade-in.
- Nếu người chơi chưa từng chọn, hiện nút nhạc nhỏ “Bật nhạc” không che CTA chính; không popup ép buộc trước khi vào game.
- Trình duyệt từ chối resume: giữ trạng thái `locked`, hiện icon tắt tiếng có tooltip, thử lại ở gesture tiếp theo; không spam `resume()` theo timer.
- iOS/Safari: unlock trong chính event handler của tap/click/keydown; xử lý `interrupted` do cuộc gọi/Siri/tai nghe.
- Đổi thiết bị output không tự tăng volume; nếu context sample rate thay đổi, engine phải reconnect an toàn.

### 7.3. Tab ẩn, blur và quay lại

- `visibilitychange` sang hidden: fade nhạc 250–400 ms rồi pause/suspend theo `pauseWhenHidden`; đồng bộ với việc game clock tự pause.
- `pagehide`: lưu settings/last context tối thiểu, dừng nguồn phát để tránh nhạc chạy nền ngoài ý muốn.
- Quay lại tab trong thời gian ngắn và trước đó đang phát: fade-in nếu trình duyệt cho phép và người chơi chưa mute.
- Vắng lâu, đổi save, hoặc context bị interrupted: không phát bất ngờ; hiện icon “Tiếp tục nhạc” và chờ gesture.
- Blur cửa sổ nhưng tab vẫn visible không bắt buộc dừng nhạc; có thể giảm intensity nếu người chơi bật tùy chọn riêng trong tương lai.
- Nhiều tab cùng mở game: chỉ tab đang active phát nhạc; tab khác mute BGM để tránh chồng tiếng. Việc này không được khóa save/gameplay của tab còn lại.

## 8. Lazy-load, cache và hiệu năng

### 8.1. Ngân sách tải

- Bundle/shell ban đầu: **0 byte audio**, chỉ có code resolver và manifest index nhẹ.
- Manifest index mục tiêu ≤50 KB gzip; chi tiết license/credits tải khi mở Cài đặt hoặc tách chunk theo catalog.
- Sau user gesture và khi nhạc được bật mới tải family hiện tại. Ưu tiên stem lõi `bed + melody`; stem phụ tải sau nếu mạng/thiết bị cho phép.
- Prefetch tối đa **một family kế tiếp** có xác suất cao, trần khoảng 2 MB; tắt prefetch khi `Save-Data`, mạng 2G/chậm, pin yếu nếu trình duyệt cung cấp tín hiệu.
- Không preload nhạc casino/nightlife/ceremony chỉ vì catalog có; chỉ tải khi bối cảnh sắp tới đủ chắc chắn và đúng age gate.
- Codec ưu tiên Opus/WebM 64–96 kbps stereo cho nhạc, 48–64 kbps cho ambience; fallback AAC/MP3 theo khả năng trình duyệt. Không dùng WAV/FLAC trong runtime web.
- Loop family mục tiêu 60–120 giây hoặc 16–32 bars; file dài hơn phải có lý do và không làm tăng tải đầu.

### 8.2. Cache và bộ nhớ

- Cache theo `track_id + version + sha256`, immutable; đổi hash là asset mới.
- Cache nhạc là tùy chọn, LRU trần mặc định khoảng 150 MB desktop / 75 MB mobile, người chơi xóa được trong Cài đặt.
- Giữ tối đa hai family đã decode trong bộ nhớ: đang phát và đích crossfade; rời bối cảnh lâu thì giải phóng buffer.
- Decode bất đồng bộ; không để decode gây long task >50 ms trên desktop hoặc >100 ms trên mobile mục tiêu. Nếu cần, chia stem/segment nhỏ hơn.
- Service worker không giữ save trong Cache Storage; xóa cache nhạc không ảnh hưởng IndexedDB save/settings.
- Offline: dùng family đã cache nếu đúng bối cảnh/license; không có thì im lặng và báo nhẹ trong Cài đặt, không chặn chơi.

### 8.3. Lỗi và fallback

- Lỗi mạng/codec/hash/license: bỏ track, thử một fallback an toàn trong cùng family hoặc bed trung tính; tối đa một lần retry có backoff.
- Không hiện modal lỗi nhạc, không retry vô hạn, không làm chậm CTA sự kiện tiếp theo.
- Nếu mọi track đều lỗi: `silence` là trạng thái hợp lệ; icon nhạc cho biết đang không phát và nút thử lại nằm trong Cài đặt.
- Log lỗi local gồm `track_id`, mã lỗi, codec, thời gian; không ghi nội dung chat/save.

## 9. UI, accessibility và an toàn cảm giác

- Header/menu có nút nhạc nhỏ với trạng thái: đang khóa, đang phát, đang mute, lỗi. Tooltip tiếng Việt rõ: “Bật nhạc”, “Tắt nhạc”, “Nhạc đang chờ thao tác của bạn”.
- Cài đặt âm thanh không chôn sâu quá hai lớp; mute phải tới được nhanh khi nhạc gây khó chịu.
- **Đang phát** hiện tên track/family và nút credits; không hiện quảng cáo/nghệ sĩ ngoài game.
- `reduceIntensity` giới hạn intensity ≤1, giảm stinger, tránh chuyển nhạc dồn dập; phù hợp người nhạy cảm âm thanh.
- Không dùng nhạc/tiếng động để báo duy nhất một sự kiện; caption/text/icon phải đủ nghĩa khi tắt tiếng.
- Lyric nếu được bật phải có caption và kiểm tra tuổi/ngôn ngữ; mặc định tắt lyric nên caption nhạc chỉ cần mô tả ngắn như “[nhạc cưới trang trọng]” khi người chơi bật mô tả âm thanh.
- Không phát tiếng khóc, la hét, súng, tai nạn hoặc âm thanh thân mật explicit làm ambience/stinger.
- Kiểm tra bằng loa điện thoại, tai nghe và mono; nhạc không át thoại ở volume mặc định.

## 10. Asset pack cộng đồng, import và takedown

- Pack nhạc cộng đồng phải dùng cùng manifest schema; thiếu license/attribution/hash thì chỉ ở trạng thái draft, không vào thư viện chính thức.
- Import local: validate schema, hash, codec, dung lượng, metadata; decode sandbox; không autoplay khi import; gắn nhãn “nguồn người dùng, chưa duyệt bản quyền”.
- Nhạc import local không được tự động export/phân phối lại như asset chính thức. Khi export pack, cảnh báo người dùng tự chịu trách nhiệm quyền và loại track `unverified` khỏi gói public mặc định.
- Không cho pack ghi đè `track_id` lõi hoặc sửa credits của track chính thức; xung đột ID phải đổi namespace.
- Takedown/denylist theo `track_id` và `sha256`; khi catalog cập nhật, engine dừng track bị gỡ ở lần chuyển cảnh kế tiếp hoặc fade ngay nếu yêu cầu khẩn, xóa cache liên quan và dùng replacement mapping.
- Save chỉ lưu `family_id`/lịch sử trình bày tối thiểu, không phụ thuộc file nhạc còn tồn tại; gỡ track không làm hỏng save.

## 11. Kiến trúc triển khai đề xuất

| Module | Trách nhiệm |
|---|---|
| `MusicContextAdapter` | Chuyển state game thành snapshot đã sanitize; không chứa dữ liệu riêng tư |
| `BgmResolver` | Hard filter tuổi/license/bối cảnh, chấm điểm, hysteresis, cooldown, chọn family/intensity |
| `TrackCatalog` | Tải manifest index/chunk, kiểm tra schema/version |
| `LicenseGate` | Kiểm tra quyền, hạn, attribution, denylist, hash trước khi phát |
| `AudioEngine` | AudioContext, bus, stem, crossfade, loop, limiter, lifecycle |
| `DuckingController` | Nhận trạng thái voice/notification/stinger, điều khiển gain envelope |
| `AudioSettingsStore` | Lưu/migrate settings cấp thiết bị |
| `AudioAssetLoader` | Lazy-load, cache LRU, codec fallback, giải phóng buffer |
| `CreditsView` | Sinh credits từ manifest, mở đúng track đang phát |

Sự kiện nội bộ tối thiểu:

```text
music.contextChanged(snapshot)
music.userGestureReceived()
music.voiceStarted(source) / music.voiceEnded(source)
music.notification(level)
music.visibilityChanged(hidden)
music.settingsChanged(settings)
music.trackUnavailable(trackId, reason)
```

Debug build có panel chỉ đọc: snapshot rút gọn, family/track đang phát, intensity, điểm ứng viên thắng, lý do hard filter, trạng thái license, gain ducking và asset đang tải. Panel không xuất hiện trong bản người chơi.

## 12. Acceptance tests

### Bản quyền, manifest và credits — BGM-01..12

- **BGM-01:** Track thiếu một trong composition/arrangement/recording/sample rights bị chặn phát.
- **BGM-02:** Track CC BY-NC, CC BY-ND, “free download” không license hoặc hết hạn bị chặn.
- **BGM-03:** Giai điệu public domain nhưng master recording chưa rõ quyền bị chặn.
- **BGM-04:** AI track có prompt bắt chước nghệ sĩ/bài hát hoặc thiếu terms snapshot bị loại.
- **BGM-05:** Track CC-BY phát được và credits hiện đúng tác giả, license, link, thay đổi.
- **BGM-06:** Track CC0 vẫn có nguồn, ngày tải, hash và credits nội bộ.
- **BGM-07:** Hash file không khớp manifest thì không phát và không dùng cache cũ.
- **BGM-08:** Denylist theo track/hash làm dừng/thay track và xóa cache liên quan.
- **BGM-09:** Credits trong game khớp `NOTICE`/`THIRD_PARTY_LICENSES` sinh từ manifest.
- **BGM-10:** Không track nào hotlink từ nguồn ngoài hoặc thiếu bằng chứng quyền trong catalog lõi.
- **BGM-11:** Sample/loop/ambience nhúng trong track đều có quyền riêng hoặc cam kết không sample.
- **BGM-12:** Track chỉ có quyền nghe cá nhân/không phân phối bị chặn khỏi bản public.

### Resolver, tuổi, mood và bối cảnh — BGM-13..30

- **BGM-13:** Mở menu chưa có nhân vật dùng nhạc trung tính, không dating/nightlife.
- **BGM-14:** Nhân vật 0–2 tuổi chỉ nhận lullaby/home quiet, kể cả khi gia đình đang tiệc.
- **BGM-15:** Nhân vật 3–5, 6–10, 11–14 và 15–17 không nhận adult/nightlife/casino/romance gợi cảm.
- **BGM-16:** Dating/romance chỉ mở khi nhân vật và NPC liên quan đều ≥18 và bối cảnh phù hợp.
- **BGM-17:** Mất đồng thuận/ranh giới trong cảnh thân mật làm nhạc romantic dừng/chuyển trung tính ngay.
- **BGM-18:** Tang lễ/cấp cứu thắng casino, tiệc, shopping và mood celebration.
- **BGM-19:** Cưới phase nghi lễ khác phase tiệc; không dùng nhạc party trong nghi lễ trang trọng.
- **BGM-20:** Bệnh viện, tòa án, tù và khủng hoảng nợ không nhận nhạc cheerful/party.
- **BGM-21:** Sáng/chiều/tối/đêm, mưa và mùa đổi variant/intensity hợp lý theo giờ game.
- **BGM-22:** Văn hóa/heritage không tự ép nhạc dân tộc; chỉ đổi màu khi địa điểm/sự kiện có ngữ cảnh.
- **BGM-23:** Mood tension tăng thì thêm stem/intensity trước khi đổi family.
- **BGM-24:** Mở/đóng điện thoại hoặc chuyển tab phụ không đổi bài giật cục.
- **BGM-25:** Hysteresis/minimum dwell ngăn đổi family liên tục khi snapshot dao động nhỏ.
- **BGM-26:** Tua thời gian dài chỉ chuyển tới bối cảnh đích, không phát chuỗi nhạc mốc bị bỏ qua.
- **BGM-27:** Reload/revert cùng bối cảnh cho cùng lựa chọn ổn định, không reroll nhạc.
- **BGM-28:** Track vừa phát bị cooldown/chống lặp, trừ motif bước ngoặt có chủ đích.
- **BGM-29:** Thiếu track đúng bối cảnh thì dùng bed an toàn/im lặng, không lấy nhạc sai tuổi/sai cảm xúc.
- **BGM-30:** Simulation nhiều seed/age/context cho 0 hard-gate mismatch về tuổi, tang lễ và adult context.

### Adaptive mix, crossfade và ducking — BGM-31..44

- **BGM-31:** Intensity 0–4 thêm/bớt stem đúng bar/phách, không hụt nhịp.
- **BGM-32:** Crossfade equal-power không hụt/phồng âm lượng rõ rệt và không click/pop.
- **BGM-33:** Loop chạy 10 vòng không lệch nhịp, khoảng lặng lạ hoặc tiếng nối.
- **BGM-34:** Đổi địa điểm crossfade 1,5–3 giây; đổi phase sự kiện canh phrase/bar.
- **BGM-35:** Vào tang/cấp cứu duck/fade nhanh, không để nhạc tiệc kéo dài.
- **BGM-36:** Thoại NPC/TTS/cuộc gọi duck nhạc khoảng -12 dB và release mượt.
- **BGM-37:** Nhiều câu thoại liên tiếp không gây pumping gain.
- **BGM-38:** Thông báo quan trọng duck nhẹ, thông tin vẫn có text/icon khi tắt tiếng.
- **BGM-39:** Stinger không clipping, không giật mình và không đổi family nếu bối cảnh giữ nguyên.
- **BGM-40:** Loudness các track nằm trong dải chuẩn, true peak không vượt -1 dBTP.
- **BGM-41:** Mono downmix vẫn nghe rõ melody/bed trên loa điện thoại.
- **BGM-42:** Track đích tải chậm thì giữ bed thấp/im lặng, không phát file dở hoặc restart bài cũ.
- **BGM-43:** Pause/modal quyết định giảm intensity/duck, không loop cao trào vô hạn.
- **BGM-44:** Reduce-intensity giữ intensity ≤1 và stinger nhẹ hơn.

### Settings, autoplay và lifecycle — BGM-45..56

- **BGM-45:** Mở trang lần đầu không có tiếng và không tải audio trước user gesture.
- **BGM-46:** Bấm Bật nhạc/Chơi tiếp mới resume AudioContext và fade-in.
- **BGM-47:** Người từng mute không bị tự bật lại sau reload, import save hoặc cập nhật game.
- **BGM-48:** Slider master/music/ambience/SFX/voice độc lập, mute giữ vị trí slider.
- **BGM-49:** Settings lưu cấp thiết bị, migration không mất mute/volume.
- **BGM-50:** Tắt adaptive giữ family trung tính/đang chọn nhưng vẫn tôn trọng hard gate tuổi/tang lễ.
- **BGM-51:** Tab ẩn fade rồi pause/suspend; game clock và nhạc không chạy nền lệch nhau.
- **BGM-52:** Quay lại tab không phát bất ngờ sau vắng lâu/interrupted; chờ gesture khi cần.
- **BGM-53:** iOS/Safari unlock trong tap handler và xử lý interrupted do cuộc gọi.
- **BGM-54:** Nhiều tab chỉ một tab active phát BGM, không chồng tiếng.
- **BGM-55:** Phím tắt mute không kích hoạt khi đang nhập text.
- **BGM-56:** Import save/pack không tự cấp quyền autoplay hoặc ghi đè mute thiết bị.

### Lazy-load, hiệu năng và fallback — BGM-57..64

- **BGM-57:** Shell ban đầu tải 0 byte audio; manifest index đạt ngân sách gzip.
- **BGM-58:** Chỉ tải family hiện tại sau khi bật nhạc; prefetch tối đa một family kế tiếp.
- **BGM-59:** Save-Data/mạng chậm tắt prefetch và ưu tiên stem lõi.
- **BGM-60:** Cache LRU đúng trần, xóa cache nhạc không ảnh hưởng save/settings.
- **BGM-61:** Tối đa hai family decoded trong bộ nhớ; rời cảnh giải phóng buffer.
- **BGM-62:** Lỗi mạng/codec/hash chỉ mất nhạc, gameplay/save/CTA vẫn chạy.
- **BGM-63:** Codec fallback Opus/AAC/MP3 đúng khả năng trình duyệt, không tải WAV/FLAC runtime.
- **BGM-64:** Chơi 30 phút đổi bối cảnh không phình bộ nhớ, không nhân đôi nguồn phát.

### UI, accessibility, pack và bằng chứng — BGM-65..72

- **BGM-65:** Nút nhạc hiện đúng trạng thái locked/playing/muted/error và tooltip tiếng Việt.
- **BGM-66:** Đang phát mở đúng credits của track hiện tại trong tối đa hai thao tác.
- **BGM-67:** Tắt tiếng vẫn hiểu mọi sự kiện bằng text/icon/badge; nhạc không giữ thông tin độc quyền.
- **BGM-68:** Lyric mặc định tắt; nếu bật có caption và đúng age gate.
- **BGM-69:** Pack cộng đồng thiếu license/hash bị chặn khỏi thư viện chính thức.
- **BGM-70:** Nhạc import local gắn nhãn chưa duyệt, không autoplay và không export public mặc định.
- **BGM-71:** Screenshot desktop/mobile chứng minh settings, mute, credits và trạng thái locked/playing.
- **BGM-72:** Báo cáo nghiệm thu có log resolver, network waterfall, loudness/loop QC và license audit 100% track runtime.

## 13. Thứ tự triển khai

### P0 — nền an toàn và nghe được

1. `AudioSettingsStore`, nút bật/tắt nhạc, volume/mute, autoplay gate, tab-hidden pause.
2. `TrackCatalog` + `LicenseGate` + credits sinh từ manifest; chưa có manifest đạt chuẩn thì im lặng.
3. Catalog lõi nguyên bản/CC0/CC BY đã duyệt cho menu, tuổi nhỏ, nhà, trường, công sở, cafe, dating người lớn, cưới, tang, Tết/tiệc, biển/cruise, bệnh viện, khủng hoảng, recap.
4. Resolver hard gate tuổi/sự kiện/bối cảnh, hysteresis, intensity stem cơ bản.
5. Crossfade equal-power, loop QC, ducking thoại/thông báo, limiter/loudness.
6. Lazy-load family hiện tại, codec fallback, cache LRU, fallback im lặng.

### P1 — adaptive sâu và chống lặp

1. Nhiều variant trong family, motif theo giai đoạn đời, biến thể giờ/mùa/thời tiết/vùng.
2. Prefetch family kế tiếp theo xác suất bối cảnh, stem phụ theo mạng/thiết bị.
3. Debug panel resolver/license/ducking; simulation context/age/mood nhiều seed.
4. Pack nhạc cộng đồng có review, denylist/takedown và replacement mapping.
5. Mô tả âm thanh/caption, mono/reduce-intensity hoàn thiện trên desktop/mobile.

## 14. Cổng nghiệm thu >8,5

Chỉ chấm hệ nhạc nền trên 8,5 khi có bằng chứng thật, không dựa trên số lượng file:

- **Bản quyền:** 100% track/stem/sample/ambience runtime có manifest, quyền và credits; 0 track không rõ nguồn, 0 hotlink, 0 sample/cover/remix chưa cấp quyền.
- **Bối cảnh:** simulation và lái UI cho 0 mismatch cứng về tuổi, adult context, tang lễ/cấp cứu; nhạc đổi đúng phase cưới/tiệc và địa điểm chính.
- **Cảm giác nghe:** crossfade/loop không click/pop, ducking thoại rõ, loudness ổn định, không đổi bài giật cục, không lặp gây mệt trong phiên 30 phút.
- **Kiểm soát:** 0 autoplay trước gesture, mute/volume/settings lưu đúng, tab ẩn dừng nhạc, quay lại không phát bất ngờ.
- **Hiệu năng:** shell 0 byte audio, lazy-load đúng ngân sách, lỗi nhạc không chặn gameplay, bộ nhớ không phình.
- **Bằng chứng:** screenshot settings/credits desktop + mobile, log resolver, network waterfall, bảng loudness/loop QC và license audit kèm hash.

Thiếu license audit, còn autoplay, còn nhạc sai tuổi/tang lễ, hoặc nhạc át thoại thì hệ nhạc nền tối đa **8,0** và không được tuyên bố đạt gate >8,5.
