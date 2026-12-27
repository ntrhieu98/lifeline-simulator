import { useRef, useState } from "react";
import { Battery, Briefcase, Camera, Heart, MessageCircle, Signal, X } from "lucide-react";
import { Character3D } from "@/components/Character3D";
import { CAREERS, LEVELS } from "@/data/content";
import { log } from "@/game/log";
import { careerOf, countryOf } from "@/game/lookup";
import { moneyFmt, salaryOf } from "@/game/money";
import { genNpc } from "@/game/npc";
import { pick } from "@/game/random";
import { mainRel, relQuotaOf, relQuotaPeek, STAGES } from "@/game/relationships";
import { ensureExtra } from "@/game/save";
import { applyFx, clamp } from "@/game/stats";
import type { Game, Npc, UpdateFn } from "@/game/types";
import { btn } from "./playParts";

/* ---------------- Điện thoại trong game ---------------- */
export function Phone({ game, update, onClose, openNpc, setNotice }: {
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
    const canFlirt = game.rating !== "safe" && game.age >= 18 && chatNpc.age >= 18;
    if (kind === "flirt" && !canFlirt) return;
    const lines: Record<string, [string, string, Record<string, number>]> = {
      funny: ["Anh/em vừa nghĩ ra một câu đùa tệ đến mức phải kể ngay…", "Tệ thật. Nhưng em/anh cười rồi, đáng ghét.", canFlirt ? { attraction: 6, happy: 4, compat: 3 } : { trust: 4, happy: 4, compat: 3 }],
      deep: ["Thật ra dạo này anh/em đang nghĩ nhiều về việc mình muốn sống thế nào.", "Kể em/anh nghe đi. Em/anh có cả buổi tối.", canFlirt ? { trust: 8, intimacy: 6, compat: 5 } : { trust: 6, compat: 5 }],
      flirt: ["Ảnh hôm nay của em/anh làm anh/em mất tập trung cả buổi.", "Vậy thì… tối nay gặp nhau để mất tập trung trực tiếp?", { attraction: 9, intimacy: 7 }],
      plan: ["Cuối tuần này mình đi đâu đó thật đi, anh/em đã có kế hoạch.", "Em/anh thích người có kế hoạch. Gửi địa điểm đi.", canFlirt ? { trust: 6, commit: 5, attraction: 4 } : { trust: 5, compat: 4 }],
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
      <div className="keep-dark rise flex max-h-[96dvh] w-full max-w-[410px] flex-col overflow-hidden rounded-t-[2.2rem] border border-white/15 bg-[var(--bg)] shadow-2xl sm:rounded-[2.2rem]">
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
                  ["chat", MessageCircle, "Tin nhắn", "var(--teal)"], ["dating", Heart, "Hẹn hò", "var(--coral)"],
                  ["social", Camera, "Mạng XH", "var(--plum)"], ["work", Briefcase, "Công việc", "var(--accent)"],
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
                    <p className="text-sm leading-snug text-[var(--soft)]">{n.t}</p>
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
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--coral)] font-black text-[var(--on-coral)]">{r.name.split(" ").at(-1)?.[0]}</span>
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
                  <div key={i} className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.me ? "ml-auto bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/10"}`}>{m.t}</div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {([["funny", "Hài hước"], ["deep", "Sâu sắc"], ["flirt", "Thả thính"], ["plan", "Rủ đi chơi"]] as const)
                  .filter(([k]) => k !== "flirt" || (game.rating !== "safe" && game.age >= 18 && chatNpc.age >= 18))
                  .map(([k, t]) => (
                  <button key={k} type="button" onClick={() => reply(k)} className="min-h-11 rounded-2xl bg-white/9 text-sm font-bold active:scale-95">{t}</button>
                ))}
              </div>
              <button type="button" onClick={() => openNpc(chatNpc.id)} className={`${btn} mt-3 bg-[var(--coral)] text-[var(--on-coral)]`}>Gặp {chatNpc.name.split(" ").at(-1)} ngoài đời</button>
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
                      <button type="button" aria-label="Thích hồ sơ này" onClick={() => swipe(true)} className="grid h-16 w-16 place-items-center rounded-full bg-[var(--coral)] text-[var(--on-coral)] active:scale-90"><Heart size={27} fill="currentColor" /></button>
                    </div>
                    <p className="text-center text-xs text-[var(--dim)]">Vuốt thẻ hoặc bấm nút. Match phụ thuộc ngoại hình, quan hệ và một chút may mắn.</p>
                  </>
                ) : (
                  <button type="button" onClick={newCandidate} className={`${btn} mt-6 bg-[var(--coral)] text-[var(--on-coral)]`}><Heart size={17} /> Xem hồ sơ tiếp theo</button>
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
                    <b className="text-sm">{t}</b><p className="text-sm leading-relaxed text-[var(--soft)]">{d}</p>
                  </article>
                ))}
              </div>
              <button type="button" onClick={() => update(g => {
                const viral = Math.random() < 0.16 + g.stats.fame / 350;
                applyFx(g, viral ? { fame: 9, happy: 7, money: 1200 } : { fame: 2, social: 2 });
                const m = viral ? "Bài đăng của bạn bùng nổ qua đêm. Người lạ tranh luận, nhãn hàng nhắn tin, bạn cũ bỗng nhớ ra bạn." : "Bạn đăng một khoảnh khắc thật của đời mình. Ít like, nhưng là của bạn.";
                log(g, m); return m;
              }, { act: "post" })} className={`${btn} mt-3 bg-[var(--accent)] text-black`}><Camera size={16} /> Đăng khoảnh khắc của bạn</button>
            </>
          )}

          {app === "work" && (
            <>
              <h2 className="py-2 text-xl font-black">Công việc & tiền</h2>
              <div className="rounded-2xl bg-white/7 p-4">
                <p className="text-xs text-[var(--dim)]">Số dư</p>
                <p className={`num text-2xl font-black ${game.money < 0 ? "text-[var(--coral)]" : "text-[var(--teal)]"}`}>{moneyFmt(game.money, c)}</p>
                <p className="pt-1 text-sm text-[var(--soft)]">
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
