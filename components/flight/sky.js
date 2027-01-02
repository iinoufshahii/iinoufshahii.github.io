/**
 * The world outside: a cloud sea drawn by marching rays through 3D noise.
 *
 * Only the parts of the screen that show through a window are drawn, so they can be drawn at full resolution.
 * Each frame looks between the pixels at a slightly different spot and is blended into the frames before it,
 * moved along with the clouds and the camera. That is what keeps the picture fine and free of grain.
 */
import * as THREE from "three";

const VERT = "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 1., 1.); }";
// Red: billowy shapes. Green: round puffs. Blue: fine wisps for the edges.
const NOISE = `varying vec2 u; uniform float z;
vec3 h3(vec3 p){ p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
float cells(vec3 p, float f){ p *= f; vec3 i = floor(p), q = p - i; float m = 9.;
  for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) for (int c = -1; c < 2; c++) { vec3 o = vec3(a, b, c); vec3 d = o + h3(mod(i + o, f) + f) - q; m = min(m, dot(d, d)); }
  return 1. - min(1., sqrt(m)); }
float corner(vec3 i, vec3 q, vec3 o, float f){ return dot(h3(mod(i + o, f) + f * 2.) * 2. - 1., q - o); }
float soft(vec3 p, float f){ p *= f; vec3 i = floor(p), q = p - i, w = q * q * q * (q * (q * 6. - 15.) + 10.); vec2 e = vec2(0., 1.);
  return mix(mix(mix(corner(i, q, e.xxx, f), corner(i, q, e.yxx, f), w.x), mix(corner(i, q, e.xyx, f), corner(i, q, e.yyx, f), w.x), w.y),
    mix(mix(corner(i, q, e.xxy, f), corner(i, q, e.yxy, f), w.x), mix(corner(i, q, e.xyy, f), corner(i, q, e.yyy, f), w.x), w.y), w.z); }
void main(){ vec3 p = vec3(u, z);
  float a = cells(p, 4.), b = cells(p, 8.), c = cells(p, 16.), d = cells(p, 24.), puffs = a * .55 + b * .3 + c * .15;
  float haze = .5 + .5 * (soft(p, 4.) + soft(p, 8.) * .5 + soft(p, 16.) * .25);
  gl_FragColor = vec4(clamp(mix(puffs, haze, .35), 0., 1.), puffs, b * .5 + c * .3 + d * .2, 1.); }`;

const N = 96;

const FRAG = `precision highp sampler3D;
varying vec2 u; uniform sampler3D noise; uniform sampler2D was; uniform mat4 invProj, camWorld, wasView; uniform vec2 px, jitter;
uniform vec3 sun, sunCol, moon, moonCol, key, keyCol, top, hor, amb; uniform float time, drift, stars, fresh, turn;
const float T = -.75, B = -2.7;
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
// The plain textureLod matters: picking a detail level inside a loop makes Windows compile this for seconds.
/** How thick the cloud is at p. fine, finer: how much small detail to carve, less with distance, where it would only sparkle. */
float dens(vec3 p, float fine, float finer){
  float h = (p.y - B) / (T - B);
  if (h < 0. || h > 1.) return 0.;
  p.z -= time * .16;
  float big = textureLod(noise, vec3(p.xz * .021, .21), 0.).g;
  float tall = smoothstep(.32, .78, big);
  float roof = mix(.3, 1., tall);
  float d = textureLod(noise, p * .085, 0.).r * .7 + textureLod(noise, p * vec3(.23, .26, .23) + .37, 0.).g * .42;
  d -= mix(.41, .22, tall) + smoothstep(roof * .45, roof, h) * .42;
  if (fine > .01 && d > 0.) {
    d -= (1. - textureLod(noise, p * .83, 0.).b) * .24 * fine;
    if (finer > .01) d -= (1. - textureLod(noise, p * 2.9 + .5, 0.).b) * .1 * finer;
  }
  return clamp(d * 8., 0., 1.) * smoothstep(0., .1, h);
}
float phase(float c, float g){ return (1. - g * g) / pow(1. + g * g - 2. * g * c, 1.5) * .25; }
/** The frames before this one, read sharply (Catmull-Rom), so moving the camera does not blur them. */
vec3 before(vec2 q){
  vec2 p = q / px, c = floor(p - .5) + .5, f = p - c;
  vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f);
  vec2 w = w1 + w2, a = (c - 1.) * px, b = (c + w2 / w) * px, d = (c + 2.) * px;
  vec4 s = vec4(texture2D(was, vec2(b.x, a.y)).rgb, 1.) * w.x * w0.y + vec4(texture2D(was, vec2(a.x, b.y)).rgb, 1.) * w0.x * w.y + vec4(texture2D(was, b).rgb, 1.) * w.x * w.y
    + vec4(texture2D(was, vec2(d.x, b.y)).rgb, 1.) * w3.x * w.y + vec4(texture2D(was, vec2(b.x, d.y)).rgb, 1.) * w.x * w3.y;
  return mix(max(s.rgb / s.a, 0.), texture2D(was, q).rgb, .4); // a little of the soft version, or the sharp one builds up a dot pattern
}
void main(){
  vec4 v = invProj * vec4((u + jitter * px) * 2. - 1., 1., 1.);
  vec3 d = normalize((camWorld * vec4(normalize(v.xyz / v.w), 0.)).xyz);
  float c = dot(d, sun), up = clamp(d.y, 0., 1.);
  vec3 sky = mix(hor, top, pow(smoothstep(0., .62, up), .55));
  sky += sunCol * (pow(max(c, 0.), 6.) * .07 + pow(max(c, 0.), 90.) * .35);
  sky += sunCol * (smoothstep(.99987, .99993, c) * 9. + pow(max(c, 0.), 900.) * .9);
  float ci = textureLod(noise, vec3(d.xz / (d.y + .16) * vec2(.05, .16) + vec2(0., -time * .0015), .7), 0.).g;
  sky = mix(sky, hor * 1.12 + sunCol * .04, smoothstep(.5, .85, ci) * .35 * smoothstep(.03, .25, d.y));
  float m = dot(d, moon), disc = smoothstep(.99983, .99987, m) * smoothstep(0., .03, moonCol.b);
  if (stars > 0.) { vec2 g = floor(d.zy / -d.x * 210.); float s = hash(g + hash(g.yx)); vec2 f = fract(d.zy / -d.x * 210.) - .5 - (vec2(hash(g + 3.7), hash(g + 9.1)) - .5) * .5;
    sky += stars * (1. - disc) * step(.985, s) * smoothstep(.32, .0, length(f)) * (s - .98) * 70. * smoothstep(.02, .3, d.y); }
  if (m > .9) {
    vec3 side = normalize(cross(moon, vec3(0., 1., 0.))); vec2 at = vec2(dot(d, side), dot(d, cross(side, moon)));
    float seas = smoothstep(.42, .72, textureLod(noise, vec3(at * 9. + .31, .4), 0.).r);
    sky += moonCol * (pow(m, 1400.) * 1.1 + pow(m, 120.) * .3);
    sky = mix(sky, moonCol * mix(9., 5., seas), disc);
  }
  vec3 col = sky; float dist = 400.;
  if (d.y < -.008) {
    float t = T / d.y, far = B / d.y;
    float trans = 1.; vec3 acc = vec3(0.); float seen = 0., wsum = 0., near = max(.045, t * .022);
    t += fract(hash(gl_FragCoord.xy) + turn) * near;
    float kc = dot(d, key), ph = phase(kc, .55) * 1.4 + .32;
    for (int i = 0; i < 64; i++) {
      if (t > far || t > 62. || trans < .02) break;
      vec3 p = d * t; float s = max(.045, t * .024);
      float k = dens(p, smoothstep(24., 5., t), smoothstep(9., 2., t));
      if (k > .01) {
        float sh = dens(p + key * .1, smoothstep(14., 4., t), 0.) * .8 + dens(p + key * .3, 0., 0.) * 1.2 + dens(p + key * .7, 0., 0.) * 1.8;
        float h = (p.y - B) / (T - B);
        float powder = 1. - .45 * exp(-(k + sh) * 1.6);
        vec3 light = keyCol * (exp(-sh * 1.5) * 1.15 + exp(-sh * .3) * .2) * powder * ph * 1.5 + amb * (.16 + .8 * h * h);
        float a = 1. - exp(-k * s * 9.);
        acc += trans * a * light; wsum += trans * a; seen += trans * a * t; trans *= 1. - a;
      }
      t += s;
    }
    vec3 below = amb * .42 + hor * .16;
    vec3 cloud = acc + trans * below;
    dist = wsum > .01 ? seen / wsum : min(far, 62.);
    col = mix(cloud, hor + sunCol * pow(max(c, 0.), 8.) * .12, 1. - exp(-pow(dist * .03, 1.7)));
    col = mix(sky, col, smoothstep(.008, .022, -d.y));
  }
  // Where this spot was in the last frame: turned with the camera, and drifting with the clouds.
  vec3 q = d * dist; if (dist < 300.) q.z -= drift;
  vec4 o = wasView * vec4(q, 0.); vec2 old = o.xy / o.w * .5 + .5 - jitter * px;
  float keep = 0.;
  if (o.w > 0. && old.x > 0. && old.y > 0. && old.x < 1. && old.y < 1. && texture2D(was, old).a > .5) keep = dist > 300. && fresh > .2 ? 0. : 1. - fresh; // a moving sun or moon leaves no trail
  gl_FragColor = vec4(min(mix(col, keep > 0. ? before(old) : col, keep), 40.), 1.);
}`;

const SPOTS = Array.from({ length: 16 }, (_, i) => { // spread evenly over the pixel
  const halton = (n, b) => { let f = 1, r = 0; for (; n > 0; n = Math.floor(n / b)) { f /= b; r += f * (n % b); } return r; };
  return [halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5];
});

export function buildSky(renderer) {
  const quad = new THREE.PlaneGeometry(2, 2), cam = new THREE.Camera();
  const screen = (o) => { const m = new THREE.Mesh(quad, new THREE.ShaderMaterial({ vertexShader: VERT, depthTest: false, depthWrite: false, ...o })); m.frustumCulled = false; return m; };
  const noise = new THREE.WebGL3DRenderTarget(N, N, N, { depthBuffer: false });
  Object.assign(noise.texture, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping });
  const color = () => ({ value: new THREE.Color() }), matrix = () => ({ value: new THREE.Matrix4() });
  let now = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, depthBuffer: false }), was = now.clone();
  const uniforms = { noise: { value: noise.texture }, was: { value: null }, invProj: matrix(), camWorld: matrix(), wasView: matrix(), px: { value: new THREE.Vector2() }, jitter: { value: new THREE.Vector2() },
    sun: { value: new THREE.Vector3(0, 1, 0) }, moon: { value: new THREE.Vector3(0, -1, 0) }, key: { value: new THREE.Vector3(0, 1, 0) }, sunCol: color(), moonCol: color(), keyCol: color(), top: color(), hor: color(), amb: color(),
    time: { value: 20 }, drift: { value: 0 }, stars: { value: 0 }, fresh: { value: 1 }, turn: { value: 0 } };
  const shape = new THREE.Scene(), march = new THREE.Scene(), slice = screen({ uniforms: { z: { value: 0 } }, fragmentShader: NOISE }), view = screen({ uniforms, fragmentShader: FRAG });
  shape.add(slice); march.add(view);
  const back = screen({ // the finished picture, behind everything
    uniforms: { map: { value: null }, hor: uniforms.hor }, depthTest: true,
    fragmentShader: "varying vec2 u; uniform sampler2D map; uniform vec3 hor; void main(){ vec4 c = texture2D(map, u); gl_FragColor = vec4(c.a > .5 ? c.rgb / c.a : hor * .5, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}",
  });
  back.renderOrder = -10; back.castShadow = false;
  let shaped = false, n = 0, then = null; const seen = new THREE.Matrix4(), clear = new THREE.Color(0);
  const into = (target, fn, layer) => { const old = renderer.getRenderTarget(); renderer.setRenderTarget(target, layer); fn(); renderer.setRenderTarget(old); };
  return {
    back, uniforms,
    size(w, h) { w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); if (w === now.width && h === now.height) return; now.setSize(w, h); was.setSize(w, h); uniforms.px.value.set(1 / w, 1 / h); then = null; },
    /** Hands the shaders to the graphics driver, which compiles them in the background. */
    compile: () => { const all = []; into(noise, () => all.push(renderer.compileAsync(shape, cam)), 0); into(now, () => all.push(renderer.compileAsync(march, cam))); return Promise.all(all); },
    /** Draws the parts of the sky inside `views` (left, bottom, right, top; 0 to 1). `changing`: the light is on the move. */
    draw(camera, views, changing) {
      if (!shaped) { shaped = true; for (let i = 0; i < N; i++) { slice.material.uniforms.z.value = (i + 0.5) / N; into(noise, () => renderer.render(shape, cam), i); } }
      [now, was] = [was, now];
      const time = uniforms.time.value, [x, y] = SPOTS[n++ % SPOTS.length];
      uniforms.was.value = was.texture; uniforms.jitter.value.set(x, y); uniforms.turn.value = (n * 0.61803) % 1;
      uniforms.fresh.value = then === null ? 1 : changing ? 0.21 : 0.08;
      uniforms.drift.value = then === null ? 0 : (time - then) * 0.16; then = time;
      uniforms.invProj.value.copy(camera.projectionMatrixInverse); uniforms.camWorld.value.copy(camera.matrixWorld); uniforms.wasView.value.copy(seen);
      seen.copy(camera.matrixWorld).setPosition(0, 0, 0).invert().premultiply(camera.projectionMatrix);
      const auto = renderer.autoClear, alpha = renderer.getClearAlpha(); renderer.getClearColor(clear);
      into(now, () => {
        renderer.setClearColor(0, 0); renderer.clear(); renderer.autoClear = false;
        for (const [l, b, r, t] of views) {
          const X = Math.floor(l * now.width), Y = Math.floor(b * now.height);
          now.scissorTest = true; now.scissor.set(X, Y, Math.ceil(r * now.width) - X, Math.ceil(t * now.height) - Y); renderer.setRenderTarget(now); renderer.render(march, cam);
        }
        now.scissorTest = false;
      });
      renderer.autoClear = auto; renderer.setClearColor(clear, alpha);
      back.material.uniforms.map.value = now.texture;
    },
    dispose() { noise.dispose(); now.dispose(); was.dispose(); quad.dispose(); for (const m of [slice, view, back]) m.material.dispose(); },
  };
}
