// The rocket between pages. It crosses the screen and leaves space behind it; on the next page it crosses again and wipes space away.
function flight(word) {
  const cv = Object.assign(el('canvas'), { id: 'warp' }), g = cv.getContext('2d'), D = Math.min(2, devicePixelRatio || 1), W = cv.width = innerWidth * D, H = cv.height = innerHeight * D;
  const P = window.OMER.themes[THEME], { img, ready } = loadSprites(['player'], 'game/assets/'), name = canvas(1, 1), wide = (word.length * 8 + 3), p = Math.max(3, Math.min(9, Math.floor(innerWidth * .8 / wide))) * D;
  let look = paintSprites(img, P); drawWord(name, word, p); ready.then(() => { look = paintSprites(img, P); });
  const cell = 11 * D, band = 16;
  cv.draw = (k, leaving) => { // k 0..1: how far the rocket has flown
    const now = Date.now() % 1e7, x = (k * 1.35 - .15) * W; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; g.fillStyle = P.bg; g.fillRect(0, 0, W, H);
    drawSky(g, look.stars, W, H, D, -now * 2.6 * D, 0);
    for (let i = 0; i < 46; i++) { const len = (60 + hash(i, 4) * 220) * D, v = (1.5 + hash(i, 5) * 2.2) * D, sx = W - ((now * v + hash(i, 6) * W * 3) % (W + len * 2)), y = Math.floor(hash(i, 7) * H / (3 * D)) * 3 * D; g.fillStyle = i % 4 ? P.dim : i % 8 ? look.hot : '#fff'; g.globalAlpha = .25 + hash(i, 8) * .5; g.fillRect(sx, y, len, (i % 5 ? 2 : 3) * D); }
    g.globalAlpha = 1; g.drawImage(name, (W - name.width) / 2 | 0, (H - name.height) / 2 | 0);
    if (leaving !== null) { // everything on one side of the rocket is still, or again, the page. The edge is loose pixels
      const c0 = Math.floor(x / cell), n = Math.ceil(W / cell), m = Math.ceil(H / cell);
      leaving ? g.clearRect(x, 0, W, H) : g.clearRect(0, 0, Math.max(0, c0 - band) * cell, H);
      for (let i = Math.max(0, c0 - band); i <= Math.min(n, c0); i++) for (let j = 0; j < m; j++) { const near = (c0 - i) / band; if (leaving ? hash(i, j) > near : hash(i, j) < near) g.clearRect(i * cell, j * cell, cell, cell); }
      if (!leaving) g.clearRect(0, 0, Math.max(0, c0 - band) * cell, H);
      const y = H / 2 + Math.sin(k * 5) * H * .05, s = 170 * D;
      for (let i = 0; i < 44; i++) { const a = hash(i, now / 40 | 0), d = a * 260 * D, q = (13 - a * 9) * D; g.fillStyle = a < .25 ? '#fff' : i % 2 ? look.hot : P.pop; g.fillRect(x - s * .3 - d, y + (hash(i, now / 40 + 9 | 0) - .5) * (34 + a * 60) * D - q / 2, q, q); }
      if (img.player.naturalWidth) { g.save(); g.translate(x, y); g.rotate(Math.PI / 2); g.drawImage(look.art.player, (now / 80 | 0) % 3 * 50 + 2, 2, 46, 46, -s / 2, -s / 2, s, s); g.restore(); }
    }
  };
  document.body.append(cv); cv.ready = ready; return cv;
}
function fly(cv, ms, leaving, done) { let t0; const tick = t => { t0 ??= t; const k = Math.min(1, (t - t0) / ms); cv.draw(k, leaving); k < 1 ? requestAnimationFrame(tick) : done(); }; requestAnimationFrame(tick); }
function warpTo(url, word) {
  if (REDUCED) { location.href = url; return; } if (document.getElementById('warp')) return;
  try { sessionStorage.warp = word; } catch {}
  const cv = flight(word), cruise = () => { cv.draw(1, null); requestAnimationFrame(cruise); };
  Promise.race([cv.ready, new Promise(r => setTimeout(r, 300))]).then(() => fly(cv, 850, true, () => { cruise(); setTimeout(() => { location.href = url; }, 380); }));
}
if (ARRIVING && !REDUCED) { const cv = flight(ARRIVING); cv.draw(0, null); root.classList.remove('arriving'); Promise.race([cv.ready, new Promise(r => setTimeout(r, 500))]).then(() => fly(cv, 300, null, () => fly(cv, 850, false, () => cv.remove()))); }
else root.classList.remove('arriving');
addEventListener('pageshow', e => { if (e.persisted) location.reload(); }); // coming back with the back button
