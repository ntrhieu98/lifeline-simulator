// Du lịch thuyền / du thuyền / đảo xa: 132 cảng, đảo và quần đảo có thật
// theo quốc gia (catalog game-expansion/boat-island-travel-real-places.md),
// hãng tàu hư cấu, giá là mô phỏng cân bằng game — không phải báo giá thật.
// Giấy tờ dùng chung hệ passport/visa; thời tiết/biển động theo seed ngày;
// NPC thuyền viên/khách vào danh bạ; cảnh live-action 2D Chậm/Skip.
import { useMemo, useState } from "react";
import { gameDay } from "@/game/calendar";
import { costOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { genNpc } from "@/game/npc";
import { uid } from "@/game/random";
import { applyFx, fxText } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { passportOk, visaOk, visaRequirement } from "./Travel";
import { LIVE } from "@/art/bg";
import { LiveAction } from "@/features/library/Library2D";
import { Chips, Locked, Sheet, card } from "@/components/ui";

type Dest = [string, string, string, string, number, string, string];
const DESTS: Dest[] = [["vn-cat-ba", "Cát Bà, Hải Phòng", "Việt Nam", "Bến phà Đồng Bài/Gót, cảng Cát Bà, vịnh Lan Hạ", 1, "Phà, kayak Lan Hạ, leo núi, làng chài, hải sản", "Việt Nam"], ["vn-co-to", "Cô Tô, Quảng Ninh", "Việt Nam", "Cảng Ao Tiên/Vân Đồn, cảng Cô Tô", 2, "Tàu cao tốc, bãi Hồng Vàn, hải đăng, câu mực đêm", "Việt Nam"], ["vn-quan-lan", "Quan Lạn/Minh Châu, Quảng Ninh", "Việt Nam", "Cảng Ao Tiên, Quan Lạn/Minh Châu", 2, "Bãi dài, xe điện, đình/chùa, chợ hải sản", "Việt Nam"], ["vn-bach-long-vi", "Bạch Long Vĩ, Hải Phòng", "Việt Nam", "Cảng cá/tàu khách Hải Phòng–Bạch Long Vĩ", 4, "Đảo xa tiền tiêu, hải đăng, ngư dân, biển động mạnh", "Việt Nam"], ["vn-con-co", "Cồn Cỏ, Quảng Trị", "Việt Nam", "Cảng Cửa Việt, cảng Cồn Cỏ", 3, "Đảo nhỏ, rừng, lặn, lịch sử, ít dịch vụ", "Việt Nam"], ["vn-ly-son", "Lý Sơn, Quảng Ngãi", "Việt Nam", "Cảng Sa Kỳ, cảng Lý Sơn", 2, "Núi lửa, cổng Tò Vò, tỏi Lý Sơn, thuyền thúng", "Việt Nam"], ["vn-cu-lao-cham", "Cù Lao Chàm, Quảng Nam/Đà Nẵng", "Việt Nam", "Bến Cửa Đại, bến Bãi Làng", 1, "Cano, snorkeling, khu bảo tồn biển, làng chài", "Việt Nam"], ["vn-phu-quy", "Phú Quý, Bình Thuận", "Việt Nam", "Cảng Phan Thiết, cảng Phú Quý", 3, "Tàu biển, hải đăng, bãi Nhỏ, điện gió, sóng lớn mùa gió", "Việt Nam"], ["vn-con-dao", "Côn Đảo, Bà Rịa–Vũng Tàu", "Việt Nam", "Cảng Bến Đầm, sân bay Côn Đảo", 3, "Di tích nhà tù, rùa biển, lặn, rừng quốc gia", "Việt Nam"], ["vn-phu-quoc", "Phú Quốc, Kiên Giang", "Việt Nam", "Cảng Bãi Vòng, cảng An Thới, sân bay Phú Quốc", 2, "Phà/tàu cao tốc, cáp treo, lặn, chợ đêm, resort", "Việt Nam"], ["vn-nam-du", "Nam Du, Kiên Giang", "Việt Nam", "Cảng Rạch Giá, cảng Nam Du", 3, "Quần đảo, hải đăng, bãi Mến, tàu cá, homestay", "Việt Nam"], ["vn-hon-son", "Hòn Sơn, Kiên Giang", "Việt Nam", "Cảng Rạch Giá, cảng Hòn Sơn", 2, "Leo Ma Thiên Lãnh, bãi Bàng, câu cá, làng chài", "Việt Nam"], ["vn-tho-chu", "Thổ Chu, Kiên Giang", "Việt Nam", "Tàu từ Phú Quốc/Rạch Giá theo lịch", 5, "Đảo xa, ít khách, ngư dân, cứu hộ khó, sóng lớn", "Việt Nam"], ["vn-truong-sa-tour", "Quần đảo Trường Sa", "Việt Nam", "Chỉ tuyến được phép/đặc biệt, không du lịch tự do mặc định", 5, "Chỉ mở khi có nhiệm vụ/cấp phép; không bán vé đại trà", "Việt Nam"], ["th-koh-samui", "Koh Samui", "Thái Lan", "Koh Samui; cảng Nathon/Lipa Noi, phà từ Donsak", 2, "Resort, thác, chùa, chợ đêm, thuyền quanh đảo", "Đông Nam Á"], ["th-koh-phangan", "Koh Phangan", "Thái Lan", "Koh Phangan; cảng Thong Sala", 2, "Full Moon Party mô phỏng an toàn, yoga, bãi biển, DJ", "Đông Nam Á"], ["th-koh-tao", "Koh Tao", "Thái Lan", "Koh Tao; cảng Mae Haad", 3, "Học lặn PADI-like hư cấu, snorkeling, viewpoint", "Đông Nam Á"], ["th-phuket-phi-phi", "Koh Phi Phi", "Thái Lan", "Phuket Rassada Pier → Koh Phi Phi", 2, "Vịnh Maya, kayak, lặn, tour thuyền dài", "Đông Nam Á"], ["th-krabi-railay", "Railay bằng thuyền", "Thái Lan", "Krabi/Ao Nang → Railay bằng thuyền", 1, "Leo vách đá, hang, bãi biển, thuyền đuôi dài", "Đông Nam Á"], ["th-koh-lipe", "Koh Lipe", "Thái Lan", "Pak Bara → Koh Lipe", 3, "Atoll, lặn, hoàng hôn, đảo nhỏ đi bộ", "Đông Nam Á"], ["my-langkawi", "Kuah", "Malaysia", "Kuala Perlis/Kuala Kedah → Kuah, Langkawi", 2, "Cáp treo, cầu Sky Bridge, duty-free, rừng ngập mặn", "Đông Nam Á"], ["my-penang", "George Town", "Malaysia", "George Town, Penang; phà Butterworth", 1, "Ẩm thực, phố cổ UNESCO, street art, đồi Penang", "Đông Nam Á"], ["my-perhentian", "Perhentian Besar/Kecil", "Malaysia", "Kuala Besut → Perhentian Besar/Kecil", 2, "Snorkeling rùa/cá mập rạn, bãi cát, lặn", "Đông Nam Á"], ["my-tioman", "Tioman", "Malaysia", "Mersing/Tanjung Gemok → Tioman", 3, "Rừng, thác, lặn, làng chài, mùa gió", "Đông Nam Á"], ["id-bali-nusa-penida", "Nusa Penida/Nusa Lembongan", "Indonesia", "Sanur → Nusa Penida/Nusa Lembongan", 2, "Kelingking, cá đuối manta, đường dốc, đền biển", "Đông Nam Á"], ["id-gili", "Gili Trawangan/Meno/Air", "Indonesia", "Bali/Lombok → Gili Trawangan/Meno/Air", 2, "Xe đạp, rùa biển, hoàng hôn, không xe máy", "Đông Nam Á"], ["id-komodo", "Komodo/Padar/Rinca", "Indonesia", "Labuan Bajo → Komodo/Padar/Rinca", 3, "Rồng Komodo, liveaboard, lặn, đồi Padar", "Đông Nam Á"], ["id-raja-ampat", "Waisai", "Indonesia", "Sorong → Waisai, Raja Ampat", 5, "Lặn đỉnh cao, homestay, chim thiên đường, đảo đá vôi", "Đông Nam Á"], ["id-bunaken", "Bunaken", "Indonesia", "Manado → Bunaken", 3, "Vách san hô, lặn, làng đảo", "Đông Nam Á"], ["ph-palawan-el-nido", "El Nido", "Philippines", "El Nido, Palawan; tour thuyền A/B/C/D", 3, "Lagoon, kayak, vách đá vôi, snorkeling", "Đông Nam Á"], ["ph-coron", "Coron", "Philippines", "Coron, Palawan; cảng Coron", 3, "Hồ Kayangan, xác tàu đắm, lặn, suối nước nóng", "Đông Nam Á"], ["ph-boracay", "Boracay", "Philippines", "Caticlan → Boracay", 2, "White Beach, thuyền buồm paraw, thể thao nước", "Đông Nam Á"], ["ph-cebu-bohol", "Tagbilaran", "Philippines", "Cebu Pier → Tagbilaran, Bohol", 2, "Chocolate Hills, khỉ tarsier, Panglao, lặn", "Đông Nam Á"], ["ph-siargao", "Siargao", "Philippines", "Siargao; cảng Dapa", 3, "Lướt sóng Cloud 9, lagoon, island hopping", "Đông Nam Á"], ["sg-singapore-cruise", "Marina Bay Cruise Centre", "Singapore", "Marina Bay Cruise Centre, HarbourFront", 1, "Du thuyền quốc tế, Sentosa, ẩm thực, mua sắm", "Đông Nam Á"], ["kh-koh-rong", "Koh Rong/Koh Rong Sanloem", "Campuchia", "Sihanoukville → Koh Rong/Koh Rong Sanloem", 2, "Bãi dài, phát quang sinh học, snorkeling", "Đông Nam Á"], ["mm-myeik", "Myeik Archipelago", "Myanmar", "Myeik Archipelago", 4, "Đảo hoang, thuyền, cộng đồng Moken, cấp phép", "Đông Nam Á"], ["bn-labuan", "Labuan", "Brunei/Malaysia", "Muara → Labuan", 2, "Phà quốc tế, bảo tàng biển, duty-free", "Đông Nam Á"], ["cn-hainan-sanya", "Tam Á/Hải Nam", "Trung Quốc", "Tam Á/Hải Nam; cảng Tam Á", 2, "Resort, lặn, hải sản, du thuyền", "Đông Á và Thái Bình Dương gần"], ["cn-zhoushan-putuoshan", "Phổ Đà Sơn", "Trung Quốc", "Chu Sơn → Phổ Đà Sơn", 2, "Hành hương Phật giáo, phà, hải sản", "Đông Á và Thái Bình Dương gần"], ["tw-green-island", "Green Island/Lyudao", "Đài Loan", "Taitung Fugang → Green Island/Lyudao", 3, "Suối nước nóng biển, lặn, hải đăng", "Đông Á và Thái Bình Dương gần"], ["tw-orchid-island", "Orchid Island/Lanyu", "Đài Loan", "Taitung → Orchid Island/Lanyu", 4, "Văn hóa Tao, thuyền tatala, đá núi lửa", "Đông Á và Thái Bình Dương gần"], ["tw-penghu", "Penghu", "Đài Loan", "Kaohsiung/Budai → Penghu", 3, "Cột đá bazan, cầu, hải sản, gió mạnh", "Đông Á và Thái Bình Dương gần"], ["jp-okinawa-ishigaki", "Ishigaki", "Nhật Bản", "Ishigaki, Okinawa", 3, "Kabira Bay, lặn cá đuối, đảo Yaeyama", "Đông Á và Thái Bình Dương gần"], ["jp-ogasawara", "Chichijima", "Nhật Bản", "Tokyo Takeshiba → Chichijima, Ogasawara", 5, "Tàu 24 giờ, cá voi, đảo xa UNESCO, không sân bay", "Đông Á và Thái Bình Dương gần"], ["jp-setouchi-naoshima", "Naoshima", "Nhật Bản", "Uno/Takamatsu → Naoshima", 1, "Nghệ thuật đương đại, bảo tàng, xe đạp", "Đông Á và Thái Bình Dương gần"], ["jp-sado", "Sado Island", "Nhật Bản", "Niigata → Sado Island", 2, "Thuyền chậu tarai-bune, mỏ vàng, trống taiko", "Đông Á và Thái Bình Dương gần"], ["kr-jeju", "Jeju", "Hàn Quốc", "Mokpo/Wando → Jeju", 2, "Hallasan, thác, hải nữ haenyeo, quýt", "Đông Á và Thái Bình Dương gần"], ["kr-ulleungdo", "Ulleungdo", "Hàn Quốc", "Pohang/Gangneung → Ulleungdo", 3, "Vách đá, mực, đường ven biển, sóng lớn", "Đông Á và Thái Bình Dương gần"], ["hk-lamma", "Lamma Island", "Hồng Kông", "Central Pier → Lamma Island", 1, "Đi bộ, hải sản, bãi biển", "Đông Á và Thái Bình Dương gần"], ["mo-macau-ferry", "Hong Kong–Macau Ferry Terminal/Taipa", "Ma Cao", "Hong Kong–Macau Ferry Terminal/Taipa", 1, "Phà cao tốc, phố cổ, casino mô phỏng", "Đông Á và Thái Bình Dương gần"], ["au-whitsundays", "Hamilton Island/Whitsundays", "Úc", "Airlie Beach → Hamilton Island/Whitsundays", 2, "Whitehaven Beach, thuyền buồm, Great Barrier Reef", "Châu Đại Dương và Nam Thái Bình Dương"], ["au-cairns-reef", "Green Island/Fitzroy Island/rạn san hô", "Úc", "Cairns → Green Island/Fitzroy Island/rạn san hô", 2, "Lặn/snorkeling, tàu đáy kính, liveaboard", "Châu Đại Dương và Nam Thái Bình Dương"], ["au-tasmania", "Devonport", "Úc", "Melbourne/Geelong → Devonport, Tasmania", 2, "Phà đêm Spirit of Tasmania-like, núi, ẩm thực", "Châu Đại Dương và Nam Thái Bình Dương"], ["au-rottnest", "Rottnest Island", "Úc", "Fremantle/Perth → Rottnest Island", 1, "Quokka, xe đạp, bãi biển", "Châu Đại Dương và Nam Thái Bình Dương"], ["nz-waiheke", "Waiheke Island", "New Zealand", "Auckland → Waiheke Island", 1, "Rượu vang, bãi biển, nghệ thuật", "Châu Đại Dương và Nam Thái Bình Dương"], ["nz-bay-of-islands", "Paihia/Russell", "New Zealand", "Paihia/Russell, Bay of Islands", 2, "Thuyền buồm, cá heo, lịch sử", "Châu Đại Dương và Nam Thái Bình Dương"], ["nz-stewart", "Stewart Island/Rakiura", "New Zealand", "Bluff → Stewart Island/Rakiura", 3, "Chim kiwi, trekking, sóng Eo biển Foveaux", "Châu Đại Dương và Nam Thái Bình Dương"], ["fj-mamanuca", "Mamanuca/Yasawa", "Fiji", "Port Denarau → Mamanuca/Yasawa", 3, "Resort đảo, lặn, văn hóa Fiji, kava", "Châu Đại Dương và Nam Thái Bình Dương"], ["pf-bora-bora", "Moorea/Bora Bora", "Polynésie thuộc Pháp", "Tahiti → Moorea/Bora Bora", 4, "Lagoon, bungalow trên nước, cá đuối/cá mập", "Châu Đại Dương và Nam Thái Bình Dương"], ["nc-noumea-isle-pines", "Isle of Pines", "New Caledonia", "Nouméa → Isle of Pines", 3, "Lagoon UNESCO, thông cột, snorkeling", "Châu Đại Dương và Nam Thái Bình Dương"], ["vu-port-vila", "Port Vila", "Vanuatu", "Port Vila, Efate", 3, "Blue holes, thác, văn hóa Melanesia", "Châu Đại Dương và Nam Thái Bình Dương"], ["sb-honiara", "Honiara", "Quần đảo Solomon", "Honiara, Guadalcanal", 4, "Xác tàu/máy bay Thế chiến II, lặn", "Châu Đại Dương và Nam Thái Bình Dương"], ["pg-port-moresby", "Port Moresby và đảo lân cận", "Papua New Guinea", "Port Moresby và đảo lân cận", 4, "Văn hóa đa dạng, lặn, cần hướng dẫn địa phương", "Châu Đại Dương và Nam Thái Bình Dương"], ["to-tongatapu", "Nukuʻalofa", "Tonga", "Nukuʻalofa, Tongatapu", 4, "Cá voi lưng gù theo mùa, hang biển", "Châu Đại Dương và Nam Thái Bình Dương"], ["ws-upolu", "Apia", "Samoa", "Apia, Upolu", 4, "To Sua Ocean Trench, thác, văn hóa Samoa", "Châu Đại Dương và Nam Thái Bình Dương"], ["ck-rarotonga", "Rarotonga/Aitutaki", "Quần đảo Cook", "Rarotonga/Aitutaki", 5, "Lagoon, thuyền vaka, đảo xa", "Châu Đại Dương và Nam Thái Bình Dương"], ["ki-tarawa", "Tarawa Atoll", "Kiribati", "Tarawa Atoll", 5, "Atoll thấp, biến đổi khí hậu, lịch sử chiến tranh", "Châu Đại Dương và Nam Thái Bình Dương"], ["tv-funafuti", "Funafuti Atoll", "Tuvalu", "Funafuti Atoll", 5, "Đảo quốc nhỏ, lagoon, đời sống cộng đồng", "Châu Đại Dương và Nam Thái Bình Dương"], ["gr-santorini", "Santorini", "Hy Lạp", "Piraeus/Athens → Santorini", 2, "Phà, caldera, hoàng hôn Oia, rượu vang", "Châu Âu"], ["gr-mykonos", "Mykonos", "Hy Lạp", "Piraeus/Rafina → Mykonos", 2, "Cối xay gió, nightlife, bãi biển", "Châu Âu"], ["gr-crete", "Heraklion/Chania", "Hy Lạp", "Piraeus → Heraklion/Chania, Crete", 2, "Phà đêm, Knossos, hẻm núi Samaria", "Châu Âu"], ["gr-corfu", "Corfu", "Hy Lạp", "Igoumenitsa → Corfu", 1, "Phố cổ UNESCO, bãi biển, olive", "Châu Âu"], ["it-capri", "Capri", "Ý", "Naples/Sorrento → Capri", 1, "Blue Grotto, Faraglioni, mua sắm", "Châu Âu"], ["it-sardinia", "Olbia/Cagliari", "Ý", "Civitavecchia/Naples → Olbia/Cagliari, Sardinia", 2, "Phà đêm, bãi biển, nuraghe", "Châu Âu"], ["it-sicily-aeolian", "Lipari/Vulcano/Stromboli", "Ý", "Milazzo → Lipari/Vulcano/Stromboli", 2, "Núi lửa, tắm bùn, thuyền đêm", "Châu Âu"], ["es-balearic-mallorca", "Palma de Mallorca", "Tây Ban Nha", "Barcelona/Valencia → Palma de Mallorca", 2, "Phà, vịnh nhỏ, xe đạp, phố cổ", "Châu Âu"], ["es-ibiza-formentera", "Formentera", "Tây Ban Nha", "Ibiza → Formentera", 1, "Bãi biển, xe máy, hoàng hôn", "Châu Âu"], ["es-canary-tenerife", "Tenerife", "Tây Ban Nha", "Cádiz/Huelva → Tenerife, Canary", 4, "Núi lửa Teide, cá voi, phà dài", "Châu Âu"], ["fr-corsica", "Ajaccio/Bastia", "Pháp", "Marseille/Nice/Toulon → Ajaccio/Bastia, Corsica", 2, "Phà đêm, núi, bãi biển, ẩm thực", "Châu Âu"], ["hr-hvar", "Hvar/Brač/Vis", "Croatia", "Split → Hvar/Brač/Vis", 1, "Phà, oải hương, phố đá, thuyền", "Châu Âu"], ["mt-gozo", "Mġarr", "Malta", "Ċirkewwa → Mġarr, Gozo", 1, "Đền cổ, lặn, làng chài", "Châu Âu"], ["pt-madeira", "Funchal", "Bồ Đào Nha", "Funchal, Madeira; du thuyền Đại Tây Dương", 4, "Levada, rượu Madeira, cá voi", "Châu Âu"], ["pt-azores", "Ponta Delgada", "Bồ Đào Nha", "Ponta Delgada, São Miguel, Azores", 4, "Hồ miệng núi lửa, cá voi, suối nóng", "Châu Âu"], ["is-westman", "Vestmannaeyjar", "Iceland", "Landeyjahöfn → Vestmannaeyjar", 2, "Chim puffin, núi lửa Eldfell, phà", "Châu Âu"], ["no-lofoten", "Hurtigruten-like coastal voyage", "Na Uy", "Bodø → Lofoten; Hurtigruten-like coastal voyage", 3, "Fjords, cực quang mùa đông, làng chài", "Châu Âu"], ["fi-aland", "Åland", "Phần Lan/Thụy Điển", "Stockholm/Turku/Helsinki → Åland", 2, "Phà Baltic, xe đạp, đảo đá", "Châu Âu"], ["ee-saaremaa", "Muhu/Saaremaa", "Estonia", "Virtsu → Muhu/Saaremaa", 1, "Lâu đài Kuressaare, cối xay gió", "Châu Âu"], ["gb-scottish-isles", "Harris", "Vương quốc Anh", "Oban → Mull/Iona; Uig → Harris", 2, "Phà CalMac-like, lâu đài, whisky, puffin", "Châu Âu"], ["ie-aran", "Aran Islands", "Ireland", "Doolin/Rossaveal → Aran Islands", 2, "Vách đá, áo len, tiếng Ireland", "Châu Âu"], ["dk-bornholm", "Rønne", "Đan Mạch", "Køge/Ystad → Rønne, Bornholm", 2, "Xe đạp, khói cá, đá granite", "Châu Âu"], ["nl-wadden", "Terschelling/Vlieland", "Hà Lan", "Harlingen → Terschelling/Vlieland", 1, "Bãi bùn Wadden, hải cẩu, xe đạp", "Châu Âu"], ["de-helgoland", "Helgoland", "Đức", "Cuxhaven → Helgoland", 2, "Vách đá đỏ, duty-free, chim biển", "Châu Âu"], ["us-key-west", "Miami/Key West", "Hoa Kỳ", "Miami/Key West; phà Fort Myers–Key West", 2, "Hemingway, hoàng hôn Mallory Square, lặn", "Châu Mỹ và Caribbean"], ["us-alaska-inside-passage", "Juneau/Ketchikan/Skagway", "Hoa Kỳ", "Seattle/Vancouver → Juneau/Ketchikan/Skagway", 3, "Du thuyền Alaska, sông băng, cá voi", "Châu Mỹ và Caribbean"], ["us-hawaii-maui", "Maui/Honolulu", "Hoa Kỳ", "Maui/Honolulu, Hawaii", 4, "Núi lửa, lướt sóng, cá voi, luau", "Châu Mỹ và Caribbean"], ["us-puerto-rico-vieques", "Vieques/Culebra", "Puerto Rico", "Ceiba → Vieques/Culebra", 2, "Vịnh phát quang, bãi biển, ngựa hoang", "Châu Mỹ và Caribbean"], ["ca-vancouver-island", "Victoria/Nanaimo", "Canada", "Vancouver Tsawwassen → Victoria/Nanaimo", 1, "Phà BC, cá voi, rừng mưa", "Châu Mỹ và Caribbean"], ["ca-newfoundland", "Port aux Basques", "Canada", "North Sydney → Port aux Basques, Newfoundland", 3, "Phà dài, băng trôi, làng chài", "Châu Mỹ và Caribbean"], ["mx-cozumel", "Cozumel", "Mexico", "Playa del Carmen → Cozumel", 1, "Lặn rạn san hô, cenote gần đất liền", "Châu Mỹ và Caribbean"], ["mx-isla-mujeres", "Isla Mujeres", "Mexico", "Cancún → Isla Mujeres", 1, "Catamaran, bãi Norte, golf cart", "Châu Mỹ và Caribbean"], ["bz-caye-caulker", "Caye Caulker/Ambergris Caye", "Belize", "Belize City → Caye Caulker/Ambergris Caye", 2, "Blue Hole tour, snorkeling, go-slow island", "Châu Mỹ và Caribbean"], ["cu-havana-cruise", "Havana cruise port", "Cuba", "Havana cruise port", 3, "Xe cổ, nhạc, phố cổ; visa/chính sách đặc biệt", "Châu Mỹ và Caribbean"], ["jm-ochos-rios", "Ocho Rios/Montego Bay", "Jamaica", "Ocho Rios/Montego Bay", 3, "Thác Dunn’s River, reggae, du thuyền", "Châu Mỹ và Caribbean"], ["bs-nassau", "Nassau", "Bahamas", "Nassau, New Providence", 2, "Du thuyền, đảo tư nhân mô phỏng, lặn", "Châu Mỹ và Caribbean"], ["do-punta-cana", "La Romana/Punta Cana", "Cộng hòa Dominica", "La Romana/Punta Cana", 3, "Catamaran, đảo Saona, resort", "Châu Mỹ và Caribbean"], ["aw-aruba", "Oranjestad", "Aruba", "Oranjestad", 3, "Bãi biển, gió trade, lặn xác tàu", "Châu Mỹ và Caribbean"], ["cw-curacao", "Willemstad", "Curaçao", "Willemstad", 3, "Nhà màu, lặn, cầu Queen Emma", "Châu Mỹ và Caribbean"], ["br-fernando-noronha", "Fernando de Noronha", "Brazil", "Fernando de Noronha", 5, "Bảo tồn biển, giới hạn khách, lặn, phí môi trường", "Châu Mỹ và Caribbean"], ["br-ilha-grande", "Ilha Grande", "Brazil", "Angra dos Reis → Ilha Grande", 2, "Rừng Đại Tây Dương, bãi Lopes Mendes", "Châu Mỹ và Caribbean"], ["cl-easter-island", "Hanga Roa", "Chile", "Hanga Roa, Rapa Nui/Easter Island", 5, "Moai, văn hóa Rapa Nui, đảo xa", "Châu Mỹ và Caribbean"], ["ec-galapagos", "Baltra/Santa Cruz", "Ecuador", "Baltra/Santa Cruz, Galápagos", 5, "Du thuyền thám hiểm, rùa khổng lồ, quy định bảo tồn", "Châu Mỹ và Caribbean"], ["ar-ushuaia-antarctica", "bán đảo Nam Cực", "Argentina", "Ushuaia → bán đảo Nam Cực", 5, "Expedition cruise, Drake Passage, chim cánh cụt", "Châu Mỹ và Caribbean"], ["pe-titicaca", "đảo Uros/Taquile", "Peru/Bolivia", "Puno → đảo Uros/Taquile, hồ Titicaca", 3, "Thuyền totora, văn hóa Quechua/Aymara, độ cao", "Châu Mỹ và Caribbean"], ["tz-zanzibar", "Stone Town", "Tanzania", "Dar es Salaam → Stone Town, Zanzibar", 2, "Phà, gia vị, phố cổ, bãi biển", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["ke-lamu", "Lamu Island", "Kenya", "Lamu Island", 3, "Thuyền dhow, phố Swahili, lừa thay xe", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["mz-bazaruto", "Bazaruto Archipelago", "Mozambique", "Vilanculos → Bazaruto Archipelago", 3, "Dhow, dugong, cồn cát", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["mg-nosy-be", "Nosy Be", "Madagascar", "Ankify → Nosy Be", 3, "Lemur, ylang-ylang, lặn", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["mu-mauritius", "Port Louis", "Mauritius", "Port Louis", 4, "Lagoon, thác, văn hóa đa dạng", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["sc-seychelles", "Praslin/La Digue", "Seychelles", "Mahé → Praslin/La Digue", 4, "Đá granite, coco de mer, xe đạp", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["mv-maldives", "atoll/resort bằng speedboat/seaplane", "Maldives", "Malé → atoll/resort bằng speedboat/seaplane", 4, "Bungalow nước, cá đuối manta, cá mập voi", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["lk-sri-lanka-south", "Mirissa/Galle", "Sri Lanka", "Mirissa/Galle", 3, "Cá voi xanh, pháo đài Galle, trà", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["in-andaman-havelock", "Havelock/Swaraj Dweep", "Ấn Độ", "Port Blair → Havelock/Swaraj Dweep", 4, "Radhanagar Beach, lặn, phà", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["in-lakshadweep", "Lakshadweep", "Ấn Độ", "Kochi → Lakshadweep", 4, "Atoll, giấy phép, lặn", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["ae-dubai-abu-dhabi", "Dubai Port Rashid/Abu Dhabi cruise terminal", "UAE", "Dubai Port Rashid/Abu Dhabi cruise terminal", 2, "Du thuyền vùng Vịnh, skyline, sa mạc", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["om-musandam", "Khasab", "Oman", "Khasab, Musandam", 3, "Dhow fjord Ả Rập, cá heo", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["qa-doha", "Doha cruise terminal", "Qatar", "Doha cruise terminal", 2, "Bảo tàng, souq, skyline", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["eg-red-sea-hurghada", "Hurghada/Sharm el-Sheikh", "Ai Cập", "Hurghada/Sharm el-Sheikh", 3, "Biển Đỏ, lặn xác tàu, đảo Giftun", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["jo-aqaba", "Aqaba", "Jordan", "Aqaba", 3, "Lặn Biển Đỏ, Petra nối tour", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["il-haifa", "Haifa cruise port", "Israel", "Haifa cruise port", 3, "Vườn Baháʼí, Acre, lịch sử", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["tr-bosphorus-princes", "Princes’ Islands", "Thổ Nhĩ Kỳ", "Istanbul → Princes’ Islands", 1, "Phà Bosphorus, xe đạp, biệt thự gỗ", "Châu Phi, Ấn Độ Dương, Trung Đông"], ["cy-limassol", "Limassol cruise port", "Síp", "Limassol cruise port", 2, "Rượu vang, di tích cổ, bãi biển", "Châu Phi, Ấn Độ Dương, Trung Đông"]];
const ROUTES: [string, string, number, string][] = [
  ["Hạ Long — Lan Hạ — Cát Bà", "VN", 2, "Du thuyền ngủ đêm giữa núi đá vôi, kayak, hang động, làng chài"],
  ["Singapore — Penang — Phuket", "SG", 5, "Du thuyền Đông Nam Á kinh điển, ẩm thực và phố cổ"],
  ["Địa Trung Hải: Barcelona — Marseille — Genoa — Naples", "ES", 7, "Cảng cổ châu Âu, bảo tàng, rượu vang, hoàng hôn trên boong"],
  ["Đảo Hy Lạp: Piraeus — Mykonos — Santorini — Crete", "GR", 7, "Nhà trắng mái xanh, caldera, phà và du thuyền"],
  ["Caribbean: Miami — Bahamas — Jamaica — Cozumel", "US", 7, "Nước ngọc lam, lặn san hô, nhạc sống trên tàu"],
  ["Alaska: Seattle — Juneau — Glacier Bay — Ketchikan", "US", 7, "Sông băng, cá voi, thị trấn đào vàng"],
  ["Fjord Na Uy: Bergen — Geiranger — Ålesund", "NO", 5, "Vách fjord, thác nước, làng chài đỏ"],
  ["Nhật Bản: Yokohama — Kobe — Busan", "JP", 6, "Cảng hiện đại, onsen, ẩm thực biển"],
  ["Nam Thái Bình Dương: Sydney — Nouméa — Port Vila", "AU", 9, "Đảo san hô, văn hóa Melanesia, biển xa"],
  ["Baltic: Copenhagen — Stockholm — Helsinki — Tallinn", "DK", 7, "Phố cổ Bắc Âu, đêm trắng mùa hè"],
  ["Sông Nile: Luxor — Edfu — Aswan", "EG", 4, "Đền cổ hai bên bờ, thuyền felucca hoàng hôn"],
  ["Galápagos: Baltra — Santa Cruz — Isabela", "EC", 5, "Rùa khổng lồ, sư tử biển, thuyền thám hiểm nhỏ"],
  ["Ấn Độ Dương: Malé — atoll Bắc Malé", "MV", 4, "Liveaboard lặn, cá đuối manta, đảo cát trắng"],
  ["Xuyên Đại Tây Dương: Southampton — New York", "GB", 7, "Hải trình cổ điển, dạ tiệc trên tàu, biển mênh mông"],
];
const CABINS: [string, number, string][] = [
  ["Ghế/phà thường", 1, "Ngồi boong, gió biển, hợp tuyến ngắn"], ["Cabin trong", 1.8, "Giường riêng, không cửa sổ, yên tĩnh"],
  ["Cabin cửa sổ biển", 2.6, "Thức dậy thấy mặt trời trên biển"], ["Cabin ban công", 4, "Cà phê riêng lúc bình minh, trăng mật đúng nghĩa"],
  ["Suite du thuyền", 8, "Quản gia, nhà hàng riêng, bồn tắm nhìn ra biển"],
];
const IMGS = ["cruise-deck", "karst-bay", "island-beach", "mediterranean-port", "coral-reef", "fjord-village", "beach-sunset-date", "resort-pool"];
const hash = (s: string) => { let x = 2166136261; for (const ch of s) { x ^= ch.charCodeAt(0); x = (x * 16777619) >>> 0; } return x; };

export function Cruise({ game, update, goTab }: { game: Game; update: UpdateFn; goTab?: (t: string) => void }) {
  const c = countryOf(game.country);
  const [region, setRegion] = useState("Việt Nam");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Dest | null>(null);
  const [cabin, setCabin] = useState(1);
  const [trip, setTrip] = useState<{ title: string; bg: string; beats: string[]; poses: string[] } | null>(null);
  const regions = useMemo(() => [...new Set(DESTS.map(d => d[6]))], []);
  const rows = DESTS.filter(d => (q.trim() ? `${d[1]} ${d[2]} ${d[3]}`.toLowerCase().includes(q.toLowerCase()) : d[6] === region));
  if (game.age < 6) return <main className="px-4 pt-4"><Locked text="Du lịch biển mở khi bạn lớn hơn — giờ này gia đình quyết định mọi chuyến đi." /></main>;

  const sail = (title: string, code: string, far: number, days: number, act: string, img: string) => {
    const international = code !== game.country;
    if (international && !passportOk(game)) { setTrip(null); update(() => `Chuyến ${title} cần passport còn hạn — vào Giấy tờ đăng ký trước, tiền chưa bị trừ.`); return; }
    if (international && !visaOk(game, code)) { update(() => `Chưa có visa hợp lệ cho ${countryOf(code).name} (${visaRequirement(game.country, code).label}). Xin visa ở Giấy tờ/Bản đồ trước khi đặt tàu.`); return; }
    const base = costOf(game, (35 + far * 55) * days * (CABINS[cabin]?.[1] ?? 1) * (international ? 1.8 : 1));
    const sea = hash(`${title}|${gameDay(game)}`) % 100;
    const rough = sea < 12 + far * 5;
    let ok = false;
    update(g => {
      if (g.age >= 18 && g.money < base) return `Chuyến ${title} cần ${moneyFmt(base, c)} (vé ${CABINS[cabin]?.[0]}, ăn ở, bảo hiểm biển) — chưa đủ, tiền không bị trừ.`;
      if (g.age >= 18) g.money -= base;
      ok = true;
      const crew = Object.assign(genNpc(g), { contact: true, source: `Thuyền viên tuyến ${title}`, job: "Thuyền viên du thuyền" });
      const guest = Object.assign(genNpc(g), { contact: true, source: `Khách cùng chuyến ${title}` });
      g.rels.push(crew, guest);
      g.tickets ??= []; g.tickets.push({ id: uid(), to: title, country: code, mode: "Tàu/du thuyền", detail: `${CABINS[cabin]?.[0]} · ${days} ngày · ${rough ? "biển động" : "biển êm"}`, price: base, year: g.year, used: true });
      g.visited = [...new Set([...(g.visited ?? []), title])];
      const got = applyFx(g, { happy: rough ? 4 : 8, stress: rough ? 3 : -8, health: rough ? -2 : 2, social: 4, smart: 2 });
      const m = `Đi biển ${title} ${days} ngày (${CABINS[cabin]?.[0]}${g.age < 18 ? ", gia đình lo chi phí" : `, ${moneyFmt(base, c)}`}): ${act.toLowerCase()}. ${rough ? "Một đêm biển động, tàu lắc như nôi và bữa tối vơi một nửa — sáng sau biển lại hiền như chưa từng." : "Biển êm suốt chuyến, hoàng hôn nào cũng đáng chụp."} Quen ${crew.name} (thuyền viên) và ${guest.name} (khách cùng chuyến). ${fxText(got, c, true)}`;
      log(g, m, "good"); return m;
    }, { act: "cruise", days }); // chuyến biển tốn đúng số ngày trên tàu, không phải một buổi chiều
    if (ok) setTrip({ title, bg: LIVE[rough ? "storm-sea" : img] ?? LIVE["cruise-deck"]!,
      poses: ["travel-event-01-airport-suitcase", "travel-event-04-beach-waving", "travel-event-02-travel-photo", "relationship-10-dancing-joy"],
      beats: [`Check-in ở cảng: giấy tờ, hành lý, thẻ lên tàu và tiếng còi đầu tiên của chuyến ${title}.`,
        rough ? "Biển động ngoài khơi — boong ướt, sóng cao, thuyền trưởng đổi hải trình cho êm hơn." : "Boong tàu lúc hoàng hôn: gió muối, mặt trời chìm xuống đường chân trời, bữa tối bắt đầu.",
        `Tới nơi: ${act}.`,
        "Đêm cuối trên biển — ảnh đầy máy, số điện thoại mới trong danh bạ, và một ký ức sẽ quay lại nhiều năm sau."] });
    setSel(null);
  };

  return (
    <main className="px-4 pt-4">
      <div className="relative overflow-hidden rounded-3xl">
        <img src={LIVE["cruise-deck"]} alt="Boong du thuyền lúc hoàng hôn" className="h-44 w-full object-cover sm:h-56" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-10">
          <h3 className="text-xl font-black text-white">Thuyền, du thuyền & đảo xa</h3>
          <p className="num text-xs font-bold text-white/85">{DESTS.length} cảng/đảo có thật · {ROUTES.length} tuyến du thuyền · hãng tàu hư cấu, giá mô phỏng trong game</p>
        </div>
      </div>
      {trip && <div className="mt-3"><LiveAction bg={trip.bg} poses={trip.poses} beats={trip.beats} label={`Chuyến đi biển ${trip.title}`} /></div>}

      <h4 className="pb-1 pt-4 font-black">Hạng cabin</h4>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {CABINS.map(([t, , d], i) => (
          <button key={t} type="button" aria-pressed={cabin === i} onClick={() => setCabin(i)}
            className={`flex flex-col overflow-hidden rounded-3xl border text-left ${cabin === i ? "border-[var(--teal)]" : "border-[var(--border)]"} bg-[var(--surface)]`}>
            <img src={LIVE[i >= 3 ? "cruise-cabin" : i === 2 ? "hotel-lobby" : "cruise-deck"]} alt="" loading="lazy" className="h-20 w-full object-cover" />
            <span className="block p-3"><b className="text-sm">{t}</b><span className="block text-xs text-[var(--dim)]">{d}</span></span>
          </button>
        ))}
      </div>

      <h4 className="pb-1 pt-5 font-black">Tuyến du thuyền nhiều cảng</h4>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {ROUTES.map(([t, code, days, d], i) => (
          <div key={t} className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
            <img src={LIVE[IMGS[i % IMGS.length]!]} alt={t} loading="lazy" className="h-28 w-full object-cover" />
            <div className="p-3.5">
              <b className="text-sm leading-tight">{t}</b>
              <p className="pt-0.5 text-xs text-[var(--dim)]">{d}</p>
              <p className="num pt-1 text-xs font-black text-[var(--teal)]">{days} ngày · từ {moneyFmt(costOf(game, (35 + 3 * 55) * days * (CABINS[cabin]?.[1] ?? 1) * (code !== game.country ? 1.8 : 1)), c)} · {code === game.country ? "nội địa, không cần passport" : visaRequirement(game.country, code).label.split(":")[0]}</p>
              <button type="button" aria-label={`Đặt vé và lên tàu tuyến ${t}, ${days} ngày`} onClick={() => sail(t, code, 3, days, d, IMGS[i % IMGS.length]!)}
                className="mt-2 min-h-11 w-full rounded-2xl bg-[var(--accent)] font-black text-[var(--on-accent)]">Đặt vé & lên tàu</button>
            </div>
          </div>
        ))}
      </div>

      <h4 className="pb-1 pt-5 font-black">Đảo và cảng có thật theo vùng biển</h4>
      <input aria-label="Tìm đảo hoặc cảng" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm: Phú Quốc, Santorini, Bora Bora, Jeju…"
        className="mb-2 min-h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm" />
      <Chips items={regions} value={region} onChange={r => { setRegion(r); setQ(""); }} label="Vùng biển" />
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
        {rows.map(d => (
          <button key={d[0]} type="button" onClick={() => setSel(d)} aria-label={`Xem ${d[1]}`}
            className="flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] text-left">
            <img src={LIVE[IMGS[hash(d[0]) % IMGS.length]!]} alt="" loading="lazy" className="h-24 w-full object-cover" />
            <span className="block p-3">
              <b className="block text-sm leading-tight">{d[1]}</b>
              <span className="block text-xs text-[var(--dim)]">{d[2]} · độ xa {d[4]}/5</span>
              <span className="line-clamp-2 block pt-0.5 text-[11px] text-[var(--dim)]">{d[5]}</span>
            </span>
          </button>
        ))}
      </div>
      {!rows.length && <p className={`${card} mt-2 text-sm text-[var(--dim)]`}>Không thấy đảo/cảng nào khớp — thử tên khác.</p>}

      {sel && (
        <Sheet onClose={() => setSel(null)} label={`Chi tiết ${sel[1]}`}>
          <img src={LIVE[IMGS[hash(sel[0]) % IMGS.length]!]} alt={sel[1]} className="h-52 w-full rounded-3xl object-cover" />
          <h3 className="pt-3 text-xl font-black">{sel[1]}</h3>
          <p className="text-sm text-[var(--dim)]">{sel[2]} · {sel[6]}</p>
          <dl className="mt-2 divide-y divide-[var(--border)]/70 rounded-2xl border border-[var(--border)] text-sm">
            {([["Cảng / kết nối thật", sel[3]], ["Hoạt động", sel[5]],
              ["Độ xa & biển", `${sel[4]}/5 — ${sel[4] >= 4 ? "đảo xa, lịch tàu thưa, biển động là chuyện thường, mang thuốc say sóng và bảo hiểm" : sel[4] === 3 ? "tàu biển vài giờ, sóng theo mùa" : "phà/tàu cao tốc ngắn, êm phần lớn năm"}`],
              ["Giấy tờ", sel[0].slice(0, 2).toUpperCase() === game.country ? "Trong nước — CCCD/giấy tờ tùy thân, không cần passport" : `Passport còn hạn + ${visaRequirement(game.country, sel[0].slice(0, 2).toUpperCase()).label}`],
              ["Chi phí mô phỏng", `${moneyFmt(costOf(game, (35 + sel[4] * 55) * Math.max(1, sel[4]) * (CABINS[cabin]?.[1] ?? 1) * (sel[0].slice(0, 2).toUpperCase() !== game.country ? 1.8 : 1)), c)} cho ${Math.max(1, sel[4])} ngày, ${CABINS[cabin]?.[0]}, gồm ăn ở và bảo hiểm biển`]] as [string, string][]).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[130px_1fr] gap-3 px-3.5 py-2.5"><dt className="font-bold text-[var(--dim)]">{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <div className="mt-3 flex gap-2">
            <button type="button" className="min-h-12 flex-1 rounded-2xl bg-[var(--accent)] font-black text-[var(--on-accent)]"
              onClick={() => sail(sel[1], sel[0].slice(0, 2).toUpperCase(), sel[4], Math.max(1, sel[4]), sel[5], IMGS[hash(sel[0]) % IMGS.length]!)}>Đặt tàu & đi</button>
            {goTab && <button type="button" className="min-h-12 rounded-2xl bg-white/10 px-4 font-bold" onClick={() => goTab("giayto")}>Giấy tờ</button>}
          </div>
          <p className="pt-2 text-[11px] text-[var(--dim)]">Địa danh và cảng là thật; hãng tàu, lịch và giá là mô phỏng trong game, không phải thông tin du lịch hiện hành.</p>
        </Sheet>
      )}
    </main>
  );
}
