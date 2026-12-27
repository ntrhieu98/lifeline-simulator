import { useState } from "react";
import { CTX } from "@/components/Character3D";
import { gameDay } from "@/game/calendar";
import { log } from "@/game/log";
import { applyFx } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { Overlay } from "./beatParts";
import type { Choice } from "./beatTypes";

/* ---- Màn mở đầu: 3 khoảnh khắc, không tutorial. Lựa chọn gieo móc
   hệ quả và định hình đời ngay từ phút đầu tiên. ---- */
type Step = { img: string; kicker: string; title: string; body: (g: Game) => string; choices: Choice[] };

function openingSteps(g: Game): Step[] {
  if (g.age < 6) return [
    { img: "newborn-nursery", kicker: "01/01/2026 · khoảnh khắc đầu tiên", title: `Chào đời, ${g.name.split(" ").at(-1)}`,
      body: x => `${x.city}, ngày đầu năm. Bạn mở mắt nhìn trần nhà lạ lẫm, và những gương mặt đầu tiên của đời mình đang cúi xuống. ${x.guardian ?? "Gia đình"} sẽ là cả thế giới của bạn một thời gian dài.`,
      choices: [
        { t: "Nắm chặt ngón tay người thân", out: "Cái nắm tay ấy được kể lại trong nhà suốt nhiều năm: \"Nó chọn nhà này từ ngày đầu tiên.\"", fx: { happy: 6, social: 5 }, hook: "ba-do-dau" },
        { t: "Khóc thật to cho cả phòng biết", out: "Y tá cười: \"Đứa này sau này không ai bắt nạt được đâu.\"", fx: { health: 6, fame: 3 } }] },
    { img: "family-house", kicker: "Ngôi nhà đầu tiên", title: "Về nhà",
      body: x => `${x.family} Căn nhà ở ${x.city} có mùi cơm, tiếng quạt và một góc nhỏ vừa được dọn riêng cho bạn.`,
      choices: [
        { t: "Góc gần cửa sổ, nhiều ánh sáng", out: "Bạn lớn lên cùng nắng sáng và tiếng phố. Sự tò mò của bạn bắt đầu từ khung cửa ấy.", fx: { smart: 5, happy: 4 } },
        { t: "Góc trong cùng, sát vòng tay nhà", out: "Ấm và yên. Bạn ngủ sâu, lớn nhanh, và tin người từ rất sớm.", fx: { health: 5, social: 4 } }] },
    { img: "park-picnic", kicker: "Lời hứa của đời", title: "Đời này sẽ không nhàm chán",
      body: () => "Trước mặt bạn là cả một đời: trường học, bạn bè, nghề nghiệp, tình yêu, tiền bạc, những thành phố chưa tới và những người chưa gặp. Đồng hồ ở trên luôn nhảy thẳng tới sự kiện tiếp theo — bạn chỉ cần quyết định.",
      choices: [
        { t: "✨ Bắt đầu sống", out: "Chương đầu tiên mở ra. Bấm \"Sự kiện tiếp theo\" bất cứ lúc nào để đời chuyển động.", fx: { happy: 5 } }] },
  ];
  if (g.age < 18) return [
    { img: "high-school", kicker: "01/01/2026 · chương mới", title: `${g.age} tuổi ở ${g.city}`,
      body: x => `${x.family} Năm mới bắt đầu, và bạn biết mình không muốn một năm giống hệt năm ngoái.`,
      choices: [
        { t: "Năm nay mình sẽ giỏi lên thật", out: "Bạn viết mục tiêu vào trang đầu quyển vở. Chữ hơi xấu, ý chí thì không.", fx: { smart: 6 }, hook: "loi-thay" },
        { t: "Năm nay mình sẽ sống hết mình", out: "Bạn bè, sân bóng, những buổi chiều không lịch. Tuổi này chỉ đến một lần.", fx: { happy: 6, social: 5 } }] },
    { img: "cafe", kicker: "Người đầu tiên của năm", title: "Một lời rủ",
      body: () => "Nhóm bạn đang chờ ở quán quen, và có một gương mặt mới trong nhóm hôm nay.",
      choices: [
        { t: "Đi, và bắt chuyện với người mới", out: "Hóa ra hai đứa hợp nhau lạ thường. Năm nay vừa có thêm một nhân vật quan trọng.", fx: { social: 7, happy: 5 }, hook: "ban-cung-ban" },
        { t: "Ở nhà chuẩn bị cho tuần đầu", out: "Bạn vào năm mới với cái đầu rõ ràng nhất lớp.", fx: { smart: 5, stress: -3 } }] },
    { img: "city-night", kicker: "Lời hứa của đời", title: "Đời này sẽ không nhàm chán",
      body: () => "Học tập, kỹ năng, rung động, những lựa chọn định hình cả đời — đồng hồ luôn nhảy thẳng tới sự kiện tiếp theo, không bắt bạn chờ.",
      choices: [{ t: "✨ Bắt đầu sống", out: "Chương đầu tiên mở ra.", fx: { happy: 5 } }] },
  ];
  return [
    { img: "city-night", kicker: "01/01/2026 · 00:07", title: `Năm mới ở ${g.city}`,
      body: x => `Pháo hoa vừa tắt. ${x.name}, ${x.age} tuổi${x.career ? ", đang đi làm" : ""}, đứng giữa ${x.city} và tự hỏi: năm nay mình thật sự muốn gì?`,
      choices: [
        { t: "Sự nghiệp và tiền bạc đi lên", out: "Bạn ghi một con số cụ thể vào điện thoại. Mục tiêu có số mới là mục tiêu thật.", fx: { smart: 5, fame: 3 }, hook: "y-tuong-2h" },
        { t: "Người bên cạnh và đời sống thật", out: "Bạn nhắn cho người đầu tiên bạn nghĩ tới. Họ trả lời ngay.", fx: { social: 7, happy: 5 }, hook: "nguoi-la-cafe" },
        { t: "Đi xa, thấy thế giới lớn hơn", out: "Bạn mở bản đồ lúc 1 giờ sáng. Có những thành phố đang chờ tên bạn.", fx: { happy: 6, smart: 3 } }] },
    { img: "cafe", kicker: "Sáng đầu năm", title: "Ly cà phê đầu tiên",
      body: x => `Quán quen ở ${x.city} vắng lạ. Chủ quán nhớ đúng món của bạn và hỏi: \"Năm nay có gì mới không?\"`,
      choices: [
        { t: "\"Có. Năm nay tôi làm thật.\"", out: "Nói ra thành tiếng khiến nó thành thật hơn. Chủ quán tặng bạn chiếc bánh đầu năm.", fx: { happy: 6, social: 4 } },
        { t: "Cười: \"Cứ xem đã\"", out: "Bạn giữ kế hoạch cho riêng mình. Người âm thầm thường đi xa.", fx: { smart: 4, stress: -3 } }] },
    { img: "airport", kicker: "Lời hứa của đời", title: "Đời này sẽ không nhàm chán",
      body: () => "Nghề nghiệp, tình yêu, nhà cửa, những chuyến đi và những ngã rẽ không báo trước. Đồng hồ luôn nhảy thẳng tới sự kiện tiếp theo — mỗi cú nhảy đều có chuyện, và lựa chọn của bạn sẽ quay lại tìm bạn.",
      choices: [{ t: "✨ Bắt đầu sống", out: "Chương đầu tiên mở ra. Bấm \"Sự kiện tiếp theo\" bất cứ lúc nào.", fx: { happy: 5 } }] },
  ];
}

export function OpeningModal({ game, update, onDone }: { game: Game; update: UpdateFn; onDone: () => void }) {
  const steps = openingSteps(game);
  const [i, setI] = useState(0);
  const [out, setOut] = useState("");
  const s = steps[Math.min(i, steps.length - 1)]!;
  const choose = (ch: Choice) => {
    update(g => {
      if (ch.hook && !g.flags.some(f => f.startsWith(`hook:${ch.hook}`))) g.flags.push(`hook:${ch.hook}@${gameDay(g)}`);
      applyFx(g, ch.fx); log(g, `${s.title}: ${typeof ch.out === "function" ? ch.out(g) : ch.out}`, "year"); return "";
    }, { silent: true });
    setOut(typeof ch.out === "function" ? ch.out(game) : ch.out);
  };
  const next = () => {
    setOut("");
    if (i + 1 >= steps.length) { update(g => { g.flags = [...g.flags.filter(f => f !== "opening-pending"), "opened"]; return ""; }, { silent: true }); onDone(); }
    else setI(i + 1);
  };
  return (
    <Overlay label="Khoảnh khắc mở đầu cuộc đời">
      <div className="relative">
        <img src={CTX[s.img]} alt="" className="h-52 w-full object-cover sm:h-64" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-black/10 to-transparent" />
        <span className="absolute left-4 top-3.5 rounded-full bg-black/62 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#ffd9a0] backdrop-blur">{s.kicker}</span>
        <span className="absolute right-4 top-3.5 flex gap-1.5" aria-hidden>
          {steps.map((_, n) => <span key={n} className={`h-1.5 w-6 rounded-full ${n <= i ? "bg-[var(--accent)]" : "bg-white/30"}`} />)}
        </span>
      </div>
      <div className="px-5 pb-5">
        <h2 className="text-[26px] font-black leading-tight">{s.title}</h2>
        {!out ? (
          <>
            <p className="mt-2 leading-relaxed text-[var(--soft)]">{s.body(game)}</p>
            <div className="mt-4 space-y-2">
              {s.choices.map(ch => (
                <button key={ch.t} type="button" onClick={() => choose(ch)}
                  className="min-h-14 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 text-left font-bold leading-snug transition hover:border-[var(--accent)]/70 active:scale-[.99]">{ch.t}</button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="mt-2 text-[16px] leading-relaxed">{out}</p>
            <button type="button" onClick={next} className="mt-4 min-h-14 w-full rounded-2xl bg-[var(--accent)] font-black text-[var(--on-accent)]">
              {i + 1 >= steps.length ? "Vào cuộc đời của tôi" : "Tiếp theo →"}
            </button>
          </>
        )}
      </div>
    </Overlay>
  );
}
