import { targets } from "@/game/apartment/layout";
import type { Person, Goal } from "@/game/apartment/dailyLife";
import type { useFurniture } from "./Furniture";

export function FloorPlan({
  people,
  selected,
  choose,
  furniture,
}: {
  people: Person[];
  selected: number;
  choose: (goal: Goal) => void;
  furniture: ReturnType<typeof useFurniture>;
}) {
  const { room, draft, pick } = furniture;
  return (
    <svg className="h-full w-full bg-[var(--studio)]" viewBox="-0.24 -0.24 10.48 7.88" aria-label="Sơ đồ căn hộ 2D">
      {room.parts.map(([x, y, z, w, h, d, color], i) => {
        const owner = room.owners[i] ?? -1;
        const target = targets[i];
        return (
          <rect
            key={i}
            x={x - w / 2}
            y={z - d / 2}
            width={w}
            height={d}
            rx={0.018}
            fill={draft && owner === furniture.selected ? "#ffad36" : color}
            onClick={(e) => {
              const matrix = e.currentTarget.getScreenCTM();
              if (!matrix) return;
              const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
              if (draft) {
                if (owner >= 0 || y + h <= 0.065) pick(owner, [p.x, p.y]);
              } else if (target) choose(target);
              else if (y + h <= 0.065) choose([p.x, p.y]);
            }}
          />
        );
      })}
      {people.map((person, i) => (
        <g key={i} pointerEvents="none">
          <polyline
            points={[person.at, ...person.path].map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke="#22465d"
            strokeWidth={0.04}
            strokeDasharray=".08 .06"
          />
          <circle
            cx={person.at[0]}
            cy={person.at[1]}
            r={0.215}
            fill={i === selected ? "#bc582d" : "#226c79"}
            stroke="white"
            strokeWidth={0.035}
          />
          <text x={person.at[0]} y={person.at[1] + 0.08} textAnchor="middle" fill="white" fontSize={0.24}>
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
