// Đi đâu · mặc gì: trang phục theo bối cảnh có dress-code và hậu quả thật.
// Gợi cảm chỉ 18+ và đúng chỗ (biển/bar/tiệc), chùa/nhà thờ luôn kín đáo;
// dưới 18 chỉ bối cảnh đúng tuổi. Hình cảnh là plate bối cảnh + người gặp,
// identity chính của nhân vật vẫn là avatar painted của bạn.
import { useState } from "react";
import { OUTFIT_ART, PLATES, isSoloPhotoId } from "@/art/outfitArt";
import { CTX } from "@/components/Character3D";
import { Avatar2D } from "@/components/Avatar2D";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { genNpc } from "@/game/npc";
import { applyFx, fxText } from "@/game/stats";
import type { Game, Npc, UpdateFn } from "@/game/types";
import cuteBeach from "@/assets/outfit/cute-beach-cafe.webp";
import cuteBook from "@/assets/outfit/cute-book-cafe.webp";
import cuteBirthday from "@/assets/outfit/cute-birthday.webp";
import cuteBlossom from "@/assets/outfit/cute-blossom.webp";

type Ctx = { id: string; label: string; img: string; events: string[]; code: "kinh-dao" | "boi" | "glam" | "sport" | "formal" | "smart" | "cute";
  right: string; adult?: boolean; desc: string; cost: number };
const CONTEXTS: Ctx[] = [
  { id: "bien", label: "🏖 Biển & hồ bơi", img: PLATES["beach-swim"]!, events: ["beach", "pool"], code: "boi", adult: true, cost: 120,
    right: "Đồ bơi đẹp + khăn choàng, mũ rộng vành", desc: "Nắng, nước turquoise và những người biết tận hưởng mùa hè." },
  { id: "chua", label: "🛕 Đi chùa", img: PLATES["pagoda-aodai"]!, events: ["temple", "lunar-new-year"], code: "kinh-dao", cost: 30,
    right: "Áo dài / đồ dài tay kín đáo, màu nhã", desc: "Khói hương, sân chùa yên và một buổi sáng chậm lại." },
  { id: "nha-tho", label: "⛪ Nhà thờ", img: PLATES["cathedral-modest"]!, events: ["church", "christmas"], code: "kinh-dao", cost: 30,
    right: "Váy/âu phục kín vai, lịch sự", desc: "Kính màu, tiếng chuông và sự trang nghiêm." },
  { id: "hen-ho", label: "🌹 Hẹn hò sân thượng", img: PLATES["rooftop-date"]!, events: ["date", "rooftop", "valentine", "dinner"], code: "glam", adult: true, cost: 260,
    right: "Đầm lụa / sơ mi may đo, thơm và vừa vặn", desc: "Thành phố lên đèn dưới chân, câu chuyện không muốn kết thúc." },
  { id: "bar", label: "🍸 Bar đêm", img: PLATES["nightclub-femme"]!, events: ["nightclub", "party", "evening"], code: "glam", adult: true, cost: 300,
    right: "Cocktail dress / đen toàn tập, giày đẹp", desc: "Nhạc, ánh tím và những ánh nhìn biết mình muốn gì." },
  { id: "casino", label: "🎰 Casino gala", img: PLATES["casino-gala"]!, events: ["casino", "gala"], code: "formal", adult: true, cost: 500,
    right: "Dạ hội nhung / tuxedo, trang sức vừa đủ", desc: "Thảm đỏ, bàn roulette và khí chất người thắng." },
  { id: "cruise", label: "🛳 Du thuyền", img: PLATES["cruise-gown"]!, events: ["cruise", "yacht"], code: "glam", adult: true, cost: 700,
    right: "Dạ hội boong tàu, gió biển và hoàng hôn", desc: "Một tối trên biển, xa mọi lịch trình." },
  { id: "cuoi", label: "💐 Tiệc cưới", img: PLATES["wedding-guest"]!, events: ["wedding", "birthday"], code: "formal", cost: 200,
    right: "Đồ dự tiệc đẹp — tuyệt đối không trắng hơn cô dâu", desc: "Đèn dây, nhạc và hạnh phúc lây lan." },
  { id: "gym", label: "🏋 Gym & thể thao", img: PLATES["gym-sport"]!, events: ["gym", "tennis", "yoga"], code: "sport", cost: 60,
    right: "Đồ tập gọn, giày đúng môn", desc: "Mồ hôi thật, cơ thể thật, tự tin thật." },
  { id: "cong-so", label: "💼 Sự kiện công sở", img: PLATES["boardroom-suit"]!, events: ["office", "business-meeting"], code: "smart", adult: true, cost: 80,
    right: "Power suit / blazer sắc nét", desc: "Ấn tượng đầu tiên là một phần của năng lực." },
  { id: "creator", label: "📸 Studio creator", img: PLATES["creator-glam"]!, events: ["creator", "stage", "red-carpet"], code: "glam", adult: true, cost: 180,
    right: "Glamour lên hình, màu bắt sáng", desc: "Ring light, máy quay và phiên bản rực rỡ nhất của bạn." },
  { id: "cafe-cute", label: "🧋 Cafe cute", img: cuteBook, events: ["cafe-date", "library", "museum"], code: "cute", cost: 45,
    right: "Len mềm, váy xinh / sơ mi sáng màu", desc: "Sách, bánh ngọt và một nụ cười làm người ta nhớ cả tuần." },
  { id: "bien-cute", label: "🌸 Dạo biển & hoa", img: cuteBeach, events: ["picnic", "travel", "cultural-festival"], code: "cute", cost: 90,
    right: "Váy hoa / đồ sáng màu, mũ cói", desc: "Cute, thanh tú và đầy nắng." },
  { id: "sinh-nhat", label: "🎂 Tiệc sinh nhật", img: cuteBirthday, events: ["birthday", "concert", "halloween"], code: "glam", adult: true, cost: 220,
    right: "Cocktail lấp lánh, nụ cười quyến rũ", desc: "Nến, confetti và bạn là tâm điểm." },
  { id: "le-hoi", label: "🏮 Lễ hội & Tết", img: cuteBlossom, events: ["lunar-new-year", "cultural-festival", "family-dinner"], code: "formal", cost: 110,
    right: "Trang phục truyền thống cách tân", desc: "Hoa, đèn lồng và bản sắc mặc lên người." },
  { id: "dong", label: "❄️ Mùa đông & ski", img: PLATES["winter-ski"]!, events: ["winter-city", "ski", "rainy-city"], code: "sport", cost: 350,
    right: "Đồ ski chic, đủ ấm mới đẹp được", desc: "Tuyết, cacao nóng và má hồng vì lạnh." },
];
const KID: Ctx[] = [
  { id: "truong", label: "🎒 Trường học", img: CTX["primary-school"]!, events: [], code: "smart", cost: 0, right: "Đồng phục gọn gàng", desc: "Bạn bè, sân trường và những buổi sáng trong trẻo." },
  { id: "cong-vien", label: "🌳 Công viên", img: CTX["park-picnic"]!, events: [], code: "sport", cost: 0, right: "Đồ thoải mái đúng tuổi", desc: "Chạy nhảy, bóng và tiếng cười." },
  { id: "gia-dinh", label: "🏠 Họp mặt gia đình", img: CTX["family-dinner"]!, events: [], code: "formal", cost: 0, right: "Đồ lịch sự, kín đáo đúng tuổi", desc: "Mâm cơm dài và vòng tay họ hàng." },
  { id: "chua-nho", label: "🛕 Theo nhà đi chùa", img: CTX["museum-library"]!, events: [], code: "kinh-dao", cost: 0, right: "Đồ dài, kín đáo, lễ phép", desc: "Yên tĩnh và những câu chuyện của ông bà." },
];

/** Cá tính nữ trưởng thành: thoại, sức hút và ranh giới rõ ràng. */
export const ARCHETYPES: Record<string, { label: string; line: string; boundary: string }> = {
  "femme-fatale": { label: "Femme fatale", line: "“Anh nhìn tôi như thể đã biết trước mình sẽ thua. Thông minh đấy.”", boundary: "Cô ấy dẫn nhịp — tôn trọng mới đi tiếp được." },
  glamour: { label: "Glamour", line: "“Đời ngắn lắm, tôi không mặc đồ nhàm chán cho những tối quan trọng.”", boundary: "Thích được ngưỡng mộ, không thích bị sở hữu." },
  bombshell: { label: "Beach bombshell", line: "“Mùa hè là mùa của tôi. Anh có bơi giỏi không, hay chỉ giỏi nhìn?”", boundary: "Tự tin với cơ thể mình, ranh giới rất rõ." },
  "playful-tease": { label: "Playful tease", line: "“Đoán xem tôi đang nghĩ gì? Sai rồi. Thử lại đi, lần này chậm thôi.”", boundary: "Trêu là trêu — không phải lời hứa." },
  "romantic-sensual": { label: "Romantic sensual", line: "“Tôi thích những người nhớ chi tiết nhỏ. Anh vừa nhớ đúng một chi tiết.”", boundary: "Thân mật đi cùng cảm xúc thật." },
  bold: { label: "Bold nightlife", line: "“Nhạc hay, người đẹp, đêm còn dài. Anh định đứng nhìn cả tối à?”", boundary: "Chủ động và cũng rút lui rất nhanh nếu bị ép." },
  "elegant-mature": { label: "Elegant mature", line: "“Ở tuổi này tôi biết mình muốn gì. Câu hỏi là anh có biết không.”", boundary: "Đẳng cấp, không chơi trò mập mờ." },
  "creator-glamour": { label: "Creator glamour", line: "“Máy quay yêu tôi. Còn anh thì sao — thật lòng nhé, đang ghi hình đấy.”", boundary: "Hình ảnh là công việc; đời thật là của riêng cô ấy." },
  elegant: { label: "Thanh lịch", line: "“Đẹp là một dạng kỷ luật. Anh trông như người hiểu điều đó.”", boundary: "Lịch thiệp trước, mọi thứ khác sau." },
  sporty: { label: "Sporty quyến rũ", line: "“Tập cùng không? Tôi không nhường đâu.”", boundary: "Tôn trọng cơ thể và nhịp của nhau." },
  intellectual: { label: "Trí tuệ gợi cảm", line: "“Tôi bị thu hút bởi những bộ não biết lắng nghe.”", boundary: "Cuộc trò chuyện là màn dạo đầu." },
};
Object.assign(ARCHETYPES, {
  dominant: { label: "Dominant · Douyin", line: "“Ngồi xuống. Tối nay tôi quyết định chúng ta nói chuyện gì — anh chỉ cần thú vị thôi.”", boundary: "Cô ấy cầm nhịp, nhưng mọi thứ đều hỏi và được đồng ý." },
  bratty: { label: "Bratty cute", line: "“Hứ, anh chậm quá. Muốn số của tôi thì phải làm tôi cười trước đã.”", boundary: "Bướng để vui, không phải để bị ép." },
  "sweet-spicy": { label: "Sweet-spicy", line: "“Ban ngày tôi ngoan lắm. Tối nay thì… anh tự khám phá nhé.”", boundary: "Ngọt và cay đều do cô ấy chọn lúc." },
  sweet: { label: "Cute ngọt ngào", line: "“Anh chụp giúp tôi tấm này được không? Chụp đẹp thì tôi mời trà sữa.”", boundary: "Dễ thương không có nghĩa là dễ dãi." },
  rebel: { label: "Rebel", line: "“Tôi không hợp với những người sợ phụ nữ mạnh. Anh thì sao?”", boundary: "Tự do là điều kiện tiên quyết." },
  tease: { label: "Tease", line: "“Lại gần hơn chút nữa… thôi, đủ rồi. Tôi thích nhìn anh hồi hộp.”", boundary: "Trêu có giới hạn, và cô ấy vẽ giới hạn." },
  romantic: { label: "Lãng mạn", line: "“Tôi tin vào những buổi tối đổi đời. Tối nay có vẻ giống một buổi như vậy.”", boundary: "Cảm xúc thật mới đi xa." },
  gentle: { label: "Dịu dàng", line: "“Chậm thôi cũng được. Tôi thích những người biết chờ.”", boundary: "Nhẹ nhàng và rõ ràng." },
  cheerful: { label: "Rạng rỡ", line: "“Cười lên đi, anh đang ở cạnh người vui nhất tối nay đấy!”", boundary: "Năng lượng tốt, ranh giới tốt." },
  chic: { label: "Chic", line: "“Phong cách là ngôn ngữ. Anh đang nói khá trôi chảy đấy.”", boundary: "Đẳng cấp trước, thân mật sau." },
  serene: { label: "An nhiên", line: "“Yên tĩnh cũng quyến rũ mà, đúng không?”", boundary: "Tôn trọng không gian của nhau." },
  professional: { label: "Chuyên nghiệp sắc sảo", line: "“Ngoài giờ làm tôi là người khác. Nhưng vẫn là người quyết định.”", boundary: "Công việc và đời tư tách bạch." },
} as typeof ARCHETYPES);
const archOf = (p: string) => ARCHETYPES[p] ?? ARCHETYPES[Object.keys(ARCHETYPES).find(k => p.includes(k)) ?? "elegant"]!;

export function OutfitDay({ game, update, goTab }: { game: Game; update: UpdateFn; goTab: (id: string) => void }) {
  const adult = game.age >= 18;
  const list = adult ? CONTEXTS : KID;
  const [sel, setSel] = useState<Ctx | null>(null);
  const [result, setResult] = useState<{ text: string; fx: string; art?: string; who?: string; npc?: Npc } | null>(null);
  const today = gameDay(game);
  const usedToday = game.flags.filter(f => f.startsWith(`outfit-${today}-`)).length;

  const go = (c: Ctx, style: "dung" | "goi-cam" | "xue-xoa") => {
    let out = "", fxS = "", art: string | undefined, who: string | undefined, met: Npc | undefined;
    update(g => {
      const n = g.flags.filter(f => f.startsWith(`outfit-${today}-`)).length;
      g.flags = [...g.flags.filter(f => !/^outfit-\d+-/.test(f) || f.startsWith(`outfit-${today}-`)), `outfit-${today}-${n}`];
      const cost = Math.round(c.cost * countryOf(g.country).cost);
      if (g.money < cost) { out = `Chưa đủ tiền cho ${c.label} hôm nay — chọn bối cảnh nhẹ ví hơn hoặc kiếm thêm trước.`; return ""; }
      let fx: Record<string, number> = { money: -cost };
      if (style === "dung") {
        fx = { ...fx, looks: 5, happy: 7, social: 6, fame: c.code === "glam" || c.code === "formal" ? 4 : 1, stress: -4 };
        out = `Bạn mặc đúng chuẩn: ${c.right.toLowerCase()}. ${c.desc} Người ta để ý — theo cách tốt nhất.`;
      } else if (style === "goi-cam" && (c.code === "kinh-dao" || c.code === "smart")) {
        fx = { ...fx, happy: -4, social: -6, stress: 6 };
        out = c.code === "kinh-dao"
          ? "Trang phục quá hở cho nơi trang nghiêm: bạn được nhắc nhở lịch sự và phải mượn khăn choàng ở cổng. Bài học dress-code nhớ đời — gợi cảm đúng chỗ mới là đẳng cấp."
          : "Quá gợi cảm cho công sở: cuộc họp vẫn diễn ra, nhưng uy tín chuyên nghiệp của bạn bị trừ điểm oan. Sắc nét thắng hở hang ở đây.";
      } else if (style === "goi-cam") {
        fx = { ...fx, looks: 8, happy: 8, social: 8, fame: 5 };
        out = "Bạn chọn phiên bản quyến rũ nhất mà bối cảnh cho phép — và nó hiệu quả. Ánh nhìn, lời khen, và sự tự tin đi trước bạn một bước.";
      } else {
        fx = { ...fx, looks: -3, social: -3, happy: 2, stress: -3 };
        out = c.code === "formal" || c.code === "glam"
          ? "Xuề xòa giữa một nơi ai cũng chỉn chu: bạn bị lạc vào phông nền và vài cánh cửa không mở ra tối nay."
          : "Thoải mái là chính. Không ai nhớ bạn mặc gì, nhưng bạn có một buổi dễ chịu.";
      }
      // Gặp người theo cá tính của bối cảnh (chỉ 18+, đồng thuận rõ ràng)
      if (adult && style !== "xue-xoa" && c.events.length && Math.random() < 0.72) {
        let pool = OUTFIT_ART.filter(a => isSoloPhotoId(a.id) && c.events.some(e => a.event === e || a.event.startsWith(e) || e.startsWith(a.event)));
        // Hero tier: photoreal được ưu tiên cho cảnh gặp/event, catalog lớn vẫn painted
        const pr = pool.filter(a => a.category === "photoreal");
        if (pr.length && Math.random() < 0.55) pool = pr;
        const a = pool[Math.floor(Math.random() * pool.length)];
        if (a) {
          art = a.img;
          const arch = archOf(a.personality);
          const npc = genNpc(g, { age: Math.max(18, Math.min(52, g.age + Math.round((Math.random() - 0.4) * 10))) });
          npc.personality = arch.label; npc.looks = Math.max(npc.looks, 78);
          if (a.category === "photoreal") npc.appearance.photo = a.id; // khóa mặt: danh bạ/chat cùng người trong ảnh cảnh
          npc.note = `${arch.label} · gặp ở ${c.label}. ${arch.boundary}`;
          npc.lastMemory = `gặp bạn ở ${c.label} khi bạn mặc ${style === "dung" ? "đúng chuẩn" : "rất quyến rũ"}`;
          npc.source = c.label; npc.contact = true;
          g.rels.push(npc); met = npc;
          who = `${npc.name}, ${npc.age} · ${npc.job} · ${arch.label}`;
          out += ` ${npc.name} bắt chuyện: ${arch.line} ${arch.boundary} Số điện thoại đã được trao đổi — mở Quan hệ để tiếp tục, mọi thứ sau đó đều cần đồng thuận của cả hai.`;
          fx.social = (fx.social ?? 0) + 4;
        }
      }
      fxS = fxText(applyFx(g, n >= 3 ? { money: fx.money ?? 0 } : fx), countryOf(g.country), true);
      log(g, `${c.label}: ${out}`, "life");
      return "";
    }, { act: "outfit", silent: true });
    setResult({ text: out, fx: fxS, art, who, npc: met });
  };

  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-black">Đi đâu · mặc gì</h2>
          <p className="text-xs text-[var(--dim)]">
            {adult ? "Biển thì đồ bơi, chùa thì kín đáo, tiệc thì rực rỡ — dress-code có hậu quả, và mỗi bối cảnh có người của nó."
              : "Bối cảnh đúng tuổi, trang phục gọn gàng kín đáo."}
            {usedToday >= 3 ? " Hôm nay đã đi nhiều — đi nữa vẫn vui nhưng không cộng điểm." : ""}
          </p>
        </div>
        {sel && <button type="button" onClick={() => { setSel(null); setResult(null); }} className="min-h-10 rounded-full bg-white/8 px-3.5 text-xs font-bold">← Mọi bối cảnh</button>}
      </div>

      {!sel ? (
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {list.map(c => (
            <button key={c.id} type="button" onClick={() => { setSel(c); setResult(null); }}
              className="group relative overflow-hidden rounded-2xl text-left">
              <img src={c.img} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.04]" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent px-2.5 pb-2 pt-7 text-[13px] font-black leading-tight text-white">
                {c.label}{c.adult ? <span className="ml-1.5 rounded-full bg-[var(--coral)] px-1.5 py-0.5 align-middle text-[9px] font-black text-[var(--on-coral)]">18+</span> : null}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-3">
          {result?.npc ? (
            <div className="relative overflow-hidden rounded-2xl">
              <img src={sel.img} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45 blur-[2px]" />
              <div className="relative mx-auto max-w-[260px] py-2">
                {/* Identity-locked: đúng avatar/gene/seed của NPC này ở mọi màn */}
                <Avatar2D appearance={result.npc.appearance} age={result.npc.age} female={result.npc.female}
                  seed={[...result.npc.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7)} height={330} fill />
              </div>
              <span className="absolute bottom-2 left-2 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-black text-white">Đúng nhân vật này ở Quan hệ · chat · hẹn hò</span>
            </div>
          ) : <img src={sel.img} alt={`Bối cảnh ${sel.label}`} className="aspect-[16/9] w-full rounded-2xl object-cover" />}
          <h3 className="pt-3 text-lg font-black">{sel.label}</h3>
          <p className="text-sm text-[var(--dim)]">{sel.desc} <b className="text-[var(--text)]">Chuẩn ở đây:</b> {sel.right}.</p>
          {!result ? (
            <div className="mt-3 space-y-2">
              <button type="button" onClick={() => go(sel, "dung")} className="min-h-13 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-left font-black text-[var(--on-accent)]">
                ✨ Mặc đúng chuẩn — {sel.right}
              </button>
              {adult && (
                <button type="button" onClick={() => go(sel, "goi-cam")} className="min-h-13 w-full rounded-2xl border border-[var(--coral)]/60 bg-[var(--coral)]/10 px-4 py-3 text-left font-black">
                  🔥 Gợi cảm hết mức {sel.code === "kinh-dao" || sel.code === "smart" ? <span className="text-xs font-bold text-[var(--coral)]">(sai dress-code ở đây — có hậu quả)</span> : null}
                </button>
              )}
              <button type="button" onClick={() => go(sel, "xue-xoa")} className="min-h-13 w-full rounded-2xl bg-white/8 px-4 py-3 text-left font-bold">
                Mặc đại cho thoải mái
              </button>
            </div>
          ) : (
            <div className="mt-3">
              {result.who && <p className="pb-1 text-sm font-black text-[var(--accent)]">💫 {result.who}</p>}
              <p className="leading-relaxed">{result.text}</p>
              {result.fx && <p className="num mt-2 rounded-2xl bg-[var(--teal)]/12 px-3.5 py-2 text-sm font-black text-[var(--teal)]">{result.fx}</p>}
              <div className="mt-3 grid grid-cols-2 gap-2">
                {result.who && <button type="button" onClick={() => goTab("quanhe")} className="min-h-12 rounded-2xl bg-[var(--accent)] font-black text-[var(--on-accent)]">Mở Quan hệ →</button>}
                <button type="button" onClick={() => { setSel(null); setResult(null); }} className={`min-h-12 rounded-2xl bg-white/9 font-black ${result.who ? "" : "col-span-2"}`}>Đi nơi khác</button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
