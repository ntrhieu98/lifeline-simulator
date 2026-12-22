// 8 nhân vật sticker painted hạng A (cutout trong suốt, anchor 512×768).
import fa from "@/assets/sticker/female-ao-dai.png";
import fd from "@/assets/sticker/female-floral-dress.png";
import fb from "@/assets/sticker/female-navy-blazer.png";
import fs from "@/assets/sticker/female-sweater-skirt.png";
import ml from "@/assets/sticker/male-leather-cargo.png";
import mk from "@/assets/sticker/male-cream-knit.png";
import ms from "@/assets/sticker/male-navy-suit.png";
import mh from "@/assets/sticker/male-teal-hoodie.png";
export const STICKER_CHARS: Record<string, string> = {
  "female-ao-dai": fa, "female-floral-dress": fd, "female-navy-blazer": fb, "female-sweater-skirt": fs,
  "male-leather-cargo": ml, "male-cream-knit": mk, "male-navy-suit": ms, "male-teal-hoodie": mh,
};
export const STICKER_LABELS: [string, string, boolean][] = [
  ["female-ao-dai", "Áo dài hồng sen", true], ["female-floral-dress", "Váy hoa", true],
  ["female-sweater-skirt", "Sweater & váy", true], ["female-navy-blazer", "Blazer navy", true],
  ["male-leather-cargo", "Áo da cargo", false], ["male-cream-knit", "Len kem", false],
  ["male-navy-suit", "Vest navy", false], ["male-teal-hoodie", "Hoodie teal", false],
];
