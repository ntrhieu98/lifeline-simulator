import { seekingWork } from "@/game/npcLife";
import { canMessage } from "@/game/npcMemory";
import { diffOf } from "@/game/difficulty";
import { ageFamily } from "@/game/family/aging";
import { personOf } from "@/game/family/kinship";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { storyRng } from "@/game/storyPacing";
import { ri } from "@/game/random";
import { mainRel } from "@/game/relationships";
import { clamp } from "@/game/stats";
import type { Game } from "@/game/types";

/** Tình cảm với bạn đời thay đổi theo năm. */
export function driftPartner(g: Game, notes: string[]): void {
  const m = mainRel(g);
  if (m && m.stage >= 2) {
    m.trust = clamp(m.trust + ri(-4, 4) - Math.round(3 * diffOf(g).relDecay) + 3); m.intimacy = clamp(m.intimacy + ri(-5, 3) - Math.round(4 * diffOf(g).relDecay) + 4);
    m.jealousy = clamp(m.jealousy + ri(-4, 4));
    if (m.trust < 22 && Math.random() < 0.5) {
      m.ex = true;
      notes.push(`${m.name} rời đi — lòng tin đã cạn từ lâu trước khi lời chia tay được nói ra.`);
      g.stats.happy = clamp(g.stats.happy - 12);
    }
  }
}

/** Cập nhật gia phả và nhận thừa kế. */
export function ageFamilyTree(g: Game, notes: string[]): void {
  const c = countryOf(g.country);
  const self = personOf(g.familyTree!, g.familyTree!.selfId);
  if (self) { self.city = g.city; self.country = g.country; self.appearance = g.appearance; if (!g.alive) self.deathYear = g.year; }
  const fam = ageFamily(g.familyTree!, g.year, g.country);
  if (fam.inheritance) {
    if (g.age < 18) { g.bank ??= { savings: 0, debt: 0, credit: 650, insured: false, license: false }; g.bank.savings += fam.inheritance; notes.push(`Thừa kế ${moneyFmt(fam.inheritance, c)} được gửi vào quỹ do người giám hộ quản lý tới khi bạn 18 tuổi.`); }
    else { g.money += fam.inheritance; notes.push(`Thừa kế: +${moneyFmt(fam.inheritance, c)}.`); }
  }
  notes.push(...fam.notes);
}

/** Người quen chủ động nhắn tin. */
export function receiveMessages(g: Game, notes: string[], rnd = storyRng(g, "yearly-messages")): void {
  // NPC chủ động nhắn tin theo ký ức/quan hệ (chống spam: tối đa 2 tin/năm)
  g.social ??= { followers: 0, posts: 0, unread: 0, chats: [] };
  const talkers = g.rels.filter(r => canMessage(g, r))
    .map(r => ({ r, rank: rnd() }))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, rnd() < 0.75 ? 2 : 1);
  const sent = new Set<string>();
  for (const { r } of talkers) {
    const lines = [
      r.lastMemory ? `Tự nhiên nhớ chuyện ${r.lastMemory.toLowerCase()}. Tuần này cậu rảnh không?` : "Lâu rồi không gặp. Cà phê cuối tuần này nhé?",
      `Chỗ mình ở ${r.city} vừa có quán mới, nghĩ ngay tới cậu.`,
      r.goal ? `Mình vừa tiến thêm một bước tới chuyện ${r.goal}. Muốn kể cậu nghe đầu tiên.` : "Hôm nay có chuyện vui, người đầu tiên mình nghĩ tới là cậu.",
      "Đừng biến mất lâu thế chứ. Kể mình nghe năm nay của cậu đi.",
    ];
    const candidates = lines.filter(t => !sent.has(t) && r.chats?.at(-1)?.t !== t);
    const loss = "Mình đang tìm việc. Khi nào rảnh, nghe mình kể một chút nhé?";
    const text = seekingWork(r) && !sent.has(loss) && r.chats?.at(-1)?.t !== loss
      ? loss : candidates[Math.floor(rnd() * candidates.length)];
    if (!text) continue;
    sent.add(text);
    g.social.chats.unshift({ who: r.name, text, year: g.year }); g.social.unread += 1;
    r.chats = [...(r.chats ?? []), { t: text }].slice(-30);
    notes.push(`💬 ${r.name} chủ động nhắn: “${text}” — mở Điện thoại hoặc Danh bạ để trả lời.`);
  }
}
