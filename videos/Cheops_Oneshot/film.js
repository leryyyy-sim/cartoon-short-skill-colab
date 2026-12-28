const F = OS.film({ duration: VO.total, width: 1080, height: 1920, grid: 0 });
const T = VO.total, L = F.L, E = F.E, W = F.W;
const C = { sandA: '#E8A548', sandB: '#B9702F', joint: '#8F5222', whiteA: '#FFFBF0', whiteB: '#C9D6E2', wjoint: '#A9B9C9',
  ink: '#1B1730', cream: '#FFF3DC', sun: '#FF7A3C', ground: '#D98F3F', dark: '#15102A', light: '#FFD584' };
const BG = document.getElementById('stage');
const bg = (t, color, duration) => F.tl.to(BG, { backgroundColor: color, duration, ease: 'power2.inOut' }, t);
const every = (key, fn) => F.seg(key, 0, T, (k, t, tr) => fn(tr));

// ── places ──────────────────────────────────────────────────────────────
const A = { x: 540, top: 742, w: 860, h: 548 }, GA = A.top + A.h;            // opening pyramid, its ground line
const CAI = 2050;                                                          // Cairo
const B = 4500;                                                            // inside the pyramid
const DIG = 6300, D = { x: 6300, y: 3060 };                                 // the dig; bread / beer / sling below it
const GE = 3620, G = { x: 9100, w: 1900, h: 1210, top: GE - 1210 };           // night valley: ground line, great pyramid
const TOMB = 7480;
const SUN = { a: -.963, rx: 560, ry: 536 };

// ── moments ─────────────────────────────────────────────────────────────
const tMask = W(1, 'обман'), tWhite = W(3, 'белой'), tDive = 8.3, tSun = W(4, 'солнце'), tShine = W(4, 'сияла');
const tOff = W(5, 'облиц'), tFly = W(5, 'часть'), tCairo = W(5, 'Каира'), tBack = 18.12, tSecret = W(6, 'секрет'), tIn = 20.66;
const tWho = W(7, 'кто'), tSlaves = W(8, 'рабы'), tNo = L(9), tFound = W(9, 'нашли'), tTown = W(9, 'город');
const tBread = W(10, 'хлеб'), tBeer = W(10, 'пиво'), tSling = W(10, 'перел'), tTomb = W(11, 'похор'), tNear = W(11, 'недал');
const tBlock = L(12), tMln = W(12, 'милл'), tYears = L(13), tSeven = W(14, 'семи'), tGone = W(14, 'дошло'), tThis = L(15);

// ── ground, sun, dunes ─────────────────────────────────────────────────
art('rays', A.x - 900, A.top - 830, 1800, 1800, Array.from({ length: 14 }, (_, i) => `<polygon points="900,900 ${900 + 1500 * Math.cos(i / 14 * 6.2832 - .1)},${900 + 1500 * Math.sin(i / 14 * 6.2832 - .1)} ${900 + 1500 * Math.cos(i / 14 * 6.2832 + .1)},${900 + 1500 * Math.sin(i / 14 * 6.2832 + .1)}" fill="#FFE9A8"/>`).join(''));
art('sunA', 0, 0, 240, 240, `<circle cx="120" cy="120" r="120" fill="${C.sun}"/>`);
art('hero', 0, 0, 10, 10, '<polygon class="a"/><polygon class="b"/><g class="d"></g>');
art('left', 0, 0, 10, 10, '');
art('cover', 0, 0, 10, 10, '');
art('groundA', -1400, GA, 5200, 2600, `<rect y="0" width="5200" height="2600" fill="${C.ground}"/><path d="M0 150Q700 60 1500 170T2900 140T4200 180T5200 130V2600H0Z" fill="#C77B32"/><path d="M0 420Q900 300 1900 430T3900 400T5200 430V2600H0Z" fill="#B0672A"/>`);
word('t1', 'ЕЁ ЦВЕТ', A.x, 330, 128); word('t2', 'ОБМАН', A.x, 478, 200);

// opening pose of the camera: the end of the film returns to exactly this frame
// one word lives through the whole opening: ОБМАН → ПЕСОЧНАЯ → 4 500 → БЕЛАЯ
const tSand = W(2, 'пес');
// words that are scaled by the physics grow around their own middle
gsap.set(['#t2', '#t7', '#t14', '#who'], { transformOrigin: '0 50%' });
F.life('#t1', { from: 0, to: W(3, 'Хеопса') + .1 }); F.life('#t2', { from: tMask - .28, to: tDive + .5 });
F.drop('#t2', tMask - .28, { height: 420, squash: .2 }); F.land(tMask, ['#t1'], { at: { x: A.x, y: 560 }, amp: 30 });
F.tl.to('#t2', { top: 1352, fontSize: 124, duration: .62, ease: 'power3.inOut' }, tSand - .5); F.tl.to('#t2', { color: C.cream, duration: .12 }, tSand - .02); F.scramble('#t2', tSand - .2, .34, 'ПЕСОЧНАЯ', { from: 'ОБМАН' });
F.tl.to('#t2', { top: 300, fontSize: 250, duration: .5, ease: 'power3.inOut' }, W(3, 'четыре') - .42); F.tl.to('#t2', { color: C.ink, duration: .12 }, W(3, 'четыре') - .32);

// sand cover: the mask over the white pyramid. Lifts on «обманывает», blown away on «белой»
const cover = document.getElementById('cover');
F.life('#cover', { from: 0, to: tWhite + .55 });
const PA = shapePts('pyramid', A.x, A.top + A.h / 2, A.w, A.h), jA = joints(A, 14, 0, 14, 1);
const blowY = t => lerp(A.top - 40, GA + 60, smooth((t - (tWhite - .55)) / 1.0));
every('cover', t => {
  if (t > tWhite + .56) return;
  const lift = t < tMask - .1 ? 0 : t < tMask + .62 ? OS.phys.spring(t - tMask + .1, 2.2, .5) : Math.max(0, 1 - Math.pow((t - tMask - .62) / .3, 2));
  const slap = OS.phys.ring(t - tMask - .92, 4, 7) * .02, rot = -.19 * lift - (t > tMask + .9 ? slap : 0);
  const c = Math.cos(rot), s = Math.sin(rot), px = A.x - A.w / 2, py = GA, R = p => p.map(([x, y]) => [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c]);
  const P = PA.map(R), [a, b] = faces(P); fit(cover, a.concat(b));
  const y = blowY(t), clip = t > tWhite - .56;
  let edge = ''; if (clip) for (let i = 0; i <= 30; i++) { const x = A.x - 520 + i * 35; edge += `${x},${(y + 34 * Math.sin(i * .9 + t * 9) + 22 * Math.sin(i * 2.3 - t * 13)).toFixed(1)} `; }
  const show = smooth((t - W(2, 'знаем')) / .8);
  cover.innerHTML = (clip ? `<clipPath id="cc"><polygon points="${edge}${A.x + 600},${GA + 200} ${A.x - 600},${GA + 200}"/></clipPath>` : '') +
    `<g ${clip ? 'clip-path="url(#cc)"' : ''}><polygon points="${poly(a)}" fill="${C.sandA}"/><polygon points="${poly(b)}" fill="${C.sandB}"/>` +
    `<path d="${jA}" pathLength="1" stroke="${C.joint}" stroke-width="4" fill="none" stroke-dasharray="1" opacity="${show ? .75 : 0}" stroke-dashoffset="${(1 - show).toFixed(3)}" transform="rotate(${(rot * 57.2958).toFixed(3)} ${px} ${py})"/></g>`;
});

// sun: sits by the pyramid, then runs backwards through the years, later rises behind the tip
const sun = document.getElementById('sunA'), t45 = W(3, 'четыре');
F.life('#sunA', { from: 0, to: tBack });
every('sun', t => {
  const u = smooth((t - t45 + .1) / 2.5), a0 = SUN.a, a = a0 - u * Math.PI * 6; let x = A.x + SUN.rx * Math.cos(a), y = GA + SUN.ry * Math.sin(a), r = 105;
  if (t > tDive) { const k = 1 - Math.pow(1 - clamp((t - tSun + .15) / .9), 3); x = A.x; y = lerp(GA + 200, A.top + 70, k); r = 210; }
  if (t > tFly) { y += 700 * smooth((t - tFly) / 1.6); }
  sun.style.left = x - r + 'px'; sun.style.top = y - r + 'px'; sun.style.width = sun.style.height = 2 * r + 'px';
});
F.count('#t2', t45 - .12, W(3, 'лет') - t45 + .12, 0, 4500, { ease: 'power2.inOut' });
F.tl.to('#t1', { top: 568, fontSize: 112, duration: .45, ease: 'power3.inOut' }, W(3, 'четыре') - .42); F.scramble('#t1', W(3, 'четыре') - .3, .32, 'ЛЕТ НАЗАД', { from: 'ЕЁ ЦВЕТ' });
F.tl.to('#t1', { y: -720, duration: .42, ease: 'power3.in' }, W(3, 'Хеопса') - .32);
F.scramble('#t2', tWhite - .3, .36, 'БЕЛАЯ', { from: '4 500' }); F.tl.to('#t2', { top: 420, fontSize: 196, duration: .26, ease: 'power2.inOut' }, tWhite - .54); F.tl.to('#t2', { color: C.cream, duration: .15 }, tWhite - .2); F.punch('#t2', tWhite, { scale: 1.12 });
bg(tWhite - .6, '#1E86A8', 1.0);
gsap.set('#groundA', { filter: 'saturate(1) brightness(1)' }); F.tl.to('#groundA', { filter: 'saturate(.8) brightness(1.06)', duration: .8 }, tWhite - .4);

// ── the hero triangle: one element, one list of transformations ─────────
const hero = document.getElementById('hero'), hA = hero.querySelector('.a'), hB = hero.querySelector('.b'), hD = hero.querySelector('.d');
const cyA = A.top + A.h / 2;
const KEYS = [
  { t: 0, d: 0, s: 'pyramid', x: A.x, y: cyA, w: A.w, h: A.h, r: 0, a: C.whiteA, b: C.whiteB },
  { t: tOff, d: 0, s: 'pyramid', x: A.x, y: cyA, w: A.w, h: A.h, r: 0, a: C.sandA, b: C.sandB },
  { t: tIn, d: 0, s: 'cone', x: B, y: 330, w: 10, h: 10, r: 0, a: C.light, b: C.light },
  { t: tIn + .3, d: .75, e: 'expo.out', s: 'cone', x: B, y: 850, w: 960, h: 1100, r: 0, a: C.light, b: C.light },
  { t: tNo + .28, d: .8, e: 'power3.inOut', s: 'trowel', x: 5900, y: 890, w: 330, h: 470, r: Math.PI - .5, a: '#E4ECF2', b: '#8FA3B5' },
  { t: tFound - .06, d: 1.05, e: 'power1.inOut', s: 'trowel', x: 7080, y: 880, w: 330, h: 470, r: Math.PI + .1, a: '#E4ECF2', b: '#8FA3B5' },
  { t: tFound + 1.35, d: .95, e: 'power2.inOut', s: 'trowel', x: D.x, y: D.y - 250, w: 400, h: 520, r: Math.PI * 2, a: '#F0D9B0', b: '#C08A4A' },
  { t: tBread - .28, d: .34, e: 'back.out(1.6)', s: 'loaf', x: D.x, y: D.y, w: 640, h: 700, r: Math.PI * 2, a: '#E9A24B', b: '#B8692A' },
  { t: tBeer - .34, d: .46, e: 'back.out(1.3)', s: 'jar', x: D.x, y: D.y - 44, w: 640, h: 800, r: Math.PI * 4, a: '#D9653B', b: '#9C3D25' },
  { t: tSling - .32, d: .46, e: 'power3.inOut', s: 'sling', x: D.x, y: D.y + 60, w: 520, h: 420, r: Math.PI * 4, a: '#FFFDF5', b: '#D5DEE6' },
  { t: L(11) - .1, d: 1.0, e: 'power2.inOut', s: 'pyramid', x: TOMB, y: GE - 200, w: 470, h: 400, r: Math.PI * 4, a: C.cream, b: '#B9A98F' },
  { t: tBlock - .05, d: 0, s: 'pyramid', x: G.x, y: G.top + G.h / 2, w: G.w, h: G.h, r: 0, a: C.sandA, b: C.sandB },
];
KEYS.forEach(k => { k.p = shapePts(k.s, k.x, k.y, k.w, k.h, k.r); k.f = gsap.parseEase(k.e || 'none'); });
function heroAt(t) {
  let i = 0; while (i < KEYS.length - 1 && KEYS[i + 1].t <= t) i++;
  const K = KEYS[i], Q = KEYS[Math.max(0, i - 1)]; const u = K.d ? clamp((t - K.t) / K.d) : 1, k = u >= 1 ? 1 : K.f(u);
  // turning is done on the angle, not on the points, so the shape never collapses half-way
  const base = q => shapePts(q.s, 0, 0, 1, 1, 0), w = lerp(Q.w, K.w, k), h = lerp(Q.h, K.h, k), r = lerp(Q.r, K.r, k), x = lerp(Q.x, K.x, k), y = lerp(Q.y, K.y, k);
  const m = u >= 1 ? base(K) : lerpPts(base(Q), base(K), clamp(k)), c = Math.cos(r), s = Math.sin(r);
  const P = m.map(l => l.map(([a, b]) => [x + a * w * c - b * h * s, y + a * w * s + b * h * c]));
  return { P, x, y, w, h, r, k, i, a: mix(Q.a, K.a, clamp(k)), b: mix(Q.b, K.b, clamp(k)) };
}
F.life('#hero', { from: 0 }); F.tl.set('#hero', { zIndex: 5 }, tFound + 1.32);
const inBox = (H, inner) => `<g transform="translate(${H.x.toFixed(1)} ${H.y.toFixed(1)}) rotate(${(H.r * 57.2958).toFixed(2)})">${inner}</g>`;
const ROWS = 20;
// rows of the great pyramid that are standing (13th phrase takes it down and builds it again)
const tBuild = tYears + .02, tBuilt = W(13, 'работы') + .1;
const rowsAt = t => t < tYears - .5 ? ROWS : t < tBuild ? ROWS * (1 - smooth((t - tYears + .5) / .5)) : ROWS * clamp((t - tBuild) / (tBuilt - tBuild));
every('hero', t => {
  const H = heroAt(t), great = t >= tBlock - .05, [a, b] = faces(H.P); hA.setAttribute('fill', H.a); hB.setAttribute('fill', H.b);
  if (great) {
    const n = rowsAt(t); hA.setAttribute('points', ''); hB.setAttribute('points', ''); fit(hero, a.concat(b)); let out = '';
    for (let r = ROWS - 1; r >= 0; r--) { const k = clamp(n - (ROWS - 1 - r)); if (k <= 0) continue; const dy = -(1 - k) * 130;
      const g = f => { const q = quad(G, f, 0, 1, r / ROWS, (r + 1) / ROWS); return q; };
      out += `<g transform="translate(0 ${dy.toFixed(1)})"><polygon points="${poly(g(0))}" fill="${C.sandA}" stroke="${C.sandA}" stroke-width="2"/><polygon points="${poly(g(1))}" fill="${C.sandB}" stroke="${C.sandB}" stroke-width="2"/><path d="${jG[r]}" stroke="${C.joint}" stroke-width="7" fill="none" opacity=".75"/></g>`; }
    const one = clamp((t - tBlock) / .25) * (1 - smooth((t - W(12, 'каменных')) / .5));
    if (one > 0) { const q = quad(G, 0, 5 / 9, 6 / 9, 13 / ROWS, 14 / ROWS), cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2, s = 1 + .16 * OS.phys.spring(t - tBlock, 2.4, .4) * one;
      out += `<polygon points="${poly(q.map(([x, y]) => [cx + (x - cx) * s, cy + (y - cy) * s]))}" fill="${mix(C.sandA, C.cream, one)}" stroke="${C.ink}" stroke-width="${3 * one}" stroke-linejoin="round"/>`; }
    hD.innerHTML = out; return;
  }
  hA.setAttribute('points', poly(a)); hB.setAttribute('points', poly(b)); fit(hero, a.concat(b));
  let d = '';
  if (t < tOff) { const v = smooth((t - tDive) / .5) * .55; if (v) d = `<path d="${jW}" stroke="${C.wjoint}" stroke-width="2" fill="none" opacity="${v}"/>`; }
  else if (t < tIn) d = `<path d="${jA}" stroke="${C.joint}" stroke-width="4" fill="none" opacity=".75"/>`;
  else if (t > tNo + .3 && t < tBread - .3) { const k = smooth((t - tNo - .6) / .4) * (1 - smooth((t - tFound - 1.35) / .4)); if (k > 0) d = inBox(H, `<rect x="-17" y="${H.h / 2 - 8}" width="34" height="${90 * k}" fill="#6C7F91"/><rect x="-40" y="${H.h / 2 + 80 * k}" width="80" height="${250 * k}" rx="40" fill="#C8553D"/>`); }
  else if (t < tBeer - .3 && t > tBread - .3) { const k = clamp((t - tBread + .05) / .3); d = inBox(H, [0, 1, 2].map(i => `<path d="M${-95 - i * 38} ${-110 + i * 140}q80 40 160 -14" stroke="#7E431B" stroke-width="22" stroke-linecap="round" fill="none" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="${(1 - clamp(k * 2 - i * .4)).toFixed(3)}" opacity="${k ? 1 : 0}"/>`).join('')); }
  else if (t < tSling - .3 && t > tBeer - .3) { const k = OS.phys.spring(t - tBeer, 2.6, .5); if (k > 0) d = inBox(H, `<g transform="translate(0 -392) scale(${k.toFixed(3)})"><path d="M-172 14C-205 -40 -130 -88 -92 -62C-70 -118 20 -122 44 -72C96 -104 190 -58 168 14Z" fill="#FFF8E6"/><path d="M110 0q26 60 6 118q-22 26 -34 0q-6 -60 -10 -118Z" fill="#FFF8E6"/></g><path d="M-268 -92Q0 -10 268 -92" stroke="#FFD584" stroke-width="20" fill="none" opacity="${clamp(k)}"/>`); }
  else if (t > tTomb - .5) { const k = OS.phys.spring(t - tTomb + .1, 2.6, .6); if (k > 0) d = `<path d="M${TOMB - 62} ${GE + 6}v${-92 * k}a34 34 0 0 1 68 0v${92 * k}Z" fill="${C.ink}"/>`; }
  hD.innerHTML = d;
});
const jG = Array.from({ length: ROWS }, (_, r) => joints(G, ROWS, r, r + 1, .72)), jW = joints(A, 9, 0, 9, .8);

// ── phrase 4: the slab closes the wall ─────────────────────────────────
const SL = { x: 452, y: 1118 };
art('hole', SL.x - 92, SL.y - 40, 184, 80, '<rect width="184" height="80" fill="#6B5A4A"/>');
art('slab', SL.x - 92, SL.y - 40, 184, 80, `<rect width="184" height="80" fill="#FFFDF6"/><rect y="74" width="184" height="6" fill="${C.whiteB}"/><text x="92" y="46" text-anchor="middle" font-family="Unbounded" font-weight="800" font-size="19.5" letter-spacing="-.3" fill="#2B6C86" class="tx">ИЗВЕСТНЯК</text><rect x=".7" y=".7" width="182.6" height="78.6" fill="none" stroke="${C.wjoint}" stroke-width="1.4"/><polygon points="-70,80 -34,80 6,0 -30,0" fill="#FFE9A8" class="gl"/>`);
F.life('#hole', { from: tDive + .1, to: tSun - .15 }); F.life('#slab', { from: tDive + .3, to: tSun + .7 });
gsap.set('#hole', { opacity: 0 }); F.tl.to('#hole', { opacity: 1, duration: .3 }, tDive + .1);
gsap.set('#slab', { x: -330 }); document.getElementById('slab').style.overflow = 'hidden';
F.tl.to('#slab', { x: -150, duration: .5, ease: 'power2.out' }, 8.8); F.tl.to('#slab', { x: 0, duration: .42, ease: 'power4.in' }, W(4, 'гладкий') - .2);
const tLime = W(4, 'извест'); gsap.set('#slab .tx', { clipPath: 'inset(0% 100% 0% 0%)' }); F.tl.to('#slab .tx', { clipPath: 'inset(0% 0% 0% 0%)', duration: .4, ease: 'power1.inOut' }, tLime + .02);
F.tl.to('#slab .tx', { clipPath: 'inset(0% 0% 0% 100%)', duration: .22, ease: 'none' }, tSun - .1); F.tl.to('#slab', { opacity: 0, duration: .15 }, tSun + .5);
F.tl.to('#slab .gl', { x: 270, duration: .56, ease: 'power1.inOut' }, tLime - .04);
gsap.set('#rays', { scale: 0, transformOrigin: '50% 50%' }); F.life('#rays', { from: tShine - .2, to: tFly + .6 });
F.tl.to('#rays', { scale: 1, duration: .7, ease: 'back.out(1.4)' }, tShine - .18); F.tl.to('#rays', { rotation: 34, duration: 4.2, ease: 'none' }, tShine - .2); F.tl.to('#rays', { scale: 0, duration: 1.9, ease: 'power1.in' }, tOff + .2);
art('spark', A.x - 130, A.top - 130, 260, 260, '<path d="M130 0Q140 120 260 130Q140 140 130 260Q120 140 0 130Q120 120 130 0Z" fill="#fff"/>');
F.life('#spark', { from: tShine, to: tOff }); F.pop('#spark', tShine, { from: 0, y: 0, rot: -60, dur: .6 }); F.tl.to('#spark', { scale: 0, rotation: 90, duration: .35, ease: 'power2.in' }, tOff - .42);

// ── phrase 5: the casing flies off and becomes Cairo ───────────────────
const SLABS = []; { const n = 5; for (let r = 0; r < n; r++) for (const f of [0, 1]) { const k = f ? Math.ceil((r + 1) / 2) : r + 1; for (let i = 0; i < k; i++) SLABS.push({ f, r, q: quad(A, f, i / k, (i + 1) / k, r / n, (r + 1) / n) }); } }
const stay = SLABS.filter(s => s.r === 4 && ((s.f === 0 && s.q[0][0] < 240) || (s.f === 1 && s.q[1][0] > 800))), go = SLABS.filter(s => !stay.includes(s));
const cols = 5, bw = 140, rowsC = Math.ceil(go.length / cols), bh = 92;
go.forEach((s, i) => { const c = i % cols, r = Math.floor(i / cols), x = CAI - cols * bw / 2 + c * bw, y = GA - (r + 1) * bh; const full = r < Math.floor(go.length / cols) ? cols : go.length % cols, w = cols * bw / full, x1 = CAI - cols * bw / 2 + c * w; s.to = [[x1, y], [x1 + w, y], [x1 + w, y + bh], [x1, y + bh]]; s.t = lerp(tOff, W(5, 'постройки') - .55, i / go.length) + .1 * hash(i); s.d = .95; });
art('slabs', 0, 0, 10, 10, ''); const slabs = document.getElementById('slabs'); F.life('#slabs', { from: tOff, to: tBack + 1 });
const left = document.getElementById('left'); F.life('#left', { from: tOff, to: tIn });
fit(left, stay.flatMap(s => s.q)); left.innerHTML = stay.map(s => `<polygon points="${poly(s.q)}" fill="${s.f ? C.whiteB : C.whiteA}" stroke="${C.wjoint}" stroke-width="3"/>`).join('');
every('slabs', t => {
  const all = []; let out = '';
  for (const s of go) { const u = clamp((t - s.t) / s.d), k = u * u * (3 - 2 * u), a = Math.PI * 2 * k, cx = (s.q[0][0] + s.q[2][0]) / 2, cy = (s.q[0][1] + s.q[2][1]) / 2, dx = (s.to[0][0] + s.to[2][0]) / 2, dy = (s.to[0][1] + s.to[2][1]) / 2;
    const X = lerp(cx, dx, k), Y = lerp(cy, dy, k) - 4 * 330 * k * (1 - k), c = Math.cos(a), n = Math.sin(a);
    const p = s.q.map((v, i) => { const x = lerp(v[0] - cx, s.to[i][0] - dx, k), y = lerp(v[1] - cy, s.to[i][1] - dy, k); return [X + x * c - y * n, Y + x * n + y * c]; });
    all.push(...p); out += `<polygon points="${poly(p)}" fill="${mix(s.f ? C.whiteB : C.whiteA, s.f ? '#EBDDC2' : C.cream, k)}" stroke="${C.wjoint}" stroke-width="3" stroke-linejoin="round"/>`; }
  fit(slabs, all); slabs.innerHTML = out;
});
const topC = GA - rowsC * bh;
art('dome', CAI - 230, topC - 300, 460, 300, '<path d="M10 300V262H450V300ZM40 262C40 110 150 70 230 20C310 70 420 110 420 262Z" fill="#E7B25B"/><path d="M230 20C310 70 420 110 420 262H290C300 150 270 70 230 20Z" fill="#C4843A"/><rect x="224" y="-46" width="12" height="70" fill="#1B1730"/><path d="M230 -98a30 30 0 1 0 24 46a25 25 0 1 1 -24 -46Z" fill="#1B1730"/>');
const under = id => { const w = document.getElementById('world'); w.insertBefore(document.getElementById(id), document.getElementById('groundA')); };
const minaret = '<rect x="20" width="80" y="160" height="640" fill="#F3DFBA"/><rect x="66" width="34" y="160" height="640" fill="#D3B27C"/><rect x="0" y="330" width="120" height="26" fill="#C4843A"/><rect x="6" y="150" width="108" height="22" fill="#C4843A"/><path d="M22 150Q60 40 60 10Q60 40 98 150Z" fill="#E7B25B"/>';
art('min1', CAI - 510, GA - 800, 120, 800, minaret); art('min2', CAI + 390, GA - 800, 120, 800, minaret);
under('min1'); under('min2');
word('t6', 'КАИР', CAI, 200, 200, C.cream);
F.life('#min1', { from: 15.6, to: tBack + 1 }); F.life('#min2', { from: 15.6, to: tBack + 1 }); F.life('#dome', { from: 15.6, to: tBack + 1 });
for (const [id, t] of [['#min1', W(5, 'ушла')], ['#min2', W(5, 'постройки')]]) { gsap.set(id, { y: 900 }); F.tl.to(id, { y: 0, duration: .65, ease: 'back.out(1.2)' }, t); }
gsap.set('#dome', { scale: 0, transformOrigin: '50% 100%' }); F.tl.to('#dome', { scale: 1, duration: .5, ease: 'back.out(2)' }, tCairo - .3);
F.life('#t6', { from: tCairo - .05, to: tBack + 1 }); F.pop('#t6', tCairo - .05, { from: .4, y: 0, rot: -6 });

// ── phrase 6: the dark door, and in ────────────────────────────────────
art('door', 470, GA - 170, 190, 172, `<polygon points="95,0 190,172 0,172" fill="${C.dark}"/>`);
gsap.set('#door', { scale: 0, transformOrigin: '50% 100%' }); F.life('#door', { from: tSecret - .1, to: tIn }); F.tl.to('#door', { scale: 1, duration: .42, ease: 'back.out(1.8)' }, tSecret - .08);
word('t7', 'СЕКРЕТ', A.x, 440, 164, C.cream); F.life('#t7', { from: tSecret - .05, to: tIn }); F.punch('#t7', tSecret - .05, { scale: 1.12 });
F.life('#groundA', { from: 0, to: tIn });
bg(tBack, '#2C5C86', .8); F.tl.set(BG, { backgroundColor: C.dark }, tIn);

// ── phrases 7–8: who? ──────────────────────────────────────────────────
art('men', B - 460, 1060, 920, 340, ''); const men = document.getElementById('men');
word('who', 'КТО?', B, 1130, 190, C.dark);
F.life('#who', { from: tWho - .34, to: tFound }); F.drop('#who', tWho - .34, { height: 760, bounce: .28, squash: .24 }); F.wobble('#who', W(7, 'постр'), { rot: 3, amp: .08 });
F.tl.to('#who', { top: 1500, fontSize: 200, color: C.cream, duration: .6, ease: 'power3.inOut' }, L(8) - .66);
F.scramble('#who', tSlaves - .1, .3, 'РАБЫ?', { from: 'КТО?' });
art('strike', B - 440, 1592, 880, 28, '<rect width="880" height="28" rx="14" fill="#FF5A3C"/>'); gsap.set('#strike', { scaleX: 0, transformOrigin: '0 50%', rotation: -4 });
F.life('#strike', { from: tNo, to: tFound }); F.tl.to('#strike', { scaleX: 1, duration: .24, ease: 'power3.out' }, tNo);
F.tl.to(['#who', '#strike'], { y: 900, duration: .5, ease: 'power2.in' }, tNo + .3);
F.life('#men', { from: L(8) - .1, to: tNo + .7 });
every('men', t => {   // four haulers and a block: plain dark figures walking against the light
  const p = lerp(-640, -125, clamp((t - L(8)) / 2.5)) - 900 * Math.pow(clamp((t - tNo - .2) / .5), 2), st = Math.min(t, tNo) * 5.2, S = (a, b, c, d, w) => `<path d="M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}" stroke-width="${w}"/>`;
  let o = `<g transform="translate(${p.toFixed(1)} 0)"><rect x="0" y="150" width="210" height="172" rx="6" fill="#7A4A22"/><rect x="-14" y="318" width="250" height="20" rx="8" fill="${C.dark}"/><path d="M200 220L860 176" stroke="${C.dark}" stroke-width="9"/><g stroke="${C.dark}" stroke-linecap="round" fill="none">`;
  for (let i = 0; i < 4; i++) { const x = 380 + i * 145, a = Math.sin(st + i * 1.3), b = Math.sin(st + i * 1.3 + Math.PI), y = 5 * Math.abs(a);
    o += S(x, 232 - y, x + 62, 122 - y, 46) + S(x, 236 - y, x + 34 * a - 14, 326, 25) + S(x, 236 - y, x + 34 * b - 14, 326, 25) + S(x + 56, 136 - y, x + 14, 200 - y, 20) + S(x + 56, 136 - y, x + 96, 190, 20) + `<circle cx="${x + 86}" cy="${(68 - y).toFixed(1)}" r="33" fill="${C.dark}" stroke="none"/>`; }
  men.innerHTML = o + '</g></g>';
});

// ── phrase 9: the trowel uncovers the town ─────────────────────────────
const TX = 5830, TW = 940, TY = 1010;
const house = (x, y, w, h, c, s, k) => `<g class="hs"><rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/><rect x="${x + w * .68}" y="${y - h}" width="${w * .32}" height="${h}" fill="${s}"/><rect x="${x - 7}" y="${y - h - 16}" width="${w + 14}" height="20" fill="${s}"/><path d="M${x + w * .22} ${y}v${-h * .42}a${w * .11} ${w * .11} 0 0 1 ${w * .22} 0v${h * .42}Z" fill="#3A2030"/>${k ? `<rect x="${x + w * .74}" y="${y - h * .72}" width="${w * .15}" height="${h * .16}" fill="#3A2030"/>` : ''}</g>`;
let town = '<rect width="940" height="700" fill="#8A4B2C"/>'; [[210, 150], [440, 185], [690, 220]].forEach(([y, h], r) => { const n = 5 - r, w = 940 / n; town += `<rect y="${y - 6}" width="940" height="${r == 2 ? 20 : 60}" fill="#B56A38"/>`; for (let i = 0; i < n; i++) town += house(i * w + 16, y, w - 34, h * (.72 + .26 * hash(r * 7 + i)), ['#F6D9A6', '#FFF0D2', '#EDB873'][(i + r) % 3], ['#D9AE72', '#DCC199', '#C98A48'][(i + r) % 3], (i + r) % 2); });
const dirtBack = art('dirtB', TX - 2400, TY - 40, 5600, 1060, '<rect width="5600" height="1060" fill="#6E3820"/>'); F.life('#dirtB', { from: tNo + .3, to: tFound + 2.4 });
art('town', TX, TY, TW, 700, town); F.life('#town', { from: tNo + .3, to: tFound + 2.4 });
const dirt = art('dirt', TX - 4, TY - 40, TW + 8, 748, ''); F.life('#dirt', { from: tNo + .3, to: tFound + 1.1 });
every('dirt', t => { const H = heroAt(t), x = clamp(H.x - TX - 40, -80, TW + 60); let e = ''; if (t < tFound - .06) e = '0,0 0,748 '; else for (let i = 0; i <= 16; i++) e += `${(Math.max(0, x + 40 * Math.sin(i * 1.3) - i * 9)).toFixed(1)},${i * 46.75} `;
  dirt.innerHTML = `<polygon points="${e}948,748 948,0" fill="#6E3820"/>`; });
F.tl.fromTo('#dirtB', { y: 1100 }, { y: 0, duration: .7, ease: 'power3.out', immediateRender: false }, tNo + .3); gsap.set('#dirtB', { y: 1100 });
for (const id of ['#town', '#dirt']) { gsap.set(id, { y: 1100 }); F.tl.to(id, { y: 0, duration: .7, ease: 'power3.out' }, tNo + .3); }
bg(tNo + .2, '#F4B860', .7);
word('t8', 'ГОРОД', DIG, 330, 200); word('t9', 'СТРОИТЕЛЕЙ', DIG, 550, 108, '#A83A22');
F.life('#t8', { from: tTown - .1, to: tFound + 2.6 }); F.life('#t9', { from: W(9, 'строит') - .05, to: tFound + 2.6 });
F.tl.fromTo('#t8', { x: -1000 }, { x: 0, duration: .45, ease: 'expo.out', immediateRender: false }, tTown - .1); gsap.set('#t8', { x: -1000 });
F.tl.fromTo('#t9', { x: 1000 }, { x: 0, duration: .45, ease: 'expo.out', immediateRender: false }, W(9, 'строит') - .05); gsap.set('#t9', { x: 1000 });
F.land(W(9, 'строит'), '#town .hs', { at: { x: DIG, y: 1100 }, amp: 26, tilt: 0 });

// ── phrase 10: bread → beer → sling ────────────────────────────────────
word('food', 'ХЛЕБ', D.x, D.y - 790, 220, C.cream); F.life('#food', { from: tBread - .1, to: L(11) + 1.1 }); F.rise('#food', tBread - .1, { y: 120, dur: .45 });
F.scramble('#food', tBeer - .1, .26, 'ПИВО', { from: 'ХЛЕБ' }); F.scramble('#food', tSling - .16, .34, 'ПЕРЕЛОМЫ'); F.tl.to('#food', { fontSize: 128, duration: .3 }, tSling - .16);
bg(tFound + 1.6, '#B8432B', .7); bg(tBeer - .3, '#E5A02C', .4); bg(tSling - .3, '#1F7F7A', .4);
art('table', D.x - 700, D.y + 350, 1400, 1100, '<rect width="1400" height="1100" fill="#5A2418"/><rect width="1400" height="34" fill="#7E3724"/>');
F.life('#table', { from: tFound + 1.3, to: tSling + .2 }); F.tl.to('#table', { y: 900, duration: .4, ease: 'power2.in' }, tSling - .34);
art('steam', D.x - 200, D.y - 560, 400, 200, ''); const steam = document.getElementById('steam'); F.life('#steam', { from: tBread, to: tBeer - .3 });
every('steam', t => { steam.innerHTML = [-90, 0, 90].map((x, i) => `<path d="M${200 + x} 190${Array.from({ length: 12 }, (_, j) => `L${(200 + x + 20 * Math.sin(j * .75 - t * 7 + i)).toFixed(1)} ${190 - j * 13}`).join('')}" stroke="#FFF3DC" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" fill="none" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="${(1 - clamp((t - tBread - .05 - i * .06) / .25)).toFixed(2)}"/>`).join(''); });
// the patient: rises behind the triangle, which has become the sling
art('man', D.x - 330, D.y - 500, 660, 1500, `<path d="M70 1900V560Q70 400 230 392H430Q590 400 590 560V1900Z" fill="#E8A548"/><path d="M430 392Q590 400 590 560V1900H420Z" fill="#C98232"/><rect x="278" y="300" width="104" height="130" rx="40" fill="#8E5433"/><circle cx="330" cy="205" r="138" fill="#A8683F"/><path d="M190 200C180 60 270 40 330 40S480 60 470 200C430 130 230 130 190 200Z" fill="#1B1730"/><path d="M272 212q16 -18 32 0M356 212q16 -18 32 0" stroke="#1B1730" stroke-width="11" stroke-linecap="round" fill="none"/><path class="sm" d="M280 268q50 44 100 0" stroke="#1B1730" stroke-width="11" stroke-linecap="round" fill="none"/>`);
art('arm', D.x - 330, D.y + 130, 660, 170, '<path d="M610 30Q640 96 560 104H120" stroke="#A8683F" stroke-width="78" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="66" cy="104" r="50" fill="#A8683F"/><path d="M48 66V24" stroke="#A8683F" stroke-width="30" stroke-linecap="round"/>');
const W0 = document.getElementById('world'); W0.insertBefore(document.getElementById('man'), document.getElementById('hero')); W0.insertBefore(document.getElementById('arm'), document.getElementById('hero'));
for (const id of ['#man', '#arm']) { F.life(id, { from: tSling - .3, to: L(11) + 1.1 }); gsap.set(id, { y: 1500 }); F.tl.to(id, { y: 0, duration: .5, ease: 'back.out(1.1)' }, tSling - .28); }

// ── phrase 11: the tombs next to the pharaoh ───────────────────────────
art('stars', TOMB - 1300, G.top - 2300, 4600, 3400, Array.from({ length: 90 }, (_, i) => `<circle cx="${(hash(i) * 4600).toFixed(0)}" cy="${(hash(i + 99) * 3300).toFixed(0)}" r="${(4 + 7 * hash(i + 7)).toFixed(1)}" fill="#FFF3DC" opacity="${(.45 + .5 * hash(i + 31)).toFixed(2)}"/>`).join(''));
art('groundE', TOMB - 3200, GE, 9600, 7000, '<rect width="9600" height="7000" fill="#3B2F63"/><path d="M0 190Q1600 60 3400 200T6600 170T9600 210V7000H0Z" fill="#2E2452"/>');
art('great', 0, 0, 10, 10, ''); const great = document.getElementById('great'); { const [a, b] = faces(shapePts('pyramid', G.x, G.top + G.h / 2, G.w, G.h)); fit(great, a.concat(b)); great.innerHTML = `<polygon points="${poly(a)}" fill="${C.sandA}"/><polygon points="${poly(b)}" fill="${C.sandB}"/>` + jG.map(d => `<path d="${d}" stroke="${C.joint}" stroke-width="7" fill="none" opacity=".75"/>`).join(''); }
F.life('#stars', { from: L(11), to: tSeven }); F.life('#groundE', { from: L(11) - .3, to: 43.7 }); gsap.set('#groundE', { y: 1000 }); F.tl.to('#groundE', { y: 0, duration: .55, ease: 'power2.out' }, L(11) - .3); F.life('#great', { from: L(11), to: tBlock - .05 });
for (const id of ['groundE', 'great', 'stars']) W0.insertBefore(document.getElementById(id), document.getElementById('hero')); W0.insertBefore(document.getElementById('stars'), document.getElementById('groundE'));
const mini = (x, w, i) => { const id = 'tm' + i; art(id, x - w / 2, GE - w * .8, w, w * .8, `<polygon points="${w / 2},0 ${w * .63},${w * .84} 0,${w * .8}" fill="${C.cream}"/><polygon points="${w / 2},0 ${w},${w * .8} ${w * .63},${w * .84}" fill="#B9A98F"/><path d="M${w * .3} ${w * .82}v${-w * .16}a${w * .07} ${w * .07} 0 0 1 ${w * .14} 0v${w * .16}Z" fill="${C.ink}"/>`);
  gsap.set('#' + id, { scale: 0, transformOrigin: '50% 100%' }); F.life('#' + id, { from: tTomb, to: tSeven }); F.tl.to('#' + id, { scale: 1, duration: .5, ease: 'back.out(1.7)' }, tTomb + .16 + .16 * i); };
mini(TOMB - 340, 250, 0); mini(TOMB + 350, 290, 1);
word('t10', 'С ПОЧЁТОМ', TOMB, GE - 940, 112, C.light); F.life('#t10', { from: W(11, 'почётом') - .05, to: tNear + 1 }); F.rise('#t10', W(11, 'почётом') - .05, { y: 70, dur: .8 });
F.tl.to('#t10', { opacity: 0, duration: .5 }, tNear + .1);
word('t11', 'РЯДОМ', 8600, G.top - 900, 370, C.cream); word('t12', 'С ФАРАОНОМ', 8600, G.top - 470, 265, C.light);
F.life('#t11', { from: tNear + .75, to: tBlock + .9 }); F.life('#t12', { from: W(11, 'фараона') - .1, to: tBlock + .9 });
F.pop('#t11', tNear + .75, { from: .7, y: 0, dur: .6, ease: 'power3.out' }); F.pop('#t12', W(11, 'фараона') - .1, { from: .7, y: 0, dur: .6, ease: 'power3.out' });
bg(L(11) - .1, '#1A1747', .9);

// ── phrases 12–13: one block of two million, twenty years ──────────────
word('n2', '1', G.x, G.top - 1130, 420, C.cream); word('n2b', 'БЛОКОВ', G.x, G.top - 640, 300, C.light);
F.life('#n2', { from: tMln - .1, to: tSeven - .2 }); F.life('#n2b', { from: W(12, 'каменных'), to: tSeven - .2 }); F.tl.set('#n2', { fontSize: 250 }, 0);
F.count('#n2', tMln - .1, W(12, 'блоков') - tMln + .1, 1, 2000000, { ease: 'power2.in', format: v => (v > 1999999 ? '>' : '') + Math.round(v).toLocaleString('ru-RU') });
F.rise('#n2b', W(12, 'каменных'), { y: 160 });
F.count('#n2', tBuild, tBuilt - tBuild, 1, 20, { ease: 'none', format: v => (v > 19.9 ? '>' : '') + Math.round(v) }); F.tl.to('#n2', { fontSize: 520, top: G.top - 1260, duration: .24, ease: 'power3.out' }, tBuild + .01);
F.scramble('#n2b', tBuild - .1, .3, 'ЛЕТ', { from: 'БЛОКОВ' });
F.tl.to(['#n2', '#n2b'], { y: -2600, duration: .5, ease: 'power2.in' }, 43.0);
art('sunE', 0, 0, 440, 440, `<circle cx="220" cy="220" r="220" fill="${C.sun}"/>`); W0.insertBefore(document.getElementById('sunE'), document.getElementById('groundE'));
F.life('#sunE', { from: tYears - .5, to: 43.2 });
const sunE = document.getElementById('sunE'); every('sunE', t => { const a = Math.PI + .1 + (t - tYears + .25) * 4.88; sunE.style.left = G.x - 220 + 1130 * Math.cos(a) + 'px'; sunE.style.top = GE - 220 + 1250 * Math.sin(a) + 'px'; });
bg(tYears - .5, '#2A8CA3', .7); F.tl.to('#stars', { opacity: 0, duration: .5 }, tYears - .5);

// ── phrase 14: seven wonders, one left ─────────────────────────────────
const gy = G.top + G.h / 2;
const WON = [
  ['gardens', '<path d="M60 900V640H840V900ZM170 640V400H730V640ZM290 400V190H610V400Z" fill="#E9C08A"/><path d="M620 900V640H840V900ZM560 640V400H730V640ZM500 400V190H610V400Z" fill="#C08C54"/><path d="M40 650q60 -70 120 0q60 -70 120 0q60 -70 120 0q60 -70 120 0q60 -70 120 0q60 -70 120 0q60 -70 120 0v40H40ZM150 410q50 -70 100 0q50 -70 100 0q50 -70 100 0q50 -70 100 0q50 -70 100 0q50 -70 100 0v40H150ZM270 200q90 -170 180 -20q90 -150 180 20v36H270Z" fill="#2F8F5B"/>'],
  ['zeus', '<path d="M190 900V420H270V760H640V900Z" fill="#C08C54"/><circle cx="430" cy="170" r="92" fill="#F3C24B"/><path d="M350 190Q430 360 510 190Z" fill="#FFF3DC"/><path d="M320 290H540L580 600H700V860H600V690H320Z" fill="#F3C24B"/><path d="M690 60V880" stroke="#FFF3DC" stroke-width="30" stroke-linecap="round"/><path d="M530 330L690 420" stroke="#D9A02F" stroke-width="60" stroke-linecap="round"/>'],
  ['artemis', '<path d="M40 330L450 90L860 330Z" fill="#FFF3DC"/><path d="M450 90L860 330H560Z" fill="#D9C7A5"/><path d="M60 330H840V400H60ZM30 840H870V900H30Z" fill="#E9C08A"/>' + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${90 + i * 130}" y="400" width="70" height="440" fill="#FFF3DC"/><rect x="${135 + i * 130}" y="400" width="25" height="440" fill="#D9C7A5"/>`).join('')],
  ['mausol', '<rect x="150" y="600" width="600" height="300" fill="#E9C08A"/><rect x="560" y="600" width="190" height="300" fill="#C08C54"/>' + [0, 1, 2, 3, 4].map(i => `<rect x="${190 + i * 118}" y="380" width="54" height="220" fill="#FFF3DC"/>`).join('') + '<rect x="150" y="345" width="600" height="46" fill="#C08C54"/><path d="M170 345L400 120H500L730 345Z" fill="#FFF3DC"/><path d="M500 120L730 345H540L470 120Z" fill="#D9C7A5"/><rect x="400" y="60" width="100" height="62" fill="#F3C24B"/>'],
  ['colossus', '<path d="M200 900V800H400V900ZM500 900V800H700V900Z" fill="#8F6A4A"/><path d="M300 800L390 520H510L600 800H520L450 610L380 800Z" fill="#D98A4A"/><rect x="370" y="290" width="160" height="250" rx="30" fill="#D98A4A"/><circle cx="450" cy="215" r="64" fill="#D98A4A"/><path d="M520 320L640 110" stroke="#D98A4A" stroke-width="54" stroke-linecap="round"/><path d="M380 320L300 480" stroke="#B66C32" stroke-width="54" stroke-linecap="round"/><path d="M600 100Q650 -40 700 100Z" fill="#FF7A3C"/>'],
  ['pharos', '<path d="M270 900L310 470H590L630 900Z" fill="#FFF3DC"/><path d="M500 470H590L630 900H510Z" fill="#D9C7A5"/><path d="M350 470V260H550V470Z" fill="#FFF3DC"/><path d="M480 260H550V470H480Z" fill="#D9C7A5"/><rect x="290" y="450" width="320" height="36" fill="#C08C54"/><rect x="330" y="240" width="240" height="32" fill="#C08C54"/><path d="M390 240V150H510V240ZM380 150L450 80L520 150Z" fill="#C08C54"/><circle cx="450" cy="190" r="34" fill="#FF7A3C"/><path d="M400 180L20 90V290Z" fill="#FFE9A8" opacity=".8"/>'],
];
const spot = [[-1050, -1950], [1050, -1950], [-1800, 60], [1800, 60], [-1050, 2050], [1050, 2050]], S7 = 1500;
WON.forEach(([id, inner], i) => { const [dx, dy] = spot[i], wide = i === 2 || i === 3 ? .98 : 1; art(id, G.x + dx - S7 / 2, gy + dy - S7 / 2, S7, S7, ''); const el = document.getElementById(id); el.setAttribute('viewBox', '0 0 900 900');
  const t0 = tSeven + .12 * i, tG = tGone + .09 * i; F.life('#' + id, { from: t0, to: tG + .75 }); gsap.set('#' + id, { scale: 0, transformOrigin: '50% 100%' }); F.tl.to('#' + id, { scale: wide, duration: .5, ease: 'back.out(1.5)' }, t0);
  F.seg('w' + i, 0, T, (k, tc, t) => { if (t < tG) { if (el.dataset.m !== '1') { el.innerHTML = inner; el.dataset.m = '1'; } return; } el.dataset.m = '2'; const y = lerp(-140, 960, smooth((t - tG) / .7)); let e = ''; for (let j = 0; j <= 18; j++) e += `${j * 50},${(y + 40 * Math.sin(j * 1.1 + t * 9 + i) + 22 * Math.sin(j * 2.7)).toFixed(0)} `; el.innerHTML = `<clipPath id="wc${i}"><polygon points="${e}950,1000 -50,1000"/></clipPath><g clip-path="url(#wc${i})">${inner}</g>`; }); });
word('t13', '7 ЧУДЕС', G.x, gy - 3950, 760, C.cream);
F.life('#t13', { from: tSeven - .05, to: tThis - .1 }); F.pop('#t13', tSeven - .05, { from: .5, y: 0, dur: .5 }); F.scramble('#t13', W(14, 'только'), .3, 'ОДНО', { from: '7 ЧУДЕС' });
bg(tSeven - .75, '#5B2A4C', .7); F.tl.to(['#groundE', '#tm0', '#tm1'], { y: 5200, duration: .6, ease: 'power2.in' }, 43.0);

// ── phrase 15: this one. Same frame as the opening ─────────────────────
const tEnd = 46.72, zE = A.w / G.w;
bg(tEnd, '#F6C98B', .6);
art('groundF', G.x - 3200, GE, 6400, 3000, `<rect width="6400" height="3000" fill="${C.ground}"/><path d="M0 330Q1500 130 3300 370T6400 300V3000H0Z" fill="#C77B32"/><path d="M0 930Q2000 660 4200 950T6400 950V3000H0Z" fill="#B0672A"/>`);
F.life('#groundF', { from: tEnd - .1 }); gsap.set('#groundF', { y: 2600 }); F.tl.to('#groundF', { y: 0, duration: .62, ease: 'power3.out' }, tEnd - .05);
art('sunF', G.x + (SUN.rx * Math.cos(SUN.a) - 105) / zE, GE + (SUN.ry * Math.sin(SUN.a) - 105) / zE, 210 / zE, 210 / zE, `<circle cx="${105 / zE}" cy="${105 / zE}" r="${105 / zE}" fill="${C.sun}"/>`); W0.insertBefore(document.getElementById('sunF'), document.getElementById('hero'));
F.life('#sunF', { from: tEnd + .2 }); F.pop('#sunF', tEnd + .2, { from: 0, y: 0, dur: .5 });
word('t14', 'ВОТ ЭТО', G.x, GE - (GA - 360) / zE, 160 / zE, C.ink);
F.life('#t14', { from: tThis }); F.punch('#t14', tThis, { scale: 1.12 }); F.wobble('#hero', W(15, 'это'), { rot: 1.5, amp: .07, f: 2.4 });

// ── camera ─────────────────────────────────────────────────────────────
const HOME = { x: 540, y: 960, zoom: 1 }, ONE = quad(G, 0, 5 / 9, 6 / 9, 13 / ROWS, 14 / ROWS), oneX = (ONE[0][0] + ONE[2][0]) / 2, oneY = (ONE[0][1] + ONE[2][1]) / 2;
F.camera([
  { t: 0, x: 540, y: 925, zoom: 1.09 }, { t: .95, ...HOME, ease: 'power2.out' },
  { t: tDive, ...HOME }, { t: tDive + .75, x: SL.x, y: SL.y - 30, zoom: 5, ease: 'expo.inOut' },
  { t: E(4) - 1.6, x: SL.x, y: SL.y - 30, zoom: 5.3, ease: 'none' }, { t: tSun + .55, ...HOME, ease: 'expo.inOut' },
  { t: tFly - .55, ...HOME }, { t: tFly + .75, x: CAI, y: 960, zoom: .9, ease: 'power2.inOut' },
  { t: tBack, x: CAI, y: 960, zoom: .93, ease: 'none' }, { t: tBack + .7, ...HOME, move: 'whip' },
  { t: tSecret + .3, ...HOME }, { t: tIn - .001, x: 565, y: GA - 62, zoom: 34, ease: 'power3.in' },
  { t: tIn, x: B, y: 960, zoom: 1 }, { t: tNo + .3, x: B, y: 960, zoom: 1.03, ease: 'none' },
  { t: tNo + 1.1, x: DIG - 210, y: 960, zoom: 1, ease: 'power3.inOut' }, { t: tFound + .15, x: DIG - 210, y: 960, zoom: 1 },
  { t: tFound + .9, x: DIG, y: 960, zoom: 1.02, move: 'glide' }, { t: tFound + 1.45, x: DIG, y: 960, zoom: 1.02 },
  { t: tBread - .3, x: D.x, y: D.y - 60, zoom: 1, ease: 'power2.inOut' }, { t: tSling - .3, x: D.x, y: D.y - 60, zoom: 1.02, ease: 'none' },
  { t: tSling + .1, x: D.x, y: D.y - 30, zoom: .95, ease: 'power2.out' }, { t: L(11) - .1, x: D.x, y: D.y - 30, zoom: .95 },
  { t: L(11) + .95, x: TOMB, y: GE - 330, zoom: 1.05, ease: 'power2.inOut' }, { t: tNear - .1, x: TOMB, y: GE - 330, zoom: 1.08, ease: 'none' },
  { t: tNear + 1.15, x: 8560, y: GE - 1000, zoom: .36, move: 'glide' }, { t: E(11) + .02, x: 8560, y: GE - 1000, zoom: .36 },
  { t: tBlock - .06, x: oneX, y: oneY, zoom: 5.2, ease: 'expo.inOut' }, { t: tMln - .3, x: oneX, y: oneY, zoom: 5.3, ease: 'none' },
  { t: tMln + .75, x: G.x, y: GE - 1050, zoom: .47, ease: 'expo.inOut' }, { t: E(13) + .05, x: G.x, y: GE - 1050, zoom: .47 },
  { t: tSeven + .2, x: G.x, y: gy - 550, zoom: .2, ease: 'power3.inOut' }, { t: tEnd, x: G.x, y: gy - 550, zoom: .205, ease: 'none' },
  { t: tThis - .02, x: G.x, y: GE - (GA - 960) / zE, zoom: zE, ease: 'power3.inOut' }, { t: tThis + .2, x: G.x, y: GE - (GA - 960) / zE, zoom: zE }, { t: T, x: G.x, y: GE - (GA - 925) / zE, zoom: zE * 1.09, ease: 'power1.inOut' },
], { hand: 2 });

// ── dust: sand grains, all from the clock ──────────────────────────────
const cv = document.getElementById('dust'), dpr = window.devicePixelRatio || 1; cv.width = 1080 * dpr; cv.height = 1920 * dpr; const cx = cv.getContext('2d');
F.life('#dust', { from: 0 });
const grain = (x, y, t, s, col) => { const [a, b] = F.toScreen(x, y, t); if (a < -20 || a > 1100 || b < -20 || b > 1940) return; cx.fillStyle = col; cx.fillRect(a - s / 2, b - s / 2, s, s); };
every('dust', t => { cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, 1080, 1920);
  const t0 = tWhite - .55;
  if (t > t0 && t < t0 + 2.2) for (let i = 0; i < 900; i++) { const v = hash(i), b = t0 + .12 + v * .78 + .1 * hash(i + 5000), u = t - b; if (u < 0 || u > 1.1) continue;   // blown off the pyramid to the right
    const y0 = A.top + v * A.h, half = A.w * v / 2, x0 = A.x - half + hash(i + 900) * half * 2, k = 1 - u / 1.1; grain(x0 + 260 * u + 900 * u * u * hash(i + 300), y0 - 130 * u * hash(i + 77) + 420 * u * u, t, (5 + 9 * hash(i + 40)) * k, i % 3 ? C.sandA : C.sandB); }
  if (t > tFound - .1 && t < tFound + 1.6) for (let i = 0; i < 260; i++) { const b = tFound + hash(i) * .95, u = t - b; if (u < 0 || u > .7) continue; const H = heroAt(b); grain(H.x + 60 + 420 * u * hash(i + 3), 1010 + 620 * hash(i + 9) - 520 * u * hash(i + 21) + 1500 * u * u, t, (8 + 14 * hash(i + 4)) * (1 - u / .7), i % 2 ? '#8A4B2C' : '#6E3820'); }
  if (t > tGone && t < tGone + 2) spot.forEach(([dx, dy], n) => { for (let i = 0; i < 150; i++) { const q = i + n * 200, v = hash(q), b = tGone + .09 * n + .06 + v * .6, u = t - b; if (u < 0 || u > .9) continue; grain(G.x + dx + (hash(q + 11) - .5) * 1200 + 700 * u * (hash(q + 5) - .3), gy + dy - S7 / 2 + v * S7 + 3600 * u * u, t, (6 + 9 * hash(q + 8)) * (1 - u / .9), ['#E9C08A', '#FFF3DC', '#C08C54'][q % 3]); } });
});

// ── scene marks and sounds ─────────────────────────────────────────────
[[0, 'маска'], [t45 - .1, 'назад во времени'], [tWhite, 'белая'], [tDive + .4, 'стена'], [tSun, 'сияет'], [tOff, 'сняли'], [tBack, 'секрет']].forEach(([t, n]) => F.beat(t, n));
F.beat(tIn, 'темнота', { cut: true });
[[tNo, 'раскоп'], [tBread, 'хлеб'], [tBeer, 'пиво'], [tSling, 'повязка'], [L(11), 'гробница'], [tNear, 'фараон'], [tBlock, 'один блок'], [tYears, 'двадцать лет'], [tSeven, 'семь чудес'], [tEnd + .3, 'вот это']].forEach(([t, n]) => F.beat(t, n));
F.keep('#hero', 0, tDive); F.keep('#hero', tSling + .2, L(11)); F.keep('#food', tBread + .4, L(11) - .1); F.keep('#n2', tMln + .8, 42.9); F.keep('#hero', tThis + .2, T - .9);
F.sound(tMask, 'thump', { x: 540 }).sound(tMask + .92, 'click', { x: 540 }).sound(W(2, 'пес'), 'whoosh', { x: 540, gain: .5 }).sound(t45, 'rise', { x: 540, gain: .6 }).sound(tWhite - .5, 'whoosh', { x: 540 })
  .sound(tDive + .1, 'whoosh', { x: 452 }).sound(W(4, 'гладкий') + .2, 'thump', { x: 452 }).sound(tShine, 'chord', { x: 540, gain: .6 }).sound(tFly - .4, 'whoosh', { x: 1200 });
[3, 8, 12, 16].forEach(i => { const s = go[Math.min(i, go.length - 1)]; F.sound(s.t + s.d, 'click', { x: s.to[0][0] }); });
F.sound(tCairo, 'pop', { x: CAI }).sound(tBack, 'whoosh', { x: 1200 }).sound(tSecret, 'pop', { x: 540 }).sound(tIn - .4, 'whoosh', { x: 540 }).sound(tIn + .3, 'swell', { x: B, gain: .5 }).sound(tWho + .15, 'thump', { x: B })
  .sound(tSlaves, 'key', { x: B }).sound(tNo, 'click', { x: B }).sound(tNo + .4, 'whoosh', { x: 5400 }).sound(tFound, 'whoosh', { x: 6000, gain: .7 }).sound(tTown, 'pop', { x: DIG }).sound(tBread, 'pop', { x: D.x }).sound(tBeer, 'pop', { x: D.x, f: 520 }).sound(tSling, 'pop', { x: D.x, f: 380 })
  .sound(tTomb, 'thump', { x: TOMB, gain: .5 }).sound(tNear + .1, 'swell', { x: 8800, gain: .5 }).sound(tBlock - .5, 'whoosh', { x: G.x }).sound(tBlock, 'click', { x: G.x }).sound(tMln, 'whoosh', { x: G.x }).sound(tYears, 'rise', { x: G.x, gain: .6 }).sound(tBuilt, 'thump', { x: G.x });
[0, 2, 4].forEach(i => F.sound(tSeven + .12 * i, 'pop', { x: G.x + spot[i][0], gain: .7 })); F.sound(tGone, 'whoosh', { x: G.x, gain: .8 }).sound(tEnd, 'whoosh', { x: G.x }).sound(tThis, 'thump', { x: G.x });
F.expose();
