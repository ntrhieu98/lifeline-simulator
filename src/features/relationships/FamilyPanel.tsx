import { useState } from "react";
import { Users } from "lucide-react";
import { Avatar2D } from "@/components/Avatar2D";
import { btn, card } from "@/components/ui";
import { dayLabel, gameDay } from "@/game/calendar";
import { addChild } from "@/game/family/aging";
import { childrenOf } from "@/game/family/kinship";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { mainRel, STAGES } from "@/game/relationships";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

/** Hôn nhân, thai kỳ, con cái và thế hệ tiếp theo — trạng thái thật trong
    save: đăng ký kết hôn, tài sản chung, khám thai theo tuần, sinh/đặt
    tên/khai sinh, chăm con theo tuổi, ly hôn/custody/cấp dưỡng, thừa kế. */
export function FamilyPanel({ game, update, goTab, openNpc }: { game: Game; update: UpdateFn; goTab: (t: string) => void; openNpc: (id: string) => void }) {
  const c = countryOf(game.country);
  const [babyName, setBabyName] = useState("");
  const partner = mainRel(game);
  const today = gameDay(game);
  const preg = game.pregnancy;
  const weeks = preg ? Math.max(0, Math.floor((today - preg.sinceDay) / 7)) : 0;
  const kids = game.familyTree ? childrenOf(game.familyTree, game.familyTree.selfId) : [];
  const stageOf = (a: number) => a < 1 ? "Sơ sinh" : a < 3 ? "Nhũ nhi" : a < 6 ? "Mẫu giáo" : a < 12 ? "Tiểu học" : a < 18 ? "Thiếu niên" : a < 26 ? "Đại học / đầu đời" : "Trưởng thành";
  const careOf = (a: number): [string, number, string] =>
    a < 3 ? ["Đêm thức trông con, khám nhi, đồ sơ sinh", 900, "Con ngủ trên ngực bạn; mệt đến mức đẹp."]
    : a < 6 ? ["Mẫu giáo tốt, đọc truyện mỗi tối", 1400, "Con kể lại cả ngày bằng giọng của chính bạn."]
    : a < 12 ? ["Học thêm vừa đủ, thể thao, đi chơi cuối tuần", 1800, "Con khoe điểm và cả vết xước đầu gối."]
    : a < 18 ? ["Học phí, định hướng, nghe nhiều hơn giảng", 2600, "Một cuộc nói chuyện thật sau bữa tối — hiếm và quý."]
    : a < 26 ? ["Hỗ trợ đại học / khởi đầu, không kiểm soát", 4200, "Con tự quyết định và gọi về khi cần."]
    : ["Bữa cơm gia đình, giúp khi con thật sự cần", 700, "Con đã có đời sống riêng; bạn là nhà để về."];

  return (
    <div className="space-y-3">
      <section className={card}>
        <b className="flex items-center gap-2"><Users size={18} className="text-[var(--teal)]" /> {game.marriage ? `Đã kết hôn với ${game.marriage.name}` : partner && partner.stage >= 3 ? `Đang có ${partner.name} · ${STAGES[partner.stage]}` : game.familySituation ?? "Gia đình"}</b>
        <p className="pt-1.5 text-sm leading-relaxed text-[var(--soft)]">
          {game.marriage
            ? `Đăng ký kết hôn năm ${game.marriage.year} ở ${game.marriage.place}. Tài sản chung hiện tại: ${moneyFmt(game.money, c)} tiền mặt${game.assets.length ? `, ${game.assets.join(", ").toLowerCase()}` : ""}${(game.inventory ?? []).length ? `, ${(game.inventory ?? []).length} món đồ giá trị` : ""}. Ly hôn sẽ chia tài sản chung và xét quyền nuôi con — quyết định ở hồ sơ bạn đời.`
            : `${game.family}${game.guardian ? ` Người giám hộ: ${game.guardian}.` : ""} Lộ trình thật: tìm hiểu → chính thức → sống chung → nhẫn ở Shopping → cầu hôn → đăng ký kết hôn → tài sản chung.`}
        </p>
        {game.custody && <p className="mt-2 rounded-2xl bg-[var(--accent)]/10 p-3 text-sm"><b>Sau ly hôn với {game.custody.with}:</b> {game.custody.arrangement}. Cấp dưỡng {moneyFmt(game.custody.supportPerYear, c)}/năm — con cái không phải chiến trường.</p>}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button type="button" onClick={() => goTab("giapha")} className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-4 text-sm font-black text-[var(--text)]">Cây gia phả</button>
          {partner && <button type="button" onClick={() => openNpc(partner.id)} className="min-h-11 rounded-xl bg-[var(--coral)] px-4 text-sm font-black text-[var(--on-coral)]">Hồ sơ {partner.name}</button>}
          <button type="button" onClick={() => goTab("shopping")} className="min-h-11 rounded-xl bg-white/9 px-4 text-sm font-bold">Nhẫn / đồ cho con</button>
        </div>
      </section>

      {game.wedding && (() => {
        const w = game.wedding;
        const STEPS: [string, string, number, string][] = [
          ["ring", "Nhẫn cầu hôn từ Shopping", 0, "Đã trao nhẫn lúc cầu hôn."],
          ["family", "Dạm ngõ, hai gia đình gặp nhau", 600, "Trà, mâm quả, ngày cưới và những cái gật đầu của người lớn."],
          ["venue", "Địa điểm: nhà hàng sân vườn / khách sạn / quê nhà", 4200, "Đặt cọc sảnh, âm thanh, ánh sáng, phương án trời mưa."],
          ["guests", "Danh sách khách + thiệp mời", 500, "Hai bên rà danh sách ba lần; thiệp giấy cho người lớn, thiệp online cho bạn bè."],
          ["outfits", "Trang phục: váy cưới, vest, áo dài", 1800, "Thử đồ hai lần, sửa từng centimet."],
          ["photo", "Chụp ảnh cưới + quay phim", 1400, "Một buổi chụp ở nơi hai bạn gặp nhau lần đầu."],
          ["party", "Tiệc cưới, hoa, bánh, nhạc", 5200, "Thực đơn thử trước, hoa theo mùa, playlist không có bài buồn."],
          ["legal", "Đăng ký kết hôn", 120, "Giấy tờ, chữ ký, và khoảnh khắc pháp lý yên lặng nhất."],
          ["honeymoon", "Tuần trăng mật", 2600, "Vé, phòng nhìn ra biển, điện thoại để chế độ im lặng."],
        ];
        const remaining = STEPS.filter(([id]) => !w.done.includes(id));
        return (
          <section className={`${card} border-[var(--accent)]/55`}>
            <b className="text-lg">Chuẩn bị hôn lễ với {w.name}</b>
            <p className="num pt-1 text-sm text-[var(--dim)]">Đã xong {w.done.length}/{STEPS.length} bước · đã chi {moneyFmt(w.budget, c)} · {w.guests} khách dự kiến. Làm từng bước theo ngân sách của bạn, không ai bắt cưới lớn.</p>
            <div className="mt-3 space-y-1.5">
              {STEPS.map(([id, t, base, d]) => {
                const done = w.done.includes(id);
                const cost = Math.round(base * Math.max(c.cost, .5));
                return (
                  <div key={id} className={`flex items-center gap-3 rounded-2xl border p-3 ${done ? "border-[var(--teal)]/40 bg-[var(--teal)]/8" : "border-[var(--border)]"}`}>
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black ${done ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/10"}`}>{done ? "✓" : "·"}</span>
                    <div className="min-w-0 flex-1"><b className="block text-sm leading-tight">{t}</b><p className="text-xs text-[var(--dim)]">{d}</p></div>
                    {!done && (
                      <button type="button" className="num min-h-10 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 text-xs font-black text-[var(--text)]"
                        onClick={() => update(g => {
                          if (!g.wedding) return;
                          if (g.money < cost) return `Bước “${t}” cần ${moneyFmt(cost, c)}. Cưới nhỏ lại, hoãn, hoặc kiếm thêm — đám cưới không đáng để nợ cả đời.`;
                          g.money -= cost; g.wedding.budget += cost; g.wedding.done.push(id);
                          if (id === "guests") g.wedding.guests = g.money > 30000 ? 220 : g.money > 8000 ? 120 : 60;
                          applyFx(g, { happy: 4, stress: 3 });
                          const m = `Hôn lễ: xong “${t}” (−${moneyFmt(cost, c)}). ${d}`;
                          log(g, m, "love"); return m;
                        }, { act: "wedding-step" })}>{cost ? moneyFmt(cost, c) : "Làm"}</button>
                    )}
                  </div>
                );
              })}
            </div>
            <button type="button" disabled={remaining.some(([id]) => ["legal", "venue", "party"].includes(id))}
              className={`${btn} mt-3 bg-[var(--accent)] text-[var(--on-accent)] disabled:opacity-40`}
              onClick={() => update(g => {
                if (!g.wedding) return;
                const npc = g.rels.find(x => x.id === g.wedding!.npcId);
                if (npc) { npc.stage = 5; npc.commit = clamp(npc.commit + 8); npc.lastMemory = `đám cưới ở ${g.city} năm ${g.year}, ${g.wedding.guests} khách`; }
                g.marriage = { npcId: g.wedding.npcId, name: g.wedding.name, year: g.year, place: g.city };
                if (!g.flags.includes("married")) g.flags.push("married");
                const total = g.wedding.budget, guests = g.wedding.guests, name = g.wedding.name;
                const skipped = STEPS.filter(([id]) => !g.wedding!.done.includes(id)).map(([, t]) => t.split(":")[0]);
                g.wedding = null; g.weddingNightDone = false;
                applyFx(g, { happy: 16, fame: 5, stress: -4 });
                const m = `Hôn lễ của bạn và ${name} ở ${g.city}: ${guests} khách, hai gia đình, lời thề tự viết, tổng chi ${moneyFmt(total, c)}${skipped.length ? ` (bỏ qua ${skipped.join(", ").toLowerCase()} — cưới theo cách của hai bạn)` : ""}. Đăng ký kết hôn xong, tài sản và trách nhiệm từ nay là chung. Đêm nay là đêm động phòng.`;
                log(g, m, "love"); return m;
              }, { act: "wedding-day" })}>
              {remaining.some(([id]) => ["legal", "venue", "party"].includes(id)) ? "Cần địa điểm, tiệc và đăng ký kết hôn trước" : "Tổ chức hôn lễ"}
            </button>
          </section>
        );
      })()}

      {game.marriage && !game.weddingNightDone && (
        <section className={`${card} border-[var(--coral)]/50`}>
          <b className="text-lg">Đêm động phòng</b>
          <p className="pt-1.5 text-sm leading-relaxed text-[var(--soft)]">
            Phòng cưới yên tĩnh sau một ngày dài: hoa còn thơm, váy áo treo ngay ngắn, hai bạn cuối cùng cũng chỉ còn là hai người.
            Không có kịch bản bắt buộc nào cả — chỉ có đồng thuận, sự dịu dàng và điều cả hai thật sự muốn. Cảnh thân mật luôn fade-to-black.
          </p>
          {!(game.rating === "adult" && game.ageVerified && game.age >= 18)
            ? <p className="pt-2 text-sm text-[var(--dim)]">Cảnh 18+ cần bật pack Người lớn và xác nhận tuổi ở Thêm → Cài đặt. Đêm cưới của bạn vẫn ấm áp ngoài màn hình.</p>
            : (
              <div className="mt-3 grid gap-1.5">
                {([
                  ["Thân mật có biện pháp tránh thai", "safe", "Hai bạn nói rõ điều mình muốn, dùng biện pháp bảo vệ, chậm và dịu dàng (fade-to-black). Sáng hôm sau là bữa sáng muộn, nhẫn còn mới nguyên trên tay và cảm giác: à, hóa ra là người này."],
                  ["Bắt đầu kế hoạch sinh con", "baby", "Hai bạn đã bàn từ trước: bỏ biện pháp tránh thai, gần gũi trong yêu thương (fade-to-black). Chưa ai biết kết quả — chỉ biết đây là điều cả hai cùng chọn."],
                  ["Chỉ ôm nhau ngủ — hôm nay đủ dài rồi", "sleep", "Tẩy trang, ăn mì gói trong phòng cưới, cười về những khoảnh khắc hỏng bét của buổi tiệc rồi ngủ thiếp đi trong tay nhau. Đôi khi đó mới là đêm động phòng thật nhất."],
                ] as [string, string, string][]).map(([t, k, out]) => (
                  <button key={k} type="button" className="min-h-12 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-left text-sm font-bold"
                    onClick={() => update(g => {
                      g.weddingNightDone = true;
                      const npc = g.rels.find(x => x.id === g.marriage?.npcId);
                      if (npc) { npc.intimacy = clamp(npc.intimacy + (k === "sleep" ? 3 : 6)); npc.trust = clamp(npc.trust + 3); npc.lastMemory = "đêm động phòng sau hôn lễ"; }
                      let extra = "";
                      if (k === "baby" && npc && !g.pregnancy && Math.random() < .45) {
                        g.pregnancy = { npcId: npc.id, npcName: npc.name, sinceDay: gameDay(g), checks: 0, planned: true };
                        extra = " Vài tuần sau, que thử hai vạch — tuần trăng mật hóa ra còn mang theo một người nữa.";
                      }
                      applyFx(g, { happy: 10, stress: -6 });
                      log(g, out + extra, "love"); return out + extra;
                    }, { act: "wedding-night" })}>{t}</button>
                ))}
              </div>
            )}
        </section>
      )}

      {preg && (
        <section className={`${card} border-[var(--coral)]/50`}>
          <b className="text-lg">Thai kỳ · tuần {Math.min(weeks, 42)}/40</b>
          <p className="pt-1 text-sm text-[var(--soft)]">{preg.planned ? "Có kế hoạch" : "Ngoài kế hoạch, đã quyết định giữ con"} · cùng {preg.npcName} · đã khám thai {preg.checks} lần {preg.twins && weeks >= 12 ? " · siêu âm thấy sinh đôi" : ""} · dự sinh quanh {dayLabel(preg.sinceDay + 280)}.</p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={Math.min(100, weeks * 2.5)} aria-label="Tiến trình thai kỳ">
            <div className="h-full rounded-full bg-[var(--coral)]" style={{ width: `${Math.min(100, weeks * 2.5)}%` }} />
          </div>
          <p className="pt-2 text-sm text-[var(--dim)]">{weeks < 13 ? "Tam cá nguyệt đầu: nghén, siêu âm, xét nghiệm sàng lọc, axit folic." : weeks < 28 ? "Tam cá nguyệt giữa: thai máy, siêu âm hình thái, chuẩn bị phòng và tiền." : weeks < 37 ? "Tam cá nguyệt cuối: khám dày hơn, giỏ đồ đi sinh, kế hoạch nghỉ thai sản." : "Đủ tháng — em bé có thể chào đời bất cứ lúc nào."}</p>
          <label className="mt-3 block text-sm font-bold">Tên dự định đặt cho con
            <input value={babyName} onChange={e => setBabyName(e.target.value)} maxLength={48} placeholder="Để trống thì game đặt tên theo văn hóa nơi ở"
              className="mt-1 min-h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-sm outline-none" />
          </label>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <button type="button" className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-4 text-sm font-black text-[var(--text)]"
              onClick={() => update(g => {
                if (!g.pregnancy) return;
                const cost = Math.round(180 * Math.max(c.cost, .5) * (g.medical?.insured ? .25 : 1));
                if (g.money < cost) return `Khám thai cần ${moneyFmt(cost, c)} — bảo hiểm ở Shopping giảm mạnh chi phí này.`;
                g.money -= cost; g.pregnancy.checks += 1; applyFx(g, { happy: 3, stress: -3 });
                const m = `Khám thai lần ${g.pregnancy.checks} (tuần ${weeks}): bác sĩ siêu âm, tim thai khỏe, dặn dinh dưỡng và lịch khám tiếp theo. −${moneyFmt(cost, c)}${g.medical?.insured ? " (bảo hiểm đỡ phần lớn)" : ""}.`;
                log(g, m, "love"); return m;
              }, { act: "pregnancy-check" })}>Khám thai</button>
            <button type="button" disabled={weeks < 36} className="min-h-11 rounded-xl bg-[var(--coral)] px-4 text-sm font-black text-[var(--on-coral)] disabled:opacity-40"
              onClick={() => update(g => {
                if (!g.pregnancy || !g.familyTree) return;
                const npc = g.rels.find(x => x.id === g.pregnancy!.npcId);
                const twins = !!g.pregnancy.twins;
                const cost = Math.round((twins ? 3400 : 2400) * Math.max(c.cost, .5) * (g.medical?.insured ? .3 : 1));
                g.money -= cost; g.children += twins ? 2 : 1;
                const kid = addChild(g.familyTree, g.year, npc ? { name: npc.name, female: npc.female, country: npc.country, city: npc.city, appearance: npc.appearance, age: npc.age } : null);
                if (babyName.trim()) kid.name = babyName.trim();
                const kid2 = twins ? addChild(g.familyTree, g.year, npc ? { name: npc.name, female: npc.female, country: npc.country, city: npc.city, appearance: npc.appearance, age: npc.age } : null) : null;
                const checks = g.pregnancy.checks; g.pregnancy = null;
                applyFx(g, { happy: 14, stress: 8, health: -3 });
                if (npc) { npc.commit = clamp(npc.commit + 6); npc.lastMemory = `${kid.name} chào đời năm ${g.year}`; }
                const m = `${twins && kid2 ? `Sinh đôi! ${kid.name} và ${kid2.name} cùng` : kid.name} chào đời tại bệnh viện ${g.city} sau ${checks} lần khám thai — khai sinh, quốc tịch, sổ tiêm chủng đầy đủ, ngoại hình di truyền từ cả hai (−${moneyFmt(cost, c)} viện phí). Gia phả có thêm một nhánh; từ nay chi phí nuôi con là một dòng thật trong ngân sách.`;
                log(g, m, "love"); return m;
              }, { act: "birth" })}>{weeks < 36 ? `Sinh khi đủ tháng (tuần 36+, hiện ${weeks})` : "Vào viện sinh con"}</button>
          </div>
          <p className="pt-2 text-xs text-[var(--dim)]">Thời gian thai kỳ chạy theo đồng hồ game; tăng tuổi cũng đưa thai kỳ tới ngày sinh.</p>
        </section>
      )}

      <section>
        <h3 className="font-black">Con cái · {kids.length || game.children}</h3>
        {!kids.length && <p className="mt-2 rounded-3xl bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">Chưa có con trong gia phả. Có con theo kế hoạch, ngoài kế hoạch hoặc nhận con nuôi đều là đời thật trong game — bắt đầu từ hồ sơ người bạn đời.</p>}
        <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
          {kids.map(k => {
            const a = Math.max(0, game.year - k.birthYear);
            const [care, base, out] = careOf(a);
            const cost = Math.round(base * Math.max(c.cost, .5));
            return (
              <article key={k.id} className="flex gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <div className="w-20 shrink-0 overflow-hidden rounded-2xl bg-white">
                  <Avatar2D appearance={k.appearance} age={a} female={k.female} seed={[...k.id].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 11)} height={132} />
                </div>
                <div className="min-w-0 flex-1">
                  <b className="block truncate">{k.name}</b>
                  <p className="text-xs text-[var(--dim)]">{a} tuổi · {stageOf(a)}{a >= 18 && k.job ? ` · ${k.job}` : ""} · gắn bó {k.closeness}/100</p>
                  <p className="line-clamp-2 pt-1 text-xs text-[var(--soft)]">{k.events.at(-1) ?? k.traits.join(", ")}</p>
                  <button type="button" className="mt-2 min-h-10 rounded-xl bg-white/9 px-3 text-xs font-black"
                    onClick={() => update(g => {
                      if (g.money < cost) return `${care} cần ${moneyFmt(cost, c)}. Nuôi con tốn tiền thật — cắt chỗ khác hoặc kiếm thêm.`;
                      g.money -= cost;
                      const kid = g.familyTree?.people.find(x => x.id === k.id);
                      if (kid) kid.closeness = clamp(kid.closeness + 3);
                      applyFx(g, { happy: 5, stress: 2 });
                      const m = `${care} cho ${k.name} (${a} tuổi, −${moneyFmt(cost, c)}). ${out}`;
                      log(g, m, "love"); return m;
                    }, { act: "child-care" })}>{care.split(",")[0]} · {moneyFmt(cost, c)}</button>
                </div>
              </article>
            );
          })}
        </div>
        <p className="pt-3 text-xs leading-relaxed text-[var(--dim)]">
          Con lớn lên thật trong gia phả: học hành, nghề nghiệp, quan hệ và con của chúng. Khi nhân vật qua đời, bạn chọn tiếp tục chơi bằng con hoặc cháu, thừa kế tài sản còn lại sau thuế và tranh chấp — dòng họ không dừng ở một đời.
        </p>
      </section>
    </div>
  );
}
