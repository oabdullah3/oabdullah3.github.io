// The first page. Your ship from the game waits under two doors: shoot the one you like, or just click it.
(() => {
const $ = s => document.querySelector(s), cv = $('#space'), g = cv.getContext('2d'), TOUCH = matchMedia('(pointer: coarse)').matches, TAU = Math.PI * 2;
const { img, ready } = loadSprites(['player', 'enemy-explosion', 'chaser', 'asteroid-1', 'asteroid-2', 'asteroid-3', 'asteroid-4', 'BigRedPlanet', 'Medium_RingedRedPlanet', 'AlienSpaceStation'], 'game/assets/');
const doors = [...document.querySelectorAll('.door')], mid = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; };
let look, W, H, D, T = 0, last = 0, aim = null, chosen = null, gone = false, shake = 0, foeBack = 2, foe = null;
const ship = { x: innerWidth / 2, y: 0, a: 0, vx: 0 }, eye = { x: 0, y: 0 }; let shots = [], bits = [], booms = [];
// x, y as shares of the window; size in pixels; parallax depth; turning speed
const ROCKS = [[.03, .2, 300, .5, .05, 1], [.1, .92, 380, .7, -.04, 2], [.96, .66, 420, .8, .035, 3], [.9, .06, 220, .4, -.06, 4], [.3, .02, 120, .3, .12, 2], [.7, 1.02, 200, .6, -.09, 1], [-.02, .58, 140, .3, .1, 4]].map(([x, y, s, z, w, v], i) => ({ x, y, s, z, w, v, k: i % 3 }));
const FAR = [['BigRedPlanet', .2, .3, 170, .12], ['Medium_RingedRedPlanet', .82, .3, 130, .16], ['AlienSpaceStation', .62, .1, 110, .22]];

function size() { D = Math.min(2, devicePixelRatio || 1); W = cv.width = innerWidth * D; H = cv.height = innerHeight * D; ship.y = innerHeight - (innerHeight < 560 ? 58 : 84); }
function paint() { look = paintSprites(img, window.OMER.themes[THEME]); drawWord($('#welcome'), 'WELCOME', 8); doors.forEach((d, i) => picture(d.querySelector('canvas'), i)); }

/* ---------- the doors: each version of the site, 72 by 42 pixels ---------- */
function picture(c, site) {
  const q = c.getContext('2d'), P = window.OMER.themes[THEME], S = 6, box = (x, y, w, h, col) => { q.fillStyle = col; q.fillRect(x * S, y * S, w * S, h * S); };
  const name = (x, y) => [[2, P.b], [1, P.a], [0, '#ffffff']].forEach(([o, col]) => ['###.#.#.###.##.', '#.#.###.##..#.#', '#.#.#.#.#...##.', '###.#.#.###.#.#'].forEach((r, j) => [...r].forEach((v, i) => v === '#' && box(x + i + o, y + j + o, 1, 1, col))));
  box(0, 0, 72, 42, P.bg); box(0, 0, 72, 5, P.c); [P.a, P.pop, P.text].forEach((col, i) => box(2 + i * 3, 2, 2, 1, col));
  if (site) {
    box(14, 1, 44, 3, P.bg); box(16, 2, 14, 1, P.dim); name(4, 8); box(58, 8, 10, 3, P.a); box(4, 17, 34, 1, P.text);
    box(19, 21, 1, 2, P.a); box(21, 21, 9, 2, P.c); box(31, 21, 9, 2, P.a); box(41, 21, 9, 2, P.c); box(51, 21, 1, 2, P.a);
    [P.b, P.a, P.pop, P.b].forEach((col, i) => { box(4 + i * 16, 26, 14, 12, P.c); box(8 + i * 16, 28, 6, 5, col); box(6 + i * 16, 35, 10, 1, P.text); }); box(70, 6, 1, 14, P.b);
  } else {
    name(4, 8); box(4, 17, 9, 3, P.a); box(14, 17, 6, 3, P.b); box(21, 17, 12, 3, P.c); box(52, 17, 8, 3, P.c); box(61, 17, 7, 3, P.b); box(4, 21, 1, 2, P.a); box(5, 22, 2, 1, P.a); box(8, 22, 8, 1, '#ffffff');
    [26, 29, 32, 35, 38].forEach((y, i) => { if (!i) box(3, y - 1, 44, 3, P.c); box(5, y, 1, 1, i ? P.bg : P.a); box(8, y, [12, 7, 11, 16, 9][i], 1, i ? P.text : '#ffffff'); box(27, y, [30, 22, 26, 18, 24][i], 1, i ? P.dim : P.text); });
  }
}

/* ---------- shooting ---------- */
const boom = (x, y, n, col, v = 260, life = .5, s = 5) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, k = v * (.25 + Math.random() * .75); bits.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, t: 0, life: life * (.6 + Math.random() * .7), col, s }); } };
function fire(to) { const dx = to.x - ship.x, dy = to.y - ship.y, m = Math.hypot(dx, dy) || 1; shots.push({ x: ship.x + dx / m * 40, y: ship.y + dy / m * 40, vx: dx / m * 1500, vy: dy / m * 1500, left: m - 40 }); }
function choose(d) {
  if (chosen) return; chosen = d; aim = d; mark(); if (REDUCED) { location.href = d.href; return; }
  [140, 230, 320].forEach(ms => setTimeout(() => fire(mid(d.querySelector('canvas'))), ms)); setTimeout(() => burst(d), 1100); // in case no shot lands
}
function burst(d) { // the door breaks into its own pixels, and the rocket takes off
  if (gone) return; gone = true; const c = d.querySelector('canvas'), { r } = mid(c), px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = r.width / 36;
  for (let y = 0; y < 21; y++) for (let x = 0; x < 36; x++) { const i = ((y * 12 + 5) * c.width + x * 12 + 5) * 4, dx = x - 18, dy = y - 10.5, k = 6 + Math.random() * 26; bits.push({ x: r.left + x * s, y: r.top + y * s, vx: dx * k, vy: dy * k * 1.4 - 60, t: 0, life: .7 + Math.random() * .7, col: `rgb(${px[i]},${px[i + 1]},${px[i + 2]})`, s: s * .95 }); }
  d.classList.add('hit'); shake = .35; booms.push({ x: r.left + r.width / 2, y: r.top + r.height / 2, t: 0, s: r.width * .9 }); setTimeout(() => warpTo(d.href, d.dataset.word), 480);
}
const mark = () => doors.forEach(d => d.classList.toggle('aim', d === aim));

/* ---------- every frame ---------- */
const put = (im, sx, sy, sw, sh, x, y, w, a, alpha = 1) => { if (!im?.width) return; g.save(); g.globalAlpha = alpha; g.translate(x * D, y * D); g.rotate(a); g.drawImage(im, sx, sy, sw, sh, -w * D / 2, -w * D * sh / sw / 2, w * D, w * D * sh / sw); g.restore(); };
function frame(t) {
  const dt = Math.min(.04, (t - last) / 1000 || 0), w = innerWidth, h = innerHeight; last = t; T += dt; shake = Math.max(0, shake - dt);
  const to = aim ? mid(aim.querySelector('canvas')) : mouse, k = 1 - Math.exp(-dt * 6);
  eye.x += ((mouse.x / w - .5) * 60 - eye.x) * k * .5; eye.y += ((mouse.y / h - .5) * 40 - eye.y) * k * .5;
  const goal = Math.max(w * .12, Math.min(w * .88, w / 2 + (to.x - w / 2) * .55)), was = ship.x; ship.x += (goal - ship.x) * k * .6; ship.vx = (ship.x - was) / (dt || 1);
  const want = Math.atan2(to.x - ship.x, ship.y - to.y); ship.a += Math.atan2(Math.sin(want - ship.a), Math.cos(want - ship.a)) * (1 - Math.exp(-dt * 14));
  if (!foe && (foeBack -= dt) < 0) foe = { x: -60, dir: 1, t: 0 }; if (foe) { foe.t += dt; foe.x += dt * 95; foe.y = h * .17 + Math.sin(foe.t * 1.3) * h * .07; if (foe.x > w + 70) { foe = null; foeBack = 5; } }
  for (const s of shots) { s.x += s.vx * dt; s.y += s.vy * dt; s.left -= 1500 * dt; if (foe && Math.hypot(foe.x - s.x, foe.y - s.y) < 40) { booms.push({ x: foe.x, y: foe.y, t: 0, s: 110 }); boom(foe.x, foe.y, 34, window.OMER.themes[THEME].pop, 340, .7, 6); foe = null; foeBack = 4; s.left = 0; shake = .15; } else if (s.left <= 0) { chosen && Math.hypot(s.x - mid(chosen.querySelector('canvas')).x, s.y - mid(chosen.querySelector('canvas')).y) < 90 ? burst(chosen) : boom(s.x, s.y, 7, look.hot, 170, .35); } }
  shots = shots.filter(s => s.left > 0); for (const b of bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter(b => b.t < b.life); for (const b of booms) b.t += dt; booms = booms.filter(b => b.t < .55);
  draw(w, h); if (!REDUCED) requestAnimationFrame(frame);
}
function draw(w, h) {
  const P = window.OMER.themes[THEME], A = look.art, jx = (Math.random() - .5) * shake * 40, jy = (Math.random() - .5) * shake * 40;
  g.setTransform(1, 0, 0, 1, jx * D, jy * D); g.imageSmoothingEnabled = false; g.fillStyle = P.bg; g.fillRect(-40, -40, W + 80, H + 80); drawSky(g, look.stars, W, H, D, -T * 26 * D - eye.x * D * 2, T * 7 * D - eye.y * D * 2);
  const small = Math.min(1, Math.max(.5, w / 1300));
  for (const [n, x, y, s, z] of FAR) put(A[n], 0, 0, A[n].width, A[n].height, x * w - eye.x * z, y * h - eye.y * z, s * small, 0, .8);
  for (const r of ROCKS) put(A[`rock${r.v}${r.k}`], 0, 0, 40, 40, r.x * w - eye.x * r.z + Math.sin(T * .2 + r.s) * 10, r.y * h - eye.y * r.z + Math.cos(T * .17 + r.s) * 10, r.s * small, r.s + T * r.w);
  if (foe) put(A.chaser, [0, 1, 2, 1][(T * 6 | 0) % 4] * 50 + 2, 2, 46, 46, foe.x, foe.y, 62, Math.PI / 2);
  for (const s of shots) { g.save(); g.translate(s.x * D, s.y * D); g.rotate(Math.atan2(s.vx, -s.vy)); g.fillStyle = P.text; g.fillRect(-4 * D, -14 * D, 8 * D, 28 * D); g.fillStyle = '#fff'; g.fillRect(-2 * D, -11 * D, 4 * D, 18 * D); g.restore(); }
  for (let i = 0; i < 14 && !REDUCED; i++) { const a = hash(i, T * 24 | 0), d = 26 + a * 34, q = (7 - a * 5) * D, s = (hash(i, T * 24 + 7 | 0) - .5) * 16; g.fillStyle = a < .3 ? '#fff' : i % 2 ? look.hot : P.text; g.fillRect((ship.x - Math.sin(ship.a) * d + Math.cos(ship.a) * s) * D - q / 2, (ship.y + Math.cos(ship.a) * d + Math.sin(ship.a) * s) * D - q / 2, q, q); }
  put(A.player, (T * 12 | 0) % 3 * 50 + 2, 2, 46, 46, ship.x, ship.y, 78, ship.a);
  for (const b of booms) put(A['enemy-explosion'], Math.min(4, b.t * 9 | 0) * 50, 0, 50, 50, b.x, b.y, b.s, 0);
  for (const b of bits) { const u = b.s * (1 - b.t / b.life * .7) * D; g.fillStyle = b.col; g.fillRect(b.x * D - u / 2, b.y * D - u / 2, u, u); }
  if (!TOUCH && mouse.used && !aim) { const x = mouse.x * D, y = mouse.y * D, u = 2 * D; g.fillStyle = '#fff'; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillRect(x + i * 5.5 * u - (i ? 2 * u : u / 2), y + j * 5.5 * u - (j ? 2 * u : u / 2), i ? 4 * u : u, j ? 4 * u : u); g.fillRect(x - u / 2, y - u / 2, u, u); }
}

/* ---------- input ---------- */
const mouse = { x: innerWidth / 2, y: innerHeight * .4, used: false };
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse.x = e.clientX; mouse.y = e.clientY; mouse.used = true; root.classList.add('sight'); });
addEventListener('pointerdown', e => { if (chosen || e.target.closest('a,button,.drop')) return; mouse.x = e.clientX; mouse.y = e.clientY; if (!REDUCED) fire(mouse); });
doors.forEach(d => { d.onpointerenter = d.onfocus = () => { if (!chosen) { aim = d; mark(); } }; d.onpointerleave = d.onblur = () => { if (!chosen && aim === d) { aim = document.activeElement?.closest('.door') || null; mark(); } }; d.onclick = e => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); choose(d); }; });
addEventListener('keydown', e => { const i = { ArrowLeft: 0, ArrowUp: 0, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (i !== undefined && !e.target.closest('.drop')) { e.preventDefault(); doors[i].focus(); } else if (e.key === ' ' && e.target.closest('.door')) { e.preventDefault(); choose(e.target.closest('.door')); } });
$('#hint').innerHTML = TOUCH ? 'tap the one you like' : 'shoot the one you like, or use <b>← →</b> and <b>enter</b>';
$('#top').append(themeDrop(paint));

size(); paint(); addEventListener('resize', () => { size(); if (REDUCED) draw(innerWidth, innerHeight); }); if (!REDUCED) requestAnimationFrame(frame); ready.then(() => { paint(); if (REDUCED) draw(innerWidth, innerHeight); });
window.__land = { choose, doors, ship, get foe() { return foe; } };
})();
