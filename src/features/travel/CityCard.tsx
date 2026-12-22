import type { Dispatch, SetStateAction } from "react";
import { Briefcase, GraduationCap, Heart, Home, Plane, Star } from "lucide-react";
import type { Country } from "@/data/content";
import type { City } from "@/data/geo/cities";
import { FEAT_VI } from "@/data/geo/geo";
import { moneyFmt } from "@/game/money";
import { clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { CitySeason } from "./CitySeason";
import { CountryProfile } from "./CountryProfile";
import { fmtPop, localTime, Meter } from "./mapParts";
import { TravelPanel, type TicketChoice } from "./Travel";

export function CityCard({ selected, selCountry, samePlace, dist, flight, here, toggleFav, isFav, pickCountry, game, current, sameCountry, visa, visaChance, update, ticket, setTicket, flying, travel, btn, stay, move, remote, meet, visited }: {
  selected: City;
  selCountry: Country;
  samePlace: boolean;
  dist: number;
  flight: number;
  here: Country;
  toggleFav: () => boolean;
  isFav: boolean;
  pickCountry: (code: string) => void;
  game: Game;
  current: City;
  sameCountry: boolean;
  visa: { visa: string; lang: string; difficulty: number; };
  visaChance: number;
  update: UpdateFn;
  ticket: TicketChoice | null;
  setTicket: Dispatch<SetStateAction<TicketChoice | null>>;
  flying: boolean;
  travel: () => void;
  btn: string;
  stay: number;
  move: (study: boolean) => void;
  remote: () => boolean;
  meet: () => void;
  visited: string[];
}) {
  return (
    <section className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-2xl font-black leading-tight">{selected.name}</h2>
          <p className="text-sm text-[var(--dim)]">
            {selCountry.flag} {selCountry.name}{selected.admin ? ` · ${selected.admin}` : ""} · {selected.lat.toFixed(3)}°, {selected.lon.toFixed(3)}°
          </p>
          <p className="text-xs text-[var(--dim)]">
            {FEAT_VI[selected.feat ?? "PPL"] ?? "Địa điểm"}{selected.pop ? ` · dân số ${fmtPop(selected.pop)}` : ""} · {selected.climate}
            {selected.tz ? ` · ${selected.tz}${localTime(selected.tz) ? ` (bây giờ ${localTime(selected.tz)})` : ""}` : ""}
            {selected.alias && selected.alias !== selected.name ? ` · còn gọi ${selected.alias}` : ""}
            {selected.id ? ` · GeoNames #${selected.id}` : ""}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <div className="num font-black text-[var(--accent)]">{samePlace ? "Bạn đang ở đây" : `${dist.toLocaleString("vi-VN")} km`}</div>
          {!samePlace && <div className="text-xs text-[var(--dim)]">bay ~{Math.max(1, Math.round(dist / 780))} giờ · {moneyFmt(flight, here)}</div>}
          <button type="button" onClick={toggleFav} aria-pressed={isFav} aria-label={isFav ? "Bỏ yêu thích" : "Lưu yêu thích"}
            className={`mt-1.5 inline-grid h-9 w-9 place-items-center rounded-full ${isFav ? "bg-[var(--accent)] text-black" : "bg-white/8"}`}>
            <Star size={15} fill={isFav ? "currentColor" : "none"} />
          </button>
        </div>
      </div>
      <p className="py-2.5 leading-relaxed text-[#d3d9e8]">{selected.vibe}</p>
      <p className="text-sm text-[var(--dim)]"><b className="text-[var(--text)]">Ngành mạnh:</b> {selected.fields}. {selCountry.culture}</p>
      <div className="mt-3 grid gap-x-5 gap-y-1.5 sm:grid-cols-2">
        <Meter label="Chi phí sống" value={clamp(selCountry.cost * selected.cost * 62)} color="#f06a6a" />
        <Meter label="Việc & lương" value={selected.jobs} color="#e8a33d" />
        <Meter label="Học tập" value={selected.study} color="#7aa2f7" />
        <Meter label="Hẹn hò / đêm" value={selected.night} color="#f08ac0" />
        <Meter label="An toàn" value={selected.safe} />
        <Meter label="Văn hóa" value={selected.culture} color="#c9a6f2" />
      </div>
      <p className="pt-2 text-[11px] text-[var(--dim)]">
        {selected.curated ? "Thành phố curated chi tiết của game. " : "Chỉ số game suy ra từ dân số, GDP PPP/người của quốc gia, vĩ độ và cấp hành chính — thang tương đối để chơi, không phải thống kê chính thức. "}
        Tọa độ, dân số, múi giờ: GeoNames.
      </p>

      <CountryProfile selCountry={selCountry} pickCountry={pickCountry} />

      <CitySeason game={game} selected={selected} current={current} />
      {!sameCountry && (
        <p className="mt-3 rounded-2xl bg-white/5 p-3 text-sm leading-relaxed">
          <b>Visa:</b> {visa.visa}.<br /><b>Ngôn ngữ:</b> {visa.lang}.<br />
          <span className="text-[var(--teal)]">Cơ hội hồ sơ của bạn hiện tại: khoảng {visaChance}%</span>
          <span className="text-[var(--dim)]"> (học vấn, tiền, việc làm và trí tuệ đều tính; độ khó suy ra từ mức thu nhập quốc gia).</span>
        </p>
      )}
      {!samePlace && <TravelPanel game={game} update={update} toName={selected.name} toCountry={selected.country} dist={dist} ticket={ticket} setTicket={setTicket} />}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" disabled={samePlace || flying || game.actionsLeft <= 0 || !ticket} onClick={travel} className={`${btn} bg-[var(--accent)] text-[var(--on-accent)]`}>
          <Plane size={16} /> {!ticket ? "Cần giấy tờ & vé trước" : !ticket.checkedIn ? "Check-in trước khi khởi hành" : `Khởi hành · ở lại ${moneyFmt(stay, here)}`}
        </button>
        <button type="button" disabled={samePlace || flying || game.actionsLeft <= 0 || game.age < 16 || !ticket} onClick={() => move(false)} className={`${btn} bg-white text-black`}>
          <Home size={16} /> Chuyển đến sống
        </button>
        <button type="button" disabled={samePlace || flying || game.actionsLeft <= 0 || game.age < 16 || !ticket} onClick={() => move(true)} className={`${btn} border border-[var(--border)] bg-[var(--surface2)]`}>
          <GraduationCap size={16} /> Du học
        </button>
        <button type="button" disabled={flying || game.actionsLeft <= 0 || game.age < 16} onClick={remote} className={`${btn} border border-[var(--border)] bg-[var(--surface2)]`}>
          <Briefcase size={16} /> Việc remote / local
        </button>
        <button type="button" disabled={flying || game.actionsLeft <= 0 || game.age < 18 || game.rating === "safe"} onClick={meet}
          className={`${btn} col-span-2 bg-[var(--coral)] text-black`}>
          <Heart size={16} /> Gặp người địa phương ở {selected.name}
        </button>
      </div>
      <p className="pt-2 text-center text-xs text-[var(--dim)]">Mỗi hành động tốn 1 lượt của năm {game.year} · còn {game.actionsLeft} lượt · đã đến {visited.length} nơi · {(game.travelLog ?? []).length} chuyến đi</p>
    </section>
  );
}
