/** The airliner that cuts the page in two. */
import * as THREE from "three";
import { V, POSTER, clamp, lerp, smoothstep, paint, mat, mesh, loft, foil, dice } from "./kit.js";

export function studio(renderer, sky = 0xbfd9f2, ground = 0x6f6a66) {
  const s = new THREE.Scene();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide,
    uniforms: { a: { value: new THREE.Color(sky) }, b: { value: new THREE.Color(ground) } },
    vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec3 p; uniform vec3 a, b; void main(){ vec3 d = normalize(p); float k = smoothstep(-.12, .2, d.y); gl_FragColor = vec4(mix(b, a, k) + vec3(6., 5.6, 5.) * smoothstep(.9, .97, dot(d, normalize(vec3(-.4, .8, .5)))), 1.); }" }));
  s.add(ball);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.02);
  p.dispose(); ball.geometry.dispose(); ball.material.dispose();
  return t;
}

function airliner() {
  const g = new THREE.Group(), R = 0.52, L = 9.4;
  const skin = paint(2048, 1024, (c, w, h) => { // left to right: tail to nose; quarter way down: the side we see
    c.fillStyle = "#f4f2ee"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#cfd2d6"; c.fillRect(0, h * 0.4, w, h * 0.2);
    for (const side of [0.25, 0.75]) {
      const dir = side < 0.5 ? 1 : -1, y = h * side;
      c.fillStyle = "#d42a33";
      c.beginPath(); c.moveTo(0, y - dir * 260); c.lineTo(w * 0.16, y - dir * 260); c.bezierCurveTo(w * 0.27, y - dir * 40, w * 0.33, y + dir * 78, w * 0.98, y + dir * 88); c.lineTo(w * 0.98, y + dir * 104); c.lineTo(0, y + dir * 160); c.fill();
      c.fillStyle = "#1a2230";
      for (let x = w * 0.2; x < w * 0.86; x += 25) { c.beginPath(); c.roundRect(x, y - dir * 14 - 11, 11, 22, 5); c.fill(); }
      c.strokeStyle = "rgba(70,75,85,.55)"; c.lineWidth = 2;
      for (const x of [0.17, 0.5, 0.875]) { c.beginPath(); c.roundRect(w * x, y - 38, 30, 76, 8); c.stroke(); }
      c.save(); c.translate(w * 0.69, y - dir * 62); if (dir < 0) c.rotate(Math.PI);
      c.fillStyle = "#c3222b"; c.font = `400 92px ${POSTER}`; c.textAlign = "center"; c.scale(0.62, 1); c.fillText("NOUF.CREATIVE", 0, 14); c.restore();
      c.fillStyle = "#10151d"; c.beginPath(); c.moveTo(w * 0.925, y - dir * 118); c.lineTo(w * 0.955, y - dir * 112); c.lineTo(w * 0.961, y - dir * 62); c.lineTo(w * 0.922, y - dir * 56); c.fill();
    }
    c.strokeStyle = "rgba(90,95,105,.18)"; c.lineWidth = 1.5; for (let x = 90; x < w; x += 118) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  });
  const rings = [];
  for (let i = 0; i <= 60; i++) {
    const k = i / 60, x = (k - 0.5) * L;
    const nose = Math.sqrt(1 - Math.pow(clamp((k - 0.87) / 0.13, 0, 1), 2.3)), tail = lerp(0.1, 1, Math.sin(clamp(k / 0.34, 0, 1) * Math.PI / 2));
    const r = R * Math.max(0.004, Math.min(nose, tail)), lift = (1 - tail) * 0.36 - (1 - nose) * 0.09;
    rings.push(Array.from({ length: 48 }, (_, j) => { const a = (j / 48) * Math.PI * 2; return V(x, Math.cos(a) * r + lift, Math.sin(a) * r); }));
  }
  const paintwork = { side: THREE.DoubleSide };
  g.add(mesh(loft(rings, (i, j) => [i, 1 - j]), mat(0xffffff, 0.24, { map: skin, ...paintwork })));
  const white = mat(0xc3c8d0, 0.36, paintwork), red = mat(0xc9252e, 0.34, paintwork), steel = mat(0xb9bdc4, 0.22, { metalness: 1, side: THREE.DoubleSide }), dark = mat(0x14161a, 0.5, { side: THREE.DoubleSide });
  const add = (geo, m, set) => { const o = mesh(geo, m); set?.(o); g.add(o); return o; };
  for (const s of [1, -1]) { // foil runs along -x with its front towards -z; turn it so the front faces the nose
    const place = (o, x, y) => { o.rotation.y = -Math.PI / 2; o.scale.x = s; o.position.set(x, y, 0); };
    add(foil({ root: 1.75, tip: 0.42, span: 4.5, sweep: 2.1, rise: 0.42, thick: 0.1 }), white, (o) => place(o, 1.05, -0.24));
    const tip = new THREE.Group(); tip.position.set(1.05 - 2.1, 0.18, -s * 4.5);
    const let_ = mesh(foil({ root: 0.42, tip: 0.18, span: 0.62, sweep: 0.36, rise: 0, thick: 0.08 }), red); let_.rotation.set(0, -Math.PI / 2, 0); const holder = new THREE.Group(); holder.add(let_); holder.rotation.x = (s > 0 ? 1 : -1) * 1.35; tip.add(holder); if (s < 0) let_.scale.x = -1; g.add(tip);
    add(foil({ root: 0.86, tip: 0.36, span: 1.65, sweep: 0.75, rise: 0.12, thick: 0.09 }), white, (o) => place(o, -3.45, 0.28));
    const eng = new THREE.Group(); eng.position.set(0.98, -0.56, s * 1.62);
    const cowl = [[0, 0.24], [0.06, 0.285], [0.35, 0.3], [0.8, 0.265], [1.08, 0.2]].map(([x, r]) => new THREE.Vector2(r, x));
    const shell = mesh(new THREE.LatheGeometry(new THREE.SplineCurve(cowl).getPoints(24), 36), white); shell.rotation.z = Math.PI / 2;
    const lip = mesh(new THREE.TorusGeometry(0.255, 0.026, 12, 40), steel); lip.rotation.y = Math.PI / 2;
    const fan = mesh(new THREE.CircleGeometry(0.24, 32), dark); fan.rotation.y = Math.PI / 2; fan.position.x = -0.12;
    const cone = mesh(new THREE.ConeGeometry(0.075, 0.16, 20), steel); cone.rotation.z = -Math.PI / 2; cone.position.x = -0.05;
    const jet = mesh(new THREE.ConeGeometry(0.13, 0.4, 20), steel); jet.rotation.z = Math.PI / 2; jet.position.x = -1.2;
    const pylon = mesh(new THREE.BoxGeometry(0.8, 0.26, 0.05), white); pylon.position.set(-0.55, 0.32, 0);
    eng.add(shell, lip, fan, cone, jet, pylon); g.add(eng);
  }
  const fin = mesh(foil({ root: 1.5, tip: 0.62, span: 1.65, sweep: 1.25, rise: 0, thick: 0.08 }), red);
  fin.rotation.set(0, -Math.PI / 2, 0); const up = new THREE.Group(); up.add(fin); up.rotation.x = Math.PI / 2; up.position.set(-2.75, 0.42, 0); g.add(up);
  return g;
}

/** A still copy of what the window shows of the page when it is scrolled to `top`. WebGL canvases only copy in the frame they were drawn. */
export function picture(source, top = scrollY) {
  const box = source.getBoundingClientRect(), view = document.createElement("div"), { fontFamily, color, lineHeight } = getComputedStyle(source);
  Object.assign(view.style, { position: "absolute", inset: 0, overflow: "hidden", transform: "translateZ(0)", // so the copy's fixed parts stay where they were
    fontFamily, color, lineHeight, background: getComputedStyle(document.body).backgroundColor });
  const copy = source.cloneNode(true), originals = source.querySelectorAll("canvas");
  Object.assign(copy.style, { position: "absolute", left: box.left + "px", top: box.top + scrollY - top + "px", width: box.width + "px", margin: 0, visibility: "" });
  copy.querySelectorAll("canvas").forEach((c, i) => { try { c.getContext("2d").drawImage(originals[i], 0, 0); } catch {} });
  view.append(copy);
  return view;
}

/** Drops the parts of a copied page that lie below `bottom`, where nobody sees them: they are most of it. */
export function trim(original, copy, bottom) {
  const kids = [...copy.children];
  [...original.children].forEach((o, i) => {
    const box = o.getBoundingClientRect();
    if (box.height && box.top > bottom) kids[i].remove(); else if (box.bottom > bottom + innerHeight / 2) trim(o, kids[i], bottom);
  });
  copy.querySelectorAll("iframe, video").forEach((v) => v.removeAttribute("src"));
}

/** Two copies of the page as it looks now, each clipped to one side of the cut. */
function halves(root, source, yl, yr) {
  return [-1, 1].map((side) => {
    const half = document.createElement("div");
    half.className = "fl-half"; half.inert = true;
    const poly = (gap) => side < 0 ? `polygon(0 0,100% 0,100% ${yr + gap}px,0 ${yl + gap}px)` : `polygon(0 ${yl - gap}px,100% ${yr - gap}px,100% 100%,0 100%)`;
    const edge = document.createElement("div"); edge.className = "edge"; edge.style.clipPath = poly(5);
    const view = picture(source); view.style.clipPath = poly(1); // a hair of overlap, so no line shows before the cut
    half.append(edge, view); root.append(half);
    return half;
  });
}

/**
 * Gets the plane ready off screen, then hands back cover(root), which lays a still copy of the page over everything.
 * That gives fly(onOpen): the plane crosses, and onOpen runs as the copy parts.
 */
export async function preparePlane(source) {
  const W = innerWidth, H = innerHeight, yl = H * 0.72, yr = H * 0.3;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene(), env = studio(renderer);
  scene.environment = env.texture; scene.environmentIntensity = 0.75;
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.5); sun.position.set(-4, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.001; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  scene.add(sun, sun.target);
  const cam = new THREE.PerspectiveCamera(32, W / H, 0.1, 200); cam.position.z = 24;
  const plane = airliner(), rig = new THREE.Group(); rig.add(plane); scene.add(rig);
  const puffMap = paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.85)"); g.addColorStop(0.45, "rgba(255,255,255,.3)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const r = dice(4), puffs = Array.from({ length: 90 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffMap, transparent: true, depthWrite: false, opacity: 0, rotation: r() * 6 })); s.visible = false; scene.add(s); return { s, born: -1, drift: V((r() - 0.5) * 0.5, (r() - 0.5) * 0.5, 0) }; });

  renderer.debug.checkShaderErrors = false;
  await renderer.compileAsync(scene, cam);
  // compileAsync leaves out the shadow shaders. Draw once with the plane and a puff in view, or the first frame of the flight stops to make them.
  puffs[0].s.visible = true; renderer.render(scene, cam); puffs[0].s.visible = false;
  return (root) => {
  const [topHalf, lowHalf] = halves(root, source, yl, yr);
  const len = Math.hypot(W, yr - yl), angle = Math.atan2(yr - yl, W);
  const path = document.createElement("div"); path.className = "fl-path";
  Object.assign(path.style, { top: yl + "px", width: len + "px", transform: `rotate(${angle}rad)` });
  path.innerHTML = '<div class="fl-cut"></div>'; root.append(path);
  const cut = path.firstChild;
  renderer.domElement.className = "fl-sky"; root.append(renderer.domElement);

  const tall = Math.tan(THREE.MathUtils.degToRad(16)) * 24 * 2, unit = tall / H; // world size of one pixel at the plane's depth
  const size = clamp((W * 0.62) / 9.4, 26, 120) * unit;
  const at = (k) => V((k * W - W / 2) * unit, (H / 2 - lerp(yl, yr, k)) * unit, 0);
  let next = 0;
  const drawAt = (k, t) => {
    const s = size * lerp(0.62, 1.45, k * k * 0.5 + k * 0.5);
    rig.position.copy(at(k)); rig.scale.setScalar(s);
    rig.rotation.set(0.42 + Math.sin(t * 0.0022) * 0.05, lerp(0.42, -0.34, k), -angle + 0.02, "ZYX");
    for (; next < k && next < 1; next += 0.0125) { const p = puffs.find((q) => q.born < 0); if (p) { p.born = t; p.s.position.copy(at(next - 0.14)).add(p.drift.clone().multiplyScalar(size * 0.4)); p.s.position.z = -3; p.s.visible = true; } }
    for (const p of puffs) if (p.born >= 0) { const a = (t - p.born) / 1500; p.s.scale.setScalar(size * lerp(0.5, 3, a)); p.s.material.opacity = 0.5 * smoothstep(a, 0, 0.06) * Math.max(0, 1 - a); }
    renderer.render(scene, cam);
  };
  drawAt(-0.7, 0);
  const finish = () => {
    topHalf.remove(); lowHalf.remove(); path.remove(); renderer.domElement.remove();
    scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } });
    env.dispose(); renderer.dispose(); renderer.forceContextLoss();
  };
  return (onOpen) => new Promise((done) => {
    const fly = 1900, open = 1250, openAt = 1330; let t0 = 0, opened = false;
    const step = (now) => {
      t0 ||= now; const t = now - t0, k = lerp(-0.5, 1.75, clamp(t / fly, 0, 1));
      cut.style.transform = `scaleX(${clamp(k - 0.03, 0, 1)})`;
      const o = clamp((t - openAt) / open, 0, 1), e = o * o * (3 - 2 * o) * lerp(o, 1, o);
      if (o) {
        if (!opened) { opened = true; root.classList.add("parting"); onOpen(); }
        cut.style.opacity = 0;
        topHalf.style.transform = `perspective(1400px) translate3d(${-e * W * 0.06}px, ${-e * H * 1.1}px, ${e * 160}px) rotateX(${e * 26}deg) rotate(${-e * 6}deg)`;
        lowHalf.style.transform = `perspective(1400px) translate3d(${e * W * 0.06}px, ${e * H * 1.1}px, ${e * 160}px) rotateX(${-e * 26}deg) rotate(${e * 5}deg)`;
      }
      drawAt(k, t);
      if (o < 1) return requestAnimationFrame(step);
      finish(); done();
    };
    requestAnimationFrame(step);
  });
  };
}
