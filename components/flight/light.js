/** Times of day. The sun only ever moves forward: it sinks below the clouds before the moon rises, and comes up again on the other side. */
import * as THREE from "three";
import { V, lerp, dice, paint, envMaker } from "./kit.js";
import { WIN, TABLE } from "./cabin.js";

const c = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);
/** The three buttons, and where each sits on the clock below. The clock wraps at 3. */
export const HOURS = { Day: 0, Sunset: 1, Night: 2 };
/**
 * One day, from noon to noon. The window looks along -x, with -z to the right, so the sun travels right as it goes down.
 * from: where light enters the cabin (the sun, then the moon; always dark while it changes over).
 * disc, moon: where each hangs in the sky; below 0 it is under the horizon.
 */
const CLOCK = [
  { at: 0, from: V(-3.7, 2.3, 1.15), disc: V(-3.7, 2.3, 1.15), moon: V(-3.7, -1.4, 1), sun: c(0xffe6c0, 11.5), skySun: c(0xfff4e4, 1.35), moonlight: c(0), top: c(0x0a48c4, 0.72), hor: c(0x94c4f2, 0.74), amb: c(0x86abdc, 0.6), room: c(0xfff3e2, 1.05), pane: c(0xe6efff, 6.5), lamp: 0, stars: 0, beam: 0.035, expo: 0.95 },
  { at: 0.6, from: V(-3.7, 1.8, -0.5), disc: V(-3.7, 1.05, -0.12), moon: V(-3.7, -1.4, 1), sun: c(0xffcb8a, 14), skySun: c(0xffcf94, 1.5), moonlight: c(0), top: c(0x215bb8, 0.7), hor: c(0xf4cfa8, 0.8), amb: c(0xa3a2c2, 0.56), room: c(0xffecd4, 0.8), pane: c(0xffd9ae, 5.4), lamp: 0, stars: 0, beam: 0.07, expo: 0.97 },
  { at: 1, from: V(-3.7, 1.5, -1.3), disc: V(-3.7, 0.36, -0.52), moon: V(-3.7, -1.4, 1), sun: c(0xff9447, 17), skySun: c(0xff8438, 1.7), moonlight: c(0), top: c(0x2a4596, 0.62), hor: c(0xffa878, 0.74), amb: c(0x8d6f9e, 0.5), room: c(0xffe0c6, 0.6), pane: c(0xffab78, 4.4), lamp: 0, stars: 0, beam: 0.06, expo: 1 },
  { at: 1.3, from: V(-3.7, 1.1, -1.5), disc: V(-3.7, -0.1, -0.74), moon: V(-3.7, -1, 0.8), sun: c(0xff6a38, 4), skySun: c(0xff6a40, 0.5), moonlight: c(0), top: c(0x1b2b68, 0.5), hor: c(0xc8746c, 0.46), amb: c(0x5f4a80, 0.34), room: c(0xffc8a4, 0.3), pane: c(0xe0705c, 1.7), lamp: 18, stars: 0.05, beam: 0.03, expo: 1.02 },
  { at: 1.55, from: V(-3.7, 0.9, -1.6), disc: V(-3.7, -0.9, -1), moon: V(-3.7, -0.3, 0.62), sun: c(0x9a5a70, 0), skySun: c(0x8a3050, 0.12), moonlight: c(0x9db7ec, 0), top: c(0x0a1434, 0.5), hor: c(0x54406c, 0.42), amb: c(0x34345c, 0.27), room: c(0xffd2a4, 0.17), pane: c(0x5d5488, 0.6), lamp: 48, stars: 0.5, beam: 0.006, expo: 1.05 },
  { at: 1.55, from: V(-3.7, 2.4, 0.9) },
  { at: 2, from: V(-3.7, 2.4, 0.9), disc: V(-3.7, -2.5, 0), moon: V(-3.7, 0.6, 0.27), sun: c(0x7f9fe0, 0.8), skySun: c(0), moonlight: c(0x9db7ec, 0.2), top: c(0x050a1c, 0.5), hor: c(0x17264a, 0.42), amb: c(0x2a3c68, 0.24), room: c(0xffd9a8, 0.12), pane: c(0x3d5a99, 0.35), lamp: 62, stars: 1, beam: 0.006, expo: 1.05 },
  { at: 2.45, from: V(-3.7, 2.4, 0.3), disc: V(-3.7, -0.9, 1.9), moon: V(-3.7, 1.3, -0.15), sun: c(0x8a90b8, 0), skySun: c(0xa04a58, 0.15), moonlight: c(0x9db7ec, 0), top: c(0x14275c, 0.5), hor: c(0x8a6280, 0.46), amb: c(0x4a4c78, 0.3), room: c(0xffdcb8, 0.25), pane: c(0x8878a8, 0.9), lamp: 36, stars: 0.3, beam: 0.006, expo: 1.03 },
  { at: 2.45, from: V(-3.7, 1, 1.6) },
  { at: 2.72, from: V(-3.7, 1.4, 1.5), disc: V(-3.7, 0.5, 1.7), moon: V(-3.7, 1.8, -0.5), sun: c(0xffb47c, 9), skySun: c(0xffa868, 1.3), moonlight: c(0), top: c(0x2f5cb4, 0.64), hor: c(0xffc8a8, 0.76), amb: c(0x9a8cb4, 0.5), room: c(0xffe8d2, 0.7), pane: c(0xffcfaa, 4), lamp: 0, stars: 0, beam: 0.05, expo: 1 },
];
CLOCK.forEach((k, i) => { if (k.disc === undefined) CLOCK[i] = { ...CLOCK[i - 1], ...k }; });
CLOCK.push({ ...CLOCK[0], at: 3 });
const SPOTS = ["from", "disc", "moon"], COLORS = ["sun", "skySun", "moonlight", "top", "hor", "amb", "room", "pane"], NUMBERS = ["lamp", "stars", "beam", "expo"];

/** A stand-in cabin, used only for reflections and soft light. */
function standIn() {
  const s = new THREE.Scene(), parts = [], box = (w, h, d, x, y, z, color) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); parts.push([m, color]); };
  const seat = c(0x9a2028, 0.7), strip = new THREE.Color(1, 0.86, 0.68);
  box(14, 9, 20, 3, 0.5, 0, (k, l) => k.copy(l.room));
  box(13.8, 0.1, 19.8, 3, -3.9, 0, (k, l) => k.copy(l.room).multiplyScalar(0.25));
  box(7, 6, 0.4, 1, -1, -5, (k, l) => k.copy(l.room).multiply(seat));
  for (let i = -3; i < 4; i++) box(0.2, 2.1, 1.35, -3.85, 1.4, -0.6 + i * 3.1, (k, l) => k.copy(l.pane));
  box(0.5, 0.1, 18, 1.5, 4.85, 0, (k, l) => k.copy(strip).multiplyScalar(lerp(2.4, 1.6, Math.min(1, l.lamp / 30))));
  return { scene: s, tint: (look) => parts.forEach(([m, f]) => f(m.material.color, look)), dispose: () => parts.forEach(([m]) => { m.geometry.dispose(); m.material.dispose(); }) };
}

export function buildLight(renderer, scene, sky, coffee) {
  const sun = new THREE.DirectionalLight(0xffffff, 1), lamp = new THREE.SpotLight(0xffcf96, 0, 12, 0.42, 0.75, 1.7), spill = new THREE.PointLight(0xffffff, 0, 7, 1.6);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 2.2; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.026;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24 });
  sun.target.position.set(-0.6, -1.2, -1.8);
  lamp.position.set(0.7, 4.3, 0.5); lamp.target.position.set(0, TABLE, -1.7); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.radius = 5; lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = 0.02;
  sun.shadow.autoUpdate = lamp.shadow.autoUpdate = false;
  spill.position.set(-2.9, WIN.y, WIN.z);
  scene.add(sun, sun.target, lamp, lamp.target, spill);

  // Sunlight made visible: soft sheets through the window, with dust drifting in them.
  const N = 130, r = dice(31), seeds = Array.from({ length: N }, () => [r(), r(), r(), r()]), dustPos = new Float32Array(N * 3);
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({ size: 0.011, map: paint(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "#fff"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const dust = new THREE.Points(dustGeo, dustMat); dust.frustumCulled = false; dust.renderOrder = 55;
  const sheetGeo = new THREE.BufferGeometry(); const SH = 26, sp = new Float32Array(SH * 4 * 3), su = [], si = [];
  for (let i = 0; i < SH; i++) { su.push(0, 0, 0, 1, 1, 0, 1, 1); const o = i * 4; si.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  sheetGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sheetGeo.setAttribute("uv", new THREE.Float32BufferAttribute(su, 2)); sheetGeo.setIndex(si);
  const sheetMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { col: { value: new THREE.Color() } },
    vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 u; uniform vec3 col; void main(){ float a = smoothstep(0., .35, u.y) * smoothstep(1., .65, u.y) * smoothstep(0., .4, u.x) * pow(1. - u.x, 1.4); gl_FragColor = vec4(col * a, 1.); }" });
  const sheets = new THREE.Mesh(sheetGeo, sheetMat); sheets.frustumCulled = false; sheets.renderOrder = 54;
  scene.add(dust, sheets);

  // `hour` runs forward along the clock, past 3 when night turns into day.
  const now = Object.fromEntries([...SPOTS.map((k) => [k, V()]), ...COLORS.map((k) => [k, c(0)]), ...NUMBERS.map((k) => [k, 0])]);
  let hour = 0, start = 0, goal = 0, t = 1, span = 1, env = null, baked = 0, clock = 0, tick = 0;
  const read = () => {
    const at = hour % 3, i = Math.max(1, CLOCK.findIndex((k) => k.at > at)), a = CLOCK[i - 1], b = CLOCK[i], k = (at - a.at) / (b.at - a.at);
    for (const n of SPOTS) now[n].lerpVectors(a[n], b[n], k);
    for (const n of COLORS) now[n].lerpColors(a[n], b[n], k);
    for (const n of NUMBERS) now[n] = lerp(a[n], b[n], k);
  };
  read();
  const maker = envMaker(renderer), cabin = standIn(), own = [];
  scene.environment = maker.blank?.texture ?? null; // so the materials compile as they will be used
  const bake = () => { cabin.tint(now); const next = maker.pmrem.fromScene(cabin.scene, 0.035); scene.environment = next.texture; env?.dispose(); env = next; };
  const dir = V();
  const apply = (bank) => {
    dir.copy(now.from).normalize(); dir.y += bank * 0.55; dir.normalize();
    sun.position.copy(sun.target.position).addScaledVector(dir, 12);
    const peak = Math.max(1e-4, now.sun.r, now.sun.g, now.sun.b); sun.color.copy(now.sun).multiplyScalar(1 / peak); sun.intensity = peak;
    spill.color.copy(now.pane); const pk = Math.max(now.pane.r, now.pane.g, now.pane.b); spill.color.multiplyScalar(1 / pk); spill.intensity = pk * 0.42;
    lamp.intensity = now.lamp; scene.environmentIntensity = 0.62; renderer.toneMappingExposure = now.expo;
    const U = sky.uniforms; U.sun.value.copy(now.disc).normalize(); U.sunCol.value.copy(now.skySun); U.moon.value.copy(now.moon).normalize(); U.moonCol.value.copy(now.moonlight);
    const moonlit = hour % 3 > 1.55 && hour % 3 < 2.45; U.keyCol.value.copy(moonlit ? now.moonlight : now.skySun); U.key.value.copy(moonlit ? now.from : now.disc); U.key.value.y = Math.max(0.2, U.key.value.y); U.key.value.normalize(); U.top.value.copy(now.top); U.hor.value.copy(now.hor); U.amb.value.copy(now.amb); U.stars.value = now.stars;
    coffee.steam.material.uniforms.tint.value.copy(now.room).multiplyScalar(0.9).addScalar(lerp(0.42, 0.3, Math.min(1, now.lamp / 30)));
    sheetMat.uniforms.col.value.copy(now.sun).multiplyScalar(now.beam * 0.019); dustMat.color.copy(sun.color); dustMat.opacity = Math.min(0.28, now.beam * 5);
    // Rebuild the beam from the window along the light.
    const reach = 4.4;
    for (let i = 0; i < SH; i++) { const z = WIN.z + (i / (SH - 1) - 0.5) * WIN.w * 0.86; for (let e = 0; e < 2; e++) for (let h = 0; h < 2; h++) { const o = (i * 4 + e * 2 + h) * 3, k = e * reach; sp[o] = -3.4 - dir.x * k; sp[o + 1] = WIN.y - 0.74 + h * 1.2 - dir.y * k; sp[o + 2] = z - dir.z * k; } }
    sheetGeo.attributes.position.needsUpdate = true;
    seeds.forEach(([x, y, z, w], i) => { const k = ((x + clock * 0.004 * (0.5 + w)) % 1) * reach; dustPos[i * 3] = -3.3 - dir.x * k; dustPos[i * 3 + 1] = WIN.y - 0.7 + y * 1.1 - dir.y * k + Math.sin(clock * 0.3 + w * 9) * 0.05; dustPos[i * 3 + 2] = WIN.z + (z - 0.5) * 1 - dir.z * k + Math.cos(clock * 0.23 + x * 9) * 0.05; });
    dustGeo.attributes.position.needsUpdate = true;
  };
  apply(0);
  return {
    get room() { return now.room.r + now.lamp / 160; }, // how bright the cabin is, for the card's reflections
    get moving() { return t < 1; },
    bake, ready: maker.ready,
    /** Gives one material reflections of its own, out of a wide picture. `instead` stands in until then. */
    instead: maker.blank?.texture ?? null,
    reflect(material, picture) { own.push(maker.pmrem.fromEquirectangular(picture)); picture.dispose(); material.envMap = own.at(-1).texture; if (!maker.blank) material.needsUpdate = true; },
    /** On to the next time it is this hour. Two hours ahead passes through the one between. */
    to(name, instantly) {
      let next = HOURS[name]; while (next < hour - 1e-6) next += 3;
      if (t < 1 && next === goal) return;
      start = hour; goal = next; baked = 0; t = goal === start ? 1 : 0;
      span = instantly ? 0.001 : 1.6 + 2 * (goal - start);
    },
    update(dt, bank, reading = 0) {
      clock += dt; tick++;
      // Shadows are the costly part: the sun moves slowly, and the lamp only matters at night.
      sun.shadow.needsUpdate = tick % 2 === 0 || tick < 4; lamp.shadow.needsUpdate = tick < 4 || (now.lamp > 0.5 && tick % 2 === 1);
      if (t < 1) {
        t = Math.min(1, t + dt / span); hour = lerp(start, goal, t * t * (3 - 2 * t)); if (t === 1) hour = goal %= 3;
        read();
        const stage = t === 1 ? -1 : Math.floor(t * 3.5 * span); if (stage !== baked) { baked = stage; bake(); }
      }
      apply(bank);
      sun.intensity *= 1 - 0.62 * reading; // softer sun on the open page
    },
    dispose() { env?.dispose(); own.forEach((t) => t.dispose()); cabin.dispose(); maker.dispose(); },
  };
}
