import type { Country } from "@/data/content";
import { ALL_COUNTRIES, continentVi } from "@/data/geo/geo";
import { fmtPop } from "./mapParts";

export function CountryProfile({ selCountry, pickCountry }: { selCountry: Country; pickCountry: (code: string) => void }) {
  return (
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
  );
}
