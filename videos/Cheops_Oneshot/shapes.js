// Shapes and drawing helpers. Everything is a pure function of time or of its arguments.
const NS = 'http://www.w3.org/2000/svg', M = 32;
const lerp = OS.lerp, clamp = OS.clamp;
const mix = (a, b, k) => gsap.utils.interpolate(a, b, k);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const poly = p => p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
const smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };

// an svg standing in the world: viewBox = world size, so the inside is drawn from 0,0 to w,h
function art(id, x, y, w, h, inner) {
  const s = document.createElementNS(NS, 'svg'); s.id = id; s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  s.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; s.innerHTML = inner || '';
  document.getElementById('world').appendChild(s); return s;
}
function word(id, text, x, y, size, color) {
  const d = document.createElement('div'); d.id = id; d.className = 't'; d.textContent = text;
  d.style.cssText = `left:${x}px;top:${y}px;font-size:${size}px;color:${color || 'var(--ink)'}`;
  document.getElementById('world').appendChild(d); gsap.set(d, { xPercent: -50 }); return d;
}
// the svg takes exactly the box of its points; inside, coordinates stay in world pixels
function fit(svg, pts) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
  const w = Math.max(1, c - a), h = Math.max(1, d - b); svg.setAttribute('viewBox', `${a.toFixed(2)} ${b.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`);
  svg.style.left = a.toFixed(2) + 'px'; svg.style.top = b.toFixed(2) + 'px'; svg.style.width = w.toFixed(2) + 'px'; svg.style.height = h.toFixed(2) + 'px';
}

// a shape = left edge, ridge and right edge from top to bottom, in units of its own box (x −0.5…0.5, y 0…1)
const RX = 0.13, RY = 1.055;
const line = (x0, y0, x1, y1) => u => [lerp(x0, x1, u), lerp(y0, y1, u)];
const path = pts => u => { const n = pts.length - 1, i = Math.min(n - 1, Math.floor(u * n)), k = u * n - i;   // smooth curve through points
  const p = j => pts[clamp(j, 0, n)], c = d => { const [a, b, e, f] = [p(i - 1)[d], p(i)[d], p(i + 1)[d], p(i + 2)[d]];
    return 0.5 * (2 * b + (e - a) * k + (2 * a - 5 * b + 4 * e - f) * k * k + (3 * b - a - 3 * e + f) * k * k * k); }; return [c(0), c(1)]; };
const mirror = f => u => { const [x, y] = f(u); return [-x, y]; };
const loafL = path([[0, 0], [-.10, .04], [-.17, .14], [-.25, .32], [-.34, .54], [-.42, .76], [-.45, .90], [-.38, .98], [-.2, 1]]);
const jarL = path([[-.24, 0], [-.27, .03], [-.21, .07], [-.21, .15], [-.38, .24], [-.45, .37], [-.38, .57], [-.24, .8], [-.08, .97], [0, 1]]);
const slingL = path([[0, 0], [-.12, .22], [-.24, .45], [-.36, .67], [-.47, .85], [-.49, .95], [-.40, 1], [-.2, 1]]);
const SHAPES = {
  pyramid: [line(0, 0, -.5, 1), line(0, 0, RX, RY), line(0, 0, .5, 1)],
  cone: [line(0, 0, -.5, 1), line(0, 0, .5, 1), line(0, 0, .5, 1)],
  trowel: [path([[0, 0], [-.18, .3], [-.36, .62], [-.47, .85], [-.42, .97], [-.15, 1], [-.05, 1]]), line(0, 0, 0, 1), mirror(path([[0, 0], [-.18, .3], [-.36, .62], [-.47, .85], [-.42, .97], [-.15, 1], [-.05, 1]]))],
  loaf: [loafL, path([[0, 0], [.08, .1], [.13, .35], [.19, .65], [.22, .9], [.18, 1]]), mirror(loafL)],
  jar: [jarL, path([[.08, 0], [.09, .04], [.07, .08], [.07, .15], [.15, .25], [.18, .38], [.15, .58], [.1, .8], [.04, .96], [0, 1]]), mirror(jarL)],
  sling: [slingL, path([[0, 0], [.03, .3], [.1, .6], [.2, .85], [.24, 1]]), mirror(slingL)],
};
function shapePts(name, x, y, w, h, rot) {   // x, y = centre of the box
  const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
  return SHAPES[name].map(f => Array.from({ length: M + 1 }, (_, i) => { const [a, b] = f(i / M), X = a * w, Y = (b - .5) * h; return [x + X * c - Y * s, y + X * s + Y * c]; }));
}
const lerpPts = (A, B, k) => A.map((l, i) => l.map((p, j) => [lerp(p[0], B[i][j][0], k), lerp(p[1], B[i][j][1], k)]));
const faces = ([L, R, Q]) => [L.concat(R.slice().reverse()), R.concat(Q.slice().reverse())];

// quarters of a pyramid face: point on row edge v (0 top … 1 bottom), u 0…1 across; face 0 = lit, 1 = shaded
const onFace = (P, face, u, v) => { const a = face ? RX : -.5, b = face ? .5 : RX, ya = face ? RY : 1, yb = face ? 1 : RY;
  return [P.x + P.w * v * lerp(a, b, u), P.top + P.h * v * lerp(ya, yb, u)]; };
const quad = (P, f, u0, u1, v0, v1) => [onFace(P, f, u0, v0), onFace(P, f, u1, v0), onFace(P, f, u1, v1), onFace(P, f, u0, v1)];
const mc = ([a, b]) => a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
// thin joints of the masonry for rows r0…r1 out of n
function joints(P, n, r0, r1, per) { let d = '';
  for (const f of [0, 1]) for (let r = r0; r < r1; r++) { const v0 = r / n, v1 = (r + 1) / n;
    if (r) d += 'M' + mc([onFace(P, f, 0, v0), onFace(P, f, 1, v0)]);
    const k = Math.max(1, Math.round((r + 1) * per * (f ? .37 : .63))), o = r % 2 ? .5 : 0;
    for (let i = 1; i < k + (o ? 1 : 0); i++) { const u = (i - o) / k; d += 'M' + mc([onFace(P, f, u, v0), onFace(P, f, u, v1)]); } }
  return d; }
