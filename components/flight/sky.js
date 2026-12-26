/** The world outside: a cloud sea drawn by marching rays through 3D noise. */
import * as THREE from "three";

const VERT = "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 1., 1.); }";
const NOISE = `varying vec2 u; uniform float z;
vec3 h3(vec3 p){ p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
float cells(vec3 p, float f){ p *= f; vec3 i = floor(p), q = p - i; float m = 9.;
  for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) for (int c = -1; c < 2; c++) { vec3 o = vec3(a, b, c); vec3 d = o + h3(mod(i + o, f) + f) - q; m = min(m, dot(d, d)); }
  return 1. - min(1., sqrt(m)); }
void main(){ vec3 p = vec3(u, z); gl_FragColor = vec4(vec3(cells(p, 4.) * .55 + cells(p, 8.) * .3 + cells(p, 16.) * .15), 1.); }`;

/** Tiling 3D noise, drawn slice by slice on the graphics card. */
function noiseVolume(renderer, quad, n = 64) {
  const box = new THREE.WebGL3DRenderTarget(n, n, n, { depthBuffer: false });
  Object.assign(box.texture, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping });
  const m = new THREE.ShaderMaterial({ uniforms: { z: { value: 0 } }, vertexShader: VERT, fragmentShader: NOISE, depthTest: false, depthWrite: false });
  const s = new THREE.Scene(), o = new THREE.Mesh(quad, m), cam = new THREE.Camera(); o.frustumCulled = false; s.add(o);
  for (let i = 0; i < n; i++) { m.uniforms.z.value = (i + 0.5) / n; renderer.setRenderTarget(box, i); renderer.render(s, cam); }
  renderer.setRenderTarget(null); m.dispose();
  return box;
}

const FRAG = `precision highp sampler3D;
varying vec2 u; uniform sampler3D noise; uniform mat4 invProj; uniform mat4 camWorld;
uniform vec3 sun, sunCol, top, hor, amb; uniform float time, stars;
const float T = -.75, B = -2.7;
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float dens(vec3 p, bool fine){
  float h = (p.y - B) / (T - B);
  if (h < 0. || h > 1.) return 0.;
  p.z -= time * .16;
  float big = texture(noise, vec3(p.xz * .021, .21)).r;
  float tall = smoothstep(.32, .78, big);
  float roof = mix(.3, 1., tall);
  float d = texture(noise, p * .085).r * .7 + texture(noise, p * vec3(.23, .26, .23) + .37).r * .42;
  if (fine) d -= (1. - texture(noise, p * .83).r) * .16;
  d -= mix(.44, .27, tall) + smoothstep(roof * .45, roof, h) * .42;
  return clamp(d * 5., 0., 1.) * smoothstep(0., .1, h);
}
float phase(float c, float g){ return (1. - g * g) / pow(1. + g * g - 2. * g * c, 1.5) * .25; }
void main(){
  vec4 v = invProj * vec4(u * 2. - 1., 1., 1.);
  vec3 d = normalize((camWorld * vec4(normalize(v.xyz / v.w), 0.)).xyz);
  float c = dot(d, sun);
  float up = clamp(d.y, 0., 1.);
  vec3 sky = mix(hor, top, pow(smoothstep(0., .62, up), .55));
  sky += sunCol * (pow(max(c, 0.), 6.) * .07 + pow(max(c, 0.), 90.) * .35) * (1. - stars * .7);
  sky += sunCol * (smoothstep(.99984, .99993, c) * 9. + pow(max(c, 0.), 900.) * .9);
  float ci = texture(noise, vec3(d.xz / (d.y + .16) * vec2(.05, .16) + vec2(0., -time * .0015), .7)).r;
  sky = mix(sky, hor * 1.12 + sunCol * .04, smoothstep(.5, .85, ci) * .35 * smoothstep(.03, .25, d.y));
  if (stars > 0.) { vec2 g = floor(d.zy / -d.x * 210.); float s = hash(g + hash(g.yx)); vec2 f = fract(d.zy / -d.x * 210.) - .5 - (vec2(hash(g + 3.7), hash(g + 9.1)) - .5) * .5;
    sky += stars * step(.985, s) * smoothstep(.32, .0, length(f)) * (s - .98) * 70. * smoothstep(.02, .3, d.y); }
  vec3 col = sky;
  if (d.y < -.008) {
    float t = T / d.y, far = B / d.y;
    float trans = 1.; vec3 acc = vec3(0.); float seen = 0., wsum = 0.;
    t += hash(gl_FragCoord.xy) * max(.05, t * .027);
    float ph = phase(c, .55) * 1.4 + .32;
    for (int i = 0; i < 58; i++) {
      if (t > far || t > 62. || trans < .02) break;
      vec3 p = d * t; float s = max(.06, t * .03);
      float k = dens(p, t < 18.);
      if (k > .01) {
        float sh = dens(p + sun * .14, false) + dens(p + sun * .34, false) * 1.3 + dens(p + sun * .7, false) * 1.7;
        float h = (p.y - B) / (T - B);
        vec3 light = sunCol * (exp(-sh * 1.25) * .85 + exp(-sh * .3) * .22) * ph * 1.35 + amb * (.38 + .75 * h);
        float a = 1. - exp(-k * s * 7.);
        acc += trans * a * light; wsum += trans * a; seen += trans * a * t; trans *= 1. - a;
      }
      t += s;
    }
    vec3 below = amb * .42 + hor * .16;
    vec3 cloud = acc + trans * below;
    float dist = wsum > .01 ? seen / wsum : min(far, 62.);
    col = mix(cloud, hor + sunCol * pow(max(c, 0.), 8.) * .12, 1. - exp(-pow(dist * .034, 1.5)));
    col = mix(sky, col, smoothstep(.008, .03, -d.y));
  }
  gl_FragColor = vec4(col, 1.);
}`;

export function buildSky(renderer) {
  const quad = new THREE.PlaneGeometry(2, 2), noise = noiseVolume(renderer, quad), target = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, depthBuffer: false });
  const uniforms = { noise: { value: noise.texture }, invProj: { value: new THREE.Matrix4() }, camWorld: { value: new THREE.Matrix4() }, sun: { value: new THREE.Vector3(0, 1, 0) },
    sunCol: { value: new THREE.Color() }, top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, amb: { value: new THREE.Color() }, time: { value: 20 }, stars: { value: 0 } };
  const inner = new THREE.Scene(), cam = new THREE.Camera();
  const march = new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false }));
  march.frustumCulled = false; inner.add(march);
  const back = new THREE.Mesh(quad, new THREE.ShaderMaterial({ // the finished picture, behind everything
    uniforms: { map: { value: target.texture }, px: { value: new THREE.Vector2() }, soft: { value: 0.8 } }, vertexShader: VERT, depthWrite: false,
    fragmentShader: "varying vec2 u; uniform sampler2D map; uniform vec2 px; uniform float soft; void main(){ gl_FragColor = texture2D(map, u) * .28; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1. : 1., i % 2 == 0 ? -1. : 1.) * px; gl_FragColor += texture2D(map, u + o * soft) * .18; }\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}",
  }));
  back.frustumCulled = false; back.renderOrder = -10; back.castShadow = false;
  return {
    back, uniforms,
    size: (w, h) => { target.setSize(Math.max(2, w | 0), Math.max(2, h | 0)); back.material.uniforms.px.value.set(1 / w, 1 / h); },
    ready: () => renderer.compileAsync(inner, cam),
    draw(renderer, camera) {
      back.material.uniforms.soft.value = 0.8 - 0.4 * uniforms.stars.value; // keep stars as points
      uniforms.invProj.value.copy(camera.projectionMatrixInverse); uniforms.camWorld.value.copy(camera.matrixWorld);
      renderer.setRenderTarget(target); renderer.render(inner, cam); renderer.setRenderTarget(null);
    },
    dispose() { noise.dispose(); target.dispose(); quad.dispose(); march.material.dispose(); back.material.dispose(); },
  };
}
