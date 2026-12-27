import { Boundary } from "@/components/Boundary";
import type { ResidentData } from "./residents";
import { Suspense, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils, Vector3, type Group, type InstancedMesh } from "three";
import { type Walker } from "@/game/apartment/navigation";
import { stations } from "@/game/apartment/layout";
import { bodyOf, faceOf, type Appearance } from "@/game/appearance";
import { CharacterModel, modelUrl, type Drive } from "./CharacterModel";
import { hairModel } from "./characterLook";
import { makeRig, motions } from "./rig";

/** Stands in while the model loads, and when it is missing or broken. */
function Primitive({ look, drive }: { look: Appearance; drive: RefObject<Drive | null> }) {
  const rig = useMemo(() => makeRig(look), [look]);
  const ref = useRef<InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    rig.parts.forEach(({ color }, i) => mesh.setColorAt(i, color));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    const run: Drive = (motion, time, step, paused) => {
      rig.pose(motion, time, paused ? 1 : step);
      rig.parts.forEach(({ node }, i) => mesh.setMatrixAt(i, node.matrixWorld));
      mesh.instanceMatrix.needsUpdate = true;
    };
    drive.current = run;
    invalidate();
    return () => {
      if (drive.current === run) drive.current = null;
    };
  }, [rig, drive, invalidate]);
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, rig.parts.length]}
      scale={rig.scale}
      frustumCulled={false}
      castShadow
      receiveShadow
    >
      <sphereGeometry args={[1, 16, 12]} />
      <meshStandardMaterial roughness={0.78} />
    </instancedMesh>
  );
}

export function Resident({
  data,
  paused,
  offset,
  speed = 1,
  walker,
}: {
  data: ResidentData;
  paused: boolean;
  speed?: number;
  offset: number;
  walker?: Walker;
}) {
  const group = useRef<Group>(null);
  const drive = useRef<Drive>(null);
  const time = useRef(offset + 1);
  // How far the seat or bed is from the spot where the walk ended.
  const shift = useRef(new Vector3());
  const url = modelUrl(data.female);
  useFrame(({ invalidate }, delta) => {
    const step = Math.min(delta, 0.05) * speed;
    if (!paused) time.current += step;
    let motion = data.motion;
    const model = group.current;
    if (model && walker) {
      const target = walker.target;
      motion = walker.path.length ? "walk" : target ? stations[target][4] : data.motion;
      const [atX, atZ] = walker.at;
      let [x, z] = walker.at;
      let y = 0;
      if (motion === "toilet") {
        motion = "sit";
        x = 3.8;
        z = 5.63;
        y = 0.475;
      } else if (motion === "sit") {
        x = 0.82;
        y = 0.53;
      }
      if (motion === "type") {
        z = 5.1;
        y = 0.5;
      }
      if (motion === "rest") {
        z = target === "bed" ? 1.32 : 5.16;
        y = 0.81;
      }
      const ease = paused ? 1 : 1 - Math.exp(-10 * step);
      const { current: moved } = shift;
      moved.x += (x - atX - moved.x) * ease;
      moved.y += (y - moved.y) * ease;
      moved.z += (z - atZ - moved.z) * ease;
      model.position.set(atX + moved.x - 5, moved.y, atZ + moved.z - 3.7);
      const turn = walker.yaw - model.rotation.y;
      model.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (paused ? 1 : 1 - Math.exp(-18 * step));
      model.rotation.x = MathUtils.damp(
        model.rotation.x,
        motion === "rest" ? -Math.PI / 2 : 0,
        14,
        paused ? 1 : step,
      );
      if (motion === "rest") model.rotation.y = 0;
    } else if (model) {
      model.position.set(0, 0, 0);
      model.rotation.set(0, 0, 0);
    }
    drive.current?.(motion, time.current, step, paused);
    if (!paused) invalidate();
  });
  const primitive = <Primitive look={data.look} drive={drive} />;
  return (
    <group ref={group}>
      {url ? (
        <Boundary key={url} fallback={primitive}>
          <Suspense fallback={primitive}>
            <CharacterModel url={url} look={data.look} offset={offset} drive={drive} />
          </Suspense>
        </Boundary>
      ) : (
        primitive
      )}
    </group>
  );
}

export function Editor({ data, change }: { data: ResidentData; change: (data: ResidentData) => void }) {
  const { look } = data;
  const face = faceOf(look);
  const body = bodyOf(look);
  const updateLook = (patch: Partial<Appearance>) => change({ ...data, look: { ...look, ...patch } });
  const colors = [
    ["skin", "Da"],
    ["hair", "Tóc"],
    ["outfitColor", "Áo"],
  ] as const;
  const sliders = [
    ["Chiều cao", body.height, (height: number) => updateLook({ body: { ...body, height } })],
    ["Vai", body.shoulders, (shoulders: number) => updateLook({ body: { ...body, shoulders } })],
    ["Bề ngang mặt", face.faceWidth, (faceWidth: number) => updateLook({ face: { ...face, faceWidth } })],
    ["Cỡ mắt", face.eyeSize, (eyeSize: number) => updateLook({ face: { ...face, eyeSize } })],
  ] as const;
  return (
    <aside className="grid grid-cols-1 shrink-0 max-h-[36dvh] gap-4 overflow-y-auto bg-[var(--surface)] p-4 text-sm sm:max-h-none sm:w-64 sm:content-start">
      <label className="grid gap-2">
        Động tác
        <select
          className="w-full min-w-0 rounded-lg bg-[var(--surface2)] p-3"
          value={data.motion}
          onChange={(e) => change({ ...data, motion: e.target.value })}
        >
          {motions.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div className="flex justify-between gap-2">
        {colors.map(([key, label]) => (
          <label key={key} className="grid gap-1">
            {label}
            <input
              type="color"
              className="h-9 w-14 cursor-pointer"
              value={look[key]}
              onChange={(e) => updateLook({ [key]: e.target.value })}
            />
          </label>
        ))}
      </div>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={hairModel(look) === "bun"}
          onChange={(e) => updateLook({ hairStyle: e.target.checked ? "bun" : "short" })}
        />
        Tóc búi
      </label>
      {sliders.map(([label, value, set]) => (
        <label className="grid gap-1" key={label}>
          {label}
          <input
            type="range"
            className="accent-[var(--teal)]"
            min={-100}
            max={100}
            step={5}
            value={value}
            onChange={(e) => set(e.target.valueAsNumber)}
          />
        </label>
      ))}
      <p className="text-xs text-[var(--dim)]">Thay đổi chỉ áp dụng trong lần xem thử này.</p>
    </aside>
  );
}
