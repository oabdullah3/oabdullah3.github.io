// Spacecrew, Level 2, inside the terminal. From my 2022 Unity project: github.com/oabdullah3/unity-2d-shooter
// The map, enemies, collision shapes and fire rates come from the Unity scene (level2.js). New here: the ship has
// weight, everything wears the terminal's theme, and each coin is a real award that flies into the tray.
// Units are Unity units with y pointing up. Angles are radians, anticlockwise, 0 = up.
(() => {
const L = window.LEVEL, O = window.OMER, AWARDS = O.awards.filter(a => !a.notInGame), $ = s => document.querySelector(s);
const cv = $('#c'), g = cv.getContext('2d'), TOUCH = matchMedia('(pointer: coarse)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), PPU = 32, HULL = 3, TAU = Math.PI * 2;
const WEB = location.search.includes('web'); // on the website it sits in the page, in the terminal it is a command
const tell = m => parent.postMessage({ spacecrew: 1, ...m }, '*');

/* ---------- sound ---------- */
const VOL = { PlayerFire: .16, EnemyFire: .14, EnemyHit: .35, PlayerHit: .5, EnemyExplode: .45, PlayerExplode: .6, GameOver: .5, GameWin: .5, PauseMenu: .35 };
let sound = true; const pool = {}, song = Object.assign(new Audio('assets/audio/SongA.mp3'), { loop: true, volume: .22, preload: 'none' });
function sfx(n) { if (!sound) return; const p = pool[n] ??= { i: 0, a: Array.from({ length: 5 }, () => Object.assign(new Audio(`assets/audio/${n}.mp3`), { volume: VOL[n] })) }; const a = p.a[p.i++ % 5]; a.currentTime = 0; a.play().catch(() => {}); }
const music = on => on && sound ? song.play().catch(() => {}) : song.pause();

/* ---------- sprites, repainted in the terminal's colours ---------- */
const names = ['player', 'player-explosion', 'enemy-explosion', 'chaser', 'diagonal', 'straight', 'asteroid-1', 'asteroid-2', 'asteroid-3', 'asteroid-4', 'BigRedPlanet', 'Medium_RingedRedPlanet', 'Small_GreenPlanet', 'Small_SpaceStation', 'AlienSpaceStation', 'Big_BlueFrozenPlanet', 'Small_RingedYellowPlanet', 'SolarSpaceStation'];
const { img: IMG, ready } = loadSprites(names, 'assets/');
let P = O.themes.sunset, ART2 = {}, stars, medals = {};
let HOT, ROCK;
function theme(n) {
  P = O.themes[n] || O.themes.sunset; ({ art: ART2, hot: HOT, rock: ROCK, stars } = paintSprites(IMG, P)); applyVars(O.themes[n] ? n : 'sunset');
  medals = Object.fromEntries(AWARDS.map(a => [a.id, medal(a)])); medals.back = medal(null);
  title(); document.querySelectorAll('canvas[data-art]').forEach(icon);
}
const icon = c => drawGrid(c, iconGrid(c.dataset.art), false, 3, 0);
function medal(a) { // a coin with the award's own symbol on it
  const c = canvas(25, 25), q = c.getContext('2d');
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) { const d = Math.hypot(x - 12, y - 12); if (d > 12.4) continue; q.fillStyle = d > 11.3 ? mix(HOT, '#000000', .45) : d > 9.6 ? (x + y < 21 ? mix(HOT, '#ffffff', .55) : HOT) : a ? mix(P.bg, P.c, .8) : mix(HOT, P.c, .35); q.fillRect(x, y, 1, 1); }
  if (a) { const i = iconGrid(a.art), k = 15 / Math.max(i.w, i.h); q.imageSmoothingEnabled = false; const t = canvas(i.w, i.h), u = t.getContext('2d'); i.px.forEach((r, y) => r.forEach((v, x) => { if (v >= 0) { u.fillStyle = i.pal[v]; u.fillRect(x, y, 1, 1); } })); q.drawImage(t, 12.5 - i.w * k / 2 | 0, 12.5 - i.h * k / 2 | 0, i.w * k, i.h * k); }
  return c;
}
const title = () => drawWord($('#title'), 'SPACECREW');

/* ---------- collision: circle against the asteroid polygons drawn in Unity ---------- */
const rocks = L.rocks.map(r => { const c = Math.cos(r.a) * r.s, s = Math.sin(r.a) * r.s, Q = r.poly.map(([x, y]) => [r.x + x * c - y * s, r.y + x * s + y * c]); return { ...r, P: Q, k: r.c[0] > .8 ? 0 : r.c[0] > .55 ? 1 : 2, R: Math.max(...Q.map(p => Math.hypot(p[0] - r.x, p[1] - r.y))) }; });
function push(r, x, y, rad) { // nearest way out of rock r, or null
  if (Math.hypot(x - r.x, y - r.y) > r.R + rad) return null;
  let best = Infinity, bx = 0, by = 0, inside = false; const Q = r.P;
  for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) {
    const [ax, ay] = Q[j], [cx, cy] = Q[i]; if ((cy > y) !== (ay > y) && x < (ax - cx) * (y - cy) / (ay - cy) + cx) inside = !inside;
    const ex = cx - ax, ey = cy - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0, 1), qx = ax + ex * t, qy = ay + ey * t, d = Math.hypot(x - qx, y - qy); if (d < best) { best = d; bx = qx; by = qy; } }
  if (!inside && best >= rad) return null; const k = (inside ? -1 : 1) / (best || 1), nx = (x - bx) * k, ny = (y - by) * k, m = inside ? best + rad : rad - best; return [nx * m, ny * m];
}
const solid = (x, y, r) => rocks.some(o => push(o, x, y, r));
function slide(o, rad) { // out of the rock, and lose only the speed that points into it
  let hit = false; for (let n = 0; n < 3; n++) { let any = false; for (const r of rocks) { const p = push(r, o.x, o.y, rad); if (!p) continue; o.x += p[0]; o.y += p[1]; any = hit = true; if (o.vx !== undefined) { const m = Math.hypot(...p) || 1, nx = p[0] / m, ny = p[1] / m, v = Math.min(0, o.vx * nx + o.vy * ny); o.vx -= v * nx; o.vy -= v * ny; } } if (!any) break; } return hit;
}
const clear = (a, b) => { for (let i = 1; i < 14; i++) if (solid(a.x + (b.x - a.x) * i / 14, a.y + (b.y - a.y) * i / 14, .12)) return false; return true; };

/* ---------- each enemy carries one award, oldest nearest the start ---------- */
function route() { // distances through the maze from the player, on a one-unit grid
  const d = new Map(), k = (x, y) => x + ',' + y, q = [[Math.round(L.player.x), Math.round(L.player.y)]]; d.set(k(...q[0]), 0);
  for (const [x, y] of q) { if (q.length > 9000) break; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (d.has(k(X, Y)) || solid(X, Y, .8)) continue; d.set(k(X, Y), d.get(k(x, y)) + 1); q.push([X, Y]); } }
  return (x, y) => { let m = 1e9; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) m = Math.min(m, d.get(k(Math.round(x) + a, Math.round(y) + b)) ?? 1e9); return m; };
}
const far = route(), order = L.enemies.map((e, i) => [far(e.x, e.y), i]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
const station = L.decor.find(d => d.art === 'AlienSpaceStation');

/* ---------- state ---------- */
let mode = 'intro', T = 0, W, H, S, DPR, foundT = 0, shake = 0, endT = 0, ending = null; // mode: intro, play, pause, end
const got = new Set(), keys = {}, mouse = { x: 0, y: 0, down: false, used: false, t: 0, moved: 0 }, sticks = {}, cam = { x: 0, y: 0 };
const me = { x: L.player.x, y: L.player.y, vx: 0, vy: 0, a: -Math.PI / 2, hull: HULL, safe: 3, last: -9, boost: -9, dead: false };
let foes = order.map((i, n) => ({ ...structuredClone(L.enemies[i]), award: AWARDS[n], hit: 0, last: L.enemies[i].guns.map(() => -Math.random() * 3) }));
let shots = [], fx = [], loot = [{ x: station.x, y: station.y - 6.5, award: AWARDS[AWARDS.length - 1], t: 0 }], flying = [];
cam.x = me.x; cam.y = me.y;
function size() { DPR = Math.min(2, devicePixelRatio || 1); W = cv.width = Math.round(innerWidth * DPR); H = cv.height = Math.round(innerHeight * DPR); S = Math.max(8 * DPR, Math.min(H / (L.camera.size * 2), W / 11)); }
addEventListener('resize', size); size();

/* ---------- two ways to play ---------- */
// With a mouse you aim. Without one (a touchpad is hopeless for this) the ship locks on to the closest enemy it can hit, and you only fly and hold space.
// It switches by itself: arrow keys or space while the pointer rests means keyboard, a click or a real mouse movement means mouse.
let auto = false, lock = null; const byMouse = () => mouse.used && !TOUCH && !auto;
function style(dt) {
  mouse.moved = Math.max(0, mouse.moved - dt * 160); if (mouse.down || mouse.moved > 70) auto = false; else if ((keys.f || keys.arrow) && T - mouse.t > .6) auto = true;
  if (byMouse() || TOUCH && !keys.f) { lock = null; return; }
  const far = e => Math.hypot(e.x - me.x, e.y - me.y), can = e => e.hp > 0 && far(e) < 13 && onScreen(e, -.3) && clear(me, e), best = foes.filter(can).sort((p, q) => far(p) - far(q))[0] || null;
  if (!lock || !foes.includes(lock) || !can(lock) || best && far(best) < far(lock) - 2) lock = best; // stays on one enemy instead of flickering between two
}

/* ---------- the ship ---------- */
function assist(a) { // a thumb is not that precise: a shot that would only just miss goes to the enemy
  let best = null, off = .3; for (const e of foes) { const d = Math.atan2(me.x - e.x, e.y - me.y) - a, w = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); if (w < off && Math.hypot(e.x - me.x, e.y - me.y) < 14 && onScreen(e) && clear(me, e)) { off = w; best = e; } }
  return best ? Math.atan2(me.x - best.x, best.y - me.y) : a;
}
const spread = () => (Math.random() * 2 - 1) * L.player.spread * Math.PI / 180;
function fire(x, y, a, speed, mine) { a += spread(); shots.push({ x, y, a, vx: -Math.sin(a) * speed, vy: Math.cos(a) * speed, mine, t: mine ? 1.4 : 9 }); }
const dust = (x, y, n, col, v = 9, life = .3, s = 1) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, k = v * (.3 + Math.random() * .7); fx.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, t: 0, life: life * (.6 + Math.random() * .6), col, s }); } };
function player(dt) {
  let mx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), my = (keys.u ? 1 : 0) - (keys.d ? 1 : 0), m = Math.hypot(mx, my); if (m) { mx /= m; my /= m; }
  const a = sticks.move; if (a) { const d = Math.hypot(a.dx, a.dy), k = Math.min(1, d / 48) / (d || 1); mx = a.dx * k; my = -a.dy * k; }
  m = Math.hypot(mx, my); const top = L.player.speed * 1.08, k = 1 - Math.exp(-dt * (m > .1 ? 7.5 : 2.8)); // quick to answer, slow to stop
  me.vx += (mx * top - me.vx) * k; me.vy += (my * top - me.vy) * k;
  if (keys.b && m > .1 && T - me.boost > 1.2) { me.boost = T; me.vx = mx / m * 27; me.vy = my / m * 27; dust(me.x, me.y, 14, HOT, 7, .4, 1.4); }
  for (let i = 0; i < 2; i++) { me.x += me.vx * dt / 2; me.y += me.vy * dt / 2; slide(me, .62); }
  if (m > .1 && Math.random() < dt * 60) fx.push({ x: me.x - me.vx * .055 + (Math.random() - .5) * .3, y: me.y - me.vy * .055 + (Math.random() - .5) * .3, vx: -mx * 5 + (Math.random() - .5) * 2, vy: -my * 5 + (Math.random() - .5) * 2, t: 0, life: .28, col: T - me.boost < .3 ? '#ffffff' : Math.random() < .5 ? HOT : P.text, s: T - me.boost < .3 ? 1.7 : 1.1 });
  const at = [cam.x + (mouse.x * DPR - W / 2) / S, cam.y - (mouse.y * DPR - H / 2) / S], shoot = keys.f || mouse.down || !!sticks.fire; let want = null;
  if (byMouse()) want = Math.atan2(me.x - at[0], at[1] - me.y);
  else if (lock) want = Math.atan2(me.x - lock.x, lock.y - me.y); else if (m > .1) want = Math.atan2(-mx, my); // keyboard only: it aims for you
  if (sticks.fire) want = assist(want ?? me.a);
  if (want !== null) me.a += Math.atan2(Math.sin(want - me.a), Math.cos(want - me.a)) * (1 - Math.exp(-dt * 26));
  if (shoot && T - me.last > L.player.fireRate) { me.last = T; const A = want ?? me.a; fire(me.x - Math.sin(A) * .8, me.y + Math.cos(A) * .8, A, L.player.shotSpeed, true); me.vx += Math.sin(A) * .5; me.vy -= Math.cos(A) * .5; sfx('PlayerFire'); }
}
function camera(dt) { // leans towards the mouse or the locked enemy, and a little towards where you are going
  let dx = me.vx * .16, dy = me.vy * .16; if (byMouse()) { dx += (mouse.x * DPR - W / 2) / S * .5; dy -= (mouse.y * DPR - H / 2) / S * .5; } else if (lock) { dx += (lock.x - me.x) * .25; dy += (lock.y - me.y) * .25; }
  const m = Math.hypot(dx, dy), k = m > L.camera.max ? L.camera.max / m : 1, e = 1 - Math.exp(-dt * 6); cam.x += (me.x + dx * k - cam.x) * e; cam.y += (me.y + dy * k - cam.y) * e;
}
/* ---------- enemies, as they were in Unity ---------- */
const onScreen = (o, pad = 0) => Math.abs(o.x - cam.x) < W / S / 2 + pad && Math.abs(o.y - cam.y) < H / S / 2 + pad;
function enemy(e, dt) {
  e.hit -= dt; const dx = me.x - e.x, dy = me.y - e.y, d = Math.hypot(dx, dy) || 1, near = d < Math.min(e.range, 26);
  if (e.mode === 'follow' && near) { e.x += dx / d * e.speed * dt; e.y += dy / d * e.speed * dt; e.a = Math.atan2(dx, -dy); slide(e, .7); }
  else if (e.mode === 'scroll' && near) { if (!onScreen(e) && e.seen) e.dir[0] *= -1, e.seen = false; e.seen ||= onScreen(e); e.x += e.dir[0] * e.speed * dt; if (slide(e, .8)) e.dir[0] *= -1; }
  if (d < 18) e.guns.forEach((n, i) => { if (T - e.last[i] > n.rate) { e.last[i] = T; const c = Math.cos(e.a), s = Math.sin(e.a); fire(e.x + n.x * c - n.y * s, e.y + n.x * s + n.y * c, e.a + n.a, L.enemyShotSpeed, false); if (onScreen(e)) sfx('EnemyFire'); } });
  if (d < 1.25 && T > me.safe) { hurt(); e.hp = 0; }
}
function hurt() {
  if (T < me.safe || me.dead) return; me.hull--; me.safe = T + 2; shake = .45; hull();
  if (me.hull > 0) { sfx('PlayerHit'); dust(me.x, me.y, 18, HOT, 12, .4, 1.4); return; }
  me.dead = true; fx.push({ art: 'player-explosion', n: 7, x: me.x, y: me.y, a: me.a, t: 0, fps: 8, big: 2 }); dust(me.x, me.y, 60, HOT, 16, 1, 1.8); dust(me.x, me.y, 30, '#ffffff', 10, .8, 1.4); shake = .9; sfx('PlayerExplode'); music(false); finish('dead', 1.7);
}
function finish(how, secs) { if (ending) return; ending = how; endT = secs; if (how === 'dead') setTimeout(() => sfx('GameOver'), 500); }
function step(dt) {
  if (ending && (endT -= dt) <= 0) return leave(ending); if (ending === 'dead') dt *= .45;
  T += dt; shake = Math.max(0, shake - dt); if (foundT > 0 && (foundT -= dt) <= 0) $('#found').classList.remove('on');
  if (!me.dead) { style(dt); player(dt); camera(dt); for (const e of foes) enemy(e, dt); }
  for (const s of shots) {
    s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; if (solid(s.x, s.y, .1)) { s.t = 0; if (onScreen(s)) dust(s.x, s.y, 4, s.mine ? P.text : P.pop, 7, .2); continue; }
    if (s.mine) { for (const e of foes) if (e.hp > 0 && Math.hypot(e.x - s.x, e.y - s.y) < 1) { s.t = 0; e.hp--; e.hit = .1; dust(s.x, s.y, 6, '#ffffff'); if (e.hp > 0) sfx('EnemyHit'); break; } }
    else if (!me.dead && Math.hypot(me.x - s.x, me.y - s.y) < .72 && T > me.safe) { s.t = 0; hurt(); }
  }
  for (const e of foes) if (e.hp <= 0) { fx.push({ art: 'enemy-explosion', n: 5, x: e.x, y: e.y, a: e.a, t: 0, fps: 9, big: 1.4 }); dust(e.x, e.y, 26, P.pop, 13, .5, 1.4); loot.push({ x: e.x, y: e.y, award: e.award, t: 0 }); sfx('EnemyExplode'); shake = Math.max(shake, .22); }
  foes = foes.filter(e => e.hp > 0); shots = shots.filter(s => s.t > 0);
  for (const f of fx) { f.t += dt; if (!f.art) { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 1 - 2.5 * dt; f.vy *= 1 - 2.5 * dt; } } fx = fx.filter(f => f.t < (f.life ?? f.n / f.fps));
  for (const l of loot) { l.t += dt; if (me.dead) continue; const dx = me.x - l.x, dy = me.y - l.y, d = Math.hypot(dx, dy) || 1; if (d < 5.5 && l.t > .45) { const v = 5 + (5.5 - d) * 4.5; l.x += dx / d * Math.min(d, v * dt); l.y += dy / d * Math.min(d, v * dt); } if (d < 1.1 && l.t > .45) take(l); }
  loot = loot.filter(l => !l.taken); for (const f of flying) if ((f.t += dt * 1.7) >= 1) { const s = $('#tray').children[f.i]; s.classList.add('got', 'pop'); f.done = true; } flying = flying.filter(f => !f.done);
}
const src = a => [a.from, a.date].filter(Boolean).join(', ');
function say(art, h, p, secs) { $('#found').innerHTML = `<canvas data-art="${art}"></canvas><div><b>${h}</b><br>${p}</div>`; icon($('#found canvas')); $('#found').classList.add('on'); foundT = secs; }
function take(l) {
  l.taken = true; got.add(l.award.id); const i = AWARDS.indexOf(l.award); flying.push({ i, art: medals[l.award.id], x: X(l.x), y: Y(l.y), t: 0 }); dust(l.x, l.y, 30, HOT, 14, .5, 1.5); dust(l.x, l.y, 14, '#ffffff', 9, .4);
  if (me.hull < HULL) { me.hull++; hull(); } const all = got.size === AWARDS.length; say(l.award.art, l.award.title, all ? 'That’s all eleven.' : `${l.award.line}<br><span>${src(l.award)}</span>`, 5);
  if (all) { sfx('GameWin'); music(false); me.safe = 1e9; finish('won', 3); } else sfx('PauseMenu');
}

/* ---------- drawing ---------- */
const X = x => W / 2 + (x - cam.x) * S, Y = y => H / 2 - (y - cam.y) * S;
function put(im, sx, sy, sw, sh, x, y, a, s) { const w = sw / PPU * s * S, h = sh / PPU * s * S, px = X(x), py = Y(y), r = Math.hypot(w, h) / 2; if (!im?.width || px < -r || py < -r || px > W + r || py > H + r) return; g.save(); g.translate(px, py); g.rotate(-a); g.drawImage(im, sx, sy, sw, sh, -w / 2, -h / 2, w, h); g.restore(); }
const sky = () => drawSky(g, stars, W, H, DPR, -cam.x * S, cam.y * S);
function coin(l) {
  const x = X(l.x), y = Y(l.y + (REDUCED ? 0 : Math.sin(l.t * 3) * .12)), born = Math.min(1, l.t / .35), r = S * .95 * (.4 + .6 * born); if (!onScreen(l, 2)) return;
  const q = g.createRadialGradient(x, y, 0, x, y, r * 2.4), [cr, cg, cb] = rgb(HOT), glow = .38 + (REDUCED ? 0 : Math.sin(l.t * 4) * .12); q.addColorStop(0, `rgba(${cr},${cg},${cb},${glow})`); q.addColorStop(1, `rgba(${cr},${cg},${cb},0)`); g.fillStyle = q; g.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
  const t = l.t % 4, spin = REDUCED || t < 2.8 ? 1 : Math.cos((t - 2.8) / 1.2 * TAU), w = Math.max(.08, Math.abs(spin)) * r; g.drawImage(spin < 0 ? medals.back : medals[l.award.id], x - w, y - r, w * 2, r * 2); // faces you long enough to read, then flips
}
function minimap() { // the MinimapCamera from the Unity project
  const thin = innerWidth < 640, small = thin || TOUCH, w = Math.min(190 * DPR, W * .3), z = w / 116, h = z * 74, x0 = W - w - (thin ? 10 : 22) * DPR, y0 = small ? 74 * DPR : H - h - 18 * DPR, px = x => x0 + (x + 68) * z, py = y => y0 + h - (y + 20) * z;
  if (thin && foundT > 0) return; g.globalAlpha = .82; g.fillStyle = P.c; g.fillRect(x0 - 6 * DPR, y0 - 6 * DPR, w + 12 * DPR, h + 12 * DPR); g.globalAlpha = 1; g.fillStyle = mix(ROCK, P.text, .3); for (const r of rocks) { g.beginPath(); r.P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1]))); g.fill(); }
  const dot = (o, c, s) => { g.fillStyle = c; g.fillRect(px(o.x) - s * DPR / 2, py(o.y) - s * DPR / 2, s * DPR, s * DPR); }; for (const e of foes) dot(e, P.pop, 4); for (const l of loot) dot(l, HOT, 6); if (!me.dead) dot(me, '#fff', 6);
}
function guide() { // a small arrow at the edge towards the closest thing left to win
  const o = [...loot, ...foes].sort((p, q) => Math.hypot(p.x - me.x, p.y - me.y) - Math.hypot(q.x - me.x, q.y - me.y))[0]; if (!o || onScreen(o, -.5)) return;
  const dx = o.x - cam.x, dy = -(o.y - cam.y), k = Math.min((W / 2 - 34 * DPR) / Math.abs(dx || 1e-6), (H / 2 - 62 * DPR) / Math.abs(dy || 1e-6)), u = 3 * DPR; g.save(); g.translate(W / 2 + dx * k, H / 2 + dy * k); g.rotate(Math.atan2(dy, dx)); g.fillStyle = o.award && o.hp === undefined ? HOT : P.pop; for (let i = 0; i < 5; i++) g.fillRect((i - 2) * u, -(4 - i) * u, u, (9 - 2 * i) * u); g.restore();
}
function thumbs() { // a stick under the left thumb and a button under the right one. The whole right half counts as the button
  const s = sticks.move, x = (s ? s.x : Math.max(74, innerWidth * .18)) * DPR, y = (s ? s.y : innerHeight - 84) * DPR, far = s ? Math.max(1, Math.hypot(s.dx, s.dy) / 48) : 1, disc = (x, y, r) => { g.beginPath(); g.arc(x, y, r * DPR, 0, 7); };
  g.globalAlpha = s ? .85 : .5; g.strokeStyle = P.text; g.lineWidth = 3 * DPR; disc(x, y, 48); g.stroke(); g.fillStyle = P.pop; disc(x + (s ? s.dx / far : 0) * DPR, y + (s ? s.dy / far : 0) * DPR, 20); g.fill();
  const on = !!sticks.fire, bx = (innerWidth - Math.max(74, innerWidth * .18)) * DPR, by = (innerHeight - 84 + (on ? 4 : 0)) * DPR, u = 4 * DPR;
  g.globalAlpha = on ? 1 : .8; if (!on) { g.fillStyle = P.b; disc(bx, by + 6 * DPR, 42); g.fill(); } g.fillStyle = on ? '#fff' : HOT; disc(bx, by, 42); g.fill();
  g.fillStyle = on ? HOT : P.bg; for (const [i, up] of [[-3, 0], [0, -2], [3, 0]]) { g.fillRect(bx + (i - .5) * u, by + (up - 2.5) * u, u, u); g.fillRect(bx + (i - 1) * u, by + (up - 1.5) * u, u * 2, u * 5); } // three shots
  g.globalAlpha = 1;
}
function draw() {
  g.imageSmoothingEnabled = false; g.fillStyle = P.bg; g.fillRect(0, 0, W, H);
  const j = shake && !REDUCED ? shake * .8 : 0, jx = (Math.random() - .5) * j, jy = (Math.random() - .5) * j; cam.x += jx; cam.y += jy;
  sky(); for (const d of L.decor) { const im = ART2[d.art]; put(im, 0, 0, im.width, im.height, d.x, d.y, d.a, d.s); }
  for (const r of rocks) put(ART2[`rock${r.v}${r.k}`], 0, 0, 40, 40, r.x, r.y, r.a, r.s);
  const px = S / 12, f3 = Math.floor(T * 12) % 3, f4 = [0, 1, 2, 1][Math.floor(T * 4) % 4];
  for (const f of fx) if (!f.art) { const u = Math.max(DPR, px * 1.6 * f.s * (1 - f.t / f.life * .6)); g.fillStyle = f.col; g.fillRect(X(f.x) - u / 2, Y(f.y) - u / 2, u, u); }
  for (const l of loot) coin(l);
  for (const s of shots) { if (!onScreen(s, 1)) continue; g.save(); g.translate(X(s.x), Y(s.y)); g.rotate(-s.a); if (s.mine) { g.fillStyle = P.text; g.fillRect(-px * 1.6, -px * 5, px * 3.2, px * 11); g.fillStyle = '#fff'; g.fillRect(-px * .8, -px * 4, px * 1.6, px * 7); } else { const r = px * (3.4 + (f3 === 1 ? .6 : 0)); g.fillStyle = P.pop; g.fillRect(-r, -r, r * 2, r * 2); g.fillStyle = '#fff'; g.fillRect(-r * .5, -r * .5, r, r); } g.restore(); }
  for (const e of foes) put(ART2[e.hit > 0 ? e.art + '!' : e.art], f4 * 50 + 2, 2, 46, 46, e.x, e.y, e.a, 1);
  if (!me.dead && mode !== 'intro') { const blink = T < me.safe && T > 3 && Math.floor(T * 12) % 2; put(blink ? ART2.hurt : ART2.player, f3 * 50 + 2, 2, 46, 46, me.x, me.y, me.a, 1); }
  for (const f of fx) if (f.art) put(ART2[f.art], Math.min(f.n - 1, Math.floor(f.t * f.fps)) * 50, 0, 50, 50, f.x, f.y, f.a, f.big);
  cam.x -= jx; cam.y -= jy; if (mode === 'intro') return; minimap(); if (!me.dead && !ending) guide();
  for (const f of flying) { const s = $('#tray').children[f.i].getBoundingClientRect(), e = f.t * f.t * (3 - 2 * f.t), x = f.x + ((s.left + s.width / 2) * DPR - f.x) * e, y = f.y + ((s.top + s.height / 2) * DPR - f.y) * e - Math.sin(f.t * Math.PI) * 40 * DPR, r = S * .95 + (s.width / 2 * DPR - S * .95) * e; g.drawImage(f.art, x - r, y - r, r * 2, r * 2); }
  if (lock && !me.dead && lock.hp > 0 && mode === 'play') { const x = X(lock.x), y = Y(lock.y), u = 3 * DPR, r = S * (1.15 + (REDUCED ? 0 : Math.sin(T * 7) * .06)); g.fillStyle = keys.f ? HOT : '#fff'; for (const a of [-1, 1]) for (const b of [-1, 1]) { g.fillRect(x + a * r - (a > 0 ? 4 * u : 0), y + b * r - (b > 0 ? u : 0), 4 * u, u); g.fillRect(x + a * r - (a > 0 ? u : 0), y + b * r - (b > 0 ? 4 * u : 0), u, 4 * u); } }
  if (byMouse() && mode === 'play') { const x = mouse.x * DPR, y = mouse.y * DPR, u = 2 * DPR, busy = T - me.last < .1; g.fillStyle = busy ? HOT : '#fff'; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillRect(x + a * 5.5 * u - (a ? 2 * u : u / 2), y + b * 5.5 * u - (b ? 2 * u : u / 2), a ? 4 * u : u, b ? 4 * u : u); g.fillRect(x - u / 2, y - u / 2, u, u); }
  if (TOUCH && mode === 'play') thumbs();
}

/* ---------- start, pause, leave ---------- */
function hull() { $('#hull').innerHTML = Array.from({ length: HULL }, (_, i) => `<span class="${i < me.hull ? '' : 'out'}">\uf004</span>`).join(''); $('#hull').setAttribute('aria-label', `${me.hull} of ${HULL} hits left`); }
const HOW = TOUCH ? [['left thumb', 'fly and aim'], ['right thumb', 'hold to shoot']] : [['WASD', 'or arrows to move'], ['mouse', 'aim, hold to shoot'], ['shift', 'boost'], ['P', 'pause'], ['M', 'sound'], ['esc', 'exit']];
const howHTML = `<dl>${HOW.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${TOUCH ? '' : '<p class="pad"><b>On a touchpad?</b> Just hold <b>space</b>, the ship aims for you.</p>'}`;
function card(kind) {
  mode = kind; for (const k in keys) keys[k] = false; mouse.down = false; delete sticks.move; delete sticks.fire; cv.classList.remove('play'); music(false);
  $('#title').hidden = kind !== 'intro'; $('#text').innerHTML = kind === 'intro'
    ? `<p>I made this game in Unity in 2022. This is its second level, now flying ${WEB ? 'on my website' : 'inside my terminal'}.</p><p><b>Ten enemies each carry one of my awards.</b> Shoot them down and grab the coins. The eleventh is waiting at the alien station.</p><p>You can take three hits, and every coin repairs one. After that, ${WEB ? 'it’s game over' : 'the session ends'}.</p>${howHTML}`
    : `<p><b>Paused</b></p><p>${got.size} of ${AWARDS.length} awards collected.</p>${howHTML}`;
  $('#ok').textContent = kind === 'intro' ? 'play' : 'keep flying'; $('#quit').textContent = WEB && kind === 'intro' ? 'skip to the awards' : 'exit'; $('#card').hidden = false; if (!WEB || kind !== 'intro') $('#ok').focus({ preventScroll: true });
}
function play() { if (WEB && mode === 'intro') tell({ start: 1 }); mode = 'play'; $('#card').hidden = true; $('#hud').hidden = false; cv.classList.add('play'); window.focus(); cv.focus({ preventScroll: true }); music(true); }
function leave(how) { if (mode === 'end') return; mode = 'end'; music(false); $('#found').classList.remove('on'); tell({ end: how, ids: [...got] }); }
$('#ok').onclick = play; $('#quit').onclick = () => leave('quit');
$('#tray').innerHTML = AWARDS.map(a => `<li><canvas data-art="${a.art}"></canvas></li>`).join(''); hull();

/* ---------- input ---------- */
const MAP = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', Space: 'f', KeyJ: 'f', KeyX: 'f', ShiftLeft: 'b', ShiftRight: 'b' };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape') { e.preventDefault(); return leave(ending || 'quit'); }
  if (e.code === 'KeyM' && !e.repeat) { sound = !sound; return music(mode === 'play'); }
  if (mode !== 'play') { if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); play(); } return; }
  if (e.code === 'KeyP') return card('pause'); const k = MAP[e.code]; if (k) { e.preventDefault(); keys[k] = true; if (e.code.startsWith('Arrow')) keys.arrow = true; }
});
addEventListener('keyup', e => { const k = MAP[e.code]; if (k) keys[k] = false; if (e.code.startsWith('Arrow')) keys.arrow = false; }); addEventListener('blur', () => { if (mode === 'play' && !ending) card('pause'); });
cv.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('wheel', e => { if (mode === 'play') e.preventDefault(); }, { passive: false }); // no swipe back or pinch zoom in the middle of a fight
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { if (mouse.used) mouse.moved = Math.min(120, mouse.moved + Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y)); mouse.x = e.clientX; mouse.y = e.clientY; mouse.used = true; mouse.t = T; } else if (sticks.move?.id === e.pointerId) { sticks.move.dx = e.clientX - sticks.move.x; sticks.move.dy = e.clientY - sticks.move.y; } });
cv.addEventListener('pointerdown', e => { if (mode !== 'play') return; if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.used = mouse.down = true; } else { const k = e.clientX < innerWidth / 2 ? 'move' : 'fire'; if (!sticks[k]) sticks[k] = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; } cv.setPointerCapture(e.pointerId); });
const lift = e => { if (e.pointerType === 'mouse') mouse.down = false; for (const k of ['move', 'fire']) if (sticks[k]?.id === e.pointerId) delete sticks[k]; }; cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
addEventListener('message', e => { if (e.source === parent && e.data.quit) leave(ending || 'quit'); if (e.source === parent && e.data.theme) theme(e.data.theme); });
let seen = true; new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(cv); // scrolled out of view: stop drawing

let last = 0; const frame = t => { const dt = Math.min(.04, (t - last) / 1000 || 0); last = t; if (mode === 'play') step(dt); else if (mode === 'intro' && !REDUCED) cam.x = me.x + Math.sin(t / 4000) * 2; if (mode === 'end') return; if (seen) draw(); requestAnimationFrame(frame); };
ready.then(() => { theme(location.hash.slice(1)); card('intro'); requestAnimationFrame(frame); });
window.__game = { me, got, sticks, step, keys, mouse, cam, solid, draw, play, get foes() { return foes; }, get loot() { return loot; }, get mode() { return mode; }, get auto() { return auto; }, get lock() { return lock; }, get ending() { return ending; }, get S() { return S / DPR; } };
})();
