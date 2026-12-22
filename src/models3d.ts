// Model 3D nguyên bản dựng trong game: laptop, điện thoại, ô tô, xe máy,
// phòng gym đúng thiết bị, nhà dollhouse cắt tường. Không logo/thương hiệu thật —
// catalog dùng dòng máy hư cấu tương đương với thông số cụ thể.
import * as THREE from "three";

const M = (color: string, rough = 0.6, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
function box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o;
}
function cyl(rt: number, rb: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 24) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  o.position.set(x, y, z); o.castShadow = true; return o;
}
function canvasTex(w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/* ---------------- laptop / điện thoại ---------------- */
export function buildLaptop(color: string, gaming = false) {
  const g = new THREE.Group();
  const alu = M(color, 0.32, 0.75), dark = M("#17181c", 0.45, 0.3);
  const base = box(1.5, 0.055, 1.02, alu, 0, 0.03, 0);
  g.add(base);
  const kbTex = canvasTex(1024, 640, x => {
    x.fillStyle = color; x.fillRect(0, 0, 1024, 640);
    x.fillStyle = "#101116"; x.beginPath(); x.roundRect(70, 36, 884, 330, 18); x.fill();
    const rows = ["1234567890-=", "QWERTYUIOP[]", "ASDFGHJKL;'", "ZXCVBNM,./"];
    x.textAlign = "center";
    rows.forEach((row, r) => {
      [...row].forEach((ch, i) => {
        const kx = 96 + i * 68 + r * 16, ky = 58 + r * 66;
        x.fillStyle = "#23242c"; x.beginPath(); x.roundRect(kx, ky, 58, 56, 9); x.fill();
        x.fillStyle = gaming ? ["#5ee0d2", "#f08ac0", "#e8c98a", "#7aa2f7"][(i + r) % 4]! : "#c9cdd8";
        x.font = "600 24px system-ui"; x.fillText(ch, kx + 29, ky + 37);
      });
    });
    x.fillStyle = "#23242c"; x.beginPath(); x.roundRect(300, 322, 420, 40, 9); x.fill(); // space
    for (let i = 0; i < 90; i++) { x.fillStyle = "rgba(0,0,0,.5)"; x.beginPath(); x.arc(24 + (i % 6) * 8, 60 + Math.floor(i / 6) * 18, 2.4, 0, 7); x.fill(); x.beginPath(); x.arc(962 + (i % 6) * 8, 60 + Math.floor(i / 6) * 18, 2.4, 0, 7); x.fill(); }
    x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 3;
    x.beginPath(); x.roundRect(332, 402, 360, 210, 16); x.stroke();   // trackpad
  });
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.98), new THREE.MeshStandardMaterial({ map: kbTex, roughness: 0.4, metalness: 0.4 }));
  deck.rotation.x = -Math.PI / 2; deck.position.y = 0.06; g.add(deck);
  // cổng kết nối hai bên
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
    g.add(box(0.012, 0.018, i === 2 ? 0.09 : 0.05, dark, s * 0.755, 0.032, -0.3 + i * 0.16));

  const lid = new THREE.Group();
  lid.position.set(0, 0.055, -0.5);
  const shell = box(1.5, 1.0, 0.04, alu, 0, 0.5, 0);
  lid.add(shell);
  const screenTex = canvasTex(1280, 800, x => {
    const gr = x.createLinearGradient(0, 0, 1280, 800);
    gr.addColorStop(0, "#1b2a52"); gr.addColorStop(.55, "#5a3a6e"); gr.addColorStop(1, "#c96a4a");
    x.fillStyle = gr; x.fillRect(0, 0, 1280, 800);
    x.fillStyle = "rgba(255,220,170,.9)"; x.beginPath(); x.arc(980, 560, 90, 0, 7); x.fill();
    x.fillStyle = "rgba(20,24,48,.85)";
    x.beginPath(); x.moveTo(0, 800); x.lineTo(300, 520); x.lineTo(560, 680); x.lineTo(820, 470); x.lineTo(1100, 640); x.lineTo(1280, 560); x.lineTo(1280, 800); x.fill();
    // cửa sổ code + AI chat
    x.fillStyle = "rgba(16,18,28,.94)"; x.beginPath(); x.roundRect(70, 80, 700, 560, 20); x.fill();
    x.fillStyle = "#232636"; x.beginPath(); x.roundRect(70, 80, 700, 52, 20); x.fill();
    ["#f06a6a", "#e8c98a", "#5ec98a"].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(112 + i * 36, 106, 11, 0, 7); x.fill(); });
    x.font = "26px ui-monospace, monospace"; x.textAlign = "left";
    const code: [string, string][] = [
      ["const life = await simulate({", "#c9a6f2"], ["  country: 'VN', city: 'TP.HCM',", "#a8d8a8"],
      ["  career: 'AI Engineer',", "#a8d8a8"], ["  family: genealogy.load(),", "#7aa2f7"],
      ["})", "#c9cdd8"], ["", "#fff"], ["life.on('year', y => {", "#c9a6f2"],
      ["  grow(y); love(y); build(y);", "#e8c98a"], ["})", "#c9cdd8"],
      ["", "#fff"], ["// một đời, viết tiếp mỗi năm", "#6a7288"],
    ];
    code.forEach(([t, c], i) => { x.fillStyle = "#4a5064"; x.fillText(String(i + 1), 100, 190 + i * 40); x.fillStyle = c; x.fillText(t, 150, 190 + i * 40); });
    x.fillStyle = "rgba(250,250,252,.96)"; x.beginPath(); x.roundRect(820, 110, 390, 300, 20); x.fill();
    x.fillStyle = "#1c2030"; x.font = "700 28px system-ui"; x.fillText("Trợ lý AI", 855, 162);
    x.font = "24px system-ui"; x.fillStyle = "#4a5064";
    ["Đã tóm tắt 12 tài liệu,", "dựng bản nháp và lên lịch", "họp lúc 9:00 ngày mai."].forEach((t, i) => x.fillText(t, 855, 214 + i * 38));
    x.fillStyle = "rgba(16,18,28,.8)"; x.beginPath(); x.roundRect(390, 712, 500, 64, 32); x.fill();
    ["#5ee0d2", "#f08ac0", "#e8c98a", "#7aa2f7", "#a8d8a8", "#f06a6a", "#c9a6f2"].forEach((c, i) => {
      x.fillStyle = c; x.beginPath(); x.roundRect(425 + i * 66, 724, 44, 44, 12); x.fill();
    });
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.9),
    new THREE.MeshBasicMaterial({ map: screenTex }));
  screen.position.set(0, 0.5, 0.023); lid.add(screen);
  const bezel = box(1.48, 0.98, 0.012, dark, 0, 0.5, 0.014);
  lid.add(bezel); screen.position.z = 0.022;
  const cam = cyl(0.008, 0.008, 0.01, M("#2c4a66", 0.15, 0.6), 0, 0.965, 0.024);
  cam.rotation.x = Math.PI / 2; lid.add(cam);
  lid.rotation.x = -0.24;
  g.add(lid);
  return g;
}

export function buildPhone(color: string) {
  const g = new THREE.Group();
  const body = box(0.62, 1.3, 0.07, M(color, 0.25, 0.7), 0, 0.68, 0);
  g.add(body);
  const tex = canvasTex(540, 1170, x => {
    const gr = x.createLinearGradient(0, 0, 540, 1170);
    gr.addColorStop(0, "#16203e"); gr.addColorStop(1, "#6e3a5e");
    x.fillStyle = gr; x.fillRect(0, 0, 540, 1170);
    x.fillStyle = "#fff"; x.textAlign = "center";
    x.font = "300 130px system-ui"; x.fillText("09:41", 270, 240);
    x.font = "34px system-ui"; x.fillStyle = "rgba(255,255,255,.8)"; x.fillText("Thứ Hai, 21 tháng 12", 270, 300);
    const apps = ["#5ee0d2", "#f08ac0", "#e8c98a", "#7aa2f7", "#a8d8a8", "#f06a6a", "#c9a6f2", "#f2a48e", "#8fd4e8", "#e8e2d4", "#94b884", "#d88a6a"];
    apps.forEach((c, i) => {
      x.fillStyle = c; x.beginPath();
      x.roundRect(56 + (i % 4) * 116, 430 + Math.floor(i / 4) * 140, 88, 88, 24); x.fill();
    });
    x.fillStyle = "rgba(255,255,255,.16)"; x.beginPath(); x.roundRect(36, 1020, 468, 116, 36); x.fill();
  });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.57, 1.24), new THREE.MeshBasicMaterial({ map: tex }));
  scr.position.set(0, 0.68, 0.038); g.add(scr);
  const island = box(0.17, 0.045, 0.01, M("#0c0d10", 0.3), 0, 1.26, 0.04); g.add(island);
  for (let i = 0; i < 3; i++) { // cụm camera sau
    const lens = cyl(0.075, 0.075, 0.03, M("#1a1c22", 0.2, 0.6), -0.17 + (i === 2 ? 0.15 : 0), 1.16 - (i % 2) * 0.18 - (i === 2 ? 0.09 : 0), -0.045);
    lens.rotation.x = Math.PI / 2; g.add(lens);
    const glass = cyl(0.045, 0.045, 0.034, M("#24405e", 0.08, 0.8), lens.position.x, lens.position.y, -0.048);
    glass.rotation.x = Math.PI / 2; g.add(glass);
  }
  g.rotation.x = -0.08;
  return g;
}

/* ---------------- ô tô / xe máy ---------------- */
function wheel(r: number, w: number, rimColor = "#c8ccd4") {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 36), M("#16171a", 0.92));
  tire.rotation.x = Math.PI / 2; tire.castShadow = true; g.add(tire);
  for (const s of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.02, 28), M(rimColor, 0.22, 0.9));
    rim.rotation.x = Math.PI / 2; rim.position.z = s * (w / 2 - 0.005); g.add(rim);
    for (let i = 0; i < 5; i++) {
      const spoke = box(r * 0.14, r * 1.05, 0.024, M("#2a2c32", 0.35, 0.7), 0, 0, s * (w / 2 + 0.002));
      spoke.rotation.z = i * Math.PI / 5; g.add(spoke);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, 0.03, 18), M("#3a3d45", 0.3, 0.8));
    hub.rotation.x = Math.PI / 2; hub.position.z = s * w / 2; g.add(hub);
  }
  return g;
}

export function buildCar(color: string, kind: "sedan" | "suv" | "ev" | "sport", plate: string) {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.08 });
  const glass = new THREE.MeshPhysicalMaterial({ color: "#14202e", roughness: 0.06, metalness: 0.4, clearcoat: 1 });
  const L = kind === "suv" ? 2.5 : 2.6, H = kind === "suv" ? 0.92 : kind === "sport" ? 0.68 : 0.78;
  // thân xe: profile hông extrude có bevel
  const s = new THREE.Shape();
  s.moveTo(-L / 2, 0.16);
  s.quadraticCurveTo(-L / 2 - 0.02, 0.42, -L / 2 + 0.14, 0.5);
  s.quadraticCurveTo(-L / 2 + 0.5, kind === "sport" ? 0.52 : 0.56, -0.62, 0.58);
  s.lineTo(0.72, 0.58);
  s.quadraticCurveTo(L / 2 - 0.28, 0.57, L / 2 - 0.05, 0.46);
  s.quadraticCurveTo(L / 2 + 0.03, 0.34, L / 2, 0.16);
  s.lineTo(-L / 2, 0.16);
  const bodyGeo = new THREE.ExtrudeGeometry(s, { depth: 0.94, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 4, curveSegments: 24 });
  bodyGeo.translate(0, 0, -0.47);
  const body = new THREE.Mesh(bodyGeo, paint); body.castShadow = true; g.add(body);
  // cabin kính
  const c = new THREE.Shape();
  const cabTop = H, cabBack = kind === "suv" ? -1.02 : -0.78;
  c.moveTo(cabBack, 0.56);
  c.quadraticCurveTo(cabBack + 0.06, cabTop - 0.04, cabBack + 0.34, cabTop);
  c.lineTo(0.28, cabTop);
  c.quadraticCurveTo(0.72, cabTop - 0.06, 0.94, 0.57);
  c.lineTo(cabBack, 0.56);
  const cabGeo = new THREE.ExtrudeGeometry(c, { depth: 0.82, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.045, bevelSegments: 3, curveSegments: 20 });
  cabGeo.translate(0, 0, -0.41);
  const cabin = new THREE.Mesh(cabGeo, glass); cabin.castShadow = true; g.add(cabin);
  // nóc + trụ B
  g.add(box(kind === "suv" ? 1.3 : 1.05, 0.035, 0.86, paint, kind === "suv" ? -0.32 : -0.18, cabTop + 0.015, 0));
  for (const sz of [-1, 1]) {
    g.add(box(0.045, cabTop - 0.56, 0.02, paint, -0.08, (cabTop + 0.56) / 2, sz * 0.465));
    // tay nắm, viền chrome, gương
    g.add(box(0.16, 0.022, 0.02, M("#d8dce4", 0.2, 0.9), -0.42, 0.5, sz * 0.545));
    g.add(box(0.16, 0.022, 0.02, M("#d8dce4", 0.2, 0.9), 0.38, 0.5, sz * 0.545));
    const mirror = box(0.09, 0.07, 0.05, paint, 0.78, 0.66, sz * 0.56); g.add(mirror);
    // đèn trước/sau LED
    const head = box(0.05, 0.07, 0.3, new THREE.MeshStandardMaterial({ color: "#d8ecff", emissive: "#9fd0ff", emissiveIntensity: 1.6, roughness: 0.15 }), L / 2 + 0.015, 0.44, sz * 0.32);
    head.rotation.y = -sz * 0.18; g.add(head);
    const tail = box(0.04, 0.06, 0.32, new THREE.MeshStandardMaterial({ color: "#7a1420", emissive: "#c01e30", emissiveIntensity: 1.1, roughness: 0.2 }), -L / 2 - 0.01, 0.46, sz * 0.3);
    g.add(tail);
  }
  if (kind === "ev") { // dải đèn liền + không lưới tản nhiệt
    g.add(box(0.03, 0.035, 0.86, new THREE.MeshStandardMaterial({ color: "#d8ecff", emissive: "#9fd0ff", emissiveIntensity: 1.8 }), L / 2 + 0.03, 0.46, 0));
  } else {
    const grille = box(0.035, 0.16, 0.56, M("#14161a", 0.35, 0.6), L / 2 + 0.02, 0.36, 0); g.add(grille);
    for (let i = 0; i < 7; i++) g.add(box(0.04, 0.14, 0.018, M("#c8ccd4", 0.2, 0.9), L / 2 + 0.025, 0.36, -0.21 + i * 0.07));
  }
  // biển số
  const plateTex = canvasTex(512, 128, x => {
    x.fillStyle = "#f4f6f8"; x.fillRect(0, 0, 512, 128);
    x.strokeStyle = "#1c2030"; x.lineWidth = 8; x.strokeRect(6, 6, 500, 116);
    x.fillStyle = "#14406e"; x.fillRect(6, 6, 64, 116);
    x.fillStyle = "#1c2030"; x.font = "800 72px system-ui"; x.textAlign = "center";
    x.fillText(plate, 292, 92);
  });
  for (const [px, ry] of [[L / 2 + 0.045, Math.PI / 2], [-L / 2 - 0.035, -Math.PI / 2]] as [number, number][]) {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.11), new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.4 }));
    pl.position.set(px, 0.24, 0); pl.rotation.y = ry; g.add(pl);
  }
  const wr = kind === "suv" ? 0.21 : 0.195;
  for (const sx of [-0.88, 0.9]) for (const sz of [-1, 1]) {
    const arch = new THREE.Mesh(new THREE.CylinderGeometry(wr + 0.045, wr + 0.045, 0.06, 28, 1, false, 0, Math.PI), M("#101114", 0.9));
    arch.rotation.x = Math.PI / 2; arch.rotation.z = 0; arch.position.set(sx, wr + 0.02, sz * 0.5);
    g.add(arch);
    const w = wheel(wr, 0.13, kind === "sport" ? "#2a2c32" : "#c8ccd4");
    w.position.set(sx, wr, sz * 0.5); g.add(w);
  }
  if (kind === "sport") {
    g.add(box(0.3, 0.025, 0.92, M("#14161a", 0.3, 0.6), -L / 2 + 0.08, 0.68, 0));
    for (const sz of [-1, 1]) g.add(box(0.05, 0.12, 0.03, M("#14161a", 0.3, 0.6), -L / 2 + 0.1, 0.6, sz * 0.36));
  }
  if (kind === "suv") for (const sz of [-1, 1]) {
    const rail = cyl(0.014, 0.014, 1.2, M("#2a2c32", 0.35, 0.7), -0.32, cabTop + 0.06, sz * 0.36);
    rail.rotation.z = Math.PI / 2; g.add(rail);
  }
  return g;
}

export function buildMotorbike(color: string, kind: "scooter" | "sport" | "ev", plate: string) {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color, roughness: 0.2, metalness: 0.4, clearcoat: 1 });
  const dark = M("#1a1c20", 0.55, 0.4), chrome = M("#c8ccd4", 0.18, 0.95);
  const wr = kind === "scooter" ? 0.24 : 0.3;
  for (const sx of [-0.72, 0.74]) {
    const w = wheel(wr, 0.07, "#3a3d45"); w.position.set(sx, wr, 0); g.add(w);
    const disc = cyl(wr * 0.45, wr * 0.45, 0.015, chrome, sx, wr, 0.045); disc.rotation.x = Math.PI / 2; g.add(disc);
  }
  const tube = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => {
    const dir = b.clone().sub(a), len = dir.length();
    const o = cyl(r, r, len, m);
    o.position.copy(a).add(b).multiplyScalar(0.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    g.add(o); return o;
  };
  const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
  // phuộc trước, gắp sau, khung
  for (const sz of [-1, 1]) {
    tube(V(0.74, wr, sz * 0.055), V(0.52, 0.92, sz * 0.05), 0.018, chrome);
    tube(V(-0.72, wr, sz * 0.06), V(-0.12, 0.42, sz * 0.07), 0.02, dark);
    tube(V(-0.6, 0.78, sz * 0.06), V(-0.72, wr + 0.05, sz * 0.07), 0.016, M("#c03a3a", 0.4, 0.5)); // giảm xóc
  }
  tube(V(0.52, 0.9), V(0.05, 0.48), 0.028, dark);
  tube(V(0.05, 0.48), V(-0.45, 0.8), 0.024, dark);
  // động cơ / pin
  const engine = box(0.42, 0.3, 0.26, kind === "ev" ? M("#23262e", 0.35, 0.6) : M("#4a4e58", 0.35, 0.85), -0.02, 0.36, 0);
  g.add(engine);
  for (let i = 0; i < 5; i++) g.add(box(0.4, 0.012, 0.28, dark, -0.02, 0.26 + i * 0.05, 0));
  if (kind !== "ev") { // ống xả
    tube(V(0.12, 0.3, 0.1), V(-0.3, 0.34, 0.14), 0.026, chrome);
    const muff = cyl(0.055, 0.045, 0.42, chrome, -0.52, 0.42, 0.15);
    muff.rotation.z = Math.PI / 2 - 0.16; g.add(muff);
  }
  if (kind === "scooter") {
    const floor = box(0.55, 0.05, 0.34, dark, 0.18, 0.24, 0); g.add(floor);
    const legShield = new THREE.Mesh(new THREE.SphereGeometry(0.34, 28, 20), paint);
    legShield.scale.set(0.55, 1.25, 0.62); legShield.position.set(0.52, 0.62, 0); legShield.castShadow = true; g.add(legShield);
    const rear = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 20), paint);
    rear.scale.set(1.25, 0.78, 0.58); rear.position.set(-0.38, 0.62, 0); rear.castShadow = true; g.add(rear);
  } else {
    const tank = new THREE.Mesh(new THREE.SphereGeometry(0.27, 32, 22), paint);
    tank.scale.set(1.35, 0.72, 0.72); tank.position.set(0.14, 0.78, 0); tank.rotation.z = -0.1; tank.castShadow = true; g.add(tank);
    const fairing = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 20), paint);
    fairing.scale.set(1.15, 0.95, 0.6); fairing.position.set(0.52, 0.66, 0); fairing.rotation.z = -0.35; fairing.castShadow = true; g.add(fairing);
    const tail = box(0.5, 0.09, 0.16, paint, -0.58, 0.86, 0); tail.rotation.z = 0.22; g.add(tail);
    const screen = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshPhysicalMaterial({ color: "#9fc4d8", roughness: 0.08, transparent: true, opacity: 0.4, side: THREE.DoubleSide }));
    screen.scale.set(1, 0.9, 0.75); screen.position.set(0.56, 0.92, 0); screen.rotation.z = -0.7; g.add(screen);
  }
  const seat = box(0.72, 0.09, 0.26, M("#17181c", 0.85), -0.3, 0.84, 0);
  seat.rotation.z = 0.05; g.add(seat);
  // ghi đông, gương, đèn, đồng hồ
  tube(V(0.5, 0.98, -0.3), V(0.5, 0.98, 0.3), 0.014, chrome);
  for (const sz of [-1, 1]) {
    tube(V(0.5, 0.98, sz * 0.2), V(0.44, 1.14, sz * 0.3), 0.008, dark);
    const mir = box(0.03, 0.09, 0.15, dark, 0.43, 1.17, sz * 0.31); g.add(mir);
    const grip = cyl(0.02, 0.02, 0.13, dark, 0.5, 0.98, sz * 0.27); grip.rotation.x = Math.PI / 2; g.add(grip);
  }
  const dashTex = canvasTex(256, 160, x => {
    x.fillStyle = "#0c1018"; x.fillRect(0, 0, 256, 160);
    x.fillStyle = "#5ee0d2"; x.font = "800 74px system-ui"; x.textAlign = "center"; x.fillText("0", 108, 96);
    x.font = "24px system-ui"; x.fillStyle = "#8a94a8"; x.fillText("km/h", 190, 96);
    x.fillStyle = "#e8c98a"; x.fillText(kind === "ev" ? "86% · 142 km" : "N · 12.480 km", 128, 140);
  });
  const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.105), new THREE.MeshBasicMaterial({ map: dashTex }));
  dash.position.set(0.47, 1.0, 0); dash.rotation.set(-0.5, -Math.PI / 2, 0, "YXZ"); dash.rotation.y = -Math.PI / 2 + 0.0; dash.rotation.x = 0;
  dash.lookAt(new THREE.Vector3(-1, 1.5, 0)); g.add(dash);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 16),
    new THREE.MeshStandardMaterial({ color: "#d8ecff", emissive: "#9fd0ff", emissiveIntensity: 1.5, roughness: 0.12 }));
  head.scale.set(0.6, 0.85, 1.25); head.position.set(0.68, 0.82, 0); g.add(head);
  const tailL = box(0.04, 0.05, 0.16, new THREE.MeshStandardMaterial({ color: "#7a1420", emissive: "#c01e30", emissiveIntensity: 1.2 }), -0.82, 0.8, 0);
  g.add(tailL);
  const plateTex = canvasTex(320, 200, x => {
    x.fillStyle = "#f4f6f8"; x.fillRect(0, 0, 320, 200);
    x.strokeStyle = "#1c2030"; x.lineWidth = 8; x.strokeRect(6, 6, 308, 188);
    x.fillStyle = "#1c2030"; x.font = "800 66px system-ui"; x.textAlign = "center";
    const [a, b] = plate.split(" ");
    x.fillText(a ?? plate, 160, 86); x.fillText(b ?? "", 160, 168);
  });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.125), new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.4 }));
  pl.position.set(-0.86, 0.62, 0); pl.rotation.y = -Math.PI / 2; pl.rotation.x = 0.15; g.add(pl);
  return g;
}

/* ---------------- phòng gym đúng thiết bị ---------------- */
export function buildGym(city: string) {
  const g = new THREE.Group();
  const steel = M("#3a3f4a", 0.3, 0.8), dark = M("#1c1e24", 0.6, 0.3), pad = M("#23252c", 0.85);
  const accent = M("#e8a33d", 0.45, 0.3);
  // sàn cao su ghép tấm + vạch khu vực
  const floorTex = canvasTex(1024, 1024, x => {
    x.fillStyle = "#26282e"; x.fillRect(0, 0, 1024, 1024);
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 26000; i++) {
      x.fillStyle = ["#2e3038", "#1e2026", "#3a3d46", "#5a5148"][Math.floor(rnd() * 4)]!;
      x.fillRect(rnd() * 1024, rnd() * 1024, 3, 3);
    }
    x.strokeStyle = "rgba(0,0,0,.65)"; x.lineWidth = 5;
    for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 256, 0); x.lineTo(i * 256, 1024); x.stroke(); x.beginPath(); x.moveTo(0, i * 256); x.lineTo(1024, i * 256); x.stroke(); }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 7), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.94 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const turf = box(2.2, 0.02, 5.6, M("#2e4a34", 0.95), 4.1, 0.012, 0); g.add(turf);
  // tường gương + biển hiệu + poster lịch lớp
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.2),
    new THREE.MeshStandardMaterial({ color: "#7a8a9a", roughness: 0.05, metalness: 0.95 }));
  mirror.position.set(-1.2, 1.45, -3.48); g.add(mirror);
  for (let i = 0; i <= 5; i++) g.add(box(0.035, 2.2, 0.03, steel, -5 + i * 1.52, 1.45, -3.46));
  const wall = box(11, 3.4, 0.1, M("#2c2f38", 0.9), 0, 1.7, -3.56); g.add(wall);
  const signTex = canvasTex(1400, 200, x => {
    x.fillStyle = "#171a21"; x.fillRect(0, 0, 1400, 200);
    x.fillStyle = "#e8a33d"; x.font = "900 104px system-ui"; x.textAlign = "center";
    x.fillText(`IRON HOUSE · ${city.toUpperCase()}`, 700, 128);
    x.fillStyle = "#8a94a8"; x.font = "600 34px system-ui";
    x.fillText("STRENGTH · CARDIO · YOGA · 05:00–23:00", 700, 178);
  });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.8), new THREE.MeshBasicMaterial({ map: signTex }));
  sign.position.set(-1.2, 2.98, -3.49); g.add(sign);
  const posterTex = canvasTex(420, 600, x => {
    x.fillStyle = "#f0eadc"; x.fillRect(0, 0, 420, 600);
    x.fillStyle = "#1c2030"; x.font = "900 44px system-ui"; x.textAlign = "left";
    x.fillText("LỊCH LỚP", 34, 66);
    x.font = "600 27px system-ui";
    [["06:00", "Yoga bình minh"], ["07:30", "HIIT 45′"], ["12:15", "Mobility"], ["17:30", "Squat club"], ["18:45", "Boxing"], ["20:00", "Yin yoga"]].forEach(([t, n], i) => {
      x.fillStyle = i % 2 ? "#e4dcc8" : "#f0eadc"; x.fillRect(24, 96 + i * 66, 372, 60);
      x.fillStyle = "#c07a24"; x.fillText(t!, 40, 136 + i * 66);
      x.fillStyle = "#1c2030"; x.fillText(n!, 150, 136 + i * 66);
    });
    x.fillStyle = "#c03a3a"; x.font = "800 30px system-ui"; x.fillText("LAU MÁY SAU KHI TẬP!", 34, 566);
  });
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.2), new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.8 }));
  poster.position.set(3.4, 1.7, -3.49); g.add(poster);

  const plate = (r: number, w: number, col = "#1c1e24") => {
    const o = cyl(r, r, w, M(col, 0.7, 0.3), 0, 0, 0, 36); o.rotation.x = Math.PI / 2; return o;
  };
  const barbell = (len: number, plates: [number, string][]) => {
    const b = new THREE.Group();
    const bar = cyl(0.016, 0.016, len, M("#b8bcc4", 0.22, 0.95)); bar.rotation.x = Math.PI / 2; b.add(bar);
    for (const s of [-1, 1]) {
      let z = s * (len / 2 - 0.34);
      plates.forEach(([r, col]) => { const p = plate(r, 0.055, col); p.position.z = z; b.add(p); z += s * 0.062; });
      const collar = cyl(0.035, 0.035, 0.035, accent, 0, 0, z); collar.rotation.x = Math.PI / 2; b.add(collar);
    }
    return b;
  };
  // rack squat + barbell + ghế bench
  const rack = new THREE.Group(); rack.position.set(-3.6, 0, -2.5);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rack.add(box(0.07, 2.3, 0.07, steel, sx * 0.55, 1.15, sz * 0.55));
  for (const sz of [-1, 1]) { const t = box(1.17, 0.07, 0.07, steel, 0, 2.28, sz * 0.55); rack.add(t); }
  const pull = cyl(0.018, 0.018, 1.1, steel, 0, 2.22, 0.55); pull.rotation.z = Math.PI / 2; rack.add(pull);
  for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) rack.add(cyl(0.012, 0.012, 0.09, dark, sx * 0.55, 0.5 + i * 0.19, 0.55));
  const bb = barbell(2.2, [[0.24, "#1c1e24"], [0.24, "#c03a3a"], [0.19, "#2a4a7a"], [0.14, "#e8c93a"]]);
  bb.rotation.y = Math.PI / 2; bb.position.set(0, 1.55, 0.55); rack.add(bb);
  const platform = box(2.4, 0.045, 2.0, M("#8a6a4a", 0.7), 0, 0.024, 0.2); rack.add(platform);
  g.add(rack);
  const bench = new THREE.Group(); bench.position.set(-1.5, 0, -2.4); bench.rotation.y = 0.12;
  bench.add(box(0.32, 0.09, 1.25, pad, 0, 0.46, 0));
  bench.add(box(0.08, 0.42, 0.08, steel, 0, 0.21, 0.48)); bench.add(box(0.08, 0.42, 0.08, steel, 0, 0.21, -0.48));
  bench.add(box(0.5, 0.05, 0.12, steel, 0, 0.03, 0.48)); bench.add(box(0.5, 0.05, 0.12, steel, 0, 0.03, -0.48));
  const bb2 = barbell(2.0, [[0.22, "#1c1e24"], [0.17, "#2a4a7a"]]);
  bb2.position.set(0, 0.24, 0.85); bench.add(bb2);
  g.add(bench);

  // dàn dumbbell ghi kg
  const dbRack = new THREE.Group(); dbRack.position.set(0.6, 0, -3.05);
  for (let tier = 0; tier < 2; tier++) {
    dbRack.add(box(2.6, 0.05, 0.34, steel, 0, 0.42 + tier * 0.42, tier * -0.1));
    for (let i = 0; i < 8; i++) {
      const kg = tier === 0 ? 22.5 + i * 2.5 : 2.5 + i * 2.5;
      const r = 0.055 + kg * 0.0022;
      const db = new THREE.Group();
      const grip = cyl(0.014, 0.014, 0.15, M("#b8bcc4", 0.25, 0.95)); grip.rotation.x = Math.PI / 2; db.add(grip);
      const label = canvasTex(128, 128, x => {
        x.fillStyle = "#1c1e24"; x.fillRect(0, 0, 128, 128);
        x.fillStyle = "#f0eadc"; x.font = "900 44px system-ui"; x.textAlign = "center";
        x.fillText(String(kg), 64, 62); x.font = "700 26px system-ui"; x.fillStyle = "#e8a33d"; x.fillText("KG", 64, 100);
      });
      for (const s of [-1, 1]) {
        const head = cyl(r, r, 0.07, M("#1c1e24", 0.75), 0, 0, s * 0.11, 6); head.rotation.x = Math.PI / 2; db.add(head);
        const cap = new THREE.Mesh(new THREE.CircleGeometry(r * 0.82, 24), new THREE.MeshStandardMaterial({ map: label, roughness: 0.7 }));
        cap.position.z = s * 0.148; if (s < 0) cap.rotation.y = Math.PI; db.add(cap);
      }
      db.position.set(-1.14 + i * 0.325, 0.42 + tier * 0.42 + r + 0.03, tier * -0.1);
      dbRack.add(db);
    }
  }
  for (const sx of [-1, 1]) dbRack.add(box(0.06, 0.9, 0.4, steel, sx * 1.3, 0.45, -0.05));
  g.add(dbRack);

  // treadmill có màn hình
  const tread = (x: number, speed: string) => {
    const t = new THREE.Group(); t.position.set(x, 0, 2.2); t.rotation.y = Math.PI;
    t.add(box(0.72, 0.16, 1.85, dark, 0, 0.1, 0));
    const belt = box(0.52, 0.03, 1.6, M("#141519", 0.95), 0, 0.19, -0.05); t.add(belt);
    for (const s of [-1, 1]) {
      const post = cyl(0.025, 0.025, 1.15, steel, s * 0.34, 0.72, 0.82); post.rotation.x = 0.14; t.add(post);
      const rail = cyl(0.018, 0.018, 0.55, steel, s * 0.36, 1.12, 0.62); rail.rotation.x = Math.PI / 2; t.add(rail);
    }
    t.add(box(0.78, 0.42, 0.07, dark, 0, 1.34, 0.9));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.3), new THREE.MeshBasicMaterial({
      map: canvasTex(512, 256, c => {
        c.fillStyle = "#0c1420"; c.fillRect(0, 0, 512, 256);
        c.fillStyle = "#5ee0d2"; c.font = "800 96px system-ui"; c.textAlign = "center"; c.fillText(speed, 150, 130);
        c.font = "30px system-ui"; c.fillStyle = "#8a94a8"; c.fillText("km/h", 150, 180);
        c.fillStyle = "#e8c98a"; c.font = "800 62px system-ui"; c.fillText("24:18", 380, 110);
        c.fillStyle = "#f08ac0"; c.font = "700 40px system-ui"; c.fillText("♥ 148 · 312 kcal", 340, 190);
        c.strokeStyle = "#2a6a5e"; c.lineWidth = 4; c.beginPath();
        for (let i = 0; i <= 24; i++) c.lineTo(30 + i * 19, 232 - Math.abs(Math.sin(i * 1.7)) * 26);
        c.stroke();
      }),
    }));
    scr.position.set(0, 1.36, 0.86); scr.rotation.y = Math.PI; scr.rotation.x = 0.1; t.add(scr);
    return t;
  };
  g.add(tread(-3.4, "10.5"), tread(-2.35, "8.0"), tread(-1.3, "12.0"));

  // máy cable / lat pulldown
  const cable = new THREE.Group(); cable.position.set(2.6, 0, -2.7);
  for (const sx of [-1, 1]) cable.add(box(0.07, 2.35, 0.07, steel, sx * 0.55, 1.17, 0));
  cable.add(box(1.17, 0.08, 0.1, steel, 0, 2.32, 0));
  cable.add(box(0.3, 1.1, 0.22, dark, -0.42, 0.62, -0.12)); // chồng tạ
  for (let i = 0; i < 11; i++) cable.add(box(0.32, 0.014, 0.24, M("#454a56", 0.4, 0.7), -0.42, 0.14 + i * 0.095, -0.12));
  const latBar = cyl(0.014, 0.014, 1.05, M("#b8bcc4", 0.25, 0.95), 0.1, 2.05, 0.28);
  latBar.rotation.z = Math.PI / 2; cable.add(latBar);
  const wire = cyl(0.004, 0.004, 0.3, dark, 0.1, 2.2, 0.28); cable.add(wire);
  cable.add(box(0.34, 0.08, 0.4, pad, 0.1, 0.5, 0.3));
  cable.add(box(0.4, 0.09, 0.12, pad, 0.1, 0.72, 0.52));
  g.add(cable);

  // locker, thảm yoga, kettlebell, bình nước, khăn
  const lockers = new THREE.Group(); lockers.position.set(5.15, 0, -1.6); lockers.rotation.y = -Math.PI / 2;
  for (let i = 0; i < 6; i++) for (let r = 0; r < 2; r++) {
    lockers.add(box(0.36, 0.92, 0.4, M(i % 2 ? "#33505e" : "#2c4652", 0.5, 0.5), -0.95 + i * 0.38, 0.48 + r * 0.96, 0));
    lockers.add(box(0.03, 0.14, 0.03, chrome2(), -0.82 + i * 0.38, 0.5 + r * 0.96, 0.21));
    for (let v = 0; v < 3; v++) lockers.add(box(0.2, 0.014, 0.01, dark, -0.95 + i * 0.38, 0.82 + r * 0.96 - v * 0.04, 0.205));
  }
  g.add(lockers);
  function chrome2() { return M("#c8ccd4", 0.2, 0.9); }
  ["#7a5a8e", "#2e7d6b", "#c96a4a"].forEach((col, i) => {
    const m = box(0.62, 0.025, 1.8, M(col, 0.95), 3.3 + i * 0.85, 0.03, 1.6);
    m.rotation.y = (i - 1) * 0.06; g.add(m);
  });
  [8, 12, 16, 20, 24].forEach((kg, i) => {
    const r = 0.085 + kg * 0.002;
    const kb = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 26, 20), M(["#c03a3a", "#2a4a7a", "#e8c93a", "#2e7d4a", "#1c1e24"][i]!, 0.55, 0.3));
    ball.position.y = r * 0.92; ball.castShadow = true; kb.add(ball);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(r * 0.78, 0.016, 10, 28, Math.PI), dark);
    handle.position.y = r * 1.55; kb.add(handle);
    kb.position.set(1.2 + i * 0.34, 0, 2.6);
    g.add(kb);
  });
  const bottle = cyl(0.04, 0.045, 0.26, new THREE.MeshPhysicalMaterial({ color: "#5e9ac0", roughness: 0.15, transparent: true, opacity: 0.75 }), -1.1, 0.13, -1.7);
  g.add(bottle);
  const towel = box(0.34, 0.03, 0.5, M("#e8e2d4", 0.95), -1.5, 0.52, -2.25); towel.rotation.y = 0.3; g.add(towel);
  // đèn trần
  for (let i = 0; i < 4; i++) {
    const lamp = box(1.5, 0.05, 0.24, new THREE.MeshStandardMaterial({ color: "#fff4e0", emissive: "#ffe9c4", emissiveIntensity: 1.4 }), -3.6 + i * 2.4, 3.3, 0);
    g.add(lamp);
  }
  return g;
}

/* ---------------- nhà dollhouse ---------------- */
export interface RoomDef { id: string; name: string; floor: number; x: number; z: number; w: number; d: number; kind: string }
export function buildDollhouse(rooms: RoomDef[], floors: number, style: { wall: string; floor: string; accent: string }, activeFloor: number, hasBaby: boolean) {
  const g = new THREE.Group();
  const W = 7.2, D = 4.6, FH = 1.55;
  const wallM = M(style.wall, 0.92), accentM = M(style.accent, 0.7);
  const floorTex = canvasTex(512, 512, x => {
    x.fillStyle = style.floor; x.fillRect(0, 0, 512, 512);
    let seed = 31; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let r = 0; r < 8; r++) {
      x.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.1})`; x.fillRect(0, r * 64, 512, 64);
      x.strokeStyle = "rgba(60,40,24,.55)"; x.lineWidth = 3;
      x.beginPath(); x.moveTo(0, r * 64); x.lineTo(512, r * 64); x.stroke();
      for (let i = 0; i < 26; i++) {
        x.strokeStyle = `rgba(90,62,38,${0.12 + rnd() * 0.2})`; x.lineWidth = 1.6;
        const y = r * 64 + rnd() * 64;
        x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(150, y + rnd() * 8 - 4, 350, y + rnd() * 8 - 4, 512, y); x.stroke();
      }
    }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 2);
  const woodM = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.65 });

  for (let f = 0; f < floors; f++) {
    if (f > activeFloor) continue;                       // cắt tầng trên để nhìn vào
    const y = f * FH;
    const slab = box(W, 0.09, D, woodM, 0, y + 0.045, 0); g.add(slab);
    const back = box(W, FH, 0.09, wallM, 0, y + FH / 2, -D / 2); g.add(back);
    const left = box(0.09, FH, D, wallM, -W / 2, y + FH / 2, 0); g.add(left);
    const right = box(0.09, FH, D * 0.45, wallM, W / 2, y + FH / 2, -D * 0.27); g.add(right);
    // cửa sổ sau + rèm
    for (let i = 0; i < 4; i++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.0),
        new THREE.MeshStandardMaterial({ color: "#b8d4e4", roughness: 0.08, metalness: 0.3, emissive: "#7a94a8", emissiveIntensity: 0.35 }));
      win.position.set(-2.7 + i * 1.8, y + 0.92, -D / 2 + 0.055); g.add(win);
      g.add(box(1.14, 0.05, 0.04, M("#f0eadc", 0.7), -2.7 + i * 1.8, y + 1.45, -D / 2 + 0.07));
      for (const s of [-1, 1]) g.add(box(0.16, 1.05, 0.04, accentM, -2.7 + i * 1.8 + s * 0.56, y + 0.92, -D / 2 + 0.09));
    }
    // vách ngăn phòng (thấp hơn trần để nhìn dollhouse)
    rooms.filter(r => r.floor === f).forEach(r => {
      if (r.x > -W / 2 + 0.2) g.add(box(0.06, FH * 0.72, r.d, wallM, r.x, y + FH * 0.36, r.z + r.d / 2));
    });
    if (f < floors - 1) { // cầu thang
      for (let i = 0; i < 9; i++) g.add(box(0.72, 0.07, 0.24, M("#8a6a4a", 0.6), W / 2 - 0.5, y + 0.12 + i * (FH / 9), 1.7 - i * 0.24));
    }
  }
  if (activeFloor >= floors - 1) { // mái khi xem tầng trên cùng: chỉ gờ mái, không che nội thất
    const eave = box(W + 0.5, 0.07, 0.5, M("#4a3a32", 0.8), 0, floors * FH + 0.04, -D / 2 + 0.1); g.add(eave);
  }
  // sân + cây + garage hint
  const yard = box(W + 2.4, 0.05, D + 2.2, M("#3d5a3a", 0.95), 0, -0.03, 0.4); g.add(yard);
  for (const [tx, tz] of [[-4.6, 1.8], [4.7, -1.4], [-4.4, -2.2]] as [number, number][]) {
    g.add(cyl(0.05, 0.07, 0.9, M("#5a4230", 0.9), tx, 0.45, tz));
    for (let i = 0; i < 3; i++) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.52 - i * 0.1, 20, 14), M(i ? "#3f6a3c" : "#35592f", 0.95));
      c.position.set(tx + (i - 1) * 0.22, 1.15 + i * 0.26, tz + (i % 2) * 0.16); c.castShadow = true; g.add(c);
    }
  }

  const sofaM = M(style.accent, 0.92), fabricW = M("#e8e0d0", 0.95), woodD = M("#6e5138", 0.6);
  const furnish = (r: RoomDef) => {
    const y = r.floor * FH + 0.09, cx = r.x + r.w / 2, cz = r.z + r.d / 2;
    const add = (o: THREE.Object3D) => g.add(o);
    if (r.kind === "living") {
      add(box(r.w * 0.72, 0.025, r.d * 0.6, M("#b8a488", 0.98), cx, y + 0.015, cz + 0.2));
      add(box(1.7, 0.34, 0.72, sofaM, cx, y + 0.2, cz + 0.75));
      add(box(1.7, 0.55, 0.18, sofaM, cx, y + 0.42, cz + 1.05));
      for (const s of [-1, 1]) add(box(0.18, 0.5, 0.72, sofaM, cx + s * 0.85, y + 0.3, cz + 0.75));
      [-0.42, 0, 0.42].forEach((o, i) => { const c = box(0.36, 0.36, 0.1, M(["#e8c98a", "#f0eadc", "#7a9a8e"][i]!, 0.95), cx + o, y + 0.46, cz + 0.92); c.rotation.x = -0.18; add(c); });
      add(box(0.95, 0.05, 0.5, woodD, cx, y + 0.22, cz + 0.12));
      add(box(1.5, 0.34, 0.34, woodD, cx, y + 0.18, r.z + 0.3));
      const tv = box(1.35, 0.78, 0.05, M("#101216", 0.25, 0.5), cx, y + 0.82, r.z + 0.22); add(tv);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.71), new THREE.MeshBasicMaterial({
        map: canvasTex(640, 360, x => {
          const gr = x.createLinearGradient(0, 0, 640, 360);
          gr.addColorStop(0, "#1b3a52"); gr.addColorStop(1, "#c96a4a");
          x.fillStyle = gr; x.fillRect(0, 0, 640, 360);
          x.fillStyle = "#f7d9a0"; x.beginPath(); x.arc(470, 230, 46, 0, 7); x.fill();
          x.fillStyle = "rgba(14,20,38,.9)"; x.beginPath(); x.moveTo(0, 360); x.lineTo(180, 200); x.lineTo(340, 280); x.lineTo(500, 180); x.lineTo(640, 260); x.lineTo(640, 360); x.fill();
          x.fillStyle = "#fff"; x.font = "800 34px system-ui"; x.fillText("MỘT ĐỜI · 4K", 34, 60);
        }),
      }));
      scr.position.set(cx, y + 0.82, r.z + 0.25); add(scr);
      const plant = cyl(0.13, 0.1, 0.26, M("#b8704f", 0.85), r.x + 0.35, y + 0.13, r.z + 0.4); add(plant);
      for (let i = 0; i < 7; i++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), M("#3f6a3c", 0.9));
        leaf.scale.set(0.35, 1.3, 0.6);
        leaf.position.set(r.x + 0.35 + Math.cos(i * 0.9) * 0.12, y + 0.52, r.z + 0.4 + Math.sin(i * 0.9) * 0.12);
        leaf.rotation.z = Math.cos(i * 0.9) * 0.5; add(leaf);
      }
    } else if (r.kind === "kitchen") {
      add(box(r.w - 0.3, 0.52, 0.5, M("#e4ded2", 0.5), cx, y + 0.27, r.z + 0.32));
      add(box(r.w - 0.24, 0.045, 0.55, M("#3a3d45", 0.25, 0.4), cx, y + 0.55, r.z + 0.32));
      add(box(r.w - 0.6, 0.55, 0.34, M("#d8d0c0", 0.55), cx - 0.1, y + 1.12, r.z + 0.24));
      for (let i = 0; i < 4; i++) { const b = cyl(0.09, 0.09, 0.015, M("#141519", 0.3), r.x + 0.55 + (i % 2) * 0.24, y + 0.585, r.z + 0.22 + Math.floor(i / 2) * 0.22); add(b); }
      add(box(0.5, 0.03, 0.36, M("#9aa2ae", 0.2, 0.9), cx + 0.35, y + 0.58, r.z + 0.32));
      const faucet = cyl(0.016, 0.016, 0.3, M("#c8ccd4", 0.15, 0.95), cx + 0.35, y + 0.72, r.z + 0.16); add(faucet);
      add(box(0.58, 1.25, 0.52, M("#c4cad2", 0.25, 0.8), r.x + r.w - 0.36, y + 0.64, r.z + 0.36)); // tủ lạnh
      add(box(0.02, 0.5, 0.03, M("#6a7280", 0.3, 0.8), r.x + r.w - 0.4, y + 0.8, r.z + 0.64));
      const table = cyl(0.52, 0.52, 0.045, woodD, cx, y + 0.46, cz + 0.55, 36); add(table);
      add(cyl(0.045, 0.06, 0.44, woodD, cx, y + 0.22, cz + 0.55));
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + 0.4;
        const ch = new THREE.Group();
        ch.add(box(0.34, 0.05, 0.34, fabricW, 0, 0.28, 0));
        ch.add(box(0.34, 0.42, 0.05, fabricW, 0, 0.5, -0.16));
        ch.position.set(cx + Math.cos(a) * 0.78, y, cz + 0.55 + Math.sin(a) * 0.78);
        ch.rotation.y = -a + Math.PI / 2; add(ch);
      }
    } else if (r.kind === "bedroom" || r.kind === "kids") {
      const bw = r.kind === "kids" ? 0.85 : 1.25;
      add(box(bw, 0.22, 1.7, woodD, cx - r.w / 4, y + 0.13, cz));
      add(box(bw - 0.06, 0.16, 1.62, fabricW, cx - r.w / 4, y + 0.3, cz));
      add(box(bw - 0.04, 0.09, 1.05, M(r.kind === "kids" ? "#a8c8d8" : style.accent, 0.95), cx - r.w / 4, y + 0.37, cz + 0.26));
      add(box(bw, 0.72, 0.09, woodD, cx - r.w / 4, y + 0.42, cz - 0.88));
      for (const s of r.kind === "kids" ? [0] : [-1, 1]) add(box(0.42, 0.1, 0.28, M("#fbf6ee", 0.95), cx - r.w / 4 + s * 0.3, y + 0.42, cz - 0.66));
      add(box(0.9, 1.3, 0.4, woodD, r.x + r.w - 0.55, y + 0.66, r.z + 0.32)); // tủ quần áo
      for (let i = 0; i < 3; i++) add(box(0.015, 1.1, 0.02, M("#c8a24a", 0.3, 0.8), r.x + r.w - 0.85 + i * 0.3, y + 0.66, r.z + 0.53));
      if (r.kind === "kids") {
        if (hasBaby) {
          const crib = new THREE.Group();
          crib.add(box(0.95, 0.08, 0.52, fabricW, 0, 0.34, 0));
          for (let i = 0; i <= 10; i++) for (const s of [-1, 1])
            crib.add(cyl(0.011, 0.011, 0.5, M("#b99a76", 0.6), -0.47 + i * 0.094, 0.55, s * 0.26));
          crib.add(box(0.7, 0.09, 0.4, M("#f2d7da", 0.95), 0, 0.42, 0));
          crib.position.set(cx + r.w / 4, y, cz + 0.5); add(crib);
        }
        ["#d88a6a", "#7aa8c0", "#e8c98a", "#94b884"].forEach((col, i) =>
          add(box(0.16, 0.16, 0.16, M(col, 0.8), cx + 0.3 + (i % 2) * 0.22, y + 0.09 + Math.floor(i / 2) * 0.17, cz + 1.1)));
      }
    } else if (r.kind === "office") {
      add(box(1.5, 0.05, 0.62, woodD, cx, y + 0.46, r.z + 0.55));
      for (const s of [-1, 1]) add(box(0.05, 0.45, 0.55, M("#2a2c32", 0.4, 0.6), cx + s * 0.7, y + 0.22, r.z + 0.55));
      const lap = buildLaptop("#3a3d45", true);
      lap.scale.setScalar(0.42); lap.position.set(cx - 0.25, y + 0.49, r.z + 0.58); lap.rotation.y = 0.15; add(lap);
      add(box(0.72, 0.44, 0.035, M("#101216", 0.25), cx + 0.42, y + 0.78, r.z + 0.38));
      add(box(0.4, 0.08, 0.4, M("#23252c", 0.85), cx, y + 0.3, r.z + 1.15));
      add(box(0.4, 0.55, 0.08, M("#23252c", 0.85), cx, y + 0.6, r.z + 1.36));
      // kệ sách đầy sách màu
      add(box(0.85, 1.25, 0.26, woodD, r.x + 0.55, y + 0.63, r.z + 0.2));
      const cols = ["#a84a44", "#33506e", "#c8a24a", "#3f6a3c", "#6e4a7a", "#d8d0c0"];
      for (let sh = 0; sh < 4; sh++) for (let i = 0; i < 11; i++)
        add(box(0.045, 0.2 + (i % 3) * 0.025, 0.16, M(cols[(i + sh * 2) % 6]!, 0.85), r.x + 0.22 + i * 0.062, y + 0.2 + sh * 0.3, r.z + 0.24));
      const lamp = cyl(0.02, 0.09, 0.5, M("#2a2c32", 0.4, 0.6), r.x + r.w - 0.3, y + 0.25, cz + 0.8); add(lamp);
      add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), new THREE.MeshStandardMaterial({ color: "#ffe9c4", emissive: "#ffd9a0", emissiveIntensity: 0.9 })));
      (g.children[g.children.length - 1] as THREE.Mesh).position.set(r.x + r.w - 0.3, y + 0.56, cz + 0.8);
    } else if (r.kind === "bath") {
      const tile = M("#cfe0e2", 0.25);
      add(box(r.w - 0.1, 0.03, r.d - 0.1, tile, cx, y + 0.02, cz));
      const tub = box(1.35, 0.42, 0.62, M("#f4f6f8", 0.15), cx, y + 0.22, r.z + 0.45); add(tub);
      add(box(1.2, 0.05, 0.48, M("#8fc4d8", 0.08), cx, y + 0.4, r.z + 0.45));
      add(box(0.7, 0.5, 0.42, M("#e4ded2", 0.5), r.x + 0.5, y + 0.26, cz + 0.7));
      const basin = cyl(0.17, 0.12, 0.1, M("#f4f6f8", 0.15), r.x + 0.5, y + 0.55, cz + 0.7); add(basin);
      const wc = cyl(0.16, 0.12, 0.3, M("#f4f6f8", 0.15), r.x + r.w - 0.35, y + 0.16, cz + 0.7); add(wc);
      add(box(0.36, 0.42, 0.14, M("#f4f6f8", 0.15), r.x + r.w - 0.35, y + 0.42, cz + 0.95));
      const mir = new THREE.Mesh(new THREE.CircleGeometry(0.26, 32), new THREE.MeshStandardMaterial({ color: "#9ab4c4", roughness: 0.05, metalness: 0.95 }));
      mir.position.set(r.x + 0.5, y + 0.95, cz + 0.93); mir.rotation.y = Math.PI; add(mir);
    } else if (r.kind === "gym") {
      add(box(0.62, 0.025, 1.8, M("#2e7d6b", 0.95), cx - 0.5, y + 0.03, cz));
      [8, 12, 16].forEach((kg, i) => {
        const r2 = 0.085 + kg * 0.002;
        const ball = new THREE.Mesh(new THREE.SphereGeometry(r2, 22, 16), M("#1c1e24", 0.6));
        ball.position.set(cx + 0.4 + i * 0.32, y + r2, cz + 0.7); ball.castShadow = true; add(ball);
      });
      add(box(0.32, 0.09, 1.2, M("#23252c", 0.85), cx + 0.6, y + 0.3, cz - 0.5));
    } else if (r.kind === "altar") {
      add(box(1.1, 0.75, 0.42, M("#4a3423", 0.55), cx, y + 0.38, r.z + 0.35));
      for (const s of [-1, 1]) {
        add(cyl(0.035, 0.045, 0.16, M("#c8a24a", 0.3, 0.8), cx + s * 0.38, y + 0.84, r.z + 0.35));
        const flame = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10),
          new THREE.MeshStandardMaterial({ color: "#ffd9a0", emissive: "#ff9a3a", emissiveIntensity: 2 }));
        flame.scale.y = 1.8; flame.position.set(cx + s * 0.38, y + 0.98, r.z + 0.35); add(flame);
      }
      add(box(0.34, 0.44, 0.03, M("#2c2118", 0.6), cx, y + 0.98, r.z + 0.24));
      const cushion = cyl(0.3, 0.34, 0.1, M("#7a4a3a", 0.95), cx, y + 0.06, cz + 0.5); add(cushion);
    } else {
      add(box(0.8, 0.5, 0.4, woodD, cx, y + 0.26, cz));
      add(box(0.55, 0.85, 0.5, M("#d8dce2", 0.4, 0.5), r.x + 0.45, y + 0.44, r.z + 0.4)); // máy giặt
      const door = cyl(0.19, 0.19, 0.03, M("#2c3542", 0.15, 0.6), r.x + 0.45, y + 0.44, r.z + 0.67);
      door.rotation.x = Math.PI / 2; add(door);
    }
  };
  rooms.filter(r => r.floor <= activeFloor).forEach(furnish);
  return g;
}
