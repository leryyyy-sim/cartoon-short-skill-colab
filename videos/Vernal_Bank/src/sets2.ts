// The Great Diamond Hoax - more sets + props: the MULE (rounded cartoon-3D, walking legs), the TIFFANY jeweller's
// counter (New York, evening interior), the cramped LONDON gem shop. Same look: rounded, painted, warm lamp glow at night.
import * as THREE from "three";
import { V, rnd, std, mesh, lathe, roundedBox, glow, pool, signTex } from "./paint";
import type { Tex } from "./paint";
import { makeGem, KINDS } from "./gems";
import type { Gem } from "./gems";

// ---------------- THE MULE (faces +x; local feet at y = 0). legs(t) swings the legs for a walk at `phase` (0..1 per stride)
export const MULE = { SADDLE_Y: 1.18, LEN: 1.45 };
export const makeMule = (T: Tex) => {
  const g = new THREE.Group(); const coat = std({ color: "#a89280", roughness: 0.9 }), dark = std({ color: "#4a3a30", roughness: 0.9 }), muzzle = std({ color: "#c8b4a0", roughness: 0.9 });
  const body = mesh(new THREE.CapsuleGeometry(0.34, 0.8, 8, 20), coat); body.rotation.z = Math.PI / 2; body.position.y = 0.95; body.scale.set(1, 1, 0.82); g.add(body);
  const belly = mesh(new THREE.SphereGeometry(0.33, 16, 12), muzzle); belly.position.set(0, 0.8, 0); belly.scale.set(1.7, 0.6, 0.75); g.add(belly);
  const neck = mesh(new THREE.CapsuleGeometry(0.17, 0.42, 6, 14), coat); neck.position.set(0.62, 1.3, 0); neck.rotation.z = -0.75; g.add(neck);
  const head = new THREE.Group(); head.position.set(0.86, 1.5, 0); g.add(head);
  const skull = mesh(new THREE.CapsuleGeometry(0.15, 0.32, 6, 14), coat); skull.rotation.z = Math.PI / 2 + 0.55; head.add(skull);
  const nose = mesh(new THREE.SphereGeometry(0.15, 14, 10), muzzle); nose.position.set(0.24, -0.15, 0); nose.scale.set(1, 0.9, 0.95); head.add(nose);
  for (const s of [-1, 1]) { const nos = mesh(new THREE.SphereGeometry(0.025, 8, 6), dark); nos.position.set(0.36, -0.15, s * 0.06); head.add(nos);
    const eye = mesh(new THREE.SphereGeometry(0.035, 10, 8), std({ color: "#1a1410", roughness: 0.3 })); eye.position.set(0.06, 0.05, s * 0.13); head.add(eye);
    const ear = mesh(new THREE.CapsuleGeometry(0.05, 0.32, 6, 10), coat); ear.position.set(-0.1, 0.3, s * 0.08); ear.rotation.set(s * 0.25, 0, 0.25); ear.scale.set(1, 1, 0.55); head.add(ear);
    const inr = mesh(new THREE.CapsuleGeometry(0.03, 0.24, 4, 8), muzzle); inr.position.set(-0.08, 0.3, s * 0.1); inr.rotation.set(s * 0.25, 0, 0.25); inr.scale.set(1, 1, 0.4); head.add(inr); }
  const mane = mesh(new THREE.CapsuleGeometry(0.05, 0.5, 4, 10), dark); mane.position.set(0.58, 1.48, 0); mane.rotation.z = -0.75; g.add(mane);
  const tail = new THREE.Group(); tail.position.set(-0.72, 1.05, 0); g.add(tail); const tl = mesh(new THREE.CapsuleGeometry(0.03, 0.5, 4, 8), coat); tl.position.y = -0.25; tail.add(tl); const tuft = mesh(new THREE.SphereGeometry(0.07, 8, 6), dark); tuft.position.y = -0.55; tuft.scale.set(1, 1.6, 1); tail.add(tuft); tail.rotation.z = -0.25;
  // saddle blanket + saddle + halter + lead rope ring
  const blanket = mesh(roundedBox(0.62, 0.04, 0.78, 0.02), std({ color: "#a8322a", roughness: 0.9 })); blanket.position.set(-0.02, 1.27, 0); g.add(blanket);
  const stripe = mesh(roundedBox(0.64, 0.045, 0.1, 0.02), std({ color: "#e8c868" })); stripe.position.set(-0.02, 1.272, 0.3); g.add(stripe); const stripe2 = stripe.clone(); stripe2.position.z = -0.3; g.add(stripe2);
  const saddle = mesh(lathe([[0.0, 0], [0.2, 0.0], [0.22, 0.05], [0.18, 0.08], [0, 0.08]], 20), std({ map: T.wood, color: "#7a4a2a", roughness: 0.6 })); saddle.position.set(-0.02, 1.29, 0); saddle.scale.set(1.2, 1, 1.3); g.add(saddle);
  const horn = mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.12, 8), std({ color: "#5a3420" })); horn.position.set(0.2, 1.4, 0); g.add(horn);
  const halter = mesh(new THREE.TorusGeometry(0.15, 0.015, 6, 18), std({ color: "#5a3420" })); halter.position.set(1.02, 1.42, 0); halter.rotation.set(Math.PI / 2, 0.55, 0); halter.scale.set(1, 0.85, 1); g.add(halter);
  // legs: hip/shoulder pivots, upper + lower + dark hoof
  const legs: THREE.Group[] = [];
  for (const [x, z, front] of [[0.42, 0.17, 1], [0.42, -0.17, 1], [-0.44, 0.17, 0], [-0.44, -0.17, 0]] as [number, number, number][]) {
    const pv = new THREE.Group(); pv.position.set(x, 0.9, z); g.add(pv); const up = mesh(new THREE.CapsuleGeometry(0.09, 0.3, 4, 10), coat); up.position.y = -0.22; pv.add(up);
    const knee = new THREE.Group(); knee.position.y = -0.45; pv.add(knee); const lo = mesh(new THREE.CapsuleGeometry(0.055, 0.3, 4, 10), coat); lo.position.y = -0.18; knee.add(lo);
    const hoof = mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.08, 12), dark); hoof.position.y = -0.4; knee.add(hoof); pv.userData = { knee, front }; legs.push(pv); }
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = true; });
  const walk = (phase: number, k = 1) => { legs.forEach((L, i) => { const ph = phase * Math.PI * 2 + (i === 0 || i === 3 ? 0 : Math.PI); const a = Math.sin(ph) * 0.38 * k; L.rotation.z = a;
      (L.userData.knee as THREE.Group).rotation.z = (L.userData.front ? -1 : 1) * Math.max(0, Math.cos(ph)) * 0.5 * k; });
    body.position.y = 0.95 + Math.abs(Math.sin(phase * Math.PI * 2)) * 0.025 * k; head.rotation.z = Math.sin(phase * Math.PI * 4) * 0.05 * k; tail.rotation.x = Math.sin(phase * Math.PI * 2) * 0.2 * k; };
  return { g, walk, head };
};

// ---------------- the TIFFANY & CO. counter (New York, evening interior: gas lamps glow). local: counter top at y = 1.0
export const makeTiffany = (T: Tex) => {
  const g = new THREE.Group(); const lights: THREE.PointLight[] = []; const brass = std({ color: "#c8963a", metalness: 0.55, roughness: 0.35, emissive: "#3a2208", emissiveIntensity: 0.3 });
  const wallT = signTex(64, 64, (x) => { x.fillStyle = "#3a2418"; x.fillRect(0, 0, 64, 64); });
  const fl = mesh(new THREE.PlaneGeometry(10, 8), std({ map: T.planks2 }), false); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const back = mesh(new THREE.PlaneGeometry(10, 4.2), std({ map: T.panel, color: "#a07858" }), false); back.position.set(0, 2.1, -1.6); g.add(back); void wallT;
  for (let x = -4; x <= 4; x += 1.1) { const pn = mesh(roundedBox(0.9, 1.8, 0.04, 0.03), std({ map: T.panel, color: "#c09070" }), false); pn.position.set(x, 1.4, -1.57); g.add(pn); }
  // the sign: TIFFANY & CO. in gold on black + NEW YORK
  const st = signTex(1024, 256, (x, w, h) => { x.fillStyle = "#14201e"; x.fillRect(0, 0, w, h); x.strokeStyle = "#d8a840"; x.lineWidth = 12; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = "#f0c860"; x.textAlign = "center"; x.font = "bold 120px 'DejaVu Serif', serif"; x.fillText("TIFFANY & CO.", w / 2, 140); x.font = "bold 50px 'DejaVu Serif', serif"; x.fillText("NEW YORK", w / 2, 215); });
  const sg = mesh(new THREE.PlaneGeometry(2.0, 0.5), std({ map: st, emissive: "#ffffff", emissiveMap: st, emissiveIntensity: 0.2 }), false); sg.position.set(0.1, 3.05, -1.55); g.add(sg);
  // glass display counter: dark wood base, glass case with velvet trays of jewels inside, brass trim, black velvet pad on top
  const base = mesh(roundedBox(2.6, 0.62, 0.8, 0.03), std({ map: T.panel, color: "#c89878" })); base.position.set(0, 0.31, 0); g.add(base);
  const vel = mesh(roundedBox(2.4, 0.03, 0.66, 0.01), std({ color: "#1e3a5a", roughness: 0.95 })); vel.position.set(0, 0.64, 0); g.add(vel);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.34, 0.72), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false })); glass.position.set(0, 0.8, 0); g.add(glass);
  for (const [x, z] of [[-1.25, 0.36], [1.25, 0.36], [-1.25, -0.36], [1.25, -0.36]] as [number, number][]) { const e = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), brass); e.position.set(x, 0.8, z); g.add(e); }
  const top = mesh(roundedBox(2.56, 0.03, 0.78, 0.01), brass); top.position.set(0, 0.98, 0); top.visible = false; g.add(top);
  const topG = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.02, 0.72), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.15, roughness: 0.05, depthWrite: false })); topG.position.set(0, 0.98, 0); g.add(topG);
  const gems: Gem[] = [];
  for (let i = 0; i < 14; i++) { const m = makeGem(KINDS[i % KINDS.length], 0.035, 900 + i); m.g.position.set(-1.0 + i * 0.15, 0.67, (rnd(i) - 0.5) * 0.4); g.add(m.g); gems.push(m); }
  const pad = mesh(roundedBox(0.5, 0.02, 0.4, 0.008), std({ color: "#121216", roughness: 1 })); pad.position.set(1.12, 1.0, 0.05); g.add(pad);
  const hero = makeGem("diamond", 0.13, 950); hero.g.position.set(1.12, 1.07, 0.05); g.add(hero.g); gems.push(hero);
  // the loupe on a brass stand with a jointed arm, the lens right over the diamond
  if (false) { const st2 = new THREE.Group(); st2.position.set(-0.25, 1.0, -0.05); g.add(st2); st2.add(mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.03, 20), brass));
    const post = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), brass); post.position.y = 0.18; st2.add(post);
    const arm = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8), brass); arm.rotation.z = Math.PI / 2 - 0.25; arm.position.set(0.17, 0.32, 0.05); st2.add(arm);
    const ring = mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 28), brass); ring.rotation.x = Math.PI / 2 - 0.35; ring.position.set(0.35, 0.24, 0.1); st2.add(ring);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.072, 28), new THREE.MeshStandardMaterial({ color: "#e8f4ff", transparent: true, opacity: 0.18, roughness: 0.02, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false })); lens.rotation.x = -Math.PI / 2 - 0.35 + Math.PI; lens.position.copy(ring.position); st2.add(lens); }
  // teal gift boxes with white ribbons
  for (const [x, z, s, r] of [[0.3, 0.1, 0.16, 0.3], [0.5, -0.15, 0.12, -0.2], [-0.75, 0.05, 0.13, 0.5]] as [number, number, number, number][]) { const bx = new THREE.Group(); bx.position.set(x, 1.0, z); bx.rotation.y = r; g.add(bx);
    const b = mesh(roundedBox(s, s * 0.75, s, 0.01), std({ color: "#81d8d0", roughness: 0.6 })); b.position.y = s * 0.375; bx.add(b);
    for (const ry of [0, Math.PI / 2]) { const rb = mesh(new THREE.BoxGeometry(s + 0.004, s * 0.75 + 0.004, 0.02), std({ color: "#ffffff" })); rb.position.y = s * 0.375; rb.rotation.y = ry; bx.add(rb); }
    const bow = mesh(new THREE.TorusGeometry(0.025, 0.008, 6, 12), std({ color: "#ffffff" })); bow.position.y = s * 0.75 + 0.01; bx.add(bow); }
  // gas wall lamps, warm pools
  for (const x of [-2.2, 2.2]) { const sc = new THREE.Group(); sc.position.set(x, 2.4, -1.5); g.add(sc); const gb = new THREE.Mesh(lathe([[0.03, 0], [0.06, 0.04], [0.075, 0.1], [0.07, 0.15], [0.06, 0.17]], 16), new THREE.MeshStandardMaterial({ color: "#ffcf80", emissive: "#e8902a", emissiveIntensity: 1.2, side: THREE.DoubleSide })); gb.position.z = 0.12; sc.add(gb);
    const gl = glow("#ffb050", 0.7, 0.45); gl.position.set(0, 0.08, 0.14); sc.add(gl); const L = new THREE.PointLight("#ffb060", 3, 6, 1.5); L.position.set(0, 0.1, 0.5); sc.add(L); lights.push(L); }
  const key = new THREE.PointLight("#ffd8a8", 8, 5, 1.3); key.position.set(0.9, 1.9, 0.8); g.add(key); lights.push(key);
  const pl = pool(1.2, "#ffc070", 0.3); pl.position.set(1.12, 1.0 + 0.012, 0.05); g.add(pl);
  return { g, lights, gems, hero };
};

// ---------------- the LONDON GEM SHOP (cramped, dusty, gas-lit; night). local: counter top y = 0.95, counter front faces +z
export const makeLondon = (T: Tex) => {
  const g = new THREE.Group(); const lights: THREE.PointLight[] = []; const brass = std({ color: "#c8963a", metalness: 0.5, roughness: 0.4, emissive: "#3a2208", emissiveIntensity: 0.3 });
  const fl = mesh(new THREE.PlaneGeometry(9, 7), std({ map: T.planks2, color: "#c8b0a0" }), false); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const wallM = std({ map: T.plaster, color: "#8a9a88", roughness: 0.95 });
  const back = mesh(new THREE.PlaneGeometry(9, 4), wallM, false); back.position.set(0, 2, -1.7); g.add(back);
  const ceil = mesh(new THREE.PlaneGeometry(9, 9), std({ map: T.planks2, color: "#8a7060" }), false); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.6, 2.5); g.add(ceil);
  for (let x = -3; x <= 3; x += 1.5) { const bm = mesh(roundedBox(0.18, 0.2, 9, 0.03), std({ map: T.wood, color: "#6a4a30" })); bm.position.set(x, 3.5, 2.5); g.add(bm); }
  for (const s of [-1, 1]) { const sw = mesh(new THREE.PlaneGeometry(7, 4), wallM, false); sw.position.set(s * 3.2, 2, 1.8); sw.rotation.y = -s * Math.PI / 2; g.add(sw); }
  // shelves crammed with glass jars of cheap gems, ledgers, a dusty clock
  const jarM = new THREE.MeshStandardMaterial({ color: "#e8f0e8", transparent: true, opacity: 0.35, roughness: 0.1 }); const gems: Gem[] = [];
  for (const y of [1.25, 1.85, 2.45]) { const sh = mesh(roundedBox(3.2, 0.05, 0.4, 0.01), std({ map: T.wood, color: "#8a5a3a" })); sh.position.set(0.95, y, -1.5); g.add(sh);
    for (let i = 0; i < 6; i++) { const x = -0.3 + i * 0.52 + rnd(i + y * 7) * 0.1; if (rnd(i * 3 + y * 11) > 0.75) { const bk = mesh(roundedBox(0.08, 0.28, 0.24, 0.01), std({ color: ["#6a2a22", "#2a3e5a", "#4a5a2e"][i % 3] })); bk.position.set(x, y + 0.165, -1.5); g.add(bk); continue; }
      const jar = mesh(lathe([[0.0, 0], [0.09, 0], [0.1, 0.04], [0.1, 0.22], [0.07, 0.26], [0.07, 0.29], [0, 0.29]], 18), jarM, false); jar.position.set(x, y + 0.025, -1.45); g.add(jar);
      const lid = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 18), brass); lid.position.set(x, y + 0.33, -1.45); g.add(lid);
      for (let k = 0; k < 5; k++) { const m = makeGem(KINDS[(i + k + Math.round(y * 3)) % KINDS.length], 0.04, 1000 + i * 10 + k + Math.round(y * 100), k === 0); m.g.position.set(x + (rnd(k + i) - 0.5) * 0.1, y + 0.06 + k * 0.03, -1.45 + (rnd(k * 2 + i) - 0.5) * 0.08); g.add(m.g); gems.push(m); } } }
  // the shop window (night fog outside), gas lamp on a bracket
  // the shop window in the back wall: foggy London night outside, a gas lamp glowing in the fog, little panes
  const fogT = signTex(256, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#4a5a72"); gr.addColorStop(1, "#8a8e98"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    const lg = x.createRadialGradient(170, 90, 4, 170, 90, 90); lg.addColorStop(0, "rgba(255,220,150,1)"); lg.addColorStop(0.2, "rgba(255,190,110,0.6)"); lg.addColorStop(1, "rgba(255,180,100,0)"); x.fillStyle = lg; x.fillRect(0, 0, w, h);
    x.fillStyle = "rgba(40,40,50,0.8)"; x.fillRect(166, 100, 8, 156); x.fillStyle = "rgba(60,62,74,0.55)"; x.fillRect(0, 150, 120, 106); x.fillRect(200, 170, 56, 86);
    for (let i = 0; i < 30; i++) { x.fillStyle = "rgba(220,224,232,0.12)"; x.beginPath(); x.arc(rnd(i) * w, rnd(i + 3) * h, 20 + rnd(i + 7) * 40, 0, 7); x.fill(); } });
  const win = mesh(new THREE.PlaneGeometry(1.5, 1.6), std({ map: fogT, emissive: "#ffffff", emissiveMap: fogT, emissiveIntensity: 0.55 }), false); win.position.set(-1.75, 1.6, -1.68); g.add(win);
  for (const [dx, dy, w, h] of [[0, 0, 0.06, 1.62], [-0.76, 0, 0.08, 1.7], [0.76, 0, 0.08, 1.7], [0, 0.82, 1.6, 0.08], [0, -0.82, 1.6, 0.08], [0, 0, 1.6, 0.05], [0, 0.4, 1.6, 0.04], [0, -0.4, 1.6, 0.04]] as [number, number, number, number][]) { const f = mesh(roundedBox(w, h, 0.06, 0.01), std({ color: "#3a2a1e" })); f.position.set(-1.75 + dx, 1.6 + dy, -1.65); g.add(f); }
  const sT = signTex(1024, 200, (x, w, h) => { x.fillStyle = "#1e2a24"; x.fillRect(0, 0, w, h); x.strokeStyle = "#d8a840"; x.lineWidth = 10; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = "#f0c860"; x.font = "bold 88px 'DejaVu Serif', serif"; x.textAlign = "center"; x.fillText("GEMS - LONDON", w / 2, 132); });
  const sg = mesh(new THREE.PlaneGeometry(2.0, 0.39), std({ map: sT, emissive: "#ffffff", emissiveMap: sT, emissiveIntensity: 0.18 }), false); sg.position.set(-0.55, 2.95, -1.66); g.add(sg);
  const lampG = new THREE.Group(); lampG.position.set(1.6, 2.5, -1.62); g.add(lampG);
  { const gb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 14), new THREE.MeshStandardMaterial({ color: "#ffe8c0", emissive: "#ffa850", emissiveIntensity: 1.4 })); gb.position.z = 0.25; lampG.add(gb);
    const arm = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.25, 6), brass); arm.rotation.x = Math.PI / 2; arm.position.z = 0.12; lampG.add(arm); const gl = glow("#ffb060", 1.0, 0.5); gl.position.z = 0.25; lampG.add(gl); }
  const L = new THREE.PointLight("#ffb060", 3.5, 7, 1.4); L.position.set(1.4, 2.4, -1.0); g.add(L); lights.push(L);
  const L2 = new THREE.PointLight("#ffb868", 3, 5, 1.4); L2.position.set(-0.8, 2.6, 1.2); g.add(L2); lights.push(L2);
  // a hanging oil lamp over the counter
  { const hl = new THREE.Group(); hl.position.set(0, 2.2, 0.0); g.add(hl); const ch = mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.6, 4), brass); ch.position.y = 0.8; hl.add(ch);
    const sh = mesh(lathe([[0.0, 0.2], [0.05, 0.19], [0.22, 0.02], [0.24, 0.0]], 20), std({ color: "#2e4a3a", side: THREE.DoubleSide })); hl.add(sh);
    const gb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshStandardMaterial({ color: "#fff0c8", emissive: "#ffb050", emissiveIntensity: 2.2 })); gb.position.y = 0.02; hl.add(gb); const gl = glow("#ffb868", 0.7, 0.5); hl.add(gl);
    const L3 = new THREE.PointLight("#ffbe70", 3.5, 4, 1.4); L3.position.y = -0.1; hl.add(L3); lights.push(L3); }
  // the counter: worn wood, brass edge, a small scale, a scoop of cheap gems, the dealer's coin dish
  const counter = new THREE.Group(); g.add(counter);
  { const cb = mesh(roundedBox(1.7, 0.92, 0.7, 0.03), std({ map: T.panel, color: "#d0a888" })); cb.position.set(0, 0.46, -0.1); counter.add(cb);
    const ct = mesh(roundedBox(1.8, 0.05, 0.78, 0.02), std({ map: T.wood, color: "#a87850" })); ct.position.set(0, 0.945, -0.1); counter.add(ct);
    for (let i = 0; i < 3; i++) { const pnl = mesh(roundedBox(0.45, 0.6, 0.03, 0.02), std({ map: T.panel, color: "#e0b898" })); pnl.position.set(-0.55 + i * 0.55, 0.46, 0.26); counter.add(pnl); }
    const sc = new THREE.Group(); sc.position.set(0.55, 0.97, -0.3); counter.add(sc); sc.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.02, 14), brass)); const p2 = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 6), brass); p2.position.y = 0.11; sc.add(p2);
    const bm = mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.24, 6), brass); bm.rotation.z = Math.PI / 2; bm.position.y = 0.22; sc.add(bm);
    for (const s2 of [-1, 1]) { const pan = mesh(new THREE.SphereGeometry(0.045, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), brass); pan.position.set(s2 * 0.12, 0.13, 0); sc.add(pan); }
    const dish = mesh(lathe([[0, 0], [0.08, 0], [0.1, 0.025]], 18), brass); dish.position.set(0.15, 0.97, 0.12); counter.add(dish); }
  counter.scale.x = 0.62;
  return { g, lights, gems, counter };
};
export { V };
