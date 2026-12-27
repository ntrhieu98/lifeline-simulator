import { Bone, Color, Object3D, MathUtils } from "three";
import { ANIMATIONS, bodyOf, faceOf, type Appearance } from "@/game/appearance";
import { hairModel, heightScale, share } from "./characterLook";

export const motions = ANIMATIONS.filter(({ id }) =>
  [
    "idle",
    "idle_look_around",
    "walk",
    "talk",
    "listen",
    "wave",
    "workout",
    "dance",
    "shy",
    "happy",
    "sad",
    "angry",
    "photo",
    "a-pose",
  ].includes(id),
);

export function makeRig(look: Appearance) {
  const parts: { node: Object3D; color: Color }[] = [];
  const face = faceOf(look);
  const body = bodyOf(look);
  const { skin, hair } = look;
  const shirt = look.outfitColor ?? "#307d81";
  const pants = "#2a394e";
  const white = "#fff6dd";
  const dark = "#2a1b20";
  function joint(parent: Bone, name: string, x: number, y: number, z = 0) {
    const bone = new Bone();
    bone.name = name;
    bone.position.set(x, y, z);
    parent.add(bone);
    return bone;
  }
  function piece(
    parent: Bone,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    angle = 0,
  ) {
    const node = new Object3D();
    node.position.set(x, y, z);
    node.scale.set(w, h, d);
    node.rotation.z = angle;
    parent.add(node);
    parts.push({ node, color: new Color(color) });
    return node;
  }
  const root = new Bone();
  root.name = "Hips";
  const spine = joint(root, "Spine", 0, 0.04);
  const head = joint(spine, "Head", 0, 0.635);
  head.scale.x = 1 + share(face.faceWidth) * 0.17;
  const shoulder = 0.205 + share(body.shoulders) * 0.03;
  piece(root, pants, 0, 0, 0, 0.189, 0.133, 0.135);
  piece(spine, shirt, 0, 0.146, 0, 0.181, 0.243, 0.133);
  piece(spine, shirt, 0, 0.312, 0, shoulder + 0.012, 0.161, 0.142);
  piece(spine, skin, 0, 0.472, 0, 0.068, 0.122, 0.068);
  piece(spine, white, 0, 0.436, 0, 0.103, 0.022, 0.085);
  piece(head, skin, 0, 0, 0, 0.138, 0.172, 0.138);
  piece(head, skin, 0, -0.039, 0.135, 0.016, 0.021, 0.018);
  const mouth = piece(head, "#a14643", 0, -0.083, 0.119, 0.032, 0.007, 0.009);
  piece(head, hair, 0, 0.074, -0.023, 0.152, 0.13, 0.157);
  piece(head, hair, -0.051, 0.111, 0.085, 0.113, 0.051, 0.063, 0.36);
  const bun = hairModel(look) === "bun";
  if (bun) piece(head, hair, 0, 0.188, -0.093, 0.092, 0.09, 0.092);
  const sides = [-1, 1].map((side) => {
    const x = side * 0.055;
    piece(head, skin, side * 0.137, -0.016, 0, 0.025, 0.041, 0.023);
    piece(head, hair, side * 0.129, 0.049, -0.026, 0.024, 0.093, 0.078);
    piece(head, hair, x, 0.027, 0.129, 0.033, 0.007, 0.008, -side * 0.09);
    const eye = joint(head, side === 1 ? "EyeL" : "EyeR", x, -0.012, 0.126);
    piece(eye, white, 0, 0, 0, 0.024, 0.016, 0.009);
    piece(eye, dark, 0, 0, 0.005, 0.013, 0.016, 0.009);
    piece(eye, white, 0.004, 0.006, 0.013, 0.004, 0.004, 0.002);
    const suffix = side === 1 ? "L" : "R";
    const arm = joint(spine, "UpperArm" + suffix, side * shoulder, 0.345);
    const elbow = joint(arm, "Forearm" + suffix, 0, -0.29);
    const wrist = joint(elbow, "Hand" + suffix, 0, -0.245);
    piece(arm, shirt, 0, -0.091, 0, 0.078, 0.178, 0.086);
    piece(arm, skin, 0, -0.239, 0, 0.052, 0.102, 0.057);
    piece(elbow, skin, 0, -0.114, 0, 0.049, 0.148, 0.051);
    piece(wrist, skin, 0, -0.051, 0, 0.041, 0.084, 0.053);
    piece(wrist, skin, -side * 0.029, -0.034, 0.033, 0.019, 0.044, 0.022);
    const hip = joint(root, "Thigh" + suffix, side * 0.096, 0);
    const knee = joint(hip, "Shin" + suffix, 0, -0.435);
    const ankle = joint(knee, "Foot" + suffix, 0, -0.426);
    piece(hip, pants, 0, -0.19, 0, 0.095, 0.302, 0.111);
    piece(knee, pants, 0, -0.183, 0, 0.075, 0.256, 0.084);
    piece(ankle, white, 0, -0.012, 0.05, 0.078, 0.063, 0.152);
    piece(ankle, pants, 0, 0.017, 0.023, 0.073, 0.058, 0.096);
    return { side, arm, elbow, wrist, hip, knee, ankle, eye };
  });
  function pose(id: string, t: number, dt: number) {
    const sin = Math.sin;
    const damp = (a: number, b: number) => MathUtils.damp(a, b, 9, dt);
    const walk = id === "walk";
    const seated = id === "sit" || id === "type";
    const resting = id === "rest";
    const dancing = id === "dance";
    const squat = id === "workout" ? 0.47 * (1 - Math.cos(t * 3)) : 0;
    const joy = id === "happy";
    const beat = sin(t * 5);
    const stride = sin(t * 6);
    root.position.y = damp(
      root.position.y,
      seated
        ? 0.116
        : resting
          ? 0
          : 0.936 -
            0.861 * (1 - Math.cos(squat)) +
            (joy ? 0.12 * Math.abs(beat) : 0) -
            (walk ? 0.036 * stride * stride : 0),
    );
    spine.rotation.x = damp(spine.rotation.x, squat * 0.48 + (id === "sad" ? 0.25 : id === "listen" ? 0.12 : 0));
    spine.rotation.y = damp(spine.rotation.y, dancing ? 0.32 * beat : walk ? 0.11 * stride : 0);
    spine.rotation.z = damp(spine.rotation.z, dancing ? 0.14 * sin(t * 3) : id === "photo" ? 0.13 : 0);
    spine.scale.y = 1 + 0.009 * sin(2.6 * t);
    head.rotation.y = damp(
      head.rotation.y,
      id === "idle_look_around" ? 0.84 * sin(t * 1.7) : id === "shy" ? 0.48 : 0.07 * sin(t),
    );
    head.rotation.x = damp(
      head.rotation.x,
      id === "shy" || id === "sad" ? 0.32 : id === "listen" ? 0.15 * sin(t * 4) : id === "angry" ? 0.19 : 0,
    );
    mouth.scale.y = id === "talk" ? 0.014 + 0.009 * sin(16 * t) : 0.007;
    for (const { side, arm, elbow, wrist, hip, knee, ankle, eye } of sides) {
      const wave = side === 1 && id === "wave";
      const lifted = joy || wave;
      const swing = side * stride;
      eye.scale.y = (t % 3.65 < 0.105 ? 0.09 : 1) * (1 + share(face.eyeSize) * 0.35);
      const bend = walk ? 0.55 * Math.max(0, side * Math.cos(t * 6)) : 0;
      hip.rotation.x = damp(hip.rotation.x, seated ? -Math.PI / 2 : walk ? 0.42 * swing - bend * 0.5 : -squat);
      knee.rotation.x = damp(knee.rotation.x, seated ? Math.PI / 2 : 2 * squat + bend);
      ankle.rotation.x = -hip.rotation.x - knee.rotation.x;
      const spread = lifted
        ? 2.28
        : dancing
          ? 1.2 + 0.48 * side * beat
          : id === "a-pose"
            ? 0.82
            : id === "angry"
              ? 0.58
              : 0.15;
      arm.rotation.z = damp(arm.rotation.z, side * spread);
      let lift = walk ? -0.43 * swing : id === "shy" ? -0.58 : squat * -1.75;
      let flex = id === "talk" ? -1 + 0.33 * side * beat : id === "photo" && side === -1 ? -1.94 : -0.13;
      if (id === "cook" || id === "wash" || id === "type" || id === "tend") {
        lift = id === "type" ? -0.65 : -0.62 + 0.17 * side * beat;
        flex = id === "type" ? -0.94 + 0.1 * side * sin(14 * t) : -0.44 + 0.2 * sin(t * 4);
      }
      if (id === "reach" && side === 1) lift = -1.45 + 0.28 * beat;
      if (id === "eat" && side === 1) {
        lift = -0.84;
        flex = -1.44 - 0.91 * sin(t * 3);
      }
      if (id === "groom") {
        lift = -1.44;
        flex = -1.95 + 0.24 * beat;
      }
      arm.rotation.x = damp(arm.rotation.x, lift);
      elbow.rotation.z = damp(
        elbow.rotation.z,
        wave ? 0.84 + 0.46 * sin(t * 9) : id === "angry" ? -side * 1.35 : id === "shy" ? -side * 0.86 : 0,
      );
      elbow.rotation.x = damp(elbow.rotation.x, flex);
      wrist.rotation.z = damp(wrist.rotation.z, wave ? 0.34 * sin(t * 9) : 0);
    }
    root.updateMatrixWorld();
  }
  pose("idle", 1, 1);
  return { parts, pose, scale: heightScale(look) };
}
