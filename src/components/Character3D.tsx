// 3D TẮT CỨNG chờ phát triển (user chốt 22/12/2026): mọi chỗ từng render
// Character3D giờ là avatar 2D painted trên ảnh bối cảnh AI hạng A theo
// scene — 0 request GLB/Three.js cho nhân vật. Giữ nguyên API cũ.
import type { Appearance } from "@/game/appearance";
import { Avatar2D } from "./Avatar2D";
import { SCENE } from "@/art/bg";
import c_airplane_cabin from "@/assets/ctx/airplane-cabin.webp";
import c_airport from "@/assets/ctx/airport.webp";
import c_apartment_living from "@/assets/ctx/apartment-living.webp";
import c_bank from "@/assets/ctx/bank.webp";
import c_beach_family from "@/assets/ctx/beach-family.webp";
import c_bedroom from "@/assets/ctx/bedroom.webp";
import c_birthday_family from "@/assets/ctx/birthday-family.webp";
import c_cafe from "@/assets/ctx/cafe.webp";
import c_casino from "@/assets/ctx/casino.webp";
import c_city_night from "@/assets/ctx/city-night.webp";
import c_courtroom from "@/assets/ctx/courtroom.webp";
import c_doctor_consult from "@/assets/ctx/doctor-consult.webp";
import c_factory from "@/assets/ctx/factory.webp";
import c_family_dinner from "@/assets/ctx/family-dinner.webp";
import c_family_house from "@/assets/ctx/family-house.webp";
import c_farm from "@/assets/ctx/farm.webp";
import c_garage_vehicles from "@/assets/ctx/garage-vehicles.webp";
import c_graduation from "@/assets/ctx/graduation.webp";
import c_gym from "@/assets/ctx/gym.webp";
import c_high_school from "@/assets/ctx/high-school.webp";
import c_home_office from "@/assets/ctx/home-office.webp";
import c_hospital_reception from "@/assets/ctx/hospital-reception.webp";
import c_jewelry_rings from "@/assets/ctx/jewelry-rings.webp";
import c_kitchen_dining from "@/assets/ctx/kitchen-dining.webp";
import c_museum_library from "@/assets/ctx/museum-library.webp";
import c_newborn_nursery from "@/assets/ctx/newborn-nursery.webp";
import c_nightclub from "@/assets/ctx/nightclub.webp";
import c_office_meeting from "@/assets/ctx/office-meeting.webp";
import c_park_picnic from "@/assets/ctx/park-picnic.webp";
import c_penthouse from "@/assets/ctx/penthouse.webp";
import c_pets_home from "@/assets/ctx/pets-home.webp";
import c_pharmacy from "@/assets/ctx/pharmacy.webp";
import c_police_station from "@/assets/ctx/police-station.webp";
import c_primary_school from "@/assets/ctx/primary-school.webp";
import c_restaurant_date from "@/assets/ctx/restaurant-date.webp";
import c_shopping_mall from "@/assets/ctx/shopping-mall.webp";
import c_spa_salon from "@/assets/ctx/spa-salon.webp";
import c_startup_night from "@/assets/ctx/startup-night.webp";
import c_supermarket from "@/assets/ctx/supermarket.webp";
import c_tech_products from "@/assets/ctx/tech-products.webp";
import c_train_station from "@/assets/ctx/train-station.webp";
import c_university_library from "@/assets/ctx/university-library.webp";
import c_villa_pool from "@/assets/ctx/villa-pool.webp";
import c_wardrobe_fashion from "@/assets/ctx/wardrobe-fashion.webp";
import c_wedding_ceremony from "@/assets/ctx/wedding-ceremony.webp";
import c_wedding_night from "@/assets/ctx/wedding-night.webp";
import c_wedding_reception from "@/assets/ctx/wedding-reception.webp";
import c_yoga from "@/assets/ctx/yoga.webp";
export type { Appearance };
export const CTX: Record<string,string> = {"airplane-cabin":c_airplane_cabin,"airport":c_airport,"apartment-living":c_apartment_living,"bank":c_bank,"beach-family":c_beach_family,"bedroom":c_bedroom,"birthday-family":c_birthday_family,"cafe":c_cafe,"casino":c_casino,"city-night":c_city_night,"courtroom":c_courtroom,"doctor-consult":c_doctor_consult,"factory":c_factory,"family-dinner":c_family_dinner,"family-house":c_family_house,"farm":c_farm,"garage-vehicles":c_garage_vehicles,"graduation":c_graduation,"gym":c_gym,"high-school":c_high_school,"home-office":c_home_office,"hospital-reception":c_hospital_reception,"jewelry-rings":c_jewelry_rings,"kitchen-dining":c_kitchen_dining,"museum-library":c_museum_library,"newborn-nursery":c_newborn_nursery,"nightclub":c_nightclub,"office-meeting":c_office_meeting,"park-picnic":c_park_picnic,"penthouse":c_penthouse,"pets-home":c_pets_home,"pharmacy":c_pharmacy,"police-station":c_police_station,"primary-school":c_primary_school,"restaurant-date":c_restaurant_date,"shopping-mall":c_shopping_mall,"spa-salon":c_spa_salon,"startup-night":c_startup_night,"supermarket":c_supermarket,"tech-products":c_tech_products,"train-station":c_train_station,"university-library":c_university_library,"villa-pool":c_villa_pool,"wardrobe-fashion":c_wardrobe_fashion,"wedding-ceremony":c_wedding_ceremony,"wedding-night":c_wedding_night,"wedding-reception":c_wedding_reception,"yoga":c_yoga};

export type SceneKind = "home" | "office" | "cafe" | "gym" | "bar" | "school" | "city";
export type CameraView = "body" | "face" | "front" | "three-quarter" | "profile";
const BG: Record<string, string> = { home: "apartment-living", office: "office-meeting", cafe: "cafe", gym: "gym", bar: "nightclub", school: "university-library", city: "city-night" };
/* Nền cảnh theo giờ thật trong ngày: 40 scene desktop (10 cảnh ×
   sáng/chiều/tối/mưa) — nhà/cafe/văn phòng/gym/trường đổi ánh sáng
   theo đồng hồ game thay vì một ảnh cố định mọi lúc. */
const SCENE_BASE: Record<string, string> = { home: "home-living", office: "company", cafe: "cafe", gym: "gym", school: "school" };
export function sceneBg(scene: string, hour?: number, rain?: boolean): string | undefined {
  const base = SCENE_BASE[scene];
  if (!base || hour === undefined) return undefined;
  const v = rain ? "rain" : hour < 6 || hour >= 19 ? "night" : hour >= 15 ? "afternoon" : "day";
  return SCENE[`${base}-${v}`];
}
export function Character3D({ appearance, age, female, seed, height = 380, scene = "home", npc, studio, hour, rain }: {
  appearance: Appearance; age: number; female: boolean; sky?: [string, string, string];
  seed: number; wealth?: number; lowQuality?: boolean; height?: number;
  scene?: SceneKind; pose?: string; closeup?: boolean; studio?: boolean; view?: CameraView;
  npc?: { appearance: Appearance; age: number; female: boolean; seed?: number };
  capture?: boolean; distance?: number; hour?: number; rain?: boolean;
}) {
  const bg = age < 2 ? CTX["newborn-nursery"] : sceneBg(scene, hour, rain) ?? CTX[BG[scene] ?? "apartment-living"];
  return (
    <div className="relative overflow-hidden" style={{ height }} role="img" aria-label={`Nhân vật 2D, ${age} tuổi`}>
      {!studio && <img src={bg} alt="" loading="lazy" className="bg-pan absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 62%" }} />}
      <div className="light-drift pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_72%_18%,rgba(255,214,150,.35),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-black/55 via-black/18 to-transparent" />
      <div className="pointer-events-none absolute bottom-[2.5%] left-1/2 h-5 w-[46%] -translate-x-1/2 rounded-[50%] bg-black/45 blur-md" aria-hidden />
      <div className={`actor-live relative flex h-full items-end justify-center gap-2 ${studio ? "" : "px-[6%] pb-[2%]"}`}>
        <Avatar2D appearance={appearance} age={age} female={female} seed={seed} height={studio ? height : Math.round(height * .94)} fill={studio && !npc} bare={!studio} />
        {npc && <Avatar2D appearance={npc.appearance} age={npc.age} female={npc.female} seed={npc.seed ?? npc.appearance.gene ?? seed + 977} height={Math.round(height * .88)} bare={!studio} />}
      </div>
    </div>
  );
}
