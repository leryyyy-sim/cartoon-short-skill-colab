// CHEOPS PYRAMID (clip 1 of the "seven wonders" series): the whole film as a pure function of t. 24 s, silent; the approved
// narration (SCRIPT.md) is laid over it: 0-4 sandy pyramid | 4-6 rocks it | 6-7.4 deep breath | 7.4-9.9 blows, sand flies, WHITE at 9.5 |
// 10-14 the real pyramid turns white and shines | 14-18.5 casing flies off to build old Cairo | 18.8-24 secret, looks at us.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { V, rnd, loadTex, makeSky, glow } from "./paint";
import type { Tex } from "./paint";
import * as W from "./world";
import { AliveActor } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/alive";
import { LAB_TICK, SU } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/labchar";
import type { LabLight } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/labchar";
import { NOINK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/ink";
import { softDot } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/labpaint";
import { INK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
import type { ArmSpec, FrontOpts, Outfit, Rig, Expr } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
import { BOY_LOOK, dress } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/cast_defs";
const { cl, ss } = W; const q = (x: number, s: number) => Math.round(x / s) * s; type P2 = [number, number];

/** THE LITTLE EXPLORER (approved picture: refs/explorer_reference.jpg) */
export const EXPLORER: Outfit = dress(BOY_LOOK, { hair: "#6a3c22", jacket: "#c9a878", trousers: "#8a6848", pants: "#8a6848", boots: "#6b4226", plain: true, bigEyes: "#8a4a22", freckles: "#b5683c", knitScarf: "#e0a526", hatOnHair: { kind: "explorer", col: "#22b4d2", band: "#137f9e" } });
const CS = 1.2, BASE = 184;   // card scale; pyramid base in card units

// ---------------- camera: one flowing spline
type Key = [number, number[], number[], number];
const KEYS: Key[] = [
  [-1, [0.75, 0.95, 3.35], [0.1, 1.0, 0], 47], [0, [0.55, 1.0, 3.05], [0.1, 1.02, 0], 47], [1.7, [0.1, 1.1, 2.75], [0.08, 1.02, 0], 47], [3.6, [-0.5, 1.2, 2.75], [0.08, 1.02, 0], 47], [5.6, [-0.2, 1.2, 2.6], [0.05, 1.02, 0], 47],
  [7.3, [0.05, 1.15, 2.42], [0.0, 1.02, 0], 48], [9.0, [0.15, 1.12, 2.4], [0.09, 1.02, 0], 48], [10.3, [0.5, 1.15, 3.3], [0.22, 1.28, 0], 50], [11.4, [0.85, 1.15, 4.6], [0.62, 1.62, 0], 53], [13.2, [0.75, 1.1, 4.4], [0.62, 1.7, 0], 53],
  [14.2, [2.6, 6, -14], [8, 12, -80], 54], [15.1, [26, 17, -150], [66, 40, -420], 58], [16.6, [36, 19, -178], [68, 36, -420], 58], [17.8, [48, 17, -186], [68, 34, -420], 57], [18.35, [12, 8, -34], [15, 11, -90], 54], [18.9, [2.3, 2.1, 2.9], [0.75, 1.45, -2.5], 51],
  [19.4, [1.1, 1.35, 3.4], [0.2, 1.12, 0], 49], [20.6, [0.4, 1.2, 2.95], [0.1, 1.05, 0], 47], [22.2, [-0.05, 1.15, 2.7], [0.05, 1.05, 0], 47], [24, [-0.12, 1.12, 2.42], [0.04, 1.03, 0], 47], [25, [-0.12, 1.1, 2.3], [0.04, 1.03, 0], 47],
];
const spline = (t: number) => { let i = 1; while (i < KEYS.length - 3 && KEYS[i + 1][0] <= t) i++; const [a, b, c, d] = [KEYS[i - 1], KEYS[i], KEYS[i + 1], KEYS[i + 2]]; const h = c[0] - b[0], u = (t - b[0]) / h;
  const mk = (p0: number, p1: number, p2: number, h0: number, h1: number) => { const s0 = (p1 - p0) / h0, s1 = (p2 - p1) / h1; return s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1); };
  const f = (pa: number, pb: number, pc: number, pd: number) => { const m0 = mk(pa, pb, pc, b[0] - a[0], h) * h, m1 = mk(pb, pc, pd, h, d[0] - c[0]) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * pb + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * pc + (u3 - u2) * m1; };
  const v = (k: 1 | 2) => V(...([0, 1, 2].map((j) => f(a[k][j], b[k][j], c[k][j], d[k][j])) as [number, number, number])); return { pos: v(1), look: v(2), fov: f(a[3], b[3], c[3], d[3]) }; };

/** both hands under the pyramid's lower corners; (dx, dy) moves it, a = roll (rad). Hands are stored turned with the body tilt. */
const hold = (dx: number, dy: number, a: number, tilt: number) => { const w = 86; return {
  rig: (g: Rig): ArmSpec => { const cx = g.tcx + 26 + dx, cy = g.chin + 0.75 * g.HH + dy, c = Math.cos(a) * w, s = Math.sin(a) * w; const E = (sd: number, S: P2, H: P2): P2 => [(S[0] + H[0]) / 2 + sd * 34, Math.max((S[1] + H[1]) / 2 + 22, S[1] + 30)]; const L: P2 = [cx - c, cy - s], R: P2 = [cx + c, cy + s]; return { l: [E(-1, g.shL, L), L], r: [E(1, g.shR, R), R], lf: true, rf: true }; },
  extra: (_p: unknown, g: Rig) => { const A = tilt * Math.PI / 180; for (const h of [g.handL, g.handR]) if (h) { const x = h[0] - 300, y = h[1] - g.hipY; h[0] = 300 + x * Math.cos(A) - y * Math.sin(A); h[1] = g.hipY + x * Math.sin(A) + y * Math.cos(A); } } }; };

const BLOW = 7.55;   // the breath reaches the pyramid
const build = (scene: THREE.Scene, T: Tex) => { const root = new THREE.Group(); scene.add(root); const sky = makeSky(T); const SU3 = V(-0.42, 0.62, 0.62).normalize(); sky.mat.uniforms.uNight.value = 0; sky.mat.uniforms.uBlue.value = 1; sky.mat.uniforms.uSun.value = SU3; root.add(sky.mesh); scene.fog = new THREE.Fog("#f3e2c4", 380, 4200);
  const world = W.makeWorld(T); root.add(world.g); const mini = W.makeMini(T); root.add(mini.g, mini.gr);
  root.add(new THREE.HemisphereLight("#f4f6fa", "#e2bd88", 1.65)); const sun = new THREE.DirectionalLight("#fff0d2", 2.75); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02; root.add(sun, sun.target);
  const L: LabLight[] = [0, 1, 2].map(() => ({ pos: V(0, 0, 0), col: new THREE.Color(0, 0, 0), range: 4 })); const a = new AliveActor(root, EXPLORER, L, 7); a.mat.uniforms.uWrap.value = 0.5; a.mat.uniforms.uSpec.value = 0.04; a.mat.uniforms.uRim.value.set(0.16, 0.12, 0.07); a.limit = 40;
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.34), new THREE.MeshBasicMaterial({ map: softDot(), color: "#5a3414", transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); sh.rotation.x = -Math.PI / 2; sh.position.set(0, 0.012, 0.02); sh.scale.setScalar(CS); sh.layers.set(NOINK); root.add(sh);
  const hands = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: INK, toneMapped: false, fog: false })); root.add(m); return m; });
  const dust = Array.from({ length: 22 }, () => { const s = glow("#f0cf96", 0.3, 0); s.material.blending = THREE.NormalBlending; root.add(s); return s; }); const motes = Array.from({ length: 46 }, () => { const s = glow("#ffe7ae", 0.02, 0.8); root.add(s); return s; }); const glints = Array.from({ length: 5 }, () => { const s = glow("#fff6d8", 0.1, 0); root.add(s); return s; });
  return { root, sky, world, mini, sun, a, sh, hands, dust, motes, glints }; };
type World = ReturnType<typeof build>;
const SUN_D = V(-0.46, 0.68, 0.57).normalize();

/** what he does, second by second: a new small action at least once a second */
type Act = { expr: Expr; look: number; lookY: number; facing: 0 | 1 | -1; tilt: number; head: number; dx: number; dy: number; a: number; crouch: number; blink?: number };
const mixK = (t: number, ks: [number, number][]) => { let i = 0; while (i < ks.length - 1 && ks[i + 1][0] <= t) i++; if (i === ks.length - 1 || t < ks[0][0]) return ks[t < ks[0][0] ? 0 : i][1]; return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * ss(ks[i][0], ks[i + 1][0], t); };
const step = <X,>(t: number, ks: [number, X][]) => { let v = ks[0][1]; for (const [a, b] of ks) if (t >= a) v = b; return v; };
const acting = (t: number): Act => ({
  expr: step<Expr>(t, [[0, "awe"], [1.9, "curious"], [3.0, "awe"], [4.0, "curious"], [5.2, "smile"], [6.1, "puff"], [7.35, "blow"], [8.9, "startled"], [9.7, "awe"], [11.0, "startled"], [11.9, "awe"], [18, "curious"], [19.9, "smile"], [20.7, "awe"], [21.7, "curious"]]),
  facing: step<0 | 1 | -1>(t, [[0, 0], [1.9, 1], [3.0, 0], [6.4, 1], [9.7, 0], [10.7, 1], [18, 0], [18.9, -1], [19.8, 1], [20.5, 0]]),
  look: mixK(t, [[0, 0], [0.45, 0], [0.6, 0.5], [2.6, 0.5], [3.0, -0.25], [3.6, 0.6], [4.6, 0], [5.2, 0.5], [6.0, 0.4], [9.7, 0.3], [10.6, 0.25], [10.85, 1], [18, 0.6], [18.9, -1], [19.5, -1], [19.8, 1], [20.4, 1], [20.65, 0.4], [21.4, 0.4], [21.7, 0], [30, 0]]),
  lookY: mixK(t, [[0, 0], [0.45, 0], [0.6, 0.9], [6.0, 0.9], [6.3, 0.1], [7.2, 0.8], [10.5, 0.9], [10.85, -0.75], [18, 0], [20.5, 0], [20.7, 0.8], [21.4, 0.8], [21.7, 0], [30, 0]]),
  tilt: mixK(t, [[0, -3], [0.6, 2], [1.9, 3], [2.9, -3], [3.9, 3], [4.9, -4], [5.8, 1], [6.7, -7], [7.3, -7], [7.65, 7], [8.7, 6], [9.2, -3], [10.2, 2], [10.9, -3], [12, 3], [13.2, -2], [18, 2], [19.1, -4], [19.9, 5], [20.7, 0], [21.6, 3], [22.6, -2], [24, 2]]),
  head: mixK(t, [[0, 0], [0.7, 5], [1.9, 7], [2.9, -5], [3.9, 6], [4.9, -6], [5.8, 2], [6.7, -4], [7.65, 5], [9.2, -4], [10.2, 3], [12, -4], [13.2, -2], [19.1, -4], [19.9, 4], [21.0, 6], [21.8, -5], [22.9, 5], [24, 3]]),
  dx: mixK(t, [[0, 4], [2, 14], [4, 0], [6.6, 10], [7.3, 18], [9.9, 14], [10.7, 24], [13, 30], [18, 0], [19.2, -14], [20, 8], [21.5, 0], [24, 0]]),
  dy: mixK(t, [[0, 6], [0.6, -26], [1.7, -8], [2.7, -30], [3.6, -4], [5.0, -14], [6.0, -2], [6.8, 6], [7.5, -6], [9.6, -20], [10.4, -4], [11.1, -44], [12, -22], [13, -44], [18, -8], [19.2, 4], [20.3, -4], [21.0, -34], [21.8, -14], [24, -22]]) + (t < 6 ? 4 * Math.sin(t * 6.3) : 0),
  a: mixK(t, [[0, 0.16], [0.7, -0.1], [1.6, 0.14], [2.5, -0.16], [3.4, 0.14], [4.3, -0.2], [4.65, 0.18], [5.0, -0.18], [5.35, 0.14], [6, 0], [7.6, 0.03], [9.7, 0], [10.4, -0.12], [11.2, 0.08], [12.2, -0.08], [13.2, 0.06], [18, 0], [19.2, -0.08], [20.2, 0.08], [21.2, -0.1], [22.3, 0.08], [24, -0.04]]),
  crouch: mixK(t, [[0, 0.35], [0.6, 0], [1.7, 0.25], [2.7, 0], [3.7, 0.25], [5, 0], [6.8, 0], [7.5, 0.35], [8.8, 0.35], [9.2, 0], [10.2, 0.2], [10.9, 0], [11.5, 0.3], [12, 0], [12.6, 0.25], [13.1, 0], [19.2, 0.35], [20, 0.35], [20.6, 0], [21.8, 0.15], [23, 0]]),
});
const BLINKS = [1.45, 2.85, 4.85, 6.05, 10.45, 12.75, 19.7, 21.55, 23.0];

const animate = (w: World, cam: THREE.PerspectiveCamera, t: number) => { LAB_TICK.n++; const hero = t < 14.3 || t > 18.35; const A = acting(t);
  w.a.mesh.visible = w.sh.visible = w.mini.g.visible = w.mini.gr.visible = hero; w.hands.forEach((h) => (h.visible = hero));
  const u = t - BLOW, white = ss(1.2, 2.4, u);
  if (hero) { const tilt = q(A.tilt, 1), dx = q(A.dx, 2), dy = q(A.dy, 2), a = q(A.a, 0.02), H = hold(dx, dy, a, tilt); const bl = BLINKS.reduce((m, b) => { const d = Math.abs(t - b - 0.07); return Math.max(m, d < 0.04 ? 1 : d < 0.085 ? 0.5 : 0); }, 0);
    const o: FrontOpts = { mode: "stand", expr: A.expr, facing: A.facing, look: q(A.look, 0.125), lookY: q(A.lookY, 0.125), tilt, headTilt: q(A.head, 1), crouch: A.crouch, blink: bl, wiggle: 0.55 * Math.sin(t * 3.1) + 0.45 * Math.sin(t * 5.3 + 1) + (u > 0 && u < 1.5 ? 0.3 : 0), rig: H.rig, extra: H.extra, xk: `h${dx}_${dy}_${a.toFixed(2)}` };
    w.a.update(cam, t, { pos: V(0, 0, 0), scale: CS, key: SUN_D, view: "front" }, o);
    { const mm = w.a.mat as unknown as { map: THREE.Texture | null; alphaTest: number }; mm.map = w.a.depth.map; mm.alphaTest = 0.5; }   // three copies these onto the shadow material: without them the whole card casts a rectangle
    const U = w.a.mat.uniforms; (U.lp.value as THREE.Vector3[])[0].copy(w.a.base).addScaledVector(SUN_D, 3.2).add(V(0, 1, 0)); const c = new THREE.Color("#fff0d4").multiplyScalar(0.92); (U.lc.value as THREE.Vector3[])[0].set(c.r, c.g, c.b); U.lr.value[0] = 30; U.uAmb.value.set(0.34, 0.32, 0.31); U.uHazeK.value = 0;
    // the prop rides in the hands: slid along the camera ray in front of the card, so on screen it stays exactly on them
    const hl = w.a.hand("l", 0), hr = w.a.hand("r", 0), mid = hl.clone().add(hr).multiplyScalar(0.5); const e = w.a.mesh.matrixWorld.elements, R = V(e[0], e[1], e[2]).normalize(), Uu = V(e[4], e[5], e[6]).normalize(), F = V(e[8], e[9], e[10]).normalize(); const pull = (p: THREE.Vector3, d: number) => { const D = p.distanceTo(cam.position), k = (D - d) / D; return { p: cam.position.clone().lerp(p, k), k }; };
    const M = pull(mid, 0.4), size = BASE * SU * CS * M.k; const g = w.mini.g; g.scale.setScalar(size); const roll = -(A.a + tilt * Math.PI / 180); g.quaternion.copy(w.a.mesh.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.06, 0, roll, "ZXY"))).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.62 + 0.3 * Math.sin(t * 0.9) + 0.5 * ss(10, 11.2, t) * (1 - ss(12.4, 13.4, t)), 0))); g.position.copy(M.p).addScaledVector(Uu, -0.012); 
    w.mini.crust(u, white); w.mini.grains(t, u, R, F, size); w.mini.gl.material.opacity = 0.2 * white * (0.85 + 0.15 * Math.sin(t * 2.4));
    [hl, hr].forEach((p, i) => { const h = pull(p, 0.62); w.hands[i].position.copy(h.p); w.hands[i].quaternion.copy(w.a.mesh.quaternion); w.hands[i].scale.setScalar(21 * SU * CS * h.k); });
    w.dust.forEach((s, i) => { const v = u - 0.15 - (i / 22) * 1.7, k = v / 1.3, on = k > 0 && k < 1; s.visible = on; if (on) { s.position.copy(M.p).addScaledVector(R, 0.12 + (1 + rnd(i)) * 0.62 * (1 - Math.exp(-2 * v))).addScaledVector(Uu, 0.1 + 0.22 * rnd(i * 3) * k + 0.05).addScaledVector(F, -0.1 - 0.5 * rnd(i * 5) * k); s.scale.setScalar(0.16 + 0.42 * k); s.material.opacity = 0.42 * Math.sin(Math.PI * Math.min(1, k * 1.6 + 0.05) * 0.5) * (1 - k); } });
    w.glints.forEach((s, i) => { const v = ((t * 0.62 + i * 0.37) % 1), k = Math.sin(Math.PI * v) ** 4 * white; s.visible = k > 0.02; const p = V([0, 0.2, -0.16, 0.3, -0.28][i], [0.68, 0.36, 0.42, 0.16, 0.14][i], [0, 0.24, 0.2, 0.36, 0.34][i]); g.localToWorld(p); s.position.copy(p).addScaledVector(F, 0.05); s.scale.setScalar(0.09 * k); s.material.opacity = 0.7 * k; });
  } else { w.dust.forEach((s) => (s.visible = false)); w.glints.forEach((s) => (s.visible = false)); }
  w.motes.forEach((s, i) => { s.visible = hero; const T0 = 7 + 5 * rnd(i), k = ((t + 20 * rnd(i * 3)) % T0) / T0; s.position.set(-2.4 + 4.8 * k, 0.1 + 0.75 * rnd(i * 5) + 0.15 * Math.sin(t * 1.3 + i), -1.6 + 2.6 * rnd(i * 7)); s.scale.setScalar(0.018 + 0.02 * rnd(i * 9)); s.material.opacity = 0.75 * Math.sin(Math.PI * k); });
  // the real pyramid: cased in white 10.6-12.4, shines, stripped from the top 14.3-17.8 (blocks land in Cairo)
  const strip = cl((t - 14.7) / 2.9); w.world.great.set(ss(10.5, 12.5, t), t < 14.7 ? 0 : t > 18 ? 1 : strip, ss(12.0, 12.8, t) * (1 - ss(14.4, 15.3, t))); w.world.fly.im.visible = t > 14.4 && t < 19.2; w.world.fly.set(t - 14.7, 2.9); w.world.town.set(t < 15.2 ? 0 : cl((t - 15.4) / 2.7));
  const far = !hero, S = 5, c = far ? V(cam.position.x, 0, cam.position.z - 60) : V(0, 0, -1.5); const s = far ? 80 : 7; w.sun.target.position.set(q(c.x, S), 0, q(c.z, S)); if (!far) w.sun.target.position.copy(c); w.sun.position.copy(w.sun.target.position).addScaledVector(SUN_D, 120); w.sun.target.updateMatrixWorld(); const sc = w.sun.shadow.camera; sc.left = -s; sc.right = s; sc.top = s; sc.bottom = -s; sc.near = 10; sc.far = 260; sc.updateProjectionMatrix();
  w.sky.mesh.position.copy(cam.position); };

const Inner: React.FC<{ T: Tex }> = ({ T }) => { const { width, height, fps } = useVideoConfig(); const f = useCurrentFrame(); const { camera, scene, gl } = useThree();
  const w = useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; return build(scene, T); }, [scene, gl, T]);
  const t = f / fps, cam = camera as THREE.PerspectiveCamera; const ov = (getInputProps() as { cam?: { pos: number[]; look: number[]; fov?: number } }).cam; const C = ov ? { pos: V(ov.pos[0], ov.pos[1], ov.pos[2]), look: V(ov.look[0], ov.look[1], ov.look[2]), fov: ov.fov ?? 48 } : spline(t);
  cam.fov = C.fov; cam.aspect = width / height; const high = cam.position.y; void high; cam.near = C.pos.y > 4 ? 1.0 : 0.15; cam.far = 7000; cam.position.copy(C.pos); cam.lookAt(C.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK); w.sun.shadow.camera.layers.enable(NOINK); animate(w, cam, t); return null; };
let H: number | null = null; const hdl = () => H ?? (H = delayRender("textures", { timeoutInMilliseconds: 60000, retries: 3 }));
export const Scene: React.FC = () => { const { width, height } = useVideoConfig(); const [T, setT] = React.useState<Tex | null>(null); const [h] = React.useState(hdl);
  React.useEffect(() => { loadTex().then((x) => { W.loadTexP(x); setT(x); continueRender(h); }).catch((e) => { console.error(String(e)); continueRender(h); }); }, [h]);
  return <AbsoluteFill style={{ background: "#e8d2b0" }}>{T && <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, stencil: false }} camera={{ fov: 47, near: 0.15, far: 7000 }}><Inner T={T} /></ThreeCanvas>}</AbsoluteFill>; };
