// Scene nghề nghiệp (bối cảnh, NPC, vấn đề, lựa chọn nhiều lượt, KPI, ký
// ức) và chat tự do với NPC: gõ câu của bạn, NPC hiểu ý theo từ khóa/ngữ
// cảnh, chọn giọng điệu/cử chỉ, khám phá thông tin, thương lượng, callback
// ký ức. Điểm qua applyFx nên nhỏ và chống farm theo ngày.
import { useState } from "react";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { careerOf, countryOf } from "@/game/lookup";
import { familyOfNpc, otherParent } from "@/game/npcFamilies";
import { isDeceasedRel } from "@/game/relationships";
import { activePeer, initialNpcLife } from "@/game/npcLife";
import { moneyFmt } from "@/game/money";
import { oncePer } from "@/game/save";
import { applyFx, clamp, fxText } from "@/game/stats";
import type { Game, Npc, UpdateFn } from "@/game/types";
import { btn, card } from "@/components/ui";
import { CTX } from "@/components/Character3D";

const SCENES: [RegExp, string, [string, string, string][]][] = [
  [/công nghệ|phần mềm|dữ liệu|ai/i, "Văn phòng mở, màn hình dashboard đỏ một góc", [
    ["Sự cố production lúc 9h12", "Sếp kỹ thuật", "Khách lớn không đăng nhập được, đội trực đang đoán mò"],
    ["Review code căng", "Đồng nghiệp senior", "PR của bạn bị trả về 14 comment, hai cái hơi nặng lời"],
    ["Demo cho khách", "Khách doanh nghiệp", "Tính năng AI trả lời sai một câu ngay trong demo"]]],
  [/y tế|sức khỏe/i, "Khoa khám đông, chuông gọi không ngừng", [
    ["Ca khó đầu giờ", "Bác sĩ trưởng khoa", "Bệnh nhân triệu chứng mơ hồ, người nhà rất lo"],
    ["Thiếu người trực", "Điều dưỡng trưởng", "Hai người ốm, ca đêm chỉ còn mình bạn và một thực tập sinh"],
    ["Tin tốt", "Bệnh nhân cũ", "Người bạn điều trị năm ngoái quay lại cảm ơn"]]],
  [/giáo dục/i, "Lớp học sáng thứ Hai, phấn và tiếng cười", [
    ["Học sinh cá biệt", "Phụ huynh", "Em giỏi nhất lớp bỗng bỏ bài hai tuần"],
    ["Dự giờ", "Hiệu phó", "Tiết của bạn được chọn dự giờ không báo trước"],
    ["Câu lạc bộ", "Học sinh", "Đội thi của trường vào chung kết nhờ ý tưởng của bạn"]]],
  [/kinh doanh|tài chính|bán/i, "Phòng họp kính, bảng số quý này", [
    ["Khách đòi giảm giá 30%", "Khách hàng lớn", "Họ có báo giá đối thủ rẻ hơn thật"],
    ["KPI quý hụt", "Giám đốc", "Cả đội nhìn bạn khi số hiện lên màn hình"],
    ["Cơ hội mới", "Đối tác", "Một thị trường ngách chưa ai trong công ty nhìn thấy"]]],
  [/sáng tạo|truyền thông|nghệ/i, "Studio đầy ánh sáng và deadline", [
    ["Khách sửa lần thứ chín", "Khách hàng", "“Làm cho nó nổi hơn nhưng đừng đổi gì cả”"],
    ["Viral bất ngờ", "Cộng đồng", "Tác phẩm phụ của bạn bỗng được chia sẻ khắp nơi"],
    ["Bí ý tưởng", "Đồng nghiệp", "Deadline mai, trang giấy vẫn trắng"]]],
  [/.*/i, "Nơi làm việc quen thuộc, một ngày không hề thường", [
    ["Việc gấp rơi xuống", "Sếp trực tiếp", "Người phụ trách nghỉ đột xuất, việc khó nhất tuần về tay bạn"],
    ["Đồng nghiệp nhờ vả", "Đồng nghiệp", "Họ sắp trễ hạn và chỉ bạn cứu được"],
    ["Khách khó tính", "Khách hàng", "Một lời phàn nàn đúng một nửa, sai một nửa"]]],
];
export function WorkScene({ game, update }: { game: Game; update: UpdateFn }) {
  const [ix, setIx] = useState<number | null>(null);
  const [turn, setTurn] = useState(0);
  const [note, setNote] = useState("");
  if (!game.career) return null;
  const j = careerOf(game.career.id);
  const [, place, scenes] = SCENES.find(([re]) => re.test(`${j?.field} ${j?.name}`)) ?? SCENES[5]!;
  const scene = ix !== null ? scenes[ix % scenes.length] : undefined;
  const doneToday = (game.relCooldown?.["work-scene"] ?? 0) > gameDay(game);
  const choose = (label: string, fx: Record<string, number>, kpi: number, out: string) => {
    update(g => {
      if (!g.career || !scene) return "";
      const got = applyFx(g, fx);
      g.career.kpi = clamp((g.career.kpi ?? 0) + kpi);
      g.career.perf = clamp(g.career.perf + Math.round(kpi / 4));
      if (turn === 1) { g.relCooldown ??= {}; g.relCooldown["work-scene"] = gameDay(g) + 1; log(g, `Ở ${g.career.company ?? "nơi làm"}: ${scene[0].toLowerCase()} — ${out}`); }
      return `${out} ${fxText(got, countryOf(g.country), true)} · KPI ${kpi > 0 ? "+" : ""}${kpi}`;
    }, { act: "work-scene" });
    setNote(out);
    if (turn === 0) setTurn(1); else { setIx(null); setTurn(0); }
    void label;
  };
  return (
    <section className={`${card} mt-4`}>
      <img src={CTX[/y tế/.test(j?.field ?? "") ? "hospital-reception" : /giáo dục/.test(j?.field ?? "") ? "high-school" : /sáng tạo|truyền thông/.test(j?.field ?? "") ? "startup-night" : "office-meeting"]} alt="" loading="lazy" className="mb-3 h-36 w-full rounded-2xl object-cover" />
      <b>Ca làm hôm nay — {place}</b>
      <p className="text-xs text-[var(--dim)]">Một scene thật mỗi ngày game: người thật, vấn đề thật, hai lượt quyết định, KPI và ký ức nghề nghiệp.</p>
      {note && <p className="mt-2 rounded-2xl bg-[var(--teal)]/12 p-3 text-sm">{note}</p>}
      {!scene ? (
        <button type="button" disabled={doneToday} className={`${btn} mt-3 bg-[var(--accent)] text-[var(--on-accent)]`}
          onClick={() => { setNote(""); setIx(Math.abs(gameDay(game) * 7 + game.seed) % scenes.length); }}>
          {doneToday ? "Hôm nay đã xong ca — mai có chuyện mới" : "Bắt đầu ca làm"}</button>
      ) : (
        <div className="mt-3">
          <b>{scene[0]}</b>
          <p className="pt-1 text-sm text-[var(--soft)]"><b className="text-[var(--teal)]">{scene[1]}:</b> {turn === 0 ? scene[2] : "Chuyện chưa xong — cách bạn xử lý vừa rồi tạo ra việc tiếp theo, và mọi người đang nhìn cách bạn chốt."}</p>
          <div className="mt-3 grid gap-2">
            {((turn === 0 ? [
              ["Xắn tay xử lý gốc rễ, báo tiến độ rõ ràng", { smart: 5, stress: 6, social: 3 }, 9, "Bạn không hứa lèo: tìm nguyên nhân, nói rõ mốc thời gian, và giữ lời."],
              ["Kéo đồng đội vào, chia việc theo thế mạnh", { social: 7, happy: 4, stress: 2 }, 7, "Cả đội vào guồng; người ít nói nhất hóa ra giữ mảnh ghép quan trọng nhất."],
              ["Chữa cháy nhanh cho qua buổi", { stress: -2, happy: 2 }, 3, "Bề mặt yên, nhưng bạn biết nó sẽ quay lại — và nó nhớ tên bạn."],
              ["Đẩy cho người khác", { stress: -4, social: -6 }, -5, "Bạn rảnh tay hôm nay. Phòng họp cũng ghi nhớ điều đó."],
            ] : [
              ["Chốt bằng văn bản + bài học cho cả đội", { smart: 4, social: 5 }, 6, "Một trang ngắn gọn cứu cả đội khỏi lặp lại chuyện này quý sau."],
              ["Nhận phần khó nhất còn lại", { stress: 7, happy: 3, fame: 3 }, 8, "Mệt thật, nhưng từ hôm nay tên bạn được nhắc theo cách khác."],
              ["Thương lượng lại hạn và nguồn lực", { social: 5, stress: -3 }, 5, "Bạn đổi deadline ảo lấy kế hoạch thật — sếp gật đầu chậm rãi."],
            ]) as [string, Record<string, number>, number, string][]).map(([t, fx, kpi, out]) => (
              <button key={t} type="button" onClick={() => choose(t, fx, kpi, out)} className="min-h-12 rounded-2xl bg-white/7 px-4 text-left text-sm font-bold">{t}</button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

const TONES = ["Ấm áp", "Hài hước", "Thẳng thắn", "Dịu dàng", "Tò mò"] as const;
export function FreeChat({ game, npc, update }: { game: Game; npc: Npc; update: UpdateFn }) {
  const [text, setText] = useState("");
  const [tone, setTone] = useState<string>("Ấm áp");
  const [reply, setReply] = useState("");
  const send = () => {
    const t = text.trim(); if (!t) return;
    const low = t.toLowerCase();
    const allowRomance = game.rating !== "safe" && game.age >= 18 && npc.age >= 18;
    const interest = (npc.interests ?? []).find(i => low.includes(i.toLowerCase().split(" ")[0] ?? "§"));
    let r: string, fx: Record<string, number>;
    if (/xin lỗi|sorry/.test(low)) { r = "…Cảm ơn vì đã nói ra. Mình chưa hết buồn ngay được, nhưng mình nghe thấy rồi."; fx = { trust: 6, jealousy: allowRomance ? -5 : 0 }; }
    else if (/yêu|thích bạn|nhớ/.test(low)) {
      if (allowRomance) {
        r = npc.intimacy > 35 ? "Nói lại lần nữa đi, chậm thôi. Mình thích nghe bạn nói vậy." : "Bất ngờ đấy… cho mình chút thời gian, nhưng đừng biến mất nhé.";
        fx = { attraction: 6, intimacy: 5 };
      } else {
        r = "Cảm ơn bạn nhé, chơi cùng bạn vui thật. Ở tuổi này mình cứ giữ mọi thứ trong sáng kiểu bạn bè thôi.";
        fx = { trust: 3, happy: 2 };
      }
    }
    else if (/cà phê|cafe|ăn tối|hẹn|đi chơi/.test(low)) { r = allowRomance ? "Nghe được đấy. Bạn chọn chỗ nào yên một chút nhé — mình muốn nghe rõ giọng bạn." : "Đi chơi nhóm hay ghé quán nước nói chuyện học hành nghe ổn đấy!"; fx = allowRomance ? { attraction: 5, compat: 4 } : { trust: 3, compat: 3 }; }
    else if (/tiền|lương|giá|giảm|thương lượng/.test(low)) { r = "Nói chuyện tiền bạc thẳng thắn thế này mình tôn trọng. Vậy phương án công bằng cho cả hai là gì?"; fx = { trust: 4, compat: 3 }; }
    else if (/gia đình|tuổi thơ|quê|cha|mẹ/.test(low)) { r = `Ít người hỏi mình chuyện đó. ${npc.lastMemory ? `Mà này, mình vẫn nhớ ${npc.lastMemory}.` : "Kể dài lắm — hôm nào đi dạo mình kể."}`; fx = allowRomance ? { trust: 6, intimacy: 4 } : { trust: 5, compat: 3 }; }
    else if (/công việc|nghề|sếp|kpi|mệt/.test(low)) { r = `Công việc của mình là ${npc.job} — có ngày yêu nó, có ngày chỉ muốn tắt điện thoại. Còn bạn, hôm nay ai làm bạn mệt?`; fx = { compat: 5, trust: 3 }; }
    else if (/bạn thích|sở thích|đam mê/.test(low) || interest) { r = `Mình mê ${(npc.interests ?? ["những buổi tối yên"]).join(", ")}. ${interest ? "Mà sao bạn biết đúng thứ đó vậy?" : "Còn bạn thì sao?"}`; fx = allowRomance ? { compat: 7, attraction: 4 } : { compat: 6, trust: 3 }; }
    else if (/\?$/.test(t)) { r = "Câu hỏi hay. Trả lời thật nhé: mình đang nghĩ về nó nhiều hơn mình tỏ ra. Bạn hỏi vì tò mò hay vì quan tâm?"; fx = { trust: 4, compat: 3 }; }
    else { r = tone === "Hài hước" ? "Ha! Bạn lúc nào cũng biết cách làm mình cười giữa ngày chán nhất." : tone === "Thẳng thắn" ? "Rõ ràng vậy mình thích. Vậy mình cũng nói thật: mình muốn hiểu bạn hơn." : "Mình nghe đây. Kể tiếp đi — mình không vội đâu."; fx = allowRomance ? { trust: 3, attraction: 3, happy: 2 } : { trust: 3, happy: 2 }; }
    setReply(r); setText("");
    update(g => {
      const n = g.rels.find(x => x.id === npc.id); if (!n) return "";
      applyFx(g, fx, n);
      n.chats = [...(n.chats ?? []), { t: `(${tone}) ${t}`, me: true }, { t: r }].slice(-30);
      return "";
    }, { silent: true });
  };
  void game;
  return (
    <section className="mt-4 rounded-3xl border border-[var(--border)] bg-white/4 p-3.5">
      <b className="text-sm">Chat tự do — nói điều của bạn</b>
      <div className="flex flex-wrap gap-1.5 py-2" role="group" aria-label="Giọng điệu">
        {TONES.map(x => <button key={x} type="button" aria-pressed={tone === x} onClick={() => setTone(x)}
          className={`min-h-9 rounded-full px-3 text-xs font-bold ${tone === x ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{x}</button>)}
      </div>
      {reply && <p className="mb-2 rounded-2xl bg-[var(--teal)]/12 p-3 text-sm"><b>{npc.name}:</b> “{reply}”</p>}
      <div className="flex gap-2">
        <input aria-label={`Nhắn tự do cho ${npc.name}`} value={text} onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") send(); }}
          placeholder="Hỏi sở thích, xin lỗi, rủ cà phê, kể chuyện công việc…"
          className="min-h-12 min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm outline-none" />
        <button type="button" onClick={send} className="min-h-12 shrink-0 rounded-2xl bg-[var(--accent)] px-4 font-black text-[var(--on-accent)]">Gửi</button>
      </div>
      <p className="pt-1.5 text-[11px] text-[var(--dim)]">NPC hiểu ý theo nội dung, giọng điệu, sở thích và ký ức; điểm nhỏ, lặp trong ngày giảm dần.</p>
    </section>
  );
}

export { Intimacy } from "@/features/relationships/Intimacy";

/** Cầu thủ bóng đá chuyên nghiệp: học viện → tuyển chọn → CLB/hợp đồng →
    trận đấu/chấn thương/chuyển nhượng/giải nghệ. CLB là hư cấu. */
export function Football({ game, update }: { game: Game; update: UpdateFn }) {
  const f = game.football;
  const [pos, setPos] = useState("Tiền đạo");
  if (game.age < 8) return null;
  const rating = f ? Math.round((f.pace + f.skill + f.stamina + f.vision) / 4) : 0;
  return (
    <section className={`${card} mt-4`}>
      <img src={CTX.gym} alt="" loading="lazy" className="mb-3 h-32 w-full rounded-2xl object-cover" />
      <b>Cầu thủ bóng đá chuyên nghiệp</b>
      {!f ? (<>
        <p className="pt-1 text-sm text-[var(--dim)]">Học viện từ 8 tuổi, tuyển chọn thật khắt khe: thể lực, kỹ thuật, tốc độ và kỷ luật. Phần lớn bị loại — đó là bóng đá.</p>
        <div className="flex flex-wrap gap-1.5 py-2" role="group" aria-label="Vị trí bóng đá">
          {["Thủ môn", "Hậu vệ", "Tiền vệ", "Tiền đạo"].map(x => <button key={x} type="button" aria-pressed={pos === x} onClick={() => setPos(x)} className={`min-h-9 rounded-full px-3 text-xs font-bold ${pos === x ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{x}</button>)}
        </div>
        <button type="button" className={`${btn} bg-[var(--teal)] text-[var(--on-teal)]`} onClick={() => update(g => {
          const trial = g.stats.health * .45 + g.stats.smart * .15 + Math.random() * 38;
          if (trial < 58) { const m = `Tuyển chọn học viện: bạn bị loại ở vòng cuối (điểm ${Math.round(trial)}/58). HLV nói thật: tập thể lực và kỹ thuật cơ bản, năm sau thử lại.`; applyFx(g, { stress: 5, health: 3 }); log(g, m); return m; }
          g.football = { pos, club: `Học viện ${g.city} (hư cấu)`, pace: 52 + Math.round(Math.random() * 18), skill: 48 + Math.round(Math.random() * 18), stamina: 55, vision: 46, goals: 0, apps: 0, contract: 0, injured: 0, level: 0 };
          const m = `Đậu học viện bóng đá ${g.city} ở vị trí ${pos}! Ăn ở tập trung, học văn hóa song song, kỷ luật sắt.`; log(g, m, "good"); return m;
        }, { act: "football-trial" })}>Thi tuyển học viện</button>
      </>) : (<>
        <p className="num pt-1 text-sm"><b className="text-[var(--teal)]">{f.club}</b> · {f.pos} · chỉ số tổng {rating} · {f.apps} trận · {f.goals} bàn{f.injured ? ` · đang chấn thương ${f.injured} tuần` : ""}{f.contract ? ` · hợp đồng ${f.contract} năm` : ""}</p>
        <p className="num text-xs text-[var(--dim)]">Tốc độ {f.pace} · Kỹ thuật {f.skill} · Thể lực {f.stamina} · Nhãn quan {f.vision}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button type="button" className="min-h-12 rounded-2xl bg-white/8 px-4 text-sm font-bold" onClick={() => update(g => {
            const x = g.football!; if (x.injured) { x.injured = Math.max(0, x.injured - 3); return "Phục hồi chấn thương với bác sĩ thể thao: vật lý trị liệu, không đốt cháy giai đoạn."; }
            x.pace = clamp(x.pace + 1); x.skill = clamp(x.skill + 2); x.stamina = clamp(x.stamina + 1); x.vision = clamp(x.vision + 1);
            applyFx(g, { health: 4, stress: 3 }); return "Một khối tập luyện thật: gym, chiến thuật, video phân tích. Chỉ số nhích chậm mà chắc.";
          }, { act: "football-train", cost: 1 })}>{f.injured ? "Phục hồi chấn thương" : "Tập luyện khối này"}</button>
          <button type="button" disabled={!!f.injured} className="min-h-12 rounded-2xl bg-[var(--accent)] px-4 text-sm font-black text-[var(--on-accent)] disabled:opacity-35" onClick={() => update(g => {
            const x = g.football!; const r = (x.pace + x.skill + x.stamina + x.vision) / 4;
            x.apps += 1;
            if (Math.random() < .12) { x.injured = 3 + Math.round(Math.random() * 10); const m = `Chấn thương trong trận — nghỉ ${x.injured} tuần. Bóng đá chuyên nghiệp là vậy: cơ thể là vốn.`; log(g, m); return m; }
            const scored = Math.random() * 100 < r - 18; if (scored) x.goals += 1;
            const bonus = x.level ? Math.round((scored ? 2500 : 600) * (x.level + 1)) : 0; g.money += bonus;
            const got = applyFx(g, { fame: scored ? 6 : 2, happy: scored ? 7 : 3, stress: 4 });
            const m = scored ? `GHI BÀN cho ${x.club}! Khán đài nổ tung, báo địa phương nhắc tên bạn.${bonus ? ` Thưởng ${bonus.toLocaleString("vi-VN")} USD.` : ""}` : `Trận đấu tròn vai cho ${x.club} — HLV ghi nhận kỷ luật chiến thuật.`;
            log(g, m, "good"); return `${m} ${fxText(got, countryOf(g.country), true)}`;
          }, { act: "football-match", cost: 1 })}>Ra sân trận này</button>
          {f.level === 0 && game.age >= 16 && <button type="button" className="min-h-12 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 text-sm font-black text-[var(--text)]" onClick={() => update(g => {
            const x = g.football!; const r = (x.pace + x.skill + x.stamina + x.vision) / 4;
            if (r < 62) return `Đội một chưa gọi: chỉ số ${Math.round(r)}/62. Tập tiếp, đá giải trẻ và chờ cơ hội thật.`;
            x.level = 1; x.club = `CLB ${g.city} FC (hư cấu)`; x.contract = 3;
            g.career = { id: "cau-thu", level: 1, years: 0, perf: 65, company: x.club, kpi: 0 };
            const m = `KÝ HỢP ĐỒNG CHUYÊN NGHIỆP với ${x.club}, 3 năm! Lương, thưởng trận, điều khoản chấn thương và hình ảnh.`; log(g, m, "good"); return m;
          }, { act: "football-career" })}>Lên đội một / ký hợp đồng</button>}
          {f.level >= 1 && <button type="button" className="min-h-12 rounded-2xl bg-white/8 px-4 text-sm font-bold" onClick={() => update(g => {
            const x = g.football!; const r = (x.pace + x.skill + x.stamina + x.vision) / 4;
            if (g.age >= 34 || r < 55) { const m = `Giải nghệ trong tiếng vỗ tay: ${x.apps} trận, ${x.goals} bàn. Đường tiếp theo: HLV, học viện của riêng bạn, hoặc bình luận viên.`; g.football = undefined; log(g, m, "good"); return m; }
            if (r < 72) return "Chưa CLB lớn nào gọi — chỉ số và thành tích phải nói thay bạn trước đã.";
            if (x.level >= 3) return "Bạn đã ở đỉnh châu Âu — giờ là giữ phong độ, danh hiệu và di sản, không còn nấc chuyển nhượng nào cao hơn.";
            if (!oncePer(g, `transfer-${g.year}`)) return "Kỳ chuyển nhượng năm nay đã khép. Đá hết mùa này đã.";
            x.level += 1; x.club = x.level >= 3 ? "CLB châu Âu (hư cấu)" : "CLB vô địch quốc gia (hư cấu)"; x.contract = 4; g.money += 60000 * x.level;
            const m = `CHUYỂN NHƯỢNG sang ${x.club}! Phí lót tay, lương mới, áp lực mới — và cả quê nhà theo dõi.`; log(g, m, "good"); return m;
          }, { act: "football-career" })}>{game.age >= 34 ? "Giải nghệ" : "Chuyển nhượng / bước tiếp"}</button>}
        </div>
      </>)}
    </section>
  );
}

export function NpcLife({ game, npc }: { game: Game; npc: Npc }) {
  let h = [...npc.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7) >>> 0;
  const r = (n: number) => { h = (h * 1664525 + 1013904223) >>> 0; return h % n; };
  const c = countryOf(npc.country);
  const famous = /influencer|tiktoker|model|người mẫu|diễn viên|ca sĩ|cầu thủ|creator|streamer|esports/i.test(npc.job);
  const life = npc.life ?? initialNpcLife(npc);
  const household = familyOfNpc(game, npc.id);
  const partner = household && game.rels.find(n => n.id === otherParent(household, npc.id));
  const source = household?.moveRumor && game.rels.find(n => n.id === household.moveRumor?.sourceId && !n.blocked);
  const peer = activePeer(game, npc);
  const relation = life.peer?.status === "partners" ? "Cộng tác" : life.peer?.status === "conflict" ? "Bất hòa" : "Bạn bè";
  const income = life.income;
  // Keep the legacy name-based biography stable after replacing estimated pay.
  r(90);
  if (famous) r(40);
  const followers = famous ? (20 + r(4800)) * 1000 : (200 + r(8000));
  const homes = ["thuê căn hộ nhỏ", "thuê chung cư trung tâm", "ở cùng gia đình", "căn hộ trả góp", "nhà riêng", "penthouse thuê dài hạn"];
  const vehicles = ["xe máy phổ thông", "xe tay ga cao cấp", "ô tô hạng B trả góp", "SUV", "không xe, đi metro/gọi xe", "xe thể thao (nợ cũng thể thao)"];
  const fams = ["cha mẹ giáo viên, một em gái", "gia đình lao động, tự lập sớm", "nhà có doanh nghiệp nhỏ", "cha mẹ ly hôn, thân với mẹ", "con một, được đầu tư học hành", "gia đình đông anh em ở quê, gửi tiền về nhà"];
  const schedules = ["dậy 6h, gym, làm 9–18h, tối đọc sách", "lịch quay/chụp dày, ngủ muộn", "ca kíp thất thường, quý ngày nghỉ", "remote, cà phê là văn phòng", "tập luyện hai buổi/ngày, ăn theo chế độ", "họp liên tục, cuối tuần tắt điện thoại"];
  const bounds = ["không thích bị kiểm tra điện thoại", "cần không gian riêng mỗi tuần", "thẳng thắn về tiền từ đầu", "không yêu xa quá một năm", "gia đình là ưu tiên không thương lượng", "chậm mà chắc trong thân mật"];
  const housing = homes[Math.min(homes.length - 1, Math.floor(income / 45000) + r(2))];
  const vehicle = vehicles[r(vehicles.length)];
  const family = fams[r(fams.length)];
  const schedule = schedules[r(schedules.length)];
  const rows: [string, string][] = [
    ["Nghề nghiệp", `${npc.job} ở ${npc.city}`],
    ["Mạng xã hội", npc.age < 13 ? "Chưa sử dụng" : `${followers.toLocaleString("vi-VN")} người theo dõi`],
    ["Nhà ở / xe", npc.age < 18 ? "Ở cùng gia đình" : `${housing} · ${vehicle}`],
    ["Gia đình", family ?? "Chưa chia sẻ"],
    ["Lịch sống", npc.age < 18 ? "Sinh hoạt cùng gia đình" : npc.job === "Nghỉ hưu" ? "Nghỉ ngơi, gặp gỡ bạn bè"
      : npc.job === "Sinh viên" ? "Lên lớp và tự học" : !income ? "Tìm việc" : schedule ?? "Linh hoạt"],
    ["Ranh giới", bounds[r(bounds.length)] ?? "Chưa chia sẻ"],
  ];
  if (npc.goal) rows.push(["Mong muốn", npc.goal]);
  if (npc.fear) rows.push(["Nỗi lo", npc.fear]);
  return (
    <section className="mt-4" aria-label="Hồ sơ đời sống">
      <h3 className="text-base font-bold">Hồ sơ đời sống</h3>
      <dl className="mt-2 grid grid-cols-3 gap-2 rounded-2xl bg-[var(--surface2)] p-3 text-xs">
        {[
          ["Sức khỏe", `${life.health}/100`],
          ["Thu nhập năm", moneyFmt(income, c)],
          ["Tiết kiệm", moneyFmt(life.savings, c)],
        ].map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="min-h-8 text-[var(--dim)] sm:min-h-4">{label}</dt>
            <dd className="num mt-1 break-words text-sm font-bold text-[var(--teal)]">{value}</dd>
          </div>
        ))}
      </dl>
      {household && partner && !partner.blocked && (
        <div className="mt-3 rounded-xl border border-[var(--border)] p-3 text-sm" aria-label="Gia đình riêng">
          <p className="font-bold text-[var(--accent)]">
            {household.married ? "Kết hôn" : "Hẹn hò"} cùng {partner.name}
          </p>
          <p className="mt-1 text-[var(--dim)]">
            Hẹn hò từ {household.since}{household.married && ` · Cưới năm ${household.married}`}
          </p>
          {source && (
            <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
              {source.name} kể hai người có thể sắp chuyển nhà · Chưa xác nhận
            </p>
          )}
          {household.adopted && <p className="mt-1">Nhận con nuôi năm {household.adopted}</p>}
          {isDeceasedRel(partner) && <p className="mt-1">{partner.name} đã qua đời.</p>}
        </div>
      )}
      {peer && life.peer && <p className="mt-3 text-sm">
        <b className="text-[var(--accent)]">{relation} · {peer.name}</b> · quen từ {life.peer.since}
      </p>}
      {!!life.history.length && (
        <ol className="my-3 space-y-2 border-l border-[var(--border)] pl-3 text-sm" aria-label="Mốc cuộc đời">
          {life.history.slice().reverse().map((entry, i) => (
            <li key={`${entry.year}-${i}`} className="flex gap-3">
              <span className="num font-semibold text-[var(--dim)]">{entry.year}</span>
              <span className="min-w-0 break-words">{entry.text}</span>
            </li>
          ))}
        </ol>
      )}
      <details className="mt-3 rounded-2xl border border-[var(--border)] text-sm">
        <summary className="cursor-pointer px-3.5 py-3 font-semibold">Công việc, gia đình và đời thường</summary>
        <dl className="divide-y divide-[var(--border)]/70">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[36%_1fr] gap-3 px-3.5 py-2.5">
              <dt className="font-bold text-[var(--dim)]">{k}</dt>
              <dd className="min-w-0 break-words">{v}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}
