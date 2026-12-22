import * as THREE from "three";
import {
XIANXIA_OUTFITS, bodyOf, faceOf, hairIdOf, makeupOf,
type Appearance, type FaceParams,
} from "@/game/appearance";

/* ------------------------------------------------------------------ */
/* Tạo hình nhân vật 2.0                                               */
/* - Nặn mặt: biến dạng đỉnh mesh đầu theo mốc giải phẫu lấy từ xương */
/*   thật của rig (mắt/mũi/môi/gò má/hàm) + morph ARKit sẵn có.       */
/* - Trang điểm: vẽ trực tiếp lên texture da tại UV của các mốc mặt.  */
/* - Tóc: hệ lọn tóc (hair cards) nguyên bản, 30 kiểu, gắn xương đầu.*/
/* - Chuyển động: thư viện theo chuẩn Mixamo, dựng trên rig 80 xương  */
/*   sẵn có (không tải asset Mixamo — cần tài khoản Adobe của user).  */
/* ------------------------------------------------------------------ */

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const gauss = (x: number, c: number, s: number) => Math.exp(-((x - c) ** 2) / (2 * s * s));
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function seeded(seed: number) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

interface MeshSlot { mesh: THREE.Mesh; base: Float32Array; pos: THREE.BufferAttribute }
function slotOf(mesh: THREE.Mesh): MeshSlot {
  mesh.geometry = mesh.geometry.clone();
  const old = mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
  const arr = new Float32Array(old.count * 3);
  for (let i = 0; i < old.count; i++) { arr[i * 3] = old.getX(i); arr[i * 3 + 1] = old.getY(i); arr[i * 3 + 2] = old.getZ(i); }
  const pos = new THREE.BufferAttribute(arr, 3);
  pos.setUsage(THREE.DynamicDrawUsage);
  mesh.geometry.setAttribute("position", pos);
  return { mesh, base: arr.slice(), pos };
}

export interface CustomCharacter {
  apply: (a: Appearance) => void;
  postAnimate: (t: number, pose: string) => void;
  headY: number;
}

export function setupCustom(root: THREE.Group, opts: { female: boolean; age: number }): CustomCharacter {
  const bones = new Map<string, THREE.Object3D>();
  root.traverse(o => { if (o.name) bones.set(o.name.replace(/[^a-z0-9]/gi, "").toLowerCase(), o); });
  const bone = (n: string) => bones.get(("Bip01" + n).replace(/[^a-z0-9]/gi, "").toLowerCase());
  root.updateMatrixWorld(true);
  const world = (o?: THREE.Object3D) => o ? o.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3();
  const eyeLw = world(bone("LEye")), eyeRw = world(bone("REye"));
  const mouthW = world(bone("MUpperLip")), noseW = world(bone("MNose"));
  const headBone = bone("Head");
  // đơn vị thế giới cho 1 mét của model (root đã scale)
  const u = Math.max(0.35, Math.abs(eyeLw.y - mouthW.y) / 0.06);
  const eyeC = eyeLw.clone().add(eyeRw).multiplyScalar(0.5);

  /* mốc mặt trong hệ tọa độ geometry (chuẩn hóa -1..1 theo chiều cao) */
  const rootScaleY = root.scale.y || 1;
  const realY = (wy: number) => (wy - root.position.y) / rootScaleY;
  const eyeReal = realY(eyeC.y);
  const modelH = eyeReal + 0.125;
  const half = modelH / 2;
  const g = 1 / half; // geometry units / mét
  const gy = (wy: number) => (realY(wy) - half) / half;
  const L = {
    eyeY: gy(eyeC.y), mouthY: gy(mouthW.y), noseY: gy(noseW.y),
    eyeX: Math.max(0.02 * g, Math.abs(eyeLw.x - eyeRw.x) / 2 / (root.scale.x || 1) * g),
    browY: gy(eyeC.y) + 0.02 * g, cheekY: gy(eyeC.y) - 0.028 * g,
    jawY: gy(mouthW.y) - 0.012 * g, chinY: gy(mouthW.y) - 0.062 * g,
    neckY: gy(mouthW.y) - 0.13 * g, topY: gy(eyeC.y) + 0.12 * g,
  };

  let head: MeshSlot | null = null, body: MeshSlot | null = null;
  let headMat: THREE.MeshStandardMaterial | null = null;
  let bodyMat: THREE.MeshStandardMaterial | null = null;
  const originalHair: THREE.Material[] = [];
  const morphMeshes: { mesh: THREE.Mesh; dict: Record<string, number> }[] = [];
  root.traverse(o => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mats = (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[];
    for (const mat of mats) {
      if (/opacity/i.test(mat.name)) originalHair.push(mat);
      if (/head/i.test(mat.name) && !head) { head = slotOf(m); headMat = mat; }
      if (/body/i.test(mat.name) && !body) { body = slotOf(m); bodyMat = mat; }
    }
    if (m.morphTargetDictionary && m.morphTargetInfluences) morphMeshes.push({ mesh: m, dict: m.morphTargetDictionary });
  });
  const customHair = opts.age >= 13;
  if (customHair) originalHair.forEach(m => { m.visible = false; });
  const originalHeadMap = (headMat as THREE.MeshStandardMaterial | null)?.map ?? null;

  /* ---------------- nặn mặt ---------------- */
  function deformHead(f: FaceParams) {
    if (!head) return;
    const { base, pos } = head;
    const v = (k: keyof FaceParams) => f[k] / 100;
    for (let i = 0; i < pos.count; i++) {
      let x = base[i * 3]!, y = base[i * 3 + 1]!, z = base[i * 3 + 2]!;
      const ax = Math.abs(x), sx = Math.sign(x) || 1;
      if (customHair) {
        // ép tóc liền khối gốc về sọ để tóc mới phủ sạch; tóc dài gốc thu vào cổ
        const cy = L.eyeY + 0.018 * g, cz = -0.018 * g;
        if (y > L.eyeY - 0.012 * g) {
          const r = Math.sqrt((x / (0.084 * g)) ** 2 + ((y - cy) / (0.108 * g)) ** 2 + ((z - cz) / (0.094 * g)) ** 2);
          if (r > 1) { x /= r; y = cy + (y - cy) / r; z = cz + (z - cz) / r; }
        }
        const low = 1 - smooth(L.chinY - 0.01 * g, L.chinY + 0.045 * g, y);
        if (low > 0 && (ax > 0.05 * g || z < -0.062 * g)) {
          x *= 1 - low * 0.68; z = z * (1 - low * 0.72) + -0.018 * g * low * 0.72;
        }
      }
      const headW = smooth(L.neckY, L.chinY, y);
      if (headW <= 0.001 && !v("neckWidth")) { pos.setXYZ(i, x, y, z); continue; }
      // cổ
      const neckZone = gauss(y, L.chinY - 0.055 * g, 0.045 * g);
      x *= 1 + v("neckWidth") * 0.34 * neckZone; z *= 1 + v("neckWidth") * 0.2 * neckZone;
      y += v("neckLength") * 0.028 * g * headW;
      // kích thước đầu quanh khớp cổ
      const hs = 1 + v("headSize") * 0.11 * headW;
      x *= hs; y = L.chinY - 0.05 * g + (y - (L.chinY - 0.05 * g)) * hs; z *= 1 + v("headSize") * 0.08 * headW;
      // khung mặt
      const faceZone = gauss(y, (L.chinY + L.browY) / 2, 0.085 * g);
      x *= 1 + v("faceWidth") * 0.17 * faceZone;
      if (y < L.eyeY) y -= (L.eyeY - y) * v("faceLength") * 0.24 * headW;
      else y += (y - L.eyeY) * v("faceLength") * 0.07 * headW;
      const front = smooth(-0.01 * g, 0.05 * g, z);
      const forehead = gauss(y, L.browY + 0.045 * g, 0.038 * g);
      z += v("forehead") * 0.013 * g * forehead * front;
      y += v("forehead") * 0.006 * g * forehead;
      x *= 1 + v("temples") * 0.15 * gauss(y, L.browY + 0.018 * g, 0.03 * g) * smooth(0.03 * g, 0.07 * g, ax);
      const cheekbone = gauss(y, L.cheekY + 0.012 * g, 0.024 * g) * gauss(ax, 0.058 * g, 0.026 * g);
      x += sx * v("cheekbones") * 0.011 * g * cheekbone;
      z += v("cheekbones") * 0.007 * g * cheekbone;
      const cheek = gauss(y, L.cheekY - 0.022 * g, 0.03 * g) * gauss(ax, 0.042 * g, 0.03 * g);
      z += v("cheeks") * 0.013 * g * cheek * front;
      x += sx * v("cheeks") * 0.006 * g * cheek;
      const jaw = gauss(y, L.jawY - 0.014 * g, 0.034 * g);
      x *= 1 + v("jawWidth") * 0.3 * jaw * smooth(0.012 * g, 0.045 * g, ax);
      const jawCorner = gauss(y, L.jawY - 0.006 * g, 0.018 * g) * gauss(ax, 0.056 * g, 0.018 * g);
      y += v("jawAngle") * 0.01 * g * jawCorner;
      x *= 1 - Math.max(0, v("jawAngle")) * 0.12 * gauss(y, L.chinY + 0.018 * g, 0.02 * g) * smooth(0.02 * g, 0.05 * g, ax);
      const chin = gauss(y, L.chinY + 0.008 * g, 0.026 * g) * gauss(ax, 0, 0.042 * g);
      y -= v("chinLength") * 0.02 * g * chin;
      x *= 1 + v("chinWidth") * 0.38 * chin;
      z += v("chinForward") * 0.014 * g * chin * front;
      // mắt (cả nhãn cầu lẫn mí, quanh tâm từng mắt)
      for (const s of [-1, 1]) {
        const cx = s * L.eyeX;
        const d = Math.hypot(x - cx, (y - L.eyeY) * 1.25);
        const w = gauss(d, 0, 0.021 * g) * smooth(0.005 * g, 0.03 * g, z + 0.02 * g);
        if (w < 0.01) continue;
        const es = 1 + v("eyeSize") * 0.42 * w;
        x = cx + (x - cx) * es + s * v("eyeSpacing") * 0.009 * g * w;
        y = L.eyeY + (y - L.eyeY) * (1 + v("eyeSize") * 0.5 * w) + v("eyeHeight") * 0.009 * g * w;
        y += v("eyeSlant") * (Math.abs(x) - L.eyeX) * 0.62 * w;
        if (y > L.eyeY) y += v("eyelid") * 0.006 * g * w;
        z -= v("eyeDepth") * 0.009 * g * w;
      }
      // mày
      const brow = gauss(y, L.browY + 0.004 * g, 0.013 * g) * smooth(0.006 * g, 0.018 * g, ax) * (1 - smooth(0.055 * g, 0.075 * g, ax)) * front;
      y += v("browHeight") * 0.011 * g * brow;
      y += v("browArch") * 0.009 * g * brow * Math.sin(clamp((ax / g - 0.008) / 0.05, 0, 1) * Math.PI);
      x += sx * v("browSpacing") * 0.006 * g * brow;
      // mũi
      const bridge = gauss(ax, 0, 0.013 * g) * gauss(y, (L.eyeY + L.noseY) / 2 + 0.006 * g, 0.034 * g) * front;
      z += v("noseBridge") * 0.013 * g * bridge;
      const nose = gauss(y, L.noseY - 0.004 * g, 0.024 * g) * gauss(ax, 0, 0.034 * g) * front;
      x *= 1 + v("noseWidth") * 0.42 * nose;
      z += v("noseTip") * 0.012 * g * gauss(y, L.noseY, 0.014 * g) * gauss(ax, 0, 0.016 * g) * front;
      y -= v("noseLength") * 0.011 * g * nose;
      const nostril = gauss(y, L.noseY - 0.014 * g, 0.01 * g) * gauss(ax, 0.017 * g, 0.009 * g);
      x += sx * v("nostrils") * 0.006 * g * nostril;
      // môi & miệng
      const mouth = gauss(y, L.mouthY - 0.006 * g, 0.02 * g) * gauss(ax, 0, 0.04 * g) * front;
      z += v("lipFullness") * 0.011 * g * mouth;
      y += Math.sign(y - (L.mouthY - 0.006 * g)) * v("lipFullness") * 0.005 * g * mouth;
      x *= 1 + v("lipWidth") * 0.3 * mouth;
      y += v("mouthHeight") * 0.009 * g * mouth;
      y += v("mouthCorner") * 0.008 * g * gauss(ax, 0.027 * g, 0.01 * g) * gauss(y, L.mouthY - 0.006 * g, 0.012 * g);
      z += v("philtrum") * 0.006 * g * gauss(ax, 0, 0.009 * g) * gauss(y, L.mouthY + 0.012 * g, 0.01 * g) * front;
      // tai
      const ear = smooth(0.066 * g, 0.082 * g, ax) * gauss(y, L.eyeY - 0.024 * g, 0.032 * g);
      x += sx * v("ears") * 0.014 * g * ear;
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    head.mesh.geometry.computeVertexNormals();
  }

  function deformBody(a: Appearance) {
    if (!body) return;
    const b = bodyOf(a), { base, pos } = body;
    const pelvisY = 0.05, waistY = 0.25, chestY = 0.47, shoulderY = 0.62;
    for (let i = 0; i < pos.count; i++) {
      let x = base[i * 3]!, y = base[i * 3 + 1]!, z = base[i * 3 + 2]!;
      const ax = Math.abs(x);
      x *= 1 + (b.shoulders / 100) * 0.2 * gauss(y, shoulderY, 0.13) * smooth(0.06, 0.2, ax);
      const chest = gauss(y, chestY, 0.12) * (1 - smooth(0.16, 0.3, ax));
      z += (b.chest / 100) * 0.035 * chest * smooth(0, 0.06, z);
      x *= 1 + (b.chest / 100) * 0.1 * chest;
      const waist = gauss(y, waistY, 0.11) * (1 - smooth(0.14, 0.26, ax));
      x *= 1 + (b.waist / 100) * 0.3 * waist; z *= 1 + (b.waist / 100) * 0.22 * waist;
      const hips = gauss(y, pelvisY, 0.12);
      x *= 1 + (b.hips / 100) * 0.22 * hips * (1 - smooth(0.2, 0.34, ax));
      z -= (b.hips / 100) * 0.02 * hips * smooth(0, -0.06, z);
      const limbs = Math.max(smooth(0.2, 0.34, ax), (1 - smooth(-0.55, -0.08, y)) * smooth(0.03, 0.1, ax));
      x *= 1 + (b.limbs / 100) * 0.13 * limbs; z *= 1 + (b.limbs / 100) * 0.18 * limbs;
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    body.mesh.geometry.computeVertexNormals();
  }

  /* ---------------- trang điểm trên texture da ---------------- */
  function uvNear(tx: number, ty: number, tz: number): [number, number] {
    if (!head) return [0.5, 0.3];
    const uv = head.mesh.geometry.getAttribute("uv") as THREE.BufferAttribute;
    let best = 0, bd = 1e9;
    for (let i = 0; i < head.pos.count; i++) {
      const d = (head.base[i * 3]! - tx) ** 2 + (head.base[i * 3 + 1]! - ty) ** 2 + (head.base[i * 3 + 2]! - tz) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    return [uv.getX(best), uv.getY(best)];
  }
  const UV = {
    eyeL: uvNear(L.eyeX, L.eyeY, 0.055 * g), eyeR: uvNear(-L.eyeX, L.eyeY, 0.055 * g),
    mouth: uvNear(0, L.mouthY - 0.006 * g, 0.07 * g), nose: uvNear(0, L.noseY, 0.09 * g),
    cheekL: uvNear(0.045 * g, L.cheekY - 0.01 * g, 0.055 * g), cheekR: uvNear(-0.045 * g, L.cheekY - 0.01 * g, 0.055 * g),
    brow: uvNear(0, L.browY + 0.006 * g, 0.06 * g),
  };
  let skinCanvas: HTMLCanvasElement | null = null, skinKey = "";
  function baseSkin(a: Appearance): HTMLCanvasElement | null {
    const m = makeupOf(a);
    const key = a.skin + m.undertone;
    if (skinCanvas && skinKey === key) return skinCanvas;
    const img = originalHeadMap?.image as { width: number; height: number } | undefined;
    if (!img?.width) return null;
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(img as CanvasImageSource, 0, 0);
    const data = ctx.getImageData(0, 0, c.width, c.height), px = data.data;
    const t = new THREE.Color(a.skin);
    const tone = { neutral: [1, 1, 1], warm: [1.06, 0.99, 0.9], cool: [0.97, 0.99, 1.08], olive: [0.98, 1.04, 0.92] }[m.undertone] ?? [1, 1, 1];
    const tr = t.r * 255 * tone[0]!, tg = t.g * 255 * tone[1]!, tb = t.b * 255 * tone[2]!;
    const isSkin = (r: number, gg: number, b: number) => r > 55 && r >= gg - 4 && gg >= b - 14 && r - b > 16 && r - b < 125 && r - gg < 68 && !(r - gg > 52 && gg - b < 22);
    let avg = 0, n = 0;
    for (let i = 0; i < px.length; i += 16) if (isSkin(px[i]!, px[i + 1]!, px[i + 2]!)) { avg += 0.299 * px[i]! + 0.587 * px[i + 1]! + 0.114 * px[i + 2]!; n++; }
    avg = n ? avg / n : 160;
    for (let i = 0; i < px.length; i += 4) {
      const r = px[i]!, gg = px[i + 1]!, b = px[i + 2]!;
      if (!isSkin(r, gg, b)) continue;
      const f = clamp((0.299 * r + 0.587 * gg + 0.114 * b) / avg, 0.55, 1.28);
      px[i] = r * 0.18 + tr * f * 0.82; px[i + 1] = gg * 0.18 + tg * f * 0.82; px[i + 2] = b * 0.18 + tb * f * 0.82;
    }
    ctx.putImageData(data, 0, 0);
    skinCanvas = c; skinKey = key;
    return c;
  }
  let makeupKey = "";
  function applyMakeup(a: Appearance) {
    if (!headMat || !originalHeadMap) return;
    // trẻ em không trang điểm; thiếu niên chỉ nhận một phần, đủ 18 mới trọn tạo hình người lớn
    const full = makeupOf(a);
    const k = opts.age < 13 ? 0 : opts.age < 18 ? 0.35 : 1;
    const m = { ...full, blush: full.blush * k, eyeshadow: full.eyeshadow * k, eyeliner: full.eyeliner * k,
      brows: full.brows * Math.max(k, 0.3), lipIntensity: full.lipIntensity * k, lipGloss: full.lipGloss * k,
      huadian: k === 1 ? full.huadian : "none" };
    const key = JSON.stringify([a.skin, m]);
    if (key === makeupKey) return;
    makeupKey = key;
    const base = baseSkin(a); if (!base) return;
    const c = document.createElement("canvas"); c.width = base.width; c.height = base.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(base, 0, 0);
    const W = c.width, H = c.height;
    const P = (uv: [number, number]) => [uv[0] * W, uv[1] * H] as [number, number];
    const eyeL = P(UV.eyeL), eyeR = P(UV.eyeR), mouth = P(UV.mouth), nose = P(UV.nose);
    const eyeDist = Math.max(30, Math.abs(eyeL[0] - eyeR[0]));
    const ew = eyeDist * 0.235; // nửa bề rộng một mắt trên UV
    const soft = (x: number, y: number, rx: number, ry: number, color: string, alpha: number) => {
      if (alpha <= 0.01) return;
      ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      gr.addColorStop(0, color); gr.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = alpha; ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
    };
    // má hồng + sống mũi
    for (const ch of [P(UV.cheekL), P(UV.cheekR)]) soft(ch[0], ch[1] + ew * 0.25, ew * 1.25, ew * 0.8, m.blushColor, m.blush / 100 * 0.62);
    soft(nose[0], nose[1] + ew * 0.1, ew * 0.55, ew * 0.32, m.blushColor, m.blush / 100 * 0.3);
    for (const [eye, s] of [[eyeL, 1], [eyeR, -1]] as [[number, number], number][]) {
      // phấn mắt
      soft(eye[0], eye[1] - ew * 0.34, ew * 1.18, ew * 0.62, m.eyeshadowColor, m.eyeshadow / 100 * 0.4);
      soft(eye[0] + s * ew * 0.55, eye[1] - ew * 0.18, ew * 0.7, ew * 0.45, m.eyeshadowColor, m.eyeshadow / 100 * 0.3);
      // eyeliner có đuôi xếch
      if (m.eyeliner > 2) {
        ctx.save();
        ctx.globalAlpha = 0.3 + m.eyeliner / 100 * 0.6;
        ctx.strokeStyle = "#191214"; ctx.lineCap = "round";
        ctx.lineWidth = 1 + m.eyeliner / 100 * ew * 0.055;
        ctx.beginPath();
        ctx.ellipse(eye[0], eye[1], ew * 0.98, ew * 0.46, 0, Math.PI * 1.04, Math.PI * 1.96);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(eye[0] + s * ew * 0.9, eye[1] - ew * 0.08);
        ctx.quadraticCurveTo(eye[0] + s * ew * 1.22, eye[1] - ew * 0.2, eye[0] + s * ew * (1.1 + m.eyeliner / 100 * 0.42), eye[1] - ew * (0.3 + m.eyeliner / 100 * 0.22));
        ctx.stroke();
        ctx.globalAlpha *= 0.45; ctx.lineWidth *= 0.55;
        ctx.beginPath(); ctx.ellipse(eye[0], eye[1] + ew * 0.05, ew * 0.94, ew * 0.46, 0, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
        ctx.restore();
      }
      // lông mày vẽ theo dáng
      if (m.brows > 2) {
        ctx.save();
        ctx.globalAlpha = 0.25 + m.brows / 100 * 0.7;
        ctx.strokeStyle = m.browColor; ctx.lineCap = "round";
        const by = eye[1] - ew * 0.92;
        for (let k = 0; k < 3; k++) {
          ctx.lineWidth = (ew * 0.13) * (1 - k * 0.26) * (0.5 + m.brows / 100 * 0.7);
          ctx.beginPath();
          ctx.moveTo(eye[0] - s * ew * 0.82, by + ew * 0.1 + k * 1.5);
          ctx.quadraticCurveTo(eye[0] + s * ew * 0.1, by - ew * 0.24 + k * 1.5, eye[0] + s * ew * 1.08, by + ew * 0.04 + k * 1.5);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    // môi: lớp màu ôm dáng môi gốc + bóng
    if (m.lipIntensity > 2) {
      const lw = eyeDist * 0.34, lh = ew * 0.52;
      ctx.save(); ctx.globalCompositeOperation = "multiply";
      soft(mouth[0], mouth[1], lw, lh, m.lipColor, m.lipIntensity / 100 * 0.72);
      ctx.restore();
      soft(mouth[0], mouth[1] + lh * 0.18, lw * 0.72, lh * 0.62, m.lipColor, m.lipIntensity / 100 * 0.38);
      soft(mouth[0], mouth[1] + lh * 0.34, lw * 0.34, lh * 0.2, "#ffffff", m.lipGloss / 100 * 0.75);
      soft(mouth[0] - lw * 0.3, mouth[1] - lh * 0.2, lw * 0.16, lh * 0.12, "#ffffff", m.lipGloss / 100 * 0.5);
    }
    // tàn nhang
    if (m.freckles > 2) {
      const rnd = seeded(2026);
      ctx.fillStyle = "#8a5a3c";
      for (let i = 0; i < m.freckles * 1.6; i++) {
        const side = rnd() > 0.5 ? 1 : -1;
        const x = nose[0] + side * Math.pow(rnd(), 0.7) * eyeDist * 0.62;
        const y = nose[1] + (rnd() - 0.42) * ew * 0.9;
        ctx.globalAlpha = 0.18 + rnd() * 0.4;
        ctx.beginPath(); ctx.arc(x, y, 0.8 + rnd() * 1.7, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (m.mole) {
      ctx.fillStyle = "rgba(46,28,20,.92)";
      ctx.beginPath(); ctx.arc(mouth[0] + eyeDist * 0.3, mouth[1] + ew * 0.34, Math.max(2, ew * 0.07), 0, 7); ctx.fill();
    }
    // hoa điền / ấn ký trán kiểu tiên hiệp
    if (m.huadian !== "none") {
      const b = P(UV.brow);
      const x = b[0], y = b[1] - ew * 0.72, s = ew * 0.3;
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = "#b3273a"; ctx.strokeStyle = "#c8a24a"; ctx.lineWidth = Math.max(1.2, s * 0.08);
      if (m.huadian === "petal") {
        for (let k = 0; k < 5; k++) {
          ctx.save(); ctx.rotate((k / 5) * Math.PI * 2);
          ctx.beginPath(); ctx.ellipse(0, -s * 0.55, s * 0.26, s * 0.55, 0, 0, 7); ctx.fill(); ctx.restore();
        }
        ctx.fillStyle = "#e8c26a"; ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, 7); ctx.fill();
      } else if (m.huadian === "diamond") {
        ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.55, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.55, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f2d492"; ctx.beginPath(); ctx.arc(0, 0, s * 0.18, 0, 7); ctx.fill();
      } else if (m.huadian === "flame") {
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.15);
        ctx.bezierCurveTo(s * 0.7, -s * 0.2, s * 0.45, s * 0.5, 0, s * 0.85);
        ctx.bezierCurveTo(-s * 0.45, s * 0.5, -s * 0.7, -s * 0.2, 0, -s * 1.15);
        ctx.fill();
        ctx.fillStyle = "#e88a3d"; ctx.beginPath(); ctx.ellipse(0, s * 0.28, s * 0.2, s * 0.42, 0, 0, 7); ctx.fill();
      } else {
        ctx.fillStyle = "#c8a24a";
        ctx.beginPath(); ctx.arc(0, 0, s * 0.8, Math.PI * 0.32, Math.PI * 1.68);
        ctx.arc(s * 0.42, 0, s * 0.68, Math.PI * 1.6, Math.PI * 0.4, true);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    if (opts.age > 36) { // nếp nhăn thật trên da: trán, đuôi mắt, bọng mắt, rãnh mũi–má
      const t = Math.min(1, (opts.age - 36) / 42);
      ctx.save();
      ctx.strokeStyle = "#6e4a38"; ctx.lineCap = "round";
      const line = (pts: [number, number][], w: number, al: number) => {
        ctx.globalAlpha = al * (0.25 + t * 0.75); ctx.lineWidth = Math.max(1, ew * w);
        ctx.beginPath(); ctx.moveTo(pts[0]![0], pts[0]![1]);
        for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i]![0], pts[i]![1], (pts[i]![0] + pts[i + 1]![0]) / 2, (pts[i]![1] + pts[i + 1]![1]) / 2);
        ctx.lineTo(pts.at(-1)![0], pts.at(-1)![1]); ctx.stroke();
      };
      const browP = P(UV.brow);
      for (let i = 0; i < 3; i++) { // trán
        const y = browP[1] - ew * (0.85 + i * 0.42), w = eyeDist * (0.52 - i * 0.06);
        line([[browP[0] - w, y + ew * 0.08], [browP[0], y - ew * 0.05], [browP[0] + w, y + ew * 0.08]], 0.035, 0.5);
      }
      for (const [eye, sd] of [[eyeL, 1], [eyeR, -1]] as [[number, number], number][]) {
        for (let i = -1; i <= 1; i++) // vết chân chim
          line([[eye[0] + sd * ew * 1.02, eye[1] + i * ew * 0.1], [eye[0] + sd * ew * 1.45, eye[1] + i * ew * 0.3]], 0.028, 0.55);
        line([[eye[0] - ew * 0.8, eye[1] + ew * 0.62], [eye[0], eye[1] + ew * 0.82], [eye[0] + ew * 0.8, eye[1] + ew * 0.62]], 0.04, 0.45); // bọng mắt
        line([[eye[0] - sd * ew * 0.35, eye[1] - ew * 0.78], [eye[0] - sd * ew * 0.3, eye[1] - ew * 0.3]], 0.035, 0.5); // nếp giữa mày
        // rãnh mũi–má tới khóe miệng + nếp cằm
        line([[nose[0] + sd * ew * 0.55, nose[1] + ew * 0.25], [nose[0] + sd * eyeDist * 0.34, (nose[1] + mouth[1]) / 2], [mouth[0] + sd * eyeDist * 0.37, mouth[1] + ew * 0.12]], 0.045, 0.6);
        if (t > 0.35) line([[mouth[0] + sd * eyeDist * 0.36, mouth[1] + ew * 0.16], [mouth[0] + sd * eyeDist * 0.3, mouth[1] + ew * 0.85]], 0.035, 0.45);
      }
      if (opts.age > 54) { // đồi mồi nhẹ
        const rnd = seeded(6060); ctx.fillStyle = "#7a5638";
        for (let i = 0; i < (opts.age - 54) * 2.2; i++) {
          ctx.globalAlpha = 0.1 + rnd() * 0.22;
          ctx.beginPath(); ctx.arc(nose[0] + (rnd() - 0.5) * eyeDist * 1.7, browP[1] + rnd() * ew * 3.4 - ew, 1 + rnd() * 3.4, 0, 7); ctx.fill();
        }
      }
      ctx.restore(); ctx.globalAlpha = 1;
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = originalHeadMap.flipY;
    tex.wrapS = originalHeadMap.wrapS; tex.wrapT = originalHeadMap.wrapT;
    tex.anisotropy = 4;
    headMat.map = tex;
    headMat.roughness = 0.58 - makeupOf(a).lipGloss / 100 * 0.2; // da mịn bóng nhẹ kiểu figure khi gloss cao
    headMat.needsUpdate = true;
  }

  /* ---------------- tóc: lọn tóc (hair cards) + phụ kiện ---------------- */
  const hairGroup = new THREE.Group();
  hairGroup.position.copy(eyeC).add(new THREE.Vector3(0, 0.016 * u, -0.056 * u));
  root.updateMatrixWorld(true);
  if (headBone && customHair) headBone.attach(hairGroup); else if (customHair) root.add(hairGroup);

  const texCache = new Map<string, THREE.Texture>();
  function hairTexture(color: string, highlight: string, opaque: boolean) {
    const key = `${color}|${highlight}|${opaque}`;
    const hit = texCache.get(key); if (hit) return hit;
    const c = document.createElement("canvas"); c.width = 256; c.height = 512;
    const ctx = c.getContext("2d")!;
    const base = new THREE.Color(color), hi = highlight ? new THREE.Color(highlight) : base.clone().offsetHSL(0, -0.05, 0.16);
    if (opaque) { ctx.fillStyle = `#${base.clone().multiplyScalar(0.55).getHexString()}`; ctx.fillRect(0, 0, 256, 512); }
    const rnd = seeded(7717);
    for (let i = 0; i < 720; i++) {
      const x = rnd() * 256, w = 0.7 + rnd() * 2.2, drift = (rnd() - 0.5) * 26;
      const isHi = highlight ? rnd() > 0.72 : rnd() > 0.86;
      const col = (isHi ? hi : base).clone().offsetHSL(0, 0, (rnd() - 0.42) * 0.14);
      const gr = ctx.createLinearGradient(0, 0, 0, 512);
      const rgb = `${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)}`;
      const a = opaque ? 0.9 : 0.55 + rnd() * 0.45;
      gr.addColorStop(0, `rgba(${rgb},${a})`);
      gr.addColorStop(0.72, `rgba(${rgb},${a})`);
      gr.addColorStop(1, highlight && rnd() > 0.5
        ? `rgba(${Math.round(hi.r * 255)},${Math.round(hi.g * 255)},${Math.round(hi.b * 255)},0)`
        : `rgba(${rgb},0)`);
      ctx.strokeStyle = gr; ctx.lineWidth = w; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x, -6);
      ctx.bezierCurveTo(x + drift * 0.3, 150, x - drift * 0.4, 330, x + drift, 518);
      ctx.stroke();
    }
    if (!opaque) { // mép lọn tóc thưa dần
      ctx.globalCompositeOperation = "destination-in";
      const gr = ctx.createLinearGradient(0, 0, 256, 0);
      gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.16, "rgba(0,0,0,1)");
      gr.addColorStop(0.84, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gr; ctx.fillRect(0, 0, 256, 512);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
    texCache.set(key, t);
    return t;
  }

  let hairKey = "";
  function buildHair(a: Appearance) {
    if (!customHair) return;
    const rawStyle = hairIdOf(a);
    // cao tuổi: kiểu trẻ chuyển thành tóc ngắn chải gọn bạc, thưa dần
    const style = opts.age >= 60 && ["two-block", "curtain", "messy", "spiky", "wolf", "undercut", "mohawk"].includes(rawStyle) ? "side-part" : rawStyle;
    const key = JSON.stringify([style, a.hair, a.hairHighlight, a.hairLength, a.hairVolume, a.accessory, a.glasses, faceOf(a).headSize]);
    if (key === hairKey) return;
    hairKey = key;
    hairGroup.clear();
    const ageGray = opts.age > 50 ? Math.min(0.88, (opts.age - 50) / 32) : 0;
    const color = `#${new THREE.Color(a.hair).lerp(new THREE.Color("#b8bcc2"), ageGray).getHexString()}`;
    const hi = a.hairHighlight ?? "";
    const vol = (1 + (a.hairVolume ?? 0) / 100 * 0.16) * (opts.age >= 75 ? 0.88 : opts.age >= 62 ? 0.93 : opts.age >= 50 ? 0.97 : 1);
    const lenS = 1 + (a.hairLength ?? 0) / 100 * 0.42;
    const hs = 1 + faceOf(a).headSize / 100 * 0.1;
    const RX = 0.089 * u * vol * hs, RY = 0.104 * u * hs, RZ = 0.093 * u * vol * hs;
    const capMat = new THREE.MeshStandardMaterial({ map: hairTexture(color, hi, true), roughness: 0.46, envMapIntensity: 1.15, metalness: 0.02 });
    const cardMat = new THREE.MeshStandardMaterial({
      map: hairTexture(color, hi, false), roughness: 0.46, envMapIntensity: 1.15, metalness: 0.02,
      alphaTest: 0.16, side: THREE.DoubleSide,
    });
    const solidMat = new THREE.MeshStandardMaterial({ map: hairTexture(color, hi, true), roughness: 0.55 });
    const rnd = seeded(style.length * 131 + 97);
    const P3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const ell = (az: number, p: number, inflate = 1) => P3(
      Math.sin(az) * Math.sin(p) * RX * inflate,
      Math.cos(p) * RY * (1 + (inflate - 1) * 0.7),
      Math.cos(az) * Math.sin(p) * RZ * inflate);

    /* lọn tóc gộp một geometry */
    const positions: number[] = [], uvs: number[] = [], indices: number[] = [];
    function lock(points: THREE.Vector3[], width: number, outward?: THREE.Vector3) {
      const curve = new THREE.CatmullRomCurve3(points);
      const segs = Math.max(5, points.length * 3);
      const start = positions.length / 3;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const p = curve.getPoint(t), tan = curve.getTangent(t).normalize();
        const n = outward ?? P3(p.x, 0, p.z).normalize();
        let side = new THREE.Vector3().crossVectors(tan, n.lengthSq() ? n : P3(0, 0, 1));
        if (side.lengthSq() < 0.01) side = P3(1, 0, 0);
        side.normalize().multiplyScalar(width * (1 - t * 0.72) * (0.55 + Math.sin(Math.min(1, t * 3) * Math.PI / 2) * 0.45));
        positions.push(p.x - side.x, p.y - side.y, p.z - side.z, p.x + side.x, p.y + side.y, p.z + side.z);
        uvs.push(0, 1 - t, 1, 1 - t);
        if (i < segs) { const k = start + i * 2; indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
    }
    function cap(o: { front?: number; side?: number; back?: number; inflate?: number; shavedSides?: boolean; topLift?: number } = {}) {
      const front = o.front ?? 1.0, sideP = o.side ?? 1.84, back = o.back ?? 2.12;
      const NA = 56, NP = 18, pos: number[] = [], uv: number[] = [], idx: number[] = [];
      for (let i = 0; i <= NA; i++) {
        const az = (i / NA) * Math.PI * 2, c = Math.cos(az);
        let pMax = c >= 0 ? sideP - (sideP - front) * Math.pow(c, 1.35) : sideP + (back - sideP) * -c;
        pMax += Math.sin(az * 9) * 0.018;
        for (let j = 0; j <= NP; j++) {
          const t = j / NP, p = 0.04 + (pMax - 0.04) * t;
          let inflate = (o.inflate ?? 1.035) + Math.sin(t * Math.PI) * 0.03 * vol;
          if (o.shavedSides) inflate = THREE.MathUtils.lerp(1.1, 0.995, smooth(0.55, 1.15, p) * (1 - Math.abs(c) * 0.25));
          const pt = ell(az, p, inflate);
          pt.y += (o.topLift ?? 0) * u * Math.cos(p) * Math.cos(p);
          if (o.shavedSides && p < 0.8) pt.y += 0.018 * u * (1 - p / 0.8);
          pos.push(pt.x, pt.y, pt.z);
          uv.push(i / NA * 7, 1 - t * 0.85);
          if (i < NA && j < NP) { const k = i * (NP + 1) + j; idx.push(k, k + NP + 1, k + 1, k + 1, k + NP + 1, k + NP + 2); }
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx); geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, capMat);
      mesh.castShadow = true;
      hairGroup.add(mesh);
    }
    function hanging(o: { endY: number; count?: number; wave?: number; azFrom?: number; curl?: number; flare?: number; width?: number; frontLocks?: boolean; flow?: number }) {
      const count = o.count ?? 64, azFrom = o.azFrom ?? 0.62;
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0.5 : i / (count - 1);
        const az = azFrom + t * (Math.PI * 2 - azFrom * 2) + (rnd() - 0.5) * 0.07;
        const dir = P3(Math.sin(az), 0, Math.cos(az));
        const tan = P3(Math.cos(az), 0, -Math.sin(az));
        const sideAmt = Math.abs(Math.sin(az));
        const endY = (o.endY * lenS + (rnd() - 0.5) * 0.05 - (o.flow ?? 0) * Math.max(0, -Math.cos(az)) * 0.08) * u;
        const rootP = 0.3 + rnd() * 0.65;
        const pts: THREE.Vector3[] = [ell(az, rootP, 1.05), ell(az, 1.35 + rnd() * 0.3, 1.07)];
        const steps = 5;
        for (let k = 1; k <= steps; k++) {
          const s = k / steps;
          const y = THREE.MathUtils.lerp(0.01 * u, endY, Math.pow(s, 0.92));
          const out = (1.06 + Math.sin(s * Math.PI) * (o.flare ?? 0.16) + s * (o.flow ?? 0) * 0.35) * vol;
          const p = P3(dir.x * RX * out, y, dir.z * RZ * out - (o.flow ?? 0) * s * s * 0.1 * u);
          const w = (o.wave ?? 0) * u * Math.sin(s * 9 + i * 1.7) * s;
          p.addScaledVector(tan, w);
          if (o.curl) { p.addScaledVector(tan, Math.sin(s * 22 + i) * o.curl * u * s); p.addScaledVector(dir, Math.cos(s * 22 + i) * o.curl * u * s); }
          if (sideAmt > 0.82 && s > 0.4) p.z += 0.018 * u * s; // lọn vai đổ ra trước
          pts.push(p);
        }
        lock(pts, (o.width ?? 0.021) * u, dir);
      }
      if (o.frontLocks !== false) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
        const az = s * (0.42 + i * 0.085);
        const endY = (o.endY * lenS * 0.94 + (rnd() - 0.5) * 0.04) * u;
        lock([
          ell(az, 0.5 + rnd() * 0.3, 1.05), ell(az, 1.25, 1.08),
          P3(s * RX * 1.02, -0.06 * u, RZ * 0.62),
          P3(s * RX * (1.04 + (o.flare ?? 0.12) * 0.4), endY * 0.55, RZ * 0.7 + Math.sin(i * 2.4) * (o.wave ?? 0) * u),
          P3(s * RX * 1.0, endY, RZ * 0.66),
        ], 0.0115 * u, P3(s * 0.6, 0, 0.8).normalize());
      }
    }
    function fringe(kind: "full" | "center" | "curtain" | "side" | "wispy") {
      const n = kind === "full" ? 26 : 20;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1) * 2 - 1;
        if (kind === "center" && Math.abs(t) < 0.14) continue;
        const az = t * (kind === "full" ? 0.62 : 0.78) + (kind === "side" ? 0.22 : 0);
        const s = Math.sign(t) || 1;
        const endY = kind === "full" ? (0.018 - Math.abs(t) * 0.02) * u
          : kind === "curtain" ? (0.008 - Math.abs(t) * 0.062) * u
          : kind === "side" ? (0.03 - (t + 1) * 0.045) * u
          : (0.035 - Math.abs(t) * 0.06) * u;
        const sweep = kind === "center" || kind === "curtain" ? s * 0.02 * u : kind === "side" ? 0.025 * u : 0;
        lock([
          ell(az * 0.7, 0.32, 1.06), ell(az, 0.78, 1.09),
          P3(Math.sin(az) * RX * 1.02 + sweep * 0.5, 0.055 * u, Math.cos(az) * RZ * 1.0),
          P3(Math.sin(az) * RX * 1.03 + sweep, endY, Math.cos(az) * RZ * 0.97),
        ], 0.017 * u, P3(Math.sin(az), 0, Math.cos(az)));
      }
    }
    function bunAt(p: THREE.Vector3, r: number, squash = 0.82) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(r * u, 28, 20), solidMat);
      b.position.copy(p); b.scale.set(1.08, squash, 1); b.rotation.z = 0.4; b.castShadow = true;
      hairGroup.add(b);
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(r * 0.82 * u, r * 0.2 * u, 10, 28), solidMat);
      wrap.position.copy(p); wrap.rotation.set(1.1, 0.3, 0.5);
      hairGroup.add(wrap);
      return b;
    }
    function tail(from: THREE.Vector3, endY: number, count = 30, back = 0.1, wave = 0.012) {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const off = P3(Math.cos(a) * 0.02 * u, Math.sin(a) * 0.014 * u, (rnd() - 0.5) * 0.02 * u);
        const end = P3(from.x + Math.cos(a) * 0.035 * u + (rnd() - 0.5) * 0.03 * u, endY * lenS * u + (rnd() - 0.5) * 0.05 * u, from.z - back * u * 0.35);
        lock([
          from.clone().add(off),
          P3(from.x + off.x * 1.6, from.y - 0.05 * u, from.z - back * u),
          P3((from.x + end.x) / 2 + Math.sin(i * 2.2) * wave * u, (from.y + end.y) / 2, from.z - back * u * 0.8),
          end,
        ], 0.017 * u, P3(Math.cos(a), 0, -0.7).normalize());
      }
    }
    function braid(from: THREE.Vector3, to: THREE.Vector3, r = 0.021) {
      const curve = new THREE.CatmullRomCurve3([
        from, P3(from.x * 1.12, (from.y + to.y) / 2 + 0.06 * u, from.z + 0.03 * u),
        P3(to.x, (from.y + to.y) / 2, to.z), to,
      ]);
      const n = 17;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1), p = curve.getPoint(t);
        for (const s of [-1, 1]) {
          const seg = new THREE.Mesh(new THREE.SphereGeometry(r * u * (1 - t * 0.42), 14, 10), solidMat);
          seg.position.set(p.x + s * r * 0.55 * u * Math.cos(t * Math.PI * 8), p.y, p.z + s * r * 0.3 * u * Math.sin(t * Math.PI * 8));
          seg.scale.set(1.25, 0.72, 0.9);
          seg.rotation.z = s * 0.7;
          hairGroup.add(seg);
        }
      }
      tail(to, to.y / u - 0.13, 10, 0.01, 0.006);
    }
    function shortLocks(o: { dir?: number; lift?: number; count?: number; messy?: number; spiky?: boolean }) {
      const count = o.count ?? 90;
      for (let i = 0; i < count; i++) {
        const az = rnd() * Math.PI * 2;
        const frontAmt = Math.max(0, Math.cos(az));
        const p0 = 0.1 + Math.pow(rnd(), 0.8) * (0.95 - frontAmt * 0.42);
        const rootP = ell(az, p0, 1.045);
        const lift = (o.lift ?? 0.02) * u * Math.max(0, 1 - p0 / 1.2);
        const drift = (o.dir ?? 0) * 0.5 + (rnd() - 0.5) * (o.messy ?? 0.02) * 7;
        const mid = ell(az + drift * 0.18, Math.min(1.55, p0 + 0.2), 1.075).add(P3(0, lift + (o.spiky ? 0.04 * u : 0), -0.008 * u));
        const end = o.spiky
          ? rootP.clone().add(P3((rnd() - 0.5) * 0.03 * u, 0.07 * u * Math.max(0.25, 1 - p0 / 1.3), -0.03 * u))
          : ell(az + drift * 0.42 + (Math.cos(az) > 0 ? Math.sign(Math.sin(az) || 1) * 0.22 : 0),
              Math.min(1.72 - frontAmt * 0.55, p0 + 0.44), 1.065).add(P3(0, lift * 0.35, -0.012 * u));
        lock([rootP, mid, end], 0.016 * u, P3(Math.sin(az), 0.65, Math.cos(az)).normalize());
      }
    }
    let tiePoint = P3(RX * 0.45, RY * 0.82, -RZ * 0.2);
    switch (style) {
      case "tien-nu":
        cap({ front: 0.88, back: 2.0 }); fringe("center");
        hanging({ endY: -0.66, count: 84, wave: 0.014, flare: 0.2, flow: 0.55, width: 0.02 }); break;
      case "nua-bui":
        cap({ front: 0.86, back: 1.95 }); fringe("wispy");
        tiePoint = P3(0, RY * 1.02, -RZ * 0.42); bunAt(tiePoint, 0.042);
        hanging({ endY: -0.58, count: 72, wave: 0.01, flare: 0.16, flow: 0.25 }); break;
      case "topknot":
        cap({ front: 0.82, side: 1.7, back: 1.9 });
        tiePoint = P3(0, RY * 1.16, -RZ * 0.12); bunAt(tiePoint, 0.038, 1.05);
        hanging({ endY: -0.52, count: 58, azFrom: 0.95, wave: 0.006, flare: 0.1, flow: 0.3, frontLocks: false });
        for (const s of [-1, 1]) lock([ell(s * 0.72, 0.7, 1.05), P3(s * RX * 1.02, -0.02 * u, RZ * 0.55), P3(s * RX * 0.98, -0.24 * u, RZ * 0.6)], 0.009 * u, P3(s, 0, 0.5).normalize());
        break;
      case "bui-doi":
        cap({ front: 0.9, back: 1.95 }); fringe("full");
        for (const s of [-1, 1]) bunAt(P3(s * RX * 0.82, RY * 0.98, -RZ * 0.1), 0.046);
        tiePoint = P3(RX * 0.82, RY * 1.05, -RZ * 0.1);
        hanging({ endY: -0.44, count: 62, wave: 0.012, flare: 0.14 }); break;
      case "van-may":
        cap({ front: 0.86, back: 1.95 }); fringe("side");
        tiePoint = P3(RX * 0.5, RY * 1.08, -RZ * 0.3); bunAt(tiePoint, 0.055, 0.72);
        bunAt(P3(RX * 0.18, RY * 1.14, -RZ * 0.42), 0.038, 0.8);
        hanging({ endY: -0.5, count: 54, azFrom: 0.8, wave: 0.01, flare: 0.12 });
        tail(P3(RX * 0.62, RY * 0.95, -RZ * 0.2), -0.56, 20, 0.02); break;
      case "hime":
        cap({ front: 0.92, back: 2.0 }); fringe("full");
        hanging({ endY: -0.56, count: 66, wave: 0.002, flare: 0.08, frontLocks: false });
        for (const s of [-1, 1]) for (let i = 0; i < 8; i++)
          lock([ell(s * (0.5 + i * 0.06), 0.6, 1.06), P3(s * RX * 1.05, 0.01 * u, RZ * 0.66), P3(s * RX * 1.06, -0.115 * u, RZ * 0.68)], 0.02 * u, P3(s * 0.6, 0, 0.8).normalize());
        break;
      case "tet-mot":
        cap({ front: 0.88, back: 1.9 }); fringe("side");
        braid(P3(RX * 0.72, 0.02 * u, -RZ * 0.55), P3(RX * 1.18, -0.42 * lenS * u, RZ * 0.72), 0.026);
        tiePoint = P3(RX * 0.72, RY * 0.7, -RZ * 0.4); break;
      case "tet-hai":
        cap({ front: 0.9, back: 1.9 }); fringe("full");
        for (const s of [-1, 1]) braid(P3(s * RX * 0.9, 0.03 * u, -RZ * 0.3), P3(s * RX * 1.22, -0.4 * lenS * u, RZ * 0.55), 0.022);
        break;
      case "duoi-ngua-cao":
        cap({ front: 0.84, side: 1.72, back: 1.82 }); fringe("wispy");
        tiePoint = P3(0, RY * 0.98, -RZ * 0.78);
        tail(tiePoint, -0.52, 42, 0.13, 0.018); break;
      case "duoi-ngua-thap":
        cap({ front: 0.86, back: 1.95 }); fringe("center");
        tiePoint = P3(0, -0.015 * u, -RZ * 1.02);
        tail(tiePoint, -0.5, 38, 0.05, 0.012); break;
      case "bui-cao":
        cap({ front: 0.84, side: 1.7, back: 1.85 }); fringe("wispy");
        tiePoint = P3(0, RY * 1.12, -RZ * 0.28); bunAt(tiePoint, 0.052); break;
      case "bui-thap":
        cap({ front: 0.86, back: 1.95 }); fringe("center");
        tiePoint = P3(0, 0.005 * u, -RZ * 1.08); bunAt(tiePoint, 0.05, 0.9); break;
      case "thang-dai":
        cap({ front: 0.9, back: 2.0 }); fringe("center");
        hanging({ endY: -0.56, count: 80, wave: 0.003, flare: 0.1 }); break;
      case "song-dai":
        cap({ front: 0.9, back: 2.0 }); fringe("curtain");
        hanging({ endY: -0.5, count: 82, wave: 0.026, flare: 0.24, width: 0.023 }); break;
      case "xoan-dai":
        cap({ front: 0.92, back: 2.0, inflate: 1.08 }); fringe("curtain");
        hanging({ endY: -0.44, count: 96, wave: 0.012, curl: 0.016, flare: 0.3, width: 0.016 }); break;
      case "mai-bang":
        cap({ front: 0.94, back: 2.0 }); fringe("full");
        hanging({ endY: -0.52, count: 76, wave: 0.008, flare: 0.13 }); break;
      case "lob":
        cap({ front: 0.9, back: 2.05 }); fringe("curtain");
        hanging({ endY: -0.235, count: 76, wave: 0.014, flare: 0.18 }); break;
      case "bob":
        cap({ front: 0.92, back: 2.08 }); fringe("full");
        hanging({ endY: -0.145, count: 80, wave: 0.004, flare: 0.14 }); break;
      case "pixie":
        cap({ front: 0.95, side: 1.62, back: 1.78 }); fringe("side");
        shortLocks({ dir: 0.7, lift: 0.016, count: 80, messy: 0.03 }); break;
      case "wolf":
        cap({ front: 0.94, back: 2.0, inflate: 1.07 }); fringe("curtain");
        hanging({ endY: -0.2, count: 70, wave: 0.02, flare: 0.3, width: 0.018 });
        shortLocks({ lift: 0.03, count: 60, messy: 0.05 }); break;
      case "two-block": {
        // hai bên/gáy cắt sát, đỉnh dày textured nhiều lọn chồng lớp
        cap({ front: 0.96, side: 1.66, back: 1.82, shavedSides: true, inflate: 1.05, topLift: 0.012 });
        shortLocks({ lift: 0.02, count: 95, messy: 0.028 });
        for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) // mái trước rủ textured
          lock([ell(sd * (0.12 + i * 0.09), 0.42, 1.08), ell(sd * (0.16 + i * 0.1), 0.86, 1.1),
            P3(sd * (0.012 + i * 0.011) * u, (0.042 - i * 0.003) * u, RZ * 1.0)], 0.014 * u, P3(sd * 0.3, 0, 1).normalize());
        break;
      }
      case "curtain":
        cap({ front: 0.99, side: 1.76, back: 1.92 }); fringe("curtain");
        hanging({ endY: -0.055, count: 40, azFrom: 0.95, wave: 0.008, flare: 0.1, frontLocks: false });
        shortLocks({ lift: 0.022, count: 55 }); break;
      case "undercut":
        cap({ front: 0.9, side: 1.78, back: 1.9, shavedSides: true });
        shortLocks({ dir: 0.35, lift: 0.04, count: 95 }); break;
      case "slick-back":
        cap({ front: 0.98, side: 1.76, back: 1.94, inflate: 1.035 });
        shortLocks({ lift: 0.01, count: 80, messy: 0.004 }); break;
      case "side-part":
        cap({ front: 0.99, side: 1.76, back: 1.92 }); fringe("side");
        shortLocks({ dir: 0.8, lift: 0.024, count: 85 }); break;
      case "messy":
        cap({ front: 0.94, side: 1.8, back: 1.95, inflate: 1.06 }); fringe("wispy");
        shortLocks({ lift: 0.034, count: 115, messy: 0.07 }); break;
      case "spiky":
        cap({ front: 0.92, side: 1.7, back: 1.85, shavedSides: true });
        shortLocks({ lift: 0.05, count: 105, messy: 0.04, spiky: true }); break;
      case "manbun":
        cap({ front: 0.84, side: 1.7, back: 1.85 });
        tiePoint = P3(0, RY * 0.9, -RZ * 0.72); bunAt(tiePoint, 0.042, 0.9);
        shortLocks({ lift: 0.008, count: 45, messy: 0.015 }); break;
      case "mohawk": {
        cap({ front: 0.95, side: 1.7, back: 1.85, inflate: 0.998 });
        for (let i = 0; i < 70; i++) {
          const t = rnd(), p = 0.15 + t * 1.5, az = t > 0.5 ? Math.PI : 0;
          const rootP = ell(az + (rnd() - 0.5) * 0.22, t > 0.5 ? p - 0.75 : p, 1.03);
          lock([rootP, P3(rootP.x * 0.4, rootP.y + 0.07 * u, rootP.z - 0.02 * u), P3(0, rootP.y + 0.115 * u, rootP.z - 0.055 * u)],
            0.02 * u, P3(1, 0, 0));
        }
        break;
      }
      case "afro": {
        cap({ front: 0.95, side: 1.8, back: 1.95, inflate: 1.34, topLift: 0.03 });
        for (let i = 0; i < 130; i++) {
          const az = rnd() * Math.PI * 2, p = 0.1 + rnd() * 1.55;
          if (Math.cos(az) > 0.55 && p > 0.95) continue;
          const r0 = ell(az, p, 1.3), dir = P3(Math.sin(az), Math.cos(p) * 1.4, Math.cos(az)).normalize();
          lock([r0, r0.clone().addScaledVector(dir, 0.028 * u).add(P3((rnd() - .5) * .02 * u, 0, (rnd() - .5) * .02 * u)),
            r0.clone().addScaledVector(dir, 0.045 * u)], 0.016 * u, dir);
        }
        break;
      }
      case "buzz":
        cap({ front: 0.96, side: 1.72, back: 1.88, inflate: 0.998 }); break;
      default:
        cap({}); fringe("curtain"); hanging({ endY: -0.48, count: 72, wave: 0.014, flare: 0.16 });
    }
    if (positions.length) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices); geo.computeVertexNormals();
      const cards = new THREE.Mesh(geo, cardMat);
      cards.castShadow = true;
      hairGroup.add(cards);
    }

    /* phụ kiện tiên hiệp */
    const gold = new THREE.MeshStandardMaterial({ color: "#c8a24a", roughness: 0.24, metalness: 0.9 });
    const jade = new THREE.MeshStandardMaterial({ color: "#7fb8a4", roughness: 0.18, metalness: 0.05 });
    const red = new THREE.MeshStandardMaterial({ color: "#a51f2e", roughness: 0.62, side: THREE.DoubleSide });
    const acc = a.accessory ?? "none";
    const beadChain = (from: THREE.Vector3, len: number, mat: THREE.Material) => {
      for (let i = 0; i < 6; i++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.006 * u, 12, 10), mat);
        b.position.set(from.x + Math.sin(i * 1.2) * 0.004 * u, from.y - (i / 5) * len * u, from.z);
        hairGroup.add(b);
      }
      const drop = new THREE.Mesh(new THREE.ConeGeometry(0.009 * u, 0.035 * u, 14), red);
      drop.position.set(from.x, from.y - len * u - 0.02 * u, from.z); drop.rotation.x = Math.PI;
      hairGroup.add(drop);
    };
    if (acc === "hairpin") {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.003 * u, 0.0012 * u, 0.17 * u, 10), gold);
      pin.position.copy(tiePoint).add(P3(0.01 * u, 0.012 * u, 0));
      pin.rotation.set(0.25, 0, 1.85);
      hairGroup.add(pin);
      const headJade = new THREE.Mesh(new THREE.SphereGeometry(0.014 * u, 18, 14), jade);
      headJade.position.copy(tiePoint).add(P3(0.085 * u, 0.03 * u, 0.01 * u));
      hairGroup.add(headJade);
      const flower = new THREE.Group();
      for (let i = 0; i < 5; i++) {
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.013 * u, 12, 8),
          new THREE.MeshStandardMaterial({ color: "#e8a7b8", roughness: 0.5 }));
        petal.scale.set(1, 0.45, 0.62);
        petal.position.set(Math.cos(i / 5 * 6.28) * 0.014 * u, Math.sin(i / 5 * 6.28) * 0.014 * u, 0);
        petal.rotation.z = i / 5 * 6.28;
        flower.add(petal);
      }
      flower.position.copy(headJade.position).add(P3(-0.012 * u, 0.014 * u, 0.012 * u));
      hairGroup.add(flower);
      beadChain(headJade.position.clone().add(P3(0.008 * u, -0.01 * u, 0.008 * u)), 0.085, jade);
    } else if (acc === "ribbon") {
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.016 * u, 14, 10), red);
      knot.position.copy(tiePoint).add(P3(0, 0.018 * u, -0.01 * u)); hairGroup.add(knot);
      for (const s of [-1, 1]) {
        const loop = new THREE.Mesh(new THREE.TorusGeometry(0.032 * u, 0.011 * u, 8, 24), red);
        loop.position.copy(knot.position).add(P3(s * 0.038 * u, 0.014 * u, 0));
        loop.scale.set(1.25, 0.72, 0.4); loop.rotation.z = s * 0.45;
        hairGroup.add(loop);
        const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.032 * u, 0.34 * u, 1, 12), red);
        const pa = strip.geometry.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < pa.count; i++) {
          const y = pa.getY(i), t = 0.5 - y / (0.34 * u);
          pa.setZ(i, Math.sin(t * 7 + s) * 0.018 * u * t - t * 0.03 * u);
          pa.setX(i, pa.getX(i) + s * t * 0.035 * u);
        }
        strip.geometry.computeVertexNormals();
        strip.position.copy(knot.position).add(P3(s * 0.02 * u, -0.17 * u, -0.02 * u));
        hairGroup.add(strip);
      }
    } else if (acc === "crown") {
      const band = new THREE.Mesh(new THREE.TorusGeometry(RX * 0.92, 0.007 * u, 10, 48), gold);
      band.position.y = RY * 0.62; band.rotation.x = Math.PI / 2 - 0.18; band.scale.set(1, 1.08, 1);
      hairGroup.add(band);
      for (let i = -3; i <= 3; i++) {
        const az = i * 0.34;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.011 * u, (0.055 - Math.abs(i) * 0.007) * u, 10), gold);
        spike.position.set(Math.sin(az) * RX * 0.92, RY * 0.68 + 0.02 * u, Math.cos(az) * RZ * 0.95);
        spike.rotation.z = -Math.sin(az) * 0.35;
        hairGroup.add(spike);
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.009 * u),
          new THREE.MeshStandardMaterial({ color: i === 0 ? "#c22a3a" : "#7fb8a4", roughness: 0.12, metalness: 0.2 }));
        gem.position.copy(spike.position).add(P3(0, -0.018 * u, 0.008 * u));
        hairGroup.add(gem);
      }
      beadChain(P3(RX * 0.9, RY * 0.55, RZ * 0.25), 0.07, gold);
      beadChain(P3(-RX * 0.9, RY * 0.55, RZ * 0.25), 0.07, gold);
    } else if (acc === "flower") {
      for (const [ox, oy, sc] of [[0, 0, 1], [0.035, -0.025, 0.72], [-0.028, -0.035, 0.6]] as const) {
        const flower = new THREE.Group();
        for (let i = 0; i < 6; i++) {
          const petal = new THREE.Mesh(new THREE.SphereGeometry(0.016 * u * sc, 12, 8),
            new THREE.MeshStandardMaterial({ color: "#f0b8c4", roughness: 0.55 }));
          petal.scale.set(1.15, 0.5, 0.55);
          petal.position.set(Math.cos(i / 6 * 6.28) * 0.016 * u * sc, Math.sin(i / 6 * 6.28) * 0.016 * u * sc, 0);
          petal.rotation.z = i / 6 * 6.28;
          flower.add(petal);
        }
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.008 * u * sc, 12, 10), gold);
        flower.add(core);
        flower.position.set(RX * 0.78 + ox * u, RY * 0.72 + oy * u, RZ * 0.52);
        flower.rotation.y = 0.7;
        hairGroup.add(flower);
      }
    } else if (acc === "jade") {
      const chain = new THREE.Mesh(new THREE.TorusGeometry(RX * 0.99, 0.0022 * u, 6, 48), gold);
      chain.position.y = RY * 0.42; chain.rotation.x = Math.PI / 2 - 0.28;
      hairGroup.add(chain);
      const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.013 * u), jade);
      drop.scale.set(0.72, 1.5, 0.5);
      drop.position.set(0, RY * 0.3, RZ * 1.02);
      hairGroup.add(drop);
    }
    if (acc === "earrings" || acc === "crown") for (const s of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.013 * u, 0.0025 * u, 8, 24), gold);
      ring.position.set(s * RX * 1.0, -0.062 * u, 0.005 * u);
      hairGroup.add(ring);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.008 * u), jade);
      gem.position.set(s * RX * 1.0, -0.085 * u, 0.005 * u); gem.scale.y = 1.6;
      hairGroup.add(gem);
    }
    if (a.glasses || opts.age >= 65) { // kính lão từ 65
      const grp = new THREE.Group();
      const frame = new THREE.MeshStandardMaterial({ color: "#191a1e", roughness: 0.32, metalness: 0.55 });
      const lens = new THREE.MeshPhysicalMaterial({ color: "#cfe4ea", roughness: 0.06, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
      for (const s of [-1, 1]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.027 * u, 0.0026 * u, 10, 40), frame);
        ring.position.x = s * 0.033 * u; ring.scale.set(1.18, 0.94, 1); grp.add(ring);
        const glass = new THREE.Mesh(new THREE.CircleGeometry(0.026 * u, 32), lens);
        glass.position.x = s * 0.033 * u; glass.scale.set(1.18, 0.94, 1); grp.add(glass);
        const temple = new THREE.Mesh(new THREE.BoxGeometry(0.0035 * u, 0.0035 * u, 0.125 * u), frame);
        temple.position.set(s * 0.066 * u, 0.008 * u, -0.06 * u); grp.add(temple);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.02 * u, 0.0035 * u, 0.0035 * u), frame);
      bridge.position.y = 0.006 * u; grp.add(bridge);
      grp.position.set(0, -0.014 * u, RZ * 0.86);
      hairGroup.add(grp);
    }
  }

  /* ---------------- trang phục tiên hiệp nguyên bản ---------------- */
  let robeParts: THREE.Object3D[] = [], robeKey = "";
  function brocade(main: string, trim: string) {
    const key = `robe|${main}|${trim}`;
    const hit = texCache.get(key); if (hit) return hit;
    const c = document.createElement("canvas"); c.width = c.height = 512;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = main; ctx.fillRect(0, 0, 512, 512);
    const rnd = seeded(4099);
    for (let i = 0; i < 2600; i++) { // vân vải
      ctx.globalAlpha = 0.035 + rnd() * 0.05;
      ctx.fillStyle = rnd() > 0.5 ? "#ffffff" : "#000000";
      ctx.fillRect(rnd() * 512, rnd() * 512, 7 + rnd() * 16, 1.1);
    }
    ctx.globalAlpha = 0.5; ctx.strokeStyle = trim; ctx.lineWidth = 1.6;
    for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 4; gx++) {
      const x = gx * 128 + (gy % 2) * 64, y = gy * 128 + 64;
      for (let k = 0; k < 3; k++) { // vân mây cách điệu
        ctx.beginPath();
        ctx.arc(x + k * 17 - 17, y + (k % 2) * 12, 15 - k * 3, Math.PI * 0.15, Math.PI * 1.65);
        ctx.stroke();
      }
      ctx.save(); ctx.translate(x + 42, y + 38); ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-9, -9, 18, 18); ctx.restore();
    }
    ctx.globalAlpha = 1;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2);
    texCache.set(key, t);
    return t;
  }
  function fabricTexture(kind: string, main: string, trim: string) {
    if (kind === "robe") return brocade(main, trim);
    const key = `fabric|${kind}|${main}`;
    const hit = texCache.get(key); if (hit) return hit;
    const c = document.createElement("canvas"); c.width = c.height = 512;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = main; ctx.fillRect(0, 0, 512, 512);
    const rnd = seeded(kind === "gown" ? 7331 : 517);
    for (let i = 0; i < 3400; i++) { // sợi vải chiffon / dạ
      ctx.globalAlpha = 0.03 + rnd() * 0.05;
      ctx.fillStyle = rnd() > 0.5 ? "#ffffff" : "#6a5a3a";
      ctx.fillRect(rnd() * 512, rnd() * 512, 1.1, 6 + rnd() * 14);
    }
    ctx.globalAlpha = 1;
    if (kind === "leather") { // vân da sần + nếp gấp bóng nhẹ
      for (let i = 0; i < 9000; i++) {
        ctx.globalAlpha = 0.05 + rnd() * 0.12;
        ctx.fillStyle = rnd() > 0.52 ? "#8b8f9a" : "#000000";
        ctx.beginPath(); ctx.ellipse(rnd() * 512, rnd() * 512, 1 + rnd() * 3.2, 0.7 + rnd() * 1.8, rnd() * 3.2, 0, 7); ctx.fill();
      }
      ctx.lineCap = "round";
      for (let i = 0; i < 46; i++) {
        ctx.globalAlpha = 0.05 + rnd() * 0.08; ctx.strokeStyle = rnd() > 0.5 ? "#aab0bd" : "#000000";
        ctx.lineWidth = 0.8 + rnd() * 1.6;
        const x = rnd() * 512, y = rnd() * 512;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + 40 - rnd() * 80, y + 30, x + 70 - rnd() * 60, y + 80, x + 30 - rnd() * 90, y + 130); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (kind === "knit") { // mũi len
      ctx.lineWidth = 1.6;
      for (let y = 0; y < 512; y += 7) for (let x = 0; x < 512; x += 9) {
        ctx.globalAlpha = 0.16; ctx.strokeStyle = (x + y) % 18 ? "#ffffff" : "#000000";
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4.5, y + 6); ctx.lineTo(x + 9, y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (kind === "gown") { // hoa vườn nguyên bản: cánh, nhụy, lá
      const petals = ["#c96a7a", "#e0a0a8", "#b94a5e", "#e8c98a", "#a86a9a", "#d88a5e"];
      for (let i = 0; i < 130; i++) {
        const x = rnd() * 512, y = rnd() * 512, r = 7 + rnd() * 17;
        ctx.save(); ctx.translate(x, y); ctx.rotate(rnd() * 6.3);
        ctx.fillStyle = "rgba(90,112,74,.75)";
        for (let k = 0; k < 3; k++) { ctx.save(); ctx.rotate(k * 2.1 + .6); ctx.beginPath(); ctx.ellipse(r * 1.15, 0, r * .85, r * .3, 0, 0, 7); ctx.fill(); ctx.restore(); }
        const col = petals[Math.floor(rnd() * petals.length)]!;
        for (let k = 0; k < 6; k++) {
          ctx.save(); ctx.rotate(k * Math.PI / 3);
          ctx.fillStyle = col; ctx.globalAlpha = .88;
          ctx.beginPath(); ctx.ellipse(r * .62, 0, r * .66, r * .38, 0, 0, 7); ctx.fill();
          ctx.globalAlpha = .35; ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.ellipse(r * .5, 0, r * .4, r * .18, 0, 0, 7); ctx.fill();
          ctx.restore();
        }
        ctx.globalAlpha = 1; ctx.fillStyle = "#8a5a2e";
        ctx.beginPath(); ctx.arc(0, 0, r * .22, 0, 7); ctx.fill();
        ctx.restore();
      }
    }
    if (kind === "short") { // bèo nhún: dải sóng ngang
      for (let y = 0; y < 512; y += 42) {
        const gr = ctx.createLinearGradient(0, y, 0, y + 42);
        gr.addColorStop(0, "rgba(255,255,255,.5)"); gr.addColorStop(.55, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(150,100,10,.35)");
        ctx.fillStyle = gr; ctx.fillRect(0, y, 512, 42);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(kind === "gown" ? 2.4 : 3, 2);
    texCache.set(key, t);
    return t;
  }
  /* Bộ hiện đại theo mẫu game asset. Không chồng ống hình học lên người:
     sơn lại chính mesh trang phục thật của model theo vùng cơ thể (giữ
     normal map, nếp vải, đường may và dáng cử động), rồi gắn chi tiết thật
     lên xương: cổ đứng, khóa kéo kim loại, túi hộp cargo, sneaker chunky.
     Từ 60 tuổi cùng bộ này thành cardigan + sơ mi + quần âu + giày êm. */
  let paintedBody = false;
  const originalBodyMap = (bodyMat as THREE.MeshStandardMaterial | null)?.map ?? null;
  function restoreBody() {
    if (!paintedBody || !bodyMat) return;
    paintedBody = false;
    bodyMat.map = originalBodyMap; bodyMat.vertexColors = false;
    bodyMat.roughness = 0.8; bodyMat.needsUpdate = true;
  }
  function buildModern(a: Appearance, jacketColor: string) {
    const elder = opts.age >= 60;
    root.updateMatrixWorld(true);
    const local = (n: string) => root.worldToLocal(world(bone(n)).clone());
    const neck = local("Neck"), pelvis = local("Pelvis");
    const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const metal = new THREE.MeshStandardMaterial({ color: "#c3c8d1", roughness: 0.22, metalness: 0.92 });
    const darkTrim = new THREE.MeshStandardMaterial({ color: elder ? "#323947" : "#101116", roughness: 0.5, side: THREE.DoubleSide });

    /* --- sơn vùng trang phục trên mesh thật (hệ tọa độ geometry chuẩn hóa:
       hông ~0.05, vai ~0.62, tay T-pose |x| lớn, chân y âm) --- */
    if (body && bodyMat) {
      const { base, pos } = body;
      const C = {
        outer: new THREE.Color(elder ? "#424a5e" : jacketColor),
        inner: new THREE.Color(elder ? "#d7dde7" : "#edeae2"),
        pants: new THREE.Color(elder ? "#45474e" : "#2e3037"),
        skin: new THREE.Color(a.skin),
        shoe: new THREE.Color(elder ? "#5a4433" : "#e8e5dd"),
        shoeDark: new THREE.Color(elder ? "#3d2d21" : "#17181d"),
      };
      const colors = new Float32Array(pos.count * 3);
      // bàn tay/ngón theo trọng số xương thật, không đoán tọa độ
      const skinned = body.mesh as THREE.SkinnedMesh;
      const handBones = new Set((skinned.skeleton?.bones ?? []).map((b, i) => /hand|finger|thumb|index|middle|ring|pinky/i.test(b.name) ? i : -1).filter(i => i >= 0));
      const sIdx = body.mesh.geometry.getAttribute("skinIndex") as THREE.BufferAttribute | undefined;
      const sW = body.mesh.geometry.getAttribute("skinWeight") as THREE.BufferAttribute | undefined;
      const isHand = (i: number) => {
        if (!sIdx || !sW) return false;
        let best = -1, bw = 0;
        for (let k = 0; k < 4; k++) { const w = sW.getComponent(i, k); if (w > bw) { bw = w; best = sIdx.getComponent(i, k); } }
        return handBones.has(best);
      };
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3]!, y = base[i * 3 + 1]!, z = base[i * 3 + 2]!;
        const ax = Math.abs(x);
        let c: THREE.Color;
        const teeHalf = 0.074 - Math.max(0, y - 0.54) * 0.2; // đo ảnh mẫu: thun lộ ~15% bề ngang thân
        if (y < -0.9) c = C.shoe; // giày gốc ẩn trong sneaker trắng         // giày gốc trong sneaker
        else if (isHand(i) || (y > 0.665 && ax < 0.1)) c = C.skin; // tay + cổ
        else if (z > 0.038 && ax < teeHalf && y > 0.13 && y < 0.665) c = C.inner; // thun/sơ mi trước
        else if (y < (elder ? 0.09 : 0.15) && ax < 0.3) c = C.pants;              // cargo/quần âu, áo cropped
        else c = C.outer;                                                          // áo da/cardigan + tay áo
        // bóng vải nhẹ theo hướng để da không phẳng lì
        const shade = 0.94 + clamp(z, -0.15, 0.15) * 0.35;
        colors[i * 3] = c.r * shade; colors[i * 3 + 1] = c.g * shade; colors[i * 3 + 2] = c.b * shade;
      }
      body.mesh.geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      bodyMat.map = null; bodyMat.vertexColors = true;
      bodyMat.roughness = elder ? 0.88 : 0.58; bodyMat.metalness = elder ? 0 : 0.05;
      bodyMat.envMapIntensity = elder ? 0.5 : 0.9;
      bodyMat.needsUpdate = true;
      paintedBody = true;
    }

    const grp = new THREE.Group();
    const tube = (from: THREE.Vector3, to: THREE.Vector3, r: number, mat: THREE.Material) => {
      const dir = to.clone().sub(from), len = Math.max(0.001, dir.length());
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8, 1), mat);
      m.position.copy(from).add(to).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(P(0, 1, 0), dir.normalize().negate());
      return m;
    };
    for (const s of [-1, 1]) {
      if (elder) {
        for (let i = 0; i < 5; i++) {
          const b = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 12, 10),
            new THREE.MeshStandardMaterial({ color: "#22252c", roughness: 0.35 }));
          b.scale.z = 0.55;
          b.position.set(s * 0.082, neck.y - 0.1 - i * 0.082, 0.132 - i * 0.003);
          grp.add(b);
        }
      } else {
        // khóa kéo hai mép áo mở + đầu khóa buông
        grp.add(tube(P(s * 0.078, neck.y - 0.035, 0.13), P(s * 0.086, pelvis.y + 0.145, 0.128), 0.0042, metal));
        const pull = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.034, 0.004), metal);
        pull.position.set(s * 0.086, pelvis.y + 0.115, 0.136); pull.rotation.x = 0.15; grp.add(pull);
        // túi khóa ngực dọc + túi hông chéo
        grp.add(tube(P(s * 0.126, neck.y - 0.12, 0.108), P(s * 0.128, neck.y - 0.23, 0.106), 0.0036, metal));
        const zp = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.026, 0.004), metal);
        zp.position.set(s * 0.126, neck.y - 0.135, 0.116); grp.add(zp);
        grp.add(tube(P(s * 0.148, pelvis.y + 0.275, 0.088), P(s * 0.126, pelvis.y + 0.19, 0.106), 0.0036, metal));
        const snap = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 10), metal);
        snap.scale.z = 0.5; snap.position.set(s * 0.06, neck.y + 0.045, 0.07); grp.add(snap);
      }
    }
    root.add(grp);
    robeParts.push(grp);

    // túi hộp cargo + sneaker gắn xương thật
    root.updateMatrixWorld(true);
    for (const s of ["L", "R"]) {
      const sign = s === "L" ? 1 : -1;
      const thigh = bone(`${s}Thigh`), calf = bone(`${s}Calf`), foot = bone(`${s}Foot`);
      if (!thigh || !calf || !foot) continue;
      const tW = world(thigh), cW = world(calf), fW = world(foot);
      if (!elder) {
        const pantsMat = new THREE.MeshStandardMaterial({ map: fabricTexture("twill", "#2e3037", "#2e3037"), roughness: 0.85 });
        const dir = cW.clone().sub(tW).normalize();
        const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.034 * u, 0.15 * u, 0.105 * u), pantsMat);
        pocket.position.copy(tW.clone().lerp(cW, 0.56).add(P(sign * 0.074 * u, 0, 0.014 * u)));
        pocket.quaternion.setFromUnitVectors(P(0, 1, 0), dir.clone().negate());
        pocket.castShadow = true;
        thigh.attach(pocket); robeParts.push(pocket);
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.04 * u, 0.046 * u, 0.112 * u), darkTrim);
        flap.position.copy(tW.clone().lerp(cW, 0.41).add(P(sign * 0.076 * u, 0, 0.014 * u)));
        flap.quaternion.copy(pocket.quaternion);
        thigh.attach(flap); robeParts.push(flap);
        const snap = new THREE.Mesh(new THREE.SphereGeometry(0.008 * u, 12, 10), metal);
        snap.position.copy(tW.clone().lerp(cW, 0.43).add(P(sign * 0.099 * u, 0, 0.014 * u)));
        thigh.attach(snap); robeParts.push(snap);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.038 * u, 0.02 * u, 0.11 * u), darkTrim);
        strap.position.copy(tW.clone().lerp(cW, 0.68).add(P(sign * 0.076 * u, 0, 0.014 * u)));
        strap.quaternion.copy(pocket.quaternion);
        thigh.attach(strap); robeParts.push(strap);
      }
      // sneaker chunky trắng–đen / giày êm khi cao tuổi
      const shoe = new THREE.Group();
      const white = new THREE.MeshStandardMaterial({ color: elder ? "#5a4433" : "#f2f0ea", roughness: 0.55 });
      const black = new THREE.MeshStandardMaterial({ color: elder ? "#3d2d21" : "#17181d", roughness: 0.5 });
      const soleH = elder ? 0.024 : 0.042;
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.096 * u, soleH * u, 0.262 * u), white);
      sole.position.set(0, soleH * u / 2, 0.025 * u); sole.castShadow = true; shoe.add(sole);
      const outsole = new THREE.Mesh(new THREE.BoxGeometry(0.098 * u, 0.01 * u, 0.266 * u), black);
      outsole.position.set(0, 0.005 * u, 0.025 * u); shoe.add(outsole);
      const upperShoe = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), white);
      upperShoe.scale.set(0.055 * u, (elder ? 0.04 : 0.048) * u, 0.14 * u);
      upperShoe.position.set(0, (soleH + 0.022) * u, 0.018 * u); upperShoe.castShadow = true; shoe.add(upperShoe);
      const toe = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), black);
      toe.scale.set(0.056 * u, 0.035 * u, 0.072 * u);
      toe.position.set(0, (soleH + 0.012) * u, 0.105 * u); shoe.add(toe);
      const heel = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), black);
      heel.scale.set(0.054 * u, 0.05 * u, 0.058 * u);
      heel.position.set(0, (soleH + 0.028) * u, -0.082 * u); shoe.add(heel);
      if (!elder) {
        for (const sd of [-1, 1]) {
          const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.012 * u, 0.026 * u, 0.13 * u), black);
          wedge.position.set(sd * 0.056 * u, 0.026 * u, -0.02 * u); wedge.rotation.x = 0.12; shoe.add(wedge);
          const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.006 * u, 0.02 * u, 0.16 * u), black);
          stripe.position.set(sd * 0.055 * u, 0.068 * u, 0.01 * u); stripe.rotation.x = -0.18; shoe.add(stripe);
        }
        const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.055 * u, 0.012 * u, 0.11 * u), black);
        tongue.position.set(0, 0.098 * u, -0.005 * u); tongue.rotation.x = 0.42; shoe.add(tongue);
        for (let i = 0; i < 5; i++) {
          const lace = new THREE.Mesh(new THREE.CylinderGeometry(0.004 * u, 0.004 * u, 0.062 * u, 8),
            new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8 }));
          lace.rotation.z = Math.PI / 2;
          lace.position.set(0, (0.082 + i * 0.008) * u, (0.055 - i * 0.024) * u);
          shoe.add(lace);
        }
      }
      shoe.position.set(fW.x, 0.004, fW.z + 0.03 * u);
      foot.attach(shoe); robeParts.push(shoe);
    }
  }

  function buildRobe(a: Appearance) {
    const def = XIANXIA_OUTFITS.find(x => x.id === a.outfit);
    const key = def ? `${def.id}|${a.outfitColor ?? ""}|${bodyOf(a).waist}|${bodyOf(a).hips}` : "";
    if (bodyMat) bodyMat.color.set(!def && a.outfitColor ? new THREE.Color(a.outfitColor).lerp(new THREE.Color("#ffffff"), 0.42) : "#ffffff");
    if (key === robeKey) return;
    robeKey = key;
    robeParts.forEach(p => p.parent?.remove(p));
    robeParts = [];
    if (!def || opts.age < 13) { restoreBody(); return; }
    const main = a.outfitColor || def.main;
    const kind = def.kind ?? "robe";
    if (kind === "leather") { buildModern(a, main); return; }
    restoreBody();
    const fabric = new THREE.MeshStandardMaterial({ map: fabricTexture(kind, main, def.trim), roughness: kind === "robe" ? 0.72 : 0.58, side: THREE.DoubleSide });
    const trimMat = new THREE.MeshStandardMaterial({ color: def.trim, roughness: 0.38, metalness: 0.35, side: THREE.DoubleSide });
    const sashMat = new THREE.MeshStandardMaterial({ color: def.sash, roughness: 0.6, side: THREE.DoubleSide });
    const innerMat = new THREE.MeshStandardMaterial({ color: "#f0eadc", roughness: 0.8, side: THREE.DoubleSide });
    const local = (n: string) => root.worldToLocal(world(bone(n)).clone());
    const neck = local("Neck"), pelvis = local("Pelvis");
    const waistS = 1 + bodyOf(a).waist / 100 * 0.16, hipS = 1 + bodyOf(a).hips / 100 * 0.12;
    const f = opts.female;
    const profile: [number, number][] = [
      [0.355 * hipS, 0.045], [0.325 * hipS, 0.16], [0.27 * hipS, 0.38], [0.225 * hipS, 0.62],
      [0.19 * hipS, pelvis.y - 0.06], [0.172 * hipS, pelvis.y + 0.05],
      [(f ? 0.138 : 0.152) * waistS, pelvis.y + 0.19], [(f ? 0.168 : 0.182), neck.y - 0.17],
      [0.188, neck.y - 0.075], [0.15, neck.y - 0.015], [0.072, neck.y + 0.035],
    ];
    if (kind === "gown") profile.splice(0, profile.length,
      [0.42 * hipS, 0.03], [0.39 * hipS, 0.14], [0.31 * hipS, 0.36], [0.24 * hipS, 0.6],
      [0.195 * hipS, pelvis.y - 0.05], [0.168 * hipS, pelvis.y + 0.06],
      [0.132 * waistS, pelvis.y + 0.2], [0.162, neck.y - 0.18], [0.172, neck.y - 0.09], [0.13, neck.y - 0.03], [0.07, neck.y + 0.02]);
    if (kind === "short") profile.splice(0, profile.length,
      [0.36 * hipS, pelvis.y - 0.34], [0.33 * hipS, pelvis.y - 0.24], [0.26 * hipS, pelvis.y - 0.12],
      [0.185 * hipS, pelvis.y + 0.02], [0.13 * waistS, pelvis.y + 0.2],
      [0.16, neck.y - 0.18], [0.17, neck.y - 0.09], [0.128, neck.y - 0.03], [0.07, neck.y + 0.02]);
    if (kind === "coat") profile.splice(0, profile.length,
      [0.235, 0.3], [0.225, 0.5], [0.205 * hipS, pelvis.y - 0.04], [0.185 * hipS, pelvis.y + 0.08],
      [0.168 * waistS, pelvis.y + 0.22], [0.19, neck.y - 0.16], [0.198, neck.y - 0.07], [0.15, neck.y - 0.01], [0.075, neck.y + 0.04]);
    const grp = new THREE.Group();
    const robe = new THREE.Mesh(
      new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 44), fabric);
    robe.scale.z = 0.74; robe.position.z = -0.012; robe.castShadow = true;
    grp.add(robe);
    // lớp voan ngoài phần tà
    const sheer = new THREE.Mesh(
      new THREE.LatheGeometry(profile.slice(0, 6).map(([r, y]) => new THREE.Vector2(r * 1.045, y + 0.012)), 44, Math.PI * 0.18, Math.PI * 1.64),
      new THREE.MeshStandardMaterial({ color: def.trim, roughness: 0.4, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }));
    sheer.scale.z = 0.76; sheer.position.z = -0.012; sheer.visible = kind === "robe" || kind === "gown";
    grp.add(sheer);
    // viền gấu + cổ giao lĩnh (chéo) + áo trong
    const hem = new THREE.Mesh(new THREE.TorusGeometry(profile[0]![0], 0.008, 8, 48), trimMat);
    hem.rotation.x = Math.PI / 2; hem.scale.set(1, 0.74, 1); hem.position.set(0, 0.055, -0.012);
    grp.add(hem);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.24, 24, 1, true), innerMat);
    inner.position.set(0, neck.y - 0.07, 0.045); inner.scale.z = 0.62; inner.rotation.x = 0.16;
    inner.visible = kind === "robe" || kind === "coat";
    if (kind === "coat") (inner.material as THREE.MeshStandardMaterial).color.set("#23242a");
    if (kind === "short") for (let i = 0; i < 3; i++) { // tầng bèo gấu váy
      const ruffle = new THREE.Mesh(new THREE.TorusGeometry((0.355 - i * 0.028) * hipS, 0.02, 8, 52),
        new THREE.MeshStandardMaterial({ color: i % 2 ? def.trim : main, roughness: 0.55, side: THREE.DoubleSide }));
      ruffle.rotation.x = Math.PI / 2; ruffle.scale.set(1, 0.76, 1);
      ruffle.position.set(0, pelvis.y - 0.33 + i * 0.085, -0.012);
      grp.add(ruffle);
    }
    grp.add(inner);
    for (const s of [-1, 1]) {
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.34, 0.008), trimMat);
      collar.position.set(s * 0.055, neck.y - 0.13, 0.128 - Math.abs(s) * 0.004);
      collar.rotation.set(-0.1, s * 0.28, s * 0.58); collar.visible = kind === "robe" || kind === "coat";
      grp.add(collar);
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.3, 0.006), fabric);
      lapel.position.set(s * 0.085, neck.y - 0.14, 0.122);
      lapel.rotation.set(-0.1, s * 0.34, s * 0.58); lapel.visible = kind === "robe" || kind === "coat";
      grp.add(lapel);
    }
    // đai lưng, nút ngọc, dải lụa buông
    const sash = new THREE.Mesh(new THREE.CylinderGeometry((f ? 0.148 : 0.162) * waistS, (f ? 0.155 : 0.168) * waistS, 0.075, 40, 1, true), sashMat);
    sash.scale.z = 0.76; sash.position.set(0, pelvis.y + 0.185, -0.012);
    grp.add(sash);
    const jadeBuckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.024),
      new THREE.MeshStandardMaterial({ color: "#7fb8a4", roughness: 0.16 }));
    jadeBuckle.scale.set(1.2, 0.8, 0.45);
    jadeBuckle.position.set(0, pelvis.y + 0.185, 0.115 * waistS); jadeBuckle.visible = kind === "robe";
    grp.add(jadeBuckle);
    for (const s of [-1, 1]) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.52, 1, 14), sashMat);
      const pa = strip.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < pa.count; i++) {
        const t = 0.5 - pa.getY(i) / 0.52;
        pa.setZ(i, Math.sin(t * 6 + s * 2) * 0.02 * t + t * 0.05);
        pa.setX(i, pa.getX(i) + s * t * 0.05);
      }
      strip.geometry.computeVertexNormals();
      strip.position.set(s * 0.035, pelvis.y - 0.08, 0.135); strip.visible = kind === "robe";
      grp.add(strip);
    }
    // vân kiên (choàng vai ngắn) cho nữ, giáp vai nhẹ cho nam
    const mantle = new THREE.Mesh(new THREE.ConeGeometry(f ? 0.27 : 0.24, f ? 0.2 : 0.13, 40, 1, true),
      f ? new THREE.MeshStandardMaterial({ map: brocade(def.trim, main), roughness: 0.6, side: THREE.DoubleSide }) : trimMat);
    mantle.position.set(0, neck.y - 0.055, -0.012); mantle.scale.z = 0.72; mantle.visible = kind === "robe";
    grp.add(mantle);
    root.add(grp);
    robeParts.push(grp);
    // tay áo rộng gắn xương cánh tay
    root.updateMatrixWorld(true);
    for (const s of ["L", "R"]) {
      const upper = bone(`${s}UpperArm`), hand = bone(`${s}Hand`);
      if (!upper || !hand) continue;
      const aW = world(upper), bW = world(hand);
      const dir = bW.clone().sub(aW), len = dir.length();
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry((kind === "robe" ? 0.075 : 0.058) * u, (kind === "robe" ? 0.145 : kind === "coat" ? 0.08 : 0.068) * u, len * 1.04, 24, 6, true), fabric);
      const pa = sleeve.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < pa.count; i++) { // miệng tay áo rủ xuống
        const t = 0.5 - pa.getY(i) / (len * 1.04);
        if (t > 0.72) pa.setY(i, pa.getY(i) - (t - 0.72) * 0.1 * u);
      }
      sleeve.geometry.computeVertexNormals();
      sleeve.position.copy(aW).add(bW).multiplyScalar(0.5);
      sleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize().negate());
      sleeve.castShadow = true;
      upper.attach(sleeve);
      robeParts.push(sleeve);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.142 * u, 0.008 * u, 8, 28), trimMat);
      cuff.position.copy(bW);
      cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize());
      upper.attach(cuff);
      robeParts.push(cuff);
    }
  }

  /* ---------------- chuyển động chuẩn Mixamo trên rig sẵn có ---------------- */
  const baseRootY = root.position.y;
  const baseScale = root.scale.clone();
  let current: Appearance | null = null;
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
  const rot = (n: string, axis: THREE.Vector3, angle: number) => { if (angle) bone(n)?.rotateOnWorldAxis(axis, angle); };
  function setMorph(names: string[], value: number) {
    for (const { mesh, dict } of morphMeshes) for (const n of names) {
      const key = Object.keys(dict).find(k => k.toLowerCase().includes(n.toLowerCase()));
      if (key !== undefined && mesh.morphTargetInfluences) mesh.morphTargetInfluences[dict[key]!] = value;
    }
  }
  // điện thoại trong tay + linh khí
  const phone = new THREE.Group();
  {
    const bodyP = new THREE.Mesh(new THREE.BoxGeometry(0.072 * u, 0.148 * u, 0.009 * u),
      new THREE.MeshStandardMaterial({ color: "#14161c", roughness: 0.25, metalness: 0.6 }));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.064 * u, 0.138 * u),
      new THREE.MeshBasicMaterial({ color: "#9fd4e8" }));
    screen.position.z = 0.0055 * u;
    phone.add(bodyP, screen);
    phone.visible = false;
    const hand = bone("RHand");
    if (hand) { phone.position.copy(world(hand)).add(new THREE.Vector3(0, -0.03 * u, 0.03 * u)); phone.rotation.x = -0.5; hand.attach(phone); }
  }
  const qi = new THREE.Group();
  {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 24, 18),
      new THREE.MeshBasicMaterial({ color: "#8fe8d8", transparent: true, opacity: 0.75 }));
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.004, 8, 48),
      new THREE.MeshBasicMaterial({ color: "#c8a24a", transparent: true, opacity: 0.85 }));
    halo.name = "qi-halo";
    qi.add(orb, halo);
    qi.position.set(0, 1.18, 0.34);
    qi.visible = false;
    root.add(qi);
  }

  const mic = new THREE.Group();
  {
    const dark = new THREE.MeshStandardMaterial({ color: "#1b1c20", roughness: 0.35, metalness: 0.6 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.42, 12), dark);
    pole.position.y = 0.71;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.018, 32), dark);
    base.position.y = 0.009;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.042, 24, 18),
      new THREE.MeshStandardMaterial({ color: "#3a3d45", roughness: 0.5, metalness: 0.5 }));
    head.position.set(0, 1.47, 0.02); head.scale.set(0.82, 1.15, 0.82);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.14, 12), dark);
    grip.position.set(0, 1.38, 0.012);
    mic.add(pole, base, head, grip);
    mic.position.set(0.05, 0, 0.34);
    mic.visible = false;
    root.add(mic);
  }

  function postAnimate(t: number, pose: string) {
    root.position.y = baseRootY;
    phone.visible = pose === "phone";
    qi.visible = pose === "sword";
    mic.visible = pose === "singer";
    const f = current ? faceOf(current) : null;
    // biểu cảm nền theo nặn mặt + chuyển động
    const expr: Record<string, [number, number, number, number]> = {
      // [cười, cau mày, miệng buồn, mắt mở to]
      happy: [0.9, 0, 0, 0.35], dance: [0.75, 0, 0, 0.2], photo: [0.65, 0, 0, 0.25],
      talk: [0.42, 0, 0, 0.1], wave: [0.7, 0, 0, 0.2], shy: [0.4, 0.12, 0, -0.2],
      sad: [0, 0.35, 0.8, -0.3], angry: [0, 0.95, 0.35, 0.15], workout: [0.05, 0.5, 0.1, 0],
      sword: [0.12, 0.25, 0, 0.1], phone: [0.18, 0, 0, -0.1], walk: [0.22, 0, 0, 0],
      figure: [0.55, 0, 0, 0.2], singer: [0.7, 0.08, 0, 0.1], "a-pose": [0.1, 0, 0, 0.05],
    };
    const e = expr[pose] ?? [0.24, 0, 0, 0];
    setMorph(["MouthSmileLeft", "MouthSmileRight"], e[0] + (f ? f.mouthCorner / 100 * 0.18 : 0));
    setMorph(["BrowDownLeft", "BrowDownRight"], e[1]);
    setMorph(["MouthFrownLeft", "MouthFrownRight"], e[2]);
    setMorph(["EyeWideLeft", "EyeWideRight"], Math.max(0, e[3] + (f ? f.eyeSize / 100 * 0.22 : 0)));
    setMorph(["EyeSquintLeft", "EyeSquintRight"], Math.max(0, -e[3] * 0.7 + (pose === "angry" ? 0.35 : 0)));
    setMorph(["CheekSquintLeft", "CheekSquintRight"], e[0] * 0.45);
    setMorph(["JawOpen"], pose === "talk" ? Math.max(0, Math.sin(t * 7.3)) * 0.16 + Math.max(0, Math.sin(t * 3.1)) * 0.07 : pose === "happy" ? 0.12 : pose === "singer" ? 0.1 + Math.max(0, Math.sin(t * 2.6)) * 0.22 : 0);

    const arms = (lx: number, rx: number, lz = 0, rz = 0, le = 0, re = 0) => {
      rot("LUpperArm", X, lx); rot("RUpperArm", X, rx);
      rot("LUpperArm", Z, lz); rot("RUpperArm", Z, rz);
      rot("LForearm", X, le); rot("RForearm", X, re);
    };
    const legs = (lx: number, rx: number, lk = 0, rk = 0, lz = 0, rz = 0) => {
      rot("LThigh", X, lx); rot("RThigh", X, rx);
      rot("LCalf", X, lk); rot("RCalf", X, rk);
      rot("LThigh", Z, lz); rot("RThigh", Z, rz);
    };
    if (pose === "walk") {
      const w = t * 5.4, s = Math.sin(w), c = Math.cos(w);
      legs(-s * 0.58, s * 0.58, Math.max(0, -c) * 0.85 + 0.08, Math.max(0, c) * 0.85 + 0.08);
      rot("LFoot", X, s * 0.3); rot("RFoot", X, -s * 0.3);
      arms(s * 0.42, -s * 0.42, 0.05, -0.05, -0.35 - Math.max(0, s) * 0.25, -0.35 - Math.max(0, -s) * 0.25);
      rot("Pelvis", Y, s * 0.09); rot("Spine2", Y, -s * 0.11); rot("Spine1", X, 0.07);
      rot("Head", Y, s * 0.05);
      root.position.y = baseRootY + Math.abs(c) * 0.022 * u - 0.012 * u;
    } else if (pose === "sit") {
      root.position.y = baseRootY - 0.43 * u;
      legs(-1.42, -1.36, 1.38, 1.3, 0.07, -0.07);
      rot("Spine1", X, 0.1); rot("Head", X, -0.06);
      arms(-0.32, -0.28, 0.1, -0.1, -0.72, -0.85);
    } else if (pose === "phone") {
      rot("Head", X, 0.42 + Math.sin(t * 0.8) * 0.03); rot("Neck", X, 0.14); rot("Spine2", X, 0.1);
      arms(0.08, -0.42, 0.06, -0.16, -0.3, -1.42 + Math.sin(t * 2.4) * 0.05);
      rot("RHand", X, -0.4);
      legs(-0.06, 0.1, 0.1, 0.16);
    } else if (pose === "workout") {
      const s = (Math.sin(t * 2.3) + 1) / 2;
      root.position.y = baseRootY - s * 0.3 * u;
      legs(-1.05 * s - 0.05, -1.05 * s - 0.05, 1.25 * s + 0.08, 1.25 * s + 0.08, 0.14, -0.14);
      rot("Spine1", X, 0.38 * s); rot("Head", X, -0.22 * s);
      arms(-1.25 * s - 0.15, -1.25 * s - 0.15, 0.08, -0.08, -0.12, -0.12);
    } else if (pose === "dance") {
      const w = t * 4.6, s = Math.sin(w), c = Math.cos(w);
      root.position.y = baseRootY + Math.abs(Math.sin(w * 1.0)) * 0.035 * u - 0.02 * u;
      rot("Pelvis", Y, s * 0.22); rot("Pelvis", Z, c * 0.1);
      rot("Spine2", Y, -s * 0.18); rot("Spine2", Z, s * 0.12);
      rot("Head", Z, c * 0.16); rot("Head", Y, s * 0.2);
      arms(-0.7 + s * 0.8, -0.7 - s * 0.8, 0.75 + c * 0.35, -0.75 + c * 0.35, -0.7 - c * 0.5, -0.7 + c * 0.5);
      legs(-0.18 + s * 0.22, -0.18 - s * 0.22, 0.32 + Math.max(0, c) * 0.3, 0.32 + Math.max(0, -c) * 0.3, 0.12, -0.12);
    } else if (pose === "shy") {
      rot("Head", X, 0.3); rot("Head", Z, 0.18); rot("Head", Y, -0.22 + Math.sin(t * 0.7) * 0.06);
      rot("Spine2", X, 0.14); rot("LClavicle", Z, -0.12); rot("RClavicle", Z, 0.12);
      arms(-0.38, -0.42, -0.18, 0.18, -1.15, -1.25);
      legs(-0.05, 0.04, 0.12, 0.08, -0.09, 0.09);
      root.position.y = baseRootY + Math.sin(t * 1.6) * 0.006 * u;
    } else if (pose === "happy") {
      const s = Math.abs(Math.sin(t * 3.4));
      root.position.y = baseRootY + s * 0.045 * u;
      arms(-0.5 - s * 0.5, -0.5 - s * 0.5, 0.85, -0.85, -0.45, -0.45);
      rot("Head", X, -0.12); rot("Spine2", X, -0.06);
      legs(-0.08, 0.06, 0.18 * (1 - s), 0.14 * (1 - s), 0.08, -0.08);
    } else if (pose === "sad") {
      rot("Head", X, 0.46); rot("Neck", X, 0.16); rot("Spine2", X, 0.24); rot("Spine1", X, 0.12);
      arms(0.12, 0.14, -0.05, 0.05, -0.16, -0.2);
      root.position.y = baseRootY - 0.018 * u + Math.sin(t * 1.1) * 0.004 * u;
    } else if (pose === "angry") {
      rot("Spine2", X, 0.16); rot("Head", X, 0.08 + Math.sin(t * 5) * 0.015); rot("Head", Y, Math.sin(t * 1.3) * 0.08);
      arms(-0.28, -0.34, 0.22, -0.22, -1.25, -1.35);
      legs(-0.14, 0.12, 0.2, 0.16, 0.13, -0.13);
      root.position.y = baseRootY - 0.02 * u;
    } else if (pose === "photo") {
      rot("Pelvis", Y, 0.34); rot("Spine2", Y, -0.26); rot("Spine2", Z, 0.07);
      rot("Head", Z, 0.14); rot("Head", Y, -0.1); rot("Head", X, -0.05);
      arms(-0.25, 0.22, 0.32, -0.62, -1.5, -1.05);
      rot("LHand", Z, 0.5);
      legs(-0.24, 0.14, 0.3, 0.08, 0.05, -0.16);
    } else if (pose === "sword") {
      const s = Math.sin(t * 1.5);
      root.position.y = baseRootY - 0.07 * u + s * 0.01 * u;
      legs(-0.42, 0.3, 0.55, 0.22, 0.16, -0.16);
      rot("Pelvis", Y, 0.3); rot("Spine2", Y, -0.18); rot("Head", Y, -0.08);
      arms(-0.95 + s * 0.12, -0.8 - s * 0.12, -0.1, 0.1, -0.85, -1.0);
      qi.rotation.y = t * 1.6;
      const halo = qi.getObjectByName("qi-halo");
      if (halo) { halo.rotation.x = t * 2.2; halo.rotation.y = t * 1.3; }
      qi.scale.setScalar(1 + Math.sin(t * 3) * 0.14);
    } else if (pose === "figure") {
      // pose trưng bày figure: hông lệch nhẹ, vai mở, đầu nghiêng dịu, tay buông tự nhiên
      rot("Pelvis", Y, 0.22); rot("Pelvis", Z, 0.05);
      rot("Spine2", Y, -0.17); rot("Spine2", Z, -0.05);
      rot("Head", Z, 0.13); rot("Head", Y, -0.06); rot("Head", X, -0.04 + Math.sin(t * 0.9) * 0.012);
      arms(-0.14, 0.1, 0.2, -0.3, -0.55, -0.9);
      rot("RHand", Z, -0.35); rot("LHand", Z, 0.25);
      legs(-0.16, 0.1, 0.2, 0.06, 0.03, -0.12);
      root.position.y = baseRootY + Math.sin(t * 1.2) * 0.004 * u;
    } else if (pose === "singer") {
      const s = Math.sin(t * 1.7), c = Math.cos(t * 1.7);
      rot("Pelvis", Z, s * 0.06); rot("Spine2", Z, -s * 0.07); rot("Spine2", X, 0.08);
      rot("Head", Z, 0.16 + s * 0.07); rot("Head", X, -0.06 + c * 0.05); rot("Head", Y, s * 0.1);
      arms(-0.72, -0.78, -0.22, 0.2, -1.72, -1.82 + s * 0.08); // hai tay ôm micro
      legs(-0.12 + s * 0.05, 0.08, 0.18, 0.1, 0.06, -0.1);
      root.position.y = baseRootY + Math.abs(s) * 0.012 * u;
    } else if (pose === "a-pose") {
      // A-pose game asset: đứng thẳng chính diện, tay tách khỏi thân, chân rộng bằng vai
      arms(0.03, 0.03, 0.6, -0.6, 0.16, 0.16);
      rot("LClavicle", Z, 0.05); rot("RClavicle", Z, -0.05);
      legs(0.02, 0.02, 0.02, 0.02, 0.13, -0.13);
      rot("LFoot", Y, 0.08); rot("RFoot", Y, -0.08);
      rot("Head", X, -0.02);
    } else if (pose === "talk") {
      rot("Head", Z, Math.sin(t * 1.7) * 0.05);
    }
    if (opts.age > 58 && pose !== "sit") { // dáng cao tuổi: lưng cong dần, đầu chúi, gối chùng
      const t = Math.min(1, (opts.age - 58) / 24);
      rot("Spine1", X, 0.13 * t); rot("Spine2", X, 0.1 * t); rot("Neck", X, -0.08 * t);
      rot("LClavicle", Z, -0.09 * t); rot("RClavicle", Z, 0.09 * t);
      rot("LCalf", X, 0.1 * t); rot("RCalf", X, 0.1 * t);
      root.position.y -= 0.025 * t * u;
    }
  }

  let faceKey = "", bodyKey = "";
  /* Cùng một gene/face code già đi liên tục: trẻ má đầy đầu to, thiếu niên
     mềm nét, trung niên hóp má sụp mí, cao tuổi tai dài mũi dài cơ teo. */
  function aged(a0: Appearance): Appearance {
    const age = opts.age, f = { ...faceOf(a0) }, b = { ...bodyOf(a0) };
    const add = (k: keyof FaceParams, n: number) => { f[k] = clamp(f[k] + n, -100, 100); };
    if (age < 13) {
      const t = clamp((13 - age) / 9, 0, 1);
      add("cheeks", 36 * t); add("headSize", 22 * t); add("jawWidth", -18 * t); add("jawAngle", -26 * t);
      add("eyeSize", 24 * t); add("faceLength", -22 * t); add("noseLength", -18 * t); add("forehead", 18 * t);
      add("neckLength", -18 * t); add("chinLength", -14 * t);
    } else if (age < 18) { add("cheeks", 10); add("jawAngle", -8); add("eyeSize", 6); }
    if (age > 35) {
      const t = Math.min(1, (age - 35) / 42);
      add("cheeks", -40 * t); add("cheekbones", 14 * t); add("eyeDepth", 32 * t); add("eyelid", -36 * t);
      add("lipFullness", -32 * t); add("mouthCorner", -24 * t); add("noseLength", 15 * t); add("ears", 28 * t);
      add("faceLength", 11 * t); add("browHeight", -15 * t); add("neckWidth", -17 * t); add("jawWidth", -11 * t);
      add("temples", -16 * t); add("eyeSize", -10 * t);
      b.waist = clamp(b.waist + (age < 62 ? 20 * t : 8), -100, 100);
      if (age > 58) { const o = Math.min(1, (age - 58) / 22); b.limbs = clamp(b.limbs - 26 * o, -100, 100); b.shoulders = clamp(b.shoulders - 16 * o, -100, 100); b.chest = clamp(b.chest - 14 * o, -100, 100); }
    }
    return { ...a0, face: f, body: b };
  }
  function apply(a0: Appearance) {
    const a = aged(a0);
    current = a;
    const fk = JSON.stringify(faceOf(a));
    if (fk !== faceKey) { faceKey = fk; deformHead(faceOf(a)); }
    const bk = JSON.stringify([bodyOf(a), a.outfit]);
    if (bk !== bodyKey) { bodyKey = bk; deformBody(a); }
    root.scale.y = baseScale.y * (1 + bodyOf(a).height / 100 * 0.075);
    applyMakeup(a);
    buildHair(a);
    buildRobe(a);
  }
  return { apply, postAnimate, headY: eyeC.y + 0.02 * u };
}
