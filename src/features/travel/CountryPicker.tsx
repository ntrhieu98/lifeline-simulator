import { useState } from "react";
import { Search } from "lucide-react";
import { searchCountries } from "@/data/geo/geo";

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
