// Tövbe – Dönmek İçin Geç Değil | 3D örnek film (Three.js)
// Zaman tamamen kare numarasından hesaplanır: aynı kare her zaman aynı görüntüyü verir.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

export const W = 1080, H = 1920, FPS = 30, DUR = 36;

// ---------- yardımcılar ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const range = (t, a, b) => clamp((t - a) / (b - a));
const ease = (t, a, b) => smooth(range(t, a, b));
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- renderer ----------
const glCanvas = document.createElement('canvas');
glCanvas.width = W; glCanvas.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const out = document.createElement('canvas');
out.width = W; out.height = H;
out.style.width = (W / 3) + 'px'; out.style.height = (H / 3) + 'px';
document.body.appendChild(out);
const ctx = out.getContext('2d');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 2500);
scene.fog = new THREE.Fog(0x0b1220, 12, 170);

// ---------- gökyüzü ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { dawn: { value: 0 }, sunDir: { value: v3(0, -0.05, -1).normalize() } },
  vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    uniform float dawn; uniform vec3 sunDir; varying vec3 vDir;
    float hash(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
    void main(){
      vec3 d = normalize(vDir); float h = d.y;
      vec3 nTop = vec3(0.006,0.009,0.022), nHor = vec3(0.035,0.05,0.085);
      vec3 dTop = vec3(0.10,0.16,0.36),   dHor = vec3(1.00,0.50,0.24);
      vec3 top = mix(nTop, dTop, dawn), hor = mix(nHor, dHor, dawn);
      float k = pow(1.0 - max(h, 0.0), 4.0);
      vec3 col = mix(top, hor, k);
      if (h < 0.0) col = hor * 0.5;
      float s = max(dot(d, sunDir), 0.0);
      col += vec3(1.0,0.45,0.18) * pow(s, 6.0) * 0.9 * dawn;
      col += vec3(1.0,0.85,0.55) * pow(s, 60.0) * 1.5 * dawn;
      col += vec3(1.0,0.95,0.8) * smoothstep(0.9993, 0.9996, s) * 6.0 * dawn;
      // şafakta kaybolan son yıldızlar
      float st = step(0.9975, hash(floor(d*500.0))) * smoothstep(0.15,0.5,h) * smoothstep(0.6,0.15,dawn) * step(0.05,dawn);
      col += st * 0.6;
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), skyMat);
scene.add(sky);

// ---------- ışıklar ----------
const hemi = new THREE.HemisphereLight(0x3a4a70, 0x0a0a0c, 0.5);
scene.add(hemi);
const moon = new THREE.DirectionalLight(0x7f9ccf, 0.35);
moon.position.set(-30, 40, 20);
scene.add(moon);
const sun = new THREE.DirectionalLight(0xffa565, 0);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -25; sun.shadow.camera.right = 25;
sun.shadow.camera.top = 25; sun.shadow.camera.bottom = -25;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 300;
sun.shadow.bias = -0.0005;
scene.add(sun, sun.target);

// ---------- zemin, yol, kaldırım ----------
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ color: 0x0d0f12, roughness: 0.9 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true;
scene.add(ground);

const ROAD_W = 7.4, ROAD_L = 700;
const mirror = new Reflector(new THREE.PlaneGeometry(ROAD_W, ROAD_L), { textureWidth: W / 2, textureHeight: H / 2, color: 0x8a8f99 });
mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, 0, -ROAD_L / 2 + 40);
scene.add(mirror);
const roadMat = new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.72 });
const road = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W, ROAD_L), roadMat);
road.rotation.x = -Math.PI / 2; road.position.set(0, 0.004, -ROAD_L / 2 + 40); road.receiveShadow = true;
scene.add(road);

const curbMat = new THREE.MeshStandardMaterial({ color: 0x24262b, roughness: 0.55 });
for (const s of [-1, 1]) {
  const walk = new THREE.Mesh(new THREE.BoxGeometry(3, 0.16, ROAD_L), curbMat);
  walk.position.set(s * (ROAD_W / 2 + 1.5), 0.08, -ROAD_L / 2 + 40); walk.receiveShadow = true;
  scene.add(walk);
}
const dashMat = new THREE.MeshStandardMaterial({ color: 0xb9b4a6, roughness: 0.5, transparent: true, opacity: 0.7 });
const dashGeo = new THREE.BoxGeometry(0.14, 0.01, 2.2);
const dashes = new THREE.InstancedMesh(dashGeo, dashMat, 110);
{ const m = new THREE.Matrix4(); for (let i = 0; i < 110; i++) { m.makeTranslation(0, 0.012, 30 - i * 6); dashes.setMatrixAt(i, m); } }
scene.add(dashes);

// ---------- binalar ve pencereler ----------
const r = rng(42);
const bldMat = new THREE.MeshStandardMaterial({ color: 0x0f1218, roughness: 0.95 });
const winGeo = new THREE.PlaneGeometry(0.9, 1.3);
const winMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: true });
const winCount = 900;
const windows = new THREE.InstancedMesh(winGeo, winMat, winCount);
let wi = 0;
{
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = v3(1, 1, 1), c = new THREE.Color();
  for (const s of [-1, 1]) {
    let z = 30;
    while (z > -230) {
      const depth = 8 + r() * 10, w = 9 + r() * 10, h = 8 + r() * 26;
      const x = s * (ROAD_W / 2 + 3 + 0.5 + depth / 2 + r() * 2);
      const b = new THREE.Mesh(new THREE.BoxGeometry(depth, h, w), bldMat);
      b.position.set(x, h / 2, z - w / 2);
      scene.add(b);
      const faceX = x - s * (depth / 2 + 0.02);
      q.setFromAxisAngle(v3(0, 1, 0), -s * Math.PI / 2);
      for (let fy = 2.5; fy < h - 1.5; fy += 3.2) {
        for (let fz = z - 1.5; fz > z - w + 1; fz -= 2.6) {
          if (r() < 0.86 || wi >= winCount) continue;
          m.compose(v3(faceX, fy, fz), q, sc);
          windows.setMatrixAt(wi, m);
          const warm = r() < 0.7;
          c.set(warm ? 0xffb35c : 0x8fb4ff).multiplyScalar(0.6 + r() * 1.4);
          windows.setColorAt(wi, c);
          wi++;
        }
      }
      z -= w + 1 + r() * 6;
    }
  }
}
windows.count = wi;
scene.add(windows);

// ---------- sokak lambaları ----------
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(255,255,255,0.55)');
  gr.addColorStop(0.45, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const glowTex = glowTexture();
const poleMat = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.5, metalness: 0.6 });
const lamps = [];
for (let i = 0; i < 22; i++) {
  const z = 4 - i * 16, side = i % 2 === 0 ? 1 : -1;
  const px = side * (ROAD_W / 2 + 0.9);
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 6.2, 10), poleMat);
  pole.position.set(px, 3.1, z);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.08), poleMat);
  arm.position.set(px - side * 0.75, 6.15, z);
  const headMat = new THREE.MeshBasicMaterial({ color: 0xffc879 });
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.3), headMat);
  const hx = px - side * 1.45;
  head.position.set(hx, 6.06, z);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffb35a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 }));
  glow.position.set(hx, 6.0, z); glow.scale.set(3.2, 3.2, 1);
  g.add(pole, arm, head, glow);
  let light = null;
  if (i < 8) {
    light = new THREE.PointLight(0xffa850, 160, 26, 2);
    light.position.set(hx, 5.8, z);
    g.add(light);
  }
  scene.add(g);
  lamps.push({ head, headMat, glow, light, z });
}

// ---------- cami (yolun sonunda) ----------
const MZ = -330;
const mosque = new THREE.Group();
const mMat = new THREE.MeshBasicMaterial({ color: 0x0b0f18, fog: false });
const mWarm = new THREE.MeshBasicMaterial({ color: 0xffc070, fog: false });
const addM = (geo, x, y, z, mat = mMat) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); mosque.add(m); return m; };
addM(new THREE.BoxGeometry(62, 16, 40), 0, 8, 0);
addM(new THREE.CylinderGeometry(19, 19, 6, 48), 0, 19, 0);
addM(new THREE.SphereGeometry(19, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), 0, 22, 0);
addM(new THREE.CylinderGeometry(0.4, 0.6, 6, 8), 0, 43.5, 0);
addM(new THREE.SphereGeometry(1.1, 12, 8), 0, 45.5, 0);
for (const s of [-1, 1]) {
  addM(new THREE.SphereGeometry(9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), s * 20, 16, 6);
  addM(new THREE.SphereGeometry(6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), s * 26, 16, 16);
  // minare
  const mx = s * 38;
  addM(new THREE.CylinderGeometry(2.0, 2.4, 70, 16), mx, 35, 12);
  addM(new THREE.CylinderGeometry(3.4, 2.2, 1.6, 16), mx, 52, 12, mWarm).userData.ring = true;
  addM(new THREE.CylinderGeometry(3.0, 1.9, 1.4, 16), mx, 64, 12, mWarm).userData.ring = true;
  addM(new THREE.ConeGeometry(2.3, 14, 16), mx, 77, 12);
  addM(new THREE.CylinderGeometry(0.15, 0.15, 3, 6), mx, 85.5, 12);
}
// kemerli pencereler / kapı
for (let i = -5; i <= 5; i++) {
  if (i === 0) continue;
  addM(new THREE.PlaneGeometry(2.2, 4.5), i * 5, 8, 20.05, mWarm);
}
const door = addM(new THREE.PlaneGeometry(6, 10), 0, 5, 20.06, mWarm);
mosque.position.set(0, 0, MZ);
scene.add(mosque);
const mosqueGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffb060, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false }));
mosqueGlow.position.set(0, 10, MZ + 22); mosqueGlow.scale.set(70, 40, 1);
scene.add(mosqueGlow);

// ---------- karakter (kapüşonlu genç) ----------
const coat = new THREE.MeshStandardMaterial({ color: 0x2a3140, roughness: 0.8 });
const pants = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.85 });
const skin = new THREE.MeshStandardMaterial({ color: 0xb58463, roughness: 0.7 });
const shoe = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.6 });
const fig = new THREE.Group();
const body = new THREE.Group(); fig.add(body);
const shadowAll = (o) => o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });

const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.5, 6, 16), coat);
torso.scale.set(1.05, 1, 0.75); torso.position.y = 1.27;
body.add(torso);
const neck = new THREE.Group(); neck.position.y = 1.6; body.add(neck);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), skin); head.position.set(0, 0.13, -0.02);
const hood = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 16), coat); hood.scale.set(1, 1.08, 1.1); hood.position.set(0, 0.15, 0.035);
neck.add(head, hood);
const limbs = {};
function limb(name, x, y, len, r0, r1, mat, endMat, endR) {
  const p = new THREE.Group(); p.position.set(x, y, 0);
  const seg = new THREE.Mesh(new THREE.CapsuleGeometry((r0 + r1) / 2, len, 4, 10), mat);
  seg.position.y = -len / 2 - 0.02; p.add(seg);
  const end = new THREE.Mesh(new THREE.SphereGeometry(endR, 12, 8), endMat);
  end.position.y = -len - 0.08; p.add(end);
  limbs[name] = p; return p;
}
body.add(limb('armL', -0.29, 1.5, 0.52, 0.065, 0.06, coat, skin, 0.05));
body.add(limb('armR', 0.29, 1.5, 0.52, 0.065, 0.06, coat, skin, 0.05));
fig.add(limb('legL', -0.11, 0.9, 0.72, 0.085, 0.07, pants, shoe, 0.07));
fig.add(limb('legR', 0.11, 0.9, 0.72, 0.085, 0.07, pants, shoe, 0.07));
shadowAll(fig);
// karakteri arka plandan ayıran soğuk kenar ışığı
const rim = new THREE.PointLight(0x8fb0ff, 6, 5, 2); rim.position.set(0.9, 2.3, -1.3); fig.add(rim);
const rimL = new THREE.PointLight(0xffc89a, 3, 5, 2); rimL.position.set(-1.0, 2.0, -1.1); fig.add(rimL);
scene.add(fig);

// ---------- yağmur ----------
const DROPS = 6000, RS = 34, RH = 22, RSPEED = 15, RLEN = 0.55;
const rainBase = new Float32Array(DROPS * 3);
{ const rr = rng(7); for (let i = 0; i < DROPS * 3; i++) rainBase[i] = rr(); }
const rainPos = new Float32Array(DROPS * 6);
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainMat = new THREE.LineBasicMaterial({ color: 0xaabbd0, transparent: true, opacity: 0.35, depthWrite: false });
const rain = new THREE.LineSegments(rainGeo, rainMat);
rain.frustumCulled = false;
scene.add(rain);
function updateRain(t, center, amount) {
  rain.visible = amount > 0.01;
  rainMat.opacity = 0.32 * amount;
  const wind = 1.6;
  for (let i = 0; i < DROPS; i++) {
    const bx = rainBase[i * 3] * RS, by = rainBase[i * 3 + 1] * RH, bz = rainBase[i * 3 + 2] * RS;
    const x0 = bx + RS * Math.round((center.x - bx) / RS);
    const z0 = bz + RS * Math.round((center.z - bz) / RS);
    const fall = (by - RSPEED * t) % RH; const y = (fall + RH) % RH;
    const xo = x0 + wind * (y / RSPEED);
    const o = i * 6;
    rainPos[o] = xo; rainPos[o + 1] = y; rainPos[o + 2] = z0;
    rainPos[o + 3] = xo - wind * RLEN / RSPEED; rainPos[o + 4] = y + RLEN; rainPos[o + 5] = z0;
  }
  rainGeo.attributes.position.needsUpdate = true;
}

// ---------- karakter hareketi ----------
const FX = 2.1, FZ0 = 2.0, WALK_V = 1.05;
function walkDist(t) {
  if (t < 9) return 0;
  if (t < 18) return WALK_V * (t - 9);
  if (t < 22) { const u = t - 18; return WALK_V * 9 + WALK_V * (u - u * u / 8); }
  return WALK_V * 9 + WALK_V * 2;
}
function walkSpeed(t) { if (t < 9) return 0; if (t < 18) return WALK_V * ease(t, 9, 9.8); if (t < 22) return WALK_V * (1 - (t - 18) / 4); return 0; }
function updateFigure(t) {
  const d = walkDist(t), sp = walkSpeed(t) / WALK_V;
  fig.position.set(FX, 0, FZ0 - d);
  const ph = d / 1.35 * Math.PI * 2;
  const sw = Math.sin(ph) * 0.45 * sp;
  limbs.legL.rotation.x = sw; limbs.legR.rotation.x = -sw;
  const breathe = Math.sin(t * 1.7) * 0.012;
  body.position.y = Math.abs(Math.cos(ph)) * 0.035 * sp + breathe * 0.5;
  // gövde ve baş duruşu: önce eğik/mahzun, sonra başını kaldırır
  const lookUp = ease(t, 21.5, 24.5);
  const lift = ease(t, 27.6, 30.5);
  body.rotation.x = lerp(-0.12, 0.02, lookUp);
  neck.rotation.x = lerp(-0.55, 0.12, lookUp) + lift * 0.1 + breathe;
  // kollar: yürürken sallanır, sonda duaya açılır
  const armSw = -sw * 0.6;
  limbs.armL.rotation.set(lerp(armSw, 1.05, lift), 0, lerp(-0.06, 0.32, lift));
  limbs.armR.rotation.set(lerp(-armSw, 1.05, lift), 0, lerp(0.06, -0.32, lift));
}

// ---------- kamera ----------
function shake(t, amp) {
  return v3(
    (Math.sin(t * 1.3) * 0.6 + Math.sin(t * 2.9 + 1) * 0.3 + Math.sin(t * 5.1 + 2) * 0.1) * amp,
    (Math.sin(t * 1.7 + 3) * 0.6 + Math.sin(t * 3.3 + 2) * 0.3) * amp,
    0);
}
function updateCamera(t) {
  const f = fig.position;
  let pos, tgt, fov = 40, sh = 0.04;
  if (t < 9) { // Sahne 1: lambanın altında, yavaş yaklaşma
    const k = ease(t, 0, 9);
    pos = v3(lerp(f.x + 1.7, f.x + 0.9, k), lerp(2.3, 1.85, k), lerp(f.z + 7.8, f.z + 4.4, k));
    tgt = v3(f.x - 0.25, lerp(2.4, 1.95, k), f.z - 3);
    fov = 40;
  } else if (t < 18) { // Sahne 2: arkadan-yandan takip
    const k = range(t, 9, 18);
    pos = v3(f.x - lerp(1.7, 1.4, k), 1.75, f.z + lerp(4.8, 4.2, k));
    tgt = v3(f.x + 0.75, 1.3, f.z - 3);
    fov = 42; sh = 0.05;
  } else if (t < 27) { // Sahne 3: omuz üstü, yolun sonundaki cami
    const k = ease(t, 18, 27);
    pos = v3(f.x + 0.4, lerp(1.35, 1.5, k), f.z + lerp(5.6, 4.2, k));
    tgt = v3(lerp(f.x * 0.5, 0.3, k), lerp(8, 13, k), MZ);
    fov = lerp(40, 37, k);
  } else { // Sahne 4: şafak, kamera yükselir
    const k = ease(t, 27, 36);
    pos = v3(lerp(f.x + 0.5, f.x + 0.5, k), lerp(1.25, 6.5, k), lerp(f.z + 4.6, f.z + 16, k));
    tgt = v3(lerp(f.x * 0.6, f.x * 0.4, k), lerp(4, 1.0, k), lerp(MZ, f.z - 60, k));
    fov = lerp(40, 44, k); sh = 0.025;
  }
  pos.add(shake(t, sh));
  camera.position.copy(pos); camera.fov = fov; camera.updateProjectionMatrix();
  camera.lookAt(tgt);
  sky.position.copy(camera.position);
}

// ---------- atmosfer: yağmur, şafak, lambalar ----------
const cNightFog = new THREE.Color(0x0a111d), cDawnFog = new THREE.Color(0x6b5562);
const cHemiN = new THREE.Color(0x3a4a70), cHemiD = new THREE.Color(0xffc9a0);
const cMosN = new THREE.Color(0x090d16), cMosD = new THREE.Color(0x2a1d2a);
function updateWorld(t) {
  const rainAmt = 1 - ease(t, 20, 27);
  const dawn = ease(t, 21, 35);
  skyMat.uniforms.dawn.value = dawn;
  const el = lerp(-0.06, 0.075, ease(t, 24, 36));
  const sd = v3(0.0, Math.sin(el), -Math.cos(el)).normalize();
  skyMat.uniforms.sunDir.value.copy(sd);
  scene.fog.color.copy(cNightFog).lerp(cDawnFog, dawn);
  scene.fog.near = lerp(10, 25, dawn); scene.fog.far = lerp(150, 420, dawn);
  hemi.color.copy(cHemiN).lerp(cHemiD, dawn); hemi.intensity = lerp(0.55, 1.1, dawn);
  moon.intensity = 0.35 * (1 - dawn);
  sun.intensity = 3.2 * ease(t, 26, 33);
  sun.position.copy(fig.position).addScaledVector(sd, 120).add(v3(0, 8, 0));
  sun.target.position.copy(fig.position);
  mMat.color.copy(cMosN).lerp(cMosD, dawn);
  const mosqueOn = ease(t, 13.5, 16);
  const lit = 0.25 + 0.75 * mosqueOn;
  mWarm.color.setRGB(1.0 * lit, 0.75 * lit, 0.42 * lit);
  mosqueGlow.material.opacity = 0.55 * mosqueOn * (1 - 0.5 * dawn);
  // sokak lambaları (ilk lamba titrer), şafakta söner
  const lampsOff = ease(t, 31, 34);
  lamps.forEach((L, i) => {
    let fl = 1;
    if (i === 0) {
      const bursts = (t > 1.6 && t < 2.5) || (t > 5.9 && t < 6.5) || (t > 11 && t < 11.4);
      if (bursts) fl = hash(Math.floor(t * 24)) > 0.45 ? 1 : 0.12;
    }
    const k = fl * (1 - lampsOff);
    L.headMat.color.setRGB(1.0 * k + 0.05, 0.78 * k + 0.05, 0.47 * k + 0.05);
    L.glow.material.opacity = 0.9 * k;
    if (L.light) L.light.intensity = 160 * k;
  });
  renderer.toneMappingExposure = lerp(1.15, 0.95, dawn);
  return rainAmt;
}

// ---------- 2D katman: yazılar, gren, vinyet ----------
const LINES = [
  [0.9, 4.3, 'Kaç defa söz verdin Rabbine?'],
  [4.8, 8.4, '"Bir daha yapmayacağım" dedin...'],
  [9.9, 13.0, 'Ve yine düştün.'],
  [13.6, 17.4, "Ama O'nun kapısı\nhiç kapanmadı."],
  [19.0, 22.4, 'Bir adım at...'],
  [23.0, 26.6, "\"Allah'ın rahmetinden\nümidinizi kesmeyin.\"", 'Zümer Suresi, 53'],
];
const grain = [];
{
  const gr = rng(99);
  for (let n = 0; n < 6; n++) {
    const c = document.createElement('canvas'); c.width = 540; c.height = 960;
    const g = c.getContext('2d'); const img = g.createImageData(540, 960);
    for (let i = 0; i < img.data.length; i += 4) { const v = gr() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0); grain.push(c);
  }
}
function drawText(t) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const [a, b, txt, src] of LINES) {
    if (t < a - 0.1 || t > b + 0.1) continue;
    const al = ease(t, a, a + 0.6) * (1 - ease(t, b - 0.6, b));
    const dy = (1 - ease(t, a, a + 1.2)) * 18;
    ctx.save();
    ctx.globalAlpha = al;
    ctx.font = 'italic 64px Caladea, "DejaVu Serif", serif';
    ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 24;
    ctx.fillStyle = '#f3ede2';
    const rows = txt.split('\n');
    const y0 = H * 0.79 - (rows.length - 1) * 40 + dy;
    rows.forEach((row, i) => ctx.fillText(row, W / 2, y0 + i * 80));
    if (src) {
      ctx.font = '500 34px Inter, sans-serif'; ctx.letterSpacing = '6px';
      ctx.fillStyle = '#d9c7a6';
      ctx.fillText(src.toLocaleUpperCase('tr'), W / 2, y0 + rows.length * 80 + 10);
    }
    ctx.restore();
  }
  // başlık
  if (t > 30.5) {
    const al = ease(t, 30.8, 32.4);
    ctx.save();
    ctx.globalAlpha = al;
    ctx.shadowColor = 'rgba(60,20,0,0.6)'; ctx.shadowBlur = 40;
    ctx.fillStyle = '#fff6e8';
    ctx.font = '700 190px Caladea, "DejaVu Serif", serif';
    ctx.letterSpacing = '34px';
    ctx.fillText('TÖVBE', W / 2 + 17, H * 0.13);
    ctx.globalAlpha = ease(t, 31.8, 33.2);
    ctx.font = 'italic 62px Caladea, "DejaVu Serif", serif'; ctx.letterSpacing = '2px';
    ctx.fillText('Dönmek için geç değil.', W / 2, H * 0.13 + 150);
    ctx.globalAlpha = al * 0.8;
    ctx.fillRect(W / 2 - 90, H * 0.13 + 92, 180, 2);
    ctx.restore();
  }
}
function compose(t, frame) {
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.drawImage(glCanvas, 0, 0);
  // vinyet
  const vg = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.62)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // gren
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.09;
  ctx.drawImage(grain[frame % grain.length], 0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  drawText(t);
  // geçişler: açılış, sahne kesmeleri, kapanış
  let black = 1 - ease(t, 0, 1.4);
  for (const c of [9, 18, 27]) black = Math.max(black, 1 - smooth(Math.abs(t - c) / 0.4));
  black = Math.max(black, ease(t, 34.6, 35.9));
  if (black > 0.001) { ctx.fillStyle = `rgba(0,0,0,${black})`; ctx.fillRect(0, 0, W, H); }
}

// ---------- dış arayüz ----------
window.renderFrame = (frame, quality = 0.92) => {
  const t = frame / FPS;
  updateFigure(t);
  const rainAmt = updateWorld(t);
  updateCamera(t);
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
  updateRain(t, camera.position.clone().addScaledVector(fwd, 12), rainAmt);
  renderer.render(scene, camera);
  compose(t, frame);
  return out.toDataURL('image/jpeg', quality);
};
window.FILM = { W, H, FPS, DUR, frames: FPS * DUR };
document.fonts.load('italic 64px Caladea').then(() => document.fonts.load('700 190px Caladea')).then(() => document.fonts.load('500 34px Inter')).then(() => { window.ready = true; });
