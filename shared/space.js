// The look of the game, shared by the game, the landing page and the rocket that flies between pages:
// sprites from my 2022 Unity project, repainted in the current theme, over a sky of pixel stars.
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function tone(im, dark, light, lift = 1) { // two-colour version of a sprite: shadows go dark, highlights go light
  const c = canvas(im?.naturalWidth || 1, im?.naturalHeight || 1), q = c.getContext('2d'); if (!im?.naturalWidth) return c;
  const paint = (op, col) => { q.globalCompositeOperation = op; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); };
  q.drawImage(im, 0, 0); paint('color', '#808080'); if (lift > 1) { q.globalCompositeOperation = 'color-dodge'; q.fillStyle = `rgb(${[0, 0, 0].fill(255 * (1 - 1 / lift) | 0)})`; q.fillRect(0, 0, c.width, c.height); } paint('multiply', light); paint('screen', dark); q.globalCompositeOperation = 'destination-in'; q.drawImage(im, 0, 0); return c;
}
const dimTo = (c, l, bg) => { for (let k = 0; k < 1; k += .04) { const m = mix(c, bg, k); if (lum(m) <= l) return m; } return bg; };
function loadSprites(names, base) { const img = {}; return { img, ready: Promise.all(names.map(n => new Promise(r => { const i = img[n] = new Image(); i.onload = i.onerror = r; i.src = base + n + '.png'; }))) }; }
function paintSprites(IMG, P) { // only paints the sprites that were loaded
  const hot = hotOf(P), HOT = hot, ROCK = dimTo(P.b, .055, P.bg); // the award colour, bright enough to read on black; the asteroid colour, dark enough to stay behind
  const foe = mix(P.pop, '#ffffff', .25), rock = [0, 1, 2].map(i => mix(ROCK, P.bg, i * .18));
  const art = { player: tone(IMG.player, mix(P.c, HOT, .25), '#ffffff'), hurt: tone(IMG.player, HOT, HOT), 'player-explosion': tone(IMG['player-explosion'], HOT, '#ffffff'), 'enemy-explosion': tone(IMG['enemy-explosion'], P.pop, P.text) };
  for (const e of ['chaser', 'diagonal', 'straight']) { art[e] = tone(IMG[e], mix(P.bg, ROCK, .7), foe, 2.4); art[e + '!'] = tone(IMG[e], '#ffffff', '#ffffff'); }
  for (let v = 1; v <= 4; v++) rock.forEach((c, i) => { art[`rock${v}${i}`] = tone(IMG['asteroid-' + v], mix(P.bg, ROCK, .16), mix(c, P.text, .14)); });
  for (const d in IMG) if (/Planet|Station/.test(d)) art[d] = /Station/.test(d) ? tone(IMG[d], P.c, mix(P.a, P.text, .5)) : tone(IMG[d], P.bg, mix(P.b, P.bg, .3));
  const stars = [0, 1, 2].map(k => { const c = canvas(160, 160), q = c.getContext('2d'); // two layers of stars over a dithered cloud
    if (!k) { q.fillStyle = mix(P.bg, P.c, .5); for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) { const w = Math.sin(x * (Math.PI * 2) / 160 + Math.sin(y * (Math.PI * 2) / 80)) + Math.cos(y * (Math.PI * 2) / 160 + Math.sin(x * (Math.PI * 2) / 80) * 1.3); if (w - .55 > hash(x, y) * 1.3) q.fillRect(x, y, 1, 1); } }
    else for (let i = 0; i < (k === 1 ? 110 : 34); i++) { q.fillStyle = k === 1 ? mix(P.bg, P.dim, .75) : i % 5 ? P.text : '#ffffff'; const s = k === 2 && i % 7 === 0 ? 2 : 1; q.fillRect(hash(i, k * 9) * 158 | 0, hash(k * 5, i) * 158 | 0, s, s); }
    return c; });
  return { art, hot, rock: ROCK, stars };
}
function drawSky(g, stars, W, H, DPR, dx, dy) { // three layers that move at different speeds
  stars.forEach((c, k) => { const z = Math.max(2, Math.round((k ? 2 : 5) * DPR)), w = 160 * z, f = [.12, .25, .5][k], ox = Math.floor(((dx * f) % w + w) % w) - w, oy = Math.floor(((dy * f) % w + w) % w) - w; for (let x = ox; x < W; x += w) for (let y = oy; y < H; y += w) g.drawImage(c, x, y, w, w); });
}
