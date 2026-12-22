import type { CameraView } from "@/components/Character3D";
import type { StageMeta } from "@/game/diorama/types";

/* ---------- Stage Director ---------- */
const CAMERA_VIEW: Record<StageMeta["camera"], CameraView> = {
  wide: "body", "two-shot": "three-quarter", close: "face", profile: "profile", orbit: "front",
};

const LIGHT_FILTER: Record<StageMeta["light"], string> = {
  dawn: "sepia(.18) brightness(1.08) hue-rotate(-8deg)",
  noon: "brightness(1.12) saturate(1.05)",
  golden: "sepia(.32) brightness(1.05) saturate(1.18)",
  neon: "saturate(1.3) contrast(1.08) hue-rotate(12deg)",
  midnight: "brightness(.78) saturate(.92) hue-rotate(8deg)",
};

const EXPR_POSE: Record<StageMeta["expression"], string> = {
  neutral: "idle", smile: "happy", shy: "shy", sad: "sad",
  angry: "angry", tired: "sad", inlove: "shy", surprised: "talk",
};

export function direct(stage: StageMeta) {
  return {
    scene: stage.scene, view: CAMERA_VIEW[stage.camera],
    // animation chính; khi đứng yên thì biểu cảm lái morph/tư thế
    pose: stage.animation === "idle" ? EXPR_POSE[stage.expression] : stage.animation,
    filter: LIGHT_FILTER[stage.light],
    label: `${stage.camera} · ${stage.light} · ${String(stage.hour).padStart(2, "0")}:00 · ${stage.expression}/${stage.animation}`, hour: stage.hour,
  };
}
