// The Great Diamond Hoax - hero props: rough gems that glow + sparkle warmly (never blown-out white), the leather
// drawstring sack, the brass lantern, gold coins. LOOK = Lighthouse / Wishing Well: rounded, painted, warm glow.
import * as THREE from "three";
import { V, rnd, glow, signTex } from "./paint";

export type GemKind = "diamond" | "ruby" | "emerald" | "sapphire";
// body colour, emissive (inner glow), glow-sprite colour. Diamonds = clear warm white with honey-gold glints.
const GEM: Record<GemKind, { col: string; em: string; ek: number; gl: string }> = {
  diamond: { col: "#dff0ff", em: "#8ab8f0", ek: 0.4, gl: "#d8ecff" },
  ruby: { col: "#a8001c", em: "#ff1830", ek: 0.95, gl: "#ff5a48" },
  emerald: { col: "#1f9a5a", em: "#30d080", ek: 0.55, gl: "#a8e890" },
  sapphire: { col: "#2848b8", em: "#4a78ff", ek: 0.55, gl: "#a8b8ff" },
};
const MATS = new Map<string, THREE.MeshStandardMaterial>();
const gemMat = (k: GemKind) => { let m = MATS.get(k); if (m) return m; const g = GEM[k];
  m = new THREE.MeshPhysicalMaterial({ color: g.col, emissive: g.em, emissiveIntensity: g.ek, roughness: 0.04, metalness: k === "diamond" ? 0.35 : 0.1, clearcoat: 1, clearcoatRoughness: 0.02, flatShading: true, transparent: k === "diamond", opacity: k === "diamond" ? 0.9 : 1, iridescence: k === "diamond" ? 0.6 : 0 });
  MATS.set(k, m); return m; };
/** a rough, chunky, faceted uncut stone: a jittered low-poly crystal (flat facets catch the light) */
const GEOS = new Map<number, THREE.BufferGeometry>();
const gemGeo = (seed: number) => { const key = seed % 7; let g = GEOS.get(key); if (g) return g;
  g = new THREE.OctahedronGeometry(0.5, 1); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 0.82 + 0.3 * rnd(key * 31 + Math.round((x + 2) * 7) * 13 + Math.round((y + 2) * 7) * 5 + Math.round((z + 2) * 7));
    p.setXYZ(i, x * k * (1 + 0.15 * (key % 3)), y * k * 0.85, z * k); }
  g.computeVertexNormals(); GEOS.set(key, g); return g; };

let STAR: THREE.Texture | null = null;
/** a soft 4-point twinkle (warm, small; bloom adds the halo) */
export const starTex = () => { if (STAR) return STAR; STAR = signTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,250,235,1)"); g.addColorStop(0.12, "rgba(255,226,160,0.55)"); g.addColorStop(0.4, "rgba(255,200,120,0.08)"); g.addColorStop(1, "rgba(255,190,110,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  x.fillStyle = "rgba(255,244,214,0.85)"; x.beginPath(); x.moveTo(64, 2); x.lineTo(67, 61); x.lineTo(126, 64); x.lineTo(67, 67); x.lineTo(64, 126); x.lineTo(61, 67); x.lineTo(2, 64); x.lineTo(61, 61); x.closePath(); x.fill(); }); return STAR; };
export const glint = (col = "#fff0c8") => new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));

export type Gem = { g: THREE.Group; stone: THREE.Mesh; halo: THREE.Sprite; tw: THREE.Sprite | null; kind: GemKind; seed: number; size: number };
/** one gem: the stone + a soft warm halo + (some) a twinkling glint. size = stone diameter in metres */
export const makeGem = (kind: GemKind, size: number, seed: number, twinkle = true): Gem => {
  const g = new THREE.Group(); const stone = new THREE.Mesh(gemGeo(seed), gemMat(kind)); stone.scale.setScalar(size); stone.rotation.set(rnd(seed) * 6, rnd(seed + 1) * 6, rnd(seed + 2) * 6); stone.castShadow = true; g.add(stone);
  const halo = glow(GEM[kind].gl, size * 3.2, kind === "diamond" ? 0.35 : 0.45); g.add(halo);
  let tw: THREE.Sprite | null = null; if (twinkle) { tw = glint(kind === "ruby" ? "#ffd0b0" : "#fff0c8"); tw.scale.setScalar(size * 2.6); tw.position.set(size * 0.2, size * 0.25, size * 0.2); g.add(tw); }
  if (kind === "diamond") for (let i = 0; i < 2; i++) { const f2 = glint("#e8f6ff"); f2.scale.setScalar(size * 0.9); f2.position.set((rnd(seed + i * 7) - 0.5) * size * 0.6, (rnd(seed + i * 9) - 0.2) * size * 0.5, size * 0.3); g.add(f2); }
  return { g, stone, halo, tw, kind, seed, size };
};
/** per-frame twinkle: each glint swells and fades on its own slow beat (a gentle sparkle, no strobe) */
export const twinkle = (gems: Gem[], t: number, k = 1) => { for (const m of gems) { if (!m.tw) continue; const ph = rnd(m.seed * 3) * 6.28, sp = 1.6 + rnd(m.seed * 5) * 1.8;
  const s = Math.pow(Math.max(0, Math.sin(t * sp + ph)), 3); m.tw.scale.setScalar(m.size * (1.2 + 3.2 * s) * k); m.tw.material.opacity = 0.35 + 0.65 * s; m.tw.material.rotation = 0.3 * Math.sin(t * 0.7 + ph); } };
export const KINDS: GemKind[] = ["diamond", "diamond", "ruby", "diamond", "ruby", "emerald", "diamond", "sapphire", "ruby", "diamond"];

/** the leather drawstring sack: a round soft pouch, a gathered neck with a darker drawstring + tails, and a flared frilly
 *  mouth (open = mouth wide, dark inside, for pouring). Height ~0.36 m at scale 1. */
export const makeSack = (open = false, col = "#dcaa6c") => {
  const g = new THREE.Group(); const lt = leatherTex();
  const pts: [number, number][] = [[0, -0.19], [0.08, -0.185], [0.145, -0.13], [0.17, -0.04], [0.16, 0.05], [0.115, 0.12], [0.07, 0.16], [0.062, 0.18], [open ? 0.12 : 0.09, 0.24], [open ? 0.15 : 0.11, 0.28]];
  const geo = new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 28); const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const an = Math.atan2(z, x); const k = y > 0.17 ? 1 + 0.18 * Math.sin(an * 9) : 1 + 0.05 * Math.sin(an * 3 + y * 9); p.setXYZ(i, x * k, y + (y > 0.17 ? 0.012 * Math.sin(an * 9) : 0), z * k); }
  geo.computeVertexNormals();
  const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, map: lt, side: THREE.DoubleSide, emissive: col, emissiveIntensity: 0.12, emissiveMap: lt })); body.castShadow = true; g.add(body);
  const cordM = new THREE.MeshStandardMaterial({ color: "#4a2a14", roughness: 0.6 });
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.011, 8, 24), cordM); cord.rotation.x = Math.PI / 2; cord.position.y = 0.175; cord.scale.setScalar(1.15); g.add(cord);
  for (const s of [-1, 1]) { const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 6), cordM); tail.position.set(s * 0.035, 0.1, 0.06); tail.rotation.z = s * 0.35; tail.rotation.x = 0.3; g.add(tail);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), cordM); knot.position.set(s * 0.055, 0.04, 0.08); g.add(knot); }
  if (open) { const inner = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), new THREE.MeshStandardMaterial({ color: "#2a1a10" })); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.262; inner.scale.setScalar(1.25); g.add(inner); }
  return g;
};
/** the sack mouth (local) for pouring */
export const SACK_MOUTH = new THREE.Vector3(0, 0.27, 0);
let LEATHER: THREE.Texture | null = null;
const leatherTex = () => { if (LEATHER) return LEATHER; LEATHER = signTex(256, 256, (x) => { x.fillStyle = "#c09070"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) { x.fillStyle = rnd(i * 4) > 0.5 ? "rgba(90,60,40,0.18)" : "rgba(255,230,200,0.12)"; x.beginPath(); x.arc(rnd(i * 4 + 1) * 256, rnd(i * 4 + 2) * 256, 2 + rnd(i * 4 + 3) * 8, 0, 7); x.fill(); }
  x.strokeStyle = "rgba(60,36,20,0.55)"; x.lineWidth = 3; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(128, 0); x.lineTo(128, 256); x.stroke(); }); LEATHER.wrapS = LEATHER.wrapT = THREE.RepeatWrapping; return LEATHER; };

/** a brass + glass storm LANTERN (night): wire cage, glass globe, warm flame glow, bail handle. returns {g, flame, light} */
export const makeLantern = () => {
  const g = new THREE.Group(); const brass = new THREE.MeshStandardMaterial({ color: "#b8862e", metalness: 0.5, roughness: 0.4, emissive: "#3a2008", emissiveIntensity: 0.4 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.06, 20), brass); base.position.y = 0.03; g.add(base);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), new THREE.MeshStandardMaterial({ color: "#fff2d0", emissive: "#ffb050", emissiveIntensity: 1.7, transparent: true, opacity: 0.85, roughness: 0.1 })); glass.scale.set(1, 1.35, 1); glass.position.y = 0.17; g.add(glass);
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.24, 4), brass); const a = i * Math.PI / 2 + 0.4; w.position.set(Math.cos(a) * 0.088, 0.17, Math.sin(a) * 0.088); g.add(w); }
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.07, 20), brass); top.position.y = 0.31; g.add(top);
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.006, 6, 20, Math.PI), brass); bail.position.y = 0.33; g.add(bail);
  const flame = glow("#ffb050", 0.55, 0.9); flame.position.y = 0.17; g.add(flame);
  const light = new THREE.PointLight("#ffb060", 6, 7, 1.6); light.position.y = 0.25; light.castShadow = true; light.shadow.mapSize.set(1024, 1024); light.shadow.bias = -0.002; g.add(light);
  return { g, flame, light };
};

/** a gold coin (milled edge, star face) */
let COINF: THREE.Texture | null = null;
export const coinMats = () => { if (!COINF) COINF = signTex(256, 256, (x) => { const g = x.createRadialGradient(100, 90, 10, 128, 128, 128); g.addColorStop(0, "#ffe9a0"); g.addColorStop(0.6, "#e8b440"); g.addColorStop(1, "#b07a1c"); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = "#8a5a10"; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 112, 0, 7); x.stroke(); x.fillStyle = "#b8821e"; x.font = "bold 120px serif"; x.textAlign = "center"; x.fillText("$", 128, 170); });
  const face = new THREE.MeshStandardMaterial({ map: COINF, metalness: 0.45, roughness: 0.3, emissive: "#8a5a10", emissiveIntensity: 0.5, emissiveMap: COINF });
  const edge = new THREE.MeshStandardMaterial({ color: "#d8a440", metalness: 0.45, roughness: 0.35, emissive: "#6a4410", emissiveIntensity: 0.5 }); return [edge, face, face]; };
export const coinStack = (n: number, seed: number) => { const g = new THREE.Group(); const m = coinMats();
  for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.008, 24), m); c.position.set((rnd(seed + i) - 0.5) * 0.006, 0.004 + i * 0.0085, (rnd(seed + i + 9) - 0.5) * 0.006); c.castShadow = true; g.add(c); } return g; };
export { V };
