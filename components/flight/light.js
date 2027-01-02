/** Times of day: one set of numbers per hour, blended when the hour changes. */
import * as THREE from "three";
import { V, lerp, dice, paint } from "./kit.js";
import { WIN, TABLE } from "./cabin.js";

const c = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);
// from: where the sunlight enters from. disc: where the sun hangs in the sky.
export const HOURS = {
  Day: { from: V(-3.7, 2.3, 1.15), disc: V(-3.7, 2.3, 1.15), sun: c(0xffe6c0, 11.5), skySun: c(0xfff4e4, 1.35), top: c(0x0d4fc8, 0.78), hor: c(0xa6cdf2, 0.86), amb: c(0x9dbbe0, 0.62), room: c(0xfff3e2, 1.05), pane: c(0xe6efff, 6.5), lamp: 0, stars: 0, beam: 0.07, expo: 0.95 },
  Sunset: { from: V(-3.7, 1.5, -1.3), disc: V(-3.7, 0.36, -0.52), sun: c(0xff9447, 17), skySun: c(0xff8438, 1.7), top: c(0x2a4596, 0.62), hor: c(0xffa878, 0.74), amb: c(0x8d6f9e, 0.5), room: c(0xffe0c6, 0.6), pane: c(0xffab78, 4.4), lamp: 0, stars: 0, beam: 0.06, expo: 1.0 },
  Night: { from: V(-3.7, 2.4, 0.9), disc: V(-3.7, 1.0, 0.95), sun: c(0x7f9fe0, 0.8), skySun: c(0x9db7ec, 0.16), top: c(0x050a1c, 0.5), hor: c(0x17264a, 0.42), amb: c(0x2a3c68, 0.24), room: c(0xffd9a8, 0.12), pane: c(0x3d5a99, 0.35), lamp: 62, stars: 1, beam: 0.006, expo: 1.05 },
};

/** A stand-in cabin, used only for reflections and soft light. */
function roomFor(look) {
  const s = new THREE.Scene(), box = (w, h, d, x, y, z, color) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  box(14, 9, 20, 3, 0.5, 0, look.room);
  box(13.8, 0.1, 19.8, 3, -3.9, 0, look.room.clone().multiplyScalar(0.25));
  box(7, 6, 0.4, 1, -1, -5, look.room.clone().multiply(c(0x9a2028, 0.7)));
  for (let i = -3; i < 4; i++) box(0.2, 2.1, 1.35, -3.85, 1.4, -0.6 + i * 3.1, look.pane);
  box(0.5, 0.1, 18, 1.5, 4.85, 0, new THREE.Color(1, 0.86, 0.68).multiplyScalar(look.lamp ? 1.6 : 2.4));
  return s;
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
  const sheetGeo = new THREE.BufferGeometry(); const SH = 9, sp = new Float32Array(SH * 4 * 3), su = [], si = [];
  for (let i = 0; i < SH; i++) { su.push(0, 0, 0, 1, 1, 0, 1, 1); const o = i * 4; si.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  sheetGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sheetGeo.setAttribute("uv", new THREE.Float32BufferAttribute(su, 2)); sheetGeo.setIndex(si);
  const sheetMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { col: { value: new THREE.Color() } },
    vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 u; uniform vec3 col; void main(){ float a = smoothstep(0., .35, u.y) * smoothstep(1., .65, u.y) * smoothstep(0., .12, u.x) * pow(1. - u.x, 1.4); gl_FragColor = vec4(col * a, 1.); }" });
  const sheets = new THREE.Mesh(sheetGeo, sheetMat); sheets.frustumCulled = false; sheets.renderOrder = 54;
  scene.add(dust, sheets);

  const copy = (l) => ({ ...l, from: l.from.clone().normalize(), disc: l.disc.clone().normalize(), ...Object.fromEntries(["sun", "skySun", "top", "hor", "amb", "room", "pane"].map((k) => [k, l[k].clone()])) });
  const now = copy(HOURS.Day); let a = null, b = null, t = 1, env = null, baked = -1, clock = 0, tick = 0;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const bake = () => { const s = roomFor(now), next = pmrem.fromScene(s, 0.035); s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); scene.environment = next.texture; env?.dispose(); env = next; };
  const dir = V();
  const apply = (bank) => {
    dir.copy(now.from).normalize(); dir.y += bank * 0.55; dir.normalize();
    sun.position.copy(sun.target.position).addScaledVector(dir, 12);
    const peak = Math.max(now.sun.r, now.sun.g, now.sun.b); sun.color.copy(now.sun).multiplyScalar(1 / peak); sun.intensity = peak;
    spill.color.copy(now.pane); const pk = Math.max(now.pane.r, now.pane.g, now.pane.b); spill.color.multiplyScalar(1 / pk); spill.intensity = pk * 0.42;
    lamp.intensity = now.lamp; scene.environmentIntensity = 0.62; renderer.toneMappingExposure = now.expo;
    const U = sky.uniforms; U.sun.value.copy(now.disc).normalize(); U.sunCol.value.copy(now.skySun); U.top.value.copy(now.top); U.hor.value.copy(now.hor); U.amb.value.copy(now.amb); U.stars.value = now.stars;
    coffee.steam.material.uniforms.tint.value.copy(now.room).multiplyScalar(0.9).addScalar(now.lamp ? 0.3 : 0.42);
    sheetMat.uniforms.col.value.copy(now.sun).multiplyScalar(now.beam * 0.055); dustMat.color.copy(sun.color); dustMat.opacity = Math.min(0.5, now.beam * 7);
    // Rebuild the beam from the window along the light.
    const reach = 4.4;
    for (let i = 0; i < SH; i++) { const z = WIN.z + (i / (SH - 1) - 0.5) * WIN.w * 0.86; for (let e = 0; e < 2; e++) for (let h = 0; h < 2; h++) { const o = (i * 4 + e * 2 + h) * 3, k = e * reach; sp[o] = -3.4 - dir.x * k; sp[o + 1] = WIN.y - 0.74 + h * 1.2 - dir.y * k; sp[o + 2] = z - dir.z * k; } }
    sheetGeo.attributes.position.needsUpdate = true;
    seeds.forEach(([x, y, z, w], i) => { const k = ((x + clock * 0.004 * (0.5 + w)) % 1) * reach; dustPos[i * 3] = -3.3 - dir.x * k; dustPos[i * 3 + 1] = WIN.y - 0.7 + y * 1.1 - dir.y * k + Math.sin(clock * 0.3 + w * 9) * 0.05; dustPos[i * 3 + 2] = WIN.z + (z - 0.5) * 1 - dir.z * k + Math.cos(clock * 0.23 + x * 9) * 0.05; });
    dustGeo.attributes.position.needsUpdate = true;
  };
  bake(); apply(0);
  return {
    get room() { return now.room.r + now.lamp / 160; }, // how bright the cabin is, for the card's reflections
    to(hour, instantly) { a = copy(now); b = copy(HOURS[hour]); t = instantly ? 0.999 : 0; baked = -1; },
    update(dt, bank, reading = 0) {
      clock += dt; tick++;
      // Shadows are the costly part: the sun moves slowly, and the lamp only matters at night.
      sun.shadow.needsUpdate = tick % 2 === 0 || tick < 4; lamp.shadow.needsUpdate = tick < 4 || (now.lamp > 0.5 && tick % 2 === 1);
      if (t < 1) {
        t = Math.min(1, t + dt / 1.8); const e = t * t * (3 - 2 * t);
        for (const k of ["from", "disc"]) now[k].lerpVectors(a[k], b[k], e);
        for (const k of ["sun", "skySun", "top", "hor", "amb", "room", "pane"]) now[k].lerpColors(a[k], b[k], e);
        for (const k of ["lamp", "stars", "beam", "expo"]) now[k] = lerp(a[k], b[k], e);
        const stage = Math.floor(e * 8); if (stage !== baked) { baked = stage; bake(); }
      }
      apply(bank);
      sun.intensity *= 1 - 0.62 * reading; // softer sun on the open page
    },
    dispose() { env?.dispose(); pmrem.dispose(); },
  };
}
