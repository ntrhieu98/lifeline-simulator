import { useEffect, useMemo, useState } from "react";
import { Globe2, Search } from "lucide-react";
import { gameCity, placeRef } from "@/data/geo/cities";
import { ALL_COUNTRIES, loadGeo, searchCities, type GeoDb } from "@/data/geo/geo";
import { countryOf } from "@/game/lookup";
import { CountryPicker } from "./CountryPicker";
import { fmtPop } from "./mapParts";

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
            className={`min-h-10 rounded-full px-3 text-sm font-semibold ${code === x.code ? "bg-[var(--teal)] text-[var(--on-teal)]" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
            {x.flag} {x.name}
          </button>
        ))}
        <button type="button" aria-expanded={open} onClick={() => setOpen(v => !v)}
          className="flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface2)] text-sm font-bold text-[var(--text)] px-3.5">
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
            className={`min-h-9 rounded-full px-3 text-xs font-semibold ${city === x.name ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>
            {x.feat === "PPLC" ? "★ " : ""}{x.name}{x.admin && debounced ? ` · ${x.admin}` : ""}{x.pop ? ` · ${fmtPop(x.pop)}` : ""}
          </button>
        ))}
        {!db && !debounced && c.cities.map(x => (
          <button key={x} type="button" aria-pressed={city === x} onClick={() => onCity(x, null)}
            className={`min-h-9 rounded-full px-3 text-xs font-semibold ${city === x ? "bg-[var(--teal)] text-[var(--on-teal)]" : "bg-white/8"}`}>{x}</button>
        ))}
        {db && debounced && !results.length && <p className="text-xs text-[var(--dim)]">Không thấy ở {c.name} — thử tên không dấu hoặc tên quốc tế.</p>}
      </div>
      <p className="pt-1.5 text-xs text-[var(--dim)]">Nơi sống: <b className="text-[var(--text)]">{city}, {c.name}</b> — tiền tệ, ngôn ngữ, tên gọi NPC và chi phí sống thích ứng theo nơi này.</p>
    </div>
  );
}
