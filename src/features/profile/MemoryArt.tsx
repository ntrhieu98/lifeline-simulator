import { useId, useRef, useState } from "react";
import { Camera, CookingPot, Download, Gamepad2, Guitar, Plane, Sprout, Trophy } from "lucide-react";
import { rng } from "@/game/random";
import type { Snapshot } from "@/game/pastimes";

const symbols = { photo: Camera, trip: Plane, garden: Sprout, music: Guitar, cook: CookingPot, games: Gamepad2, sport: Trophy };
const skies = [
  ["#17223e", "#714e82", "#ffe2a3"],
  ["#4d98ba", "#ffe5ad", "#fff5ce"],
  ["#238e9f", "#abe1cf", "#ffefac"],
  ["#81455f", "#ffb06b", "#ffe89d"],
] as const;

function figure(x: number, y: number, size: number, skin: string, hair: string, coat: string) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-12 2v23h24V2" fill={skin} />
    <circle r="24" fill={skin} />
    <path d="M-24 6Q-34-26-4-29Q18-35 26-12L23 9L17 1L15-9Q0 0-16-6L-19 6Z" fill={hair} />
    <path d="M-8 10Q0 16 8 10M-14 1q4-5 8 0M6 1q4-5 8 0" stroke="#492d32" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    <path d="M-47 100L-40 48Q-39 30-12 24Q0 38 12 24Q39 30 40 48L47 100Z" fill={coat} />
    <path d="M-20 29Q0 54 20 29M-26 56v42M26 56v42" stroke="#fff6ce" opacity=".42" strokeWidth="3" fill="none" />
  </g>;
}

function Setting({ hobby }: { hobby: Snapshot["hobby"] }) {
  switch (hobby) {
    case "music":
      return <>
        <path d="M0 8Q200 104 400 8" fill="none" stroke="#162a33" strokeWidth="3" />
        {Array.from({ length: 11 }, (_, i) => {
          const x = 20 + i * 36;
          return <circle key={i} cx={x} cy={61 - 0.0012 * (x - 200) ** 2} r="5" fill={i % 2 ? "#ffba82" : "#fff1a0"} />;
        })}
        <path d="M100 205L115 117L136 108" stroke="#181c28" strokeWidth="5" fill="none" />
        <ellipse cx="138" cy="106" rx="12" ry="7" fill="#243642" />
      </>;
    case "sport":
      return <>
        <path d="M0 145H400V206H0Z" fill="#3e9367" />
        <path d="M0 184H400M200 145V206M277 184a77 17 0 1 1-154 0a77 17 0 1 1 154 0" stroke="#deefd7" strokeWidth="2" fill="none" />
        <path d="M16 148V92H107V148M293 148V92H384V148" fill="none" stroke="#fff6de" strokeWidth="5" />
      </>;
    case "garden":
      return <>{[0, 30, 73, 98, 326, 362, 394].map((x, i) => <g key={x} transform={`translate(${x},${110 + i % 3 * 26})`}>
        <path d="M0 100V0M0 77Q-38 60-29 31Q-1 44 0 77M0 51Q34 39 27 14Q4 14 0 51" stroke="#256849" strokeWidth="5" fill="#5ba563" />
        <circle r="16" fill={i % 2 ? "#ff8263" : "#ffe893"} /><circle r="6" fill="#904d38" />
      </g>)}</>;
    case "cook":
      return <>
        <path d="M0 0H400V30H0ZM0 30H67V206H0ZM333 30H400V206H333Z" fill="#975b45" />
        <path d="M0 142H400V206H0Z" fill="#eba86f" />
        <path d="M316 148H382Q382 180 349 180T316 148" fill="#ffe4bc" />
        <path d="M340 138q-12-12 0-23t0-23M356 138q-12-12 0-23t0-23" fill="none" stroke="white" opacity=".75" strokeWidth="4" />
      </>;
    case "trip":
      return <>
        <path d="M0 193H400M0 201H400" stroke="#f5e6d4" strokeWidth="4" />
        <path d="M0 101H108Q134 101 143 129L162 184H0Z" fill="#f8e1bd" />
        <path d="M0 118H127L137 140H0Z" fill="#26596b" />
        <path d="M0 161H154" stroke="#da5548" strokeWidth="7" />
      </>;
    case "games":
      return <>
        <path d="M0 0H400V206H0Z" fill="#291557" opacity=".6" />
        <path d="M0 44H92L122 74H278L308 44H400M0 60H76L106 90H295L325 60H400" stroke="#8effef" strokeWidth="4" fill="none" />
        <path d="M0 111H76L107 143H292L325 111H400" stroke="#f587fb" strokeWidth="6" fill="none" />
      </>;
    case "photo":
      return <path d="M22 57V22H57M343 22H378V57M22 148V184H57M343 184H378V148" stroke="white" strokeWidth="4" fill="none" opacity=".84" />;
  }
}

export function MemoryArt({ photo: p }: { photo: Snapshot }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ref = useRef<SVGSVGElement>(null);
  const [error, setError] = useState(false);
  const scene = p.scene;
  let seed = 5381;
  for (const c of [p.city, p.author, p.story, p.year, p.age, p.generation, p.hobby, scene?.day, scene?.hour].join("|")) {
    seed = Math.imul(33, seed) ^ c.charCodeAt(0);
  }
  const random = rng(seed);
  const hour = scene?.hour ?? Math.floor(random() * 24);
  const night = hour < 5 || hour >= 19;
  const [top, bottom, sun] = skies[night ? 0 : hour < 10 ? 1 : hour < 16 ? 2 : 3];
  const Symbol = symbols[p.hobby];
  const town = Array.from(p.city).reduce((v, c) => Math.imul(31, v) + c.charCodeAt(0), 19);
  const skyline = rng(town);
  const coat = `hsl(${Math.floor(random() * 360)},55%,44%)`;
  const title = `${p.city} · ${p.year} · ${p.author}${scene?.companion ? " & " + scene.companion : ""}`;
  async function download() {
    if (!ref.current) return;
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(ref.current)], { type: "image/svg+xml" }));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 720;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const link = document.createElement("a");
      link.download = `ky-niem-${p.year}-${Math.abs(seed)}.png`;
      link.href = canvas.toDataURL();
      link.click();
      setError(false);
    } catch {
      setError(true);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return <div className="relative">
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" role="img" aria-label={title}
      width="400" height="240" viewBox="0 0 400 240" className="h-auto w-full">
      <defs>
        <linearGradient id={id} x2="0%" y2="100%">
          <stop stopColor={top} /><stop offset="85%" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#${id})`} />
      <circle cx={75 + random() * 245} cy={48 + random() * 40} r={night ? 19 : 31} fill={sun} />
      {Array.from({ length: night ? 25 : 5 }, (_, i) =>
        <ellipse key={i} cx={random() * 400} cy={random() * 94} rx={night ? 1 : 14 + random() * 27}
          ry={night ? 1 : random() * 5 + 1} fill="white" opacity=".56" />)}
      <path d={`M0 133Q90 ${skyline() * 90} 239 133T430 100V220H0Z`} fill="#32606b" opacity=".5" />
      {Array.from({ length: 17 }, (_, i) => {
        const y = 76 + skyline() * 78;
        return <g key={i} transform={`translate(${i * 25 - 5} ${y})`}>
          <rect width="27" height={180 - y} fill={i % 2 ? "#285060" : "#346472"} />
          <path d="M5 8h5m5 0h5M5 17h5m5 0h5M5 26h5m5 0h5" stroke={night ? "#ffcd79" : "#b6e0d4"} strokeWidth="4" opacity={0.35 + random() * 0.6} />
        </g>;
      })}
      <path d="M0 161Q195 180 400 149V240H0Z" fill="#187576" />
      <path d="M0 224Q155 162 400 201V240H0Z" fill="#132e40" />
      <Setting hobby={p.hobby} />
      {scene?.companion && figure(267, 149, 0.99, "#d79972", "#2e2735", "#d65e40")}
      {figure(scene?.companion ? 170 : 203, p.age < 13 ? 165 : 137, p.age < 13 ? 0.86 : 1.18,
        scene?.skin ?? "#edb484", scene?.hair ?? "#241f30", coat)}
      <circle cx="46" cy="171" r="25" fill="#fff3cc" />
      <Symbol x={32} y={157} size={28} color="#153d46" strokeWidth={1.8} />
      <rect y="206" width="400" height="34" fill="#142939" />
      <text x="15" y="228" fontFamily="sans-serif" fontWeight="bold" fontSize={title.length > 38 ? 12 : 14} fill="#fff2d1">{Array.from(title).slice(0, 44).join("")}</text>
    </svg>
    <button type="button" className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-black/50 text-white"
      aria-label={`Tải ảnh ${title}`} onClick={download}><Download size={18} /></button>
    {error && <p role="alert">Chưa thể tải ảnh. Hãy thử lại.</p>}
  </div>;
}
