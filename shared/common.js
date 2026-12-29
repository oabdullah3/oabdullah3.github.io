// Pieces that the terminal, the website and the landing page all use.
const ic = c => String.fromCharCode(c);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const visit = url => () => window.open(url, '_blank', 'noopener');
const madeCell = ([a, t, d]) => `<div><canvas class="sym" data-art="${a}"></canvas><p class="white"><b class="white">${t}</b></p><p>${d}</p></div>`;
const linkKind = url => /instagram\.com/.test(url) ? [0xf16d, 'instagram'] : /github\.com/.test(url) ? [0xf09b, 'open on GitHub'] : [0xf0ac, 'website'];

// Tiles fade across the theme: main colour, highlight, second colour. Logos turn dark on bright tiles.
const TECH = { WordPress: 0xe70b, PHP: 0xe73d, AWS: 0xe7ad, MongoDB: 0xe7a4, LangGraph: 0xf1e0, Swift: 0xe755, Docker: 0xe7b0, Bootstrap: 0xe747, Wix: 0xee96, Unity: 0xe721, 'C#': 0xe7b2, TypeScript: 0xe8ca, 'Node.js': 0xe719, SQLite: 0xe7c4, npm: 0xe71e, Vitest: 0xe8d9, Python: 0xe73c, PyTorch: 0xe87b, Jupyter: 0xe80f, Kaggle: 0xe813, JavaScript: 0xe781, 'p5.js': 0xe85b, HTML5: 0xe736, Flutter: 0xe7dd, Dart: 0xe798, JSON: 0xe80b, Bash: 0xe760, PowerShell: 0xe86c, 'Oh My Posh': 0xea85 };
function paintStack(ul) {
  const rgb = h => [1, 3, 5].map(i => parseInt(css(h).slice(i, i + 2), 16)), stops = ['--a', '--pop', '--b'].map(rgb), tiles = ul.querySelectorAll('i');
  tiles.forEach((e, k) => {
    const p = k / Math.max(tiles.length - 1, 1) * 2, i = Math.min(p | 0, 1), c = stops[i].map((v, n) => v + (stops[i + 1][n] - v) * (p - i));
    const [r, g, b] = c.map(v => (v / 255) ** 2.2); e.style.background = `rgb(${c.map(Math.round)})`; e.style.color = .21 * r + .72 * g + .07 * b < .3 ? '#fff' : css('--bg');
  });
}

const sw = (t, keys = ['a', 'b', 'c']) => keys.map(k => `<span class="swatch" style="background:${t[k]}"></span>`).join('');

const faceGrid = () => ({ ...LOGOS.face, pal: [css('--b'), ...LOGOS.face.pal.slice(1)] }); // the wall behind me follows the theme
const paintLabel = t => sw(t, ['a', 'b']) + '<span class="lbl"> change theme</span>';

const cells = it => `<span class="ic">${it.art ? `<canvas data-art="${it.art}"></canvas>` : it.icon ? ic(it.icon) : ''}</span><span class="n">${it.n}</span><span class="d">${it.d || ''}</span>${it.m ? `<span class="m">${it.m}</span>` : ''}`;
const drawIcons = ul => ul.querySelectorAll('canvas').forEach(c => drawGrid(c, iconGrid(c.dataset.art), false, 2, 0));
const awardRows = f => window.OMER.awards.filter(f).reverse().map(a => ({ art: a.art, n: a.title, d: a.line, m: [a.from, a.date].filter(Boolean).join(', '), keep: true, go: a.url && visit(a.url) }));
const shelf = rows => { const ul = el('ul', 'shelf', rows.map(r => `<li><span class="cur"></span>${cells(r)}</li>`).join('')); drawIcons(ul); return ul; };


/* ---------- detail cards: picture, title, role, date and tools, then four symbols ---------- */
function buildCard(it) {
  const card = el('div', 'card' + (it.logo ? '' : ' small')), cv = el('canvas'), body = el('div');
  if (it.logo) { cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', it.logoAlt || `${it.name} logo in pixels`); card.append(cv); drawGrid(cv, LOGOS[it.logo], true); }
  else card.style.gridTemplateColumns = '1fr';
  body.append(el('h2', '', esc(it.title || it.name)));
  const when = [it.dates || it.year, it.at && 'at ' + it.at].filter(Boolean).join(', '); body.append(el('p', '', it.role)); if (it.win) body.append(el('p', 'win', it.win)); if (when) body.append(el('p', 'dim', when));
  if (it.stack) { // logo tiles like the ones on my GitHub profile, on the same line as the date
    const st = el('ul', 'stack', it.stack.map(n => `<li><i aria-hidden="true"${TECH[n] ? '' : ' class="txt"'}${n === 'Kaggle' ? ' class="tight"' : ''}>${TECH[n] ? String.fromCodePoint(TECH[n]) : ({ Solana: 'SOL', Vuforia: 'V' }[n] || n.replace('.js', ''))}</i><span>${n}</span></li>`).join(''));
    st.setAttribute('aria-label', 'Built with'); const w = el('div', 'when'); w.append(body.lastChild, st); body.append(w); paintStack(st);
  }
  if (it.line) body.append(el('p', 'white', it.line));
  if (it.scores) {
    const sc = el('div', 'scores n' + it.scores.length, it.scores.map(([n, k, art]) => `<div>${art ? `<canvas class="sym" data-art="${art}"></canvas>` : ''}<canvas data-score="${n}" role="img" aria-label="${n}"></canvas><p>${k}</p></div>`).join(''));
    body.append(sc); sc.querySelectorAll('[data-score]').forEach(c => drawScore(c));
    sc.querySelectorAll('.sym').forEach(c => drawGrid(c, iconGrid(c.dataset.art), true, 8));
  }
  if (it.made) {
    const md = el('div', 'made', it.made.map(madeCell).join(''));
    body.append(md); md.querySelectorAll('.sym').forEach(c => drawGrid(c, iconGrid(c.dataset.art), true, 8));
  }
  if (it.feature) { const [k, t, d] = it.feature; body.append(el('div', 'feature', `<p>${k}</p><h3>${t}</h3><p>${d}</p>`)); }
  card.append(body); return card;
}
function aboutCard(where) {
  const O = window.OMER, A = O.about, card = el('div', 'card me'), cv = el('canvas', 'face'), b = el('div');
  drawGrid(cv, faceGrid(), true, 8, 0); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Omer, in pixels');
  const md = el('div', 'made', A.made.map(madeCell).join(''));
  b.append(el('h2', '', A.title), el('p', '', O.where), el('p', 'white', A.line), md); md.querySelectorAll('.sym').forEach(c => drawGrid(c, iconGrid(c.dataset.art), true, 8));
  card.append(cv, b); if (!where) b.querySelector('h2+p').remove(); return card;
}

/* ---------- themes ---------- */
function applyTheme(n) { // repaints everything on the page that was drawn in theme colours
  THEME = n; applyVars(n); document.querySelectorAll('[data-score]').forEach(c => drawScore(c)); document.querySelectorAll('.stack').forEach(paintStack);
  document.querySelectorAll('.face').forEach(c => drawGrid(c, faceGrid(), false, 8, 0));
  document.querySelectorAll('canvas[data-art]').forEach(c => { const i = iconGrid(c.dataset.art); drawGrid(c, i, false, c.width / i.w, c.classList.contains('sym') ? 1 : 0); });
}
function themeDrop(changed) { // the change theme button with its list, for pages without a command prompt
  const T = window.OMER.themes, d = el('div', 'drop', `<button type="button" class="px" aria-expanded="false" aria-label="Change theme"></button><ul hidden>${Object.keys(T).map(n => `<li><button type="button" data-t="${n}">${sw(T[n])}<span>${n}</span></button></li>`).join('')}</ul>`), b = d.firstChild, ul = d.lastChild;
  const show = () => { b.innerHTML = paintLabel(T[THEME]); ul.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.t === THEME)); }, open = on => { ul.hidden = !on; b.setAttribute('aria-expanded', on); };
  b.onclick = () => open(ul.hidden); ul.onclick = e => { const x = e.target.closest('button'); if (!x) return; applyTheme(x.dataset.t); dispatchEvent(new Event('themed')); changed(x.dataset.t); }; addEventListener('themed', show);
  addEventListener('pointerdown', e => { if (!d.contains(e.target)) open(false); }); d.addEventListener('keydown', e => { if (e.key === 'Escape' && !ul.hidden) { e.stopPropagation(); open(false); b.focus(); } });
  show(); return d;
}
