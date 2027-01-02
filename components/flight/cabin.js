/** Inside the plane: window wall, seats, tray and the wing outside. */
import * as THREE from "three";
import { V, SANS, lerp, paint, mat, mesh, slab, extrude, roundRect, oval, loft, foil, dice } from "./kit.js";

export const WIN = { y: 0.55, z: -0.6, w: 1.18, h: 1.66 };
export const TABLE = -1.7;
const PITCH = 3.1, WALL = -3.36;
/** Where each window sits along the cabin, and how far its shade is pulled down. */
const WINDOWS = [[-3, 0.5], [-2, 0.95], [-1, 0.34], [0, 0.24], [1, 0.6], [2, 0.3]].map(([i, drop]) => ({ z: WIN.z + i * PITCH, drop }));

/** The parts of the screen that show the sky: one box (left, bottom, right, top; 0 to 1) for each window in view. */
export function viewsOut(camera) {
  const p = V(), views = [];
  for (const { z, drop } of WINDOWS) {
    let l = 1, b = 1, r = 0, t = 0, behind = false;
    for (const s of [-0.5, 0.5]) for (const y of [-WIN.h / 2, WIN.h / 2 - drop]) {
      p.set(WALL - 0.31, WIN.y + y, z + s * WIN.w).applyMatrix4(camera.matrixWorldInverse);
      if (p.z > -0.1) { behind = true; break; }
      p.applyMatrix4(camera.projectionMatrix); const x = p.x / 2 + 0.5, Y = p.y / 2 + 0.5;
      l = Math.min(l, x); r = Math.max(r, x); b = Math.min(b, Y); t = Math.max(t, Y);
    }
    const box = [Math.max(0, l - 0.004), Math.max(0, b - 0.006), Math.min(1, r + 0.004), Math.min(1, t + 0.006)];
    if (!behind && box[2] > box[0] && box[3] > box[1]) views.push(box);
  }
  return views;
}

export function buildWing() {
  const g = new THREE.Group();
  const skin = paint(2048, 1024, (c, W, H) => {
    const w = 1024, h = 512; c.scale(W / w, H / h);
    const s = c.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#f2f3f5"); s.addColorStop(0.1, "#c4c9d0"); s.addColorStop(0.7, "#d3d7dc"); s.addColorStop(1, "#aab0b8");
    c.fillStyle = s; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(20,24,32,.85)"; c.lineWidth = 4;
    for (const y of [0.11, 0.7]) { c.beginPath(); c.moveTo(0, h * y); c.lineTo(w, h * y); c.stroke(); }
    for (const x of [0.12, 0.3, 0.47, 0.66, 0.84]) { c.beginPath(); c.moveTo(w * x, h * 0.7); c.lineTo(w * x, h); c.stroke(); c.globalAlpha = 0.4; c.beginPath(); c.moveTo(w * x, 0); c.lineTo(w * x, h * 0.7); c.stroke(); c.globalAlpha = 1; }
    c.fillStyle = "rgba(60,66,76,.35)"; for (let x = 20; x < w; x += 16) for (const y of [0.14, 0.4, 0.67]) c.fillRect(x, h * y, 3, 3);
    c.fillStyle = "#b32b32"; c.font = "600 15px sans-serif"; c.fillText("NO STEP", w * 0.32, h * 0.76); c.fillText("NO STEP", w * 0.52, h * 0.76);
  });
  skin.flipY = false;
  const metal = mat(0x6a7078, 0.5, { map: skin, metalness: 0.1, envMapIntensity: 0.3, specularIntensity: 0.35, side: THREE.DoubleSide });
  g.add(mesh(foil({ root: 4.3, tip: 1.15, span: 17, sweep: 5.4, rise: 1.15, thick: 0.11, steps: 26 }), metal, false));
  const let_ = mesh(foil({ root: 1.15, tip: 0.5, span: 1.7, sweep: 1, rise: 0, thick: 0.08 }), mat(0xa01820, 0.35, { side: THREE.DoubleSide }), false);
  let_.rotation.z = -1.25; let_.position.set(-17, 1.15, 5.4); g.add(let_);
  [[-4.2, 0.4], [-9, 0.62]].forEach(([x, k]) => { // flap fairings
    const f = mesh(new THREE.SphereGeometry(1, 20, 12), mat(0xc3c8cf, 0.45), false); f.scale.set(0.13, 0.13, 0.85);
    f.position.set(x, 0.03 + 1.15 * k * k * 0.5 - 0.1, 3.9 + x * -0.12); g.add(f);
  });
  g.position.set(-5.4, -1.72, -3.1);
  return g;
}

function windowWall(g) {
  const plastic = mat(0xe9e4da, 0.62, { bump: "plastic", repeat: 1.6, depth: 0.35 });
  const inner = mat(0xe2ddd3, 0.55, { bump: "plastic", repeat: 2, depth: 0.25, side: THREE.DoubleSide });
  const rubber = mat(0x2a2b2e, 0.75), dark = mat(0x1a1a1c, 0.9);
  const outer = [WIN.w + 0.62, WIN.h + 0.66];

  const backing = new THREE.Shape(); roundRect(backing, 24, 12, 0.1);
  WINDOWS.forEach(({ z }) => backing.holes.push(new THREE.Path(oval(WIN.w + 0.02, WIN.h + 0.02, 72).map((p) => p.clone().add(new THREE.Vector2(-z, WIN.y))))));
  const bg = extrude(backing, 0.06); bg.rotateY(Math.PI / 2);
  const wall = mesh(bg, dark); wall.position.x = WALL - 0.42; g.add(wall);

  const panel = roundRect(new THREE.Shape(), PITCH - 0.025, 3.5, 0.05);
  panel.holes.push(new THREE.Path(oval(...outer, 72)));
  const pg = extrude(panel, 0.09, 0.016, 8, 3); pg.rotateY(Math.PI / 2);

  // The deep, soft-edged frame around each window.
  const steps = [[0, -0.07, -0.03], [0.0, 0, 0.012], [0.012, 0.03, 0.022], [0.05, 0.09, 0.012], [0.16, 0.2, -0.05], [0.33, 0.33, -0.14], [0.6, 0.5, -0.235], [0.86, 0.59, -0.29], [1, 0.62, -0.32]];
  const rings = steps.map(([, cut, x]) => oval(outer[0] - cut, outer[1] - cut * 1.065).map((p) => V(x, p.y, -p.x)));
  const reveal = loft(rings, (i, j, p) => [p.z, p.y]);
  const seal = loft([[0, -0.3], [0.03, -0.285], [0.07, -0.3], [0.075, -0.34]].map(([cut, x]) => oval(WIN.w - cut, WIN.h - cut).map((p) => V(x, p.y, -p.x))));
  const paneGeo = new THREE.ShapeGeometry(new THREE.Shape(oval(WIN.w, WIN.h))); paneGeo.rotateY(Math.PI / 2);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transparent: true, opacity: 0.07, depthWrite: false, clearcoat: 1 });
  const frost = paint(768, 1024, (c, w, h) => {
    const r = dice(21);
    for (let i = 0; i < 46; i++) { // fine scratches
      c.strokeStyle = `rgba(255,255,255,${0.04 + r() * 0.12})`; c.lineWidth = 0.6 + r(); const x = r() * w, y = r() * h, a = r() * 6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * 40, y + Math.sin(a) * 40, x + Math.cos(a + 0.3) * 110, y + Math.sin(a + 0.3) * 110); c.stroke();
    }
    const crystal = (x, y, a, len, w0, deep) => { // ice grows as branching needles
      if (len < 5) return; const X = x + Math.cos(a) * len, Y = y + Math.sin(a) * len;
      c.strokeStyle = `rgba(255,255,255,${0.32 * w0})`; c.lineWidth = 1.7 * w0; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke();
      if (deep) for (let k = 0.25; k < 1; k += 0.2) for (const s of [-1, 1]) crystal(lerp(x, X, k), lerp(y, Y, k), a + s * 1.02, len * (1 - k) * 0.5, w0 * 0.75, deep - 1);
    };
    for (let i = 0; i < 38; i++) { const t = r(), x = w * (0.1 + t * 0.8), y = h * (0.985 - Math.pow(Math.abs(t - 0.5) * 2, 5) * 0.12 + r() * 0.02); crystal(x, y, -Math.PI / 2 + (r() - 0.5) * 2, 22 + r() * 62, 0.9, 2); }
    const f = c.createRadialGradient(w / 2, h * 1.1, 60, w / 2, h * 1.1, 330); f.addColorStop(0, "rgba(255,255,255,.4)"); f.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = f; c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(25,30,38,.9)"; c.beginPath(); c.arc(w / 2, h * 0.9, 5, 0, 7); c.fill(); // breather hole
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2; c.stroke();
  });
  const frostMat = new THREE.MeshBasicMaterial({ map: frost, transparent: true, depthWrite: false, opacity: 0.75 });
  const blindMat = mat(0xd9d2c4, 0.6, { side: THREE.DoubleSide, bump: "plastic", repeat: 2, depth: 0.3 });
  WINDOWS.forEach(({ z, drop }) => {
    const p = mesh(pg, plastic); p.position.set(WALL - 0.09, WIN.y, z);
    const r = mesh(reveal, inner); r.position.set(WALL, WIN.y, z);
    const s = mesh(seal, rubber); s.castShadow = false; s.position.set(WALL, WIN.y, z);
    const pane = mesh(paneGeo, glass, false); pane.position.set(WALL - 0.31, WIN.y, z); pane.renderOrder = 40;
    const ice = mesh(new THREE.PlaneGeometry(WIN.w, WIN.h), frostMat, false); ice.rotation.y = Math.PI / 2; ice.position.set(WALL - 0.315, WIN.y, z); ice.renderOrder = 41;
    const cloth = mesh(new THREE.BoxGeometry(0.02, drop + 0.2, WIN.w + 0.1), blindMat); cloth.position.set(WALL - 0.355, WIN.y + WIN.h / 2 - drop / 2 + 0.1, z);
    const grip = mesh(slab(0.035, 0.035, WIN.w - 0.08, 0.012, 0.008), blindMat); grip.position.set(WALL - 0.335, WIN.y + WIN.h / 2 - drop, z);
    g.add(p, r, s, pane, ice, cloth, grip);
  });
  // Wall above and below the window panels.
  const cove = [[0, 2.32], [0.02, 2.7], [0.16, 3.2], [0.5, 3.7], [1.1, 4.15], [3.2, 4.5], [8, 4.55]].map(([x, y]) => V(WALL + x, y, 0));
  const strip = (pts, m) => { const c = new THREE.CatmullRomCurve3(pts).getPoints(30), s = new THREE.Shape([...c.map((p) => new THREE.Vector2(p.x, p.y)), ...c.reverse().map((p) => new THREE.Vector2(p.x - 0.05, p.y + 0.05))]); const e = extrude(s, 24); e.translate(0, 0, -12); g.add(mesh(e, m)); };
  strip(cove, plastic);
  strip([[-0.02, -1.23], [0.0, -1.6], [0.1, -2.1], [0.12, -3.4], [0.12, -5]].map(([x, y]) => V(WALL + x, y, 0)), mat(0xb9b4ab, 0.75, { bump: "cloth", repeat: 6, depth: 0.6 }));
  const rail = mesh(new THREE.CapsuleGeometry(0.035, 24, 6, 12), mat(0x8f9298, 0.35, { metalness: 0.7 })); rail.rotation.x = Math.PI / 2; rail.position.set(WALL + 0.01, -1.225, 0); g.add(rail);
}

function seat(x) {
  const g = new THREE.Group();
  const leather = mat(0xb01c26, 0.5, { bump: "leather", repeat: 1.7, depth: 0.42, clearcoat: 0.12, clearcoatRoughness: 0.5 });
  const plastic = mat(0xb5b0a6, 0.55, { bump: "plastic", repeat: 1.6, depth: 0.5 });
  const back = mesh(extrude(roundRect(new THREE.Shape(), 4.5, 6.6, 0.7), 0.95, 0.3, 18, 10), leather); back.position.set(0, -1.6, -4.42);
  const niche = mesh(extrude(roundRect(new THREE.Shape(), 3.86, 1.62, 0.2), 0.05, 0.02, 10), plastic); niche.position.set(0, -0.72, -3.5);
  const floorMat = mat(0x8f8a81, 0.65, { bump: "plastic", repeat: 2, depth: 0.5 });
  const well = mesh(extrude(roundRect(new THREE.Shape(), 3.62, 1.38, 0.14), 0.01), floorMat); well.position.set(0, -0.72, -3.449);
  const latch = mesh(extrude(roundRect(new THREE.Shape(), 0.16, 0.36, 0.07), 0.06, 0.022, 8), mat(0xc9ccd1, 0.28, { metalness: 0.9 })); latch.position.set(0, 0.2, -3.45);
  const card = paint(1024, 160, (c) => { c.fillStyle = "#2b2823"; c.textAlign = "center"; c.font = `500 44px ${SANS}`; c.letterSpacing = "3px"; c.fillText("Fasten seat belt while seated", 512, 94); });
  const placard = mesh(new THREE.PlaneGeometry(1.7, 0.266), mat(0xffffff, 0.6, { map: card, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), false); placard.position.set(0, -1.13, -3.436);
  g.add(back, niche, well, latch, placard);
  const cover = mesh(extrude(roundRect(new THREE.Shape(), 2.9, 1.25, 0.1), 0.03, 0.012, 8), mat(0xece6da, 0.9, { bump: "cloth", repeat: 5, depth: 0.7, sheen: 0.4 })); cover.position.set(0, 1.03, -3.485);
  const mark = paint(512, 512, (c) => { c.font = '400 330px "Geeza Pro", "Segoe UI", sans-serif'; c.textAlign = "center"; c.fillStyle = "#a81a23"; c.fillText("ن", 256, 330); c.globalCompositeOperation = "source-atop"; c.strokeStyle = "rgba(255,190,190,.35)"; c.lineWidth = 2; for (let i = -512; i < 512; i += 7) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 512, 512); c.stroke(); } });
  const stitch = mesh(new THREE.PlaneGeometry(0.62, 0.62), mat(0xffffff, 0.7, { map: mark, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), false); stitch.position.set(0, 1.03, -3.45);
  g.add(cover, stitch);
  // Seams: rows of thread along the leather.
  const spots = [];
  for (const sx of [-2.02, 2.02]) for (let y = -4; y < 1.45; y += 0.082) spots.push([sx, y, 0]);
  for (let sx = -1.96; sx < 1.98; sx += 0.082) spots.push([sx, 0.33, Math.PI / 2]);
  const thread = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0075, 0.04, 3, 6), mat(0xe98b86, 0.7), spots.length), o = new THREE.Object3D();
  spots.forEach(([a, b, r], i) => { o.position.set(a, b, -3.468); o.rotation.z = r; o.updateMatrix(); thread.setMatrixAt(i, o.matrix); });
  g.add(thread);
  g.position.x = x;
  return g;
}

function tray(g) {
  const plastic = mat(0xd3cec4, 0.5, { bump: "plastic", repeat: 1.3, depth: 0.45, clearcoat: 0.15, clearcoatRoughness: 0.4 });
  const top = mesh(slab(4.75, 0.13, 2.95, 0.3, 0.045, 16), plastic); top.position.set(0, TABLE - 0.13, -1.85); g.add(top);
  const rim = roundRect(new THREE.Shape(), 4.6, 2.8, 0.25); rim.holes.push(roundRect(new THREE.Path(), 4.5, 2.7, 0.21));
  const rg = extrude(rim, 0.028, 0.012, 14, 4); rg.rotateX(-Math.PI / 2);
  const edge = mesh(rg, plastic); edge.position.set(0, TABLE - 0.012, -1.85); g.add(edge);
  const steel = mat(0x9da1a8, 0.3, { metalness: 0.9 });
  for (const x of [-2.28, 2.28]) { const arm = mesh(slab(0.1, 0.16, 2.3, 0.04, 0.02), steel); arm.position.set(x, TABLE - 0.3, -2.55); g.add(arm); }
}

/** The window side, and the table side, which is out of view until you turn to it. */
export function buildCabin() {
  const side = new THREE.Group(), g = new THREE.Group();
  windowWall(side);
  g.add(seat(0), seat(5.1));
  tray(g);
  const floor = mesh(new THREE.PlaneGeometry(30, 30), mat(0x2b2d35, 0.95, { bump: "cloth", repeat: 40 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -5; side.add(floor);
  return { side, table: g };
}
