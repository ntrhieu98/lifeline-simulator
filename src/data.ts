// Nội dung data-driven: thêm quốc gia / nghề / kịch bản ở đây, engine tự nạp.
// Kịch bản người dùng bổ sung sau này nạp qua .lifepack cùng schema Scenario.

export type Rating = "safe" | "romance" | "adult";
export type Fx = Record<string, number>;
export interface Choice { t: string; out: string; fx: Fx; flag?: string; next?: string; chance?: { p: number; out: string; fx: Fx; flag?: string; next?: string } }
export interface Scenario {
  id: string; cat: string; title: string; body: string; minAge: number; maxAge?: number;
  rating: Rating; need?: "any" | "single" | "dating" | "partner" | "married" | "rich" | "job" | "child";
  choices: Choice[];
}

export interface Country {
  code: string; name: string; flag: string; cities: string[]; currency: string; rate: number;
  cost: number; opportunity: number; culture: string; family: string; dating: string;
  male: string[]; female: string[]; surnames: string[]; sky: [string, string, string]; landmark: string;
  /** Hồ sơ địa lý thật (geo.ts điền cho đủ 250 quốc gia/lãnh thổ). */
  iso3?: string; intl?: string; capital?: string; continent?: string; region?: string;
  population?: number; area?: number; currencyCode?: string; languages?: string[];
  timezone?: string; calling?: string; lat?: number; lon?: number; borders?: string[];
  independent?: boolean; gdp?: number; cityCount?: number;
}
const C = (o: Country) => o;
export const COUNTRIES: Country[] = [
  C({ code:"VN", name:"Việt Nam", flag:"VN", cities:["TP.HCM","Hà Nội","Đà Nẵng","Cần Thơ","Huế"], currency:"₫", rate:26000, cost:.38, opportunity:.82, culture:"Đô thị tăng tốc, xe máy, cà phê vỉa hè và kinh tế số bùng nổ.", family:"Gia đình gắn kết, cha mẹ kỳ vọng ổn định và cưới sớm.", dating:"Dating app phổ biến nhưng ra mắt gia đình vẫn là cột mốc lớn.", male:["Minh","Hiếu","Khang","Tuấn","Đạt","Phúc","Long","Sơn"], female:["Linh","Thảo","Ngọc","Mai","Hân","Vy","Trang","Quỳnh"], surnames:["Nguyễn","Trần","Lê","Phạm","Hoàng","Vũ","Đặng","Bùi"], sky:["#2b2a55","#c65d3b","#f2b15c"], landmark:"tòa tháp kính và sông Sài Gòn" }),
  C({ code:"TH", name:"Thái Lan", flag:"TH", cities:["Bangkok","Chiang Mai","Phuket","Khon Kaen"], currency:"฿", rate:35, cost:.45, opportunity:.78, culture:"Du lịch, ẩm thực đường phố, chùa vàng giữa cao ốc.", family:"Kính trọng cha mẹ, phước đức và sự hòa thuận.", dating:"Cởi mở, nightlife sôi động, vẫn coi trọng phép tắc.", male:["Somchai","Arthit","Krit","Niran","Preecha","Thanon"], female:["Nattaya","Ploy","Siriporn","Araya","Kanya","Malee"], surnames:["Srisai","Chaiyarat","Wongsa","Thongchai","Saelim"], sky:["#33255c","#b84a6e","#f6c177"], landmark:"chùa vàng và sông Chao Phraya" }),
  C({ code:"JP", name:"Nhật Bản", flag:"JP", cities:["Tokyo","Osaka","Kyoto","Fukuoka","Sapporo"], currency:"¥", rate:155, cost:.95, opportunity:.9, culture:"Kỷ luật, công nghệ, tàu điện đúng giờ và văn hóa otaku.", family:"Kỳ vọng cao, ít nói thẳng cảm xúc.", dating:"Hẹn hò chậm rãi, tỏ tình là nghi thức quan trọng.", male:["Haruto","Ren","Sota","Yuto","Kaito","Daichi"], female:["Yui","Aoi","Hina","Sakura","Mei","Rin"], surnames:["Sato","Suzuki","Takahashi","Tanaka","Watanabe","Yamamoto"], sky:["#1e2a52","#7a4a7e","#f0a6a0"], landmark:"tháp truyền hình và hoa anh đào" }),
  C({ code:"KR", name:"Hàn Quốc", flag:"KR", cities:["Seoul","Busan","Incheon","Daegu"], currency:"₩", rate:1380, cost:.9, opportunity:.92, culture:"K-culture, công nghệ, áp lực thành tích và làm đẹp.", family:"Học vấn và thể diện gia đình rất quan trọng.", dating:"Kỷ niệm 100 ngày, couple culture, giới thiệu qua bạn bè.", male:["Min-jun","Seo-jun","Ji-ho","Hyun-woo","Tae-yang"], female:["Seo-yeon","Ji-woo","Ha-eun","Yuna","Min-seo","Soo-a"], surnames:["Kim","Lee","Park","Choi","Jung","Kang"], sky:["#232a5e","#8a4f8f","#f2b8c6"], landmark:"tháp Namsan và sông Hàn" }),
  C({ code:"IN", name:"Ấn Độ", flag:"IN", cities:["Mumbai","Bengaluru","Delhi","Hyderabad","Pune"], currency:"₹", rate:84, cost:.35, opportunity:.85, culture:"Công nghệ, điện ảnh, lễ hội màu sắc và đa dạng tôn giáo.", family:"Gia đình lớn, hôn nhân sắp đặt vẫn tồn tại song song yêu tự do.", dating:"Đô thị trẻ cởi mở hơn, gia đình vẫn có tiếng nói lớn.", male:["Arjun","Rohan","Vikram","Aditya","Karan","Nikhil"], female:["Priya","Ananya","Kavya","Ishita","Meera","Divya"], surnames:["Sharma","Patel","Reddy","Iyer","Khan","Singh"], sky:["#3a2450","#c25e35","#f7c65c"], landmark:"cổng vòm và đường chân trời Mumbai" }),
  C({ code:"US", name:"Mỹ", flag:"US", cities:["New York","Austin","Seattle","Chicago","Los Angeles"], currency:"$", rate:1, cost:1.25, opportunity:1, culture:"Khởi nghiệp, cá nhân chủ nghĩa, chi phí y tế và nhà ở cao.", family:"Tự lập sớm, rời nhà từ 18 tuổi là bình thường.", dating:"Dating app là chuẩn, situationship và 'define the relationship'.", male:["James","Liam","Noah","Ethan","Lucas","Mason"], female:["Emma","Olivia","Ava","Sophia","Mia","Harper"], surnames:["Smith","Johnson","Brown","Garcia","Miller","Davis"], sky:["#1c2b4d","#b85c48","#f4c07a"], landmark:"skyline Manhattan" }),
  C({ code:"GB", name:"Anh", flag:"GB", cities:["London","Manchester","Bristol","Edinburgh"], currency:"£", rate:.79, cost:1.1, opportunity:.92, culture:"Tài chính, pub, hài hước khô và nhà ở đắt đỏ.", family:"Kín đáo, độc lập, ít phô trương cảm xúc.", dating:"Hẹn ở pub, nói giảm nói tránh, chậm mà chắc.", male:["Oliver","George","Harry","Jack","Charlie","Alfie"], female:["Amelia","Isla","Freya","Ivy","Florence","Willow"], surnames:["Smith","Jones","Taylor","Brown","Wilson","Evans"], sky:["#26304d","#6e5a7a","#d9a06b"], landmark:"sông Thames và tháp đồng hồ" }),
  C({ code:"FR", name:"Pháp", flag:"FR", cities:["Paris","Lyon","Marseille","Nantes"], currency:"€", rate:.92, cost:1.05, opportunity:.88, culture:"Nghệ thuật, ẩm thực, cân bằng sống-làm và tranh luận.", family:"Bữa ăn gia đình dài, tôn trọng đời sống riêng.", dating:"Lãng mạn, thẳng thắn về thân mật, ghét gượng ép.", male:["Louis","Hugo","Gabriel","Raphaël","Arthur","Jules"], female:["Jade","Louise","Emma","Ambre","Alba","Rose"], surnames:["Martin","Bernard","Dubois","Moreau","Laurent","Simon"], sky:["#2c2a55","#a85a6e","#f2c184"], landmark:"tháp sắt và mái nhà Paris" }),
  C({ code:"AU", name:"Úc", flag:"AU", cities:["Sydney","Melbourne","Brisbane","Perth"], currency:"A$", rate:1.52, cost:1.12, opportunity:.94, culture:"Biển, thể thao, lương cao và nhà ở khó với tới.", family:"Thoải mái, tự lập, ít áp lực cưới xin.", dating:"Cà phê, đi bộ ven biển, thẳng và ít màu mè.", male:["Jack","Liam","Noah","Oliver","Leo","Henry"], female:["Charlotte","Amelia","Isla","Mia","Evie","Harper"], surnames:["Smith","Jones","Williams","Brown","Wilson","Taylor"], sky:["#173a52","#c06a4a","#f7c873"], landmark:"nhà hát vỏ sò và cảng Sydney" }),
  C({ code:"BR", name:"Brazil", flag:"BR", cities:["São Paulo","Rio de Janeiro","Belo Horizonte","Curitiba"], currency:"R$", rate:5.4, cost:.5, opportunity:.76, culture:"Bóng đá, âm nhạc, bãi biển và bất bình đẳng đô thị.", family:"Ấm áp, đông vui, chủ nhật là của gia đình.", dating:"Nồng nhiệt, biểu cảm, tiệc tùng và nhảy múa.", male:["Miguel","Arthur","Gael","Heitor","Theo","Davi"], female:["Helena","Alice","Laura","Maria","Sophia","Manuela"], surnames:["Silva","Santos","Oliveira","Souza","Pereira","Costa"], sky:["#1d3a4d","#c25a3d","#f7be5e"], landmark:"núi Sugarloaf và bãi biển" }),
];

export interface Career { id:string; name:string; field:string; base:number; smart:number; edu:number; stability:number; burnout:number; aiRisk:number; fame:number; desc:string;
  /** Mở rộng 2026: chứng chỉ bắt buộc, kỹ năng cốt lõi, tuổi tối thiểu, loại hình. */
  cert?:string; skill?:string; minAge?:number; kind?:"gig"|"freelance"|"creator"|"biz"|"art"|"pro"|"dark"; place?:string; risk?:string }
const J = (id:string,name:string,field:string,base:number,smart:number,edu:number,stability:number,burnout:number,aiRisk:number,fame:number,desc:string,x:Partial<Career>={}):Career=>({id,name,field,base,smart,edu,stability,burnout,aiRisk,fame,desc,...x});
export const CAREERS: Career[] = [
  J("ai","AI Engineer","Công nghệ",95000,72,3,72,68,12,30,"Xây agent, RAG và sản phẩm LLM cho doanh nghiệp.",{skill:"lap-trinh"}),
  J("data","Data Analyst","Công nghệ",62000,62,3,74,52,38,12,"Biến dữ liệu thành quyết định, dashboard và dự báo.",{skill:"lap-trinh"}),
  J("sec","Cybersecurity","Công nghệ",88000,68,3,84,64,15,18,"Săn mối đe dọa, ứng cứu sự cố, red team.",{skill:"lap-trinh"}),
  J("dev","Software Developer","Công nghệ",78000,64,3,70,60,34,14,"Backend, web và hệ thống phân tán thời AI coding.",{skill:"lap-trinh"}),
  J("pm","Product Manager","Công nghệ",85000,66,3,68,72,22,24,"Đứng giữa người dùng, kỹ thuật và doanh thu.",{skill:"lanh-dao"}),
  J("gamedev","Game Developer","Công nghệ",68000,64,3,55,78,26,28,"Engine, gameplay và những mùa crunch.",{skill:"lap-trinh"}),
  J("creator","Content Creator","Sáng tạo",42000,45,1,34,74,30,85,"Kênh riêng, tài trợ và thuật toán khó đoán.",{skill:"giao-tiep"}),
  J("streamer","Streamer","Sáng tạo",38000,40,1,28,80,20,90,"Live mỗi đêm, cộng đồng và drama.",{skill:"giao-tiep" ,kind:"creator"}),
  J("koc","KOC / Reviewer","Sáng tạo",40000,42,1,36,62,32,72,"Review thật, affiliate và uy tín cá nhân.",{skill:"ban-hang" ,kind:"creator"}),
  J("live","Live Seller","Thương mại",46000,40,1,40,76,28,60,"Chốt đơn trực tiếp, phiên live triệu view.",{skill:"ban-hang" ,kind:"creator"}),
  J("ecom","E-commerce Operator","Thương mại",52000,55,2,66,66,42,16,"Vận hành gian hàng, ads, kho và dữ liệu.",{skill:"ban-hang"}),
  J("editor","Video Editor","Sáng tạo",44000,48,2,52,64,55,20,"Dựng phim ngắn, motion và AI hỗ trợ.",{skill:"thiet-ke"}),
  J("freelance","Freelancer Remote","Tự do",56000,58,2,44,58,40,18,"Khách toàn cầu, tự do thời gian, thu nhập trồi sụt.",{skill:"lap-trinh" ,kind:"freelance"}),
  J("shipper","Shipper","Gig work",24000,25,0,48,70,45,4,"Đường phố, giờ cao điểm và tiền tip.",{skill:"the-luc" ,kind:"gig"}),
  J("driver","Tài xế công nghệ","Gig work",28000,28,0,46,66,58,5,"Cuốc xe, đánh giá 5 sao và xe tự lái lấp ló.",{skill:"the-luc"}),
  J("realtor","Môi giới bất động sản","Thương mại",50000,48,1,38,68,24,22,"Hoa hồng lớn, tháng đói tháng no.",{skill:"ban-hang"}),
  J("ev","Kỹ thuật viên xe điện","Kỹ thuật",54000,52,2,82,50,18,10,"Pin, động cơ điện và chẩn đoán phần mềm.",{skill:"ky-thuat"}),
  J("green","Năng lượng xanh","Kỹ thuật",60000,58,3,84,48,14,16,"Điện mặt trời, lưu trữ và lưới điện thông minh.",{skill:"ky-thuat"}),
  J("nurse","Điều dưỡng","Y tế",58000,58,3,92,82,8,14,"Ca trực dài, người bệnh và lòng trắc ẩn.",{cert:"hanh-nghe-y",skill:"y"}),
  J("elder","Chăm sóc người cao tuổi","Y tế",38000,40,1,90,74,6,8,"Xã hội già hóa cần bạn hơn bao giờ hết.",{skill:"y"}),
  J("fintech","Fintech","Tài chính",82000,68,3,66,70,30,22,"Thanh toán, cho vay số và tuân thủ.",{skill:"tai-chinh"}),
  J("trader","Trader","Tài chính",70000,70,2,26,86,48,35,"Thị trường, đòn bẩy và những đêm không ngủ.",{skill:"tai-chinh"}),
  J("founder","Startup Founder","Khởi nghiệp",48000,66,2,18,92,16,70,"Đốt tiền, gọi vốn, hoặc đổi đời.",{skill:"kinh-doanh" ,kind:"biz"}),
  J("kitchen","Chủ quán / Cloud Kitchen","Khởi nghiệp",40000,46,1,36,84,20,26,"Món ngon, app giao đồ ăn và biên lợi nhuận mỏng.",{skill:"nau-an"}),
  J("doctor","Bác sĩ","Y tế",120000,84,4,94,84,10,40,"Mười năm học để gánh sinh mạng người khác.",{cert:"hanh-nghe-y",skill:"y"}),
  J("teacher","Giáo viên","Giáo dục",42000,60,3,90,62,18,16,"Lớp học, phụ huynh và AI trợ giảng.",{cert:"su-pham",skill:"giao-tiep"}),
  J("lawyer","Luật sư","Chuyên nghiệp",98000,78,4,82,76,28,32,"Hồ sơ, đàm phán và những phiên tòa.",{cert:"luat",skill:"viet"}),
  J("gov","Công chức","Nhà nước",40000,56,3,96,40,22,12,"Ổn định, quy trình và chuyển đổi số.",{skill:"viet"}),
  J("athlete","Vận động viên","Thể thao",46000,35,0,30,80,4,88,"Cơ thể là sự nghiệp, đỉnh cao ngắn ngủi.",{skill:"the-luc"}),
  J("cau-thu","Cầu thủ bóng đá chuyên nghiệp","Thể thao",72000,42,0,28,86,4,95,"Học viện, CLB, hợp đồng, chuyển nhượng, chấn thương và vinh quang ngắn ngủi.",{skill:"the-luc"}),
J("esports","Esports Player","Thể thao",44000,48,0,24,82,12,92,"Giải đấu, nhà tài trợ và phản xạ tuổi 20.",{skill:"lap-trinh"}),
  // ---- Nghệ thuật / giải trí / truyền thông ----
  J("singer","Ca sĩ","Nghệ thuật",52000,42,1,26,78,18,95,"Phòng thu, sân khấu, fan và những bản hit không đoán trước.",{kind:"art",skill:"thanh-nhac",place:"Phòng thu / sân khấu"}),
  J("actor","Diễn viên","Nghệ thuật",56000,48,1,28,76,22,94,"Casting, trường quay, vai diễn đổi đời hoặc tháng chờ việc.",{kind:"art",skill:"dien-xuat",place:"Trường quay"}),
  J("idol","Idol / thần tượng","Nghệ thuật",68000,40,0,20,90,14,98,"Thực tập sinh, debut, fandom và lịch trình kín mít.",{kind:"art",skill:"thanh-nhac",minAge:16,place:"Công ty giải trí"}),
  J("dancer","Vũ công","Nghệ thuật",36000,35,0,34,72,10,70,"Sân khấu, biên đạo và cơ thể là nhạc cụ.",{kind:"art",skill:"nhay"}),
  J("model","Người mẫu","Nghệ thuật",44000,38,0,30,66,26,86,"Sàn diễn, thương hiệu và ống kính.",{kind:"art",skill:"giao-tiep",minAge:18}),
  J("mc","MC / dẫn chương trình","Nghệ thuật",48000,55,2,52,64,24,80,"Sân khấu trực tiếp, ứng biến và giọng nói.",{kind:"art",skill:"giao-tiep"}),
  J("musician","Nhạc sĩ / nhà sản xuất nhạc","Nghệ thuật",50000,58,2,42,62,34,66,"Beat, bản quyền và phòng thu lúc 2 giờ sáng.",{kind:"art",skill:"nhac-cu"}),
  J("director","Đạo diễn","Nghệ thuật",72000,68,3,40,84,20,78,"Kịch bản, đoàn phim trăm người và một tầm nhìn.",{kind:"art",skill:"dien-xuat"}),
  J("writer","Nhà văn / biên kịch","Nghệ thuật",42000,70,3,38,56,44,58,"Chữ nghĩa, deadline nhà xuất bản và độc giả.",{kind:"freelance",skill:"viet"}),
  J("photographer","Nhiếp ảnh gia","Sáng tạo",46000,46,1,44,58,38,54,"Sự kiện, cưới, thương hiệu và ánh sáng vàng.",{kind:"freelance",skill:"thiet-ke"}),
  J("designer","Thiết kế UX/UI","Công nghệ",72000,60,3,68,60,36,22,"Sản phẩm số đẹp và dễ dùng.",{skill:"thiet-ke"}),
  J("podcaster","Podcaster","Sáng tạo",40000,52,1,36,54,28,76,"Giọng nói, khách mời và cộng đồng nghe trung thành.",{kind:"creator",skill:"giao-tiep"}),
  // ---- Kiếm tiền nhanh / gig / tự do ----
  J("tutor","Gia sư","Gig work",26000,62,2,52,44,30,10,"Dạy kèm buổi tối, học sinh đậu là quảng cáo tốt nhất.",{kind:"gig",skill:"giao-tiep",minAge:16}),
  J("barista","Barista / phụ quán","Gig work",22000,30,0,50,58,26,8,"Cà phê, khách quen và ca sáng sớm.",{skill:"giao-tiep",kind:"gig",minAge:16,place:"Quán cà phê"}),
  J("seller","Nhân viên bán hàng","Thương mại",30000,38,1,56,60,34,12,"Cửa hàng, chỉ tiêu và nụ cười chuyên nghiệp.",{kind:"gig",skill:"ban-hang",minAge:16}),
  J("affiliate","Tiếp thị liên kết (affiliate)","Thương mại",38000,46,1,34,52,36,55,"Review, link, hoa hồng — thu nhập theo niềm tin.",{kind:"creator",skill:"ban-hang"}),
  J("shoponline","Chủ shop online","Thương mại",48000,50,1,40,74,30,34,"Nguồn hàng, đóng gói, quảng cáo và đánh giá 5 sao.",{kind:"biz",skill:"ban-hang"}),
  J("translator","Dịch thuật tự do","Tự do",42000,66,3,46,48,58,10,"Ngôn ngữ, văn hóa và AI dịch máy lấp ló.",{kind:"freelance",skill:"ngoai-ngu",cert:"ngoai-ngu"}),
  J("freelance-dev","Lập trình freelance","Tự do",76000,68,2,48,62,32,18,"Khách toàn cầu, dự án ngắn, tự định giá giờ công.",{kind:"freelance",skill:"lap-trinh"}),
  J("freelance-design","Thiết kế freelance","Tự do",54000,54,2,44,56,42,20,"Logo, brand, landing page cho khách khắp thế giới.",{kind:"freelance",skill:"thiet-ke"}),
  J("handyman","Thợ sửa điện nước tại nhà","Kỹ thuật",40000,44,1,72,62,8,8,"Tay nghề thật, khách gọi lại quanh năm.",{kind:"gig",skill:"ky-thuat",cert:"an-toan"}),
  J("petsitter","Chăm sóc thú cưng","Gig work",24000,32,0,48,42,10,12,"Dắt chó, trông mèo, khách bốn chân dễ thương.",{skill:"the-luc",kind:"gig",minAge:16}),
  J("warehouse","Nhân viên kho / logistics","Gig work",28000,32,0,60,72,46,4,"Ca đêm, máy quét và mùa sale.",{skill:"the-luc",kind:"gig",minAge:18}),
  J("tourguide","Hướng dẫn viên du lịch","Dịch vụ",36000,52,2,44,60,18,26,"Đoàn khách, câu chuyện thành phố và tip.",{skill:"ngoai-ngu",cert:"huong-dan"}),
  J("chef","Đầu bếp","Dịch vụ",46000,48,2,62,82,12,38,"Bếp nóng, dao sắc và thực khách khó tính.",{skill:"nau-an",cert:"an-toan-thuc-pham",place:"Nhà hàng"}),
  J("salon","Thợ tóc / nail / spa","Dịch vụ",34000,36,1,58,56,10,24,"Khách quen, tay nghề và chuyện đời qua gương.",{kind:"gig",skill:"giao-tiep",cert:"nghe"}),
  J("pt","Huấn luyện viên gym","Thể thao",42000,42,1,56,60,14,42,"Giáo án, khách PT và cơ bắp là danh thiếp.",{skill:"the-luc",cert:"huan-luyen",place:"Phòng gym"}),
  J("martial","Võ sĩ / huấn luyện viên võ","Thể thao",40000,38,0,36,78,4,72,"Võ đài, kỷ luật và những vết bầm danh dự.",{kind:"art",skill:"vo",minAge:18}),
  // ---- Doanh nghiệp / khởi nghiệp ----
  J("agency","Chủ agency","Khởi nghiệp",64000,60,2,34,82,26,40,"Khách hàng, đội ngũ sáng tạo và dòng tiền tháng.",{kind:"biz",skill:"kinh-doanh"}),
  J("franchise","Nhượng quyền F&B","Khởi nghiệp",52000,50,1,46,76,16,24,"Thương hiệu có sẵn, mặt bằng và vận hành chuẩn.",{kind:"biz",skill:"kinh-doanh"}),
  J("familybiz","Doanh nghiệp gia đình","Khởi nghiệp",56000,52,2,58,70,18,20,"Kế nghiệp, họ hàng và bài toán thế hệ.",{kind:"biz",skill:"kinh-doanh"}),
  J("ceo","Điều hành doanh nghiệp (CEO)","Khởi nghiệp",150000,78,4,52,90,12,72,"Hội đồng quản trị, chiến lược và trách nhiệm cuối cùng.",{kind:"biz",skill:"kinh-doanh",cert:"quan-tri"}),
  J("angel","Nhà đầu tư thiên thần","Tài chính",90000,74,3,36,50,20,56,"Đặt cược vào người khác khởi nghiệp.",{kind:"biz",skill:"tai-chinh"}),
  // ---- Chuyên môn cần bằng cấp / chứng chỉ ----
  J("pharmacist","Dược sĩ","Y tế",78000,74,4,92,58,16,20,"Thuốc, tư vấn và trách nhiệm từng liều.",{kind:"pro",skill:"y",cert:"hanh-nghe-y",place:"Nhà thuốc / bệnh viện"}),
  J("dentist","Nha sĩ","Y tế",130000,82,4,92,66,8,36,"Phòng khám riêng, tay nghề và nụ cười khách hàng.",{kind:"pro",skill:"y",cert:"hanh-nghe-y"}),
  J("vet","Bác sĩ thú y","Y tế",70000,74,4,90,70,8,24,"Bệnh nhân không nói được, chủ thì lo lắng.",{kind:"pro",skill:"y",cert:"hanh-nghe-y"}),
  J("lecturer","Giảng viên đại học","Giáo dục",68000,82,4,90,58,16,34,"Nghiên cứu, sinh viên và bài báo khoa học.",{kind:"pro",skill:"viet"}),
  J("scientist","Nhà khoa học","Chuyên nghiệp",86000,86,4,82,62,14,38,"Phòng lab, dữ liệu và khám phá chậm mà thật.",{skill:"viet",kind:"pro"}),
  J("architect","Kiến trúc sư","Chuyên nghiệp",80000,72,4,74,72,24,30,"Không gian sống của người khác bắt đầu từ bản vẽ của bạn.",{kind:"pro",skill:"thiet-ke",cert:"hanh-nghe"}),
  J("engineer","Kỹ sư xây dựng / cơ khí","Kỹ thuật",76000,70,3,82,70,16,18,"Công trường, bản vẽ và an toàn là trên hết.",{kind:"pro",skill:"ky-thuat",cert:"hanh-nghe"}),
  J("accountant","Kế toán / kiểm toán","Tài chính",66000,68,3,84,66,46,12,"Sổ sách, mùa quyết toán và con số phải khớp.",{kind:"pro",skill:"tai-chinh",cert:"ke-toan"}),
  J("banker","Nhân viên ngân hàng","Tài chính",62000,62,3,80,64,40,16,"Tín dụng, khách hàng và chỉ tiêu huy động.",{skill:"tai-chinh"}),
  J("broker","Môi giới chứng khoán","Tài chính",74000,68,3,48,78,38,30,"Thị trường lên xuống, khách hàng gọi lúc nửa đêm.",{skill:"tai-chinh",cert:"moi-gioi"}),
  J("pilot","Phi công","Chuyên nghiệp",140000,80,3,78,72,10,52,"Buồng lái, múi giờ và bầu trời là văn phòng.",{kind:"pro",skill:"ky-thuat",cert:"phi-cong",place:"Sân bay"}),
  J("police","Cảnh sát","Nhà nước",52000,56,2,92,80,8,22,"Tuần tra, hồ sơ và giữ trật tự phố phường.",{kind:"pro",skill:"the-luc",cert:"nghiep-vu",minAge:18}),
  J("soldier","Quân nhân","Nhà nước",50000,52,1,94,78,6,24,"Kỷ luật, đồng đội và nhiệm vụ xa nhà.",{kind:"pro",skill:"the-luc",minAge:18}),
  J("firefighter","Lính cứu hỏa","Nhà nước",54000,50,1,92,82,5,30,"Chạy vào nơi mọi người chạy ra.",{kind:"pro",skill:"the-luc",cert:"nghiep-vu",minAge:18}),
  J("judge","Thẩm phán","Nhà nước",110000,86,4,96,68,12,40,"Công lý, hồ sơ dày và quyết định đổi đời người.",{kind:"pro",skill:"viet",cert:"luat"}),
  J("diplomat","Nhà ngoại giao","Nhà nước",88000,78,4,88,64,14,46,"Đại sứ quán, ngôn ngữ và bàn đàm phán.",{kind:"pro",skill:"ngoai-ngu",cert:"ngoai-ngu"}),
  J("devops","DevOps / Cloud Engineer","Công nghệ",92000,70,3,80,68,18,16,"Hạ tầng không ngủ, bạn cũng vậy khi có sự cố.",{skill:"lap-trinh",cert:"cloud"}),
  J("qa","QA / Kiểm thử phần mềm","Công nghệ",58000,56,2,66,50,48,10,"Tìm lỗi trước khi người dùng tìm thấy.",{skill:"lap-trinh"}),
  J("datascientist","Data Scientist","Công nghệ",98000,78,4,76,64,20,24,"Mô hình, thí nghiệm và câu hỏi đúng.",{skill:"lap-trinh"}),
  J("farmer","Nông dân công nghệ cao","Nông nghiệp",38000,46,1,62,70,18,10,"Drone, cảm biến và mùa vụ vẫn nhờ trời.",{skill:"ky-thuat",place:"Nông trại ngoại ô"}),
  J("hotel","Quản lý khách sạn","Dịch vụ",56000,56,3,66,72,20,22,"Khách khắp thế giới, dịch vụ không ngày nghỉ.",{skill:"giao-tiep"}),
  J("realestate-dev","Phát triển bất động sản","Thương mại",96000,66,3,42,78,16,44,"Quỹ đất, vốn lớn và chu kỳ thị trường.",{kind:"biz",skill:"kinh-doanh",cert:"moi-gioi"}),
];
export const LEVELS = ["Mới vào nghề","Nhân viên","Chuyên viên","Senior","Lead / Quản lý","Chuyên gia đầu ngành"];
export const EDU = ["Chưa tốt nghiệp THPT","Tốt nghiệp THPT","Cao đẳng / Chứng chỉ","Cử nhân","Thạc sĩ / Chuyên khoa","Tiến sĩ"];

export const TRAITS = ["Tham vọng","Kỷ luật","Hài hước","Hướng ngoại","Hướng nội","Đồng cảm","Liều lĩnh","Lãng mạn","Thực tế","Sáng tạo","Ghen tuông","Điềm tĩnh"];

// ---------- 40 kịch bản hẹn hò / 18+ đã confirm ----------
const S = (o: Scenario) => o;
export const DATING: Scenario[] = [
S({id:"d01",cat:"Gặp gỡ",title:"Ảnh profile đẹp bất thường",rating:"romance",minAge:18,need:"single",body:"Bạn match với {npc} trên dating app. Ảnh nào cũng hoàn hảo đến mức nghi là AI dựng — nhưng trò chuyện lại duyên thật. {npc} rủ gặp cuối tuần này.",choices:[
 {t:"Hẹn ở quán cà phê đông người, ban ngày",out:"Người thật khác ảnh một chút nhưng nụ cười thì thật. Hai bạn cười phá lên vì cả hai đều dùng filter.",fx:{happy:6,trust:10,attraction:8},flag:"met_dating_match",next:"d11"},
 {t:"Gọi video trước khi gặp",out:"Cuộc gọi 40 phút trôi nhanh. {npc} thú nhận có chỉnh ảnh vì tự ti — sự thành thật ghi điểm.",fx:{trust:14,compat:8,happy:4}},
 {t:"Quẹt qua, không rủi ro",out:"Bạn đóng app. Tối đó hơi trống, nhưng an toàn.",fx:{happy:-3,stress:-2}}]}),
S({id:"d02",cat:"Gặp gỡ",title:"Đồng nghiệp mới",rating:"romance",minAge:18,need:"job",body:"{npc} vừa vào đội của bạn. Trong dự án chung, hai người ở lại muộn nhất văn phòng — và không chỉ vì deadline.",choices:[
 {t:"Giữ chuyên nghiệp, chỉ là đồng nghiệp tốt",out:"Dự án xong đẹp, sếp khen. Nhưng mỗi sáng bạn vẫn để ý bàn đối diện.",fx:{smart:3,stress:3,attraction:5}},
 {t:"Rủ cà phê sau giờ làm, nói rõ không áp lực",out:"{npc} nhận lời. Ngoài công việc, cô ấy hài hước hơn bạn tưởng nhiều.",fx:{happy:7,attraction:12,trust:6},flag:"office_romance"},
 {t:"Nhắn tin tán tỉnh lúc nửa đêm",out:"Tin nhắn bị seen đến sáng. Không khí ở văn phòng lạnh đi rõ rệt.",fx:{stress:8,happy:-5,trust:-8}}]}),
S({id:"d03",cat:"Gặp gỡ",title:"Bạn chung giới thiệu",rating:"romance",minAge:18,need:"single",body:"Bạn thân khăng khăng {npc} 'hợp với mày lắm' — dù cô ấy hướng ngoại, mê tiệc tùng, còn bạn thì ngược lại gần như mọi thứ.",choices:[
 {t:"Đi gặp với tâm thế cởi mở",out:"Trái ngược hóa ra lại bù nhau. Cô ấy kéo bạn ra khỏi vỏ ốc, bạn giúp cô ấy chậm lại.",fx:{compat:10,happy:7,attraction:9}},
 {t:"Từ chối, bạn bè mai mối toàn sai",out:"Bạn thân dỗi một tuần. Bạn giữ được tối thứ bảy yên tĩnh của mình.",fx:{social:-4,stress:-3}},
 {t:"Gặp nhóm trước, không hẹn riêng",out:"Buổi tối vui, không áp lực. {npc} chủ động xin số của bạn trước khi về.",fx:{attraction:8,social:5,happy:5}}]}),
S({id:"d04",cat:"Gặp gỡ",title:"Quen mặt ở phòng gym",rating:"romance",minAge:18,need:"single",body:"Ba tháng cùng khung giờ tập, bạn và {npc} đã gật đầu chào nhau đủ nhiều để thành 'người quen'. Hôm nay cô ấy quên khăn tập.",choices:[
 {t:"Đưa khăn dự phòng, bắt chuyện tự nhiên",out:"Câu chuyện từ bài tập chân kéo sang quán protein gần đó. Rất tự nhiên.",fx:{attraction:10,health:3,happy:6}},
 {t:"Giả vờ không thấy, tập tiếp",out:"Bạn tập nặng hơn mọi khi. Cơ bắp lên, cơ hội thì không.",fx:{health:5,looks:3}},
 {t:"Chỉnh form tập cho cô ấy dù không ai nhờ",out:"{npc} mỉm cười lịch sự rồi đeo tai nghe lại. Bài học: đừng là 'gym bro' đó.",fx:{happy:-4,stress:4}}]}),
S({id:"d05",cat:"Gặp gỡ",title:"KOC trả lời story của bạn",rating:"romance",minAge:18,need:"single",body:"{npc} — KOC 400 nghìn follower — trả lời story du lịch của bạn: 'Chỗ này ở đâu vậy, đẹp quá'. Cuộc trò chuyện kéo dài tới 2 giờ sáng.",choices:[
 {t:"Trò chuyện như hai người bình thường",out:"Cô ấy nói hiếm khi ai hỏi cô ấy thích gì ngoài content. Hai bạn hẹn cà phê không máy quay.",fx:{trust:12,attraction:10,fame:4},flag:"dating_creator"},
 {t:"Khoe ngay với bạn bè, chụp màn hình",out:"Ảnh chụp lọt ra ngoài. {npc} unfollow bạn trong im lặng.",fx:{fame:-3,happy:-7,trust:-15}},
 {t:"Đề nghị hợp tác content trước",out:"Video chung lên xu hướng. Ranh giới công việc — tình cảm bắt đầu mờ đi.",fx:{fame:12,money:1500,attraction:6}}]}),
S({id:"d06",cat:"Gặp gỡ",title:"Khách hàng hẹn ngoài công việc",rating:"romance",minAge:18,need:"job",body:"Sau buổi họp, {npc} — đối tác phía khách hàng — nhắn: 'Hợp đồng xong rồi. Tối nay không nói chuyện công việc nữa nhé?'",choices:[
 {t:"Nhận lời, nhưng sau khi dự án bàn giao xong",out:"Sự rõ ràng khiến cô ấy tôn trọng bạn hơn. Bữa tối đó rất đáng chờ.",fx:{trust:12,attraction:9,happy:6}},
 {t:"Đi ngay tối nay",out:"Rượu ngon, chuyện vui — và một đồng nghiệp nhìn thấy hai bạn.",fx:{happy:8,stress:8,attraction:11},flag:"client_risk"},
 {t:"Từ chối khéo, giữ quan hệ làm ăn",out:"Hợp đồng gia hạn thêm một năm. Đôi khi bạn vẫn nghĩ 'giá như'.",fx:{money:2000,smart:2}}]}),
S({id:"d07",cat:"Gặp gỡ",title:"Người lạ ở xứ người",rating:"romance",minAge:18,need:"single",body:"Trong chuyến đi, bạn lạc đường và {npc} là người chỉ đường — rồi đi cùng bạn hết buổi chiều. Hai ngôn ngữ, một ứng dụng dịch, rất nhiều tiếng cười.",choices:[
 {t:"Đổi vé, ở lại thêm hai ngày",out:"Hai ngày đẹp như phim. Lúc chia tay ở sân bay, cả hai đều biết đây chưa phải đoạn kết.",fx:{happy:12,attraction:14,money:-600},flag:"cross_culture",next:"d18"},
 {t:"Trao đổi liên lạc, để thời gian trả lời",out:"Những cuộc gọi lệch múi giờ bắt đầu. Xa mà gần.",fx:{compat:8,happy:6},flag:"cross_culture"},
 {t:"Giữ nó như kỷ niệm đẹp",out:"Bạn về nhà với một câu chuyện sẽ kể mãi — và một chút tiếc nuối dễ chịu.",fx:{happy:5}}]}),
S({id:"d08",cat:"Gặp gỡ",title:"'Anh ngủ chưa?'",rating:"romance",minAge:18,body:"11 giờ đêm, người yêu cũ nhắn tin sau hai năm im lặng: 'Em vừa đi ngang quán cũ. Anh dạo này sao rồi?'",choices:[
 {t:"Trả lời đàng hoàng, hẹn cà phê ban ngày",out:"Cả hai đều đã khác. Cuộc trò chuyện trưởng thành hơn bạn sợ.",fx:{happy:5,trust:6,stress:4},next:"d40"},
 {t:"Nhắn qua lại tới 3 giờ sáng",out:"Cảm xúc cũ ùa về nguyên vẹn — cả phần đẹp lẫn phần từng làm bạn đau.",fx:{attraction:12,stress:10,happy:3}},
 {t:"Không trả lời. Quá khứ là quá khứ",out:"Bạn úp điện thoại xuống. Sáng hôm sau thấy nhẹ nhõm thật sự.",fx:{stress:-5,happy:4}}]}),
S({id:"d09",cat:"Gặp gỡ",title:"Hội nhóm sở thích",rating:"romance",minAge:18,need:"single",body:"Trong câu lạc bộ chạy bộ / nhiếp ảnh cuối tuần, {npc} luôn là người ở lại sau cùng giúp dọn dẹp. Hôm nay trời mưa, chỉ có hai bạn đến.",choices:[
 {t:"Rủ trú mưa ở quán gần đó",out:"Sở thích chung hóa ra chỉ là cái cớ. Hai bạn nói chuyện bốn tiếng.",fx:{compat:14,happy:8,attraction:8}},
 {t:"Vẫn tập dưới mưa cùng nhau",out:"Ướt sũng, cười như trẻ con. Một kỷ niệm không app nào tạo được.",fx:{health:4,happy:10,attraction:10}},
 {t:"Về nhà sớm",out:"Bạn khô ráo và hơi hối hận.",fx:{happy:-2}}]}),
S({id:"d10",cat:"Gặp gỡ",title:"Mai mối ở buổi tiệc",rating:"romance",minAge:18,need:"single",body:"Chủ tiệc đẩy bạn về phía {npc}: 'Hai đứa độc thân duy nhất tối nay đấy!' Cô ấy quyến rũ, bí ẩn — và né mọi câu hỏi về công việc.",choices:[
 {t:"Tò mò nhưng không tra hỏi",out:"Cuối buổi cô ấy thú nhận: vừa ly hôn, đang làm lại từ đầu. Sự thật đến khi không bị ép.",fx:{trust:12,attraction:9,happy:6}},
 {t:"Điều tra mạng xã hội ngay trong tiệc",out:"Bạn biết hết mọi thứ trừ con người thật. Cô ấy cảm nhận được điều đó.",fx:{trust:-8,stress:5}},
 {t:"Khiêu vũ, trao số, để mai tính",out:"Một buổi tối đẹp không cần đáp án ngay.",fx:{happy:8,attraction:10}}]}),
S({id:"d11",cat:"Hẹn hò",title:"Buổi hẹn đầu",rating:"romance",minAge:18,body:"{npc} đến muộn 25 phút và cứ liếc điện thoại. Món chính chưa ra mà bạn đã thấy mình đang hẹn hò với cái màn hình.",choices:[
 {t:"Nói thẳng nhẹ nhàng: 'Em có việc gấp à?'",out:"Cô ấy xin lỗi — mẹ đang ở bệnh viện, cô ấy chờ tin. Bạn đề nghị hoãn buổi hẹn và đưa cô ấy về. Điểm tuyệt đối.",fx:{trust:16,compat:10,happy:5}},
 {t:"Cũng lấy điện thoại ra lướt",out:"Hai người, hai màn hình, một hóa đơn. Không có buổi thứ hai.",fx:{happy:-6,attraction:-10}},
 {t:"Kiên nhẫn, cho thêm một cơ hội",out:"Nửa sau buổi hẹn khá hơn hẳn. Ai cũng có ngày tệ.",fx:{compat:6,happy:3}}]}),
S({id:"d12",cat:"Hẹn hò",title:"Ai trả hóa đơn?",rating:"romance",minAge:18,body:"Hóa đơn đặt giữa bàn. {npc} với tay lấy ví, nhìn bạn dò xét. Khoảnh khắc nhỏ, kỳ vọng lớn.",choices:[
 {t:"'Bữa này anh mời, lần sau em chọn quán nhé'",out:"Ga-lăng mà không áp đặt. Cô ấy mỉm cười: 'Vậy là có lần sau à?'",fx:{attraction:9,money:-90,happy:5}},
 {t:"Chia đôi sòng phẳng",out:"Cô ấy gật đầu hài lòng — bình đẳng là ngôn ngữ tình yêu của cô ấy.",fx:{compat:9,money:-45}},
 {t:"Giả vờ đi vệ sinh đúng lúc",out:"Cô ấy trả hết và chặn số bạn trước khi bạn về tới nhà.",fx:{happy:-8,trust:-20,social:-4}}]}),
S({id:"d13",cat:"Hẹn hò",title:"Ghosting",rating:"romance",minAge:18,body:"Ba tuần nhắn tin mỗi ngày, hai buổi hẹn tuyệt vời — rồi {npc} biến mất. Tin nhắn cuối của bạn đã seen từ bốn ngày trước.",choices:[
 {t:"Một tin nhắn cuối tử tế rồi buông",out:"'Anh tôn trọng lựa chọn của em. Chúc em tốt.' Bạn giữ được phẩm giá của mình.",fx:{stress:-4,happy:-4,smart:3}},
 {t:"Nhắn thêm 12 tin, gọi 5 cuộc",out:"Sự im lặng trả lời rõ hơn bất kỳ lời nào. Bạn học bài học đắt về lòng tự trọng.",fx:{stress:12,happy:-10}},
 {t:"Dồn năng lượng vào gym và công việc",out:"Ba tháng sau bạn khỏe hơn, giỏi hơn — và không còn kiểm tra điện thoại nữa.",fx:{health:7,looks:5,smart:4,happy:4}}]}),
S({id:"d14",cat:"Hẹn hò",title:"'Cho em xem điện thoại'",rating:"romance",minAge:18,need:"dating",body:"{npc} bắt đầu hỏi bạn đi đâu, với ai, và tối nay đòi xem điện thoại 'nếu anh không có gì giấu'.",choices:[
 {t:"Đặt ranh giới rõ ràng, nói về nỗi bất an",out:"Cuộc nói chuyện khó nhưng thật. Cô ấy thừa nhận bị phản bội trong quá khứ và đồng ý làm việc với nó.",fx:{trust:10,jealousy:-12,compat:6}},
 {t:"Đưa điện thoại cho yên chuyện",out:"Yên được một tuần. Rồi yêu cầu tiếp theo đến: định vị trực tiếp 24/7.",fx:{stress:10,jealousy:12,trust:-6},flag:"controlled"},
 {t:"Kết thúc — đây là red flag",out:"Đau ngắn hạn, tự do dài hạn. Bạn bè nói bạn làm đúng.",fx:{happy:-5,stress:-8},flag:"broke_up"}]}),
S({id:"d15",cat:"Hẹn hò",title:"Canh nóng lúc nửa đêm",rating:"romance",minAge:18,need:"dating",body:"Bạn sốt cao một mình trong căn hộ. 11 giờ đêm, {npc} xuất hiện với cháo, thuốc và khăn lạnh — dù hai bạn mới hẹn hò hai tháng.",choices:[
 {t:"Để cô ấy chăm, và ghi nhớ điều này",out:"Có những người chỉ đẹp khi vui. Cô ấy ở lại khi bạn tệ nhất. Bạn biết mình may mắn.",fx:{trust:18,intimacy:10,health:6,happy:8}},
 {t:"Ngại ngùng đuổi cô ấy về",out:"Cô ấy để cháo ở cửa. Bạn ăn một mình và thấy mình ngốc.",fx:{health:3,happy:-3}},
 {t:"Khỏe lại là lên kế hoạch cảm ơn thật lớn",out:"Chuyến đi cuối tuần bạn chuẩn bị khiến cô ấy khóc vì vui.",fx:{happy:10,trust:12,money:-500,commit:8}}]}),
S({id:"d16",cat:"Hẹn hò",title:"Hai thế giới thu nhập",rating:"romance",minAge:18,need:"dating",body:"{npc} quen nhà hàng sao Michelin và túi hiệu; bạn tính từng khoản thuê nhà. (Hoặc ngược lại.) Tiền bắt đầu len vào mọi cuộc hẹn.",choices:[
 {t:"Nói thẳng về tiền từ sớm",out:"Ngượng 10 phút, nhẹ nhõm nhiều tháng. Hai bạn tìm được nhịp chung.",fx:{trust:14,compat:10,stress:-5}},
 {t:"Gồng mình chi cho bằng người ta",out:"Thẻ tín dụng nóng lên, lòng tự trọng thì nguội đi.",fx:{money:-2400,stress:12,happy:-4}},
 {t:"Đề xuất những buổi hẹn ít tiền mà chất",out:"Dã ngoại, nấu ăn, chợ đêm. Cô ấy nói đây là những buổi hẹn vui nhất của cô ấy.",fx:{compat:12,happy:8,attraction:6}}]}),
S({id:"d17",cat:"Hẹn hò",title:"Gia đình phản đối",rating:"romance",minAge:18,need:"partner",body:"Cha mẹ không đồng ý chuyện của bạn và {npc} — khác quốc gia, khác tôn giáo, hoặc 'nghề đó không ổn định'. Bữa cơm gia đình thành phiên tòa.",choices:[
 {t:"Kiên nhẫn thuyết phục bằng thời gian và sự tử tế",out:"Một năm sau, mẹ bạn là người gọi điện hỏi thăm cô ấy trước. Thời gian thắng.",fx:{trust:12,commit:12,stress:6,happy:6}},
 {t:"Yêu trong bí mật",out:"Hai cuộc sống song song bào mòn cả hai. Bí mật nào cũng có hạn sử dụng.",fx:{stress:14,intimacy:6,trust:-5}},
 {t:"Nghe lời gia đình, chia tay",out:"Nhà yên, lòng không yên. Vết này ở lại lâu.",fx:{happy:-14,stress:6},flag:"broke_up"}]}),
S({id:"d18",cat:"Hẹn hò",title:"Lệch bảy múi giờ",rating:"romance",minAge:18,need:"dating",body:"Bạn ăn sáng thì {npc} đi ngủ. Yêu xa vì công việc remote / du học: màn hình, đếm ngược và những cơn ghen vô cớ.",choices:[
 {t:"Lịch gọi cố định + kế hoạch gặp rõ ràng",out:"Có mốc để chờ, khoảng cách thành thử thách chứ không phải vực thẳm.",fx:{trust:12,commit:10,stress:4}},
 {t:"Nhắn tin 24/7, kiểm soát từ xa",out:"Cả hai kiệt sức vì một mối quan hệ toàn thông báo.",fx:{stress:14,jealousy:12,trust:-8}},
 {t:"Một người quyết định chuyển đến",out:"Visa, vé máy bay, đánh cược lớn nhất đời bạn — vì một người.",fx:{happy:12,commit:16,money:-3000,stress:8},flag:"moved_for_love"}]}),
S({id:"d19",cat:"Hẹn hò",title:"'Chúng ta là gì của nhau?'",rating:"romance",minAge:18,need:"dating",body:"Sáu tháng situationship. Tối nay {npc} hỏi thẳng câu mà cả hai né tránh: 'Anh muốn gì ở mối quan hệ này?'",choices:[
 {t:"Thành thật: anh muốn chính thức",out:"Cô ấy thở phào: 'Cuối cùng.' Sáu tháng lửng lơ kết thúc trong một cái ôm.",fx:{commit:18,trust:12,happy:10},flag:"official"},
 {t:"'Cứ để tự nhiên đi em'",out:"Cô ấy gật đầu, và hai tuần sau tự nhiên rời đi.",fx:{happy:-9,commit:-15}},
 {t:"Thừa nhận mình chưa sẵn sàng",out:"Đau nhưng sạch. Ít nhất không ai bị giữ làm phương án dự phòng.",fx:{happy:-6,stress:-4,smart:3}}]}),
S({id:"d20",cat:"Hẹn hò",title:"Cơn ghen",rating:"romance",minAge:18,need:"partner",body:"Đồng nghiệp của {npc} nhắn tin ngoài giờ hơi nhiều. Hoặc người yêu cũ của cô ấy vừa thả tim mọi ảnh. Máu bạn nóng lên.",choices:[
 {t:"Nói cảm xúc của mình, không buộc tội",out:"'Anh thấy bất an' khác hẳn 'em đang giấu gì'. Cô ấy chủ động rõ ràng mọi chuyện.",fx:{trust:12,jealousy:-10,compat:8}},
 {t:"Lén xem điện thoại cô ấy",out:"Bạn không tìm thấy gì — ngoài việc mình vừa phá vỡ lòng tin.",fx:{trust:-16,stress:10,jealousy:8}},
 {t:"Trả đũa bằng cách tán tỉnh người khác",out:"Chiến tranh lạnh leo thang thành thứ cả hai đều hối hận.",fx:{trust:-14,happy:-8,jealousy:14}}]}),
S({id:"d21",cat:"Thân mật",title:"Nụ hôn đầu",rating:"romance",minAge:18,need:"dating",body:"Cuối buổi tối, trước cửa nhà {npc}, khoảng cách giữa hai bạn chỉ còn một câu hỏi chưa nói thành lời.",choices:[
 {t:"Hỏi khẽ: 'Anh hôn em được không?'",out:"Cô ấy cười: 'Em chờ anh hỏi từ nãy.' Đồng thuận hóa ra rất quyến rũ.",fx:{intimacy:14,trust:12,attraction:10,happy:9}},
 {t:"Đọc tín hiệu và tiến lại gần chậm rãi",out:"Cô ấy không lùi lại. Một nụ hôn đúng nhịp của cả hai.",fx:{intimacy:12,attraction:10,happy:9}},
 {t:"Chúc ngủ ngon, về nhà tự trách",out:"Tin nhắn của cô ấy lúc nửa đêm: 'Lần sau đừng nhát thế nhé.'",fx:{happy:4,attraction:6}}]}),
S({id:"d22",cat:"Thân mật",title:"Đêm nay, ở lại nhé?",rating:"adult",minAge:18,need:"dating",body:"Bữa tối tại nhà, nhạc nhỏ, hai ly rượu đã cạn. {npc} nhìn bạn và nói rõ điều cô ấy muốn — cả hai đều trưởng thành, tỉnh táo và tự nguyện. Phần còn lại tùy cách bạn xử lý.",choices:[
 {t:"Hỏi đồng thuận, giới hạn — và dùng bao cao su",out:"[Fade to black] Hai bạn đã quan hệ tình dục an toàn, tôn trọng nhau. Sáng hôm sau là cà phê, áo sơ mi mượn và sự gần gũi thật sự.",fx:{intimacy:20,trust:14,happy:12,stress:-8},flag:"had_sex"},
 {t:"Quan hệ không dùng biện pháp bảo vệ",out:"[Fade to black] Hai bạn đã quan hệ tình dục không an toàn. Đêm thì nồng nhiệt, sáng hôm sau là một khoảng lặng lo lắng mà cả hai đều cảm nhận được.",fx:{intimacy:16,happy:6,stress:10},flag:"had_sex",chance:{p:.45,out:"Vài tuần sau, nỗi lo thành thật: cần một cuộc nói chuyện nghiêm túc và xét nghiệm.",fx:{stress:16,happy:-8},next:"d31"}},
 {t:"Chậm lại — ôm ấp, trò chuyện, chưa vội",out:"Cô ấy tựa đầu lên vai bạn: 'Cảm ơn vì không vội.' Sự tin tưởng tăng theo cách khác.",fx:{trust:16,intimacy:8,happy:7}},
 {t:"Ở văn phòng / nơi dễ bị phát hiện cho 'hồi hộp'",out:"[Fade to black] Hai bạn đã quan hệ ở nơi không nên. Camera hành lang và một đồng nghiệp về muộn là tổ hợp tệ.",fx:{intimacy:12,stress:14},flag:"had_sex",chance:{p:.55,out:"Tin đồn lan nhanh hơn bạn nghĩ. HR muốn gặp bạn.",fx:{fame:-10,stress:18,money:-1000},next:"d35"}}]}),
S({id:"d23",cat:"Thân mật",title:"Chung một mái nhà",rating:"romance",minAge:18,need:"partner",body:"Hai hợp đồng thuê nhà, hai tủ lạnh nửa vời. {npc} đề nghị dọn về ở chung — và cuộc đàm phán thật sự bắt đầu: tiền nhà, việc nhà, không gian riêng.",choices:[
 {t:"Bảng phân công và quỹ chung rõ ràng",out:"Lãng mạn không chết vì bảng tính — nó sống nhờ nó. Nhà thành tổ ấm thật.",fx:{commit:16,trust:12,money:2400,happy:9},flag:"living_together"},
 {t:"Dọn về, mọi thứ 'tự nhiên sẽ ổn'",out:"Chén bát, tóc trong cống và hóa đơn điện dạy bạn: tự nhiên không tự ổn.",fx:{stress:12,commit:8,happy:2},flag:"living_together"},
 {t:"Chưa sẵn sàng, giữ hai không gian",out:"Cô ấy thất vọng nhưng tôn trọng sự thành thật. Chuyện này sẽ quay lại.",fx:{commit:-4,stress:-3}}]}),
S({id:"d24",cat:"Thân mật",title:"Ra mắt gia đình",rating:"romance",minAge:18,need:"partner",body:"Bữa cơm ra mắt. Mẹ hỏi lương, bố hỏi định hướng, bà hỏi 'bao giờ cưới, bao giờ có chắt'. {npc} nắm tay bạn dưới gầm bàn.",choices:[
 {t:"Chuẩn bị kỹ, trả lời điềm tĩnh và thật",out:"Bố rót cho bạn ly thứ hai — tín hiệu chấp thuận rõ nhất trong văn hóa này.",fx:{commit:14,trust:10,happy:9,social:6}},
 {t:"Nổ hơi quá về thu nhập",out:"Kỳ vọng được đặt lên mức bạn sẽ phải chạy theo nhiều năm.",fx:{stress:12,fame:4,trust:-5}},
 {t:"Để {npc} dẫn dắt, mình phụ bếp",out:"Bạn ghi điểm bằng cách rửa bát và nhớ tên mọi người. Các bà mẹ để ý hết.",fx:{social:10,happy:8,commit:10}}]}),
S({id:"d25",cat:"Thân mật",title:"Lời cầu hôn",rating:"romance",minAge:18,need:"partner",body:"Chiếc nhẫn đã nằm trong túi bạn ba tuần. Tối nay — nơi hai bạn gặp nhau lần đầu — tim bạn đập như trống.",choices:[
 {t:"Quỳ xuống, nói điều thật nhất",out:"Cô ấy khóc trước khi bạn nói hết câu. 'Vâng' — và cả quán vỗ tay.",fx:{happy:18,commit:24,money:-3500},flag:"engaged",next:"d30"},
 {t:"Hỏi trước xem cô ấy nghĩ gì về hôn nhân",out:"Cuộc trò chuyện trưởng thành nhất đời bạn. Chiếc nhẫn chờ đúng thời điểm của cả hai.",fx:{trust:14,commit:10,smart:3}},
 {t:"Cất nhẫn lại. Chưa phải lúc",out:"Bạn tự hỏi mình sợ hôn nhân, hay sợ điều gì khác.",fx:{stress:8,happy:-4}}]}),
S({id:"d26",cat:"Thân mật",title:"Con cái hay sự nghiệp?",rating:"romance",minAge:18,need:"partner",body:"{npc} muốn có con trong hai năm tới. Bạn đang ở đoạn dốc nhất của sự nghiệp. Đồng hồ của hai người chạy khác nhịp.",choices:[
 {t:"Lên kế hoạch chung: tài chính, thời điểm, chia sẻ",out:"Không ai thắng — cả hai cùng thắng. Một lộ trình thay vì một cuộc chiến.",fx:{commit:14,trust:12,stress:5},flag:"family_plan"},
 {t:"Hoãn vô thời hạn, né tránh chủ đề",out:"Chủ đề không biến mất. Nó chỉ quay lại với lãi suất.",fx:{stress:12,trust:-8,commit:-6}},
 {t:"Thừa nhận khác biệt có thể không dung hòa",out:"Cuộc nói chuyện đau nhất và tử tế nhất. Tốt hơn mười năm oán trách.",fx:{happy:-10,smart:5,stress:-4}}]}),
S({id:"d27",cat:"Thân mật",title:"Đêm công tác",rating:"adult",minAge:18,need:"partner",body:"Khách sạn xa nhà, tiệc công ty tàn muộn. Một đồng nghiệp quyến rũ gõ cửa phòng bạn với chai rượu: 'Ngủ không được à?' {npc} đang chờ tin nhắn chúc ngủ ngon.",choices:[
 {t:"Từ chối lịch sự, gọi cho {npc}",out:"Bạn ngủ một mình và thức dậy với lòng tự trọng nguyên vẹn. Lòng chung thủy là lựa chọn, không phải hoàn cảnh.",fx:{trust:14,happy:7,stress:-5}},
 {t:"Mở cửa",out:"[Fade to black] Bạn đã ngoại tình. Sáng hôm sau, gương phòng tắm là nơi khó nhìn nhất.",fx:{happy:-6,stress:18,intimacy:-10},flag:"cheated",chance:{p:.5,out:"Một bức ảnh tiệc công ty, một ánh nhìn quá lâu — {npc} biết có chuyện.",fx:{trust:-30,stress:16},next:"d37"}},
 {t:"Uống một ly ở sảnh rồi về phòng một mình",out:"Đi trên dây và không ngã. Nhưng bạn biết mình đã gần đến đâu.",fx:{stress:8,smart:2}}]}),
S({id:"d28",cat:"Thân mật",title:"Mở quan hệ?",rating:"adult",minAge:18,need:"partner",body:"{npc} đặt vấn đề thẳng thắn: cô ấy yêu bạn, nhưng tò mò về quan hệ mở / polyamory — với thỏa thuận rõ ràng, hoặc không gì cả.",choices:[
 {t:"Thử với luật lệ chặt chẽ và quyền dừng bất cứ lúc nào",out:"Thành thật triệt để hóa ra khó hơn ghen tuông. Hai bạn học về nhau nhiều hơn mười năm im lặng.",fx:{trust:10,intimacy:8,jealousy:8,stress:6},flag:"open_relationship"},
 {t:"Không — chung thủy một-một là điều mình cần",out:"Cô ấy tôn trọng ranh giới rõ ràng. Ít nhất cả hai biết mình đứng ở đâu.",fx:{trust:12,commit:8}},
 {t:"Đồng ý dù lòng không muốn, sợ mất cô ấy",out:"Đồng thuận gượng ép không phải đồng thuận. Vết nứt bắt đầu từ đây.",fx:{stress:16,happy:-10,jealousy:16}}]}),
S({id:"d29",cat:"Thân mật",title:"Thỏa thuận chênh lệch",rating:"adult",minAge:18,body:"Một người giàu có, lớn tuổi hơn đề nghị quan hệ 'rõ ràng hai bên': chu cấp, quà tặng, không ràng buộc tình cảm. Sugar dating — minh bạch trên giấy.",choices:[
 {t:"Từ chối, tiền không mua được hướng đi của mình",out:"Bạn nghèo hơn phương án kia, nhưng câu chuyện đời mình vẫn là của mình.",fx:{happy:6,smart:3}},
 {t:"Chấp nhận với điều khoản và giới hạn của mình",out:"Mọi thứ minh bạch, người lớn với nhau. Nhưng cảm xúc hiếm khi đọc hợp đồng.",fx:{money:18000,stress:10,happy:2},flag:"sugar"},
 {t:"Chấp nhận và giấu tất cả mọi người",out:"Đời sống hai mặt tốn sức hơn bạn tưởng. Mỗi bức ảnh đều là rủi ro.",fx:{money:18000,stress:18,social:-6},flag:"sugar"}]}),
S({id:"d30",cat:"Thân mật",title:"Đám cưới và tờ giấy khó nói",rating:"romance",minAge:18,need:"partner",body:"Ngày cưới đến gần. Luật sư gợi ý thỏa thuận tài sản trước hôn nhân. {npc} im lặng khi bạn nhắc đến nó.",choices:[
 {t:"Nói chuyện như hai đối tác, bảo vệ cả hai",out:"Thỏa thuận công bằng, đám cưới đẹp. Trưởng thành không giết lãng mạn.",fx:{trust:14,commit:20,money:-12000,happy:16},flag:"married"},
 {t:"Bỏ qua giấy tờ, yêu là tin tuyệt đối",out:"Đám cưới như mơ. Tương lai sẽ tự lo — hy vọng vậy.",fx:{happy:18,commit:20,money:-14000},flag:"married"},
 {t:"Đám cưới nhỏ, để tiền mua nhà",out:"Họ hàng xì xào, tài khoản ngân hàng cảm ơn bạn. Hai bạn thì hạnh phúc.",fx:{happy:14,commit:20,money:-4000,smart:4},flag:"married"}]}),
S({id:"d31",cat:"Biến cố",title:"Hai vạch",rating:"adult",minAge:18,body:"{npc} đưa bạn que thử thai, tay run nhẹ. Ngoài kế hoạch — nhưng là thật. Quyết định này thuộc về cả hai, và trước hết là cô ấy.",choices:[
 {t:"'Anh ở đây. Mình cùng quyết định'",out:"Hai bạn chọn giữ con và xây lại mọi kế hoạch quanh một con người nhỏ xíu. Sợ hãi và hạnh phúc cùng lúc.",fx:{commit:20,stress:14,happy:10,money:-6000},flag:"baby"},
 {t:"Cùng cân nhắc mọi lựa chọn với bác sĩ",out:"Quyết định khó khăn được đưa ra bằng thông tin và sự tôn trọng, không phải hoảng loạn.",fx:{trust:12,stress:10,smart:3}},
 {t:"Hoảng loạn và biến mất vài ngày",out:"Khi bạn quay lại, có những thứ không sửa được nữa.",fx:{trust:-28,happy:-14,stress:12}}]}),
S({id:"d32",cat:"Biến cố",title:"Kết quả xét nghiệm",rating:"adult",minAge:18,body:"Sau những lần quan hệ không an toàn, có dấu hiệu đáng lo. {npc} và bạn ngồi ở phòng khám, tránh nhìn nhau.",choices:[
 {t:"Xét nghiệm cả hai, nói thật về quá khứ",out:"Điều trị được, và cuộc nói chuyện thành thật ấy cứu mối quan hệ nhiều hơn thuốc.",fx:{health:6,trust:12,stress:6,money:-400}},
 {t:"Tự mua thuốc, giấu cô ấy",out:"Triệu chứng hết, bí mật ở lại — và rủi ro thì bạn đã đẩy sang người mình yêu.",fx:{health:-4,stress:14,trust:-10}},
 {t:"Từ nay an toàn tuyệt đối, không ngoại lệ",out:"Bài học đắt, học một lần cho cả đời.",fx:{health:8,smart:5,trust:8}}]}),
S({id:"d33",cat:"Biến cố",title:"'Anh tin em không? Cơ hội này chỉ hôm nay'",rating:"romance",minAge:18,body:"Người bạn quen online ba tuần — ngọt ngào, hoàn hảo — bắt đầu nói về sàn crypto 'nội bộ' và một khoản vay nóng vì 'mẹ em nhập viện'.",choices:[
 {t:"Dừng lại, kiểm chứng, không chuyển một đồng",out:"Ảnh profile là của người khác. Bạn vừa thoát một vụ lừa tình cảm kinh điển năm 2026.",fx:{smart:8,stress:6,happy:-4}},
 {t:"Chuyển một khoản nhỏ 'để thử lòng tin'",out:"Khoản nhỏ mở đường cho khoản lớn. Khi bạn tỉnh ra, tài khoản đã bị chặn.",fx:{money:-4500,happy:-12,stress:14}},
 {t:"Báo cáo tài khoản và cảnh báo cộng đồng",out:"Bài đăng của bạn cứu được vài người khác. Ít nhất câu chuyện có ích.",fx:{fame:8,smart:6,social:5}}]}),
S({id:"d34",cat:"Biến cố",title:"Lời đe dọa",rating:"adult",minAge:18,body:"Một kẻ xấu đe dọa phát tán ảnh riêng tư của bạn / {npc} nếu không chuyển tiền. Tay bạn lạnh toát.",choices:[
 {t:"Không trả tiền. Lưu bằng chứng, báo công an và nền tảng",out:"Tài khoản bị khóa, nội dung bị gỡ bằng công cụ bảo vệ nạn nhân. Bạn làm đúng mọi bước.",fx:{stress:10,smart:7,trust:10}},
 {t:"Trả tiền cho xong",out:"Chúng quay lại đòi thêm. Tống tiền không bao giờ có lần cuối.",fx:{money:-3000,stress:20,happy:-10}},
 {t:"Nói với người thân tin cậy và tìm hỗ trợ",out:"Xấu hổ tan đi khi được nói ra với đúng người. Bạn không một mình trong chuyện này.",fx:{social:8,stress:-4,trust:12}}]}),
S({id:"d35",cat:"Biến cố",title:"Viral vì lý do sai",rating:"romance",minAge:18,body:"Chuyện tình cảm của bạn bị đăng lên mạng — cắt ghép, thêm thắt, triệu view. Bình luận không thương ai.",choices:[
 {t:"Im lặng, khóa mạng xã hội, để bão qua",out:"Internet quên nhanh hơn bạn nghĩ. Hai tuần sau đã có drama khác.",fx:{stress:10,fame:-5,happy:-6}},
 {t:"Lên tiếng một lần, rõ ràng và điềm tĩnh",out:"Sự điềm tĩnh thắng thuật toán. Nhiều người quay sang ủng hộ bạn.",fx:{fame:10,trust:8,stress:8}},
 {t:"Đáp trả từng bình luận",out:"Bạn cho đám cháy đúng thứ nó cần: nhiên liệu.",fx:{stress:18,fame:-12,happy:-10}}]}),
S({id:"d36",cat:"Biến cố",title:"Người cũ quay lại khi bạn thành công",rating:"romance",minAge:18,need:"rich",body:"Sự nghiệp của bạn lên hương, và người từng rời bỏ bạn lúc tay trắng bỗng 'nhớ những ngày xưa'. Tin nhắn đến đúng tuần bạn lên báo.",choices:[
 {t:"Lịch sự và khép lại",out:"'Cảm ơn em. Anh chúc em tốt.' Thành công thật là không cần chứng minh gì nữa.",fx:{happy:8,smart:4,stress:-4}},
 {t:"Gặp lại xem sao",out:"Cô ấy yêu phiên bản thành công của bạn. Bạn thì nhớ ai đã ở bên lúc chưa có gì.",fx:{stress:10,happy:-4,attraction:8}},
 {t:"Khoe khoang trả đũa",out:"Thỏa mãn được một buổi tối, trống rỗng cả tuần.",fx:{fame:4,happy:-5}}]}),
S({id:"d37",cat:"Biến cố",title:"Chia tay",rating:"romance",minAge:18,need:"partner",body:"Không còn cứu được nữa. Còn lại là căn hộ thuê chung, một con mèo, đồ đạc và nhóm bạn chung đang nín thở.",choices:[
 {t:"Chia tay tử tế, rõ ràng từng việc",out:"Đau, nhưng sạch. Con mèo ở với người nó quấn hơn. Bạn bè không phải chọn phe.",fx:{happy:-12,stress:8,smart:5},flag:"broke_up"},
 {t:"Tranh giành từng món đồ",out:"Bạn thắng chiếc sofa và thua mọi thứ còn lại.",fx:{stress:16,happy:-14,money:600},flag:"broke_up"},
 {t:"Biến mất, để lại mọi thứ",out:"Tự do kiểu đắt đỏ. Bạn bắt đầu lại từ một chiếc vali.",fx:{money:-2500,happy:-8,stress:-2},flag:"broke_up"}]}),
S({id:"d38",cat:"Biến cố",title:"Tòa án gia đình",rating:"romance",minAge:20,need:"married",body:"Ly hôn: tài sản, quyền nuôi con, cấp dưỡng. Người từng là cả thế giới giờ ngồi phía bên kia bàn luật sư.",choices:[
 {t:"Hòa giải, đặt con cái lên trước",out:"Không ai thắng trong ly hôn — nhưng con bạn thua ít nhất có thể.",fx:{money:-18000,stress:12,happy:-10,smart:5},flag:"divorced"},
 {t:"Chiến đấu đến cùng",out:"Hai năm, phí luật sư khổng lồ, và một chiến thắng không ai muốn ăn mừng.",fx:{money:-32000,stress:22,happy:-16},flag:"divorced"},
 {t:"Nhường phần lớn để được yên",out:"Bạn mua lại cuộc đời mình bằng giá cao. Đôi khi đó là món hời.",fx:{money:-26000,stress:-4,happy:-6},flag:"divorced"}]}),
S({id:"d39",cat:"Biến cố",title:"Dấu hiệu nguy hiểm",rating:"romance",minAge:18,need:"dating",body:"Kiểm soát leo thang thành đe dọa, đập đồ, chặn cửa. Đây không còn là 'ghen vì yêu' nữa — đây là bạo lực.",choices:[
 {t:"Lên kế hoạch rời đi an toàn với người tin cậy",out:"Giấy tờ, tiền dự phòng, một địa chỉ an toàn. Bạn rời đi và không quay lại. Đó là can đảm.",fx:{stress:8,happy:6,health:6,social:8},flag:"broke_up"},
 {t:"Gọi đường dây hỗ trợ / công an",out:"Hỗ trợ chuyên nghiệp giúp bạn thấy rõ điều tình cảm làm mờ. Bạn được bảo vệ.",fx:{health:8,stress:-6,social:6},flag:"broke_up"},
 {t:"Ở lại, hy vọng họ thay đổi",out:"Họ xin lỗi, rồi lặp lại. Vòng tròn này hiếm khi tự vỡ — bạn bè vẫn ở đó khi bạn sẵn sàng.",fx:{health:-10,stress:18,happy:-12}}]}),
S({id:"d40",cat:"Biến cố",title:"Gặp lại sau nhiều năm",rating:"romance",minAge:24,body:"Ở một thành phố khác, một quán cà phê lạ — {npc} của nhiều năm trước ngẩng lên từ bàn bên. Thời gian đã làm cả hai khác đi.",choices:[
 {t:"Ngồi xuống, nói hết những điều chưa nói",out:"Không oán trách nữa. Có thể là khởi đầu mới, có thể là lời tạm biệt đẹp — cả hai đều đáng giá.",fx:{happy:10,trust:10,compat:8}},
 {t:"Mỉm cười chào và đi tiếp",out:"Một số chương đẹp nhất khi đã khép lại.",fx:{happy:6,stress:-4}},
 {t:"Thử lại từ đầu, như hai người mới",out:"Lần này cả hai đều biết mình muốn gì. Đôi khi đúng người cần đúng thời điểm.",fx:{happy:12,attraction:12,commit:10},flag:"reunited"}]}),
];

// ---------- Sự kiện đời sống chung ----------
export const LIFE: Scenario[] = [
S({id:"l01",cat:"Tuổi thơ",title:"Sân trường",rating:"safe",minAge:5,maxAge:11,body:"Một bạn lớn hơn giật đồ chơi của bạn trước cả lớp.",choices:[
 {t:"Nói với cô giáo",out:"Công bằng được lập lại. Bạn học cách lên tiếng.",fx:{smart:4,happy:4}},
 {t:"Giật lại bằng được",out:"Xô xát nhỏ, lòng tự trọng lớn.",fx:{health:3,happy:5,stress:4}},
 {t:"Bỏ qua, chơi trò khác",out:"Bạn khám phá ra mình thích đọc sách hơn.",fx:{smart:6}}]}),
S({id:"l02",cat:"Tuổi thơ",title:"Năng khiếu lộ diện",rating:"safe",minAge:6,maxAge:14,body:"Thầy cô nhận ra bạn có năng khiếu đặc biệt và khuyên gia đình đầu tư.",choices:[
 {t:"Luyện tập mỗi ngày",out:"Kỷ luật sớm thành siêu năng lực của bạn.",fx:{smart:8,looks:3,stress:5}},
 {t:"Chơi cho vui thôi",out:"Tuổi thơ vẫn là tuổi thơ.",fx:{happy:8}}]}),
S({id:"l03",cat:"Học đường",title:"Kỳ thi định mệnh",rating:"safe",minAge:15,maxAge:19,body:"Kỳ thi quan trọng nhất tuổi học trò. Cả nhà nín thở.",choices:[
 {t:"Cày ngày đêm",out:"Kết quả xứng đáng từng đêm thức trắng.",fx:{smart:10,stress:10,health:-4}},
 {t:"Học vừa đủ, giữ cân bằng",out:"Đủ tốt, và bạn vẫn có tuổi trẻ.",fx:{smart:5,happy:6}},
 {t:"Dùng AI làm hết bài tập",out:"Điểm cao giả tạo, kiến thức rỗng. Lỗ hổng sẽ lộ ra sau này.",fx:{smart:-4,stress:-5}}]}),
S({id:"l04",cat:"Học đường",title:"Bắt nạt online",rating:"safe",minAge:12,maxAge:18,body:"Một nhóm bạn lập trang chế giễu bạn. Điện thoại rung liên tục.",choices:[
 {t:"Báo nhà trường và gia đình",out:"Trang bị gỡ. Bạn mạnh hơn bạn nghĩ.",fx:{stress:-4,social:6,smart:4}},
 {t:"Im lặng chịu đựng",out:"Vết thương không ai thấy là vết lâu lành nhất.",fx:{happy:-10,stress:12}},
 {t:"Đáp trả bằng sự hài hước",out:"Bạn biến mình thành người kể câu chuyện. Cả trường nể.",fx:{fame:8,happy:6,social:8}}]}),
S({id:"l05",cat:"Sự nghiệp",title:"AI đến văn phòng",rating:"safe",minAge:20,need:"job",body:"Công ty triển khai AI agent làm được 40% việc của đội bạn. Ai cũng nhìn nhau.",choices:[
 {t:"Học cách điều khiển AI trước mọi người",out:"Bạn thành người không thể thay thế: người ra lệnh cho máy.",fx:{smart:10,stress:6,money:3000}},
 {t:"Phản đối và bám cách cũ",out:"Làn sóng không chờ ai.",fx:{stress:12,happy:-6}},
 {t:"Nhảy việc sang nơi trả cao hơn",out:"Thị trường thưởng người biết thời thế.",fx:{money:5000,stress:8}}]}),
S({id:"l06",cat:"Sự nghiệp",title:"Lời mời khởi nghiệp",rating:"safe",minAge:22,body:"Bạn cũ rủ bỏ việc làm startup: 'Lương thấp, cổ phần cao, cơ hội đổi đời.'",choices:[
 {t:"Nhảy",out:"Hai năm điên rồ nhất đời bạn.",fx:{stress:16,smart:8},chance:{p:.35,out:"Startup được mua lại! Cổ phần của bạn thành tiền thật.",fx:{money:85000,happy:16,fame:14}}},
 {t:"Giữ việc ổn định",out:"Bạn ngủ ngon. Đôi khi vẫn tự hỏi 'giá như'.",fx:{stress:-4,money:2000}},
 {t:"Làm cố vấn bán thời gian",out:"Một chân an toàn, một chân phiêu lưu.",fx:{money:6000,smart:5,stress:7}}]}),
S({id:"l07",cat:"Tiền bạc",title:"Cơn sốt đầu tư",rating:"safe",minAge:20,body:"Cả mạng xã hội khoe lãi từ một tài sản đang 'chỉ có tăng'. Bạn bè rủ vào tiền.",choices:[
 {t:"All-in theo sóng",out:"Tàu lượn cảm xúc bắt đầu.",fx:{stress:14},chance:{p:.4,out:"Bạn thoát ra đúng đỉnh. May mắn hay tài năng — đừng thử lại.",fx:{money:22000,happy:12}}},
 {t:"Đầu tư nhỏ, phần còn lại vào quỹ chỉ số",out:"Nhàm chán và hiệu quả — như mọi thứ bền vững.",fx:{money:3500,smart:5}},
 {t:"Đứng ngoài",out:"Bạn xem bong bóng vỡ từ ghế khán giả.",fx:{smart:4,stress:-3}}]}),
S({id:"l08",cat:"Tiền bạc",title:"Cuộc gọi từ 'ngân hàng'",rating:"safe",minAge:18,body:"'Tài khoản của anh bị khóa, đọc mã OTP để xác minh ngay.' Giọng nói rất chuyên nghiệp — AI giọng nói năm 2026 mà.",choices:[
 {t:"Cúp máy, gọi lại số chính thức",out:"Ngân hàng xác nhận: lừa đảo. Bạn vừa cứu chính mình.",fx:{smart:7}},
 {t:"Đọc mã",out:"Tiền biến mất trong 4 phút. Bài học đắt nhất về OTP.",fx:{money:-7000,stress:18,happy:-12}}]}),
S({id:"l09",cat:"Sức khỏe",title:"Cơ thể lên tiếng",rating:"safe",minAge:28,body:"Đau lưng, mất ngủ, khám sức khỏe toàn chỉ số vàng. Bác sĩ nhìn bạn qua gọng kính.",choices:[
 {t:"Thay đổi thật: tập, ngủ, ăn",out:"Sáu tháng sau bạn là người khác.",fx:{health:14,looks:8,stress:-8,money:-1200}},
 {t:"Uống thuốc và làm tiếp như cũ",out:"Cơ thể ghi sổ nợ, lãi suất cao.",fx:{health:-8,stress:8}}]}),
S({id:"l10",cat:"Gia đình",title:"Cha mẹ già đi",rating:"safe",minAge:32,body:"Mẹ bắt đầu quên, bố đi chậm hơn. Cuộc gọi từ nhà đến thường xuyên hơn — và bạn ở xa.",choices:[
 {t:"Dành thời gian và tiền chăm sóc",out:"Những năm này không quay lại. Bạn đã ở đó.",fx:{happy:8,money:-5000,stress:8,social:8}},
 {t:"Thuê người chăm sóc tốt nhất",out:"Chuyên nghiệp và tận tâm, dù không thay được con cái.",fx:{money:-9000,stress:4}},
 {t:"Bận quá, để anh chị em lo",out:"Sự nghiệp lên, một khoảng trống cũng lớn theo.",fx:{money:4000,happy:-8}}]}),
S({id:"l11",cat:"Sự nghiệp",title:"Burnout",rating:"safe",minAge:24,need:"job",body:"Bạn nhìn màn hình và không cảm thấy gì nữa. Chủ nhật tối là nỗi sợ.",choices:[
 {t:"Nghỉ phép dài, trị liệu, đặt lại ranh giới",out:"Bạn quay lại chậm hơn và bền hơn.",fx:{health:12,stress:-16,money:-2000,happy:8}},
 {t:"Cố thêm chút nữa",out:"Cơ thể quyết định thay bạn: sập nguồn.",fx:{health:-14,stress:16}},
 {t:"Đổi nghề hoàn toàn",out:"Đáng sợ và giải phóng.",fx:{stress:6,happy:10,smart:5},flag:"career_change"}]}),
S({id:"l12",cat:"Danh tiếng",title:"Viral qua đêm",rating:"safe",minAge:16,body:"Một video của bạn bùng nổ: 3 triệu view sau một đêm. Nhãn hàng bắt đầu nhắn tin.",choices:[
 {t:"Xây kênh nghiêm túc",out:"Danh tiếng thành sự nghiệp thứ hai.",fx:{fame:20,money:6000,stress:10}},
 {t:"Tận hưởng 15 phút nổi tiếng rồi thôi",out:"Câu chuyện hay để kể ở bữa tiệc.",fx:{fame:8,happy:7}},
 {t:"Nhận mọi quảng cáo",out:"Tiền nhanh, uy tín cháy nhanh hơn.",fx:{money:9000,fame:-6,stress:8}}]}),
S({id:"l13",cat:"Đời sống",title:"Giá nhà",rating:"safe",minAge:26,body:"Căn hộ bạn mơ ước tăng giá nhanh hơn lương bạn. Môi giới nói 'giờ hoặc không bao giờ'.",choices:[
 {t:"Vay tối đa, mua ngay",out:"Nhà của mình — và 25 năm trả nợ.",fx:{happy:12,money:-30000,stress:14},flag:"homeowner"},
 {t:"Thuê tiếp, đầu tư phần chênh",out:"Linh hoạt là một loại tài sản.",fx:{money:5000,smart:4}},
 {t:"Chuyển đến thành phố rẻ hơn, làm remote",out:"Chất lượng sống nhân đôi, chi phí một nửa.",fx:{happy:10,money:4000,stress:-8}}]}),
S({id:"l14",cat:"Đời sống",title:"Chuyến đi để đời",rating:"safe",minAge:20,body:"Một cơ hội đi xa một tháng — núi, biển, những thành phố chưa từng thấy.",choices:[
 {t:"Đi. Tiền kiếm lại được",out:"Bạn về nhà với đôi mắt khác.",fx:{happy:14,money:-4500,health:5,social:6}},
 {t:"Để dành tiền",out:"Tài khoản đẹp, album ảnh trống.",fx:{money:2000,happy:-3}}]}),
S({id:"l15",cat:"Sự nghiệp",title:"Sếp tồi",rating:"safe",minAge:20,need:"job",body:"Sếp nhận công của bạn trong cuộc họp lớn, lần thứ ba.",choices:[
 {t:"Ghi lại mọi thứ, nói chuyện với cấp trên",out:"Bằng chứng thắng. Bạn được chuyển đội tốt hơn.",fx:{smart:6,stress:6,money:2500}},
 {t:"Nghỉ việc không cần bến đỗ",out:"Tự do và hồi hộp như nhau.",fx:{stress:12,happy:6},flag:"quit"},
 {t:"Nhịn",out:"Lương vẫn về, lòng tự trọng rò rỉ dần.",fx:{stress:12,happy:-8}}]}),
S({id:"l16",cat:"Sức khỏe",title:"Tai nạn",rating:"safe",minAge:18,body:"Một khoảnh khắc bất cẩn trên đường. Bạn tỉnh dậy trong bệnh viện, may mắn hơn nhiều người.",choices:[
 {t:"Hồi phục nghiêm túc, sống chậm lại",out:"Cận kề mất tất cả dạy bạn giá trị của mọi thứ.",fx:{health:-6,happy:8,smart:5,money:-3500}},
 {t:"Quay lại guồng ngay khi xuất viện",out:"Cơ thể chưa sẵn sàng như lịch làm việc của bạn.",fx:{health:-12,stress:12}}]}),
S({id:"l17",cat:"Tuổi già",title:"Nghỉ hưu?",rating:"safe",minAge:58,body:"Sổ hưu trí đã đủ. Câu hỏi không còn là tiền — mà là bạn là ai khi không làm việc.",choices:[
 {t:"Nghỉ, làm điều mình luôn hoãn",out:"Vườn, cháu, những chuyến đi chậm. Đời đẹp ở đoạn cuối.",fx:{happy:14,stress:-14,health:6},flag:"retired"},
 {t:"Làm bán thời gian, truyền nghề",out:"Kinh nghiệm của bạn thành bệ phóng cho lớp trẻ.",fx:{happy:10,fame:8,money:6000}},
 {t:"Làm đến cùng",out:"Công việc là nhà của bạn. Cũng là một cách sống.",fx:{money:12000,stress:8,health:-6}}]}),
S({id:"l18",cat:"Đời sống",title:"Người bạn cũ",rating:"safe",minAge:30,body:"Bạn thân thời trẻ gọi điện sau nhiều năm: cuộc sống của cậu ấy đang sụp đổ.",choices:[
 {t:"Có mặt, không hỏi nhiều",out:"Tình bạn thật không có hạn sử dụng.",fx:{social:12,happy:8,money:-1500}},
 {t:"Giúp tiền nhưng giữ khoảng cách",out:"Đủ tốt, không đủ gần.",fx:{money:-2000,social:4}},
 {t:"Bận quá",out:"Bạn sẽ nghĩ về cuộc gọi này lâu hơn bạn tưởng.",fx:{happy:-7}}]}),
S({id:"l19",cat:"Tiền bạc",title:"Thừa kế bất ngờ",rating:"safe",minAge:30,body:"Một người họ hàng xa để lại cho bạn một khoản tiền đáng kể.",choices:[
 {t:"Đầu tư dài hạn",out:"Tiền đẻ tiền trong im lặng.",fx:{money:42000,smart:4}},
 {t:"Nâng cấp cuộc sống ngay",out:"Một năm huy hoàng.",fx:{money:18000,happy:12,looks:5}},
 {t:"Chia sẻ với gia đình và làm từ thiện",out:"Giàu theo cách khác.",fx:{money:22000,happy:12,social:10,fame:6}}]}),
S({id:"l20",cat:"Sự nghiệp",title:"Cơ hội nước ngoài",rating:"safe",minAge:22,body:"Một offer ở nước ngoài: lương gấp ba, xa mọi người bạn thương.",choices:[
 {t:"Đi, thế giới rộng lớn",out:"Cô đơn năm đầu, trưởng thành cả đời.",fx:{money:16000,smart:8,stress:12,social:-6},flag:"expat"},
 {t:"Ở lại, xây dựng ở quê nhà",out:"Rễ sâu cũng là một loại giàu có.",fx:{happy:8,social:8}},
 {t:"Đàm phán làm remote từ nhà",out:"Lương nước ngoài, cơm mẹ nấu. Thắng cả hai.",fx:{money:11000,happy:10,smart:5}}]}),
];

export const SKINS = ["#f3d3b3","#eec39e","#e0ac82","#c98d64","#a96b45","#7d4f30","#5a3822"];
export const HAIR_COLORS = ["#17130f","#2c1d12","#4a2e18","#7a4a22","#b07a3f","#d9b878","#8a8d92","#5b2a3a"];
export const OUTFITS = [
  { id:"suit", name:"Vest may đo", color:"#2e3850", accent:"#e8e2d4" },
  { id:"smart", name:"Smart casual", color:"#3d4a42", accent:"#d8c9a8" },
  { id:"street", name:"Street / hoodie", color:"#7a3b2e", accent:"#232323" },
  { id:"creative", name:"Sáng tạo", color:"#5b4470", accent:"#e8a33d" },
  { id:"minimal", name:"Tối giản đen", color:"#2a2a31", accent:"#3ec6b8" },
  { id:"summer", name:"Sơ mi sáng", color:"#cbb99a", accent:"#7a4a22" },
];
export const HAIR_STYLES = [
  { id:"short", name:"Ngắn gọn" }, { id:"swept", name:"Vuốt ngược" },
  { id:"long", name:"Dài" }, { id:"bun", name:"Búi" }, { id:"buzz", name:"Cắt sát" },
];
