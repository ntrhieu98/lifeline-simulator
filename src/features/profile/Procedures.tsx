import { useState } from "react";
import { Car, FileText, Landmark, ShieldCheck, BookUser, Check, X } from "lucide-react";
import { certOf, skillOf } from "@/data/lifeData";
import { EDU } from "@/data/content";
import { ageRulesOf } from "@/game/ageRules";
import { costOf } from "@/game/difficulty";
import { log } from "@/game/log";
import { careerOf, countryOf } from "@/game/lookup";
import { moneyFmt, salaryOf } from "@/game/money";
import { oncePer } from "@/game/save";
import type { Game, UpdateFn } from "@/game/types";

/** Thủ tục tương tác: mọi giấy tờ đều có checklist điều kiện, NPC cán bộ,
 *  câu hỏi chọn đáp án, đậu/trượt có feedback — không bấm nút là có bằng. */
const DRIVE_Q: { q: string; a: string[]; ok: number; why: string }[] = [
  { q: "Đèn vàng bật khi bạn còn cách vạch dừng 30m, đường khô. Làm gì?", a: ["Tăng ga vượt cho kịp", "Giảm tốc và dừng trước vạch", "Bấm còi rồi đi tiếp"], ok: 1, why: "Đèn vàng là chuẩn bị dừng, không phải tín hiệu tăng ga." },
  { q: "Trời mưa lớn, tầm nhìn kém, xe trước phanh gấp. Khoảng cách an toàn nên…", a: ["Giữ nguyên như trời khô", "Tăng gấp đôi, giảm tốc", "Bám sát để thấy đèn xe trước"], ok: 1, why: "Đường ướt quãng phanh dài hơn nhiều." },
  { q: "Người đi bộ đang sang đường đúng vạch, bạn đang vội.", a: ["Lách qua phía sau họ", "Dừng hẳn, nhường đường", "Bấm còi giục họ đi nhanh"], ok: 1, why: "Người đi bộ trên vạch có quyền ưu tiên tuyệt đối." },
  { q: "Uống 2 lon bia trong tiệc, cảm thấy vẫn tỉnh. Lái xe về?", a: ["Được, ít mà", "Không — gọi xe công nghệ/bạn lái hộ", "Đi chậm là ổn"], ok: 1, why: "Đã uống rượu bia thì không lái xe, không có ngưỡng 'ít mà'." },
  { q: "Xe cứu thương hú còi phía sau trên đường hẹp.", a: ["Tăng tốc chạy trước nó", "Tấp vào lề an toàn, nhường đường", "Đi giữa đường giữ tốc độ"], ok: 1, why: "Xe ưu tiên được nhường đường ngay khi an toàn." },
  { q: "Lốp sau nổ khi đang chạy nhanh. Phản ứng đúng?", a: ["Phanh gấp hết cỡ", "Giữ vô-lăng chắc, nhả ga từ từ, tấp lề", "Đánh lái mạnh vào lề"], ok: 1, why: "Phanh gấp khi nổ lốp làm xe xoay." },
  { q: "Trẻ em chạy ra từ sau xe buýt đang đỗ — bài học phòng ngừa?", a: ["Giảm tốc, đặt chân sẵn phanh khi qua xe đỗ/trường học", "Bấm còi dài", "Đi nhanh qua cho xong"], ok: 0, why: "Khuất tầm nhìn = giảm tốc trước khi thấy nguy hiểm." },
  { q: "Điện thoại reo, sếp gọi, đường đang đông.", a: ["Nghe nhanh 10 giây", "Để chuông, tấp lề an toàn mới nghe", "Kẹp vai nghe"], ok: 1, why: "Mất tập trung vài giây là đủ cho một vụ tai nạn." },
];

export function Procedures({ game, update, goTab }: { game: Game; update: UpdateFn; goTab: (t: string) => void }) {
  const c = countryOf(game.country);
  const rules = ageRulesOf(game.country, game.female);
  const [exam, setExam] = useState<null | { i: number; score: number; qs: typeof DRIVE_Q; feed: string }>(null);
  const [cvMode, setCvMode] = useState("trung thực");
  const docs = game.docs ?? {};
  const bank = game.bank;
  const Check2 = ({ ok, t }: { ok: boolean; t: string }) => (
    <p className="flex items-center gap-2 text-[13px]">{ok ? <Check size={15} className="text-[var(--teal)]" /> : <X size={15} className="text-[var(--coral)]" />}<span className={ok ? "" : "text-[var(--dim)]"}>{t}</span></p>
  );
  const Card = ({ icon: I, title, sub, children }: { icon: typeof Car; title: string; sub: string; children: React.ReactNode }) => (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--accent)]/15 text-[var(--accent)]"><I size={22} /></span>
        <div><h3 className="font-black leading-tight">{title}</h3><p className="text-xs text-[var(--dim)]">{sub}</p></div></div>
      <div className="mt-3 space-y-1.5">{children}</div>
    </section>
  );
  const btn = "mt-2.5 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 font-black text-[var(--text)] disabled:opacity-35";
  const driveFee = costOf(game, 220), passFee = costOf(game, 90);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-4">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--dim)]">Khám phá › Thủ tục & giấy tờ</p>
      <h2 className="text-2xl font-black">Thủ tục tương tác — thi, xét duyệt, phỏng vấn</h2>
      <p className="pb-4 pt-1 text-sm text-[var(--dim)]">Không giấy tờ nào tự nhiên mà có: đủ điều kiện, chuẩn bị hồ sơ, trả lời cán bộ, đậu mới được cấp. Trượt có lý do và đường làm lại.</p>
      <div className="grid gap-3 lg:grid-cols-2">
        <Card icon={Car} title="Giấy phép lái xe" sub={docs.license ? `Số ${docs.license.no} · hạng ${docs.license.classes} · hết hạn ${docs.license.expires}` : `Thi lý thuyết 5 câu tình huống + thực hành · lệ phí ${moneyFmt(driveFee, c)}`}>
          <Check2 ok={game.age >= rules.moto} t={`Đủ ${rules.moto} tuổi theo luật ${c.name} (bạn ${game.age})`} />
          <Check2 ok={!!docs.idCard} t="Có CCCD / thẻ căn cước" />
          <Check2 ok={game.stats.health >= 45} t={`Khám sức khỏe/thị lực đạt (sức khỏe ${game.stats.health}/100)`} />
          <Check2 ok={game.money >= driveFee} t={`Đủ lệ phí học + thi ${moneyFmt(driveFee, c)}`} />
          {!docs.license && !exam && (
            <button type="button" className={btn} disabled={game.age < rules.moto || !docs.idCard || game.stats.health < 45 || game.money < driveFee}
              onClick={() => { update(g => { g.money -= driveFee; }, { silent: true }); setExam({ i: 0, score: 0, qs: [...DRIVE_Q].sort(() => Math.random() - .5).slice(0, 5).map(q => { const order = q.a.map((_, i) => i).sort(() => Math.random() - .5); return { ...q, a: order.map(i => q.a[i]!), ok: order.indexOf(q.ok) }; }), feed: "" }); }}>
              Nộp hồ sơ & vào thi lý thuyết
            </button>
          )}
          {exam && (
            <div className="rounded-2xl bg-[var(--surface2)] p-3.5">
              <p className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">Sát hạch viên · câu {exam.i + 1}/5 · đúng {exam.score}</p>
              {exam.feed && <p className="pt-1 text-[13px] text-[var(--dim)]">{exam.feed}</p>}
              <p className="py-2 font-bold">{exam.qs[exam.i]!.q}</p>
              <div className="space-y-1.5">
                {exam.qs[exam.i]!.a.map((a, i) => (
                  <button key={a} type="button" className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-left text-sm font-semibold"
                    onClick={() => {
                      const q = exam.qs[exam.i]!; const score = exam.score + (i === q.ok ? 1 : 0);
                      if (exam.i + 1 < 5) { setExam({ ...exam, i: exam.i + 1, score, feed: (i === q.ok ? "Đúng. " : "Sai. ") + q.why }); return; }
                      setExam(null);
                      update(g => {
                        if (score >= 4 && Math.random() < .55 + g.stats.smart / 250) {
                          g.docs = { ...(g.docs ?? {}), license: { no: `${c.code}-${g.year}-${Math.floor(1000 + Math.random() * 9000)}`, expires: g.year + 10, classes: g.age >= rules.car ? "A1 + B" : "A1" } };
                          const m = `Đậu sát hạch lái xe (${score}/5 lý thuyết + thực hành sa hình). Bằng có điểm phạt — vi phạm là bị tước thật.`; log(g, m, "win"); return m;
                        }
                        const m = score < 4 ? `Trượt lý thuyết ${score}/5 (cần ≥4). Sát hạch viên khuyên học lại biển báo và tình huống rồi thi lại — lệ phí nộp lại từ đầu.` : "Lý thuyết đạt nhưng thực hành chạm vạch sa hình. Luyện thêm rồi thi lại nhé.";
                        log(g, m); return m;
                      }, { act: "doc-license" });
                    }}>{i + 1}. {a}</button>
                ))}
              </div>
            </div>
          )}
        </Card>

        <Card icon={FileText} title="Passport / hộ chiếu" sub={docs.passport ? `Số ${docs.passport.no} · ${docs.passport.country} · hết hạn ${docs.passport.expires}` : `Lệ phí ${moneyFmt(passFee, c)} · chờ xét · visa phỏng vấn ở Bản đồ`}>
          <Check2 ok={!!docs.birthCert} t="Có giấy khai sinh" />
          <Check2 ok={!!docs.idCard || game.age < rules.id} t={game.age < rules.id ? "Chưa đến tuổi CCCD — người giám hộ nộp thay" : "Có CCCD / ID"} />
          <Check2 ok={game.age >= rules.passportSolo || game.age >= 0} t={game.age >= rules.passportSolo ? "Đủ tuổi tự đăng ký" : "Dưới tuổi tự đăng ký — cần người giám hộ đi cùng"} />
          <Check2 ok={!((game.crime?.prisonYears ?? 0) > 0)} t="Không đang thi hành án / cấm xuất cảnh" />
          {!docs.passport && (
            <button type="button" className={btn} disabled={!docs.birthCert || game.money < passFee} onClick={() => update(g => {
              g.money -= passFee;
              if (Math.random() < .22) { const m = "Cán bộ trả hồ sơ: ảnh không đạt chuẩn nền trắng / thông tin lệch khai sinh. Bổ sung rồi nộp lại — lệ phí ảnh chụp lại tốn thêm."; log(g, m); return m; }
              g.docs = { ...(g.docs ?? {}), passport: { no: `${c.code}${Math.floor(10000000 + Math.random() * 89999999)}`, issued: g.year, expires: g.year + (g.age < 14 ? 5 : 10), country: c.name } };
              const m = `Được cấp passport ${c.name} sau khi cán bộ đối chiếu khai sinh, ảnh và người giám hộ (nếu cần). Visa từng nước vẫn phải phỏng vấn riêng ở Bản đồ.`; log(g, m, "win"); return m;
            }, { act: "doc-passport" })}>Nộp hồ sơ passport</button>
          )}
          <button type="button" className="mt-2 min-h-11 w-full rounded-2xl bg-white/8 font-bold" onClick={() => goTab("bando")}>Phỏng vấn visa / mua vé ở Bản đồ</button>
        </Card>

        <Card icon={Landmark} title="Ngân hàng — tài khoản, thẻ, vay" sub={bank ? `Tiết kiệm ${moneyFmt(bank.savings, c)} · nợ ${moneyFmt(bank.debt, c)} · điểm tín dụng ${game.creditScore ?? 70}` : "Chưa có tài khoản"}>
          <Check2 ok={game.age >= rules.bank} t={`Đủ ${rules.bank} tuổi mở tài khoản (bạn ${game.age})`} />
          <Check2 ok={!!docs.idCard} t="Có CCCD / ID" />
          <Check2 ok={(game.creditScore ?? 70) >= 55} t={`Điểm tín dụng ${game.creditScore ?? 70} (vay cần ≥55, lãi tốt ≥75)`} />
          <Check2 ok={salaryOf(game) > 0} t={salaryOf(game) > 0 ? `Có thu nhập chứng minh ${moneyFmt(salaryOf(game), c)}/năm` : "Chưa có thu nhập — vay sẽ bị từ chối"} />
          {!bank && <button type="button" className={btn} disabled={game.age < rules.bank || !docs.idCard} onClick={() => update(g => {
            g.bank = { savings: 0, debt: 0, credit: 70, insured: false, license: !!g.docs?.license };
            const m = "Mở tài khoản ngân hàng + thẻ ghi nợ sau khi tư vấn viên hỏi mục đích, nguồn thu và giải thích phí duy trì."; log(g, m); return m;
          }, { act: "bank-open" })}>Mở tài khoản & thẻ</button>}
          {bank && <button type="button" className={btn} onClick={() => update(g => {
            const income = salaryOf(g), credit = g.creditScore ?? 70;
            if (income <= 0 || credit < 55) { const m = `Thẩm định vay bị từ chối: ${income <= 0 ? "không chứng minh được thu nhập" : `điểm tín dụng ${credit} quá thấp`}. Tư vấn viên gợi ý: việc ổn định 1 năm, trả nợ cũ đúng hạn, tiết kiệm cọc trước.`; log(g, m); return m; }
            const cap = Math.round(income * (credit >= 75 ? 3 : 1.6));
            const room = cap - (g.bank!.debt ?? 0);
            if (room <= income * 0.1) { const m = `Ngân hàng từ chối: dư nợ hiện tại ${moneyFmt(g.bank!.debt, c)} đã chạm trần theo thu nhập (tối đa ${moneyFmt(cap, c)}). Trả bớt nợ hoặc tăng thu nhập rồi thẩm định lại.`; log(g, m); return m; }
            const limit = Math.round(Math.min(room, income * (credit >= 75 ? 2.2 : 1.2)));
            g.bank!.debt += limit; g.money += limit; g.creditScore = Math.max(20, (g.creditScore ?? 70) - 8);
            const m = `Vay được ${moneyFmt(limit, c)} (hạn mức theo thu nhập × điểm tín dụng ${credit}). Lãi và trả góp trừ hằng năm — nợ là tiền của tương lai.`; log(g, m); return m;
          }, { act: "bank-loan" })}>Xin vay (thẩm định thu nhập + tín dụng)</button>}
        </Card>

        <Card icon={ShieldCheck} title="Bảo hiểm y tế / xe / nhà / nhân thọ" sub={docs.insured || bank?.insured ? "Đang có bảo hiểm — bồi thường cần hồ sơ thật" : "Chưa có bảo hiểm"}>
          <Check2 ok={game.age >= 18} t="Đủ 18 tuổi tự ký hợp đồng" />
          <Check2 ok={game.stats.health >= 35} t={`Khám sức khỏe đầu vào (sức khỏe ${game.stats.health}) — bệnh có sẵn bị loại trừ/tăng phí`} />
          <Check2 ok={game.money >= costOf(game, 600)} t={`Đủ phí năm đầu ${moneyFmt(costOf(game, 600), c)}`} />
          {!(docs.insured || bank?.insured) && <button type="button" className={btn} disabled={game.age < 18 || game.money < costOf(game, 600)} onClick={() => update(g => {
            g.money -= costOf(g, 600); g.docs = { ...(g.docs ?? {}), insured: true };
            const m = "Ký bảo hiểm sau khi khai báo trung thực bệnh sử, nghề và tài sản. Khai gian là bị từ chối bồi thường — điều khoản loại trừ đã đọc kỹ."; log(g, m); return m;
          }, { act: "insurance-buy" })}>Khai báo & đăng ký bảo hiểm</button>}
          {(docs.insured || bank?.insured) && <button type="button" className={btn} onClick={() => update(g => {
            const sick = (g.medical?.conditions ?? []).length > 0;
            if (!sick) return "Không có sự kiện bảo hiểm thật để yêu cầu bồi thường. Gian lận bảo hiểm bị điều tra và từ chối.";
            const cond = g.medical!.conditions[0]!;
            if (!oncePer(g, `claim-${cond.id}-${g.year}`)) return `Hồ sơ ${cond.name} năm nay đã được bồi thường rồi — một sự kiện, một lần chi trả. Điều trị thật ở bệnh viện mới là việc tiếp theo.`;
            const pay = costOf(g, 1800); g.money += pay;
            const m = `Bồi thường ${moneyFmt(pay, c)} sau khi nộp hồ sơ bệnh viện, hóa đơn và trả lời điều tra viên. Phí năm sau tăng nhẹ.`; log(g, m); return m;
          }, { act: "insurance-claim" })}>Yêu cầu bồi thường (có hồ sơ)</button>}
        </Card>

        <Card icon={BookUser} title="Sơ yếu lý lịch / CV xin việc" sub="Tự tạo từ đời sống thật trong game — nhà tuyển dụng kiểm chứng được">
          <div className="rounded-2xl bg-[var(--surface2)] p-3.5 text-[13px] leading-relaxed">
            <p><b className="text-base">{game.name}</b> · {game.age} tuổi · {game.city}, {c.name}</p>
            <p>Học vấn: {EDU[game.edu] ?? "—"} · Chứng chỉ: {(game.certs ?? []).map(id => certOf(id)?.name ?? id).join(", ") || "chưa có"}</p>
            <p>Kỹ năng: {Object.entries(game.skills ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${skillOf(k)?.name ?? k} ${v}`).join(" · ") || "chưa rèn kỹ năng nào"}</p>
            <p>Hiện tại: {game.career ? `${careerOf(game.career.id)?.name ?? game.career.id} cấp ${game.career.level + 1}` : "chưa có việc"} · Dự án: {(game.projects ?? []).slice(-3).map(p => p.name).join("; ") || "chưa có"}</p>
            <p>Thành tích: {(game.trophies ?? []).slice(-3).join("; ") || "—"} · Án tích: {(game.crime?.record ?? 0) > 0 || (game.crime?.heat ?? 0) > 60 ? "có hồ sơ pháp lý (nhà tuyển dụng kiểm tra được)" : "không"}</p>
          </div>
          <div className="flex gap-1.5 pt-1">
            {["trung thực", "nhấn mạnh điểm mạnh", "phóng đại"].map(m => (
              <button key={m} type="button" aria-pressed={cvMode === m} onClick={() => setCvMode(m)}
                className={`min-h-10 flex-1 rounded-full text-xs font-black ${cvMode === m ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{m}</button>
            ))}
          </div>
          <p className="text-xs text-[var(--dim)]">{cvMode === "phóng đại" ? "⚠ Phóng đại bằng cấp/kinh nghiệm: phỏng vấn sẽ hỏi xoáy và kiểm chứng — bị phát hiện là mất uy tín, cooldown dài." : "CV này được dùng thật trong luồng apply/phỏng vấn ở tab Nghề nghiệp."}</p>
          <button type="button" className={btn} onClick={() => goTab("nghe")}>Dùng CV này đi xin việc</button>
        </Card>
      </div>
    </main>
  );
}
