# Hệ lượt hành động tương tác câu hỏi–đáp án và đối thoại NPC nhiều lượt — “Một Đời”

Ngày thiết kế: 21/12/2026  
Phạm vi: quan hệ, gia đình, công việc, học tập, sức khỏe, shopping, khám phá, pháp lý và creator.  
Mục tiêu: **mỗi lượt hành động có ý nghĩa đều phải có một khoảnh khắc tương tác dạng câu hỏi/tình huống và đáp án để người chơi chọn**, thay vì bấm nút rồi nhận một dòng kết quả khô. Các trao đổi với NPC cũng phải diễn ra nhiều lượt, có phản ứng, ký ức và hệ quả tiếp nối.

Tài liệu này là chuẩn thiết kế/nghiệm thu cho builder. Không sửa artifact trong nhiệm vụ này.

---

## 1. Nguyên tắc sản phẩm

### 1.1. Không còn hành động “bấm là xong”

Mọi hành động tiêu tốn lượt, thời gian, tiền, năng lượng hoặc làm thay đổi trạng thái quan trọng phải mở một **Interaction Turn**:

1. Bối cảnh ngắn: đang ở đâu, với ai, chuyện gì vừa xảy ra.
2. Câu hỏi hoặc lời thoại của NPC/hệ thống.
3. 2–5 đáp án có sắc thái và đánh đổi khác nhau.
4. Phản ứng ngay của NPC/môi trường.
5. Hệ quả nhìn thấy được: tiền, thời gian, chỉ số, quan hệ, KPI, sức khỏe, danh tiếng, ký ức.
6. Có thể tiếp tục thêm 1–4 lượt đối thoại, hoặc kết thúc bằng một mốc rõ ràng và gợi ý hành động tiếp theo.

Ví dụ, “Tặng quà” không chỉ trừ tiền và cộng điểm thân thiết. NPC phải hỏi vì sao tặng, người chơi chọn cách nói, NPC phản ứng theo tính cách/sở thích/hoàn cảnh, rồi ký ức về món quà được lưu để callback sau này.

### 1.2. Câu hỏi không nhất thiết là trắc nghiệm kiến thức

“Câu hỏi–đáp án” gồm nhiều dạng:

- NPC hỏi trực tiếp: “Anh/chị thật sự muốn gì ở mối quan hệ này?”
- Tình huống cần quyết định: “Sếp giao thêm việc khi KPI đã quá tải. Bạn xử lý thế nào?”
- Đàm phán: “Người bán giảm 5% nếu trả ngay. Bạn chốt hay thương lượng tiếp?”
- Kiểm tra kỹ năng/phỏng vấn: câu hỏi chuyên môn có đáp án đúng/sai một phần.
- Đọc tín hiệu xã hội: chọn cách đáp phù hợp với tâm trạng NPC.
- Lựa chọn đạo đức/pháp lý: báo cáo, che giấu, thương lượng, rời đi.
- Hỏi thông tin: người chơi chủ động hỏi NPC về gia đình, công việc, quá khứ, mong muốn.
- Mini-quiz học tập/y tế/tài chính, nhưng không biến mọi tương tác thành bài kiểm tra.

### 1.3. Không có một đáp án luôn đúng

Trừ câu hỏi kiến thức khách quan, mỗi đáp án nên có lợi ích và cái giá:

- Chân thành: tăng tin tưởng, nhưng có thể làm NPC khó xử.
- Hài hước: giảm căng thẳng, nhưng có thể bị xem là né tránh.
- Thẳng thắn: rõ ranh giới, nhưng dễ gây xung đột.
- Im lặng/hoãn: tránh leo thang, nhưng để lại hiểu lầm.
- Chi tiền: giải quyết nhanh, nhưng tạo lệ thuộc hoặc giảm dự phòng.
- Mạo hiểm: cơ hội lớn, rủi ro pháp lý/sức khỏe/quan hệ.

NPC khác nhau phải phản ứng khác nhau với cùng một đáp án. Một người thích thẳng thắn, người khác cần dịu dàng; một sếp trọng KPI, sếp khác trọng quy trình.

### 1.4. Đối thoại phải nhớ

Mỗi lựa chọn quan trọng tạo ký ức có cấu trúc:

- Ai đã nói/làm gì.
- Trong bối cảnh nào.
- Sắc thái: ấm áp, lạnh lùng, né tránh, táo bạo, kiểm soát, hào phóng, thất hứa.
- NPC cảm thấy thế nào.
- Lời hứa/nợ/ân tình/xung đột nào được tạo ra.
- Khi nào có thể callback.

NPC không được quên ngay sau khi đóng panel. Lần gặp sau, NPC có thể nhắc lại đúng chuyện cũ, thay đổi thái độ hoặc chủ động nhắn tin.

### 1.5. Nhịp chơi không bị kéo dài vô ích

Tương tác sâu nhưng phải nhanh:

- Hành động thường: 1 câu hỏi, 3 đáp án, 1 phản ứng.
- Hành động quan trọng: 2–4 lượt đối thoại.
- Bước ngoặt: 3–6 lượt, có thể tạm dừng và tiếp tục sau.
- Hành động lặp lại nhỏ: biến thể ngắn, không ép đọc lại đoạn dài.
- Người chơi có thể chọn “Đáp nhanh” ở một số hành động quen thuộc, nhưng vẫn phải chọn sắc thái/hướng xử lý; không có nút bỏ qua toàn bộ hệ quả.
- Đồng hồ realtime tự pause khi đang ở câu hỏi quan trọng; tốc độ chậm mặc định không gây phạt vì đọc.

---

## 2. Mô hình Interaction Turn

### 2.1. Các loại lượt

| Loại | Mục đích | Số lượt gợi ý | Ví dụ |
|---|---|---:|---|
| `quick_choice` | Hành động thường ngày | 1 | Chọn cách chào hàng xóm |
| `dialogue` | Trao đổi với NPC | 2–5 | Hẹn hò, xin lỗi, thương lượng |
| `interview` | Phỏng vấn/test/casting | 3–8 | Xin việc, casting diễn viên |
| `negotiation` | Đàm phán giá/lương/điều kiện | 2–5 | Mua nhà, xin tăng lương |
| `care` | Chăm sóc sức khỏe/gia đình | 2–4 | Khám bệnh, chăm con |
| `crisis` | Biến cố/khẩn cấp | 2–6 | Tai nạn, scandal, bị điều tra |
| `romance` | Quan hệ/hẹn hò/thân mật | 2–6 | Tỏ tình, cầu hôn, đặt ranh giới |
| `legal` | Pháp lý/tòa án/tù | 2–6 | Làm việc với luật sư, cải tạo |
| `creator` | Nội dung/fan/thương hiệu | 2–5 | Livestream, xử lý fan quá khích |
| `exploration` | Địa điểm/người lạ/môi trường | 1–4 | Cafe, gym, du lịch |

### 2.2. Vòng đời một lượt

```text
Chọn hành động
  → kiểm tra điều kiện/khóa
  → chọn bối cảnh + NPC + câu hỏi phù hợp trạng thái
  → hiển thị avatar/scene/lời thoại
  → người chơi chọn đáp án
  → tính phản ứng NPC + hệ quả tức thì
  → NPC hỏi tiếp / đưa lựa chọn mới / kết thúc
  → ghi ký ức, timeline, lịch hẹn/hậu quả trì hoãn
  → trả người chơi về đúng màn hình trước đó
```

### 2.3. Trạng thái phiên đối thoại

Mỗi phiên cần lưu được để reload, save/revert và tiếp tục sau:

- `sessionId`, `interactionId`, `domain`, `actionId`.
- Nhân vật chính, NPC tham gia, địa điểm, ngày giờ game.
- Node hiện tại, lịch sử câu hỏi/đáp án đã chọn.
- Điểm tạm thời: thiện cảm, căng thẳng, tin tưởng, đàm phán, KPI, rủi ro.
- Điều kiện đã khóa/mở trong phiên.
- Hệ quả đã áp dụng, tránh áp dụng hai lần khi reload.
- Seed để reload không reroll kết quả.
- Trạng thái: đang mở, tạm dừng, hoàn thành, bỏ dở, hết hạn.

---

## 3. Schema dữ liệu

Schema dưới đây là chuẩn logic; builder có thể ánh xạ sang TypeScript/Zod hoặc cấu trúc tương đương, nhưng không được bỏ các trường cốt lõi.

### 3.1. Interaction definition

```ts
type InteractionDomain =
  | "relationship"
  | "family"
  | "career"
  | "education"
  | "health"
  | "shopping"
  | "exploration"
  | "legal"
  | "creator";

interface InteractionDefinition {
  id: string;
  version: number;
  domain: InteractionDomain;
  actionIds: string[];
  title: string;
  kind:
    | "quick_choice"
    | "dialogue"
    | "interview"
    | "negotiation"
    | "care"
    | "crisis"
    | "romance"
    | "legal"
    | "creator"
    | "exploration";

  trigger: {
    minAge?: number;
    maxAge?: number;
    locations?: string[];
    timeOfDay?: Array<"morning" | "afternoon" | "evening" | "night">;
    relationshipStages?: string[];
    requiredFlags?: string[];
    forbiddenFlags?: string[];
    cooldownGameDays?: number;
    oncePerNpc?: boolean;
    weight: number;
  };

  participants: {
    requiredRoles: string[];      // partner, parent, boss, doctor, seller...
    optionalRoles?: string[];
    minNpcCount: number;
    maxNpcCount: number;
  };

  presentation: {
    sceneId?: string;
    cameraPreset?: string;
    lightingPreset?: string;
    npcAnimation?: string;
    npcExpression?: string;
    backgroundImageId?: string;
    iconId: string;
  };

  startNodeId: string;
  nodes: Record<string, DialogueNode>;
  completion: {
    summaryTemplate: string;
    timelineCategory: string;
    nextActionHints?: string[];
  };
}
```

### 3.2. Dialogue node

```ts
interface DialogueNode {
  id: string;
  speaker: "npc" | "player" | "narrator" | "system";
  speakerRole?: string;

  contextText?: LocalizedText;
  prompt: LocalizedText;          // câu hỏi/lời thoại chính
  promptVariants?: PromptVariant[];

  choices: DialogueChoice[];      // thường 2–5 lựa chọn
  allowFreeText?: boolean;        // chỉ khi có kiểm duyệt/phân loại an toàn
  timeout?: {
    gameMinutes: number;
    defaultChoiceId?: string;
    pauseRealtime: boolean;
  };

  onEnterEffects?: Effect[];
  presentation?: {
    expression?: string;
    animation?: string;
    cameraPreset?: string;
    lightingPreset?: string;
  };
}

interface PromptVariant {
  id: string;
  when: Condition[];
  text: LocalizedText;
  weight: number;
  cooldownGameDays?: number;
}
```

### 3.3. Choice/đáp án

```ts
interface DialogueChoice {
  id: string;
  label: LocalizedText;           // câu người chơi nói/làm
  shortLabel?: LocalizedText;     // nhãn ngắn cho mobile
  tone: ChoiceTone;
  intent: string;                 // apologize, negotiate, flirt, refuse...

  visibleWhen?: Condition[];
  enabledWhen?: Condition[];
  lockedReason?: LocalizedText;   // vì sao khóa, cách mở
  unlockHint?: LocalizedText;

  costs?: {
    money?: number;
    gameMinutes?: number;
    energy?: number;
    actionPoints?: number;
    itemIds?: string[];
  };

  skillCheck?: {
    skillId: string;
    difficulty: number;
    modifiers?: string[];
    successNodeId: string;
    partialNodeId?: string;
    failureNodeId: string;
    showChance: boolean;
  };

  immediateEffects?: Effect[];
  delayedEffects?: DelayedEffect[];
  memoryWrites?: MemoryWrite[];
  npcReaction: NpcReactionRule[];
  nextNodeId?: string;
  endsInteraction?: boolean;
  requiresConfirmation?: boolean;
  confirmationText?: LocalizedText;
}
```

### 3.4. Sắc thái lựa chọn

```ts
type ChoiceTone =
  | "warm"          // ấm áp, quan tâm
  | "honest"        // chân thành, thẳng thắn
  | "gentle"        // dịu dàng, tránh làm tổn thương
  | "humorous"      // hài hước
  | "playful"       // trêu đùa, tán tỉnh nhẹ
  | "romantic"      // lãng mạn
  | "bold"          // táo bạo, chủ động
  | "professional"  // chuyên nghiệp, đúng quy trình
  | "analytical"    // lý trí, đưa số liệu
  | "generous"      // hào phóng, chi tiền/cho đi
  | "frugal"        // tiết kiệm, đàm phán
  | "assertive"     // quyết đoán, đặt ranh giới
  | "avoidant"      // né tránh, hoãn
  | "silent"        // im lặng/lắng nghe
  | "apologetic"    // xin lỗi, nhận trách nhiệm
  | "defensive"     // phòng thủ, biện minh
  | "controlling"   // kiểm soát, gây áp lực
  | "risky"         // mạo hiểm
  | "lawful"        // tuân thủ pháp luật/quy trình
  | "unlawful";     // trái luật/mặt tối
```

Quy tắc hiển thị:

- Không cần hiện tên sắc thái cho mọi đáp án, nhưng icon/màu phụ có thể gợi ý.
- Đáp án nguy hiểm/không quay lui phải có cảnh báo rõ.
- Không dùng màu xanh cho đáp án “đúng” và đỏ cho đáp án “sai” trong đối thoại xã hội; màu chỉ báo rủi ro/chi phí/khóa.
- Thứ tự đáp án không cố định vị trí đáp án tốt nhất; có thể xáo trộn có seed nhưng giữ ổn định trong cùng phiên.

### 3.5. Điều kiện và khóa

```ts
interface Condition {
  type:
    | "age"
    | "money"
    | "skill"
    | "education"
    | "certificate"
    | "relationship"
    | "trust"
    | "attraction"
    | "health"
    | "stress"
    | "energy"
    | "reputation"
    | "location"
    | "document"
    | "item"
    | "flag"
    | "consent"
    | "adult_content_opt_in"
    | "difficulty"
    | "npc_trait"
    | "npc_mood"
    | "memory";
  operator: ">=" | "<=" | "==" | "!=" | "in" | "not_in" | "exists";
  value: unknown;
  subject?: "player" | "npc" | "world";
}
```

Ba trạng thái đáp án:

1. **Khả dụng:** bấm được, hiện chi phí/rủi ro chính.
2. **Bị khóa nhưng nhìn thấy:** làm mờ có nhãn, ghi rõ thiếu gì và cách mở. Ví dụ: “Cần chứng chỉ hành nghề”, “Cần 20 triệu”, “NPC chưa đủ tin tưởng”, “Chỉ khi cả hai từ 18 tuổi và đã bật pack 18+”.
3. **Ẩn:** chỉ ẩn khi việc hiện đáp án làm lộ bí mật cốt truyện hoặc không phù hợp tuổi/nội dung. Không ẩn đáp án chỉ vì người chơi chưa đủ tiền/kỹ năng nếu đó là mục tiêu có thể phấn đấu.

### 3.6. Phản ứng NPC

```ts
interface NpcReactionRule {
  when?: Condition[];
  weight: number;
  text: LocalizedText;
  expression:
    | "neutral" | "happy" | "shy" | "sad" | "angry"
    | "surprised" | "worried" | "affectionate" | "suspicious"
    | "tired" | "proud" | "embarrassed";
  animation?: string;
  relationshipDelta?: {
    closeness?: number;
    attraction?: number;
    trust?: number;
    respect?: number;
    jealousy?: number;
    resentment?: number;
    commitment?: number;
  };
  npcMoodDelta?: {
    happiness?: number;
    stress?: number;
    energy?: number;
    anger?: number;
  };
  nextNodeId?: string;
  memoryTags?: string[];
}
```

Phản ứng phải tính từ:

- Tính cách NPC: hướng nội/hướng ngoại, nhạy cảm, thẳng thắn, hài hước, kiểm soát, tham vọng, tiết kiệm, lãng mạn.
- Giá trị: gia đình, tiền bạc, danh dự, tự do, đạo đức, tôn giáo/văn hóa, sự nghiệp.
- Trạng thái hiện tại: mood, mệt, stress, bệnh, đang bận, vừa trải qua biến cố.
- Quan hệ: giai đoạn, thân thiết, tin tưởng, hấp dẫn, ghen, nợ ân tình, xung đột cũ.
- Bối cảnh: nơi riêng tư/công cộng, có người thứ ba, giờ giấc, địa điểm, quốc gia/văn hóa.
- Lịch sử: lời hứa, thất hứa, quà, lần cãi nhau, lần giúp đỡ, lần từ chối.
- Độ khó: NPC khó tính hơn, ít tha thứ hơn, đòi hỏi cao hơn ở Khó/Sinh tồn, nhưng vẫn có logic.

### 3.7. Hiệu ứng và ký ức

```ts
interface Effect {
  type:
    | "money" | "stat" | "skill" | "relationship" | "health"
    | "kpi" | "reputation" | "inventory" | "document"
    | "schedule" | "flag" | "legal_risk" | "creator_metric";
  target: string;
  delta?: number;
  setValue?: unknown;
  reason: LocalizedText;
}

interface DelayedEffect {
  afterGameDays: number;
  effects: Effect[];
  storyletId?: string;
  cancelIf?: Condition[];
}

interface MemoryWrite {
  subjectNpcId: string;
  type:
    | "promise" | "broken_promise" | "gift" | "conflict"
    | "support" | "romantic_moment" | "boundary" | "secret"
    | "debt" | "favor" | "humiliation" | "achievement"
    | "work_feedback" | "medical_advice" | "legal_event";
  summary: LocalizedText;
  emotionalValence: number;       // -100..100
  importance: number;             // 0..100
  tags: string[];
  callbackAfterGameDays?: [number, number];
  expiresAfterGameDays?: number;
}
```

---

## 4. Quy tắc chọn câu hỏi theo trạng thái

### 4.1. Bộ chọn nội dung

Khi người chơi chọn một hành động, engine không bốc câu hỏi hoàn toàn ngẫu nhiên. Điểm ưu tiên gồm:

```text
score =
  độ khớp hành động
+ độ khớp tuổi/giai đoạn đời
+ độ khớp địa điểm/giờ/mùa
+ độ khớp NPC/quan hệ/tính cách
+ độ khớp tiền/sức khỏe/stress/KPI/danh tiếng
+ callback ký ức đến hạn
+ tính mới/chưa lặp
+ trọng số storylet
- phạt cooldown
- phạt nội dung vừa xuất hiện
- phạt xung đột điều kiện/ranh giới
```

Các câu hỏi callback quan trọng được ưu tiên hơn câu hỏi thường. Ví dụ NPC từng được hứa giúp chuyển nhà; khi đến ngày hẹn, câu hỏi đầu tiên phải nhắc lời hứa đó thay vì chào hỏi chung chung.

### 4.2. Biến thể theo trạng thái

Cùng một hành động phải có nhiều biến thể:

- NPC vui, buồn, mệt, giận, ghen, bệnh, đang bận.
- Người chơi giàu, thiếu tiền, stress cao, bệnh, nổi tiếng, có án tích.
- Quan hệ mới quen, bạn thân, người yêu, vợ/chồng, ex.
- Địa điểm riêng tư, nơi làm việc, bệnh viện, cafe, nhà gia đình.
- Quốc gia/văn hóa/ngôn ngữ khác nhau.
- Có/không có người thứ ba chứng kiến.

Không được chỉ thay tên NPC vào một câu mẫu duy nhất.

### 4.3. Câu hỏi chủ động từ người chơi

Ngoài đáp án cho NPC, nhiều hành động cần cho người chơi chọn câu muốn hỏi:

- Hỏi về cảm xúc: “Dạo này bạn có ổn không?”
- Hỏi về quá khứ: “Điều gì khiến bạn rời thành phố cũ?”
- Hỏi về tương lai: “Bạn muốn sống ở đâu trong 5 năm tới?”
- Hỏi về ranh giới: “Điều gì khiến bạn khó chịu nhất khi hẹn hò?”
- Hỏi chuyên môn: “Rủi ro lớn nhất của dự án này là gì?”
- Hỏi y tế: “Triệu chứng này có cần xét nghiệm thêm không?”
- Hỏi pháp lý: “Nếu ký thỏa thuận này, tôi mất quyền gì?”

NPC có thể trả lời đầy đủ, trả lời một phần, né tránh, nói dối nếu có động cơ, hoặc từ chối vì chưa đủ tin tưởng. Thông tin học được phải lưu vào hồ sơ/ký ức và dùng cho lựa chọn sau.

---

## 5. Mẫu theo từng lĩnh vực

### 5.1. Quan hệ và hẹn hò

Mọi hành động quan hệ phải có tương tác hỏi–đáp, gồm làm quen, nhắn tin, hẹn cafe, tặng quà, cho tiền, tỏ tình, xác nhận bạn trai/bạn gái, sống chung, cầu hôn, hôn nhân, have sex, sinh con, ngoại tình, chia tay và làm hòa.

#### Làm quen qua app/cafe

NPC: “Hồ sơ của bạn ghi thích đi bộ đường dài. Lần gần nhất bạn đi đâu?”

Đáp án:

- Chân thành: kể chuyến đi thật, hỏi lại sở thích của NPC.
- Hài hước: đùa về việc lạc đường, giảm căng thẳng.
- Táo bạo: “Đi với tôi cuối tuần này không?” — chỉ khả dụng khi NPC có tín hiệu cởi mở; nếu không, NPC có thể thấy vội.
- Né tránh: trả lời ngắn, ít cơ hội match/tiếp tục.
- Hỏi ngược: tìm hiểu mục đích quan hệ của NPC.

#### Tặng quà

NPC: “Sao tự nhiên tặng mình món này?”

Đáp án:

- Ấm áp: “Vì mình nhớ bạn từng nhắc đến nó.” Tăng tin tưởng nếu đúng sở thích/ký ức.
- Lãng mạn: gắn món quà với kỷ niệm chung.
- Hào phóng: nhấn mạnh giá trị món quà; NPC tiết kiệm có thể khó xử.
- Né tránh: “Thấy hợp thì mua thôi.” Ít cảm xúc hơn.
- Kiểm soát: “Nhận rồi thì cuối tuần phải đi với mình.” Giảm tin tưởng, tạo ký ức áp lực.

#### Cho tiền/vay tiền

NPC: “Mình ngại lắm… bạn chắc chắn muốn giúp mình khoản này chứ?”

Đáp án:

- Cho không điều kiện.
- Cho vay có ngày trả rõ ràng.
- Hỗ trợ một phần, cùng lập kế hoạch.
- Từ chối nhưng giới thiệu việc làm/nguồn hỗ trợ.
- Đặt điều kiện tình cảm/kiểm soát — rủi ro quan hệ, danh tiếng và pháp lý tùy bối cảnh.

Hệ thống phải ghi nợ/ân tình, lịch trả, phản ứng khi trả đúng hạn/trễ/quỵt và callback sau này.

#### Tỏ tình/xác nhận quan hệ

NPC: “Bạn muốn chúng ta là gì của nhau?”

Đáp án:

- Bạn trai/bạn gái chính thức.
- Tìm hiểu thêm, chưa độc quyền.
- Chỉ làm bạn.
- FWB/quan hệ mở nếu cả hai trưởng thành và đồng thuận rõ.
- Hoãn trả lời, cần thời gian.
- Chia tay/dừng lại.

NPC có thể đồng ý, từ chối, đề nghị điều kiện, hỏi về độc quyền, gia đình, tiền bạc, con cái hoặc tương lai trước khi quyết định.

#### Cầu hôn

Trước cầu hôn phải có ít nhất một chuỗi tương tác:

1. Chọn nhẫn/shopping và ngân sách.
2. Chọn bối cảnh: riêng tư, gia đình, nơi kỷ niệm, công cộng.
3. NPC hỏi hoặc thể hiện cảm xúc.
4. Người chơi chọn lời cầu hôn: lãng mạn, giản dị, hài hước, thực tế về tương lai.
5. NPC đồng ý/từ chối/hoãn dựa trên tình cảm, tin tưởng, tài chính, gia đình, mục tiêu sống và ký ức.
6. Nếu đồng ý: chọn ngày cưới, ngân sách, khách mời, đăng ký kết hôn.
7. Nếu từ chối: quan hệ có thể tiếp tục, rạn nứt hoặc chia tay; ký ức không bị xóa.

#### Have sex và sinh con

Chỉ khi mọi bên từ 18 tuổi, pack 18+ đã opt-in và đồng thuận rõ ràng. Tương tác tập trung vào giao tiếp, ranh giới và hệ quả, fade-to-black:

NPC: “Mình muốn gần bạn hơn, nhưng mình cần biết bạn có thoải mái không.”

Đáp án:

- Đồng thuận, dùng biện pháp an toàn.
- Đồng thuận, muốn có con nếu cả hai đã thống nhất.
- Chỉ ôm/gần gũi, chưa quan hệ.
- Hoãn vì mệt/stress/chưa sẵn sàng.
- Từ chối và đặt ranh giới.
- Hỏi NPC về mong muốn/giới hạn.

Sau đó có aftercare, nhắn tin sáng hôm sau, nguy cơ mang thai/STI nếu không an toàn, test thai, khám thai, quyết định nuôi con, chi phí, gia đình hai bên và chăm con. Ép buộc hoặc phớt lờ ranh giới không bao giờ được thưởng.

#### Ngoại tình/chia tay/làm hòa

- NPC nghi ngờ hỏi trực tiếp; người chơi thú nhận, chối, đổ lỗi, im lặng hoặc đề nghị trị liệu/cố vấn.
- Bằng chứng/ký ức quyết định NPC tin hay không.
- Chia tay có lựa chọn nói trực tiếp, nhắn tin, nhờ người khác, biến mất/ghosting; mỗi cách ảnh hưởng danh tiếng, ký ức và khả năng gặp lại.
- Làm hòa cần xin lỗi cụ thể, bồi thường, thay đổi hành vi và thời gian; không chỉ bấm “xin lỗi” là reset quan hệ.

### 5.2. Gia đình

Hành động với cha mẹ, ông bà, anh chị em, con cái, họ hàng và người giám hộ đều có hỏi–đáp.

Ví dụ cha/mẹ hỏi:

> “Con định bao giờ ổn định? Ba/mẹ không muốn ép, nhưng nhà mình đang lo.”

Đáp án:

- Chia sẻ kế hoạch thật.
- Hỏi cha mẹ đang lo điều gì nhất.
- Hài hước giảm căng thẳng.
- Né tránh/đổi chủ đề.
- Phản ứng gay gắt.
- Đề nghị hỗ trợ tài chính/chăm sóc đổi lại sự tin tưởng.

Biến thể gia đình phải phản ánh hoàn cảnh: đủ cha mẹ, chỉ cha/mẹ, mồ côi ở với ông bà, gia đình nuôi/ghép, cha mẹ ly hôn/tái hôn, người thân bệnh, tranh chấp thừa kế, chăm sóc người già, con cái tuổi teen.

Tương tác với con:

- Em bé: chọn cách dỗ, cho ăn, đưa đi khám; NPC người chăm sóc/bác sĩ đặt câu hỏi.
- Trẻ nhỏ: hỏi chuyện trường lớp, bạn bè, nỗi sợ.
- Thiếu niên: riêng tư, điện thoại, hẹn hò, học tập, nổi loạn.
- Con trưởng thành: tiền bạc, nghề nghiệp, hôn nhân, chăm sóc cha mẹ già.

Không dùng đối thoại tình dục/hẹn hò người lớn với trẻ em. Tương tác trẻ em tập trung chăm sóc, học tập, an toàn và cảm xúc phù hợp tuổi.

### 5.3. Công việc và nghề nghiệp

#### Phỏng vấn xin việc

Phỏng vấn gồm nhiều câu, không chỉ một lần tung xúc xắc:

1. Giới thiệu bản thân.
2. Câu chuyên môn theo ngành.
3. Tình huống KPI/khủng hoảng.
4. Làm việc nhóm/xung đột.
5. Đạo đức/pháp lý.
6. Lương, thời gian, địa điểm, thăng tiến.
7. Câu hỏi ngược cho nhà tuyển dụng.

Mỗi đáp án có điểm kỹ năng, văn hóa công ty, trung thực và tự tin. Thiếu bằng cấp/chứng chỉ là hard gate hoặc làm giảm mạnh cơ hội; phỏng vấn tốt không xóa yêu cầu bắt buộc của nghề có giấy phép.

#### KPI và nhiệm vụ

Sếp: “Dự án chậm hai ngày. Em giải thích thế nào và cần gì để kịp hạn?”

Đáp án:

- Nhận trách nhiệm, đưa kế hoạch phục hồi.
- Đưa số liệu nguyên nhân và đề nghị thêm nguồn lực.
- Xin gia hạn, chấp nhận giảm thưởng.
- Đổ lỗi đồng nghiệp.
- Tăng ca, đổi sức khỏe/stress lấy KPI.
- Đề nghị cắt phạm vi, bảo vệ chất lượng.

Kết quả ảnh hưởng KPI, đánh giá, quan hệ sếp/đồng nghiệp, burnout và cơ hội thăng chức.

#### Diễn viên/ca sĩ/creator nghề biểu diễn

- Casting: chọn cách diễn, trả lời đạo diễn, xử lý quên thoại, tương tác bạn diễn.
- Đóng phim A/B/C: chọn vai, lịch quay, training, truyền thông, quan hệ đoàn phim.
- Ca sĩ: chọn bài, luyện thanh, xử lý sự cố sân khấu, fan, hợp đồng.
- Mỗi dự án có nhiều lượt tương tác, không chỉ cộng danh tiếng sau một nút bấm.

#### Danh sách nhân viên NPC

Bấm vào nhân viên trong công ty phải mở đối thoại theo vai trò/level:

- Sếp: KPI, thăng chức, nghỉ phép, xung đột.
- Đồng cấp: hợp tác, cạnh tranh, chia sẻ thông tin.
- Cấp dưới: giao việc, mentor, đánh giá, kỷ luật.
- Nhân sự: phúc lợi, khiếu nại, hợp đồng.
- Khách hàng: nhu cầu, phàn nàn, đàm phán.

NPC nhân viên có level, phòng ban, KPI, tham vọng, ký ức và có thể thăng chức/nghỉ việc.

### 5.4. Học tập

Hành động học không chỉ cộng điểm trí tuệ:

- Giáo viên hỏi câu kiến thức.
- Bạn học rủ bỏ tiết, học nhóm, gian lận, làm dự án.
- Chọn phương pháp học: đọc, luyện đề, học nhóm, gia sư, thực hành.
- Thi cử: câu hỏi theo môn, áp lực thời gian, lựa chọn bỏ câu/kiểm tra lại.
- Đại học/chứng chỉ: chọn ngành, học phí, vay tiền, thực tập, luận văn, networking.
- Thanh nhạc/võ/ngôn ngữ/kỹ năng mềm: huấn luyện viên sửa lỗi, chọn cường độ, chấn thương/mệt, biểu diễn/thi đấu.

Đáp án sai trong học tập nên có phản hồi dạy lại, không chỉ phạt điểm. Người chơi có thể học lại với chi phí thời gian/tiền.

### 5.5. Sức khỏe và bệnh viện

#### Khám bệnh

Bác sĩ: “Triệu chứng bắt đầu từ khi nào? Gần đây bạn có sốt, mất ngủ hoặc dùng thuốc gì không?”

Đáp án:

- Khai thật đầy đủ.
- Chỉ nói triệu chứng chính.
- Giấu thói quen/thuốc đang dùng.
- Hỏi nguyên nhân và mức nguy hiểm.
- Hỏi chi phí/bảo hiểm trước xét nghiệm.
- Từ chối xét nghiệm, chọn theo dõi.

Kết quả ảnh hưởng độ chính xác chẩn đoán, chi phí, thời gian, nguy cơ biến chứng và niềm tin bác sĩ.

#### Điều trị/thư giãn

- Chọn thuốc, phẫu thuật, vật lý trị liệu, thay đổi lối sống, y học bổ trợ an toàn, chờ đợi.
- Thư giãn: spa, du lịch ngoại ô, thiền, thể thao nhẹ, gặp bạn bè; NPC hỏi về stress và ranh giới.
- Burnout/bệnh tâm lý: đối thoại hỗ trợ, không kỳ thị, có lựa chọn chuyên gia, nghỉ ngơi, giảm việc, chia sẻ với người thân.

#### Nguy kịch/tử vong

Tương tác cấp cứu phải có câu hỏi/lựa chọn sinh tử nhưng công bằng:

- Gọi cấp cứu hay tự lái đi viện.
- Báo người thân nào.
- Đồng ý phẫu thuật/chi phí.
- Chọn bệnh viện gần/rẻ/chuyên khoa.
- NPC y tá/bác sĩ hỏi tiền sử, dị ứng, thuốc.
- Người thân quyết định hỗ trợ, hiến máu, ký giấy tờ khi phù hợp.

Không để nhân vật chết âm thầm trong lúc đang chờ người chơi đọc; realtime tự pause ở quyết định nguy kịch.

### 5.6. Shopping và tài sản

Mua sắm phải là tương tác, không chỉ bấm mua:

- Người bán hỏi nhu cầu/ngân sách.
- Chọn xem thông số, dùng thử/lái thử, hỏi bảo hành, trả góp.
- Đàm phán giá, đổi trả, mua kèm phụ kiện.
- Mua quà: hỏi NPC bán hàng gợi ý, nhưng sở thích người nhận mới quyết định hiệu quả.
- Mua nhẫn/nhà/xe: nhiều lượt kiểm tra, giấy tờ, vay, bảo hiểm, rủi ro lừa đảo.
- Thời trang/trang sức/công cụ/điện tử/nội thất: thử, phối đồ, so sánh, hỏi người đi cùng.

Ví dụ mua laptop:

> Nhân viên: “Bạn dùng máy cho học, làm việc, game hay dựng video?”

Đáp án dẫn tới cấu hình, giá, hiệu năng, pin, bảo hành và công dụng gameplay khác nhau. Chọn sai nhu cầu không khóa cứng nhưng gây lãng phí/kém hiệu quả.

### 5.7. Khám phá và địa điểm

Mỗi địa điểm có NPC và câu hỏi đúng bối cảnh:

- Nhà của tôi: người thân/hàng xóm hỏi thăm, sửa nhà, dọn phòng, tiếp khách.
- Cafe: barista, người lạ, bạn hẹn, làm việc từ xa.
- Gym: huấn luyện viên hỏi mục tiêu, chấn thương, mức tạ.
- Trường học: giáo viên, bạn học, bảo vệ, câu lạc bộ.
- Bệnh viện: tiếp tân, y tá, bác sĩ, bệnh nhân khác.
- Casino/đua xe/đua ngựa: nhân viên, người chơi khác, giới hạn tuổi/pháp lý, cảnh báo nghiện/nợ.
- Sân bay/visa: nhân viên kiểm tra giấy tờ, hải quan, hành khách.
- Du lịch: hướng dẫn viên, người địa phương, thương lượng giá, an toàn, ngôn ngữ.
- Bar/club: kết bạn/hẹn hò người lớn, ranh giới, an toàn, đồ uống.
- Chợ/siêu thị: mặc cả, chất lượng hàng, người quen.

Địa điểm không có NPC phù hợp vẫn có tình huống môi trường: thời tiết đổi, mất đồ, gặp sự cố, chọn đường, giúp người lạ.

### 5.8. Pháp lý, mặt tối và tù

- Luật sư hỏi sự thật, bằng chứng, mục tiêu hòa giải hay kiện.
- Cảnh sát/điều tra: hợp tác, im lặng theo quyền, gọi luật sư, khai gian có rủi ro.
- Tòa án: trình bày, nhận tội, thương lượng, bồi thường, kháng cáo.
- Mặt tối: NPC giao việc, hỏi lòng trung thành, chia tiền, nguy cơ bị phản bội/điều tra.
- Tù/cải tạo: quản giáo, bạn tù, lao động, học nghề, thăm nuôi, kỷ luật, giảm án.
- Sau tù: xin việc, lý lịch, tái hòa nhập, kỳ thị, người thân tha thứ.

Nội dung trái luật có hệ quả rõ, không hướng dẫn phạm tội thật. Lựa chọn hợp pháp luôn tồn tại trừ tình huống cưỡng bức đã được báo trước.

### 5.9. Creator, mạng xã hội và livestream

- Fan hỏi trong livestream; chọn trả lời, né, đùa, đặt ranh giới.
- Thương hiệu đàm phán hợp đồng, yêu cầu nội dung, độc quyền, tiền.
- Đồng nghiệp creator collab, cạnh tranh, drama, leak.
- Nền tảng cảnh báo thuật toán, bản quyền, khóa tài khoản.
- Creator 18+ chỉ người lớn opt-in: fan trả phí, custom request trong giới hạn, ranh giới, leak, gia đình/đồng nghiệp phát hiện, sức khỏe tinh thần.
- Bán hàng/affiliate: khách hỏi sản phẩm, khiếu nại, hoàn tiền, quảng cáo trung thực hay thổi phồng.

Mỗi lượt livestream/bán hàng có câu hỏi từ khán giả/khách và đáp án ảnh hưởng doanh thu, uy tín, follower, stress và rủi ro pháp lý.

---

## 6. Chống lặp, chống farm và cân bằng

### 6.1. Chống lặp nội dung

- Mỗi interaction/node/variant có cooldown theo NPC, địa điểm và toàn cục.
- Không lặp cùng câu mở đầu với cùng NPC trong khoảng thời gian ngắn nếu không có lý do callback.
- Ghi lịch sử chủ đề đã nói; giảm điểm câu hỏi vừa dùng, tăng điểm chủ đề mới hoặc ký ức đến hạn.
- Biến thể mở đầu theo mood, giờ, địa điểm, quan hệ và sự kiện gần nhất.
- Đáp án giống nhau lặp lại cho hiệu quả giảm dần: khen, tặng quà, xin lỗi, nhắn tin, training, livestream, bán hàng.
- NPC nhận ra hành vi máy móc: “Dạo này bạn cứ nói đúng một câu đó.”
- Seed ổn định trong phiên; reload không đổi câu hỏi/đáp án/kết quả để farm.
- Revert tạo nhánh mới và ghi dấu đã dùng quay lại thời gian; không xóa ký ức của nhánh cũ.

### 6.2. Chống farm quan hệ/chỉ số

- Mỗi hành động tốn thời gian/năng lượng/lượt; không spam vô hạn trong một ngày.
- NPC có lịch trình, giờ yên lặng, mức mệt và giới hạn tiếp xúc.
- Quà/tiền không mua đứt tình cảm; hiệu quả phụ thuộc sở thích, hoàn cảnh, tần suất và động cơ.
- Xin lỗi không reset xung đột nếu chưa thay đổi hành vi/bồi thường.
- Khen/tán tỉnh lặp lại có thể gây khó chịu hoặc bị xem là quấy rối.
- Training/KPI có mệt, chấn thương, bão hòa kỹ năng và đánh giá thật.
- Shopping đàm phán có giới hạn; người bán có thể từ chối, tăng giá hoặc mất thiện cảm.
- Creator/bán hàng có bão hòa khán giả, thuật toán, khiếu nại và chi phí.

### 6.3. Độ khó

| Yếu tố | Dễ | Thường | Khó | Sinh tồn |
|---|---|---|---|---|
| NPC tha thứ | Cao | Trung bình | Thấp | Rất thấp nhưng có logic |
| Câu hỏi bẫy/xung đột | Ít | Vừa | Nhiều | Nhiều, hệ quả nặng |
| Kiểm tra kỹ năng | Ngưỡng thấp | Chuẩn | Cao | Cao + cạnh tranh |
| Chi phí sai lầm | Nhẹ | Vừa | Nặng | Rất nặng, có đường phục hồi |
| Callback thất hứa | Nhắc nhẹ | Ảnh hưởng quan hệ | Ảnh hưởng lớn | Có thể mất cơ hội quan trọng |
| Cảnh báo rủi ro | Rõ | Rõ | Rõ nhưng ít gợi ý | Rõ, ít cứu trợ |

Độ khó không được biến đáp án thành đoán mò. Thông tin cần thiết để quyết định phải xuất hiện trong bối cảnh, hồ sơ NPC, ký ức hoặc câu hỏi phụ.

### 6.4. Minh bạch hệ quả

Trước khi chọn, hiển thị:

- Chi phí tiền/thời gian/năng lượng chắc chắn.
- Điều kiện khóa và cách mở.
- Rủi ro lớn: pháp lý, sức khỏe, quan hệ, KPI, mang thai, nợ.
- Xác suất kiểm tra kỹ năng nếu game đã công bố cơ chế đó.

Không cần hiện mọi delta ẩn. Sau khi chọn, hiển thị tóm tắt thay đổi chính và lý do NPC phản ứng như vậy.

---

## 7. UI/UX desktop và mobile

### 7.1. Bố cục desktop/landscape

- Scene/diorama hoặc địa điểm ở nền, nhân vật chính và NPC hiện rõ.
- Panel đối thoại ở phải 320–420px hoặc thẻ dưới giữa tùy loại tương tác.
- Avatar NPC lớn, tên, vai trò, tuổi/giai đoạn quan hệ, mood/biểu cảm.
- Câu hỏi/lời thoại ở trên, bối cảnh ngắn phía trên câu hỏi.
- Đáp án dạng thẻ dọc, mỗi thẻ có:
  - Câu nói/hành động.
  - Icon sắc thái hoặc loại hành động.
  - Chi phí/rủi ro/điều kiện khóa.
  - Gợi ý ngắn nếu cần, không lộ đáp án đúng.
- Lịch sử 2–4 lượt gần nhất có thể thu gọn; không để panel thành tường chữ.
- Thanh trạng thái phiên khi cần: thiện cảm, căng thẳng, đàm phán, KPI, sức khỏe, thời gian còn lại.
- Nút đóng/hoãn chỉ hiện khi hợp lý; đóng giữa chừng phải ghi hậu quả bỏ dở nếu NPC đang chờ.

### 7.2. Mobile

- Bottom sheet tối đa khoảng 70–85% chiều cao, scene/avatar vẫn thấy phía trên.
- Đáp án xếp dọc, vùng bấm tối thiểu khoảng 44px, chữ không bị bóp.
- Không scroll lồng nhiều lớp; chỉ vùng đáp án/lịch sử cuộn khi thật cần.
- Đồng hồ rút gọn nhưng vẫn thấy pause/tốc độ.
- Nút Sống tiếp không bị che ngoài ý muốn; khi đối thoại quan trọng mở, nút chính chuyển thành trạng thái chờ quyết định.
- Avatar, tên NPC và câu hỏi luôn nhìn thấy khi cuộn đáp án.
- Hỗ trợ giảm chuyển động, tương phản cao, cỡ chữ lớn.

### 7.3. Phản hồi sau lựa chọn

Sau mỗi đáp án:

1. NPC đổi biểu cảm/animation và nói phản ứng.
2. Hiển thị delta chính bằng chip/toast: tiền, thời gian, quan hệ, KPI, sức khỏe, danh tiếng.
3. Nếu có ký ức/lời hứa/lịch hẹn, hiện biểu tượng và tóm tắt.
4. Nếu còn lượt tiếp, câu hỏi mới xuất hiện mượt, không reload scene.
5. Nếu kết thúc, hiện tóm tắt 2–4 dòng và nút hành động tiếp theo.

Không dùng popup chồng popup. Một phiên đối thoại chỉ có một lớp quyết định tại một thời điểm, trừ xác nhận hành động không quay lui.

### 7.4. Truy cập và ngôn ngữ

- Hỗ trợ bàn phím: phím số chọn đáp án, Enter xác nhận khi cần, Esc hoãn/đóng nếu được phép.
- Focus rõ ràng, thứ tự tab logic, nhãn đọc màn hình cho avatar/biểu cảm/chi phí/khóa.
- Không chỉ dùng màu để báo khóa/rủi ro; luôn có icon và chữ.
- Văn bản địa phương hóa theo quốc gia/ngôn ngữ NPC; có thể hiện bản dịch khi nhân vật chưa biết ngôn ngữ.
- Tên, đại từ, cách xưng hô thay đổi theo tuổi, quan hệ, văn hóa và mức thân thiết.
- Tránh khuôn mẫu giới tính/quốc tịch; tính cách cá nhân quan trọng hơn nhãn nhóm.

---

## 8. Tích hợp hệ thống

### 8.1. Realtime và lượt hành động

- Mở câu hỏi quan trọng: tự pause realtime.
- Câu hỏi thường: có thể chạy chậm, nhưng không phạt người chơi vì đọc.
- Mỗi đáp án có thể tốn phút/giờ game; hiển thị trước.
- NPC có lịch trình: nếu đối thoại kéo dài, NPC có thể phải đi làm/đi học/ngủ và đề nghị tiếp tục sau.
- Sự kiện đến hạn trong lúc đối thoại được xếp hàng, không chen ngang trừ khẩn cấp.
- Tốc độ Pause/0.25x/0.5x/1x/2x/4x/16x không làm đổi kết quả của cùng lựa chọn.

### 8.2. Save, revert và timeline

- Lưu phiên đang mở, node hiện tại, lịch sử đáp án, seed và hệ quả đã áp dụng.
- Reload tiếp tục đúng câu hỏi, không reroll NPC phản ứng.
- Revert về checkpoint trước phiên tạo nhánh mới; lịch sử nhánh cũ vẫn xem được.
- Mỗi phiên quan trọng tạo mốc timeline: ngày giờ, tuổi, địa điểm, NPC, câu hỏi chính, đáp án đã chọn, hệ quả.
- Life Recap dùng ảnh/avatar/scene của mốc quan trọng như cầu hôn, sinh con, thăng chức, nguy kịch, ly hôn, ra tù.

### 8.3. Điện thoại và danh bạ

- Chat trong điện thoại dùng cùng engine đối thoại, nhưng nhịp ngắn hơn và có trạng thái đã đọc/đang nhập/chưa trả lời.
- NPC chủ động nhắn có lý do: nhớ chuyện cũ, mời hẹn, xin giúp, ghen, chúc mừng, cảnh báo.
- Giới hạn inbox, giờ yên lặng, chặn/báo cáo, ranh giới 18+.
- Từ chat có thể chuyển thành hẹn gặp, gọi điện, tặng quà, cho tiền, cầu hôn hoặc chia tay khi đủ điều kiện.
- Danh bạ lưu nguồn gặp, chủ đề đã nói, sở thích học được, lời hứa, nợ/ân tình và lịch hẹn.

### 8.4. Stage Director

Metadata đối thoại điều khiển:

- Camera cận mặt, hai người, toàn cảnh địa điểm.
- Ánh sáng ấm/lạnh/căng thẳng/lãng mạn/bệnh viện/tòa án.
- Biểu cảm và animation NPC: nói, cười, ngại, giận, khóc, suy nghĩ, rời đi.
- Vị trí NPC, khoảng cách thân mật, người thứ ba.
- Âm thanh môi trường nếu có, nhưng không bắt buộc để hiểu nội dung.

Stage Director không được che đáp án hoặc làm chậm thao tác. Khi WebGL yếu, fallback avatar 2D/ảnh bìa vẫn giữ đủ đối thoại.

---

## 9. Khối lượng nội dung tối thiểu cho nghiệm thu

Đây là mức sàn để vòng mở rộng không bị nhạt, không phải giới hạn cuối:

| Lĩnh vực | Interaction tối thiểu | Biến thể câu hỏi tối thiểu |
|---|---:|---:|
| Quan hệ/hẹn hò | 40 | 160 |
| Gia đình/con cái | 30 | 120 |
| Công việc/phỏng vấn/KPI | 40 | 180 |
| Học tập/kỹ năng | 25 | 100 |
| Sức khỏe/bệnh viện/thư giãn | 25 | 100 |
| Shopping/tài sản | 25 | 100 |
| Khám phá/địa điểm | 35 | 140 |
| Pháp lý/mặt tối/tù | 25 | 100 |
| Creator/mạng xã hội/bán hàng | 25 | 100 |
| **Tổng** | **270** | **1.100** |

Mỗi interaction quan trọng có ít nhất:

- 3 đáp án khác sắc thái.
- 2 phản ứng NPC theo tính cách/trạng thái.
- 1 ký ức hoặc hệ quả trì hoãn.
- 1 biến thể callback hoặc điều kiện trạng thái.

Nội dung có thể dùng template biến thể, nhưng không được chỉ thay tên/địa điểm vào cùng một đoạn văn.

---

## 10. Ví dụ schema rút gọn

```json
{
  "id": "rel_gift_reason_v1",
  "domain": "relationship",
  "actionIds": ["give_gift"],
  "kind": "dialogue",
  "trigger": {
    "minAge": 13,
    "relationshipStages": ["acquaintance", "friend", "dating", "partner", "spouse"],
    "cooldownGameDays": 14,
    "weight": 10
  },
  "startNodeId": "ask_reason",
  "nodes": {
    "ask_reason": {
      "id": "ask_reason",
      "speaker": "npc",
      "speakerRole": "recipient",
      "prompt": {
        "vi": "Sao tự nhiên bạn tặng mình món này?"
      },
      "choices": [
        {
          "id": "remembered_preference",
          "label": { "vi": "Vì mình nhớ bạn từng nhắc là thích nó." },
          "tone": "warm",
          "intent": "show_attention",
          "enabledWhen": [
            { "type": "memory", "operator": "exists", "value": "npc_preference_known" }
          ],
          "lockedReason": { "vi": "Bạn chưa biết sở thích này của NPC." },
          "npcReaction": [
            {
              "weight": 10,
              "text": { "vi": "Bạn nhớ cả chuyện nhỏ vậy sao? Mình vui thật đấy." },
              "expression": "affectionate",
              "relationshipDelta": { "closeness": 4, "trust": 3 }
            }
          ],
          "memoryWrites": [
            {
              "subjectNpcId": "$recipient",
              "type": "gift",
              "summary": { "vi": "Được tặng món quà đúng sở thích và cảm thấy được lắng nghe." },
              "emotionalValence": 70,
              "importance": 55,
              "tags": ["gift", "attentive"],
              "callbackAfterGameDays": [30, 180]
            }
          ],
          "endsInteraction": true
        },
        {
          "id": "casual",
          "label": { "vi": "Thấy hợp với bạn nên mình mua thôi." },
          "tone": "gentle",
          "intent": "casual_gift",
          "npcReaction": [
            {
              "weight": 10,
              "text": { "vi": "Cảm ơn bạn. Mình sẽ giữ cẩn thận." },
              "expression": "happy",
              "relationshipDelta": { "closeness": 2 }
            }
          ],
          "endsInteraction": true
        },
        {
          "id": "controlling",
          "label": { "vi": "Nhận rồi thì cuối tuần này phải đi với mình đấy." },
          "tone": "controlling",
          "intent": "pressure_date",
          "npcReaction": [
            {
              "weight": 10,
              "text": { "vi": "Mình cảm ơn, nhưng mình không thích bị đặt điều kiện như vậy." },
              "expression": "suspicious",
              "relationshipDelta": { "trust": -4, "resentment": 3 }
            }
          ],
          "memoryWrites": [
            {
              "subjectNpcId": "$recipient",
              "type": "boundary",
              "summary": { "vi": "Cảm thấy món quà đi kèm áp lực hẹn hò." },
              "emotionalValence": -55,
              "importance": 65,
              "tags": ["gift", "pressure", "boundary"]
            }
          ],
          "endsInteraction": true
        }
      ]
    }
  }
}
```

---

## 11. Thứ tự triển khai

### Đợt 1 — Engine và luồng cốt lõi

- Schema interaction/node/choice/condition/effect/memory.
- Phiên đối thoại lưu/reload/seed/chống áp dụng hệ quả hai lần.
- UI desktop/mobile, avatar NPC, đáp án khóa, chi phí/rủi ro, phản ứng và delta.
- Quan hệ, gia đình, công việc/phỏng vấn/KPI, sức khỏe, shopping cơ bản.
- Chống lặp/cooldown/giảm hiệu quả farm.

### Đợt 2 — Chiều sâu NPC và callback

- Tính cách/giá trị/mood/lịch trình NPC ảnh hưởng phản ứng.
- Ký ức, lời hứa, nợ/ân tình, xung đột, callback chủ động nhắn.
- Học tập, khám phá, creator, pháp lý/tù.
- Stage Director camera/biểu cảm/animation.
- Timeline/Life Recap/danh bạ/điện thoại tích hợp.

### Đợt 3 — Cân bằng và mở rộng nội dung

- Đạt khối lượng nội dung tối thiểu ở mục 9.
- Mô phỏng nhiều seed/độ khó, đo lặp nội dung và farm chỉ số.
- Kiểm tra mobile, WebGL yếu, accessibility, save/revert/nhánh.
- Bổ sung biến thể văn hóa/quốc gia/ngôn ngữ và nghề chuyên sâu.

---

## 12. Acceptance tests

Mã kiểm chứng dùng tiền tố `DLG-`.

### Engine và lượt hành động

- [ ] **DLG-01:** Mọi hành động tiêu tốn lượt/tiền/thời gian/năng lượng trong quan hệ, gia đình, công việc, học tập, sức khỏe, shopping, khám phá, pháp lý và creator đều mở Interaction Turn có câu hỏi/tình huống và đáp án.
- [ ] **DLG-02:** Không có hành động quan trọng nào chỉ bấm nút rồi cộng/trừ chỉ số mà không có lựa chọn.
- [ ] **DLG-03:** Hành động thường có 1 lượt hỏi–đáp; hành động quan trọng có 2–6 lượt và kết thúc bằng tóm tắt hệ quả.
- [ ] **DLG-04:** Người chơi có thể chọn câu hỏi chủ động trong các bối cảnh phù hợp, không chỉ trả lời NPC.
- [ ] **DLG-05:** Mỗi câu hỏi thường có 2–5 đáp án khác sắc thái/đánh đổi; không có đáp án xã hội luôn đúng trong mọi NPC/trạng thái.
- [ ] **DLG-06:** Đáp án bị khóa vẫn hiển thị khi là mục tiêu phấn đấu, ghi rõ thiếu điều kiện và cách mở.
- [ ] **DLG-07:** Chi phí tiền/thời gian/năng lượng và rủi ro lớn hiển thị trước khi chọn.
- [ ] **DLG-08:** Hành động không quay lui có xác nhận riêng và không bị kích hoạt nhầm.
- [ ] **DLG-09:** Reload giữa phiên tiếp tục đúng node, lịch sử đáp án và seed; hệ quả không áp dụng hai lần.
- [ ] **DLG-10:** Revert về checkpoint trước phiên tạo nhánh mới, giữ lịch sử nhánh cũ và ghi dấu quay lại thời gian.

### NPC, phản ứng và ký ức

- [ ] **DLG-11:** NPC có avatar/model, tên, vai trò, mood/biểu cảm nhất quán trong đối thoại, danh bạ, chat, công ty, gia phả và storylet.
- [ ] **DLG-12:** Cùng một đáp án tạo phản ứng khác nhau theo tính cách, giá trị, mood, quan hệ và bối cảnh NPC.
- [ ] **DLG-13:** NPC có thể đồng ý, từ chối, hoãn, đặt ranh giới, ghosting, chặn/báo cáo khi phù hợp.
- [ ] **DLG-14:** Lựa chọn quan trọng ghi ký ức có loại, cảm xúc, mức quan trọng, tag và thời điểm callback.
- [ ] **DLG-15:** NPC nhắc lại lời hứa, quà, xung đột, ân tình hoặc bí mật đúng ngữ cảnh sau thời gian.
- [ ] **DLG-16:** NPC chủ động nhắn/bắt chuyện có lý do từ ký ức, lịch trình, mục tiêu hoặc biến cố; không spam inbox.
- [ ] **DLG-17:** Thông tin học được từ câu hỏi chủ động lưu vào hồ sơ NPC và mở/đổi lựa chọn sau.
- [ ] **DLG-18:** NPC nói dối/né tránh chỉ khi có động cơ/tính cách/bí mật; người chơi có cách kiểm chứng qua ký ức, người khác hoặc bằng chứng.
- [ ] **DLG-19:** Quan hệ nhiều chiều thay đổi đúng: thân thiết, hấp dẫn, tin tưởng, tôn trọng, ghen, oán giận, cam kết không gộp thành một điểm duy nhất.
- [ ] **DLG-20:** Đóng/bỏ dở đối thoại khi NPC đang chờ tạo hệ quả hợp lý, không reset quan hệ.

### Quan hệ và gia đình

- [ ] **DLG-21:** Làm quen qua app/cafe có hỏi–đáp, match/từ chối, lưu danh bạ và diễn biến tiếp.
- [ ] **DLG-22:** Tặng quà, cho tiền, vay tiền, shopping cùng nhau đều có câu hỏi của NPC và đáp án khác sắc thái.
- [ ] **DLG-23:** Tỏ tình/xác nhận bạn trai-bạn gái có lựa chọn độc quyền, tìm hiểu thêm, bạn bè, FWB/quan hệ mở người lớn, hoãn hoặc dừng.
- [ ] **DLG-24:** Cầu hôn gồm chọn nhẫn/bối cảnh/lời cầu hôn, NPC đồng ý/từ chối/hoãn và hệ quả ký ức.
- [ ] **DLG-25:** Hôn nhân gồm đăng ký, lễ cưới, tài sản, gia đình hai bên, mâu thuẫn, ngoại tình, ly hôn và quyền nuôi con.
- [ ] **DLG-26:** Have sex chỉ khả dụng khi mọi bên từ 18 tuổi, pack 18+ opt-in và đồng thuận rõ; có ranh giới, an toàn/tránh thai, aftercare và fade-to-black.
- [ ] **DLG-27:** Mang thai/sinh con có test thai, khám thai, chi phí, sinh em bé sơ sinh, khai sinh, gia phả, di truyền và chăm con.
- [ ] **DLG-28:** Gia đình nhiều hoàn cảnh có đối thoại riêng: chỉ cha/mẹ, mồ côi ông bà, gia đình nuôi/ghép, ly hôn/tái hôn, thừa kế, chăm người già.
- [ ] **DLG-29:** Tương tác con cái phù hợp tuổi, không xuất hiện nội dung hẹn hò/tình dục người lớn với trẻ em.
- [ ] **DLG-30:** Ngoại tình, chia tay, làm hòa có bằng chứng/ký ức, lựa chọn thú nhận/né tránh/xin lỗi và hệ quả dài hạn.

### Công việc, học tập và sức khỏe

- [ ] **DLG-31:** Phỏng vấn xin việc có nhiều câu theo ngành, test/casting khi phù hợp, feedback đậu/trượt và gợi ý cải thiện.
- [ ] **DLG-32:** Thiếu bằng cấp/chứng chỉ/giấy phép bắt buộc bị khóa hoặc loại rõ ràng; phỏng vấn tốt không xóa hard gate nghề có giấy phép.
- [ ] **DLG-33:** KPI/nhiệm vụ có bối cảnh sếp/đồng nghiệp/khách hàng, lựa chọn đánh đổi và ảnh hưởng đánh giá/thăng chức/PIP.
- [ ] **DLG-34:** Danh sách nhân viên NPC theo phòng ban/level bấm vào được và đối thoại đúng vai trò sếp/đồng cấp/cấp dưới/nhân sự.
- [ ] **DLG-35:** Diễn viên có casting, đóng nhiều phim A/B/C, training, giao tiếp đạo diễn/bạn diễn/agent và filmography.
- [ ] **DLG-36:** Học tập có câu hỏi kiến thức, bạn học/giáo viên, thi cử, chứng chỉ/đại học, kỹ năng mềm/cứng, thanh nhạc/võ và phản hồi khi sai.
- [ ] **DLG-37:** Khám bệnh có bác sĩ/y tá hỏi triệu chứng/tiền sử/thuốc, lựa chọn khai thật/giấu/hỏi chi phí và ảnh hưởng chẩn đoán.
- [ ] **DLG-38:** Điều trị, thư giãn, burnout và bệnh tâm lý có lựa chọn chi phí/thời gian/rủi ro, không kỳ thị và có đường phục hồi.
- [ ] **DLG-39:** Nguy kịch/cấp cứu tự pause realtime, có lựa chọn bệnh viện/chi phí/phẫu thuật/người thân và kết quả sống/di chứng/tử vong minh bạch.
- [ ] **DLG-40:** NPC bác sĩ/y tá/huấn luyện viên/giáo viên nhớ lịch sử điều trị/học tập và callback đúng lúc.

### Shopping, khám phá, pháp lý và creator

- [ ] **DLG-41:** Shopping có người bán hỏi nhu cầu/ngân sách, dùng thử/lái thử, đàm phán, bảo hành/trả góp và công dụng gameplay.
- [ ] **DLG-42:** Mua quà/nhẫn/nhà/xe có nhiều lượt tương tác, giấy tờ/vay/bảo hiểm/rủi ro lừa đảo khi phù hợp.
- [ ] **DLG-43:** Khám phá từng địa điểm có NPC/câu hỏi đúng bối cảnh; Nhà của tôi, cafe, gym, trường, bệnh viện, sân bay, casino và du lịch không dùng chung một mẫu thoại.
- [ ] **DLG-44:** Pháp lý có luật sư/cảnh sát/tòa án hỏi–đáp, lựa chọn hợp pháp, bằng chứng, thương lượng, bồi thường và hệ quả lý lịch.
- [ ] **DLG-45:** Mặt tối/tù/cải tạo có NPC giao việc, quản giáo/bạn tù/thăm nuôi, kỷ luật, giảm án và tái hòa nhập.
- [ ] **DLG-46:** Creator/livestream/bán hàng/affiliate có fan/khách/thương hiệu hỏi–đáp, ảnh hưởng doanh thu, uy tín, follower, stress và rủi ro.
- [ ] **DLG-47:** Creator 18+ chỉ người lớn opt-in, có ranh giới fan/custom request/leak/scandal và không hiển thị nội dung tình dục explicit trên model.
- [ ] **DLG-48:** Casino/đua xe/đua ngựa khóa theo tuổi/quốc gia/pháp lý, có cảnh báo nợ/nghiện và lựa chọn dừng/rời đi.

### Chống lặp, cân bằng và UI

- [ ] **DLG-49:** Cùng hành động với cùng NPC không lặp nguyên câu mở đầu liên tục; cooldown và biến thể trạng thái hoạt động.
- [ ] **DLG-50:** Khen, tặng quà, xin lỗi, nhắn tin, training, livestream và bán hàng lặp lại cho hiệu quả giảm dần, NPC nhận ra hành vi máy móc.
- [ ] **DLG-51:** Reload không reroll câu hỏi, phản ứng NPC hoặc kết quả kiểm tra kỹ năng.
- [ ] **DLG-52:** Độ khó Dễ/Thường/Khó/Sinh tồn thay đổi ngưỡng, hệ quả và mức tha thứ nhưng không biến đáp án thành đoán mò.
- [ ] **DLG-53:** Desktop hiển thị scene/avatar/câu hỏi/đáp án rõ, panel không che nhân vật và không thành tường chữ.
- [ ] **DLG-54:** Mobile dùng bottom sheet, đáp án vùng bấm tối thiểu khoảng 44px, không tràn ngang/scroll lồng, avatar/câu hỏi luôn thấy.
- [ ] **DLG-55:** Đáp án khóa/rủi ro/chi phí có icon và chữ, không chỉ dựa vào màu; hỗ trợ bàn phím, focus, Esc và giảm chuyển động.
- [ ] **DLG-56:** Sau mỗi đáp án, NPC đổi biểu cảm/phản ứng và UI hiện delta chính cùng ký ức/lịch hẹn nếu có.
- [ ] **DLG-57:** Realtime tự pause ở câu hỏi quan trọng; tốc độ 0.25x–16x không đổi kết quả cùng lựa chọn và không làm mất sự kiện.
- [ ] **DLG-58:** Timeline ghi mốc đối thoại quan trọng gồm NPC, địa điểm, đáp án, hệ quả và liên kết checkpoint/Life Recap.
- [ ] **DLG-59:** Khối lượng nội dung đạt tối thiểu 270 interaction và 1.100 biến thể câu hỏi, hoặc builder báo rõ phần chưa đạt thay vì tuyên bố đủ.
- [ ] **DLG-60:** Lái UI thật trên nhiều đời mẫu chứng minh quan hệ, gia đình, công việc, học tập, sức khỏe, shopping, khám phá, pháp lý và creator đều có hỏi–đáp nhiều lượt, phản ứng NPC và ký ức/callback.

---

## 13. Điều kiện nghiệm thu tổng thể

Vòng triển khai chỉ đạt khi:

1. Người chơi không còn gặp hành động quan trọng dạng bấm nút nhận kết quả khô.
2. Mỗi lượt hành động có câu hỏi/tình huống và đáp án có sắc thái, chi phí, điều kiện khóa và đánh đổi.
3. NPC phản ứng theo character, avatar/biểu cảm, tính cách, mood, quan hệ và ký ức.
4. Đối thoại nhiều lượt nối được sang hành động tiếp theo, lịch hẹn, hậu quả trì hoãn và callback.
5. Chống lặp/farm hoạt động; reload/revert không reroll hoặc phá ký ức.
6. Desktop/mobile đọc và bấm được, realtime tự pause đúng lúc.
7. Builder báo số interaction/biến thể thực tế, test DLG đạt/chưa đạt và bằng chứng lái UI, không chỉ liệt kê tính năng.
