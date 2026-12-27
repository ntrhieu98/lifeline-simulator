import { canJoin, tripMemory } from "@/game/pastimes";
import { useEffect, useMemo, useState } from "react";
import { Globe2, Plane, Search, Shuffle, X } from "lucide-react";
import { CITIES, currentCity, distanceKm, gameCity, placeRef, visaOf, type City } from "@/data/geo/cities";
import { CONTINENTS, continentVi, GEO_STATS, loadGeo, searchCities, searchCountries, type GeoDb } from "@/data/geo/geo";
import { log } from "@/game/log";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { genNpc } from "@/game/npc";
import { ri } from "@/game/random";
import { ensureExtra } from "@/game/save";
import { applyFx, clamp } from "@/game/stats";
import type { Game, UpdateFn } from "@/game/types";
import { CityCard } from "./CityCard";
import { CityCompare } from "./CityCompare";
import { CountryPicker } from "./CountryPicker";
import { Itinerary } from "./Itinerary";
import { cityKey, fmtPop, type Mode } from "./mapParts";
import type { TicketChoice } from "./Travel";
import { Globe3D } from "./WorldMap";

export function MapTab({ game, update, setNotice, openNpc }: {
  game: Game; update: UpdateFn; setNotice: (s: string) => void; openNpc: (id: string) => void;
}) {
  const current = useMemo(() => currentCity(game.country, game.city, game.place), [game.country, game.city, game.place]);
  const [selected, setSelected] = useState<City>(current);
  const [db, setDb] = useState<GeoDb | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [continent, setContinent] = useState("");
  const [browse, setBrowse] = useState(game.country);
  const [mode, setMode] = useState<Mode>("country");
  const [minPop, setMinPop] = useState(0);
  const [shown, setShown] = useState(30);
  const [flying, setFlying] = useState(false);
  const [companion, setCompanion] = useState("");
  const [ticket, setTicket] = useState<TicketChoice | null>(null);
  const [showCountries, setShowCountries] = useState(false);
  const [province, setProvince] = useState("");
  const [compare, setCompare] = useState<City[]>([]);
  const [nights, setNights] = useState<Record<string, number>>({});
  const [roundTrip, setRoundTrip] = useState(true);
  const provinces = useMemo(() => {
    const m = new Map<string, { n: number; pop: number; capital?: string }>();
    for (const c of db?.byCountry.get(browse) ?? []) { if (!c.admin) continue;
      const x = m.get(c.admin) ?? { n: 0, pop: 0 }; x.n++; x.pop += c.pop;
      if (c.feat === "PPLA" || c.feat === "PPLC") x.capital = c.name; m.set(c.admin, x); }
    return [...m.entries()].sort((a, b) => b[1].pop - a[1].pop);
  }, [db, browse]);

  useEffect(() => { loadGeo().then(setDb).catch(() => setLoadErr("Không nạp được dữ liệu thành phố. Kiểm tra mạng rồi mở lại tab Bản đồ.")); }, []);
  useEffect(() => { const t = setTimeout(() => { setDebounced(query.trim()); setShown(30); }, 220); return () => clearTimeout(t); }, [query]);
  useEffect(() => { setShown(30); }, [mode, browse, continent, minPop]);

  const visited = game.visited ?? [];
  const visitedIds = useMemo(() => new Set(visited), [visited.join(",")]);
  const selCountry = countryOf(selected.country);
  const here = countryOf(game.country);
  const dist = distanceKm(current, selected);
  const samePlace = cityKey(selected) === cityKey(current) || (selected.name === current.name && selected.country === current.country);
  const sameCountry = selected.country === game.country;
  const flight = Math.round(45 + dist * 0.09 + (selected.pop && selected.pop < 20000 ? 90 : 0));
  const stay = Math.round(700 * selCountry.cost * selected.cost + 250);
  const visa = visaOf(selCountry);
  const visaChance = sameCountry ? 100 : clamp(118 - visa.difficulty + game.edu * 7 + game.stats.smart * 0.18 + (game.money > 30000 ? 10 : 0) + (game.career ? 8 : 0));
  const isFav = (game.favorites ?? []).some(f => f.id === selected.id && f.name === selected.name);

  const countryResults = useMemo(() => debounced ? searchCountries(debounced, continent).slice(0, 12) : [], [debounced, continent]);

  const results = useMemo((): City[] => {
    if (debounced) return db ? searchCities(db, debounced, { continent: continent || undefined, minPop, limit: 300 }).map(gameCity) : [];
    if (mode === "favorites") return (game.favorites ?? []).map(gameCity);
    if (mode === "visited") return (game.travelLog ?? []).map(t => gameCity(t.place)).filter((c, i, a) => a.findIndex(x => cityKey(x) === cityKey(c)) === i);
    if (!db) return [];
    if (mode === "largest") return searchCities(db, "", { continent: continent || undefined, minPop: Math.max(minPop, 1000000), limit: 300 }).map(gameCity);
    if (mode === "capitals") return db.all.filter(c => c.feat === "PPLC" && (!continent || countryOf(c.country).continent === continent))
      .sort((a, b) => b.pop - a.pop).map(gameCity);
    if (mode === "near") return db.all
      .filter(c => Math.abs(c.lat - current.lat) < 6 && Math.abs(c.lon - current.lon) < 6 && c.pop >= Math.max(minPop, 3000))
      .map(c => ({ c, d: distanceKm(current, gameCity(c)) })).filter(x => x.d > 2)
      .sort((a, b) => a.d - b.d).slice(0, 200).map(x => gameCity(x.c));
    return (db.byCountry.get(browse) ?? []).filter(c => c.pop >= minPop && (!province || c.admin === province)).slice(0, 800).map(gameCity);
  }, [db, debounced, mode, browse, continent, minPop, current, game.favorites, game.travelLog, province]);

  const markers = useMemo((): City[] => {
    if (!db) return [selected];
    const base = mode === "country" && !debounced
      ? (db.byCountry.get(browse) ?? []).slice(0, 260).map(gameCity)
      : db.all.filter(c => c.feat === "PPLC" || c.pop >= 2500000).map(gameCity);
    return base.some(c => cityKey(c) === cityKey(selected)) ? base : [...base, selected];
  }, [db, mode, browse, debounced, selected]);

  const pickCity = (c: City, scroll = true) => {
    setTicket(null);
    setSelected(c);
    if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const pickCountry = (code: string) => {
    setBrowse(code); setProvince(""); setMode("country"); setQuery(""); setDebounced(""); setShowCountries(false);
    const list = db?.byCountry.get(code) ?? [];
    const cap = list.find(c => c.feat === "PPLC") ?? list[0];
    if (cap) setSelected(gameCity(cap));
    else setSelected(currentCity(code, countryOf(code).capital || countryOf(code).name));
  };
  const randomPlace = () => {
    if (!db) return;
    const pool = continent ? db.all.filter(c => countryOf(c.country).continent === continent) : db.all;
    const c = pool[Math.floor(Math.random() * pool.length)];
    if (c) { setSelected(gameCity(c)); setBrowse(c.country); }
  };

  const fly = (fn: () => void) => { setFlying(true); setTimeout(() => { setFlying(false); fn(); }, 1350); };
  const record = (g: Game, kind: string) => {
    ensureExtra(g);
    const k = cityKey(selected);
    if (!g.visited!.includes(k)) g.visited!.push(k);
    g.travelLog = [{ year: g.year, kind, place: placeRef(selected) }, ...(g.travelLog ?? [])].slice(0, 120);
  };

  const travel = () => {
    if (!ticket) { setNotice(sameCountry ? "Hãy chọn và mua vé nội địa trước (không cần passport)." : "Cần đủ passport/visa và vé máy bay trước khi xuất cảnh — xem cổng di chuyển bên trên."); return; }
    if (!ticket.checkedIn) { setNotice("Đã có vé nhưng chưa check-in — bấm “Check-in online” để lấy boarding pass trước khi khởi hành."); return; }
    if (game.age >= 18 && game.money < stay) { setNotice(`Chi phí ở lại cần khoảng ${moneyFmt(stay, here)} — chưa đủ tiền.`); return; }
    fly(() => update(g => {
      const memory = tripMemory(g, selected.name, selected.event, companion);
      if (!memory.ok) return memory;
      record(g, "Du lịch");
      applyFx(g, { money: g.age < 18 ? 0 : -stay, happy: 12, social: 6, smart: 3, stress: ticket.hours > 6 ? -4 : -10 });
      const tk = (g.tickets ?? []).find(t => !t.used && t.to === selected.name); if (tk) tk.used = true;
      let msg = `${ticket.mode} ${dist.toLocaleString("vi-VN")} km tới ${selected.name}, ${selCountry.name}${ticket.hours > 6 ? " — jet lag hai ngày đầu" : ""}. ${selected.event}`;
      if (g.age >= 18 && g.rating !== "safe" && Math.random() < 0.55) {
        const npc = genNpc(g, { country: selected.country });
        npc.city = selected.name;
        g.rels.push(npc);
        msg += ` Bạn trao đổi liên lạc với ${npc.name}, ${npc.job} ở ${selected.name}.`;
      }
      log(g, msg);
      return msg;
    }, { act: "trip", cost: 1 })); setTicket(null); // vé đã dùng, không khởi hành lại bằng cùng vé
  };

  const move = (study: boolean) => {
    if (!ticket) { setNotice(sameCountry ? "Hãy mua vé nội địa trước khi chuyển đi." : "Cần passport, visa đúng mục đích và vé máy bay trước — xem cổng di chuyển bên trên."); return; }
    const cost = Math.round(stay * (study ? 5 : 3.2)) + (sameCountry ? 300 : 1200);
    if (game.money < cost) { setNotice(`${study ? "Du học" : "Chuyển đến"} ${selected.name} cần khoảng ${moneyFmt(cost, here)}.`); return; }
    fly(() => update(g => {
      ensureExtra(g);
      const oldCity = g.city;
      g.country = selected.country; g.city = selected.name; g.place = placeRef(selected);
      record(g, study ? "Du học" : "Chuyển đến sống");
      applyFx(g, { money: -cost, happy: 10, stress: 12, social: -8, smart: study ? 8 : 3 });
      let msg = study
        ? `Bạn rời ${oldCity} để du học ở ${selected.name}, ${selCountry.name}. ${visa.lang}. Ký túc xá nhỏ, tương lai thì không.`
        : `Bạn chuyển hẳn đến ${selected.name}, ${selCountry.name}. ${selected.vibe}`;
      if (study && g.edu < 4) { g.eduProgress = Math.min(3, g.eduProgress + 2); msg += " Tiến độ học vấn tăng nhanh trong môi trường mới."; }
      if (g.career && !sameCountry && Math.random() < 0.62) {
        msg += " Công việc cũ không theo bạn qua biên giới — bạn cần tìm việc ở nơi mới.";
        g.career = null;
      }
      const tk = (g.tickets ?? []).find(t => !t.used && t.to === selected.name); if (tk) tk.used = true;
      log(g, msg, "year");
      return msg;
    }, { act: "relocate", cost: 1 })); setTicket(null);
  };

  const remote = () => update(g => {
    const score = g.stats.smart + selected.jobs * 0.4 + ri(-25, 25);
    if (score > 105) {
      const pay = Math.round((3000 + selected.jobs * 60) * Math.max(0.6, selCountry.cost));
      const gotPay = applyFx(g, { money: pay, happy: 7, fame: 3, stress: 5 }).money ?? 0;
      if (g.career) g.career.perf = clamp(g.career.perf + 3);
      const msg = `Một công ty ở ${selected.name} (${selected.fields}) thuê bạn làm remote theo dự án: +${moneyFmt(gotPay, here)}${gotPay < pay ? " (sau thuế/phí nền tảng và phần việc kịp làm trong kỳ)" : ""}.${selected.tz ? ` Múi giờ ${selected.tz}, họp lệch giờ nhưng thu nhập thì thật.` : ""}`;
      log(g, msg); return msg;
    }
    applyFx(g, { stress: 6 });
    return `Hồ sơ gửi tới ${selected.name} chưa qua vòng lọc. Thị trường ${selected.fields} ở đó cạnh tranh thật.`;
  }, { act: "remote-gig", cost: 1 });

  const meet = () => {
    let npcId = "";
    const ok = update(g => {
      ensureExtra(g);
      const npc = genNpc(g, { country: selected.country });
      npc.city = selected.name;
      npc.compat = clamp(npc.compat + Math.round((selected.culture - 70) / 4));
      g.rels.push(npc);
      npcId = npc.id;
      const msg = `Qua hội nhóm và dating app, bạn quen ${npc.name} ở ${selected.name} — ${npc.job}. ${selCountry.dating}`;
      log(g, msg, "love");
      return msg;
    }, { act: "meet", cost: 1 });
    if (ok && npcId) setTimeout(() => openNpc(npcId), 350);
  };

  const toggleFav = () => update(g => {
    g.favorites ??= [];
    if (isFav) g.favorites = g.favorites.filter(f => !(f.id === selected.id && f.name === selected.name));
    else g.favorites.unshift(placeRef(selected));
  }, { silent: true });

  const btn = "flex min-h-12 items-center justify-center gap-2 rounded-2xl px-3 text-sm font-bold transition active:scale-[.98] disabled:opacity-40";
  const chip = (on: boolean) => `min-h-9 shrink-0 rounded-full px-3 text-xs font-bold ${on ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`;
  const bc = countryOf(browse);

  return (
    <main className="pb-4">
      <div className="relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#2a3b40_0%,#192226_62%,#12171a_100%)]">
        <Globe3D current={current} selected={selected} markers={markers} visitedIds={visitedIds} flying={flying} onSelect={c => pickCity(c, false)} />
        {flying && (
          <div className="absolute inset-x-0 top-3 grid place-items-center">
            <span className="flex items-center gap-2 rounded-full bg-black/65 px-4 py-2 text-sm font-bold backdrop-blur">
              <Plane size={15} className="animate-pulse text-[var(--accent)]" /> {current.name} → {selected.name} · {dist.toLocaleString("vi-VN")} km
            </span>
          </div>
        )}
      </div>

      <div className="px-4 pt-3">
        <p className="pb-2 text-center text-xs text-[var(--dim)]">
          {db ? <><b className="text-[var(--text)]">{GEO_STATS.countries} quốc gia & lãnh thổ</b> · <b className="text-[var(--text)]">{GEO_STATS.cities.toLocaleString("vi-VN")} thành phố, thị trấn, làng</b> · <b className="text-[var(--text)]">3.803 tỉnh/bang/vùng cấp 1</b> (GeoNames, ≥500 dân hoặc trung tâm hành chính, {GEO_STATS.cityCountries} nước)</>
            : loadErr || "Đang nạp dữ liệu địa lý toàn cầu…"}
        </p>

        <div className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3">
          <Search size={16} className="shrink-0 text-[var(--dim)]" />
          <input aria-label="Tìm quốc gia, thành phố hoặc tỉnh trên toàn thế giới" type="text" value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Tìm mọi nơi: Reykjavik, Cần Thơ, Kenya, làng nhỏ…" className="min-h-12 min-w-0 flex-1 bg-transparent text-sm outline-none" />
          {query && <button type="button" aria-label="Xóa tìm kiếm" onClick={() => setQuery("")} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/8"><X size={15} /></button>}
        </div>

        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 py-2.5">
          <button type="button" onClick={() => setContinent("")} aria-pressed={!continent} className={chip(!continent)}>Cả thế giới</button>
          {CONTINENTS.map(([id, label]) => (
            <button key={id} type="button" onClick={() => setContinent(continent === id ? "" : id)} aria-pressed={continent === id} className={chip(continent === id)}>{label}</button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setShowCountries(v => !v)} aria-expanded={showCountries}
            className="flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3.5 text-sm font-bold">
            <Globe2 size={15} /> {bc.flag} {bc.name} · đổi quốc gia
          </button>
          <button type="button" onClick={randomPlace} disabled={!db} className="flex min-h-10 items-center gap-1.5 rounded-full bg-white/8 px-3 text-xs font-bold disabled:opacity-40"><Shuffle size={14} /> Ngẫu nhiên</button>
          {([["country", "Trong nước này"], ["near", "Gần tôi"], ["largest", "Lớn nhất"], ["capitals", "Thủ đô"], ["favorites", "Yêu thích"], ["visited", "Đã đi"]] as [Mode, string][]).map(([m, t]) => (
            <button key={m} type="button" aria-pressed={mode === m && !debounced} onClick={() => { setMode(m); setQuery(""); setDebounced(""); }} className={chip(mode === m && !debounced)}>{t}</button>
          ))}
        </div>

        {showCountries && (
          <CountryPicker continent={continent} onPick={pickCountry} current={browse} />
        )}
        <nav aria-label="Breadcrumb địa lý" className="mt-2.5 flex flex-wrap items-center gap-1 text-xs font-bold">
          <button type="button" onClick={() => { setContinent(""); setProvince(""); }} className="min-h-9 rounded-full bg-white/8 px-3">🌍 Thế giới</button><span className="text-[var(--dim)]">›</span>
          <button type="button" onClick={() => setShowCountries(true)} className="min-h-9 rounded-full bg-white/8 px-3">{continent ? continentVi(continent) : continentVi(bc.continent)}</button><span className="text-[var(--dim)]">›</span>
          <button type="button" onClick={() => { setProvince(""); setMode("country"); }} className="min-h-9 rounded-full bg-white/8 px-3">{bc.flag} {bc.name}</button>
          {province && <><span className="text-[var(--dim)]">›</span><span className="rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3 py-2 text-[var(--text)]">{province}</span></>}
          <span className="text-[var(--dim)]">› {selected.name}</span>
        </nav>
        {mode === "country" && !debounced && provinces.length > 1 && (
          <div className="mt-2">
            <p className="text-xs font-black uppercase tracking-wider text-[var(--dim)]">Tỉnh / bang / vùng của {bc.name} ({provinces.length})</p>
            <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 py-2">
              <button type="button" onClick={() => setProvince("")} aria-pressed={!province} className={chip(!province)}>Tất cả tỉnh/bang</button>
              {provinces.map(([name, x]) => (
                <button key={name} type="button" onClick={() => { setProvince(province === name ? "" : name); setShown(30); }} aria-pressed={province === name} className={chip(province === name)}>
                  {name} <span className="opacity-65">· {x.n} nơi{x.capital ? ` · lỵ ${x.capital}` : ""}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {!!countryResults.length && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {countryResults.map(c => (
              <button key={c.code} type="button" onClick={() => pickCountry(c.code)}
                className="min-h-10 rounded-full border border-[var(--accent)]/50 bg-[var(--accent)]/10 px-3 text-sm font-bold">
                {c.flag} {c.name} <span className="text-xs font-semibold text-[var(--dim)]">· {(c.cityCount ?? 0).toLocaleString("vi-VN")} nơi</span>
              </button>
            ))}
          </div>
        )}

        {!samePlace && game.age >= 18 && <label className="mt-3 block text-sm font-bold">
          Người đồng hành · Mỗi người tự trả chi phí
          <select className="mt-1 min-h-11 w-full rounded-xl bg-[var(--surface)] px-3" value={companion}
            onChange={e => setCompanion(e.target.value)}>
            <option value="">Đi một mình</option>
            {game.rels.filter(canJoin).map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
          </select>
        </label>}
        <CityCard
          selected={selected} selCountry={selCountry} samePlace={samePlace} dist={dist} flight={flight} here={here}
          toggleFav={toggleFav} isFav={isFav} pickCountry={pickCountry} game={game} current={current} sameCountry={sameCountry}
          visa={visa} visaChance={visaChance} update={update} ticket={ticket} setTicket={setTicket} flying={flying}
          travel={travel} btn={btn} stay={stay} move={move} remote={remote} meet={meet} visited={visited}
        />

        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="min-h-10 rounded-full bg-white/8 px-3.5 text-xs font-bold"
            onClick={() => setCompare(c => c.some(x => cityKey(x) === cityKey(selected)) ? c.filter(x => cityKey(x) !== cityKey(selected)) : [...c.slice(-2), selected])}>
            {compare.some(x => cityKey(x) === cityKey(selected)) ? `Bỏ ${selected.name} khỏi so sánh` : `So sánh ${selected.name} (tối đa 3 nơi)`}
          </button>
          {compare.length > 0 && <button type="button" className="min-h-10 rounded-full bg-white/8 px-3.5 text-xs font-bold" onClick={() => setCompare([])}>Xóa danh sách so sánh</button>}
        </div>
        <div className="mt-2" aria-label="Thêm nhanh vào lịch trình">
          <p className="text-xs font-black text-[var(--dim)]">🧭 Thêm nhanh vào lịch trình nhiều chặng (chọn 2–3 nơi, gần {current.name} trước):</p>
          <div className="flex flex-wrap gap-1.5 pt-1.5">
            {[...CITIES].filter(c => !(c.name === current.name && c.country === current.country))
              .sort((a, b) => distanceKm(current, a) - distanceKm(current, b)).slice(0, 10).map(c => {
                const on = compare.some(x => x.name === c.name && x.country === c.country);
                return (
                  <button key={`${c.country}:${c.name}`} type="button" aria-pressed={on}
                    onClick={() => setCompare(prev => on ? prev.filter(x => !(x.name === c.name && x.country === c.country)) : [...prev.slice(-2), c])}
                    className={`min-h-10 rounded-full px-3.5 text-xs font-bold ${on ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>
                    {on ? "✓ " : "+ "}{countryOf(c.country).flag} {c.name} · {distanceKm(current, c).toLocaleString("vi-VN")} km
                  </button>
                );
              })}
          </div>
          {compare.length === 1 && <p className="pt-1.5 text-xs font-semibold text-[var(--accent)]">Đã có 1 chặng ({compare[0]!.name}) — thêm 1 nơi nữa để mở lịch trình nhiều chặng, ngân sách và mùa đẹp từng nơi.</p>}
        </div>
        <CityCompare compare={compare} current={current} />
        <Itinerary
          compare={compare} roundTrip={roundTrip} current={current} nights={nights} game={game} setRoundTrip={setRoundTrip}
          here={here} setNights={setNights} update={update} setCompare={setCompare}
        />
        <div className="mt-5 flex flex-wrap items-center gap-1.5">
          <h3 className="mr-1 text-sm font-black">
            {debounced ? `Kết quả cho “${debounced}”` : mode === "country" ? `${bc.flag} ${bc.name} — ${(bc.cityCount ?? 0).toLocaleString("vi-VN")} nơi` : mode === "near" ? `Gần ${current.name}` : mode === "largest" ? "Đô thị lớn nhất thế giới" : mode === "capitals" ? "Thủ đô thế giới" : mode === "favorites" ? "Nơi yêu thích" : "Lịch sử di chuyển"}
          </h3>
          {([[0, "Mọi cỡ"], [15000, "≥15k"], [100000, "≥100k"], [1000000, "≥1 triệu"]] as [number, string][]).map(([n, t]) => (
            <button key={n} type="button" onClick={() => setMinPop(n)} aria-pressed={minPop === n} className={chip(minPop === n)}>{t}</button>
          ))}
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {results.slice(0, shown).map(c => (
            <button key={`${c.id ?? 0}:${c.country}:${c.name}`} type="button" onClick={() => pickCity(c)}
              className={`rounded-2xl border p-3.5 text-left ${cityKey(selected) === cityKey(c) ? "border-[var(--teal)] bg-[var(--teal)]/12" : "border-[var(--border)] bg-[var(--surface)]"}`}>
              <span className="flex items-center justify-between gap-2">
                <b className="min-w-0 truncate">{c.feat === "PPLC" ? "★ " : ""}{c.name}</b>
                <span className="shrink-0 text-xs text-[var(--dim)]">{countryOf(c.country).flag} {countryOf(c.country).name}{visitedIds.has(cityKey(c)) ? " · ✓" : ""}</span>
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[var(--dim)]">
                {c.admin ? `${c.admin} · ` : ""}{c.pop ? `${fmtPop(c.pop)} dân · ` : ""}việc {c.jobs} · đêm {c.night} · {distanceKm(current, c).toLocaleString("vi-VN")} km
              </span>
            </button>
          ))}
          {!results.length && (
            <p className="py-6 text-center text-sm text-[var(--dim)]">
              {!db && !loadErr ? "Đang nạp 237.873 địa điểm…" : mode === "favorites" && !debounced ? "Chưa có nơi yêu thích — bấm ngôi sao trên thẻ thành phố." : mode === "visited" && !debounced ? "Chưa có chuyến đi nào. Thế giới đang chờ." : "Không tìm thấy. Thử bỏ dấu, tên quốc tế, hoặc giảm bộ lọc dân số."}
            </p>
          )}
        </div>
        {results.length > shown && (
          <button type="button" onClick={() => setShown(s => s + 40)} className="mt-3 min-h-12 w-full rounded-2xl bg-white/8 text-sm font-bold">
            Xem thêm ({(results.length - shown).toLocaleString("vi-VN")} nơi nữa trong danh sách này)
          </button>
        )}
        <p className="px-1 pt-4 text-[11px] leading-relaxed text-[var(--dim)]">
          Dữ liệu địa điểm: GeoNames cities500 (CC BY 4.0) — mọi nơi từ 500 dân hoặc trung tâm hành chính; xóm nhỏ hơn ngưỡng này không có trong nguồn.
          Quốc gia: mledoze/countries + GeoNames; GDP PPP: World Bank. Marker trên địa cầu hiển thị theo lớp chi tiết (thủ đô + siêu đô thị, hoặc 260 nơi lớn nhất của nước đang xem) để mobile mượt — tìm kiếm vẫn tra đủ toàn bộ.
        </p>
      </div>
    </main>
  );
}
