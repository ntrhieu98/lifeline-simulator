import { useState } from "react";
import { Character3D } from "@/components/Character3D";
import { CAREERS, LEVELS } from "@/data/content";
import { log } from "@/game/log";
import { careerOf, countryOf } from "@/game/lookup";
import { moneyFmt, salaryOf } from "@/game/money";
import { genNpc } from "@/game/npc";
import { ri } from "@/game/random";
import { mainRel } from "@/game/relationships";
import { ensureExtra } from "@/game/save";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { Invest } from "./Invest";
import { Planner } from "./Planner";
import { btn, Choice, Sheet } from "./playParts";
import type { Mini } from "./PlayTab";

/* ---------------- Mini-interaction ---------------- */
export function MiniGame({ kind, game, update, onClose }: {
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
        <button type="button" onClick={onClose} className={`${btn} mt-5 border border-[var(--border)] bg-[var(--surface2)] text-[var(--text)]`}>Tiếp tục cuộc đời</button>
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
