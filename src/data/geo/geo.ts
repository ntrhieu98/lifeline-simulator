// Hệ thống địa lý toàn cầu.
// Quốc gia: mledoze/countries + GeoNames countryInfo + World Bank (GDP PPP/người)
// + tỉ giá exchangerate-api, chốt 2026-12-21 (geoCountries.ts).
// Thành phố: GeoNames cities500 (CC BY 4.0) — mọi nơi ≥500 dân hoặc trung tâm
// hành chính, nạp lười từ assets/cities.geo khi mở Bản đồ / tìm thành phố.
// Chỉ số game suy ra minh bạch từ GDP PPP, dân số thành phố, vĩ độ và khu vực;
// 44 thành phố curated cũ (cities.ts) giữ nguyên làm override chi tiết.
import { COUNTRIES as CURATED, type Country } from "@/data/content";
import { GEO_COUNTRIES, type GeoCountryRaw } from "./geoCountries";
import citiesUrl from "@/assets/cities.geo";

export const GEO_STATS = { countries: 250, cities: 237873, cityCountries: 246 };

export const CONTINENTS: [string, string][] = [
  ["Asia", "Châu Á"], ["Europe", "Châu Âu"], ["Africa", "Châu Phi"],
  ["Americas", "Châu Mỹ"], ["Oceania", "Châu Đại Dương"], ["Antarctic", "Nam Cực"],
];
export const continentVi = (c?: string) => CONTINENTS.find(x => x[0] === c)?.[1] ?? c ?? "";

/* ---------- tên gọi theo ngôn ngữ (pool nguyên bản, không phải dữ liệu người thật) ---------- */
type Pool = { m: string[]; f: string[]; s: string[] };
const P = (m: string, f: string, s: string): Pool => ({ m: m.split(","), f: f.split(","), s: s.split(",") });
const POOLS: Record<string, Pool> = {
  eng: P("James,Liam,Noah,Ethan,Lucas,Mason,Oliver,Leo", "Emma,Olivia,Ava,Sophia,Mia,Harper,Isla,Ella", "Smith,Johnson,Brown,Williams,Jones,Miller,Davis,Wilson"),
  spa: P("Santiago,Mateo,Diego,Andrés,Javier,Carlos,Luis,Fernando", "Valentina,Sofía,Isabella,Camila,Lucía,Mariana,Daniela,Carmen", "García,Rodríguez,González,Fernández,López,Martínez,Sánchez,Pérez"),
  por: P("Miguel,Arthur,Gael,Theo,Davi,Rafael,Lucas,Pedro", "Helena,Alice,Laura,Maria,Manuela,Júlia,Beatriz,Larissa", "Silva,Santos,Oliveira,Souza,Pereira,Costa,Almeida,Ferreira"),
  fra: P("Louis,Hugo,Gabriel,Raphaël,Arthur,Jules,Maël,Noah", "Jade,Louise,Emma,Ambre,Alba,Rose,Chloé,Léa", "Martin,Bernard,Dubois,Moreau,Laurent,Simon,Michel,Leroy"),
  deu: P("Finn,Paul,Leon,Lukas,Ben,Jonas,Elias,Noah", "Mia,Emma,Hannah,Sophia,Lina,Mila,Ella,Lea", "Müller,Schmidt,Schneider,Fischer,Weber,Meyer,Wagner,Becker"),
  ita: P("Leonardo,Francesco,Lorenzo,Alessandro,Mattia,Gabriele,Tommaso,Riccardo", "Sofia,Giulia,Aurora,Ginevra,Emma,Beatrice,Chiara,Martina", "Rossi,Russo,Ferrari,Greco,Marino,Moretti,Conti,Bruno"),
  nld: P("Daan,Sem,Lucas,Finn,Milan,Levi,Jesse,Thijs", "Emma,Tess,Sophie,Julia,Lotte,Eva,Anna,Noor", "de Jong,Jansen,de Vries,van den Berg,van Dijk,Bakker,Visser,Smit"),
  rus: P("Alexander,Dmitry,Maxim,Sergey,Andrey,Alexey,Artem,Ivan", "Anastasia,Maria,Anna,Elena,Natalia,Olga,Daria,Sofia", "Ivanov,Smirnov,Kuznetsov,Popov,Vasiliev,Petrov,Sokolov,Mikhailov"),
  ukr: P("Oleksandr,Dmytro,Maksym,Andriy,Serhiy,Volodymyr,Artem,Ivan", "Anastasia,Maria,Anna,Olena,Natalia,Olha,Daria,Sofia", "Melnyk,Shevchenko,Boyko,Kovalenko,Bondarenko,Tkachenko,Kovalchuk,Kravchenko"),
  pol: P("Jan,Antoni,Jakub,Aleksander,Franciszek,Szymon,Mateusz,Michał", "Zofia,Zuzanna,Hanna,Maja,Laura,Julia,Oliwia,Alicja", "Nowak,Kowalski,Wiśniewski,Wójcik,Kowalczyk,Lewandowski,Zielińska,Szymański"),
  ces: P("Jakub,Jan,Tomáš,Adam,Lukáš,Martin,David,Filip", "Eliška,Anna,Adéla,Tereza,Sofie,Ema,Natálie,Viktorie", "Novák,Svoboda,Novotný,Dvořák,Černý,Procházka,Kučera,Veselý"),
  ara: P("Mohammed,Ahmed,Omar,Youssef,Khalid,Ali,Hassan,Ibrahim", "Fatima,Maryam,Nour,Layla,Yasmin,Salma,Hana,Dina", "Al-Rashid,Hassan,Ibrahim,Khalil,Aziz,Mansour,Haddad,Nasser"),
  fas: P("Ali,Mohammad,Reza,Amir,Hossein,Mehdi,Sina,Arash", "Fatemeh,Zahra,Maryam,Sara,Niloofar,Parisa,Shirin,Anahita", "Mohammadi,Hosseini,Ahmadi,Rezaei,Karimi,Mousavi,Jafari,Sadeghi"),
  tur: P("Mehmet,Mustafa,Ahmed,Emre,Burak,Can,Deniz,Kerem", "Zeynep,Elif,Defne,Asel,Merve,Selin,Ece,Deniz", "Yılmaz,Kaya,Demir,Şahin,Çelik,Arslan,Doğan,Kılıç"),
  heb: P("Noam,David,Itay,Eitan,Omer,Yonatan,Uri,Adam", "Tamar,Noa,Maya,Yael,Shira,Tal,Avigail,Hila", "Cohen,Levi,Mizrahi,Peretz,Biton,Dahan,Avraham,Friedman"),
  hin: P("Arjun,Rohan,Vikram,Aditya,Karan,Nikhil,Rahul,Amit", "Priya,Ananya,Kavya,Ishita,Meera,Divya,Neha,Pooja", "Sharma,Patel,Reddy,Iyer,Khan,Singh,Verma,Gupta"),
  urd: P("Muhammad,Ali,Ahmed,Hassan,Hussain,Bilal,Usman,Hamza", "Fatima,Ayesha,Maryam,Zainab,Hira,Noor,Mahnoor,Amna", "Khan,Ahmed,Ali,Malik,Sheikh,Iqbal,Hussain,Chaudhry"),
  ben: P("Arif,Rahim,Tanvir,Shakib,Rakib,Fahim,Nusrat,Imran", "Fatema,Ayesha,Nusrat,Tamanna,Sharmin,Rumana,Sadia,Farzana", "Rahman,Islam,Ahmed,Khan,Chowdhury,Sarkar,Das,Begum"),
  zho: P("Wei,Lei,Tao,Chao,Hao,Kai,Bo,Jian", "Xiaoyu,Jing,Na,Min,Ying,Xue,Lan,Hui", "Wang,Li,Zhang,Liu,Chen,Yang,Huang,Zhou"),
  jpn: P("Haruto,Ren,Sota,Yuto,Kaito,Daichi,Sho,Ken", "Yui,Aoi,Hina,Sakura,Mei,Rin,Akari,Mio", "Sato,Suzuki,Takahashi,Tanaka,Watanabe,Yamamoto,Nakamura,Kobayashi"),
  kor: P("Min-jun,Seo-jun,Ji-ho,Hyun-woo,Tae-yang,Jun-ho,Dong-hyun", "Seo-yeon,Ji-woo,Ha-eun,Yuna,Min-seo,Soo-a,Chae-won", "Kim,Lee,Park,Choi,Jung,Kang,Cho,Yoon"),
  vie: P("Minh,Hiếu,Khang,Tuấn,Đạt,Phúc,Long,Sơn", "Linh,Thảo,Ngọc,Mai,Hân,Vy,Trang,Quỳnh", "Nguyễn,Trần,Lê,Phạm,Hoàng,Vũ,Đặng,Bùi"),
  tha: P("Somchai,Arthit,Krit,Niran,Preecha,Thanon,Anan,Chai", "Nattaya,Ploy,Siriporn,Araya,Kanya,Malee,Supaporn,Chanya", "Srisai,Chaiyarat,Wongsa,Thongchai,Saelim,Boonmee,Chankaew,Phromma"),
  ind: P("Budi,Agus,Rizky,Dimas,Fajar,Andi,Rian,Yoga", "Sari,Dewi,Ayu,Putri,Rina,Wulan,Intan,Lestari", "Santoso,Wijaya,Pratama,Saputra,Nugroho,Hidayat,Ramadhan,Setiawan"),
  msa: P("Ahmad,Muhammad,Azman,Hafiz,Faizal,Amir,Danish,Irfan", "Nurul,Aisyah,Siti,Amira,Putri,Alia,Farah,Hana", "Abdullah,Ahmad,Ismail,Rahman,Ibrahim,Osman,Hassan,Yusof"),
  fil: P("Juan,Jose,Mark,John,Christian,Paolo,Carlo,Renzo", "Maria,Ana,Angel,Bea,Camille,Jasmine,Katrina,Bianca", "Dela Cruz,Garcia,Reyes,Ramos,Mendoza,Santos,Flores,Gonzales"),
  swa: P("Juma,Baraka,Emmanuel,Joseph,David,John,Peter,Daniel", "Amina,Neema,Zawadi,Grace,Mary,Anna,Rehema,Halima", "Mwangi,Njoroge,Kamau,Otieno,Mohamed,Juma,Kimani,Wanjiru"),
  amh: P("Abebe,Kebede,Tesfaye,Girma,Alemayehu,Dawit,Yonas,Samuel", "Tigist,Meron,Hanna,Selam,Bethlehem,Rahel,Sara,Martha", "Tesfaye,Bekele,Alemu,Girma,Haile,Worku,Tadesse,Negash"),
  yor: P("Adeola,Temiloluwa,Oluwaseun,Adebayo,Tunde,Segun,Femi,Bola", "Adaeze,Chiamaka,Funmilayo,Adebisi,Tolulope,Yetunde,Bisi,Sade", "Adebayo,Okafor,Okeke,Eze,Adeyemi,Ogundele,Balogun,Oyebanji"),
  hau: P("Ibrahim,Musa,Abdullahi,Sani,Aliyu,Yusuf,Usman,Bello", "Fatima,Aisha,Maryam,Zainab,Hauwa,Halima,Asmau,Rabi", "Abubakar,Bello,Sani,Ibrahim,Musa,Abdullah,Yusuf,Aliyu"),
  som: P("Mohamed,Ahmed,Ali,Hassan,Ibrahim,Abdullahi,Yusuf,Omar", "Fatima,Amina,Maryam,Hodan,Sahra,Idil,Fadumo,Khadija", "Mohamed,Ali,Hassan,Ibrahim,Ahmed,Osman,Abdullahi,Ismail"),
  ell: P("Giorgos,Dimitris,Ioannis,Konstantinos,Nikos,Panagiotis,Vasilis,Christos", "Maria,Eleni,Katerina,Vasiliki,Sofia,Georgia,Dimitra,Anna", "Papadopoulos,Papadakis,Georgiou,Dimitriou,Ioannou,Christodoulou,Pappas,Nikolaou"),
  ron: P("Andrei,Alexandru,Stefan,Mihai,Ioan,David,Luca,Matei", "Maria,Elena,Ioana,Andreea,Alexandra,Ana,Antonia,Sofia", "Popa,Popescu,Ionescu,Dumitrescu,Stan,Stoica,Gheorghe,Marin"),
  hun: P("Bence,Máté,Levente,Dominik,Noel,Ádám,Botond,Zalán", "Hanna,Zoé,Anna,Léna,Emma,Boglárka,Lili,Luca", "Nagy,Kovács,Tóth,Szabó,Horváth,Varga,Kiss,Molnár"),
  swe: P("William,Liam,Noah,Lucas,Elias,Hugo,Oliver,Matteo", "Alice,Maja,Elsa,Astrid,Selma,Vera,Alma,Ella", "Andersson,Johansson,Karlsson,Nilsson,Eriksson,Larsson,Olsson,Persson"),
  nor: P("Jakob,Emil,Noah,Oliver,Filip,Liam,William,Lucas", "Emma,Nora,Ella,Maja,Sofie,Olivia,Emilie,Leah", "Hansen,Johansen,Olsen,Larsen,Andersen,Pedersen,Nilsen,Kristiansen"),
  dan: P("William,Noah,Oliver,Lucas,Emil,Oscar,Valdemar,Malthe", "Alma,Ida,Clara,Ella,Freja,Emma,Agnes,Karla", "Nielsen,Jensen,Hansen,Pedersen,Andersen,Christensen,Larsen,Sørensen"),
  fin: P("Eino,Väinö,Oliver,Leo,Elias,Onni,Leevi,Toivo", "Aino,Helmi,Olivia,Sofia,Aada,Isla,Emilia,Ella", "Korhonen,Virtanen,Mäkinen,Nieminen,Mäkelä,Hämäläinen,Laine,Järvinen"),
  isl: P("Jón,Sigurður,Guðmundur,Gunnar,Ólafur,Einar,Björn,Aron", "Guðrún,Anna,Sigríður,Kristín,Margrét,Helga,Sigrún,Ingibjörg", "Jónsson,Sigurðsson,Guðmundsson,Gunnarsson,Ólafsson,Magnússon,Björnsson,Árnason"),
  hrv: P("Luka,Ivan,Marko,Ante,Josip,Stjepan,Tomislav,Filip", "Mia,Ana,Lucija,Petra,Iva,Marija,Sara,Lana", "Horvat,Kovačević,Babić,Marić,Jurić,Novak,Kovačić,Vuković"),
  srp: P("Nikola,Marko,Stefan,Aleksandar,Dušan,Miloš,Nemanja,Vuk", "Milica,Jelena,Ana,Marija,Jovana,Teodora,Sara,Sofija", "Jovanović,Petrović,Nikolić,Marković,Đorđević,Stojanović,Ilić,Pavlović"),
  bul: P("Georgi,Ivan,Dimitar,Nikolay,Petar,Hristo,Alexander,Stefan", "Maria,Elena,Ivana,Viktoria,Gabriela,Sofia,Nikola,Simona", "Ivanov,Georgiev,Dimitrov,Petrov,Nikolov,Hristov,Stoyanov,Todorov"),
  kat: P("Giorgi,Davit,Nika,Levan,Zurab,Irakli,Tornike,Luka", "Mariam,Nino,Ana,Tamar,Elene,Natia,Salome,Ketevan", "Beridze,Kapanadze,Gelashvili,Maisuradze,Giorbelidze,Tsiklauri,Khutsishvili,Javakhishvili"),
  hye: P("Aram,David,Tigran,Hayk,Narek,Gor,Vardan,Armen", "Ani,Mane,Mariam,Lilit,Nare,Elina,Sona,Milena", "Sargsyan,Grigoryan,Harutyunyan,Hovhannisyan,Petrosyan,Vardanyan,Mkrtchyan,Avetisyan"),
  aze: P("Ali,Murad,Rashad,Elvin,Tural,Orkhan,Farid,Kamran", "Aysel,Nigar,Leyla,Gunel,Sevinc,Arzu,Zahra,Maryam", "Aliyev,Mammadov,Huseynov,Ismayilov,Abdullayev,Guliyev,Ahmadov,Rzayev"),
  kaz: P("Arman,Nursultan,Timur,Daniyar,Yerlan,Almas,Bauyrzhan,Serik", "Aigerim,Madina,Dinara,Aruzhan,Zhanar,Assel,Kamila,Ainur", "Akhmetov,Omarov,Aliyev,Ibrayev,Ismailov,Sultanov,Abdullayev,Serikov"),
  mon: P("Batbayar,Ganbold,Enkhbold,Tumur,Altangerel,Bold,Erdene,Sukh", "Naran,Oyuna,Solongo,Anu,Enkhjin,Khulan,Nomun,Tsetseg", "Batbayar,Dorj,Ganbold,Enkhbold,Tumur,Bold,Erdene,Altangerel"),
  nep: P("Aarav,Bibek,Sagar,Prakash,Ramesh,Deepak,Sujan,Anish", "Aarati,Sita,Pooja,Anisha,Kabita,Sunita,Prerana,Rojina", "Sharma,Adhikari,Karki,Thapa,Shrestha,Tamang,Gurung,Rai"),
  sin: P("Kasun,Nimal,Saman,Chamara,Tharindu,Dasun,Ruwan,Prasad", "Nimalka,Sanduni,Tharushi,Hiruni,Kavindi,Chathurika,Dilini,Shashini", "Perera,Silva,Fernando,Bandara,Kumara,Dissanayake,Rathnayake,Wickramasinghe"),
  khm: P("Sokha,Dara,Vichea,Rithy,Piseth,Chenda,Sambath,Vannak", "Sreypich,Channary,Maly,Sophea,Kunthea,Rachana,Sreymom,Bopha", "Chan,Sok,Keo,Chea,Meas,Long,Seng,Nov"),
  lao: P("Somchai,Anousone,Khamla,Bounmy,Viengxay,Phouthone,Sonexay,Aloun", "Noy,Keo,Phimpha,Souksavanh,Manivanh,Thipphavanh,Vilayvanh,Chanthala", "Phommasone,Inthavong,Sisavath,Keomany,Vongphachanh,Sengchanh,Phanthavong,Inthasone"),
  mya: P("Aung,Min,Thant,Zaw,Kaung,Phyo,Htet,Swam", "May,Thiri,Su,Ei,Chaw,Hnin,Nway,Thazin", "Aung,Win,Htun,Zaw,Min,Myint,Soe,Thant"),
  pus: P("Ahmad,Mohammad,Abdul,Rahim,Farid,Nasir,Haroon,Zubair", "Fatima,Maryam,Zahra,Laila,Farishta,Shabnam,Nazifa,Palwasha", "Ahmadi,Mohammadi,Rahimi,Karimi,Nazari,Safi,Hakimi,Azizi"),
  kur: P("Azad,Rebwar,Shwan,Hawre,Diyar,Aram,Karwan,Zana", "Avin,Dilan,Shilan,Rojin,Helen,Nian,Sara,Lana", "Ahmed,Mohammed,Ali,Hassan,Karim,Salih,Omar,Abdullah"),
  mlg: P("Jean,Rakoto,Tojo,Andry,Mamy,Nirina,Fanja,Hery", "Voary,Naina,Hasina,Miora,Toky,Faniry,Lalao,Onja", "Rakoto,Rabe,Randrianarisoa,Rakotomalala,Rasolofo,Randrianaivo,Rakotonirina,Razafindrakoto"),
};
const LANG_ALIAS: Record<string, string> = {
  zho: "zho", cmn: "zho", yue: "zho", ind: "ind", zsm: "msa", may: "msa", per: "fas", prs: "fas", tgk: "fas",
  urd: "urd", pan: "hin", guj: "hin", mar: "hin", tam: "hin", tel: "hin", kan: "hin", mal: "hin", ori: "hin", asm: "ben",
  aym: "spa", que: "spa", grn: "spa", cat: "spa", eus: "spa", glg: "por", tet: "por", kin: "swa", run: "swa", lug: "swa",
  nya: "swa", bem: "swa", sna: "swa", zul: "swa", xho: "swa", sot: "swa", tsn: "swa", lin: "fra", kon: "fra", wol: "fra",
  bam: "fra", ewe: "eng", aka: "eng", ibo: "yor", tir: "amh", orm: "amh", aar: "som", afr: "nld", slk: "ces", slv: "hrv",
  bos: "hrv", cnr: "srp", mkd: "bul", lav: "rus", lit: "rus", est: "fin", bel: "rus", sqi: "ita", mlt: "ita", gle: "eng",
  cym: "eng", uzb: "kaz", kir: "kaz", tuk: "kaz", tat: "kaz", div: "sin", dzo: "nep", smo: "eng", ton: "eng", fij: "eng",
  tah: "fra", bis: "eng", hat: "fra", pap: "nld", crs: "fra", mri: "eng", cha: "eng", gil: "eng", nau: "eng", tuv: "eng",
};
function poolFor(r: GeoCountryRaw): Pool {
  for (const l of r.langCodes) { const p = POOLS[LANG_ALIAS[l] ?? l]; if (p) return p; }
  return r.continent === "Africa" ? POOLS.swa! : r.continent === "Americas" ? POOLS.spa! : POOLS.eng!;
}

const SKIES: [string, string, string][] = [
  ["#2b2a55", "#c65d3b", "#f2b15c"], ["#1e2a52", "#7a4a7e", "#f0a6a0"], ["#173a52", "#c06a4a", "#f7c873"],
  ["#3a2450", "#c25e35", "#f7c65c"], ["#26304d", "#6e5a7a", "#d9a06b"], ["#1d3a4d", "#2e7d6b", "#f7be5e"],
  ["#33255c", "#b84a6e", "#f6c177"], ["#14263f", "#3d6e8f", "#e8c98a"],
];
const REGION_VI: Record<string, string> = {
  "South-Eastern Asia": "Đông Nam Á", "Eastern Asia": "Đông Á", "Southern Asia": "Nam Á", "Western Asia": "Tây Á",
  "Central Asia": "Trung Á", "Northern Europe": "Bắc Âu", "Western Europe": "Tây Âu", "Southern Europe": "Nam Âu",
  "Eastern Europe": "Đông Âu", "Central Europe": "Trung Âu", "Northern Africa": "Bắc Phi", "Western Africa": "Tây Phi",
  "Eastern Africa": "Đông Phi", "Middle Africa": "Trung Phi", "Southern Africa": "Nam Phi", "North America": "Bắc Mỹ",
  "Central America": "Trung Mỹ", "South America": "Nam Mỹ", "Caribbean": "Caribe", "Australia and New Zealand": "Úc & New Zealand",
  "Melanesia": "Melanesia", "Micronesia": "Micronesia", "Polynesia": "Polynesia",
};
const clampN = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

function toCountry(r: GeoCountryRaw): Country {
  const curated = CURATED.find(c => c.code === r.code);
  const gdp = r.gdp || 12000;
  const cost = Math.round(clampN(Math.sqrt(gdp / 70000) * 1.18, 0.2, 1.7) * 100) / 100;
  const opportunity = Math.round(clampN(0.42 + Math.log10(Math.max(gdp, 800) / 800) * 0.3, 0.4, 1) * 100) / 100;
  const pool = poolFor(r);
  const region = REGION_VI[r.region] ?? r.region;
  const base: Country = {
    code: r.code, name: r.name, flag: r.flag || r.code,
    cities: r.cities.length ? r.cities : [r.capital || r.name],
    currency: r.sym, rate: r.rate || 1, cost, opportunity,
    culture: `${r.name} ở ${region || continentVi(r.continent)}${r.capital ? `, thủ đô ${r.capital}` : ""}. ${r.langs.length ? `Ngôn ngữ chính: ${r.langs.slice(0, 3).join(", ")}.` : ""} Nhịp sống và cơ hội thay đổi mạnh giữa đô thị lớn và thị trấn nhỏ.`,
    family: gdp > 45000 ? "Độc lập cá nhân được coi trọng; nhà ở và chi phí nuôi con là áp lực lớn."
      : gdp > 18000 ? "Gia đình vẫn là chỗ dựa quan trọng, thế hệ trẻ đô thị ngày càng tự lập."
      : "Gia đình mở rộng gắn kết, họ hàng giúp nhau qua mọi biến cố.",
    dating: gdp > 45000 ? "Dating app phổ biến, ranh giới cá nhân rõ ràng."
      : gdp > 18000 ? "App và giới thiệu qua bạn bè song song; ra mắt gia đình vẫn quan trọng."
      : "Quen nhau qua cộng đồng, họ hàng và lễ hội địa phương là chính.",
    male: pool.m, female: pool.f, surnames: pool.s,
    sky: SKIES[(r.code.charCodeAt(0) + r.code.charCodeAt(1)) % SKIES.length]!,
    landmark: r.capital ? `đường chân trời ${r.capital}` : "phong cảnh quê nhà",
  };
  return {
    ...base, ...(curated ? { ...curated, flag: r.flag || curated.flag, cities: curated.cities } : {}),
    iso3: r.iso3, intl: r.intl, capital: r.capital, continent: r.continent, region,
    population: r.pop, area: r.area, currencyCode: r.cur, languages: r.langs,
    timezone: r.tz, calling: r.calling, lat: r.lat, lon: r.lon, borders: r.borders,
    independent: r.indep, gdp: r.gdp, cityCount: r.cityCount,
  };
}
export const ALL_COUNTRIES: Country[] = GEO_COUNTRIES.map(toCountry)
  .sort((a, b) => (a.code === "VN" ? -1 : b.code === "VN" ? 1 : a.name.localeCompare(b.name, "vi")));
export const geoCountry = (code: string) => ALL_COUNTRIES.find(c => c.code === code) ?? ALL_COUNTRIES[0]!;

export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/đ/g, "d").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

export function searchCountries(q: string, continent = ""): Country[] {
  const n = norm(q);
  return ALL_COUNTRIES.filter(c =>
    (!continent || c.continent === continent) &&
    (!n || norm(`${c.name} ${c.intl} ${c.code} ${c.iso3} ${c.capital}`).includes(n)));
}

/* ---------- thành phố GeoNames, nạp lười một lần ---------- */
export interface GeoCity {
  id: number; name: string; lat: number; lon: number; country: string;
  admin: string; pop: number; feat: string; tz: string; alias: string; search: string;
}
export interface GeoDb { all: GeoCity[]; byId: Map<number, GeoCity>; byCountry: Map<string, GeoCity[]> }
let dbPromise: Promise<GeoDb> | null = null;
export function loadGeo(): Promise<GeoDb> {
  dbPromise ??= (async () => {
    const text = await (await fetch(citiesUrl)).text();
    const lines = text.split("\n");
    let tzs: string[] = [];
    const admin = new Map<string, string>();
    const all: GeoCity[] = [];
    for (const line of lines) {
      if (!line) continue;
      if (line.startsWith("GEO1")) continue;
      if (line.startsWith("TZ\t")) { tzs = line.slice(3).split("|"); continue; }
      if (line.startsWith("A\t")) { const [, k = "", v = ""] = line.split("\t"); admin.set(k, v); continue; }
      const f = line.split("\t");
      const cc = f[4] ?? "";
      const adm = admin.get(`${cc}.${f[5]}`) ?? "";
      const name = f[1] ?? "", alias = f[9] ?? "";
      all.push({
        id: +(f[0] ?? 0), name, lat: +(f[2] ?? 0), lon: +(f[3] ?? 0), country: cc,
        admin: adm, pop: +(f[6] ?? 0), feat: f[7] ?? "PPL", tz: tzs[+(f[8] ?? 0)] ?? "", alias,
        search: norm(`${name} ${alias} ${adm}`),
      });
    }
    const byId = new Map(all.map(c => [c.id, c]));
    const byCountry = new Map<string, GeoCity[]>();
    for (const c of all) { const l = byCountry.get(c.country); if (l) l.push(c); else byCountry.set(c.country, [c]); }
    byCountry.forEach(l => l.sort((a, b) => b.pop - a.pop));
    return { all, byId, byCountry };
  })();
  return dbPromise;
}

export const FEAT_VI: Record<string, string> = {
  PPLC: "Thủ đô", PPLA: "Thủ phủ bang/tỉnh", PPLA2: "Trung tâm hành chính cấp 2",
  PPLA3: "Trung tâm hành chính cấp 3", PPLA4: "Trung tâm hành chính cấp 4", PPLA5: "Trung tâm hành chính cấp 5",
  PPL: "Thành phố / thị trấn", PPLX: "Khu đô thị", PPLG: "Trung tâm chính quyền", PPLR: "Nơi thờ tự",
  PPLS: "Cụm dân cư", PPLF: "Trang trại", PPLH: "Địa danh lịch sử", PPLQ: "Nơi bỏ hoang", PPLW: "Nơi đã phá hủy", PPLCH: "Thủ phủ lịch sử",
};

export function searchCities(db: GeoDb, q: string, opts?: { country?: string; continent?: string; minPop?: number; limit?: number }): GeoCity[] {
  const n = norm(q);
  const limit = opts?.limit ?? 60;
  let pool = opts?.country ? (db.byCountry.get(opts.country) ?? []) : db.all;
  if (opts?.continent) {
    const codes = new Set(ALL_COUNTRIES.filter(c => c.continent === opts.continent).map(c => c.code));
    pool = pool.filter(c => codes.has(c.country));
  }
  if (opts?.minPop) pool = pool.filter(c => c.pop >= opts.minPop!);
  if (!n) return [...pool].sort((a, b) => b.pop - a.pop).slice(0, limit);
  const starts: GeoCity[] = [], contains: GeoCity[] = [];
  for (const c of pool) {
    if (c.search.startsWith(n) || norm(c.name).startsWith(n)) starts.push(c);
    else if (c.search.includes(n)) contains.push(c);
    if (starts.length > 4000) break;
  }
  const byPop = (a: GeoCity, b: GeoCity) => (b.feat === "PPLC" ? 1 : 0) - (a.feat === "PPLC" ? 1 : 0) || b.pop - a.pop;
  return [...starts.sort(byPop), ...contains.sort(byPop)].slice(0, limit);
}
