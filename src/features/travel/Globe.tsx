import { useEffect, useMemo, useRef, useState } from "react";
import { Briefcase, Globe2, GraduationCap, Heart, Home, LocateFixed, Plane, Search, Shuffle, Star, X, ZoomIn, ZoomOut } from "lucide-react";
import earthTex from "@/assets/earth.jpg";
import { CITIES, currentCity, distanceKm, gameCity, placeRef, visaOf, type City } from "@/data/geo/cities";
import { ALL_COUNTRIES, CONTINENTS, FEAT_VI, GEO_STATS, continentVi, loadGeo, searchCities, searchCountries, type GeoDb } from "@/data/geo/geo";
import { applyFx, clamp, countryOf, ensureExtra, genNpc, log, moneyFmt, ri, type Game, type UpdateFn } from "@/game/engine";
import { TravelPanel, type TicketChoice } from "./Travel";

export const cityKey = (c: City) => c.id ? `id:${c.id}` : `${c.country}:${c.name}`;

/* Bản đồ 2D (3D tắt cứng chờ chốt công nghệ): ảnh Trái Đất NASA Blue
   Marble + tọa độ thật GeoNames, kéo để di chuyển, nút zoom, bấm điểm để
   chọn thành phố, cung bay giữa nơi ở và điểm đến. */
function Globe3D({ current, selected, markers, visitedIds, flying, onSelect }: {
  current: City; selected: City; markers: City[]; visitedIds: Set<string>; flying: boolean; onSelect: (c: City) => void;
}) {
  const [zoom, setZoom] = useState(1.6);
  const [center, setCenter] = useState<[number, number]>([selected.lon, selected.lat]);
  const drag = useRef<{ x: number; y: number; c: [number, number] } | null>(null);
  useEffect(() => { setCenter([selected.lon, selected.lat]); }, [selected.name, selected.country]); // eslint-disable-line
  const px = (lon: number) => 50 + (lon - center[0]) * zoom * 100 / 180;
  const py = (lat: number) => 50 - (lat - center[1]) * zoom * 100 / 90;
  const shown = markers.filter(m => { const x = px(m.lon), y = py(m.lat); return x > -4 && x < 104 && y > -4 && y < 104; }).slice(0, 420);
  return (
    <div className="relative h-[380px] touch-none select-none overflow-hidden sm:h-[460px]" role="img" aria-label={`Bản đồ 2D thế giới, đang xem ${selected.name}`}
      onPointerDown={e => { drag.current = { x: e.clientX, y: e.clientY, c: center }; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}
      onPointerMove={e => { const d = drag.current; if (!d) return;
        setCenter([Math.max(-180, Math.min(180, d.c[0] - (e.clientX - d.x) * 180 / (zoom * 700))),
                   Math.max(-75, Math.min(80, d.c[1] + (e.clientY - d.y) * 90 / (zoom * 420)))]); }}
      onPointerUp={() => { drag.current = null; }}>
      <img src={earthTex} alt="" draggable={false} className="absolute max-w-none"
        style={{ width: `${zoom * 200}%`, height: `${zoom * 200}%`,
          left: `${50 - (center[0] + 180) / 360 * zoom * 200}%`, top: `${50 - (90 - center[1]) / 180 * zoom * 200}%` }} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_42%,transparent_55%,rgba(4,8,20,.55)_100%)]" />
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <path d={`M${px(current.lon)} ${py(current.lat)} Q${(px(current.lon) + px(selected.lon)) / 2} ${Math.min(py(current.lat), py(selected.lat)) - 14} ${px(selected.lon)} ${py(selected.lat)}`}
          stroke={flying ? "#ffd98a" : "#e8a33d"} strokeWidth=".45" strokeDasharray="1.6 1.1" fill="none" opacity=".95" />
      </svg>
      {shown.map(m => (
        <button key={cityKey(m)} type="button" aria-label={`Chọn ${m.name}`} title={m.name}
          onClick={() => onSelect(m)} onPointerDown={e => e.stopPropagation()}
          className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: `${px(m.lon)}%`, top: `${py(m.lat)}%`, minHeight: 14 }}>
          <span className="mx-auto block h-[7px] w-[7px] rounded-full border border-black/50"
            style={{ background: cityKey(m) === cityKey(current) ? "#e8a33d" : visitedIds.has(cityKey(m)) ? "#3ec6b8" : m.feat === "PPLC" ? "#ffd98a" : "#dbe5f8" }} />
        </button>
      ))}
      <span className="pointer-events-none absolute -translate-x-1/2 -translate-y-full pb-1" style={{ left: `${px(selected.lon)}%`, top: `${py(selected.lat)}%` }}>
        <span className="block whitespace-nowrap rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-black text-white">📍 {selected.name}</span>
      </span>
      <div className="absolute bottom-3 right-3 flex gap-1.5">
        <button type="button" aria-label="Thu nhỏ bản đồ" onClick={() => setZoom(z => Math.max(.6, z / 1.5))} className="grid h-10 w-10 place-items-center rounded-full bg-black/65 text-white"><ZoomOut size={17} /></button>
        <button type="button" aria-label="Phóng to bản đồ" onClick={() => setZoom(z => Math.min(14, z * 1.5))} className="grid h-10 w-10 place-items-center rounded-full bg-black/65 text-white"><ZoomIn size={17} /></button>
        <button type="button" aria-label="Về nơi đang sống" onClick={() => { setCenter([current.lon, current.lat]); setZoom(3); }} className="grid h-10 w-10 place-items-center rounded-full bg-black/65 text-white"><LocateFixed size={17} /></button>
      </div>
      <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white/85">Kéo bản đồ · bấm điểm sáng để chọn nơi</span>
    </div>
  );
}

function Meter({ label, value, color = "#3ec6b8" }: { label: string; value: number; color?: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-[92px] shrink-0 text-xs text-[var(--dim)]">{label}</span>
      <div className="h-[7px] flex-1 overflow-hidden rounded-full bg-white/8">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="num w-7 text-right text-xs font-semibold">{value}</span>
    </div>
  );
}

const fmtPop = (n?: number) => !n ? "—" : n >= 1e9 ? `${(n / 1e9).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} tỷ`
  : n >= 1e6 ? `${(n / 1e6).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} triệu`
  : n.toLocaleString("vi-VN");
function localTime(tz?: string) {
  if (!tz) return "";
  try { return new Date().toLocaleTimeString("vi-VN", { timeZone: tz, hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
}

type Mode = "country" | "largest" | "capitals" | "near" | "favorites" | "visited";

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
  const chip = (on: boolean) => `min-h-9 shrink-0 rounded-full px-3 text-xs font-bold ${on ? "bg-white text-black" : "bg-white/8"}`;
  const bc = countryOf(browse);

  return (
    <main className="pb-4">
      <div className="relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#1b2a4d_0%,#0b101f_62%,#070a14_100%)]">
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
            className="flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 text-sm font-bold text-[var(--on-accent)]">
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
          {province && <><span className="text-[var(--dim)]">›</span><span className="rounded-full bg-white px-3 py-2 text-black">{province}</span></>}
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

          <details className="mt-3 rounded-2xl bg-white/5 p-3 text-sm">
            <summary className="cursor-pointer font-bold">{selCountry.flag} Hồ sơ {selCountry.name} ({selCountry.intl} · {selCountry.code}/{selCountry.iso3})</summary>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-2.5 text-[13px]">
              {([
                ["Thủ đô", selCountry.capital], ["Khu vực", `${selCountry.region ?? ""} · ${continentVi(selCountry.continent)}`],
                ["Dân số", fmtPop(selCountry.population)], ["Diện tích", selCountry.area ? `${selCountry.area.toLocaleString("vi-VN")} km²` : "—"],
                ["Tiền tệ", `${selCountry.currencyCode} (${selCountry.currency})`], ["Ngôn ngữ", selCountry.languages?.join(", ")],
                ["Múi giờ thủ đô", selCountry.timezone], ["Mã gọi", selCountry.calling],
                ["Trạng thái", selCountry.independent ? "Quốc gia độc lập" : "Vùng lãnh thổ"],
                ["Địa điểm trong game", (selCountry.cityCount ?? 0).toLocaleString("vi-VN")],
                ["GDP PPP/người", selCountry.gdp ? `$${selCountry.gdp.toLocaleString("vi-VN")}` : "—"],
                ["Giáp ranh", selCountry.borders?.length ? selCountry.borders.map(b => ALL_COUNTRIES.find(x => x.iso3 === b)?.name ?? b).join(", ") : "Không giáp đất liền"],
              ] as [string, string | undefined][]).map(([k, v]) => (
                <p key={k} className="min-w-0"><span className="block text-[11px] uppercase tracking-wide text-[var(--dim)]">{k}</span>{v || "—"}</p>
              ))}
            </div>
            <button type="button" onClick={() => pickCountry(selCountry.code)} className="mt-3 min-h-10 rounded-full bg-white/10 px-3.5 text-xs font-bold">
              Xem mọi thành phố của {selCountry.name}
            </button>
          </details>

          {(() => {
            const month = Math.min(12, Math.floor(((game.clock?.day ?? 0) % 365) / 30.4) + 1);
            const lat = selected.lat;
            const trop = Math.abs(lat) < 23.5;
            const north = lat >= 0;
            const season = trop ? "nhiệt đới — nóng quanh năm, khác nhau ở mùa mưa/khô"
              : [12, 1, 2].includes(month) ? (north ? "đang đông" : "đang hè (nam bán cầu)")
              : [6, 7, 8].includes(month) ? (north ? "đang hè" : "đang đông (nam bán cầu)")
              : [3, 4, 5].includes(month) ? (north ? "đang xuân" : "đang thu (nam bán cầu)")
              : (north ? "đang thu" : "đang xuân (nam bán cầu)");
            const best = trop ? "tháng khô (thường 11–4 ở nhiều nơi nhiệt đới bắc)"
              : north ? "cuối xuân–đầu thu (5–9), tránh rét sâu tháng 12–2 nếu vĩ độ cao"
              : "tháng 11–3 là hè nam bán cầu — mùa đẹp nhất để tới";
            return (
              <p className="mt-3 rounded-2xl bg-white/5 p-3 text-sm leading-relaxed">
                <b>Mùa ở {selected.name}</b> (vĩ độ {lat.toFixed(1)}°, tháng {month} trong game): {season}.
                <span className="text-[var(--dim)]"> Thời điểm dễ chịu để đi: {best}. Chênh múi giờ ước tính theo kinh độ: {Math.round((selected.lon - current.lon) / 15)} giờ so với {current.name}.</span>
              </p>
            );
          })()}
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
                    className={`min-h-10 rounded-full px-3.5 text-xs font-bold ${on ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8"}`}>
                    {on ? "✓ " : "+ "}{countryOf(c.country).flag} {c.name} · {distanceKm(current, c).toLocaleString("vi-VN")} km
                  </button>
                );
              })}
          </div>
          {compare.length === 1 && <p className="pt-1.5 text-xs font-semibold text-[var(--accent)]">Đã có 1 chặng ({compare[0]!.name}) — thêm 1 nơi nữa để mở lịch trình nhiều chặng, ngân sách và mùa đẹp từng nơi.</p>}
        </div>
        {compare.length > 0 && (
          <section className="mt-2 overflow-x-auto rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <h3 className="font-black">So sánh nơi sống</h3>
            <table className="num mt-2 w-full min-w-[420px] text-sm"><thead><tr className="text-left text-[var(--dim)]"><th className="py-1">Chỉ số</th>{compare.map(c => <th key={cityKey(c)}>{countryOf(c.country).flag} {c.name}</th>)}</tr></thead>
            <tbody>{([["Dân số", (c: City) => c.pop ? fmtPop(c.pop) : "—"], ["Tỉnh/bang", (c: City) => c.admin || "—"], ["Chi phí sống", (c: City) => String(clamp(countryOf(c.country).cost * c.cost * 62))], ["Việc & lương", (c: City) => String(c.jobs)], ["Học tập", (c: City) => String(c.study)], ["Đêm / hẹn hò", (c: City) => String(c.night)], ["An toàn", (c: City) => String(c.safe)], ["Khí hậu", (c: City) => c.climate], ["Cách tôi", (c: City) => `${distanceKm(current, c).toLocaleString("vi-VN")} km`]] as [string, (c: City) => string][]).map(([l, f]) => (
              <tr key={l} className="border-t border-[var(--border)]"><td className="py-1.5 text-[var(--dim)]">{l}</td>{compare.map(c => <td key={cityKey(c)} className="font-bold">{f(c)}</td>)}</tr>))}
            </tbody></table>
          </section>
        )}
        {compare.length >= 2 && (() => {
          const stops = roundTrip ? [...compare, current] : compare;
          const legs = stops.map((to, i) => {
            const from = i === 0 ? current : stops[i - 1]!;
            const km = distanceKm(from, to);
            const hours = Math.round((0.75 + km / 780) * 10) / 10;
            const fare = Math.round((55 + km * 0.085) * (0.7 + countryOf(to.country).cost * 0.45));
            return { from, to, km, hours, fare };
          });
          const nightsOf = (c: City) => nights[cityKey(c)] ?? 3;
          const stayCost = compare.reduce((s, c) => s + Math.round(nightsOf(c) * 95 * countryOf(c.country).cost * c.cost), 0);
          const totalFare = legs.reduce((s, l) => s + l.fare, 0);
          const totalKm = legs.reduce((s, l) => s + l.km, 0);
          const days = compare.reduce((s, c) => s + nightsOf(c), 0) + Math.ceil(legs.reduce((s, l) => s + l.hours, 0) / 10);
          // Tối ưu thứ tự chặng: nearest-neighbor từ nhà, so km thật
          const optimized = (() => {
            const rest = [...compare]; const out: City[] = []; let from = current;
            while (rest.length) {
              rest.sort((a, b) => distanceKm(from, a) - distanceKm(from, b));
              const nx = rest.shift()!; out.push(nx); from = nx;
            }
            return out;
          })();
          const kmOf = (stops: City[]) => { let s = 0, f = current; for (const t of [...stops, ...(roundTrip ? [current] : [])]) { s += distanceKm(f, t); f = t; } return s; };
          const savedKm = totalKm - kmOf(optimized);
          const saved = game.flags.find(f => f.startsWith("itinerary:"));
          const season = (c: City) => Math.abs(c.lat) <= 23 ? "vùng nhiệt đới — mùa khô khoảng tháng 11–2 dễ chịu nhất"
            : c.lat > 23 ? "bán cầu Bắc — đẹp nhất tháng 4–5 hoặc 9–10" : "bán cầu Nam — đẹp nhất tháng 10–11 hoặc 3–4";
          return (
            <section aria-label="Lịch trình nhiều chặng" className="mt-3 rounded-3xl border border-[var(--accent)]/40 bg-[var(--surface)] p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-black">🧭 Lịch trình {compare.length} chặng từ {current.name}</h3>
                <label className="ml-auto flex items-center gap-1.5 text-xs font-bold">
                  <input type="checkbox" checked={roundTrip} onChange={e => setRoundTrip(e.target.checked)} className="h-4 w-4" /> Khứ hồi về {current.name}
                </label>
              </div>
              <ol className="num mt-2 space-y-1.5 text-sm">
                {legs.map((l, i) => (
                  <li key={i} className="flex flex-wrap justify-between gap-x-3 rounded-xl bg-white/[.04] px-3 py-2">
                    <span><b>{i + 1}. {l.from.name} → {l.to.name}</b> <span className="text-[var(--dim)]">({countryOf(l.to.country).flag} {countryOf(l.to.country).name})</span></span>
                    <span className="text-[var(--dim)]">{l.km.toLocaleString("vi-VN")} km · bay ~{l.hours} giờ · vé ~{moneyFmt(l.fare, here)}</span>
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap items-center gap-1.5 pt-2.5" aria-label="Số đêm mỗi chặng">
                <span className="text-xs font-black text-[var(--dim)]">Số đêm mỗi nơi:</span>
                {compare.map(c => (
                  <span key={cityKey(c)} className="flex items-center gap-1 rounded-full bg-white/6 py-1 pl-3 pr-1 text-xs font-bold">
                    {c.name}
                    {[2, 3, 5].map(n => (
                      <button key={n} type="button" aria-pressed={nightsOf(c) === n} aria-label={`${c.name} ${n} đêm`}
                        onClick={() => setNights(prev => ({ ...prev, [cityKey(c)]: n }))}
                        className={`min-h-8 min-w-8 rounded-full px-1.5 text-xs font-black ${nightsOf(c) === n ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-white/8"}`}>{n}</button>
                    ))}
                  </span>
                ))}
              </div>
              <p className="num pt-2 text-[13px] leading-relaxed text-[#c6cddd]">
                Tổng {totalKm.toLocaleString("vi-VN")} km · vé ~{moneyFmt(totalFare, here)} + lưu trú {compare.reduce((s, c) => s + nightsOf(c), 0)} đêm ~{moneyFmt(stayCost, here)} = <b className="text-[var(--accent)]">~{moneyFmt(totalFare + stayCost, here)}</b> · gợi ý {days} ngày
                {game.money >= totalFare + stayCost ? " · ngân sách hiện tại đủ cho chuyến này." : ` · còn thiếu ~${moneyFmt(totalFare + stayCost - game.money, here)} so với tiền hiện có.`}
              </p>
              <ul className="pt-1 text-xs leading-relaxed text-[var(--dim)]">
                {compare.map(c => <li key={cityKey(c)}>· {c.name}: {season(c)}; lệch múi giờ so với nhà khoảng {Math.round(Math.abs(c.lon - current.lon) / 15)} giờ.</li>)}
              </ul>
              <div className="flex flex-wrap gap-1.5 pt-2.5">
                <button type="button" className="min-h-10 rounded-xl bg-[var(--accent)] px-3.5 text-sm font-black text-[var(--on-accent)]"
                  onClick={() => update(g => {
                    const plan = [current.name, ...compare.map(c => `${c.name} (${nightsOf(c)} đêm)`), ...(roundTrip ? [current.name] : [])].join(" → ");
                    g.flags = [...g.flags.filter(f => !f.startsWith("itinerary:")), `itinerary:${plan} · ~${moneyFmt(totalFare + stayCost, here)} · ${days} ngày`];
                    const m = `Đã lưu lịch trình: ${plan} (~${moneyFmt(totalFare + stayCost, here)}, ${days} ngày). Khi đi thật, từng chặng vẫn qua cổng passport/visa/vé như thường — kế hoạch không bỏ qua giấy tờ.`;
                    log(g, m); return m;
                  }, { act: "itinerary-save" })}>Lưu lịch trình này</button>
                <button type="button" className="min-h-10 rounded-xl bg-white/9 px-3.5 text-sm font-bold"
                  onClick={() => setCompare([...compare].sort((a, b) => distanceKm(current, a) - distanceKm(current, b)))}>
                  Sắp xếp chặng gần → xa</button>
                {savedKm > 50 && (
                  <button type="button" className="min-h-10 rounded-xl bg-[var(--teal)] px-3.5 text-sm font-black text-black"
                    onClick={() => setCompare(optimized)}>
                    Tối ưu lộ trình — tiết kiệm {savedKm.toLocaleString("vi-VN")} km</button>
                )}
              </div>
              {saved && <p className="pt-2 text-xs font-semibold text-[var(--teal)]">📌 Kế hoạch đã lưu: {saved.slice(10)}</p>}
            </section>
          );
        })()}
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
              className={`rounded-2xl border p-3.5 text-left ${cityKey(selected) === cityKey(c) ? "border-[var(--accent)] bg-[var(--accent)]/10" : "border-[var(--border)] bg-[var(--surface)]"}`}>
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

export function CountryPicker({ continent, onPick, current }: { continent: string; onPick: (code: string) => void; current: string }) {
  const [q, setQ] = useState("");
  const list = searchCountries(q, continent);
  return (
    <div className="mt-2 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3">
      <div className="flex items-center gap-2 rounded-2xl bg-white/6 px-3">
        <Search size={15} className="shrink-0 text-[var(--dim)]" />
        <input aria-label="Tìm quốc gia" type="text" value={q} onChange={e => setQ(e.target.value)}
          placeholder="Tìm trong 250 quốc gia & lãnh thổ…" className="min-h-11 min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </div>
      <div className="mt-2 grid max-h-[46dvh] gap-1 overflow-y-auto sm:grid-cols-2">
        {list.map(c => (
          <button key={c.code} type="button" onClick={() => onPick(c.code)} aria-pressed={current === c.code}
            className={`flex min-h-11 items-center gap-2.5 rounded-xl px-2.5 text-left text-sm ${current === c.code ? "bg-[var(--accent)]/18" : "bg-white/4"}`}>
            <span className="text-lg">{c.flag}</span>
            <span className="min-w-0 flex-1">
              <b className="block truncate">{c.name}</b>
              <span className="block truncate text-[11px] text-[var(--dim)]">{c.capital || c.intl} · {(c.cityCount ?? 0).toLocaleString("vi-VN")} nơi · {c.currencyCode}</span>
            </span>
            <span className="text-[11px] font-bold text-[var(--dim)]">{c.code}</span>
          </button>
        ))}
        {!list.length && <p className="py-4 text-center text-sm text-[var(--dim)]">Không có quốc gia nào khớp.</p>}
      </div>
    </div>
  );
}

/** Chọn quốc gia + thành phố sinh sống khi tạo nhân vật — đủ 250 nước, tìm mọi địa điểm. */
export function OriginPicker({ code, city, onCountry, onCity }: {
  code: string; city: string;
  onCountry: (code: string) => void;
  onCity: (name: string, place: ReturnType<typeof placeRef> | null) => void;
}) {
  const c = countryOf(code);
  const [open, setOpen] = useState(false);
  const [db, setDb] = useState<GeoDb | null>(null);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  useEffect(() => { const t = setTimeout(() => setDebounced(q.trim()), 220); return () => clearTimeout(t); }, [q]);
  const ensureDb = () => { if (!db && !loading) { setLoading(true); loadGeo().then(d => { setDb(d); setLoading(false); }).catch(() => setLoading(false)); } };
  const results = useMemo(() => db && debounced
    ? searchCities(db, debounced, { country: code, limit: 24 }).map(gameCity) : [], [db, debounced, code]);
  const top = useMemo(() => db ? (db.byCountry.get(code) ?? []).slice(0, 10).map(gameCity) : [], [db, code]);
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {ALL_COUNTRIES.filter(x => ["VN", "TH", "JP", "KR", "CN", "US", "GB", "FR", "AU", "IN"].includes(x.code)).map(x => (
          <button key={x.code} type="button" aria-pressed={code === x.code} onClick={() => { onCountry(x.code); setQ(""); }}
            className={`min-h-10 rounded-full px-3 text-sm font-semibold ${code === x.code ? "bg-[var(--accent)] text-[var(--on-accent)]" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
            {x.flag} {x.name}
          </button>
        ))}
        <button type="button" aria-expanded={open} onClick={() => setOpen(v => !v)}
          className="flex min-h-10 items-center gap-1.5 rounded-full bg-white text-sm font-bold text-black px-3.5">
          <Globe2 size={15} /> Cả 250 quốc gia
        </button>
      </div>
      {open && <CountryPicker continent="" current={code} onPick={x => { onCountry(x); setOpen(false); setQ(""); ensureDb(); }} />}
      <p className="mt-2 text-sm text-[var(--dim)]">
        <b className="text-[var(--text)]">{c.flag} {c.name}</b> ({c.intl}) · thủ đô {c.capital || "—"} · {(c.cityCount ?? 0).toLocaleString("vi-VN")} địa điểm · {c.currencyCode} · {c.languages?.slice(0, 3).join(", ")}
      </p>
      <p className="mt-1 text-sm text-[var(--dim)]">{c.culture} {c.family}</p>
      <div className="mt-2.5 flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3">
        <Search size={15} className="shrink-0 text-[var(--dim)]" />
        <input aria-label={`Tìm thành phố, thị trấn hoặc làng ở ${c.name}`} type="text" value={q} onFocus={ensureDb}
          onChange={e => { setQ(e.target.value); ensureDb(); }}
          placeholder={`Tìm mọi thành phố / làng ở ${c.name}…`} className="min-h-11 min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </div>
      {loading && <p className="pt-1.5 text-xs text-[var(--dim)]">Đang nạp dữ liệu địa lý toàn cầu…</p>}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {(debounced ? results : top).map(x => (
          <button key={`${x.id}:${x.name}`} type="button" aria-pressed={city === x.name} onClick={() => onCity(x.name, placeRef(x))}
            className={`min-h-9 rounded-full px-3 text-xs font-semibold ${city === x.name ? "bg-white text-black" : "bg-white/8"}`}>
            {x.feat === "PPLC" ? "★ " : ""}{x.name}{x.admin && debounced ? ` · ${x.admin}` : ""}{x.pop ? ` · ${fmtPop(x.pop)}` : ""}
          </button>
        ))}
        {!db && !debounced && c.cities.map(x => (
          <button key={x} type="button" aria-pressed={city === x} onClick={() => onCity(x, null)}
            className={`min-h-9 rounded-full px-3 text-xs font-semibold ${city === x ? "bg-white text-black" : "bg-white/8"}`}>{x}</button>
        ))}
        {db && debounced && !results.length && <p className="text-xs text-[var(--dim)]">Không thấy ở {c.name} — thử tên không dấu hoặc tên quốc tế.</p>}
      </div>
      <p className="pt-1.5 text-xs text-[var(--dim)]">Nơi sống: <b className="text-[var(--text)]">{city}, {c.name}</b> — tiền tệ, ngôn ngữ, tên gọi NPC và chi phí sống thích ứng theo nơi này.</p>
    </div>
  );
}
