import { gameDay } from "./calendar";
import { log } from "./log";
import { rng } from "./random";
import type { Game } from "./types";

export const products = [
  { name: "Cà phê · Mang đi", setup: 1200, ticket: 4, demand: 420 },
  { name: "Cà phê · Rang xay", setup: 2200, ticket: 12, demand: 210 },
  { name: "Thời trang · Áo thun", setup: 1800, ticket: 16, demand: 130 },
  { name: "Thời trang · Túi da", setup: 3600, ticket: 48, demand: 70 },
] as const;
export const prices = [90, 100, 120] as const;
type Report = { day: number; customers: number; revenue: number; expenses: number; competition: boolean };
export interface Business {
  product: number;
  opened: number;
  next: number;
  cash: number;
  retained: number;
  branches: number;
  staff: number;
  price: typeof prices[number];
  marketing: boolean;
  manager: boolean;
  funded: boolean;
  reports: Report[];
}

export type Decision =
  | { kind: "open"; product: number; capital: 2 | 3 }
  | { kind: "price"; value: Business["price"] }
  | { kind: "marketing" | "manager"; value: boolean }
  | { kind: "hire" | "dismiss" | "expand" | "fund" | "deposit" | "withdraw" }
  | { kind: "sell"; minimum: number };

export function restoreBusiness(g: Game) {
  const b = g.business;
  if (!b || g.age < 18 || !Number.isInteger(b.product) || !products[b.product]
    || ![b.opened, b.next, b.cash, b.retained, b.staff, b.branches].every(Number.isSafeInteger)
    || b.opened > gameDay(g) || b.next <= b.opened || Math.abs(b.next - gameDay(g)) > 365
    || b.branches < 1 || b.branches > 5 || b.staff < 0 || b.staff > b.branches * 3
    || !prices.includes(b.price) || ![b.marketing, b.manager, b.funded].every(v => typeof v === "boolean")) return null;
  b.reports = Array.isArray(b.reports) ? b.reports.filter(r => r && typeof r.competition === "boolean"
    && [r.day, r.customers, r.revenue, r.expenses].every(Number.isSafeInteger)).slice(-12) : [];
  return b;
}

type Product = typeof products[number];
const rent = (item: Product) => Math.round(item.setup * 0.38);
const capacityOf = (item: Product, staff: number, manager: boolean) =>
  Math.floor(item.demand * (0.7 + staff * 0.55) * (manager ? 1.4 : 1));

function sales(item: Product, price: number, overhead: number, customers: number) {
  const revenue = Math.round(customers * item.ticket * price / 100);
  const expenses = overhead + Math.round(customers * item.ticket * 0.4);
  return { revenue, expenses };
}

export function breakEven(item: Product, b?: Business | null) {
  const price = b?.price ?? 100;
  const overhead = b ? finances(b).overhead : rent(item);
  const capacity = capacityOf(item, b?.staff ?? 0, b?.manager ?? false);
  const estimate = Math.ceil(overhead / (item.ticket * (price / 100 - 0.4)));
  // Match separate revenue and expense rounding at the boundary.
  const previous = sales(item, price, overhead, estimate - 1);
  const current = sales(item, price, overhead, estimate);
  const customers = previous.revenue >= previous.expenses ? estimate - 1
    : current.revenue < current.expenses ? estimate + 1 : estimate;
  return { capacity, customers, overhead };
}

export function finances(b: Business) {
  const item = products[b.product] ?? products[0];
  const setup = item.setup;
  const overhead = rent(item) * b.branches + 240 * b.staff
    + (b.manager ? 350 : 0) + (b.marketing ? 150 * b.branches : 0);
  const available = Math.max(0, Math.min(b.retained, b.cash - overhead));
  const share = b.funded ? 0.75 : 1;
  const sale = Math.floor((b.cash + setup * b.branches / 2 - (b.funded ? setup : 0)) * share);
  return { setup, overhead, available, payout: Math.floor(available * share), sale };
}

export function businessReport(b: Business, rnd: () => number): Report {
  const item = products[b.product] ?? products[0];
  const competition = rnd() < 0.25;
  const demand = item.demand * b.branches * (competition ? 0.62 : 1)
    * (0.85 + rnd() * 0.3) * (b.marketing ? 1.3 : 1) * (b.price === 90 ? 1.3 : b.price === 120 ? 0.68 : 1);
  const capacity = capacityOf(item, b.staff, b.manager);
  const customers = Math.floor(Math.min(capacity, demand));
  const { revenue, expenses } = sales(item, b.price, finances(b).overhead, customers);
  return { day: b.next, customers, revenue, expenses, competition };
}

export function settleBusiness(g: Game, through = gameDay(g)) {
  const b = g.business;
  if (!b) return;
  while (b.next <= through) {
    if (b.cash < 0) {
      b.next += 30 * (1 + Math.floor((through - b.next) / 30));
      break;
    }
    const report = businessReport(b, rng(g.seed * 7919 + b.opened + b.next * 104729));
    b.cash += report.revenue - report.expenses;
    b.retained += report.revenue - report.expenses;
    b.reports = [...b.reports, report].slice(-12);
    b.next += 30;
    if (b.cash < 0) log(g, "Quỹ kinh doanh âm. Hãy bổ sung vốn trong Sự nghiệp để hoạt động trở lại.", "life");
  }
}

const blocked = (msg: string) => ({ ok: false, msg });
export function manageBusiness(g: Game, decision: Decision) {
  if (g.age < 18) return blocked("Chưa đủ tuổi kinh doanh. Cần đủ 18 tuổi.");
  settleBusiness(g);
  const b = g.business;
  if (decision.kind === "open") {
    const item = products[decision.product];
    if (b || !item || ![2, 3].includes(decision.capital)) return blocked("Chưa đủ điều kiện mở cơ sở.");
    const capital = item.setup * decision.capital;
    if (g.money < capital) return blocked("Không đủ tiền góp vốn.");
    g.money -= capital;
    g.business = {
      product: decision.product, opened: gameDay(g), next: gameDay(g) + 30,
      cash: capital - item.setup, retained: 0, branches: 1, staff: 0, price: 100,
      marketing: false, manager: false, funded: false, reports: [],
    };
    log(g, `Mở cơ sở kinh doanh — ${item.name}.`, "life");
    return { ok: true, msg: "Đã mở cơ sở. Chốt sổ sau 30 ngày." };
  }
  if (!b) return blocked("Chưa mở khóa quản lý. Cần mở cơ sở trước.");
  const { setup, available, payout, sale } = finances(b);
  const refused = blocked("Chưa đủ điều kiện thực hiện quyết định này.");
  switch (decision.kind) {
    case "deposit":
      if (g.money < setup) return blocked("Không đủ tiền bổ sung vốn.");
      g.money -= setup;
      b.cash += setup;
      break;
    case "withdraw":
      if (payout <= 0) return blocked("Chưa đủ lợi nhuận sau khi giữ lại chi phí cố định.");
      b.cash -= available;
      b.retained -= available;
      g.money += payout;
      break;
    case "hire":
      if (b.cash < 0 || b.staff >= b.branches * 3) return refused;
      b.staff++;
      break;
    case "dismiss":
      if (!b.staff) return refused;
      b.staff--;
      break;
    case "price":
      if (!prices.includes(decision.value) || b.price === decision.value) return refused;
      b.price = decision.value;
      break;
    case "marketing":
    case "manager":
      if (b[decision.kind] === decision.value || (b.cash < 0 && decision.value)) return refused;
      b[decision.kind] = decision.value;
      break;
    case "fund":
      if (b.funded || !b.reports.length) return refused;
      b.cash += setup;
      b.funded = true;
      break;
    case "expand":
      if (b.branches >= 5 || b.cash < setup || b.staff < b.branches || !b.manager) return refused;
      b.cash -= setup;
      b.branches++;
      break;
    case "sell":
      if (sale < 0) return blocked("Chưa đủ vốn để thanh lý. Hãy bù phần thiếu trước.");
      if (sale < decision.minimum) return blocked("Chưa thể bán vì giá đã giảm sau khi chốt kỳ. Hãy xem lại giá.");
      g.money += sale;
      g.business = null;
      log(g, "Đã bán doanh nghiệp.", "life");
      return { ok: true, msg: "Đã bán doanh nghiệp và quyết toán phần sở hữu." };
  }
  return { ok: true, msg: "Đã cập nhật hoạt động kinh doanh." };
}
