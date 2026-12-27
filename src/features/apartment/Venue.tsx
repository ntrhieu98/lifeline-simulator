import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import type { Block } from "@/game/apartment/layout";
import { advance, direct, obstaclesFor, type Walker } from "@/game/apartment/navigation";
import { Interior } from "./Interior";
import { Resident } from "./Resident";
import type { ResidentData } from "./residents";

function furnish(id: string) {
  const parts: Block[] = [];
  function box(...block: Block) {
    parts.push(block);
  }
  const wood = "#ad7146";
  const cream = "#fff0cf";
  const teal = "#34716e";
  const park = id === "cong-vien";
  box(5, -0.18, 3.7, 10, 0.18, 7.4, park ? "#82b164" : "#d8b88a");
  if (park) {
    box(5, 0.001, 4.8, 10, 0.02, 2, "#e5d3ae");
    box(5, 0.01, 1.4, 5, 0.04, 2.5, "#539bb3");
    for (const x of [1, 2, 8, 9]) {
      box(x, 0, 1, 0.28, 1.8, 0.28, wood);
      box(x, 1.35, 1, 1.35, 1.35, 1.35, teal);
      box(x, 2.7, 1, 1, 0.52, 1, "#68a952");
    }
  } else {
    box(5, 0, 0, 10, 3, 0.16, cream);
    box(0.05, 0, 3.7, 0.1, 1.5, 7.4, teal);
    for (const x of [1.5, 5, 8.5]) {
      box(x, 0.8, 0.12, 2.5, 1.84, 0.12, id === "truong" ? teal : "#83b1cb");
      box(x, 0.72, 0.2, 2.7, 0.08, 0.3, wood);
    }
  }
  for (const x of [2, 8]) {
    if (id === "thu-vien" || id === "cho") {
      box(x, 0, 1, 2.6, 2.2, 0.4, wood);
      for (let row = 0; row < 4; row++) {
        for (let i = 0; i < 10; i++) {
          const color = ["#b95537", "#ffcc53", teal, cream][(row + i) % 4] ?? cream;
          box(x - 1.08 + i * 0.24, 0.12 + row * 0.52, 1.3, 0.2, id === "cho" ? 0.21 : 0.37, 0.25, color);
        }
        box(x, 0.04 + row * 0.52, 1.25, 2.55, 0.08, 0.5, wood);
      }
    } else if (id === "benh-vien") {
      box(x, 0, 2, 1.35, 0.55, 2.5, teal);
      box(x, 0.55, 2, 1.35, 0.14, 2.5, "#f8fbff");
      box(x, 0.69, 1.2, 1, 0.18, 0.5, "#91d8db");
    } else if (id === "cafe2" || id === "truong" || id === "van-phong") {
      for (const z of [2, 5]) {
        box(x, 0, z, 0.27, 0.75, 0.27, wood);
        box(x, 0.75, z, 1.8, 0.1, 0.85, wood);
        box(x, 0, z + 0.88, 0.62, 0.48, 0.62, teal);
        box(x, 0.48, z + 1.14, 0.62, 0.58, 0.1, teal);
        if (id === "van-phong") box(x, 0.85, z, 1, 0.61, 0.08, "#25415a");
        if (id === "cafe2") box(x, 0.85, z, 0.15, 0.2, 0.15, cream);
      }
    } else {
      box(x, 0, 3, 2.7, 0.47, 0.84, wood);
      box(x, 0.47, 2.65, 2.7, 0.56, 0.16, teal);
      if (id === "nha-cha-me") box(x, 0.47, 3, 2.7, 0.18, 0.84, "#de845b");
    }
  }
  if (id === "benh-vien") {
    box(5, 1.5, 0.28, 1, 0.28, 0.1, "#cd4949");
    box(5, 1.14, 0.29, 0.28, 1, 0.1, "#cd4949");
  }
  if (id === "san-bay") {
    box(5, 1, 0.29, 4, 1.5, 0.15, "#193442");
    for (let i = 0; i < 5; i++) box(5, 1.18 + i * 0.25, 0.39, 3.6, 0.06, 0.06, "#f7bc48");
  }
  return { parts, owners: parts.map(() => -1) };
}

export function Venue({
  id,
  residents,
  paused,
  report,
}: {
  id: string;
  residents: ResidentData[];
  paused: boolean;
  report: (message: string) => void;
}) {
  const room = useMemo(() => furnish(id), [id]);
  const people = useMemo<Walker[]>(
    () => [
      { at: [5, 5.5], path: [], yaw: Math.PI, floor: { obstacles: obstaclesFor(room.parts), access: {} } },
      { at: [5.6, 3.5], path: [], yaw: 0 },
    ],
    [room],
  );
  useFrame((_, delta) => {
    const actor = people[0];
    if (actor && !paused) advance(actor, Math.min(delta, 0.08));
  });
  return (
    <>
      <Interior room={room} onFloor={(point) => report(direct(people, 0, point))} />
      {residents.map((data, i) => (
        <Resident
          key={i}
          data={{ ...data, motion: "idle_look_around" }}
          paused={paused}
          walker={people[i]}
          offset={i}
        />
      ))}
    </>
  );
}
