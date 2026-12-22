import { useMemo, useState, type ReactNode } from "react";
import {
  Briefcase, CalendarRange, Check, Coffee, Dumbbell, Flame, GraduationCap, Heart, Home, Smartphone, Sparkles,
  TrendingUp, Trophy, Wine, Zap,
} from "lucide-react";
import { Character3D, type SceneKind } from "@/components/Character3D";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { genNpc } from "@/game/npc";
import { ensureExtra } from "@/game/save";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { MiniGame } from "./MiniGame";
import { Phone } from "./Phone";
import { achievements, questOfYear } from "./quests";

/* ---------------- Địa điểm tương tác ---------------- */
interface Spot { id: string; label: string; x: number; y: number; d: string }

const LOCATIONS: { id: SceneKind; name: string; icon: typeof Home; line: string; spots: Spot[]; npc: boolean; minAge: number }[] = [
  { id: "home", name: "Nhà", icon: Home, minAge: 0, npc: false, line: "Căn hộ của bạn, hoàng hôn ngoài cửa sổ. Mọi kế hoạch lớn đều bắt đầu ở đây.", spots: [
    { id: "laptop", label: "Laptop", x: 16, y: 58, d: "Học, làm thêm hoặc xây thứ gì đó của riêng bạn" },
    { id: "sofa", label: "Sofa", x: 30, y: 74, d: "Nghỉ thật sự, gọi cho gia đình" },
    { id: "window", label: "Cửa sổ thành phố", x: 76, y: 34, d: "Nhìn thành phố và quyết định năm nay sẽ khác" },
    { id: "phone", label: "Điện thoại", x: 62, y: 78, d: "Tin nhắn, dating, mạng xã hội" },
  ] },
  { id: "cafe", name: "Cafe", icon: Coffee, minAge: 14, npc: true, line: "Mùi cà phê, tiếng gõ phím, và một người ở bàn cạnh cửa sổ cứ nhìn sang.", spots: [
    { id: "stranger", label: "Người ở cửa sổ", x: 68, y: 42, d: "Bắt chuyện tự nhiên — hay để lỡ?" },
    { id: "barista", label: "Quầy barista", x: 18, y: 46, d: "Khách quen được nhớ tên và nghe chuyện hay" },
    { id: "work", label: "Bàn làm việc", x: 84, y: 72, d: "Deep work giữa tiếng ồn trắng" },
    { id: "friends", label: "Bàn bạn bè", x: 34, y: 76, d: "Cập nhật đời nhau, giới thiệu người mới" },
  ] },
  { id: "office", name: "Văn phòng", icon: Briefcase, minAge: 16, npc: true, line: "Màn hình sáng, deadline thật, và những cuộc trò chuyện quyết định sự nghiệp.", spots: [
    { id: "boss", label: "Sếp / mentor", x: 68, y: 40, d: "Xin dự án lớn, tăng lương hay lời khuyên" },
    { id: "desk", label: "Bàn của bạn", x: 20, y: 62, d: "Cày việc quan trọng nhất" },
    { id: "crisis", label: "Phòng họp đỏ lửa", x: 86, y: 34, d: "Khủng hoảng đang chờ người xử lý" },
    { id: "colleague", label: "Đồng nghiệp", x: 40, y: 78, d: "Tin nội bộ, liên minh — hoặc hơn thế" },
  ] },
  { id: "gym", name: "Gym", icon: Dumbbell, minAge: 12, npc: true, line: "Gương lớn, tạ nặng và kỷ luật không biết nói dối.", spots: [
    { id: "weights", label: "Khu tạ", x: 80, y: 62, d: "Buổi tập nặng nhất tháng" },
    { id: "trainer", label: "Huấn luyện viên", x: 66, y: 38, d: "Chỉnh form, lên giáo án" },
    { id: "regular", label: "Người quen mặt", x: 30, y: 52, d: "Hai bạn đã gật đầu chào nhau cả tháng" },
    { id: "mirror", label: "Gương", x: 14, y: 34, d: "Nhìn thẳng vào phiên bản hiện tại" },
  ] },
  { id: "bar", name: "Bar / club", icon: Wine, minAge: 18, npc: true, line: "Đèn thấp, nhạc lớn, mọi người đều can đảm hơn ban ngày một chút.", spots: [
    { id: "counter", label: "Quầy bar", x: 18, y: 48, d: "Một ly, một câu chuyện" },
    { id: "dance", label: "Sàn nhảy", x: 70, y: 44, d: "Để nhạc quyết định" },
    { id: "table", label: "Bàn ồn ào nhất", x: 86, y: 74, d: "Nhóm người lạ đang cười rất to" },
    { id: "rooftop", label: "Ban công", x: 42, y: 26, d: "Không khí đêm và cuộc trò chuyện thật" },
  ] },
  { id: "school", name: "Trường học", icon: GraduationCap, minAge: 0, npc: true, line: "Bảng xanh, sách vở và cảm giác mình còn có thể thành bất cứ ai.", spots: [
    { id: "class", label: "Lớp học", x: 36, y: 34, d: "Tập trung thật sự một kỳ" },
    { id: "teacher", label: "Thầy cô / mentor", x: 68, y: 42, d: "Hỏi điều sách không dạy" },
    { id: "club", label: "Câu lạc bộ", x: 86, y: 70, d: "Người cùng tần số" },
    { id: "library", label: "Thư viện", x: 16, y: 66, d: "Đào sâu một chủ đề khó" },
  ] },
];
export type Mini = "interview" | "crisis" | "date" | "invest" | "planner" | null;

export function PlayTab({ game, update, doAction, triggerEvent, setNotice, openNpc, actions, locId, setLocId }: {
  game: Game; update: UpdateFn; doAction: (id: string) => void;
  triggerEvent: (prefer?: "dating" | "life") => void; setNotice: (s: string) => void;
  openNpc: (id: string) => void; actions: ReactNode;
  /* Shell-first: null = chưa chọn cảnh, TUYỆT ĐỐI không mount canvas/model mặc định */
  locId: SceneKind | null; setLocId: (l: SceneKind | null) => void;
}) {
  const [phone, setPhone] = useState(false);
  const [mini, setMini] = useState<Mini>(null);
  const loc = locId ? LOCATIONS.find(l => l.id === locId) : undefined;
  const c = countryOf(game.country);
  const quest = questOfYear(game);
  const claimed = game.quest?.year === game.year && game.quest.claimed;
  const sceneNpc = useMemo(() => {
    const skins = ["#eec39e", "#e0ac82", "#c98d64", "#f3d3b3"];
    const female = game.attractedTo === "nam" ? false : true;
    const seed = Math.abs(game.seed + game.year * 13 + (locId?.length ?? 0) * 101);
    return {
      age: Math.max(18, game.age + (seed % 7) - 3), female,
      appearance: {
        skin: skins[seed % 4]!, hair: ["#17130f", "#2c1d12", "#4a2e18"][seed % 3]!,
        hairStyle: female ? ["long", "bun", "short"][seed % 3]! : ["short", "swept"][seed % 2]!,
        outfit: locId === "office" ? "suit" : locId === "bar" ? "creative" : locId === "gym" ? "street" : "smart",
        build: seed % 3, glasses: seed % 4 === 0,
      },
    };
  }, [game.seed, game.year, game.age, game.attractedTo, locId]);

  const meetSomeone = (where: string, bonus = 0) => {
    let id = "";
    const ok = update(g => {
      const npc = genNpc(g);
      npc.compat = clamp(npc.compat + bonus);
      npc.attraction = clamp(npc.attraction + Math.round((g.stats.looks - 55) / 4) + bonus);
      g.rels.push(npc); id = npc.id;
      applyFx(g, { social: 5, happy: 6 });
      const msg = `${where} Bạn quen ${npc.name}, ${npc.age} tuổi, ${npc.job} — ${npc.personality.toLowerCase()}.`;
      log(g, msg, "love"); return msg;
    }, { act: "meet", cost: 1 });
    if (ok && id) setTimeout(() => openNpc(id), 400);
  };
  const simple = (fx: Record<string, number>, msg: string, kind = "life") =>
    update(g => { applyFx(g, fx); log(g, msg, kind); return msg; }, { act: "scene-action", cost: 1 });

  const hotspot = (s: Spot) => {
    if (game.actionsLeft <= 0 && s.id !== "phone") { setNotice("Hết lượt năm nay — điện thoại vẫn mở được, còn lại chờ năm mới."); return; }
    switch (`${locId}:${s.id}`) {
      case "home:phone": setPhone(true); return;
      case "home:laptop": setMini("planner"); return;
      case "home:sofa": doAction("family"); return;
      case "home:window": triggerEvent(); return;
      case "cafe:stranger": return game.age >= 18 && game.rating !== "safe"
        ? meetSomeone("Bạn mỉm cười, hỏi về cuốn sách trên bàn. Cuộc trò chuyện không dừng lại ở cuốn sách.", 8)
        : simple({ social: 6, happy: 5 }, "Một cuộc trò chuyện ngắn dễ chịu với người lạ ở quán cafe.");
      case "cafe:barista": return simple({ happy: 6, social: 6, stress: -5, money: -40 }, "Barista nhớ món của bạn và kể nghe một cơ hội việc làm đang tuyển gấp trong khu này.");
      case "cafe:work": return simple({ smart: 5, stress: 3 }, "Bốn giờ deep work ở quán cafe. Việc khó nhất của tháng xong trước hạn.");
      case "cafe:friends": return game.age >= 18 && game.rating !== "safe" && Math.random() < 0.7
        ? meetSomeone("Bạn bè mang theo một người mới và cố tình xếp hai bạn ngồi cạnh nhau.", 12)
        : simple({ social: 9, happy: 9 }, "Một buổi chiều cười đến đau bụng với bạn bè.");
      case "office:boss": setMini(game.career ? "crisis" : "interview"); return;
      case "office:crisis": setMini(game.career ? "crisis" : "interview"); return;
      case "office:desk": return update(g => {
        if (g.career) g.career.perf = clamp(g.career.perf + 4);
        applyFx(g, { stress: 8, smart: 3 });
        const m = g.career ? "Bạn xử lý phần việc khó nhất mà cả đội đang né. Ai cũng thấy điều đó." : "Bạn mượn không gian coworking và hoàn thiện hồ sơ xin việc.";
        log(g, m); return m;
      }, { act: "office-desk", cost: 1 });
      case "office:colleague": return game.age >= 18 && game.rating !== "safe" && Math.random() < 0.6
        ? meetSomeone("Đồng nghiệp ở đội bên cạnh rủ bạn đi ăn trưa. Bữa trưa kéo dài hơn quy định.", 6)
        : simple({ social: 8, stress: -4 }, "Tin nội bộ, một liên minh mới và lời cảnh báo sớm về đợt tái cấu trúc.");
      case "gym:weights": doAction("gym"); return;
      case "gym:trainer": return simple({ health: 8, looks: 5, money: -350, stress: -4 }, "Huấn luyện viên sửa từng centimet form. Ba tháng sau, gương kể câu chuyện khác.");
      case "gym:regular": return game.age >= 18 && game.rating !== "safe"
        ? meetSomeone("Hôm nay bạn không chỉ gật đầu. 'Cậu tập chân ngày nào vậy?' — và thế là bắt đầu.", 10)
        : simple({ social: 6, health: 4 }, "Một người bạn tập mới, cùng lịch, cùng kỷ luật.");
      case "gym:mirror": return simple({ happy: 4, stress: -6, looks: 2 }, "Bạn nhìn mình thật lâu. Không phải để chê — để ghi nhận mình đã đi được bao xa.");
      case "bar:counter": return simple({ happy: 8, social: 7, health: -2, money: -180 }, "Bartender nghe chuyện của bạn như một nhà trị liệu có giấy phép bán rượu.");
      case "bar:dance": return game.rating !== "safe" && Math.random() < 0.75
        ? meetSomeone("Giữa sàn nhảy, ánh mắt hai bạn gặp nhau đúng nhịp drop.", 5)
        : simple({ happy: 11, stress: -10, health: -2 }, "Nhảy đến khi chân mỏi và đầu óc trống rỗng theo cách tốt nhất.");
      case "bar:table": return simple({ social: 11, happy: 9, money: -240 }, "Bàn người lạ ồn ào nhất hóa ra là một nhóm founder, nghệ sĩ và một người sắp đổi đời bạn sau này.");
      case "bar:rooftop": return game.rating !== "safe"
        ? meetSomeone("Trên ban công, xa tiếng nhạc, một người hỏi bạn câu mà chẳng ai hỏi ở bar: 'Thật ra cậu muốn gì?'", 14)
        : simple({ happy: 7, stress: -8 }, "Không khí đêm và thành phố sáng đèn. Bạn thở ra thật dài.");
      case "school:class": doAction("study"); return;
      case "school:teacher": return simple({ smart: 7, social: 4, fame: 2 }, "Một mentor nói thẳng điểm yếu của bạn — và chỉ đúng con đường để sửa nó.");
      case "school:club": doAction("club"); return;
      case "school:library": return simple({ smart: 8, stress: 2 }, "Bạn đào sâu một chủ đề khó đến mức nó trở thành lợi thế cạnh tranh.");
      default: triggerEvent();
    }
  };

  return (
    <main className="pb-4">
      <div className="px-4 pt-4">
        <div className="flex items-stretch gap-2">
          <section className="min-w-0 flex-1 rounded-3xl border border-[var(--accent)]/45 bg-[var(--accent)]/8 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[var(--accent)]"><Trophy size={13} /> Mục tiêu {game.year}</p>
            <b className="mt-0.5 block leading-tight">{quest.t}</b>
            <p className="text-xs text-[var(--dim)]">{quest.d}</p>
            {claimed
              ? <p className="pt-1.5 text-xs font-bold text-[var(--teal)]">✓ Đã nhận thưởng năm nay</p>
              : <button type="button" disabled={!quest.check(game)}
                  onClick={() => update(g => {
                    ensureExtra(g); g.quest = { year: g.year, id: quest.id, claimed: true };
                    g.combo = (g.combo ?? 0) + 1; applyFx(g, quest.fx);
                    const m = `Hoàn thành mục tiêu năm ${g.year}: ${quest.t}. Phần thưởng đã vào đời bạn.`;
                    log(g, m, "year"); return m;
                  }, { act: "quest-claim" })}
                  className="mt-2 min-h-9 rounded-full bg-[var(--accent)] px-3.5 text-xs font-black text-[var(--on-accent)] disabled:opacity-35">
                  {quest.check(game) ? "Nhận thưởng" : "Chưa đạt"}
                </button>}
          </section>
          <div className="flex w-[86px] shrink-0 flex-col gap-2">
            <div className="flex-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-center">
              <Flame size={17} className="mx-auto text-[var(--coral)]" />
              <div className="num text-lg font-black leading-none">x{game.combo ?? 0}</div>
              <div className="text-[10px] text-[var(--dim)]">combo</div>
            </div>
            <button type="button" onClick={() => setPhone(true)} aria-label="Mở điện thoại"
              className="relative flex-1 rounded-3xl bg-white p-2.5 text-center text-black active:scale-95">
              <Smartphone size={19} className="mx-auto" />
              <div className="text-[10px] font-black">Điện thoại</div>
              <span className="absolute right-2 top-2 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--coral)] px-1 text-[10px] font-black text-white">
                {2 + game.rels.filter(r => !r.ex).length}
              </span>
            </button>
          </div>
        </div>

      </div>

      {loc && locId && (
      <div className="relative mt-3 sm:mx-4 sm:overflow-hidden sm:rounded-3xl sm:border sm:border-[var(--border)]">
        <button type="button" onClick={() => setLocId(null)} className="absolute right-3 top-3 z-20 min-h-10 rounded-full bg-black/65 px-3.5 text-xs font-black text-white backdrop-blur">← Rời cảnh</button>
        <Character3D appearance={game.appearance} age={game.age} female={game.female} sky={c.sky}
          seed={game.seed + locId.length * 31} wealth={game.career ? 1 : 0} lowQuality={game.lowQuality}
          height={392} scene={locId} pose={locId === "bar" || locId === "cafe" ? "talk" : "idle"}
          npc={loc.npc && game.age >= 14 ? sceneNpc : undefined} />
        {loc.spots.map(s => (
          <button key={s.id} type="button" onClick={() => hotspot(s)} aria-label={`${s.label} — ${s.d}`}
            className="group absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            <span className="relative grid h-9 w-9 place-items-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-[var(--accent)]/35" />
              <span className="relative grid h-7 w-7 place-items-center rounded-full border-2 border-white/85 bg-[var(--accent)] text-black shadow-lg transition group-active:scale-90">
                <Sparkles size={13} />
              </span>
            </span>
            <span className="pointer-events-none absolute left-1/2 top-9 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/68 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur">
              {s.label}
            </span>
          </button>
        ))}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/72 to-transparent px-4 pb-3 pt-10">
          <b className="text-white">{loc.name} · {game.city}</b>
          <p className="max-w-md text-xs text-white/78">{loc.line} Chạm các điểm sáng để tương tác.</p>
        </div>
      </div>
      )}

      <div className="px-4 pt-4">
        <h2 className="font-black">Thử thách & quyết định</h2>
        <p className="pb-2.5 text-sm text-[var(--dim)]">Mỗi thử thách tốn 1 lượt, có thắng thua thật và nuôi combo của bạn.</p>
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
          {([
            ["interview", Briefcase, game.career ? "Phỏng vấn thăng tiến" : "Phỏng vấn xin việc", "3 câu hỏi, một lời mời thật", game.age >= 16],
            ["crisis", Zap, "Khủng hoảng công việc", "Sự cố, sếp và khách hàng cùng lúc", !!game.career],
            ["date", Heart, "Đọc tín hiệu hẹn hò", "3 khoảnh khắc quyết định", game.age >= 18 && game.rating !== "safe"],
            ["invest", TrendingUp, "Sàn đầu tư", "Đọc biểu đồ, đặt cược có tính toán", game.age >= 18],
            ["planner", CalendarRange, "Tuần của bạn", "10 điểm năng lượng, 5 mặt trận", true],
          ] as [Mini, typeof Zap, string, string, boolean][]).filter(x => x[4]).map(([id, Icon, t, d]) => (
            <button key={id} type="button" disabled={game.actionsLeft <= 0} onClick={() => setMini(id)}
              className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-left transition active:scale-[.98] disabled:opacity-40">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--accent)]/15 text-[var(--accent)]"><Icon size={19} /></span>
              <b className="mt-2 block text-sm leading-tight">{t}</b>
              <span className="text-xs text-[var(--dim)]">{d}</span>
            </button>
          ))}
          <button type="button" onClick={() => setPhone(true)}
            className="rounded-3xl border border-[var(--coral)]/50 bg-[var(--coral)]/9 p-3.5 text-left transition active:scale-[.98]">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--coral)] text-black"><Smartphone size={19} /></span>
            <b className="mt-2 block text-sm leading-tight">Điện thoại</b>
            <span className="text-xs text-[var(--dim)]">Tin nhắn, swipe hẹn hò, mạng xã hội</span>
          </button>
        </div>

        <h2 className="mb-2 mt-6 font-black">Thành tựu <span className="text-sm text-[var(--dim)]">{achievements(game).filter(a => a[1]).length}/{achievements(game).length}</span></h2>
        <div className="flex flex-wrap gap-1.5">
          {achievements(game).map(([t, done]) => (
            <span key={t} className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold ${done ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/6 text-[var(--dim)]"}`}>
              {done && <Check size={12} />}{t}
            </span>
          ))}
        </div>
      </div>

      {actions}
      {phone && <Phone game={game} update={update} onClose={() => setPhone(false)} openNpc={id => { setPhone(false); openNpc(id); }} setNotice={setNotice} />}
      {mini && <MiniGame kind={mini} game={game} update={update} onClose={() => setMini(null)} openNpc={openNpc} />}
    </main>
  );
}
