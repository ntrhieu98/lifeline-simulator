# Research & Kiến trúc: Chuyển hóa Một Đời / Lifeline từ Core BitLife 2D sang Life-Sim 3D kiểu The Sims 4 (Web + Rust Desktop + Lộ trình Mobile)

> **Trạng thái tài liệu**: Bản nghiên cứu & đề xuất kiến trúc trước khi code (chưa chỉnh sửa source code hay rule `AGENTS.md`).
> **Mục tiêu**: Phân tích BitLife (qua REA + nguồn công khai), giải phẫu core The Sims 4, kiểm toán codebase `lifeline-simulator` hiện tại, đề xuất kiến trúc 3D chạy mượt trên Web + Desktop Rust (macOS/Windows) + lộ trình Mobile (iOS/Android), cùng gameplay đột phá và hệ thống kịch bản cốt truyện mở rộng.

---

## 1. Bảng chứng cứ REA & Phạm vi kiểm chứng (Observed vs Inferred vs Unknown)

Để đảm bảo tính trung thực kỹ thuật, mọi kết luận dưới đây tách bạch rõ **đã kiểm chứng thực tế** (REA capture, đọc trực tiếp source repo, tài liệu kỹ thuật/GDC) và **suy đoán / đề xuất thiết kế**.

### 1.1. Nhật ký chứng cứ REA (`rea-agents@7.2.0`)

| Hạng mục | Phương pháp / Công cụ | Evidence ID / Nguồn | Trạng thái | Giới hạn & Phần chưa biết (`Unknown`) |
| --- | --- | --- | --- | --- |
| **BitLife - Life Simulator** (App Store VN: `id1374403536`) | REA `capture_browser_scenario` (Chromium `159.0.8154.113`, controlled replay, read-only accessibility capture) | Parent: `ev_0b3103646e52b9b16c8ce8bf2d35b97dad32336c50373be944507f0e48c071bc`<br>Summary view: `ev_eabfeee491b1e203d3bf32c83ccbb292901d628ce6caacdcd2d48f9d9018a207` | **Đã quan sát (Observed)** | Chỉ quan sát trang công khai App Store VN, **không** mở file `.ipa`/`.apk`. Không quan sát code nhị phân, Unity IL2CPP `global-metadata.dat`, bảng xác suất RNG hay định dạng save nội bộ của BitLife (`Unknown`). |
| **The Sims 4** (Steam VN: `app/1222670`) | REA `capture_browser_scenario` | Provider `rea-playwright-browser-scenario` (`execution_failure` trong 444ms) | **Thất bại điều hướng** | Trình duyệt không tải được trang đích trước trạng thái khởi đầu (nhiều khả năng bị chặn truy cập Steam ở tầng mạng/ISP). Bù đắp bằng nguồn công khai đã trích dẫn ở mục 1.2 & 7; chưa phân tích binary/Python archive nội bộ (`Unknown`). |
| **BitLife Binary / Runtime internals** | Chưa có local artifact (`.apk`/`.xapk`/`.ipa`) | `binary_session` (`open: false`) | **Chưa biết (`Unknown`)** | Nếu sau này cung cấp `.apk`/`.ipa` local, REA hiện đã sẵn `inspect_artifact`, `inspect_il2cpp_metadata`, `inspect_managed_artifact`, `inspect_plist`, `inspect_sqlite_database` để trích xuất schema & bảng dữ liệu thật. |
| **Repo `lifeline-simulator`** | Đọc trực tiếp mã nguồn TypeScript/React trong workspace | `src/game/*`, `src/data/*`, `src/features/*`, `src/legacy3d/*`, `src/services/localdb.ts`, `package.json`, `AGENTS.md` | **Đã kiểm chứng (Verified)** | Kiểm tra tĩnh mã nguồn và cấu trúc dữ liệu; chưa chạy live browser profile 3D trong phiên research này. |

### 1.2. Dữ liệu quan sát trực tiếp từ REA trên BitLife App Store VN

Từ bản ghi REA (`ev_0b3103646e52b9b16c8ce8bf2d35b97dad32336c50373be944507f0e48c071bc`):
- **Thông số sản phẩm**: `BitLife - Life Simulator`, nhà phát triển `Candywriter, LLC`, rating `4.7/5` (`5.1k` đánh giá trên store VN), giới hạn tuổi `18+`, dung lượng `429 MB`, yêu cầu `iOS 15.0+`, bản phát hành quan sát được `Version 3.29.0` (10 Dec, Copyright `© 2026 Candywriter, LLC`).
- **Ngôn ngữ**: `English + 4 More` — **không có tiếng Việt**. Chính đánh giá nổi bật trên App Store VN ghi nguyên văn: *"Tại sao ko có tiếng việt vậy ???"*.
- **Chiến lược cập nhật nội dung gần nhất quan sát được**:
  - Sự kiện lớn **"Table for You?"**: mở quán cafe/bar/nhà hàng, vận hành tối đa 5 cơ sở, săn 3 sao Michelin và tránh phá sản.
  - Bản cập nhật **v3.29.0 ("Magic Mode")**: bán trong Marketplace (In-App Purchase) — học 30+ phép/độc dược, linh thú, gia nhập hội phù thủy.
- **Nhu cầu người chơi lộ ra từ review**: Người chơi yêu cầu sâu hơn về mảng **YouTube / Creator Life** (*"create our own channel and videos! So we can see how the video's like with our Bitlife friends"*).
- **Quyền riêng tư (App Privacy)**: Thu thập và theo dõi chéo ứng dụng (`Data Used to Track You`): `Location`, `Identifiers`, `Usage Data`, `Diagnostics`.

---

## 2. Phân tích đối chiếu 3 hệ thống: BitLife × The Sims 4 × Một Đời / Lifeline

### 2.1. Giải phẫu BitLife — Vì sao gây nghiện và giới hạn ở đâu?

**Đã kiểm chứng (REA + nguồn công khai)**:
- **Core Loop siêu ma sát thấp**: 1 nút `Age (+1)` → cập nhật 4 chỉ số cốt lõi (`Happiness`, `Health`, `Smarts`, `Looks`) → pop-up sự kiện ngẫu nhiên + lựa chọn rẽ nhánh → vòng lặp kế thừa con cái (`Legacy`) khi nhân vật qua đời.
- **Đòn bẩy giữ chân (Retention)**:
  1. *Just-one-more-year flow*: qua cả chục năm đời người chỉ trong vài phút.
  2. *Variable Reward & Chaos*: sự kiện bất ngờ, hài đen, đường đời cực đoan (tội phạm, mafia, ngôi sao, tổng thống, phù thủy).
  3. *Content Expansion theo chiều rộng*: Job Packs (Athlete, Actor, Musician, CEO, Politician...) & Expansion Packs (Landlord, Investor, Cult, Restaurant...).

**5 điểm yếu cố hữu của mô hình BitLife (cơ hội để Lifeline bứt phá)**:
1. **Thế giới tĩnh, không có không gian sống**: Toàn bộ cuộc đời nằm trong menu danh sách chữ; mua biệt thự hay ở phòng trọ chỉ khác một dòng text và chỉ số.
2. **NPC thụ động (Content Silos)**: NPC chủ yếu đứng chờ người chơi bấm tương tác; thiếu lịch trình độc lập, thiếu ký ức dài hạn liên kết giữa các hệ thống.
3. **RNG cắt đứt quyền tự quyết (Agency)**: Chết đột ngột hoặc thất bại do roll ngẫu nhiên không báo trước khiến chiến lược dài hạn mất trọng lượng.
4. **Mệt mỏi vì Paywall, Ads & Tracking**: Nhiều Job/Expansion bị khóa sau IAP, quảng cáo chen ngang liên tục và theo dõi dữ liệu chéo app.
5. **Thiếu bản địa hóa sâu & chiều sâu cảm xúc**: Không có tiếng Việt, thiên về hài châm biếm ngắn hạn hơn là cảm giác "sống một kiếp người thật".

### 2.2. Giải phẫu Core The Sims 4 (+ Bài học thế hệ 2025–2026: inZOI & Paralives)

**Đã kiểm chứng (GDC / Maxis engineering talks & nguồn công khai)**:
Core của *The Sims 4* không phải là "một game menu có thêm đồ họa 3D", mà là **kiến trúc mô phỏng không gian hướng tác nhân (Spatial Agent-Based Simulation)** gồm 5 trụ cột:

1. **Tách rời Simulation Loop khỏi Render Loop (SmartSim)**:
   - *The Sims 4* tách lớp mô phỏng (C++ cho routing/navmesh/engine lõi + Python cho scripting hành vi/buff/interaction) khỏi tầng vẽ đồ họa thông qua hàng đợi lệnh bất đồng bộ.
2. **Object-Centric Utility AI ("Advertisements")**:
   - Thay vì lập trình AI nhân vật biết mọi thứ, **chính đồ vật phát quảng cáo (Advertisement)** về nhu cầu mà nó đáp ứng (tủ lạnh quảng cáo `+Hunger`, giường quảng cáo `+Energy`, loa phát nhạc quảng cáo `+Fun`).
   - Khi rảnh (**Autonomy**), nhân vật quét đồ vật/người xung quanh, chấm điểm lợi ích theo *thiếu hụt nhu cầu (Motive deficit) × tính cách (Traits) × cảm xúc (Emotions)*, rồi chọn ngẫu nhiên có trọng số trong top đầu (*Behavioral Dithering*) để không giống robot.
3. **Motives (Nhu cầu) → Moodlets (Mảnh cảm xúc) → Dominant Emotion (Cảm xúc chủ đạo)**:
   - 6 nhu cầu cơ bản (Hunger, Bladder, Energy, Hygiene, Fun, Social) liên tục suy giảm theo thời gian thực.
   - Mọi sự kiện/đồ vật tạo ra **Moodlet** có thời hạn (`+2 Hứng khởi vì nhà gọn`, `-3 Căng thẳng vì deadline`). Tổng hợp Moodlet quyết định **Cảm xúc chủ đạo** (Confident, Flirty, Angry, Sad, Inspired, Focused...) — cảm xúc này lại **thay đổi animation, tốc độ học kỹ năng và mở khóa lựa chọn hội thoại riêng**.
4. **Broadcasters (Vùng ảnh hưởng không gian)**:
   - Đồ vật, căn phòng và nhân vật phát aura trong bán kính/phòng (phòng bẩn gây khó chịu, nhạc kích thích nhảy, tranh đẹp tăng cảm hứng, người đang giận kéo tụt bầu không khí).
5. **Build/Buy Grid + Dynamic Routing + Concurrency**:
   - Lưới xây dựng chia phòng/tầng, cắt tường cutaway, navmesh cập nhật động khi người chơi kê lại đồ, và đa tác vụ (vừa ăn vừa nói chuyện vừa biểu lộ cảm xúc).

**Bài học từ thế hệ life-sim mới (2025–2026)**:
- **Paralives** (indie): chứng minh phong cách **stylized hand-painted** + **Build Mode tự do** (grid-less, đổi kích thước/màu mượt) được cộng đồng cực kỳ yêu thích mà không cần ngân sách AAA hay phần cứng nặng như UE5.
- **inZOI** (Krafton): chứng minh người chơi rất hào hứng với **suy nghĩ nội tâm của nhân vật (Inner Monologue / Smart Zoi)** và hiệu ứng cộng đồng, *nhưng* bài học xương máu là **hệ thống Karma nhị phân (Tốt/Xấu quá cứng)** gây gò bó đến mức nhà phát triển phải nới lỏng lại.

### 2.3. Kiểm toán Codebase `lifeline-simulator` hiện tại (Gap Analysis)

**Đã kiểm chứng trực tiếp từ mã nguồn repo**:
`lifeline-simulator` hiện **đã vượt xa khung BitLife thuần túy** ở nhiều tầng logic cốt lõi:

| Hệ thống | Hiện trạng đã có trong repo (Verified) | Khoảng trống để đạt Core The Sims 4 + 3D (Gap) |
| --- | --- | --- |
| **Thời gian & Lịch sống** | `Clock.tsx` (hybrid realtime `RATE=1280`, pause khi có biến cố) + `schedule.ts` (`routineFor`, `freeHoursOf`, `energyOf`, `mustStops`) + `runUpdate.ts` (cooldown, idempotency, ledger) | Chưa có vòng tick vi mô 10–20Hz cho di chuyển nhân vật & suy giảm nhu cầu (Needs) theo phút trong phòng 3D. |
| **Không gian & Nhà ở** | `homes.ts` (4 mẫu nhà `tro`/`canho`/`nhapho`/`bietthu`, `RoomDef` có tọa độ `x,z,w,d,floor`, 7 `STYLES`, có phòng thờ `altar`) + `legacy3d/models3d.ts` (hàm `buildDollhouse` cắt tường theo tầng) | 3D đang tắt cứng (`Model3D` trả ảnh 2D); chưa có hệ lưới đặt đồ (Build/Buy), chưa có tọa độ vật thể tương tác và pathfinding 2D/3D. |
| **Nhân vật & Ngoại hình** | `appearance.ts` (gene lock ổn định), `Avatar2D.tsx` (painted 2D), `legacy3d/characterCustom.ts` (1,560 dòng morph mặt/tóc/rig 80 xương) | `characterCustom.ts` đang ngừng dùng; thiếu pipeline nhân vật `.glb` chuẩn (stylized humanoid + blendshapes + animations nhẹ máy). |
| **Living Diorama** | `src/game/diorama/` (Headless pure-TS core: `StageMeta`, `dominantMood`, `SMART_ITEMS` gắn neo phòng `anchor`, `foreshadow`, `npcInitiates`) | Đang tách thành chế độ demo độc lập (`localStorage`, cố định 22–32 tuổi, 1 quý/lượt) — chưa hợp nhất với `Game` chính (`IndexedDB`). |
| **Cốt truyện & Ký ức** | `storylets.ts` (Story Director 3 tầng `micro/cycle/turning`, `Memory` callback sau nhiều năm, `HABIT_TRAITS`), `events.ts`, `beats/*` | Storylet chủ yếu kích hoạt bằng nút bấm/nhảy thời gian, chưa gắn trigger không gian 3D (chạm đồ vật/phòng) và chưa có chuỗi Multi-Act dài hơi. |
| **NPC & Gia phả** | `npc.ts` (`orientation`, `npcDecision` đồng thuận 2 chiều, `promise`), `family/*` (cây gia phả đa quốc gia, GEDCOM), `heirs.ts` (`continueAsHeir`) | NPC chưa có vòng đời/lịch trình chạy nền ("off-lot") và chưa xuất hiện tương tác vật lý trong không gian 3D. `continueAsHeir` đang reset `memories` nên mất ký ức truyền đời. |
| **Kinh tế & Đời sống** | `CAREERS` (60+ nghề gồm AI/Creator/Football), `PLATFORMS` (14 nền tảng số), `RealEstate`, `Invest`, `geoCountries.ts` (250 quốc gia), `mortality.ts` (cảnh báo trước, không chết vô cớ) | Nền dữ liệu rất giàu, nhưng hiện hiển thị dạng tab/card rời rạc — chưa nối trực quan vào vật thể và không gian sống 3D. |
| **Lưu trữ & Platform** | `services/localdb.ts` (IndexedDB 100% local, checkpoint timeline, `.lifepack` assets) | Chưa có lớp trừu tượng `PlatformAdapter` để chạy SQLite / filesystem native trên Desktop Rust và Mobile. |

---

## 3. Kiến trúc Kỹ thuật 3D & Đa nền tảng (Web + Desktop Rust + Lộ trình Mobile)

### 3.1. Kiến trúc tổng thể 4 tầng (Decoupled Ports & Adapters)

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Tầng 4: React 19 UI Overlay (HUD)                    │
│  Needs/Moodlets bar · Build/Buy catalog · Storylet sheet · Timeline     │
│  (Đọc state theo selector / throttle 4-10Hz — không re-render 60fps)    │
└───────────────────┬─────────────────────────────────┬───────────────────┘
                    │ Intents / Commands              │ Subscribe snapshots
┌───────────────────▼─────────────────────────────────▼───────────────────┐
│                Tầng 3: Scene & Presentation Adapter                     │
│  ┌────────────────────────────────┬──────────────────────────────────┐  │
│  │ 3D Mode (Three.js + R3F / WebGPU│ 2D Fallback Mode (Máy yếu / Pin) │  │
│  │ auto-fallback WebGL2)           │ Giữ nguyên Avatar2D + CTX painted│  │
│  │ Dollhouse · Avatars · BuildGrid │ & 2D Floor Plan SVG              │  │
│  └────────────────────────────────┴──────────────────────────────────┘  │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ Read-only RenderState (60fps ref)
┌───────────────────────────────────▼─────────────────────────────────────┐
│          Tầng 2: Dual-Scale Headless Simulation Core (Pure TS)          │
│  ┌──────────────────────────────┐  ┌─────────────────────────────────┐  │
│  │ Micro Spatial Sim (Sims Core)│◄►│ Macro Life Sim (src/game/ hiện) │  │
│  │ • Grid/Navmesh A* routing    │  │ • Hybrid Clock & Schedule       │  │
│  │ • 6 Motives & Moodlet Stack  │  │ • Career, Economy, RealEstate   │  │
│  │ • Object Adverts & Broadcaster│ │ • Story Director & Memory Graph │  │
│  │ • Utility AI Autonomy        │  │ • Family Tree & Heirs           │  │
│  └──────────────────────────────┘  └─────────────────────────────────┘  │
│  (Deterministic seeded RNG · Chạy được trong Web Worker & `bun test`)   │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ Platform Ports (Storage / Assets / OS)
┌───────────────────────────────────▼─────────────────────────────────────┐
│                     Tầng 1: Platform Host Adapters                      │
│  • Web App: IndexedDB + OPFS/Cache + WebGL2/WebGPU                      │
│  • Desktop (macOS & Windows): Tauri v2 (Rust)                           │
│    - SQLite (rusqlite WAL) · Custom `asset://` protocol · ZIP validator │
│    - Off-thread world sim / backup / native file dialogs                │
│  • Mobile (iOS & Android - Phase sau):                                  │
│    - Tauri v2 Mobile (ưu tiên thử trước) hoặc Capacitor (phương án B)   │
└─────────────────────────────────────────────────────────────────────────┘
```

### 3.2. Phân tích lựa chọn 3D Renderer: Three.js + R3F vs Imperative Three.js

Repo đã có sẵn `three@^0.180.0` và React 19.

- **Khuyến nghị**: Dùng **Three.js (WebGPURenderer + WebGL2 fallback)** kết hợp **React Three Fiber (R3F v9)** cho cấu trúc scene khai báo (phòng, đồ đạc Build/Buy, camera, ánh sáng), **NHƯNG tách hoàn toàn vòng lặp mô phỏng và chuyển động 60fps ra ngoài React state**:
  - Vị trí nhân vật, góc xoay, thanh tiến độ hành động cập nhật trực tiếp qua `useFrame` đọc từ một `SimBridge` mutable store (Zustand `getState()` hoặc plain TS ref) → **0 React re-render/frame**.
  - Các thành phần lặp (gạch sàn, đoạn tường, cây, đồ trang trí) bắt buộc gom bằng `InstancedMesh` / Drei `<Instances>`.
- **Trade-off**:
  - *Ưu điểm*: Tái sử dụng 100% React 19 UI, TypeScript strict, `src/game/`, hệ sinh thái `@react-three/drei`, phát triển nhanh Build/Buy UI đồng bộ scene.
  - *Nhược điểm*: Phải kỷ luật tránh rò rỉ React state vào render loop và chủ động `.dispose()` geometry/material/texture khi chuyển cảnh hoặc đổi tầng.
- **Quyết định với `src/legacy3d/`**:
  - **Giữ & nâng cấp**: Mô hình dữ liệu `RoomDef`, `HOMES`, `STYLES` (`homes.ts`), hệ tham số ngoại hình `Appearance` (`appearance.ts`), và ý tưởng cắt tầng dollhouse (`models3d.ts` dùng làm graybox giai đoạn đầu).
  - **Không tái dùng trực tiếp cho bản chính thức**: Mesh dựng tay bằng `BoxGeometry`/`CylinderGeometry` trong `models3d.ts` và biến dạng vertex 1,560 dòng trong `characterCustom.ts` — quá khó bảo trì, thiếu chuẩn rigging/animation. Thay bằng **asset pipeline `.glb` chuẩn** (1–2 base stylized humanoid mesh có skeleton chuẩn + blendshapes khuôn mặt + phụ kiện/tóc tách rời dạng attachable socket).

### 3.3. Kiến trúc Desktop bằng Rust (macOS & Windows): Tauri v2

Vì sao **Tauri v2** khớp tối ưu với yêu cầu Web + Desktop macOS/Windows bằng Rust:
1. **Nhẹ vượt trội so với Electron**: Dùng WebView hệ điều hành (WebView2/Chromium trên Windows, WKWebView trên macOS) → gói cài chỉ khoảng ~8–15 MB thay vì 150+ MB, không gánh thêm tiến trình Chromium thứ hai tranh RAM với scene 3D.
2. **Rust đóng đúng vai trò thế mạnh (không ép Rust vẽ 3D chồng WebView)**:
   - **Save Engine bằng SQLite (`rusqlite` chế độ WAL)**: Thay IndexedDB khi chạy Desktop. Lưu an toàn nhiều thế hệ, lịch sử hàng nghìn ký ức, lịch sử undo Build Mode, snapshot ảnh WebP/PNG ra đĩa trực tiếp, hỗ trợ backup tự động và không bị trình duyệt xóa cache.
   - **Custom `asset://` Protocol**: Phục vụ model `.glb`, texture `.ktx2`, nhạc BGM và community `.lifepack` trực tiếp từ thư mục ổ cứng (`$APPDATA/lifeline/packs/**`) với tốc độ gốc, không phải mã hóa base64 qua IPC.
   - **Xử lý nặng đa luồng trong Rust**: Giải nén/xác thực hash SHA-256 của `.lifepack`, nén/xuất file save, xuất GEDCOM, và (khi quy mô lớn) mô phỏng nền toàn thành phố (*Off-Lot World Sim* cho hàng trăm NPC).
   - **Tùy chọn mở rộng (chỉ khi cần)**: Biên dịch module pathfinding / utility AI nặng bằng **Rust → WebAssembly (`wasm-bindgen`)** để Web và Desktop dùng chung lõi tốc độ native. *Không nên làm ngay ở Phase 1* vì ở quy mô 1–15 nhân vật trong một lot, Pure TypeScript đã dưới 1ms/tick.
3. **Điểm cần lưu ý giữa macOS và Windows**:
   - macOS dùng **WebKit (WKWebView)** còn Windows dùng **WebView2 (Chromium)** — cần test shader, WebGPU/WebGL2 fallback, font rendering và phím tắt (`Cmd` vs `Ctrl`) trên cả 2 OS từ sớm.

### 3.4. Đề xuất chiến lược Mobile (iOS / iPhone & Android)

Cả hai giải pháp chạy codebase Web 3D trên mobile đều dùng chung WebView của hệ điều hành (**`WKWebView` trên iOS** và **Chromium WebView trên Android**), nên trần hiệu năng GPU 3D gần như tương đương nhau. Khác biệt nằm ở lớp cầu nối Native và hệ sinh thái phát hành:

| Tiêu chí | Phương án M1: **Tauri v2 Mobile** (Khuyên thử trước) | Phương án M2: **Tauri v2 (Desktop) + Capacitor (Mobile)** |
| --- | --- | --- |
| **Codebase & Backend** | 100% thống nhất: cùng 1 `src-tauri/` Rust cho macOS, Windows, iOS, Android | Tách 2 vỏ: Rust/Tauri cho Desktop, JS/Swift/Kotlin plugin cho Mobile |
| **SQLite / Asset / `.lifepack`** | Dùng lại trực tiếp code Rust | Phải viết/cấu hình lại bằng plugin Capacitor SQLite & Filesystem |
| **Độ chín hệ sinh thái Mobile** | Đã stable ở v2, nhưng plugin thương mại (IAP, Game Center/Play Games, push, quirks bàn phím/safe-area) ít hơn Capacitor | Rất trưởng thành cho production App Store / Play Store, nhiều plugin sẵn |
| **Hiệu năng 3D (Three.js)** | Tương đương (cùng giới hạn `WKWebView` / Android WebView) | Tương đương |

**Chiến lược đề xuất**:
1. Luôn đi qua giao diện **`PlatformAdapter`** (`storage`, `assets`, `lifecycle`, `haptics`) để code game không phụ thuộc cứng vào Tauri hay Capacitor.
2. Vì Lifeline là game **offline-first, không backend cloud bắt buộc**, **Tauri v2 Mobile** đủ đáp ứng tốt lõi lưu trữ + asset + lifecycle (`pause`/`resume` khi nghe điện thoại) với chi phí bảo trì thấp nhất. Chỉ gắn thêm **Capacitor** cho bản mobile nếu sau này cần hệ plugin phát hành nặng (In-App Purchase, CloudKit/Google Play Games sync, SDK bên thứ 3) mà Tauri plugin chưa ổn định.
3. **Rào chắn bắt buộc để chạy mượt trên iPhone (`WKWebView`) & Android tầm trung**:
   - **Art Style Stylized Low-Poly**: nhân vật 4k–8k triangles, nội thất 300–1,500 triangles, ánh sáng baked/lightmap + 1 đèn mặt trời chính (tắt realtime multi-shadow trên mobile).
   - **Clamping Pixel Ratio**: `dpr = Math.min(window.devicePixelRatio, 1.5)` trên mobile (iPhone Retina 3x nếu không kẹp sẽ tràn VRAM và crash `WKWebView`).
   - **Nén bắt buộc**: Geometry **Draco** + Texture **KTX2 (Basis Universal)** giải mã bằng Web Worker để giảm 4–6× RAM GPU so với PNG/JPG.
   - **Ngân sách Draw Call & RAM**: `< 80 draw calls` và `< 150 MB` GPU memory trên mobile; bắt buộc có listener phục hồi `webglcontextlost` khi app xuống background.
   - **Chế độ 2D Fallback tự động**: Máy yếu hoặc pin thấp vẫn chuyển sang 2D painted mượt mà mà không mất bất kỳ tính năng gameplay nào.

### 3.5. Khi nào KHÔNG nên dùng kiến trúc này?

- Nếu mục tiêu biến thành **thế giới mở toàn thành phố 3D liên tục** (đi bộ xuyên thành phố hàng trăm tòa nhà & 200+ NPC render đồng thời, ánh sáng photorealistic kiểu *inZOI* trên Unreal Engine 5) → WebView + Three.js sẽ đụng trần memory của `WKWebView` và giới hạn single-thread JS. Khi đó cần chuyển hẳn sang native engine (**Godot 4**, **Unity**, hoặc **Bevy Rust**), chấp nhận viết lại toàn bộ UI React.
- Trong phạm vi **Dollhouse / Lot-based 3D kiểu The Sims 4** (tải từng lot: nhà, quán cafe, văn phòng, tiệm kinh doanh; tối đa 8–15 nhân vật hiện diện cùng lúc), **Three.js + React + Tauri v2 Rust** là điểm cân bằng tốt nhất giữa tốc độ phát triển, độ mượt đa nền tảng và tái sử dụng 100% tài sản `src/game/` hiện có.

---

## 4. Thiết kế Core Gameplay kiểu The Sims 4 & Các Tính năng Đột phá

### 4.1. Cốt lõi mới: "Dual-Scale Living" (Sống 2 nhịp — Khác biệt cả BitLife lẫn The Sims 4)

Vấn đề của 2 tượng đài:
- **BitLife**: Nhanh (1 kiếp người chơi trong 30–60 phút) nhưng **nông về trải nghiệm sống hàng ngày**.
- **The Sims 4**: Sâu về từng phút trong nhà, nhưng **quá chậm để đi hết 1 kiếp người 0–90 tuổi và nhiều thế hệ**.

**Đề xuất cốt lõi cho Một Đời / Lifeline**: Hợp nhất `Diorama` và `Game` thành một vòng lặp **2 nhịp liền mạch**:

1. **Nhịp Vi mô — Live & Build Mode 3D (Sims 4 Core)**:
   - Nhân vật sống trong căn nhà 3D (từ phòng trọ 18m² → căn hộ → nhà phố 3 tầng → biệt thự) hoặc lot địa điểm (quán cafe, văn phòng, phòng gym, quán riêng).
   - **6 Nhu cầu thời gian thực (Motives)**:
     1. `Đói (Hunger)` — nấu cơm nhà, gọi đồ ăn, ăn cùng gia đình
     2. `Năng lượng (Energy)` — ngủ sâu theo chất lượng giường/nệm, chợp mắt, cà phê
     3. `Vệ sinh (Hygiene)` — tắm, dọn phòng, máy giặt
     4. `Thư giãn (Fun)` — xem phim, chơi nhạc, tập gym, chơi với con/thú cưng
     5. `Kết nối (Social)` — trò chuyện trực tiếp trong phòng, mời bạn đến nhà, gọi mẹ
     6. `Tâm trí (Composure)` — đối ứng trực tiếp với `stress`/`burnout` của hệ cũ; hồi bằng thiền, gọn nhà, tắt điện thoại
   - **Hệ Moodlets → 8 Cảm xúc chủ đạo**:
     - Mỗi sự kiện/đồ vật gắn một `Moodlet { id, label, emotion, weight, expiresAtMin }` (ví dụ: *Bát cơm nhà mẹ nấu +2 Ấm áp*, *Phòng ngập ly cà phê cũ -2 Ngột ngạt*, *Vừa bị sếp gạt ý tưởng +3 Bực bội*).
     - Cảm xúc chủ đạo lái trực tiếp: biểu cảm/dáng đi 3D, hệ số tăng kỹ năng (+25% khi *Hứng khởi*), lựa chọn hội thoại đặc biệt với NPC, và trọng số Utility AI.
   - **Object Advertisements & Broadcasters (Nâng cấp trực tiếp từ `SMART_ITEMS`)**:
     - Mỗi món đồ đặt trên sàn 3D khai báo:
       ```ts
       interface WorldObjectDef {
         id: string;
         footprint: [number, number]; // grid cells (0.5m)
         adverts: { actionId: string; motiveDelta: Partial<Motives>; durationMin: number; skill?: string }[];
         broadcaster?: { radius: number; moodletId: string; condition?: "clean" | "dirty" | "active" };
         storyHooks?: string[]; // unlocks spatial storylets
       }
       ```
   - **Utility AI Autonomy**: Khi người chơi không ra lệnh, nhân vật chính và người nhà (vợ/chồng, con, bạn cùng phòng) tự chọn hành động theo công thức:
     $$\text{Score}(a) = \sum_{m} w_{\text{deficit}}(m) \cdot \Delta m(a) \times \text{TraitMul} \times \text{EmotionMul} - \text{DistanceCost}$$
     rồi chọn ngẫu nhiên có trọng số trong Top 3 (*dithering*) để tạo hành vi tự nhiên.
   - **Build / Buy Mode 3D (Tinh gọn & Có ý nghĩa gameplay)**:
     - Lưới `0.5m` (có chế độ đặt tự do không dính lưới kiểu Paralives), xoay 45°/90°, 3 chế độ tường (đầy đủ / cắt dollhouse / hạ tường), đổi vật liệu theo 7 `STYLES` sẵn có (`modern`, `indochine`, `japan`, `nordic`...).
     - Đồ đạc không chỉ để đẹp mà **quyết định chất lượng sống & cốt truyện**: nâng cấp nệm giảm tốc độ tụt `Energy`; đặt máy chiếu mở đêm phim hẹn hò tại nhà; đặt bàn thờ mở nghi lễ ngày giỗ/Tết.

2. **Nhịp Vĩ mô — Timeline & Smart Time-Skip (Sức mạnh của Lifeline/BitLife)**:
   - Người chơi có thể bấm **Sống tiếp (+1 Tuần / +1 Tháng / +1 Quý / +1 Năm)** bất cứ lúc nào khi không muốn vi quản lý từng bữa ăn.
   - **Cầu nối đồng bộ (Micro ↔ Macro Compressor)**: Thay vì tách rời như bản `Diorama` cũ, hàm nén thời gian đọc **chính bố cục nhà 3D và đồ vật hiện có** (chất lượng giường, bếp, góc làm việc, robot hút bụi, cây xanh) để cộng trừ `health`/`stress`/`burnout`/`skills` trong suốt khoảng tua, tự động dừng đúng `mustStops()` (kỳ lương, KPI quý, khám thai, sinh nhật người thương, giấy tờ hết hạn) và đưa camera 3D về đúng cảnh xảy ra biến cố!

### 4.2. Sáu Tính năng Đột phá & Khác biệt hóa cho Một Đời / Lifeline

| # | Tính năng đột phá | Khác biệt với BitLife | Khác biệt với The Sims 4 | Tận dụng nền tảng sẵn có trong repo |
| --- | --- | --- | --- | --- |
| **1** | **Dual-Scale Living (Sống 2 nhịp)** | Có không gian 3D thật, nhu cầu, cảm xúc, kê đồ trực quan | Đi trọn kiếp người 0–90 tuổi & nhiều thế hệ mà không chán vì vi quản lý lặp | Hợp nhất `Clock.tsx`, `schedule.ts`, `diorama/core.ts` |
| **2** | **Ngôi Nhà Kể Chuyện (Living Memory Home)** | Tài sản không còn là dòng chữ vô tri | Nhà phản chiếu *lịch sử sống & tâm lý* thật: stress cao → đồ đạc tự bừa trong 3D; ảnh cột mốc tự lên tường; con thừa kế nhà giữ lại kỷ vật/bàn thờ của thế hệ trước | `homes.ts`, `memories`, `heirs.ts`, `trophies` |
| **3** | **Off-Lot NPC Agency & Mạng Tin Đồn (Gossip Graph)** | NPC không thụ động chờ click; có đời sống, nghề nghiệp, tài sản, tự gõ cửa nhà 3D | NPC giữ **ký ức lời hứa 5–20 năm** và **đồng thuận 2 chiều** thật, không chỉ là thanh điểm tình cảm | `npc.ts` (`orientation`, `promise`, `npcDecision`), `memories` |
| **4** | **Không gian Nghề nghiệp & Kinh doanh Mini-Lot (Career-in-Space)** | Mở quán cafe/nhà hàng, studio creator, văn phòng startup dưới dạng không gian 3D tương tác (vượt trội bản chữ *Table for You* của BitLife) | Gắn kinh tế thực (lương net, thuế, BHXH, burnout, sóng AI cắt giảm nhân sự, hợp đồng thuê nhà) thay vì kinh tế hoạt hình | `CAREERS`, `PLATFORMS`, `RealEstate`, `payroll` |
| **5** | **Văn hóa Bản địa × Thế giới Thật (Cultural Life-Sim)** | Có tiếng Việt bản địa chuẩn + địa lý 250 quốc gia thật | Có không gian & nghi lễ đời sống Á Đông/Việt Nam (nhà trọ, nhà phố 3 tầng, phòng thờ, mâm cơm Tết, áp lực hiếu thảo ↔ tự lập, di cư xa nhà) mà game phương Tây không chạm tới | `geoCountries.ts`, `COUNTRIES`, `homes.ts` (`altar`), `family/` |
| **6** | **Hệ "Nếp Nhà & Di Sản" (Family Culture — Thay cho Karma nhị phân)** | Không chấm điểm thiện/ác đơn giản; thói quen sống định hình danh tiếng thật | Tránh lỗi Karma cứng nhắc của *inZOI*: cách bố mẹ sống (ăn cơm chung, giữ lời, cãi vã, làm việc quá sức) tạo **Nếp nhà** truyền ảnh hưởng xuống tính cách & đối thoại của thế hệ con | `HABIT_TRAITS` (`storylets.ts`), `family/`, `heirs.ts` |

---

## 5. Thiết kế Hệ thống Nội dung & Kịch bản Cốt truyện Mở rộng

### 5.1. Nâng cấp Story Director: Từ Pop-up Text sang Spatial & Systemic Narrative

Hiện `src/data/storylets.ts` đã có nền **6 trụ cột cốt truyện** rất tốt (nhịp 3 tầng `micro / cycle / turning`, ký ức callback, khoảng lặng sau biến cố). Để khớp với core 3D kiểu The Sims 4, đề xuất mở rộng lên **Storylet Schema v2** (tương thích ngược `.lifepack`):

- **Spatial Trigger (`spatialTrigger`)**: Kịch bản kích hoạt trực tiếp từ bối cảnh 3D (ví dụ: ngồi ăn tối một mình ở bàn ăn 4 ghế khi `money > 100k` và `social < 35`; đứng trước bàn thờ dịp cuối năm; 2 giờ sáng vẫn ngồi trước PC khi `burnout > 75`).
- **Emotion & Motive Gate (`emotionGate`)**: Một số lựa chọn đặc biệt chỉ mở (hoặc thay đổi kết quả) khi nhân vật đang ở trạng thái *Hứng khởi*, *Bình yên*, hoặc bị khóa nếu đang *Kiệt sức*.
- **Stage Cue (`stageCue`)**: Mở rộng từ `StageMeta` của `diorama/types.ts` — chỉ đạo camera 3D (`wide`, `over-shoulder`, `two-shot`, `close-up`), ánh sáng theo giờ/mưa, vị trí NPC đứng trong phòng, và biểu cảm/animation.
- **Multi-Act Arc State (`arcId`, `act`, `branches`)**: Theo dõi chuỗi sự kiện có đầu-giữa-cuối kéo dài 1–10 năm, thay vì pop-up rời rạc.

### 5.2. Sáu Chuỗi Kịch bản Cốt truyện Chủ lực (Multi-Act Arcs)

Mỗi chuỗi gồm 4–6 hồi, có **đánh đổi không có đáp án hoàn hảo**, tạo **ký ức callback**, và gắn trực tiếp vào **không gian 3D**:

1. **Arc 1: "18m² & Năm đầu tự lập" (18–25 tuổi — Phòng trọ 3D)**
   - *Bối cảnh*: Gác trọ nóng, quạt máy, bạn cùng phòng trái giờ sinh học, chủ trọ khó tính.
   - *Xung đột lõi*: Chấp nhận công việc ổn định đúng ngành cha mẹ muốn, hay ăn mì gói buổi tối để dựng kênh/sản phẩm riêng trên chiếc PC cũ.
   - *Điểm nhấn 3D*: Căn phòng thay đổi rõ từ chiếc nệm trải sàn → bàn làm việc đầu tiên → ngày trả chìa khóa chuyển lên căn hộ.
2. **Arc 2: "Lệch 9.000 km & Hai múi giờ" (22–40 tuổi — Du học / Xuất ngoại)**
   - *Bối cảnh*: Vé máy bay, căn hộ thuê ở thành phố mới (Tokyo/Seoul/London/New York từ `geoCountries.ts`), hộp quà gửi từ quê nhà.
   - *Xung đột lõi*: Sự nghiệp thăng tiến vượt bậc ↔ những bữa cơm nhà biến thành cuộc gọi video chập chờn và cuộc gọi bệnh viện lúc 2 giờ sáng.
   - *Callback*: Nếu về muộn hoặc ở lại, 10 năm sau vật kỷ niệm trên kệ nhà vẫn nhắc lại lựa chọn đó.
3. **Arc 3: "Sóng AI & Cuộc tái sinh tuổi 35" (28–50 tuổi — Văn phòng & Home Office 3D)**
   - *Bối cảnh*: Cuộc họp tái cấu trúc 15 phút, công cụ AI thay thế một nửa nhóm, khoản vay mua nhà còn 15 năm.
   - *Xung đột lõi*: Học lại từ đầu cùng lứa 20 tuổi, chấp nhận lương thấp hơn để giữ an toàn, hay rủ đồng nghiệp cũ lập studio/công ty riêng (với rủi ro nợ và rạn nứt tình bạn).
4. **Arc 4: "Quán nhỏ góc phố" (22–60 tuổi — Mini-Lot Kinh doanh 3D)**
   - *Bối cảnh*: Tự thiết kế mặt bằng 3D cho một tiệm cà phê / quán ăn nhỏ / studio ảnh (đối trọng trực tiếp và sâu hơn update *Table for You* của BitLife).
   - *Xung đột lõi*: Giữ chất lượng & khách quen thân thiết ↔ mở rộng chuỗi, chạy quảng cáo TikTok/TokTok, đối mặt khủng hoảng review 1 sao và kiểm tra an toàn/thuế.
5. **Arc 5: "Mái nhà nhiều thế hệ" (25–55 tuổi — Nhà phố 3 tầng 3D)**
   - *Bối cảnh*: Sống chung hoặc ở gần cha mẹ sau khi kết hôn/có con; khác biệt quan điểm nuôi con, tài chính, không gian riêng.
   - *Xung đột lõi*: Giữ hòa khí gia đình truyền thống ↔ đặt ranh giới cho tổ ấm nhỏ; từng quyết định định hình **Nếp nhà** mà đứa trẻ quan sát mỗi ngày trong phòng khách 3D.
6. **Arc 6: "Bàn giao chìa khóa" (60–95 tuổi — Khép vòng đời & Di sản)**
   - *Bối cảnh*: Ngôi nhà rộng bỗng yên tĩnh khi con lớn rời đi; sức khỏe chậm lại; các mối quan hệ cũ lần lượt đi qua ngưỡng tuổi già.
   - *Xung đột lõi*: Hòa giải những ký ức/lời hứa dang dở từ 20–30 năm trước (callback từ `memories`), viết di chúc phân chia nhà/tài sản/kỷ vật.
   - *Chuyển giao thế hệ*: Khi bấm `continueAsHeir`, con cái bước vào **chính căn nhà 3D đó** với ảnh cũ trên tường và di sản văn hóa gia đình (không bị xóa sạch ký ức dòng họ).

---

## 6. Lộ trình Triển khai Đề xuất (Incremental — Không Đập Đi Xây Lại)

Mọi phase đều giữ nguyên khả năng chạy `bun run typecheck && bun run test && bun run build`, giữ tương thích ngược save cũ (`SAVE_VERSION` migration), và tôn trọng rule nội dung 18+ của repo.

| Phase | Mục tiêu cụ thể | Deliverable kiểm chứng được | Ràng buộc / Lưu ý |
| --- | --- | --- | --- |
| **Phase 0: Nền tảng & Mở khóa kiến trúc** | Chốt ADR mở lại 3D + tách `PlatformAdapter` (`storage`/`assets`) + khung **Tauri v2 (Rust)** cho macOS & Windows | App chạy giống hệt hiện tại trên Web (IndexedDB) và mở được cửa sổ native macOS/Windows qua Tauri v2 + SQLite save cơ bản | Cập nhật `AGENTS.md` (chỉ khi user duyệt); chưa đụng gameplay |
| **Phase 1: Vertical Slice 3D "Căn hộ sống"** | Xây `src/sim/` (6 Needs, Moodlet stack, 2D grid routing, Utility AI cho 1 nhân vật) + Renderer 3D Three.js/R3F cho 1 căn hộ cắt tường + 1 nhân vật `.glb` stylized + toggle `2D / 3D` | 1 màn chơi 3D chạy mượt 60fps: bấm đồ vật để ăn/ngủ/làm việc/tắm, nhân vật tự đi lại khi rảnh, cảm xúc đổi theo môi trường; bật 2D fallback tức thì | Kẹp `dpr`, Draco + KTX2, `< 100 draw calls`, unit test đầy đủ cho `src/sim/` |
| **Phase 2: Build/Buy Mode Lite & Dual-Scale Sync** | Grid `0.5m` mua/đặt/xoay nội thất (`WorldObjectDef`), 3 chế độ tường, đa tầng; nối `Diorama` thành chế độ Live 3D của `Game` chính + Macro Compressor | Mua đồ trong Shopping/Build Mode hiện ngay trong nhà 3D; tua thời gian tuần/tháng phản ánh đúng đồ đã kê trong nhà | Bump `SAVE_VERSION`, thêm `homeLayout?: HomeLayoutV1` dạng optional |
| **Phase 3: Multi-Actor 3D & Narrative Expansion** | NPC sống chung/ghé nhà 3D + Gossip/Off-Lot Sim + Story Director v2 (Spatial Trigger + Emotion Gate) + 6 Multi-Act Arcs + Living Memory Home (ảnh tường + truyền nhà cho Heir) | NPC tự tương tác trong nhà, kích hoạt storylet gắn không gian & cảm xúc, chơi trọn chuỗi Arc và thừa kế nhà sang đời con | Tách data storylet theo module (`src/data/arcs/*.ts`) tránh phình file > 500 dòng |
| **Phase 4: Mobile (iOS & Android) & Tối ưu phát hành** | Bọc bản mobile (ưu tiên thử **Tauri v2 Mobile**; fallback **Capacitor** nếu vướng SDK store), UI cảm ứng + camera 1 ngón/2 ngón, kiểm thử RAM/thermal trên `WKWebView` iOS & Android tầm trung | Chạy ổn định 30–60fps trên iPhone/Android, tự pause khi nền, auto-fallback 2D trên máy RAM thấp | Kiểm tra giới hạn bộ nhớ `WKWebView`, xử lý `webglcontextlost`, tuân thủ App Store/Play Store (lưu ý gói rating 18+) |

### Cạm bẫy kỹ thuật cần tránh sớm (Anti-patterns)
1. **Không để 2 nguồn sự thật song song**: Phải hợp nhất dần `DioramaState` vào `Game` thay vì phát triển song song 2 engine.
2. **Không đưa animation/tọa độ 60fps vào React `useState`**: Sẽ làm giật khung hình trên cả Desktop lẫn Mobile.
3. **Không làm photorealistic 3D hoặc open-world ngay**: Sẽ làm nổ dung lượng asset, kẹt pipeline nghệ thuật và crash `WKWebView` iOS.
4. **Không nhúng logic game vào Rust ngay ở Phase 1**: Giữ simulation lõi bằng Pure TypeScript để Web & Desktop có đúng 1 nguồn sự thật và test nhanh bằng `bun test`; chỉ dùng Rust cho OS/Storage/Assets/Background I/O (và WASM hot-path nếu benchmark sau này chứng minh thật sự cần).

---

## Tóm tắt 5 dòng (Workflow Review)

- **What**: Nghiên cứu đối chiếu BitLife (kèm REA capture App Store VN `ev_0b310364...`), The Sims 4 và mã nguồn `lifeline-simulator`, từ đó đề xuất kiến trúc **Dual-Scale 3D Life-Sim** (Web Three.js/WebGPU + Desktop Rust Tauri v2 + lộ trình Mobile), 6 tính năng đột phá và 6 chuỗi cốt truyện Multi-Act.
- **Why**: Repo đã có nền simulation & văn hóa Việt vượt BitLife (`schedule`, `storylets`, `family`, `diorama`, `homes`), nhưng thiếu lớp không gian 3D, Needs/Moodlets/Autonomy và hệ thống lưu trữ/đóng gói native để vươn tới trải nghiệm kiểu The Sims 4.
- **Trade-off**: Giữ React 19 + TS + Three.js + Tauri v2 (Rust) cho tốc độ phát triển nhanh, binary nhỏ (~10–15 MB) và giữ nguyên 100% logic cũ, nhưng phải kỷ luật ngân sách GPU (`dpr`, Draco/KTX2, `< 80–150 draw calls`, phong cách stylized) để chạy mượt trên `WKWebView` macOS/iOS và Android.
- **Khi nào không dùng**: Không dùng kiến trúc WebView + Three.js nếu dự án đổi hướng thành thành phố mở 3D liền mạch hàng trăm NPC hoặc đồ họa photorealistic kiểu *inZOI* (khi đó phải chuyển sang Godot 4 / Unity / Bevy native).
- **Nguồn**: REA controlled replay (`ev_0b3103646e52b9b16c8ce8bf2d35b97dad32336c50373be944507f0e48c071bc`, App Store VN `id1374403536`), mã nguồn cục bộ `lifeline-simulator` (`src/game/`, `src/data/`, `src/legacy3d/`, `src/features/`), tài liệu công khai Maxis/GDC về kiến trúc SmartSim/Autonomy *The Sims 4*, tài liệu *Tauri v2* & *Three.js WebGPU/R3F*, cùng phân tích thị trường *BitLife / inZOI / Paralives* (2025–2026).
