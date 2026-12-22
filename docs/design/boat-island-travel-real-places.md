# Một Đời — Du lịch thuyền, du thuyền và đảo xa bằng địa điểm có thật

> Phạm vi: thiết kế/catalog để builder tích hợp vào game **Một Đời**. Không sửa artifact trong tài liệu này.  
> Chuẩn hiện hành: 2D painted/live-action là hình chính, **3D disable chờ chốt công nghệ**; đồng hồ game 1x = 1 giây thật = 1,5 phút game; điểm cộng ít; chi phí/thời gian chống farm; NPC có lịch sống/ký ức; save cũ phải migration an toàn.  
> Địa danh, cảng, đảo, quần đảo dưới đây là địa điểm có thật. Tên hãng/tàu/tuyến thương mại cụ thể phải được builder kiểm chứng lại nguồn chính thức và ngày kiểm tra trước khi hiển thị như dữ liệu hiện hành; nếu chưa kiểm chứng, dùng tên nhà khai thác hư cấu nhưng giữ địa danh/tuyến địa lý thật. Giá trong tài liệu là **khoảng mô phỏng cân bằng game**, không phải báo giá thật hay tư vấn du lịch.

---

## 1. Mục tiêu gameplay

Du lịch đường biển không được là nút “Đi đảo → trừ tiền → +hạnh phúc”. Mỗi chuyến là một chuỗi quyết định có bối cảnh:

1. **Chọn nhu cầu**: nghỉ dưỡng, trăng mật, gia đình, khám phá, lặn, câu cá, công tác đảo, thăm người thân, creator quay nội dung, chạy trốn scandal, chữa lành sau biến cố.
2. **Chọn điểm đến thật** theo quốc gia/vùng biển, xem cảng đi/cảng đến, mùa đẹp, độ xa, yêu cầu giấy tờ, mức sóng, độ đông, chi phí ước tính.
3. **Chuẩn bị**: hộ chiếu/visa nếu cần, vé tàu/phà/du thuyền, cabin, bảo hiểm, thuốc say sóng, đồ bơi/lặn, hành lý, đổi tiền, SIM/roaming, lịch nghỉ phép, người đi cùng.
4. **Di chuyển tới cảng**: taxi/xe buýt/tàu/máy bay nối chuyến; trễ giờ có thể lỡ tàu.
5. **Check-in/lên tàu**: kiểm tra giấy tờ, hành lý, an toàn, nhận cabin, gặp thuyền trưởng/nhân viên/khách NPC.
6. **Hành trình trên biển**: thời tiết, sóng, hoàng hôn, bữa ăn, boong tàu, câu cá, ngắm sao, sex talk/thân mật chỉ khi người lớn đồng thuận và riêng tư, sự cố máy/thời tiết/y tế.
7. **Tới đảo**: cập cảng, thuê xe/mô tô, khách sạn/homestay, bãi biển, lặn/snorkeling, trekking, chợ địa phương, di tích, lễ hội, NPC bản địa.
8. **Trở về hoặc ở lại**: đổi vé, lỡ chuyến, bão làm hoãn, gia hạn visa, chuyển nhà ra đảo, mở homestay/quán cafe, làm việc mùa vụ.
9. **Hậu quả dài hạn**: ảnh/kỷ niệm, quan hệ, kỹ năng bơi/lặn/lái thuyền, cháy nắng, say sóng, mất đồ, nợ thẻ, danh tiếng creator, ký ức NPC callback, Life Recap.

### 1.1. Ba lớp trải nghiệm

| Lớp | Thời lượng game | Cách chơi | Ví dụ |
|---|---:|---|---|
| Chuyến ngắn | 2–10 giờ | Scene chậm 3–7 beat hoặc Skip nhanh | Phà Cát Bà, tàu ra Cù Lao Chàm, phà Penang–Langkawi |
| Kỳ nghỉ đảo | 2–7 ngày | Lịch trình từng ngày, chọn hoạt động theo thời tiết/năng lượng | Phú Quốc, Koh Samui, Bali–Nusa Penida, Santorini |
| Hành trình xa/du thuyền | 5–21 ngày | Nhiều cảng, cabin, visa nhiều nước, sự kiện trên tàu | Địa Trung Hải, Caribbean, Alaska, Nam Thái Bình Dương |

Skip nhanh chỉ rút gọn trình bày; không bỏ qua giấy tờ, chi phí, thời gian, thời tiết, rủi ro, đồng thuận, cooldown hay kết quả đã niêm phong bằng seed.

---

## 2. Mô hình dữ liệu bắt buộc

### 2.1. `MarineDestination`

```ts
type MarineDestination = {
  id: string;                 // vd vn-phu-quoc, th-koh-samui
  nameVi: string;
  nameLocal: string;
  countryCode: string;        // ISO alpha-2 hoặc mã lãnh thổ game dùng
  countryNameVi: string;
  region: string;             // tỉnh/bang/vùng đảo
  seaArea: string;            // Biển Đông, Andaman, Aegean...
  kind: "island" | "archipelago" | "port_city" | "cruise_port" | "remote_atoll";
  ports: string[];            // cảng thật phục vụ điểm đến
  nearestAirport?: string;
  coordinates: { lat: number; lon: number };
  remoteness: 1 | 2 | 3 | 4 | 5;
  bestMonths: number[];
  riskyMonths: number[];      // bão/mưa lớn/biển động theo mùa
  visaProfileId: string;
  activities: string[];
  hazards: string[];
  backgroundIds: string[];
  liveActionSceneIds: string[];
  sourceNote: string;         // nguồn địa danh/cảng và ngày kiểm tra khi tích hợp
};
```

### 2.2. `BoatRoute`

```ts
type BoatRoute = {
  id: string;
  fromPortId: string;
  toPortId: string;
  vesselKind: "ferry" | "speedboat" | "catamaran" | "sailboat" | "yacht" | "cruise_ship" | "expedition_ship" | "liveaboard";
  distanceKm: number;
  durationMinutes: [number, number];
  departuresPerDay: [number, number];
  cabinClasses: CabinClass[];
  baggageKg: number;
  motionSicknessRisk: 1 | 2 | 3 | 4 | 5;
  weatherCancellationRisk: 1 | 2 | 3 | 4 | 5;
  baseFareVnd: [number, number];
  portFeeVnd: [number, number];
  requiresPassport: boolean;
  requiresVisaCheck: boolean;
  overnight: boolean;
};
```

### 2.3. `BoatTripState`

Lưu tối thiểu: `tripId`, seed niêm phong, nhân vật/NPC đi cùng, điểm đi/đến, tuyến, ngày giờ game, cabin, vé, giấy tờ đã kiểm tra, hành lý, bảo hiểm, thời tiết dự báo/thực tế, trạng thái biển, vị trí chặng, sự kiện đã xảy ra, chi phí ledger, ảnh/kỷ niệm, quan hệ thay đổi, lịch quay về, checkpoint trước khi lên tàu.

Không lưu ảnh base64 trong save. Chỉ lưu `backgroundId`, `sceneId`, `avatarId`, `productId` và seed.

---

## 3. Catalog địa điểm có thật theo quốc gia

Quy ước cột:

- **Độ xa**: 1 gần bờ, 5 đảo xa/atoll/hành trình thám hiểm.
- **Mùa đẹp**: định hướng mô phỏng; builder phải gắn dữ liệu khí hậu theo tháng và cảnh báo bão/mưa.
- **Hoạt động chính**: chỉ là tag gameplay; mỗi điểm đến khi tích hợp cần tối thiểu 6 hoạt động riêng, 3 NPC vai trò, 2 background và 2 live-action scene.

### 3.1. Việt Nam — tuyến lõi phải làm trước

| ID | Điểm đến thật | Cảng/kết nối thật | Độ xa | Mùa đẹp định hướng | Hoạt động/đặc trưng gameplay |
|---|---|---|---:|---|---|
| `vn-cat-ba` | Cát Bà, Hải Phòng | Bến phà Đồng Bài/Gót, cảng Cát Bà, vịnh Lan Hạ | 1 | 4–10 | Phà, kayak Lan Hạ, leo núi, làng chài, hải sản |
| `vn-co-to` | Cô Tô, Quảng Ninh | Cảng Ao Tiên/Vân Đồn, cảng Cô Tô | 2 | 4–9 | Tàu cao tốc, bãi Hồng Vàn, hải đăng, câu mực đêm |
| `vn-quan-lan` | Quan Lạn/Minh Châu, Quảng Ninh | Cảng Ao Tiên, Quan Lạn/Minh Châu | 2 | 4–9 | Bãi dài, xe điện, đình/chùa, chợ hải sản |
| `vn-bach-long-vi` | Bạch Long Vĩ, Hải Phòng | Cảng cá/tàu khách Hải Phòng–Bạch Long Vĩ | 4 | Theo lịch tàu/thời tiết | Đảo xa tiền tiêu, hải đăng, ngư dân, biển động mạnh |
| `vn-con-co` | Cồn Cỏ, Quảng Trị | Cảng Cửa Việt, cảng Cồn Cỏ | 3 | 3–8 | Đảo nhỏ, rừng, lặn, lịch sử, ít dịch vụ |
| `vn-ly-son` | Lý Sơn, Quảng Ngãi | Cảng Sa Kỳ, cảng Lý Sơn | 2 | 3–8 | Núi lửa, cổng Tò Vò, tỏi Lý Sơn, thuyền thúng |
| `vn-cu-lao-cham` | Cù Lao Chàm, Quảng Nam/Đà Nẵng | Bến Cửa Đại, bến Bãi Làng | 1 | 3–8 | Cano, snorkeling, khu bảo tồn biển, làng chài |
| `vn-phu-quy` | Phú Quý, Bình Thuận | Cảng Phan Thiết, cảng Phú Quý | 3 | 12–6 | Tàu biển, hải đăng, bãi Nhỏ, điện gió, sóng lớn mùa gió |
| `vn-con-dao` | Côn Đảo, Bà Rịa–Vũng Tàu | Cảng Bến Đầm, sân bay Côn Đảo | 3 | 3–9 | Di tích nhà tù, rùa biển, lặn, rừng quốc gia |
| `vn-phu-quoc` | Phú Quốc, Kiên Giang | Cảng Bãi Vòng, cảng An Thới, sân bay Phú Quốc | 2 | 11–4 | Phà/tàu cao tốc, cáp treo, lặn, chợ đêm, resort |
| `vn-nam-du` | Nam Du, Kiên Giang | Cảng Rạch Giá, cảng Nam Du | 3 | 11–4 | Quần đảo, hải đăng, bãi Mến, tàu cá, homestay |
| `vn-hon-son` | Hòn Sơn, Kiên Giang | Cảng Rạch Giá, cảng Hòn Sơn | 2 | 11–4 | Leo Ma Thiên Lãnh, bãi Bàng, câu cá, làng chài |
| `vn-tho-chu` | Thổ Chu, Kiên Giang | Tàu từ Phú Quốc/Rạch Giá theo lịch | 5 | Theo lịch tàu/thời tiết | Đảo xa, ít khách, ngư dân, cứu hộ khó, sóng lớn |
| `vn-truong-sa-tour` | Quần đảo Trường Sa | Chỉ tuyến được phép/đặc biệt, không du lịch tự do mặc định | 5 | Theo cấp phép | Chỉ mở khi có nhiệm vụ/cấp phép; không bán vé đại trà |

**Lưu ý Trường Sa/Hoàng Sa:** không biến khu vực nhạy cảm thành tour tự do thông thường. Nếu đưa vào game, dùng bối cảnh nhiệm vụ, nghiên cứu, hải quân/cứu hộ hoặc chuyến được cấp phép; hiển thị thông tin trung tính, đúng pháp lý và không khuyến khích xâm nhập trái phép.

### 3.2. Đông Nam Á

| ID | Quốc gia | Điểm đến/cảng thật | Độ xa | Hoạt động chính |
|---|---|---|---:|---|
| `th-koh-samui` | Thái Lan | Koh Samui; cảng Nathon/Lipa Noi, phà từ Donsak | 2 | Resort, thác, chùa, chợ đêm, thuyền quanh đảo |
| `th-koh-phangan` | Thái Lan | Koh Phangan; cảng Thong Sala | 2 | Full Moon Party mô phỏng an toàn, yoga, bãi biển, DJ |
| `th-koh-tao` | Thái Lan | Koh Tao; cảng Mae Haad | 3 | Học lặn PADI-like hư cấu, snorkeling, viewpoint |
| `th-phuket-phi-phi` | Thái Lan | Phuket Rassada Pier → Koh Phi Phi | 2 | Vịnh Maya, kayak, lặn, tour thuyền dài |
| `th-krabi-railay` | Thái Lan | Krabi/Ao Nang → Railay bằng thuyền | 1 | Leo vách đá, hang, bãi biển, thuyền đuôi dài |
| `th-koh-lipe` | Thái Lan | Pak Bara → Koh Lipe | 3 | Atoll, lặn, hoàng hôn, đảo nhỏ đi bộ |
| `my-langkawi` | Malaysia | Kuala Perlis/Kuala Kedah → Kuah, Langkawi | 2 | Cáp treo, cầu Sky Bridge, duty-free, rừng ngập mặn |
| `my-penang` | Malaysia | George Town, Penang; phà Butterworth | 1 | Ẩm thực, phố cổ UNESCO, street art, đồi Penang |
| `my-perhentian` | Malaysia | Kuala Besut → Perhentian Besar/Kecil | 2 | Snorkeling rùa/cá mập rạn, bãi cát, lặn |
| `my-tioman` | Malaysia | Mersing/Tanjung Gemok → Tioman | 3 | Rừng, thác, lặn, làng chài, mùa gió |
| `id-bali-nusa-penida` | Indonesia | Sanur → Nusa Penida/Nusa Lembongan | 2 | Kelingking, cá đuối manta, đường dốc, đền biển |
| `id-gili` | Indonesia | Bali/Lombok → Gili Trawangan/Meno/Air | 2 | Xe đạp, rùa biển, hoàng hôn, không xe máy |
| `id-komodo` | Indonesia | Labuan Bajo → Komodo/Padar/Rinca | 3 | Rồng Komodo, liveaboard, lặn, đồi Padar |
| `id-raja-ampat` | Indonesia | Sorong → Waisai, Raja Ampat | 5 | Lặn đỉnh cao, homestay, chim thiên đường, đảo đá vôi |
| `id-bunaken` | Indonesia | Manado → Bunaken | 3 | Vách san hô, lặn, làng đảo |
| `ph-palawan-el-nido` | Philippines | El Nido, Palawan; tour thuyền A/B/C/D | 3 | Lagoon, kayak, vách đá vôi, snorkeling |
| `ph-coron` | Philippines | Coron, Palawan; cảng Coron | 3 | Hồ Kayangan, xác tàu đắm, lặn, suối nước nóng |
| `ph-boracay` | Philippines | Caticlan → Boracay | 2 | White Beach, thuyền buồm paraw, thể thao nước |
| `ph-cebu-bohol` | Philippines | Cebu Pier → Tagbilaran, Bohol | 2 | Chocolate Hills, khỉ tarsier, Panglao, lặn |
| `ph-siargao` | Philippines | Siargao; cảng Dapa | 3 | Lướt sóng Cloud 9, lagoon, island hopping |
| `sg-singapore-cruise` | Singapore | Marina Bay Cruise Centre, HarbourFront | 1 | Du thuyền quốc tế, Sentosa, ẩm thực, mua sắm |
| `kh-koh-rong` | Campuchia | Sihanoukville → Koh Rong/Koh Rong Sanloem | 2 | Bãi dài, phát quang sinh học, snorkeling |
| `mm-myeik` | Myanmar | Myeik Archipelago | 4 | Đảo hoang, thuyền, cộng đồng Moken, cấp phép |
| `bn-labuan` | Brunei/Malaysia | Muara → Labuan | 2 | Phà quốc tế, bảo tàng biển, duty-free |

### 3.3. Đông Á và Thái Bình Dương gần

| ID | Quốc gia/vùng | Điểm đến/cảng thật | Độ xa | Hoạt động chính |
|---|---|---|---:|---|
| `cn-hainan-sanya` | Trung Quốc | Tam Á/Hải Nam; cảng Tam Á | 2 | Resort, lặn, hải sản, du thuyền |
| `cn-zhoushan-putuoshan` | Trung Quốc | Chu Sơn → Phổ Đà Sơn | 2 | Hành hương Phật giáo, phà, hải sản |
| `tw-green-island` | Đài Loan | Taitung Fugang → Green Island/Lyudao | 3 | Suối nước nóng biển, lặn, hải đăng |
| `tw-orchid-island` | Đài Loan | Taitung → Orchid Island/Lanyu | 4 | Văn hóa Tao, thuyền tatala, đá núi lửa |
| `tw-penghu` | Đài Loan | Kaohsiung/Budai → Penghu | 3 | Cột đá bazan, cầu, hải sản, gió mạnh |
| `jp-okinawa-ishigaki` | Nhật Bản | Ishigaki, Okinawa | 3 | Kabira Bay, lặn cá đuối, đảo Yaeyama |
| `jp-ogasawara` | Nhật Bản | Tokyo Takeshiba → Chichijima, Ogasawara | 5 | Tàu 24 giờ, cá voi, đảo xa UNESCO, không sân bay |
| `jp-setouchi-naoshima` | Nhật Bản | Uno/Takamatsu → Naoshima | 1 | Nghệ thuật đương đại, bảo tàng, xe đạp |
| `jp-sado` | Nhật Bản | Niigata → Sado Island | 2 | Thuyền chậu tarai-bune, mỏ vàng, trống taiko |
| `kr-jeju` | Hàn Quốc | Mokpo/Wando → Jeju | 2 | Hallasan, thác, hải nữ haenyeo, quýt |
| `kr-ulleungdo` | Hàn Quốc | Pohang/Gangneung → Ulleungdo | 3 | Vách đá, mực, đường ven biển, sóng lớn |
| `hk-lamma` | Hồng Kông | Central Pier → Lamma Island | 1 | Đi bộ, hải sản, bãi biển |
| `mo-macau-ferry` | Ma Cao | Hong Kong–Macau Ferry Terminal/Taipa | 1 | Phà cao tốc, phố cổ, casino mô phỏng |

### 3.4. Châu Đại Dương và Nam Thái Bình Dương

| ID | Quốc gia | Điểm đến/cảng thật | Độ xa | Hoạt động chính |
|---|---|---|---:|---|
| `au-whitsundays` | Úc | Airlie Beach → Hamilton Island/Whitsundays | 2 | Whitehaven Beach, thuyền buồm, Great Barrier Reef |
| `au-cairns-reef` | Úc | Cairns → Green Island/Fitzroy Island/rạn san hô | 2 | Lặn/snorkeling, tàu đáy kính, liveaboard |
| `au-tasmania` | Úc | Melbourne/Geelong → Devonport, Tasmania | 2 | Phà đêm Spirit of Tasmania-like, núi, ẩm thực |
| `au-rottnest` | Úc | Fremantle/Perth → Rottnest Island | 1 | Quokka, xe đạp, bãi biển |
| `nz-waiheke` | New Zealand | Auckland → Waiheke Island | 1 | Rượu vang, bãi biển, nghệ thuật |
| `nz-bay-of-islands` | New Zealand | Paihia/Russell, Bay of Islands | 2 | Thuyền buồm, cá heo, lịch sử |
| `nz-stewart` | New Zealand | Bluff → Stewart Island/Rakiura | 3 | Chim kiwi, trekking, sóng Eo biển Foveaux |
| `fj-mamanuca` | Fiji | Port Denarau → Mamanuca/Yasawa | 3 | Resort đảo, lặn, văn hóa Fiji, kava |
| `pf-bora-bora` | Polynésie thuộc Pháp | Tahiti → Moorea/Bora Bora | 4 | Lagoon, bungalow trên nước, cá đuối/cá mập |
| `nc-noumea-isle-pines` | New Caledonia | Nouméa → Isle of Pines | 3 | Lagoon UNESCO, thông cột, snorkeling |
| `vu-port-vila` | Vanuatu | Port Vila, Efate | 3 | Blue holes, thác, văn hóa Melanesia |
| `sb-honiara` | Quần đảo Solomon | Honiara, Guadalcanal | 4 | Xác tàu/máy bay Thế chiến II, lặn |
| `pg-port-moresby` | Papua New Guinea | Port Moresby và đảo lân cận | 4 | Văn hóa đa dạng, lặn, cần hướng dẫn địa phương |
| `to-tongatapu` | Tonga | Nukuʻalofa, Tongatapu | 4 | Cá voi lưng gù theo mùa, hang biển |
| `ws-upolu` | Samoa | Apia, Upolu | 4 | To Sua Ocean Trench, thác, văn hóa Samoa |
| `ck-rarotonga` | Quần đảo Cook | Rarotonga/Aitutaki | 5 | Lagoon, thuyền vaka, đảo xa |
| `ki-tarawa` | Kiribati | Tarawa Atoll | 5 | Atoll thấp, biến đổi khí hậu, lịch sử chiến tranh |
| `tv-funafuti` | Tuvalu | Funafuti Atoll | 5 | Đảo quốc nhỏ, lagoon, đời sống cộng đồng |

### 3.5. Châu Âu — Địa Trung Hải, Đại Tây Dương, Bắc Âu

| ID | Quốc gia | Điểm đến/cảng thật | Độ xa | Hoạt động chính |
|---|---|---|---:|---|
| `gr-santorini` | Hy Lạp | Piraeus/Athens → Santorini | 2 | Phà, caldera, hoàng hôn Oia, rượu vang |
| `gr-mykonos` | Hy Lạp | Piraeus/Rafina → Mykonos | 2 | Cối xay gió, nightlife, bãi biển |
| `gr-crete` | Hy Lạp | Piraeus → Heraklion/Chania, Crete | 2 | Phà đêm, Knossos, hẻm núi Samaria |
| `gr-corfu` | Hy Lạp | Igoumenitsa → Corfu | 1 | Phố cổ UNESCO, bãi biển, olive |
| `it-capri` | Ý | Naples/Sorrento → Capri | 1 | Blue Grotto, Faraglioni, mua sắm |
| `it-sardinia` | Ý | Civitavecchia/Naples → Olbia/Cagliari, Sardinia | 2 | Phà đêm, bãi biển, nuraghe |
| `it-sicily-aeolian` | Ý | Milazzo → Lipari/Vulcano/Stromboli | 2 | Núi lửa, tắm bùn, thuyền đêm |
| `es-balearic-mallorca` | Tây Ban Nha | Barcelona/Valencia → Palma de Mallorca | 2 | Phà, vịnh nhỏ, xe đạp, phố cổ |
| `es-ibiza-formentera` | Tây Ban Nha | Ibiza → Formentera | 1 | Bãi biển, xe máy, hoàng hôn |
| `es-canary-tenerife` | Tây Ban Nha | Cádiz/Huelva → Tenerife, Canary | 4 | Núi lửa Teide, cá voi, phà dài |
| `fr-corsica` | Pháp | Marseille/Nice/Toulon → Ajaccio/Bastia, Corsica | 2 | Phà đêm, núi, bãi biển, ẩm thực |
| `hr-hvar` | Croatia | Split → Hvar/Brač/Vis | 1 | Phà, oải hương, phố đá, thuyền |
| `mt-gozo` | Malta | Ċirkewwa → Mġarr, Gozo | 1 | Đền cổ, lặn, làng chài |
| `pt-madeira` | Bồ Đào Nha | Funchal, Madeira; du thuyền Đại Tây Dương | 4 | Levada, rượu Madeira, cá voi |
| `pt-azores` | Bồ Đào Nha | Ponta Delgada, São Miguel, Azores | 4 | Hồ miệng núi lửa, cá voi, suối nóng |
| `is-westman` | Iceland | Landeyjahöfn → Vestmannaeyjar | 2 | Chim puffin, núi lửa Eldfell, phà |
| `no-lofoten` | Na Uy | Bodø → Lofoten; Hurtigruten-like coastal voyage | 3 | Fjords, cực quang mùa đông, làng chài |
| `fi-aland` | Phần Lan/Thụy Điển | Stockholm/Turku/Helsinki → Åland | 2 | Phà Baltic, xe đạp, đảo đá |
| `ee-saaremaa` | Estonia | Virtsu → Muhu/Saaremaa | 1 | Lâu đài Kuressaare, cối xay gió |
| `gb-scottish-isles` | Vương quốc Anh | Oban → Mull/Iona; Uig → Harris | 2 | Phà CalMac-like, lâu đài, whisky, puffin |
| `ie-aran` | Ireland | Doolin/Rossaveal → Aran Islands | 2 | Vách đá, áo len, tiếng Ireland |
| `dk-bornholm` | Đan Mạch | Køge/Ystad → Rønne, Bornholm | 2 | Xe đạp, khói cá, đá granite |
| `nl-wadden` | Hà Lan | Harlingen → Terschelling/Vlieland | 1 | Bãi bùn Wadden, hải cẩu, xe đạp |
| `de-helgoland` | Đức | Cuxhaven → Helgoland | 2 | Vách đá đỏ, duty-free, chim biển |

### 3.6. Châu Mỹ và Caribbean

| ID | Quốc gia/vùng | Điểm đến/cảng thật | Độ xa | Hoạt động chính |
|---|---|---|---:|---|
| `us-key-west` | Hoa Kỳ | Miami/Key West; phà Fort Myers–Key West | 2 | Hemingway, hoàng hôn Mallory Square, lặn |
| `us-alaska-inside-passage` | Hoa Kỳ | Seattle/Vancouver → Juneau/Ketchikan/Skagway | 3 | Du thuyền Alaska, sông băng, cá voi |
| `us-hawaii-maui` | Hoa Kỳ | Maui/Honolulu, Hawaii | 4 | Núi lửa, lướt sóng, cá voi, luau |
| `us-puerto-rico-vieques` | Puerto Rico | Ceiba → Vieques/Culebra | 2 | Vịnh phát quang, bãi biển, ngựa hoang |
| `ca-vancouver-island` | Canada | Vancouver Tsawwassen → Victoria/Nanaimo | 1 | Phà BC, cá voi, rừng mưa |
| `ca-newfoundland` | Canada | North Sydney → Port aux Basques, Newfoundland | 3 | Phà dài, băng trôi, làng chài |
| `mx-cozumel` | Mexico | Playa del Carmen → Cozumel | 1 | Lặn rạn san hô, cenote gần đất liền |
| `mx-isla-mujeres` | Mexico | Cancún → Isla Mujeres | 1 | Catamaran, bãi Norte, golf cart |
| `bz-caye-caulker` | Belize | Belize City → Caye Caulker/Ambergris Caye | 2 | Blue Hole tour, snorkeling, go-slow island |
| `cu-havana-cruise` | Cuba | Havana cruise port | 3 | Xe cổ, nhạc, phố cổ; visa/chính sách đặc biệt |
| `jm-ochos-rios` | Jamaica | Ocho Rios/Montego Bay | 3 | Thác Dunn’s River, reggae, du thuyền |
| `bs-nassau` | Bahamas | Nassau, New Providence | 2 | Du thuyền, đảo tư nhân mô phỏng, lặn |
| `do-punta-cana` | Cộng hòa Dominica | La Romana/Punta Cana | 3 | Catamaran, đảo Saona, resort |
| `aw-aruba` | Aruba | Oranjestad | 3 | Bãi biển, gió trade, lặn xác tàu |
| `cw-curacao` | Curaçao | Willemstad | 3 | Nhà màu, lặn, cầu Queen Emma |
| `br-fernando-noronha` | Brazil | Fernando de Noronha | 5 | Bảo tồn biển, giới hạn khách, lặn, phí môi trường |
| `br-ilha-grande` | Brazil | Angra dos Reis → Ilha Grande | 2 | Rừng Đại Tây Dương, bãi Lopes Mendes |
| `cl-easter-island` | Chile | Hanga Roa, Rapa Nui/Easter Island | 5 | Moai, văn hóa Rapa Nui, đảo xa |
| `ec-galapagos` | Ecuador | Baltra/Santa Cruz, Galápagos | 5 | Du thuyền thám hiểm, rùa khổng lồ, quy định bảo tồn |
| `ar-ushuaia-antarctica` | Argentina | Ushuaia → bán đảo Nam Cực | 5 | Expedition cruise, Drake Passage, chim cánh cụt |
| `pe-titicaca` | Peru/Bolivia | Puno → đảo Uros/Taquile, hồ Titicaca | 3 | Thuyền totora, văn hóa Quechua/Aymara, độ cao |

### 3.7. Châu Phi, Ấn Độ Dương, Trung Đông

| ID | Quốc gia | Điểm đến/cảng thật | Độ xa | Hoạt động chính |
|---|---|---|---:|---|
| `tz-zanzibar` | Tanzania | Dar es Salaam → Stone Town, Zanzibar | 2 | Phà, gia vị, phố cổ, bãi biển |
| `ke-lamu` | Kenya | Lamu Island | 3 | Thuyền dhow, phố Swahili, lừa thay xe |
| `mz-bazaruto` | Mozambique | Vilanculos → Bazaruto Archipelago | 3 | Dhow, dugong, cồn cát |
| `mg-nosy-be` | Madagascar | Ankify → Nosy Be | 3 | Lemur, ylang-ylang, lặn |
| `mu-mauritius` | Mauritius | Port Louis | 4 | Lagoon, thác, văn hóa đa dạng |
| `sc-seychelles` | Seychelles | Mahé → Praslin/La Digue | 4 | Đá granite, coco de mer, xe đạp |
| `mv-maldives` | Maldives | Malé → atoll/resort bằng speedboat/seaplane | 4 | Bungalow nước, cá đuối manta, cá mập voi |
| `lk-sri-lanka-south` | Sri Lanka | Mirissa/Galle | 3 | Cá voi xanh, pháo đài Galle, trà |
| `in-andaman-havelock` | Ấn Độ | Port Blair → Havelock/Swaraj Dweep | 4 | Radhanagar Beach, lặn, phà |
| `in-lakshadweep` | Ấn Độ | Kochi → Lakshadweep | 4 | Atoll, giấy phép, lặn |
| `ae-dubai-abu-dhabi` | UAE | Dubai Port Rashid/Abu Dhabi cruise terminal | 2 | Du thuyền vùng Vịnh, skyline, sa mạc |
| `om-musandam` | Oman | Khasab, Musandam | 3 | Dhow fjord Ả Rập, cá heo |
| `qa-doha` | Qatar | Doha cruise terminal | 2 | Bảo tàng, souq, skyline |
| `eg-red-sea-hurghada` | Ai Cập | Hurghada/Sharm el-Sheikh | 3 | Biển Đỏ, lặn xác tàu, đảo Giftun |
| `jo-aqaba` | Jordan | Aqaba | 3 | Lặn Biển Đỏ, Petra nối tour |
| `il-haifa` | Israel | Haifa cruise port | 3 | Vườn Baháʼí, Acre, lịch sử |
| `tr-bosphorus-princes` | Thổ Nhĩ Kỳ | Istanbul → Princes’ Islands | 1 | Phà Bosphorus, xe đạp, biệt thự gỗ |
| `cy-limassol` | Síp | Limassol cruise port | 2 | Rượu vang, di tích cổ, bãi biển |

### 3.8. Tuyến du thuyền nhiều cảng mẫu

| ID | Hành trình thật | Cảng chính | Thời lượng | Điểm gameplay |
|---|---|---|---:|---|
| `cruise-med-west` | Tây Địa Trung Hải | Barcelona → Marseille → Genoa → Civitavecchia/Rome → Naples → Palma | 7 đêm | Visa Schengen, nhiều ngôn ngữ, tour cảng, mua sắm |
| `cruise-med-east` | Đông Địa Trung Hải | Athens/Piraeus → Santorini → Mykonos → Kusadasi/Ephesus → Rhodes | 5–7 đêm | Hy Lạp/Thổ Nhĩ Kỳ, di tích, đảo |
| `cruise-caribbean-east` | Đông Caribbean | Miami → Nassau → San Juan → St. Thomas → Tortola | 7 đêm | Cabin, đảo tư nhân mô phỏng, bão mùa hè |
| `cruise-alaska` | Alaska Inside Passage | Seattle/Vancouver → Ketchikan → Juneau → Skagway → Glacier Bay | 7 đêm | Sông băng, cá voi, mưa lạnh |
| `cruise-baltic` | Baltic | Copenhagen → Stockholm → Helsinki → Tallinn → Riga | 7–10 đêm | Phố cổ, phà/du thuyền, đêm trắng |
| `cruise-norway-fjords` | Na Uy fjords | Bergen → Geiranger → Ålesund → Flåm → Stavanger | 7 đêm | Fjords, thác, cực quang tùy mùa |
| `cruise-southeast-asia` | Đông Nam Á | Singapore → Port Klang/Kuala Lumpur → Penang → Phuket | 4–6 đêm | Ẩm thực, visa nhiều nước, biển ấm |
| `cruise-japan-korea` | Nhật–Hàn | Yokohama/Tokyo → Kobe/Osaka → Busan → Nagasaki | 7–10 đêm | Văn hóa, ẩm thực, giấy tờ |
| `cruise-south-pacific` | Nam Thái Bình Dương | Sydney → Nouméa → Port Vila → Suva → Isle of Pines | 9–12 đêm | Đảo xa, văn hóa, bão nhiệt đới |
| `cruise-antarctica` | Nam Cực | Ushuaia → Drake Passage → South Shetland → Antarctic Peninsula | 10–14 đêm | Thám hiểm, sóng lớn, bảo tồn nghiêm ngặt |
| `cruise-galapagos` | Galápagos | Baltra → Santa Cruz → Isabela → Fernandina → Española | 5–8 đêm | Hướng dẫn viên bắt buộc, động vật hoang dã |
| `cruise-nile` | Sông Nile | Luxor → Edfu → Kom Ombo → Aswan | 4–7 đêm | Tàu sông, đền cổ, nắng nóng |
| `cruise-mekong` | Sông Mekong | TP.HCM/Mỹ Tho → Cần Thơ → Phnom Penh → Siem Reap nối tuyến | 4–8 đêm | Đồng bằng sông Cửu Long, chợ nổi, biên giới |
| `cruise-ha-long-lan-ha` | Hạ Long–Lan Hạ | Tuần Châu/Hải Phòng → vịnh Hạ Long → Lan Hạ → Cát Bà | 1–3 đêm | Du thuyền đêm, kayak, hang động, làng chài |

---

## 4. Tàu, cabin và tiện ích

### 4.1. Loại tàu

| Loại | Sức chứa mô phỏng | Tốc độ/đặc điểm | Rủi ro chính |
|---|---:|---|---|
| Phà dân sinh | 50–1.000 | Chậm, chở xe/mô tô, ghế cứng | Đông, trễ, sóng |
| Tàu cao tốc/catamaran | 50–400 | Nhanh, ghế máy lạnh | Say sóng, hủy khi biển động |
| Cano/speedboat | 10–60 | Linh hoạt đảo gần | Ướt, va đập sóng, hành lý hạn chế |
| Thuyền gỗ/dhow/longtail | 6–80 | Văn hóa địa phương, tour ngắn | An toàn phụ thuộc thời tiết/áo phao |
| Sailboat/yacht thuê riêng | 2–20 | Riêng tư, lịch linh hoạt | Chi phí cao, cần thuyền trưởng |
| Liveaboard lặn | 10–40 | Ngủ trên tàu nhiều đêm | Say sóng, tai nạn lặn, xa bệnh viện |
| Du thuyền lớn | 1.000–6.000 | Nhiều nhà hàng/show/casino | Đông, bệnh truyền nhiễm, tour cảng đắt |
| Expedition ship | 50–500 | Tới vùng cực/đảo xa | Thời tiết cực đoan, chi phí rất cao |

### 4.2. Cabin/ghế

| Hạng | Tiện ích | Giá mô phỏng tương đối | Gameplay |
|---|---|---:|---|
| Ghế thường | Ghế cứng, boong chung | 1x | Mệt, gặp NPC dân địa phương |
| Ghế máy lạnh/VIP | Ghế ngả, nước uống | 1,3–2x | Ít mệt, ưu tiên lên tàu |
| Cabin trong | Giường, WC chung/riêng tùy tàu | 2–5x | Ngủ, riêng tư vừa |
| Cabin cửa sổ | Cửa sổ biển, WC riêng | 3–7x | Ngắm biển, ít say sóng hơn với một số người |
| Cabin ban công | Ban công riêng | 5–12x | Lãng mạn, ảnh đẹp, sex talk riêng tư |
| Suite | Phòng khách, quản gia, ưu tiên | 12–40x | Danh tiếng, tiệc nhỏ, NPC giàu |
| Yacht charter | Toàn tàu, thuyền trưởng/đầu bếp | Theo ngày | Tự chọn tuyến, rủi ro chi phí ẩn |

Cabin không tự động tạo đồng thuận thân mật. Cảnh 18+ chỉ khi cả hai từ 18 tuổi, đồng thuận rõ, riêng tư, có tránh thai/% thụ thai nếu không phòng tránh an toàn, fade-to-black và aftercare.

---

## 5. Vé, visa, giấy tờ và chi phí

### 5.1. Kiểm tra giấy tờ theo ngữ cảnh

- **Nội địa Việt Nam**: CCCD/hộ chiếu/giấy tờ tùy thân theo quy định mô phỏng; trẻ em đi cùng người giám hộ; sơ sinh không tự đặt vé.
- **Quốc tế**: hộ chiếu còn hạn, visa/eVisa/visa on arrival/miễn visa theo quốc tịch nhân vật và điểm đến, vé khứ hồi/chặng tiếp theo, bảo hiểm, khai báo hải quan.
- **Du thuyền nhiều nước**: kiểm tra từng cảng; thiếu visa một nước có thể bị từ chối lên tàu hoặc không được xuống cảng đó.
- **Đảo bảo tồn/quân sự/đặc khu**: giấy phép, giới hạn khách, phí môi trường, hướng dẫn viên bắt buộc.
- **Khai gian giấy tờ**: bị phát hiện có thể mất vé, phạt, cấm đi, ảnh hưởng hồ sơ visa tương lai; không cho reload reroll.

Builder phải dùng hệ giấy tờ/visa hiện có, không tạo logic visa riêng mâu thuẫn. Dữ liệu visa thật thay đổi; UI phải ghi “kiểm tra điều kiện mô phỏng theo quốc tịch” và ngày dữ liệu.

### 5.2. Cấu trúc chi phí

```text
Tổng chi phí = vé tàu + phí cảng + cabin nâng hạng + hành lý quá cước
+ di chuyển tới cảng + ăn uống + tour/hoạt động + thuê xe
+ khách sạn/homestay + bảo hiểm + visa/phí môi trường
+ đổi tiền/phí thẻ + tip hợp lệ + chi phí phát sinh
```

Khoảng giá mô phỏng tham chiếu:

| Hạng mục | Khoảng VND mô phỏng | Ghi chú cân bằng |
|---|---:|---|
| Phà/tàu đảo gần Việt Nam | 80.000–450.000/chiều | Theo khoảng cách/loại tàu |
| Tàu cao tốc đảo xa Việt Nam | 250.000–900.000/chiều | Côn Đảo/Phú Quý/Nam Du cao hơn |
| Tour thuyền ngày | 500.000–2.500.000/người | Gồm ăn/lặn tùy gói |
| Du thuyền Hạ Long 2N1Đ | 2.500.000–12.000.000/người | Cabin/mùa quyết định |
| Phà quốc tế Đông Nam Á | 300.000–1.500.000/chiều | Chưa gồm visa/phí cảng |
| Du thuyền Đông Nam Á 4–6 đêm | 8.000.000–45.000.000/người | Cabin trong tới suite |
| Du thuyền Địa Trung Hải/Caribbean 7 đêm | 18.000.000–120.000.000/người | Chưa gồm bay quốc tế |
| Yacht riêng ngày | 8.000.000–150.000.000/tàu | Theo kích thước/vùng biển |
| Expedition Nam Cực/Galápagos | 120.000.000–600.000.000/người | Hiếm, cần tiết kiệm/vay/tài trợ |

Độ khó cao: giá mùa cao điểm, phí ẩn, tỷ giá, hủy chuyến hoàn tiền chậm, bảo hiểm đắt hơn; không cho farm tiền bằng cách mua vé rẻ rồi bán lại vô hạn. Vé định danh, đổi/hủy theo điều kiện, chợ đen có rủi ro lừa đảo/pháp lý.

### 5.3. Đặt vé và hủy/đổi

- Mở bán theo lịch: tuyến dân sinh vài ngày/tuần; du thuyền nhiều tháng.
- Ghế/cabin có tồn kho thật theo seed; mùa lễ hết vé, giá tăng.
- Hủy do bão/an toàn: đổi chuyến/hoàn tiền theo chính sách; khách sạn/tour nối chuyến có thể mất phí.
- Lỡ tàu do người chơi: mất vé hoặc phí đổi; NPC đi cùng phản ứng theo tính cách.
- Đặt hộ NPC: cần thông tin giấy tờ đúng; sai tên/ngày sinh gây rắc rối check-in.

---

## 6. Thời tiết, biển động và an toàn

### 6.1. Trạng thái biển

| Cấp mô phỏng | Sóng/gió định hướng | Ảnh hưởng |
|---|---|---|
| 0 Êm | Sóng nhỏ, gió nhẹ | Hoạt động đầy đủ, ảnh đẹp |
| 1 Gợn | Sóng vừa | Say sóng nhẹ, cano ướt |
| 2 Động | Sóng rõ, gió mạnh | Hủy snorkeling/kayak, tàu chậm |
| 3 Rất động | Biển động mạnh | Hủy tàu nhỏ, đổi lịch, nôn/mệt |
| 4 Bão | Bão/áp thấp nguy hiểm | Cấm biển, trú cảng, sơ tán đảo |
| 5 Cực đoan | Sóng lớn vùng cực/Drake | Expedition only, chấn thương nếu chủ quan |

Dự báo có sai số. Người chơi chọn: đi tiếp, đổi ngày, mua bảo hiểm, uống thuốc say sóng, chọn tàu lớn hơn, hủy chuyến. NPC thuyền trưởng có quyền hủy vì an toàn; không cho người chơi ép tàu chạy bão bằng tiền.

### 6.2. Rủi ro và cứu hộ

- Say sóng, mất nước, cháy nắng, say nắng, dị ứng hải sản.
- Trượt ngã boong ướt, va đập cano, mất hành lý/điện thoại xuống biển.
- Lặn: đau tai, giảm áp, dòng chảy, san hô/sứa/cá độc; cần chứng chỉ/hướng dẫn viên.
- Câu cá: móc câu, cá độc, sóng đánh, quy định bảo tồn/kích thước cá.
- Máy hỏng, mắc cạn, cháy nhỏ, mất điện, trôi dạt; phát tín hiệu cứu hộ, áo phao, thuyền cứu sinh.
- Y tế trên đảo xa: trạm xá hạn chế, chuyển viện bằng tàu/trực thăng tốn kém, bảo hiểm quyết định.
- Tội phạm/lừa đảo: tour ma, thuê xe không giấy tờ, đổi tiền giả, trộm đồ bãi biển, ép giá.
- Môi trường: rác nhựa, chạm san hô/rùa, cho cá ăn sai cách bị phạt và mất danh tiếng.

Cứu hộ phải có chuỗi scene: phát hiện → gọi cứu hộ → mặc áo phao → chờ/tìm kiếm → sơ cứu → cảng an toàn → chi phí/bảo hiểm → callback tâm lý/quan hệ. Không chết vô cớ; tử vong chỉ theo hoàn cảnh, cảnh báo, lựa chọn và hệ 6 trụ cột cốt truyện.

---

## 7. Hoạt động và live-action scene

### 7.1. Hoạt động theo nhóm

| Nhóm | Hoạt động | Điều kiện/rủi ro |
|---|---|---|
| Biển | Tắm biển, snorkeling, freediving, scuba, kayak, SUP, thuyền buồm | Biết bơi, thời tiết, hướng dẫn viên |
| Câu cá | Câu gần bờ, câu mực đêm, deep-sea fishing, thả cá | Giấy phép, mùa, say sóng |
| Đảo | Trekking, thác, hang, hải đăng, làng chài, chợ, đền/chùa, bảo tàng | Thể lực, nắng, văn hóa địa phương |
| Nghỉ dưỡng | Spa, yoga, cafe, beach club, ngắm hoàng hôn | Chi phí, đông khách |
| Gia đình | Xây lâu đài cát, xem rùa, bảo tàng biển, picnic | Trẻ em cần giám hộ/áo phao |
| Creator | Quay vlog, livestream, chụp outfit, review cabin | Quyền riêng tư, drone permit, scandal |
| Công việc | Hướng dẫn viên, thuyền viên, đầu bếp tàu, thợ lặn, homestay | Chứng chỉ, mùa vụ, KPI |
| Thân mật 18+ | Sex talk, hẹn riêng boong tàu/cabin, trăng mật | Người lớn, đồng thuận, riêng tư, tránh thai |

### 7.2. Live-action scene tối thiểu

Mỗi scene có plate 2D painted, overlay FX, 3 beat, pose player/NPC, camera pan/zoom, parallax, safe zone, biến thể sáng/chiều/tối/mưa, Chậm/Skip nhanh.

1. `boat-checkin-port`: xếp hàng cảng, kiểm tra giấy tờ, hành lý.
2. `boat-boarding-ramp`: bước lên tàu, thuyền viên chào, gió biển.
3. `boat-deck-sunset`: boong tàu hoàng hôn, NPC trò chuyện/chụp ảnh.
4. `boat-rough-sea`: sóng lớn, bám lan can, say sóng, thuyền trưởng thông báo.
5. `boat-cabin-night`: cabin đêm, tiếng sóng, đọc sách/sex talk người lớn đồng thuận.
6. `boat-fishing-dawn`: câu cá bình minh, kéo cá, thả cá bảo tồn.
7. `boat-snorkeling-reef`: mặt nước/rạn san hô, rùa/cá, hướng dẫn viên.
8. `boat-scuba-wreck`: lặn xác tàu, đèn pin, kiểm tra khí.
9. `boat-island-arrival`: cập cảng đảo, xe ôm/taxi, chợ địa phương.
10. `boat-beach-family`: bãi biển gia đình, trẻ em áo phao, picnic.
11. `boat-storm-harbor`: trú bão trong cảng, mưa, đổi lịch, NPC lo lắng.
12. `boat-rescue`: áo phao, thuyền cứu hộ, sơ cứu, đoàn tụ.
13. `boat-lighthouse`: hải đăng đảo xa, leo bậc thang, gió mạnh.
14. `boat-cruise-show`: show du thuyền, nhà hàng, casino mô phỏng.
15. `boat-yacht-party`: yacht riêng, bạn bè/influencer, chi phí/danh tiếng.
16. `boat-antarctica`: expedition, băng, chim cánh cụt, áo lạnh.
17. `boat-galapagos`: hướng dẫn viên, rùa khổng lồ, quy định khoảng cách.
18. `boat-mekong-floating-market`: chợ nổi, thuyền trái cây, bình minh.

Background không nền trắng; avatar painted A cutout đứng đúng safe zone, bóng đổ/ánh sáng khớp cảnh. Ảnh sản phẩm/cabin/tàu phải riêng theo loại/model mô phỏng, không dùng một ảnh `boat.webp` cho mọi tuyến.

---

## 8. NPC và quan hệ

### 8.1. Vai NPC bắt buộc

- Thuyền trưởng, thuyền viên, nhân viên check-in, đầu bếp, bartender, hướng dẫn viên lặn, ngư dân, chủ homestay, tài xế cảng, bác sĩ đảo, cứu hộ biển, khách du lịch, influencer/model, gia đình địa phương, nhân viên hải quan/biên phòng.
- NPC có tên, avatar painted A, tuổi/giới/vùng, nghề/thu nhập, tài sản/gia đình nếu là NPC quan hệ, lịch ca, tính cách, sở thích, ranh giới, ký ức và callback.
- NPC bản địa không phải “phông nền”: có đời sống, mùa vụ, thu nhập phụ thuộc du lịch, quan điểm bảo tồn, gia đình và giới hạn tiếp khách.

### 8.2. Tương tác mẫu

- Hỏi thuyền trưởng về thời tiết; tin/tự kiểm tra dự báo.
- Thương lượng tour riêng; giá rẻ bất thường có thể là lừa đảo/thiếu áo phao.
- Mời NPC đi đảo; NPC từ chối vì lịch làm việc, tiền, say sóng, gia đình, ranh giới.
- Quen influencer trên du thuyền; follower/danh tiếng, scandal, creator collab.
- Cứu NPC say sóng/mất đồ; tăng thân mật ít, không farm lặp.
- Tranh cãi cabin/chi phí; chia tiền minh bạch qua ledger.
- Sex talk trong cabin/boong riêng; NPC đồng ý/điều kiện/hoãn/từ chối theo thân mật, mood, riêng tư.
- Sau chuyến: nhắn tin, gửi ảnh, đánh giá tour, hẹn chuyến sau, callback nhiều tháng.

Quota quan hệ giữ chuẩn: 10 lượt random + 20 lượt app/ngày game; gặp NPC trên tàu theo bối cảnh không phá quota bằng cách spam đổi tàu. Năng lượng xã hội, thời gian và cooldown từng NPC vẫn áp dụng.

---

## 9. Kinh tế, nghề nghiệp và mở rộng đời sống

- **Làm việc mùa vụ đảo**: lễ tân, hướng dẫn viên, thuyền viên, đầu bếp, thợ lặn, chụp ảnh, bán hải sản, homestay.
- **Kinh doanh**: mua cano/yacht cho thuê, mở tour, homestay, quán cafe, trường lặn; cần giấy phép, bảo hiểm, bảo trì, mùa thấp điểm, bão.
- **Bất động sản đảo**: đất/căn hộ/homestay theo pháp lý địa phương; người nước ngoài bị hạn chế ở nhiều nước; rủi ro quy hoạch, nước ngọt, điện, rác, biến đổi khí hậu.
- **Creator**: vlog đảo, review du thuyền, affiliate; thu nhập biến động, bản quyền nhạc, quyền riêng tư, tài trợ phải khai báo.
- **Học kỹ năng**: bơi, lặn, lái thuyền, sơ cứu biển, khí tượng, ngoại ngữ du lịch; chứng chỉ mở nghề/tuyến xa.
- **Chuyển nhà ra đảo**: chi phí sinh hoạt, trường học/bệnh viện hạn chế, internet, bão, cộng đồng nhỏ, gia đình phản ứng.

Tiền nhanh từ tour/creator/cho thuê tàu bị giới hạn theo mùa, giờ làm, chi phí vận hành, thuế, bảo trì và cooldown; không biến đảo thành máy in tiền.

---

## 10. UI/UX

### 10.1. Màn hình “Du lịch biển & đảo”

- Bản đồ 2D/địa cầu nhẹ với điểm cảng/đảo thật, lọc quốc gia/vùng biển/độ xa/ngân sách/mùa/hoạt động.
- Thẻ điểm đến: ảnh painted riêng, tên thật, quốc gia, cảng, thời gian tàu, mùa đẹp, sóng, visa, giá từ, độ đông.
- Chi tiết tuyến: lịch tàu, loại tàu, cabin, hành lý, chính sách hủy, thời tiết dự báo, cảnh báo biển.
- Lịch trình: timeline ngày/giờ game, chi phí ledger, giấy tờ checklist, người đi cùng, bảo hiểm.
- Trên tàu: background live-action, đồng hồ gọn, vị trí chặng, trạng thái biển, nút hoạt động/NPC/cabin/boong tàu.
- Mobile: bottom sheet, không tràn ngang, ảnh lazy-load, nút lớn, giảm hạt FX.

### 10.2. Tìm kiếm và so sánh

- Tìm không dấu/alias: “Phu Quoc”, “Bora Bora”, “Santorini”, “dao xa”.
- So sánh tối đa 3 điểm đến: chi phí, thời gian, visa, sóng, hoạt động, độ xa, mùa.
- Gợi ý theo ngân sách/tuổi/sức khỏe/người đi cùng; cảnh báo nếu nhân vật say sóng, không biết bơi, đang mang thai, trẻ nhỏ, cao tuổi.
- Không hiển thị địa điểm bị cấm/đặc biệt như tour thường.

---

## 11. Save, import/export và open-source asset pack

- Save lưu `destinationId`, `routeId`, `cabinClass`, seed, ledger, giấy tờ, NPC đi cùng, trạng thái chuyến; không lưu base64 ảnh.
- Export chuyến đi/ảnh kỷ niệm thành pack có manifest, license, nguồn địa danh, background/scene ID.
- Import background/cabin/tàu/đảo do cộng đồng đóng góp phải qua kiểm tra schema, kích thước, hash, license, nội dung, logo/thương hiệu và an toàn file.
- Asset pack ghi rõ: tác giả, license, nguồn cảm hứng, địa điểm thật, ngày tạo, phiên bản, hash, giới hạn sử dụng.
- Không copy ảnh quảng cáo hãng tàu/khách sạn, logo, bản đồ có bản quyền; vẽ lại 2D painted nguyên bản.
- Save cũ chưa có hệ thuyền: migration thêm trường rỗng, không mất tiền/tài sản/quan hệ; chuyến đang dở từ bản cũ phải hoàn tất hoặc hoàn tiền an toàn.

---

## 12. Thứ tự triển khai đề xuất

### Đợt 1 — Lõi Việt Nam + Đông Nam Á

- 13 điểm Việt Nam, 12 điểm Đông Nam Á, phà/tàu cao tốc/cano/du thuyền Hạ Long.
- Check-in, cabin/ghế, thời tiết/biển động, say sóng, hủy chuyến, lặn/snorkeling/câu cá.
- NPC thuyền trưởng/thuyền viên/hướng dẫn viên/chủ homestay.
- Background cảng/boong tàu/cabin/bãi biển/hải đăng; live-action 8 scene đầu.

### Đợt 2 — Du thuyền quốc tế + đảo nổi tiếng

- Địa Trung Hải, Caribbean, Alaska, Singapore–Malaysia–Thái Lan, Nhật–Hàn.
- Visa nhiều cảng, cabin ban công/suite, show/nhà hàng/casino mô phỏng, tour cảng.
- Influencer/model/doanh nhân NPC trên du thuyền.

### Đợt 3 — Đảo xa/thám hiểm

- Ogasawara, Raja Ampat, Maldives, Seychelles, Galápagos, Nam Cực, atoll Thái Bình Dương.
- Giấy phép bảo tồn, cứu hộ xa, bảo hiểm đặc biệt, expedition/liveaboard.
- Nghề/kinh doanh đảo, mua tàu/homestay, chuyển nhà ra đảo.

---

## 13. Acceptance tests

### 13.1. Catalog và địa điểm thật

- **BOAT-01**: Catalog có tối thiểu 80 điểm đến/cảng thật thuộc ít nhất 35 quốc gia/vùng lãnh thổ; mỗi mục có tên thật, quốc gia, cảng, tọa độ, độ xa, mùa, hoạt động, rủi ro.
- **BOAT-02**: Việt Nam có tối thiểu 13 điểm gồm Cát Bà, Cô Tô, Bạch Long Vĩ, Lý Sơn, Cù Lao Chàm, Phú Quý, Côn Đảo, Phú Quốc, Nam Du, Hòn Sơn, Thổ Chu.
- **BOAT-03**: Tìm kiếm không dấu/alias tìm đúng Phú Quốc, Côn Đảo, Santorini, Bora Bora, Galápagos.
- **BOAT-04**: Trường Sa/khu vực đặc biệt không bán vé du lịch tự do mặc định; chỉ mở qua cấp phép/nhiệm vụ.
- **BOAT-05**: Mỗi điểm đến có tối thiểu 2 background riêng và không dùng nền trắng/icon thay ảnh.
- **BOAT-06**: Tên hãng/tàu thương mại chỉ hiển thị khi có nguồn/ngày kiểm tra; nếu không, dùng tên hư cấu.

### 13.2. Tuyến, vé, cabin, giấy tờ

- **BOAT-07**: Mỗi tuyến hiện cảng đi/đến, khoảng cách, thời lượng, lịch, loại tàu, hành lý, giá, phí cảng, chính sách hủy.
- **BOAT-08**: Ghế/cabin có tồn kho theo seed; mùa cao điểm hết hạng rẻ trước, không đặt trùng cabin.
- **BOAT-09**: Nhân vật thiếu hộ chiếu/visa bị chặn trước thanh toán hoặc check-in với lý do rõ và cách khắc phục.
- **BOAT-10**: Du thuyền nhiều nước kiểm tra giấy tờ từng cảng; thiếu một nước xử lý đúng quy tắc đã công bố.
- **BOAT-11**: Trẻ em/sơ sinh đi cùng người giám hộ, áo phao đúng cỡ; nhân vật dưới 18 không tự đặt yacht/cabin 18+.
- **BOAT-12**: Hủy do bão hoàn/đổi theo chính sách; lỡ tàu do người chơi mất phí đúng ledger.
- **BOAT-13**: Giá thay đổi theo mùa/cabin/độ khó nhưng không farm mua–bán vé; vé định danh và chống reload reroll.
- **BOAT-14**: Tổng chi phí gồm vé, phí cảng, cabin, hành lý, di chuyển, ăn, tour, khách sạn, bảo hiểm, visa/phí môi trường.

### 13.3. Thời tiết, biển động, an toàn

- **BOAT-15**: Dự báo thời tiết/biển hiển thị trước đặt vé và cập nhật theo ngày/giờ game.
- **BOAT-16**: Biển động cấp cao hủy cano/snorkeling/kayak; tàu lớn có thể chậm/đổi cảng.
- **BOAT-17**: Thuyền trưởng có quyền hủy vì an toàn; tiền/khuyên bảo không ép tàu chạy bão.
- **BOAT-18**: Say sóng phụ thuộc tàu/sóng/sức khỏe/thuốc/chỗ ngồi; không cộng/trừ điểm quá mức.
- **BOAT-19**: Sự cố máy/mắc cạn/y tế kích hoạt chuỗi cứu hộ, áo phao, sơ cứu, chi phí/bảo hiểm.
- **BOAT-20**: Lặn sâu cần chứng chỉ/hướng dẫn viên/kiểm tra sức khỏe; vi phạm có rủi ro và bị ngăn hợp lý.
- **BOAT-21**: Đảo xa có giới hạn y tế/cứu hộ; chuyển viện tốn thời gian/tiền và phụ thuộc bảo hiểm.
- **BOAT-22**: Tử vong trên biển không vô cớ; có cảnh báo, lựa chọn phòng ngừa, cứu hộ và hậu quả theo 6 trụ cột.

### 13.4. Gameplay, NPC, quan hệ

- **BOAT-23**: Chuyến ngắn có scene Chậm 3–7 beat và Skip nhanh; hai nhịp cùng thời gian/chi phí/kết quả seed.
- **BOAT-24**: Kỳ nghỉ đảo có lịch trình từng ngày, năng lượng, thời tiết, hoạt động thay thế khi mưa/bão.
- **BOAT-25**: NPC thuyền trưởng/thuyền viên/hướng dẫn viên/chủ homestay có lịch, tính cách, ký ức, callback.
- **BOAT-26**: NPC quan hệ trên tàu/đảo có nghề/thu nhập/tài sản/gia đình khớp nhau, gồm influencer/model/doanh nhân/ngư dân.
- **BOAT-27**: Mời NPC đi đảo có đồng ý/điều kiện/hoãn/từ chối theo lịch, tiền, say sóng, quan hệ, ranh giới.
- **BOAT-28**: Quota 10 random + 20 app/ngày, năng lượng xã hội và cooldown NPC không bị phá bằng spam đổi tàu.
- **BOAT-29**: Thân mật/have sex trên cabin/yacht chỉ người lớn đồng thuận, riêng tư, tránh thai/% thụ thai, fade-to-black, aftercare.
- **BOAT-30**: Điểm quan hệ/kỹ năng cộng ít, giảm khi lặp, có trần ngày/tuần và lý do hiển thị tối đa 3 thay đổi chính.

### 13.5. Hoạt động, kinh tế, nghề

- **BOAT-31**: Mỗi điểm đến có tối thiểu 6 hoạt động riêng; không sao chép cùng danh sách cho mọi đảo.
- **BOAT-32**: Lặn/snorkeling/câu cá/kayak kiểm tra bơi, chứng chỉ, thiết bị, thời tiết, bảo tồn.
- **BOAT-33**: Câu cá có giấy phép/mùa/kích thước/thả cá; bán cá/creator không farm tiền vô hạn.
- **BOAT-34**: Làm việc mùa vụ đảo có tuyển dụng/cooldown/KPI/lương/thuế/bảo hiểm; rớt việc phải chờ ứng tuyển lại.
- **BOAT-35**: Mua tàu/yacht/homestay có giấy phép, bảo trì, bảo hiểm, mùa thấp điểm, bão, thuế và dòng tiền.
- **BOAT-36**: Bất động sản đảo kiểm tra pháp lý người nước ngoài/quy hoạch/nước điện/rác/biến đổi khí hậu.
- **BOAT-37**: Creator quay vlog/livestream có follower, tài trợ, bản quyền, quyền riêng tư, scandal và giới hạn thu nhập.

### 13.6. Hình ảnh, live-action, UI/UX, hiệu năng

- **BOAT-38**: 3D disable cứng, 0 request GLB/WebGL cho scene thuyền; 2D painted/live-action là hình chính.
- **BOAT-39**: Background cảng/boong/cabin/bãi biển hợp layout, safe zone avatar/NPC/UI, parallax nhẹ, sáng/chiều/tối/mưa.
- **BOAT-40**: Avatar NPC painted A cute/xinh/có nét, background lung linh họa tiết random, không nền trắng/flat/procedural.
- **BOAT-41**: Ảnh tàu/cabin/sản phẩm riêng theo loại; không dùng một ảnh thuyền cho mọi tuyến/cabin.
- **BOAT-42**: Live-action có tối thiểu 18 scene, mỗi scene 3 beat, pose/camera/FX/Skip, mobile giảm hạt và giữ FPS mục tiêu.
- **BOAT-43**: Header đồng hồ gọn ẩn giây; chi tiết giờ/thời tiết/biển mở bằng popover, không nhấp nháy gây choáng.
- **BOAT-44**: Desktop/mobile không tràn ngang/scroll lồng; bản đồ/thẻ điểm đến lazy-load, console error = 0.
- **BOAT-45**: Tải lạnh màn hình du lịch biển đạt ngân sách QA hiện hành; không tải toàn bộ catalog ảnh cùng lúc.

### 13.7. Save/import/export/open-source

- **BOAT-46**: Save/reload giữa hành trình giữ đúng tuyến, cabin, thời tiết, NPC, ledger, giấy tờ và seed.
- **BOAT-47**: Revert/nhánh timeline không reroll bão, cứu hộ, thụ thai, giá vé hay kết quả lặn/câu cá nếu cùng quyết định.
- **BOAT-48**: Save cũ migration thêm hệ thuyền không mất tiền/tài sản/quan hệ; chuyến dở xử lý an toàn.
- **BOAT-49**: Export/import asset pack đảo/tàu/cabin có manifest/schema/license/hash/version và kiểm tra an toàn.
- **BOAT-50**: Import ảnh cộng đồng bị chặn nếu thiếu license, chứa logo/ảnh quảng cáo, file độc, kích thước sai hoặc nội dung không phù hợp.
- **BOAT-51**: Export kỷ niệm/chuyến đi không chứa dữ liệu nhạy cảm của NPC ngoài phạm vi người chơi chọn.
- **BOAT-52**: Builder nộp bằng chứng lái UI thật: đặt vé Việt Nam, hủy do biển động, du thuyền quốc tế, đảo xa, cứu hộ, save/reload, screenshot desktop/mobile.

---

## 14. Điều kiện nghiệm thu tổng thể

Chỉ coi hệ du lịch thuyền/đảo xa đạt khi:

1. Lái UI thật trọn luồng tối thiểu: **Rạch Giá → Nam Du**, **Phan Thiết → Phú Quý biển động/hủy chuyến**, **Singapore → Penang/Phuket du thuyền**, **Ushuaia → Nam Cực expedition** hoặc tuyến đảo xa tương đương.
2. Có số đếm runtime: điểm đến, quốc gia, cảng, tuyến, loại tàu, cabin, background, live-action scene, NPC vai trò.
3. Có screenshot desktop/mobile: bản đồ, thẻ đảo, chi tiết tuyến, check-in, boong tàu, cabin, biển động, lặn/câu cá, cứu hộ.
4. Có console log, tải lạnh, network log chứng minh 0 GLB, save cũ load/chơi/lưu/reload.
5. Report tách rõ: đã lái UI kiểm chứng / mới code-test / chưa đạt-giới hạn. Nút/UI có sẵn nhưng chưa chơi được không tính hoàn thành.
