// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
import { HAIR_SECOND } from "./hair_second";
import { HAIR_MAIN } from "./hair_main";
import { HAIR_FEMALE } from "./hair_female";
import { HAIR_GIRL } from "./hair_girl";
import { HAIR_GRANDPA } from "./hair_grandpa";
import { HAIR_BOY } from "./hair_boy";
export const INK = "#121014"; // reference: near-black heavy outlines (was plum #241726)
export const SKIN = "#f3dfc4"; // non-cast extras / old videos; the recurring cast uses CAST_SKIN (warm peach, approved sheet)
const WHITE = "#ffffff";
const MOUTH = "#6e1420"; // dark red mouth interior
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.74, 0.64, 0.7]; // round, ball-like shading: cooler, darker shadow side
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];
const HEAD_K = 0.84;
/** recurring cast proportions, measured on the approved sheet: head ~1.7x the torso width, legs ~0.94x the head width */
const CAST_HEAD_K = 1.065, CAST_LEG_K = 0.72, CAST_TORSO_K = 0.86, CAST_TW = 0.74;
/** recurring cast look (approved sheet wins): warm peach skin with only a faint warmer-peach edge (no grey / brown /
 *  purple), bold outlines, flat shirt colour, big ball hands, chunky rounded shoes */
export const CAST_SKIN = "#fbc8a3";
const CAST_SKIN_EDGE = "#f6b993", CAST_OW = 3.7, CAST_HAND = 7.2, CAST_ARM = 4.9, CAST_LEG = 7.2;

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; tie?: string; collar?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build;
  /** windbreaker: a diagonal colour panel and a second stripe across the torso (1990s shell jacket) */
  panel?: string; panel2?: string; plain?: boolean;
  /** jogger: sleeveless tank top (skin at the neck + arm holes) and shorts over the bottom of the torso / thighs */
  tank?: boolean; shorts?: string; badge?: string; vest?: string;
  /** recurring cast: hair style ("soft" default, "spiky" = the main character's messy spikes, "slick" = swept back), an open
   *  zip-up hoodie (its colour; jacket = the T-shirt colour under it) with a bolt on the tee, jeans, gold trim */
  hairStyle?: "soft" | "spiky" | "slick" | "parted" | "curly" | "long" | "bob" | "female" | "bald" | "bun" | "girl" | "boy" | "wavy" | "cloud"; hoodie?: string; bolt?: string; jeans?: string; trim?: string;
  /** a sewn-on number patch on the chest pocket (prison uniforms) */
  patch?: boolean;
  /** recurring cast identity (approved sheet v2): "friendly" = the main character's dot eyes + arched brows and wide,
   *  flat-topped head; "smug" = the second character's half-closed eyes + heavy brows and taller egg head */
  face?: "friendly" | "smug";
  /** leg length multiplier (the second character is a little taller) */
  legK?: number;
  /** a uniform cap (this colour) worn ON TOP of the cast's own hair: fringe, sides and back hair stay visible */
  capOnHair?: string;
  /** a civilian hat worn ON TOP of the cast's own hair (hair stays visible under it): 1920s fedora or cloche */
  hatOnHair?: { kind: "fedora" | "cloche" | "hardhat" | "baseball" | "beanie" | "cowboy" | "visor" | "explorer"; col: string; band?: string };
  /** Little Explorer (Cheops Pyramid 2026-12-28): BIG round eyes with this iris colour (gaze = look + lookY), freckles + rosy cheeks,
   *  a chunky braided-knit scarf (two rolls + one swinging tail) */
  bigEyes?: string; freckles?: string; knitScarf?: string;
  /** Bank That Got Richer (2026-11-17): a cowboy's NECKERCHIEF / bandana (this colour) tied round the neck, point down the chest */
  bandana?: string;
  /** Bank That Got Richer (2026-11-17): a five-point lawman's STAR badge (this colour) pinned on the chest */
  star?: string;
  /** Bank That Got Richer (2026-11-17): a small BOW TIE (this colour) at the collar */
  bowtie?: string;
  /** Bank Vault (2026-11-16): vertical PAJAMA stripes (this colour) over the jacket colour */
  stripes?: string;
  /** Bank Vault (2026-11-16): a small black DOMINO MASK across the eyes (eyes show through the holes) */
  mask?: string;
  /** Parachute Fail (2026-11-15): an open-face SKYDIVING HELMET (this colour) that REPLACES the hair: smooth dome over the
   *  crown, ear pieces down the sides, a soft rubber edge round the face opening, chin strap; back view = the full dome */
  /** PAINTED CAST character test (not approved; never use in a video until the user picks it) */
  painted?: boolean;
  /** Disney Frogman (2026-11-19): a black neoprene DIVING HOOD (this colour) that REPLACES the hair: snug dome over the whole
   *  head with a centre seam, an oval face opening from the brow to just under the mouth, rolling down into the neck; back
   *  view = the whole hood with the seam. Pair with goggles (clear dive mask) + mittens + gloves (mitten colour). */
  diveHood?: string;
  /** dive FINS on the feet (blade colour): front view = splayed duck-foot blades, side view / run = long blades off the toes */
  fins?: string;
  skyHelmet?: string;   // "3d" = draw nothing (a real 3D helmet shell is mounted on the card)
  /** clear skydiving GOGGLES pulled down over the eyes (strap colour): two rounded clear lenses with a dark rim, the
   *  eyes stay readable through them, a strap running back into the helmet */
  goggles?: string;
  /** thin rectangular glasses (frame colour) on the cast face */
  glasses?: string;
  /** Shop with a Cop (2026-11-10), the channel's first woman: lashes + soft blush on the cast face */
  lady?: boolean;
  /** lady only: false = no cheek blush (the FEMALE cast member, like her sheet) */
  blush?: boolean;
  /** quilted puffer coat (the jacket colour, puffier torso, horizontal quilting, zip) */
  puffer?: boolean;
  /** a knitted scarf round the neck with one tail hanging down the chest (stripe colour scarf2) */
  scarf?: string; scarf2?: string;
  /** Lighthouse (2026-11-16): chunky wool FISHERMAN'S sweater (the jacket colour): cable-knit rope columns, ribbed hem,
   *  and a thick ROLLED NECK at the chin */
  fisherman?: boolean;
  /** black MITTEN hands like the new Grandpa sheet (2026-11-16): a rounded mitt along the forearm + a thumb */
  mittens?: boolean;
  /** a shoulder bag: strap across the body, bag at the hip */
  purse?: string;
  /** Grid Down (2026-11-14): military backpack in green woodland digital camo (this base colour) worn on the back:
   *  sticks out past the body in front views, olive webbing shoulder straps + chest strap with a black buckle over the
   *  chest, the full pack with pouches in back views */
  pack?: string;
  /** GRANDMA (2026-11-14): an open cardigan (this colour) over the top (jacket colour); use with dress = the skirt colour */
  cardigan?: string;
  /** pullover hoodie: kangaroo front pocket, no zip line (use with hoodie = jacket colour) */
  pocket?: boolean;
  /** gloves: the round ball hands drawn in this colour with a bold black outline (white gloves = pushers, waiters) */
  gloves?: string;
  /** a state trooper's campaign hat (this colour) ON TOP of the hair */
  campaign?: string;
  /** slim trouser legs in this colour (no waistband band on the shirt): the cast's plain base outfit */
  trousers?: string;
  /** Soldier's Meal (2026-11-15): Marine Corps woodland MARPAT utilities (MCCUU): pixel camo blouse (pointed collar, olive
   *  tee at the neck, two slanted flapped chest pockets, black EGA on the left pocket, Corporal chevrons on both collar
   *  points, sleeves rolled above the elbow), wide camo trousers bloused over coyote boots. Any cast member. */
  marpat?: boolean;
  /** the Marine eight-point utility cover in MARPAT, worn ON the hair (black EGA on the front) */
  cover8?: boolean;
  /** the cover pulled LOW: its brim hides the eyes (face kept secret), drawn over the face */
  coverLow?: boolean;
  /** two low pigtails with hair ties of this colour (Lily, kids) */
  pigtails?: string;
  /** colour of the FEMALE traced hair tie (default purple) */
  hairTie?: string;
  /** a small heart (this colour) on the shirt front */
  heart?: string;
  /** a bib apron over the dress / shirt (this colour), e.g. the diner cashier */
  apron?: string;
  /** Wishing Well (2026-11-17): an open FLANNEL shirt-jacket in this colour with plaid checks (flannel2 = check colour),
   *  collar points, buttons + a chest pocket; the jacket colour (with stripes = pyjama top) shows in the opening */
  flannel?: string; flannel2?: string;
  /** Wishing Well: pencils sticking out of the apron's bib pocket (pencil colour) */
  pencils?: string;
  /** Shovel Seller (2026-11-17): a buttoned WAISTCOAT (this colour) showing down the middle of an open coat (the jacket
   *  colour = the coat): shirt V + tie at the neck, folded coat lapels, three waistcoat buttons, pointed hem. 1800s suits. */
  waistcoat?: string;
  /** Christmas Robber (2026-11-19, refs/robber_character_sheet.jpg): a big full BEARD + curled moustache in this colour (white)
   *  covering the cheeks and jaw down past the chin; use with hairStyle "cloud" (big puffy white hair, white bushy brows, no glasses) */
  beard?: string;
  /** Christmas Robber (2026-11-19): an open WINTER COAT in this colour over the top (jacket colour = the sweater): wide fold-down
   *  collar, buttons + buttonholes, flap pockets, hem below the hips; back view = the whole coat + a hood lying on the shoulders */
  coat?: string;
  /** Christmas Robber v3 (2026-11-19, user): a SHORT SCRUFFY untrimmed beard + moustache (this colour, grey-white) that follows the
   *  jaw like a few weeks of growth, a little uneven - NOT a big round Santa beard. No glasses / wrinkles with it. */
  scruff?: string;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const inPoly = (poly: P2[], x: number, y: number) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(0.55 * r0 / r1, base); gr.addColorStop(1, shadow); // lab: soft ramp, no hard terminator
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(0.3, base); gr.addColorStop(1, shadow); // lab: soft gradient
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

// ---- MARPAT woodland digital camo (Soldier's Meal): one pixel tile, drawn as a fill pattern anchored to the body part ----
export const MARPAT_COLS = ["#b09a6a", "#5e5f3e", "#87683f", "#2e2c26"];   // light khaki-green, medium green, coyote brown, near-black
let CAMO_TILE: HTMLCanvasElement | null = null;
const camoTile = () => {
  if (CAMO_TILE) return CAMO_TILE;
  const N = 48, c = document.createElement("canvas"); c.width = N; c.height = N; const g = c.getContext("2d")!;
  const h = (x: number, y: number, k: number) => { const v = Math.sin(((x % N) + N) % N * 12.9898 + (((y % N) + N) % N) * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  // value noise at blotch scale (periodic over the tile), 4 colours by threshold, a few loose pixels
  const vn = (x: number, y: number, s: number, k: number) => { const X = Math.floor(x / s), Y = Math.floor(y / s), fx = x / s - X, fy = y / s - Y, M = N / s;
    const a = h(X % M * s, Y % M * s, k), b = h(((X + 1) % M) * s, Y % M * s, k), cc = h(X % M * s, ((Y + 1) % M) * s, k), d = h(((X + 1) % M) * s, ((Y + 1) % M) * s, k);
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return (a * (1 - sx) + b * sx) * (1 - sy) + (cc * (1 - sx) + d * sx) * sy; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const n = 0.55 * vn(x, y, 6, 1) + 0.45 * vn(x, y, 3, 2) + (h(x, y, 3) - 0.5) * 0.22;
    const n2 = 0.7 * vn(x, y, 4, 5) + 0.3 * h(x, y, 7);
    const col = n2 > 0.68 ? 3 : n < 0.4 ? 1 : n < 0.58 ? 0 : n2 < 0.3 ? 1 : 2;
    g.fillStyle = MARPAT_COLS[col]; g.fillRect(x, y, 1, 1);
  }
  CAMO_TILE = c; return c;
};
/** fill a shape with MARPAT pixels of `px` canvas units, anchored at (ox, oy) so the pattern moves with the part */
export const camoFill = (p: Pen, pts: P2[], ox: number, oy: number, px: number) => {
  const g = p.g, pat = g.createPattern(camoTile(), "repeat")!;
  const [ax, ay] = p.P(ox, oy); pat.setTransform(new DOMMatrix([px, 0, 0, px, ax, ay]));
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  p.path(pts, true); g.fillStyle = pat; g.fill(); g.imageSmoothingEnabled = sm;
};
/** a short fat limb (trouser leg, sleeve) as a closed outline along a polyline, half-width w */
const fatLimb = (c: P2[], w0: number, w1: number): P2[] => {
  const L: P2[] = [], R: P2[] = [];
  c.forEach((q, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)]; let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const w = w0 + (w1 - w0) * (i / (c.length - 1)); L.push([q[0] + nx * w, q[1] + ny * w]); R.push([q[0] - nx * w, q[1] - ny * w]); });
  return [...L, ...R.reverse()];
};
/** tiny black Eagle, Globe and Anchor */
const ega = (p: Pen, x: number, y: number, s: number) => {
  p.ell(x, y, 2.6 * s, 2.6 * s, "#141414", 0);
  p.stroke([[x - 4.4 * s, y - 3.4 * s], [x - 1.2 * s, y - 2.6 * s]], 1.2 * s, "#141414"); p.stroke([[x + 4.4 * s, y - 3.4 * s], [x + 1.2 * s, y - 2.6 * s]], 1.2 * s, "#141414");
  p.dot(x, y - 3.6 * s, 1.1 * s, "#141414");
  p.stroke([[x, y + 1.5 * s], [x, y + 5 * s]], 1.1 * s, "#141414"); p.arc(x, y + 3.6 * s, 2.4 * s, 1.6 * s, 20, 160, 1.1 * s, "#141414");
  p.stroke([[x - 1.6 * s, y - 0.6 * s], [x + 1.6 * s, y + 0.6 * s]], 0.7 * s, "#6a6a62");
};
/** Corporal insignia: two chevrons over crossed rifles (small black metal) */
const cplPin = (p: Pen, x: number, y: number, s: number) => {
  for (const k of [0, 2.2]) p.stroke([[x - 3 * s, y + k * s], [x, y - 2.4 * s + k * s], [x + 3 * s, y + k * s]], 1.1 * s, "#121212");
  p.stroke([[x - 2.6 * s, y + 5.6 * s], [x + 2.6 * s, y + 3.6 * s]], 0.8 * s, "#121212"); p.stroke([[x - 2.6 * s, y + 3.6 * s], [x + 2.6 * s, y + 5.6 * s]], 0.8 * s, "#121212");
};
/** the eight-point utility cover in MARPAT, sitting ON the hair; front: short stiff brim + black EGA */
export const cover8 = (p: Pen, cx: number, hc: number, H: Blob, ow: number, facing: number, back: boolean, low = false) => {
  // user's Marine sheet: a tall-ish crown sitting ON the head (top a little wider than the band, flat top with cut
  // corners), a short stiff brim sticking out at the front, a black EGA on the front of the crown
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, yb = crown + (low ? 0.36 : 0.27) * HH, sx = 3 * u * facing;
  const wb = 0.45 * W, wt = 0.49 * W, ht = 0.32 * HH, ch = 8 * u;
  const body: P2[] = [[cx - wb + sx, yb], [cx - wt + sx, yb - ht + ch], [cx - wt + ch + sx, yb - ht], [cx + wt - ch + sx, yb - ht], [cx + wt + sx, yb - ht + ch], [cx + wb + sx, yb]];
  camoFill(p, body, cx - 30 * u, yb - ht, 2.3 * u);
  p.clip(body, () => { p.band([[cx - wt, yb - 0.07 * HH], [cx + wt, yb - 0.07 * HH]], "rgba(30,26,18,0.3)", 0.02 * HH, 0);   // the band seam
    p.band([[cx - wt, yb - 0.01 * HH], [cx + wt, yb - 0.01 * HH]], "rgba(30,26,18,0.18)", 0.03 * HH, 0); });
  p.poly(body, null, ow);
  for (const k of [-0.3, 0.3]) p.stroke([[cx + k * W + sx, yb - ht + 1 * u], [cx + k * W * 0.96 + sx, yb - ht + 9 * u]], 1.2 * u, "rgba(20,18,12,0.5)");   // the crown's folded points
  if (!back) {
    const bx = cx + sx * 1.6, br: P2[] = [[bx - 0.5 * W, yb - 2 * u], [bx + 0.5 * W, yb - 2 * u], [bx + 0.47 * W, yb + 0.07 * HH], [bx + 0.25 * W, yb + 0.12 * HH], [bx - 0.25 * W, yb + 0.12 * HH], [bx - 0.47 * W, yb + 0.07 * HH]];   // short stiff brim, wider than the band
    p.poly([[bx - 0.36 * W, yb + 0.06 * HH], [bx + 0.36 * W, yb + 0.06 * HH], [bx + 0.3 * W, yb + 0.1 * HH], [bx - 0.3 * W, yb + 0.1 * HH]], "rgba(60,30,20,0.18)", 0);   // soft brim shadow on the forehead
    camoFill(p, br, cx - 30 * u, yb, 2.3 * u); p.poly(br, "rgba(20,16,8,0.32)", ow * 0.85);   // the brim: a shade darker (it faces down)
    p.stroke([[bx - 0.36 * W, yb + 0.02 * HH], [bx + 0.36 * W, yb + 0.02 * HH]], 1.2 * u, "rgba(255,250,220,0.35)");
    ega(p, cx + sx * 1.3, yb - 0.5 * ht, 1.9 * u);
  }
};
/** two low pigtails with hair ties, hanging below the ears at both sides (behind the head) */
const pigtails = (p: Pen, col: string, tie: string, cx: number, hc: number, H: Blob, ow: number, facing: number, wig: number) => {
  const u = (2 * H.a) / 100;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.92 * H.a + facing * 3 * u, y0 = hc + 0.2 * H.b, sw = wig * 5 * u;
    const tail: P2[] = [[x0 - s * 8 * u, y0 - 4 * u], [x0 + s * 14 * u, y0], [x0 + s * 24 * u + sw, y0 + 0.5 * H.b], [x0 + s * 20 * u + sw, y0 + 0.95 * H.b], [x0 + s * 9 * u + sw, y0 + 0.8 * H.b], [x0 + s * 1 * u, y0 + 0.35 * H.b]];
    p.poly(tail, col, ow * 0.85);
    p.stroke([[x0 + s * 8 * u, y0 + 0.2 * H.b], [x0 + s * 13 * u + sw, y0 + 0.55 * H.b]], 1.6 * u, shade(col, 0.7));
    p.ell(x0 + s * 13 * u, y0 + 0.22 * H.b, 6 * u, 4.5 * u, tie, ow * 0.6);
  }
};
const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** GRANDPA's BUSHY grey eyebrow (user 18:26): a lumpy tufted grey shape with the bold ink outline, a few hair flicks */
export const bushyBrow = (p: Pen, x: number, by: number, side: number, dI: number, dO: number, u: number, col: string, arc = false) => {
  const a: P2 = [x - side * 7.5 * u, by + dI * u + 1 * u], b: P2 = [x + side * 11.5 * u, by + dO * u + 1.5 * u];
  const top: P2[] = [], bot: P2[] = [];
  for (let i = 0; i <= 14; i++) { const t = i / 14, bx = a[0] + (b[0] - a[0]) * t, byy = a[1] + (b[1] - a[1]) * t - (arc ? 3.2 : 1.6) * Math.sin(Math.PI * t) * u;
    top.push([bx, byy - (2.6 + 2.2 * Math.sin(Math.PI * t) + 1.0 * Math.abs(Math.sin(t * Math.PI * 3.5))) * u]); bot.push([bx, byy + (1.8 + 0.8 * Math.sin(Math.PI * t)) * u]); }
  const poly = [...top, ...bot.reverse()]; p.poly(poly, col, 2.3 * u);
  for (const t of [0.25, 0.55, 0.82]) { const q = top[Math.round(t * 14)]; p.stroke([[q[0] - side * 1.5 * u, q[1] + 2.5 * u], [q[0] + side * 1.8 * u, q[1] - 0.8 * u]], 1.3 * u, shade(col, 0.6)); }
};
/** black mitten hand (new Grandpa sheet): an egg-shaped mitt pointing along the forearm (from e to h) with a thumb bump */
export const mitten = (p: Pen, e: P2, h: P2, r: number, col = INK) => {
  const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, vx = -uy, vy = ux;
  const pts: P2[] = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    const rl = r * (ca > 0 ? 1.45 : 1.05), rw = r * 1.08; pts.push([h[0] + ux * (ca * rl + 0.25 * r) + vx * sa * rw, h[1] + uy * (ca * rl + 0.25 * r) + vy * sa * rw]); }
  const tx = h[0] + ux * 0.1 * r + vx * 1.05 * r, ty = h[1] + uy * 0.1 * r + vy * 1.05 * r;
  if (col !== INK) {   // coloured mitt (blue dive gloves): ink rim round mitt + thumb, a soft darker palm side
    p.ell(tx, ty, 0.55 * r, 0.55 * r, col, 0.32 * r); p.poly(pts, col, 0.32 * r); p.ell(tx, ty, 0.42 * r, 0.42 * r, col, 0);
    p.stroke([[h[0] + ux * 0.9 * r - vx * 0.5 * r, h[1] + uy * 0.9 * r - vy * 0.5 * r], [h[0] + ux * 1.2 * r + vx * 0.1 * r, h[1] + uy * 1.2 * r + vy * 0.1 * r]], 0.14 * r, shade(col, 0.6));
    return; }
  p.poly(pts, col, 0);
  p.ell(tx, ty, 0.55 * r, 0.55 * r, col, 0);
};
/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "worried" | "puzzled" | "awe" | "sly" | "angry" | "happy" | "grit" | "yawn" | "firm" | "alarm" | "gross" | "strain" | "startled" | "focus" | "eager" | "blow" | "puff" | "curious";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "OBig" | "wave" | "teeth" | "lick" | "open" | "openBig" | "pucker";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind; arc = curved brows */
type FaceDef = { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK; arc?: boolean };
const FACE: Record<Expr, FaceDef> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  sly: { eye: ["lid", "slit"], brow: [3, -5], mouth: "smirk" },
  angry: { eye: ["dot", "dot"], brow: [7, -5], mouth: "frown" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "smirk" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  worried: { eye: ["dot", "dot"], brow: [-4, 3], mouth: "frown" },
  puzzled: { eye: ["dot", "small"], brow: [-5, 1], mouth: "wave" },
  awe: { eye: ["dot", "dot"], brow: [-6, -4], mouth: "smile" },
  happy: { eye: ["dot", "dot"], brow: [-3, -3], mouth: "open" },
  grit: { eye: ["dot", "dot"], brow: [7, -5], mouth: "teeth" },          // gritted teeth: angry brows over a clenched grin
  yawn: { eye: ["dash", "dash"], brow: [2, -1], mouth: "OBig" },
  firm: { eye: ["dot", "dot"], brow: [3, 3], mouth: "dash" },
  alarm: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "o" },          // Grid Down: alarmed, small tense "o" (never the big O)
  startled: { eye: ["shock", "shock"], brow: [-8, -7], mouth: "dash" },
  eager: { eye: ["dot", "dot"], brow: [6, -3], mouth: "smirk" },       // Teleport Heist: excited-nervous, focused eyes, brows down, tight grin (mouth closed)
  focus: { eye: ["squeeze", "squeeze"], brow: [6, -2], mouth: "dash" },     // Teleport Heist: eyes squeezed shut in concentration, mouth closed      // Bank That Got Richer (user 11-17 09:17): shock acted with eyes + brows, MOUTH CLOSED
  strain: { eye: ["shock", "shock"], brow: [2, -5], mouth: "frown" },   // Lighthouse: hauling hard, wide-eyed, mouth set (never open)
  blow: { eye: ["lid", "lid"], brow: [-2, 0], mouth: "pucker" },          // blowing softly: lips rounded, eyes half closed
  puff: { eye: ["dot", "dot"], brow: [-4, -3], mouth: "dash", arc: true },   // a deep breath held: round cheeks, mouth shut
  curious: { eye: ["dot", "dot"], brow: [-8, 1], mouth: "smirk" },          // one brow up, a small knowing smile
  gross: { eye: ["squeeze", "squeeze"], brow: [5, 1], mouth: "lick" },     // Grid Down: grossed out, eyes scrunched, tongue slightly out             // stern but clear: open dot eyes, flat lowered brows, flat mouth          // a sleepy yawn: eyes shut, mouth wide open (Alcatraz Ch1 night patrol)
};
/** the recurring cast's own expression sets (approved sheet v2); anything not listed falls back to FACE */
const CAST_FACE: Record<"friendly" | "smug", Partial<Record<Expr, FaceDef>>> = {
  friendly: {                                   // main character: dot eyes, arched brows
    neutral: { eye: ["dot", "dot"], brow: [0, 0], mouth: "dash", arc: true },
    smile: { eye: ["dot", "dot"], brow: [-1, -1], mouth: "smirk", arc: true },
    happy: { eye: ["dot", "dot"], brow: [-3, -3], mouth: "open", arc: true },
    laugh: { eye: ["happy", "happy"], brow: [-4, -4], mouth: "openBig", arc: true },
    nervous: { eye: ["dot", "dot"], brow: [-4, 3], mouth: "wave" },
    angry: { eye: ["dot", "dot"], brow: [7, -5], mouth: "frown" },
    shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "OBig" },
    sly: { eye: ["dot", "lid"], brow: [2, -4], mouth: "smirk" },
  },
  smug: {                                       // second character: half-closed eyes, heavy brows, smirk
    neutral: { eye: ["lid", "lid"], brow: [1.5, -1.5], mouth: "dash" },           // flat, smug, tilted slightly inward
    smile: { eye: ["lid", "lid"], brow: [1.5, -2.5], mouth: "smirk" },
    sly: { eye: ["lid", "lid"], brow: [1.5, -2.5], mouth: "smirk" },
    happy: { eye: ["lid", "lid"], brow: [1.5, -1.5], mouth: "open" },             // flat, smug, tilted slightly inward
    laugh: { eye: ["lid", "lid"], brow: [1.5, -1.5], mouth: "openBig" },
    nervous: { eye: ["lid", "lid"], brow: [-1, 1], mouth: "teeth" },
    angry: { eye: ["dot", "dot"], brow: [7, -5], mouth: "frown" },                // only angry slants down: two clean strokes over dot eyes
    shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "OBig" },
  },
};
const faceDef = (expr: Expr, face?: "friendly" | "smug"): FaceDef => (face && CAST_FACE[face][expr]) || FACE[expr] || FACE.neutral;
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const kind0 = (k: EyeK) => k === "happy" || k === "squeeze" || k === "spiral";
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

/** Little Explorer: a BIG round eye. White ball, coloured iris that follows the gaze, two highlights, a bold upper lid; open 0..1 closes it. */
const bigEye = (p: Pen, x: number, ey: number, u: number, side: number, look: number, col: string, skin: string, open: number, wide: number) => {
  const rx = 11.6 * u * wide, ry = 13.2 * u * wide;
  if (open < 0.12) { p.arc(x, ey - 1 * u, rx, 6 * u, 20, 160, 3.8 * u); p.stroke([[x + side * rx * 0.94, ey + u], [x + side * (rx + 3.4 * u), ey - u]], 2.6 * u); return; }
  const ball = ellPts(x, ey, rx, ry), ix = x + look * 4 * u - side * 0.8 * u, iy = ey + LOOKY * 4.2 * u, r = 7.7 * u;
  const top = ey - ry + 2 * ry * (1 - open);
  p.poly(ball, WHITE, 0);
  p.clip(ball, () => {
    p.ell(x, ey - ry * 0.85, rx * 1.1, ry * 0.5, "rgba(120,100,110,0.22)", 0);
    p.ell(ix, iy, r, r * 1.08, shade(col, 0.5), 0); p.ell(ix, iy + 0.5 * u, r * 0.84, r * 0.9, col, 0);
    p.ell(ix, iy + 3.2 * u, r * 0.58, r * 0.42, mix(col, "#ffd9a0", 0.4), 0); p.ell(ix, iy, r * 0.5, r * 0.55, INK, 0);
    p.dot(ix - 2.6 * u, iy - 3 * u, 2.5 * u, "#ffffff"); p.dot(ix + 2.7 * u, iy + 2.8 * u, 1.2 * u, "rgba(255,255,255,0.85)");
    if (open < 0.99) p.poly([[x - rx * 1.3, ey - ry * 1.3], [x + rx * 1.3, ey - ry * 1.3], [x + rx * 1.3, top], [x, top + 1.6 * u], [x - rx * 1.3, top]], skin, 0);
  });
  p.poly(ball, null, 2.4 * u);
  if (open < 0.99) { const k = Math.sqrt(Math.max(0, 1 - ((top - ey) / ry) ** 2)) * rx; p.stroke([[x - k, top], [x, top + 1.6 * u], [x + k, top]], 3.6 * u); }
  else p.arc(x, ey, rx, ry, 198, 342, 4.2 * u);
};
const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string, thinLid = false) => {
  const dn = look >= 9 ? 1 : 0; if (dn) { look -= 10; ey += 4.5 * u; }   // look >= 9: eyes looking DOWN (look - 10 sideways)
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); if (PAINTED) p.dot(lx - 1.2 * u, ey - 2 * u, 1.3 * u, "#ffffff"); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], thinLid ? 0.7 * lw : lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u);
      if (PAINTED) { p.ell(x, ey - 3 * u, 10 * u, 6 * u, "rgba(120,130,150,0.25)", 0, 180, 360); }
      p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u); if (PAINTED) p.dot(lx - side * 1.5 * u - 1 * u, ey + 0.3 * u, 1.1 * u, "#ffffff");
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "pucker": p.ell(mx, my - u, 3.4 * u, 3.8 * u, MOUTH, 2.6 * u); for (const s of [-1, 1]) p.arc(mx + s * 4 * u, my - u, 4.5 * u, 5 * u, s > 0 ? -35 : 145, s > 0 ? 35 : 215, 1.7 * u, "rgba(150,78,48,0.8)"); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 2.6 * u); p.clip([[mx - 12 * u, my + 6 * u], [mx + 12 * u, my + 6 * u], [mx + 12 * u, my + 14 * u], [mx - 12 * u, my + 14 * u]], () => p.ell(mx, my + 10 * u, 6 * u * k, 4.5 * u, TONGUE, 0)); p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, null, 2.6 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
    case "OBig": {                             // the sheet's big shocked mouth: tall, rounder at the bottom, pink tongue
      const rx = 12.5 * u * k, ry = 12 * u, y = my + 1 * u;
      const d = ellPts(mx, y, rx, ry).map(([x, yy]) => [x + (x - mx) * 0.22 * (yy - y) / ry, yy] as P2);   // wider at the bottom
      p.poly(d, "#2a0b10", 0);                                                       // dark top
      p.clip(d, () => p.ell(mx, y + 0.95 * ry, 0.95 * rx, 0.55 * ry, "#e04b58", 0)); // red tongue
      p.poly(d, null, 3 * u);
      break;
    }
    case "open": case "openBig": {             // open "D" mouth, dark red inside with a pink tongue, no teeth
      const rx = (kind === "open" ? 15 : 17) * u * k, ry = (kind === "open" ? 13 : 15) * u, y = my - 3 * u;
      const d = ellPts(mx, y, rx, ry, 0, 180);
      p.poly(d, MOUTH, 0);
      p.clip(d, () => p.ell(mx, y + ry, 0.62 * rx, 0.42 * ry, TONGUE, 0));
      p.poly(d, null, 3 * u);
      break;
    }
  }
};

/** talking mouth (alive cast): simple open shapes, level 1 small .. 3 wide; flatter top, round bottom, dark red inside,
 *  pink tongue from level 2, the same 3u outline as the other open mouths */
const talkMouth = (p: Pen, lvl: number, mx: number, my: number, u: number) => {
  const [rw, rh] = ([[0, 0], [5.5, 1.7], [6.5, 2.2], [7.2, 2.4]] as const)   // CALM TALK (user 11-13): small, never wide open
  [clamp(Math.round(lvl), 0, 3)];
  const rx = rw * u, ry = rh * u, y = my - 1.5 * u + 0.25 * ry;
  const d = ellPts(mx, y, rx, ry).map(([x, yy]) => [x, yy < y ? y - (y - yy) * 0.6 : yy] as P2);
  p.poly(d, MOUTH, 0);
  if (lvl >= 2) p.clip(d, () => p.ell(mx, y + 0.9 * ry, 0.62 * rx, 0.45 * ry, TONGUE, 0));
  p.poly(d, null, 3 * u);
};


// ---- Christmas Robber (2026-11-19, videos/Christmas_Robber/refs/robber_character_sheet.jpg): big puffy white CLOUD hair + full beard
/** points along a scalloped (cloud-edged) ellipse from angle a0 to a1 (canvas coords, y down), nb bumps bulging outward */
const scallop = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, nb: number, amp: number, per = 6): P2[] => {
  const pts: P2[] = []; const N = nb * per;
  for (let i = 0; i <= N; i++) { const k = i / N, a = a0 + (a1 - a0) * k, f = (k * nb) % 1, r = 1 + amp * Math.sin(Math.PI * f) - amp * 0.5;
    pts.push([cx + rx * r * Math.cos(a), cy + ry * r * Math.sin(a)]); }
  return pts;
};
/** CLOUD hair: "behind" = the big puffy mass behind the head (sides + top), "front" = the cap over the crown with a lumpy
 *  fringe line across the forehead (covers the ears like the sheet), "back" = the whole back of the head (back view) */
const cloudHair = (p: Pen, col: string, cx: number, hc: number, H: Blob, ow: number, part: "behind" | "front" | "back", facing: number) => {
  const a = H.a, b = H.b, sh = shade(col, 0.82), str = shade(col, 0.72), ox = cx + facing * 0.05 * a, oy = hc - 0.1 * b, RX = 1.2 * a, RY = 1.13 * b;
  if (part === "behind" || part === "back") {
    const blob = scallop(ox, part === "back" ? hc - 0.02 * b : oy, RX, part === "back" ? 1.2 * b : RY, 0, Math.PI * 2, 15, 0.075);
    p.shadedFill(blob, col, sh, -Math.PI / 4, 1.1 * a, 0.4); p.poly(blob, null, ow);
    if (part === "back") for (let i = 0; i < 6; i++) { const x0 = cx - 0.7 * a + i * 0.28 * a, y0 = hc - 0.75 * b + (i % 2) * 0.2 * b;
      p.stroke(curve([x0, y0], [x0 + 0.12 * a, y0 + 0.35 * b], [x0 - 0.05 * a, y0 + 0.75 * b], 10), 0.022 * a * 2, str); }
    return; }
  // front cap: the outer scalloped edge over the top (same curve as the mass behind) + a lumpy fringe across the forehead
  const outer = scallop(ox, oy, RX, RY, 0.4, -Math.PI - 0.4, 12, 0.075);
  const fx = cx + facing * 0.1 * a, fy = hc - 0.4 * b, fr: P2[] = [];
  fr.push([cx - 0.95 * a, hc + 0.32 * b], [cx - 0.84 * a, hc + 0.02 * b], [fx - 0.74 * a, fy + 0.06 * b]);
  const nb = 5; for (let i = 0; i <= nb * 6; i++) { const k = i / (nb * 6), x = fx - 0.74 * a + 1.48 * a * k, f = (k * nb) % 1; fr.push([x, fy + 0.06 * b + 0.13 * b * Math.sin(Math.PI * f) - 0.08 * b * Math.sin(Math.PI * k)]); }
  fr.push([cx + 0.84 * a, hc + 0.02 * b], [cx + 0.95 * a, hc + 0.32 * b]);
  const cap = [...outer, ...fr];
  p.shadedFill(cap, col, sh, -Math.PI / 4, 1.1 * a, 0.4);
  p.stroke(outer, ow); p.stroke(fr, ow * 0.8);
  for (const [x0, y0, dx] of [[-0.55, -0.85, 0.2], [-0.15, -0.95, 0.25], [0.3, -0.88, 0.2], [0.62, -0.62, 0.12], [-0.85, -0.45, 0.1]] as number[][])
    p.stroke(curve([cx + x0 * a, hc + y0 * b], [cx + (x0 + dx) * a, hc + (y0 + 0.12) * b], [cx + (x0 + 0.05) * a, hc + (y0 + 0.3) * b], 10), 0.045 * a, str);
};
/** the full white beard (sheet): from the cheeks under the eyes round the jaw to well below the chin, cloud-edged, with curls */
const beardFront = (p: Pen, bx: number, cy: number, u: number, col: string) => {
  const outer = scallop(bx, cy + 27 * u, 50 * u, 48 * u, Math.PI + 0.32, -0.32, 12, 0.07);
  const top: P2[] = [[bx + 47 * u, cy + 12 * u], [bx + 40 * u, cy + 19 * u], [bx + 30 * u, cy + 24 * u], [bx + 18 * u, cy + 26 * u], [bx + 8 * u, cy + 24 * u], [bx, cy + 25 * u], [bx - 8 * u, cy + 24 * u], [bx - 18 * u, cy + 26 * u], [bx - 30 * u, cy + 24 * u], [bx - 40 * u, cy + 19 * u], [bx - 47 * u, cy + 12 * u]];
  const poly = [...outer, ...top];
  p.shadedFill(poly, col, shade(col, 0.8), -Math.PI / 4, 45 * u, 0.35); p.stroke(outer, 3.2 * u); p.stroke(top, 1.8 * u, shade(col, 0.55));
  const c2 = shade(col, 0.7);
  for (const [x, y, s] of [[-30, 44, 1], [-14, 58, -1], [6, 64, 1], [22, 52, -1], [34, 36, 1], [-38, 30, -1], [-2, 46, 1]] as number[][])
    p.stroke(curve([bx + x * u, cy + y * u], [bx + (x + 4 * s) * u, cy + (y + 5) * u], [bx + x * u, cy + (y + 10) * u], 8), 1.6 * u, c2);
};
/** the curled white moustache over the mouth (two puffy lobes, tips turned up) */
const moustacheB = (p: Pen, mx: number, cy: number, u: number, col: string) => {
  for (const s of [-1, 1]) { const pts: P2[] = [];
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), rx = 12 * u, ry = (sa < 0 ? 6 : 5) * u;
      const x = ca * rx, y = sa * ry - 2.2 * u * (ca * s > 0 ? ca * ca : 0); pts.push([mx + s * 11 * u + x, cy + 29 * u + y]); }
    p.poly(pts, col, 2.4 * u); p.stroke(curve([mx + s * 4 * u, cy + 28 * u], [mx + s * 11 * u, cy + 30 * u], [mx + s * 18 * u, cy + 27 * u], 8), 1.3 * u, shade(col, 0.7)); }
};
/** SCRUFFY short beard (Christmas Robber v3): a band of short uneven grey-white growth along the jaw and chin, ragged edges,
 *  little hatch strokes for texture; the mouth sits in it, the cheeks above stay skin. bx = feature centre, cx = head centre */
const scruffFront = (p: Pen, bx: number, cx: number, cy: number, u: number, col: string) => {
  const R = (i: number) => Math.sin(i * 12.9898) * 43758.5453 % 1;
  const outer: P2[] = [], inner: P2[] = [];
  for (let i = 0; i <= 26; i++) { const a = 0.18 + (Math.PI - 0.36) * (i / 26), j = 1 + 0.035 * Math.abs(R(i + 3));   // along the jaw, a hair outside the head line
    outer.push([cx + 51 * u * Math.cos(a) * j + (bx - cx) * 0.4, cy + 2 * u + 47 * u * Math.sin(a) * j]); }
  const ip: P2[] = [[46, 12], [40, 19], [31, 26], [20, 31], [9, 33], [0, 33.5], [-9, 33], [-20, 31], [-31, 26], [-40, 19], [-46, 12]];
  ip.forEach(([x, y], i) => inner.push([bx + x * u, cy + y * u + (i % 2 ? 1.6 : -0.6) * u]));
  inner.reverse();
  const poly = [...outer, ...inner];
  p.shadedFill(poly, col, shade(col, 0.82), -Math.PI / 4, 40 * u, 0.3);
  p.stroke(outer, 2.6 * u); p.stroke(inner, 1.3 * u, shade(col, 0.6));
  const hc = shade(col, 0.62);
  for (let i = 0; i < 26; i++) { const k = (i + 0.5) / 26, a = 0.25 + (Math.PI - 0.5) * k, r1 = 42 + 6 * Math.abs(R(i * 7)), x = cx + (bx - cx) * 0.4 + r1 * u * Math.cos(a), y = cy + 2 * u + r1 * 0.94 * u * Math.sin(a);
    if (y < cy + 20 * u) continue; p.stroke([[x, y], [x + (R(i * 3) - 0.5) * 3 * u, y + 3.2 * u]], 1.1 * u, hc); }
};
/** short scruffy moustache over the mouth: a low ragged band, a little uneven, no curl */
const scruffMoustache = (p: Pen, mx: number, cy: number, u: number, col: string) => {
  const c2 = shade(col, 0.9), top: P2[] = [], bot: P2[] = [];
  for (let i = 0; i <= 14; i++) { const k = i / 14, x = mx + (k - 0.5) * 32 * u, arch = Math.sin(Math.PI * k);
    top.push([x, cy + 23.5 * u - 3 * u * arch]); bot.push([x, cy + 25.5 * u + 2 * u * arch - (k > 0.45 && k < 0.55 ? 1 : 0) * u]); }
  const poly = [...top, ...bot.reverse()]; p.poly(poly, c2, 1.8 * u);
  for (let i = 1; i < 14; i += 2) { const q2 = top[i]; p.stroke([[q2[0], q2[1] + 0.8 * u], [q2[0] - 0.8 * u, q2[1] + 3.2 * u]], 1.0 * u, shade(col, 0.6)); }
};
/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, face?: "friendly" | "smug", talk = 0) => {
  const F0 = faceDef(expr, face), sad = ["worried", "pained", "nervous", "shock", "alarm", "angry"].includes(expr);
  // kids sheet GIRL: soft ARCHED brows on every non-sad face (never slanted down = cross)
  const F = GIRLF && !sad ? { ...F0, arc: true, brow: [Math.min(F0.brow[0], F0.brow[1], -1), Math.min(F0.brow[0], F0.brow[1], -1)] as [number, number] } : F0;
  const u = W / 100, fx = cx + 7 * u * facing, bw = face === "smug" ? 6.2 : 5;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy + 5 * u;   // features a little lower so the brows sit under the fringe
  if (MASK && face) {   // domino mask: one band across both eyes with pointed tips, eye holes cut in skin colour (eyes drawn on top)
    const m: P2[] = []; const L = 27 * u, T0 = 9.5 * u;
    for (let i = 0; i <= 20; i++) { const a = -L + (2 * L * i) / 20, k = Math.abs(a) / L; m.push([fx + a, ey - T0 * (1 - 0.35 * k * k) - (k > 0.85 ? (k - 0.85) * 18 * u : 0)]); }
    for (let i = 20; i >= 0; i--) { const a = -L + (2 * L * i) / 20, k = Math.abs(a) / L; m.push([fx + a, ey + T0 * (1 - 0.55 * k * k) - (Math.abs(a) < 4 * u ? 3 * u : 0)]); }
    p.poly(m, MASK, 2.2 * u);
    for (const side of [-1, 1]) p.ell(fx + side * ex, ey, 7.2 * u, 6.2 * u, skin, 0);
  }
  if (BIGEYE && face) {
    const exB = 16.4 * u, eyB = ey - 0.5 * u, puff = expr === "puff";
    for (const side of [-1, 1]) {
      const x = fx + side * exB, cxk = fx + side * 25 * u, cyk = cy + 23.5 * u;
      p.ell(cxk, cyk, (puff ? 11 : 8.5) * u, (puff ? 8 : 5.6) * u, "rgba(236,104,84,0.26)", 0); if (puff) p.arc(cxk + side * u, cyk, 9.5 * u, 8 * u, side > 0 ? -55 : 125, side > 0 ? 65 : 235, 2.2 * u, "rgba(150,78,48,0.75)");
      if (FRECK) for (const [a, b, k] of [[-6, -2.6, 1.25], [-1.5, 1.6, 1.4], [3, -3.2, 1.15], [6, 1.4, 1.2], [-3.5, 4.6, 1]]) p.dot(cxk + side * a * u, cyk + b * u, k * u, FRECK);
      const kd = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
      if (kind0(kd)) { eye(p, kd, x, eyB, 1.25 * u, side, look, skin); }
      else bigEye(p, x, eyB, u, side, look, BIGEYE, skin, kd === "dash" ? 0 : kd === "slit" ? 0.35 : kd === "lid" || kd === "shockHalf" ? 0.6 : 1, kd === "shock" ? 1.08 : 1);
      const [dI, dO] = F.brow, by = eyB - (kd === "shock" ? 19.5 : 18.5) * u;
      if (F.arc || kd === "shock") p.arc(x, by + dI * 0.7 * u + 3 * u, 8.5 * u, 3.8 * u, 200, 340, 4.6 * u, "#3a2114");
      else taper(p, [x - side * 6.5 * u, by + dI * 0.7 * u], [x + side * 9.5 * u, by + dO * 0.7 * u], 5 * u, 3 * u, "#3a2114");
    }
    if (FRECK) for (const [a, b] of [[-4, 17], [0.5, 19], [4.5, 16.6]]) p.dot(fx + a * u, cy + b * u, 1.1 * u, FRECK);
  } else for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, face && kind !== "shock" && kind !== "shockHalf" ? 1.18 * u : u, side, look, skin, face === "smug");   // cast: the sheet's bigger eyes
    const [dI, dO] = F.brow, by = ey - (face === "smug" ? 18 : 16) * u;   // smug: a clear gap between brows and eyes
    const bi = face ? 6 : 8.5, bo = face ? 10.5 : 8.5;                       // cast: inner ends kept apart (never an X)
    if (BROWG) { const sh = kind === "shock" || kind === "shockHalf"; bushyBrow(p, x, by - (sh ? 4 : 1) * u, side, sh ? -2 : dI, sh ? -2 : dO, u, BROWG, F.arc && !sh); }
    else if (kind === "shock" || kind === "shockHalf") { p.arc(x, by - 3 * u, 9 * u, 3 * u, 200, 340, 4 * u); }
    else if (F.arc) { p.arc(x, by + dI * u + 3 * u, 8 * u, 3.6 * u, 200, 340, (BROWG ? 6.4 : 4.2) * u); if (BROWG) p.arc(x, by + dI * u + 3 * u, 8 * u, 3.6 * u, 205, 335, 2.8 * u, BROWG); }
    else { const wa = (face === "smug" && expr !== "angry" ? 3.8 : bw) * u * (PAINTED ? 1.35 : 1) * (BROWG ? 1.5 : 1), wb = (face ? 3 : 2.5) * u * (PAINTED ? 1.3 : 1) * (BROWG ? 1.5 : 1);
      taper(p, [x - side * bi * u, by + dI * u], [x + side * bo * u, by + dO * u], wa, wb);
      if (BROWG) taper(p, [x - side * (bi - 1) * u, by + dI * u], [x + side * (bo - 1.2) * u, by + dO * u], wa * 0.45, wb * 0.4, BROWG); }
  }
  if (LADY && face) for (const side of [-1, 1]) {           // the first woman: two lashes at the outer top of each eye + soft blush
    const x = fx + side * ex, kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    const big = kind === "shock" || kind === "shockHalf" ? 1.75 : 1, shut = kind === "dash" || kind === "happy" || kind === "squeeze";
    const y0 = ey - (shut ? 1.5 : 5.2 * big) * u, lk = GIRLF ? 0.6 : 1;   // the girl: small lashes like her sheet
    p.stroke([[x + side * 2.8 * big * u, y0], [x + side * (2.8 + 4.7 * lk) * big * u, y0 - 4.5 * lk * u]], 2.1 * u);
    p.stroke([[x + side * 0.6 * big * u, y0 - 0.8 * u], [x + side * (0.6 + 3 * lk) * big * u, y0 - (0.8 + 5.4 * lk) * u]], 2.1 * u);
    if (BLUSH) p.ell(x + side * 5 * u, ey + 14 * u, 7.5 * u, 4.2 * u, "rgba(236,112,112,0.32)", 0);
  }
  if (GLASSES && face) {                                    // thin rectangular glasses over the eyes (clerk)
    for (const side of [-1, 1]) { const x = fx + side * ex; p.poly([[x - 9.5 * u, ey - 6.5 * u], [x + 9.5 * u, ey - 6.5 * u], [x + 9 * u, ey + 6 * u], [x - 9 * u, ey + 6 * u]], null, 2.4 * u); }
    p.stroke([[fx - ex + 9.5 * u, ey - 3 * u], [fx + ex - 9.5 * u, ey - 3 * u]], 2.2 * u, GLASSES);
  }
  const mx = cx + 8 * u * facing, my = cy + 26 * u;
  if (BEARD && face) beardFront(p, mx, cy, u, BEARD);
  if (SCRUFF && face) scruffFront(p, mx, cx, cy, u, SCRUFF);
  if (BROWG && face && !BEARD && !SCRUFF) {                                       // GRANDPA (user 18:26): soft outline wrinkles + small round wire-rimmed glasses
    const wc = "rgba(150,78,48,0.8)";
    for (const side of [-1, 1]) { const x = fx + side * ex;
      for (const [dy, ex2] of [[-4.5, 16.5], [0, 17.5], [4.5, 16.5]]) p.stroke([[x + side * 12 * u, ey + dy * 0.25 * u], [x + side * ex2 * u, ey + dy * u]], 1.6 * u, wc);   // crow's feet
      p.stroke(curve([x - 4.5 * u, ey + 7.2 * u], [x, ey + 9.6 * u], [x + 4.5 * u, ey + 7.2 * u], 8), 1.5 * u, wc);                                             // soft crease under the eye
      p.stroke(curve([mx + side * 14 * u, my - 12 * u], [mx + side * 18.5 * u, my - 3 * u], [mx + side * 15 * u, my + 5 * u], 10), 1.8 * u, wc); }            // smile lines
    for (const side of [-1, 1]) { const x = fx + side * ex; p.ell(x, ey, 9.6 * u, 9.6 * u, "rgba(255,255,255,0.10)", 0); p.ell(x, ey, 9.6 * u, 9.6 * u, null, 2.3 * u);
      p.stroke([[x + side * 9.6 * u, ey - 1.5 * u], [x + side * 21 * u, ey - 3.5 * u]], 2 * u); }                                                                // rims + temples
    p.stroke(curve([fx - ex + 9.4 * u, ey - 1 * u], [fx, ey - 4.5 * u], [fx + ex - 9.4 * u, ey - 1 * u], 8), 2.1 * u);                                             // bridge
  }
  const myB = BEARD && face ? my + 9 * u : SCRUFF && face ? my + 3 * u : my;
  if (talk > 0) talkMouth(p, talk, mx, myB, u); else mouth(p, F.mouth, mx, myB, u, F.mouth === "teeth" ? 0.7 : 1);
  if (BEARD && face) moustacheB(p, mx, cy, u, BEARD);
  if (SCRUFF && face) scruffMoustache(p, mx, cy, u, SCRUFF);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") { const sx = cx + 40 * u * (facing || 1), sy = cy - 20 * u;   // a big sweat drop
    p.poly([[sx, sy - 9 * u], [sx + 5 * u, sy + 1 * u], [sx + 4 * u, sy + 5 * u], [sx, sy + 7 * u], [sx - 4 * u, sy + 5 * u], [sx - 5 * u, sy + 1 * u]], "#9fd4ff", 1.6 * u); }
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false,
  face?: "friendly" | "smug") => {
  const u = W / 100, F = faceDef(expr, face), ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};


/** ELDERLY CAST (user 2026-11-14, references/user_refs/cast_grandpa_grandma_2026-11-14.png (OLD, REPLACED 2026-11-16 by cast_grandpa_grandma_2026-11-16.png: new full-hair Grandpa; re-trace)):
 *  "bald" = GRANDPA: bald top with two forehead wrinkles, lumpy grey ear tufts on both sides (also from behind: a low
 *  grey horseshoe); "bun" = GRANDMA: the soft grey hair cap swept to one side + a round bun on top. */
const lump = (cx: number, cy: number, rx: number, ry: number, seed: number, n = 7): P2[] => {
  const out: P2[] = [];
  for (let i = 0; i < n * 6; i++) { const a = (i / (n * 6)) * Math.PI * 2, k = 1 + 0.13 * Math.abs(Math.sin(a * n * 0.5 + seed)); out.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  return out;
};
export const elderHair = (p: Pen, style: "bald" | "bun", col: string, cx: number, hc: number, H: Blob, light: number, ow: number, mode: "behind" | "front" | "back", facing = 0) => {
  const u = (2 * H.a) / 100, R = (pts: P2[]) => rotPts(pts, H.rot, cx, hc), dk = shade(col, 0.68);
  if (style === "bun") {
    if (mode === "front") return;
    const bx = cx - 0.12 * H.a - facing * 0.08 * H.a, by = hc - 1.02 * H.b;
    const b = R(lump(bx, by, 0.34 * H.a, 0.3 * H.b, 1.3, 5));
    p.shadedFill(b, col, mul(col, SH_FELT), light, 0.4 * H.a, 0.35); p.poly(b, null, ow);
    p.stroke(R(curve([bx - 0.2 * H.a, by - 0.05 * H.b], [bx, by - 0.2 * H.b], [bx + 0.22 * H.a, by + 0.02 * H.b], 8)), 1.8 * u, dk);
    return;
  }
  if (mode === "behind") return;
  for (const s of [-1, 1]) {   // ear tufts: lumpy grey clouds over the head edge at ear height
    if (mode === "front" && facing && s === facing) { /* far side partly hidden: draw smaller */ }
    const sm = mode === "front" && facing && s === facing ? 0.75 : 1;
    const tx = cx + s * 0.93 * H.a, ty = hc - 0.08 * H.b;
    const t = R(lump(tx, ty, 0.2 * H.a * sm, 0.3 * H.b * sm, s + 2, 6));
    p.shadedFill(t, col, mul(col, SH_FELT), light, 0.3 * H.a, 0.35); p.poly(t, null, ow);
    p.stroke(R(curve([tx - s * 0.06 * H.a, ty - 0.15 * H.b], [tx + s * 0.04 * H.a, ty], [tx - s * 0.03 * H.a, ty + 0.16 * H.b], 6)), 1.6 * u, dk);
  }
  if (mode === "back") {        // from behind: bald crown, the tufts stay at the sides (no band across the head)
    void 0;
  } else {                      // two soft forehead wrinkles
    const wc = shade("#fbc8a3", 0.62);
    p.stroke(R(curve([cx - 0.3 * H.a, hc - 0.66 * H.b], [cx + facing * 0.05 * H.a, hc - 0.71 * H.b], [cx + 0.3 * H.a, hc - 0.66 * H.b], 8)), 1.5 * u, wc);
    p.stroke(R(curve([cx - 0.24 * H.a, hc - 0.57 * H.b], [cx + facing * 0.05 * H.a, hc - 0.62 * H.b], [cx + 0.24 * H.a, hc - 0.57 * H.b], 8)), 1.5 * u, wc);
  }
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.pigtails && o.hat === "hair") pigtails(p, o.hair!, o.pigtails, cx, hc, H, ow, 0, 0);
  if (o.hat === "hair" && o.hairStyle === "curly") { curlyHair(p, o.hair!, cx, hc, H, light, ow * 0.85, "behind"); return; }
  if (o.hat === "hair" && (o.hairStyle === "bun" || o.hairStyle === "bald")) { if (!BACKV) elderHair(p, o.hairStyle, o.hair!, cx, hc, H, light, ow * 0.85, "behind"); return; }
  if (o.hat === "hair" && o.hairStyle === "female" && !side) {   // the traced ear (skin), under the head outline
    if (BACKV) return;
    const A = H.a, B = H.b, ear = rotPts(HAIR_FEMALE.ear.map(([x, y]) => [cx + x * A, hc + y * B] as P2), H.rot, cx, hc);
    p.poly(ear, o.skin ?? CAST_SKIN, ow * 0.85); return;
  }
  if (o.hat === "hair" && (o.hairStyle === "long" || o.hairStyle === "bob") && !side) { longHair(p, o.hair!, cx, hc, H, light, ow * 0.9, "behind", 0, 0, undefined, o.hairStyle === "bob"); return; }
  if (o.hat === "hair" && o.hairStyle === "bun") {   // GRANDMA (user drawing 2026-11-14): a round bun on top, behind the hair cap
    const bx = cx + 0.12 * H.a, by = hc - H.b * 1.02, bun: P2[] = [];
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; const r = 1 + 0.035 * Math.sin(a * 3 + 1); bun.push([bx + Math.cos(a) * 0.36 * H.a * r, by + Math.sin(a) * 0.3 * H.b * r]); }
    const rb = rotPts(bun, H.rot, cx, hc);
    p.shadedFill(rb, o.hair!, mul(o.hair!, SH_FELT), light, H.a * 0.4, 0.35);
    p.clip(rb, () => { const dk = shade(o.hair!, 0.68); p.stroke(rotPts(curve([bx - 0.22 * H.a, by + 0.05 * H.b], [bx - 0.02 * H.a, by - 0.2 * H.b], [bx + 0.24 * H.a, by - 0.02 * H.b], 10), H.rot, cx, hc), 1.8 * (H.a / 50), dk);
      p.stroke(rotPts(curve([bx + 0.05 * H.a, by - 0.27 * H.b], [bx + 0.2 * H.a, by - 0.18 * H.b], [bx + 0.16 * H.a, by - 0.02 * H.b], 8), H.rot, cx, hc), 1.6 * (H.a / 50), dk); });
    p.poly(rb, null, ow * 0.9); return;
  }
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

/** the recurring cast's heads (approved sheet v2): slightly uneven and hand-drawn, never perfect circles. Fixed shapes
 *  (own seed, no scene seed) so each face reads the same in every video.
 *  friendly (main character): a bit wider at the cheeks, flatter on top. smug (second character): egg-shaped (narrower chin), as tall as wide like the sheet. */
const castHead = (H: Blob, face: "friendly" | "smug"): Blob => face === "friendly"
  ? { ...H, b: H.a * 0.97, nTop: 2.3, nBot: 2.05, egg: 0.07, asym: 0.035 + 0.3 * H.asym, rot: rad(-2.5), noise: 0.016, seed: 5 }
  : { ...H, b: H.a * 1.0, nTop: 1.95, nBot: 2.15, egg: -0.07, asym: -0.03 + 0.3 * H.asym, rot: rad(2), noise: 0.016, seed: 9 };

/** front / three-quarter hair of the recurring cast, TRACED from the approved sheet by trace_hair.py (hair_main.ts =
 *  "spiky", the main character's chunky rounded tufts; hair_second.ts = "slick", the second character's swept quiff with
 *  loose strands): the sheet's brown area plus every black shape of it, mapped onto this head. Never redrawn by hand. */
/** SOFT 3D SHADING (alive cast, opt-in `soft` 0..1): subtle round shading painted INSIDE a shape, under its ink
 *  outline, so the drawing stays hand-drawn: a soft warm shadow on the side away from the key light (multiply,
 *  ~13 % at the far edge), an optional gentle highlight on the lit side (heads; screen, ~22 %, no glow outside the
 *  shape) and a faint warm rim just inside the edge on the shadow side. `light` = canvas angle the key light comes FROM.
 *  Set per drawing by bodyFront / bodyRun (module state: drawing is synchronous). */
let SOFT = 0;
const TIE_COL = "#a27cc8";
let TIE_NOW = TIE_COL;
let GIRLF = false;
/** Little Explorer: big iris eyes, freckles, vertical gaze */
let BIGEYE: string | null = null, FRECK: string | null = null, LOOKY = 0;
/** NEW GRANDPA (sheet 2026-11-16): grey eyebrows with a black outline */
let BROWG: string | null = null;
/** Christmas Robber: full beard colour (null = none) */
let BEARD: string | null = null;
let SCRUFF: string | null = null;
let LADY = false, BLUSH = true, BACKV = false, GLASSES: string | undefined = undefined, MASK: string | undefined = undefined;
/** PAINTED CAST test style (Parachute Fail 2026-11-15, NOT approved): same design, shaded hair/skin/eyes, thinner outline */
let PAINTED = false;
const soft3d = (p: Pen, pts: P2[], light: number, R: number, hi = false, ow = 0, rim = true) => {
  if (SOFT <= 0) return;
  const g = p.g, k = SOFT, n = pts.length, lx = Math.cos(light), ly = Math.sin(light);
  let cx = 0, cy = 0; for (const [x, y] of pts) { cx += x / n; cy += y / n; }
  p.clip(pts, () => {
    const P = (x: number, y: number) => p.P(x, y);
    const fill = (gr: CanvasGradient, op: GlobalCompositeOperation) => { g.globalCompositeOperation = op; g.fillStyle = gr; p.path(pts, true); g.fill(); g.globalCompositeOperation = "source-over"; };
    // shadow side: radial falloff centred toward the light
    const [sx, sy] = P(cx + lx * 0.5 * R, cy + ly * 0.5 * R), sh = g.createRadialGradient(sx, sy, 0, sx, sy, 1.55 * R);
    sh.addColorStop(0, "rgb(255,255,255)"); sh.addColorStop(0.5, "rgb(255,255,255)");
    const [dr, dg, db] = hi || !rim ? [34, 50, 52] : [36, 38, 42];                    // skin / hair: warm; clothes: neutral (no mauve on grey)
  sh.addColorStop(1, `rgb(${Math.round(255 - dr * k)},${Math.round(255 - dg * k)},${Math.round(255 - db * k)})`);
    fill(sh, "multiply");
    if (hi) {                                                                // a gentle highlight high on the lit side
      const [hx, hy] = P(cx + lx * 0.42 * R, cy + ly * 0.42 * R - 0.12 * R), hg = g.createRadialGradient(hx, hy, 0, hx, hy, 0.5 * R);
      hg.addColorStop(0, `rgba(255,246,232,${0.22 * k})`); hg.addColorStop(1, "rgba(255,246,232,0)");
      fill(hg, "screen");
    }
    // faint rim: a warm light band just inside the outline, only on the shadow side (skin and clothes, never hair)
    if (!rim) return;
    const [ax, ay] = P(cx + lx * R, cy + ly * R), [bx, by] = P(cx - lx * R, cy - ly * R), rg = g.createLinearGradient(ax, ay, bx, by);
    rg.addColorStop(0, "rgba(255,236,210,0)"); rg.addColorStop(0.62, "rgba(255,236,210,0)"); rg.addColorStop(1, `rgba(255,236,210,${0.3 * k})`);
    g.globalCompositeOperation = "screen"; g.strokeStyle = rg; g.lineWidth = ow + 0.1 * R; g.lineJoin = "round"; p.path(pts, true); g.stroke(); g.globalCompositeOperation = "source-over";
  });
};

/** follow-through sway of hair: the tips (top, far from the scalp) move sideways most, the roots stay put */
const hairSway = (q1: number, wig: number) => wig * 0.14 * clamp(0.25 - q1, 0, 1.45);
/** a guard's uniform cap sitting ON TOP of the hair (crown only; the fringe, sideburns and back hair show below):
 *  rounded crown, dark band with a brass badge, a short black visor tilted forward */
const guardCap = (p: Pen, col: string, cx: number, hc: number, H: Blob, light: number, ow: number, facing: number, back: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, yb = crown + 0.17 * HH, wb = 0.4 * W, wt = 0.47 * W, ht = 0.2 * HH, sx = 3 * u * facing;
  const body: P2[] = [[cx - wb + sx, yb], [cx - wt + sx, yb - ht + 4 * u], [cx - wt + 8 * u + sx, yb - ht - 3 * u], [cx + wt - 8 * u + sx, yb - ht - 3 * u], [cx + wt + sx, yb - ht + 4 * u], [cx + wb + sx, yb]];
  p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
  p.clip(body, () => p.band([[cx - wt - 4 * u, yb - 0.04 * HH], [cx + wt + 4 * u, yb - 0.04 * HH]], "#1e222a", 0.07 * HH, 0.8 * u));
  p.poly(body, null, ow);
  if (!back) { p.ell(cx + sx * 1.6, yb + 2 * u, 0.34 * W, 0.045 * HH, "#141518", 2.4 * u, 0, 180, 0); p.ell(cx + sx, yb - 0.1 * HH, 5.5 * u, 5 * u, "#e8c45a", 1.8 * u); }
};
const civHat = (p: Pen, h: { kind: "fedora" | "cloche" | "hardhat" | "baseball" | "beanie" | "cowboy" | "visor" | "explorer"; col: string; band?: string }, cx: number, hc: number, H: Blob, light: number, ow: number, facing: number) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, sx = 3 * u * facing, col = h.col, band = h.band ?? "#2a2228";
  if (h.kind === "beanie") {   // Bank Vault robber: a knitted beanie sitting ON the traced hair (fringe tips show under the cuff)
    const yb = crown + 0.2 * HH, wb = 0.49 * W, ht = 0.3 * HH, n = 18, body: P2[] = [];
    for (let i = 0; i <= n; i++) { const t = Math.PI * i / n; body.push([cx + sx - Math.cos(t) * wb, yb - Math.sin(t) * ht * (1 + 0.06 * Math.sin(t * 3))]); }
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    p.clip(body, () => { for (let i = -5; i <= 5; i++) p.stroke([[cx + sx + i * 8 * u, yb], [cx + sx + i * 6.4 * u, yb - ht]], 1.3 * u, shade(col, 1.35)); });
    p.poly(body, null, ow);
    const cuff: P2[] = [[cx + sx - wb - 1.5 * u, yb + 0.02 * HH], [cx + sx + wb + 1.5 * u, yb + 0.02 * HH], [cx + sx + wb, yb - 0.075 * HH], [cx + sx - wb, yb - 0.075 * HH]];
    p.shadedFill(cuff, shade(col, 1.12), mul(col, SH_FELT), light, wb, 0.4);
    p.clip(cuff, () => { for (let i = -12; i <= 12; i++) p.stroke([[cx + sx + i * 4 * u, yb + 0.02 * HH], [cx + sx + i * 4 * u, yb - 0.075 * HH]], 1.2 * u, shade(col, 0.7)); });
    p.poly(cuff, null, ow);
    return;
  }
  if (h.kind === "explorer") {   // Little Explorer: a clay-soft sun helmet ON the hair: round seamed dome, button, ribbon, wide drooping brim
    const yb = crown + 0.17 * HH, wb = 0.5 * W, ht = 0.4 * HH, n = 22, body: P2[] = [];
    for (let i = 0; i <= n; i++) { const t = Math.PI * i / n; body.push([cx + sx - Math.cos(t) * wb, yb - Math.pow(Math.sin(t), 0.82) * ht]); }
    const top: P2[] = [], bot: P2[] = [], bw = 0.68 * W;   // brim: thick in the middle, drooping, rounded tips
    for (let i = 0; i <= n; i++) { const t = -Math.PI / 2 + Math.PI * i / n, k = Math.sin(t), x = cx + sx * 1.5 + k * bw, mid = yb + 0.012 * HH + 0.125 * HH * k * k, th = 0.058 * HH * Math.pow(Math.max(0, Math.cos(t)), 0.55); top.push([x, mid - th]); bot.push([x, mid + th]); }
    p.ell(cx + sx, yb - ht - 0.5 * u, 6.5 * u, 4.2 * u, shade(col, 0.86), ow * 0.8);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4); soft3d(p, body, light, wb, true);
    p.clip(body, () => { for (const k of [-1, 1]) p.stroke(curve([cx + sx, yb - ht], [cx + sx + k * 0.3 * W, yb - ht * 0.75], [cx + sx + k * 0.3 * W, yb], 12), 1.7 * u, shade(col, 0.66)); p.stroke([[cx + sx, yb - ht], [cx + sx * 1.6, yb]], 1.7 * u, shade(col, 0.66));
      for (const k of [-1, 1]) { p.ell(cx + sx + k * 0.38 * W, yb - ht * 0.52, 2.6 * u, 2.8 * u, shade(col, 0.5), 0); }
      p.band([[cx + sx - wb * 1.1, yb - 0.075 * HH], [cx + sx + wb * 1.1, yb - 0.075 * HH]], band, 0.075 * HH, 0.9 * u); });
    p.poly(body, null, ow);
    const brim = [...top, ...bot.reverse()]; p.shadedFill(brim, shade(col, 0.94), mul(col, SH_FELT), light, bw, 0.4); p.poly(brim, null, ow);
    p.clip(brim, () => p.stroke(top.map(([x, y]) => [x, y + 4.6 * u] as P2), 1.4 * u, shade(col, 0.72)));
    return;
  }
  if (h.kind === "cowboy") {   // Old West cowboy hat ON the hair (Bank That Got Richer): wide brim curling up at both sides, creased crown, band
    const yb = crown + 0.17 * HH, wb = 0.74 * W, n = 20, brim: P2[] = [];
    for (let i = 0; i <= n; i++) { const k = i / n * 2 - 1; brim.push([cx + sx + k * wb, yb + 0.05 * HH - 0.2 * HH * Math.pow(Math.abs(k), 3.2)]); }
    for (let i = n; i >= 0; i--) { const k = i / n * 2 - 1; brim.push([cx + sx + k * wb * 0.97, yb - 0.035 * HH - 0.22 * HH * Math.pow(Math.abs(k), 3.0)]); }
    p.shadedFill(brim, shade(col, 0.9), mul(col, SH_FELT), light, wb, 0.4); p.poly(brim, null, ow);
    const body: P2[] = [[cx - 0.31 * W + sx, yb], [cx - 0.33 * W + sx, yb - 0.2 * HH], [cx - 0.25 * W + sx, yb - 0.34 * HH], [cx - 0.1 * W + sx, yb - 0.31 * HH],
      [cx + sx, yb - 0.25 * HH], [cx + 0.1 * W + sx, yb - 0.31 * HH], [cx + 0.25 * W + sx, yb - 0.34 * HH], [cx + 0.33 * W + sx, yb - 0.2 * HH], [cx + 0.31 * W + sx, yb]];
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.33 * W, 0.4);
    p.clip(body, () => { p.band([[cx - 0.4 * W, yb - 0.05 * HH], [cx + 0.4 * W, yb - 0.05 * HH]], band, 0.07 * HH, 0.6 * u);
      p.stroke([[cx + sx, yb - 0.25 * HH], [cx + sx + 1 * u, yb - 0.12 * HH]], 1.8 * u, shade(col, 0.68));
      p.ell(cx + sx - 0.17 * W, yb - 0.24 * HH, 0.05 * W, 0.06 * HH, "rgba(255,255,255,0.22)", 0); });
    p.poly(body, null, ow);
    p.stroke(brim.slice(0, n + 1).filter((_, i) => i > n * 0.18 && i < n * 0.82), ow, INK);
    return;
  }
  if (h.kind === "visor") {    // banker's green celluloid EYESHADE ON the hair: a band round the brow + a see-through green bill
    const yb = crown + 0.16 * HH, wb = 0.5 * W;
    p.band([[cx + sx - wb, yb], [cx + sx, yb + 1.5 * u], [cx + sx + wb, yb]], shade(col, 0.6), 0.045 * HH, 1.4 * u);
    const bill: P2[] = [[cx + sx - wb * 0.95, yb + 0.015 * HH], [cx + sx + wb * 0.95, yb + 0.015 * HH], [cx + sx * 1.6 + wb * 1.06, yb + 0.085 * HH], [cx + sx * 1.6 - wb * 1.06, yb + 0.085 * HH]];
    p.poly(bill, col, ow * 0.8);
    p.poly([[cx + sx - wb * 0.7, yb + 0.03 * HH], [cx + sx - wb * 0.1, yb + 0.03 * HH], [cx + sx * 1.6 - wb * 0.15, yb + 0.06 * HH], [cx + sx * 1.6 - wb * 0.8, yb + 0.06 * HH]], "rgba(255,255,255,0.25)", 0);
    return;
  }
  if (h.kind === "baseball") {   // plain baseball cap ON the hair (Two Plates dad): soft round crown, button, curved bill, NO badge
    const yb = crown + 0.17 * HH, wb = 0.46 * W, ht = 0.24 * HH, n = 16, body: P2[] = [];
    for (let i = 0; i <= n; i++) { const t = Math.PI * i / n; body.push([cx + sx - Math.cos(t) * wb, yb - Math.sin(t) * ht]); }
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    p.clip(body, () => { p.stroke([[cx + sx, yb - ht], [cx + sx, yb]], 1.6 * u, shade(col, 0.75)); });
    p.poly(body, null, ow); p.ell(cx + sx, yb - ht + 1 * u, 3.4 * u, 2.4 * u, shade(col, 0.85), 1.6 * u);
    p.ell(cx + sx * 2.2, yb + 1.5 * u, 0.36 * W, 0.05 * HH, shade(col, 0.82), ow, 0, 180, 0);
    return;
  }
  if (h.kind === "hardhat") {   // safety hard hat sitting ON the hair: smooth dome, centre ridge, short front peak, side brim
    const yb = crown + 0.2 * HH, wb = 0.5 * W, ht = 0.36 * HH, n = 16, body: P2[] = [];
    for (let i = 0; i <= n; i++) { const t = Math.PI * i / n; body.push([cx + sx - Math.cos(t) * wb, yb - Math.sin(t) * ht]); }
    p.ell(cx + sx, yb + 1.5 * u, 0.6 * W, 0.055 * HH, shade(col, 0.86), ow, 0, 360, 0);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    p.clip(body, () => { p.band([[cx + sx - 7 * u, yb - ht - 4 * u], [cx + sx - 7 * u, yb]], shade(col, 0.88), 6 * u, 0); p.ell(cx + sx - 0.22 * W, yb - 0.62 * ht, 0.07 * W, 0.1 * HH, "rgba(255,255,255,0.45)", 0); });
    p.poly(body, null, ow);
    return;
  }
  if (h.kind === "fedora") {   // felt fedora sitting ON the hair: pinched crown, ribbon band, wide brim
    const yb = crown + 0.16 * HH, ht = 0.3 * HH, wb = 0.4 * W, wt = 0.33 * W;
    const body: P2[] = [[cx - wb + sx, yb], [cx - wt + sx, yb - ht + 4 * u], [cx - 8 * u + sx, yb - ht - 2 * u], [cx + sx, yb - ht + 6 * u], [cx + 8 * u + sx, yb - ht - 2 * u], [cx + wt + sx, yb - ht + 4 * u], [cx + wb + sx, yb]];
    p.ell(cx + sx, yb + 1 * u, 0.6 * W, 0.075 * HH, shade(col, 0.85), ow, 0, 360, 0);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band([[cx - wt - 6 * u, yb - 0.07 * HH], [cx + wt + 6 * u, yb - 0.07 * HH]], band, 0.09 * HH, 0.8 * u));
    p.poly(body, null, ow);
  } else {                     // cloche: a rounded bell hugging the head down to the brow, small turned-down brim, band
    const yb = crown + 0.27 * HH, wb = 0.47 * W, ht = 0.32 * HH, n = 14, body: P2[] = [];
    for (let i = 0; i <= n; i++) { const t = Math.PI * i / n; body.push([cx + sx - Math.cos(t) * wb, yb - Math.sin(t) * ht]); }
    p.ell(cx + sx, yb + 2 * u, 0.53 * W, 0.05 * HH, shade(col, 0.82), ow, 0, 180, 0);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    p.clip(body, () => p.band([[cx - wb - 4 * u, yb - 0.06 * HH], [cx + wb + 4 * u, yb - 0.06 * HH]], band, 0.07 * HH, 0.8 * u));
    p.poly(body, null, ow);
  }
};
/** SKYDIVING HELMET (Parachute Fail 2026-11-15): open face, replaces the hair. back = the whole dome from behind. */
const skyHelmet = (p: Pen, col: string, cx: number, hc: number, H: Blob, light: number, ow: number, facing: number, back: boolean) => {
  const A = H.a * 1.1, B = H.b * 1.08, u = (2 * H.a) / 100, fx = facing * 3 * u, R = (pts: P2[]) => rotPts(pts, H.rot, cx, hc), dk = shade(col, 0.6);
  const out: P2[] = [];
  const yBot = back ? 0.62 : 0.5;                                   // ear pieces reach down to here (in B)
  const a0 = Math.asin(Math.min(1, yBot * 0.98));
  for (let i = 0; i <= 40; i++) { const th = (Math.PI + a0) - (Math.PI + 2 * a0) * (i / 40); out.push([cx + fx * 0.4 + Math.cos(th) * A, hc - Math.sin(th) * B * (Math.sin(th) > 0 ? 1.04 : 1)]); }
  let shape: P2[];
  if (back) shape = out;
  else {                                                               // the face opening: up the cheek, across the brow, down
    const inner: P2[] = [], xo = 0.7 * H.a, brow = hc - 0.42 * H.b;
    inner.push([cx + fx + xo + 0.06 * H.a, hc + yBot * B]);
    inner.push(...curve([cx + fx + xo, hc + 0.1 * H.b], [cx + fx + xo * 0.9, brow + 0.05 * H.b], [cx + fx + xo * 0.55, brow], 8));
    inner.push(...curve([cx + fx + xo * 0.55, brow], [cx + fx, brow - 0.07 * H.b], [cx + fx - xo * 0.55, brow], 10));
    inner.push(...curve([cx + fx - xo * 0.55, brow], [cx + fx - xo * 0.9, brow + 0.05 * H.b], [cx + fx - xo, hc + 0.1 * H.b], 8));
    inner.push([cx + fx - xo - 0.06 * H.a, hc + yBot * B]);
    shape = [...out, ...inner];
  }
  const S = R(shape);
  p.shadedFill(S, col, mul(col, SH_FELT), light, A, 0.4);
  p.clip(S, () => {                                                    // a soft dome highlight + a vent ridge
    const [hx, hy] = R([[cx - 0.35 * A + fx, hc - 0.72 * B]])[0]; p.ell(hx, hy, 0.24 * A, 0.12 * B, "rgba(255,255,255,0.28)", 0, 0, 360, -20);
    p.stroke(R(curve([cx + fx - 0.5 * A, hc - 0.86 * B], [cx + fx, hc - 1.0 * B], [cx + fx + 0.5 * A, hc - 0.86 * B], 12)), 2.2 * u, dk);
  });
  p.poly(S, null, ow);
  if (!back) {                                                         // rubber edge round the face + chin strap
    p.stroke(R(shape.slice(out.length)), 3.2 * u, "#3a3c42");
    for (const sd of [-1, 1]) { const x0 = cx + fx + sd * (0.7 * H.a + 0.02 * H.a); p.stroke(R(curve([x0, hc + yBot * B], [cx + fx + sd * 0.5 * H.a, hc + 0.88 * H.b], [cx + fx + sd * 0.12 * H.a, hc + 0.98 * H.b], 8)), 2.6 * u, "#1c1d22"); }
  }
};
/** DIVING HOOD (Disney Frogman 2026-11-19): black neoprene, replaces the hair; oval face opening; back = whole hood + seam */
const diveHood = (p: Pen, col: string, cx: number, hc: number, H: Blob, light: number, ow: number, facing: number, back: boolean) => {
  const A = H.a * 1.07, B = H.b * 1.06, u = (2 * H.a) / 100, fx = facing * 4 * u, R = (pts: P2[]) => rotPts(pts, H.rot, cx, hc);
  const out: P2[] = [];
  for (let i = 0; i <= 56; i++) { const th = Math.PI * 2 * (i / 56) - Math.PI / 2, c = Math.cos(th), s = Math.sin(th);
    const neck = s > 0.55 ? (s - 0.55) / 0.45 : 0;                                   // the hood rolls down into the neck
    out.push([cx + fx * 0.3 + c * A * (1 - 0.18 * neck), hc + s * B * (s > 0 ? 1.12 : 1.0)]); }
  const S = R(out);
  const g = p.g;
  const face: P2[] = []; const fw = 0.76 * H.a, ft = 0.5 * H.b, fb = 0.8 * H.b, fc = hc + 0.13 * H.b;
  for (let i = 0; i <= 48; i++) { const th = Math.PI * 2 * (i / 48), c = Math.cos(th), s = Math.sin(th);
    face.push([cx + fx + c * fw * (1 - 0.06 * Math.max(0, s)), fc + s * (s < 0 ? ft + 0.12 * H.b : fb - 0.13 * H.b) * (1 + 0.04 * Math.abs(c))]); }
  const F = R(face);
  // fill the hood with the face cut out (even-odd), then shade + seam + rims
  g.save(); g.beginPath(); for (const ring of back ? [S] : [S, F]) ring.forEach(([x0, y0], i) => { const [x, y] = p.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath();
  g.clip("evenodd"); p.shadedFill(S, col, mul(col, SH_FELT), light, A, 0.4);
  const [hx, hy] = R([[cx - 0.38 * A + fx, hc - 0.66 * B]])[0]; p.ell(hx, hy, 0.26 * A, 0.12 * B, "rgba(150,165,190,0.22)", 0, 0, 360, -22);   // soft neoprene sheen
  p.stroke(R(curve([cx + fx * 0.6, hc - 1.0 * B], [cx + fx * 0.8, hc - 0.85 * B], [cx + fx, back ? hc + 1.0 * B : hc - ft - 0.1 * H.b], 12)), 1.6 * u, shade(col, 1.9));   // centre seam
  if (back) p.stroke(R(curve([cx - 0.95 * A, hc - 0.1 * B], [cx, hc - 0.25 * B], [cx + 0.95 * A, hc - 0.1 * B], 14)), 1.2 * u, shade(col, 1.7));
  g.restore();
  p.poly(S, null, ow);
  if (!back) { p.poly(F, null, ow * 0.85); p.stroke(F, 1.4 * u, shade(col, 1.6)); }
};
/** DIVE FIN in a front view: a black foot pocket with a blue blade splayed out to the side and down (duck-foot), inked */
const finFront = (p: Pen, col: string, fx: number, fy: number, side: number, u: number) => {
  const tipX = fx + side * 22 * u, pts: P2[] = [[fx - side * 5 * u, fy - 5 * u], [fx + side * 7 * u, fy - 6 * u], [tipX + side * 6 * u, fy + 1 * u], [tipX + side * 4 * u, fy + 9 * u], [tipX - side * 8 * u, fy + 10 * u], [fx - side * 6 * u, fy + 3 * u]];
  p.poly(pts, col, 2.2 * u); p.stroke([[fx + side * 4 * u, fy - 1 * u], [tipX, fy + 6 * u]], 1.3 * u, shade(col, 0.6));
  p.ell(fx, fy - 1.5 * u, 7 * u, 4.5 * u, "#1c1d22", 1.8 * u);
};
/** DIVE MASK (Disney Frogman sheet 2026-11-19): one wide CLEAR lens (pale see-through, eyes fully readable) in a GREY rubber
 *  frame with a thin ink edge, rounded-rectangle shape with NO nose notch, a black strap round the hood, two shine streaks */
const diveGoggles = (p: Pen, cx: number, hc: number, H: Blob, W: number, facing: number) => {
  const u = W / 100, fx = cx + 6 * u * facing, ey = hc + 3 * u, hw = 31 * u, hh = 12.5 * u, R = (pts: P2[]) => rotPts(pts, H.rot, cx, hc);
  for (const sd of [-1, 1]) p.band(R([[fx + sd * (hw + 1 * u), ey - 1 * u], [cx + sd * 1.02 * H.a, ey - 4 * u]]), "#232428", 6.5 * u, 1.2 * u);
  const lens: P2[] = [];
  for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
    lens.push([fx + Math.sign(c) * Math.pow(Math.abs(c), 0.42) * hw, ey + Math.sign(sn) * Math.pow(Math.abs(sn), 0.5) * hh * (sn > 0 ? 1.0 : 1.05)]); }
  const L = R(lens);
  { const c = p.g, [X, Y] = p.P(fx, ey - hh), [X2, Y2] = p.P(fx, ey + hh), gr = c.createLinearGradient(X, Y, X2, Y2);
    gr.addColorStop(0, "rgba(200,228,250,0.32)"); gr.addColorStop(0.55, "rgba(230,244,255,0.08)"); gr.addColorStop(1, "rgba(190,215,235,0.22)"); p.poly(L, gr as unknown as string, 0); }
  p.poly(L, null, 7.6 * u);                                   // ink edge (drawn wide, the grey frame covers its middle)
  { const c = p.g; c.save(); p.path(L, true); c.lineWidth = 5.4 * u; c.strokeStyle = "#8a8f98"; c.lineJoin = "round"; c.stroke();
    c.lineWidth = 1.6 * u; c.strokeStyle = "#b8bdc6"; c.stroke(); c.restore(); }
  p.stroke(R([[fx - hw * 0.66, ey - hh * 0.5], [fx - hw * 0.3, ey - hh * 0.72]]), 2.6 * u, "rgba(255,255,255,0.9)");
  p.stroke(R([[fx + hw * 0.4, ey - hh * 0.6], [fx + hw * 0.55, ey - hh * 0.45]]), 1.8 * u, "rgba(255,255,255,0.75)");
};
/** clear skydiving goggles over the eyes (front view), drawn after the face so the eyes show through the lenses */
const skyGoggles = (p: Pen, strap: string, cx: number, hc: number, H: Blob, W: number, facing: number, ow: number) => {
  // ONE wide clear lens across both eyes, thick dark rubber rim with a nose notch, a shine highlight, a strap round the head
  const u = W / 100, fx = cx + 7 * u * facing, ey = hc + 5 * u, hw = 30 * u, hh = 13 * u, R = (pts: P2[]) => rotPts(pts, H.rot, cx, hc);
  for (const sd of [-1, 1]) p.band(R([[fx + sd * (hw - 2 * u), ey - 2 * u], [cx + sd * 1.0 * H.a, ey - 6 * u]]), strap, 8 * u, 1.6 * u);
  const lens: P2[] = [];
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const x = fx + Math.sign(c) * Math.pow(Math.abs(c), 0.55) * hw, notch = s > 0 && Math.abs(c) < 0.28 ? -6 * u * (1 - Math.abs(c) / 0.28) : 0;
    lens.push([x, ey + Math.sign(s) * Math.pow(Math.abs(s), 0.7) * hh + notch]); }
  const L = R(lens);
  { const c = p.g, [X, Y] = p.P(fx, ey - hh), [X2, Y2] = p.P(fx, ey + hh), gr = c.createLinearGradient(X, Y, X2, Y2);
    gr.addColorStop(0, "rgba(150,200,245,0.45)"); gr.addColorStop(0.5, "rgba(215,236,252,0.12)"); gr.addColorStop(1, "rgba(140,170,120,0.28)"); p.poly(L, gr as unknown as string, 0); }
  p.poly(L, null, 6 * u); p.poly(L, null, 0);
  { const c = p.g; c.save(); p.path(L, true); c.lineWidth = 3.2 * u * ((p as unknown as { k?: number }).k ?? 1); c.strokeStyle = "#3a3d44"; c.restore(); }
  p.stroke(R([[fx - hw * 0.62, ey - hh * 0.55], [fx - hw * 0.2, ey - hh * 0.75]]), 2.6 * u, "rgba(255,255,255,0.85)");
  p.stroke(R([[fx + hw * 0.35, ey - hh * 0.62], [fx + hw * 0.5, ey - hh * 0.5]]), 1.8 * u, "rgba(255,255,255,0.7)");
  void ow;
};
const castHair = (p: Pen, style: "spiky" | "slick" | "female" | "girl" | "boy" | "wavy", col: string, cx: number, hc: number, H: Blob, light: number, facing: number, ow: number, wig = 0) => {
  if (style === "wavy") {   // GRANDPA (user 18:26): ears + short tight sides first, then the traced wavy TOP clipped above the ears
    const A = H.a, B = H.b, u = A / 50, Rr = (pts: P2[]) => rotPts(pts, H.rot, cx, hc), P = (x: number, y: number): P2 => [cx + x * A, hc + y * B];
    for (const sd of [-1, 1]) { if (facing && sd === facing) continue;
      const ear = Rr(ellPts(cx + sd * 1.0 * A, hc + 0.06 * B, 0.13 * A, 0.2 * B)); p.poly(ear, "#f7b98e", ow * 0.8);
      p.stroke(Rr(curve(P(sd * 0.98, -0.05), P(sd * 1.07, 0.06), P(sd * 0.99, 0.17), 8)), 1.6 * u, "rgba(160,80,50,0.8)"); }
    for (const sd of [-1, 1]) { const band: P2[] = [], inner: P2[] = [];
      for (let k = 0; k <= 14; k++) { const y = -0.62 + 0.5 * (k / 14), xe = Math.sqrt(Math.max(0, 1 - y * y)), th = 1 - 0.55 * (k / 14); band.push(P(sd * (xe * (1 + 0.05 * th) + 0.012 * Math.sin(k * 1.7)), y)); inner.push(P(sd * xe * (1 - 0.12 * th), y)); }
      
      const poly = Rr([...band, ...inner.reverse()]); p.shadedFill(poly, col, mul(col, SH_FELT), light, A, 0.35); p.poly(poly, null, ow * 0.85);
      for (const y of [-0.45, -0.28]) p.stroke(Rr([P(sd * 0.9, y), P(sd * 1.02, y + 0.05)]), 1.4 * u, shade(col, 0.68)); }
    const D = HAIR_GRANDPA, fx = facing * 4 * (A / 50);
    const T = (q: number[]): P2 => [cx + fx + (q[0] * 1.05 + hairSway(q[1], wig)) * A, hc + (q[1] * 1.06 - 0.06 * Math.max(0, -q[1] - 0.4)) * B];
    const cut = -0.24, box = Rr([P(-2.5, -2.5), P(2.5, -2.5), P(2.5, cut), P(-2.5, cut)]);
    p.clip(box, () => {
      const fill = Rr(D.fill.map(T)); p.shadedFill(fill, col, mul(col, SH_FELT), light, A, 0.35); soft3d(p, fill, light, A, false, 0, false);
      const g = p.g; g.beginPath();
      for (const ring of D.ink) { Rr(ring.map(T)).forEach(([x0, y0], i) => { const [x, y] = p.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); }
      g.fillStyle = INK; g.fill("evenodd"); const grow = ow - D.inkW * A; if (grow > 0) { g.strokeStyle = INK; g.lineWidth = grow; g.lineJoin = "round"; g.stroke(); } });
    for (const sd of [-1, 1]) p.stroke(Rr(curve(P(sd * 0.84, cut + 0.01), P(sd * 0.96, cut + 0.025), P(sd * 1.08, cut - 0.01), 6)), ow * 0.8);   // where the wavy top meets the short sides
    return;
  }
  const D = style === "spiky" ? HAIR_MAIN : style === "female" ? HAIR_FEMALE : style === "girl" ? HAIR_GIRL : style === "boy" ? HAIR_BOY : (style as string) === "wavy" ? HAIR_GRANDPA : HAIR_SECOND;
  const A = H.a, B = H.b, fx = facing * 4 * (A / 50);
  const R = (pts: P2[]) => rotPts(pts, H.rot, cx, hc);
  const W8 = (style as string) === "wavy";   // GRANDPA: the traced hair sits a touch larger so it covers our cast head's flat top
  const T = (q: number[]): P2 => [cx + fx + (q[0] * (W8 ? 1.05 : 1) + hairSway(q[1], wig)) * A, hc + (W8 ? q[1] * 1.06 - 0.06 * Math.max(0, -q[1] - 0.4) : q[1]) * B];
  const fill = R(D.fill.map(T));
  p.shadedFill(fill, col, mul(col, SH_FELT), light, A, 0.35);
  soft3d(p, fill, light, A, false, 0, false);   // hair: even colour, no rim (it read as a light seam)
  if (PAINTED) p.clip(fill, () => {   // painted hair: darker roots, lighter tips, highlight streaks, darker strand locks
    const g = p.g, [X0, Y0] = p.P(cx, hc - 1.25 * B), [X1, Y1] = p.P(cx, hc + 0.1 * B), lg = g.createLinearGradient(X0, Y0, X1, Y1);
    lg.addColorStop(0, "rgba(255,210,150,0.22)"); lg.addColorStop(0.55, "rgba(0,0,0,0)"); lg.addColorStop(1, "rgba(40,15,5,0.45)"); g.fillStyle = lg; g.fillRect(Math.min(X0, X1) - 600, Y0 - 50, 1200, Y1 - Y0 + 100);
    for (let k = 0; k < 9; k++) { const x0 = cx + (-0.8 + k * 0.2) * A, hi = k % 3 === 1, dk = hi ? "rgba(255,214,160,0.45)" : "rgba(50,20,8,0.35)";
      p.stroke(R([[x0 - 0.04 * A, hc - 1.12 * B], [x0 + 0.06 * A * (k % 3 - 1), hc - 0.8 * B], [x0 + 0.02 * A, hc - 0.55 * B]]), (hi ? 2.6 : 1.6) * (A / 50), dk); }
  });
  const g = p.g; g.beginPath();                                         // the sheet's own ink, even-odd so holes stay open
  for (const ring of D.ink) { R(ring.map(T)).forEach(([x0, y0], i) => { const [x, y] = p.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); }
  g.fillStyle = INK; g.fill("evenodd");
  const grow = ow - D.inkW * A;                                         // match the head outline's weight
  if (grow > 0) { g.strokeStyle = INK; g.lineWidth = grow; g.lineJoin = "round"; g.stroke(); }
  if (style === "female") {                                             // the purple hair tie at the root of the ponytail
    const tie = R(HAIR_FEMALE.tie.map(T)); p.poly(tie, TIE_NOW, ow * 0.75);
  }
};

/** BACK VIEW hair (alive cast): the back of the head, no face. The hair covers the crown and the back of the head down
 *  to a nape hairline: MAIN (spiky) = the traced tufted silhouette mirrored + a row of short tufts at the nape and a
 *  crown whorl; SECOND (slick) = the traced quiff silhouette mirrored, strands swept straight back to a neat tapered
 *  nape; anyone else = soft rounded hair. One outline follows the whole hair shape (union), darker strand lines inside. */
const hairBack = (p: Pen, style: "spiky" | "slick" | "soft" | "female" | "girl" | "boy" | "wavy", col: string, cx: number, hc: number, H: Blob, hp: P2[], light: number, ow: number, wig = 0, low = 1, facing = 0) => {
  const A = H.a, B = H.b;
  const R = (pts: P2[]) => rotPts(pts, H.rot, cx, hc);
  // three-quarter back (facing = the side the hidden face turns to): the hair mass slides away, a sliver of cheek shows
  const T = (q: number[]): P2 => [cx + (q[0] * (1 - 0.06 * Math.abs(facing)) - 0.17 * facing * clamp(1.2 - Math.abs(q[0] + 0.3 * facing), 0, 1) + hairSway(q[1], wig)) * A, hc + q[1] * B];
  // nape hairline in head units (y down): the hair comes down close to the neck in the middle and round the ears at
  // the sides, ending in uneven pointed locks like the front hairline (each lock its own width and length)
  const [nL, aL, base, sideB, pw] = style === "girl" ? [8, 0.1, 1.05, 1.05, 1.2] : style === "spiky" ? [9, 0.2, 0.18, -0.05, 1.3] : style === "boy" ? [7, 0.24, 0.66, 0.4, 1.3] : style === "slick" ? [6, 0.19, 0.68, 0.38, 1.6] : style === "female" ? [6, 0.0, 0.92, 0.78, 1] : style === "wavy" ? [8, 0.12, 0.2, -0.12, 1.1] : [6, 0.16, 0.64, 0.4, 1.4];   // female: pulled up into the ponytail, smooth nape
  const lock = (x: number) => {
    const v = ((x + 1.1) / 2.2) * nL, i = Math.floor(v), f = v - i;
    const sk = 0.35 + 0.3 * rnd(nL, 31 + i), tip = f < sk ? f / sk : (1 - f) / (1 - sk);      // pointed, a little lopsided
    return aL * (0.55 + 0.9 * rnd(nL, 17 + i)) * tip ** pw;
  };
  // boy / wavy (Wishing Well 2026-11-17): soft ROUNDED locks at the nape (rounded lobes, small cusps between them), never saw teeth
  const lobes = (x: number, n: number, a: number, ph: number) => a * Math.sqrt(Math.abs(Math.sin(x * Math.PI * n / 2.2 + ph))) * (0.8 + 0.4 * rnd(nL, 40 + Math.floor((x * n / 2.2 + ph / Math.PI) + 10)));
  const nape = (x: number) => { const ax = Math.min(1, Math.abs(x)); return low * (sideB + (base - sideB) * (1 - ax * ax)) + (style === "wavy" ? lobes(x, 5, 0.09, 0.4) : style === "boy" ? lobes(x, 4.5, 0.1, 0.7) : lock(x)); };
  // the cap: the head outline (a touch larger) above the nape, closed by the nape line
  const loc = (q: P2): P2 => { const [x, y] = rotPts([q], -H.rot, cx, hc)[0]; return [(x - cx) / A, (y - hc) / B]; };
  const L = hp.map((q) => { const [x, y] = loc(q); let k = 1.02;
    if (style === "wavy" && y < 0.35) { const an = Math.atan2(y, x); k = 1.05 + 0.055 * Math.sqrt(Math.abs(Math.sin(an * 6.5 + 0.5))); }   // GRANDPA: lumpy wavy locks round the crown
    return [x * k, y * k] as P2; });
  const keep = ([x, y]: P2) => y < nape(x);
  const n = L.length, s0 = Math.max(0, L.findIndex((q, i) => keep(q) && !keep(L[(i + n - 1) % n])));
  const arc = [...L.slice(s0), ...L.slice(0, s0)].filter(keep);
  if (arc.length < 3) return;
  const xa = arc[arc.length - 1][0], xb = arc[0][0], line: P2[] = [];
  for (let i = 1; i < 48; i++) { const x = xa + (xb - xa) * (i / 48); line.push([x, nape(x)]); }
  const cap = R([...arc, ...line].map(T));
  const parts = [cap];
  if (style !== "soft" && style !== "wavy") {                              // the traced silhouette, mirrored (seen from behind)
    const D = style === "spiky" ? HAIR_MAIN : style === "female" ? HAIR_FEMALE : style === "girl" ? HAIR_GIRL : style === "boy" ? HAIR_BOY : (style as string) === "wavy" ? HAIR_GRANDPA : HAIR_SECOND;
    const k = style === "spiky" || style === "boy" ? 1.06 : (style as string) === "wavy" ? 1.0 : 1.03;                         // tufts / quiff stand clear of the cap
    parts.push(R(D.fill.map((q) => T(style === "female" || style === "girl" ? [-q[0], q[1]] : [-q[0] * k, Math.min(q[1] * k + 0.02, 0.25)]))));   // female: the whole ponytail, mirrored
  }
  for (const s of parts) p.poly(s, null, 2 * ow);                           // union outline: wide strokes, then fills on top
  const box: P2[] = [[cx - 2.2 * A, hc - 1.8 * B], [cx + 2.2 * A, hc - 1.8 * B], [cx + 2.2 * A, hc + 1.8 * B], [cx - 2.2 * A, hc + 1.8 * B]];
  const dk = shade(col, 0.68);
  const strands = () => {
    const S = (pts: number[][], w: number) => p.stroke(R(pts.map(T)), w * (A / 50), dk);
    if (style === "girl") {                                           // long hair from behind: strands from the crown down to the wavy ends
      for (const sx of [-0.9, -0.5, -0.12, 0.25, 0.62, 0.95]) S(curve([sx * 0.35, -0.85], [sx * 0.95, 0.1], [sx * 1.15, 1.2], 12), 1.6);
    } else if (style === "spiky" || style === "boy") {
      const w0: P2 = [0.12, -0.5];                                          // crown whorl, strands fanning out to the tufts
      const sp: number[][] = []; for (let t = 0; t < 16; t++) sp.push([w0[0] + Math.cos(t * 0.75) * t * 0.012, w0[1] + Math.sin(t * 0.75) * t * 0.009]);
      S(sp, 1.8);
      for (const [ex, bend] of [[-0.75, -1], [-0.32, -1], [0.18, 1], [0.62, 1]]) {
        const ey = nape(ex) - 0.06;
        S(curve([w0[0] + ex * 0.15, w0[1] + 0.12], [(w0[0] + ex) / 2 + bend * 0.08, (w0[1] + ey) / 2], [ex, ey], 10), 1.8);
      }
    } else if (style === "slick") {                                         // combed straight back, converging at the nape
      for (const sx of [-0.62, -0.3, 0.02, 0.34, 0.66]) S(curve([sx * 1.05, -0.92], [sx * 0.8, -0.2], [sx * 0.42, nape(sx * 0.42) - 0.1], 12), 1.7);
    } else if (style === "wavy") {                                         // GRANDPA from behind: wavy grey LOCKS falling from the crown
      // each lock: an S-wave from the crown down to a rounded lobe of the nape, a short curl hooking off it, a lighter sheen line
      const lt = mix(col, "#ffffff", 0.45);
      for (const [x0, x1, ph] of [[-0.15, -0.88, 0.0], [0.0, -0.5, 1.2], [0.1, -0.12, 2.3], [0.2, 0.28, 0.6], [0.3, 0.66, 1.8], [0.35, 0.92, 2.8]]) {
        const pts: number[][] = []; const y1 = nape(x1) - 0.04; for (let k = 0; k <= 14; k++) { const u = k / 14, y = -0.88 + (y1 + 0.88) * u; pts.push([x0 + (x1 - x0) * u + 0.07 * Math.sin(u * Math.PI * 2.2 + ph) * (1 - u * 0.4), y]); } S(pts, 1.9);
        const m = pts[7]; S(curve([m[0], m[1]], [m[0] + 0.1, m[1] + 0.02], [m[0] + 0.08, m[1] + 0.1], 6), 1.5); }
      const SL = (pts: number[][], w: number) => p.stroke(R(pts.map(T)), w * (A / 50), lt);
      for (const [sx, sy] of [[-0.45, -0.55], [0.2, -0.7], [0.55, -0.3], [-0.65, -0.15]]) SL(curve([sx, sy], [sx + 0.1, sy - 0.04], [sx + 0.2, sy + 0.02], 6), 1.4);
    } else if (style === "female") {                                       // strands swept UP from the nape into the tie
      for (const sx of [-0.7, -0.35, 0.0, 0.35]) S(curve([sx, nape(sx) - 0.06], [(sx + 0.75) / 2 - 0.1, -0.2], [0.78, -0.86], 12), 1.6);
    } else for (const sx of [-0.4, 0.3]) S(curve([sx * 0.5, -0.85], [sx * 1.1, -0.3], [sx * 1.0, nape(sx) - 0.08], 10), 1.6);
  };
  for (const s of parts) p.clip(s, () => { p.shadedFill(box, col, mul(col, SH_FELT), light, 1.45 * A, 0.3); strands(); });
  for (const s of parts) soft3d(p, s, light, A, false, 0, false);   // hair: even colour, no rim / highlight
  if (style === "female") p.poly(R(HAIR_FEMALE.tie.map((q) => T([-q[0], q[1]]))), TIE_NOW, ow * 0.75);   // the hair tie from behind
  if (style === "wavy") for (const sd of [-1, 1]) {   // GRANDPA from behind: the ears show below the short sides
    const ear = R(ellPts(cx + sd * 1.0 * A, hc + 0.08 * B, 0.12 * A, 0.19 * B)); p.poly(ear, "#f7b98e", ow * 0.8); }
};

/** CURLY HAIR (Shop with a Cop, the channel's first woman): a big cloud of round curls, cast style: one bold outline
 *  round the whole shape (union), even colour, darker curl strokes inside. "behind" = the volume behind the head
 *  (drawn before the head), "front" = the curly cap + fringe over the forehead and the curls framing the face,
 *  "back" = seen from behind (the cloud covers the whole head down to the nape). Head units: x / A, y / B (y down). */
const curlyHair = (p: Pen, col: string, cx: number, hc: number, H: Blob, light: number, ow: number, mode: "behind" | "front" | "back", wig = 0, facing = 0, hp?: P2[]) => {
  const A = H.a, B = H.b, u = (2 * A) / 100, fx = facing * 4 * (A / 50);
  const R = (pts: P2[]) => rotPts(pts, H.rot, cx, hc);
  const C = (x: number, y: number, r: number, n = 22): P2[] => {
    const o: P2[] = [], sx = hairSway(y, wig);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 1 + 0.05 * Math.sin(a * 3 + x * 7); o.push([cx + fx + (x + sx + r * k * Math.cos(a)) * A, hc + (y + r * k * Math.sin(a)) * A * (B / A)]); }
    return R(o);
  };
  type Cc = [number, number, number];
  let cc: Cc[] = [];
  const parts: P2[][] = [];
  if (mode === "behind") {
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.92 + 1.16 * (i / 10)); cc.push([1.04 * Math.cos(a), 0.98 * Math.sin(a) - 0.05, 0.36 + 0.04 * Math.sin(i * 2.3)]); }
    for (const s of [-1, 1]) { cc.push([s * 1.12, 0.2, 0.34]); cc.push([s * 1.06, 0.5, 0.3]); cc.push([s * 0.9, 0.72, 0.24]); }
  } else if (mode === "back") {                                   // seen from behind: a mass of small curls down to the nape
    for (let row = 0; row < 7; row++) {
      const y = -1.0 + row * 0.27;
      for (let col = -4; col <= 4; col++) {
        const x = col * 0.29 + (row % 2 ? 0.145 : 0);
        if ((x / 1.14) ** 2 + ((y + 0.12) / 0.98) ** 2 > 1) continue;
        cc.push([x, y, 0.23 + 0.03 * Math.sin(row * 3.1 + col * 1.7)]);
      }
    }
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.92 + 1.16 * (i / 10)); cc.push([1.04 * Math.cos(a), 0.98 * Math.sin(a) - 0.05, 0.3]); }
    for (const s of [-1, 1]) { cc.push([s * 1.1, 0.2, 0.3]); cc.push([s * 1.0, 0.48, 0.27]); cc.push([s * 0.6, 0.66, 0.24]); }
    cc.push([0, 0.74, 0.24]); cc.push([-0.3, 0.72, 0.23]); cc.push([0.3, 0.72, 0.23]);
  } else {
    // the cap over the top of the head (head outline a touch larger, above the hairline)
    if (hp) {
      const cut = hc - 0.42 * B, keep = (q: P2) => q[1] < cut, n = hp.length;
      const s0 = Math.max(0, hp.findIndex((q, i) => keep(q) && !keep(hp[(i + n - 1) % n])));
      const arc = [...hp.slice(s0), ...hp.slice(0, s0)].filter(keep).map(([x, y]) => [cx + (x - cx) * 1.05 + fx, hc + (y - hc) * 1.05] as P2);
      if (arc.length > 2) parts.push(arc);
    }
    // the fringe: a row of round curls along the hairline (bottoms dipping onto the forehead), side curls framing the face
    for (const [x, y, r] of [[-0.78, -0.5, 0.25], [-0.46, -0.6, 0.26], [-0.12, -0.64, 0.27], [0.22, -0.62, 0.26], [0.54, -0.56, 0.25], [0.82, -0.42, 0.24],
      [-0.94, -0.12, 0.22], [0.96, -0.08, 0.22], [-1.0, 0.22, 0.2], [1.02, 0.25, 0.2]] as Cc[]) cc.push([x + 0.02 * facing, y, r]);
  }
  for (const [x, y, r] of cc) parts.push(C(x, y, r));
  // union outline: wide ink strokes, fills on top. Front: only where the hair meets the face (clipped to the head),
  // so no line runs between the front curls and the cloud behind the head
  if (mode === "front" && hp) p.clip(hp, () => { for (const s of parts) p.poly(s, null, 2 * ow); });
  else for (const s of parts) p.poly(s, null, 2 * ow);
  const box: P2[] = [[cx - 1.6 * A, hc - 1.7 * B], [cx + 1.6 * A, hc - 1.7 * B], [cx + 1.6 * A, hc + 1.3 * B], [cx - 1.6 * A, hc + 1.3 * B]];
  const dk = shade(col, 0.72), hi = mix(col, "#ffffff", 0.22);
  for (const s of parts) p.clip(s, () => p.shadedFill(box, col, mul(col, SH_FELT), light, 1.5 * A, 0.3));
  // curl strokes: a darker "c" in most curls + a light glint on the top ones (no outline change)
  cc.forEach(([x, y, r], i) => {
    if (r < 0.2 && i % 2) return;
    if (mode === "back" && i % 3 === 2) return;
    const [qx, qy] = R([[cx + fx + (x + hairSway(y, wig)) * A, hc + y * B]])[0];
    const a0 = 200 + 60 * Math.sin(i * 1.7);
    p.arc(qx, qy + 0.08 * r * A, 0.5 * r * A, 0.42 * r * A, a0, a0 + 200, 1.9 * u, dk);
    if (y < -0.3 && i % 3 === 0) p.arc(qx - 0.15 * r * A, qy - 0.25 * r * A, 0.3 * r * A, 0.2 * r * A, 200, 300, 1.6 * u, hi);
  });
};
/** a state trooper's campaign hat ON TOP of the hair: wide flat brim, tall crown pinched into four dents, dark band */
const campaignHat = (p: Pen, col: string, cx: number, hc: number, H: Blob, light: number, ow: number, facing: number, back: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, yb = crown + 0.16 * HH, sx = 3 * u * facing;
  p.ell(cx + sx, yb + 1.5 * u, 0.7 * W, 0.06 * HH, shade(col, 0.88), ow);                      // the brim
  const body: P2[] = [[cx - 0.33 * W + sx, yb], [cx - 0.31 * W + sx, yb - 0.2 * HH], [cx - 0.2 * W + sx, yb - 0.33 * HH], [cx - 0.07 * W + sx, yb - 0.29 * HH],
    [cx + sx, yb - 0.33 * HH], [cx + 0.07 * W + sx, yb - 0.29 * HH], [cx + 0.2 * W + sx, yb - 0.33 * HH], [cx + 0.31 * W + sx, yb - 0.2 * HH], [cx + 0.33 * W + sx, yb]];
  p.shadedFill(body, col, mul(col, SH_FELT), light, 0.33 * W, 0.4);
  p.clip(body, () => {
    p.band([[cx - 0.4 * W, yb - 0.045 * HH], [cx + 0.4 * W, yb - 0.045 * HH]], "#4a3524", 0.07 * HH, 0.6 * u);
    if (!back) for (const s of [-1, 1]) p.stroke([[cx + sx + s * 0.1 * W, yb - 0.28 * HH], [cx + sx + s * 0.12 * W, yb - 0.12 * HH]], 1.8 * u, shade(col, 0.7));
  });
  p.poly(body, null, ow);
  if (!back) { p.ell(cx + sx, yb + 1.5 * u, 0.7 * W, 0.06 * HH, null, ow * 0.9, 0, 180); }
};

/** STRAIGHT SHOULDER-LENGTH HAIR (Shop with a Cop, the woman, user 2026-11-09 17:10: normal hair, not curly):
 *  "behind" = the hair falling behind the head to the shoulders (drawn before the head), "front" = the cap over the
 *  top of the head with a side-swept fringe (soft uneven pointed locks) and two side curtains framing the face down to
 *  the jaw, "back" = from behind (covers the head, ends at the shoulders in soft uneven tips). One outline follows the
 *  hair shape, darker strand lines inside, even colour (no rim / highlight on hair). Head units x / A, y / B (y down). */
/** long = the shoulder-length cut; bob = KID_GIRL (2026-11-11): a little shorter, with a strong side-swept fringe */
const longHair = (p: Pen, col: string, cx: number, hc: number, H: Blob, light: number, ow: number, mode: "behind" | "front" | "back", wig = 0, facing = 0, hp?: P2[], bob = false) => {
  const A = H.a, B = H.b, u = (2 * A) / 100, fx = facing * 3 * (A / 50);
  const R = (pts: P2[]) => rotPts(pts, H.rot, cx, hc);
  const T = (x: number, y: number): P2 => [cx + fx + (x + hairSway(y, wig) * 0.6) * A, hc + y * B];
  const dk = shade(col, 0.7);
  const box: P2[] = [[cx - 1.6 * A, hc - 1.7 * B], [cx + 1.6 * A, hc - 1.7 * B], [cx + 1.6 * A, hc + 1.8 * B], [cx - 1.6 * A, hc + 1.8 * B]];
  /** the outer mass: round over the crown, straight down the sides, soft uneven tips at the shoulders */
  const mass = (): P2[] => {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * Math.PI; pts.push(T(1.08 * Math.cos(a), -0.06 + 1.02 * Math.sin(a))); }
    pts.push(T(1.1, 0.3), T(1.04, 0.72));
    // the ends: a few soft rounded locks of different lengths, flicking a little outward at the sides
    const ends: [number, number][] = [[1.06, 1.02], [0.82, 0.98], [0.58, 1.06], [0.3, 1.0], [0.0, 1.07], [-0.3, 1.0], [-0.58, 1.05], [-0.84, 0.97], [-1.06, 1.03]];
    for (let i = 0; i < ends.length - 1; i++) { const [x0, y0] = ends[i], [x1, y1] = ends[i + 1];
      for (let k = 0; k <= 6; k++) { const t = k / 6, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + 0.07 * Math.sin(Math.PI * t) * -1 + 0.05; pts.push(T(x, y)); } }
    pts.push(T(-1.04, 0.72), T(-1.1, 0.3));
    return R(pts);
  };
  const strands = (xs: number[], y0: number, y1: number) => { for (const x of xs) p.stroke(R([T(x * 0.9, y0), T(x, (y0 + y1) / 2), T(x * 1.04, y1)].map((q) => q)), 1.8 * u, dk); };
  if (mode === "behind" || mode === "back") {
    const m = mass();
    p.poly(m, null, 2 * ow);
    p.clip(m, () => { p.shadedFill(box, col, mul(col, SH_FELT), light, 1.5 * A, 0.3); if (mode === "back") strands([-0.82, -0.5, -0.18, 0.15, 0.48, 0.8], -0.8, 1.0); else strands([-0.98, 0.98], 0.15, 0.95); });
    if (mode === "back") { p.stroke(R([T(-0.15, -0.98), T(0.05, -0.6), T(0.1, -0.2)]), 1.8 * u, dk); }
    return;
  }
  if (!hp) return;
  // front cap: head outline (a touch larger) above the hairline; the hairline sweeps from high on the left (the side
  // part) down across the forehead in soft pointed locks, and drops down both sides as curtains to the jaw
  const lockN = 4, sweep = facing || 1;
  const hair = (x: number) => {
    const fr = bob ? -0.74 + 0.52 * ((x * sweep + 1) / 2) : -0.6 + 0.2 * ((x * sweep + 1) / 2);   // fringe line, lower on the swept side
    const v = ((x + 0.85) / 1.7) * lockN, i = Math.floor(v), f = v - i, tip = Math.max(0, Math.min(1, f < 0.6 ? f / 0.6 : (1 - f) / 0.4));
    const lk = Math.abs(x) < 0.85 ? 0.1 * Math.sin(Math.PI * tip * 0.5) ** 0.7 * (0.7 + 0.5 * rnd(3, i)) : 0;
    const side = Math.max(0, Math.min(1, (Math.abs(x) - 0.66) / 0.18)); const sm = side * side * (3 - 2 * side);
    return fr + lk + (0.95 - fr - lk) * sm;
  };
  const loc = (q: P2): P2 => { const [x, y] = rotPts([q], -H.rot, cx, hc)[0]; return [(x - cx - fx) / A, (y - hc) / B]; };
  const L = hp.map((q) => { const [x, y] = loc(q); return [x * 1.06, y * 1.04 - 0.02] as P2; });
  const keep = ([x, y]: P2) => y < hair(x);
  const n = L.length, s0 = Math.max(0, L.findIndex((q, i) => keep(q) && !keep(L[(i + n - 1) % n])));
  const arc = [...L.slice(s0), ...L.slice(0, s0)].filter(keep);
  if (arc.length < 3) return;
  const xa = arc[arc.length - 1][0], xb = arc[0][0], line: P2[] = [];
  for (let i = 1; i < 72; i++) { const x = xa + (xb - xa) * (i / 72); line.push([x, hair(x)]); }
  const cap = R([...arc, ...line].map(([x, y]) => T(x, y)));
  p.poly(cap, null, 2 * ow);
  p.clip(cap, () => {
    p.shadedFill(box, col, mul(col, SH_FELT), light, 1.5 * A, 0.3);
    // strand lines: from the part, sweeping across the crown and down the curtains
    const px = -0.45 * sweep;
    for (const ex of [-0.93, 0.25, 0.93]) p.stroke(R([T(px, -0.95), T((px + ex) / 2, -0.8), T(ex * 0.95, Math.abs(ex) > 0.8 ? 0.45 : -0.5)]), 1.7 * u, dk);
    p.stroke(R([T(px, -1.02), T(px + 0.05 * sweep, -0.8)]), 2.2 * u, dk);   // the side part
  });
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean, wig = 0, back = false) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "hair" && o.hairStyle === "bald") {
    // GRANDPA (user drawing 2026-11-14): bald on top with two forehead wrinkles, fluffy grey tufts over both ears
    const R2 = (pts: P2[]) => rotPts(pts, H.rot, cx, hc), dk = shade(o.hair!, 0.68);
    for (const s of [-1, 1]) {
      if (side && s < 0) continue;
      const tx = cx + s * 0.93 * H.a, ty = hc - 0.12 * H.b, tuft: P2[] = [];
      for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, bump = 1 + 0.12 * Math.max(0, Math.sin(a * 5 + s)), rx = 0.2 * H.a * bump, ry = 0.36 * H.b * bump; tuft.push([tx + Math.cos(a) * rx + s * 0.03 * H.a, ty + Math.sin(a) * ry]); }
      const rt = R2(tuft.map(([x, y]) => [x + hairSway((y - hc) / H.b, wig) * H.a, y] as P2));
      p.shadedFill(rt, o.hair!, mul(o.hair!, SH_FELT), light, H.a * 0.3, 0.35);
      p.clip(rt, () => { for (const k of [-0.15, 0.12]) p.stroke(R2(curve([tx - s * 0.08 * H.a, ty + (k - 0.12) * H.b], [tx + s * 0.04 * H.a, ty + k * H.b], [tx - s * 0.02 * H.a, ty + (k + 0.14) * H.b], 8)), 1.6 * u, dk); });
      p.poly(rt, null, ow * 0.9);
    }
    if (!back && !side) for (const [dy, w] of [[0.1, 0.24], [0.16, 0.3]]) p.stroke(R2(curve([cx - w * W, crown + dy * HH + 0.01 * HH], [cx, crown + dy * HH - 0.012 * HH], [cx + w * W, crown + dy * HH + 0.01 * HH], 12)), 1.7 * u, "#9a6a4c");
  } else if (o.hat === "hair" && (o.hairStyle === "long" || o.hairStyle === "bob") && !side) {
    longHair(p, o.hair!, cx, hc, H, light, ow, "front", wig, facing, hp, o.hairStyle === "bob");
  } else if (o.hat === "hair" && o.hairStyle === "bald") {
    elderHair(p, "bald", o.hair!, cx, hc, H, light, ow, back ? "back" : "front", side ? 1 : facing);
  } else if (o.hat === "hair" && o.hairStyle === "curly") {
    curlyHair(p, o.hair!, cx, hc, H, light, ow, "front", wig, side ? 1 : facing, hp);
  } else if (o.hat === "hair" && !side && (o.hairStyle === "spiky" || o.hairStyle === "slick" || o.hairStyle === "female" || o.hairStyle === "girl" || o.hairStyle === "boy" || o.hairStyle === "wavy")) {
    castHair(p, o.hairStyle, o.hair!, cx, hc, H, light, facing, ow, wig);
  } else if (o.hat === "cap" || o.hat === "hair" || o.hat === "beanie") {
    const cut = crown + (o.hat === "cap" ? 0.3 : o.hat === "beanie" ? 0.245 : o.hairStyle === "parted" ? 0.29 : 0.25) * HH;
    const keep = (x: number, y: number) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => { const gr = o.hat === "hair" && o.hairStyle === "parted" ? 1.075 : 1.03; return [cx + (x - cx) * gr, hc + (y - hc) * gr] as P2; });
    if (arc.length < 3) return;
    const col = o.hat === "hair" ? o.hair! : o.cap!;
    if (o.hat === "hair") {
      // real cartoon hair: an uneven hairline of fringe pieces (bangs swept to one side), two strand lines in a darker
      // hair tone, and an outline that follows the whole hair shape
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0], sx = side ? 1 : facing || 1;
      const fwdEnd = x1 > x0 ? 1 : 0;   // side view: the fringe sits at the FRONT (face side) of the head
      const style = o.hairStyle ?? "soft";
      if (style === "spiky") {                                   // messy spikes all over the crown
        const n = arc.length;
        for (let i = 1; i < n - 1; i++) {
          const k = i / (n - 1), saw = Math.abs(((k * 8 + 0.3 * rnd(seed, 60 + Math.floor(k * 8))) % 1) - 0.5) * 2;
          const g = 1 + (0.03 + 0.11 * (1 - saw) * (0.7 + 0.6 * rnd(seed, 70 + Math.floor(k * 8)))) * Math.sin(Math.PI * k);
          arc[i] = [cx + (arc[i][0] - cx) * g, hc + (arc[i][1] - hc) * g];
        }
      }
      const bumps = side ? [[0.55, 0.08], [0.75, 0.12], [0.92, 0.1]].map(([c, d]) => [fwdEnd ? c : 1 - c, d])
        : style === "spiky" ? [[0.12, 0.09], [0.3, 0.13], [0.48, 0.1], [0.66, 0.14], [0.85, 0.08]]
        : style === "slick" ? [[0.22, 0.05], [0.55, 0.075]] : style === "bun" ? [[0.14, 0.1], [0.34, 0.16], [0.52, 0.12], [0.7, 0.07], [0.86, 0.04]] : style === "parted" ? [[0.1, 0.07], [0.27, 0.13], [0.44, 0.16], [0.6, 0.11], [0.78, 0.06]] : [[0.18, 0.05], [0.42, 0.085], [0.64, 0.07], [0.84, 0.04]];
      const jit = (i: number) => 0.75 + 0.5 * rnd(seed, 40 + i);
      const fr: P2[] = [];
      for (let i = 1; i < 40; i++) {
        const k = i / 40;
        let dy = 0;
        bumps.forEach(([c, d], j) => { const w = (o.hairStyle === "slick" && !side) ? 0.3 : 0.11; dy = Math.max(dy, d * jit(j) * Math.max(0, 1 - Math.abs(k - c + 0.03 * sx) / w) ** 1.4); });   // pointed locks
        const sweep = side ? 0 : sx * 6 * u * dy * 4;   // the tips lean to one side
        fr.push([x0 + (x1 - x0) * k + sweep, y0 + (y1 - y0) * k + dy * HH - 0.02 * HH]);
      }
      const hair = [...arc, ...fr].map(([x, y]) => [x + hairSway((y - hc) / H.b, wig) * H.a, y] as P2);
      p.shadedFill(hair, col, mul(col, SH_FELT), light, H.a, 0.35);
      p.clip(hair, () => {
        const dk = shade(col, 0.68);
        for (const [c, bend] of (side ? [[0.42, 1], [0.7, 1]] : (o.hairStyle === "slick" ? [[0.25, 1], [0.45, 1], [0.65, 1]] : o.hairStyle === "parted" ? [[0.22, 1], [0.4, 1], [0.58, 1], [0.78, -1]] : [[0.32, 1], [0.62, -1]])) as number[][]) {
          const tx = x0 + (x1 - x0) * c, ty = y0 + (y1 - y0) * c + 0.08 * HH;
          p.stroke(curve([cx + (tx - cx) * 0.3, crown + 0.06 * HH], [tx + bend * sx * 6 * u, (crown + ty) / 2], [tx, ty], 10), 1.8 * u, dk);
        }
      });
      p.poly(hair, null, ow);
    } else {
      p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
      p.poly(arc, null, ow);
      if (o.hat === "beanie") {   // a rolled ribbed cuff sitting high on the forehead (eyes and brows stay clear)
        const a0 = arc[arc.length - 1], a1 = arc[0];
        p.line([[a0[0] + (a1[0] - a0[0]) * 0.02, a0[1] - 0.035 * HH], [a1[0] - (a1[0] - a0[0]) * 0.02, a1[1] - 0.035 * HH]], shade(col, 1.25), 0.075 * HH);
        p.clip(arc, () => { for (let k = 1; k < 9; k++) { const x = a0[0] + (a1[0] - a0[0]) * (k / 9); p.stroke([[x, a0[1] - 0.07 * HH], [x, a0[1]]], 1.6 * u, shade(col, 0.7)); } });
      }
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else if (!back) {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "fedora") {
    // 1940s felt fedora: pinched crown, ribbon band, wide brim tilted with the head
    const yb = crown + 0.2 * HH, ht = 0.36 * HH, wb = 0.36 * W, wt = 0.3 * W, col = o.cap ?? "#5a4a3c";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht + 4 * u], [cx - 8 * u, yb - ht - 2 * u], [cx, yb - ht + 6 * u], [cx + 8 * u, yb - ht - 2 * u], [cx + wt, yb - ht + 4 * u]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.08 * HH], [cx + wt + 4 * u, yb - 0.08 * HH]]), "#2a2228", 0.1 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.56 * W, 0.07 * HH, shade(col, 0.85), ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "service") {
    // US Navy officer's service cap, khaki cover: flat crown wider than the head, dark band, black visor
    const col = o.cap ?? "#c9b27e", yb = crown + 0.26 * HH, ht = 0.24 * HH, wb = 0.42 * W, wt = 0.56 * W;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht + 3 * u], [cx - wt + 6 * u, yb - ht - 2 * u], [cx + wt - 6 * u, yb - ht - 2 * u], [cx + wt, yb - ht + 3 * u]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.06 * HH], [cx + wt + 4 * u, yb - 0.06 * HH]]), "#3a3128", 0.09 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) p.poly(R([[cx + 26 * u, yb - 2 * u], [cx + 56 * u, yb + 9 * u], [cx + 26 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
    else if (!back) {
      const [px, py] = R([[cx + 3 * u * facing, yb + 2 * u]])[0];
      p.ell(px, py, 34 * u, 0.05 * HH, "#16171b", 2.5 * u, 0, 180, deg); // visor
      const [bx, by] = R([[cx, yb - 0.12 * HH]])[0];
      p.ell(bx, by, 6 * u, 5.5 * u, "#e8c45a", 1.8 * u, 0, 360, deg); // gold badge
    }
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | ["hammer", number];

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 132, torso: 0.84, legs: 1.3, tw: 0.68 },
  stout: { a: 132, torso: 0.9, legs: 1.22, tw: 0.78 },
  kid: { a: 126, torso: 0.8, legs: 0.95, tw: 0.7 },
};

export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall"; look?: number; blink?: boolean | number; lift?: number;
  /** sit mode: hip height above the soles in design units (the seat height of a real chair / couch / car seat), so the
   *  bottom rests ON the cushion and the feet stay on the floor (shins reach down); omitted = the old low cartoon sit */
  seat?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** side-view run cycle phase (0..1 per stride pair); the drawing faces +x, the card mirrors it for leftward runs */
  run?: number; runK?: number;
  /** both hands up on a rope above the head (0 = chest height .. 1 = full stretch); point = right arm points up-out */
  reach?: number; point?: number; hands?: "hips" | "mouth";
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
  /** explicit arms: given the body rig, elbow + hand per screen side (l = screen left), front = drawn over the torso */
  rig?: (g: Rig) => ArmSpec;
  /** drawn last, over everything (props in hands, juice drops on the face); xk must encode its state (cache key) */
  extra?: (p: Pen, g: Rig) => void; xk?: string;
  // ---- "alive" cast (alive cast, approved 2026-11-07); drive these through alive.ts, which quantizes them for the pose cache ----
  /** back view: back of the head (hair from behind, no face) and body; picked automatically when the character
   *  moves away from the camera (AliveActor). The card itself still faces the camera (full billboard rule). */
  back?: boolean;
  /** anticipation crouch 0..1: knees bend out, body drops, arms swing back (before a jump, after a landing) */
  crouch?: number;
  /** airborne 0..1: feet tucked up, arms thrown up (the jump itself) */
  air?: number;
  /** follow-through -1..1: hair tips and loose clothes (shirt hem, tie, hood) sway sideways after a quick move or stop */
  wiggle?: number;
  /** talking mouth 0 (closed: the expression's own mouth) .. 3 (wide open); dark red inside, simple shapes */
  talk?: number;
  /** soft 3D shading strength 0..1 (recurring cast): shadow side away from `light`, head highlight, faint rim */
  soft?: number;
  /** big eyes only: vertical gaze -1 (up) .. 1 (down) */
  lookY?: number;
};
export type Rig = { hc: number; crown: number; chin: number; torsoBot: number; W: number; HH: number; u: number; shL: P2; shR: P2; tcx: number; Ta: number; hipY: number; handL?: P2; handR?: P2; ha?: number };
export type ArmSpec = { l?: [P2, P2]; r?: [P2, P2]; lf?: boolean; rf?: boolean };

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts): void => {
  SOFT = clamp(opts.soft ?? 0, 0, 1);   // soft 3D shading (opt-in)
  LADY = !!o.lady; PAINTED = !!o.painted; BLUSH = o.blush !== false; BACKV = !!opts.back; GLASSES = o.glasses; MASK = o.mask; TIE_NOW = o.hairTie ?? TIE_COL; GIRLF = o.hairStyle === "girl"; BIGEYE = o.bigEyes ?? null; FRECK = o.freckles ?? null; LOOKY = clamp(opts.lookY ?? 0, -1, 1); BROWG = o.hairStyle === "wavy" ? (o.hair ?? "#cfcbc5") : o.hairStyle === "cloud" ? "#f7f5f0" : null; BEARD = o.beard ?? null; SCRUFF = o.scruff ?? null;
  if (opts.run !== undefined) return bodyRun(p, o, opts);
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1, reach, point, hands, back = false, crouch = 0, air = 0, wiggle = 0, talk = 0 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.face || o.skin ? (o.skin ?? CAST_SKIN) : mix(o.skin ?? SKIN, SKIN, 0.82), two = Math.PI * 2, lid = lidOf(blink);
  const H0 = headBlob(seed, Bd.a, facing), H = o.face ? castHead(H0, o.face) : H0, W = 2 * H.a, HH = o.face ? 1.9 * H.a : 2 * H.b, u = W / 100;   // cast: body size independent of head shape
  const HK = o.face ? CAST_HEAD_K : HEAD_K, legs = Bd.legs * (o.face ? CAST_LEG_K : 1) * (o.legK ?? 1), tall = (1 + Bd.torso + legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const seatH = mode === "sit" && opts.seat ? Math.max(opts.seat, 0.32 * HH) : 0.32 * HH;
  const torsoBot = mode === "sit" ? sole - seatH + 0.12 * HH : sole - legs * HH + bob + crouch * 0.26 * HH;   // crouch: bent knees drop the body
  // cast (o.face): match the approved cast sheet exactly: bold black outlines, warm peach skin, big heads wider than the torso
  const Hh: Blob = { ...H, a: H.a * HK, b: H.b * HK };
  const chin = torsoBot - Bd.torso * (o.face ? CAST_TORSO_K : 1) * HH, hc = chin - Hh.b * 0.94, crown = hc - Hh.b, hipY = torsoBot - 0.12 * HH;
  const cast = !!o.face, thick = thickAngle(light), ow = (cast ? CAST_OW : 3.0) * u * (o.painted ? 0.7 : 1);
  const legCol = INK, armCol = INK, footCol = o.boots;
  const legW = 4.2 * u, footW = 6.5 * u;
  /** the cast's chunky rounded shoe: a brown capsule pointing outward, flat sole */
  const castShoe = (fx: number, fy: number, side: number) => {
    if (back) { p.poly(rrect(fx - 10 * u, fy - 9 * u, fx + 10 * u, fy + 2 * u, 5.5 * u), footCol, ow * 0.9); return; }   // heels from behind
    const x0 = fx - side * 3 * u, x1 = fx + side * 24 * u, l = Math.min(x0, x1), r = Math.max(x0, x1);
    p.poly(rrect(l, fy - 9 * u, r, fy + 2 * u, 5.5 * u), footCol, ow * 0.9);
  };
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const tall = seatH > 0.33 * HH;   // a real seat: thighs come toward us (knees just below the hips), shins straight down to the floor
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = tall ? [300 + side * 33 * u, hipY + 0.1 * HH] : [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * (tall ? 27 : 44) * u, sole - 8 * u];
      if (tall) {   // thighs come toward us: a short rounded knee cap at the front of the seat (foreshortened thigh)
        p.ell(k[0], k[1] - 3 * u, 11 * u, 9 * u, o.trousers ?? o.jeans ?? o.pants ?? legCol, CAST_OW * u * 0.8);
      }
      if (o.marpat) { const lp = fatLimb(curve(h, k, f, 8), 9 * u, 7.5 * u); camoFill(p, lp, h[0], h[1], 2.3 * u); p.poly(lp, null, CAST_OW * u * 0.8); }
      else if (o.trousers) { p.stroke(curve(h, k, f), legW * 1.5, INK); p.stroke(curve(h, k, f), legW * 0.8, o.trousers); }
      else p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L + air * 0.2 * HH;          // air: both feet tucked up
      const hx = 300 + side * (cast ? 17 : 15) * u, fx = 300 + side * (cast ? 19 : 22) * u + side * crouch * 7 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16 + crouch * 24 * u + air * 8 * u), (hipY + fy) / 2 - up * 0.08];
      if (o.marpat) {   // wide MARPAT trouser leg, bloused (gathered) over the coyote boot
        const c = curve([hx, hipY], k, [fx, fy - 9 * u], 8), lp = fatLimb(c, 10.5 * u, 9 * u);
        camoFill(p, lp, hx - 12 * u, hipY, 2.3 * u); p.poly(lp, null, CAST_OW * u * 0.85);
        p.stroke([[hx + side * 7 * u, hipY + 0.35 * (fy - hipY)], [hx + side * 7.5 * u, hipY + 0.52 * (fy - hipY)]], 1.4 * u, "rgba(20,18,12,0.55)");   // cargo pocket
        p.poly(rrect(fx - 9 * u, fy - 13 * u, fx + 9 * u, fy - 4 * u, 3 * u), o.boots, CAST_OW * u * 0.75);   // boot shaft
        const bl = [[fx - 11.5 * u, fy - 19 * u], [fx + 11.5 * u, fy - 19 * u], [fx + 10.5 * u, fy - 11 * u], [fx - 10.5 * u, fy - 11 * u]] as P2[];
        camoFill(p, bl, hx - 12 * u, hipY, 2.3 * u); p.poly(bl, null, CAST_OW * u * 0.75);
      }
      else if (o.jeans) { const c = curve([hx, hipY], k, [fx, fy - 3 * u]); p.stroke(c, legW * 2.3, INK); p.stroke(c, legW * 1.6, o.jeans); }
      else if (o.trousers) { const c = curve([hx, hipY], k, [fx, fy - 2 * u]); const w = cast ? CAST_LEG * u : legW * 1.5; p.stroke(c, w, INK); p.stroke(c, w - 2 * (cast ? 0.32 * ow : 0.35 * legW), o.trousers); }
      else p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      if (cast) castShoe(fx, fy, side); else footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
      if (o.fins) finFront(p, o.fins, fx, fy, side, u);
    }
  }
  if (o.shorts && mode !== "sit" && mode !== "fall") for (const side of [-1, 1]) p.band([[300 + side * 14 * u, hipY - 4 * u], [300 + side * 17 * u, hipY + 0.15 * HH]], o.shorts, 19 * u, 2.2 * u, "butt");
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = cast   // cast: a round-bellied bean like the sheet (narrower shoulders, full round bottom)
    ? { a: ((CAST_TW / 2) * W) / 1.06 * (o.puffer ? 1.13 : o.marpat ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.2 * HH)), nTop: o.marpat ? 3.4 : 2.1, nBot: o.marpat ? 3.0 : 2.05, egg: o.marpat ? 0.02 : 0.16, asym: 0.03 * facing, rot: 0, noise: 0.004, seed: seed + 7 }
    : { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b;
  const tp = blobPts(tcx, tcy, T).map(([x, y]) => [x + wiggle * 6 * u * clamp((y - tcy) / T.b, 0, 1) ** 1.5, y] as P2);   // loose hem sways
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];
  const rig: Rig = { hc, crown, chin, torsoBot, W, HH, u, shL: sh(-1), shR: sh(1), tcx, Ta: T.a, hipY, ha: Hh.a };
  const spec = opts.rig ? opts.rig(rig) : null;
  if (spec) for (const side of [-1, 1]) {
    const a = side < 0 ? spec.l : spec.r;
    if (a) arms.push({ pts: [sh(side), a[0], a[1]], front: side < 0 ? !!spec.lf : !!spec.rf });
    else if (mode === "sit") arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
    else arms.push({ pts: hang(side, 0), front: false });
  }
  else if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else if (reach !== undefined) {
    const k = clamp(reach, 0, 1), S = sh(1), S2 = sh(-1);
    const up: P2 = [tcx + 0.62 * T.a + 6 * u, crown - 0.12 * HH * k + (1 - k) * 0.7 * HH];
    const lo: P2 = [tcx + 0.7 * T.a + 4 * u, chin + 0.28 * HH];
    arms.push({ pts: [S, [tcx + 1.2 * T.a + 12 * u, S[1] - 0.15 * HH], up], front: false });
    arms.push({ pts: [S2, [tcx - 0.2 * T.a, S2[1] + 0.32 * HH], lo], front: true });
  } else if (hands === "hips" || hands === "mouth") {
    for (const side of [-1, 1]) {
      const S = sh(side);
      if (hands === "hips") arms.push({ pts: [S, [tcx + side * (1.35 * T.a + 10 * u), S[1] + 0.3 * HH], [tcx + side * 0.95 * T.a, torsoBot - 0.25 * HH]], front: false });
      else arms.push({ pts: [S, [tcx + side * (1.05 * T.a + 6 * u), S[1] + 0.35 * HH], [300 + side * 9 * u, chin + 0.02 * HH]], front: true });
    }
  } else if (point !== undefined) {
    arms.push({ pts: hang(-1, 0), front: false });
    const S = sh(1), k = clamp(point, 0, 1);
    arms.push({ pts: [S, [tcx + 1.2 * T.a + 14 * u, S[1] - 0.2 * HH * k], [tcx + 1.3 * T.a + 34 * u, S[1] - 0.62 * HH * k]], front: false });
  } else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  // anticipation crouch: arms swing back (out and up a little); air: arms thrown up over the head
  if (!spec && (crouch > 0 || air > 0) && mode !== "sit" && mode !== "fall") for (const a of arms) {
    if (a.front) continue;
    const side = a.pts[0][0] < tcx ? -1 : 1, [, e0, h0] = a.pts;
    const eB: P2 = [e0[0] + side * 9 * u * crouch, e0[1] - 0.04 * HH * crouch], hB: P2 = [h0[0] + side * 20 * u * crouch, h0[1] - 0.14 * HH * crouch];
    const eU: P2 = [tcx + side * (1.45 * T.a + 22 * u), chin + 0.08 * HH], hU: P2 = [tcx + side * (1.3 * T.a + 34 * u), crown + 0.04 * HH];
    a.pts = [a.pts[0], lerp2(eB, eU, air), lerp2(hB, hU, air)];
  }
  const drawArm = (a: Arm) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), (cast ? CAST_ARM : 4.4) * u, INK);
    if (o.marpat) {   // short rolled sleeve: camo stub from the shoulder + the lighter inside-fabric cuff band above the elbow
      const [S, E] = a.pts, d = Math.hypot(E[0] - S[0], E[1] - S[1]) || 1, k = Math.min(0.66, 24 * u / d), M: P2 = [S[0] + (E[0] - S[0]) * k, S[1] + (E[1] - S[1]) * k];
      const C0: P2 = [S[0] + (E[0] - S[0]) * k * 0.72, S[1] + (E[1] - S[1]) * k * 0.72];
      const sl = fatLimb([S, C0], 12 * u, 10.5 * u); camoFill(p, sl, S[0], S[1], 2.3 * u); p.poly(sl, null, CAST_OW * u * 0.75);
      const cf = fatLimb([C0, M], 11 * u, 10.5 * u); p.poly(cf, "#b8b089", CAST_OW * u * 0.75);
      p.stroke([[(C0[0] + M[0]) / 2 - 0.5 * (M[1] - C0[1]), (C0[1] + M[1]) / 2], [(C0[0] + M[0]) / 2 + 0.5 * (M[1] - C0[1]), (C0[1] + M[1]) / 2]], 0.9 * u, "rgba(80,70,40,0.45)");
    }
    if (o.mittens) mitten(p, a.pts[1], a.pts[2], (cast ? CAST_HAND : 5.5) * u, o.gloves ?? INK);
    else if (o.gloves) p.ell(a.pts[2][0], a.pts[2][1], (cast ? CAST_HAND : 5.5) * u * 1.05, (cast ? CAST_HAND : 5.5) * u * 1.05, o.gloves, 2.4 * u);
    else p.dot(a.pts[2][0], a.pts[2][1], (cast ? CAST_HAND : 5.5) * u); };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  if (o.pack && !back && mode !== "fall") packBody(p, o.pack, tcx - (facing || -0.7) * 0.42 * T.a, chin, torsoBot, T.a, HH, u, ow, seed, facing || -0.7, false);
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    if (o.cardigan) p.clip(sp, () => { for (const s of [-1, 1]) { const pts: P2[] = [[300 + s * 0.14 * W * (back ? -0.2 : 1), chin - 0.1 * HH], [300 + s * 0.6 * W, chin - 0.1 * HH], [300 + s * 0.6 * W, chin + 0.5 * HH], [300 + s * 0.17 * W * (back ? -0.2 : 1), chin + 0.5 * HH]];
      p.gradFill(pts, o.cardigan!, mul(o.cardigan!, SH_CLOTH), light); if (!back) p.stroke([pts[0], pts[3]], 2.2 * u, INK); } });
    p.inkRing(sp, ow * 0.9, thick);
    if (o.pigtails && !back) {                                       // pinafore bib + straps over the shirt
      const by = chin + 0.22 * HH; p.poly(rrect(300 - 0.2 * W, by, 300 + 0.2 * W, chin + 0.45 * HH, 3 * u), o.dress!, 1.4 * u);
      for (const sd of [-1, 1]) p.band([[300 + sd * 0.17 * W, by + 2 * u], [300 + sd * 0.24 * W, chin + 0.02 * HH]], o.dress!, 5 * u, 1.1 * u);
      for (const sd of [-1, 1]) p.dot(300 + sd * 0.15 * W, by + 5 * u, 2.2 * u, "#e8c45a");
    }
    if (o.heart && !back) { const hx = 300 + 0.03 * W, hy = chin + (o.pigtails ? 0.32 : 0.14) * HH, r = 3.4 * u;
      p.poly([[hx, hy + 1.8 * r], [hx - 1.9 * r, hy], [hx - 1.6 * r, hy - 0.9 * r], [hx - 0.8 * r, hy - 1.2 * r], [hx, hy - 0.5 * r], [hx + 0.8 * r, hy - 1.2 * r], [hx + 1.6 * r, hy - 0.9 * r], [hx + 1.9 * r, hy]], o.heart, 1.0 * u); }
    if (o.apron && !back) {                                          // bib apron with a waist tie
      const ap: P2[] = [[300 - 0.17 * W, chin + 0.12 * HH], [300 + 0.17 * W, chin + 0.12 * HH], [300 + 0.2 * W, chin + 0.42 * HH], [300 + 0.3 * W, chin + 0.46 * HH], [300 + 0.33 * W, sole - 0.5 * HH], [300 - 0.33 * W, sole - 0.5 * HH], [300 - 0.3 * W, chin + 0.46 * HH], [300 - 0.2 * W, chin + 0.42 * HH]];
      p.poly(ap, o.apron, 1.6 * u); p.stroke([[300 - 0.31 * W, chin + 0.45 * HH], [300 + 0.31 * W, chin + 0.45 * HH]], 2.2 * u, shade(o.apron, 0.85));
      if (o.pencils) for (let i = 0; i < 3; i++) { const px = 300 - 0.08 * W + i * 0.07 * W, top = chin + (0.5 - (i % 2) * 0.04) * HH;
        p.stroke([[px, top], [px + i * 0.6 * u - 0.6 * u, chin + 0.66 * HH]], 4.2 * u, INK); p.stroke([[px, top + 1.5 * u], [px + i * 0.6 * u - 0.6 * u, chin + 0.66 * HH]], 2.6 * u, i === 1 ? "#d84a3a" : o.pencils);
        p.dot(px, top, 1.6 * u, i === 1 ? "#d84a3a" : "#e8a0a0"); }
      p.poly(rrect(300 - 0.14 * W, chin + 0.62 * HH, 300 + 0.14 * W, chin + 0.78 * HH, 2 * u), shade(o.apron, 0.95), 1.2 * u);
    }
  } else {
    if (cast) p.poly(tp, o.jacket, 0); else p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);   // cast: flat shirt colour
    p.clip(tp, () => {
      if (o.marpat) {
        camoFill(p, tp, tcx - 60 * u, chin, 2.3 * u);
        if (!back) {
          const fx = 2 * u * facing;
          p.stroke([[tcx + fx, chin + 0.04 * HH], [tcx + fx, torsoBot + 0.05 * HH]], 1.6 * u, "rgba(20,18,12,0.7)");   // front placket
          for (const sd of [-1, 1]) {                                   // two slanted chest pockets with flaps
            const px = tcx + fx + sd * 0.5 * T.a, py = chin + 0.3 * HH, pw = 0.3 * T.a, ph = 0.24 * HH, sl = sd * 2.5 * u;
            p.poly([[px - pw + sl, py], [px + pw + sl, py], [px + pw - sl, py + ph], [px - pw - sl, py + ph]], null, 1.3 * u);
            const fl: P2[] = [[px - pw + sl - u, py - 1.5 * u], [px + pw + sl + u, py - 1.5 * u], [px + pw + sl * 0.6, py + 0.08 * HH], [px - pw + sl * 0.6, py + 0.08 * HH]];
            camoFill(p, fl, px - 10 * u, py, 2.3 * u); p.poly(fl, null, 1.3 * u);
            p.poly(fl.slice(2).concat([[fl[3][0], fl[3][1] + 1.5 * u], [fl[2][0], fl[2][1] + 1.5 * u]] as P2[]).slice(0, 4), "rgba(20,16,10,0.35)", 0);
            if (sd > 0) ega(p, px + sl * 0.2, py + 0.15 * HH, 0.95 * u);   // wearer's LEFT chest pocket = screen right in front view
          }
          p.stroke([[tcx - 1.2 * T.a, torsoBot - 0.24 * HH], [tcx + 1.2 * T.a, torsoBot - 0.24 * HH]], 1.0 * u, "rgba(20,18,12,0.35)");   // untucked hem fold
        } else p.stroke([[tcx, chin + 0.08 * HH], [tcx, chin + 0.2 * HH]], 1.0 * u, "rgba(20,18,12,0.4)");   // back yoke seam
      }
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.panel && !back) {
        p.poly([[tcx - 1.4 * T.a, chin + 0.1 * HH], [tcx + 1.4 * T.a, chin + 0.42 * HH], [tcx + 1.4 * T.a, chin + 0.72 * HH], [tcx - 1.4 * T.a, chin + 0.4 * HH]], o.panel, 0);
        if (o.panel2) p.poly([[tcx - 1.4 * T.a, chin + 0.46 * HH], [tcx + 1.4 * T.a, chin + 0.78 * HH], [tcx + 1.4 * T.a, chin + 0.88 * HH], [tcx - 1.4 * T.a, chin + 0.56 * HH]], o.panel2, 0);
        p.stroke([[tcx + 2 * u * facing, chin], [tcx + 2 * u * facing, torsoBot]], 2.2 * u, shade(o.jacket, 0.6)); // zip
      }
      if (o.jeans) { p.band([[tcx - 1.5 * T.a, torsoBot - 0.08 * HH], [tcx + 1.5 * T.a, torsoBot - 0.08 * HH]], o.jeans, 0.26 * HH, 0);
        p.band([[tcx - 1.5 * T.a, torsoBot - 0.2 * HH], [tcx + 1.5 * T.a, torsoBot - 0.2 * HH]], shade(o.jeans, 0.7), 0.03 * HH, 0);
        p.dot(tcx, torsoBot - 0.2 * HH, 2.4 * u, "#c8a040"); }
      if (o.cardigan && !o.hoodie && !o.dress) {                       // Teleport Heist (2026-11-17): open knit CARDIGAN over the shirt (any body)
        const cg = o.cardigan, dk = shade(cg, 0.62);
        if (back) p.poly([[tcx - 1.6 * T.a, chin - 0.2 * HH], [tcx + 1.6 * T.a, chin - 0.2 * HH], [tcx + 1.6 * T.a, torsoBot + 0.1 * HH], [tcx - 1.6 * T.a, torsoBot + 0.1 * HH]], cg, 0);
        else {
          for (const s of [-1, 1]) p.poly([[tcx + s * 0.3 * T.a, chin - 0.1 * HH], [tcx + s * 1.6 * T.a, chin - 0.1 * HH], [tcx + s * 1.6 * T.a, torsoBot + 0.1 * HH], [tcx + s * 0.46 * T.a, torsoBot + 0.1 * HH]], cg, 0);
          for (const s of [-1, 1]) { p.stroke([[tcx + s * 0.3 * T.a, chin - 0.05 * HH], [tcx + s * 0.46 * T.a, torsoBot]], 2.4 * u, dk);       // the opening edges
            for (let k = 0; k < 5; k++) { const yy = chin + (0.12 + k * 0.17) * HH; p.stroke([[tcx + s * (0.7 + 0.12 * (k % 2)) * T.a, yy], [tcx + s * (0.72 + 0.12 * (k % 2)) * T.a, yy + 0.12 * HH]], 1.3 * u, shade(cg, 0.8)); }   // knit ribs
            p.stroke([[tcx + s * 0.62 * T.a, torsoBot - 0.36 * HH], [tcx + s * 1.12 * T.a, torsoBot - 0.36 * HH]], 1.6 * u, dk); }   // pocket tops
          for (let k = 0; k < 4; k++) p.dot(tcx - 0.42 * T.a, chin + (0.14 + k * 0.2) * HH, 2.6 * u, shade(cg, 0.5));   // buttons
          p.band([[tcx - 1.6 * T.a, torsoBot - 0.04 * HH], [tcx - 0.46 * T.a, torsoBot - 0.04 * HH]], shade(cg, 0.82), 0.09 * HH, 0);
          p.band([[tcx + 0.46 * T.a, torsoBot - 0.04 * HH], [tcx + 1.6 * T.a, torsoBot - 0.04 * HH]], shade(cg, 0.82), 0.09 * HH, 0);
        }
      }
      if (o.hoodie && back) p.poly([[tcx - 1.6 * T.a, chin - 0.2 * HH], [tcx + 1.6 * T.a, chin - 0.2 * HH], [tcx + 1.6 * T.a, torsoBot + 0.1 * HH], [tcx - 1.6 * T.a, torsoBot + 0.1 * HH]], o.hoodie, 0);
      else if (o.hoodie) {                                            // open zip-up hoodie over the T-shirt
        for (const s of [-1, 1]) p.poly([[tcx + s * 0.32 * T.a, chin - 0.1 * HH], [tcx + s * 1.6 * T.a, chin - 0.1 * HH], [tcx + s * 1.6 * T.a, torsoBot + 0.1 * HH], [tcx + s * 0.38 * T.a, torsoBot + 0.1 * HH]], o.hoodie, 0);
        for (const s of [-1, 1]) { if (!o.pocket) p.stroke([[tcx + s * 0.34 * T.a, chin], [tcx + s * 0.4 * T.a, torsoBot - 0.24 * HH]], 2.2 * u, shade(o.hoodie, 0.6));
          p.stroke([[tcx + s * 0.5 * T.a, chin - 0.02 * HH], [tcx + s * 0.55 * T.a, chin + 0.3 * HH]], 1.6 * u, "#f4f0e6"); p.dot(tcx + s * 0.55 * T.a, chin + 0.31 * HH, 2.4 * u, "#f4f0e6");
          p.stroke([[tcx + s * 0.75 * T.a, torsoBot - 0.5 * HH], [tcx + s * 1.05 * T.a, torsoBot - 0.32 * HH]], 1.6 * u, shade(o.hoodie, 0.65)); }
        p.band([[tcx - 1.6 * T.a, torsoBot - 0.3 * HH], [tcx - 0.38 * T.a, torsoBot - 0.3 * HH]], shade(o.hoodie, 0.86), 0.07 * HH, 0);
        p.band([[tcx + 0.38 * T.a, torsoBot - 0.3 * HH], [tcx + 1.6 * T.a, torsoBot - 0.3 * HH]], shade(o.hoodie, 0.86), 0.07 * HH, 0);
        if (o.bolt) { const bx = tcx + 0.02 * T.a, by = chin + 0.38 * HH;
          p.poly([[bx + 2 * u, by - 9 * u], [bx - 5 * u, by + 1 * u], [bx, by + 1 * u], [bx - 3 * u, by + 9 * u], [bx + 5 * u, by - 2 * u], [bx, by - 2 * u]], o.bolt, 1.2 * u); }
      }
      if (o.trim && !back) {                                              // gold piping: lapels, hem, buttons
        for (const s of [-1, 1]) { p.stroke([[tcx + s * 0.08 * T.a, chin + 0.02 * HH], [tcx + s * 0.55 * T.a, chin + 0.5 * HH], [tcx + s * 0.12 * T.a, torsoBot - 0.1 * HH]], 3.2 * u, o.trim); }
        p.band([[tcx - 1.6 * T.a, torsoBot - 0.06 * HH], [tcx + 1.6 * T.a, torsoBot - 0.06 * HH]], o.trim, 0.035 * HH, 0);
        for (let i = 0; i < 2; i++) { p.dot(tcx + 0.3 * T.a, chin + (0.62 + i * 0.18) * HH, 3.2 * u, INK); p.dot(tcx + 0.3 * T.a, chin + (0.62 + i * 0.18) * HH, 2.4 * u, o.trim); }
      }
      if (o.vest) { for (const s of [-1, 1]) p.poly([[tcx + s * (back ? -0.05 : 0.12) * T.a, chin - 0.1 * HH], [tcx + s * 1.5 * T.a, chin - 0.1 * HH], [tcx + s * 1.5 * T.a, torsoBot + 0.1 * HH], [tcx + s * (back ? -0.05 : 0.18) * T.a, torsoBot + 0.1 * HH]], o.vest, 0);
        p.band([[tcx - 1.5 * T.a, chin + 0.55 * HH], [tcx + 1.5 * T.a, chin + 0.55 * HH]], "#f2f4f0", 0.07 * HH, 0); }
      if (o.waistcoat && !back) {                                       // open coat over a buttoned waistcoat (Shovel Seller)
        const wc = o.waistcoat;
        p.poly([[tcx - 0.6 * T.a, chin - 0.06 * HH], [tcx + 0.6 * T.a, chin - 0.06 * HH], [tcx + 0.85 * T.a, torsoBot + 0.02 * HH], [tcx + 0.16 * T.a, torsoBot + 0.13 * HH], [tcx, torsoBot + 0.05 * HH], [tcx - 0.16 * T.a, torsoBot + 0.13 * HH], [tcx - 0.85 * T.a, torsoBot + 0.02 * HH]], wc, 1.6 * u);
        p.poly([[tcx - 0.36 * T.a, chin - 0.06 * HH], [tcx + 0.36 * T.a, chin - 0.06 * HH], [tcx, chin + 0.3 * HH]], o.collar ?? "#f2ece0", 1.2 * u);
        for (let i = 0; i < 3; i++) { p.dot(tcx, chin + (0.4 + i * 0.15) * HH, 3.0 * u, INK); p.dot(tcx, chin + (0.4 + i * 0.15) * HH, 2.2 * u, shade(wc, 0.55)); }
        for (const s of [-1, 1]) p.poly([[tcx + s * 0.6 * T.a, chin - 0.07 * HH], [tcx + s * 1.0 * T.a, chin - 0.07 * HH], [tcx + s * 1.12 * T.a, chin + 0.28 * HH], [tcx + s * 0.78 * T.a, chin + 0.5 * HH]], shade(o.jacket, 0.78), 1.4 * u);
      }
      if (o.shorts) { p.band([[tcx - 1.5 * T.a, torsoBot - 0.1 * HH], [tcx + 1.5 * T.a, torsoBot - 0.1 * HH]], o.shorts, 0.3 * HH, 0);
        p.band([[tcx - 1.5 * T.a, torsoBot - 0.24 * HH], [tcx + 1.5 * T.a, torsoBot - 0.24 * HH]], shade(o.shorts, 0.8), 0.025 * HH, 0);
        for (const s of [-1, 1]) p.stroke([[tcx + s * 0.9 * T.a, torsoBot - 0.24 * HH], [tcx + s * 0.95 * T.a, torsoBot + 0.05 * HH]], 2.4 * u, "#f4f4f0"); }
      if (o.tank && !back) { // vest: skin at the scoop neck and the deep arm holes, thin grey rib trim
        const nx = tcx + 3 * u * facing;
        p.ell(nx, chin + 0.02 * HH, 0.34 * T.a, 0.24 * HH, skin, 0);
        for (const s of [-1, 1]) p.ell(tcx + s * 1.05 * T.a, chin + 0.12 * HH, 0.42 * T.a, 0.36 * HH, skin, 0);
        p.arc(nx, chin + 0.02 * HH, 0.34 * T.a, 0.24 * HH, 0, 180, 2.2 * u, "#b8c0cc");
        for (const s of [-1, 1]) p.arc(tcx + s * 1.05 * T.a, chin + 0.12 * HH, 0.42 * T.a, 0.36 * HH, s > 0 ? 90 : -90, s > 0 ? 270 : 90, 2.2 * u, "#b8c0cc");
      }
      if ((o.badge || o.collar) && !back) {
        for (const s of (o.badge ? [-1, 1] : [1])) {
          const px = tcx + s * 0.45 * T.a, py = chin + 0.42 * HH, w = 0.32 * T.a, h = 0.2 * HH;
          p.poly([[px - w, py], [px + w, py], [px + w, py + h], [px - w, py + h]], shade(o.jacket, 0.9), 1.2 * u);
          p.poly([[px - w, py - 2 * u], [px + w, py - 2 * u], [px + w * 0.9, py + 0.07 * HH], [px - w * 0.9, py + 0.07 * HH]], shade(o.jacket, 0.82), 1.2 * u);
          p.dot(px, py + 0.05 * HH, 1.6 * u, shade(o.jacket, 0.55));
        }
        if (!o.badge && o.patch) { const bx = tcx - 0.5 * T.a, by = chin + 0.42 * HH; p.poly([[bx - 0.28 * T.a, by], [bx + 0.28 * T.a, by], [bx + 0.28 * T.a, by + 0.12 * HH], [bx - 0.28 * T.a, by + 0.12 * HH]], "#f2efe4", 1.2 * u);
          for (let i = 0; i < 3; i++) p.stroke([[bx - 0.2 * T.a + i * 0.15 * T.a, by + 0.06 * HH], [bx - 0.12 * T.a + i * 0.15 * T.a, by + 0.06 * HH]], 1.6 * u, "#3a3a44"); }
        if (o.badge) {
          const yb = torsoBot - 0.2 * HH;
          p.band([[tcx - 1.6 * T.a, yb], [tcx + 1.6 * T.a, yb]], "#1a1a20", 0.09 * HH, 0);
          p.poly([[tcx - 7 * u, yb - 6 * u], [tcx + 7 * u, yb - 6 * u], [tcx + 7 * u, yb + 6 * u], [tcx - 7 * u, yb + 6 * u]], "#d8c070", 1.2 * u);
          p.poly([[tcx + 0.65 * T.a, yb], [tcx + 0.95 * T.a, yb], [tcx + 0.95 * T.a, yb + 0.22 * HH], [tcx + 0.65 * T.a, yb + 0.22 * HH]], "#2a2a30", 1.2 * u);
          p.ell(tcx - 0.75 * T.a, yb - 0.02 * HH, 0.12 * T.a, 0.1 * HH, "#3a3a44", 1.2 * u);
        }
      }
      if (o.badge && !back) { const bx = tcx - 0.45 * T.a, by = chin + 0.32 * HH; p.poly([[bx, by - 7 * u], [bx + 6 * u, by - 2 * u], [bx + 4 * u, by + 6 * u], [bx - 4 * u, by + 6 * u], [bx - 6 * u, by - 2 * u]], o.badge, 1.4 * u); }
      if (o.star && !back) { const bx = tcx + 0.62 * T.a * (facing >= 0 ? 1 : -1), by = chin + 0.36 * HH, R = 9 * u, pts: P2[] = [];
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; pts.push([bx + Math.cos(a) * r, by + Math.sin(a) * r]); }
        p.poly(pts, o.star, 1.4 * u); p.dot(bx, by, 2.2 * u, shade(o.star, 0.7)); p.dot(bx - 3 * u, by - 3 * u, 1.6 * u, "#fff8d8"); }
      if (o.bowtie && !back) { const bx = tcx + 2 * u * facing, by = chin + 0.05 * HH;
        for (const sd of [-1, 1]) p.poly([[bx, by], [bx + sd * 11 * u, by - 6 * u], [bx + sd * 12 * u, by + 6 * u]], o.bowtie, 1.4 * u);
        p.ell(bx, by, 3.4 * u, 3.6 * u, o.bowtie, 1.4 * u); }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      if (o.collar && !back) for (const s of [-1, 1]) p.poly([[tcx, chin + 0.02 * HH], [tcx + s * 0.42 * T.a, chin - 0.06 * HH], [tcx + s * 0.3 * T.a, chin + 0.2 * HH]], o.collar, 1.4 * u);
      if (o.puffer) {                                             // puffer coat: curved quilting seams + a zip
        for (let i = 1; i <= 5; i++) { const y = chin + 0.06 * HH + i * 0.15 * HH;
          p.stroke(curve([tcx - 1.6 * T.a, y - 0.03 * HH], [tcx, y + 0.035 * HH], [tcx + 1.6 * T.a, y - 0.03 * HH]), 2.4 * u, shade(o.jacket, 0.74)); }
        if (!back) p.stroke([[tcx + 2 * u * facing, chin], [tcx + 2 * u * facing, torsoBot]], 2.6 * u, shade(o.jacket, 0.58));
      }
      if (o.fisherman) {                                          // cable-knit columns (twisted ropes) + moss stitch between + ribbed hem
        const dk = shade(o.jacket, 0.62), lt = shade(o.jacket, 1.28);
        for (const kx of [-1.05, -0.35, 0.35, 1.05]) { const x0 = tcx + kx * T.a;
          p.stroke([[x0 - 0.17 * T.a, chin + 0.04 * HH], [x0 - 0.17 * T.a, torsoBot]], 1.6 * u, dk); p.stroke([[x0 + 0.17 * T.a, chin + 0.04 * HH], [x0 + 0.17 * T.a, torsoBot]], 1.6 * u, dk);
          for (let y = chin + 0.07 * HH; y < torsoBot - 0.02 * HH; y += 0.075 * HH) {
            p.stroke(curve([x0 - 0.13 * T.a, y], [x0, y + 0.02 * HH], [x0 + 0.13 * T.a, y + 0.055 * HH], 6), 2.2 * u, dk);
            p.stroke(curve([x0 - 0.1 * T.a, y + 0.01 * HH], [x0 - 0.02 * T.a, y + 0.025 * HH], [x0 + 0.08 * T.a, y + 0.045 * HH], 5), 1.2 * u, lt); } }
        for (let i = -12; i <= 12; i++) p.stroke([[tcx + i * 0.14 * T.a, torsoBot - 0.09 * HH], [tcx + i * 0.14 * T.a, torsoBot + 0.05 * HH]], 1.5 * u, dk);
      }
      if (o.coat) {                                                   // Christmas Robber: open winter COAT (navy) over the sweater
        const cc = o.coat, dk = shade(cc, 0.6), hem = torsoBot + 0.2 * HH;
        if (back) { p.poly([[tcx - 1.68 * T.a, chin - 0.18 * HH], [tcx + 1.68 * T.a, chin - 0.18 * HH], [tcx + 1.78 * T.a, hem], [tcx - 1.78 * T.a, hem]], cc, 2.4 * u);
          p.stroke([[tcx, chin + 0.35 * HH], [tcx, hem]], 1.6 * u, dk);
          const hood: P2[] = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; hood.push([tcx - Math.cos(a) * 1.0 * T.a, chin - 0.12 * HH + Math.sin(a) * 0.3 * HH]); }
          p.poly(hood, shade(cc, 0.86), 2.0 * u); p.stroke(curve([tcx - 0.6 * T.a, chin + 0.02 * HH], [tcx, chin + 0.12 * HH], [tcx + 0.6 * T.a, chin + 0.02 * HH], 8), 1.4 * u, dk); }
        else {
          for (const sd of [-1, 1]) { const pan: P2[] = [[tcx + sd * 0.42 * T.a, chin - 0.08 * HH], [tcx + sd * 1.66 * T.a, chin - 0.12 * HH], [tcx + sd * 1.8 * T.a, hem], [tcx + sd * 0.56 * T.a, hem]];
            p.gradFill(pan, cc, mul(cc, SH_CLOTH), light); p.poly(pan, null, 2.4 * u);
            p.poly([[tcx + sd * 0.92 * T.a, hem - 0.3 * HH], [tcx + sd * 1.45 * T.a, hem - 0.31 * HH], [tcx + sd * 1.47 * T.a, hem - 0.22 * HH], [tcx + sd * 0.94 * T.a, hem - 0.21 * HH]], shade(cc, 0.85), 1.4 * u);   // flap pocket
            const col: P2[] = [[tcx + sd * 0.36 * T.a, chin - 0.14 * HH], [tcx + sd * 1.2 * T.a, chin - 0.2 * HH], [tcx + sd * 1.15 * T.a, chin + 0.1 * HH], [tcx + sd * 0.52 * T.a, chin + 0.4 * HH]];
            p.poly(col, shade(cc, 1.18), 2.0 * u); p.stroke([[tcx + sd * 0.5 * T.a, chin - 0.08 * HH], [tcx + sd * 0.95 * T.a, chin + 0.06 * HH]], 1.2 * u, dk); }   // fold-down collar
          for (let k = 0; k < 3; k++) { const y = chin + (0.5 + k * 0.2) * HH; p.dot(tcx - 0.72 * T.a, y, 3.6 * u, INK); p.dot(tcx - 0.72 * T.a, y, 2.7 * u, shade(cc, 1.5));
            p.stroke([[tcx + 0.66 * T.a, y], [tcx + 0.86 * T.a, y]], 1.6 * u, dk); }   // buttons + buttonholes
        }
      }
      if (o.stripes) for (let i = -6; i <= 6; i++) p.band([[tcx + i * 0.32 * T.a, chin - 0.2 * HH], [tcx + i * 0.32 * T.a, torsoBot + 0.1 * HH]], o.stripes, 0.11 * T.a, 0);
      if (o.flannel) {                                                // open FLANNEL shirt-jacket (plaid) over the top (Wishing Well 2026-11-17)
        const fc = o.flannel, ck = o.flannel2 ?? shade(fc, 0.55);
        const pans: P2[][] = back ? [[[tcx - 1.6 * T.a, chin - 0.2 * HH], [tcx + 1.6 * T.a, chin - 0.2 * HH], [tcx + 1.6 * T.a, torsoBot + 0.1 * HH], [tcx - 1.6 * T.a, torsoBot + 0.1 * HH]]]
          : [-1, 1].map((s) => [[tcx + s * 0.28 * T.a, chin - 0.1 * HH], [tcx + s * 1.6 * T.a, chin - 0.1 * HH], [tcx + s * 1.6 * T.a, torsoBot + 0.1 * HH], [tcx + s * 0.42 * T.a, torsoBot + 0.1 * HH]] as P2[]);
        for (const pn of pans) { p.poly(pn, fc, 0); p.clip(pn, () => {
          for (let i = -8; i <= 8; i++) { p.band([[tcx + i * 0.42 * T.a, chin - 0.2 * HH], [tcx + i * 0.42 * T.a, torsoBot + 0.1 * HH]], ck, 0.1 * T.a, 0); }
          for (let y = chin; y < torsoBot + 0.1 * HH; y += 0.16 * HH) p.band([[tcx - 1.7 * T.a, y], [tcx + 1.7 * T.a, y]], ck, 0.035 * HH, 0);
          for (let i = -8; i <= 8; i++) p.band([[tcx + (i + 0.5) * 0.42 * T.a, chin - 0.2 * HH], [tcx + (i + 0.5) * 0.42 * T.a, torsoBot + 0.1 * HH]], shade(fc, 1.18), 0.03 * T.a, 0); }); }
        if (!back) for (const s of [-1, 1]) {
          p.stroke([[tcx + s * 0.3 * T.a, chin - 0.06 * HH], [tcx + s * 0.42 * T.a, torsoBot + 0.08 * HH]], 1.8 * u, shade(fc, 0.5));
          p.poly([[tcx + s * 0.18 * T.a, chin - 0.12 * HH], [tcx + s * 0.75 * T.a, chin - 0.1 * HH], [tcx + s * 0.45 * T.a, chin + 0.16 * HH]], shade(fc, 0.9), 1.3 * u);   // collar points
          if (s > 0) for (let i = 0; i < 3; i++) p.dot(tcx + 0.5 * T.a, chin + (0.18 + i * 0.2) * HH, 2.0 * u, "#efe6d6");
          p.poly(rrect(tcx + s * 0.75 * T.a, chin + 0.16 * HH, tcx + s * 1.2 * T.a, chin + 0.32 * HH, 1.5 * u), null, 1.1 * u);   // chest pocket
        }
      }
      const tw = wiggle * 7 * u;                                  // the tie tip swings with the follow-through
      if (o.tie && !back) p.poly([[tcx - 4 * u, chin + 0.03 * HH], [tcx + 4 * u, chin + 0.03 * HH], [tcx + 6 * u + 0.8 * tw, chin + 0.42 * HH], [tcx + tw, chin + 0.5 * HH], [tcx - 6 * u + 0.8 * tw, chin + 0.42 * HH]], o.tie, 1.4 * u);
      for (let i = 0; i < (o.panel || o.plain || back ? 0 : 4); i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash && !back) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    soft3d(p, tp, light, T.a * 1.15, false, ow);
    p.inkRing(tp, ow, thick, 0.2);
    if (o.marpat) {                                                // pointed collar (camo), olive tee V, Corporal pins
      const fx = 2 * u * facing, ny = chin - 0.01 * HH;
      if (!back) p.poly([[tcx + fx - 0.4 * T.a, ny], [tcx + fx + 0.4 * T.a, ny], [tcx + fx, chin + 0.26 * HH]], "#5a6238", 1.4 * u);
      for (const sd of [-1, 1]) {
        const col: P2[] = back ? [[tcx - 0.5 * T.a * sd * -1, ny - 0.02 * HH], [tcx + sd * 0.55 * T.a, ny - 0.03 * HH], [tcx + sd * 0.6 * T.a, ny + 0.06 * HH], [tcx, ny + 0.06 * HH]]
          : [[tcx + fx + sd * 0.28 * T.a, ny - 0.03 * HH], [tcx + fx + sd * 0.62 * T.a, ny - 0.05 * HH], [tcx + fx + sd * 0.42 * T.a, ny + 0.17 * HH], [tcx + fx + sd * 0.08 * T.a, ny + 0.2 * HH]];
        camoFill(p, col, tcx - 60 * u, chin, 2.3 * u); p.poly(col, null, 1.6 * u);
        if (!back) cplPin(p, tcx + fx + sd * 0.4 * T.a, ny + 0.06 * HH, 0.95 * u);
      }
    }
    if (o.heart && !back) { const hx = tcx + 0.35 * T.a, hy = chin + 0.3 * HH, r = 3.6 * u;
      p.poly([[hx, hy + 1.8 * r], [hx - 1.9 * r, hy], [hx - 1.6 * r, hy - 0.9 * r], [hx - 0.8 * r, hy - 1.2 * r], [hx, hy - 0.5 * r], [hx + 0.8 * r, hy - 1.2 * r], [hx + 1.6 * r, hy - 0.9 * r], [hx + 1.9 * r, hy]], o.heart, 1.0 * u); }
    if (o.purse && mode !== "fall") {                             // shoulder bag: strap across the body, bag at the hip
      const S0 = sh(-1), B0: P2 = [tcx + 0.95 * T.a + wiggle * 3 * u, torsoBot - 0.32 * HH];
      p.stroke([[S0[0] + 4 * u, S0[1] - 2 * u], B0], 5.2 * u, INK); p.stroke([[S0[0] + 4 * u, S0[1] - 2 * u], B0], 2.8 * u, shade(o.purse, 0.75));
      if (!back) {
        const bag = rrect(B0[0] - 15 * u, B0[1], B0[0] + 17 * u, B0[1] + 26 * u, 6 * u);
        p.poly(bag, o.purse, ow * 0.8);
        p.poly(rrect(B0[0] - 15 * u, B0[1], B0[0] + 17 * u, B0[1] + 11 * u, 5 * u), shade(o.purse, 0.82), ow * 0.6);
        p.dot(B0[0] + u, B0[1] + 11 * u, 2.6 * u, "#e8c45a");
      }
    }
  }
  if (o.apron && !dress && mode !== "fall") {                       // toymaker's leather bib APRON over shirt + trousers (Wishing Well)
    const ac = o.apron, fx = 2 * u * facing, bot = torsoBot + (mode === "sit" ? 0.12 : 0.42) * HH;
    if (!back) {
      const ap: P2[] = [[tcx + fx - 0.62 * T.a, chin + 0.1 * HH], [tcx + fx + 0.62 * T.a, chin + 0.1 * HH], [tcx + fx + 0.78 * T.a, chin + 0.36 * HH], [tcx + fx + 1.25 * T.a, torsoBot - 0.3 * HH],
        [tcx + fx + 1.2 * T.a, bot], [tcx + fx - 1.2 * T.a, bot], [tcx + fx - 1.25 * T.a, torsoBot - 0.3 * HH], [tcx + fx - 0.78 * T.a, chin + 0.36 * HH]];
      for (const sd of [-1, 1]) p.stroke([[tcx + fx + sd * 0.55 * T.a, chin + 0.12 * HH], [tcx + fx + sd * 0.45 * T.a, chin - 0.04 * HH]], 3.4 * u, shade(ac, 0.7));   // neck strap
      p.poly(ap, ac, 1.6 * u);
      p.clip(ap, () => { for (let i = 0; i < 9; i++) p.stroke([[tcx - 1.3 * T.a + i * 0.33 * T.a, chin + 0.1 * HH], [tcx - 1.25 * T.a + i * 0.33 * T.a, bot]], 1.2 * u, shade(ac, 0.88)); });   // leather grain
      for (const sd of [-1, 1]) p.stroke([[tcx + fx + sd * 1.24 * T.a, torsoBot - 0.3 * HH], [tcx + fx + sd * 1.55 * T.a, torsoBot - 0.28 * HH]], 2.6 * u, shade(ac, 0.75));   // waist ties
      const px0 = tcx + fx - 0.45 * T.a, px1 = tcx + fx + 0.45 * T.a, py0 = chin + 0.26 * HH, py1 = chin + 0.46 * HH;
      if (o.pencils) for (let i = 0; i < 3; i++) { const x = px0 + (0.25 + i * 0.25) * (px1 - px0), top = py0 - (0.14 - (i % 2) * 0.04) * HH, col = i === 1 ? "#d84a3a" : o.pencils;
        p.stroke([[x, top], [x + (i - 1) * 0.8 * u, py0 + 2 * u]], 5 * u, INK); p.stroke([[x, top + 2 * u], [x + (i - 1) * 0.8 * u, py0 + 2 * u]], 3 * u, col); p.dot(x, top + 0.5 * u, 1.8 * u, "#3a2a1a"); }
      p.poly(rrect(px0, py0, px1, py1, 2 * u), shade(ac, 0.85), 1.3 * u);   // bib pocket
      p.poly(rrect(tcx + fx - 0.9 * T.a, torsoBot - 0.05 * HH, tcx + fx + 0.9 * T.a, torsoBot + 0.18 * HH, 2 * u), shade(ac, 0.85), 1.3 * u);   // tool pocket
    } else p.stroke([[tcx - 1.0 * T.a, torsoBot - 0.3 * HH], [tcx + 1.0 * T.a, torsoBot - 0.3 * HH]], 3 * u, shade(ac, 0.75));   // the tie across the back
  }
  if (o.pocket && !back && !dress) {                                // pullover kangaroo pocket
    const py = torsoBot - 0.2 * HH, pw = 0.95 * T.a, ph = 0.2 * HH, pc = shade(o.hoodie ?? o.jacket, 0.78);
    p.poly([[tcx - 0.62 * pw, py - ph / 2], [tcx + 0.62 * pw, py - ph / 2], [tcx + pw, py + ph / 2], [tcx - pw, py + ph / 2]], pc, 0);
    p.stroke([[tcx - 0.62 * pw, py - ph / 2], [tcx + 0.62 * pw, py - ph / 2]], 2 * u, "#5a5a62");
    for (const sd of [-1, 1]) p.stroke([[tcx + sd * 0.62 * pw, py - ph / 2], [tcx + sd * pw, py + ph / 2]], 2 * u, "#5a5a62");
  }
  if (o.pack && mode !== "fall") {
    if (back) packBody(p, o.pack, tcx, chin, torsoBot, T.a, HH, u, ow, seed, 0, true);
    else {                                                          // olive webbing straps + chest strap with a black buckle
      const ol = "#5d6a2e", ol2 = "#46511f";
      for (const sd of [-1, 1]) { const a: P2 = [tcx + sd * 0.6 * T.a, chin - 0.02 * HH], b: P2 = [tcx + sd * 0.82 * T.a, torsoBot - 0.16 * HH];
        p.stroke([a, b], 9.5 * u, INK); p.stroke([a, b], 7 * u, ol);
        for (const k of [0.3, 0.55]) { const m: P2 = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; p.stroke([[m[0] - 3.5 * u, m[1]], [m[0] + 3.5 * u, m[1]]], 1.6 * u, ol2); } }
      const cy = chin + 0.36 * HH, cx0 = tcx - 0.68 * T.a, cx1 = tcx + 0.68 * T.a;
      p.stroke([[cx0, cy], [cx1, cy]], 7 * u, INK); p.stroke([[cx0, cy], [cx1, cy]], 4.8 * u, ol);
      p.poly(rrect(tcx - 7 * u, cy - 5 * u, tcx + 7 * u, cy + 5 * u, 2 * u), "#1c1c1e", 1.4 * u);
      p.stroke([[tcx - 2 * u, cy - 3 * u], [tcx - 2 * u, cy + 3 * u]], 1.2 * u, "#4a4a50");
    }
  }
  if (o.fisherman && mode !== "fall") {                           // the thick ROLLED NECK of the fisherman's sweater
    const nk = blobPts(300 + 2 * u * facing, chin + 0.02 * HH, { a: 0.5 * W * CAST_HEAD_K * 0.5, b: 0.07 * HH, nTop: 2.4, nBot: 2.2, egg: 0, asym: 0, rot: 0, noise: 0.008, seed: seed + 23 });
    p.poly(nk, shade(o.jacket, 1.08), ow * 0.85);
    p.clip(nk, () => { for (let i = -6; i <= 6; i++) { const x = 300 + i * 0.045 * W; p.stroke([[x, chin - 0.06 * HH], [x + 1.5 * u, chin + 0.1 * HH]], 1.6 * u, shade(o.jacket, 0.7)); } });
  }
  if (o.knitScarf && mode !== "fall") {                           // Little Explorer: chunky braided-knit scarf, one swinging tail (screen left)
    const sc = o.knitScarf, dk = shade(sc, 0.66), hi = mix(sc, "#fff0c0", 0.35), wg = wiggle * 11 * u, fx = 300 + 2 * u * facing;
    /** a row of V stitches along a path */
    const knit = (a: P2, b: P2, n: number, w: number) => { const dx = (b[0] - a[0]) / n, dy = (b[1] - a[1]) / n, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      for (let i = 0; i < n; i++) { const m: P2 = [a[0] + dx * (i + 0.75), a[1] + dy * (i + 0.75)]; for (const s of [-1, 1]) { const o0: P2 = [m[0] - dx * 0.62 + nx * s * w, m[1] - dy * 0.62 + ny * s * w]; p.stroke([o0, m], 3.5 * u, dk); p.stroke([[o0[0] - dx * 0.08, o0[1] - dy * 0.08], [m[0] - dx * 0.16, m[1] - dy * 0.16]], 1.9 * u, hi); } } };
    const s0 = back ? 1 : -1, tx = fx + s0 * 0.24 * W, y0 = chin + 0.05 * HH, y1 = chin + 0.56 * HH, tl: P2[] = [[tx - 11 * u, y0], [tx + 11 * u, y0], [tx + 12.5 * u + wg, y1], [tx - 11.5 * u + wg, y1 + 2 * u]];
    for (let i = 0; i < 5; i++) { const x = tx - 8.5 * u + i * 4.6 * u + wg; p.stroke([[x, y1], [x + wg * 0.12, y1 + 8 * u]], 4.6 * u, INK); p.stroke([[x, y1], [x + wg * 0.12, y1 + 7.6 * u]], 2.5 * u, sc); }
    p.poly(tl, sc, ow * 0.85); p.clip(tl, () => { for (const k of [-5.6, 5.6]) knit([tx + k * u, y0], [tx + k * u + wg, y1], 8, 4 * u); });
    for (const [dy, a, b] of [[0.1, 0.62, 0.075], [0.0, 0.7, 0.082]]) { const roll = blobPts(fx, chin + dy * HH, { a: 0.5 * W * CAST_HEAD_K * a, b: b * HH, nTop: 2.4, nBot: 2.3, egg: 0, asym: 0.02, rot: 0, noise: 0.012, seed: seed + 31 });
      p.shadedFill(roll, sc, mul(sc, SH_CLOTH), light, 0.3 * W, 0.4); p.clip(roll, () => knit([fx - 0.38 * W, chin + (dy + 0.012) * HH], [fx + 0.38 * W, chin + (dy + 0.012) * HH], 13, 0.055 * HH)); p.poly(roll, null, ow * 0.85); }
  }
  if (o.scarf && mode !== "fall") {                               // knitted scarf: neck wrap + one tail down the chest
    const sc = o.scarf, s2 = o.scarf2 ?? shade(sc, 0.75), sx = 300 + (back ? -1 : 1) * 0.15 * W * CAST_HEAD_K + 3 * u * facing, wg = wiggle * 5 * u;
    const tail: P2[] = [[sx - 8 * u, chin + 0.03 * HH], [sx + 8 * u, chin + 0.03 * HH], [sx + 10 * u + wg, chin + 0.44 * HH], [sx - 6 * u + wg, chin + 0.45 * HH]];
    p.poly(tail, sc, ow * 0.8);
    p.clip(tail, () => { for (const k of [0.22, 0.34]) p.band([[sx - 14 * u, chin + k * HH], [sx + 16 * u, chin + (k + 0.01) * HH]], s2, 0.04 * HH, 0); });
    for (let i = 0; i < 4; i++) { const x = sx - 4 * u + i * 4.2 * u + wg; p.stroke([[x, chin + 0.445 * HH], [x + 0.5 * u, chin + 0.49 * HH]], 2 * u, sc); }
    const wrap = blobPts(300 + 2 * u * facing, chin + 0.015 * HH, { a: 0.5 * W * CAST_HEAD_K * 0.66, b: 0.075 * HH, nTop: 2.2, nBot: 2.2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: seed + 21 });
    p.poly(wrap, sc, ow * 0.85);
    p.clip(wrap, () => { for (const k of [-0.5, 0, 0.5]) p.stroke([[300 + k * 0.3 * W, chin - 0.06 * HH], [300 + k * 0.3 * W + 6 * u, chin + 0.09 * HH]], 4 * u, s2); });
  }
  if (o.bandana && mode !== "fall") {                              // Old West neckerchief: neck wrap, a point down the chest, a little knot
    const bc = o.bandana, sx = 300 + 3 * u * facing;
    if (!back) { const tri: P2[] = [[sx - 0.17 * W, chin + 0.02 * HH], [sx + 0.17 * W, chin + 0.02 * HH], [sx + 2 * u, chin + 0.27 * HH]]; p.poly(tri, bc, ow * 0.8);
      p.clip(tri, () => { for (let i = 0; i < 7; i++) p.dot(sx - 0.1 * W + (i % 4) * 0.065 * W, chin + (0.07 + Math.floor(i / 4) * 0.08) * HH, 1.5 * u, "rgba(255,240,220,0.55)"); }); }
    const wrap = blobPts(300 + 2 * u * facing, chin + 0.012 * HH, { a: 0.5 * W * CAST_HEAD_K * 0.6, b: 0.055 * HH, nTop: 2.2, nBot: 2.2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: seed + 27 });
    p.poly(wrap, bc, ow * 0.85); p.clip(wrap, () => p.stroke([[300 - 0.2 * W, chin + 0.03 * HH], [300 + 0.2 * W, chin + 0.035 * HH]], 1.6 * u, shade(bc, 0.65)));
    if (!back) p.ell(sx + 0.13 * W, chin + 0.02 * HH, 5 * u, 4 * u, shade(bc, 0.85), ow * 0.6);
  }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  if (o.hoodie && mode !== "fall") {   // HOOD DRAPED like a real sweatshirt hood (user 11-10/11-13: never a flat disc / ring)
    const hw = 0.5 * W * HK, hc2 = shade(o.hoodie, 0.9), lin = shade(o.hoodie, 0.62), fold = shade(o.hoodie, 0.7);
    if (back) {                                     // lying on the back: a soft lumpy pouch hanging from the neckline, point down
      const x0 = 300 + wiggle * 6 * u, y0 = chin - 0.02 * HH;
      const pouch: P2[] = [[x0 - 0.66 * hw, y0], [x0 - 0.7 * hw, y0 + 0.07 * HH], [x0 - 0.52 * hw, y0 + 0.17 * HH], [x0 - 0.22 * hw, y0 + 0.27 * HH],
        [x0 + 0.04 * hw, y0 + 0.31 * HH], [x0 + 0.26 * hw, y0 + 0.26 * HH], [x0 + 0.55 * hw, y0 + 0.16 * HH], [x0 + 0.71 * hw, y0 + 0.06 * HH], [x0 + 0.65 * hw, y0]];
      p.poly(pouch, hc2, ow);
      p.stroke([[x0 - 0.5 * hw, y0 + 0.02 * HH], [x0 - 0.1 * hw, y0 + 0.07 * HH], [x0 + 0.48 * hw, y0 + 0.02 * HH]], 2.4 * u, lin);   // the opening's rim
      p.stroke([[x0 - 0.3 * hw, y0 + 0.12 * HH], [x0 - 0.08 * hw, y0 + 0.22 * HH]], 2 * u, fold);
      p.stroke([[x0 + 0.34 * hw, y0 + 0.1 * HH], [x0 + 0.18 * hw, y0 + 0.19 * HH]], 2 * u, fold);
    } else for (const s of [-1, 1]) {               // front: the hood's thick soft rim lies on both shoulders, open in a U at the neck
      const x = (k: number) => 300 + s * k * hw, y0 = chin;
      const lump: P2[] = [[x(0.2), y0 + 0.07 * HH], [x(0.24), y0 - 0.02 * HH], [x(0.42), y0 - 0.075 * HH], [x(0.62), y0 - 0.05 * HH], [x(0.8), y0 + 0.0 * HH],
        [x(0.86), y0 + 0.05 * HH], [x(0.7), y0 + 0.09 * HH], [x(0.48), y0 + 0.085 * HH], [x(0.32), y0 + 0.12 * HH]];
      p.poly(lump, hc2, ow);
      p.stroke([[x(0.3), y0 + 0.02 * HH], [x(0.5), y0 - 0.02 * HH], [x(0.7), y0 + 0.01 * HH]], 2.2 * u, lin);   // the inside lining edge
      p.stroke([[x(0.55), y0 + 0.04 * HH], [x(0.66), y0 + 0.07 * HH]], 1.8 * u, fold);
    }
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  if (!o.skyHelmet && !o.diveHood) hatBehind(p, o, Hh, 300, hc, light, thick, ow, false);
  if (o.hairStyle === "cloud" && !back) cloudHair(p, o.hair ?? "#f4f2ee", 300, hc, Hh, ow, "behind", facing);
  const hp = blobPts(300, hc, Hh);
  p.shadedFill(hp, skin, cast ? CAST_SKIN_EDGE : mul(skin, SH_SKIN), light, Hh.a, 0.32, 0.9, 1.3);
  soft3d(p, hp, light, Hh.a, true, ow);
  if (PAINTED && !BACKV) p.clip(hp, () => {   // painted skin: shadow under the hairline + jaw/neck, warm forehead + nose highlight, cheeks
    const g = p.g, [X0, Y0] = p.P(300, hc - Hh.b), [X1, Y1] = p.P(300, hc + Hh.b), lg = g.createLinearGradient(X0, Y0, X1, Y1);
    lg.addColorStop(0, "rgba(120,55,35,0.5)"); lg.addColorStop(0.28, "rgba(120,60,40,0.0)"); lg.addColorStop(0.62, "rgba(120,60,40,0.0)"); lg.addColorStop(1, "rgba(105,45,30,0.5)"); g.fillStyle = lg; g.fillRect(Math.min(X0, X1) - 400, Y0, 800, Y1 - Y0);
    const [HX, HY] = p.P(300 - 0.18 * Hh.a, hc - 0.25 * Hh.b), rg = g.createRadialGradient(HX, HY, 0, HX, HY, Math.abs(X1 - X0 + 1) * 0.5 + 0.5 * Hh.a); rg.addColorStop(0, "rgba(255,240,222,0.55)"); rg.addColorStop(1, "rgba(255,236,214,0)"); g.fillStyle = rg; g.fillRect(HX - 400, HY - 400, 800, 800);
    for (const sd of [-1, 1]) { const [CX, CY] = p.P(300 + sd * 0.55 * Hh.a, hc + 0.32 * Hh.b), cg = g.createRadialGradient(CX, CY, 0, CX, CY, 0.25 * Hh.a * 2.2); cg.addColorStop(0, "rgba(230,110,90,0.32)"); cg.addColorStop(1, "rgba(235,120,100,0)"); g.fillStyle = cg; g.fillRect(CX - 300, CY - 300, 600, 600); }
  });
  p.inkRing(hp, ow, thick, cast ? 0.12 : 0.2);
  if (back) {                                                  // BACK VIEW: hair from behind, no face
    const st = o.hairStyle === "spiky" || o.hairStyle === "slick" || o.hairStyle === "female" || o.hairStyle === "girl" || o.hairStyle === "boy" || o.hairStyle === "wavy" ? o.hairStyle : "soft";
    if (o.hairStyle === "cloud") cloudHair(p, o.hair ?? "#f4f2ee", 300, hc, Hh, ow, "back", facing);
    else if (o.skyHelmet === "3d") { /* 3D shell covers the back of the head */ }
    else if (o.diveHood) diveHood(p, o.diveHood, 300, hc, Hh, light, ow, facing, true);
    else if (o.skyHelmet) skyHelmet(p, o.skyHelmet, 300, hc, Hh, light, ow, facing, true);
    else if (o.hat === "hair" && o.hairStyle === "curly") curlyHair(p, o.hair!, 300, hc, Hh, light, ow, "back", wiggle, facing);
    else if (o.hat === "hair" && (o.hairStyle === "long" || o.hairStyle === "bob")) longHair(p, o.hair!, 300, hc, Hh, light, ow, "back", wiggle, facing, undefined, o.hairStyle === "bob");
    else if (o.hat === "hair" && o.hairStyle === "bald") elderHair(p, "bald", o.hair!, 300, hc, Hh, light, ow, "back", facing);
    else if (o.hat === "hair" && o.hairStyle === "bun") { hairBack(p, "soft", o.hair!, 300, hc, Hh, hp, light, ow, wiggle, 1, facing); elderHair(p, "bun", o.hair!, 300, hc, Hh, light, ow, "back", facing); }
    else if (o.hat === "hair" && o.cover8) {   // MARINE BACK VIEW (user 13:35): short faded Marine cut = mostly peach skin,
      // a thin band of short dark spiky hair right under the cover's back edge, the ears showing at the sides
      const u = (2 * Hh.a) / 100, crownY = hc - Hh.b, yb = crownY + 0.27 * 2 * Hh.b, dark = shade(o.hair!, 0.72);
      for (const sd of [-1, 1]) p.ell(300 + sd * 0.97 * Hh.a, hc + 0.06 * Hh.b, 0.13 * Hh.a, 0.2 * Hh.b, o.skin ?? CAST_SKIN, ow * 0.8);   // ears
      const band: P2[] = [[300 - 1.3 * Hh.a, yb - 0.1 * Hh.b]];
      for (let i = 0; i <= 18; i++) { const k = i / 18, x = 300 - 0.98 * Hh.a + k * 1.96 * Hh.a, side = Math.abs(2 * k - 1);
        band.push([x, yb + (0.26 - 0.08 * side) * Hh.b + (i % 2 ? 0.07 : -0.02) * Hh.b * (0.7 + 0.6 * rnd(7, i))]); }   // short uneven tufts
      band.push([300 + 1.3 * Hh.a, yb - 0.1 * Hh.b]);
      p.clip(hp, () => { p.poly(band, dark, 0); for (let i = 0; i < 9; i++) { const x = 300 - 0.8 * Hh.a + i * 0.2 * Hh.a; p.stroke([[x, yb + 0.02 * Hh.b], [x + 2 * u, yb + 0.16 * Hh.b]], 1.2 * u, shade(o.hair!, 0.5)); }
        p.stroke(band.slice(1, -1), ow * 0.45, INK); });
      p.inkRing(hp, ow, 0, 0.12);
      cover8(p, 300, hc, Hh, ow, facing, true); }
    else if (o.hat === "hair" && st === "spiky") {   // MAIN from behind: short messy cut = traced tufts on the crown, skin + ears below
      for (const sd of [-1, 1]) p.ell(300 + sd * 0.97 * Hh.a, hc + 0.12 * Hh.b, 0.13 * Hh.a, 0.2 * Hh.b, o.skin ?? CAST_SKIN, ow * 0.8);
      p.inkRing(hp, ow, 0, 0.12);
      hairBack(p, st, o.hair!, 300, hc, Hh, hp, light, ow, wiggle, 1, facing); }
    else if (o.hat === "hair") { hairBack(p, st, o.hair!, 300, hc, Hh, hp, light, ow, wiggle, 1, facing); if (o.cover8) cover8(p, 300, hc, Hh, ow, facing, true); if (o.capOnHair) guardCap(p, o.capOnHair, 300, hc, Hh, light, ow, facing, true); if (o.hatOnHair) civHat(p, o.hatOnHair, 300, hc, Hh, light, ow, facing); }
    else {
      if (o.hair) hairBack(p, st === "soft" ? "soft" : st, o.hair, 300, hc, Hh, hp, light, ow, wiggle, 1, facing);   // hair below the hat
      hatOn(p, o, hp, Hh, 300, hc, light, seed, 0, false, wiggle, true);
    }
    if (o.campaign) campaignHat(p, o.campaign, 300, hc, Hh, light, ow, facing, true);
    if (o.goggles) { const uu = (2 * Hh.a) / 100; p.band(rotPts([[300 - 1.0 * Hh.a, hc], [300, hc + 4 * uu], [300 + 1.0 * Hh.a, hc]], Hh.rot, 300, hc), o.goggles, 8 * uu, 1.6 * uu); }
  } else {
    if (o.skyHelmet === "3d") { /* a real 3D helmet shell is mounted over the head (Parachute Fail) */ }
    else if (o.diveHood) diveHood(p, o.diveHood, 300, hc, Hh, light, ow, facing, false);
    else if (o.skyHelmet) skyHelmet(p, o.skyHelmet, 300, hc, Hh, light, ow, facing, false);
    else if (o.hairStyle === "cloud") cloudHair(p, o.hair ?? "#f4f2ee", 300, hc, Hh, ow, "front", facing);
    else hatOn(p, o, hp, Hh, 300, hc, light, seed, facing, false, wiggle);
    if (o.capOnHair) guardCap(p, o.capOnHair, 300, hc, Hh, light, ow, facing, false);
    if (o.cover8 && !o.coverLow) cover8(p, 300, hc, Hh, ow, facing, false);
    if (o.hatOnHair) civHat(p, o.hatOnHair, 300, hc, Hh, light, ow, facing);
    if (o.campaign) campaignHat(p, o.campaign, 300, hc, Hh, light, ow, facing, false);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceFront(p, 300, hc, W * HK, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", o.face, talk);
    if (o.goggles) { if (o.diveHood) diveGoggles(p, 300, hc, Hh, W * HK, facing); else skyGoggles(p, o.goggles, 300, hc, Hh, W * HK, facing, ow); }
    if (o.cover8 && o.coverLow) cover8(p, 300, hc, Hh, ow, facing, false, true);
  }
  p.rot = null;
  if (opts.extra) { const hl = arms.find((a) => a.pts[0][0] < 300), hr = arms.find((a) => a.pts[0][0] >= 300); opts.extra(p, { ...rig, handL: hl?.pts[2], handR: hr?.pts[2] }); }
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ? o.skin : mix(SKIN, SKIN, 0.82), two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 9.5 * u;
  const legLen = (Bd.legs * (o.legK ?? 1) + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick, 0.2);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout", o.face);
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** RUN, drawn in three-quarter view (the drawing runs toward +x; runK = how much of the stride shows across the
 *  screen, 1 = pure side, ~0.6 = three-quarter front). Each leg follows a key-posed run cycle (contact, load, mid-stance,
 *  push-off, toe-off, recovery with the heel tucked up behind, passing with the foot under the body, reach) so every
 *  in-between frame bends naturally; the lower foot is always on the ground (natural bounce); arms pump opposite to
 *  the legs with bent elbows; the legs start at the shorts hems. */
const RUN_KEYS: [number, number][] = [ // [thigh deg (+ forward of vertical), knee flex deg] at phase k/8
  [30, 12], [16, 28], [2, 22], [-18, 12], [-28, 30], [-12, 46], [18, 70], [38, 44],
];
const runPose = (ph: number) => {
  const x = (((ph % 1) + 1) % 1) * 8, i = Math.floor(x), f = x - i, w = 0.5 - 0.5 * Math.cos(Math.PI * f);
  const a = RUN_KEYS[i % 8], b = RUN_KEYS[(i + 1) % 8];
  return [rad(a[0] + (b[0] - a[0]) * w), rad(a[1] + (b[1] - a[1]) * w)];
};
const bodyRun = (p: Pen, o: Outfit, opts: FrontOpts & { runK?: number }) => {
  const { run = 0, expr = "neutral", light = DEF_LIGHT, seed = 1, blink = false } = opts;
  const K = Math.max(0.4, Math.min(1, opts.runK ?? 0.62));
  const Bd = BUILD[o.build ?? "adult"], skin = o.face || o.skin ? (o.skin ?? CAST_SKIN) : mix(o.skin ?? SKIN, SKIN, 0.82), lid = lidOf(blink), cast = !!o.face;
  const H0 = headBlob(seed, Bd.a, 1), H = o.face ? castHead(H0, o.face) : H0, W = 2 * H.a, HH = o.face ? 1.9 * H.a : 2 * H.b, u = W / 100;
  const HK = o.face ? CAST_HEAD_K : HEAD_K, LK = (o.face ? CAST_LEG_K : 1) * (o.legK ?? 1);
  const Hh: Blob = { ...H, a: H.a * HK, b: H.b * HK };
  const thick = thickAngle(light), ow = (cast ? CAST_OW : 3.0) * u, sole = 975;
  const thighL = Bd.legs * LK * HH * 0.5, shinL = Bd.legs * LK * HH * 0.52;
  // legs: the near leg (s = 0, toward the camera) sits right of centre, the far leg left; stride is foreshortened by K
  const leg = (s: number) => {
    const [th, kn] = runPose(run + s * 0.5);
    const kx = Math.sin(th) * thighL, ky = Math.cos(th) * thighL;
    const sh = th - kn, fx = kx + Math.sin(sh) * shinL, fy = ky + Math.cos(sh) * shinL;
    const off = (s ? -1 : 1) * 12 * u;
    return { off, knee: [off + kx * K, ky] as P2, foot: [off + fx * K, fy] as P2, sh };
  };
  const L0 = leg(0), L1 = leg(1);
  const hipY = sole - 5 * u - Math.max(L0.foot[1], L1.foot[1]);
  const hx0 = 300;
  const hem = 0.13 * HH;                                   // shorts leg length
  const drawLeg = (L: ReturnType<typeof leg>, near: boolean) => {
    const h: P2 = [hx0 + L.off, hipY], k: P2 = [hx0 + L.knee[0], hipY + L.knee[1]], f: P2 = [hx0 + L.foot[0], hipY + L.foot[1]];
    const d = Math.hypot(k[0] - h[0], k[1] - h[1]), t = Math.min(0.9, hem / d), hemP = lerp2(h, k, t);
    if (o.trousers) { const w = cast ? CAST_LEG * u : 6.3 * u; p.stroke([h, k, f], w, near ? INK : "#2a2630"); p.stroke([h, k, f], w - (cast ? 0.64 * ow : 2.9 * u), near ? o.trousers : shade(o.trousers, 0.8)); }
    else p.stroke([hemP, k, f], 4.2 * u, near ? INK : "#2a2630");
    const toe = Math.max(-0.5, Math.min(0.5, -L.sh * 0.3));
    footStroke(p, [f[0] - 3 * u * K, f[1]], [f[0] + 12 * u * K, f[1] + toe * 6 * u], 6.5 * u, near ? o.boots : shade(o.boots, 0.85));
    if (o.fins) { const c = near ? o.fins : shade(o.fins, 0.8), x0 = f[0] + 4 * u, y0 = f[1];   // side view: a long blade straight off the toes
      p.poly([[x0 - 6 * u, y0 - 3 * u], [x0 + 10 * u, y0 - 2.5 * u], [x0 + 34 * u, y0 - 4 * u + toe * 8 * u], [x0 + 36 * u, y0 + 1.5 * u + toe * 8 * u], [x0 + 10 * u, y0 + 2.5 * u], [x0 - 6 * u, y0 + 2.5 * u]], c, 2.0 * u);
      p.stroke([[x0 + 10 * u, y0], [x0 + 32 * u, y0 - 1 * u + toe * 8 * u]], 1.2 * u, shade(c, 0.6)); }
  };
  drawLeg(L1, false);
  // upper body: slight forward lean
  const lean = 5 * K;
  p.rot = [rad(lean), hx0, hipY];
  const torsoBot = hipY + 0.1 * HH, chin = torsoBot - Bd.torso * (cast ? CAST_TORSO_K : 1) * HH, hc = chin - Hh.b * 0.94;
  const Ta = ((Bd.tw / 2) * W) / 1.06;
  const T: Blob = { a: Ta, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = hx0 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  // arms: shoulder swing opposite to the same-side leg, elbows bent ~90 deg, foreshortened like the legs
  const arm = (s: number): P2[] => {
    const [th] = runPose(run + s * 0.5);
    const sw = -1.6 * th + rad(8), L1a = 0.44 * HH, L2a = 0.38 * HH;
    const S: P2 = [tcx + (s ? -1.02 : 1.02) * Ta, chin + 0.15 * HH];
    const e: P2 = [S[0] + Math.sin(sw) * L1a * K + (s ? -4 : 4) * u, S[1] + Math.cos(sw) * L1a];
    const fa = sw + rad(112);                            // elbows stay bent: hands swing at chest height, never resting at the hip
    return [S, e, [e[0] + Math.sin(fa) * L2a * K, e[1] + Math.cos(fa) * L2a]];
  };
  const drawArm = (a: P2[], near: boolean) => { p.stroke(a, (cast ? CAST_ARM : 4.4) * u, near ? INK : "#2a2630"); if (o.mittens && o.gloves) mitten(p, a[1], a[2], (cast ? CAST_HAND : 5.5) * u, near ? o.gloves : shade(o.gloves, 0.75)); else p.dot(a[2][0], a[2][1], (cast ? CAST_HAND : 5.5) * u, near ? INK : "#2a2630"); };
  drawArm(arm(1), false);
  p.rot = null; drawLeg(L0, true); p.rot = [rad(lean), hx0, hipY];
  if (cast) p.poly(tp, o.jacket, 0); else p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.tank) { const nx = tcx + 8 * u; p.ell(nx, chin + 0.02 * HH, 0.34 * Ta, 0.24 * HH, skin, 0);
      for (const s2 of [-1, 1]) p.ell(tcx + s2 * 1.05 * Ta, chin + 0.12 * HH, 0.42 * Ta, 0.36 * HH, skin, 0);
      p.arc(nx, chin + 0.02 * HH, 0.34 * Ta, 0.24 * HH, 0, 180, 2.2 * u, "#b8c0cc");
      for (const s2 of [-1, 1]) p.arc(tcx + s2 * 1.05 * Ta, chin + 0.12 * HH, 0.42 * Ta, 0.36 * HH, s2 > 0 ? 90 : -90, s2 > 0 ? 270 : 90, 2.2 * u, "#b8c0cc"); }
    if (o.collar && !o.tank) for (const s2 of [-1, 1]) p.poly([[tcx, chin + 0.02 * HH], [tcx + s2 * 0.42 * Ta, chin - 0.06 * HH], [tcx + s2 * 0.3 * Ta, chin + 0.2 * HH]], o.collar, 1.4 * u);
    if (o.shorts) { p.band([[tcx - 1.5 * Ta, torsoBot - 0.1 * HH], [tcx + 1.5 * Ta, torsoBot - 0.1 * HH]], o.shorts, 0.3 * HH, 0);
      for (const s2 of [-1, 1]) p.stroke([[tcx + s2 * 0.9 * Ta, torsoBot - 0.24 * HH], [tcx + s2 * 0.95 * Ta, torsoBot + 0.05 * HH]], 2.4 * u, "#f4f4f0"); }
    // Teleport Heist (2026-11-17): the open CARDIGAN / zip HOODIE also show while running (three-quarter: opening a little forward)
    if ((o.cardigan && !o.dress) || o.hoodie) { const cg = (o.hoodie ?? o.cardigan)!, ox = tcx + 0.3 * Ta;
      p.poly([[tcx - 1.6 * Ta, chin - 0.1 * HH], [ox - 0.12 * Ta, chin - 0.1 * HH], [ox - 0.02 * Ta, torsoBot + 0.1 * HH], [tcx - 1.6 * Ta, torsoBot + 0.1 * HH]], cg, 0);
      p.poly([[ox + 0.3 * Ta, chin - 0.1 * HH], [tcx + 1.6 * Ta, chin - 0.1 * HH], [tcx + 1.6 * Ta, torsoBot + 0.1 * HH], [ox + 0.42 * Ta, torsoBot + 0.1 * HH]], cg, 0);
      p.stroke([[ox - 0.12 * Ta, chin - 0.05 * HH], [ox - 0.02 * Ta, torsoBot]], 2.2 * u, shade(cg, 0.6)); p.stroke([[ox + 0.3 * Ta, chin - 0.05 * HH], [ox + 0.42 * Ta, torsoBot]], 2.2 * u, shade(cg, 0.6));
      p.band([[tcx - 1.6 * Ta, torsoBot - 0.04 * HH], [ox - 0.02 * Ta, torsoBot - 0.04 * HH]], shade(cg, 0.82), 0.08 * HH, 0); }
    if (o.coat) { const cc = o.coat, ox = tcx + 0.42 * Ta, dk = shade(cc, 0.6);   // Christmas Robber: the open winter COAT while striding (opening a little forward)
      p.gradFill([[tcx - 1.65 * Ta, chin - 0.12 * HH], [ox - 0.14 * Ta, chin - 0.1 * HH], [ox - 0.02 * Ta, torsoBot + 0.12 * HH], [tcx - 1.65 * Ta, torsoBot + 0.12 * HH]], cc, mul(cc, SH_CLOTH), light);
      p.gradFill([[ox + 0.3 * Ta, chin - 0.1 * HH], [tcx + 1.65 * Ta, chin - 0.12 * HH], [tcx + 1.65 * Ta, torsoBot + 0.12 * HH], [ox + 0.42 * Ta, torsoBot + 0.12 * HH]], cc, mul(cc, SH_CLOTH), light);
      p.stroke([[ox - 0.14 * Ta, chin - 0.05 * HH], [ox - 0.02 * Ta, torsoBot + 0.1 * HH]], 2.2 * u, dk); p.stroke([[ox + 0.3 * Ta, chin - 0.05 * HH], [ox + 0.42 * Ta, torsoBot + 0.1 * HH]], 2.2 * u, dk);
      p.poly([[ox - 0.2 * Ta, chin - 0.14 * HH], [tcx - 0.9 * Ta, chin - 0.2 * HH], [tcx - 0.85 * Ta, chin + 0.1 * HH], [ox - 0.1 * Ta, chin + 0.35 * HH]], shade(cc, 1.18), 1.6 * u);
      p.stroke([[tcx - 1.2 * Ta, torsoBot - 0.2 * HH], [tcx - 0.6 * Ta, torsoBot - 0.2 * HH]], 1.6 * u, dk);
      for (let k = 0; k < 3; k++) p.dot(ox - 0.3 * Ta, chin + (0.5 + k * 0.2) * HH, 2.6 * u, shade(cc, 1.5)); }
    if (o.vest) for (const s2 of [-1, 1]) p.poly([[tcx + s2 * 0.12 * Ta, chin - 0.1 * HH], [tcx + s2 * 1.5 * Ta, chin - 0.1 * HH], [tcx + s2 * 1.5 * Ta, torsoBot + 0.1 * HH], [tcx + s2 * 0.18 * Ta, torsoBot + 0.1 * HH]], o.vest, 0);
    if (o.waistcoat) { const wc = o.waistcoat; p.poly([[tcx - 0.6 * Ta, chin - 0.06 * HH], [tcx + 0.6 * Ta, chin - 0.06 * HH], [tcx + 0.85 * Ta, torsoBot + 0.02 * HH], [tcx, torsoBot + 0.1 * HH], [tcx - 0.85 * Ta, torsoBot + 0.02 * HH]], wc, 1.6 * u);
      p.poly([[tcx - 0.36 * Ta, chin - 0.06 * HH], [tcx + 0.36 * Ta, chin - 0.06 * HH], [tcx, chin + 0.3 * HH]], o.collar ?? "#f2ece0", 1.2 * u);
      for (let i = 0; i < 3; i++) p.dot(tcx, chin + (0.4 + i * 0.15) * HH, 2.4 * u, shade(wc, 0.55));
      for (const s2 of [-1, 1]) p.poly([[tcx + s2 * 0.6 * Ta, chin - 0.07 * HH], [tcx + s2 * 1.0 * Ta, chin - 0.07 * HH], [tcx + s2 * 1.12 * Ta, chin + 0.28 * HH], [tcx + s2 * 0.78 * Ta, chin + 0.5 * HH]], shade(o.jacket, 0.78), 1.4 * u); }
  });
  soft3d(p, tp, light, Ta * 1.15, false, ow);
  p.inkRing(tp, ow, thick, 0.2);
  drawArm(arm(0), true);
  const hx = tcx + 3 * u;
  if (!o.diveHood) hatBehind(p, o, Hh, hx, hc, light, thick, ow, false);
  const hp = blobPts(hx, hc, Hh);
  p.shadedFill(hp, skin, cast ? CAST_SKIN_EDGE : mul(skin, SH_SKIN), light, Hh.a, 0.32, 0.9, 1.3);
  soft3d(p, hp, light, Hh.a, true, ow);
  if (PAINTED && !BACKV) p.clip(hp, () => {   // painted skin: shadow under the hairline + jaw/neck, warm forehead + nose highlight, cheeks
    const g = p.g, [X0, Y0] = p.P(300, hc - Hh.b), [X1, Y1] = p.P(300, hc + Hh.b), lg = g.createLinearGradient(X0, Y0, X1, Y1);
    lg.addColorStop(0, "rgba(120,55,35,0.5)"); lg.addColorStop(0.28, "rgba(120,60,40,0.0)"); lg.addColorStop(0.62, "rgba(120,60,40,0.0)"); lg.addColorStop(1, "rgba(105,45,30,0.5)"); g.fillStyle = lg; g.fillRect(Math.min(X0, X1) - 400, Y0, 800, Y1 - Y0);
    const [HX, HY] = p.P(300 - 0.18 * Hh.a, hc - 0.25 * Hh.b), rg = g.createRadialGradient(HX, HY, 0, HX, HY, Math.abs(X1 - X0 + 1) * 0.5 + 0.5 * Hh.a); rg.addColorStop(0, "rgba(255,240,222,0.55)"); rg.addColorStop(1, "rgba(255,236,214,0)"); g.fillStyle = rg; g.fillRect(HX - 400, HY - 400, 800, 800);
    for (const sd of [-1, 1]) { const [CX, CY] = p.P(300 + sd * 0.55 * Hh.a, hc + 0.32 * Hh.b), cg = g.createRadialGradient(CX, CY, 0, CX, CY, 0.25 * Hh.a * 2.2); cg.addColorStop(0, "rgba(230,110,90,0.32)"); cg.addColorStop(1, "rgba(235,120,100,0)"); g.fillStyle = cg; g.fillRect(CX - 300, CY - 300, 600, 600); }
  });
  p.inkRing(hp, ow, thick, cast ? 0.12 : 0.2);
  if (o.diveHood) diveHood(p, o.diveHood, hx, hc, Hh, light, ow, 1, false); else hatOn(p, o, hp, Hh, hx, hc, light, seed, 1, false);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceFront(p, hx, hc, W * HK, expr, 1, 0.7, lid, brim, skin, o.moustache, o.build === "stout", o.face);
  if (o.goggles) { if (o.diveHood) diveGoggles(p, hx, hc, Hh, W * HK, 1); else skyGoggles(p, o.goggles, hx, hc, Hh, W * HK, 1, ow); }
  p.rot = null;
};

/** the camo backpack body (Grid Down): front view = the part showing behind the torso on one side; back view = full pack */
const packBody = (p: Pen, col: string, cx: number, chin: number, torsoBot: number, Ta: number, HH: number, u: number, ow: number, seed: number, side: number, full: boolean) => {
  const w = full ? 2.5 * Ta : 2.7 * Ta, top = chin - (full ? 0.02 : 0.1) * HH, bot = torsoBot - (full ? 0.08 : 0.14) * HH;
  const body = rrect(cx - w / 2, top, cx + w / 2, bot, 16 * u);
  const plainPack = !col.startsWith("#5") && !col.startsWith("#4");   // Kindness Chain: a non-army colour = a plain school backpack (no camo)
  const camo = plainPack ? [shade(col, 0.92), col, shade(col, 1.06), col, col] : ["#4d5a2c", "#6d6a3c", "#8a7a52", "#3a4426", "#5f7032"];
  let k = (seed * 9301 + 49297) % 233280; const r = () => (k = (k * 9301 + 49297) % 233280) / 233280;
  const paint = () => { p.poly(body, col, 0); for (let i = 0; i < 150; i++) { const x = cx - w / 2 + r() * w, y = top + r() * (bot - top), s2 = (2.5 + r() * 3.5) * u; p.poly([[x, y], [x + s2 * 1.6, y], [x + s2 * 1.6, y + s2], [x, y + s2]], camo[i % 5], 0); } };
  p.clip(body, paint); p.poly(body, null, ow * 0.85);
  if (full) {                                                     // top flap, two webbing rows, a front pouch, side pouches
    const flap = rrect(cx - w * 0.42, top - 2 * u, cx + w * 0.42, top + 0.2 * HH, 10 * u); p.clip(flap, paint); p.poly(flap, null, ow * 0.7);
    for (const y of [top + 0.36 * HH, top + 0.46 * HH]) p.stroke([[cx - w * 0.38, y], [cx + w * 0.38, y]], 3.4 * u, "#46511f");
    const pou = rrect(cx - w * 0.3, bot - 0.3 * HH, cx + w * 0.3, bot - 0.04 * HH, 8 * u); p.clip(pou, paint); p.poly(pou, null, ow * 0.7);
    for (const sd of [-1, 1]) { const sp = rrect(cx + sd * w * 0.5 - 9 * u, top + 0.3 * HH, cx + sd * w * 0.5 + 9 * u, bot - 0.06 * HH, 6 * u); p.clip(sp, paint); p.poly(sp, null, ow * 0.6); }
  } else {                                                        // the side pouch on the protruding side
    const sx = cx + (side < 0 ? -1 : 1) * (w / 2 - 2 * u), sp = rrect(sx - 10 * u, top + 0.22 * HH, sx + 10 * u, bot - 0.08 * HH, 6 * u);
    p.clip(sp, paint); p.poly(sp, null, ow * 0.6);
    for (const y of [top + 0.32 * HH, top + 0.42 * HH]) p.stroke([[sx - 9 * u, y], [sx + 9 * u, y]], 2.4 * u, "#46511f");
  }
};
