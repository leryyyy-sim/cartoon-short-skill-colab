// Diamond Hoax: painted-texture helpers, Lighthouse night / golden-hour sky, glow sprites (copied from the Wishing Well world.ts)
// LOOK = ELEVATOR FALL: solid, rounded, warm cartoon-3D, soft PAINTED canvas textures, gentle glow, no photo PBR, no glare.
// Units: metres, +y up. The well stands at the origin; the toy shop faces it from -z; the secret room is under the square.
import * as THREE from "three";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const fract = (x: number) => x - Math.floor(x);
const hash2 = (x: number, y: number) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
export const rnd = (i: number) => hash2(i * 1.618, i * 0.73 + 3.1);

// ---------------- layout
export const WELL_R = 0.98, WELL_IN = 0.66, RIM_Y = 0.86;       // outer / inner radius, rim height
export const BOT = -6.6;                                         // dry well floor
export const GAP_A = Math.PI;                                    // gap direction in the shaft wall (toward -z), angle from +x
export const TUN = { z0: -WELL_IN + 0.05, z1: -6.2, w: 1.0, h: 1.05 };   // the crawl tunnel along -z at the well floor
export const ROOM = V(0, BOT, -9.6), ROOM_R = 3.45, ROOM_H = 3.4;       // the secret glowing room
export const SHOP_Z = -12.5;                                      // toy shop front (faces +z)

// ---------------- textures (soft painted canvases)
export type Tex = Record<string, THREE.Texture>;
export const paintTex = (w: number, h: number, seed: number, draw: (x: CanvasRenderingContext2D, r: () => number, w: number, h: number) => void, srgb = true) => {
  let st = seed * 9301 + 49297; const r = () => { st = (st * 16807) % 2147483647; return (st - 1) / 2147483646; };
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, r, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};
export const blotch = (x: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, col: (r: () => number) => string, rmin: number, rmax: number) => {
  for (let i = 0; i < n; i++) { const px = r() * w, py = r() * h, rr = rmin + r() * (rmax - rmin);
    for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { const gr = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rr); const c = col(r); gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, "0)")); x.fillStyle = gr; x.fillRect(px + ox - rr, py + oy - rr, 2 * rr, 2 * rr); } }
};
const rr2 = (x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
/** rounded stones in offset rows (cobbles, well blocks, tunnel bricks) with thick soft grout (no shimmer) */
export const stones = (x: CanvasRenderingContext2D, r: () => number, w: number, h: number, rows: number, cols: number, grout: string, pal: string[], moss = 0, round = 0.35) => {
  x.fillStyle = grout; x.fillRect(0, 0, w, h); const rh = h / rows, cw = w / cols;
  for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) {
    const off = (j % 2) * cw * 0.5, sx = i * cw + off + (r() - 0.5) * cw * 0.1, sy = j * rh, ww = cw * (0.86 + r() * 0.08), hh = rh * (0.82 + r() * 0.08);
    const c = pal[Math.floor(r() * pal.length)]; const g = x.createLinearGradient(sx, sy, sx + ww * 0.3, sy + hh);
    g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0.22)"); rr2(x, sx + cw * 0.04, sy + rh * 0.06, ww, hh, Math.min(ww, hh) * round); x.fillStyle = c; x.fill();
    x.fillStyle = g; x.globalAlpha = 0.45; x.fill(); x.globalAlpha = 1;
    x.fillStyle = "rgba(255,240,220,0.18)"; rr2(x, sx + cw * 0.1, sy + rh * 0.12, ww * 0.6, hh * 0.3, hh * 0.15); x.fill();
    if (moss && r() < moss) { const gr = x.createRadialGradient(sx + ww * r(), sy + hh, 0, sx + ww * 0.5, sy + hh, ww * 0.5); gr.addColorStop(0, "rgba(96,122,58,0.75)"); gr.addColorStop(1, "rgba(96,122,58,0)"); x.fillStyle = gr; x.fillRect(sx, sy, ww + cw * 0.1, hh + rh * 0.1); }
  }
};
export const loadTex = async (): Promise<Tex> => {
  const T: Tex = {};
  T.cobble = paintTex(1024, 1024, 3, (x, r, w, h) => { stones(x, r, w, h, 10, 7, "#4a4038", ["#8a8278", "#7c7266", "#968a7a", "#6f675e", "#9a8e80", "#857868"], 0.08, 0.45);
    blotch(x, r, w, h, 30, (r) => r() > 0.5 ? "rgba(40,30,24,0.18)" : "rgba(200,180,150,0.12)", 60, 200); });
  T.wellStone = paintTex(1024, 512, 5, (x, r, w, h) => { stones(x, r, w, h, 5, 6, "#3e3a34", ["#8d8a82", "#7d7a72", "#9a958a", "#6e6b65", "#88837a"], 0.45, 0.3); });
  T.shaft = paintTex(1024, 1024, 6, (x, r, w, h) => { stones(x, r, w, h, 12, 8, "#2e2a26", ["#7a7268", "#6a6359", "#857a6c", "#5e584f", "#8a8072"], 0.06, 0.28);
    for (let i = 0; i < 26; i++) { x.strokeStyle = "rgba(30,24,20,0.7)"; x.lineWidth = 2 + r() * 2; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 50; py += 12 + r() * 25; x.lineTo(px, py); } x.stroke(); } });
  T.brick = paintTex(1024, 512, 7, (x, r, w, h) => { stones(x, r, w, h, 8, 6, "#5a4a3c", ["#a2563a", "#b06648", "#93503a", "#a86a4a", "#8e4a34"], 0, 0.15); });
  T.plaster = paintTex(512, 512, 9, (x, r, w, h) => { x.fillStyle = "#efe3c8"; x.fillRect(0, 0, w, h);
    blotch(x, r, w, h, 40, (r) => r() > 0.4 ? `rgba(205,186,150,${0.2 + r() * 0.2})` : "rgba(255,250,236,0.3)", 30, 120); });
  T.wood = paintTex(512, 512, 11, (x, r, w, h) => { x.fillStyle = "#a8774a"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) { const y = r() * h; x.strokeStyle = r() > 0.5 ? `rgba(110,66,36,${0.2 + r() * 0.2})` : `rgba(214,170,120,${0.18 + r() * 0.15})`; x.lineWidth = 1 + r() * 3; x.beginPath(); x.moveTo(0, y);
      for (let k = 1; k <= 16; k++) x.lineTo((k / 16) * w, y + 4 * Math.sin(k * 0.8 + i)); x.stroke(); } });
  T.planks = paintTex(1024, 1024, 13, (x, r, w, h) => { const n = 8; for (let i = 0; i < n; i++) { const c = ["#9a6a40", "#a87650", "#8e6038", "#b07e54"][Math.floor(r() * 4)]; x.fillStyle = c; x.fillRect(i * w / n, 0, w / n, h);
      for (let k = 0; k < 18; k++) { const xx = i * w / n + r() * w / n; x.strokeStyle = `rgba(90,52,28,${0.15 + r() * 0.2})`; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(xx, 0); x.bezierCurveTo(xx + 6, h * 0.3, xx - 6, h * 0.6, xx + 3, h); x.stroke(); }
      x.fillStyle = "rgba(50,28,14,0.7)"; x.fillRect(i * w / n, 0, 5, h); x.fillStyle = "rgba(60,36,20,0.5)"; x.beginPath(); x.arc(i * w / n + w / n / 2, h * (0.1 + r() * 0.8), 6, 0, 7); x.fill(); } });
  T.roofTile = paintTex(512, 512, 15, (x, r, w, h) => { x.fillStyle = "#5a3024"; x.fillRect(0, 0, w, h); const rows = 10, cols = 8;
    for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) { const cx = i * w / cols + (j % 2) * w / cols / 2, cy = j * h / rows; const c = ["#a24e34", "#b25a3c", "#94442e", "#ae6444", "#8a4630"][Math.floor(r() * 5)];
      x.fillStyle = c; x.beginPath(); x.moveTo(cx + 2, cy); x.lineTo(cx + w / cols - 2, cy); x.lineTo(cx + w / cols - 2, cy + h / rows * 0.75); x.quadraticCurveTo(cx + w / cols / 2, cy + h / rows * 1.15, cx + 2, cy + h / rows * 0.75); x.closePath(); x.fill();
      x.fillStyle = "rgba(255,220,180,0.15)"; x.fillRect(cx + 4, cy + 2, w / cols - 8, 4); } });
  T.slate = paintTex(512, 512, 16, (x, r, w, h) => { x.fillStyle = "#2e3038"; x.fillRect(0, 0, w, h); const rows = 12, cols = 7;
    for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) { const cx = i * w / cols + (j % 2) * w / cols / 2, cy = j * h / rows; const c = ["#5a6070", "#646a78", "#535866", "#6c6e7a", "#5e5a62"][Math.floor(r() * 5)];
      x.fillStyle = c; rr2(x, cx + 2, cy, w / cols - 4, h / rows * 1.0, 6); x.fill(); x.fillStyle = "rgba(255,255,255,0.08)"; x.fillRect(cx + 4, cy + 2, w / cols - 8, 3); } });
  T.paper = paintTex(256, 256, 17, (x, r, w, h) => { x.fillStyle = "#b98a58"; x.fillRect(0, 0, w, h);
    blotch(x, r, w, h, 30, (r) => r() > 0.5 ? "rgba(214,170,120,0.35)" : "rgba(140,96,56,0.3)", 10, 50);
    for (let i = 0; i < 30; i++) { x.strokeStyle = "rgba(120,82,46,0.35)"; x.lineWidth = 1; x.beginPath(); const px = r() * w, py = r() * h; x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 60, py + (r() - 0.5) * 60); x.stroke(); } });
  T.dirt = paintTex(512, 512, 19, (x, r, w, h) => { x.fillStyle = "#6e5a44"; x.fillRect(0, 0, w, h);
    blotch(x, r, w, h, 60, (r) => r() > 0.5 ? "rgba(150,124,92,0.35)" : "rgba(50,38,28,0.35)", 10, 60);
    for (let i = 0; i < 40; i++) { x.strokeStyle = "rgba(40,28,20,0.6)"; x.lineWidth = 1.5 + r(); x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 60; py += (r() - 0.5) * 60; x.lineTo(px, py); } x.stroke(); }
    for (let i = 0; i < 1500; i++) { x.fillStyle = r() > 0.5 ? "rgba(200,180,150,0.4)" : "rgba(40,30,20,0.4)"; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 2.5, 0, 7); x.fill(); } });
  T.grass = paintTex(512, 512, 21, (x, r, w, h) => { x.fillStyle = "#3e5a2c"; x.fillRect(0, 0, w, h);
    blotch(x, r, w, h, 50, (r) => r() > 0.5 ? "rgba(96,130,60,0.4)" : "rgba(30,44,24,0.4)", 20, 80);
    for (let i = 0; i < 2500; i++) { const px = r() * w, py = r() * h; x.strokeStyle = r() > 0.5 ? "rgba(120,156,74,0.6)" : "rgba(40,60,30,0.6)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py - 6 - r() * 6); x.stroke(); } });
  // starfield + soft Milky Way (equirect), from the Lighthouse build
  T.milkyway = paintTex(4096, 2048, 17, (x, r, w, h) => { x.fillStyle = "#000"; x.fillRect(0, 0, w, h);
    const band = (u: number) => h * (0.42 + 0.16 * Math.sin(u * Math.PI * 2 + 0.6));
    for (let i = 0; i < 260; i++) { const u = r(), cy = band(u) + (r() - 0.5) * 160, rr = 60 + r() * 160; const gr = x.createRadialGradient(u * w, cy, 0, u * w, cy, rr);
      gr.addColorStop(0, `rgba(${210 + r() * 40},${185 + r() * 30},${150 + r() * 40},${0.09 + r() * 0.08})`); gr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gr; x.fillRect(u * w - rr, cy - rr, 2 * rr, 2 * rr); }
    for (let i = 0; i < 16000; i++) { const u = r(); const nearBand = r() < 0.45; const y = nearBand ? band(u) + (r() - 0.5) * 220 : r() * h; const b = Math.pow(r(), 3);
      const rad = 0.8 + b * 2.4; x.fillStyle = `rgba(255,${235 + r() * 20},${200 + r() * 40},${0.4 + b * 0.6})`; x.beginPath(); x.arc(u * w, y, rad, 0, 7); x.fill();
      if (b > 0.75) { x.strokeStyle = "rgba(255,240,210,0.5)"; x.lineWidth = 1; x.beginPath(); x.moveTo(u * w - 7, y); x.lineTo(u * w + 7, y); x.moveTo(u * w, y - 7); x.lineTo(u * w, y + 7); x.stroke(); } } });
  return T;
};

// ---------------- sky (the Lighthouse night sky: deep blue, many stars, soft warm amber band at the horizon) + dawn
export const SUN = V(0.35, 0.08, -1).normalize();
export const makeSky = (T: Tex) => {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: SUN.clone() }, uNight: { value: 1 }, uBlue: { value: 0 }, uStars: { value: T.milkyway }, uStarK: { value: 1 }, uRot: { value: 0 }, uTime: { value: 0 }, uCloud: { value: 1 } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vD; uniform vec3 uSun; uniform float uNight, uBlue, uStarK, uRot, uTime, uCloud; uniform sampler2D uStars;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<5;i++){ s+=a*n2(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return s; }
      void main(){
        vec3 d = normalize(vD); float h = d.y; float sd = max(dot(d, uSun), 0.0);
        // ---- early morning gold (sunrise beat)
        vec3 zen = vec3(0.30, 0.46, 0.72), mid = vec3(0.96, 0.78, 0.58), hor = vec3(1.2, 0.74, 0.40);
        float e = clamp(h, 0.0, 1.0);
        vec3 g = mix(hor, mid, smoothstep(0.0, 0.16, e)); g = mix(g, zen, smoothstep(0.12, 0.7, e));
        g += vec3(1.0, 0.7, 0.35) * pow(sd, 10.0) * 0.8 + vec3(1.0, 0.85, 0.6) * pow(sd, 200.0) * 1.5;
        // ---- Diamond Hoax: clear blue golden-hour day sky (blue overhead, warm gold low near the sun side)
        vec3 g2 = mix(vec3(1.0, 0.86, 0.66), vec3(0.98, 0.9, 0.76), smoothstep(0.0, 0.08, e)); g2 = mix(g2, vec3(0.72, 0.84, 0.93), smoothstep(0.05, 0.2, e)); g2 = mix(g2, vec3(0.46, 0.68, 0.93), smoothstep(0.16, 0.4, e)); g2 = mix(g2, vec3(0.26, 0.46, 0.8), smoothstep(0.4, 0.85, e));
        g2 += vec3(1.0, 0.6, 0.28) * pow(sd, 3.0) * 0.75 * (1.0 - smoothstep(0.0, 0.5, e)) + vec3(1.0, 0.88, 0.65) * pow(sd, 300.0) * 1.2;
        g = mix(g, g2, uBlue);
        // ---- night (warm: rich deep blue high, soft amber band at the horizon)
        vec3 nz = vec3(0.03, 0.055, 0.15), nh = vec3(0.40, 0.25, 0.13);
        vec3 n = mix(nh, vec3(0.12, 0.10, 0.12), smoothstep(-0.01, 0.06, e)); n = mix(n, mix(vec3(0.05, 0.085, 0.22), nz, smoothstep(0.15, 0.55, e)), smoothstep(0.05, 0.14, e));
        n += vec3(0.22, 0.12, 0.05) * (1.0 - smoothstep(0.0, 0.22, e));
        vec3 col = mix(g, n, uNight);
        if (h > 0.0) {
          vec2 cp = d.xz / (h + 0.06) * 1.3;
          float c = fbm(cp * vec2(1.0, 3.2) + vec2(uTime * 0.01, 0.0));
          c = smoothstep(0.6, 0.86, c) * smoothstep(0.0, 0.12, h) * (1.0 - smoothstep(0.35, 0.8, h)) * uCloud * 0.95;
          vec3 lit = mix(mix(vec3(1.0, 0.72, 0.5), vec3(1.0, 0.92, 0.8), uBlue), vec3(0.30, 0.26, 0.26), uNight), belly = mix(mix(vec3(0.85, 0.6, 0.5), vec3(0.74, 0.7, 0.76), uBlue), vec3(0.10, 0.10, 0.15), uNight);
          col = mix(col, mix(belly, lit*1.15, smoothstep(0.4, 1.0, fbm(cp * 2.0 + 3.0))), c * 0.8);
        }
        if (uStarK > 0.001) {
          float a = atan(d.z, d.x) + uRot; vec2 uv = vec2(a / 6.28318 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159 + 0.5);
          vec3 s = texture2D(uStars, uv).rgb; s = pow(s, vec3(1.2)) * 1.8;
          col += s * vec3(1.05, 0.98, 0.88) * uStarK * uNight * smoothstep(0.03, 0.2, h);
        }
        gl_FragColor = vec4(col * 0.85, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(4000, 64, 32), mat); m.renderOrder = -10; m.frustumCulled = false;
  return { mesh: m, mat };
};

// ---------------- helpers
export const roundedBox = (w: number, h: number, d: number, r: number, seg = 6) => {
  const g = new THREE.BoxGeometry(w, h, d, seg, seg, seg); const p = g.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const c = V(cl(v.x, -hx, hx), cl(v.y, -hy, hy), cl(v.z, -hz, hz)); const n = v.clone().sub(c); if (n.length() > 1e-6) n.setLength(r); p.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z); }
  g.computeVertexNormals();
  const uv = g.attributes.uv as THREE.BufferAttribute, nr = g.attributes.normal as THREE.BufferAttribute; const nn = new THREE.Vector3();
  for (let i = 0; i < uv.count; i++) { v.fromBufferAttribute(p, i); nn.fromBufferAttribute(nr, i); const ax = Math.abs(nn.x), ay = Math.abs(nn.y), az = Math.abs(nn.z);
    if (ay >= ax && ay >= az) uv.setXY(i, v.x, v.z); else if (ax >= az) uv.setXY(i, v.z, v.y); else uv.setXY(i, v.x, v.y); }
  return g;
};
export const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = true; return x; };
let GLOW: THREE.Texture | null = null;
export const glowTex = () => { if (GLOW) return GLOW; const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!; const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,240,210,0.6)"); g.addColorStop(0.6, "rgba(255,200,120,0.12)"); g.addColorStop(1, "rgba(255,180,90,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); GLOW = new THREE.CanvasTexture(c); return GLOW; };
export const glow = (col: string, s: number, op = 1) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); sp.scale.setScalar(s); return sp; };
let POOL: THREE.Texture | null = null;
/** a warm pool of lamp light on the cobbles (additive decal) */
export const pool = (r: number, col = "#ffb060", k = 0.55) => { if (!POOL) { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!; const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,0.55)"); g.addColorStop(0.7, "rgba(255,255,255,0.15)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); POOL = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ map: POOL, color: new THREE.Color(col).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.renderOrder = 2; return m; };
/** a canvas sign / label texture */
export const signTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const lathe = (pts: [number, number][], seg = 32) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

// ---------------- window: painted frame + warm glowing panes (bloom picks them up)
let PANE: THREE.Texture | null = null;
const paneTex = () => { if (PANE) return PANE; PANE = signTex(256, 320, (x, w, h) => { const g = x.createRadialGradient(w / 2, h * 0.55, 10, w / 2, h * 0.5, h * 0.7); g.addColorStop(0, "#fff0c0"); g.addColorStop(0.6, "#ffc468"); g.addColorStop(1, "#e08a3a"); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = "rgba(120,60,30,0.35)"; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(w * (0.2 + i * 0.15), h * 0.85, 20, 30, 0, 0, 7); x.fill(); }   // soft shapes of furniture inside
  x.strokeStyle = "#3a2618"; x.lineWidth = 14; x.strokeRect(0, 0, w, h); x.lineWidth = 10; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.moveTo(0, h * 0.45); x.lineTo(w, h * 0.45); x.stroke(); }); return PANE; };
export type WinOpts = { w: number; h: number; frame?: string; shutters?: string; box?: boolean; arch?: boolean };
export const makeWindow = (o: WinOpts, seed: number, mats: THREE.MeshStandardMaterial[]) => {
  const g = new THREE.Group(); const fr = std({ color: o.frame ?? "#5a3a24", map: null }); const pm = std({ color: "#ffffff", map: paneTex(), emissive: "#ffb75e", emissiveMap: paneTex(), emissiveIntensity: 1.6, roughness: 0.4 }); mats.push(pm);
  const pane = mesh(new THREE.PlaneGeometry(o.w, o.h), pm, false); pane.position.z = 0.02; g.add(pane);
  for (const [w, h, x, y] of [[o.w + 0.16, 0.1, 0, o.h / 2 + 0.03], [o.w + 0.24, 0.1, 0, -o.h / 2 - 0.04], [0.09, o.h + 0.1, -o.w / 2 - 0.03, 0], [0.09, o.h + 0.1, o.w / 2 + 0.03, 0]] as number[][]) { const b = mesh(roundedBox(w, h, 0.12, 0.03, 3), fr); b.position.set(x, y, 0.04); g.add(b); }
  if (o.shutters) for (const sd of [-1, 1]) { const sh = mesh(roundedBox(o.w * 0.48, o.h + 0.06, 0.05, 0.02, 3), std({ color: o.shutters })); sh.position.set(sd * (o.w * 0.78 + 0.06), 0, 0.03); sh.rotation.y = sd * 0.25; g.add(sh);
    for (let k = -2; k <= 2; k++) { const sl = mesh(new THREE.BoxGeometry(o.w * 0.4, 0.025, 0.02), std({ color: new THREE.Color(o.shutters).multiplyScalar(0.75) })); sl.position.set(0, k * o.h * 0.18, 0.03); sh.add(sl); } }
  if (o.box) { const bx = mesh(roundedBox(o.w + 0.3, 0.2, 0.28, 0.04, 3), std({ color: "#6a4228", map: null })); bx.position.set(0, -o.h / 2 - 0.2, 0.16); g.add(bx);
    const cols = ["#d8405a", "#f0a0b8", "#f2c84a", "#e86a3a", "#ffffff", "#c05ad0"];
    for (let i = 0; i < 9; i++) { const f = mesh(new THREE.IcosahedronGeometry(0.06 + rnd(seed + i) * 0.04, 1), std({ color: cols[Math.floor(rnd(seed * 3 + i) * cols.length)], roughness: 0.7 })); f.position.set(-o.w / 2 - 0.05 + (o.w + 0.1) * (i / 8), -o.h / 2 - 0.06 + rnd(seed + i * 7) * 0.06, 0.18 + (rnd(i) - 0.5) * 0.1); g.add(f); }
    for (let i = 0; i < 6; i++) { const l = mesh(new THREE.IcosahedronGeometry(0.08, 0), std({ color: "#4a7a3a" })); l.position.set(-o.w / 2 + (o.w) * (i / 5), -o.h / 2 - 0.12, 0.2); l.scale.set(1.2, 0.7, 1); g.add(l); } }
  return g;
};

// ---------------- half-timbered facade texture (beams frame the windows; diagonals in empty panels)
type Rect = { x: number; y: number; w: number; h: number };
const timberTex = (W: number, H: number, wins: Rect[], plaster: string, beam: string, seed: number, gable = 0) => signTex(Math.round(W * 110), Math.round(H * 110), (x, w, h) => {
  const s = w / W; let st = seed * 9301 + 7; const r = () => { st = (st * 16807) % 2147483647; return (st - 1) / 2147483646; };
  x.fillStyle = plaster; x.fillRect(0, 0, w, h); blotch(x, r, w, h, 30, (r) => r() > 0.5 ? "rgba(160,130,90,0.16)" : "rgba(255,250,236,0.25)", 20, 90);
  const Y = (y: number) => h - y * s, bw = 0.16 * s;
  const B = (x0: number, y0: number, x1: number, y1: number) => { x.strokeStyle = beam; x.lineWidth = bw; x.lineCap = "square"; x.beginPath(); x.moveTo(x0 * s, Y(y0)); x.lineTo(x1 * s, Y(y1)); x.stroke();
    x.strokeStyle = "rgba(255,220,180,0.12)"; x.lineWidth = bw * 0.25; x.beginPath(); x.moveTo(x0 * s - bw * 0.2, Y(y0)); x.lineTo(x1 * s - bw * 0.2, Y(y1)); x.stroke(); };
  const top = gable ? H - gable : H;
  B(0, 0.08, W, 0.08); B(0, top - 0.08, W, top - 0.08); B(0.08, 0, 0.08, top); B(W - 0.08, 0, W - 0.08, top);
  const posts: number[] = [0.08]; for (const wn of wins) { posts.push(wn.x - 0.12, wn.x + wn.w + 0.12); } posts.push(W - 0.08);
  const ps = [...new Set(posts.map((p) => Math.round(p * 100) / 100))].sort((a, b) => a - b);
  for (const p of ps) B(p, 0, p, top);
  for (const wn of wins) { B(wn.x - 0.12, wn.y - 0.12, wn.x + wn.w + 0.12, wn.y - 0.12); B(wn.x - 0.12, wn.y + wn.h + 0.12, wn.x + wn.w + 0.12, wn.y + wn.h + 0.12); }
  for (let i = 0; i < ps.length - 1; i++) { const a = ps[i], b = ps[i + 1]; if (b - a < 0.5) continue; const has = wins.some((wn) => wn.x > a - 0.2 && wn.x < b); if (has) continue;
    if (b - a > 1.4) { const m = (a + b) / 2; B(m, 0, m, top); B(a, 0.1, m, top - 0.1); B(b, 0.1, m, top - 0.1); } else if (i % 2) B(a, 0.1, b, top - 0.1); else B(b, 0.1, a, top - 0.1); }
  if (gable) { const cx = W / 2; B(cx, top, cx, H - 0.1); B(0.1, top, cx, H - 0.05); B(W - 0.1, top, cx, H - 0.05); B(cx - W * 0.22, top, cx, top + gable * 0.55); B(cx + W * 0.22, top, cx, top + gable * 0.55); }
});

// ---------------- a crooked half-timbered storybook house (front faces +z local; origin = front centre on the ground)
export type HouseKind = "house" | "toy" | "bakery";
export type HouseOpts = { w: number; d: number; h1: number; h2: number; rh: number; plaster: string; beam: string; roof: "tile" | "slate"; shut: string; seed: number; kind?: HouseKind; lean?: number };
export const makeHouse = (T: Tex, o: HouseOpts, mats: THREE.MeshStandardMaterial[]) => {
  const g = new THREE.Group(); const J = 0.32;   // jetty: the upper floor overhangs the street
  const lean = o.lean ?? (rnd(o.seed) - 0.5) * 0.03;
  const plM = std({ color: "#ffffff", map: T.plaster }); plM.color.set(o.plaster);
  const beamM = std({ color: o.beam, map: T.wood });
  // ground floor body + facade
  const lowWins: Rect[] = [], upWins: Rect[] = [];
  const W = o.w, H1 = o.h1, H2 = o.h2;
  const doorX = o.kind === "toy" ? W * 0.78 : o.kind === "bakery" ? W * 0.2 : W * (rnd(o.seed + 2) > 0.5 ? 0.25 : 0.72);
  if (o.kind === "toy" || o.kind === "bakery") lowWins.push({ x: o.kind === "toy" ? 0.35 : W * 0.38, y: 0.7, w: W * 0.5, h: 1.6 });
  else lowWins.push({ x: doorX < W / 2 ? W * 0.55 : W * 0.15, y: 0.95, w: 0.95, h: 1.15 });
  lowWins.push({ x: doorX - 0.5, y: 0.0, w: 1.0, h: 2.15 });   // the door opening (framed by beams)
  const nUp = W > 5 ? 3 : 2; for (let i = 0; i < nUp; i++) upWins.push({ x: (W + 0.2) * ((i + 0.5) / nUp) - 0.45 + 0.1, y: 0.65, w: 0.9, h: 1.1 });
  const body = mesh(roundedBox(W, H1, o.d, 0.06, 4), plM); body.position.set(0, H1 / 2, -o.d / 2); g.add(body);
  const fl = mesh(new THREE.PlaneGeometry(W, H1), std({ map: timberTex(W, H1, lowWins.slice(0, 1).concat(lowWins.slice(1)), o.plaster, o.beam, o.seed) })); fl.position.set(0, H1 / 2, 0.012); g.add(fl);
  // upper floor (jettied) + gable
  const up = new THREE.Group(); up.position.set(0, H1, J); up.rotation.z = lean; g.add(up);
  const W2 = W + 0.2, d2 = o.d + J;
  const ub = mesh(roundedBox(W2, H2, d2, 0.06, 4), plM); ub.position.set(0, H2 / 2, -d2 / 2); up.add(ub);
  const sh = new THREE.Shape(); sh.moveTo(-W2 / 2, 0); sh.lineTo(W2 / 2, 0); sh.lineTo(W2 / 2, H2); sh.lineTo(0, H2 + o.rh); sh.lineTo(-W2 / 2, H2); sh.closePath();
  const fg = new THREE.ShapeGeometry(sh); { const p = fg.attributes.position as THREE.BufferAttribute, uv = fg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + W2 / 2) / W2, p.getY(i) / (H2 + o.rh)); }
  const fu = mesh(fg, std({ map: timberTex(W2, H2 + o.rh, upWins, o.plaster, o.beam, o.seed + 5, o.rh) })); fu.position.z = 0.012; up.add(fu);
  const back = mesh(new THREE.ShapeGeometry(sh), plM); back.position.z = -d2 - 0.01; back.rotation.y = Math.PI; up.add(back);
  const ledge = mesh(roundedBox(W2 + 0.1, 0.2, 0.26, 0.05, 3), beamM); ledge.position.set(0, -0.04, 0.0); up.add(ledge);
  for (let i = 0; i < 4; i++) { const br = mesh(roundedBox(0.14, 0.42, 0.14, 0.04, 3), beamM); br.position.set(-W / 2 + 0.2 + i * (W - 0.4) / 3, -0.18, -0.12); br.rotation.x = -0.6; up.add(br); }   // jetty brackets
  // roof slabs (steep), overhanging, ridge along z
  const ov = 0.35, half = W2 / 2 + ov, L = Math.hypot(half, o.rh + ov * o.rh / (W2 / 2)) + 0.05, ang = Math.atan2(o.rh, W2 / 2);
  const rM = std({ map: o.roof === "tile" ? T.roofTile : T.slate, roughness: 0.9 }); (rM.map as THREE.Texture).repeat.set(1, 1);
  for (const sd of [-1, 1]) { const geo = roundedBox(L, 0.16, d2 + 2 * ov, 0.05, 3);
    const uv = geo.attributes.uv as THREE.BufferAttribute, p = geo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getZ(i) / 1.6, p.getX(i) / 1.4);
    const sl = mesh(geo, rM); sl.position.set(sd * (W2 / 4 + ov / 2) * 0.98, H2 + o.rh / 2 - ov * 0.5 * Math.tan(ang) + 0.1, -d2 / 2); sl.rotation.z = -sd * ang; up.add(sl); }
  const ridge = mesh(new THREE.CylinderGeometry(0.1, 0.1, d2 + 2 * ov, 12), rM); ridge.rotation.x = Math.PI / 2; ridge.position.set(0, H2 + o.rh + 0.08, -d2 / 2); up.add(ridge);
  // chimney on one slope
  { const cx = (rnd(o.seed + 4) > 0.5 ? 1 : -1) * W2 * 0.22, ch = mesh(roundedBox(0.55, 1.6, 0.55, 0.05, 3), std({ map: T.brick })); ch.position.set(cx, H2 + o.rh * (1 - Math.abs(cx) / (W2 / 2)) + 0.35, -d2 * 0.6); up.add(ch);
    const cap = mesh(roundedBox(0.7, 0.12, 0.7, 0.04, 3), std({ color: "#5a5048" })); cap.position.set(cx, ch.position.y + 0.82, -d2 * 0.6); up.add(cap);
    const pot = mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.3, 12), std({ color: "#a85a3a" })); pot.position.set(cx, ch.position.y + 1.0, -d2 * 0.6); up.add(pot); }
  // windows
  for (const wn of upWins) { const w = makeWindow({ w: wn.w, h: wn.h, shutters: o.shut, box: true }, o.seed + wn.x * 10, mats); w.position.set(wn.x + wn.w / 2 - W2 / 2, wn.y + wn.h / 2, 0.02); up.add(w); }
  { const gw = makeWindow({ w: 0.55, h: 0.6 }, o.seed + 3, mats); gw.position.set(0, H2 + o.rh * 0.35, 0.02); up.add(gw); }
  const lw = lowWins[0];
  if (o.kind !== "toy" && o.kind !== "bakery") { const w = makeWindow({ w: lw.w, h: lw.h, shutters: o.shut, box: true }, o.seed + 9, mats); w.position.set(lw.x + lw.w / 2 - W / 2, lw.y + lw.h / 2, 0.02); g.add(w); }
  // front door: rounded planked door, iron studs, step, and a little lamp over it
  const hinge = new THREE.Group(); hinge.position.set(doorX - W / 2 - 0.475, 0, 0.03); g.add(hinge);
  { const dw = 0.95, dh = 2.05, door = mesh(roundedBox(dw, dh, 0.1, 0.04, 3), std({ map: T.planks, color: o.kind === "toy" ? "#3e6a4a" : ["#7a3a2a", "#3a5a6a", "#6a5030"][o.seed % 3] }));
    door.position.set(0.475, dh / 2 + 0.06, 0); hinge.add(door);
    const inside = mesh(new THREE.PlaneGeometry(dw - 0.02, dh), std({ color: "#ffd090", emissive: "#ffb060", emissiveIntensity: 1.2 }), false); inside.position.set(doorX - W / 2, dh / 2 + 0.06, 0.02); g.add(inside); const kn = mesh(new THREE.SphereGeometry(0.04, 10, 8), std({ color: "#c89a40", metalness: 0.4, roughness: 0.45 })); kn.position.set(0.8, 1.05, 0.07); hinge.add(kn);
    const step = mesh(roundedBox(1.3, 0.12, 0.5, 0.04, 3), std({ map: T.wellStone, color: "#b0a898" })); step.position.set(doorX - W / 2, 0.06, 0.22); g.add(step);
    const dl = glow("#ffb868", 0.7, 0.9); dl.position.set(doorX - W / 2 + 0.7 * (doorX > W / 2 ? -1 : 1), 2.45, 0.25); g.add(dl);
    const dlb = mesh(roundedBox(0.16, 0.24, 0.16, 0.04, 2), std({ color: "#ffd890", emissive: "#ffb050", emissiveIntensity: 2.2 })); dlb.position.copy(dl.position); g.add(dlb); }
  g.userData = { doorX: doorX - W / 2, lowWin: lw, W, H1, hinge };
  return g;
};

// ---------------- iron street lamp with a warm glowing lantern (+ light + pool on the cobbles)
export const makeLamp = (lights: THREE.PointLight[], withLight = true) => {
  const g = new THREE.Group(); const iron = std({ color: "#25221f", roughness: 0.55, metalness: 0.2 });
  const post = mesh(lathe([[0.0, 0], [0.16, 0], [0.16, 0.12], [0.1, 0.2], [0.07, 0.4], [0.055, 0.5], [0.05, 2.9], [0.075, 3.0], [0.06, 3.1], [0, 3.1]], 16), iron); g.add(post);
  const lan = new THREE.Group(); lan.position.y = 3.1; g.add(lan);
  const glass = mesh(lathe([[0.0, 0], [0.14, 0.02], [0.2, 0.42], [0.0, 0.42]], 4), std({ color: "#ffe2a8", emissive: "#ffb658", emissiveIntensity: 2.6, roughness: 0.4 }), false); glass.rotation.y = Math.PI / 4; lan.add(glass);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; const bar = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.44, 6), iron); bar.position.set(Math.cos(a) * 0.17, 0.22, Math.sin(a) * 0.17); bar.rotation.z = Math.cos(a) * 0.14; bar.rotation.x = -Math.sin(a) * 0.14; lan.add(bar); }
  const cap = mesh(lathe([[0.27, 0], [0.24, 0.05], [0.0, 0.26]], 4), iron); cap.rotation.y = Math.PI / 4; cap.position.y = 0.42; lan.add(cap);
  const fin = mesh(new THREE.SphereGeometry(0.045, 10, 8), iron); fin.position.y = 0.7; lan.add(fin);
  const gl = glow("#ffbe6a", 2.6, 0.85); gl.position.y = 0.22; lan.add(gl);
  if (withLight) { const L = new THREE.PointLight("#ffb25e", 9, 11, 1.6); L.position.set(0, 3.32, 0); g.add(L); lights.push(L); }
  const pl = pool(3.2, "#ffaa55", 0.5); g.add(pl);
  return g;
};

// ---------------- string of warm bulbs (catenary)
export const makeBulbs = (a: THREE.Vector3, b: THREE.Vector3, sag: number, n: number) => {
  const g = new THREE.Group(); const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 30; i++) { const k = i / 30; const p = a.clone().lerp(b, k); p.y -= sag * 4 * k * (1 - k); pts.push(p); }
  const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.012, 5), std({ color: "#1e1a16" })); g.add(wire);
  const bm = std({ color: "#ffe8b0", emissive: "#ffc060", emissiveIntensity: 2.4 });
  for (let i = 1; i < n; i++) { const k = i / n; const p = a.clone().lerp(b, k); p.y -= sag * 4 * k * (1 - k) + 0.08; const bl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), bm); bl.position.copy(p); g.add(bl);
    const gl = glow("#ffc070", 0.55, 0.7); gl.position.copy(p); g.add(gl); }
  return g;
};

// ---------------- a lumpy rounded tree (layered leaf clusters, tapered trunk)
export const makeTree = (seed: number, s = 1) => {
  const g = new THREE.Group(); const bark = std({ color: "#5a3e2a" });
  const tr = mesh(new THREE.CylinderGeometry(0.14 * s, 0.24 * s, 2.4 * s, 10), bark); tr.position.y = 1.2 * s; g.add(tr);
  const cols = ["#3e5e30", "#4a6a36", "#36522a", "#557a3c"];
  for (let i = 0; i < 9; i++) { const a = rnd(seed + i) * Math.PI * 2, r = (0.4 + rnd(seed + i * 3) * 0.6) * s; const b = mesh(new THREE.IcosahedronGeometry((0.7 + rnd(seed + i * 5) * 0.4) * s, 2), std({ color: cols[i % 4], flatShading: false }));
    b.position.set(Math.cos(a) * r, (2.6 + rnd(seed + i * 7) * 1.1) * s, Math.sin(a) * r); b.scale.set(1, 0.85, 1); g.add(b); }
  return g;
};

// ---------------- THE WELL: mossy stone ring, wooden peaked roof, crank + rope + bucket, the dry shaft, coins below
export const makeWell = (T: Tex, mats: THREE.MeshStandardMaterial[]) => {
  const g = new THREE.Group();
  const stoneM = std({ map: T.wellStone, color: "#ffffff" }); (stoneM.map as THREE.Texture).repeat.set(1, 1);
  // outer stone wall: lathe with the block texture wrapped around (4 repeats)
  const outer = mesh(new THREE.CylinderGeometry(WELL_R, WELL_R + 0.04, RIM_Y, 48, 1, true), stoneM);
  { const uv = outer.geometry.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 1); }
  outer.position.y = RIM_Y / 2; g.add(outer);
  // bulging individual stones around the outside so the ring reads as stacked blocks (solid, rounded)
  const blockM = std({ map: T.wellStone, color: "#d8d2c6" });
  for (let row = 0; row < 3; row++) for (let i = 0; i < 13; i++) { const a = (i + (row % 2) * 0.5) / 13 * Math.PI * 2 + row * 0.1; const b = mesh(roundedBox(0.44, 0.25, 0.16, 0.07, 3), blockM);
    b.position.set(Math.cos(a) * (WELL_R + 0.02), 0.15 + row * 0.27, Math.sin(a) * (WELL_R + 0.02)); b.rotation.y = -a + Math.PI / 2; b.scale.set(0.95 + rnd(row * 13 + i) * 0.15, 1, 1); g.add(b); }
  // a low stone step all round the well (kids stand on it to lean over the rim)
  const stepM = std({ map: T.cobble, color: "#c8c0b4" }); const step = mesh(new THREE.CylinderGeometry(1.42, 1.46, 0.2, 48, 1, true), stepM); step.position.y = 0.1; g.add(step);
  const stepTop = mesh(new THREE.RingGeometry(WELL_R - 0.02, 1.42, 48, 1), stepM); stepTop.rotation.x = -Math.PI / 2; stepTop.position.y = 0.2; g.add(stepTop);
  { const uv = step.geometry.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * 0.25); }
  // capstones on the rim
  const capM = std({ map: T.wellStone, color: "#c9c2b4" });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const c = mesh(roundedBox(0.58, 0.14, 0.42, 0.06, 3), capM); c.position.set(Math.cos(a) * (WELL_IN + WELL_R) / 2, RIM_Y + 0.05, Math.sin(a) * (WELL_IN + WELL_R) / 2); c.rotation.y = -a + Math.PI / 2; c.rotation.z = (rnd(i) - 0.5) * 0.05; g.add(c); }
  // moss clumps
  for (let i = 0; i < 16; i++) { const a = rnd(i * 5) * Math.PI * 2; const m = mesh(new THREE.IcosahedronGeometry(0.045 + rnd(i) * 0.035, 1), std({ color: i % 2 ? "#4a6430" : "#56703a" })); m.position.set(Math.cos(a) * (WELL_R + 0.05), 0.05 + rnd(i * 3) * 0.8, Math.sin(a) * (WELL_R + 0.05)); m.scale.set(1.4, 0.6, 1); g.add(m); }
  // coins left on the rim
  const goldM = std({ color: "#e8b440", metalness: 0.5, roughness: 0.35, emissive: "#6a4410", emissiveIntensity: 0.4 });
  for (let i = 0; i < 7; i++) { const a = rnd(i * 11 + 3) * Math.PI * 2; const c = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.01, 18), goldM, false); c.position.set(Math.cos(a) * 0.82, RIM_Y + 0.125, Math.sin(a) * 0.82); c.rotation.set((rnd(i) - 0.5) * 0.2, 0, (rnd(i + 1) - 0.5) * 0.2); g.add(c);
    const gl = glow("#ffe2a0", 0.12, 0.8); gl.position.copy(c.position).add(V(0, 0.02, 0)); g.add(gl); }
  // the dry shaft: stone-block inner wall down to the floor; the lower ring leaves a GAP toward the tunnel
  const shM = std({ map: T.shaft, color: "#ffffff", side: THREE.BackSide }); (shM.map as THREE.Texture).repeat.set(3, 5);
  const upper = mesh(new THREE.CylinderGeometry(WELL_IN, WELL_IN, RIM_Y - (BOT + 1.2), 40, 1, true), shM, false); upper.position.y = (RIM_Y + BOT + 1.2) / 2; g.add(upper);
  const gapHalf = 0.62;   // radians either side of the gap direction
  const lowM = shM.clone(); (lowM as THREE.MeshStandardMaterial).map = T.shaft.clone(); (lowM.map as THREE.Texture).repeat.set(3, 1.1); (lowM.map as THREE.Texture).needsUpdate = true;
  const low = mesh(new THREE.CylinderGeometry(WELL_IN, WELL_IN, 1.2, 40, 1, true, 0, Math.PI * 2 - 2 * gapHalf), lowM, false);
  // three.js cylinder theta starts at +z and goes toward +x; rotate so the opening is centred on -z
  low.rotation.y = gapHalf + Math.PI; low.position.y = BOT + 0.6; g.add(low);
  // the floor: dry cracked dirt, stones, leaves, hundreds of coins, brown paper scraps
  const floor = mesh(new THREE.CircleGeometry(WELL_IN + 0.02, 40), std({ map: T.dirt })); floor.rotation.x = -Math.PI / 2; floor.position.y = BOT; g.add(floor);
  const coinsG = new THREE.CylinderGeometry(0.03, 0.03, 0.007, 14); const coinM = std({ color: "#e0aa3c", metalness: 0.45, roughness: 0.38, emissive: "#704810", emissiveIntensity: 0.5 }); const coinM2 = std({ color: "#b8b4a8", metalness: 0.45, roughness: 0.4 });
  for (let i = 0; i < 340; i++) { const a = rnd(i * 3 + 1) * Math.PI * 2, r = Math.sqrt(rnd(i * 7 + 2)) * (WELL_IN - 0.06); const pile = Math.max(0, 0.14 - r * 0.2) * rnd(i * 13);
    const c = new THREE.Mesh(coinsG, i % 5 ? coinM : coinM2); c.position.set(Math.cos(a) * r, BOT + 0.006 + pile + (i % 4) * 0.004, Math.sin(a) * r); c.rotation.set((rnd(i) - 0.5) * 0.9, rnd(i + 5) * 6, (rnd(i + 2) - 0.5) * 0.9); g.add(c); }
  const leafCols = ["#9a6a2a", "#b0782e", "#7a5228", "#c08a3a"]; const leafG = new THREE.CircleGeometry(0.045, 6); leafG.scale(1, 0.5, 1);
  for (let i = 0; i < 70; i++) { const a = rnd(i * 5 + 9) * Math.PI * 2, r = Math.sqrt(rnd(i * 3 + 4)) * (WELL_IN - 0.05); const l = new THREE.Mesh(leafG, std({ color: leafCols[i % 4], side: THREE.DoubleSide }));
    l.position.set(Math.cos(a) * r, BOT + 0.02 + rnd(i) * 0.03, Math.sin(a) * r); l.rotation.set(-Math.PI / 2 + (rnd(i + 1) - 0.5) * 0.6, 0, rnd(i + 3) * 6); g.add(l); }
  // a few leaves caught on ledges up the shaft
  for (let i = 0; i < 18; i++) { const a = rnd(i * 17) * Math.PI * 2; const l = new THREE.Mesh(leafG, std({ color: leafCols[i % 4], side: THREE.DoubleSide })); l.position.set(Math.cos(a) * (WELL_IN - 0.03), BOT + 0.5 + rnd(i * 3) * 6.2, Math.sin(a) * (WELL_IN - 0.03)); l.rotation.set(rnd(i) * 2, rnd(i + 1) * 6, 0); g.add(l); }
  // brown paper scraps + a bit of string (the clue)
  for (let i = 0; i < 4; i++) { const pg = new THREE.PlaneGeometry(0.16, 0.11, 4, 3); const p = pg.attributes.position as THREE.BufferAttribute; for (let k = 0; k < p.count; k++) p.setZ(k, (rnd(i * 50 + k) - 0.5) * 0.03); pg.computeVertexNormals();
    const s = mesh(pg, std({ map: T.paper, side: THREE.DoubleSide }), false); const a = Math.PI + (i - 1.5) * 0.4; s.position.set(Math.cos(a) * 0.38 * (0.6 + i * 0.15), BOT + 0.03, Math.sin(a) * 0.38); s.rotation.set(-Math.PI / 2 + 0.2, 0, i); g.add(s); }
  // cobwebs spanning between the stones (soft, see-through)
  const webT = signTex(256, 256, (x, w, h) => { x.strokeStyle = "rgba(240,236,228,0.55)"; x.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 0.5; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * w, Math.sin(a) * h); x.stroke(); }
    for (let r = 30; r < w; r += 28) { x.beginPath(); for (let i = 0; i <= 9; i++) { const a = (i / 9) * Math.PI * 0.5, rr = r * (0.92 + 0.08 * Math.sin(i * 2)); i ? x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : x.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.stroke(); } });
  for (let i = 0; i < 6; i++) { const a = rnd(i * 23 + 1) * Math.PI * 2, y = BOT + 0.9 + i * 1.0 + rnd(i) * 0.4; const wb = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), new THREE.MeshBasicMaterial({ map: webT, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.35 }));
    wb.position.set(Math.cos(a) * (WELL_IN - 0.08), y, Math.sin(a) * (WELL_IN - 0.08)); wb.lookAt(0, y - 0.2, 0); g.add(wb); }
  // roof: two posts, a peaked shingled roof (ridge along x), the crank axle with rope + bucket
  const woodM = std({ map: T.wood, color: "#b08a64" });
  for (const sd of [-1, 1]) { const p = mesh(roundedBox(0.16, 2.0, 0.16, 0.04, 3), woodM); p.position.set(sd * (WELL_R - 0.05), RIM_Y + 1.0, 0); g.add(p); }
  const roofM = std({ map: T.roofTile, color: "#c08a70" });
  // a real little peaked roof: shingled slabs (rows of rounded wooden shingles), triangular gable boards, ridge cap
  const shT = signTex(512, 512, (x, w, h) => { x.fillStyle = "#4a2e1c"; x.fillRect(0, 0, w, h); const rows = 8, cols = 7;
    for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) { const cx = i * w / cols + (j % 2) * w / cols / 2, cy = j * h / rows; const c = ["#8a5a36", "#9a6640", "#7a4e30", "#a87048", "#6e4630"][(i * 7 + j * 3 + 10) % 5];
      x.fillStyle = c; x.beginPath(); x.moveTo(cx + 3, cy); x.lineTo(cx + w / cols - 3, cy); x.lineTo(cx + w / cols - 3, cy + h / rows * 0.8); x.quadraticCurveTo(cx + w / cols / 2, cy + h / rows * 1.12, cx + 3, cy + h / rows * 0.8); x.closePath(); x.fill();
      x.strokeStyle = "rgba(40,24,14,0.5)"; x.lineWidth = 2; x.stroke(); x.fillStyle = "rgba(255,220,170,0.18)"; x.fillRect(cx + 6, cy + 3, w / cols - 12, 4); } });
  shT.wrapS = shT.wrapT = THREE.RepeatWrapping;
  const shgM = std({ map: shT, roughness: 0.9 }), edgeM = std({ map: T.wood, color: "#6a4228" });
  const RH = 0.62, RW = 2.55, half = 0.98;   // roof rise, length along x, half-depth to the eave
  const ang = Math.atan2(RH, half), sl = Math.hypot(RH, half) + 0.12;
  for (const sd of [-1, 1]) { const geo = roundedBox(RW, 0.1, sl, 0.035, 3); const uv = geo.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.9, uv.getY(i) * 1.6);
    const s2 = mesh(geo, shgM); s2.position.set(0, RIM_Y + 2.0 + RH / 2, sd * half / 2); s2.rotation.x = sd * ang; g.add(s2); }
  for (const sx of [-1, 1]) { const tri = new THREE.Shape(); tri.moveTo(-half - 0.02, 0); tri.lineTo(half + 0.02, 0); tri.lineTo(0, RH); tri.closePath();
    const gb = mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 }), edgeM); gb.rotation.y = Math.PI / 2; gb.position.set(sx * (RW / 2 - 0.12) - 0.025, RIM_Y + 1.98, 0); g.add(gb); }
  const rb = mesh(new THREE.CylinderGeometry(0.06, 0.06, RW + 0.1, 12), edgeM); rb.rotation.z = Math.PI / 2; rb.position.set(0, RIM_Y + 2.02 + RH, 0); g.add(rb);
  for (const sd of [-1, 1]) { const tr = mesh(roundedBox(0.1, 0.1, 1.5, 0.03, 3), woodM); tr.position.set(sd * (WELL_R - 0.05), RIM_Y + 1.98, 0); g.add(tr); }
  const AXLE_Y = RIM_Y + 1.45;
  const axle = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2 * WELL_R + 0.2, 14), woodM); axle.rotation.z = Math.PI / 2; axle.position.y = AXLE_Y; g.add(axle);
  const drum = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.55, 18), std({ color: "#c8aa78", map: T.wood })); drum.rotation.z = Math.PI / 2; drum.position.y = AXLE_Y; g.add(drum);
  for (let i = 0; i < 6; i++) { const ring = mesh(new THREE.TorusGeometry(0.12, 0.018, 6, 20), std({ color: "#d8c090" })); ring.rotation.y = Math.PI / 2; ring.position.set(-0.24 + i * 0.095, AXLE_Y, 0); g.add(ring); }
  const crank = new THREE.Group(); crank.position.set(WELL_R + 0.12, AXLE_Y, 0); g.add(crank);
  const arm = mesh(roundedBox(0.05, 0.36, 0.06, 0.02, 2), std({ color: "#2a2622" })); arm.position.y = -0.16; crank.add(arm);
  const hd = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 10), woodM); hd.rotation.z = Math.PI / 2; hd.position.set(0.1, -0.32, 0); crank.add(hd);
  const ropeM = std({ color: "#c8a46a", roughness: 1 });
  const rope = mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), ropeM); g.add(rope);
  const bucket = new THREE.Group(); g.add(bucket);
  { const b = mesh(lathe([[0, 0], [0.15, 0], [0.19, 0.3], [0.17, 0.3], [0.13, 0.02], [0, 0.02]], 20), std({ map: T.planks, color: "#b88a5a", side: THREE.DoubleSide })); bucket.add(b);
    for (const y of [0.06, 0.24]) { const band = mesh(new THREE.TorusGeometry(0.16 + y * 0.12, 0.012, 6, 24), std({ color: "#3a3430", metalness: 0.3 })); band.rotation.x = Math.PI / 2; band.position.y = y; bucket.add(band); }
    const hdl = mesh(new THREE.TorusGeometry(0.19, 0.01, 6, 24, Math.PI), std({ color: "#3a3430" })); hdl.position.y = 0.3; bucket.add(hdl); }
  // the warm light leaking from the gap at the bottom
  const gapGlow = glow("#ffb050", 1.6, 1); gapGlow.position.set(0, BOT + 0.45, -WELL_IN - 0.15); g.add(gapGlow);
  const gapL = new THREE.PointLight("#ffaa50", 3.5, 4.5, 1.5); gapL.position.set(0, BOT + 0.5, -WELL_IN - 0.4); g.add(gapL);
  // a warm haze glow deep in the shaft (what the boy sees from the top)
  const deep = glow("#ffa040", 1.4, 0.65); deep.position.set(0, BOT + 0.3, -0.3); g.add(deep);
  // the magical warm glow rising out of the well (lights the rim, the roof and the boy's face from below)
  const upL = new THREE.PointLight("#ffaa50", 5, 5, 1.4); upL.position.set(0, -0.6, 0); g.add(upL);
  const wellLamp = new THREE.PointLight("#ffb25e", 6, 7, 1.5); wellLamp.position.set(2.2, 3.0, 2.2); g.add(wellLamp);
  const spill = glow("#ffb050", 1.6, 0.5); spill.position.set(0, RIM_Y + 0.05, 0); g.add(spill);
  void mats;
  return { g, rope, bucket, crank, AXLE_Y, gapGlow, gapL, deep, upL, wellLamp, spill, coinM: goldM };
};

// ---------------- the crawl tunnel (brick vault) from the well floor to the round door of the room
export const makeTunnel = (T: Tex) => {
  const g = new THREE.Group(); const L = TUN.z0 - TUN.z1;
  const bm = std({ map: T.brick, side: THREE.BackSide }); (bm.map as THREE.Texture).repeat.set(2, 3);
  const vault = mesh(new THREE.CylinderGeometry(TUN.w / 2, TUN.w / 2, L, 24, 1, true, Math.PI / 2, Math.PI), bm, false);   // the arched top
  vault.rotation.x = Math.PI / 2; vault.position.set(0, BOT + TUN.h - TUN.w / 2, (TUN.z0 + TUN.z1) / 2); g.add(vault);
  const wm = std({ map: T.brick.clone(), side: THREE.DoubleSide }); (wm.map as THREE.Texture).repeat.set(3, 0.6); (wm.map as THREE.Texture).needsUpdate = true;
  for (const sd of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(L, TUN.h - TUN.w / 2), wm, false); w.rotation.y = sd * Math.PI / 2; w.position.set(sd * TUN.w / 2, BOT + (TUN.h - TUN.w / 2) / 2, (TUN.z0 + TUN.z1) / 2); g.add(w); }
  const fm = std({ map: T.dirt.clone() }); (fm.map as THREE.Texture).repeat.set(1, 5); (fm.map as THREE.Texture).needsUpdate = true;
  const fl = mesh(new THREE.PlaneGeometry(TUN.w, L), fm, false); fl.rotation.x = -Math.PI / 2; fl.position.set(0, BOT + 0.005, (TUN.z0 + TUN.z1) / 2); g.add(fl);
  // dark packed earth all round the tunnel (inside faces only), so no gap ever shows empty space
  { const L2 = Math.abs(TUN.z1 - TUN.z0) + 0.3; const em = new THREE.MeshStandardMaterial({ map: T.dirt, color: "#5a4636", side: THREE.BackSide }), none = new THREE.MeshBasicMaterial({ visible: false });
    const earth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, L2), [em, em, em, em, none, none]);   // open at both ends (well gap + room door)
    earth.position.set(0, BOT + 1.0, (TUN.z0 + TUN.z1) / 2 - 0.12); g.add(earth); }
  // the warm glow pouring down the tunnel from the room door
  const tg = glow("#ffb050", 1.2, 0.55); tg.position.set(0, BOT + 0.6, TUN.z1 + 0.2); g.add(tg);
  const tl = new THREE.PointLight("#ffb050", 2.5, 7, 1.5); tl.position.set(0, BOT + 0.7, TUN.z1 + 1.3); g.add(tl);
  return { g, tg, tl };
};
