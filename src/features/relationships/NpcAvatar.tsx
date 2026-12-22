import { faceThumbStyle, paintedAvatar } from "@/art/avatarLib";
import { soloOutfitImg } from "@/art/outfitArt";
import { PHOTOS } from "@/art/photos";
import type { Npc } from "@/game/types";

/** Chân dung SVG nguyên bản từ gene/ngoại hình NPC: cùng người thì cùng mặt ở
    danh bạ, chat, công ty, hẹn hò; tóc bạc dần theo tuổi, mood đổi miệng. */
export function Avatar({ npc, size = 54 }: { npc: Npc; size?: number }) {
  const seed = npc.appearance.gene ?? [...npc.name].reduce((x, ch) => x * 31 + ch.charCodeAt(0), 7); // gene khóa — cùng mặt với profile
  const photo = npc.appearance.photo && npc.age >= 18 && npc.age < 55 ? (PHOTOS.find(x => x.id === npc.appearance.photo)?.img ?? soloOutfitImg(npc.appearance.photo)) : undefined;
  const src = photo ?? npc.appearance.customImage ?? paintedAvatar(npc.female, Math.max(3, npc.age), seed, npc.appearance.preset);
  const hues = [285, 175, 25, 220, 330, 140, 45, 260];
  const h = hues[Math.abs(seed) % hues.length]!;
  return (
    <span className="relative block shrink-0 overflow-hidden rounded-full shadow-lg ring-2 ring-white/25" style={{ width: size, height: size,
      background: `radial-gradient(80% 60% at 50% 0%, hsl(${h} 85% 78% / .8), transparent 60%), linear-gradient(160deg, hsl(${h} 55% 38%), hsl(${h} 60% 16%))` }}
      role="img" aria-label={`Chân dung ${npc.name}`}>
      {src && (photo
        ? <img src={src} alt="" loading="lazy" draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" style={{ objectPosition: "50% 10%" }} />
        : <img src={src} alt="" loading="lazy" draggable={false} className="absolute max-w-none select-none"
            style={{ ...faceThumbStyle(src, size), filter: "drop-shadow(0 4px 8px rgba(0,0,0,.4))" }} />)}
    </span>
  );
}
