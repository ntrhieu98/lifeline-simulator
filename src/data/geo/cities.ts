// Tọa độ thật + hồ sơ thành phố cho tab Bản đồ. Chỉ số 0–100 là thang game
// (ước lượng tương đối để chơi), không phải số liệu thống kê chính thức.
// 44 thành phố curated ở đây là override chi tiết; mọi địa điểm GeoNames còn lại
// được suy ra minh bạch ở cuối file (gameCity).
import { FEAT_VI, geoCountry, norm, type GeoCity } from "./geo";
import type { Country } from "@/data/content";

export interface City {
  name: string; country: string; lat: number; lon: number;
  cost: number;        // hệ số chi phí so với mặt bằng quốc gia
  jobs: number; study: number; night: number; safe: number; culture: number;
  climate: string; vibe: string; fields: string; event: string;
  id?: number; pop?: number; admin?: string; tz?: string; feat?: string; alias?: string; curated?: boolean;
}
/** Tham chiếu địa điểm lưu trong save — đủ để định vị không cần nạp cả dataset. */
export interface PlaceRef { id: number; name: string; country: string; lat: number; lon: number; pop: number; admin: string; tz: string; feat: string }
export const placeRef = (c: City): PlaceRef => ({
  id: c.id ?? 0, name: c.name, country: c.country, lat: c.lat, lon: c.lon,
  pop: c.pop ?? 0, admin: c.admin ?? "", tz: c.tz ?? "", feat: c.feat ?? "PPL",
});
const C = (country: string, name: string, lat: number, lon: number, cost: number, jobs: number, study: number, night: number, safe: number, culture: number, climate: string, fields: string, vibe: string, event: string): City =>
  ({ country, name, lat, lon, cost, jobs, study, night, safe, culture, climate, fields, vibe, event });

export const CITIES: City[] = [
  C("VN","TP.HCM",10.82,106.63,1.15,92,86,90,66,78,"Nóng quanh năm, mưa chiều","AI, thương mại điện tử, creator, fintech","Thành phố không ngủ: xe máy, cà phê, deal chốt lúc nửa đêm.","Một buổi tối ở phố đi bộ Nguyễn Huệ, bạn bị cuốn vào vòng tròn của những founder trẻ đang bàn về AI."),
  C("VN","Hà Nội",21.03,105.85,1.05,86,92,76,72,92,"Bốn mùa, đông lạnh","Công nghệ, hành chính, giáo dục, văn hóa","Phố cổ, hồ nước, nhịp chậm hơn nhưng tham vọng không kém.","Cà phê trứng nhìn ra Hồ Gươm, một người lạ bắt chuyện về cuốn sách bạn đang đọc."),
  C("VN","Đà Nẵng",16.05,108.22,0.82,74,72,70,84,74,"Biển ấm, bão mùa thu","Du lịch, IT outsourcing, logistics","Biển một bên, núi một bên, sống dễ thở.","Chạy bộ lúc bình minh trên biển Mỹ Khê cùng hội remote worker quốc tế."),
  C("VN","Cần Thơ",10.03,105.79,0.7,62,66,55,80,70,"Miền Tây nắng gió, mùa nước nổi","Nông nghiệp công nghệ, thương mại, du lịch sông","Chợ nổi, hủ tiếu và sự hào sảng miền Tây.","Chợ nổi Cái Răng lúc 5 giờ sáng — một thương lái đề nghị bạn góp vốn ghe hàng."),
  C("VN","Huế",16.46,107.59,0.68,56,74,48,86,95,"Mưa nhiều, đông se lạnh","Di sản, y tế, giáo dục, du lịch văn hóa","Kinh thành, sông Hương, nhịp sống trầm.","Đêm nghe ca Huế trên sông Hương, bạn gặp một nghệ sĩ trẻ đang số hóa di sản."),
  C("TH","Bangkok",13.76,100.5,1.12,88,80,95,64,82,"Nóng ẩm quanh năm","Du lịch, thương mại, sáng tạo, y tế","Chùa vàng giữa cao ốc, street food đỉnh thế giới.","Đêm ở Thonglor: một nhà sản xuất content mời bạn vào dự án xuyên biên giới."),
  C("TH","Chiang Mai",18.79,98.98,0.72,64,70,62,82,86,"Mát hơn, mùa khói đầu năm","Remote work, thủ công, wellness","Thủ phủ digital nomad của Đông Nam Á.","Coworking trong vườn, bạn ngồi cạnh một indie hacker vừa bán startup."),
  C("TH","Phuket",7.88,98.39,0.95,66,52,88,70,66,"Biển nhiệt đới","Du lịch, khách sạn, bất động sản biển","Đảo tiệc tùng và villa cho người giàu.","Hoàng hôn ở Promthep Cape cùng nhóm bạn mới quen trên thuyền."),
  C("TH","Khon Kaen",16.43,102.83,0.62,58,76,50,80,68,"Nội địa khô nóng","Giáo dục, y tế, nông nghiệp","Thành phố đại học của vùng Isan.","Hội chợ sinh viên và một ý tưởng khởi nghiệp nông nghiệp."),
  C("JP","Tokyo",35.68,139.69,1.2,95,94,92,92,96,"Bốn mùa rõ rệt","AI, game, tài chính, robot","Tương lai và truyền thống chen nhau từng con hẻm.","Lạc ở Shinjuku lúc nửa đêm, một game designer chỉ đường và mời ramen."),
  C("JP","Osaka",34.69,135.5,0.95,84,82,86,88,84,"Ấm hơn Tokyo","Thương mại, ẩm thực, sản xuất","Ăn ngon, cười to, người dân thẳng thắn.","Dotonbori rực đèn — bạn thắng một vòng takoyaki với người lạ."),
  C("JP","Kyoto",35.01,135.77,0.9,68,88,58,94,99,"Đông lạnh, hè ẩm","Di sản, nghiên cứu, thủ công","1.600 ngôi chùa và sự tĩnh lặng đắt giá.","Sáng sớm ở Arashiyama trước giờ du khách, chỉ có tre và sương."),
  C("JP","Fukuoka",33.59,130.4,0.8,76,78,72,90,78,"Ấm, biển gần","Startup, logistics, ẩm thực","Thành phố startup thân thiện nhất Nhật.","Yatai ven sông: chủ quán kể chuyện khởi nghiệp tuổi 60."),
  C("JP","Sapporo",43.06,141.35,0.78,66,74,64,92,74,"Tuyết dày, hè mát","Du lịch tuyết, thực phẩm, IT","Bia, tuyết và không gian rộng.","Lễ hội tuyết — bạn giúp một đội dựng tượng băng."),
  C("KR","Seoul",37.57,126.98,1.15,94,95,93,88,90,"Đông rất lạnh","AI, K-content, làm đẹp, game","Tốc độ pali-pali, cafe 24/7, áp lực và hào quang.","Hongdae lúc 1 giờ sáng, một producer K-pop độc lập bắt chuyện."),
  C("KR","Busan",35.18,129.08,0.85,76,78,78,86,78,"Biển, đông dịu hơn","Cảng biển, điện ảnh, du lịch","Biển Haeundae và chợ hải sản khổng lồ.","Liên hoan phim Busan — vé suất chiếu cuối cùng thuộc về bạn."),
  C("KR","Incheon",37.46,126.71,0.88,80,72,66,86,70,"Gió biển","Logistics, hàng không, công nghệ sinh học","Cửa ngõ hàng không của Hàn Quốc.","Songdo thông minh: thành phố như bước ra từ bản vẽ."),
  C("KR","Daegu",35.87,128.6,0.76,68,76,62,88,72,"Hè nóng nhất Hàn","Dệt may, y tế, năng lượng","Thành phố nội địa, giá dễ sống.","Chợ Seomun và một bà chủ tiệm vải ba đời."),
  C("IN","Mumbai",19.08,72.88,1.18,90,82,88,60,88,"Gió mùa dữ dội","Tài chính, điện ảnh, startup","Bollywood, sàn chứng khoán và mưa gió mùa.","Marine Drive sau mưa, một nhà làm phim độc lập tìm diễn viên quần chúng."),
  C("IN","Bengaluru",12.97,77.59,0.95,96,90,76,68,76,"Mát quanh năm","AI, SaaS, vũ trụ, fintech","Silicon Valley của Ấn Độ.","Hackathon 48 giờ với những kỹ sư giỏi nhất bạn từng gặp."),
  C("IN","Delhi",28.61,77.21,0.92,86,88,80,54,92,"Khói bụi mùa đông","Hành chính, thương mại, truyền thông","Quyền lực, lịch sử và ẩm thực đường phố.","Old Delhi lúc hoàng hôn — mê cung gia vị và câu chuyện."),
  C("IN","Hyderabad",17.39,78.49,0.82,88,84,68,70,80,"Khô nóng","Công nghệ, dược, phim Telugu","Biryani và các campus công nghệ khổng lồ.","HITEC City: bạn được mời tham quan một lab AI."),
  C("IN","Pune",18.52,73.86,0.78,80,86,66,72,78,"Dễ chịu, mưa mùa","IT, ô tô, giáo dục","Thành phố sinh viên và kỹ sư.","Quán chai ven đồi, nhóm sinh viên bàn về startup đầu tiên."),
  C("US","New York",40.71,-74.01,1.45,97,95,98,62,98,"Đông tuyết, hè nóng","Tài chính, truyền thông, AI, nghệ thuật","Đắt đỏ, kiệt sức và không nơi nào giống nó.","Tàu điện ngầm lúc 2 giờ sáng — cả toa vỗ tay cho một nhạc sĩ đường phố."),
  C("US","Austin",30.27,-97.74,1.02,90,86,88,70,84,"Nóng Texas","Công nghệ, âm nhạc, startup","Nhạc sống, BBQ và các công ty công nghệ dọn đến.","SXSW: bạn chen vào một buổi demo AI chật kín người."),
  C("US","Seattle",47.61,-122.33,1.18,92,88,72,74,82,"Mưa phùn 9 tháng","Cloud, AI, hàng không","Cà phê, mưa và những gã khổng lồ công nghệ.","Chợ Pike Place, một kỹ sư cloud kể chuyện nghỉ hưu tuổi 35."),
  C("US","Chicago",41.88,-87.63,1.0,86,88,84,58,90,"Gió hồ, đông khắc nghiệt","Tài chính, logistics, kiến trúc","Kiến trúc vĩ đại và pizza dày.","Thuyền trên sông Chicago giữa những tòa nhà chọc trời."),
  C("US","Los Angeles",34.05,-118.24,1.28,90,88,94,60,94,"Nắng gần như quanh năm","Điện ảnh, creator, vũ trụ, thể thao","Danh vọng, kẹt xe và hoàng hôn hoàn hảo.","Một buổi quay content ở Venice Beach cần người qua đường."),
  C("GB","London",51.51,-0.13,1.35,95,96,92,70,97,"Xám, mưa bất chợt","Tài chính, AI, sáng tạo, luật","Toàn cầu, đắt đỏ, pub ở mọi góc phố.","Pub ở Soho: bàn bên cạnh là một đội fintech vừa gọi vốn."),
  C("GB","Manchester",53.48,-2.24,0.85,80,84,86,68,84,"Mưa nhiều","Công nghệ, truyền thông, bóng đá","Âm nhạc, bóng đá và giá nhà dễ thở hơn.","Đêm derby — cả thành phố nín thở theo một cú sút."),
  C("GB","Bristol",51.45,-2.59,0.92,78,86,80,76,88,"Dịu, gió biển","Sáng tạo, hàng không vũ trụ, xanh","Street art, bến cảng và tinh thần độc lập.","Bức tường Banksy và một nghệ sĩ đường phố đang vẽ dở."),
  C("GB","Edinburgh",55.95,-3.19,0.95,76,92,78,82,94,"Lạnh, gió","Tài chính, lễ hội, nghiên cứu","Lâu đài, lễ hội tháng Tám và whisky.","Fringe Festival: bạn xem một vở hài trong hầm rượu 300 tuổi."),
  C("FR","Paris",48.86,2.35,1.25,90,94,94,66,99,"Dịu, đông xám","Xa xỉ, AI, văn hóa, ẩm thực","Đẹp đến mức phi lý, và biết điều đó.","Bờ Seine lúc chạng vạng, một họa sĩ vẽ tặng bạn bức ký họa."),
  C("FR","Lyon",45.76,4.84,0.88,80,84,76,74,90,"Lục địa dịu","Ẩm thực, dược, công nghệ","Thủ đô ẩm thực của Pháp.","Bouchon truyền thống: bữa ăn ngon nhất năm của bạn."),
  C("FR","Marseille",43.3,5.37,0.8,70,72,82,56,84,"Địa Trung Hải nắng","Cảng biển, điện ảnh, du lịch","Thô ráp, nắng và đầy sức sống.","Cảng cổ lúc bình minh, ngư dân bán cá vừa cập bến."),
  C("FR","Nantes",47.22,-1.55,0.82,76,80,72,78,86,"Đại dương dịu","Công nghệ xanh, sáng tạo","Con voi cơ khí và chất lượng sống cao.","Đi trên lưng voi cơ khí khổng lồ của Machines de l'île."),
  C("AU","Sydney",-33.87,151.21,1.22,90,90,86,80,88,"Nắng, đông dịu","Tài chính, công nghệ, du lịch","Cảng biển đẹp nhất thế giới, nhà đắt tương xứng.","Phà qua cảng lúc hoàng hôn, nhà hát vỏ sò lên đèn."),
  C("AU","Melbourne",-37.81,144.96,1.08,86,92,90,80,94,"Bốn mùa trong một ngày","Giáo dục, nghệ thuật, thể thao, cà phê","Ngõ graffiti, cafe và thể thao cuồng nhiệt.","Một ngõ nhỏ, quán cà phê không biển hiệu và ly flat white hoàn hảo."),
  C("AU","Brisbane",-27.47,153.03,0.95,80,82,76,82,78,"Cận nhiệt đới nắng","Năng lượng, giáo dục, xây dựng","Nắng 300 ngày, sông và lối sống ngoài trời.","South Bank chiều muộn, hội chạy bộ rủ bạn nhập nhóm."),
  C("AU","Perth",-31.95,115.86,0.98,82,78,70,84,74,"Khô nắng, gió chiều","Khai khoáng, năng lượng, biển","Thành phố cô lập nhất thế giới, biển tuyệt đẹp.","Hoàng hôn Cottesloe — Ấn Độ Dương nhuộm vàng."),
  C("BR","São Paulo",-23.55,-46.63,1.05,88,84,92,52,90,"Cao nguyên dịu","Tài chính, startup, sáng tạo","Siêu đô thị không ngủ của Nam Mỹ.","Avenida Paulista chủ nhật không xe — cả thành phố ra đường."),
  C("BR","Rio de Janeiro",-22.91,-43.17,0.95,74,76,96,44,94,"Nhiệt đới biển","Du lịch, năng lượng, giải trí","Biển, núi, samba và tương phản giàu nghèo.","Copacabana lúc hoàng hôn, một vòng futevôlei kéo bạn vào."),
  C("BR","Belo Horizonte",-19.92,-43.94,0.78,72,78,80,60,82,"Cao nguyên dễ chịu","Khai khoáng, công nghệ, ẩm thực","Thủ đô quán bar của Brazil.","Chợ trung tâm: phô mai, cà phê và những người bạn mới."),
  C("BR","Curitiba",-25.43,-49.27,0.8,76,80,70,72,80,"Mát nhất Brazil","Đô thị xanh, công nghệ, ô tô","Thành phố quy hoạch mẫu mực, nhiều công viên.","Vườn thực vật trong sương sớm, yên tĩnh lạ thường."),
];

export const VISA: Record<string, { visa: string; lang: string; difficulty: number }> = {
  VN: { visa: "E-visa / miễn visa nhiều nước, dễ", lang: "Tiếng Việt; tiếng Anh ở đô thị lớn", difficulty: 20 },
  TH: { visa: "Visa du lịch dễ; LTR cho remote worker thu nhập cao", lang: "Tiếng Thái; tiếng Anh ở Bangkok", difficulty: 35 },
  JP: { visa: "Visa kỹ sư/nhân văn cần công ty bảo lãnh; nomad 6 tháng", lang: "Tiếng Nhật gần như bắt buộc để thăng tiến", difficulty: 72 },
  KR: { visa: "E-7 theo nghề, D-10 tìm việc, F-2-7 tính điểm", lang: "Tiếng Hàn quan trọng ngoài công ty global", difficulty: 68 },
  IN: { visa: "E-visa du lịch dễ; employment visa cần lương tối thiểu", lang: "Tiếng Anh phổ biến trong công việc", difficulty: 40 },
  US: { visa: "H-1B bốc thăm, O-1 tài năng, F-1 du học — khó nhất", lang: "Tiếng Anh", difficulty: 92 },
  GB: { visa: "Skilled Worker tính điểm, Global Talent", lang: "Tiếng Anh", difficulty: 74 },
  FR: { visa: "Talent Passport, visa lao động qua chủ sử dụng", lang: "Tiếng Pháp giúp sống thật, không chỉ làm việc", difficulty: 66 },
  AU: { visa: "SkillSelect tính điểm, working holiday theo nước", lang: "Tiếng Anh (IELTS/PTE)", difficulty: 70 },
  BR: { visa: "Nomad visa, visa lao động qua công ty", lang: "Tiếng Bồ Đào Nha", difficulty: 45 },
};

export const cityOf = (country: string, name: string) => currentCity(country, name);

export function distanceKm(a: City, b: City) {
  const R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLon = (b.lon - a.lon) * Math.PI / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(s)));
}

/* ---------- chỉ số game suy ra cho mọi địa điểm GeoNames ----------
   Đầu vào thật: dân số thành phố, GDP PPP/người của quốc gia (World Bank),
   vĩ độ (khí hậu), loại hành chính, khu vực. Đây là thang game tương đối,
   ghi rõ trong UI — không phải thống kê chính thức của từng thành phố. */
const clamp100 = (n: number) => Math.max(5, Math.min(99, Math.round(n)));
const CURATED_ALIAS: Record<string, string> = { "VN:ho chi minh city": "TP.HCM", "VN:thanh pho ho chi minh": "TP.HCM" };

export function curatedFor(country: string, name: string): City | undefined {
  const alias = CURATED_ALIAS[`${country}:${norm(name)}`];
  return CITIES.find(c => c.country === country && (c.name === alias || norm(c.name) === norm(name)));
}

function climateOf(lat: number) {
  const a = Math.abs(lat);
  return a < 10 ? "Xích đạo nóng ẩm quanh năm" : a < 23.5 ? "Nhiệt đới, mùa mưa và mùa khô"
    : a < 35 ? "Cận nhiệt đới, hè nóng đông dịu" : a < 50 ? "Ôn đới bốn mùa"
    : a < 66 ? "Lạnh, đông dài có tuyết" : "Cực lạnh, đêm/trắng đêm theo mùa";
}
const FIELDS_BIG = ["công nghệ, tài chính, thương mại, sáng tạo", "logistics, sản xuất, dịch vụ, giáo dục", "du lịch, ẩm thực, thương mại điện tử, y tế"];
const FIELDS_MID = ["sản xuất, thương mại vùng, giáo dục", "dịch vụ, logistics, nông nghiệp công nghệ", "du lịch, thủ công, làm việc remote"];
const FIELDS_SMALL = ["nông nghiệp, thương mại địa phương, nghề thủ công", "dịch vụ cộng đồng, du lịch chậm, làm remote", "chăn nuôi, chế biến, chợ vùng"];

export function gameCity(g: GeoCity | PlaceRef): City {
  const c = geoCountry(g.country);
  const cur = curatedFor(g.country, g.name);
  const meta = { id: g.id, pop: g.pop, admin: g.admin, tz: g.tz, feat: g.feat, alias: "alias" in g ? g.alias : "" };
  if (cur) return { ...cur, ...meta, lat: g.lat, lon: g.lon, curated: true };
  const pop = Math.max(g.pop, 400);
  const scale = Math.log10(pop);                       // 2.6 (làng) → 7.5 (siêu đô thị)
  const gdp = c.gdp || 12000;
  const rich = Math.log10(Math.max(gdp, 700) / 700);   // 0 → ~2.2
  const capital = g.feat === "PPLC", seat = g.feat.startsWith("PPLA");
  const seed = (g.id % 997) / 997;                     // biến thiên ổn định theo địa điểm
  const jobs = clamp100(18 + scale * 8.5 + rich * 13 + (capital ? 9 : seat ? 4 : 0) + seed * 6);
  const study = clamp100(14 + scale * 7.5 + rich * 15 + (capital ? 12 : seat ? 6 : 0) + seed * 5);
  const night = clamp100(6 + scale * 10 + rich * 7 + (capital ? 8 : 0) + seed * 10 - (Math.abs(g.lat) > 55 ? 6 : 0));
  const safe = clamp100(46 + rich * 20 - Math.max(0, scale - 5.4) * 9 + (c.continent === "Europe" ? 8 : c.continent === "Oceania" ? 7 : 0) + seed * 8);
  const culture = clamp100(30 + scale * 6 + (capital ? 16 : seat ? 7 : 0) + seed * 14);
  const cost = Math.round(Math.max(0.55, Math.min(1.5, 0.62 + scale * 0.1 + (capital ? 0.14 : 0))) * 100) / 100;
  const fields = (pop > 700000 ? FIELDS_BIG : pop > 60000 ? FIELDS_MID : FIELDS_SMALL)[g.id % 3]!;
  const kind = FEAT_VI[g.feat] ?? "Địa điểm";
  const vibe = pop > 3000000 ? `Siêu đô thị của ${c.name}: giao thông dày đặc, cơ hội và áp lực cùng ở mức cực đại.`
    : pop > 700000 ? `Đô thị lớn${g.admin ? ` của ${g.admin}` : ""} — đủ việc làm, đời sống đêm và những cuộc gặp đổi đời.`
    : pop > 100000 ? `Thành phố vừa phải: có trung tâm sầm uất nhưng vẫn biết mặt nhau ở quán quen.`
    : pop > 15000 ? `Thị trấn yên hơn nhịp đô thị — chi phí dễ thở, cộng đồng gắn, cơ hội phải tự tạo.`
    : `Nơi nhỏ và chậm: mọi người biết nhau, đời sống xoay quanh chợ, trường học và mùa vụ.`;
  return {
    name: g.name, country: g.country, lat: g.lat, lon: g.lon, cost, jobs, study, night, safe, culture,
    climate: climateOf(g.lat), vibe: `${kind}. ${vibe}`, fields,
    event: pop > 100000
      ? `Một buổi tối ở trung tâm ${g.name}: chợ đêm, quán địa phương và một nhóm bạn mới rủ bạn nhập bàn.`
      : `Ở ${g.name}, chủ quán duy nhất trong vùng nhớ tên bạn ngay ngày thứ hai và kể hết chuyện của cả thị trấn.`,
    ...meta,
  };
}

/** Vị trí hiện tại từ save: place thật nếu có, không thì curated / thủ đô / tâm quốc gia. */
export function currentCity(country: string, city: string, place?: PlaceRef | null): City {
  if (place && place.country === country) return gameCity(place);
  const cur = curatedFor(country, city) ?? CITIES.find(c => c.country === country && c.name === city);
  if (cur) return { ...cur, curated: true };
  const c = geoCountry(country);
  return gameCity({ id: 0, name: city || c.capital || c.name, country, lat: c.lat ?? 0, lon: c.lon ?? 0, pop: 500000, admin: "", tz: c.timezone ?? "", feat: "PPLC" });
}

export function visaOf(c: Country) {
  const known = VISA[c.code];
  if (known) return known;
  const gdp = c.gdp || 12000;
  const difficulty = Math.max(15, Math.min(90, Math.round(22 + Math.log10(Math.max(gdp, 700) / 700) * 32 + (c.continent === "Oceania" ? 8 : 0))));
  return {
    visa: difficulty > 70 ? "Visa lao động tính điểm / cần chủ bảo lãnh, hồ sơ chặt"
      : difficulty > 50 ? "Visa lao động qua công ty, du học dễ hơn định cư"
      : difficulty > 35 ? "E-visa du lịch khá dễ; giấy phép lao động cần hợp đồng"
      : "Thủ tục nhập cảnh tương đối dễ, chi phí hồ sơ thấp",
    lang: c.languages?.length ? `${c.languages.slice(0, 3).join(", ")}${c.languages.includes("English") ? "" : "; tiếng Anh dùng được ở đô thị lớn"}` : "Ngôn ngữ địa phương",
    difficulty,
  };
}
