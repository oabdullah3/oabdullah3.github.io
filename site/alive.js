// What keeps the website moving: logos glitter, and pixels make room for the cursor.
// With reduced motion on, everything is simply drawn and stays still.
const Alive = (() => {
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mouse = { x: -999, y: -999 }, playing = () => root.classList.contains('playing');
const logos = new Set(), signs = new Set();
const seen = new IntersectionObserver(es => es.forEach(e => { const o = e.target.alive; if (!o) return; o.see = e.isIntersecting; if (o.see && !o.first) { o.first = performance.now(); } }), { threshold: .15 });
const watch = (e, o) => { e.alive = o; o.cv = e; seen.observe(e); return o; };

/* ---------- logos: a slow glitter, and room for the cursor ---------- */
const HALF = { 16: 13, 17: 13, 18: 13, 19: 12, 20: 12, 21: 11, 22: 10, 23: 9, 24: 8 };
function crest(i, x, y, t) { // Beaconhouse: the sea rolls and the lighthouse turns. 0 navy, 2 yellow, 3 white, 5 dimmed yellow
  if (HALF[y] && (i === 0 || i === 3) && Math.abs(x - 19.5) < HALF[y] - 2) { const c = Math.round(Math.cos((x - 19.5) * Math.PI / 5 + (t / 260 | 0) * .45)); return [17, 20, 23].some(b => b + c === y) ? 3 : 0; }
  if (i === 3 && (y === 7 || y === 8)) return t % 2600 < 420 ? 2 : 3;
  if (i === 2 && y > 9) return (Math.sin(t / 827) > 0) === (x < 20) ? 2 : 5;
  return i;
}
function logo(cv, grid, { reveal = false, wait = 0, S = 6, gap = 1 } = {}) { // reveal: draws itself the first time it is on screen
  if (REDUCED || !grid) return; const pal = grid === LOGOS.bss ? [...grid.pal, '#8f8a2a'] : grid.pal;
  const L = watch(cv, { grid, S, gap, reveal, pal, tw: pal.map(c => lum(c) > .5 ? mix(c, '#000000', .22) : mix(c, '#ffffff', .22)), at: performance.now() + wait, k: 0, x: 0, y: 0, last: 0 });
  if (reveal) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); logos.add(L);
}
function drawLogo(L, t) {
  if (t < L.at) return; const { cv, grid, S, gap } = L, r = cv.getBoundingClientRect(), z = grid.w / r.width || 1, mx = (mouse.x - r.left) * z, my = (mouse.y - r.top) * z;
  const near = mx > -6 && my > -6 && mx < grid.w + 6 && my < grid.h + 6; L.k += ((near ? 1 : 0) - L.k) * .16;
  if (near) { const q = L.k < .1 ? 1 : .35; L.x += (mx - L.x) * q; L.y += (my - L.y) * q; }
  const shown = L.reveal ? (t - L.first) / 11 : 1e9; if (L.k < .02 && shown > grid.h + 12 && t - L.last < 110) return; L.last = t;
  const g = cv.getContext('2d'), W = cv.width - S, H = cv.height - S, sea = grid === LOGOS.bss; g.clearRect(0, 0, cv.width, cv.height);
  for (let y = 0; y < grid.h && y < shown; y++) for (let x = 0; x < grid.w; x++) {
    let i = grid.px[y][x]; if (i < 0) continue; if (sea) i = crest(i, x, y, t); let px = x * S, py = y * S; const col = Math.sin(t / 700 + hash(x, y) * 40) > .94 ? L.tw[i] : L.pal[i];
    if (L.k > .02) { const dx = x + .5 - L.x, dy = y + .5 - L.y, d = Math.hypot(dx, dy); if (d < 8) { const f = (1 - d / 8) ** 1.5 * 3.2 * S * L.k / (d || 1); px += dx * f; py += dy * f; } }
    g.fillStyle = col; g.fillRect(clamp(Math.round(px), 0, W), clamp(Math.round(py), 0, H), S - gap, S - gap);
  }
}

/* ---------- block letters: columns that drop in, and lift like piano keys under the cursor ---------- */
function lift(o, off, p, t) { // draws off on o.cv one column at a time; the two spare rows on top leave room to lift
  const cv = o.cv, r = cv.getBoundingClientRect(), z = cv.width / r.width || 1, n = Math.ceil(off.width / p), g = cv.getContext('2d'), mx = (mouse.x - r.left) * z / p, near = mouse.y > r.top - 14 && mouse.y < r.bottom + 8;
  o.up ||= []; let busy = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  for (let c = 0; c < n; c++) {
    const want = near ? 2 * Math.max(0, 1 - Math.abs(c + .5 - mx) / 7) ** .8 : 0;
    o.up[c] = (o.up[c] || 0) + (want - (o.up[c] || 0)) * .28; let y = 2 * p - o.up[c] * p; if (o.up[c] > .01 || want > .01) busy = true;
    if (o.drop) { const k = clamp((t - o.first - c * 5) / 380, 0, 1); if (k < 1) { busy = true; const s = 1.4, q = k - 1; y -= (1 - (q * q * ((s + 1) * q + s) + 1)) * cv.height; } }
    g.drawImage(off, c * p, 0, p, off.height, c * p, Math.round(y), p, off.height);
  }
  o.busy = busy;
}
function word(cv) { // headings, and the small name in the footer
  const p = +cv.dataset.size || 5, off = cv.off ||= document.createElement('canvas'); drawWord(off, cv.dataset.word, p); if (cv.width !== off.width) { cv.width = off.width; cv.height = off.height + 2 * p; }
  if (REDUCED) { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(off, 0, 2 * p); return; }
  if (!cv.alive) { signs.add(watch(cv, { off, p, drop: true })); } cv.alive.busy = true;
}
function banner(cv, t) { // my name on top. drawBanner shimmers on its own, so it paints a hidden copy
  const off = cv.off ||= Object.defineProperty(document.createElement('canvas'), 'clientWidth', { get: () => cv.clientWidth }); drawBanner(off, t);
  const d = devicePixelRatio || 1, W = cv.clientWidth, p = Math.round(Math.max(2, Math.floor(W / (innerWidth <= 900 ? 68 : 109) * d))), h = off.height + 2 * p;
  if (cv.width !== off.width || cv.height !== h) { cv.width = off.width; cv.height = h; cv.style.height = h / d + 'px'; cv.style.marginTop = -2 * p / d + 'px'; }
  const o = cv.alive || (REDUCED ? {} : watch(cv, {})); o.off = off; o.p = p; o.busy = true; if (REDUCED) { cv.getContext('2d').drawImage(off, 0, 2 * p); return; } signs.add(o);
}

/* ---------- small things: cards, passes, the diamonds ---------- */
const swing = (e, delay, a = 2.4) => { if (!e.classList.contains('over')) e.animate([0, a, -a * .7, a * .42, -a * .2, 0].map(v => ({ transform: `rotate(${v}deg)`, easing: 'ease-in-out' })), { duration: 2400, delay }); };
const first = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { first.unobserve(e.target); e.target.hello(); } }), { threshold: .3 });
const hello = (list, go) => { if (!REDUCED) list.forEach((e, i) => { e.hello = () => go(e, i); first.observe(e); }); }; // once, when it is first on screen
const enter = list => hello(list, (e, i) => e.animate([{ translate: '0 0' }, { translate: '0 -16px', offset: .4 }, { translate: '0 0', offset: .75 }, { translate: '0 -4px', offset: .88 }, { translate: '0 0' }], { duration: 620, delay: 250 + i * 90, easing: 'ease-out' }));
let turn = 0; const gems = () => { if (REDUCED) return; turn += 180; document.querySelectorAll('.gem').forEach((e, i) => { e.style.rotate = (i ? turn : -turn) + 'deg'; }); };

/* ---------- a click throws a few pixels, like a hit in the game ---------- */
function pop(x, y) {
  const cols = ['--a', '--pop', '--b', '--text'];
  for (let i = 0; i < 12; i++) { const e = el('i', 'bit'), a = i / 12 * 6.283 + Math.random() * .5, d = 26 + Math.random() * 38, s = 4 + (i % 3) * 2; e.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;background:var(${cols[i % 4]})`; document.body.append(e);
    e.animate([{ transform: 'none' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 14}px) scale(.2)` }], { duration: 380 + Math.random() * 220, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => e.remove(); }
}

/* ---------- my ship from the game, flying down the side as you scroll ---------- */
function pilot() {
  const cv = el('canvas', 'pilot'), S = 34, D = Math.min(2, devicePixelRatio || 1), g = cv.getContext('2d'), { img, ready } = loadSprites(['player'], 'game/assets/'); cv.width = S * D; cv.height = S * 2 * D; cv.setAttribute('aria-hidden', 'true');
  let art = null, y = null, v = 0, a = Math.PI, want = Math.PI, last = 0; const paint = () => { const P = window.OMER.themes[THEME]; art = tone(img.player, mix(P.c, hotOf(P), .25), '#ffffff'); };
  ready.then(() => { paint(); document.body.append(cv); }); addEventListener('themed', paint);
  return t => {
    if (!art || innerWidth < 1000 || playing()) return; const max = document.documentElement.scrollHeight - innerHeight, goal = 96 + clamp(scrollY / (max || 1), 0, 1) * (innerHeight - 160); y ??= goal;
    const was = y; y += (goal - y) * .12; v += (y - was - v) * .3; if (Math.abs(v) > .25) want = v > 0 ? Math.PI : 0; a += (want - a) * .16; const go = Math.min(1, Math.abs(v) / 5); if (go < .03 && t - last < 90) return; last = t;
    cv.style.transform = `translateY(${y - S + (go < .03 ? Math.round(Math.sin(t / 420) * 2) : 0)}px)`; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, S, S * 2); g.imageSmoothingEnabled = false; g.translate(S / 2, S); g.rotate(a);
    for (let i = 0; i < 3 + go * 7; i++) { const k = hash(i, t / 40 | 0), q = 4 - k * 2; g.fillStyle = k < .3 ? '#fff' : css(i % 2 ? '--hot' : '--text'); g.fillRect((hash(i, (t / 40 | 0) + 7) - .5) * 7 - q / 2, 9 + k * (4 + go * 13), q, q); }
    g.drawImage(art, (go > .03 ? t / 80 | 0 : 0) % 3 * 50 + 2, 2, 46, 46, -S / 2 + 1, -S / 2 + 1, S - 2, S - 2);
  };
}

function start() {
  if (REDUCED) return; const fly = pilot(); let shimmer = 0; const top = document.querySelector('#banner');
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; for (const o of signs) if (o.see) o.busy = true; } }, { passive: true }); document.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  addEventListener('click', e => { if (e.detail && e.target.closest('#site a,#site button,#end a,#end button,.inner')) pop(e.clientX, e.clientY); }, true);
  hello([...document.querySelectorAll('.pass')], (e, i) => swing(e, 200 + i * 160, 4)); enter([...document.querySelectorAll('.poster')]);
  const tick = t => {
    requestAnimationFrame(tick); if (playing()) return;
    if (top.alive?.see && t - shimmer > 90) { shimmer = t; banner(top, t); }
    for (const L of logos) if (!L.cv.isConnected) { if (t > L.at + 3000) { seen.unobserve(L.cv); logos.delete(L); } } else if (L.see) drawLogo(L, t);
    for (const o of signs) if (o.see && o.busy) lift(o, o.off, o.p, t); fly(t);
  }; requestAnimationFrame(tick);
}
return { logo, word, banner, enter, gems, start };
})();
