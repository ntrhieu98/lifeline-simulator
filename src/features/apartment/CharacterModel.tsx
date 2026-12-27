import { useEffect, useLayoutEffect, useMemo, type RefObject } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import { AnimationMixer, MathUtils, Mesh, MeshStandardMaterial, type AnimationAction } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { Appearance } from "@/game/appearance";
import { hairModel, heightScale, shapeWeights } from "./characterLook";

export type Drive = (motion: string, time: number, step: number, paused: boolean) => void;

// A relative path, because Vite's glob finds nothing through the "@" alias here.
const files = import.meta.glob<string>("../../assets/models/*.glb", { query: "?url", import: "default", eager: true });

/** The models are not in git, so a build without them has no URL here. */
export function modelUrl(female: boolean) {
  const name = female ? "/an.glb" : "/minh.glb";
  return Object.entries(files).find(([path]) => path.endsWith(name))?.[1];
}

const FADE = 0.3;
const MOODS: Record<string, [expression: string, weight: number]> = {
  happy: ["smile", 1],
  dance: ["smile", 0.8],
  photo: ["smile", 0.8],
  wave: ["smile", 0.6],
  shy: ["smile", 0.35],
  sad: ["sad", 1],
  angry: ["angry", 1],
};
const EXPRESSIONS = ["blink", "mouthOpen", "smile", "sad", "angry"];

function expressionWeight(name: string, motion: string, time: number) {
  if (name === "blink") return motion === "rest" || time % 3.65 < 0.13 ? 1 : 0;
  if (name === "mouthOpen") return motion === "talk" ? 0.3 + 0.3 * Math.sin(time * 13) * Math.sin(time * 3.1) : 0;
  const mood = MOODS[motion];
  return mood?.[0] === name ? mood[1] : 0;
}

export function CharacterModel({
  url,
  look,
  offset,
  drive,
}: {
  url: string;
  look: Appearance;
  offset: number;
  drive: RefObject<Drive | null>;
}) {
  const gltf = useLoader(GLTFLoader, url);
  const invalidate = useThree((state) => state.invalidate);
  const body = useMemo(() => {
    const scene = clone(gltf.scene);
    const materials = new Map<string, MeshStandardMaterial>();
    const meshes: Mesh[] = [];
    scene.traverse((node) => {
      if (!(node instanceof Mesh) || !(node.material instanceof MeshStandardMaterial)) return;
      const { name } = node.material;
      const material = materials.get(name) ?? node.material.clone();
      materials.set(name, material);
      node.material = material;
      node.castShadow = true;
      node.receiveShadow = true;
      // Skinned bounds stay at the rest pose, which is wrong when lying down.
      node.frustumCulled = false;
      meshes.push(node);
    });
    return { scene, materials, meshes };
  }, [gltf]);

  useEffect(() => () => body.materials.forEach((material) => material.dispose()), [body]);

  useLayoutEffect(() => {
    body.materials.get("Skin")?.color.set(look.skin);
    body.materials.get("Hair")?.color.set(look.hair);
    body.materials.get("Shirt")?.color.set(look.outfitColor ?? "#307d81");
    const hair = hairModel(look);
    const weights = shapeWeights(look);
    for (const mesh of body.meshes) {
      if (mesh.name === "HairBun") mesh.visible = hair === "bun";
      if (mesh.name === "HairShort") mesh.visible = hair === "short";
      const { morphTargetDictionary, morphTargetInfluences } = mesh;
      if (!morphTargetDictionary || !morphTargetInfluences) continue;
      for (const [key, weight] of Object.entries(weights)) {
        const index = morphTargetDictionary[key];
        if (index !== undefined) morphTargetInfluences[index] = weight;
      }
    }
    body.scene.scale.setScalar(heightScale(look));
    invalidate();
  }, [body, look, invalidate]);

  useLayoutEffect(() => {
    const mixer = new AnimationMixer(body.scene);
    const actions = new Map(gltf.animations.map((clip) => [clip.name, mixer.clipAction(clip)]));
    let current: AnimationAction | undefined;
    const run: Drive = (motion, time, step, paused) => {
      const next = actions.get(motion) ?? actions.get("idle");
      if (next && next !== current) {
        const instant = paused || !current;
        if (instant) mixer.stopAllAction();
        next.reset().play();
        next.time = (offset * 0.7) % next.getClip().duration;
        // Feet cover less ground on a shorter body, so step faster to avoid sliding.
        next.timeScale = motion === "walk" ? 1 / body.scene.scale.x : 1;
        if (!instant) {
          next.fadeIn(FADE);
          current?.fadeOut(FADE);
        }
        current = next;
      }
      mixer.update(paused ? 0 : step);
      for (const { morphTargetDictionary, morphTargetInfluences } of body.meshes) {
        if (!morphTargetDictionary || !morphTargetInfluences) continue;
        for (const name of EXPRESSIONS) {
          const index = morphTargetDictionary[name];
          if (index === undefined) continue;
          const goal = expressionWeight(name, motion, time);
          morphTargetInfluences[index] = MathUtils.damp(morphTargetInfluences[index] ?? 0, goal, 30, paused ? 1 : step);
        }
      }
    };
    drive.current = run;
    invalidate();
    return () => {
      if (drive.current === run) drive.current = null;
      mixer.stopAllAction();
      mixer.uncacheRoot(body.scene);
    };
  }, [body, gltf, offset, drive, invalidate]);

  return <primitive object={body.scene} />;
}
