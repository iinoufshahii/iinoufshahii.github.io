/** What sits on the tray: laptop, notebook, black coffee and contact card. */
import * as THREE from "three";
import { V, HAND, GOTHIC, SANS, clamp, paint, mat, mesh, slab, extrude, roundRect, contact, dice } from "./kit.js";

const flat = (w, h, material, y) => { const m = mesh(new THREE.PlaneGeometry(w, h), material, false); m.receiveShadow = true; m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };

export function buildLaptop(shot, lidPhoto) {
  const g = new THREE.Group();
  const alu = mat(0xc3c4c1, 0.42, { metalness: 0.78, bump: "paper", repeat: 5, depth: 0.25 }), black = mat(0x101012, 0.5);
  g.add(contact(2.05, 1.4, 0.7));
  const base = mesh(slab(2.05, 0.062, 1.4, 0.09, 0.016), alu); base.position.y = 0.012; g.add(base);
  for (const x of [-0.85, 0.85]) for (const z of [-0.55, 0.55]) { const f = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.014, 16), black); f.position.set(x, 0.006, z); g.add(f); }
  const TOP = 0.074;
  // The keyboard: charcoal keys straight in the silver deck, a slim top row, power at the end. Each key: [label, width].
  const k = (s) => s.split(" ").map((n) => [n, 1]);
  const rows = [
    [["esc", 1], ...k("F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12"), ...k("prt home end ins del"), ["", 1]].map(([n]) => [n, 1]),
    [...k("`~ 1! 2@ 3# 4$ 5% 6^ 7& 8* 9( 0) -_ =+"), ["backspace", 2]],
    [["tab", 1.5], ...k("Q W E R T Y U I O P [{ ]}"), ["\\|", 1.5]],
    [["caps lock", 1.8], ...k("A S D F G H J K L ;: '\""), ["enter", 2.2]],
    [["shift", 2.35], ...k("Z X C V B N M ,< .> /?"), ["shift", 2.65]],
    [["ctrl", 1.4], ["fn", 1], ["win", 1], ["alt", 1], [" ", 5], ["alt", 1], ["ctrl", 1], ["‹", 1.05], ["ud", 1.15], ["›", 1.05]],
  ];
  const KW = 1.64, KZ = -0.605, SLIM = 0.066, STEP = 0.107, KD = SLIM + STEP * 5, keys = [];
  rows.forEach((r, j) => {
    const unit = KW / r.reduce((a, [, w]) => a + w, 0), d = j ? STEP : SLIM, z = KZ + (j ? SLIM + STEP * (j - 0.5) : SLIM / 2); let x = -KW / 2;
    for (const [name, w] of r) {
      const c = x + (w * unit) / 2, wide = w * unit - 0.013; x += w * unit;
      if (name === "ud") keys.push([c, z - d / 4, wide, d / 2 - 0.007, "ˆ"], [c, z + d / 4, wide, d / 2 - 0.007, "ˇ"]); // half-height up and down
      else keys.push([c, z, wide, d - 0.013, name]);
    }
  });
  const key = slab(1, 0.01, 1, 0.09, 0.003, 5), o = new THREE.Object3D();
  const block = new THREE.InstancedMesh(key, mat(0x343537, 0.6, { bump: "paper", repeat: 2, depth: 0.35 }), keys.length);
  const wells = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat(0x18181a, 0.9), keys.length); // the gap round each key
  keys.forEach(([x, z, w, d], i) => {
    o.position.set(x, TOP - 0.003, z); o.scale.set(w, 1, d); o.updateMatrix(); block.setMatrixAt(i, o.matrix);
    o.position.y = TOP + 0.0006; o.scale.set(w + 0.006, 1, d + 0.006); o.updateMatrix(); wells.setMatrixAt(i, o.matrix);
  });
  block.castShadow = block.receiveShadow = wells.receiveShadow = true; g.add(wells, block);
  const P = 1536 / KW;
  const legends = paint(1536, Math.round(KD * P), (c) => {
    c.fillStyle = c.strokeStyle = "#e4e6ea"; c.textAlign = "center"; c.textBaseline = "middle";
    const text = (s, x, y, size) => { c.font = `500 ${size}px ${SANS}`; c.fillText(s, x, y); };
    keys.forEach(([x, z, w, , n], i) => {
      const cx = (x + KW / 2) * P, cy = (z - KZ) * P;
      if (n === "win") for (const a of [-7, 7]) for (const b of [-7, 7]) c.fillRect(cx + a - 6, cy + b - 6, 12, 12);
      else if (!n) { c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 13, 0, 7); c.stroke(); } // power
      else if (n.length === 2 && i > 18 && n !== "fn") { text(n[1], cx, cy - 20, 24); text(n[0], cx, cy + 20, 28); }
      else if (n.length === 1) text(n, cx, cy, 34);
      else if (i > 18 && /^(tab|caps|shift|ctrl)/.test(n) && x < 0) { c.textAlign = "left"; text(n, cx - (w * P) / 2 + 16, cy, 21); c.textAlign = "center"; }
      else text(n, cx, cy, i > 18 ? 21 : 18);
    });
  });
  const print = flat(KW, KD, new THREE.MeshStandardMaterial({ map: legends, transparent: true, roughness: 0.6, depthWrite: false }), TOP + 0.0118); print.position.z = KZ + KD / 2; g.add(print);
  const holes = paint(96, 512, (c, w, h) => { c.fillStyle = "rgba(38,38,38,.8)"; for (let y = 5; y < h; y += 8) for (let x = 4 + ((y >> 3) % 2) * 4; x < w; x += 8) { c.beginPath(); c.arc(x, y, 2.1, 0, 7); c.fill(); } });
  for (const x of [-0.917, 0.917]) { const s = flat(0.112, KD, mat(0xffffff, 0.8, { map: holes, transparent: true, depthWrite: false }), TOP + 0.0007); s.position.set(x, s.position.y, KZ + KD / 2); g.add(s); } // speakers
  const PADW = 0.86, PADD = 0.55, PADZ = 0.355;
  const line = flat(1, 1, mat(0x55565a, 0.8), TOP + 0.0004); line.geometry = new THREE.ShapeGeometry(roundRect(new THREE.Shape(), PADW + 0.01, PADD + 0.01, 0.028)); line.position.z = PADZ; g.add(line);
  const pad = flat(1, 1, mat(0xb9bab7, 0.5, { metalness: 0.62 }), TOP + 0.001); pad.geometry = new THREE.ShapeGeometry(roundRect(new THREE.Shape(), PADW, PADD, 0.024)); pad.position.z = PADZ; g.add(pad);
  const badge = paint(192, 208, (c) => { // the processor sticker by the right hand
    const b = c.createLinearGradient(0, 0, 192, 208); b.addColorStop(0, "#0a3f8f"); b.addColorStop(0.55, "#0b6fc4"); b.addColorStop(1, "#0a3a86");
    c.fillStyle = b; c.beginPath(); c.roundRect(0, 0, 192, 208, 8); c.fill(); c.fillStyle = "#1fb0ee"; c.fillRect(150, 160, 42, 48);
    c.fillStyle = "#fff"; c.font = `500 34px ${SANS}`; c.fillText("intel", 16, 46); c.font = `600 50px ${SANS}`; c.fillText("CORE", 14, 122); c.font = `600 28px ${SANS}`; c.fillText("i7", 160, 196);
  });
  const sticker = flat(0.125, 0.135, mat(0xffffff, 0.3, { map: badge, transparent: true }), TOP + 0.0012); sticker.position.set(0.86, sticker.position.y, 0.565); g.add(sticker);
  const hinge = mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.5, 20), black); hinge.rotation.z = Math.PI / 2; hinge.position.set(0, 0.076, -0.685); g.add(hinge);

  const lid = new THREE.Group(); lid.position.set(0, 0.082, -0.69); // hinge at the back edge; closed at 0
  const cover = mesh(slab(2.05, 0.042, 1.38, 0.09, 0.014), alu); cover.position.set(0, 0.006, 0.69); lid.add(cover);
  // The real lid, flattened from a photo; the canvas only rounds its corners.
  const art = paint(1536, 1034, (c, w, h) => { c.beginPath(); c.roundRect(0, 0, w, h, 56); c.clip(); c.fillStyle = "#a09f9c"; c.fillRect(0, 0, w, h); });
  const top = flat(2.022, 1.352, mat(0xffffff, 0.4, { map: art, transparent: true, clearcoat: 0.35, clearcoatRoughness: 0.25, bump: "paper", repeat: 6, depth: 0.15 }), 0.0488); top.position.z = 0.69; lid.add(top);
  const img = new Image(); img.onload = () => { art.image.getContext("2d").drawImage(img, 0, 0, 1536, 1034); art.needsUpdate = true; }; img.src = lidPhoto;
  const map = new THREE.TextureLoader().load(shot); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const under = (w, h, m, y) => { const s = mesh(new THREE.PlaneGeometry(w, h), m, false); s.rotation.x = Math.PI / 2; s.position.set(0, y, 0.69); lid.add(s); return s; };
  const bezelGeo = extrude(roundRect(new THREE.Shape(), 1.99, 1.32, 0.07), 0.004); bezelGeo.rotateX(Math.PI / 2);
  const bezel = mesh(bezelGeo, mat(0x060607, 0.18, { clearcoat: 1, clearcoatRoughness: 0.05 })); bezel.position.set(0, 0.0065, 0.69); lid.add(bezel);
  const screen = under(1.9, 1.1875, new THREE.MeshBasicMaterial({ map, color: 0x000000, toneMapped: false }), 0.0015); screen.position.z += 0.024; // slim bezel, deeper chin
  g.add(lid);
  const glow = new THREE.PointLight(0xdfe8ff, 0, 3.5, 2); glow.position.set(0, 0.85, -0.5); g.add(glow);
  return { group: g, lid, screen, glow };
}

const LINE = 78; // each service takes two lines: what it is, then what you get
function drawServices(c, w, h, t, services) {
  c.fillStyle = "#f7f2e4"; c.fillRect(0, 0, w, h);
  c.fillStyle = "rgba(110,150,190,.5)"; for (let y = 250; y < h - 20; y += LINE) c.fillRect(0, y, w, 2.5);
  c.fillStyle = "rgba(214,90,96,.6)"; c.fillRect(104, 0, 2.5, h);
  const hand = (text, x, y, size, ink, from, len) => {
    const k = clamp((t - from) / len, 0, 1); if (!k) return;
    c.font = `400 ${size}px ${HAND}`;
    c.save(); c.beginPath(); c.rect(x - 12, y - size, (Math.min(c.measureText(text).width, w - x - 56) + 24) * k, size * 1.5); c.clip();
    c.translate(x, y); c.rotate(-0.008 + ((text.length * 7) % 5) * 0.003);
    c.fillStyle = ink; c.strokeStyle = ink; c.lineWidth = 1.6; c.fillText(text, 0, 0, w - x - 56); c.strokeText(text, 0, 0, w - x - 56); c.restore();
  };
  hand("Services I offer", 132, 176, 142, "#b01d27", 0, 0.14);
  if (t > 0.14) { c.strokeStyle = "#b01d27"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(136, 206); c.bezierCurveTo(300, 190, 480, 220, 136 + 520 * clamp((t - 0.14) / 0.05, 0.3, 1), 200); c.stroke(); }
  const step = 0.8 / services.length;
  services.forEach(([name, detail], i) => {
    const from = 0.19 + i * step, y = 250 + LINE * (i * 2 + 1) - 10;
    if (t > from) { c.strokeStyle = "#16244f"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(42, y - 26); c.lineTo(78, y - 29 + (i % 3) * 2); c.moveTo(64, y - 42); c.lineTo(80, y - 28); c.lineTo(63, y - 14); c.stroke(); }
    hand(name, 128, y, 84, "#16244f", from, step * 0.45);
    hand(detail, 132, y + LINE - 4, 60, "#3b4a78", from + step * 0.45, step * 0.5);
  });
}

export function buildNotebook(services) {
  const g = new THREE.Group();
  const cloth = mat(0x1736c4, 0.55, { bump: "leather", repeat: 2.6, depth: 0.55, sheen: 0.5, sheenColor: new THREE.Color(0x6f8bff), sheenRoughness: 0.5 });
  g.add(contact(1.06, 1.42, 0.7));
  g.add(mesh(slab(1.06, 0.03, 1.42, 0.05, 0.011), cloth));
  const edges = paint(64, 128, (c) => { c.fillStyle = "#efe8d6"; c.fillRect(0, 0, 64, 128); c.fillStyle = "rgba(120,100,70,.4)"; for (let y = 1; y < 128; y += 4) c.fillRect(0, y, 64, 1.2); });
  edges.wrapS = edges.wrapT = THREE.RepeatWrapping;
  const stack = mesh(new THREE.BoxGeometry(1.0, 0.085, 1.36), mat(0xffffff, 0.9, { map: edges })); stack.position.y = 0.0725; g.add(stack);
  const ink = paint(900, 1224, (c, w, h) => drawServices(c, w, h, 0, services));
  const page = flat(1.0, 1.36, mat(0xffffff, 0.88, { map: ink, bump: "paper", repeat: 5, depth: 0.5 }), 0.1165); g.add(page);
  const cover = new THREE.Group(); cover.position.set(0, 0.12, -0.7);
  const board = mesh(slab(1.06, 0.032, 1.42, 0.05, 0.012), cloth); board.position.z = 0.7; cover.add(board);
  // Silver foil pressed into the cover.
  const foil = paint(860, 860, (c, w) => {
    c.fillStyle = c.strokeStyle = "#fff"; c.textAlign = "center"; c.font = `400 200px ${GOTHIC}`; c.fillText("DEATHNOTE", w / 2, 430, w - 40);
    c.font = `400 170px ${HAND}`; c.save(); c.translate(w / 2, 610); c.rotate(-0.05); c.lineWidth = 3; c.fillText("to task", 0, 0); c.strokeText("to task", 0, 0); c.restore();
  });
  const label = flat(0.86, 0.86, mat(0xf3f5fa, 0.34, { map: foil, transparent: true, metalness: 0.45, emissive: 0xffffff, emissiveMap: foil, emissiveIntensity: 0.12, depthWrite: false }), 0.0332); label.position.set(-0.06, 0.0332, 0.66); cover.add(label);
  const bandMat = mat(0x2aa7cf, 0.8, { bump: "cloth", repeat: 8 });
  const band = mesh(slab(0.042, 0.008, 1.43, 0.004, 0.003), bandMat); band.position.set(0.45, 0.031, 0.7); cover.add(band);
  g.add(cover);
  const note = mesh(new THREE.PlaneGeometry(0.34, 0.34, 1, 10), mat(0xf193b4, 0.85, { side: THREE.DoubleSide, bump: "paper", repeat: 2 })); // sticky note, curling
  const np = note.geometry.attributes.position; for (let i = 0; i < np.count; i++) { const k = 0.5 - np.getY(i) / 0.34; np.setZ(i, k * k * -0.05); } note.geometry.computeVertexNormals();
  note.rotation.set(-Math.PI / 2, 0, 0.12); note.position.set(0.18, 0.082, 0.69); g.add(note);
  const steel = mat(0xc9ccd2, 0.2, { metalness: 1 });
  for (let i = 0; i < 17; i++) { const ring = mesh(new THREE.TorusGeometry(0.076, 0.0075, 8, 28), steel); ring.rotation.y = Math.PI / 2 + 0.06; ring.position.set(-0.44 + i * 0.055, 0.09, -0.69); g.add(ring); }
  const write = (t) => { drawServices(ink.image.getContext("2d"), 900, 1224, t, services); ink.needsUpdate = true; };
  return { group: g, cover, page, write };
}

export function buildCoffee() {
  const g = new THREE.Group();
  const spin = (pts, m, smooth = 60) => mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(smooth), 72), m);
  const glaze = mat(0xece8df, 0.16);
  g.add(contact(0.86, 0.86, 0.65, 0.2));
  g.add(spin([[0.001, 0.02], [0.2, 0.018], [0.32, 0.012], [0.42, 0.028], [0.555, 0.085], [0.575, 0.098], [0.56, 0.108], [0.42, 0.055], [0.33, 0.042], [0.001, 0.042]], glaze));
  g.add(spin([[0.001, 0.05], [0.2, 0.05], [0.235, 0.046], [0.27, 0.075], [0.325, 0.2], [0.355, 0.4], [0.362, 0.6], [0.357, 0.622], [0.343, 0.625], [0.334, 0.606], [0.325, 0.4], [0.29, 0.2], [0.2, 0.1], [0.001, 0.09]], glaze, 90));
  const bow = new THREE.CatmullRomCurve3([V(0.335, 0.5, 0), V(0.46, 0.535, 0), V(0.565, 0.44, 0), V(0.54, 0.29, 0), V(0.43, 0.2, 0), V(0.31, 0.175, 0)]);
  const handle = mesh(new THREE.TubeGeometry(bow, 40, 0.036, 16), glaze); handle.scale.z = 1.25; g.add(handle);

  const drink = new THREE.MeshPhysicalMaterial({ color: 0x070201, roughness: 0.07, specularIntensity: 0.55 });
  const wave = { value: 0 }, shake = { value: 1 };
  drink.onBeforeCompile = (s) => { // small rings, stirred by the engines
    s.uniforms.wave = wave; s.uniforms.shake = shake;
    s.vertexShader = "varying vec2 vC;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvC = position.xy;");
    s.fragmentShader = "varying vec2 vC; uniform float wave, shake;\n" + s.fragmentShader
      .replace("#include <color_fragment>", "#include <color_fragment>\nfloat rr = length(vC); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.085, .026, .006), smoothstep(.27, .328, rr) * .85);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nfloat rw = length(vC); vec2 dirw = vC / max(rw, .001);\nfloat amp = (.018 * sin(rw * 75. - wave * 7.) + .012 * sin(rw * 41. + wave * 4.)) * shake;\nfloat lipw = smoothstep(.3, .33, rw) * -.35;\nnormal = normalize(normal + normalize(mat3(viewMatrix) * vec3(dirw.x, 0., -dirw.y)) * (amp + lipw));");
  };
  const coffee = mesh(new THREE.CircleGeometry(0.333, 64), drink, false); coffee.receiveShadow = true; coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.53; g.add(coffee);
  const r = dice(9), foam = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0x6b3413, roughness: 0.15, transparent: true, opacity: 0.75 }), 34), o = new THREE.Object3D(); // bubbles at the rim
  for (let i = 0; i < 34; i++) { const a = 3.4 + r() * 1.5 + (i % 5 === 0 ? r() * 4 : 0), s = 0.003 + r() * 0.007; o.position.set(Math.cos(a) * (0.327 - s - r() * 0.012), 0.531, Math.sin(a) * (0.327 - s - r() * 0.012)); o.scale.setScalar(s); o.updateMatrix(); foam.setMatrixAt(i, o.matrix); }
  g.add(foam);

  // The spoon lies in front of the cup: bowl in the saucer, handle resting on the rim, clear of both.
  const steel = mat(0xcfd2d6, 0.27, { metalness: 1 }), spoon = new THREE.Group();
  const shell = [[0.001, 0], [0.03, 0.002], [0.055, 0.009], [0.07, 0.022], [0.0725, 0.0245], [0.069, 0.0245], [0.053, 0.013], [0.03, 0.0065], [0.001, 0.005]];
  const bowl = mesh(new THREE.LatheGeometry(shell.map(([x, y]) => new THREE.Vector2(x, y)), 48), steel); bowl.scale.set(1.25, 1, 0.82); bowl.position.y = 0.092; bowl.rotation.z = 0.05;
  const stem = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.082, 0.117, 0), V(0.16, 0.128, 0), V(0.38, 0.131, 0), V(0.6, 0.137, 0), V(0.72, 0.134, 0)]), 40, 0.0115, 12), steel); stem.scale.z = 1.6;
  const end = mesh(new THREE.SphereGeometry(0.026, 20, 14), steel); end.scale.set(1.7, 0.45, 1); end.position.set(0.72, 0.134, 0);
  spoon.add(bowl, stem, end); spoon.position.set(-0.2, 0, 0.415);
  const turn = new THREE.Group(); turn.add(spoon); turn.rotation.y = 0.22; g.add(turn);

  const steam = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.0), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 2 }, tint: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 u; uniform float t; uniform vec3 tint;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      float fb(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
      void main(){
        vec2 p = vec2(u.x - .5, u.y);
        p.x += (fb(vec2(p.y * 1.7 - t * .28, 3.)) - .48) * .75 * p.y;                    // the column leans
        vec2 q = vec2(p.x * 5.2 / (.55 + p.y), p.y * 2.1 - t * .55);
        vec2 w = vec2(fb(q + t * .06), fb(q + 5.2)) - .5;                                // and folds in on itself
        float s = fb(q + w * 2.6);
        float ribbons = pow(1. - abs(s * 2. - .96), 7.);
        float width = mix(.2, .4, p.y);
        float a = (ribbons * .75 + smoothstep(.42, .8, s) * .35) * smoothstep(width, width * .2, abs(p.x));
        a *= smoothstep(0., .13, u.y) * pow(1. - u.y, 1.35);
        gl_FragColor = vec4(tint, clamp(a * .62, 0., .7));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  steam.position.y = 1.5; steam.renderOrder = 60; g.add(steam);
  return { group: g, steam, wave, shake };
}

/** The metal contact card as it lies on the tray. Picked up, it becomes the live ReflectiveCard. */
export const CARD = { w: 0.86, d: 0.56 };
/** What the card mirrors: bright cabin lights in slanted bands, so there is always a streak on it. */
export function shine() {
  const t = paint(1024, 512, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#8f8a88"); sky.addColorStop(0.5, "#5d5654"); sky.addColorStop(1, "#2a2422");
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    for (let i = -2; i < 14; i++) for (const [at, wide, a] of [[0, 30, 1], [44, 9, 0.75]]) {
      const x = (i * w) / 10 + at, g = c.createLinearGradient(x, 0, x + wide, 0);
      g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, `rgba(255,255,255,${a})`); g.addColorStop(1, "rgba(255,255,255,0)");
      c.save(); c.transform(1, 0, -0.45, 1, 0, 0); c.fillStyle = g; c.fillRect(x, 0, wide, h); c.restore();
    }
  });
  t.mapping = THREE.EquirectangularReflectionMapping;
  return t;
}

export function buildCard({ name, role, status, email }) {
  const g = new THREE.Group(), { w, d } = CARD;
  const shade = contact(w, d, 0.6); g.add(shade);
  const metal = mat(0xe2a493, 0.14, { metalness: 1, envMapIntensity: 1.5 });
  const plate = mesh(slab(w, 0.012, d, 0.045, 0.004), metal); plate.position.y = 0.006; g.add(plate);
  const face = paint(1024, Math.round((1024 * d) / w), (c, cw, h) => {
    const text = (s, x, y, font, ink, align = "left") => { c.font = `${font} ${SANS}`; c.fillStyle = ink; c.textAlign = align; c.fillText(s, x, y); };
    const ink = "#2e0f0c", soft = "#4d231d";
    text("Contact", 56, 92, "500 38px", ink); text(status, cw - 56, 92, "400 36px", soft, "right");
    c.beginPath(); c.arc(cw - 82 - c.measureText(status).width, 80, 9, 0, 7); c.fillStyle = "#17663a"; c.fill();
    text(name, 56, h - 240, "500 68px", ink); text(role, 56, h - 182, "400 40px", soft);
    text("Email", 56, h - 104, "400 32px", soft); text(email, 56, h - 54, "500 42px", ink);
  });
  const print = flat(w, d, mat(0xffffff, 0.6, { map: face, transparent: true, envMapIntensity: 0, depthWrite: false }), 0.0232); g.add(print);
  return { group: g, shade, metal };
}
