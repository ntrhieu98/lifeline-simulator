// Quan hệ phân tầng + Encounter/Danh bạ: gặp người mới qua app/cafe/gym/
// bar/du lịch… với phân bố địa lý thật (chủ yếu người nơi đang sống, khu du
// lịch/sân bay quốc tế hơn), match/nhắn/lưu danh bạ/hẹn, tình một đêm đồng
// thuận + aftercare + diễn biến sau, bạn bè → hẹn hò → hôn nhân.
import { useEffect, useState } from "react";
import { BookUser, Search, Users } from "lucide-react";
import { btn, card, Chips } from "@/components/ui";
import { dayLabel, gameDay } from "@/game/calendar";
import { diffOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { npcDecision } from "@/game/npc";
import { pick } from "@/game/random";
import { mainRel, relQuotaOf, relQuotaPeek, WEEK_QUOTA } from "@/game/relationships";
import { applyFx, clamp } from "@/game/stats";
import type { Game, Npc, UpdateFn } from "@/game/types";
import { CandidateSheet } from "./CandidateSheet";
import { ChatSheet } from "./ChatSheet";
import { encounterNpc, type Channel } from "./encounter";
import { FamilyPanel } from "./FamilyPanel";
import { MeetPeople } from "./MeetPeople";
import { MeetQuota } from "./MeetQuota";
import { NetworkHealth } from "./NetworkHealth";
import { NpcCard } from "./NpcCard";

export function RelationsTab({ game, update, setNotice, openNpc, goTab, doDating }: {
  game: Game; update: UpdateFn; setNotice: (s: string) => void; openNpc: (id: string) => void; goTab: (t: string) => void; doDating: () => void;
}) {
  const c = countryOf(game.country);
  const [layer, setLayer] = useState("Gặp gỡ mới");
  const [channel, setChannel] = useState<Channel | null>(null);
  const [intent, setIntent] = useState("");
  const [localOnly, setLocalOnly] = useState(false);
  const [candidate, setCandidate] = useState<Npc | null>(null);
  const [convo, setConvo] = useState<{ step: number; lines: { t: string; me?: boolean }[] }>({ step: 0, lines: [] });
  const [chatId, setChatId] = useState<string | null>(null);
  const [repairOpen, setRepairOpen] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const adultOk = game.age >= 18 && game.rating === "adult" && game.ageVerified;

  // NPC chủ động nhắn theo ký ức/mood — một lần mỗi ngày game, không trừ quota
  useEffect(() => {
    const today = gameDay(game);
    if (game.proactiveDay === today || !game.rels.some(r => !r.blocked && !r.ex)) return;
    update(g => {
      g.proactiveDay = today;
      const pool = g.rels.filter(r => !r.blocked && !r.ex).sort((a, b) => b.trust + b.attraction - (a.trust + a.attraction));
      for (const n of pool.slice(0, 2)) {
        if (Math.random() < .35) continue;
        n.chats ??= [];
        const promiseAge = n.promise && n.promiseDay !== undefined ? today - n.promiseDay : 0;
        n.chats.push({ t: n.promise && promiseAge >= 7
          ? `Bạn từng hứa: “${n.promise}”. ${promiseAge} ngày rồi đó — mình vẫn chờ, nhưng đừng để mình chờ mãi.`
          : pick([
          n.lastMemory ? `Tự nhiên mình nhớ chuyện ${n.lastMemory}. Hôm nay bạn thế nào?` : "Hôm nay mình nghĩ tới bạn. Kể mình nghe một chuyện thật đi.",
          `Cuối tuần này mình rảnh. ${n.interests?.[0] ? `Đi ${n.interests[0]} không?` : "Cafe không?"}`,
          "Đừng biến mất lâu vậy chứ. Mình không thích đoán.",
          n.jealousy > 55 ? "Dạo này bạn bận với ai vậy? Mình hỏi thật đó." : "Mình vừa thấy một chỗ rất hợp với hai đứa mình.",
        ]) });
        n.chats = n.chats.slice(-30);
      }
    }, { silent: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const search = (ch: Channel, it: string) => {
    const isApp = ch.id.includes("app");
    const q0 = relQuotaPeek(game);
    const used = isApp ? q0.app : q0.random;
    const quota = isApp ? 20 : 10;
    const wUsed = isApp ? q0.wApp : q0.wRandom, wQuota = isApp ? WEEK_QUOTA.app : WEEK_QUOTA.random;
    if (wUsed >= wQuota) { setNotice(`Đã chạm trần tuần ${wQuota} lượt ${isApp ? "app" : "random ngoài đời"} — nhảy ngày không hồi quota; tuần game mới mới mở lại. Danh bạ và người quen vẫn bình thường.`); return; }
    if (used >= quota) { setNotice(`Hết ${quota} lượt ${isApp ? "app dùng chung (dating/Facebook/TikTok/Instagram)" : "random ngoài đời"} của hôm nay — reset 00:00 ngày game ${dayLabel(gameDay(game) + 1)}. Danh bạ, người yêu và NPC chủ động nhắn vẫn bình thường, không trừ lượt.`); return; }
    if (it === "Tình một đêm" && !adultOk) { setNotice("Tình một đêm cần: nhân vật 18+, pack Người lớn 18+ đã bật và xác nhận tuổi (Thêm → Cài đặt)."); return; }
    // không đảm bảo có người hợp: phụ thuộc ngoại hình/giao tiếp/danh tiếng/độ khó
    update(g => { const qq = relQuotaOf(g); if (isApp) { qq.app += 1; qq.wApp = (qq.wApp ?? 0) + 1; } else { qq.random += 1; qq.wRandom = (qq.wRandom ?? 0) + 1; } }, { silent: true });
    const charm = (game.stats.looks + game.stats.social + (game.skills?.["giao-tiep"] ?? 20) + game.stats.fame / 2) / 3.2;
    if (Math.random() * 100 > charm + 38 + diffOf(game).luck * 80) {
      setNotice(pick([
        `Một buổi ở ${ch.name.toLowerCase()} không gặp ai hợp. Đời thật là vậy — giao tiếp, ngoại hình và cộng đồng đều giúp.`,
        "Quẹt mỏi tay, vài hồ sơ lừa đảo bị bạn báo cáo, chưa có match thật.",
        "Người bạn để ý đã có người yêu và nói rõ ngay từ đầu. Tôn trọng và đi tiếp.",
      ]));
      return;
    }
    setConvo({ step: 0, lines: [] });
    setCandidate(encounterNpc(game, ch, it, { localOnly }));
  };

  const accept = (npc: Npc, how: "contact" | "coffee" | "onenight" | "friend") => {
    setCandidate(null);
    update(g => {
      const n = { ...npc, contact: true };
      // Đối phương tự quyết theo xu hướng/nhịp/mục đích của chính họ:
      // đồng ý, hoãn, từ chối, hoặc chỉ làm bạn. Không ai mặc định chấp nhận.
      let cond = "";
      if (how === "coffee" || how === "onenight") {
        const d = npcDecision(g, n, how === "onenight" ? "onenight" : "coffee");
        if (d.verdict === "bạn") {
          n.kind = "bạn"; n.stage = 0; n.lastMemory = `Thẳng thắn với nhau ngay từ đầu ở ${g.city} — làm bạn`;
          g.rels.push(n); applyFx(g, { social: 4 });
          const m = `${d.reason} Đã lưu danh bạ với tư cách bạn bè.`;
          log(g, m, "love"); return m;
        }
        if (d.verdict === "hoãn") {
          g.rels.push(n);
          const m = `${d.reason} Đã lưu danh bạ — nhắn tin tử tế, đừng spam; nhịp là của họ.`;
          log(g, m, "love"); return m;
        }
        if (d.verdict === "không") {
          const m = Math.random() < .18 ? `${n.name} nhắn vài câu rồi… ghosting. Đau nhẹ, nhưng bạn không spam thêm — danh tiếng của bạn cảm ơn.` : d.reason;
          applyFx(g, { happy: -3, stress: 3 }); log(g, m, "love"); return m;
        }
        cond = d.reason ? `${d.reason} ` : ""; // đồng ý có điều kiện thì điều kiện hiện rõ
      }
      if (how === "coffee") { n.attraction = clamp(n.attraction + 12); n.trust = clamp(n.trust + 10); if (n.kind === "yêu") n.stage = Math.max(n.stage, 1); n.lastMemory = `Cà phê đầu tiên ở ${g.city}, nói về ${n.interests?.[0]}`; }
      if (how === "friend") { n.kind = "bạn"; n.stage = 0; n.trust = clamp(n.trust + 12); n.lastMemory = `Làm bạn qua ${n.source}`; }
      if (how === "onenight") {
        n.oneNight = true; n.intimacy = clamp(n.intimacy + 34); n.attraction = clamp(n.attraction + 10);
        n.lastMemory = `Một đêm đồng thuận ở ${g.city}, có bảo vệ và aftercare`;
        const partner = mainRel(g);
        let extra = "";
        if (partner && partner.stage >= 3 && !g.openRelationship) {
          n.affair = true;
          if (Math.random() < 0.34 * (2 - diffOf(g).relDecay / 1.5)) {
            partner.trust = clamp(partner.trust - 38); partner.jealousy = clamp(partner.jealousy + 30);
            extra = ` 🚨 ${partner.name} phát hiện dấu vết. Cuộc nói chuyện sáng hôm sau là khó nhất đời bạn — tin tưởng tụt mạnh, nguy cơ chia tay thật.`;
          } else extra = ` Bạn đã có ${partner.name} — bí mật này sẽ nằm trong ký ức game và có thể quay lại bất cứ năm nào.`;
        }
        g.rels.push(n);
        applyFx(g, { happy: 9, stress: 5 });
        const m = `${cond}🌙 ${n.name} và bạn rõ ràng từ đầu: người lớn, đồng thuận, có bảo vệ, fade-to-black. Sáng hôm sau có cà phê và một câu hỏi thật: lưu danh bạ rồi sao nữa? (Đã lưu — mở Danh bạ để nhắn/gặp lại/thành FWB/hẹn hò hoặc cắt liên lạc.)${extra}`;
        log(g, m, "love"); return m;
      }
      g.rels.push(n);
      applyFx(g, { happy: 6, social: 5 });
      const partner0 = mainRel(g);
      const riskNote = how === "coffee" && partner0 && partner0.id !== n.id && partner0.stage >= 3 && !g.openRelationship
        ? (partner0.jealousy = clamp(partner0.jealousy + 4), ` Bạn đang có ${partner0.name} — một buổi cafe tưởng vô hại cũng để lại dấu vết trong ký ức game.`) : "";
      const m = how === "coffee"
        ? `${cond}Cà phê với ${n.name} (${n.reason}) kéo dài hơn dự tính. Đã lưu danh bạ — ${n.distance}, thích ${n.interests?.join(", ")}.`
        : `Đã lưu ${n.name} vào danh bạ từ ${n.source}. ${n.reason}. Nhắn tin trong Danh bạ hoặc điện thoại.`;
      log(g, m + riskNote, "love"); return m + riskNote;
    }, { act: "meet", hours: how === "onenight" ? 4 : how === "coffee" ? 2.5 : 0.5 });
  };

  const layers = ["Gặp gỡ mới", "Danh bạ", "Hẹn hò / Bạn đời", "Bạn bè", "Công việc", "Gia đình & con cái"];
  const contacts = game.rels.filter(r => !r.blocked && `${r.name} ${r.source ?? ""} ${r.city} ${r.job}`.toLowerCase().includes(q.toLowerCase()));
  const chatNpc = game.rels.find(r => r.id === chatId);

  const npcCard = (r: Npc) => (
    <NpcCard
      key={r.id} r={r} game={game} update={update} repairOpen={repairOpen} setRepairOpen={setRepairOpen} setChatId={setChatId}
      openNpc={openNpc} goTab={goTab}
    />
  );

  return (
    <main className="px-4 pt-4">
      <h2 className="text-xl font-black">Quan hệ · {game.city}, {c.name}</h2>
      <p className="text-sm text-[var(--dim)]">{c.dating} Gặp gỡ theo nơi đang sống: chủ yếu người {c.name}, người nước ngoài nhiều hơn ở khu du lịch/sân bay.</p>
      <Chips items={layers} value={layer} onChange={setLayer} label="Tầng quan hệ" />
      <MeetQuota game={game} />
      <NetworkHealth game={game} openNpc={openNpc} setLayer={setLayer} setRepairOpen={setRepairOpen} setQ={setQ} />

      <MeetPeople
        layer={layer} game={game} doDating={doDating} update={update} localOnly={localOnly} setLocalOnly={setLocalOnly}
        setChannel={setChannel} setIntent={setIntent} channel={channel} c={c} intent={intent} adultOk={adultOk} search={search}
      />

      {layer === "Danh bạ" && (
        <div>
          <label className="flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5">
            <Search size={16} className="text-[var(--dim)]" />
            <input aria-label="Tìm trong danh bạ" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm tên, nguồn gặp, thành phố, nghề…" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          </label>
          <p className="py-2 text-xs text-[var(--dim)]"><BookUser size={13} className="mr-1 inline" />{contacts.length} liên hệ · nguồn gặp, ký ức, lịch sử chat và trạng thái đều được giữ qua reload/revert.</p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{contacts.map(npcCard)}</div>
          {!contacts.length && <p className="rounded-3xl bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">Danh bạ trống. Gặp người mới qua app, cafe hoặc hội nhóm rồi lưu lại đây.</p>}
        </div>
      )}
      {layer === "Hẹn hò / Bạn đời" && (
        <div>
          <div className="mb-3 flex items-start" aria-label="Tiến trình quan hệ">
            {["Làm quen", "Bạn bè", "Tìm hiểu", "Hẹn hò", "Chính thức", "Sống chung", "Kết hôn"].map((l, i) => (
              <div key={l} className="flex flex-1 flex-col items-center">
                <span className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-black ${i <= (mainRel(game)?.stage ?? 0) + 1 ? "bg-[var(--coral)] text-black" : "bg-white/10 text-[var(--dim)]"}`}>{i + 1}</span>
                <span className="pt-1 text-center text-[9px] font-bold leading-tight text-[var(--dim)]">{l}</span>
              </div>
            ))}
          </div>
          <p className="pb-3 text-xs text-[var(--dim)]">Điều kiện nhìn thấy được: chính thức cần sức hút+tin tưởng cao, sống chung cần tin tưởng, cầu hôn cần cam kết+tin tưởng và nhẫn. Quà không mua đứt tình cảm; bỏ bê thì quan hệ nguội dần theo độ khó. Xu hướng của bạn: bị thu hút bởi {game.attractedTo} — đồng tính/song tính đều là đời thật trong game.</p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{game.rels.filter(r => !r.blocked && (r.kind === "yêu" || r.kind === "fwb" || (!r.kind && r.stage >= 1))).map(npcCard)}</div>
          {!game.rels.some(r => r.kind === "yêu" || (!r.kind && r.stage >= 1)) && <p className="rounded-3xl bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">Chưa có ai đặc biệt. Mục Gặp gỡ mới đầy kênh — app, cafe, bạn chung giới thiệu…</p>}
        </div>
      )}
      {layer === "Bạn bè" && <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{game.rels.filter(r => !r.blocked && r.kind === "bạn").map(npcCard)}
        {!game.rels.some(r => r.kind === "bạn") && <p className="rounded-3xl bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">Chưa có bạn trong danh bạ. Công viên, trường, gym và hội nhóm là nơi bắt đầu.</p>}</div>}
      {layer === "Công việc" && <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{game.rels.filter(r => !r.blocked && r.kind === "công việc").map(npcCard)}
        {!game.rels.some(r => r.kind === "công việc") && <p className="rounded-3xl bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">Chưa có đối tác. Gặp qua nơi làm việc/coworking hoặc sự kiện nghề.</p>}</div>}
      {layer === "Gia đình & con cái" && <FamilyPanel game={game} update={update} goTab={goTab} openNpc={openNpc} />}
      {false && (
        <section className={card}>
          <b className="flex items-center gap-2"><Users size={18} className="text-[var(--teal)]" /> {game.familySituation ?? "Gia đình"}</b>
          <p className="pt-1.5 text-sm text-[#c6cddd]">{game.family}{game.guardian ? ` Người giám hộ: ${game.guardian}.` : ""}</p>
          <button type="button" onClick={() => goTab("giapha")} className={`${btn} mt-3 bg-white text-black`}>Mở cây gia phả & tương tác họ hàng</button>
        </section>
      )}

      <CandidateSheet
        candidate={candidate} channel={channel} setCandidate={setCandidate} intent={intent} game={game} convo={convo}
        setConvo={setConvo} adultOk={adultOk} accept={accept}
      />

      <ChatSheet chatNpc={chatNpc} setChatId={setChatId} game={game} adultOk={adultOk} update={update} />
    </main>
  );
}
