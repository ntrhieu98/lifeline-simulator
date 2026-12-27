import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { ri } from "@/game/random";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";

/* ---------------- đời thực ---------------- */
export function LifeAdmin({ game, update }: { game: Game; update: UpdateFn }) {
  const c = countryOf(game.country);
  const b = game.bank ?? { savings: 0, debt: 0, credit: 680, insured: false, license: false };
  const row = (t: string, d: string, btn: string, fn: (g: Game) => string | void, disabled = false, cost = 0) => (
    <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3.5">
      <span className="min-w-0 flex-1"><b className="block text-sm">{t}</b><span className="text-xs text-[var(--dim)]">{d}</span></span>
      <button type="button" disabled={disabled} onClick={() => update(g => { g.bank ??= { ...b }; return fn(g); }, { ...(cost ? { cost } : undefined), act: "bank-action" })}
        className="min-h-10 shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-xs font-bold text-[var(--text)] disabled:opacity-35">{btn}</button>
    </div>
  );
  return (
    <div>
      <h3 className="text-xl font-black">Ngân hàng & đời thực</h3>
      <p className="num text-xs text-[var(--dim)]">Tiết kiệm {moneyFmt(b.savings, c)} (lãi 4,5%/năm) · Nợ {moneyFmt(b.debt, c)} · Điểm tín dụng {b.credit} · {b.insured ? "Có bảo hiểm y tế+xe+nhà" : "Chưa bảo hiểm"} · {b.license ? "Có bằng lái" : "Chưa có bằng lái"}</p>
      <div className="mt-3 grid gap-2">
        {row("Gửi tiết kiệm", "Chuyển 20% tiền mặt vào sổ tiết kiệm", "Gửi", g => {
          const amt = Math.max(0, Math.round(g.money * 0.2));
          if (!amt) return "Chưa có tiền mặt để gửi.";
          g.money -= amt; g.bank!.savings += amt; g.bank!.credit = Math.max(300, Math.min(850, g.bank!.credit + 6));
          return `Gửi ${moneyFmt(amt, c)} tiết kiệm. Quỹ dự phòng dày lên.`;
        })}
        {row("Rút tiết kiệm", "Rút toàn bộ về tiền mặt", "Rút", g => {
          if (!g.bank!.savings) return "Sổ trống.";
          g.money += g.bank!.savings; const a = g.bank!.savings; g.bank!.savings = 0;
          return `Rút ${moneyFmt(a, c)}.`;
        })}
        {row("Vay tín chấp", `Tối đa theo điểm tín dụng ${b.credit} · lãi 11%/năm`, "Vay", g => {
          const cap = Math.round(Math.max(0, (g.bank!.credit - 550) * 60) + (g.career ? 8000 : 0));
          const amt = cap - (g.bank!.debt ?? 0);
          if (amt <= 200) return `Hạn mức tín chấp đã dùng hết (nợ ${moneyFmt(g.bank!.debt, c)} / trần ${moneyFmt(cap, c)}). Trả nợ đúng hạn để mở lại hạn mức và hồi điểm tín dụng.`;
          g.money += amt; g.bank!.debt += amt; g.bank!.credit = Math.max(300, Math.min(850, g.bank!.credit - 18));
          return `Vay ${moneyFmt(amt, c)}. Nhớ: lãi không ngủ bao giờ.`;
        }, game.age < 18)}
        {row("Trả nợ", "Trả tối đa có thể, điểm tín dụng hồi phục", "Trả", g => {
          const pay = Math.min(g.bank!.debt, Math.max(0, g.money));
          if (!pay) return "Không có nợ hoặc không có tiền.";
          g.money -= pay; g.bank!.debt -= pay; g.bank!.credit = Math.max(300, Math.min(850, g.bank!.credit + 22));
          return `Trả ${moneyFmt(pay, c)} nợ. Điểm tín dụng ${g.bank!.credit}.`;
        })}
        {row("Bảo hiểm trọn gói", "Y tế + xe + nhà, phí 1.800 USD/năm, biến cố đỡ đau", b.insured ? "Đã có" : "Mua", g => {
          if (g.money < 1800) return "Chưa đủ phí bảo hiểm.";
          g.money -= 1800; g.bank!.insured = true;
          return "Đã có bảo hiểm y tế, xe và nhà. Ngủ ngon hơn hẳn.";
        }, b.insured || game.age < 18)}
        {row("Thi bằng lái", "Lý thuyết + thực hành sa hình", b.license ? "Đã có" : "Thi", g => {
          const pass = Math.random() < 0.45 + g.stats.smart / 250;
          if (pass) { g.bank!.license = true; applyFx(g, { happy: 10 }); const m = "Đậu bằng lái! Tấm thẻ nhỏ, tự do lớn."; log(g, m); return m; }
          applyFx(g, { stress: 6, money: -180 });
          return "Trượt sa hình ở bài ghép dọc. Đăng ký thi lại sau.";
        }, b.license || game.age < 18, 1)}
        {row("Khám sức khỏe tổng quát", "Xét nghiệm, siêu âm, tư vấn bác sĩ", "Khám", g => {
          const cost = g.bank!.insured ? 60 : 420;
          applyFx(g, { money: -cost, health: 6, stress: -5 });
          const m = g.stats.health < 45 ? "Bác sĩ cảnh báo: cần thay đổi lối sống ngay, kê đơn và lịch tái khám." : "Kết quả tốt. Bác sĩ khen và dặn ngủ đủ.";
          log(g, m); return m;
        }, false, 1)}
        {row(game.pet ? `Chăm ${game.pet.name}` : "Nhận nuôi thú cưng",
          game.pet ? `${game.pet.kind} · gắn bó ${game.pet.bond}/100` : "Chó/mèo từ trạm cứu hộ",
          game.pet ? "Chơi cùng" : "Nhận nuôi", g => {
            if (g.pet) { g.pet.bond = clamp(g.pet.bond + 12); applyFx(g, { happy: 10, stress: -10 }); return `Một buổi chiều với ${g.pet.name}. Liều thuốc tinh thần tốt nhất, không cần đơn.`; }
            const kind = Math.random() < 0.5 ? "Chó Corgi" : "Mèo Anh lông ngắn";
            g.pet = { name: ["Mochi", "Bơ", "Nắng", "Đậu", "Miu"][ri(0, 4)]!, kind, age: 0, bond: 55 };
            applyFx(g, { happy: 14, money: -350 });
            const m = `Bạn nhận nuôi ${kind} và đặt tên ${g.pet.name}. Nhà từ nay có thêm một trái tim.`;
            log(g, m, "year"); return m;
          }, game.age < 8, 1)}
        {row("Từ thiện", "Quyên góp 2% tiền mặt cho trẻ em vùng xa", "Quyên góp", g => {
          const amt = Math.max(20, Math.round(g.money * 0.02));
          if (g.money < amt) return "Chưa đủ tiền.";
          applyFx(g, { money: -amt, happy: 9, fame: 3, social: 4 });
          const m = `Quyên góp ${moneyFmt(amt, c)}. Một lớp học vùng cao có thêm sách và máy tính.`;
          log(g, m); return m;
        })}
        {row("Đăng nội dung creator", "Video về đời sống của bạn — có thể viral", "Đăng", g => {
          const viral = Math.random() < 0.12 + g.stats.fame / 400;
          if (viral) { applyFx(g, { fame: 12, money: ri(800, 9000), happy: 12, social: 6 }); const m = "Video VIRAL! Triệu lượt xem, nhãn hàng nhắn tin, người lạ nhận ra bạn ở quán cafe."; log(g, m, "year"); return m; }
          applyFx(g, { fame: 2, happy: 4 });
          return "Video được vài nghìn lượt xem. Khán giả trung thành tăng chậm mà chắc.";
        }, game.age < 13, 1)}
      </div>
    </div>
  );
}
