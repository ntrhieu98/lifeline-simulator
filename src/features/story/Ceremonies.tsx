// Sự kiện đời sống: hôn lễ, đám tang, sinh nhật, tân gia, giỗ/tưởng niệm.
// Kế hoạch thật — quy mô/ngân sách/khách RSVP/nghi lễ theo văn hóa/dress
// code — rồi diễn ra nhiều beat có sự cố, quà mừng/phúng điếu và ký ức.
import { useEffect, useState } from "react";
import { music, type MusicScene } from "@/services/music";
import { CTX } from "@/components/Character3D";
import { OUTFIT_ART, PLATES } from "@/art/outfitArt";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { mainRel } from "@/game/relationships";
import { applyFx, fxText } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

type Kind = { id: string; label: string; img: string; base: number; dress: string; desc: (g: Game) => string;
  beats: { t: string; a: [string, string, Record<string, number>]; b: [string, string, Record<string, number>] }[] };
const KINDS: Kind[] = [
  { id: "cuoi", label: "💍 Hôn lễ", img: PLATES["wedding-guest"]!, base: 6000, dress: "Trang trọng — khách không mặc trắng",
    desc: g => { const p = mainRel(g); return g.marriage ? `Tiệc kỷ niệm ngày cưới của bạn và ${g.marriage.name} (cưới năm ${g.marriage.year}) — hai dòng họ lại ngồi cùng một bàn.` : p && p.stage >= 3 ? `Đám cưới của người thân — bạn lo chính. Đám cưới của chính bạn và ${p.name} đi qua luồng Hôn lễ 9 bước ở tab Quan hệ (nhẫn, gia đình hai bên, đăng ký), không tắt ngang ở đây.` : "Đám cưới của người thân — bạn là người lo chính, từ thiệp tới mâm cỗ."; },
    beats: [
      { t: "Nghi lễ theo văn hóa nào?", a: ["Truyền thống: gia tiên, trầu cau, áo dài", "Ông bà hai bên rưng rưng. Tấm ảnh lễ gia tiên sẽ treo trong nhà mấy chục năm.", { happy: 8, social: 8 }],
        b: ["Hiện đại: vow riêng, sân vườn, nhạc sống", "Lời thề tự viết làm cả sân lặng đi rồi vỗ tay thật lâu.", { happy: 9, fame: 5 }] },
      { t: "Sự cố: mưa bất chợt ngay giờ đón khách", a: ["Dựng lều dự phòng, phát ô đẹp", "Khách cười xòa, ảnh cưới dưới mưa hóa ra đẹp nhất album.", { happy: 6, money: -400 }],
        b: ["Dời vào trong, cắt bớt chương trình", "Ấm cúng hơn dự tính. Ai cũng ở lại tới cuối.", { happy: 5, social: 4 }] },
      { t: "Khoảnh khắc cuối tiệc", a: ["Nhảy với cha mẹ hai bên", "Mẹ khóc, bố giả vờ không khóc. Cả họ quay video.", { happy: 10, social: 7 }],
        b: ["Phát biểu cảm ơn thật lòng", "Bạn nhắc tên từng người đã giúp. Uy tín trong họ tăng một bậc.", { fame: 6, social: 7 }] },
    ] },
  { id: "tang", label: "🕯 Đám tang / tưởng niệm", img: PLATES["cathedral-modest"]!, base: 2500, dress: "Đen/trắng kín đáo, không trang sức lòe loẹt",
    desc: g => { const d = deceasedOf(g); return d ? `${d.deathYear === g.year || d.deathYear === g.year - 1 ? `Tang lễ và tưởng niệm ${d.name} (mất năm ${d.deathYear})` : `Lễ tưởng niệm ${d.name} (mất năm ${d.deathYear})`} — bạn lo chu toàn, vì việc buồn nhất cũng là việc người lớn phải làm cho đàng hoàng.` : "Gia đình bạn chưa có người thân nào qua đời trong gia phả — không có tang lễ nào để tổ chức, và đó là điều đáng mừng."; },
    beats: [
      { t: "Nghi thức tiễn đưa", a: ["Theo truyền thống gia đình, đủ lễ", "Họ hàng xa gần đều về. Người đi được tiễn trong sự trang nghiêm.", { social: 8, stress: -4 }],
        b: ["Giản dị, ấm áp, kể chuyện đời người ấy", "Tiếng cười xen nước mắt khi nhớ những chuyện cũ. Đó cũng là một cách tiễn đưa đẹp.", { happy: 3, social: 7 }] },
      { t: "Họ hàng bất đồng về chi phí", a: ["Bạn đứng ra lo phần lớn, minh bạch sổ sách", "Mọi người nể. Tiền phúng điếu được ghi rõ từng khoản.", { social: 7, money: -600 }],
        b: ["Họp họ chia đều, rõ ràng từ đầu", "Căng một lúc rồi êm. Gia đình vẫn là gia đình.", { social: 4, stress: 4 }] },
      { t: "Sau tang lễ", a: ["Lập bàn thờ / góc tưởng niệm tử tế", "Mỗi giỗ, cả nhà lại có một nơi để về.", { happy: 4, social: 5 }],
        b: ["Quyên góp phần phúng điếu dư", "Tên người ấy sống tiếp trong một việc tốt.", { fame: 5, happy: 5 }] },
    ] },
  { id: "tiec", label: "🎂 Tiệc sinh nhật / kỷ niệm", img: CTX["birthday-family"]!, base: 900, dress: "Đẹp và vui — nhân vật chính rực nhất",
    desc: g => `Một buổi tiệc ở ${g.city} do bạn chủ trì: bạn bè, gia đình, và một đêm đáng nhớ.`,
    beats: [
      { t: "Chủ đề buổi tiệc", a: ["Sân thượng đèn dây, nhạc sống", "Ảnh đẹp tới mức ai cũng đăng. Bạn là chủ nhà được nhớ nhất năm.", { happy: 9, fame: 6 }],
        b: ["Cơm nhà ấm cúng, món tủ của mẹ", "Không sang mà ai cũng xin công thức. Hạnh phúc có mùi bếp nhà.", { happy: 8, social: 7 }] },
      { t: "Khách không mời mà đến — người cũ", a: ["Đón tiếp lịch sự, giữ ranh giới", "Trưởng thành là vậy. Buổi tiệc không hề hỏng.", { social: 6, smart: 3 }],
        b: ["Kéo ra ngoài nói chuyện riêng", "Một chương cũ được khép lại đàng hoàng, ngay trong đêm tiệc.", { happy: 5, stress: -6 }] },
      { t: "Cuối đêm", a: ["Karaoke tới khuya", "Giọng ai cũng khàn, kỷ niệm thì đầy.", { happy: 9, health: -2 }],
        b: ["Trà nóng và chuyện đời", "Những cuộc trò chuyện thật nhất thường ở cuối tiệc.", { social: 8, happy: 6 }] },
    ] },
  { id: "tan-gia", label: "🏠 Tân gia / khai trương", img: CTX["penthouse"]!, base: 1400, dress: "Smart casual sáng màu",
    desc: () => "Nhà mới hoặc việc mới — mâm cúng, khách khứa và lời chúc làm ăn phát đạt.",
    beats: [
      { t: "Mở đầu thế nào?", a: ["Cúng tân gia đủ lễ, mời cả xóm", "Hàng xóm từ nay là người quen. Nhà có hơi người ngay ngày đầu.", { social: 8, happy: 6 }],
        b: ["Open house hiện đại, bạn bè thân", "Gọn, đẹp, đúng người. Quà tân gia chất đầy một góc.", { happy: 7, fame: 3 }] },
      { t: "Khách đông hơn RSVP gấp đôi", a: ["Gọi thêm đồ ăn, mở rộng bàn", "Chật mà vui. Chủ nhà giỏi là chủ nhà không để ai đói.", { money: -350, social: 7 }],
        b: ["Buffet đứng, nhạc lên", "Hóa thành tiệc đứng sang chảnh ngoài dự tính.", { happy: 6, fame: 4 }] },
      { t: "Lời chúc đáng nhớ nhất", a: ["Ông bà dặn: nhà là nơi để về", "Bạn ghi câu ấy vào sổ. Sau này sẽ cần.", { happy: 7 }],
        b: ["Bạn thân tặng cây phong thủy", "Cái cây ấy lớn cùng nhà bạn nhiều năm.", { happy: 5, social: 4 }] },
    ] },
  { id: "gio", label: "🏮 Giỗ / họp họ", img: CTX["family-dinner"]!, base: 500, dress: "Lịch sự, kín đáo",
    desc: () => "Ngày giỗ và họp họ: mâm cỗ, gia phả được lôi ra, và những câu chuyện chỉ kể ngày này.",
    beats: [
      { t: "Bạn nhận phần việc nào?", a: ["Lo mâm cỗ chính", "Các bà các mẹ gật gù: đứa này lớn thật rồi.", { social: 8, happy: 5 }],
        b: ["Chụp ảnh và ghi lại gia phả", "Bạn lưu được những cái tên sắp bị quên. Cả họ cảm ơn.", { smart: 5, social: 7 }] },
      { t: "Câu hỏi quen thuộc: bao giờ lấy vợ/chồng, lương bao nhiêu?", a: ["Cười và trả lời khéo", "Bạn qua ải họ hàng với điểm tuyệt đối.", { social: 6 }],
        b: ["Chuyển hướng sang chuyện của các bác", "Hóa ra đời các bác còn kịch tính hơn phim.", { happy: 6, smart: 3 }] },
      { t: "Cuối buổi", a: ["Ở lại dọn dẹp tới cuối", "Người ở lại cuối luôn được thương nhất.", { social: 7, health: -1 }],
        b: ["Đưa ông bà về tận nhà", "Trên đường, ông kể chuyện chưa từng kể ai.", { happy: 8, social: 6 }] },
    ] },
];
const SCALES = [
  { id: "am-cung", label: "Ấm cúng · 20 khách", x: 0.55, guests: 20 },
  { id: "vua", label: "Đàng hoàng · 80 khách", x: 1, guests: 80 },
  { id: "lon", label: "Lớn · 200+ khách", x: 2.4, guests: 220 },
] as const;

/** Nhịp đời thật: không ai tổ chức cưới/tang/tân gia mỗi 12 ngày. */
const CEREMONY_CD: Record<string, { days: number; why: string }> = {
  cuoi: { days: 300, why: "một đám cưới lớn trong họ vừa xong — cả nhà còn đang trả lễ và hồi sức" },
  tang: { days: 180, why: "gia đình vừa lo một tang lễ/tưởng niệm lớn; giỗ thường ở mục Giỗ / họp họ" },
  tiec: { days: 90, why: "bạn vừa chủ trì một buổi tiệc lớn — khách và ví tiền đều cần khoảng nghỉ" },
  "tan-gia": { days: 365, why: "tân gia/khai trương là cột mốc năm, không phải tiệc hàng quý" },
  gio: { days: 300, why: "giỗ chính mỗi năm một lần; năm sau cả họ lại về" },
};
const CEREMONY_BGM: Record<string, MusicScene> = { cuoi: "wedding", tang: "funeral", tiec: "party", "tan-gia": "festival", gio: "festival" };
const lastCeremony = (g: Game, id: string) => Math.max(-1e9, ...g.flags.filter(f => f.startsWith(`ceremony:${id}@`)).map(f => +(f.split("@")[1] ?? 0)));
/** Người đã khuất thật trong gia phả — tang lễ không bịa người chết. */
export const deceasedAll = (g: Game) => (g.familyTree?.people ?? [])
  .filter(x => x.deathYear && x.id !== g.familyTree?.selfId)
  .sort((a, b) => (b.deathYear ?? 0) - (a.deathYear ?? 0));
export const deceasedOf = (g: Game) => deceasedAll(g)[0];

export function Ceremonies({ game, update }: { game: Game; update: UpdateFn }) {
  const [kind, setKind] = useState<Kind | null>(null);
  const [scale, setScale] = useState<(typeof SCALES)[number]>(SCALES[1]);
  const [step, setStep] = useState(-1); // -1 kế hoạch, 0..2 beat, 3 tổng kết
  const [notes, setNotes] = useState<string[]>([]);
  const [mournId, setMournId] = useState<string>("");
  const c = countryOf(game.country);
  useEffect(() => () => music.release(), []);
  if (game.age < 13) return null;
  const cdLeft = (id: string) => Math.max(0, (CEREMONY_CD[id]?.days ?? 0) - (gameDay(game) - lastCeremony(game, id)));
  const blockedWhy = (id: string) => id === "tang" && !deceasedOf(game) ? "Chưa có người thân nào qua đời trong gia phả."
    : cdLeft(id) > 0 ? `Chưa tới kỳ: còn ${cdLeft(id)} ngày game — ${CEREMONY_CD[id]?.why}.` : null;
  const close = () => { music.release(); setKind(null); setStep(-1); setNotes([]); };
  const cost = kind ? Math.round(kind.base * scale.x * c.cost) : 0;

  const start = () => {
    if (!kind) return;
    // Kiểm tra TRƯỚC khi đồng hồ chạy: thiếu tiền/chưa tới kỳ không mất 12 ngày.
    const why = blockedWhy(kind.id);
    if (why) { setNotes([why]); return; }
    if (game.money < cost) { setNotes([`Ngân sách ${moneyFmt(cost, c)} vượt khả năng hiện tại (bạn có ${moneyFmt(game.money, c)}) — giảm quy mô hoặc để dành thêm. Đồng hồ không chạy vì cú bấm này.`]); return; }
    let msg = "";
    const ok = update(g => {
      applyFx(g, { moneyExact: -cost });
      g.flags.push(`ceremony:${kind.id}@${gameDay(g)}`);
      const rsvp = Math.round(scale.guests * (0.78 + Math.random() * 0.2));
      const named = [...g.rels.filter(r => !r.ex).map(r => r.name),
        ...(g.familyTree?.people ?? []).filter(x => !x.deathYear && x.id !== g.familyTree?.selfId).sort((a, b) => b.closeness - a.closeness).map(x => x.name)]
        .filter((n, i, a) => a.indexOf(n) === i).slice(0, 4);
      msg = `Thiệp đã gửi, ${rsvp}/${scale.guests} khách xác nhận RSVP${named.length ? ` — trong đó có ${named.join(", ")}` : ""}. Địa điểm, tiệc, hoa và nhạc đã chốt — dress code: ${kind.dress.toLowerCase()}.`;
      const mourn = kind.id === "tang" ? deceasedAll(g).find(x => x.id === mournId) ?? deceasedOf(g) : null;
      if (mourn) msg = `Lễ tưởng niệm ${mourn.name} (${mourn.birthYear}–${mourn.deathYear}). ${msg}`;
      log(g, `${kind.label}: ${msg}`, "year");
      return "";
    }, { act: "ceremony", silent: true });
    // update bị chặn (chống bấm đúp/cooldown) thì lễ KHÔNG được diễn ra
    // miễn phí: không trừ tiền, không chạy đồng hồ, không sang diễn biến.
    if (!ok || !msg) { setNotes(["Cú bấm vừa rồi chưa được ghi nhận (bấm quá nhanh sau sự kiện trước). Chưa trừ tiền, đồng hồ chưa chạy — bấm lại sau một nhịp."]); return; }
    setNotes([msg]); setStep(0);
  };
  const choose = (ch: [string, string, Record<string, number>]) => {
    if (!kind) return;
    let fxS = "";
    update(g => { fxS = fxText(applyFx(g, ch[2]), c, true); log(g, `${kind.label} — ${ch[1]}`); return ""; }, { silent: true });
    setNotes(n => [...n, `${ch[1]} ${fxS}`]);
    if (step + 1 >= kind.beats.length) {
      update(g => {
        const gifts = Math.round(cost * (kind.id === "cuoi" ? 0.72 : kind.id === "tang" ? 0.55 : 0.35) * (0.8 + Math.random() * 0.5));
        applyFx(g, { moneyExact: gifts });
        if (!g.flags.some(f => f.startsWith("hook:ve-nha"))) g.flags.push(`hook:ve-nha@${gameDay(g)}`);
        const m = `${kind.id === "tang" ? "Tiền phúng điếu" : "Quà mừng và phong bì"}: ${moneyFmt(gifts, c)} — ghi sổ rõ ràng, sau này đi lại cho phải phép. Ký ức này sẽ còn quay lại trong những ngày họp mặt.`;
        log(g, m, "win"); setNotes(n => [...n, m]);
        return "";
      }, { silent: true });
      setStep(3);
    } else setStep(step + 1);
  };

  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-black">Sự kiện đời sống</h2>
          <p className="text-xs text-[var(--dim)]">Hôn lễ, đám tang, tiệc, tân gia, giỗ — ngân sách, RSVP, nghi lễ, sự cố và ký ức thật.</p>
        </div>
        {kind && <button type="button" onClick={close} className="min-h-10 rounded-full bg-white/8 px-3.5 text-xs font-bold">← Mọi sự kiện</button>}
      </div>
      {!kind ? (
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {KINDS.filter(k => game.age >= 18 || k.id === "gio" || k.id === "tiec").map(k => (
            <button key={k.id} type="button" onClick={() => { setKind(k); setStep(-1); setNotes([]); music.unlock(); music.hold(CEREMONY_BGM[k.id] ?? "family"); }} className="group relative overflow-hidden rounded-2xl text-left">
              <img src={k.img} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.04]" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent px-2.5 pb-2 pt-7 text-[13px] font-black leading-tight text-white">{k.label}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-3">
          <img src={OUTFIT_ART.find(a => a.category === "ceremony" && a.event === ({ cuoi: "wedding", tang: "funeral", tiec: "birthday", "tan-gia": "housewarming", gio: "gio_memorial" } as Record<string,string>)[kind.id])?.img ?? kind.img} alt={kind.label} className="aspect-[16/9] w-full rounded-2xl object-cover" />
          <h3 className="pt-3 text-lg font-black">{kind.label}</h3>
          <p className="text-sm text-[var(--dim)]">{kind.desc(game)}</p>
          {notes.map((n, i) => <p key={i} className="mt-2 rounded-2xl bg-white/[.05] px-3.5 py-2.5 text-sm leading-relaxed">{n}</p>)}
          {step === -1 && (
            <>
              {kind.id === "tang" && deceasedAll(game).length > 1 && (
                <label className="mt-3 block text-xs font-bold">Tưởng niệm ai?
                  <select aria-label="Chọn người được tưởng niệm" value={mournId || deceasedAll(game)[0]!.id}
                    onChange={e => setMournId(e.target.value)}
                    className="mt-1 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-sm font-bold">
                    {deceasedAll(game).map(x => <option key={x.id} value={x.id}>{x.name} — mất năm {x.deathYear}{x.job ? ` · ${x.job}` : ""}</option>)}
                  </select>
                </label>
              )}
              <div className="mt-3 grid grid-cols-3 gap-2">
                {SCALES.map(s => (
                  <button key={s.id} type="button" aria-pressed={scale.id === s.id} onClick={() => setScale(s)}
                    className={`min-h-12 rounded-2xl px-2 text-xs font-black ${scale.id === s.id ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{s.label}</button>
                ))}
              </div>
              {blockedWhy(kind.id) && <p className="mt-3 rounded-2xl bg-[var(--coral)]/12 px-3.5 py-2.5 text-sm font-bold">{blockedWhy(kind.id)}</p>}
              <p className="num pt-2 text-sm">Ngân sách dự kiến <b className="text-[var(--accent)]">{moneyFmt(cost, c)}</b> · dress code: {kind.dress}</p>
              <button type="button" onClick={start} disabled={!!blockedWhy(kind.id)} className="mt-3 min-h-14 w-full rounded-2xl bg-[var(--accent)] font-black text-[var(--on-accent)] disabled:opacity-40">{blockedWhy(kind.id) ? "Chưa thể tổ chức lúc này" : "Gửi thiệp & tổ chức"}</button>
            </>
          )}
          {step >= 0 && step < kind.beats.length && (
            <div className="mt-3">
              <p className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">Diễn biến {step + 1}/{kind.beats.length}</p>
              <h4 className="pt-1 font-black">{kind.beats[step]!.t}</h4>
              <div className="mt-2 space-y-2">
                {[kind.beats[step]!.a, kind.beats[step]!.b].map(ch => (
                  <button key={ch[0]} type="button" onClick={() => choose(ch)}
                    className="min-h-13 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-left font-bold leading-snug hover:border-[var(--accent)]/70">{ch[0]}</button>
                ))}
              </div>
            </div>
          )}
          {step === 3 && (
            <button type="button" onClick={close} className="mt-3 min-h-12 w-full rounded-2xl bg-white/9 font-black">Khép lại sự kiện</button>
          )}
        </div>
      )}
    </section>
  );
}
