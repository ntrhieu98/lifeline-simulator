import { useMemo, useRef, useState, type ReactNode } from "react";
import {
Battery, Briefcase, CalendarRange, Camera, Check, ChevronRight, Coffee, Dumbbell, Flame,
GraduationCap, Heart, Home, MessageCircle, PiggyBank, Signal, Smartphone, Sparkles,
TrendingUp, Trophy, Wine, X, Zap,
} from "lucide-react";
import { Character3D, type SceneKind } from "@/components/Character3D";
import { CAREERS, LEVELS } from "@/data/content";
import {
STAGES, applyFx, careerOf, clamp, countryOf, ensureExtra, genNpc, log, mainRel, moneyFmt,
pick, relQuotaOf, relQuotaPeek, ri, salaryOf, type Game, type Npc, type UpdateFn,
} from "@/game/engine";

const btn = "flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 font-bold transition active:scale-[.98] disabled:opacity-40";
function Sheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true">
      <div className="rise max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] pb-safe sm:max-w-xl sm:rounded-3xl">
        <button type="button" aria-label="Đóng" onClick={onClose} className="float-right m-3 grid h-9 w-9 place-items-center rounded-full bg-white/8"><X size={17} /></button>
        {children}
      </div>
    </div>
  );
}
function Choice({ t, d, onClick, hot }: { t: string; d?: string; onClick: () => void; hot?: boolean }) {
  return (
    <button type="button" onClick={onClick}
      className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition active:scale-[.99] ${hot ? "border-[var(--accent)]/60 bg-[var(--accent)]/10" : "border-[var(--border)] bg-[var(--surface2)]"}`}>
      <span><b className="block leading-tight">{t}</b>{d && <span className="text-xs text-[var(--dim)]">{d}</span>}</span>
      <ChevronRight size={17} className="shrink-0 text-[var(--dim)]" />
    </button>
  );
}

/* ---------------- Quest năm, streak, thành tựu ---------------- */
const QUESTS: { id: string; t: string; d: string; check: (g: Game) => boolean; fx: Record<string, number> }[] = [
  { id: "fit", t: "Cơ thể là vốn", d: "Đưa Sức khỏe lên 75+", check: g => g.stats.health >= 75, fx: { happy: 6, looks: 4 } },
  { id: "learn", t: "Nâng cấp bản thân", d: "Trí tuệ 75+ hoặc đang học lên bậc mới", check: g => g.stats.smart >= 75 || g.eduProgress > 0, fx: { smart: 4, fame: 3 } },
  { id: "love", t: "Mở lòng", d: "Có một mối quan hệ từ mức Hẹn hò", check: g => g.rels.some(r => !r.ex && r.stage >= 2), fx: { happy: 8, social: 5 } },
  { id: "money", t: "Quỹ dự phòng", d: "Giữ tiền mặt dương và có ít nhất 1 tài sản", check: g => g.money > 0 && g.assets.length > 0, fx: { stress: -8, happy: 5 } },
  { id: "career", t: "Đứng vững nghề nghiệp", d: "Có việc với hiệu suất 65+", check: g => !!g.career && g.career.perf >= 65, fx: { money: 2500, fame: 4 } },
  { id: "world", t: "Công dân toàn cầu", d: "Đã đến ít nhất 3 thành phố trên bản đồ", check: g => (g.visited?.length ?? 1) >= 3, fx: { happy: 7, smart: 3, social: 5 } },
  { id: "calm", t: "Không cháy máy", d: "Giữ Stress dưới 40", check: g => g.stats.stress < 40, fx: { health: 6, happy: 6 } },
  { id: "fame", t: "Có tiếng nói riêng", d: "Danh tiếng 35+", check: g => g.stats.fame >= 35, fx: { money: 3000, social: 5 } },
];
const questOfYear = (g: Game) => QUESTS[Math.abs(g.seed + g.year * 7) % QUESTS.length]!;

function achievements(g: Game) {
  return [
    ["Bước đầu tiên", !!g.career], ["Tình yêu thật", g.rels.some(r => r.stage >= 3)],
    ["Kết hôn", g.rels.some(r => r.stage >= 5)], ["Làm cha/mẹ", g.children > 0],
    ["Chủ nhà", g.assets.some(a => a.includes("hộ") || a.includes("Nhà"))],
    ["6 con số", g.money > 100000], ["Người của công chúng", g.stats.fame > 60],
    ["5 thành phố", (g.visited?.length ?? 1) >= 5], ["Sống ở nước ngoài", (g.visited ?? []).some(v => !v.startsWith(`${g.country}:`))],
    ["Đỉnh cao nghề", (g.career?.level ?? 0) >= 4], ["Combo x3", (g.combo ?? 0) >= 3],
    ["Nửa thế kỷ", g.age >= 50],
  ] as [string, boolean][];
}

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

type Mini = "interview" | "crisis" | "date" | "invest" | "planner" | null;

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

/* ---------------- Điện thoại trong game ---------------- */
function Phone({ game, update, onClose, openNpc, setNotice }: {
  game: Game; update: UpdateFn; onClose: () => void; openNpc: (id: string) => void; setNotice: (s: string) => void;
}) {
  const [app, setApp] = useState<"home" | "chat" | "dating" | "social" | "work">("home");
  const [chatId, setChatId] = useState<string | null>(null);
  const [thread, setThread] = useState<{ me: boolean; t: string }[]>([]);
  const [candidate, setCandidate] = useState<Npc | null>(null);
  const [drag, setDrag] = useState(0);
  const dragStart = useRef<number | null>(null);
  const c = countryOf(game.country);
  const rels = game.rels.filter(r => !r.ex);
  const chatNpc = rels.find(r => r.id === chatId);
  const partner = mainRel(game);

  const notes = [
    game.career ? { from: careerOf(game.career.id)?.name ?? "Công ty", t: `Lương dự kiến năm nay ${moneyFmt(salaryOf(game), c)}. Review hiệu suất: ${game.career.perf}/100.`, app: "work" as const } : { from: "Việc làm 2026", t: "12 vị trí mới khớp hồ sơ của bạn. AI và creator economy đang tuyển mạnh.", app: "work" as const },
    { from: "Ngân hàng", t: `Số dư ${moneyFmt(game.money, c)}${game.money < 0 ? " — cảnh báo âm tiền, lãi vay đang chạy." : ". Chi tiêu tháng này trong tầm kiểm soát."}`, app: "work" as const },
    ...(partner ? [{ from: partner.name, t: pick(["Hôm nay của anh/em thế nào? Kể thật nhé, không phải bản rút gọn.", "Em/anh vừa thấy một quán rất hợp với hai đứa mình.", "Đừng quên mình có hẹn đấy. Em/anh đã chọn đồ rồi."]), app: "chat" as const }] : []),
    { from: "Mạng xã hội", t: game.stats.fame > 40 ? "Bài đăng gần nhất của bạn đang được chia sẻ mạnh." : "Bạn bè đang đăng ảnh thăng chức, cưới, mua nhà. Mạng xã hội không bao giờ đăng phần khó khăn.", app: "social" as const },
  ];

  const newCandidate = () => {
    const g = structuredClone(game); ensureExtra(g);
    if (relQuotaPeek(g).wApp >= 70) { setNotice("Đã chạm trần tuần 70 lượt app — nhảy ngày không hồi quota; tuần game mới mở lại. Danh bạ vẫn nhắn bình thường."); return; }
    if (relQuotaPeek(g).app >= 20) { setNotice("Hết 20 lượt app dùng chung của hôm nay — reset 00:00 ngày game. Danh bạ vẫn nhắn bình thường, ngoài kia vẫn còn người thật ở cafe."); return; }
    setCandidate(genNpc(g, { filtered: true })); // app lọc xu hướng hai chiều
    setDrag(0);
  };
  const swipe = (like: boolean) => {
    if (!candidate) return;
    const npc = candidate;
    setCandidate(null); setDrag(0);
    update(g => {
      ensureExtra(g); { const qq = relQuotaOf(g); qq.app += 1; qq.wApp = (qq.wApp ?? 0) + 1; }
      if (!like) return;
      const chance = 28 + g.stats.looks * 0.42 + g.stats.social * 0.22 + g.stats.fame * 0.15 - npc.looks * 0.22;
      if (Math.random() * 100 < chance) {
        npc.attraction = clamp(npc.attraction + 12);
        g.rels.push(npc);
        applyFx(g, { happy: 7, social: 3 });
        const m = `MATCH! ${npc.name}, ${npc.age}, ${npc.job} ở ${npc.city} cũng đã quẹt phải bạn. Mở Quan hệ để nhắn tin.`;
        log(g, m, "love"); return m;
      }
      applyFx(g, { stress: 2 });
      return `${npc.name} chưa match lại. Thị trường tình yêu 2026 không dành cho lòng tự ái mỏng.`;
    }, { act: "swipe", silent: !like });
  };

  const reply = (kind: string) => {
    if (!chatNpc) return;
    const lines: Record<string, [string, string, Record<string, number>]> = {
      funny: ["Anh/em vừa nghĩ ra một câu đùa tệ đến mức phải kể ngay…", "Tệ thật. Nhưng em/anh cười rồi, đáng ghét.", { attraction: 6, happy: 4, compat: 3 }],
      deep: ["Thật ra dạo này anh/em đang nghĩ nhiều về việc mình muốn sống thế nào.", "Kể em/anh nghe đi. Em/anh có cả buổi tối.", { trust: 8, intimacy: 6, compat: 5 }],
      flirt: ["Ảnh hôm nay của em/anh làm anh/em mất tập trung cả buổi.", "Vậy thì… tối nay gặp nhau để mất tập trung trực tiếp?", { attraction: 9, intimacy: 7 }],
      plan: ["Cuối tuần này mình đi đâu đó thật đi, anh/em đã có kế hoạch.", "Em/anh thích người có kế hoạch. Gửi địa điểm đi.", { trust: 6, commit: 5, attraction: 4 }],
    };
    const [me, them, fx] = lines[kind]!;
    setThread(t => [...t, { me: true, t: me }, { me: false, t: them }]);
    update(g => {
      ensureExtra(g); g.chats = (g.chats ?? 0) + 1;
      const npc = g.rels.find(r => r.id === chatNpc.id);
      if (npc) applyFx(g, fx, npc);
    }, { silent: true });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true" aria-label="Điện thoại trong game">
      <div className="rise flex max-h-[96dvh] w-full max-w-[410px] flex-col overflow-hidden rounded-t-[2.2rem] border border-white/15 bg-[#0d1120] shadow-2xl sm:rounded-[2.2rem]">
        <div className="flex items-center justify-between px-5 pb-1 pt-3 text-xs font-bold text-white/85">
          <span className="num">{game.year} · {game.city}</span>
          <span className="h-5 w-24 rounded-full bg-black" />
          <span className="flex items-center gap-1.5"><Signal size={13} /><Battery size={15} /></span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          {app === "home" && (
            <>
              <h2 className="py-2 text-xl font-black">Chào {game.name.split(" ").at(-1)}</h2>
              <div className="grid grid-cols-4 gap-2.5 py-2">
                {([
                  ["chat", MessageCircle, "Tin nhắn", "#3ec6b8"], ["dating", Heart, "Hẹn hò", "#f06a6a"],
                  ["social", Camera, "Mạng XH", "#c9a6f2"], ["work", Briefcase, "Công việc", "#e8a33d"],
                ] as const).map(([id, Icon, t, col]) => (
                  <button key={id} type="button" onClick={() => { setApp(id); if (id === "dating" && !candidate) newCandidate(); }}
                    className="flex flex-col items-center gap-1.5 active:scale-95">
                    <span className="grid h-14 w-14 place-items-center rounded-[1.1rem] text-black" style={{ background: col }}><Icon size={24} /></span>
                    <span className="text-[11px] font-bold">{t}</span>
                  </button>
                ))}
              </div>
              <h3 className="pb-1.5 pt-3 text-xs font-black uppercase tracking-wider text-[var(--dim)]">Thông báo</h3>
              <div className="space-y-2">
                {notes.map((n, i) => (
                  <button key={i} type="button" onClick={() => setApp(n.app)} className="w-full rounded-2xl bg-white/7 p-3.5 text-left backdrop-blur active:scale-[.99]">
                    <b className="text-sm">{n.from}</b>
                    <p className="text-sm leading-snug text-[#c6cddd]">{n.t}</p>
                  </button>
                ))}
              </div>
            </>
          )}

          {app === "chat" && !chatNpc && (
            <>
              <h2 className="py-2 text-xl font-black">Tin nhắn</h2>
              {rels.length ? rels.map(r => (
                <button key={r.id} type="button" onClick={() => { setChatId(r.id); setThread([{ me: false, t: pick(["Này, hôm nay của cậu thế nào?", "Em/anh vừa nghĩ đến cậu đấy.", "Kể nghe chuyện gì hay đi, ngày của em/anh chán lắm."]) }]); }}
                  className="mb-2 flex w-full items-center gap-3 rounded-2xl bg-white/7 p-3 text-left">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--coral)] font-black text-black">{r.name.split(" ").at(-1)?.[0]}</span>
                  <span className="min-w-0"><b className="block truncate">{r.name}</b><span className="text-xs text-[var(--dim)]">{STAGES[r.stage]} · sức hút {r.attraction} · tin tưởng {r.trust}</span></span>
                </button>
              )) : <p className="py-8 text-center text-sm text-[var(--dim)]">Chưa có ai để nhắn. Mở app Hẹn hò hoặc ra cafe gặp người thật.</p>}
            </>
          )}
          {app === "chat" && chatNpc && (
            <>
              <button type="button" onClick={() => setChatId(null)} className="py-2 text-sm font-bold text-[var(--teal)]">← Tất cả tin nhắn</button>
              <h2 className="text-lg font-black">{chatNpc.name} <span className="text-xs text-[var(--dim)]">· {STAGES[chatNpc.stage]}</span></h2>
              <div className="space-y-2 py-3">
                {thread.map((m, i) => (
                  <div key={i} className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.me ? "ml-auto bg-[#2b6cb0] text-white" : "bg-white/10"}`}>{m.t}</div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {([["funny", "Hài hước"], ["deep", "Sâu sắc"], ["flirt", "Thả thính"], ["plan", "Rủ đi chơi"]] as const).map(([k, t]) => (
                  <button key={k} type="button" onClick={() => reply(k)} className="min-h-11 rounded-2xl bg-white/9 text-sm font-bold active:scale-95">{t}</button>
                ))}
              </div>
              <button type="button" onClick={() => openNpc(chatNpc.id)} className={`${btn} mt-3 bg-[var(--coral)] text-black`}>Gặp {chatNpc.name.split(" ").at(-1)} ngoài đời</button>
            </>
          )}

          {app === "dating" && (
            <>
              <h2 className="py-2 text-xl font-black">Hẹn hò <span className="text-xs text-[var(--dim)]">· còn {20 - relQuotaPeek(game).app}/20 lượt app hôm nay</span></h2>
              {game.age < 18 || game.rating === "safe"
                ? <p className="py-8 text-center text-sm text-[var(--dim)]">{game.age < 18 ? "App hẹn hò mở khi nhân vật đủ 18 tuổi." : "Đang ở mức An toàn — bật Lãng mạn/18+ trong Cài đặt."}</p>
                : candidate ? (
                  <>
                    <div className="relative touch-none select-none overflow-hidden rounded-3xl border border-white/12"
                      style={{ transform: `translateX(${drag}px) rotate(${drag / 18}deg)`, transition: dragStart.current === null ? "transform .25s" : "none" }}
                      onPointerDown={e => { dragStart.current = e.clientX; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}
                      onPointerMove={e => { if (dragStart.current !== null) setDrag(e.clientX - dragStart.current); }}
                      onPointerUp={() => { const d = drag; dragStart.current = null; if (d > 85) swipe(true); else if (d < -85) swipe(false); else setDrag(0); }}>
                      <div className="pointer-events-none">
                        <Character3D appearance={candidate.appearance} age={candidate.age} female={candidate.female}
                          sky={countryOf(candidate.country).sky} seed={[...candidate.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7)} wealth={1}
                          lowQuality={game.lowQuality} height={340} scene="cafe" pose="talk" />
                      </div>
                      {drag > 30 && <span className="absolute left-3 top-3 -rotate-12 rounded-lg border-2 border-[var(--teal)] px-2 py-0.5 font-black text-[var(--teal)]">THÍCH</span>}
                      {drag < -30 && <span className="absolute right-3 top-3 rotate-12 rounded-lg border-2 border-[var(--coral)] px-2 py-0.5 font-black text-[var(--coral)]">BỎ QUA</span>}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 pt-14">
                        <b className="text-xl text-white">{candidate.name}, {candidate.age}</b>
                        <p className="text-sm text-white/85">{candidate.job} · {candidate.city}, {countryOf(candidate.country).name}</p>
                        <p className="text-sm text-white/75">{candidate.personality}. {candidate.green}; {candidate.red.toLowerCase()}.</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-4 py-4">
                      <button type="button" aria-label="Bỏ qua hồ sơ này" onClick={() => swipe(false)} className="grid h-14 w-14 place-items-center rounded-full bg-white/10 text-[var(--coral)] active:scale-90"><X size={24} /></button>
                      <button type="button" aria-label="Thích hồ sơ này" onClick={() => swipe(true)} className="grid h-16 w-16 place-items-center rounded-full bg-[var(--coral)] text-black active:scale-90"><Heart size={27} fill="currentColor" /></button>
                    </div>
                    <p className="text-center text-xs text-[var(--dim)]">Vuốt thẻ hoặc bấm nút. Match phụ thuộc ngoại hình, quan hệ và một chút may mắn.</p>
                  </>
                ) : (
                  <button type="button" onClick={newCandidate} className={`${btn} mt-6 bg-[var(--coral)] text-black`}><Heart size={17} /> Xem hồ sơ tiếp theo</button>
                )}
            </>
          )}

          {app === "social" && (
            <>
              <h2 className="py-2 text-xl font-black">Mạng xã hội</h2>
              <div className="space-y-2.5">
                {[
                  [`${game.city} hôm nay`, c.culture],
                  ["Thị trường việc làm 2026", "AI agent thay đổi mô tả công việc nhanh hơn trường đại học kịp cập nhật giáo trình. Người biết ra lệnh cho máy đang được săn đón."],
                  ["Bạn bè", partner ? `${partner.name} vừa đăng một tấm ảnh mà bạn là người chụp.` : "Ba người bạn cũ vừa cưới, hai người mua nhà, một người bỏ việc đi du lịch. Ai cũng có vẻ ổn trên mạng."],
                  ["Xu hướng", "Creator economy, xe điện, chăm sóc người cao tuổi và những nghề chưa có tên năm 2020."],
                ].map(([t, d]) => (
                  <article key={t} className="rounded-2xl bg-white/7 p-3.5">
                    <b className="text-sm">{t}</b><p className="text-sm leading-relaxed text-[#c6cddd]">{d}</p>
                  </article>
                ))}
              </div>
              <button type="button" onClick={() => update(g => {
                const viral = Math.random() < 0.16 + g.stats.fame / 350;
                applyFx(g, viral ? { fame: 9, happy: 7, money: 1200 } : { fame: 2, social: 2 });
                const m = viral ? "Bài đăng của bạn bùng nổ qua đêm. Người lạ tranh luận, nhãn hàng nhắn tin, bạn cũ bỗng nhớ ra bạn." : "Bạn đăng một khoảnh khắc thật của đời mình. Ít like, nhưng là của bạn.";
                log(g, m); return m;
              }, { act: "post" })} className={`${btn} mt-3 bg-[#c9a6f2] text-black`}><Camera size={16} /> Đăng khoảnh khắc của bạn</button>
            </>
          )}

          {app === "work" && (
            <>
              <h2 className="py-2 text-xl font-black">Công việc & tiền</h2>
              <div className="rounded-2xl bg-white/7 p-4">
                <p className="text-xs text-[var(--dim)]">Số dư</p>
                <p className={`num text-2xl font-black ${game.money < 0 ? "text-[var(--coral)]" : "text-[var(--teal)]"}`}>{moneyFmt(game.money, c)}</p>
                <p className="pt-1 text-sm text-[#c6cddd]">
                  {game.career ? `${careerOf(game.career.id)?.name} · ${LEVELS[game.career.level]} · ${moneyFmt(salaryOf(game), c)}/năm · hiệu suất ${game.career.perf}` : "Chưa có việc chính thức. Tab Nghề và thử thách Phỏng vấn đang chờ."}
                </p>
              </div>
              <div className="mt-2.5 space-y-2">
                {CAREERS.filter(j => game.edu >= j.edu - 1).slice(0, 5).map(j => (
                  <div key={j.id} className="rounded-2xl bg-white/7 p-3.5">
                    <b className="text-sm">{j.name}</b>
                    <p className="text-xs text-[var(--dim)]">{j.desc} Nguy cơ AI {j.aiRisk}% · ổn định {j.stability}%</p>
                  </div>
                ))}
              </div>
              <p className="pt-2 text-center text-xs text-[var(--dim)]">Ứng tuyển thật ở tab Nghề hoặc thử thách Phỏng vấn.</p>
            </>
          )}
        </div>
        <div className="flex items-center justify-around border-t border-white/10 px-4 pb-safe pt-2">
          <button type="button" onClick={() => setApp("home")} className="min-h-11 px-4 text-sm font-bold text-white/85">Màn hình chính</button>
          <button type="button" onClick={onClose} aria-label="Cất điện thoại" className="h-11 w-28 rounded-full bg-white/12 text-sm font-black">Cất máy</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Mini-interaction ---------------- */
function MiniGame({ kind, game, update, onClose }: {
  kind: Exclude<Mini, null>; game: Game; update: UpdateFn; onClose: () => void; openNpc: (id: string) => void;
}) {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState("");
  const [jobId, setJobId] = useState<string | null>(game.career?.id ?? null);
  const c = countryOf(game.country);
  const rel = mainRel(game) ?? game.rels.find(r => !r.ex);

  const finish = (ok: boolean, fn: (g: Game) => string) => {
    let msg = "";
    update(g => {
      ensureExtra(g);
      g.combo = ok ? (g.combo ?? 0) + 1 : 0;
      if (ok && (g.combo ?? 0) >= 3) applyFx(g, { happy: 4, fame: 2 });
      msg = fn(g);
      if (ok && (g.combo ?? 0) >= 3) msg += ` Combo x${g.combo} — bạn đang vào guồng!`;
      log(g, msg);
      return msg;
    }, { cost: 1, silent: true });
    setDone(msg);
  };

  if (done) return (
    <Sheet onClose={onClose}>
      <div className="p-5">
        <p className="text-[11px] font-black uppercase tracking-[.2em] text-[var(--accent)]">Kết quả</p>
        <p className="mt-2 text-[17px] leading-relaxed">{done}</p>
        <button type="button" onClick={onClose} className={`${btn} mt-5 bg-white text-black`}>Tiếp tục cuộc đời</button>
      </div>
    </Sheet>
  );

  if (kind === "planner") return <Planner game={game} finish={finish} onClose={onClose} />;
  if (kind === "invest") return <Invest game={game} finish={finish} onClose={onClose} />;

  if (kind === "interview" && !jobId) {
    const options = CAREERS.filter(j => game.edu >= j.edu - 1)
      .sort((a, b) => Math.abs(a.smart - game.stats.smart) - Math.abs(b.smart - game.stats.smart)).slice(0, 6);
    return (
      <Sheet onClose={onClose}>
        <div className="p-5">
          <h2 className="text-2xl font-black">Bạn phỏng vấn vị trí nào?</h2>
          <p className="pb-3 text-sm text-[var(--dim)]">Chọn một, rồi trả lời 3 câu hỏi thật. Trả lời hay chưa đủ — hồ sơ của bạn cũng bị soi.</p>
          <div className="space-y-2">
            {options.map(j => <Choice key={j.id} t={j.name} d={`${j.desc} Cần trí tuệ ~${j.smart}.`} onClick={() => setJobId(j.id)} />)}
          </div>
        </div>
      </Sheet>
    );
  }

  const job = careerOf(jobId ?? game.career?.id ?? "");
  const scripts: Record<string, { title: string; intro: string; rounds: { q: string; a: [string, number, string][] }[] }> = {
    interview: {
      title: game.career ? `Phỏng vấn thăng tiến — ${job?.name}` : `Phỏng vấn ${job?.name}`,
      intro: "Phòng họp kính, ba người phỏng vấn, một ly nước bạn chưa dám uống.",
      rounds: [
        { q: "“Kể về một lần bạn thất bại.”", a: [["Kể thật, nhận phần của mình và bài học", 3, "Trung thực có cấu trúc"], ["Biến nó thành thành tích trá hình", 1, "Họ nghe câu này mỗi ngày"], ["Đổ cho đội cũ", -2, "Cả phòng ghi chú"]] },
        { q: "“AI sẽ thay đổi nghề này thế nào, và bạn ở đâu trong đó?”", a: [["Nêu workflow cụ thể bạn đã tự động hóa", 3, "Bằng chứng, không khẩu hiệu"], ["Nói AI là tương lai, chung chung", 1, "An toàn nhưng nhạt"], ["Khẳng định nghề này không bị ảnh hưởng", -1, "Năm 2026 rồi"]] },
        { q: "“Vì sao chúng tôi nên chọn bạn thay vì ứng viên kinh nghiệm hơn?”", a: [["Chỉ đúng vấn đề của họ và cách bạn giải 90 ngày đầu", 3, "Kế hoạch thật"], ["Hứa sẽ làm việc chăm chỉ nhất", 1, "Ai cũng hứa vậy"], ["Hạ lương yêu cầu xuống thấp", 0, "Rẻ không phải lợi thế bền"]] },
      ],
    },
    crisis: {
      title: `Khủng hoảng ở ${job?.name ?? "công ty"}`,
      intro: "9:04 sáng. Hệ thống/khách hàng/lịch phát hành cùng đỏ lửa. Mọi người nhìn bạn.",
      rounds: [
        { q: "Thông tin còn thiếu nhưng phải hành động ngay.", a: [["Chặn thiệt hại trước, thông báo rõ điều chưa biết", 3, "Ưu tiên đúng"], ["Chờ đủ dữ liệu rồi mới quyết", 0, "Lửa không chờ"], ["Giấu sếp, tự sửa lặng lẽ", -2, "Nếu lộ thì gấp đôi"]] },
        { q: "Khách hàng lớn dọa hủy hợp đồng.", a: [["Gọi trực tiếp, nhận lỗi, đưa mốc khắc phục cụ thể", 3, "Niềm tin được cứu bằng sự thật"], ["Gửi email mẫu xin lỗi", 0, "Họ nhận ra mẫu"], ["Đổ cho nhà cung cấp", -1, "Họ không quan tâm"]] },
        { q: "Sự cố qua. Đội kiệt sức, sếp muốn báo cáo ngay.", a: [["Post-mortem không đổ lỗi + cho đội nghỉ bù", 3, "Hệ thống mạnh hơn, người còn ở lại"], ["Báo cáo đẹp, bỏ qua nguyên nhân gốc", 0, "Sẽ lặp lại"], ["Tìm một người chịu trách nhiệm", -2, "Đội mất niềm tin"]] },
      ],
    },
    date: {
      title: rel ? `Buổi hẹn với ${rel.name}` : "Buổi hẹn đầu",
      intro: rel ? `${rel.personality}. Ba khoảnh khắc nhỏ sẽ quyết định cả buổi tối.` : "Một người mới, ba khoảnh khắc nhỏ quyết định cả buổi tối.",
      rounds: [
        { q: "Đối phương kể một chuyện hơi buồn, rồi cười xòa.", a: [["Hỏi nhẹ: “Chuyện đó chắc không dễ?” và lắng nghe", 3, "Bạn nghe được phần không nói"], ["Đổi chủ đề cho vui", 0, "Cánh cửa khép lại"], ["Kể chuyện của mình buồn hơn", -2, "Không phải cuộc thi"]] },
        { q: "Điện thoại của bạn rung liên tục vì việc.", a: [["Tắt máy, úp xuống: “Tối nay anh/em ở đây.”", 3, "Sự hiện diện là thứ xa xỉ nhất 2026"], ["Liếc nhanh mỗi vài phút", -1, "Họ đếm được đấy"], ["Ra ngoài xử lý 20 phút", -2, "Buổi hẹn nguội lạnh"]] },
        { q: "Cuối buổi, hai bạn đứng ngập ngừng trước cửa.", a: [["“Anh/em muốn gặp lại. Thứ Năm này nhé?”", 3, "Rõ ràng và can đảm"], ["“Hôm nào rảnh thì nhắn nhé…”", 0, "Hôm nào là không bao giờ"], ["Cố hôn khi tín hiệu chưa rõ", -3, "Đồng thuận không phải đoán mò"]] },
      ],
    },
  };
  const s = scripts[kind]!;
  const r = s.rounds[round];

  const answer = (pts: number) => {
    const total = score + pts;
    if (round < s.rounds.length - 1) { setScore(total); setRound(round + 1); return; }
    if (kind === "interview") {
      const need = (job?.smart ?? 55) * 0.72;
      const power = game.stats.smart * 0.7 + game.stats.social * 0.18 + game.edu * 5 + total * 6 + ri(-8, 8);
      const ok = power > need + 22;
      finish(ok, g => {
        if (!ok) { applyFx(g, { stress: 8, happy: -4, smart: 2 }); return `“Chúng tôi sẽ liên lạc lại.” Bạn chưa đậu ${job?.name} lần này — nhưng biết chính xác khoảng trống của mình là gì.`; }
        if (g.career && g.career.id === job?.id) {
          g.career.level = Math.min(5, g.career.level + 1); g.career.perf = 62;
          applyFx(g, { happy: 13, fame: 5 });
          return `Bạn được thăng lên ${LEVELS[g.career.level]}! Lương mới ${moneyFmt(salaryOf(g), c)}/năm. Buổi phỏng vấn đó đáng từng phút chuẩn bị.`;
        }
        g.career = { id: job!.id, level: game.age > 27 && game.stats.smart > job!.smart + 12 ? 2 : game.age > 23 ? 1 : 0, years: 0, perf: 66 };
        applyFx(g, { happy: 14, stress: 5, fame: 3 });
        return `Lời mời chính thức: ${job?.name}, ${LEVELS[g.career.level]}, ${moneyFmt(salaryOf(g), c)}/năm. Bạn ký trong lúc tay vẫn hơi run.`;
      });
    } else if (kind === "crisis") {
      const ok = total >= 6;
      finish(ok, g => {
        if (g.career) g.career.perf = clamp(g.career.perf + (ok ? 5 : -4));
        applyFx(g, ok ? { fame: 6, money: 2800, stress: 6, happy: 8 } : { stress: 16, happy: -7 });
        return ok
          ? "Bạn là người giữ cái đầu lạnh khi mọi thứ cháy. Thưởng nóng, và quan trọng hơn: từ nay phòng họp nhìn bạn khác hẳn."
          : "Khủng hoảng qua đi nhưng để lại vết. Sếp ghi nhớ, đội cũng vậy. Bạn cần một năm để gỡ lại.";
      });
    } else {
      const ok = total >= 6;
      let npcId = rel?.id ?? "";
      finish(ok, g => {
        let npc = g.rels.find(x => x.id === npcId);
        if (!npc) { npc = genNpc(g); g.rels.push(npc); npcId = npc.id; }
        applyFx(g, ok ? { attraction: 16, trust: 13, intimacy: 10, compat: 8, happy: 12 } : { attraction: -6, trust: -4, stress: 7, happy: -4 }, npc);
        if (ok && npc.stage < 2) npc.stage = 2;
        return ok
          ? `Buổi hẹn với ${npc.name} kéo dài đến khi quán đóng cửa. Trên đường về, điện thoại đã sáng: “Thứ Năm nhé?”`
          : `Buổi hẹn với ${npc.name} không tệ, chỉ là không có tia lửa. Đôi khi đọc sai tín hiệu cũng là một bài học.`;
      });
      void npcId;
    }
  };

  return (
    <Sheet onClose={onClose}>
      {kind === "date" && rel && (
        <Character3D appearance={rel.appearance} age={rel.age} female={rel.female} sky={countryOf(rel.country).sky}
          seed={[...rel.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7)} wealth={1} lowQuality={game.lowQuality} height={240} scene="cafe" pose="talk"
          npc={undefined} />
      )}
      <div className="p-5">
        <p className="text-[11px] font-black uppercase tracking-[.2em] text-[var(--accent)]">Vòng {round + 1}/{s.rounds.length} · điểm {score}</p>
        <h2 className="mt-1 text-2xl font-black leading-tight">{s.title}</h2>
        <p className="pt-1.5 text-sm text-[var(--dim)]">{round === 0 ? s.intro : "Quyết định tiếp theo."}</p>
        <div className="my-4 flex gap-1.5">
          {s.rounds.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= round ? "bg-[var(--accent)]" : "bg-white/12"}`} />)}
        </div>
        {r && (
          <>
            <p className="pb-3 text-[17px] font-semibold leading-relaxed">{r.q}</p>
            <div className="space-y-2">
              {r.a.map(([t, pts, d]) => <Choice key={t} t={t} d={d} onClick={() => answer(pts)} />)}
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}

function Planner({ finish, onClose }: { game: Game; finish: (ok: boolean, fn: (g: Game) => string) => void; onClose: () => void }) {
  const [v, setV] = useState({ work: 3, health: 2, love: 2, learn: 2, fun: 1 });
  const total = Object.values(v).reduce((a, b) => a + b, 0);
  const rows: [keyof typeof v, string, string][] = [
    ["work", "Công việc", "Hiệu suất, tiền — và stress"], ["health", "Sức khỏe", "Ngủ, tập, ăn như người lớn"],
    ["love", "Tình cảm & bạn bè", "Người ở lại khi mọi thứ đổi thay"], ["learn", "Học & AI", "Lợi thế dài hạn"],
    ["fun", "Chơi thật sự", "Không tối ưu hóa, chỉ sống"],
  ];
  return (
    <Sheet onClose={onClose}>
      <div className="p-5">
        <h2 className="text-2xl font-black">Tuần của bạn</h2>
        <p className="pb-3 text-sm text-[var(--dim)]">10 điểm năng lượng cho cả một năm sống theo lịch này. Đã dùng <b className={total > 10 ? "text-[var(--coral)]" : "text-[var(--teal)]"}>{total}/10</b>. Mọi thứ bạn không nuôi sẽ tự héo.</p>
        <div className="space-y-3.5">
          {rows.map(([k, t, d]) => (
            <label key={k} className="block">
              <span className="flex items-baseline justify-between"><b>{t}</b><span className="num font-black text-[var(--accent)]">{v[k]}</span></span>
              <span className="block text-xs text-[var(--dim)]">{d}</span>
              <input aria-label={`Năng lượng cho ${t}`} type="range" min={0} max={6} value={v[k]}
                onChange={e => setV(p => ({ ...p, [k]: +e.target.value }))} className="w-full" />
            </label>
          ))}
        </div>
        <button type="button" disabled={total !== 10} onClick={() => finish(v.health >= 2 && v.work <= 5, g => {
          if (g.career) g.career.perf = clamp(g.career.perf + v.work * 5 - 6);
          const rel = mainRel(g);
          applyFx(g, {
            stress: v.work * 5 - v.health * 4 - v.fun * 3 - 4,
            health: v.health * 5 - 4, smart: v.learn * 4 - 1,
            happy: v.fun * 4 + v.love * 3 - (v.work >= 6 ? 8 : 0),
            social: v.love * 4 - 3, money: v.work * 900 - v.fun * 500,
            ...(rel ? { trust: v.love * 5 - 5, intimacy: v.love * 4 - 4 } : {}),
          }, rel);
          return v.work >= 6
            ? "Một năm cày như máy. Sự nghiệp lên, nhưng cơ thể và những người thân bắt đầu gửi hóa đơn."
            : v.health === 0
              ? "Lịch của bạn không có chỗ cho cơ thể. Cơ thể tự lấy chỗ bằng một trận ốm dài."
              : "Một năm cân bằng hiếm có: việc tiến, người thân còn nhận ra bạn, và bạn vẫn còn sức để vui.";
        })} className={`${btn} mt-5 bg-[var(--accent)] text-[var(--on-accent)]`}>
          {total === 10 ? "Sống theo lịch này cả năm" : `Cần đúng 10 điểm (đang ${total})`}
        </button>
      </div>
    </Sheet>
  );
}

function Invest({ game, finish, onClose }: { game: Game; finish: (ok: boolean, fn: (g: Game) => string) => void; onClose: () => void }) {
  const [pct, setPct] = useState(30);
  const [revealed, setRevealed] = useState(false);
  const series = useMemo(() => {
    let s = Math.abs(game.seed * 31 + game.year * 977) % 2147483647;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const drift = (rnd() - 0.42) * 2.2;
    let v = 100;
    return Array.from({ length: 36 }, (_, i) => {
      v = Math.max(38, v + drift + (rnd() - 0.5) * 11 + (i === 26 ? (rnd() > 0.5 ? 16 : -18) : 0));
      return v;
    });
  }, [game.seed, game.year]);
  const visible = revealed ? series : series.slice(0, 22);
  const min = Math.min(...series) - 6, max = Math.max(...series) + 6;
  const pts = visible.map((v, i) => `${(i / 35) * 340 + 6},${128 - ((v - min) / (max - min)) * 112}`).join(" ");
  const change = (series[35]! / series[21]! - 1);
  const c = countryOf(game.country);
  const amount = Math.round(Math.max(0, game.money) * pct / 100);

  const place = (mode: "safe" | "hold" | "leverage" | "short") => {
    setRevealed(true);
    setTimeout(() => finish(
      mode === "short" ? change < 0 : mode === "safe" ? true : change > 0,
      g => {
        const mult = mode === "safe" ? 0.07 : mode === "hold" ? change : mode === "leverage" ? change * 2.4 - 0.04 : -change * 1.4;
        const gain = Math.round(amount * mult);
        applyFx(g, { moneyExact: gain, stress: gain < 0 ? 13 : 3, happy: gain > 0 ? 8 : -7, smart: 2 });
        return `Thị trường ${change >= 0 ? "tăng" : "giảm"} ${Math.abs(Math.round(change * 100))}% sau điểm bạn vào lệnh. ` +
          (gain >= 0 ? `Bạn lời ${moneyFmt(gain, c)}. Kỷ luật hay may mắn — tài khoản không phân biệt, nhưng bạn nên.` : `Bạn lỗ ${moneyFmt(-gain, c)}. Biểu đồ không nợ ai một lời xin lỗi.`);
      }), 1100);
  };

  return (
    <Sheet onClose={onClose}>
      <div className="p-5">
        <h2 className="text-2xl font-black">Sàn đầu tư {game.year}</h2>
        <p className="text-sm text-[var(--dim)]">Chỉ số công nghệ/AI đến hôm nay. Phần còn lại của năm chưa ai biết — kể cả người bán khóa học.</p>
        <div className="mt-3 rounded-3xl bg-[#0b101f] p-3">
          <svg viewBox="0 0 352 140" className="w-full" role="img" aria-label="Biểu đồ chỉ số thị trường">
            {[20, 55, 90, 125].map(y => <line key={y} x1="0" x2="352" y1={y} y2={y} stroke="#ffffff14" />)}
            <polyline points={pts} fill="none" stroke={series[21]! >= series[0]! ? "#3ec6b8" : "#f06a6a"} strokeWidth="2.6" strokeLinejoin="round" />
            {!revealed && <line x1={(21 / 35) * 340 + 6} x2={(21 / 35) * 340 + 6} y1="6" y2="134" stroke="#e8a33d" strokeDasharray="4 4" />}
          </svg>
          <p className="num flex justify-between text-xs text-[var(--dim)]">
            <span>Đầu năm 100</span><span className="font-bold text-[var(--accent)]">Hôm nay {Math.round(series[21]!)}</span>
            <span>{revealed ? `Cuối năm ${Math.round(series[35]!)}` : "Cuối năm ?"}</span>
          </p>
        </div>
        <label className="mt-4 flex items-center gap-3 text-sm">
          <PiggyBank size={16} className="shrink-0 text-[var(--accent)]" />
          <span className="w-28 shrink-0">Đặt {pct}% tiền</span>
          <input aria-label="Phần trăm tiền đầu tư" type="range" min={5} max={80} step={5} value={pct} onChange={e => setPct(+e.target.value)} className="min-w-0 flex-1" />
          <b className="num shrink-0">{moneyFmt(amount, c)}</b>
        </label>
        <div className="mt-4 space-y-2">
          <Choice t="Quỹ an toàn + trái phiếu" d="Lãi nhỏ, ngủ ngon" onClick={() => place("safe")} />
          <Choice t="Mua và giữ chỉ số" d="Theo thị trường, không đòn bẩy" onClick={() => place("hold")} hot />
          <Choice t="Đòn bẩy x2,4 vào AI" d="Đúng thì đổi đời, sai thì cháy" onClick={() => place("leverage")} />
          <Choice t="Bán khống — bong bóng sắp vỡ" d="Chống lại cả thị trường" onClick={() => place("short")} />
        </div>
        {game.money <= 0 && <p className="pt-3 text-sm font-semibold text-[var(--coral)]">Bạn đang âm tiền — sàn vẫn cho xem, nhưng không có gì để đặt.</p>}
      </div>
    </Sheet>
  );
}
