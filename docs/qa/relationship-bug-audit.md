# Một Đời · Lifeline — Audit lỗi quan hệ và mất danh bạ

> Phạm vi: audit thiết kế/truy vết lỗi quan hệ, trọng tâm bug người dùng báo: **tình một đêm khi cả hai chấp thuận, giao diện báo đã lưu danh bạ nhưng kiểm tra lại không thấy NPC**.  
> Đây là đặc tả sửa lỗi và nghiệm thu cho builder, không sửa artifact và không tự chứng minh runtime đã đúng.  
> Chuẩn hiện hành: 18+ mặc định, chỉ người trưởng thành, đồng thuận rõ theo phạm vi, fade-to-black; quota 10 lượt random + 20 lượt app/ngày game; điểm cộng ít; identity match 0 mismatch; save cá nhân IndexedDB.

## 1. Kết luận audit

Bug mất danh bạ sau tình một đêm là **P0 toàn hệ quan hệ**, không phải lỗi hiển thị nhỏ. Nó phá vỡ chuỗi nhân-quả cốt lõi:

`gặp/match → chat → đồng thuận → cảnh thân mật → aftercare → lưu liên lạc → danh bạ/chat/ký ức/callback → FWB/hẹn hò/no-contact/thai kỳ/STI`.

Nếu NPC biến mất sau cảnh, mọi hệ quả phía sau đều sai: không nhắn lại được, không callback, không biết thai kỳ/STI, không ghen/phát hiện, không chuyển FWB/hẹn hò, không block/ghost đúng người, timeline và gia phả mất chủ thể.

### 1.1. Nguyên nhân khả nghi theo thứ tự ưu tiên

Builder phải chứng minh nguyên nhân thật bằng log/repro, không đoán rồi vá UI:

1. **NPC casual là object tạm của scene**, chưa được materialize thành `Person` bền vững trước khi cảnh kết thúc; scene đóng thì object bị garbage-collect khỏi state.
2. **Lưu danh bạ chỉ đổi cờ UI/local state**, không ghi transaction vào IndexedDB, hoặc ghi vào store khác với store mà màn Danh bạ đọc.
3. **Hai nguồn sự thật**: app/chat dùng `npcs[]`, danh bạ dùng `contacts[]`, quan hệ dùng `relationships[]`; một phía cập nhật, phía còn lại không.
4. **ID không ổn định**: mỗi lần render/scene tạo `npcId` mới; contact lưu ID cũ, person thật mang ID mới nên join thất bại.
5. **Filter danh bạ loại casual/one-night/ex/no-contact** hoặc chỉ hiện `friend|dating|partner|family`, khiến NPC có trong DB nhưng không thấy.
6. **Save ghi đè**: autosave/checkpoint cũ chạy sau transaction lưu danh bạ và ghi state cũ lên state mới.
7. **Quota cleanup xóa NPC**: hết quota/ngày mới dọn pool người mới và xóa cả NPC đã có tương tác sâu.
8. **Scene outcome không idempotent**: bấm đúp/reload/skip tạo hai outcome; outcome thứ hai ghi `contactSaved=false` hoặc xóa contact.
9. **Migration/schema mismatch**: contact thiếu trường bắt buộc mới nên bị validator/import/reload loại bỏ lặng lẽ.
10. **Identity replacement**: avatar B/C hoặc identity cũ được map sang A bằng cách tạo person mới nhưng không chuyển contact/chat/memory.
11. **Revert/import không mang đủ graph**: chỉ xuất player/relationship, thiếu person/contact/chat/memory/pregnancy liên quan.
12. **Block/ghost/no-contact bị hiểu là xóa person**, thay vì trạng thái liên lạc; lịch sử và hệ quả biến mất theo.

### 1.2. Quy tắc sửa gốc

- Không có NPC “tạm” sau khi đã match/chat sâu/hẹn/cảnh thân mật. Mọi NPC có tương tác có ý nghĩa phải là `Person` bền vững với `personId` ổn định.
- “Lưu danh bạ” là một **transaction nguyên tử** trên graph quan hệ, không phải toast/cờ UI.
- Danh bạ là **view suy ra từ graph**, không phải kho dữ liệu độc lập có thể lệch.
- Block/ghost/no-contact/ex là trạng thái, **không bao giờ xóa person/contact/chat/memory**.
- Mọi outcome quan hệ có `eventId + idempotencyKey`; reload/skip/bấm đúp không nhân đôi và không ghi đè kết quả đã commit.
- Nếu transaction thất bại, UI phải báo lỗi và giữ scene ở trạng thái có thể thử lại; cấm báo “đã lưu” trước khi commit thành công.

## 2. Mô hình dữ liệu một nguồn sự thật

### 2.1. Các thực thể bắt buộc

| Thực thể | Khóa | Vai trò | Không được chứa |
|---|---|---|---|
| `Person` | `personId` | Nhân vật bền vững: identity/gene/tuổi/nghề/gia đình/tính cách/lịch sống | Trạng thái quan hệ với player |
| `Contact` | `contactId`, unique `(ownerId, personId)` | Quyền/kênh liên lạc, nhóm danh bạ, ghim/ghi chú, trạng thái block | Bản sao tên/avatar/identity |
| `Relationship` | `relationshipId`, unique cặp người + loại quan hệ đang hiệu lực | Loại quan hệ, thỏa thuận, chỉ số, mốc bắt đầu/kết thúc | Danh sách chat |
| `ChatThread` | `threadId`, unique theo cặp/kênh | Hội thoại, unread, trạng thái gửi/đọc | Person riêng cho từng app |
| `Memory` | `memoryId` | Ký ức/callback/lời hứa/biến cố gắn person/relationship/event | Toast tạm |
| `IntimacyEvent` | `eventId` | Đồng thuận, an toàn, outcome, aftercare, hệ quả | Chi tiết explicit |
| `Pregnancy` | `pregnancyId` | Thai kỳ, cha/mẹ, mốc khám/sinh, trạng thái | Suy đoán từ relationship hiện tại |
| `QuotaLedger` | `ledgerId` | Lượt random/app, thời gian reset, nguồn trừ | Cờ đếm trong UI |
| `TimelineEvent` | `timelineId` | Mốc đời hiển thị, liên kết event/person | Nguồn sự thật thay graph |

### 2.2. Schema tối thiểu

```ts
type Person = {
  personId: string;
  identityId: string;
  geneId?: string;
  seed: string;
  displayName: string;
  birthDate: string;
  heritage: Record<string, number>;
  nationality: string[];
  residenceCityId: string;
  occupationId?: string;
  personality: Record<string, number>;
  boundaries: Record<string, unknown>;
  lifeState: "alive" | "deceased" | "unknown";
  createdFrom: "family" | "random" | "app" | "work" | "school" | "event" | "import";
  schemaVersion: number;
  revision: number;
};

type Contact = {
  contactId: string;
  ownerId: string;
  personId: string;
  channels: Array<"in_person" | "phone" | "social" | "dating_app" | "work">;
  contactLevel: "none" | "app_only" | "social" | "phone" | "emergency";
  groups: Array<"family" | "friend" | "dating" | "casual" | "work" | "acquaintance" | "ex" | "blocked">;
  pinned: boolean;
  note?: string;
  savedAtGameTime: string;
  savedByEventId: string;
  contactState: "active" | "muted" | "ghosted_by_npc" | "ghosted_by_player" | "no_contact" | "blocked_by_player" | "blocked_by_npc";
  revision: number;
};

type Relationship = {
  relationshipId: string;
  personAId: string;
  personBId: string;
  kind: "stranger" | "acquaintance" | "friend" | "talking" | "dating" | "partner" | "spouse" | "casual" | "fwb" | "ex" | "co_parent" | "family" | "coworker";
  agreement: "undefined" | "casual" | "exclusive" | "open" | "polyamorous" | "secret_affair" | "separated";
  status: "active" | "paused" | "ended";
  startedAtGameTime: string;
  endedAtGameTime?: string;
  metrics: {
    familiarity: number;
    friendship: number;
    attraction: number;
    trust: number;
    intimacy: number;
    commitment: number;
    jealousy: number;
    conflict: number;
  };
  lastEventId: string;
  revision: number;
};
```

### 2.3. Bất biến dữ liệu

1. `personId` không đổi qua app, chat, danh bạ, gia phả, công ty, ceremony, reload, revert, import/export.
2. Một cặp `(ownerId, personId)` chỉ có tối đa một `Contact` đang hiệu lực; lưu lại là upsert, không tạo bản sao.
3. Mọi `Contact.personId`, `Relationship.person*Id`, `ChatThread.participantIds`, `Memory.personIds`, `Pregnancy.parentIds` phải trỏ tới `Person` tồn tại.
4. Tên/avatar/identity luôn đọc từ `Person`; contact/chat không lưu bản sao có thể lệch.
5. Xóa mềm chỉ dùng cho NPC pool chưa từng tương tác; NPC đã match/chat/hẹn/cảnh/hệ quả không được hard-delete.
6. Mọi thay đổi graph tăng `revision` và ghi `lastEventId`; autosave cũ có revision thấp hơn không được ghi đè.
7. Danh bạ mặc định hiện mọi contact active, gồm casual/FWB/ex/no-contact/blocked trong nhóm riêng; filter không được âm thầm loại casual.
8. Tìm kiếm danh bạ không dấu phải tìm được NPC vừa lưu ngay sau transaction, không cần reload.

## 3. State machine quan hệ

Không dùng một enum tuyến tính duy nhất. Quan hệ gồm bốn trục độc lập:

### 3.1. Trục nhận biết/liên lạc

`unseen → seen_profile → matched/met → contact_exchanged → contact_saved → active_contact`

Nhánh phụ: `muted`, `ghosted_by_npc`, `ghosted_by_player`, `no_contact`, `blocked_by_player`, `blocked_by_npc`.

- Match chưa đồng nghĩa đã có số điện thoại.
- Lưu danh bạ yêu cầu NPC đồng ý trao đổi liên lạc hoặc đã có kênh liên lạc hợp lệ.
- Block/no-contact không xóa contact; chỉ khóa hành động liên lạc theo hướng bị chặn.
- Ghost là hành vi/pattern theo thời gian, không phải xóa NPC.

### 3.2. Trục quan hệ

`stranger → acquaintance → friend/talking → dating → partner → spouse`

Nhánh song song/hợp lệ:

- `acquaintance/talking/dating → casual → fwb → talking/dating/partner`
- `dating/partner/spouse → ex → friend/co_parent/no_contact`
- `friend ↔ talking`, `casual ↔ friend`, `fwb → ex/no_contact`
- Đã có partner/spouse vẫn gặp người khác được; thỏa thuận quyết định đó là quan hệ mở hay ngoại tình.

### 3.3. Trục đồng thuận thân mật

`not_discussed → signals → proposed → accepted_scope | conditional | unsure | deferred | refused_soft | refused_hard → scene → aftercare → follow_up`

- Đồng thuận theo phạm vi, thời điểm, địa điểm, biện pháp an toàn và quyền dừng.
- Rút lại đồng thuận ở bất kỳ beat nào phải dừng cảnh, không phạt, không tạo intimacy outcome.
- Kết hôn/FWB/casual trước đó không tự động là đồng thuận lần này.
- Quà/tiền/điểm thân mật không mua đồng thuận.

### 3.4. Trục hệ quả

`none → pending_callback → resolved`

Hệ quả có thể gồm nhắn lại, ghost, ghen, bị phát hiện, STI test, thử thai, mang thai, danh tiếng, ký ức, lời hứa, hẹn tiếp, chuyển FWB/hẹn hò, no-contact.

### 3.5. Chuyển trạng thái cấm

- `unseen/stranger` không nhảy thẳng `spouse/co_parent` nếu không có backstory hợp lệ.
- Dưới 18 tuổi không vào dating tình dục/casual/FWB/have sex/creator 18+.
- `blocked/no_contact` không nhận đề nghị thân mật, quà gạ gẫm hoặc spam phá vỡ ranh giới.
- `ex` không tự biến mất khỏi danh bạ/gia phả nếu còn con/tài sản/lịch sử.
- `casual` không tự thành `partner` chỉ vì một cảnh; cần chuỗi lựa chọn và thỏa thuận mới.
- `pregnancy` không tự suy ra cha/mẹ từ partner hiện tại; phải gắn `conceptionEventId` và parent IDs tại thời điểm thụ thai.

## 4. Transaction tình một đêm → lưu danh bạ

### 4.1. Trước cảnh

Khi NPC được chọn cho casual/one-night, hệ thống phải commit trước hoặc cùng transaction:

1. Materialize `Person` bền vững nếu NPC đến từ pool random/app/event.
2. Tạo/cập nhật `Relationship` tối thiểu `acquaintance|talking|casual`.
3. Tạo `ChatThread` nếu đã có kênh nhắn tin.
4. Ghi `IntimacyEvent` trạng thái `proposed` với tuổi, đồng thuận, ranh giới, an toàn, địa điểm riêng tư.
5. Khóa `identityId + seed` của NPC; ảnh event không được thay mặt khác.

### 4.2. Khi cả hai chấp thuận và cảnh hoàn tất

Một transaction nguyên tử phải ghi tất cả hoặc không ghi gì:

```text
BEGIN
  upsert Person
  upsert Relationship(kind=casual, status=active, lastEventId)
  upsert Contact(owner=player, person=NPC, groups += casual, savedByEventId)
  upsert ChatThread(participants=[player,NPC])
  insert IntimacyEvent(outcome=completed, consentScope, safety, aftercare)
  insert Memory(type=one_night, personIds, callbackDue)
  insert TimelineEvent(type=relationship_milestone, personIds)
  schedule Callback(message/ghost/follow_up/pregnancy_test/STI_test nếu phù hợp)
  update Relationship metrics theo trần điểm cộng ít
  update QuotaLedger nếu đây là người mới qua random/app
COMMIT
```

Chỉ sau `COMMIT` UI mới được hiện: “Đã lưu [Tên] vào danh bạ · Casual”, kèm nút **Mở danh bạ**, **Nhắn tin**, **Xem hồ sơ**.

### 4.3. Nếu người chơi chọn không lưu danh bạ

- Vẫn phải giữ `Person`, `Relationship`, `IntimacyEvent`, `Memory` và hệ quả sinh học/xã hội.
- `Contact` có thể ở `contactLevel=none|app_only` hoặc chưa tạo, nhưng NPC phải xuất hiện trong lịch sử/quan hệ gần đây nếu còn callback/hệ quả.
- Không được dùng lựa chọn “không lưu” để xóa NPC khỏi thế giới.
- Nếu NPC từ chối trao đổi liên lạc, UI nói rõ “NPC không muốn trao đổi liên lạc”, không báo đã lưu.

### 4.4. Idempotency và chống ghi đè

- `idempotencyKey = saveId + sceneId + personId + outcomeType`.
- Bấm đúp, Skip nhanh, reload giữa fade-to-black, đóng/mở modal đều trả cùng kết quả đã commit.
- Autosave phải dùng compare-and-swap theo `graphRevision`; bản cũ không ghi đè transaction mới.
- Checkpoint/revert tạo nhánh graph riêng; không sửa graph của nhánh gốc.
- Import pack không được ghi đè person/contact đang có nếu ID/hash xung đột chưa được người chơi duyệt.

## 5. Audit các nhánh quan hệ

### 5.1. Match/chat

- Match tạo person bền vững và thread; unmatch không xóa lịch sử nếu đã chat sâu/hẹn/có hệ quả.
- Chat qua app, điện thoại, mạng xã hội dùng cùng `personId` và có thể nhiều thread theo kênh nhưng cùng hồ sơ/ký ức.
- Tin nhắn NPC chủ động phải mở đúng hồ sơ/danh bạ; badge không trỏ tới NPC rỗng.
- Hết quota người mới không khóa chat với contact cũ.

### 5.2. Date/talking/dating

- Lịch hẹn gắn person/place/time; lỡ hẹn thành memory/callback, không xóa NPC.
- Date thất bại/ghost vẫn giữ contact nếu đã trao đổi liên lạc.
- Tỏ tình bị từ chối có thể chuyển friend/casual/no-contact nhưng không mất lịch sử.
- Đang dating người này vẫn gặp người khác được; hệ thống ghi thỏa thuận và rủi ro ghen/phát hiện.

### 5.3. Casual/FWB

- Mỗi lần thân mật là event riêng, đồng thuận riêng, an toàn riêng, outcome riêng.
- FWB cần thỏa thuận lặp lại; một lần tình một đêm không tự thành FWB.
- Chuyển casual/FWB sang dating cần chuỗi tương tác và lựa chọn rõ.
- Ghost sau casual vẫn giữ contact ở nhóm Casual/Đã ghost; callback thai kỳ/STI vẫn tới được nếu hợp logic.

### 5.4. Partner/marriage/ex

- Cầu hôn/cưới không tạo person mới cho bạn đời; dùng cùng contact/relationship.
- Ly hôn/chia tay chuyển `kind=ex`, giữ contact, tài sản, con, nghĩa vụ và lịch sử.
- Co-parent vẫn liên lạc được về con dù no-contact cá nhân, trừ khi có lệnh/hạn chế pháp lý trong game.
- Bạn đời qua đời chuyển person sang deceased, giữ gia phả/danh bạ kỷ niệm; không xóa.

### 5.5. Block/ghost/no-contact

- Block bởi player: NPC không nhắn/gọi; player thấy trong nhóm Đã chặn và có thể bỏ chặn.
- Block bởi NPC: player không spam/phá vỡ; chỉ mở lại qua sự kiện hợp lý do NPC chủ động hoặc kênh trung gian hợp lệ.
- Ghost: giảm phản hồi theo thời gian, có thể callback sau; không biến mất khỏi danh bạ.
- No-contact: khóa đề nghị thân mật/tán tỉnh; vẫn giữ hệ quả pháp lý/con cái/y tế cần thiết.

### 5.6. Pregnancy/STI

- `% thụ thai lần này + % tích lũy chu kỳ` gắn với `IntimacyEvent`, biện pháp, chu kỳ, tuổi, sức khỏe; seed deterministic chống reload reroll.
- Thử thai/mang thai callback phải tìm đúng NPC dù đang casual/ex/ghost/no-contact.
- Sinh con tạo person mới, gene/heritage/tên lai từ parent IDs; không đổi identity cha/mẹ.
- STI test/điều trị gắn event/person; không lộ thông tin cho NPC khác vô cớ.

## 6. Reload, revert, import và quota

### 6.1. Reload/save

- Sau lưu danh bạ, reload ngay: contact, chat, memory, relationship, callback còn nguyên.
- Đóng tab giữa scene: khi mở lại hoặc khôi phục outcome đã commit, hoặc quay về checkpoint trước scene; không trạng thái nửa vời.
- Save cũ migration phải sửa orphan: relationship/chat/memory trỏ tới person thiếu thì khôi phục person từ snapshot/identity hoặc đưa vào hàng đợi sửa, không xóa lặng lẽ.

### 6.2. Revert/nhánh

- Revert về trước khi gặp NPC: nhánh mới không có contact đó; nhánh gốc vẫn giữ.
- Revert về sau khi lưu danh bạ: contact còn nguyên.
- Undo revert không nhân đôi contact/chat/memory.
- Outcome đã biết không được reroll thai kỳ/STI/ghost bằng reload/revert trong cùng nhánh.

### 6.3. Import/export

- Export nhân vật/quan hệ phải mang graph closure: person, contact, relationship, thread, memory, pregnancy, identity, gene, callback.
- Import kiểm tra orphan/duplicate ID/identity mismatch/tuổi/đồng thuận; lỗi thì rollback toàn bộ.
- Pack cộng đồng không được chèn NPC dưới 18 vào casual/dating tình dục hoặc ghi đè contact hiện có.

### 6.4. Quota

- Quota 10 random + 20 app/ngày game chỉ trừ khi mở người mới qua kênh tương ứng.
- Chat/lưu danh bạ/hẹn/casual với người đã match/contact không trừ quota người mới.
- Reset ngày không xóa NPC/contact/callback.
- Hết quota không làm danh bạ trống và không khóa NPC chủ động trả lời.

## 7. Repro bắt buộc trên UI thật

Builder phải lái và nộp bằng chứng cho từng ca, desktop + mobile:

1. **Repro gốc:** nhân vật trưởng thành → gặp NPC qua app/random → chat → đề nghị casual → cả hai chấp thuận → chọn lưu danh bạ → mở Danh bạ ngay → tìm tên không dấu → mở hồ sơ/chat.
2. Reload trang → Danh bạ vẫn có NPC, đúng avatar/tên/nhóm Casual, chat/memory còn.
3. Nhảy thời gian 1 ngày/tuần → callback/ghost/nhắn lại đúng NPC; quota reset không xóa contact.
4. Chọn không lưu danh bạ → NPC không báo đã lưu, nhưng lịch sử/hệ quả vẫn truy vết được.
5. NPC từ chối trao đổi liên lạc → không tạo contact giả, UI nói rõ lý do.
6. Block NPC → còn trong Đã chặn; bỏ chặn → chat lại được.
7. NPC ghost → còn trong danh bạ, trạng thái ghost rõ; callback sau đó đúng người.
8. Casual → FWB → dating → partner → ex; cùng `personId` xuyên suốt.
9. Đang có partner vẫn casual với người khác; ghen/phát hiện callback đúng graph.
10. Không phòng tránh → lịch thử thai → callback đúng NPC kể cả đã ghost/ex.
11. Revert trước/sau lưu danh bạ → hai nhánh đúng, không nhân đôi/mất NPC.
12. Export/import save hoặc pack chứa quan hệ → graph closure nguyên vẹn, orphan = 0.
13. Bấm đúp/Skip/reload giữa scene → một event, một contact, một memory, outcome không reroll.
14. Filter Danh bạ mặc định/Casual/Tất cả/Tìm kiếm đều thấy NPC; không bị ẩn bởi filter.
15. Identity: profile/chat/danh bạ/event/ceremony cùng mặt; ảnh archetype khác mặt không được gán cho NPC.

Mỗi ca nộp: bước lái, screenshot trước/sau, `personId/contactId/relationshipId/eventId` rút gọn, revision trước/sau, console error, kết quả reload. Không chỉ nộp unit test.

## 8. Acceptance tests

- **RELBUG-01:** Tình một đêm cả hai chấp thuận + chọn lưu danh bạ tạo đúng một contact active nhóm Casual.
- **RELBUG-02:** Toast “đã lưu” chỉ hiện sau transaction commit thành công.
- **RELBUG-03:** Mở Danh bạ ngay thấy NPC không cần reload; tìm không dấu thấy NPC.
- **RELBUG-04:** Reload trang vẫn thấy NPC, đúng identity/chat/memory/relationship.
- **RELBUG-05:** Filter mặc định không ẩn casual/FWB/ex/no-contact/blocked.
- **RELBUG-06:** NPC pool được materialize thành person bền vững trước outcome thân mật.
- **RELBUG-07:** Một cặp owner/person chỉ có một contact; lưu lại là upsert.
- **RELBUG-08:** Mọi contact/relationship/chat/memory/pregnancy không orphan person.
- **RELBUG-09:** Bấm đúp/Skip/reload giữa scene không nhân đôi event/contact/memory.
- **RELBUG-10:** Autosave revision cũ không ghi đè transaction lưu danh bạ mới.
- **RELBUG-11:** Chọn không lưu danh bạ không báo đã lưu nhưng giữ person/history/hệ quả.
- **RELBUG-12:** NPC từ chối liên lạc không tạo contact giả.
- **RELBUG-13:** Ghost không xóa contact; trạng thái và callback đúng NPC.
- **RELBUG-14:** Block/no-contact không xóa person/contact/chat/memory.
- **RELBUG-15:** Unmatch sau chat sâu/hẹn/casual không xóa graph hệ quả.
- **RELBUG-16:** Casual → FWB → dating → partner → ex giữ cùng personId.
- **RELBUG-17:** Cưới/ly hôn/co-parent giữ cùng personId/contact/lịch sử.
- **RELBUG-18:** Đang có partner vẫn gặp/casual người khác theo thỏa thuận/rủi ro.
- **RELBUG-19:** Thai kỳ/STI callback đúng NPC dù ghost/ex/no-contact.
- **RELBUG-20:** Pregnancy gắn conceptionEventId và parent IDs, không suy từ partner hiện tại.
- **RELBUG-21:** Quota reset/hết quota không xóa/khóa contact cũ.
- **RELBUG-22:** Chat/lưu danh bạ với người đã match không trừ quota người mới.
- **RELBUG-23:** Revert/undo/nhánh không mất hoặc nhân đôi NPC.
- **RELBUG-24:** Import/export graph closure nguyên vẹn; import lỗi rollback toàn bộ.
- **RELBUG-25:** Migration save cũ sửa orphan, không xóa quan hệ lặng lẽ.
- **RELBUG-26:** Identity match qua profile/chat/danh bạ/event; 0 fallback mặt khác.
- **RELBUG-27:** Dưới 18/blocked/no-contact không vào casual/FWB/have sex.
- **RELBUG-28:** Rút lại đồng thuận dừng cảnh, không tạo intimacy outcome/contact giả.
- **RELBUG-29:** Điểm quan hệ cộng ít, giảm lặp, có trần; lưu danh bạ không farm điểm/tiền.
- **RELBUG-30:** Fuzz tối thiểu 1.000 chuỗi quan hệ ngẫu nhiên đạt 0 mất NPC, 0 orphan, 0 duplicate contact.

## 9. Invariant và cổng điểm

### 9.1. Invariant cứng

1. **0 mất NPC** sau match/chat sâu/hẹn/casual/FWB/dating/marriage/ex/block/ghost.
2. **0 orphan** trong contact/relationship/chat/memory/pregnancy/timeline.
3. **0 duplicate contact** cho cùng owner/person.
4. **0 identity mismatch** giữa các surface của cùng NPC.
5. **0 outcome reroll** khi reload/skip/bấm đúp/revert cùng nhánh.
6. **0 contact giả**: chưa commit hoặc NPC từ chối liên lạc thì không báo đã lưu.
7. **0 xóa lặng lẽ** khi migration/import/quota reset/filter danh bạ.

### 9.2. Gate >8,5

- Còn một ca tái hiện mất danh bạ sau tình một đêm: quan hệ tối đa **8,0**, không tuyên bố >8,5.
- Chỉ qua gate khi repro gốc + 15 ca UI + fuzz 1.000 chuỗi đều đạt invariant, desktop/mobile, reload/revert/import thật.
- Report phải tách: đã lái UI kiểm chứng / mới code-test / chưa đạt; kèm số person/contact/relationship/chat/memory trước-sau và orphan count.

## 10. Việc builder phải làm theo thứ tự

1. Tái hiện bug gốc và ghi log graph trước/sau scene, trước/sau reload.
2. Chỉ rõ nguyên nhân thật trong 12 nhóm ở mục 1.1; không vá bằng cách chỉ sửa filter nếu dữ liệu đã mất.
3. Hợp nhất graph một nguồn sự thật, materialize person, transaction nguyên tử, idempotency, revision chống ghi đè.
4. Sửa Danh bạ thành view từ graph, hiện Casual/FWB/ex/blocked đúng nhóm, tìm kiếm không dấu.
5. Migration/repair orphan cho save cũ; import/export graph closure.
6. Lái 15 ca UI desktop/mobile, fuzz 1.000 chuỗi, nộp screenshot/log/invariant.
7. Review lại điểm quan hệ; chưa đủ bằng chứng thì giữ trần 8,0.
