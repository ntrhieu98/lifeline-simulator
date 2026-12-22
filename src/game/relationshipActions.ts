import { DATING, type Scenario } from "@/data/content";
import { ageBlock } from "./ageRules";
import { dayLabel, gameDay } from "./calendar";
import { log } from "./log";
import { countryOf } from "./lookup";
import { moneyFmt } from "./money";
import { fertility, isDeceasedRel, isEndedRel, mainRel, twinsChance } from "./relationships";
import { ensureExtra } from "./save";
import { applyFx, clamp } from "./stats";
import type { Game } from "./types";
import { addChild } from "@/game/family/aging";
import { NO_ACTIONS_LEFT, spendAction } from "./time";

export type RelationshipActionResult =
  | { kind: "ignored" }
  | { kind: "refused"; notice: string }
  | { kind: "event"; scenario: Scenario; npcId: string }
  | { kind: "done"; notice: string; closeSheet: boolean };

const refuse = (notice: string): RelationshipActionResult => ({ kind: "refused", notice });

/**
 * Runs an action with one NPC on `g`, a clone the caller owns. Age checks cover both people.
 * When the result is "ignored" or "refused", the caller must discard `g`.
 * `onMilestone` is called before an irreversible step, so the caller can save a checkpoint.
 */
export function performRelationshipAction(
  g: Game, id: string, kind: string, rnd: () => number, onMilestone: (g: Game, label: string) => void,
): RelationshipActionResult {
  const c = countryOf(g.country);
  const npc = g.rels.find(r => r.id === id); if (!npc) return { kind: "ignored" };
  if (isDeceasedRel(npc)) return refuse(`${npc.name} đã qua đời — chỉ có thể lưu giữ ký ức.`);
  if (kind === "breakup" && isEndedRel(npc)) return refuse(`Quan hệ với ${npc.name} đã kết thúc trước đó rồi.`);
  if (isEndedRel(npc) && kind !== "chat") return refuse(`Quan hệ với ${npc.name} đã kết thúc — không thể thực hiện hành động này.`);
  // Cooldown theo ngày game: hành động sâu không farm được, UI báo ngày mở lại
  const COOLDOWN: Record<string, number> = { coffee: 1, date: 2, gift: 7, giftItem: 7, trip: 14, official: 14, live: 14, propose: 30, babyPlan: 30, open: 30, money: 14, intro: 30, reconcile: 3, sex: 1, safeSex: 1, riskSex: 7 };
  const cdKey = `${npc.id}:${kind}`, today = gameDay(g);
  const until = g.relCooldown?.[cdKey] ?? 0;
  if (until > today) return refuse(`Hành động này với ${npc.name} đang nghỉ nhịp — có thể thử lại sau ${dayLabel(until)} (ngày game). Nhắn tin và danh bạ vẫn bình thường.`);
  if (!g.relDay || g.relDay.day !== today) g.relDay = { day: today, total: 0, perNpc: {} };
  if (kind !== "chat" && g.relDay.total >= 12) return refuse("Hôm nay bạn đã hết năng lượng xã hội cho hành động sâu (12 phiên sâu/ngày, năng lượng xã hội 20/ngày). Nhắn tin nhẹ vẫn được; ngày game mới sẽ reset.");
  if (kind !== "chat" && (g.relDay.perNpc[npc.id] ?? 0) >= 3) return refuse(`${npc.name} cũng có lịch và cuộc sống riêng — tối đa 3 hành động sâu với một người mỗi ngày. Mai gặp lại sẽ tự nhiên hơn.`);
  const setCooldown = () => { if (kind !== "chat" && g.relDay) { g.relDay.total += 1; g.relDay.perNpc[npc.id] = (g.relDay.perNpc[npc.id] ?? 0) + 1; } if (COOLDOWN[kind]) { g.relCooldown ??= {}; g.relCooldown[cdKey] = today + COOLDOWN[kind]!; } };
  // Đã có đôi vẫn gặp người khác được — nhưng ghen/nghi ngờ/phát hiện là thật
  const affairRisk = (level: number) => {
    const partner = mainRel(g);
    if (!partner || partner.id === npc.id || partner.stage < 3 || g.openRelationship) return "";
    npc.affair = true;
    partner.jealousy = clamp(partner.jealousy + 3 + level * 2);
    const p = .08 + level * .09 + partner.jealousy / 500 + g.stats.fame / 600;
    if (rnd() < p) {
      applyFx(g, { trust: -30, jealousy: 30 }, partner); // qua thang nén: bước ngoặt hiếm tối đa ±8
      partner.lastMemory = `phát hiện bạn qua lại với ${npc.name} năm ${g.year}`;
      return ` 🚨 ${partner.name} phát hiện: một tin nhắn, một người quen nhìn thấy, một chi tiết không khớp. Tin tưởng sụt mạnh (trần bước ngoặt −8), ghen tăng — giờ là thú nhận, làm hòa dài hạn, ly thân hoặc chia tay, không có nút bấm lại.`;
    }
    return ` Bạn đang có ${partner.name} — chuyện này nằm trong ký ức game, nghi ngờ tăng dần và có thể bị phát hiện bất cứ lúc nào.`;
  };
  { // cổng vòng đời quan hệ: cả hai phía, không ngoại lệ
    const adultKinds = ["sex", "safeSex", "pillSex", "riskSex", "open", "babyPlan", "baby", "live", "trip", "money"];
    if (adultKinds.includes(kind) && (g.age < 18 || npc.age < 18)) return refuse(ageBlock(g, kind === "baby" || kind === "babyPlan" ? "child" : "sex") ?? `${npc.name} chưa đủ 18 tuổi — quan hệ người lớn khóa cứng, không ngoại lệ.`);
    if (kind === "propose") {
      const b = ageBlock(g, "marry");
      if (b) return refuse(b);
      if (npc.age < 18) return refuse(`${npc.name} chưa đủ 18 tuổi — không thể kết hôn.`);
      if (g.marriage || g.rels.some(x => x.stage >= 5 && !isEndedRel(x) && x.id !== npc.id)) return refuse("Bạn đang có hôn nhân hợp pháp — phải ly hôn xong mới kết hôn lại được.");
    }
    if (["date", "official"].includes(kind) && g.age < 18 && npc.age >= 18) return refuse("Người lớn không hẹn hò với trẻ em — quan hệ này chỉ dừng ở mức quen biết an toàn qua gia đình/trường lớp.");
    if (["date", "official"].includes(kind) && g.age >= 18 && npc.age < 18) return refuse(`${npc.name} chưa đủ 18 tuổi — không hẹn hò.`);
    if (kind === "date" && g.age < 15) return refuse("Dưới 15 tuổi: bạn bè, nhóm lớp và gia đình — chưa hẹn hò riêng.");
    if (g.age < 6 && kind !== "chat") return refuse("Trẻ 0–5 tuổi chỉ có gia đình và người chăm sóc — mọi gặp gỡ đều qua cha mẹ/người giám hộ.");
  }
  if (kind === "sex") {
    if (!spendAction(g, 1)) return refuse(NO_ACTIONS_LEFT);
    setCooldown(); const risk = affairRisk(3); if (risk) log(g, risk.trim(), "love");
    return { kind: "event", scenario: DATING.find(x => x.id === "d22")!, npcId: id };
  }
  if (!spendAction(g, kind === "trip" ? 6 : kind === "babyPlan" ? 28 : 2)) return refuse(NO_ACTIONS_LEFT);
  let closeSheet = false;
  let msg = "";
  const charm = (g.stats.looks + g.stats.social + npc.compat) / 3;
  switch (kind) {
    case "chat": applyFx(g, { attraction: 5, trust: 5, compat: 3, happy: 3 }, npc); msg = `Những cuộc trò chuyện dài với ${npc.name} — từ meme tới chuyện đời.`; break;
    case "coffee": applyFx(g, { attraction: 8, trust: 7, happy: 6, money: -Math.round(60 * c.cost + 20) }, npc); msg = `Cà phê với ${npc.name} kéo dài hơn dự tính ba tiếng. Dấu hiệu tốt.`; break;
    case "date": {
      applyFx(g, { money: -Math.round(220 * c.cost + 60) });
      if (rnd() * 100 < charm + 25) { applyFx(g, { attraction: 13, intimacy: 10, trust: 8, happy: 10 }, npc); if (npc.stage < 2) npc.stage = 2; msg = `Một buổi tối hoàn hảo với ${npc.name}: bữa tối, đi dạo, và không ai muốn về trước.`; }
      else { applyFx(g, { attraction: -4, happy: -3, stress: 5 }, npc); msg = `Buổi hẹn với ${npc.name} hơi gượng. Không phải tối nào cũng là phim.`; }
      break;
    }
    case "gift": applyFx(g, { attraction: 7, trust: 4, money: -Math.round(300 * c.cost + 80) }, npc); msg = `Món quà đúng gu khiến ${npc.name} bất ngờ: 'Sao anh biết em thích cái này?'`; break;
    case "trip": applyFx(g, { intimacy: 14, trust: 10, compat: 8, happy: 12, money: -Math.round(1400 * Math.max(c.cost, .6)) }, npc); msg = `Chuyến đi hai người với ${npc.name} — bài kiểm tra tương thích thật nhất, và hai bạn đậu.`; break;
    case "official":
      if (npc.attraction + npc.trust > 96) { npc.stage = 3; applyFx(g, { commit: 16, happy: 12 }, npc); msg = `${npc.name} nói 'vâng'. Hai bạn chính thức là của nhau.`; }
      else { applyFx(g, { stress: 8, happy: -5 }, npc); msg = `${npc.name} muốn thêm thời gian. Chưa phải là không — nhưng chưa phải là có.`; }
      break;
    case "live":
      if (npc.trust > 50) { npc.stage = 4; applyFx(g, { commit: 14, happy: 10, money: 1500 }, npc); msg = `Hai bạn dọn về một nhà. ${npc.name} chiếm 70% tủ quần áo, bạn không phàn nàn.`; }
      else msg = `${npc.name} chưa sẵn sàng chung một mái nhà.`;
      break;
    case "propose":
      if (!(g.inventory ?? []).some(x => /nhẫn/i.test(x.name)) && npc.commit < 78) { msg = "Cầu hôn cần nhẫn thật (Shopping → Trang sức) và đủ cam kết/tin tưởng. Hãy mua nhẫn, tặng đúng lúc rồi quay lại."; g.actionsLeft += 1; break; }
      onMilestone(g, `Trước cầu hôn ${npc.name}`);
      if (npc.commit + npc.trust > 104) { g.inventory = (g.inventory ?? []).filter(x => !/nhẫn/i.test(x.name)); applyFx(g, { happy: 14, commit: 14 }, npc); if (!g.flags.includes("engaged")) g.flags.push("engaged");
        g.wedding = { npcId: npc.id, name: npc.name, done: ["ring"], budget: 0, guests: 80, venue: "" };
        msg = `${npc.name} nói “Vâng!” — nhẫn đã ở trên tay họ, hai gia đình gọi điện cho nhau ngay trong đêm. Giờ là phần thật của một đám cưới: thiệp mời, danh sách khách, địa điểm, trang phục, chụp ảnh, tiệc, đăng ký kết hôn và tuần trăng mật — chuẩn bị từng bước ở Quan hệ → Gia đình & con cái.`; }
      else { applyFx(g, { stress: 12, happy: -8 }, npc); msg = `${npc.name} khóc và xin thêm thời gian. Chiếc nhẫn quay lại trong hộp.`; }
      break;
    case "baby":
      g.children += 1; applyFx(g, { happy: 14, stress: 12, commit: 12, money: -4000 }, npc);
      ensureExtra(g); const kid2 = addChild(g.familyTree!, g.year, { name: npc.name, female: npc.female, country: npc.country, city: npc.city, appearance: npc.appearance, age: npc.age });
      msg = `Sau nhiều tháng hồ sơ, thẩm định và chờ đợi, bạn và ${npc.name} đón ${kid2.name} về nhà theo diện nhận con nuôi — bé có mặt thật trong gia phả, khai sinh và quyền thừa kế đầy đủ.`; break;
    case "giftItem": {
      const it = (g.inventory ?? []).find(x => /nhẫn|hoa|socola|nước hoa|quà|đồng hồ|trang sức/i.test(x.name));
      if (!it) { msg = "Chưa có quà/nhẫn đã mua — vào Tài sản → Shopping → Trang sức/Quà tặng trước."; g.actionsLeft += 1; break; }
      g.inventory = (g.inventory ?? []).filter(x => x !== it);
      const ring = /nhẫn/i.test(it.name);
      const loved = (npc.interests ?? []).some(x => it.name.toLowerCase().includes(x.split(" ")[0]!) || x.includes(it.kind));
      applyFx(g, { attraction: ring ? 10 : loved ? 9 : 5, trust: 5, intimacy: loved ? 6 : 3, commit: ring ? 12 : 3, happy: 7 }, npc);
      npc.lastMemory = `được tặng ${it.name.toLowerCase()} năm ${g.year}`;
      msg = `Bạn tặng ${npc.name} ${it.name.toLowerCase()} đã mua thật từ Shopping. Quà không mua đứt tình cảm — nhưng sự chu đáo thì được nhớ rất lâu.`; break;
    }
    case "open": {
      if (!(g.rating === "adult" && g.ageVerified && g.age >= 18 && npc.age >= 18)) { msg = "Chỉ khi mọi người 18+ và pack Người lớn đã bật."; g.actionsLeft += 1; break; }
      if (npc.trust < 58 || npc.jealousy > 68) { applyFx(g, { trust: -4, jealousy: 8, stress: 6 }, npc); msg = `${npc.name} nói không với quan hệ mở/threesome lúc này. Bạn tôn trọng ngay — từ chối không bị phạt, và lòng tin còn nguyên.`; break; }
      g.openRelationship = true;
      applyFx(g, { intimacy: 10, trust: 5, jealousy: 6, happy: 7 }, npc);
      msg = `Ba người trưởng thành ngồi lại nói rõ giới hạn, an toàn và quyền dừng bất cứ lúc nào trước khi mọi thứ đi xa hơn (fade-to-black). Sáng hôm sau ai cũng được hỏi thăm tử tế; thỏa thuận mở được ghi nhớ, ghen tuông vẫn là thứ phải chăm sóc.`; break;
    }
    case "money": {
      const amt = Math.max(200, Math.round(Math.max(0, g.money) * 0.08));
      if (g.money < amt) { msg = "Chưa đủ tiền để hỗ trợ ai lúc này."; g.actionsLeft += 1; break; }
      const scam = /lừa|mập mờ|bí ẩn/i.test(npc.red) && npc.trust < 45 && rnd() < .3;
      g.money -= amt;
      if (scam) { applyFx(g, { trust: -18, stress: 10, happy: -8 }, npc); msg = `Bạn chuyển ${moneyFmt(amt, c)} cho ${npc.name} — rồi câu chuyện vay mượn bắt đầu mập mờ. Bài học lừa đảo tình cảm: tiền lớn cần lòng tin lớn hơn.`; }
      else { applyFx(g, { trust: 9, gratitude: 0, happy: 6, commit: 4 }, npc); npc.lastMemory = `được bạn hỗ trợ ${moneyFmt(amt, c)} lúc khó khăn năm ${g.year}`; msg = `Bạn hỗ trợ ${npc.name} ${moneyFmt(amt, c)} (học/y tế/nhà ở). Lịch sử giao dịch được ghi nhớ — tử tế không phải mua chuộc, và họ biết điều đó.`; }
      break;
    }
    case "intro": applyFx(g, { trust: 10, commit: 9, social: 6, happy: 7 }, npc); msg = `Bữa cơm ra mắt gia đình với ${npc.name}: câu hỏi khó, món ăn ngon, và cái gật đầu của người lớn tuổi nhất nhà.`; break;
    case "reconcile": applyFx(g, { trust: 8, jealousy: -10, intimacy: 5, stress: -6 }, npc); msg = `Hai bạn nói chuyện thật với ${npc.name} — không thắng thua, chỉ sửa những gì đã nứt. Kỷ niệm nhỏ sau đó ấm hơn mọi món quà.`; break;
    case "babyPlan": {
      if (!(g.rating === "adult" && g.ageVerified && g.age >= 18 && npc.age >= 18)) { msg = "Chỉ người lớn đồng thuận, pack 18+ đã bật."; g.actionsLeft += 1; break; }
      const fp = fertility(g, npc, "none");
      if (!fp.pct) { msg = fp.note + ". Nhận con nuôi ở hồ sơ bạn đời khi đã sống chung."; g.actionsLeft += 1; break; }
      const monthPct = Math.min(32, Math.round(fp.pct * 1.8 * 10) / 10); // cả chu kỳ không vượt trần sinh học ~30% ở tuổi đẹp nhất
      if (rnd() * 100 > monthPct) { applyFx(g, { intimacy: 8, trust: 5, stress: 5 }, npc); msg = `Hai bạn quyết định muốn có con, bỏ biện pháp tránh thai và gần gũi trong yêu thương (fade-to-black). Cơ hội tháng này ${monthPct}% (một lần ${fp.pct}%, nhiều lần trong chu kỳ, trần sinh học). Que thử một vạch — bác sĩ nói chuyện này rất thường, cứ thong thả và khám tiền sản.`; break; }
      if (g.pregnancy) { msg = "Đang có thai rồi — việc bây giờ là khám thai đều và chăm nhau. Xem ở Quan hệ → Gia đình & con cái."; g.actionsLeft += 1; break; }
      g.pregnancy = { npcId: npc.id, npcName: npc.name, sinceDay: gameDay(g), checks: 0, planned: true, twins: rnd() < twinsChance(g.female ? g.age : npc.age) };
      applyFx(g, { happy: 10, stress: 6, commit: 10, trust: 6 }, npc);
      msg = `Que thử hai vạch. Hai bạn ôm nhau rất lâu trong phòng tắm nhỏ. Thai kỳ bắt đầu thật: khám thai theo mốc, đặt tên, chuẩn bị tiền/nhà, rồi sinh ở bệnh viện ${g.city} — theo dõi ở Quan hệ → Gia đình & con cái.`; break;
    }
    case "safeSex": case "pillSex": {
      if (!(g.rating === "adult" && g.ageVerified && g.age >= 18 && npc.age >= 18)) { msg = "Chỉ người lớn đồng thuận, pack 18+ đã bật."; g.actionsLeft += 1; break; }
      if (npc.intimacy + npc.attraction < 78 || /mệt|buồn/i.test(npc.mood ?? "")) { msg = `${npc.name} nói chưa muốn tối nay — mệt, hoặc đơn giản là chưa đủ gần. Bạn tôn trọng ngay, pha trà và xem phim. Đồng thuận không phải thứ để thuyết phục.`; break; }
      const method = kind === "pillSex" ? "pill" as const : "condom" as const;
      const f = fertility(g, npc, method);
      applyFx(g, { intimacy: 10, trust: 5, attraction: 5, happy: 8 }, npc);
      let extra = ` Khả năng thụ thai lần này ~${f.pct}% (${f.note}; ${method === "condom" ? "bao cao su" : "thuốc tránh thai đều đặn"} giảm mạnh nhưng không tuyệt đối).`;
      if (!g.pregnancy && rnd() * 100 < f.pct) {
        g.pregnancy = { npcId: npc.id, npcName: npc.name, sinceDay: gameDay(g), checks: 0, planned: false, twins: rnd() < twinsChance(g.female ? g.age : npc.age) };
        extra += " Và lần này phần trăm nhỏ đó là thật: que thử hai vạch. Hai bạn ngồi lại như người lớn — theo dõi ở Gia đình & con cái.";
      }
      msg = `Một đêm thân mật đồng thuận với ${npc.name}, ${method === "condom" ? "dùng bao cao su" : "đang dùng thuốc tránh thai"}, ranh giới nói rõ và aftercare tử tế (fade-to-black).` + extra;
      break;
    }
    case "riskSex": {
      if (!(g.rating === "adult" && g.ageVerified && g.age >= 18 && npc.age >= 18)) { msg = "Chỉ người lớn đồng thuận, pack 18+ đã bật."; g.actionsLeft += 1; break; }
      if (npc.intimacy + npc.attraction < 78) { msg = `${npc.name} không muốn — và càng không muốn không bảo vệ. Câu trả lời là câu trả lời.`; break; }
      applyFx(g, { intimacy: 9, happy: 6, stress: 8 }, npc);
      const outs: string[] = [];
      const f2 = fertility(g, npc, "none");
      outs.push(`Khả năng thụ thai lần này ~${f2.pct}% (${f2.note}).`);
      if (!g.pregnancy && rnd() * 100 < f2.pct) {
        g.pregnancy = { npcId: npc.id, npcName: npc.name, sinceDay: gameDay(g), checks: 0, planned: false, twins: rnd() < twinsChance(g.female ? g.age : npc.age) };
        outs.push("Vài tuần sau, que thử hai vạch — mang thai ngoài kế hoạch. Hai bạn phải ngồi lại như người lớn: giữ con, tiền bạc, nhà ở, trách nhiệm (theo dõi ở Gia đình & con cái).");
      }
      if (rnd() < .16) {
        g.medical ??= { conditions: [] };
        if (!g.medical.conditions.some(x => x.id === "sti")) g.medical.conditions.push({ id: "sti", name: "Nhiễm khuẩn lây qua đường tình dục (cần điều trị)", sev: 34, since: g.year });
        outs.push("Xét nghiệm cho kết quả dương tính STI — điều trị được ở bệnh viện, và phải báo cho bạn tình. Xấu hổ không chữa được bệnh, bác sĩ thì có.");
      }
      if (g.stats.fame > 45 && rnd() < .2) { applyFx(g, { fame: -8, stress: 10 }); outs.push("Một bức ảnh mờ bị tung lên mạng: scandal nhỏ, bình luận ác ý, nhà tài trợ hỏi thăm."); }
      msg = `Một đêm đồng thuận nhưng không dùng biện pháp bảo vệ với ${npc.name} (fade-to-black), aftercare tử tế. ${outs.length ? outs.join(" ") : "Lần này may mắn: xét nghiệm sạch, không mang thai. May mắn không phải biện pháp tránh thai."}`;
      break;
    }
    case "breakup": {
      npc.ex = true;
      npc.endReason = npc.stage >= 5 ? "divorce" : "breakup";
      applyFx(g, { happy: -12, stress: 8 }, npc);
      if (npc.stage >= 5) {
        const share = Math.round(Math.max(0, g.money) * .45); g.money -= share; g.marriage = null;
        g.flags = g.flags.filter(f => f !== "married");
        if (g.children > 0) g.custody = { with: npc.name, supportPerYear: Math.round(3600 * Math.max(c.cost, .6)) * g.children, arrangement: "Nuôi con chung theo tuần, quyết định lớn cùng ký" };
        msg = `Ly hôn với ${npc.name} sau hòa giải không thành: chia tài sản chung (−${moneyFmt(share, c)} cho phía bên kia)${g.children ? `, quyền nuôi con chung theo tuần và cấp dưỡng ${moneyFmt(g.custody!.supportPerYear, c)}/năm cho ${g.children} con` : ""}. Giấy tờ xong, cảm xúc thì lâu hơn.`;
      } else msg = `Bạn và ${npc.name} chia tay. Một chương khép lại; ký ức và danh bạ vẫn giữ, người cũ có thể quay lại trong đời bạn.`;
      closeSheet = true; break;
    }
  }
  if (["coffee", "date", "trip", "safeSex", "riskSex", "gift"].includes(kind) && !/Chưa có|Chỉ khi|Chỉ người lớn|cần nhẫn/.test(msg))
    msg += affairRisk(kind === "coffee" || kind === "gift" ? 1 : kind === "date" ? 2 : 3);
  if (!/Chưa có|Chỉ khi|Chỉ người lớn|cần nhẫn|chưa đủ tiền|Đang có thai/.test(msg)) setCooldown();
  log(g, msg, "love");
  return { kind: "done", notice: msg, closeSheet };
}
