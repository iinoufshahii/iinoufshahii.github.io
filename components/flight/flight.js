/**
 * The flight into Creative mode: a plane slices the page, you look out of its window, scrolling
 * turns you to the tray table, the notebook lists services and the laptop opens the portfolio.
 *
 * playFlight({ commit, shot, lid, contact, card, source, landOn, cancelled })
 *   commit   switches the page underneath to Creative (called once the flight covers the screen)
 *   early    switch while the still copy of the page covers it, before the plane moves; otherwise after the cut
 *   landed   true once the new page is in the document (used with early)
 *   shot     picture shown on the laptop screen, 16:10
 *   lid      flat picture of the laptop lid, about 3:2
 *   contact  { name, role, status, email } printed on the card on the tray
 *   source   what the plane slices open (the page, unless given)
 *   cancelled  true if the visitor skipped while this was loading: nothing is shown
 *   card     loads the live contact card: resolves to mount(element), which returns its unmount
 *
 * kit.js: shapes and surfaces. sky.js: clouds. cabin.js: the plane's inside. props.js: things on
 * the tray. light.js: times of day. plane.js: the slice.
 */
import * as THREE from "three";
import "./flight.css";
import { V, HAND, GOTHIC, SANS, POSTER, clamp, lerp, smoothstep, surfaces, dropSurfaces, overlay } from "./kit.js";
import { buildSky } from "./sky.js";
import { buildCabin, buildWing, viewsOut, WIN, TABLE } from "./cabin.js";
import { buildLaptop, buildNotebook, buildCoffee, buildCard, shine, CARD } from "./props.js";
import { buildLight, HOURS } from "./light.js";
import { preparePlane, picture, trim } from "./plane.js";

/** Written by hand on the notebook page: what it is, then what you get. Six fit; keep each line short. */
export const SERVICES = [
  ["Websites", "designed, built and put online"],
  ["Portfolio sites", "your best work, on one sharp page"],
  ["UI designs & prototypes", "Figma screens you can click through"],
  ["WhatsApp automations", "instant replies, bookings, reminders"],
  ["AI automations", "chatbots and tools that save you time"],
  ["3D content", "scenes and motion for sites and reels"],
];

/** How many pixels of sky to draw in each frame. */
const SKY_PIXELS = 300000;

/** Quick to answer, slow to settle. */
const glide = (t) => { const k = 1 - Math.pow(1 - t, 2.2); return k * k * (3 - 2 * k); };
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------- the flight ---------- */

let flying = false;

export async function playFlight(options) {
  if (flying) return;
  flying = true;
  const cleanups = [];
  try { await journey(options, cleanups); }
  catch (e) { cleanups.forEach((f) => f()); flying = false; throw e; } // the caller switches the page
}

async function journey({ commit, shot, lid, contact, card, source = document.querySelector("main"), landOn = "home", cancelled, early, landed }, cleanups) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const on = (el, type, fn, opt) => { el.addEventListener(type, fn, opt); cleanups.push(() => el.removeEventListener(type, fn, opt)); };

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); }
  catch { flying = false; commit(); return; } // no 3D on this device: go straight to the portfolio
  cleanups.push(() => { renderer.setAnimationLoop(null); renderer.dispose(); renderer.forceContextLoss(); });

  const note = document.createElement("div");
  note.className = "fl-boarding"; note.setAttribute("role", "status"); note.textContent = "Boarding";
  document.body.append(note);
  await new Promise((r) => setTimeout(r, 30)); // let the note show first

  const fonts = [`60px ${HAND}`, `60px ${GOTHIC}`, `500 20px ${SANS}`, `92px ${POSTER}`].map((f) => document.fonts.load(f, "Services"));
  await Promise.race([Promise.allSettled(fonts), new Promise((r) => setTimeout(r, 1500))]);

  const root = document.createElement("div");
  root.className = "fl";
  root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "Flight to the creative side");
  root.innerHTML = `<div class="fl-scroll" tabindex="0" aria-label="Scroll to turn from the window to the tray table"><i></i></div>
    <div class="fl-hint">Scroll<svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="#fff" stroke-width="3"><path d="M2 2l7 7 7-7"/></svg></div>
    <button type="button" class="fl-tag off" data-is="notebook">Services</button>
    <button type="button" class="fl-tag off" data-is="laptop">My work</button>
    <button type="button" class="fl-tag off" data-is="card">Contact</button>
    <div class="fl-card off" role="group" aria-label="Contact card"><div tabindex="-1"></div></div>
    <button type="button" class="fl-close off">Close</button>
    <div class="fl-hours" role="group" aria-label="Time of day">${Object.keys(HOURS).map((h, i) => `<button type="button" data-hour="${h}" aria-pressed="${!i}">${h}</button>`).join("")}</div>
    <button type="button" class="fl-skip">Skip</button>
    <div class="fl-sr" aria-live="polite"></div>`;
  root.prepend(renderer.domElement);
  const $ = (s) => root.querySelector(s);
  const scroller = $(".fl-scroll"), hint = $(".fl-hint"), closeBtn = $(".fl-close"), skip = $(".fl-skip"), live = $(".fl-sr");
  const tags = { notebook: $('[data-is="notebook"]'), laptop: $('[data-is="laptop"]'), card: $('[data-is="card"]') };
  const holder = $(".fl-card"), names = Object.keys(tags), loading = card().catch((e) => (console.error(e), null));

  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 200);
  renderer.debug.checkShaderErrors = false;
  // Built one piece at a time, so the page never freezes for long.
  const piece = async (make) => { const made = make(); await new Promise((r) => setTimeout(r)); return made; };
  // Shaders compile in the background while the cabin is built, the slow ones first.
  const sky = buildSky(renderer), skyReady = sky.compile(), coffee = await piece(buildCoffee);
  const light = await piece(() => buildLight(renderer, scene, sky, coffee));
  const planeReady = calm ? null : preparePlane(source); planeReady?.catch(() => {}); // a failure is dealt with below
  await piece(surfaces);
  const wing = await piece(buildWing), cabin = await piece(buildCabin);
  const laptop = await piece(() => buildLaptop(shot, lid)), notebook = await piece(() => buildNotebook(SERVICES)), slip = await piece(() => buildCard(contact));
  slip.metal.envMap = light.instead;
  scene.add(sky.back, wing, cabin.side, cabin.table, laptop.group, notebook.group, coffee.group, slip.group);
  const AJAR = 0.16; let open3d = 1.9, tall = false;
  laptop.lid.rotation.x = -AJAR;

  // Camera stops. Phones hold the table further away and stack the objects in two rows.
  const stops = { pos: null, look: null };
  let quality = 1, skyQuality = 1; // drop on slow devices, the sky first
  let picked = 0; // 1 while the open notebook is held up, clear of the laptop
  const pickUp = (k) => { picked = k; notebook.group.userData.y = TABLE + (tall ? 0.34 : 0) * k; };
  const layout = () => {
    const w = innerWidth, h = innerHeight, aspect = w / h, k = clamp((1.45 - aspect) / 0.95, 0, 1);
    tall = aspect < 0.85; open3d = tall ? 1.72 : 1.9; // stay clear of the seat in front
    const dpr = Math.min(devicePixelRatio, 2) * quality;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = aspect; camera.fov = lerp(45, 56, k); camera.updateProjectionMatrix();
    const T = TABLE;
    laptop.group.position.set(tall ? 0 : 0.05, T, tall ? -2.42 : -2.0);
    notebook.group.position.set(tall ? -0.62 : -1.62, T, tall ? -1.12 : -1.8);
    notebook.group.rotation.y = tall ? 0.08 : 0.16;
    notebook.group.scale.setScalar(tall ? 0.9 : 1);
    coffee.group.position.set(tall ? 0.66 : 1.66, T, tall ? -1.3 : -1.88); coffee.group.scale.setScalar(tall ? 0.72 : 1);
    slip.group.position.set(tall ? 0.66 : 1.5, T, tall ? -0.7 : -0.88); Object.assign(slip.group.userData, { y: T, s: tall ? 0.62 : 0.86, home: slip.group.position.clone() });
    laptop.group.userData.y = T; pickUp(picked);
    const start = V(lerp(-0.62, -0.2, k), WIN.y, WIN.z);
    const end = V(0, lerp(1.25, 2.2, k), lerp(0.8, 1.1, k));
    stops.pos = new THREE.CatmullRomCurve3([start, V(0.5, 0.95, 0.9), end]);
    stops.look = new THREE.CatmullRomCurve3([V(-4.2, WIN.y, WIN.z), V(-2.3, -0.55, -2.8), V(0, -1.6, lerp(-2.08, -1.85, k))]);
    // The sky is as sharp as the screen, up to a number of pixels the device can keep up with.
    camera.position.copy(start); camera.lookAt(stops.look.points[0]); camera.updateMatrixWorld();
    const seen = viewsOut(camera).reduce((sum, [l, b, r, t]) => sum + (r - l) * (t - b), 0) * w * h;
    const s = Math.min(dpr, Math.sqrt((SKY_PIXELS * skyQuality) / seen)); sky.size(w * s, h * s);
  };
  layout();
  const relayout = () => { layout(); if (reading === "notebook") { facePage(); notebook.cover.rotation.x = -flip(); } if (held) measure(); };
  on(window, "resize", relayout);

  /* state */
  let scroll = 0, p = 0, hover = null, busy = false, reading = false, gone = false, ready = false, rest = null;
  const focus = { k: 0, pos: V(), quat: new THREE.Quaternion() };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const tweens = new Set();
  const tween = (ms, fn) => new Promise((done) => tweens.add({ t: 0, ms: calm ? 1 : ms, fn, done }));
  const atTable = () => p > 0.86 && !busy && !reading;

  /** Camera pose that looks straight at a flat picture: `fill` 1 shows all of it, "cover" fills the window with it. */
  const faceOn = (mesh, w, h, mode) => {
    mesh.updateWorldMatrix(true, false);
    const s = mesh.getWorldScale(V()).x, tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dh = (h * s) / 2 / tan, dw = (w * s) / 2 / (tan * camera.aspect);
    const d = mode === "cover" ? Math.min(dh, dw) : Math.max(dh * 1.3, dw * 1.1);
    mesh.getWorldQuaternion(focus.quat);
    focus.pos.copy(mesh.getWorldPosition(V())).addScaledVector(V(0, 0, 1).applyQuaternion(focus.quat), d);
    // Leave room under the page for the close button.
    if (mode !== "cover") focus.pos.addScaledVector(V(0, 1, 0).applyQuaternion(focus.quat), -d * tan * 0.09);
  };

  const facePage = () => { notebook.group.position.y = notebook.group.userData.y; faceOn(notebook.page, 1.0, 1.36); };

  const hold = (yes) => scroller.classList.toggle("held", yes);
  const show = (el, yes) => { if (el.classList.contains("off") === yes) el.classList.toggle("off", !yes); };

  // A button that was hidden only takes focus once its fade-in has begun.
  const focusSoon = (el, tries = 12) => setTimeout(() => {
    if (gone) return;
    el.focus({ preventScroll: true });
    if (document.activeElement !== el && tries) focusSoon(el, tries - 1);
  }, 80);

  const flip = () => (tall ? 1.6 : 2.15); // on phones the laptop sits right behind the cover

  let readied = false, writing = 0; // goes up when the notebook closes, which stops the pen
  async function openNotebook() {
    if (!atTable()) return;
    busy = true; hold(true); setHover(null);
    pickUp(1); facePage(); pickUp(0); // aim at where the page will be
    live.textContent = "Services I offer: " + SERVICES.map(([name, detail]) => `${name}: ${detail}`).join("; ") + ".";
    tween(900, (t) => { notebook.cover.rotation.x = -inOut(t) * flip(); pickUp(inOut(t)); });
    await tween(1150, (t) => (focus.k = inOut(t)));
    reading = "notebook"; busy = false; show(skip, false); show(closeBtn, true); focusSoon(closeBtn);
    let last = -1; const mine = ++writing;
    tween(2600, (t) => { if (mine === writing && (t - last > 0.012 || t === 1)) { last = t; notebook.write(t); } });
  }
  async function closeNotebook() {
    if (reading !== "notebook" || busy) return;
    busy = true; writing++; show(closeBtn, false); show(skip, true);
    tween(900, (t) => { notebook.cover.rotation.x = -(1 - inOut(t)) * flip(); pickUp(1 - inOut(t)); });
    await tween(950, (t) => (focus.k = 1 - inOut(t)));
    notebook.write(0);
    reading = false; busy = false; hold(false); live.textContent = "";
    focusSoon(tags.notebook);
  }
  // The card on the tray and the live one are laid exactly over each other the whole way up, so one melts into the other without a jump.
  let mounted = null, held = 0, box = null;
  const inner = holder.firstElementChild;
  const heldPos = V(), heldQuat = new THREE.Quaternion(), flatten = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2), onSlip = new THREE.Matrix4();
  const measure = () => {
    const w = inner.offsetWidth, h = inner.offsetHeight; box = { left: inner.offsetLeft, top: inner.offsetTop, w, h };
    onSlip.set(CARD.w / w, 0, 0, -CARD.w / 2, 0, 0, 0.001, 0.0235, 0, CARD.d / h, 0, -CARD.d / 2, 0, 0, 0, 1);
  };
  const placeCard = () => {
    const s = slip.group.userData.s, tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), away = (CARD.w * innerHeight) / (2 * tan * box.w);
    const off = ((box.top + box.h / 2) / innerHeight - 0.5) * 2 * tan * away;
    heldPos.set(0, -off, -away - 0.0235).applyQuaternion(camera.quaternion).add(camera.position); heldQuat.copy(camera.quaternion).multiply(flatten);
    slip.group.position.lerpVectors(slip.group.userData.home, heldPos, held); slip.group.quaternion.identity().slerp(heldQuat, held); slip.group.scale.setScalar(lerp(s, 1, held));
    slip.shade.visible = held < 0.02; slip.group.userData.up = held > 0;
    const live = mounted ? smoothstep(held, 0.08, 0.5) : 0;
    slip.group.visible = live < 1; inner.style.opacity = live;
    if (held === 1) inner.style.transform = ""; else if (mounted) { slip.group.updateMatrixWorld(); camera.updateMatrixWorld(); inner.style.transform = overlay(camera, slip.group, onSlip, box.left, box.top); }
  };
  const mountCard = async () => { const mount = await loading; if (!gone && !mounted && mount) mounted = mount(inner); };
  async function openCard() {
    if (!atTable()) return;
    busy = true; hold(true); setHover(null); show(skip, false); measure(); await mountCard(); inner.style.opacity = 0; show(holder, true);
    await tween(780, (t) => (held = glide(t)));
    reading = "card"; busy = false; show(closeBtn, true); focusSoon(inner); // the first Tab then reaches the email
  }
  async function closeCard() {
    if (reading !== "card" || busy) return;
    busy = true; show(holder, false); show(closeBtn, false); show(skip, true);
    await tween(620, (t) => (held = 1 - glide(t)));
    reading = false; busy = false; hold(false); focusSoon(tags.card);
  }
  const close = () => (reading === "card" ? closeCard() : closeNotebook());

  // The laptop shows the real page: a still copy laid over its screen, which grows until it is the page.
  let page = null, opening = false; const onScreen = new THREE.Matrix4(), SCREEN = [1.9, 1.1875];
  const makePage = () => {
    const arrival = document.querySelector("main"), sheet = arrival?.querySelector(".nb"); // the Creative page
    if (page || gone || !sheet) return;
    const k = Math.min(SCREEN[0] / innerWidth, SCREEN[1] / innerHeight), w = SCREEN[0] / k, h = SCREEN[1] / k; // all of the page fits; the rest of the screen takes its colour
    const el = document.createElement("div"); el.className = "fl-page"; el.inert = true;
    Object.assign(el.style, { width: w + "px", height: h + "px", background: getComputedStyle(sheet).backgroundColor });
    const still = picture(arrival, scrollTop()); trim(arrival, still.firstElementChild, scrollTop() - scrollY + innerHeight); still.querySelector("[aria-hidden].fixed.select-none")?.remove(); Object.assign(still.style, { transform: "none", contain: "strict", inset: "auto", left: (w - innerWidth) / 2 + "px", top: (h - innerHeight) / 2 + "px", width: innerWidth + "px", height: innerHeight + "px" });
    el.append(still); root.insertBefore(el, scroller);
    onScreen.set(SCREEN[0] / w, 0, 0, -SCREEN[0] / 2, 0, -SCREEN[1] / h, 0, SCREEN[1] / 2, 0, 0, 0.001, 0, 0, 0, 0, 1);
    page = el; placePage(); // painted now, all but invisible, so the zoom only has to move it
  };
  const placePage = () => { laptop.screen.updateWorldMatrix(true, false); camera.updateMatrixWorld(); page.style.transform = overlay(camera, laptop.screen, onScreen, 0, 0); };
  async function openLaptop() {
    if (!atTable()) return;
    busy = true; hold(true); setHover(null); show(skip, false);
    makePage(); opening = true; reveal(); document.documentElement.style.overflow = pageOverflow; land(); // wakes the page up now, behind the cabin, so nothing stops at the end
    await nextFrame(); await nextFrame();
    const from = laptop.lid.rotation.x, lit = new THREE.Color(0xffffff), dark = new THREE.Color(0x000000);
    laptop.lid.rotation.x = -open3d; faceOn(laptop.screen, ...SCREEN, "cover"); laptop.lid.rotation.x = from;
    const lid = tween(900, (t) => { laptop.lid.rotation.x = lerp(from, -open3d, inOut(t)); const on = smoothstep(t, 0.4, 0.8); laptop.screen.material.color.lerpColors(dark, lit, on); laptop.glow.intensity = on * 0.9; if (page) page.style.opacity = Math.max(0.002, on); });
    await tween(520, () => {});
    await Promise.all([lid, tween(1300, (t) => (focus.k = glide(t)))]);
    leave();
  }

  const scrollTop = () => { const target = document.getElementById(landOn); return target ? target.getBoundingClientRect().top + scrollY : 0; };
  const land = () => {
    window.scrollTo({ top: scrollTop(), behavior: "instant" });
  };
  const reveal = () => { source.style.visibility = ""; };
  async function leave() {
    if (gone) return;
    const there = busy; // the laptop has already landed on the page
    gone = true; busy = true;
    if (!there) { reveal(); document.documentElement.style.overflow = pageOverflow; land(); }
    await root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm ? 200 : 420, easing: "ease-out", fill: "forwards" }).finished.catch(() => {});
    renderer.setAnimationLoop(null); root.remove();
    await rest; await new Promise((r) => setTimeout(r, 400)); // tidy up once the page has settled
    if (mounted) { const gl = holder.querySelector("canvas")?.getContext("webgl2"); mounted(); gl?.getExtension("WEBGL_lose_context")?.loseContext(); }
    scene.traverse((o) => {
      o.geometry?.dispose();
      if (o.material) { for (const v of Object.values(o.material)) if (v?.isTexture) v.dispose(); o.material.dispose(); }
    });
    sky.dispose(); light.dispose(); dropSurfaces();
    cleanups.forEach((f) => f());
    flying = false;
  }

  /* pointing at things on the table */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const picks = { notebook: notebook.group, laptop: laptop.group, card: slip.group };
  const pick = (e) => {
    if (!atTable()) return null;
    ndc.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(Object.values(picks), true).find((h) => h.object.material.depthWrite); // not the soft shadows
    if (!hit) return null;
    let o = hit.object;
    while (o.parent !== scene) o = o.parent;
    return names.find((n) => picks[n] === o);
  };
  function setHover(name) { hover = name; scroller.style.cursor = name ? "pointer" : ""; }
  const open = { notebook: openNotebook, laptop: openLaptop, card: openCard };
  on(scroller, "scroll", () => (scroll = scroller.scrollTop / Math.max(1, scroller.scrollHeight - scroller.clientHeight)));
  on(scroller, "pointermove", (e) => { if (e.pointerType === "mouse") { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1; setHover(pick(e)); } });
  on(scroller, "click", (e) => { if (reading) return close(); const name = pick(e); if (name) open[name](); });
  on(holder, "click", (e) => { if (e.target === holder) close(); });
  for (const name of names) {
    on(tags[name], "click", open[name]);
    on(tags[name], "pointerenter", () => atTable() && setHover(name));
    on(tags[name], "pointerleave", () => setHover(null));
    on(tags[name], "focus", () => atTable() && setHover(name));
    on(tags[name], "blur", () => setHover(null));
  }
  const hours = root.querySelectorAll("[data-hour]");
  hours.forEach((b) => on(b, "click", () => {
    hours.forEach((o) => o.setAttribute("aria-pressed", o === b));
    light.to(b.dataset.hour, calm);
  }));
  on(closeBtn, "click", close);
  on(skip, "click", leave);
  on(window, "keydown", (e) => {
    if (e.key === "Escape") close();
    if (e.key !== "Tab" || !root.isConnected) return;
    const can = [...(reading ? [] : [scroller]), ...root.querySelectorAll("button, .fl-card a")].filter((el) => el.checkVisibility?.({ visibilityProperty: true }) ?? true); // keep Tab inside the flight
    if (!can.length) return;
    const i = can.indexOf(document.activeElement);
    e.preventDefault(); can[(i + (e.shiftKey ? -1 : 1) + can.length) % can.length].focus({ preventScroll: true });
  });

  const anchors = { notebook: V(), laptop: V(), card: V() };
  const basePos = V(), baseQuat = new THREE.Quaternion(), m = new THREE.Matrix4(), up = V(0, 1, 0), look = V();
  let before = performance.now(), clock = 0;
  const lift = { notebook: 0, laptop: 0, card: 0 };
  let settle = calm ? 0 : 1, arriving = false, sway = 1, slow = 0, count = 0;

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, now - before) / 1000); before = now;
    if (!calm) clock += dt;
    for (const w of [...tweens]) {
      w.t = Math.min(1, w.t + (dt * 1000) / w.ms); w.fn(w.t);
      if (w.t === 1) { tweens.delete(w); w.done(); }
    }
    const to = ready ? scroll : Math.min(scroll, 0.3); // the table may still be on its way
    p = calm ? to : p + (to - p) * (1 - Math.exp(-dt * 6));
    if (Math.abs(to - p) < 0.0005) p = to;
    mouse.sx += (mouse.x - mouse.sx) * (1 - Math.exp(-dt * 4)); mouse.sy += (mouse.y - mouse.sy) * (1 - Math.exp(-dt * 4));

    const e = p * p * (3 - 2 * p);
    stops.pos.getPoint(e, basePos); stops.look.getPoint(e, look);
    sway += ((busy || reading ? 0 : 1) - sway) * (1 - Math.exp(-dt * 7)); // hold still while something is picked up
    if (!calm) {
      // Breathing, a little turbulence, and drifting forward as the page falls away.
      const bump = Math.pow(Math.max(0, Math.sin(clock * 0.31) * Math.sin(clock * 0.173 + 1)), 3);
      const shiver = (Math.sin(clock * 23) + Math.sin(clock * 31.7)) * 0.0016 * bump;
      coffee.shake.value = 0.5 + bump * 3.5;
      if (arriving) settle = Math.max(0, settle - dt / 2.6);
      basePos.x += (1 - Math.cos(settle * Math.PI)) * 0.45;
      basePos.y += (Math.sin(clock * 0.9) * 0.01 + shiver) * sway;
      look.y += (Math.sin(clock * 0.9 + 0.6) * 0.01 + shiver * 1.6) * sway - mouse.sy * 0.07;
      if (e < 0.5) look.z -= mouse.sx * 0.1; else look.x += mouse.sx * 0.1;
    }
    baseQuat.setFromRotationMatrix(m.lookAt(basePos, look, up));
    camera.position.lerpVectors(basePos, focus.pos, focus.k);
    camera.quaternion.slerpQuaternions(baseQuat, focus.quat, focus.k);

    const bank = Math.sin(clock * 0.21) * 0.03;
    wing.rotation.set(0, 0, Math.sin(clock * 1.3) * 0.0035 + Math.sin(clock * 3.1) * 0.0012);
    light.update(dt, bank, focus.k);
    sky.uniforms.time.value = 20 + clock;
    coffee.wave.value = clock;
    coffee.steam.material.uniforms.t.value = 2 + clock;
    coffee.steam.rotation.y = Math.atan2(camera.position.x - coffee.group.position.x, camera.position.z - coffee.group.position.z);

    for (const n of names) {
      lift[n] += ((hover === n ? 1 : 0) - lift[n]) * (1 - Math.exp(-dt * 10));
      picks[n].position.y = picks[n].userData.y + lift[n] * 0.07;
    }
    // The streaks on the card slide by themselves, and with the pointer.
    slip.metal.envMapIntensity = 0.25 + 1.2 * light.room;
    slip.metal.envMapRotation.y = (calm ? 0 : Math.sin(clock * 0.45) * 0.22) + mouse.sx * 0.35;
    if (held || slip.group.userData.up) placeCard(); else slip.group.scale.setScalar(slip.group.userData.s);
    if (!busy) laptop.lid.rotation.x = -(AJAR + lift.laptop * 0.2);

    root.classList.toggle("busy", busy || reading);
    const table = atTable();
    show(hint, p < 0.12); for (const n of names) show(tags[n], table);
    if (p > 0.6) {
      anchors.notebook.set(0, 0.2, 0.95).applyMatrix4(notebook.group.matrixWorld);
      anchors.laptop.set(0, 0.2, tall ? -1.05 : 0.95).applyMatrix4(laptop.group.matrixWorld);
      anchors.card.set(tall ? 0 : -CARD.w / 2, 0.03, tall ? 0.62 : 0).applyMatrix4(slip.group.matrixWorld);
      for (const n of names) {
        const a = anchors[n].project(camera), el = tags[n];
        el.style.translate = `calc(${(((a.x + 1) / 2) * innerWidth).toFixed(1)}px - ${n === "card" && !tall ? "100% - 12px" : "50%"}) calc(${(((1 - a.y) / 2) * innerHeight).toFixed(1)}px - 50%)`;
      }
    }
    camera.updateMatrixWorld();
    if (focus.k < 0.98 && (p < 0.55 || count % 3 === 0)) { const views = viewsOut(camera); if (views.length) sky.draw(camera, views, light.moving); }
    count++;
    renderer.render(scene, camera);
    if (page && opening) placePage();
    if (!readied && atTable()) { readied = true; setTimeout(makePage, 300); }
  }

  // If frames keep taking too long, draw fewer pixels.
  let last = 0;
  const watch = (now) => {
    const ms = now - last; last = now;
    slow = ms > 26 && ms < 400 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 24 && quality > 0.8) { if (skyQuality > 0.4) skyQuality *= 0.6; else quality *= 0.8; slow = 0; relayout(); }
  };

  const nextFrame = () => new Promise(requestAnimationFrame);
  /** Resolves once the browser keeps up again (or after 1.5 seconds), having drawn the cabin a few times so it is warm. */
  const settled = () => new Promise((done) => {
    const end = performance.now() + 1500; let prev = performance.now(), drawn = 0, good = 0;
    const tick = () => {
      const now = performance.now();
      good = now - prev < 50 ? good + 1 : 0; prev = now;
      if (drawn++ < 3) { frame(now); good = 0; }
      if (good > 2 || now > end) done(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  const pageOverflow = document.documentElement.style.overflow;
  // Everything compiles in the background, so the page stays alive until the plane is ready.
  laptop.glow.updateMatrixWorld(); camera.updateMatrixWorld();
  // Only what the first view shows has to be ready. The table side compiles on, hidden, while the plane crosses the page.
  const later = [cabin.table, notebook.group, coffee.group, slip.group, ...laptop.group.children.filter((o) => !o.isLight)]; // lights stay: they are part of every shader
  const compile = (things) => renderer.compileAsync({ traverse: (f) => things.forEach((o) => o.traverse(f)), traverseVisible() {} }, camera, scene);
  for (const o of later) o.visible = false;
  const first = compile([sky.back, wing, cabin.side]), table = compile(later);
  rest = table.then(async () => {
    while (!arriving && !gone) await nextFrame();
    for (const o of later) { if (gone) return; o.visible = true; await nextFrame(); await nextFrame(); } // one at a time, so no frame has to take them all in
    ready = true;
  }).catch(() => (ready = true));
  // Wait for all of it even if one part fails: the renderer can't be put away while it is still compiling.
  const made = await Promise.allSettled([planeReady, first, skyReady, light.ready]);
  const failed = made.find((x) => x.status === "rejected");
  if (failed) { gone = true; await table.catch(() => {}); throw failed.reason; }
  const cover = made[0].value;
  light.bake(); light.reflect(slip.metal, shine());
  if (cancelled?.()) { gone = true; await table.catch(() => {}); cleanups.forEach((f) => f()); note.remove(); flying = false; return; }
  await nextFrame(); // the page's own canvases have just drawn, so they can be copied
  document.body.append(root);
  const fly = cover?.(root);
  root.classList.toggle("cutting", !!fly);
  frame(performance.now());
  document.documentElement.style.overflow = "hidden";
  // Building the Creative page takes a second or more, so it happens here, where nothing is moving yet.
  // It is painted once, as the first time is the slow one, then hidden until the flight leaves so the plane has the graphics card to itself.
  if (early) {
    commit();
    for (let i = 0; i < 180 && landed && !landed(); i++) await nextFrame();
    for (let i = 0; i < 3; i++) await nextFrame();
    source.style.visibility = "hidden"; cleanups.push(reveal);
  }
  await mountCard();
  await settled();
  note.remove();
  const run = () => { arriving = true; before = performance.now(); renderer.setAnimationLoop(() => { const now = performance.now(); watch(now); frame(now); }); };
  if (fly) { await fly(run); root.classList.remove("cutting"); } else run();
  if (!early) commit();
  scroller.focus({ preventScroll: true });
}
