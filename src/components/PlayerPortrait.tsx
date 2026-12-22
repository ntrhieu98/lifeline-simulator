import { faceThumbStyle, PAINTED, paintedAvatar } from "@/art/avatarLib";
import { soloOutfitImg } from "@/art/outfitArt";
import { PHOTOS } from "@/art/photos";
import { STICKER_CHARS } from "@/art/stickerChars";
import type { Appearance } from "@/game/appearance";
import { presetAgeImage } from "./avatar2dParts";

/** Ảnh identity hiện hành của một nhân vật — MỘT nguồn cho mọi màn
    (header, Profile, điện thoại, cảnh lớn) nên không bao giờ lệch mặt. */
export function identityImage(a: Appearance, age: number, female: boolean, seed = 1): { src?: string; photo?: boolean } {
  seed = a.gene ?? seed;
  if (!female && a.preset === "nam-chau-a-ao-da") return { src: presetAgeImage(age) };
  const photoImg = a.photo && age >= 18 && age < 66 ? (PHOTOS.find(x => x.id === a.photo)?.img ?? soloOutfitImg(a.photo)) : undefined;
  if (photoImg) return { src: photoImg, photo: true };
  const chosen = a.identity !== undefined ? PAINTED[a.identity] : undefined;
  const src = (age < 3 ? presetAgeImage(age) : undefined) ?? (a.sticker && age >= 18 ? STICKER_CHARS[a.sticker.outfit] : undefined) ?? a.customImage
    ?? (chosen && chosen[0] === (female ? 1 : 0) && (chosen[1] >= 16 ? age >= 18 && age < 55 : age >= chosen[1] - 2 && age <= chosen[2] + 3) ? chosen[4]
      : paintedAvatar(female, age, a.identity !== undefined ? a.identity * 7919 + 104729 : seed, a.preset));
  return { src: src ?? undefined };
}

/** Chân dung nhỏ crop theo TÂM MẶT thật của identity (FACE_BOX), không còn
    chữ cái đầu tên hay crop 50%/10% chung cho mọi người. */
export function PlayerPortrait({ appearance: a, age, female, seed = 1, size = 44, round = true, custom }: {
  appearance: Appearance; age: number; female: boolean; seed?: number; size?: number; round?: boolean; custom?: string;
}) {
  const { src, photo } = custom ? { src: custom, photo: true } : identityImage(a, age, female, seed);
  if (!src) return <span className={`grid shrink-0 place-items-center bg-[var(--accent)] font-black text-[var(--on-accent)] ${round ? "rounded-full" : "rounded-3xl"}`} style={{ width: size, height: size }}>?</span>;
  return (
    <span className={`relative block shrink-0 overflow-hidden shadow-lg ring-2 ring-white/25 ${round ? "rounded-full" : "rounded-3xl"}`}
      style={{ width: size, height: size, background: "linear-gradient(160deg,#2c3a5e,#171e30)" }} role="img" aria-label={`Chân dung nhân vật ${age} tuổi`}>
      {photo
        ? <img src={src} alt="" loading="lazy" draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" style={{ objectPosition: "50% 10%" }} />
        : <img src={src} alt="" loading="lazy" draggable={false} className="absolute max-w-none select-none" style={faceThumbStyle(src, size)} />}
    </span>
  );
}
