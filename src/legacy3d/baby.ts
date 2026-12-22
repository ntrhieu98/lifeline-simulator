// Em bé thật theo giai đoạn: sơ sinh quấn khăn trong nôi (0), nhũ nhi ngồi (1),
// chập chững (2–3). Tỷ lệ trẻ em thật — đầu ~1/4 cơ thể, thân ngắn, tay chân
// mũm mĩm, tóc tơ, không trang điểm, không pose người lớn. Từ 4 tuổi game dùng
// model trẻ em Rocketbox, 13+ mới mở tạo hình thiếu niên/người lớn.
import * as THREE from "three";
import type { Appearance } from "@/game/appearance";

export const AGE_STAGES: [number, string, string][] = [
  [0, "Sơ sinh", "Quấn khăn trong nôi, ngủ là chính"],
  [1, "Nhũ nhi", "Ngồi vững, bò, bập bẹ tiếng đầu tiên"],
  [2, "Chập chững", "Tập đi, tập nói, khám phá mọi thứ"],
  [4, "Mẫu giáo", "Chạy nhảy, bạn đầu đời, nghìn câu hỏi"],
  [6, "Tiểu học", "Cặp sách, chữ cái và sân trường"],
  [12, "Thiếu niên", "Dậy thì, bạn bè, bản sắc riêng"],
  [18, "Trưởng thành", "Học, nghề, tình yêu và tự lập"],
  [40, "Trung niên", "Sự nghiệp chín, gia đình, sức khỏe bắt đầu lên tiếng"],
  [60, "Cao tuổi", "Tóc bạc thưa, kính lão, cardigan, cháu chắt"],
  [80, "Tuổi thọ cao", "Dáng cong, bước chậm, một đời dài trong một gương mặt"],
];
export const ageStage = (age: number) => [...AGE_STAGES].reverse().find(s => age >= s[0]) ?? AGE_STAGES[0]!;

const mat = (color: string, rough = 0.8) => new THREE.MeshStandardMaterial({ color, roughness: rough });

function faceTexture(skin: string, hair: string, opts: { sleeping: boolean; toddler: boolean }) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const x = c.getContext("2d")!;
  x.fillStyle = skin; x.fillRect(0, 0, 1024, 512);
  // sắc da trẻ: hồng ấm ở má/trán, chuyển mềm
  const soft = (cx: number, cy: number, r: number, col: string, a: number) => {
    const g = x.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
    x.globalAlpha = a; x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.globalAlpha = 1;
  };
  // mặt ở u=0.25 (sphere: +z hướng 0.25? three sphere u0 tại +x, +z tại 0.25 khi xoay) — vẽ cả hai phía an toàn ở 256
  const cx = 256;
  soft(cx, 210, 190, "#f7c9b0", 0.55);
  soft(cx - 82, 300, 62, "#f0a08c", 0.8);   // má phúng phính
  soft(cx + 82, 300, 62, "#f0a08c", 0.8);
  soft(cx, 352, 46, "#f2b39c", 0.6);        // cằm
  // tóc tơ sơ sinh / tóc mỏng nhũ nhi: sợi mảnh từ đỉnh
  x.strokeStyle = hair; x.lineCap = "round";
  let seed = 12345; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const strands = opts.toddler ? 2600 : 1100;
  for (let i = 0; i < strands; i++) {
    const u = rnd() * 1024;
    const front = Math.abs(((u - cx + 512) % 1024) - 512) < 150;
    const top = front ? 58 + rnd() * 46 : 10 + rnd() * 60;
    const len = (opts.toddler ? 70 : 38) + rnd() * (opts.toddler ? 90 : 42) + (front ? -18 : 26);
    x.globalAlpha = 0.25 + rnd() * 0.55; x.lineWidth = 1 + rnd() * 1.6;
    x.beginPath(); x.moveTo(u, top - 30);
    x.bezierCurveTo(u + (rnd() - .5) * 22, top + len * .4, u + (rnd() - .5) * 30, top + len * .8, u + (rnd() - .5) * 36, top + len);
    x.stroke();
  }
  x.globalAlpha = 1;
  // mày tơ
  x.strokeStyle = "rgba(90,64,48,.55)"; x.lineWidth = 4;
  for (const s of [-1, 1]) {
    x.beginPath(); x.arc(cx + s * 62, 238, 34, Math.PI * 1.12, Math.PI * 1.82); x.stroke();
  }
  if (opts.sleeping) {
    // mắt nhắm: đường mi cong xuống, mi mảnh
    x.strokeStyle = "rgba(70,45,36,.9)"; x.lineWidth = 5;
    for (const s of [-1, 1]) {
      x.beginPath(); x.arc(cx + s * 62, 252, 32, Math.PI * 0.12, Math.PI * 0.88); x.stroke();
      x.lineWidth = 2.4;
      for (let k = -2; k <= 2; k++) {
        const px = cx + s * 62 + k * 12;
        x.beginPath(); x.moveTo(px, 280 - Math.abs(k) * 3); x.lineTo(px + k * 2, 290 - Math.abs(k) * 3); x.stroke();
      }
      x.lineWidth = 5;
    }
  } else {
    // mắt trẻ con to, tròn, long lanh
    for (const s of [-1, 1]) {
      const ex = cx + s * 62, ey = 266;
      x.fillStyle = "#fdfaf6"; x.beginPath(); x.ellipse(ex, ey, 30, 26, 0, 0, 7); x.fill();
      const iris = x.createRadialGradient(ex, ey, 2, ex, ey, 20);
      iris.addColorStop(0, "#5a4030"); iris.addColorStop(.7, "#2c1c12"); iris.addColorStop(1, "#160d08");
      x.fillStyle = iris; x.beginPath(); x.arc(ex, ey + 1, 19, 0, 7); x.fill();
      x.fillStyle = "#0c0705"; x.beginPath(); x.arc(ex, ey + 1, 9.5, 0, 7); x.fill();
      x.fillStyle = "rgba(255,255,255,.95)"; x.beginPath(); x.arc(ex - 6, ey - 6, 5, 0, 7); x.fill();
      x.beginPath(); x.arc(ex + 7, ey + 8, 2.6, 0, 7); x.fill();
      x.strokeStyle = "rgba(70,45,36,.85)"; x.lineWidth = 4.5;
      x.beginPath(); x.arc(ex, ey + 2, 30, Math.PI * 1.05, Math.PI * 1.95); x.stroke();
    }
  }
  // mũi nhỏ hếch
  soft(cx, 306, 26, "#e8a88e", 0.7);
  x.fillStyle = "rgba(150,90,70,.65)";
  for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 11, 314, 5, 3.4, s * .5, 0, 7); x.fill(); }
  // môi em bé: nhỏ, hồng, chúm chím / cười hở khi lớn hơn
  if (opts.sleeping) {
    x.fillStyle = "#d97a72";
    x.beginPath(); x.ellipse(cx, 344, 17, 8, 0, 0, 7); x.fill();
    x.fillStyle = "#e89a90"; x.beginPath(); x.ellipse(cx, 348, 12, 5, 0, 0, 7); x.fill();
    x.strokeStyle = "rgba(150,70,64,.8)"; x.lineWidth = 2.6;
    x.beginPath(); x.arc(cx, 338, 16, Math.PI * .15, Math.PI * .85); x.stroke();
  } else {
    x.fillStyle = "#a84a44"; x.beginPath(); x.ellipse(cx, 348, 20, 13, 0, 0, Math.PI); x.fill();
    x.fillStyle = "#e88a80"; x.beginPath(); x.ellipse(cx, 356, 13, 6, 0, 0, 7); x.fill();
    x.fillStyle = "#d97a72";
    x.beginPath(); x.ellipse(cx, 342, 21, 7, 0, Math.PI, 7); x.fill();
    if (opts.toddler) { x.fillStyle = "#fff8f0"; x.fillRect(cx - 13, 344, 26, 7); } // răng sữa
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function fabricTex(base: string, accent: string, dots = true) {
  const c = document.createElement("canvas"); c.width = c.height = 384;
  const x = c.getContext("2d")!;
  x.fillStyle = base; x.fillRect(0, 0, 384, 384);
  let seed = 999; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 5200; i++) {
    x.globalAlpha = 0.04 + rnd() * 0.06; x.fillStyle = rnd() > .5 ? "#ffffff" : "#8a7a68";
    x.fillRect(rnd() * 384, rnd() * 384, 5 + rnd() * 9, 1.1);
  }
  x.globalAlpha = 1;
  if (dots) for (let i = 0; i < 46; i++) {
    const px = rnd() * 384, py = rnd() * 384;
    x.fillStyle = accent; x.globalAlpha = 0.5;
    for (let k = 0; k < 5; k++) { const a = k * 1.257; x.beginPath(); x.arc(px + Math.cos(a) * 6, py + Math.sin(a) * 6, 4.4, 0, 7); x.fill(); }
    x.globalAlpha = 0.9; x.fillStyle = "#e8c98a"; x.beginPath(); x.arc(px, py, 3.2, 0, 7); x.fill();
  }
  x.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
  return t;
}

function headMesh(a: Appearance, r: number, sleeping: boolean, toddler: boolean) {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(r, 48, 36);
  // sọ trẻ: trán cao phồng, má đầy, cằm nhỏ lùi
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    const ny = py / r;
    if (ny < -0.35) { const k = (-ny - 0.35) / 0.65; px *= 1 - k * 0.3; pz -= k * r * 0.1; }
    if (ny > 0.25 && pz > 0) pz += (ny - 0.25) * r * 0.08;          // trán phồng
    if (Math.abs(ny + 0.12) < 0.3 && pz > 0) pz += r * 0.045;       // má
    pos.setXYZ(i, px * 0.94, py * 1.06, pz);
  }
  geo.computeVertexNormals();
  const head = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    map: faceTexture(a.skin, a.hair, { sleeping, toddler }), roughness: 0.52,
  }));
  // mặt vẽ ở u=0.25 của SphereGeometry = hướng +z
  head.castShadow = true;
  g.add(head);
  const skinM = mat(a.skin, 0.55);
  for (const s of [-1, 1]) { // tai nhỏ
    const ear = new THREE.Mesh(new THREE.SphereGeometry(r * 0.17, 18, 14), skinM);
    ear.scale.set(0.42, 0.78, 0.6); ear.position.set(s * r * 0.92, -r * 0.08, -r * 0.04);
    g.add(ear);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(r * 0.11, 16, 12), skinM);
  nose.scale.set(0.9, 0.75, 0.7); nose.position.set(0, -r * 0.2, r * 0.97);
  g.add(nose);
  return g;
}

function limb(r: number, len: number, m: THREE.Material) {
  const g = new THREE.Group();
  const seg = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 18), m);
  seg.position.y = -len / 2; seg.castShadow = true;
  g.add(seg);
  return g;
}

export interface BabyRig { root: THREE.Group; headY: number; animate: (t: number) => void }

export function buildBaby(a: Appearance, age: number, female: boolean): BabyRig {
  const root = new THREE.Group();
  const skinM = mat(a.skin, 0.55);
  const cloth = female ? "#f2d7da" : "#cfdde8";
  const accent = female ? "#d88a9a" : "#7a9ab8";
  const clothM = new THREE.MeshStandardMaterial({ map: fabricTex(cloth, accent), roughness: 0.9 });
  const creamM = new THREE.MeshStandardMaterial({ map: fabricTex("#f4ead8", accent, false), roughness: 0.95 });

  if (age < 1) {
    /* ----- SƠ SINH: quấn khăn nằm nôi, đầu ~1/4 chiều dài cơ thể ----- */
    const wood = mat("#b99a76", 0.55), woodD = mat("#96795a", 0.6);
    const crib = new THREE.Group();
    const W = 1.06, D = 0.58, H = 0.52, baseY = 0.34;
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(W, 0.09, D), creamM);
    mattress.position.y = baseY; mattress.receiveShadow = true; crib.add(mattress);
    const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), mat("#fbf5ea", 0.95));
    pillow.scale.set(1.25, 0.32, 0.95); pillow.position.set(-0.34, baseY + 0.055, 0); crib.add(pillow);
    for (const sz of [-1, 1]) {
      for (let i = 0; i <= 12; i++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, H, 10), wood);
        bar.position.set(-W / 2 + (i / 12) * W, baseY + H / 2 - 0.06, sz * D / 2);
        crib.add(bar);
      }
      for (const y of [baseY - 0.05, baseY + H - 0.05]) {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, W + 0.06, 12), woodD);
        rail.rotation.z = Math.PI / 2; rail.position.set(0, y, sz * D / 2); crib.add(rail);
      }
    }
    for (const sx of [-1, 1]) {
      const end = new THREE.Mesh(new THREE.BoxGeometry(0.035, H + 0.22, D + 0.04), wood);
      end.position.set(sx * (W / 2 + 0.02), baseY + H / 2 - 0.1, 0); end.castShadow = true; crib.add(end);
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, baseY, 10), woodD);
        leg.position.set(sx * W / 2, baseY / 2 - 0.02, sz * D / 2); crib.add(leg);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 12), woodD);
        knob.position.set(sx * (W / 2 + 0.02), baseY + H + 0.03, sz * D / 2); crib.add(knob);
      }
    }
    // mobile treo: sao, trăng, mây quay chậm
    const mobile = new THREE.Group();
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.72, 8), woodD);
    arm.position.set(W / 2 + 0.02, baseY + H + 0.3, -D / 2); crib.add(arm);
    const armH = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.55, 8), woodD);
    armH.rotation.z = Math.PI / 2.4; armH.position.set(W / 2 - 0.14, baseY + H + 0.64, -D / 2 + 0.1); crib.add(armH);
    mobile.position.set(0.02, baseY + H + 0.56, -0.02);
    const toyCols = ["#e8c98a", "#a8c8d8", "#e8a8b0", "#b8d0a8", "#d8c8e8"];
    for (let i = 0; i < 5; i++) {
      const ang = i / 5 * Math.PI * 2, px = Math.cos(ang) * 0.2, pz = Math.sin(ang) * 0.2;
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.2 + (i % 2) * 0.07, 4), mat("#8a8078"));
      str.position.set(px, -0.12, pz); mobile.add(str);
      const toy = i % 2
        ? new THREE.Mesh(new THREE.OctahedronGeometry(0.045), mat(toyCols[i]!, 0.6))
        : new THREE.Mesh(new THREE.SphereGeometry(0.042, 18, 14), mat(toyCols[i]!, 0.85));
      toy.scale.y = i % 2 ? 1.25 : 0.72;
      toy.position.set(px, -0.26 - (i % 2) * 0.07, pz); toy.castShadow = true;
      mobile.add(toy);
    }
    crib.add(mobile);
    root.add(crib);

    // em bé: dài ~0.52m, đầu r 0.085 (chu vi đầu sơ sinh ~35cm)
    const baby = new THREE.Group();
    const swaddle = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.26, 10, 28), clothM);
    swaddle.scale.set(1, 1, 0.82); swaddle.castShadow = true;
    const body = new THREE.Group();
    body.add(swaddle);
    // nếp quấn chéo + viền khăn
    for (let i = 0; i < 3; i++) {
      const fold = new THREE.Mesh(new THREE.TorusGeometry(0.104 - i * 0.006, 0.009, 8, 36),
        new THREE.MeshStandardMaterial({ color: i === 1 ? accent : "#ffffff", roughness: 0.9 }));
      fold.rotation.x = Math.PI / 2 + (i - 1) * 0.22; fold.scale.set(1, 0.84, 1);
      fold.position.y = 0.1 - i * 0.1;
      body.add(fold);
    }
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), clothM);
    const head = headMesh(a, 0.086, true, false);
    cap.position.y = 0.012; cap.rotation.x = -0.22;
    head.add(cap);
    head.position.set(0, 0.3, 0.012);
    head.rotation.z = 0.14; // đầu nghiêng khi ngủ
    body.add(head);
    // bàn tay nhỏ thò khỏi khăn
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), skinM);
    hand.scale.set(0.8, 1.15, 0.55); hand.position.set(0.075, 0.17, 0.075); hand.rotation.z = -0.5;
    body.add(hand);
    body.rotation.z = Math.PI / 2;            // nằm dọc nôi
    body.rotation.y = 0.06;
    baby.add(body);
    baby.position.set(0.02, baseY + 0.14, 0.01);
    root.add(baby);
    root.rotation.y = 0.5;
    return {
      root, headY: 0.62,
      animate: t => {
        const br = Math.sin(t * 2.4);                       // nhịp thở sơ sinh nhanh
        swaddle.scale.set(1 + br * 0.018, 1, 0.82 + br * 0.03);
        head.rotation.z = 0.14 + Math.sin(t * 0.35) * 0.05; // cựa mình trong giấc ngủ
        head.rotation.x = Math.sin(t * 0.22) * 0.04;
        hand.position.y = 0.17 + Math.max(0, Math.sin(t * 0.5)) * 0.012;
        mobile.rotation.y = t * 0.35;
        crib.rotation.z = Math.sin(t * 0.9) * 0.006;         // nôi đung đưa rất nhẹ
      },
    };
  }

  if (age < 2) {
    /* ----- NHŨ NHI 1 tuổi: ngồi trên thảm, onesie, đầu to, tay chân mũm mĩm ----- */
    const matRug = new THREE.Mesh(new THREE.CircleGeometry(0.62, 48),
      new THREE.MeshStandardMaterial({ map: fabricTex("#e8dcc8", accent), roughness: 0.95 }));
    matRug.rotation.x = -Math.PI / 2; matRug.position.y = 0.012; matRug.receiveShadow = true;
    root.add(matRug);
    const baby = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.13, 10, 28), clothM);
    torso.scale.set(1.05, 1, 0.86); torso.position.y = 0.24; torso.castShadow = true;
    baby.add(torso);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.014, 8, 28), mat("#ffffff", 0.9));
    collar.rotation.x = Math.PI / 2 - 0.25; collar.position.set(0, 0.405, 0.02); baby.add(collar);
    const head = headMesh(a, 0.108, false, false);
    head.position.set(0, 0.53, 0.01);
    baby.add(head);
    if (female) { // nơ nhỏ
      const bow = new THREE.Group();
      for (const s of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), mat(accent, 0.7));
        wing.scale.set(1.4, 0.7, 0.45); wing.position.x = s * 0.032; wing.rotation.z = s * 0.4; bow.add(wing);
      }
      bow.position.set(0.055, 0.645, 0.045); baby.add(bow);
    }
    const arms: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      const arm = limb(0.036, 0.1, clothM);
      arm.position.set(s * 0.13, 0.38, 0.01); arm.rotation.z = s * 0.65;
      const fore = limb(0.03, 0.085, skinM);
      fore.position.y = -0.13; fore.rotation.x = -0.7;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 12), skinM);
      hand.scale.set(0.85, 1.1, 0.55); hand.position.y = -0.13;
      fore.add(hand); arm.add(fore); baby.add(arm); arms.push(arm);
      // chân mũm mĩm duỗi ra trước, tất trắng
      const leg = limb(0.05, 0.11, skinM);
      leg.position.set(s * 0.085, 0.12, 0.07);
      leg.rotation.x = -1.25; leg.rotation.z = s * 0.35;
      const shin = limb(0.04, 0.09, skinM);
      shin.position.y = -0.15; shin.rotation.x = 0.35;
      const sock = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), mat("#fbf6ee", 0.9));
      sock.scale.set(0.8, 0.65, 1.35); sock.position.set(0, -0.15, 0.02);
      shin.add(sock); leg.add(shin); baby.add(leg);
    }
    // đồ chơi khối gỗ
    const cols = ["#d88a6a", "#7aa8c0", "#e8c98a", "#94b884"];
    cols.forEach((col, i) => {
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), mat(col, 0.7));
      block.position.set(-0.34 + i * 0.1 + (i % 2) * 0.16, 0.045 + (i === 3 ? 0.07 : 0), 0.34 - (i % 2) * 0.09);
      block.rotation.y = i * 0.5; block.castShadow = true; root.add(block);
    });
    root.add(baby);
    return {
      root, headY: 0.56,
      animate: t => {
        const s = Math.sin(t * 1.8);
        baby.rotation.z = s * 0.05;                       // lắc lư khi ngồi
        baby.position.y = Math.abs(Math.sin(t * 2.6)) * 0.012; // nhún nhảy
        head.rotation.z = Math.sin(t * 1.1) * 0.14;
        head.rotation.y = Math.sin(t * 0.6) * 0.3;
        arms[0]!.rotation.x = -0.4 + Math.sin(t * 3.2) * 0.5;  // vỗ tay / với đồ chơi
        arms[1]!.rotation.x = -0.4 + Math.cos(t * 3.2) * 0.5;
      },
    };
  }

  /* ----- CHẬP CHỮNG 2–3: đứng, bụng tròn, đầu vẫn lớn, yếm/đồ bộ ----- */
  const h = age < 3 ? 0.88 : 0.97;
  const k = h / 0.92;
  const baby = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.125 * k, 0.16 * k, 10, 28), clothM);
  torso.scale.set(1.02, 1, 0.88); torso.position.y = 0.5 * k; torso.castShadow = true;
  baby.add(torso);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.115 * k, 24, 18), clothM);
  belly.scale.set(1, 0.9, 0.8); belly.position.set(0, 0.44 * k, 0.035 * k); baby.add(belly);
  const head = headMesh(a, 0.112 * k, false, true);
  head.position.set(0, 0.79 * k, 0.008);
  baby.add(head);
  const arms: THREE.Group[] = [], legs: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const arm = limb(0.035 * k, 0.11 * k, clothM);
    arm.position.set(s * 0.135 * k, 0.63 * k, 0); arm.rotation.z = s * 0.32;
    const fore = limb(0.029 * k, 0.1 * k, skinM);
    fore.position.y = -0.145 * k; fore.rotation.x = -0.35;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.034 * k, 16, 12), skinM);
    hand.scale.set(0.85, 1.12, 0.55); hand.position.y = -0.145 * k;
    fore.add(hand); arm.add(fore); baby.add(arm); arms.push(arm);
    const leg = limb(0.052 * k, 0.12 * k, mat(female ? "#e8c4cc" : "#8aa4bc", 0.85));
    leg.position.set(s * 0.07 * k, 0.36 * k, 0);
    const shin = limb(0.041 * k, 0.11 * k, skinM);
    shin.position.y = -0.17 * k;
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.048 * k, 18, 12), mat("#f2ece2", 0.7));
    shoe.scale.set(0.82, 0.55, 1.5); shoe.position.set(0, -0.165 * k, 0.03 * k); shoe.castShadow = true;
    shin.add(shoe); leg.add(shin); baby.add(leg); legs.push(leg);
  }
  root.add(baby);
  return {
    root, headY: 0.82 * k,
    animate: t => {
      const s = Math.sin(t * 2.2);                        // bước chập chững tại chỗ, tay giang giữ thăng bằng
      baby.position.y = Math.abs(Math.cos(t * 2.2)) * 0.014;
      baby.rotation.z = s * 0.06;
      baby.rotation.y = Math.sin(t * 0.5) * 0.16;
      legs[0]!.rotation.x = s * 0.42; legs[1]!.rotation.x = -s * 0.42;
      arms[0]!.rotation.z = -0.62 + Math.sin(t * 2.2) * 0.14;
      arms[1]!.rotation.z = 0.62 + Math.cos(t * 2.2) * 0.14;
      head.rotation.z = Math.sin(t * 1.3) * 0.09;
      head.rotation.y = Math.sin(t * 0.7) * 0.22;
    },
  };
}
