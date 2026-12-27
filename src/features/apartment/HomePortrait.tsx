import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import { MathUtils } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { buildRoom } from "@/game/apartment/furniture";
import { savedItems } from "@/game/apartment/linked";
import type { Game } from "@/game/types";
import { modelUrl } from "./CharacterModel";
import { Interior } from "./Interior";
import { Resident } from "./Resident";
import { Stage } from "./Scene";

const FOV = 32;
const DISTANCE = 3.7;
// The apartment always keeps this spot free: validateRoom() routes from it.
const SPOT = [4.4 - 5, 0, 2.6 - 3.7] as const;

/** Eye level, with the person right of centre so the name fits on the left. */
function PortraitCamera() {
  const { width, height } = useThree((state) => state.size);
  const halfWidth = Math.tan(MathUtils.degToRad(FOV / 2)) * DISTANCE * (width / height);
  return (
    <PerspectiveCamera
      makeDefault
      fov={FOV}
      // Starts past the bathroom wall, which stands between the camera and the person.
      near={DISTANCE - 1.35}
      far={40}
      position={[SPOT[0] - halfWidth * 0.5, 0.9, SPOT[2] + DISTANCE]}
    />
  );
}

/** Throws or suspends while the model is unavailable, so the caller can keep showing 2D art. */
export default function HomePortrait({
  game,
  night,
  still,
  fallback,
}: {
  game: Game;
  night: boolean;
  still: boolean;
  fallback: ReactNode;
}) {
  const url = modelUrl(game.female);
  if (!url) throw new Error("The character models are not installed.");
  useLoader(GLTFLoader, url);
  const room = useMemo(() => buildRoom(savedItems(game)), [game]);
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver(([entry]) => setSeen(entry?.isIntersecting ?? true));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  const data = {
    name: game.name,
    female: game.female,
    motion: game.stats.happy <= 32 ? "sad" : "idle_look_around",
    look: game.appearance,
  };
  return (
    <div ref={box} className="journal-stage" role="img" aria-label={`${game.name}, ${game.age} tuổi, trong nhà`}>
      <Stage night={night} fallback={fallback} camera={<PortraitCamera />}>
        <Interior room={room} />
        <mesh position={[0, 2.6, -1]}>
          <boxGeometry args={[10.1, 0.14, 5.6]} />
          <meshStandardMaterial color="#efe3d0" />
        </mesh>
        {/* The sun comes through the window behind the person, so light the face from the room. */}
        <directionalLight position={[-3, 2.6, 5]} intensity={night ? 0.9 : 1.5} color={night ? "#ffc98f" : "#ffe6c7"} />
        <group position={SPOT}>
          <Resident data={data} offset={0} paused={still || !seen} />
        </group>
      </Stage>
    </div>
  );
}
