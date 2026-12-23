import { Neighborhood } from "./Neighborhood";
import { Pastimes } from "./Pastimes";
// Shell-first Khám phá: khung UI + danh sách địa điểm vẽ NGAY trong bundle
// chính (không Three.js, không canvas, không model). Cảnh 3D, gym/showroom/
// nhà và Living Diorama chỉ tải chunk + khởi tạo WebGL sau khi người chơi
// thật sự chọn. Không bao giờ tự mount cảnh cafe/model mặc định.
import { Suspense, lazy, useEffect, useState, type ReactNode } from "react";
import {
Bike, Briefcase, Car, Coffee, Dumbbell, GraduationCap, Home, Laptop,
Play, Wine, X,
} from "lucide-react";
import type { SceneKind } from "@/components/Character3D";
import type { Game, UpdateFn } from "@/game/types";
import { Activities } from "@/features/finance/Activities";
import { PlacesOption } from "./PlacesOption";
import { LIVE, SCENE } from "@/art/bg";

const PlayTab = lazy(() => import("./PlayTab").then(m => ({ default: m.PlayTab })));
const DetailSheet = lazy(() => import("@/features/property/DetailSheet").then(m => ({ default: m.DetailSheet })));
const Diorama = lazy(() => import("./Diorama").then(m => ({ default: m.Diorama })));

type DetailKind = "gym" | "tech" | "cars" | "bikes" | "home";

const DETAIL_IMG: Record<DetailKind, string> = {
  home: SCENE["home-living-afternoon"]!, gym: LIVE["gym-training"]!, tech: LIVE["startup-night"]!,
  cars: LIVE["arcade-racing"]!, bikes: LIVE["rainy-cafe-street"]!,
};
const SCENE_IMG: Record<string, string> = {
  home: SCENE["home-living-night"]!, cafe: SCENE["cafe-afternoon"]!, office: SCENE["company-day"]!,
  gym: SCENE["gym-day"]!, bar: LIVE["nightclub"]!, school: SCENE["school-day"]!,
};
const DETAIL: { id: DetailKind; icon: typeof Home; t: string; d: string; minAge: number }[] = [
  { id: "home", icon: Home, t: "Nhà của tôi", d: "Nhà vẽ painted, sơ đồ phòng, từng tầng từng phòng, trang trí", minAge: 0 },
  { id: "gym", icon: Dumbbell, t: "Phòng gym thật", d: "Rack squat, dumbbell ghi kg, treadmill, cable, locker — bấm máy để tập", minAge: 12 },
  { id: "tech", icon: Laptop, t: "Cửa hàng điện máy", d: "Laptop/điện thoại: hình painted từng mẫu + thông số đầy đủ", minAge: 12 },
  { id: "cars", icon: Car, t: "Showroom ô tô", d: "EV, SUV, sedan, coupe — động cơ, pin, biển số, bảo dưỡng", minAge: 16 },
  { id: "bikes", icon: Bike, t: "Showroom xe máy", d: "Xe ga, xe điện, sportbike + biển số của bạn", minAge: 16 },
];
const SCENES: { id: SceneKind; icon: typeof Home; t: string; d: string; minAge: number; tint: string }[] = [
  { id: "home", icon: Home, t: "Nhà", d: "Hoàng hôn ngoài cửa sổ", minAge: 0, tint: "linear-gradient(135deg,#3a2c44,#6e4a3a)" },
  { id: "cafe", icon: Coffee, t: "Cafe", d: "Người ở bàn cửa sổ", minAge: 14, tint: "linear-gradient(135deg,#2c2118,#7a5636)" },
  { id: "office", icon: Briefcase, t: "Văn phòng", d: "Deadline và cơ hội", minAge: 16, tint: "linear-gradient(135deg,#1c2a44,#33506e)" },
  { id: "gym", icon: Dumbbell, t: "Gym", d: "Gương lớn, tạ nặng", minAge: 12, tint: "linear-gradient(135deg,#22262e,#4a4030)" },
  { id: "bar", icon: Wine, t: "Bar / club", d: "Đèn thấp, nhạc lớn", minAge: 18, tint: "linear-gradient(135deg,#2a1430,#6e2438)" },
  { id: "school", icon: GraduationCap, t: "Trường học", d: "Bảng xanh, thư viện", minAge: 0, tint: "linear-gradient(135deg,#1e332c,#33524a)" },
];

export function ExploreShell({ game, update, doAction, triggerEvent, setNotice, openNpc, actions, goTab, target }: {
  game: Game; update: UpdateFn; doAction: (id: string) => void;
  triggerEvent: (prefer?: "dating" | "life") => void; setNotice: (s: string) => void;
  openNpc: (id: string) => void; actions: ReactNode; goTab: (t: string) => void; target?: string | null;
}) {
  const [visit, setVisit] = useState<{ id: string; count: number }>();
  const [detail, setDetail] = useState<DetailKind | null>(null);
  const [locId, setLocId] = useState<SceneKind | null>(null);
  const [diorama, setDiorama] = useState(false);
  const [confirmDiorama, setConfirmDiorama] = useState(false);
  const [playReady, setPlayReady] = useState(false);
  // Phần thử thách/điện thoại (không 3D) nạp khi rảnh sau khi shell đã vẽ;
  // chọn cảnh thì nạp ngay. Gym/showroom không phải chờ nó.
  useEffect(() => {
    if (playReady) return;
    const ric = (window as unknown as { requestIdleCallback?: (c: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const t = ric ? ric(() => setPlayReady(true), { timeout: 2500 }) : window.setTimeout(() => setPlayReady(true), 1200);
    return () => clearTimeout(t);
  }, [playReady]);

  const openDetail = (d: typeof DETAIL[number]) => {
    if (game.age < d.minAge) { setNotice(`${d.t} mở khi nhân vật đủ ${d.minAge} tuổi (hiện ${game.age}).`); return; }
    setLocId(null); // rời cảnh nhân vật trước: không hai canvas tranh GPU
    setDetail(d.id);
  };

  const openDiorama = () => {
    if (game.age < 18) {
      setNotice(`Living Diorama có nội dung 18+ và chỉ mở khi nhân vật đủ 18 tuổi (hiện ${game.age}).`);
      return;
    }
    if (!game.ageVerified || game.rating !== "adult") {
      setConfirmDiorama(true);
      return;
    }
    setDiorama(true);
  };

  return (
    <main className="pb-4">
      <div className="px-4 pt-4">
        <h2 className="text-xl font-black">Khám phá · {game.city}</h2>
        <p className="text-sm text-[var(--dim)]">Chọn một nơi để vào. Cảnh painted chỉ nạp khi bạn chọn — danh sách này luôn bấm được ngay.</p>

        <Neighborhood game={game} visit={id => setVisit(prev => ({ id, count: (prev?.count ?? 0) + 1 }))} />
        <Pastimes game={game} update={update} goTab={goTab} />
        <button type="button" onClick={openDiorama}
          className="relative mt-3 flex w-full items-center gap-3 overflow-hidden rounded-3xl border border-[var(--accent)]/60 p-4 text-left active:scale-[.99]">
          <img src={SCENE["home-living-afternoon"]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,12,22,.94)_18%,rgba(10,12,22,.72)_58%,rgba(10,12,22,.25))]" aria-hidden />
          <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--accent)] text-[var(--on-accent)]"><Play size={22} /></span>
          <span className="relative min-w-0">
            <b className="block">Living Diorama — SỐNG TIẾP (+1 Quý)</b>
            <span className="text-xs text-[#c6cddd]">Preset demo desktop/landscape 22–32 tuổi, ~40 lượt: phòng diorama nâng cấp, storylet, NPC có trí nhớ, smart items, nền tảng creator, Life Recap. Yêu cầu nhân vật 18+ và xác nhận tuổi người chơi.</span>
          </span>
        </button>

        {confirmDiorama && (
          <div className="mt-3 rounded-2xl border border-[var(--coral)]/60 bg-[var(--surface)] p-4 text-sm">
            <b>Xác nhận đủ 18 tuổi để mở Living Diorama</b>
            <p className="pt-1 text-xs text-[var(--dim)]">Living Diorama có chứa tùy chọn nội dung người lớn (đồng thuận, fade-to-black). Hãy xác nhận bạn (người chơi thật) đủ 18 tuổi.</p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => {
                update(g => { g.ageVerified = true; g.rating = "adult"; }, { silent: true });
                setConfirmDiorama(false);
                setDiorama(true);
              }} className="min-h-10 rounded-xl bg-[var(--coral)] px-3.5 text-xs font-black text-black">Tôi đủ 18 tuổi — Mở</button>
              <button type="button" onClick={() => setConfirmDiorama(false)} className="min-h-10 rounded-xl bg-white/10 px-3.5 text-xs font-bold">Chưa đủ 18 / Đóng</button>
            </div>
          </div>
        )}

        <button type="button" onClick={() => openDetail(DETAIL[0]!)}
          className="relative mt-4 flex w-full items-center gap-3 overflow-hidden rounded-3xl border-2 border-[var(--teal)]/70 p-4 text-left active:scale-[.99]">
          <img src={LIVE["home-morning-cooking"]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,18,20,.94)_18%,rgba(8,18,20,.7)_58%,rgba(8,18,20,.22))]" aria-hidden />
          <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[var(--teal)] text-black"><Home size={26} /></span>
          <span className="relative min-w-0"><b className="block text-lg">Nhà của tôi · {game.city}</b>
          <span className="text-xs text-[#c6cddd]">{game.home ? `${game.home.rented ? "Nhà thuê" : "Nhà của mình"} · tình trạng ${game.home.condition}/100 · từ ${game.home.boughtYear}` : game.age < 18 ? "Nhà gia đình — nơi bạn lớn lên" : "Chỗ ở hiện tại của bạn"} · nhà vẽ painted, sơ đồ phòng, từng tầng từng phòng, người ở cùng và trang trí. Ghim đầu Khám phá.</span></span>
        </button>
        <h3 className="mb-2 mt-5 font-black">Địa điểm chi tiết</h3>
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {DETAIL.slice(1).map(d => (
            <button key={d.id} type="button" onClick={() => openDetail(d)}
              className={`overflow-hidden rounded-3xl border text-left transition active:scale-[.98] ${d.id === "gym" ? "border-[var(--teal)]/60" : "border-[var(--border)]"} bg-[var(--surface)]`}>
              <span className="relative block">
                <img src={DETAIL_IMG[d.id]} alt="" loading="lazy" className="h-28 w-full object-cover sm:h-32" />
                <span className="absolute bottom-2 left-2 grid h-9 w-9 place-items-center rounded-xl bg-black/55 text-[var(--teal)] backdrop-blur"><d.icon size={17} /></span>
                {game.age < d.minAge && <span className="absolute right-2 top-2 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-black text-white">Từ {d.minAge} tuổi</span>}
              </span>
              <span className="block p-3.5">
                <b className="block text-sm leading-tight">{d.t}</b>
                <span className="text-xs text-[var(--dim)]">{d.d}</span>
              </span>
            </button>
          ))}
        </div>

        <h3 className="mb-2 mt-5 font-black">Cảnh sống có nhân vật</h3>
        <div className="grid grid-cols-3 gap-2.5 lg:grid-cols-6">
          {SCENES.map(s => (
            <button key={s.id} type="button" aria-pressed={locId === s.id}
              onClick={() => {
                if (game.age < s.minAge) { setNotice(`${s.t} mở khi nhân vật đủ ${s.minAge} tuổi.`); return; }
                setPlayReady(true); setLocId(locId === s.id ? null : s.id);
              }}
              className={`overflow-hidden rounded-3xl border text-left active:scale-[.98] ${locId === s.id ? "border-[var(--accent)]" : "border-[var(--border)]"}`}>
              <span className="relative block" style={{ background: s.tint }}>
                <img src={SCENE_IMG[s.id]} alt="" loading="lazy" className="h-20 w-full object-cover sm:h-24" />
                <span className="absolute bottom-1.5 left-1.5 grid h-8 w-8 place-items-center rounded-lg bg-black/55 text-white backdrop-blur"><s.icon size={15} /></span>
              </span>
              <span className="block bg-[var(--surface)] p-2.5">
                <b className="block text-[13px] leading-tight">{s.t}</b>
                <span className="text-[11px] leading-tight text-[var(--dim)]">{game.age < s.minAge ? `Từ ${s.minAge} tuổi` : locId === s.id ? "Đang ở đây — bấm để rời" : "Vào cảnh"}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {playReady && (
        <Suspense fallback={<p role="status" className="px-4 pt-5 text-sm font-bold text-[var(--dim)]">Đang mở mục tiêu, điện thoại và thử thách…</p>}>
          <PlayTab game={game} update={update} doAction={doAction} triggerEvent={triggerEvent}
            setNotice={setNotice} openNpc={openNpc} actions={actions} locId={locId} setLocId={setLocId} />
        </Suspense>
      )}
      <PlacesOption key={`${target ?? "places"}-${visit?.count ?? 0}`} game={game} update={update} setNotice={setNotice} goTab={goTab} target={visit?.id ?? target} />
      <Activities game={game} update={update} />

      {detail && (
        <Suspense fallback={
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center" role="dialog" aria-modal="true">
            <div className="w-full max-w-xl rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] p-5 pb-safe sm:rounded-3xl">
              <p role="status" className="animate-pulse font-bold">Đang tải {DETAIL.find(d => d.id === detail)?.t}…</p>
              <p className="pt-1 text-sm text-[var(--dim)]">Nạp hình painted và bày thiết bị theo từng đợt. Bạn hủy được bất cứ lúc nào.</p>
              <button type="button" onClick={() => setDetail(null)} className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white font-bold text-black"><X size={16} /> Hủy / quay lại</button>
            </div>
          </div>
        }>
          <DetailSheet kind={detail} game={game} update={update} setNotice={setNotice} onClose={() => setDetail(null)} />
        </Suspense>
      )}
      {diorama && (
        <Suspense fallback={
          <div className="fixed inset-0 z-50 grid place-items-center bg-[#10141f] p-6 text-center">
            <div><p role="status" className="animate-pulse font-black">Đang mở Living Diorama…</p>
            <button type="button" onClick={() => setDiorama(false)} className="mt-4 min-h-12 rounded-2xl bg-white px-5 font-bold text-black">Hủy / quay lại</button></div>
          </div>
        }>
          <Diorama game={game} onClose={() => setDiorama(false)} />
        </Suspense>
      )}
    </main>
  );
}
