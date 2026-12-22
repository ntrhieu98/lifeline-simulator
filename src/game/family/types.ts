// Hệ gia phả: đồ thị quan hệ thật (cha mẹ–con, bạn đời, con nuôi/riêng),
// di truyền ngoại hình, cách gọi tiếng Việt nội/ngoại, gia phả sống theo năm,
// import/export GEDCOM 5.5.1 / 7. Gia phả import chỉ nằm trong save của người chơi;
// không lấy dữ liệu gia đình thật từ dịch vụ bên ngoài.
import type { Appearance } from "@/game/appearance";

export interface Person {
  id: string; name: string; female: boolean;
  birthYear: number; deathYear?: number | null;
  country: string; city: string; birthPlace?: string;
  job: string; traits: string[]; health: number; closeness: number;
  appearance: Appearance;
  parents: (string | null)[];              // [cha, mẹ]
  spouses: { id: string; from: number; to?: number | null }[];
  adopted?: boolean; notes?: string; events: string[];
  talent?: string; risk?: string;
  heritage?: { code: string; pct: number }[];   // nguồn gốc huyết thống, tổng 100
  citizenship?: string[];                       // quốc tịch (có thể hai), tách khỏi nơi sinh/nơi ở
  languages?: string[];
  gene?: { seed: number; skin: string; hair: string; iris: string; heightCm: number; faceMix: string; traits: string[] };
  nickname?: string;
}
export interface FamilyTree { people: Person[]; selfId: string }
