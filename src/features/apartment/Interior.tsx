import { useLayoutEffect, useRef } from "react";
import { Color, Matrix4, type InstancedMesh } from "three";

import type { Room } from "@/game/apartment/furniture";
import { targets, type Target } from "@/game/apartment/layout";
import type { Point } from "@/game/apartment/navigation";

export function Interior({
  choose,
  visit,
  onFloor,
  room,
  selected,
  pick,
}: {
  onFloor?: (point: Point) => void;
  visit?: (id: number) => void;
  choose?: (goal: Target | Point) => void;
  room: Pick<Room, "parts" | "owners">;
  selected?: number;
  pick?: (owner: number, point: Point) => void;
}) {
  const { parts: blocks, owners } = room;
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const matrix = new Matrix4();
    blocks.forEach(([x, y, z, w, h, d, color], i) => {
      matrix.makeScale(w, h, d).setPosition(x - 5, y + h / 2, z - 3.7);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new Color(owners[i] === selected ? "#ffad36" : color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [blocks, owners, selected]);
  return (
    <instancedMesh
      onClick={(event) => {
        if (event.delta > 5 || event.instanceId === undefined) return;
        event.stopPropagation();
        if (onFloor) {
          if (event.point.y <= 0.065) onFloor([event.point.x + 5, event.point.z + 3.7]);
          return;
        }
        if (visit) {
          const id = owners[event.instanceId] ?? -1;
          if (id >= 0) visit(id);
          return;
        }
        if (!choose) return;
        if (selected !== undefined) {
          const owner = owners[event.instanceId] ?? -1;
          if (owner >= 0 || event.point.y <= 0.065) pick?.(owner, [event.point.x + 5, event.point.z + 3.7]);
          return;
        }
        const target = targets[event.instanceId];
        if (target) choose(target);
        else if (event.point.y <= 0.065) choose([event.point.x + 5, event.point.z + 3.7]);
      }}
      ref={ref}
      args={[undefined, undefined, blocks.length]}
      castShadow
      receiveShadow
    >
      <boxGeometry />
      <meshStandardMaterial roughness={0.84} />
    </instancedMesh>
  );
}
