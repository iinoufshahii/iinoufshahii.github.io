/** Building blocks for the flight: shapes, surface textures and small helpers. */
import * as THREE from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const { clamp, lerp, smoothstep } = THREE.MathUtils;
// The canvases need the real font names, which next/font keeps in CSS variables (app/layout.tsx).
const font = (name, backup) => [getComputedStyle(document.documentElement).getPropertyValue(name).trim(), backup].filter(Boolean).join(", ");
export const HAND = font("--font-reenie", '"Segoe Print", "Bradley Hand", cursive');
export const GOTHIC = font("--font-pirata", '"Old English Text MT", Georgia, serif');
export const SANS = font("--font-geist-sans", '"Segoe UI", sans-serif');
export const POSTER = font("--font-anton", "Impact, sans-serif");

/** Repeatable random numbers, so the scene looks the same on every visit. */
export function dice(seed) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}

/* ---------- textures ---------- */

export function paint(w, h, draw, srgb = true) {
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  draw(canvas.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Turns a tiling height function (0..1, 0..1) into a normal map. */
function bumps(size, height, strength) {
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = height(x / size, y / size);
  const at = (x, y) => h[((y + size) % size) * size + ((x + size) % size)];
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (at(x - 1, y) - at(x + 1, y)) * strength, dy = (at(x, y - 1) - at(x, y + 1)) * strength;
    const l = 1 / Math.hypot(dx, dy, 1), i = (y * size + x) * 4;
    data[i] = (dx * l * 0.5 + 0.5) * 255; data[i + 1] = (dy * l * 0.5 + 0.5) * 255; data[i + 2] = (l * 0.5 + 0.5) * 255; data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(data, size, size);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

function cells(n, seed) {
  const r = dice(seed), p = Array.from({ length: n * n }, () => [r(), r()]);
  return (u, v) => { // distance to the nearest and second nearest point, tiling
    const x = u * n, y = v * n, cx = Math.floor(x), cy = Math.floor(y);
    let a = 9, b = 9;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const q = p[((cy + j + n) % n) * n + ((cx + i + n) % n)];
      const d = Math.hypot(cx + i + q[0] - x, cy + j + q[1] - y);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    return [a, b];
  };
}

let made = null;
export function surfaces() {
  if (made) return made;
  const hide = cells(26, 7), pores = cells(60, 3), grain = cells(48, 11), r = dice(5);
  const tau = Math.PI * 2;
  made = {
    leather: bumps(256, (u, v) => { const [a, b] = hide(u, v); return smoothstep(b - a, 0, 0.35) * 0.8 + pores(u, v)[0] * 0.25; }, 1.5),
    plastic: bumps(256, (u, v) => grain(u, v)[0] * 0.5, 0.75),
    cloth: bumps(256, (u, v) => { const x = u * 32, y = v * 32, o = (Math.floor(x) + Math.floor(y)) % 2; return o ? Math.abs(Math.sin(x * Math.PI)) * 0.7 + 0.3 * Math.abs(Math.sin(y * tau * 1.5)) : Math.abs(Math.sin(y * Math.PI)) * 0.7 + 0.3 * Math.abs(Math.sin(x * tau * 1.5)); }, 1.6),
    paper: bumps(128, () => r(), 0.28),
  };
  return made;
}
export function scaled(tex, x, y = x) { const t = tex.clone(); t.repeat.set(x, y); t.needsUpdate = true; return t; }
export const dropSurfaces = () => { made = null; };

/** Physically based material with one of the surfaces above. */
export function mat(color, roughness, o = {}) {
  const { bump, repeat = 1, depth = 1, ...rest } = o;
  const m = new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, ...rest });
  if (bump) { m.normalMap = scaled(surfaces()[bump], repeat); m.normalScale.setScalar(depth); }
  return m;
}

/* ---------- shapes ---------- */

export function mesh(geo, material, shadow = true) {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = m.receiveShadow = shadow;
  return m;
}

export function roundRect(path, w, h, r, cx = 0, cy = 0) {
  const x = cx - w / 2, y = cy - h / 2;
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y); path.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  path.lineTo(x + w, y + h - r); path.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  path.lineTo(x + r, y + h); path.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  path.lineTo(x, y + r); path.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return path;
}

export function extrude(shape, depth, bevel = 0, curve = 12, steps = 4) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.0001, depth - 2 * bevel), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: steps, curveSegments: curve });
  g.translate(0, 0, bevel);
  return toCreasedNormals(g, 0.6);
}

/** Rounded slab lying flat, its underside at y = 0. */
export function slab(w, h, d, r, b = 0.012, curve = 10) {
  const g = extrude(roundRect(new THREE.Shape(), w, d, r), h, b, curve, 3);
  g.rotateX(-Math.PI / 2);
  return g;
}

/** The soft squared-off oval of an aircraft window. */
export function oval(w, h, n = 144, k = 3.1) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    return new THREE.Vector2((w / 2) * Math.sign(c) * Math.pow(Math.abs(c), 2 / k), (h / 2) * Math.sign(s) * Math.pow(Math.abs(s), 2 / k));
  });
}

/** Skin stretched over a row of rings. Each ring is a list of points; the last joins the first. */
export function loft(rings, uv = (i, j, p) => [p.x, p.y]) {
  const n = rings[0].length, pos = [], uvs = [], idx = [];
  rings.forEach((ring, i) => { for (let j = 0; j <= n; j++) { const p = ring[j % n]; pos.push(p.x, p.y, p.z); uvs.push(...uv(i / (rings.length - 1), j / n, p)); } });
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal, a = V(), b = V();
  for (let i = 0; i < rings.length; i++) { // close the seam
    const s = i * (n + 1), e = s + n;
    a.fromBufferAttribute(N, s).add(b.fromBufferAttribute(N, e)).normalize();
    N.setXYZ(s, a.x, a.y, a.z); N.setXYZ(e, a.x, a.y, a.z);
  }
  return g;
}

/** A wing, fin or tailplane: runs along -x, front edge towards -z. */
export function foil({ root, tip, span, sweep, rise, thick = 0.12, steps = 14 }) {
  const n = 40, rings = [];
  for (let s = 0; s <= steps; s++) {
    const k = s / steps, c = lerp(root, tip, k);
    rings.push(Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2, x = (1 - Math.cos(a)) / 2;
      const y = 5 * thick * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4) * (a < Math.PI ? 1.1 : -0.7);
      return V(-span * k, rise * k * k + y * c, sweep * k + x * c);
    }));
  }
  rings.push(rings[steps].map(() => V(-span - 0.01, rise, sweep + tip / 2)));
  return loft(rings, (i, j, p) => [-p.x / span, (p.z - sweep * (-p.x / span)) / root]);
}

/** Soft dark patch where something rests on a surface. */
export function contact(w, d, strength = 0.55, blur = 0.16) {
  const t = paint(256, 256, (c) => { c.filter = "blur(17px)"; c.fillStyle = "#000"; c.beginPath(); c.roundRect(42, 42, 172, 172, 26); c.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry((w + blur) * 1.42, (d + blur) * 1.42), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: strength, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.002;
  return m;
}

/**
 * Makes the soft reflections (an environment map) out of a small scene. Its blur shader is slow to compile, more than
 * a second on some computers, so that starts right away in the background: wait for `ready` before the first one.
 */
export function envMaker(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  let blank = null, ready = Promise.resolve();
  if (pmrem._setSize && pmrem._allocateTargets) { // private to three.js; if they ever go, the first map just takes longer
    pmrem._setSize(256); blank = pmrem._allocateTargets();
    const old = renderer.getRenderTarget(); renderer.setRenderTarget(blank);
    ready = renderer.compileAsync(new THREE.Mesh(pmrem._lodPlanes[0], pmrem._blurMaterial), new THREE.OrthographicCamera());
    renderer.setRenderTarget(old);
  }
  return { pmrem, blank, ready, dispose() { blank?.dispose(); pmrem.dispose(); } };
}

/** The CSS transform that lays a page element, `w` by `h` pixels with its corner at `left`, `top`, exactly over a flat rectangle in the 3D scene. */
const inv = new THREE.Matrix4(), flat = new THREE.Matrix4(), view = new THREE.Matrix4();
export function overlay(camera, object, toObject, left, top) {
  const W = innerWidth, H = innerHeight;
  view.set(W / 2, 0, 0, W / 2 - left, 0, -H / 2, 0, H / 2 - top, 0, 0, 1, 0, 0, 0, 0, 1);
  flat.copy(view).multiply(camera.projectionMatrix).multiply(inv.copy(camera.matrixWorld).invert()).multiply(object.matrixWorld).multiply(toObject);
  const k = 1 / flat.elements[15];
  return `matrix3d(${flat.elements.map((n) => (n * k).toFixed(9)).join(",")})`;
}
