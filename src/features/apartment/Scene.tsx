import { useLayoutEffect, useState, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { WebGLRenderer } from "three";
import { Boundary } from "@/components/Boundary";
import { Resident } from "./Resident";
import type { Target } from "@/game/apartment/layout";
import type { Person, Speed } from "@/game/apartment/dailyLife";
import type { ResidentData } from "./residents";
import { type Point } from "@/game/apartment/navigation";
import type { useFurniture } from "./Furniture";
import { Interior } from "./Interior";

const unsupported = <p className="p-6">Không thể mở cảnh 3D. Bạn có thể quay lại chơi ở chế độ 2D.</p>;

function hasGraphicsSupport() {
  if (navigator.gpu) return true;
  const context = document.createElement("canvas").getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(context);
}

async function renderer({ canvas }: { canvas: unknown }) {
  if (!(canvas instanceof HTMLCanvasElement)) throw new Error("Expected an HTML canvas");
  if (navigator.gpu) {
    try {
      const adapter = await navigator.gpu.requestAdapter();
      if (adapter) {
        const { WebGPURenderer } = await import("three/webgpu");
        const gpu = new WebGPURenderer({ canvas, antialias: true });
        await gpu.init();
        return gpu;
      }
    } catch {
      // A browser may expose WebGPU but deny adapter access.
    }
  }
  return new WebGLRenderer({ canvas, antialias: true });
}

function Controls({ view, close }: { view: number; close: boolean }) {
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const size = useThree((state) => state.size);
  const zoom = close
    ? Math.min(size.width / 2.3, size.height / 2.35)
    : Math.min(size.width / 13.8, size.height / 12.6);
  useLayoutEffect(() => {
    if (close) camera.position.set(0, 1.38, 5);
    else camera.position.set(6, 10, 12);
    camera.zoom = zoom;
    camera.lookAt(0, close ? 1 : 0, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, zoom, view, invalidate, close]);
  return (
    <OrbitControls
      key={view}
      target={[0, close ? 1 : 0, 0]}
      minZoom={zoom * 0.7}
      maxZoom={zoom * 4}
      maxPolarAngle={1.42}
      enableDamping
    />
  );
}

export default function Scene({
  people,
  residents,
  close,
  editing,
  selected,
  night,
  paused,
  speed,
  view,
  choose,
  furniture,
}: {
  people: Person[];
  residents: ResidentData[];
  close: boolean;
  editing: boolean;
  selected: number;
  night: boolean;
  paused: boolean;
  speed: Speed;
  view: number;
  choose: (goal: Target | Point) => void;
  furniture: ReturnType<typeof useFurniture>;
}) {
  return (
    <Stage night={night} close={close} view={view}>
      {!close && (
        <Interior
          choose={choose}
          room={furniture.room}
          selected={editing ? furniture.selected : undefined}
          pick={furniture.pick}
        />
      )}
      {/* The sun is behind the person in this view. */}
      {close && <directionalLight position={[-3, 3, 6]} intensity={1.2} color="#ffe6c7" />}
      {close && (
        <mesh position={[0, -0.04, 0]} receiveShadow>
          <cylinderGeometry args={[0.74, 0.77, 0.08, 48]} />
          <meshStandardMaterial color="#b8ab9a" />
        </mesh>
      )}
      {residents.map((data, i) =>
        close && i !== selected ? null : (
          <Resident
            key={i}
            data={data}
            offset={i * 1.3}
            paused={paused || editing}
            speed={close ? 1 : speed}
            walker={close ? undefined : people[i]}
          />
        ),
      )}
    </Stage>
  );
}

export function Stage({
  children,
  night,
  close = false,
  view = 0,
  camera,
  fallback = unsupported,
}: {
  children: ReactNode;
  night: boolean;
  close?: boolean;
  view?: number;
  /** Replaces the orbit camera. */
  camera?: ReactNode;
  fallback?: ReactNode;
}) {
  const [compact, setCompact] = useState(() => matchMedia("(max-width: 639px)").matches);
  useLayoutEffect(() => {
    const query = matchMedia("(max-width: 639px)");
    const resize = () => setCompact(query.matches);
    query.addEventListener("change", resize);
    return () => query.removeEventListener("change", resize);
  }, []);
  const [failed, setFailed] = useState(() => !hasGraphicsSupport());
  return (
    <Boundary fallback={fallback}>
      {failed ? (
        fallback
      ) : (
        <Canvas
          orthographic
          camera={{ position: [6, 10, 12], near: 0.1, far: 100 }}
          gl={async (props) => {
            try {
              return await renderer(props);
            } catch (error) {
              setFailed(true);
              throw error;
            }
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", () => setFailed(true), { once: true });
          }}
          shadows
          flat
          dpr={compact ? 1 : [1, 1.5]}
          frameloop="demand"
          fallback={fallback}
        >
          <color attach="background" args={[night ? "#1a2028" : "#d9d2c8"]} />
          <hemisphereLight
            intensity={night ? 0.65 : 1.8}
            color={night ? "#9dbdff" : "#fffaf2"}
            groundColor="#d5bda2"
          />
          <directionalLight
            castShadow
            position={[-4, 9, -5]}
            intensity={night ? 0.35 : 2}
            color={night ? "#ffffff" : "#ffeed6"}
            shadow-mapSize={compact ? [512, 512] : [1024, 1024]}
            shadow-normalBias={0.025}
            shadow-camera-left={-8}
            shadow-camera-right={8}
            shadow-camera-top={8}
            shadow-camera-bottom={-8}
          />
          {night && (
            <>
              <pointLight position={[-3, 2, 1]} intensity={13} color="#ffb562" />
              <pointLight position={[3, 2, -2]} intensity={10} color="#ffc480" />
              <pointLight position={[2, 2, 2]} intensity={8} color="#ffc480" />
            </>
          )}

          {children}
          {camera ?? <Controls key={String(close)} view={view} close={close} />}
        </Canvas>
      )}
    </Boundary>
  );
}
