// Giấy tờ & di chuyển thật: CCCD, passport đăng ký/gia hạn, visa theo cặp
// quốc gia, vé máy bay quốc tế, vé nội địa (máy bay/tàu/xe khách/tự lái —
// không cần passport). Thiếu giấy tờ thì bị chặn rõ ràng, kèm nút xử lý.
// Hãng/chuyến hư cấu; độ khó visa suy ra minh bạch, không phải tư vấn thật.
import { useState } from "react";
import { Baby, Bus, Car, CreditCard, FileCheck2, IdCard, Lock, Plane, ShieldCheck, TrainFront } from "lucide-react";
import { ageRulesOf, DOC_MILESTONES } from "@/game/ageRules";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { visaOf } from "@/data/geo/cities";

const ASEAN = ["VN","TH","SG","MY","ID","PH","KH","LA","MM","BN"];
const EU = ["FR","DE","IT","ES","PT","NL","BE","AT","SE","DK","FI","PL","CZ","HU","GR","IE","HR","RO","BG","SK","SI","LT","LV","EE","LU","MT","CY"];
export type VisaKind = "none" | "free" | "evisa" | "onarrival" | "embassy";
export function visaRequirement(from: string, to: string): { kind: VisaKind; label: string; fee: number; stay: string; difficulty: number } {
  if (from === to) return { kind: "none", label: "Trong nước — không cần passport/visa", fee: 0, stay: "—", difficulty: 0 };
  if ((ASEAN.includes(from) && ASEAN.includes(to)) || (EU.includes(from) && EU.includes(to)))
    return { kind: "free", label: "Miễn visa (khối khu vực), chỉ cần passport còn hạn ≥6 tháng", fee: 0, stay: "30 ngày", difficulty: 5 };
  const d = visaOf(countryOf(to)).difficulty;
  if (d <= 35) return { kind: "onarrival", label: "Visa tại cửa khẩu / e-visa đơn giản", fee: 35, stay: "30 ngày", difficulty: d };
  if (d <= 58) return { kind: "evisa", label: "E-visa xin trước: ảnh, vé khứ hồi, khách sạn, bảo hiểm du lịch", fee: 80, stay: "90 ngày", difficulty: d };
  return { kind: "embassy", label: "Visa xin trước + phỏng vấn: chứng minh tài chính, việc làm/học tập, thư mời nếu có", fee: 185, stay: "Theo hồ sơ (thường 90 ngày–10 năm nhiều lần)", difficulty: d };
}
export const passportOk = (g: Game) => !!g.docs?.passport && !g.docs.passport.pending && g.docs.passport.expires > g.year;
export const visaOk = (g: Game, to: string) => {
  const r = visaRequirement(g.country, to);
  if (r.kind === "none" || r.kind === "free" || r.kind === "onarrival") return true;
  const v = g.docs?.visas?.[to];
  return !!v && v.expires >= g.year;
};
const mask = (no: string) => `${no.slice(0, 2)}••••${no.slice(-2)}`;
const docNo = (g: Game, p: string) => `${p}${String(10000000 + ((g.seed * 7919) % 89999999))}`;

export function registerPassport(g: Game): string {
  g.docs ??= {};
  const fee = g.age < 18 ? 25 : 60;
  applyFx(g, { money: g.age < 18 ? 0 : -fee, stress: 3 }); // trẻ em: cha mẹ nộp phí
  g.docs.passport = { no: docNo(g, g.country), issued: g.year, expires: g.year + (g.age < 18 ? 5 : 10), country: g.country, pending: true };
  const solo = g.age >= ageRulesOf(g.country).passportSolo;
  const msg = `Đã nộp hồ sơ passport ${countryOf(g.country).name}${solo ? "" : " cùng cha mẹ/người giám hộ (giấy khai sinh + giấy tờ người đi cùng + văn bản đồng ý)"}: tờ khai, ảnh 4×6, phí ${moneyFmt(fee, countryOf(g.country))}. Hẹn nhận sau 8 ngày làm việc.`;
  log(g, msg); return msg;
}

function Card({ icon: Icon, title, tint, children }: { icon: typeof IdCard; title: string; tint: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex items-center gap-2.5 px-4 py-3 text-white" style={{ background: tint }}>
        <Icon size={20} /><b className="text-sm tracking-wide">{title}</b>
      </div>
      <div className="p-4 text-sm">{children}</div>
    </section>
  );
}
const btn = "mt-3 min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface2)] font-bold text-[var(--text)] disabled:opacity-40";

export function DocumentsTab({ game, update }: { game: Game; update: UpdateFn }) {
  const c = countryOf(game.country);
  const d = game.docs ?? {};
  const r = ageRulesOf(game.country, game.female);
  const hasId = d.idCard ?? game.age >= r.id;
  const locked = (need: number, what: string) => (
    <p className="flex items-start gap-2 text-[var(--soft)]"><Lock size={15} className="mt-0.5 shrink-0 text-[var(--coral)]" />
      <span>Đủ <b>{need} tuổi</b> tại {c.name} mới được đăng ký/cấp {what} — dự kiến năm {game.year + need - game.age}.</span></p>
  );
  const [q, setQ] = useState("");
  const [ruleCode, setRuleCode] = useState(game.country); // so mốc tuổi nước khác mà không cần chuyển nước
  const rc = countryOf(ruleCode);
  const rr = ageRulesOf(ruleCode, game.female);
  const visas = Object.entries(d.visas ?? {}).filter(([code]) => countryOf(code).name.toLowerCase().includes(q.toLowerCase()));
  return (
    <main className="px-4 pt-4">
      <h2 className="text-xl font-black">Hồ sơ & giấy tờ</h2>
      <p className="pb-3 text-sm text-[var(--dim)]">Ví giấy tờ của {game.name}. Số hiệu ẩn một phần; thủ tục mô phỏng trong game.</p>
      <div className="grid gap-3 lg:grid-cols-2">
        <Card icon={Baby} title={`HỒ SƠ CHÀO ĐỜI · ${c.name}`} tint="linear-gradient(120deg,#4a3029,#7a4a3a)">
          <p><b>{game.name}</b>{game.birthInfo ? ` · sinh ${game.birthInfo.date} · ${game.birthInfo.weightKg} kg · ${game.birthInfo.lengthCm} cm` : ""}</p>
          {d.birthCert
            ? <p className="text-[var(--dim)]">Giấy khai sinh & mã định danh: <b className="text-[var(--teal)]">đã đăng ký</b> — nền của mọi giấy tờ sau này.</p>
            : (<>
              <p className="text-[var(--soft)]">Mới chào đời nên chưa có giấy tờ cá nhân nào — chỉ có hồ sơ bệnh viện. Cha mẹ/người giám hộ đăng ký khai sinh và quốc tịch theo luật {c.name}.</p>
              <button type="button" className={btn} onClick={() => update(g => { g.docs ??= {}; g.docs.birthCert = true; const m = `Cha mẹ đã đăng ký khai sinh cho ${g.name} tại ${c.name}: có giấy khai sinh và mã định danh cá nhân.`; log(g, m, "year"); return m; }, { act: "doc-birth" })}>Cha mẹ đăng ký khai sinh</button>
            </>)}
        </Card>
        <Card icon={IdCard} title={`CCCD / ID · ${c.name}`} tint="linear-gradient(120deg,#24343d,#466370)">
          {game.age < r.id ? locked(r.id, "CCCD/ID") : hasId ? (<>
            <p><b>{game.name}</b> · {game.age} tuổi · {game.city}</p>
            <p className="num text-[var(--dim)]">Số {mask(docNo(game, "0"))} · còn hạn</p>
            <p className="pt-1 text-xs text-[var(--dim)]">Dùng cho: vé nội địa, ngân hàng, thuê nhà, việc làm.</p>
          </>) : (<>
            <p className="text-[var(--soft)]">Đã đủ {r.id} tuổi — đi chụp ảnh, lấy vân tay và nhận thẻ căn cước đầu tiên.</p>
            <button type="button" className={btn} onClick={() => update(g => { g.docs ??= {}; g.docs.idCard = true; applyFx(g, { stress: 2, happy: 3 }); const m = `Đã nhận CCCD/ID ${c.name} — cột mốc thành người có giấy tờ.`; log(g, m, "year"); return m; }, { act: "doc-id" })}>Làm CCCD / ID</button>
          </>)}
        </Card>
        <Card icon={FileCheck2} title={`PASSPORT · ${c.flag} ${c.name}`} tint="linear-gradient(120deg,#123524,#1e5a44)">
          {d.passport ? (<>
            <p><b>{game.name}</b> · Quốc tịch {countryOf(d.passport.country).name}</p>
            <p className="num text-[var(--dim)]">Số {mask(d.passport.no)} · cấp {d.passport.issued} · hết hạn {d.passport.expires} · {d.passport.pending ? "Đang chờ nhận" : passportOk(game) ? "Còn hạn" : "ĐÃ HẾT HẠN"}</p>
            {d.passport.pending
              ? <button type="button" className={btn} onClick={() => update(g => { g.docs!.passport!.pending = false; const m = "Đã nhận passport. Biên giới từ nay là một lựa chọn, không phải một bức tường."; log(g, m); return m; }, { act: "doc-passport-pickup" })}>Nhận passport</button>
              : <button type="button" className={btn} onClick={() => update(g => registerPassport(g), { act: "doc-passport" })}>{passportOk(game) ? "Cấp lại (mất/hỏng)" : "Gia hạn passport"}</button>}
          </>) : (<>
            {!d.birthCert && !hasId
              ? <p className="flex items-start gap-2 text-[var(--soft)]"><Lock size={15} className="mt-0.5 shrink-0 text-[var(--coral)]" /><span>Chưa có giấy khai sinh thì chưa làm passport được — cha mẹ đăng ký khai sinh trước.</span></p>
              : (<>
                <p className="text-[var(--soft)]">Chưa có passport — không xuất cảnh được. {game.age < r.passportSolo ? `Dưới ${r.passportSolo} tuổi tại ${c.name}: cha mẹ/người giám hộ đăng ký hộ, kèm giấy khai sinh + đồng ý của người đi cùng, hạn 5 năm.` : "Tự đăng ký được, hạn 10 năm."}</p>
                <button type="button" className={btn} onClick={() => update(g => registerPassport(g), { act: "doc-passport" })}>Đăng ký passport · {game.age < 18 ? "cha mẹ nộp phí" : moneyFmt(60, c)}</button>
              </>)}
          </>)}
        </Card>
        <Card icon={Car} title="GIẤY PHÉP LÁI XE" tint="linear-gradient(120deg,#4a3418,#7a5a24)">
          {d.license ? <p className="num">Số {mask(d.license.no)} · hạng {d.license.classes} · hết hạn {d.license.expires}</p>
            : game.age < r.moto ? locked(r.moto, `bằng lái xe máy (ô tô từ ${r.car} tuổi)`) : <p className="text-[var(--soft)]">Chưa có bằng — không tự lái được. {game.age < r.car ? `Đủ tuổi xe máy (${r.moto}); ô tô chờ tới ${r.car} tuổi tại ${c.name}.` : ""}</p>}
          {!d.license && game.age >= r.moto && (
            <button type="button" className={btn} onClick={() => update(g => {
              g.docs ??= {}; applyFx(g, { money: -320, stress: 6 });
              if (Math.random() < 0.28) { const m = "Trượt phần sa hình lần đầu. Hẹn thi lại — ai cũng có một lần như thế."; log(g, m); return m; }
              g.docs.license = { no: docNo(g, "B2"), expires: g.year + 10, classes: g.age >= ageRulesOf(g.country).car ? "B (ô tô) + A (xe máy)" : "A (xe máy)" };
              g.bank = { savings: g.bank?.savings ?? 0, debt: g.bank?.debt ?? 0, credit: g.bank?.credit ?? 650, insured: g.bank?.insured ?? false, license: true };
              const m = `Đậu bằng lái ${g.docs.license.classes}. Đường dài từ nay thuộc về bạn.`; log(g, m); return m;
            }, { act: "doc-license" })}>Học & thi bằng lái · {moneyFmt(320, c)}</button>)}
        </Card>
        <Card icon={ShieldCheck} title="BẢO HIỂM & NGÂN HÀNG" tint="linear-gradient(120deg,#2c3432,#4d605a)">
          {game.age < r.bank ? locked(r.bank, "tài khoản ngân hàng & thẻ riêng (trước đó cha mẹ giữ hộ)")
            : <p className="num"><CreditCard size={14} className="mr-1 inline" />Thẻ •••• {String(game.seed % 10000).padStart(4, "0")} · điểm tín dụng {game.bank?.credit ?? 650}</p>}
          <p className="text-[var(--dim)]">Bảo hiểm y tế/du lịch: {d.insured || game.bank?.insured ? "Đang hiệu lực" : "Chưa mua — visa nhiều nước yêu cầu"}</p>
          {!(d.insured || game.bank?.insured) && game.age >= 18 && (
            <button type="button" className={btn} onClick={() => update(g => { g.docs ??= {}; g.docs.insured = true; applyFx(g, { money: -240, stress: -4 }); const m = "Đã mua bảo hiểm y tế + du lịch năm nay."; log(g, m); return m; }, { act: "doc-insurance" })}>Mua bảo hiểm · {moneyFmt(240, c)}/năm</button>)}
        </Card>
      </div>

      <div className="mb-2 mt-6 flex flex-wrap items-center gap-2">
        <h3 className="font-black">Mốc tuổi tại {rc.flag} {rc.name}</h3>
        <select aria-label="So mốc tuổi giấy tờ theo quốc gia" value={ruleCode} onChange={e => setRuleCode(e.target.value)}
          className="min-h-10 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm font-bold">
          {[...new Set([game.country, "VN", "US", "JP", "DE", "FR", "GB", "KR", "CN", "IN", "AU", "CA", "TH", "SG", "BR"])].map(x => (
            <option key={x} value={x}>{countryOf(x).flag} {countryOf(x).name}{x === game.country ? " (nơi sống)" : ""}</option>))}
        </select>
        {ruleCode !== game.country && <span className="text-xs text-[var(--dim)]">Đang so với tuổi {game.age} hiện tại — giấy tờ thật vẫn theo {c.name}.</span>}
      </div>
      {rr.note && <p className="pb-2 text-xs text-[var(--dim)]">{rr.note}. Mốc mô phỏng trong game, xấp xỉ luật thật.</p>}
      <div className="grid gap-1.5 sm:grid-cols-2">
        {DOC_MILESTONES.map(([k, label]) => {
          const need = rr[k] as number; const ok = game.age >= need;
          return (
            <div key={k} className={`flex min-h-11 items-center gap-2.5 rounded-2xl border px-3.5 text-sm ${ok ? "border-[var(--teal)]/35 bg-[var(--teal)]/6" : "border-[var(--border)] bg-[var(--surface)] opacity-75"}`}>
              {ok ? <FileCheck2 size={16} className="shrink-0 text-[var(--teal)]" /> : <Lock size={15} className="shrink-0 text-[var(--coral)]" />}
              <span className="min-w-0">{label}</span>
              <b className="num ml-auto shrink-0 text-xs">{ok ? `${need}+ ✓` : `${need} tuổi · ${game.year + need - game.age}`}</b>
            </div>
          );
        })}
      </div>

      <h3 className="mb-2 mt-6 font-black">Visa đã có</h3>
      <input aria-label="Tìm visa" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm theo quốc gia…"
        className="mb-2 min-h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm" />
      {visas.length ? <div className="grid gap-2.5 sm:grid-cols-2">{visas.map(([code, v]) => (
        <div key={code} className="rounded-3xl border border-[var(--teal)]/40 bg-[var(--teal)]/7 p-4">
          <b>{countryOf(code).flag} {countryOf(code).name}</b>
          <p className="text-sm text-[var(--soft)]">{v.type} · {v.purpose} · lưu trú {v.stay} · hết hạn {v.expires}</p>
        </div>))}</div>
        : <p className="rounded-3xl bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">Chưa có visa nào. Chọn một thành phố quốc tế ở Bản đồ — game sẽ chỉ rõ cần miễn visa, e-visa hay phỏng vấn.</p>}

      <h3 className="mb-2 mt-6 font-black">Vé & lịch trình</h3>
      {(game.tickets ?? []).length ? (game.tickets ?? []).slice(0, 8).map(t => (
        <div key={t.id} className="mb-2 flex items-center gap-3 rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-4">
          <Plane className="shrink-0 text-[var(--accent)]" />
          <div className="min-w-0 text-sm"><b>{t.mode} → {t.to}</b><p className="text-xs text-[var(--dim)]">{t.detail} · {t.year} · {t.used ? "Đã đi" : "Chưa dùng"}</p></div>
          <b className="num ml-auto shrink-0">{moneyFmt(t.price, c)}</b>
        </div>))
        : <p className="rounded-3xl bg-[var(--surface)] p-4 text-sm text-[var(--dim)]">Chưa mua vé nào.</p>}
    </main>
  );
}

/* ---------- Cổng di chuyển trong Bản đồ ---------- */
export interface TicketChoice { mode: string; detail: string; price: number; hours: number; checkedIn?: boolean }
export function TravelPanel({ game, update, toName, toCountry, dist, ticket, setTicket }: {
  game: Game; update: UpdateFn; toName: string; toCountry: string; dist: number;
  ticket: TicketChoice | null; setTicket: (t: TicketChoice | null) => void;
}) {
  const [purpose, setPurpose] = useState("Du lịch");
  const [guardian, setGuardian] = useState(false); // trẻ dưới 12 không tự mua vé/đi một mình
  const [cls, setCls] = useState("Phổ thông");
  const req = visaRequirement(game.country, toCountry);
  const intl = req.kind !== "none";
  const here = countryOf(game.country);
  const dest = countryOf(toCountry);
  const hasPassport = passportOk(game);
  const hasVisa = visaOk(game, toCountry);
  const vehicle = (game.inventory ?? []).find(i => i.kind === "car" || i.kind === "motorbike");
  const canDrive = !!vehicle && !!game.docs?.license;
  const flightBase = Math.round(70 + dist * (intl ? 0.085 : 0.06));
  const classMul = cls === "Thương gia" ? 3.4 : cls === "Phổ thông đặc biệt" ? 1.7 : 1;
  const options: TicketChoice[] = intl ? [
    { mode: "Máy bay thẳng", detail: `Aurora Air AU${100 + (dist % 800)} · ${game.city} → ${toName} · ${cls} · 23kg ký gửi · check-in online`, price: Math.round(flightBase * classMul), hours: Math.max(1, Math.round(dist / 780)) },
    { mode: "Máy bay quá cảnh", detail: `Nimbus Airways · quá cảnh 3h25 · ${cls} · 20kg · rẻ hơn, mệt hơn`, price: Math.round(flightBase * 0.78 * classMul), hours: Math.max(2, Math.round(dist / 780) + 4) },
    { mode: "Máy bay linh hoạt", detail: `Voltia Air · đổi/hủy miễn phí · ${cls} · 32kg + suất ăn`, price: Math.round(flightBase * 1.28 * classMul), hours: Math.max(1, Math.round(dist / 780)) },
  ] : [
    ...(dist > 250 ? [{ mode: "Máy bay nội địa", detail: `Aurora Air nội địa · ${cls} · 20kg · chỉ cần CCCD`, price: Math.round(flightBase * classMul), hours: Math.max(1, Math.round(dist / 700)) }] : []),
    { mode: "Tàu hỏa", detail: "Giường nằm/ghế mềm, toa ăn, ga trung tâm → ga trung tâm", price: Math.round(18 + dist * 0.035), hours: Math.max(1, Math.round(dist / 65)) },
    { mode: "Xe khách giường nằm", detail: "Đón ở bến, trả trung tâm, 20kg hành lý, chạy đêm", price: Math.round(12 + dist * 0.028), hours: Math.max(1, Math.round(dist / 55)) },
    ...(dist < 120 ? [{ mode: "Taxi / metro / bus", detail: "Đi gần: không cần đặt trước, trả theo km", price: Math.max(4, Math.round(dist * 0.4)), hours: Math.max(1, Math.round(dist / 40)) }] : []),
    ...(canDrive ? [{ mode: `Tự lái ${vehicle!.name}`, detail: `Biển ${vehicle!.plate ?? "—"} · xăng/điện + phí đường · tự do dừng dọc đường`, price: Math.round(dist * 0.09), hours: Math.max(1, Math.round(dist / 62)) }] : []),
  ];
  const attempts = game.docs?.visaAttempts?.[toCountry] ?? 0;
  const familyPays = game.age < 18; // trẻ đi cùng gia đình: cha mẹ trả vé/phí, không bị chặn vì tiền riêng = 0
  const chance = clamp(122 - req.difficulty + game.edu * 7 + game.stats.smart * 0.16 + (game.money > 20000 ? 10 : game.money > 6000 ? 5 : -8) + (game.career ? 9 : 0) + (game.docs?.insured ? 4 : 0) + attempts * 14);

  return (
    <section className="mt-3 rounded-3xl border border-[var(--accent)]/40 bg-[var(--accent)]/6 p-4" aria-label="Giấy tờ và vé cho chuyến đi">
      <b className="flex items-center gap-2">{intl ? <Plane size={17} /> : <Bus size={17} />}
        {intl ? `Xuất cảnh: ${here.name} → ${dest.name}` : `Đi trong nước tới ${toName} — không cần passport/visa`}</b>
      <p className="pt-1 text-sm text-[var(--soft)]">{req.label}{intl ? ` · lưu trú ${req.stay}` : ""}. Khoảng {dist.toLocaleString("vi-VN")} km.</p>

      {intl && !hasPassport && (
        <div className="mt-3 rounded-2xl bg-[var(--coral)]/12 p-3 text-sm">
          <b className="text-[var(--coral)]">Bị chặn: chưa có passport còn hạn.</b>
          {game.docs?.passport?.pending
            ? <button type="button" className={btn} onClick={() => update(g => { g.docs!.passport!.pending = false; return "Đã nhận passport."; }, { act: "doc-passport-pickup" })}>Nhận passport đã đăng ký</button>
            : !game.docs?.birthCert && !game.docs?.idCard
              ? (<>
                  <p className="pt-1 text-[var(--soft)]">Chưa có giấy khai sinh thì chưa làm passport được — cha mẹ/người giám hộ đăng ký khai sinh và quốc tịch trước.</p>
                  <button type="button" className={btn} onClick={() => update(g => { g.docs ??= {}; g.docs.birthCert = true; const m = `Cha mẹ đã đăng ký khai sinh cho ${g.name} tại ${here.name}: có giấy khai sinh và mã định danh cá nhân.`; log(g, m, "year"); return m; }, { act: "doc-birth" })}>Cha mẹ đăng ký khai sinh trước</button>
                </>)
              : <button type="button" className={btn} onClick={() => update(g => registerPassport(g), { act: "doc-passport" })}>Đăng ký passport ngay</button>}
        </div>
      )}
      {intl && hasPassport && !hasVisa && (
        <div className="mt-3 rounded-2xl bg-[var(--coral)]/12 p-3 text-sm">
          <b className="text-[var(--coral)]">Bị chặn: chưa có visa {dest.name}.</b>
          <p className="pt-1 text-[var(--soft)]">Hồ sơ: passport, ảnh, chứng minh tài chính, vé khứ hồi dự kiến, khách sạn, bảo hiểm du lịch{req.kind === "embassy" ? ", lịch phỏng vấn" : ""}. Cơ hội đậu khoảng {chance}%{chance < 50 ? " — dưới ngưỡng hồ sơ, gần như chắc chắn bị trả lại để bổ sung" : ""}.{attempts ? ` Đã bị từ chối ${attempts} lần — lần này hồ sơ bổ sung sổ tiết kiệm, hợp đồng lao động và lịch trình chặt hơn (+${attempts * 14}%).` : ""}</p>
          <label className="mt-2 flex items-center gap-2 text-sm">Mục đích
            <select aria-label="Mục đích visa" value={purpose} onChange={e => setPurpose(e.target.value)} className="min-h-10 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5">
              {(game.age < 18 ? ["Du lịch cùng gia đình", "Thăm thân", "Du học (có bảo trợ)"] : ["Du lịch", "Du học", "Làm việc", "Thăm thân", "Định cư"]).map(p => <option key={p}>{p}</option>)}
            </select></label>
          <button type="button" className={btn} onClick={() => update(g => {
            g.docs ??= {}; g.docs.visas ??= {}; g.docs.visaAttempts ??= {};
            applyFx(g, { money: g.age < 18 ? 0 : -req.fee, stress: 8 });
            if (chance < 50 || Math.random() * 100 > chance) { // hồ sơ dưới ngưỡng 50%: lãnh sự trả hồ sơ ngay
              g.docs.visaAttempts[toCountry] = attempts + 1;
              const m = `Visa ${dest.name} (${purpose}) bị từ chối lần ${attempts + 1}: ràng buộc tài chính/công việc chưa đủ thuyết phục. ${g.age < 18 ? "Gia đình" : "Bạn"} mất phí $${req.fee}; bổ sung sổ tiết kiệm, hợp đồng lao động rồi nộp lại — cơ hội lần sau cao hơn rõ rệt.`;
              log(g, m); return m;
            }
            g.docs.visas[toCountry] = { type: req.kind === "embassy" ? "Visa lãnh sự nhiều lần" : "E-visa", purpose, expires: g.year + (req.kind === "embassy" ? 5 : 1), stay: req.stay };
            const m = `ĐẬU visa ${dest.name} (${purpose}, lưu trú ${req.stay})! Dán vào passport, chụp ảnh gửi cả nhà.`;
            log(g, m, "year"); return m;
          }, { act: "doc-visa" })}>Xin visa {dest.name} · phí ${req.fee}</button>
        </div>
      )}

      {(game.age < 12 || (intl && game.age < 18)) && !guardian && !ticket && (
        <div className="mt-3 rounded-2xl bg-[var(--coral)]/12 p-3 text-sm">
          <b className="text-[var(--coral)]">{game.age} tuổi: không tự mua vé hay {intl ? "xuất cảnh" : "đi xa"} một mình.</b>
          <p className="pt-1 text-[var(--soft)]">Cần cha mẹ/người giám hộ đi cùng, giấy khai sinh{intl ? ", passport trẻ em và văn bản đồng ý" : ""} theo luật {here.name} và hãng vận chuyển.</p>
          <button type="button" className={btn} onClick={() => setGuardian(true)}>{game.age < 12 ? "Cha mẹ / người giám hộ đi cùng" : "Có đồng ý bằng văn bản của cha mẹ / người giám hộ"}</button>
        </div>
      )}
      {((game.age >= 12 && !(intl && game.age < 18)) || guardian) && (!intl || (hasPassport && hasVisa)) && !ticket && (
        <div className="mt-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <b>Chọn vé{familyPays ? " (gia đình chi trả)" : ""}</b>
            <select aria-label="Hạng ghế" value={cls} onChange={e => setCls(e.target.value)} className="min-h-10 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5">
              {["Phổ thông", "Phổ thông đặc biệt", "Thương gia"].map(x => <option key={x}>{x}</option>)}
            </select>
            {!canDrive && !intl && <span className="text-xs text-[var(--dim)]">Tự lái cần xe + bằng lái (Hồ sơ giấy tờ).</span>}
          </div>
          <div className="mt-2 space-y-2">
            {options.map(o => (
              <button key={o.mode} type="button" disabled={!familyPays && game.money < o.price}
                onClick={() => {
                  const ok = update(g => {
                    applyFx(g, { money: g.age < 18 ? 0 : -o.price });
                    g.tickets = [{ id: `t${Date.now()}`, to: toName, country: toCountry, mode: o.mode, detail: o.detail, price: o.price, year: g.year }, ...(g.tickets ?? [])];
                    const m = `Đã mua vé ${o.mode} tới ${toName} (${o.hours} giờ, ${moneyFmt(o.price, here)}${g.age < 18 ? " — gia đình chi trả" : ""}). Boarding pass trong điện thoại.`;
                    log(g, m); return m;
                  }, { act: "ticket-buy" });
                  if (ok) setTicket(o);
                }}
                className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 text-left disabled:opacity-40">
                {o.mode.includes("Tàu") ? <TrainFront className="shrink-0 text-[var(--teal)]" /> : o.mode.includes("lái") ? <Car className="shrink-0 text-[var(--teal)]" /> : o.mode.includes("khách") || o.mode.includes("Taxi") ? <Bus className="shrink-0 text-[var(--teal)]" /> : <Plane className="shrink-0 text-[var(--teal)]" />}
                <span className="min-w-0 text-sm"><b>{o.mode} · ~{o.hours} giờ</b><span className="block text-xs text-[var(--dim)]">{o.detail}</span></span>
                <b className="num ml-auto shrink-0 text-[var(--accent)]">{moneyFmt(o.price, here)}</b>
              </button>
            ))}
          </div>
        </div>
      )}
      {ticket && !ticket.checkedIn && (
        <button type="button" className="mt-3 min-h-12 w-full rounded-2xl bg-[var(--accent)] font-black text-[var(--on-accent)]"
          onClick={() => { setTicket({ ...ticket, checkedIn: true }); update(g => { const t = (g.tickets ?? []).find(x => !x.used && x.to === toName); if (t && !t.detail.includes("đã check-in")) t.detail += " · đã check-in"; return `Check-in xong cho ${ticket.mode} tới ${toName}. Boarding pass đã sẵn trong điện thoại.`; }, { act: "ticket-checkin" }); }}>
          Check-in online — lấy boarding pass</button>
      )}
      {ticket?.checkedIn && (
        <div className="mt-3 overflow-hidden rounded-2xl border border-dashed border-[var(--teal)]/60 bg-[#101828] p-3.5 text-sm" aria-label="Boarding pass">
          <b className="tracking-wide text-[var(--teal)]">BOARDING PASS · {ticket.mode.toUpperCase()}</b>
          <p className="num pt-1.5"><b>{game.city} → {toName}</b> · {game.name} · ghế {4 + dist % 28}{"ABCDEF"[dist % 6]} · cửa/toa {2 + dist % 18} · nhóm {1 + dist % 4} · lên tàu/máy bay trước {intl ? "60" : "30"} phút</p>
          <p className="pt-0.5 text-xs text-[var(--dim)]">{ticket.detail} · ~{ticket.hours} giờ · mã đặt chỗ {here.code}{String(100000 + (game.seed * 37 + dist) % 899999)} · giấy tờ: {intl ? "passport + visa đã kiểm tra" : "CCCD/vé điện tử, không cần passport"}</p>
          <p className="num pt-1 text-lg leading-none tracking-[.3em]" aria-hidden>▦▤▦▥▦▤▦▦▥▤</p>
        </div>
      )}
      {ticket && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--teal)]/12 p-3 text-sm">
          <b className="text-[var(--teal)]">✓ Vé {ticket.mode} → {toName}</b>
          <span className="text-xs text-[var(--soft)]">{ticket.detail} · ~{ticket.hours} giờ{intl && ticket.hours > 6 ? " · sẽ jet lag" : ""}</span>
          <button type="button" className="ml-auto min-h-9 rounded-full bg-white/10 px-3 text-xs font-bold"
            onClick={() => { update(g => { const t = (g.tickets ?? []).find(x => !x.used && x.to === toName && x.mode === ticket.mode); if (!t) return "Vé này đã hủy hoặc đã dùng rồi — hãng không hoàn tiền hai lần cho một vé."; t.used = true; t.detail += " · ĐÃ HỦY"; applyFx(g, { moneyExact: g.age < 18 ? 0 : Math.round(t.price * 0.7) }); return `Đã hủy vé ${t.mode} → ${toName}, hoàn 70% (${moneyFmt(Math.round(t.price * 0.7), here)}). Vé bị vô hiệu ngay, không khởi hành bằng vé đã hủy được.`; }, { act: "ticket-cancel" }); setTicket(null); }}>
            Hủy vé (hoàn 70%)</button>
        </div>
      )}
    </section>
  );
}
