import { progress } from "./legacyAlbum";
import { LEVELS } from "@/data/content";
import { careerOf, countryOf } from "./lookup";
import { moneyFmt } from "./money";
import type { Game } from "./types";

export function legacyText(g: Game) {
  const c = countryOf(g.country);
  const m = g.rels.find(r => r.stage >= 5 && !r.ex);
  const aim = g.challenge && progress(g, g.challenge);
  const parts = [
    aim ? `${aim.name} · ${aim.done ? "Đã hoàn thành" : "Còn dang dở"} (${aim.value}/${aim.total}).` : "",
    g.album?.length ? `Bạn giữ lại ${g.album.filter(p => p.shared).length} kỷ niệm cho gia đình.` : "",
    `${g.name} sống ${g.age} năm, từ ${g.city}, ${c.name}.`,
    g.career ? `Sự nghiệp cuối: ${careerOf(g.career.id)?.name} — ${LEVELS[g.career.level]}.` : "Không gắn đời mình với một chức danh nào.",
    `Tài sản để lại ${moneyFmt(g.money, c)}${g.assets.length ? ` cùng ${g.assets.join(", ").toLowerCase()}` : ""}.`,
    m ? `Bên cạnh ${m.name} đến cuối.` : g.rels.length ? `${g.rels.length} mối tình đi qua đời.` : "Một đời tự do, không ràng buộc.",
    g.children ? `${g.children} người con tiếp tục câu chuyện.` : "",
    g.stats.fame > 60 ? "Tên tuổi còn được nhắc đến nhiều năm sau." : g.stats.happy > 65 ? "Người ta nhớ đến bạn như một người hạnh phúc." : "Một cuộc đời thật, với đủ vết xước của nó.",
  ];
  return parts.filter(Boolean).join(" ");
}
