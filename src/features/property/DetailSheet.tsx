// Chi tiết sinh động: gym đúng thiết bị bấm tập được, cửa hàng điện máy /
// showroom xe với model 3D + thông số cụ thể, nhà dollhouse + floor plan.
// Dòng máy hư cấu tương đương (không logo thương hiệu), thông số theo chuẩn 2026.
import { useState } from "react";
import { Bike, Car, Dumbbell, Home, Laptop } from "lucide-react";
import type { Game, UpdateFn } from "@/game/types";
import { GymSheet } from "./GymSheet";
import { HomeSheet } from "./HomeSheet";
import { ShopSheet } from "./ShopSheet";

/* ---------------- lối vào trong tab Khám phá ---------------- */
export function DetailPlaces({ game, update, setNotice }: { game: Game; update: UpdateFn; setNotice: (s: string) => void }) {
  const [open, setOpen] = useState<"gym" | "tech" | "cars" | "bikes" | "home" | null>(null);
  const cards = [
    ["gym", Dumbbell, "Phòng gym thật", "Rack, dumbbell ghi kg, treadmill — bấm máy để tập", game.age >= 12],
    ["home", Home, "Nhà của tôi", "Nhà vẽ painted, sơ đồ phòng, từng phòng, trang trí", true],
    ["tech", Laptop, "Cửa hàng điện máy", "Laptop/điện thoại: hình painted + thông số đầy đủ", game.age >= 12],
    ["cars", Car, "Showroom ô tô", "EV, SUV, sedan, coupe — lái thử trong đầu, mua thật", game.age >= 16],
    ["bikes", Bike, "Showroom xe máy", "Xe ga, xe điện, sportbike + biển số của bạn", game.age >= 16],
  ] as const;
  return (
    <div className="px-4 pt-5">
      <h2 className="font-black">Địa điểm chi tiết</h2>
      <p className="pb-2.5 text-sm text-[var(--dim)]">Không gian và vật phẩm thật: xoay model, đọc thông số, bấm để dùng.</p>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
        {cards.filter(c => c[4]).map(([id, Icon, t, d]) => (
          <button key={id} type="button" onClick={() => setOpen(id)}
            className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-left transition active:scale-[.98]">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--teal)]/15 text-[var(--teal)]"><Icon size={19} /></span>
            <b className="mt-2 block text-sm leading-tight">{t}</b>
            <span className="text-xs text-[var(--dim)]">{d}</span>
          </button>
        ))}
      </div>
      {open === "gym" && <GymSheet game={game} update={update} onClose={() => setOpen(null)} />}
      {open === "home" && <HomeSheet game={game} update={update} setNotice={setNotice} onClose={() => setOpen(null)} />}
      {open === "tech" && <ShopSheet game={game} update={update} setNotice={setNotice} kinds={["laptop", "phone"]} title="Cửa hàng điện máy" onClose={() => setOpen(null)} />}
      {open === "cars" && <ShopSheet game={game} update={update} setNotice={setNotice} kinds={["car"]} title="Showroom ô tô" onClose={() => setOpen(null)} />}
      {open === "bikes" && <ShopSheet game={game} update={update} setNotice={setNotice} kinds={["motorbike"]} title="Showroom xe máy" onClose={() => setOpen(null)} />}
    </div>
  );
}
export type DetailKind = "gym" | "tech" | "cars" | "bikes" | "home";

/** Sheet chi tiết mở trực tiếp từ shell Khám phá (shell vẽ trước, chunk này tải sau). */
export function DetailSheet({ kind, game, update, setNotice, onClose }: {
  kind: DetailKind; game: Game; update: UpdateFn; setNotice: (s: string) => void; onClose: () => void;
}) {
  if (kind === "gym") return <GymSheet game={game} update={update} onClose={onClose} />;
  if (kind === "home") return <HomeSheet game={game} update={update} setNotice={setNotice} onClose={onClose} />;
  if (kind === "tech") return <ShopSheet game={game} update={update} setNotice={setNotice} kinds={["laptop", "phone"]} title="Cửa hàng điện máy" onClose={onClose} />;
  if (kind === "cars") return <ShopSheet game={game} update={update} setNotice={setNotice} kinds={["car"]} title="Showroom ô tô" onClose={onClose} />;
  return <ShopSheet game={game} update={update} setNotice={setNotice} kinds={["motorbike"]} title="Showroom xe máy" onClose={onClose} />;
}
