import {
  BookOpen,
  Briefcase,
  Compass,
  Download,
  Globe2,
  History,
  IdCard,
  Landmark,
  Moon,
  Network,
  Play,
  Search,
  Settings2,
  Smartphone,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import type { Game } from "@/game/types";

export function OptionMenu({ game, goTab, query, setQuery, onClose }: {
  game: Game; goTab: (id: string) => void; query: string; setQuery: (q: string) => void; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-label="Tôi và các tiện ích">
      <button type="button" aria-label="Đóng menu" className="absolute inset-0 bg-black/55" onClick={() => onClose()} />
      <div className="journal-menu rise absolute inset-x-3 bottom-safe-offset-4 max-h-[82vh] overflow-y-auto rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xl lg:inset-x-auto lg:bottom-6 lg:left-60 lg:w-[380px]">
        <div className="flex items-center gap-2">
          <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-white/8 px-3.5">
            <Search size={16} className="shrink-0 text-[var(--dim)]" />
            <input aria-label="Tìm nhanh trong menu" autoFocus={!window.matchMedia("(pointer: coarse)").matches} value={query} onChange={e => setQuery(e.target.value)} placeholder="Tìm nhanh… (visa, creator, lưu) — Enter mở kết quả đầu"
              onKeyDown={e => {
                if (e.key !== "Enter") return;
                const q = query.trim().toLowerCase();
                const first = document.querySelector<HTMLButtonElement>("[data-option-item]");
                if (q && first) first.click();
              }}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          </label>
          <button type="button" aria-label="Đóng" onClick={() => onClose()} className="flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white/8"><X size={17} /></button>
        </div>
        {([
          ["Tôi", [
            ["taisan", Wallet, "Tài sản", "Tiền, nhà và tài chính", false],
            ["nghe", Briefcase, "Sự nghiệp", "Nghề nghiệp và thu nhập", false],
            ["kynang", BookOpen, "Học tập và kỹ năng", "Trường học và rèn luyện", false],
            ["profile", IdCard, "Hồ sơ của tôi", "Hồ sơ › độ khó, chỉ số, kỹ năng, giấy tờ, sức khỏe", false], ["dienthoai", Smartphone, "Điện thoại", "Điện thoại › tin nhắn, mạng xã hội, dating, danh bạ, ngân hàng", false], ["thutuc", IdCard, "Thủ tục: bằng lái, passport, ngân hàng, bảo hiểm, CV", "Thủ tục › thi bằng lái câu hỏi, xét duyệt, vay, bồi thường, sơ yếu lý lịch", false], ["lichsu", BookOpen, "Dòng thời gian lịch sử đời", "Lịch sử › mọi mốc, chương đời, biểu đồ tiền/sức khỏe", false], ["dong-thoi-gian", History, "Lưu / checkpoint / quay lại năm", "Dòng thời gian › revert 1/3/5/10 năm, nhánh, export/import", false]]],
          ["Đời sống", [["giapha", Network, "Gia phả chi tiết", "Quan hệ › Gia phả · GEDCOM, hoàn cảnh gia đình", false], ["giayto", IdCard, "Hồ sơ / Giấy tờ", "Giấy tờ › passport, visa, bằng lái, vé máy bay", false], ["place:benh-vien", Stethoscope, "Bệnh viện", "Khám phá › Sức khỏe › Bệnh viện, bác sĩ, thuốc, bảo hiểm", false], ["place:spa", Moon, "Thư giãn / spa / thiền", "Khám phá › Sức khỏe › hồi tinh thần, burnout", false], ["place:ngoai-o", Compass, "Du lịch ngoại ô", "Khám phá › Thiên nhiên › ngoại ô, homestay", false], ["thuyen", Compass, "Thuyền, du thuyền & đảo xa", "Khám phá › 132 cảng/đảo thật, tuyến du thuyền, cabin, lặn, biển động", false], ["bds", Landmark, "Bất động sản & cho thuê", "Tài sản › căn hộ, nhà đất, nhà máy, thư viện, bảo tàng, resort, cảng", false]]],
          ["Kiếm tiền & mua sắm", [["nghe", Briefcase, "Nghề, KPI, phỏng vấn, shipper", "Sự nghiệp › apply, casting diễn viên, công ty, livestream, affiliate, freelance", false], ["shopping", Wallet, "Shopping", "Tài sản › Shopping › thời trang, trang sức, nhẫn cầu hôn, xe, nhà, quà", false], ["hoatdong", TrendingUp, "Đầu tư / cổ phiếu / thể thao", "Tài chính › cổ phiếu, ngân hàng, mini-game", false], ["choi", Play, "Living Diorama / Creator", "Khám phá › Diorama, creator, Life Recap", false]]],
          ["Mặt tối & may rủi", [["place:casino", Sparkles, "Casino", "Khám phá › Mặt tối & may rủi › Casino, slot, poker", false], ["place:dua", Zap, "Đua ngựa / đua xe", "Khám phá › Mặt tối & may rủi › Trường đua", false], ["place:mat-toi", Moon, "Khu phố mặt tối", "Khám phá › Mặt tối › điều tra, tòa án", false], ["place:nha-tu", Landmark, "Nhà tù / cải tạo", "Khám phá › Mặt tối › Nhà tù, giảm án", false]]],
          ["Hệ thống", [["bando", Globe2, "Bản đồ tỉnh/thành thế giới", "Bản đồ › châu lục, 250 quốc gia, tỉnh/bang, thành phố, so sánh", false], ["them", Download, "Slot lưu / Import-Export", "Hệ thống › lưu, xuất nhập JSON", false], ["them", Settings2, "Cài đặt / 18+", game.age < 18 ? "18+ khóa cứng dưới 18" : "Hiển thị, nội dung và gói hình ảnh", false]]],
        ] as const).map(([group, items]) => {
          const shown = items.filter(([, , l, d]) => !query.trim() || `${l} ${d}`.toLowerCase().includes(query.trim().toLowerCase()));
          if (!shown.length) return null;
          return (
            <div key={group} className="pt-3">
              <p className="px-1 pb-1.5 text-[11px] font-black uppercase tracking-[.16em] text-[var(--dim)]">{group}</p>
              <div className="grid gap-1">
                {shown.map(([id, Icon, l, d]) => (
                  <button key={l} type="button" data-option-item onClick={() => goTab(id)}
                    className="flex min-h-12 items-center gap-3 rounded-2xl px-3 text-left hover:bg-white/8">
                    <Icon size={18} className="shrink-0 text-[var(--accent)]" />
                    <span className="min-w-0 text-sm font-bold">{l}<span className="block text-[11px] font-semibold text-[var(--dim)]">{d}</span></span>
                    {l === "Hồ sơ / Giấy tờ" && !game.docs?.passport && <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-[var(--coral)]" />}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
