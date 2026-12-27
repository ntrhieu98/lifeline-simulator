import { Venue } from "./Venue";
import type { ResidentData } from "./residents";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import type { Block } from "@/game/apartment/layout";
import type { neighborhoodLayout } from "@/game/neighborhood";
import { Stage } from "./Scene";
import { Interior } from "./Interior";

type Layout = ReturnType<typeof neighborhoodLayout>;
const palette = [
  "#d48262",
  "#f2b865",
  "#efefdc",
  "#75aa6d",
  "#d86b46",
  "#6093aa",
  "#dfaa51",
  "#977f9e",
  "#abbec9",
];
function miniature(layout: Layout, night: boolean, selected?: number) {
  const parts: Block[] = [];
  const owners: number[] = [];
  let owner = -1;
  function add(...part: Block) {
    parts.push(part);
    owners.push(owner);
  }
  add(5, -0.26, 3.7, 10.8, 0.26, 8.1, "#47535e");
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 21; i++) add(i * 0.5, 0.001, 3.7 + sign * 1.3, 0.24, 0.01, 0.024, "#ffecb0");
    for (let i = 0; i < 15; i++) add(5 + sign * 1.75, 0.002, i * 0.5, 0.024, 0.01, 0.24, "#ffecb0");
  }
  layout.forEach(({ venue }, index) => {
    owner = venue;
    const x = 5 + ((index % 3) - 1) * 3.5;
    const z = 3.7 + (Math.floor(index / 3) - 1) * 2.6;
    const color = palette[venue] ?? "#bb9977";
    const white = "#fff4dc";
    const glass = night ? "#ffd87b" : "#446375";
    add(x, 0, z, 2.9, 0.1, 2, venue === selected ? "#ffb32c" : "#d1cab6");
    add(x, 0.1, z, 2.74, 0.04, 1.84, venue === 3 ? color : "#b7c68d");
    function tree(dx: number, dz: number) {
      add(x + dx, 0.14, z + dz, 0.09, 0.42, 0.09, "#824d38");
      add(x + dx, 0.48, z + dz, 0.39, 0.46, 0.39, "#34826b");
      add(x + dx, 0.94, z + dz, 0.25, 0.13, 0.25, "#74bc78");
    }
    tree(-1.12, 0.48);
    if (venue === 3) {
      for (const dx of [-0.92, -0.45, 0.51, 1]) tree(dx, -0.55);
      add(x, 0.14, z + 0.26, 1.1, 0.04, 0.71, "#50b6c9");
      add(x + 0.86, 0.14, z + 0.38, 0.25, 0.15, 0.62, "#a66540");
      return;
    }
    const floors = [1, 2, 3, 0, 1, 5, 1, 2, 1][venue] ?? 1;
    const roof = 0.14 + floors * 0.46;
    add(x, 0.14, z - 0.12, 1.76, roof - 0.14, 1.06, color);
    add(x, roof, z - 0.12, 1.91, 0.09, 1.19, white);
    for (let i = 0; i < floors; i++) {
      for (let j = -2; j <= 2; j++) add(x + j * 0.33, 0.23 + i * 0.46, z + 0.42, 0.22, 0.25, 0.04, glass);
      for (const side of [-1, 1]) add(x + side * 0.88, 0.23 + i * 0.46, z - 0.12, 0.02, 0.25, 0.76, glass);
    }
    add(x, 0.14, z + 0.46, 0.29, 0.39, 0.08, "#3a4144");
    if (venue === 4 || venue === 6) {
      for (let i = -4; i <= 4; i++) add(x + i * 0.2, 0.54, z + 0.58, 0.2, 0.09, 0.39, i % 2 ? white : color);
    } else if (venue === 2) {
      add(x, roof + 0.09, z, 0.54, 0.15, 0.15, "#e14246");
      add(x, roof + 0.09, z, 0.15, 0.15, 0.54, "#e14246");
    } else if (venue === 8) {
      add(x + 0.56, roof, z - 0.2, 0.25, 0.72, 0.25, white);
      add(x + 0.56, roof + 0.72, z - 0.2, 0.54, 0.25, 0.54, glass);
    } else if (venue === 0) {
      for (let i = 0; i < 4; i++) add(x, roof + 0.09 + i * 0.1, z - 0.12, 1.9, 0.1, 1.14 - i * 0.26, "#ab5040");
    } else if (venue === 7) {
      for (const dx of [-0.78, -0.44, 0.44, 0.78]) add(x + dx, 0.14, z + 0.53, 0.11, 0.92, 0.12, white);
    }
    if (venue === selected) {
      add(x, roof + 0.1, z - 0.36, 0.04, 0.78, 0.04, white);
      add(x + 0.24, roof + 0.64, z - 0.36, 0.46, 0.24, 0.05, "#ffac26");
    }
  });
  return { parts, owners };
}

function Street({ weather, paused }: { weather: string; paused: boolean }) {
  const traffic = useRef<Group>(null);
  const sky = useRef<Group>(null);
  const snow = weather === "snow";
  const wet = snow || weather === "rain";
  const drops = useMemo(() => {
    const points = [];
    for (let i = 0; i < 250; i++)
      points.push(((i * 71) % 251) / 22 - 5.6, ((i * 113) % 251) / 32, ((i * 37) % 251) / 29 - 4.3);
    return new Float32Array(points);
  }, []);
  useFrame(({ invalidate }, delta) => {
    if (paused) return;
    if (traffic.current) traffic.current.position.x = ((traffic.current.position.x + 5 + delta * 1.3) % 10) - 5;
    if (sky.current) sky.current.position.y = -((-sky.current.position.y + delta * (snow ? 0.55 : 3)) % 4);
    invalidate();
  });
  return (
    <>
      <group ref={traffic}>
        {[-1, 1].map((sign) => (
          <group key={sign} position={[0, 0.1, 1.3 * sign]}>
            <mesh>
              <boxGeometry args={[0.48, 0.16, 0.23]} />
              <meshStandardMaterial color={sign === 1 ? "#ed7855" : "#faf5be"} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <boxGeometry args={[0.28, 0.1, 0.21]} />
              <meshStandardMaterial color="#517b90" />
            </mesh>
          </group>
        ))}
      </group>
      {wet && (
        <group ref={sky}>
          <points>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[drops, 3]} />
            </bufferGeometry>
            <pointsMaterial size={snow ? 3 : 1.6} sizeAttenuation={false} color={snow ? "white" : "#90daff"} />
          </points>
        </group>
      )}
    </>
  );
}

export default function DistrictScene({
  layout,
  night,
  view,
  weather,
  paused,
  selected,
  select,
  venueId,
  residents,
  report,
}: {
  venueId?: string;
  residents: ResidentData[];
  report: (message: string) => void;
  layout: Layout;
  night: boolean;
  view: number;
  weather: string;
  paused: boolean;
  selected?: number;
  select: (id: number) => void;
}) {
  const room = useMemo(() => miniature(layout, night, selected), [layout, night, selected]);
  return (
    <Stage night={night} view={venueId ? view + 1 : view}>
      {venueId ? (
        <Venue id={venueId} {...{ residents, paused, report }} />
      ) : (
        <>
          <Interior room={room} visit={select} />
          <Street {...{ weather, paused }} />
        </>
      )}
    </Stage>
  );
}
