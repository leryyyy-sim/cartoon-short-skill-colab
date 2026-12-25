// VERNAL BANK - the whole film as pure functions of t (seconds). Voice sentences (from the recording's pauses):
// 0.00-2.85 parcels about to crush him | 3.34-5.86 each over 20 kg | 6.06-8.11 almost 1500 | 8.42-11.28 two trains, then a wagon
// 11.60-13.64 by the post's own rules | 13.98-17.78 one dealer noticed: half the price | 18.07-23.36 the FRONT of a real bank
// LOOP: frame 701 lands on the frame-0 camera in the same place; only the bank in the window differs.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { V, rnd, loadTex, makeSky, std, mesh, roundedBox, glow, signTex } from "./paint";
import type { Tex } from "./paint";
import * as W from "./world";
import { makeMule } from "./sets2";
import { AliveActor } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/alive";
import { LAB_TICK, SU } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/labchar";
import type { LabLight } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/labchar";
import { NOINK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/ink";
import { softDot } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/labpaint";
import { INK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
import type { ArmSpec, FrontOpts, Outfit, Pen, Rig, Expr } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
import { dress, FEMALE_LOOK, MAIN_LOOK, SECOND_LOOK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/cast_defs";
import { castLook, uniformed } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/uniforms";

const DUR = 23.4, CS = 1.5;   // cast scale: ~1.6 m tall next to 2.35 m doors
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)); const { ss } = W; const q = (x: number, s: number) => Math.round(x / s) * s;
type P2 = [number, number];

// ---------------- cast (faces + hair from the kit, clothes of 1916)
const POSTMAN: Outfit = uniformed("main", "adult", { jacket: "#3f6396", collar: "#3f6396", tie: "#22283a", badge: undefined, buttons: "#e8c45a", trousers: "#37435e", pants: "#37435e", boots: "#6b4226", capOnHair: "#2f4f80", plain: true });
const CLERK: Outfit = dress(FEMALE_LOOK, { jacket: "#fff4e0", apron: "#5f8f78", trousers: "#6b5340", pants: "#6b5340", boots: "#5a3a26", plain: true });
const DEALER: Outfit = dress(SECOND_LOOK, { jacket: "#8a5636", waistcoat: "#c99a3c", tie: "#7a2430", collar: "#ffffff", trousers: "#5c4030", pants: "#5c4030", boots: "#3a2418", hatOnHair: { kind: "fedora", col: "#a87848", band: "#5a2c20" }, plain: true });
const DRIVER: Outfit = dress(castLook("main", "adult", "auburn"), { jacket: "#c4563e", trousers: "#5a6480", pants: "#5a6480", boots: "#5a3a22", hatOnHair: { kind: "cowboy", col: "#c49a62", band: "#6a4426" }, bandana: "#e8c468", plain: true });

// ---------------- 2D props in the hands
const crate2 = (p: Pen, x: number, y: number, w: number, h: number, a = 0) => { const c = Math.cos(a), s = Math.sin(a), R = (u: number, v: number): P2 => [x + u * c - v * s, y + u * s + v * c]; const r = (u0: number, v0: number, u1: number, v1: number, f: string, o = 0) => p.poly([R(u0, v0), R(u1, v0), R(u1, v1), R(u0, v1)], f, o);
  r(-w / 2, -h / 2, w / 2, h / 2, "#d9a869", 8); for (let i = 1; i < 4; i++) p.stroke([R(-w / 2, -h / 2 + i * h / 4), R(w / 2, -h / 2 + i * h / 4)], 3, "#8a5a30"); r(-w / 2, -h / 2, -w / 2 + 16, h / 2, "#c48f50", 4); r(w / 2 - 16, -h / 2, w / 2, h / 2, "#c48f50", 4);
  r(-w * 0.3, -h * 0.24, w * 0.08, h * 0.26, "#f6ecd2", 3); p.stroke([R(-w * 0.23, -h * 0.06), R(w * 0.01, -h * 0.06)], 4, "#5a4030"); p.stroke([R(-w * 0.23, h * 0.1), R(-w * 0.04, h * 0.1)], 4, "#5a4030"); r(w * 0.15, -h * 0.28, w * 0.33, h * 0.1, "#c2342e", 3); };
/** hugging a parcel against his belly (whole crate below the chin, hands on its lower corners) */
const hugRig = (dy: number): ((g: Rig) => ArmSpec) => (g) => { const y = g.chin + 0.62 * g.HH + dy; return { l: [[g.tcx - 118, g.chin + 0.42 * g.HH], [g.tcx - 74, y + 34]], r: [[g.tcx + 118, g.chin + 0.42 * g.HH], [g.tcx + 74, y + 34]], lf: true, rf: true }; };
const hugDraw = (dy: number, a: number) => (p: Pen, g: Rig) => { crate2(p, g.tcx, g.chin + 0.6 * g.HH + dy, 172, 116, a); for (const h of [g.handL, g.handR]) if (h) p.dot(h[0], h[1], 21, INK); };
const arms = (l: [number, number, number, number], r: [number, number, number, number]) => (g: Rig): ArmSpec => ({ l: [[g.shL[0] + l[0] * g.HH, g.shL[1] + l[1] * g.HH], [g.shL[0] + l[2] * g.HH, g.shL[1] + l[3] * g.HH]], r: [[g.shR[0] + r[0] * g.HH, g.shR[1] + r[1] * g.HH], [g.shR[0] + r[2] * g.HH, g.shR[1] + r[3] * g.HH]], lf: true, rf: true });
/** the round wooden post stamp in her screen-right hand */
const stampDraw = (p: Pen, g: Rig) => { const h = g.handR; if (!h) return; const [x, y] = h; p.poly([[x - 9, y - 6], [x + 9, y - 6], [x + 13, y + 34], [x - 13, y + 34]], "#b5763e", 6); p.poly([[x - 30, y + 32], [x + 30, y + 32], [x + 30, y + 54], [x - 30, y + 54]], "#8a2c26", 6); p.ell(x, y - 14, 19, 17, "#c98a4c", 6); p.dot(x, y + 6, 17, INK); };

// ---------------- camera: one flowing spline, periodic (the end runs into frame 0)
type Key = [number, number[], number[], number];
const KEYS: Key[] = [
  [0.0, [0.5, 1.12, 4.15], [0.02, 1.52, -1.0], 47], [1.5, [0.3, 1.08, 3.85], [-0.12, 1.46, -1.0], 47], [2.7, [-0.35, 1.2, 3.8], [-0.45, 1.3, -0.8], 48],
  [3.6, [-1.05, 1.4, 4.1], [-1.2, 1.12, -0.2], 47], [4.7, [-1.25, 1.38, 3.95], [-1.2, 1.14, -0.2], 47], [5.6, [-0.9, 1.55, 4.1], [-0.8, 1.12, -0.4], 49],
  [6.5, [-0.05, 2.1, 4.5], [0.3, 1.0, -1.2], 57], [7.6, [0.0, 2.25, 4.0], [0.3, 1.25, -2.0], 56], [8.2, [0.3, 2.45, -1.4], [0.5, 2.9, -8.0], 54],
  [8.7, [1.5, 10.5, -24], [5, 4, -70], 54], [9.25, [5.0, 3.6, -58], [8.2, 3.0, -78], 52], [9.85, [13.5, 7.4, -66], [16.5, 3.6, -96], 47], [10.12, [15.6, 7.2, -54], [16.8, 3.2, -80], 52],
  [10.45, [17.0, 2.6, -39.0], [16.7, 1.75, -51], 57], [11.05, [14.9, 2.3, -39.6], [14.4, 1.6, -50.5], 55], [11.65, [6.5, 2.2, -44.9], [6.1, 1.05, -50.3], 49], [12.5, [6.4, 2.25, -45.1], [6.45, 1.0, -50.3], 48], [13.4, [6.75, 2.25, -45.2], [6.85, 1.0, -50.3], 48],
  [13.85, [7.0, 10.5, -25], [7.0, 5.0, -50], 52], [14.3, [7.0, 2.1, -5.9], [7.05, 1.15, -10.2], 51], [15.6, [7.3, 1.55, -5.2], [7.1, 1.05, -9.8], 47], [17.0, [6.8, 1.5, -5.4], [7.1, 1.05, -9.8], 46], [17.75, [4.6, 1.9, -5.4], [3.0, 1.9, -13.0], 54],
  [18.5, [1.0, 1.55, -5.8], [-0.1, 1.5, -13.0], 58], [19.7, [-0.5, 1.8, -4.4], [-0.2, 2.5, -15], 63], [21.0, [-1.0, 2.1, -3.8], [-0.2, 3.1, -15], 64],
  [21.9, [0.1, 2.6, -2.4], [-0.1, 3.4, -15], 62], [22.45, [-0.1, 2.85, 0.9], [-0.25, 2.9, -8], 56], [22.95, [0.12, 2.0, 3.4], [-0.12, 1.75, -2.5], 52],
];
const spline = (t: number) => { const n = KEYS.length; const at = (i: number): Key => { const k = KEYS[((i % n) + n) % n], w = Math.floor(i / n); return [k[0] + w * DUR, k[1], k[2], k[3]]; }; let i = 0; while (at(i + 1)[0] <= t) i++;
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; const h = c[0] - b[0], u = (t - b[0]) / h; const f = (pa: number, pb: number, pc: number, pd: number) => { const mk = (p0: number, p1: number, p2: number, h0: number, h1: number) => { const s0 = (p1 - p0) / h0, s1 = (p2 - p1) / h1; return s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1) ; }; const m0 = mk(pa, pb, pc, b[0] - a[0], h) * h, m1 = mk(pb, pc, pd, h, d[0] - c[0]) * h; const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * pb + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * pc + (u3 - u2) * m1; };
  const v = (k: 1 | 2) => V(...([0, 1, 2].map((j) => f(a[k][j], b[k][j], c[k][j], d[k][j])) as [number, number, number])); return { pos: v(1), look: v(2), fov: f(a[3], b[3], c[3], d[3]) }; };

/** ballistic fall from a to b in d seconds with a small bounce; tumbling settles flat */
const toss = (u: number, a: THREE.Vector3, b: THREE.Vector3, up: number, sd: number, d: number): W.Pose => { const k = cl(u / d); const p = a.clone().lerp(b, k); p.y = a.y + (b.y - a.y) * k * k + 4 * up * k * (1 - k); let bo = 0; const v = (u - d) / 0.26; if (v > 0 && v < 1) bo = 0.12 * 4 * v * (1 - v); p.y += bo; const w = 1 - ss(0.72, 1, k); return { p, r: new THREE.Euler(w * 3.2 * (rnd(sd) - 0.4), (rnd(sd + 3) - 0.5) * 0.7 + w * 2 * rnd(sd + 5), w * 3 * (rnd(sd + 9) - 0.5)) }; };

const N = 250;
const build = (scene: THREE.Scene, T: Tex) => {
  const root = new THREE.Group(); scene.add(root); const sky = makeSky(T); sky.mat.uniforms.uNight.value = 0; sky.mat.uniforms.uBlue.value = 1; sky.mat.uniforms.uSun.value = V(-0.7, 0.35, 0.62).normalize(); root.add(sky.mesh);
  scene.fog = new THREE.Fog("#dfe0d6", 90, 460);
  const post = W.makePost(T); root.add(post.g); const scale = W.makeScale(T); scale.g.position.set(-1.85, 0, -0.35); root.add(scale.g);
  const town = W.makeTown(T); root.add(town); const bank = W.makeBankV(T); root.add(bank.g); const valley = W.makeValley(T); root.add(valley);
  for (const [x, z, h, s] of [[-13, -14.6, 3.6, 3], [7.4, -20, 5, 9], [-6.9, -23, 5.5, 14], [13.8, -21, 5, 22], [1.0, -24, 5.4, 31]]) { const t = W.makeTree(T, h, s); t.position.set(x, -0.1, z); root.add(t); }
  const t1 = W.makeTrain(T, "#2f6f63", "#c8473a", ["flat", "#c8593f", "flat", "#d9a24a"]); t1.g.position.set(0, W.RAIL1.y + 0.27, W.RAIL1.z); root.add(t1.g);
  const t2 = W.makeTrain(T, "#b5452f", "#e0a93e", ["flat", "flat", "#5f8a80"]); t2.g.scale.setScalar(0.78); t2.g.position.set(0, W.RAIL2.y + 0.27, W.RAIL2.z); root.add(t2.g);
  const wagon = W.makeWagon(T); root.add(wagon.g); const mules = [makeMule(T), makeMule(T)]; mules.forEach((m) => { m.g.rotation.y = Math.PI; root.add(m.g); });
  const crates = new W.Crates(root, T, N);
  // the stamping bench on the boardwalk
  const wood = std({ map: T.wood, color: "#c08a58" }); const bench = new THREE.Group(); bench.position.set(7.0, -0.06, -49.6); root.add(bench); const pt = (w: number, h: number, d: number, x: number, y: number, z: number, to: THREE.Object3D, m: THREE.Material = wood) => { const b = mesh(roundedBox(w, h, d, 0.025, 3), m); b.position.set(x, y, z); to.add(b); return b; }; pt(2.3, 0.08, 0.6, 0, 0.44, 0, bench); for (const x of [-1, 1]) for (const z of [-0.2, 0.2]) pt(0.09, 0.42, 0.09, x, 0.2, z, bench);
  const pmT = signTex(256, 256, (x) => { x.clearRect(0, 0, 256, 256); x.strokeStyle = "#2a3a7a"; x.lineWidth = 13; x.beginPath(); x.arc(128, 128, 108, 0, 7); x.stroke(); x.lineWidth = 6; x.beginPath(); x.arc(128, 128, 78, 0, 7); x.stroke(); x.fillStyle = "#2a3a7a"; x.textAlign = "center"; x.font = "bold 50px 'DejaVu Serif', serif"; x.fillText("PAID", 128, 124); x.font = "bold 42px 'DejaVu Serif', serif"; x.fillText("1916", 128, 172); });
  const marks = [0, 1, 2].map(() => { const m = mesh(new THREE.PlaneGeometry(0.25, 0.25), std({ map: pmT, transparent: true, polygonOffset: true, polygonOffsetFactor: -4 }), false); m.rotation.x = -Math.PI / 2; root.add(m); return m; });
  // the dealer's table with two prices: railway freight (tall pile) and parcel post (less than half)
  const table = new THREE.Group(); table.position.set(7.1, -0.12, -9.35); root.add(table); pt(1.9, 0.08, 0.62, 0, 0.6, 0, table); for (const x of [-0.82, 0.82]) for (const z of [-0.22, 0.22]) pt(0.09, 0.58, 0.09, x, 0.28, z, table); const cloth = pt(1.96, 0.06, 0.68, 0, 0.63, 0, table, std({ color: "#3f7a68" })); void cloth;
  const tall = W.makeCoins(19, 5), low = W.makeCoins(8, 77); tall.g.position.set(-0.6, 0.66, 0.05); low.g.position.set(0.62, 0.66, 0.05); table.add(tall.g, low.g);
  const tag = (kind: 0 | 1) => signTex(320, 220, (x, w, h) => { x.fillStyle = "#fff2d4"; x.fillRect(0, 0, w, h); x.strokeStyle = "#7a5030"; x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12); if (kind) { x.fillStyle = "#fffaf0"; x.strokeStyle = "#a8322a"; x.lineWidth = 11; x.fillRect(66, 52, 188, 118); x.strokeRect(66, 52, 188, 118); x.beginPath(); x.moveTo(66, 52); x.lineTo(160, 124); x.lineTo(254, 52); x.stroke(); } else { x.fillStyle = "#2f5a52"; x.fillRect(66, 88, 126, 52); x.fillRect(186, 58, 62, 82); x.fillRect(84, 52, 24, 40); x.fillRect(130, 72, 24, 20); x.fillStyle = "#fff2d4"; x.fillRect(200, 70, 32, 28); x.fillStyle = "#a8322a"; for (const c of [92, 146, 218]) { x.beginPath(); x.arc(c, 152, 23, 0, 7); x.fill(); } } });
  for (const [k, x] of [[0, -0.6], [1, 0.6]] as [0 | 1, number][]) { const b = pt(0.5, 0.35, 0.04, x, 0.41, 0.36, table); const m = mesh(new THREE.PlaneGeometry(0.44, 0.3), std({ map: tag(k) }), false); m.position.z = 0.045; b.add(m); }
  // opened parcels in front of the bank: crate boxes without lids, brick tops inside
  const openC = bank.src.map((s, i) => { const g = new THREE.Group(); g.position.set(W.BK.x + s.x, -0.1, W.BK.z + s.z); g.rotation.y = (rnd(i) - 0.5) * 0.7; root.add(g); const cw = std({ map: T.crate }); for (const sg of [-1, 1]) { pt(1.0, 0.44, 0.05, 0, 0.22, sg * 0.32, g, cw); pt(0.05, 0.44, 0.64, sg * 0.5, 0.22, 0, g, cw); } const bm = std({ color: "#b8492f" }); for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) pt(0.21, 0.12, 0.17, -0.34 + a * 0.226, 0.34 + 0.03 * rnd(a * 3 + b), -0.19 + b * 0.19, g, bm); const lid = pt(1.02, 0.05, 0.68, 0, 0, 0, g, cw); return { g, lid }; });
  // light
  root.add(new THREE.HemisphereLight("#f6f6f4", "#d8c3a4", 1.75)); const sun = new THREE.DirectionalLight("#fff0d6", 2.9); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05; root.add(sun, sun.target);
  const dot = softDot(); const mk = (o: Outfit, seed: number) => { const L: LabLight[] = [0, 1, 2].map(() => ({ pos: V(0, 0, 0), col: new THREE.Color(0, 0, 0), range: 4 })); const a = new AliveActor(root, o, L, seed); a.mat.uniforms.uWrap.value = 0.5; a.mat.uniforms.uSpec.value = 0.04; a.mat.uniforms.uRim.value.set(0.16, 0.12, 0.07); const c = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.34), new THREE.MeshBasicMaterial({ map: dot, color: "#3a2010", transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); c.rotation.x = -Math.PI / 2; c.layers.set(NOINK); root.add(c); return { a, c }; };
  const cast = { post: mk(POSTMAN, 7), clerk: mk(CLERK, 3), deal: mk(DEALER, 11), drive: mk(DRIVER, 17) };
  const dust = Array.from({ length: 26 }, () => { const s = glow("#ffe9c4", 0.3, 0); (s.material as THREE.SpriteMaterial).blending = THREE.NormalBlending; root.add(s); return s; });
  return { root, bench, post, scale, bank, t1, t2, wagon, mules, crates, marks, tall, low, openC, sun, cast, dust, sky };
};
type World = ReturnType<typeof build>;

const SUN_D = V(-0.42, 0.72, 0.56).normalize();
const act = (w: World, cam: THREE.Camera, t: number, m: { a: AliveActor; c: THREE.Mesh }, pos: THREE.Vector3 | null, o: FrontOpts & { head?: THREE.Vector3; vel?: THREE.Vector3; lift?: number; indoor?: boolean; noShadow?: boolean; front?: boolean } = {}) => {
  m.a.mesh.visible = !!pos; m.c.visible = !!pos && !o.noShadow; if (!pos) return; const { head, vel, lift, indoor, noShadow, front, ...opts } = o; void noShadow; const key = indoor ? V(-0.4, 0.8, 0.5).normalize() : SUN_D;
  m.a.update(cam, t, { pos, heading: front ? cam.position.clone().sub(pos).setY(0) : head, vel, lift, scale: CS, key }, opts); m.c.position.set(pos.x, pos.y + 0.012, pos.z + 0.02); m.c.scale.setScalar(CS);
  const u = m.a.mat.uniforms; (u.lp.value as THREE.Vector3[])[0].copy(m.a.base).addScaledVector(key, 3.2).add(V(0, 1, 0)); const c = new THREE.Color(indoor ? "#ffe6c0" : "#fff0d4").multiplyScalar(indoor ? 0.86 : 0.92); (u.lc.value as THREE.Vector3[])[0].set(c.r, c.g, c.b); u.lr.value[0] = 30; if (indoor) u.uAmb.value.set(0.34, 0.31, 0.28); else u.uAmb.value.set(0.33, 0.32, 0.33); u.uHazeK.value = 0; };

// wide (16:9) sees more at the sides: people walk instead of changing place outside the narrow frame; timing is the same
const animate = (w: World, cam: THREE.PerspectiveCamera, t: number, wide: boolean) => {
  LAB_TICK.n++; const tt = t > 20 ? t - DUR : t;   // "office time": the end of the film IS the moment before frame 0
  // ---- parcels
  let n = 0; const put = (p: W.Pose | null) => { if (n < N) w.crates.set(n++, p); }; const { h: ch } = W.CR; const mel = tt < 3.4 || (wide && t < 9);
  // stacks that always stand round the walls
  const stack = (x: number, z: number, c: number, r: number, sd: number) => { for (let i = 0; i < c; i++) put({ p: V(x + (rnd(sd + i) - 0.5) * 0.07, ch / 2 + i * ch, z + (rnd(sd + i * 3) - 0.5) * 0.06), r: new THREE.Euler(0, r + (rnd(sd + i * 7) - 0.5) * 0.24, 0) }); };
  stack(3.05, -1.6, 4, -0.2, 9); stack(-3.0, -2.75, 3, 0.3, 21); stack(-2.45, -2.8, 2, -0.1, 33); stack(2.8, -0.4, 4, -0.3, 41); stack(2.85, 0.2, 2, 0.2, 57); stack(0.6, -2.78, 2, 0.12, 61); stack(1.12, -2.76, 3, -0.1, 71);
  // the leaning tower beside him: bends further and further over his head (frame 0: already tipping), goes down at ~2.75 s
  { const base = V(1.2, 0, -0.6), bend = 0.045 + 0.085 * ss(0.1, 2.5, tt) + 0.006 * Math.sin(tt * 7.0); let x = base.x, y = 0, a = 0; for (let i = 0; i < 8; i++) { a += bend * (i > 1 ? 1 : 0.25); x -= Math.sin(a) * ch * 0.5; y += Math.cos(a) * ch * 0.5; const p = V(x, y, base.z + (rnd(i * 3) - 0.5) * 0.06); x -= Math.sin(a) * ch * 0.5; y += Math.cos(a) * ch * 0.5; const fall = tt - 2.25 - (7 - i) * 0.07; const e = new THREE.Euler(0, (rnd(i * 5) - 0.5) * 0.3, a); if (fall <= 0) put({ p, r: e }); else { const to = V(0.42 + (i % 3) * 0.5, ch / 2 + (i > 5 ? ch : 0), 0.05 + (Math.floor(i / 3) % 2) * 0.45); const o = toss(fall, p, to, 0.12, i * 13, 0.5); put(o); } } }
  // parcels flying past him at the lens (one already in the air on frame 0)
  if (mel) { const fl: [number, number[], number[], number][] = [[-0.74, [1.0, 2.8, -1.2], [0.78, 0.16, 2.9], 0.9], [-0.05, [1.05, 3.0, -1.0], [1.35, 0.16, 1.9], 0.95], [0.75, [0.8, 2.8, -1.4], [1.15, 0.16, 1.5], 0.9], [1.35, [-1.0, 3.0, -1.4], [-2.6, 0.16, 1.3], 0.85], [1.95, [0.9, 2.7, -1.3], [0.85, 0.48, 1.8], 0.85]]; fl.forEach(([t0, a, b, d], i) => { const o = tt > t0 ? toss(tt - t0, V(a[0], a[1], a[2]), V(b[0], b[1], b[2]), 0.25, i * 31 + 4, d) : null; if (o && i === 0) o.r = new THREE.Euler(-0.35 + 0.5 * tt, -0.35 + 0.3 * tt, 0.32 + 0.8 * tt); put(o); }); }
  // the one on the scale: lands at 3.95 s, the needle jumps past 20
  const land = 3.95; if (t > 2.9 && t < 9) { const k = t - (land - 0.32); const top = 0.28 + ch / 2; put(k > 0 ? toss(k, V(-1.3, 0.95, -0.1), V(-1.85, top, -0.28), 0.18, 2, 0.32) : null); if (k > 0 && k > 0.32) w.crates.set(n - 1, { p: V(-1.85, top - 0.03 + 0.05 * Math.exp(-4 * (k - 0.32)) * Math.abs(Math.sin((k - 0.32) * 14)), -0.28), r: new THREE.Euler(0, 0.12, 0) }); }
  const since = t - land; w.scale.set(since > 0 && t < 9 ? 22.7 * (1 - Math.exp(-5.5 * since) * Math.cos(since * 13)) : 0, since > 0.1 ? Math.exp(-Math.max(0, since - 1.4)) : 0);
  // 6 s: they pour in through the door and pile up
  if (t > 5.4 && t < 9) for (let i = 0; i < 162; i++) { const t0 = 5.5 + i * 0.0155, u = t - t0; let k = i, lay = 0; while (k >= (7 - lay) * 6) { k -= (7 - lay) * 6; lay++; } const cols = 7 - lay, gx = k % cols, gz = Math.floor(k / cols); const to = V(2.95 - gx * 0.49, ch / 2 + lay * ch, -2.3 + gz * 0.42 + (rnd(i) - 0.5) * 0.07); put(u > 0 ? toss(u, V(2.45 + (rnd(i * 3) - 0.5) * 0.7, 1.3 + rnd(i * 5) * 0.9, -3.7), to, 0.5 + rnd(i * 7) * 0.45, i * 7, 0.55 + 0.12 * rnd(i * 9)) : null); }
  // stamping bench: three parcels, stamped on the beat
  const HIT = [11.95, 12.6, 13.25]; if (t > 10 && t < 18.2) { [-0.72, 0, 0.72].forEach((x, i) => put({ p: V(7.0 + x, 0.42 + ch / 2, -49.6), r: new THREE.Euler(0, (rnd(i) - 0.5) * 0.14, 0) })); for (let i = 0; i < 21; i++) { const c = i < 9 ? i : i < 16 ? i - 9 : i - 16, l = i < 9 ? 0 : i < 16 ? 1 : 2; put({ p: V(5.0 + l * 0.3 + c * 0.5, ch / 2 + l * ch - 0.04, -51.35), r: new THREE.Euler(0, (rnd(i * 3) - 0.5) * 0.2, 0) }); } }
  w.marks.forEach((m, i) => { m.visible = t > HIT[i] && t < 18.2; m.position.set(7.0 + (i - 1) * 0.72, 0.42 + ch + 0.006, -49.58); });
  while (n < N) put(null); w.crates.done();
  w.bench.visible = t > 9.3 && t < 14.2;
  // ---- trains + wagon
  const d1 = 11.5 + (t - 9.25) * 8, d2 = 20.5 + (t - 9.85) * 6; w.t1.g.position.x = d1; w.t1.tick(d1, t, 9.5); w.t2.g.position.x = d2; w.t2.tick(d2 / 0.78, t, 7); w.t1.g.visible = w.t2.g.visible = t > 8 && t < 14.2;
  const go = 17.8 - (t - 10.45) * 2.3, park = wide ? (go > 15.8 ? go : 15.8 - 0.3 * (1 - Math.exp(-(15.8 - go) / 0.3))) : go; w.wagon.g.visible = t > 8 && t < (wide ? 14.2 : 11.75); const wz = -50.6; w.wagon.g.position.set(park, -0.05, wz); w.wagon.roll((17.8 - park)); w.mules.forEach((m, i) => { m.g.visible = w.wagon.g.visible; m.g.position.set(park - 3.4, -0.05, wz + (i ? -0.5 : 0.5)); m.walk((17.8 - park) * 0.75 + i * 0.3, 1); });
  const jig = 0.03 * Math.sin(t * 13); act(w, cam, t, w.cast.drive, w.wagon.g.visible ? V(park - 1.88, 0.98 + jig, wz) : null, { mode: "sit", seat: 210, expr: "eager", noShadow: true, head: V(-0.8, 0, 0.75), rig: arms([-0.05, 0.3, 0.02, 0.62], [0.05, 0.3, -0.04, 0.62]), xk: "reins" });
  // ---- postman
  const P = w.cast.post;
  if (t < 3.0 || t > 22.36) { const sway = 0.07 * Math.sin(tt * 5.2), a = q(0.1 * Math.sin(tt * 5.2 + 0.6), 0.05), dy = q(10 * Math.sin(tt * 8), 5); act(w, cam, t, P, V(-0.32 + sway * 0.8 - 0.22 * ss(2.25, 2.7, tt), tt > 2.3 && tt < 2.65 ? 0.16 * Math.sin(Math.PI * (tt - 2.3) / 0.35) : 0, 0.0), { indoor: true, mode: "stand", expr: tt < 0.9 ? "strain" : tt < 1.7 ? "worried" : "startled", crouch: 0.3 + 0.25 * Math.sin(tt * 5.2 + 1), tilt: 5 * Math.sin(tt * 5.2), look: tt > 1 && tt < 2.2 ? 1 : 0, rig: hugRig(dy), extra: hugDraw(dy, a), xk: `hug${dy}_${a}`, wiggle: Math.sin(tt * 9), blink: 0 }); }
  else if (t < 6.0) { const thrown = t > land - 0.32; const v = ss(2.95, 3.4, t); const wipe = t > 5.2; const dy = 0; act(w, cam, t, P, V(-0.54 - 0.34 * v, 0, -0.1), { indoor: true, mode: "stand", expr: !thrown ? "strain" : t < 4.5 ? "startled" : wipe ? "startled" : "worried", facing: wipe ? 1 : -1, crouch: thrown ? (t < 4.3 ? 0.5 : 0) : 0.4, tilt: thrown ? -3 : -6 + 4 * Math.sin(t * 9), look: wipe ? 1 : -1, blink: 0, ...(thrown ? { rig: wipe ? arms([-0.36, 0.1, -0.5, -0.22 + q(0.05 * Math.sin(t * 14), 0.025)], [0.36, 0.1, 0.52, -0.22 - q(0.05 * Math.sin(t * 14), 0.025)]) : arms([-0.42, 0.18, -0.72, 0.16 + q(0.06 * Math.sin(t * 11), 0.03)], [0.36, 0.3, 0.3, 0.68]), xk: `sc${wipe}${q(0.05 * Math.sin(t * 14), 0.025)}${q(0.06 * Math.sin(t * 11), 0.03)}` } : { rig: hugRig(dy), extra: hugDraw(dy, 0), xk: "hug0" }) }); }
  else if (t < 8.6) { const u = t - 6.0, slide = -0.75 + 0.75 * ss(0, 0.5, u) - 0.2 * ss(0.8, 1.4, u) - (wide ? 1.6 : 2.3) * ss(1.35, 1.95, u); const p1 = q(0.05 * Math.sin(t * 12), 0.025); const back = u > 1.35; act(w, cam, t, P, V(slide, 0, 0.75), { indoor: true, mode: "march", phase: q((u * 1.7) % 1, 0.0625), facing: back ? 0 : 1, expr: u < 0.7 ? "startled" : back ? "worried" : "strain", tilt: back ? 4 * Math.sin(t * 10) : -7, look: 1, blink: 0, rig: back ? arms([-0.4, -0.05, -0.5, -0.5 + p1], [0.4, -0.05, 0.5, -0.5 - p1]) : arms([0.25, 0.2, 0.72, 0.1 + p1], [0.32, 0.12, 0.66, -0.08 + p1]), xk: `push${back}${p1}` }); }
  else if (t > 20.45) act(w, cam, t, P, V(-1.75 - (t - 20.45) * 3.2, -0.12, -10.5), { mode: "march", phase: q(((t - 20.45) * 2.0) % 1, 0.0625), facing: -1, tilt: -5, expr: "eager", rig: arms([-0.35, 0.1, -0.5, -0.2], [0.34, 0.2, 0.3, 0.5]), xk: "go" });
  else if (t > (wide ? 14.3 : 17.6)) act(w, cam, t, P, V(-1.75, -0.12, -10.5), { front: true, mode: "stand", expr: t < 19.4 ? "startled" : t < 21 ? "awe" : "smile", look: 1, crouch: 0.35 * Math.abs(Math.sin(t * 4)), tilt: 3 * Math.sin(t * 4), rig: arms([-0.32, 0.12, -0.42 + 0.06 * Math.sin(t * 6), -0.3], [0.34, 0.05, 0.42, -0.42 + 0.12 * Math.sin(t * 6)]), xk: `up${q(Math.sin(t * 6), 0.25)}` });
  else act(w, cam, t, P, null);
  // ---- clerk with the stamp
  { const u = HIT.map((h) => t - h); let k = 1; u.forEach((v) => { if (v > -0.2 && v < 0.24) k = Math.min(k, v < 0 ? 1 - ss(-0.2, 0, v) : ss(0.06, 0.24, v)); }); k = q(k, 0.125); const idx = t < HIT[0] + 0.25 ? 0 : t < HIT[1] + 0.25 ? 1 : 2; const from = idx === 0 ? 0 : idx - 1; const mv = idx === 0 ? 0 : from + (idx - from) * ss(HIT[idx] - 0.45, HIT[idx] - 0.18, t); const cx = 7.0 - 0.72 + mv * 0.72 - 0.42;
    act(w, cam, t, w.cast.clerk, t > 10 && t < 18.2 ? V(cx, -0.05, -50.15) : null, { mode: "stand", expr: k < 0.5 ? "firm" : "smile", front: true, tilt: q((1 - k) * 4, 1), rig: arms([-0.3, 0.3, -0.3, 0.66], [0.32, 0.12 - 0.12 * k, 0.3, 0.32 - 0.8 * k]), extra: stampDraw, xk: `st${k}`}); }
  // ---- dealer
  if (wide && t > 17.2 && t < 18.35) { const u = ss(17.2, 18.35, t); act(w, cam, t, w.cast.deal, V(7.1 - 6.15 * u, -0.12, -9.95 - 0.55 * u), { mode: "march", phase: q(((t - 17.2) * 2.6) % 1, 0.0625), facing: -1, tilt: -6, expr: "eager", rig: arms([-0.35, 0.1, -0.5, -0.2], [0.34, 0.2, 0.3, 0.5]), xk: "walk" }); }
  else if (t < (wide ? 17.2 : 17.55) && t > 10.5) { const tallLook = t < 15.5, on = t > 15.95; const p = q(0.06 * Math.sin(t * 6), 0.02); act(w, cam, t, w.cast.deal, V(7.1 + 0.08 * Math.sin(t * 1.7), -0.12, -9.95), { front: true, head: V(0, 0, 1), mode: "stand", expr: tallLook ? (t < 14.8 ? "puzzled" : "stern") : on ? (t < 16.9 ? "eager" : "sly") : "startled", look: tallLook ? -1 : 1, tilt: tallLook ? -4 : 4 + 2 * Math.sin(t * 7), rig: tallLook ? arms([-0.34, 0.1, -0.56, 0.02 + p], [0.3, 0.25, 0.12, 0.12]) : arms([-0.3, 0.26, -0.2, 0.5], [0.36, 0.16, 0.62, 0.22 + p]), xk: `d${tallLook}${p}` }); }
  else if (t > 20.5) act(w, cam, t, w.cast.deal, t < 22.9 ? V(0.95 + (t - 20.5) * 3.4, -0.12, -10.5) : null, { mode: "march", phase: q(((t - 20.5) * 1.9) % 1, 0.0625), facing: 1, tilt: 5, expr: "smile", rig: arms([-0.34, 0.2, -0.3, 0.5], [0.35, 0.1, 0.5, -0.2]), xk: "go" });
  else if (t >= 17.55) act(w, cam, t, w.cast.deal, V(0.95, -0.12, -10.5), { front: true, mode: "stand", expr: t < 20 ? "eager" : "smile", look: -1, tilt: 4 * Math.sin(t * 5), rig: arms([-0.36, 0.05, -0.55, -0.25 + 0.3 * Math.sin(t * 5)], [0.34, 0.05, 0.5, -0.25 - 0.3 * Math.sin(t * 5)]), xk: `c${q(Math.sin(t * 5), 0.125)}` });
  else act(w, cam, t, w.cast.deal, null);
  { const a = ss(14.1, 14.5, t) * (1 - ss(15.4, 15.8, t)), b = ss(15.9, 16.3, t) * (0.85 + 0.15 * Math.sin(t * 5)); (w.tall.glow.material as THREE.SpriteMaterial).opacity = 0.18 * a; (w.low.glow.material as THREE.SpriteMaterial).opacity = 0.6 * b; }
  // ---- the bank front: laid 18.6 -> 22.3, the sign lights on the very last word
  const bk = t < 17 ? 0 : cl((t - 18.45) / 3.75); w.bank.set(bk, t < 20 ? 0 : cl((t - 22.75) / 0.45));
  w.openC.forEach((o, i) => { o.g.visible = t > 17.5; const u = ss(18.05 + i * 0.09, 18.5 + i * 0.09, t); o.lid.position.set(0.15 + u * 0.55, 0.47 + Math.sin(Math.PI * u) * 0.8 - u * 0.24, u * 0.35); o.lid.rotation.set(0, 0, -u * 1.15 - Math.sin(Math.PI * u) * 1.5); });
  // ---- puffs of dust where parcels land / the stamp hits
  const hits: [number, THREE.Vector3][] = [[0.43, V(-0.8, 0.1, 2.3)], [land, V(-1.85, 0.35, 0.1)], ...HIT.map((h, i) => [h, V(7.0 + (i - 1) * 0.72, 0.8, -49.35)] as [number, THREE.Vector3])]; w.dust.forEach((s, i) => { const [h, p] = hits[i % hits.length]; const u = (tt - h) / 0.55, a = rnd(i * 3) * 6.28; const on = u > 0 && u < 1; s.visible = on; if (on) { s.position.set(p.x + Math.cos(a) * u * 0.6, p.y + u * 0.2, p.z + Math.sin(a) * u * 0.3); s.scale.setScalar(0.18 + u * 0.35); (s.material as THREE.SpriteMaterial).opacity = 0.45 * (1 - u); } });
  // ---- sun follows the camera's subject (texel-stable steps)
  const far = cl((-cam.position.z - 24) / 20) * (1 - 0.8 * ss(10.2, 10.45, t) * (1 - ss(13.4, 13.6, t))); const c = cam.position.clone().lerp(V(cam.position.x, 0, cam.position.z - 6), 1); const s = 26 + far * 26; const g = 4; const tg = V(q(c.x, g), 0, q(c.z - far * 14, g)); w.sun.target.position.copy(tg); w.sun.position.copy(tg).addScaledVector(SUN_D, 90); w.sun.target.updateMatrixWorld(); const sc = w.sun.shadow.camera; sc.left = -s; sc.right = s; sc.top = s; sc.bottom = -s; sc.near = 10; sc.far = 200; sc.updateProjectionMatrix();
  w.sky.mesh.position.copy(cam.position);
};

const Inner: React.FC<{ T: Tex }> = ({ T }) => { const { width, height, fps } = useVideoConfig(); const f = useCurrentFrame(); const { camera, scene, gl } = useThree();
  const w = useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; return build(scene, T); }, [scene, gl, T]);
  const t = f / fps, cam = camera as THREE.PerspectiveCamera; const ov = (getInputProps() as { cam?: { pos: number[]; look: number[]; fov?: number } }).cam; const C = ov ? { pos: V(ov.pos[0], ov.pos[1], ov.pos[2]), look: V(ov.look[0], ov.look[1], ov.look[2]), fov: ov.fov ?? 48 } : spline(t);
  cam.fov = C.fov; cam.aspect = width / height; cam.near = 0.08; cam.far = 6000; cam.position.copy(C.pos); cam.lookAt(C.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK); w.sun.shadow.camera.layers.enable(NOINK); void SU;
  animate(w, cam, t, width > height); return null; };

// one handle per page: React may start a render, throw it away and start again, and each start would leave its own handle open
let H: number | null = null; const hold = () => H ?? (H = delayRender("textures", { timeoutInMilliseconds: 60000, retries: 3 }));
export const Scene: React.FC = () => { const { width, height } = useVideoConfig(); const [T, setT] = React.useState<Tex | null>(null); const [h] = React.useState(hold);
  React.useEffect(() => { loadTex().then((x) => { W.loadTexV(x); setT(x); continueRender(h); }).catch((e) => { console.error(String(e)); continueRender(h); }); }, [h]);
  return <AbsoluteFill style={{ background: "#e8d2b0" }}><Audio src={staticFile("voice_tight.wav")} />{T && <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, stencil: false }} camera={{ fov: 47, near: 0.08, far: 6000 }}><Inner T={T} /></ThreeCanvas>}</AbsoluteFill>; };

export type { Expr };
