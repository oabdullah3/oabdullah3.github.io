(() => {
const O = window.OMER, $ = s => document.querySelector(s);
const log = $('#log'), live = $('#live'), input = $('#in'), ghost = $('#ghost'), hint = $('#hint'), term = $('#term');

const S = { path: [], code: 0, menu: null, hist: [], hi: 0, theme: THEME, suggest: 'help', seen: new Set() };

/* ---------- things you can visit ---------- */
const DIRS = {
  education: { icon: 0xf19d, d: 'City University of Hong Kong, Cedar College, Beaconhouse', items: O.education },
  work:      { icon: 0xf0b1, d: 'five roles, from AR games to trail maps', items: O.work },
  projects:  { icon: 0xf121, d: 'things I built and put on GitHub', items: O.projects },
  extracurriculars: { icon: 0xf0c0, d: 'a society, school talks, a robotics club and an olympiad', items: O.extracurriculars }
};
const PAGES = { // top: reached from the header or the prompt, so left out of the main menu
  awards:  { icon: 0xf091, d: 'scholarships, awards and certificates' },
  about:   { icon: 0xf007, d: 'football, books, mountains', top: true },
  contact: { icon: 0xf0e0, d: 'email, LinkedIn, GitHub', top: true },
  theme:   { icon: 0xf0e7, d: 'repaint this terminal, six ways', top: true }
};
const EXTRA = {
  game: { icon: 0xf11b, d: 'win my awards in a game I made in 2022' },
  web:  { icon: 0xf0ac, d: 'the same things as a normal website' }
};
const findItem = q => { for (const [dir, D] of Object.entries(DIRS)) { const it = D.items.find(i => i.id === q || i.name.toLowerCase() === q); if (it) return { dir, it }; } };

/* ---------- prompt ---------- */
function promptHTML() {
  const p = ['~', ...S.path].join('/');
  const time = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Hong_Kong', hour: '2-digit', minute: '2-digit' });
  return `<span><span class="seg dis"><canvas></canvas>omer</span>` +
    `<span class="seg b">${ic(0xe5ff)} ${p}</span>` +
    `<span class="seg git opt">${ic(0xe0a0)} next-build</span><span class="seg node opt">${ic(0xe718)} 22</span>` +
    `<span class="seg ${S.code ? 'err' : 'a'}">${ic(S.code ? 0xf00d : 0xf004)}</span></span>` +
    `<span class="r"><button type="button" class="seg tool" data-run="game" title="Play my space shooter" aria-label="Play my space shooter"><i>${ic(0xf11b)}</i></button>` +
    `<button type="button" class="seg tool" data-run="web" title="Switch to the website" aria-label="Switch to the website"><i>${ic(0xf0ac)}</i></button>` +
    `<button type="button" class="seg paint" data-run="theme" aria-label="Change theme">${paintLabel(O.themes[S.theme])}</button>` +
    `<span class="seg a opt">${ic(0xf489)} bash</span><span class="seg b opt" title="Time in Hong Kong">${time} HK</span></span>`;
}
function paintPrompt(node) { node.className = 'ps'; node.innerHTML = promptHTML(); drawEdge(node.querySelector('canvas')); }

/* ---------- output blocks ---------- */
function block(cmd) {
  log.querySelectorAll('.block').forEach(b => b.classList.add('old'));
  const b = el('section', 'block'), ps = el('div'); paintPrompt(ps);
  b.append(ps, el('div', 'line', `<span class="arrow">╰─❯</span><span class="done">${esc(cmd)}</span>`));
  const out = el('div', 'out'); b.append(out); log.append(b); return out;
}
const reveal = b => requestAnimationFrame(() => { // bring the newest block to the top, never past it
  const y = b.getBoundingClientRect().top + scrollY - 24;
  scrollTo({ top: y, behavior: REDUCED ? 'auto' : 'smooth' });
});

/* ---------- arrow-key menu ---------- */
function openMenu(out, items, label, cls = '') {
  const ul = el('ul', 'menu' + cls); ul.tabIndex = -1; ul.setAttribute('role', 'listbox'); ul.setAttribute('aria-label', label);
  items.forEach((it, i) => {
    const li = el('li', '', '<span class="cur">❯</span>' + cells(it));
    li.id = `m${log.children.length}-${i}`; li.setAttribute('role', 'option');
    li.onpointermove = () => S.menu?.ul === ul && pick(i);
    li.onclick = () => { if (S.menu?.ul === ul) { pick(i); choose(); } else { if (!it.keep) closeMenu(); it.go(); } };
    ul.append(li);
  });
  drawIcons(ul); const touch = matchMedia('(pointer: coarse)').matches;
  out.append(ul, el('p', 'keys', touch ? 'tap one to open it' : '<span><kbd>↑↓</kbd> move</span><span><kbd>enter</kbd> open</span><span><kbd>esc</kbd> back</span>or start typing a command'));
  S.menu = { ul, items, i: 0 }; live.classList.add('off'); live.style.display = 'none';
  pick(0); ul.focus({ preventScroll: true });
}
function pick(i) {
  const m = S.menu, n = m.items.length; m.i = (i + n) % n;
  [...m.ul.children].forEach((li, k) => li.setAttribute('aria-selected', k === m.i));
  m.ul.setAttribute('aria-activedescendant', m.ul.children[m.i].id);
  m.items[m.i].peek?.();
}
function closeMenu(keep) {
  if (!S.menu) return; const m = S.menu; S.menu = null;
  if (keep) m.ul.classList.add('closed'); else { m.ul.nextSibling?.remove(); m.ul.remove(); }
  live.classList.remove('off'); live.style.display = '';
}
function choose() { const it = S.menu.items[S.menu.i]; if (!it.keep) closeMenu(true); it.go(); }

/* ---------- screens ---------- */
const goto = c => () => run(c);
const upItem = from => ({ icon: 0xf060, n: 'back', d: from ? 'to ' + from : 'to the main menu', go: goto(from || 'cd ~') });

function homeMenu(out) {
  openMenu(out, [
    ...Object.entries(DIRS).map(([n, v]) => ({ icon: v.icon, n, d: v.d, go: goto('cd ' + n) })),
    ...Object.entries(PAGES).filter(([, v]) => !v.top).map(([n, v]) => ({ icon: v.icon, n, d: v.d, go: goto(n) }))
  ], 'Main menu');
}
function dirMenu(out, dir) {
  S.seen.add(dir);
  openMenu(out, [...DIRS[dir].items.map(i => ({ icon: DIRS[dir].icon, n: i.id, d: [i.name, i.at, i.dates, dir === 'projects' && i.stack.slice(0, 3).join(' + ')].filter(Boolean).join(', '), go: goto('cat ' + i.id) })), upItem()], dir);
}
function showItem(out, dir, it) {
  S.path = [dir];
  const via = S.via; S.via = null; // set when another page linked here, so back returns to it
  out.append(buildCard(it));
  // Where you are in the list you came from: another page's links, or the whole section.
  const list = via ? via.see.map(([n]) => findItem(n).it) : DIRS[dir].items, k = list.indexOf(it), items = [];
  const step = (n, icon, to) => to && items.push({ icon, n, d: to.name, go: () => { S.via = via; run('cat ' + to.id); } });
  const [linkIcon, linkName] = linkKind(it.url);
  if (it.play) items.push({ icon: 0xf11b, n: 'play it', d: 'right here in the terminal', go: goto('game') });
  if (it.url) items.push({ icon: linkIcon, n: linkName, d: it.url.replace(/^https:\/\/(www\.)?|\/$/g, ''), keep: true, go: visit(it.url) });
  (it.see || []).forEach(([n, d]) => items.push({ icon: DIRS.extracurriculars.icon, n, d, go: () => { S.via = it; run('cat ' + n); } }));
  step('next', 0xf054, list[k + 1]); step('previous', 0xf053, list[k - 1]);
  items.push({ icon: 0xf060, n: 'back', d: 'to ' + (via ? via.name : dir), go: goto(via ? 'cat ' + via.id : 'cd ' + dir) }, { icon: 0xf015, n: 'home', d: 'the main menu', go: goto('cd ~') });
  openMenu(out, items, 'What next');
}
/* ---------- the game, on a screen inside the terminal ---------- */
function openGame(out) {
  const box = el('div', 'screen', `<div class="bar"><span>${ic(0xf11b)} spacecrew</span><button type="button">${matchMedia('(pointer: coarse)').matches ? '' : '<kbd>esc</kbd> '}exit</button></div>`), frame = el('iframe');
  frame.title = 'Spacecrew, a space shooter'; frame.allow = 'autoplay'; frame.src = 'game/index.html?v=7#' + S.theme; frame.onload = () => frame.focus({ preventScroll: true });
  box.append(frame); out.append(box); out.parentNode.classList.add('play'); document.documentElement.classList.add('playing'); live.style.display = 'none'; document.activeElement?.blur();
  S.game = { out, box, frame }; box.querySelector('button').onclick = quitGame;
}
const quitGame = () => S.game.frame.contentWindow.postMessage({ quit: 1 }, '*');
function closeGame() { if (!S.game) return; S.game.out.parentNode.classList.remove('play'); document.documentElement.classList.remove('playing'); S.game.box.remove(); S.game = null; live.style.display = ''; }
addEventListener('message', e => {
  if (!S.game || e.source !== S.game.frame.contentWindow || !e.data?.spacecrew) return;
  const { out } = S.game, { end, ids } = e.data, all = O.awards.filter(a => !a.notInGame).length; closeGame();
  if (end === 'won') { out.append(el('p', 'white', `<b>Level complete.</b> You won all ${all} of my awards. Thank you for playing my game.`), shelf(awardRows(a => ids.includes(a.id)))); homeMenu(out); }
  else if (end === 'dead') { S.code = 1; out.append(el('p', '', `<b>Ship destroyed. Session ended.</b> You had ${ids.length} of my ${all} awards. <a href="#" data-run="game">Try again</a> or go to the <a href="#" data-run="help">main menu</a>.`)); showPrompt('game'); }
  else { out.append(el('p', '', `Left the game with ${ids.length} of ${all} awards.`)); homeMenu(out); }
  reveal(out.parentNode);
});

function setTheme(n) { S.theme = n; applyTheme(n); drawBanner($('#banner'), performance.now()); document.querySelectorAll('.dis canvas').forEach(drawEdge); document.querySelectorAll('.paint').forEach(b => { b.innerHTML = paintLabel(O.themes[n]); }); }

/* ---------- commands ---------- */
const CMDS = {
  help: out => { S.path = []; out.append(el('p', '', 'Pick something. Everything here also works as a typed command.')); homeMenu(out); },
  ls: out => {
    const rows = S.path.length ? DIRS[S.path[0]].items.map(i => [DIRS[S.path[0]].icon, i.id, i.dates || i.year || '', i.line || i.role])
      : [...Object.entries(DIRS), ...Object.entries(PAGES), ...Object.entries(EXTRA)].map(([n, v]) => [v.icon, n, '', v.d]);
    const box = el('div', 'ls', rows.map(r => `<a href="#" data-run="${r[1]}">${ic(r[0])} ${r[1]}</a><span class="dim">${r[2]}</span><span class="d">${r[3]}</span>`).join(''));
    out.append(box); showPrompt('help');
  },
  cd: (out, a) => {
    a = (a || '~').replace(/^~\/|\/$/g, '');
    if (a === '~' || a === '..' || a === '/' || a === '') { S.path = []; homeMenu(out); return; }
    if (DIRS[a]) { S.path = [a]; dirMenu(out, a); return; }
    const f = findItem(a); if (f) return showItem(out, f.dir, f.it);
    if (PAGES[a]) return CMDS[a](out);
    fail(out, `cd: no such place: ${esc(a)}`, 'ls');
  },
  cat: (out, a) => {
    if (!a) return fail(out, 'cat: which one? Try <b>ls</b> to see the names.', 'ls');
    const f = findItem(a.split('/').pop()); if (f) return showItem(out, f.dir, f.it);
    if (DIRS[a]) return CMDS.cd(out, a); if (PAGES[a]) return CMDS[a](out);
    fail(out, `cat: ${esc(a)}: not here`, 'ls');
  },
  awards: out => {
    const rows = cert => awardRows(a => (a.kind === 'cert') === cert);
    out.append(el('h3', 'grp', 'Awards and scholarships'), shelf(rows(false)), el('h3', 'grp', 'Certificates and courses <span class="dim">pick one to open its page</span>'));
    openMenu(out, [...rows(true), { icon: 0xf11b, n: 'collect them', d: 'win them from enemies in my old Unity game', go: goto('game') }, upItem()], 'Certificates and courses', ' shelf');
  },
  about: out => {
    out.append(aboutCard(true));
    openMenu(out, [{ icon: 0xf0e0, n: 'contact', d: 'say hello', go: () => { S.from = 'about'; run('contact'); } }, { icon: 0xf019, n: 'download cv', d: 'one page, PDF', keep: true, go: getCV }, upItem()], 'What next');
  },
  contact: out => { const from = S.from; S.from = null; openMenu(out, [
    { icon: 0xf0e0, n: 'email', d: O.links.email.replace('mailto:', ''), keep: true, go: () => { location.href = O.links.email; } },
    { icon: 0xf08c, n: 'linkedin', d: 'mohammad-omer-bin-abdullah', keep: true, go: visit(O.links.linkedin) },
    { icon: 0xf09b, n: 'github', d: 'oabdullah3', keep: true, go: visit(O.links.github) }, upItem(from)], 'Contact'); },
  theme: (out, a) => {
    if (a && O.themes[a]) { setTheme(a); out.append(el('p', '', `${sw(O.themes[a])} now wearing <b>${a}</b>`)); return showPrompt('theme'); }
    if (a) return fail(out, `theme: no theme called ${esc(a)}. There are six: ${Object.keys(O.themes).join(', ')}`, 'theme');
    const was = S.theme;
    out.append(el('p', '', 'These are the six <a href="https://github.com/oabdullah3/omi-posh" target="_blank" rel="noopener">omi-posh</a> themes I made for my own terminal. Move up and down to try them on.'));
    openMenu(out, Object.entries(O.themes).map(([n, t]) => ({ n, d: sw(t), peek: () => setTheme(n), go: goto('theme ' + n) })), 'Themes');
    S.menu.undo = () => setTheme(was); pick(Object.keys(O.themes).indexOf(was));
  },
  whoami: out => { out.append(el('p', 'white', `${O.name}. ${O.where}.`), el('p', '', O.intro)); showPrompt('about'); },
  pwd: out => { out.append(el('p', '', ['/home/omer', ...S.path].join('/'))); showPrompt('ls'); },
  history: out => { out.append(el('p', '', S.hist.map((h, i) => `<span class="dim">${i + 1}</span> ${esc(h)}`).join('<br>'))); showPrompt('help'); },
  echo: (out, a) => { out.append(el('p', 'white', esc(a || ''))); showPrompt('help'); },
  sudo: out => fail(out, 'omer is already root here. You can <b>contact</b> me though.', 'contact'),
  clear: () => { log.innerHTML = ''; showPrompt('help'); scrollTo(0, 0); },
  cv: out => { getCV(); out.append(el('p', '', 'Downloading my CV.')); showPrompt('contact'); },
  game: out => { S.path = []; openGame(out); },
  web: out => { out.append(el('p', '', 'Switching to the website.')); showPrompt('help'); warpTo('site.html' + (S.path[0] ? '#' + S.path[0] : ''), 'WEBSITE'); }
};
const ALIAS = { menu: 'help', '?': 'help', home: 'cd ~', back: 'cd ~', open: 'cat', dir: 'ls', eza: 'ls', cls: 'clear', certs: 'awards', extras: 'cd extracurriculars', activities: 'cd extracurriculars', email: 'contact', themes: 'theme', play: 'game', website: 'web', site: 'web', man: 'help', exit: 'cd ~' };

function run(raw) {
  const cmd = raw.trim().replace(/^\//, ''); if (!cmd) return;
  S.hist.push(cmd); S.hi = S.hist.length;
  closeMenu(true); closeGame();
  const out = block(cmd); S.code = 0;
  let [c, ...rest] = cmd.split(/\s+/); c = c.toLowerCase(); let a = rest.join(' ');
  if (Object.hasOwn(ALIAS, c)) { const [c2, a2] = ALIAS[c].split(' '); c = c2; a = a2 || a; }
  const low = a.toLowerCase();
  if (Object.hasOwn(CMDS, c)) CMDS[c](out, c === 'echo' ? a : low);
  else if (Object.hasOwn(DIRS, c)) CMDS.cd(out, c);
  else if (findItem(cmd.toLowerCase())) { const f = findItem(cmd.toLowerCase()); showItem(out, f.dir, f.it); }
  else { const near = closest(c); fail(out, `${esc(c)}: command not found.${near ? ` Did you mean <b>${near}</b>?` : ''}`, near || 'help'); }
  if (out.isConnected && !S.game) reveal(out.parentNode);
}
function fail(out, msg, next) { S.code = 1; out.append(el('p', '', msg)); showPrompt(next); }

/* ---------- typing, ghost text, completion ---------- */
function vocab() {
  const items = Object.values(DIRS).flatMap(d => d.items.map(i => i.id));
  return ['help', ...Object.keys(DIRS), ...Object.keys(PAGES), 'ls', 'whoami', 'clear', 'history', 'game', 'web', 'cv', ...items,
    ...Object.keys(DIRS).map(d => 'cd ' + d), 'cd ~', ...items.map(i => 'cat ' + i), ...Object.keys(O.themes).map(t => 'theme ' + t)];
}
function closest(w) {
  const d = (a, b) => { const m = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = m[0]; m[0] = i; for (let j = 1; j <= b.length; j++) { const t = m[j]; m[j] = Math.min(m[j] + 1, m[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = t; } } return m[b.length]; };
  const best = vocab().filter(v => !v.includes(' ')).map(v => [d(w, v), v]).sort((x, y) => x[0] - y[0])[0];
  return best[0] <= Math.max(1, Math.floor(w.length / 3)) ? best[1] : null;
}
const matches = v => vocab().filter(c => c.startsWith(v.toLowerCase()) && c !== v.toLowerCase());
function refresh() {
  const v = input.value, m = v ? matches(v) : [];
  const g = v ? (m[0] || '') : S.suggest;
  ghost.innerHTML = v ? `<i>${esc(v)}</i>${esc(g.slice(v.length))}` : esc(g);
  $('#go').style.visibility = v || g ? 'visible' : 'hidden';
  if (!v) hint.innerHTML = `press <kbd>enter</kbd> to run <kbd>${S.suggest}</kbd>, or type something else`;
  else { hint.innerHTML = ''; m.slice(0, 5).forEach(c => { const b = el('button', '', esc(c)); b.type = 'button'; b.onclick = () => submit(c); hint.append(b); }); if (m.length) hint.append(el('span', '', 'tab completes')); }
}
function showPrompt(suggest) { S.suggest = suggest || 'help'; paintPrompt($('#prompt')); input.value = ''; live.style.display = ''; refresh(); if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true }); }
function submit(c) { input.value = ''; run(c); }

live.onsubmit = e => { e.preventDefault(); submit(input.value || S.suggest); };
input.oninput = refresh;
input.onkeydown = e => {
  const v = input.value;
  if ((e.key === 'Tab' && !e.shiftKey) || (e.key === 'ArrowRight' && input.selectionStart === v.length)) {
    const full = v ? matches(v)[0] : S.suggest; if (full && full !== v) { e.preventDefault(); input.value = full; refresh(); }
  } else if (e.key === 'ArrowUp') { e.preventDefault(); if (S.hi > 0) { input.value = S.hist[--S.hi]; refresh(); } }
  else if (e.key === 'ArrowDown') { e.preventDefault(); S.hi = Math.min(S.hist.length, S.hi + 1); input.value = S.hist[S.hi] || ''; refresh(); }
  else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); submit('clear'); }
};
addEventListener('keydown', e => {
  if (S.game) { if (e.key === 'Escape') { e.preventDefault(); quitGame(); } else if (e.key.length === 1) S.game.frame.focus({ preventScroll: true }); return; }
  if (!S.menu) { if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && document.activeElement !== input && document.activeElement?.tagName !== 'BUTTON') input.focus({ preventScroll: true }); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (['A', 'BUTTON'].includes(document.activeElement?.tagName) && (e.key === 'Enter' || e.key === ' ')) return;
  const k = e.key;
  if (k === 'ArrowDown' || k === 'j') { e.preventDefault(); pick(S.menu.i + 1); }
  else if (k === 'ArrowUp' || k === 'k') { e.preventDefault(); pick(S.menu.i - 1); }
  else if (k === 'Enter' || k === 'ArrowRight') { e.preventDefault(); choose(); }
  else if (k === 'Escape' || k === 'ArrowLeft' || k === 'Backspace') {
    e.preventDefault(); const u = S.menu.undo; u?.();
    const back = S.menu.items.findIndex(i => i.n === 'back');
    if (back >= 0) { pick(back); choose(); } else { closeMenu(); showPrompt('help'); }
  } else if (k.length === 1 && k !== ' ') { e.preventDefault(); S.menu.undo?.(); closeMenu(); showPrompt('help'); input.value = k; input.focus(); refresh(); }
});
term.addEventListener('click', e => { const a = e.target.closest('[data-run]'); if (a) { e.preventDefault(); run(a.dataset.run); } });
term.addEventListener('click', e => { if (!S.menu && !S.game && !getSelection().toString() && !e.target.closest('a,button,input') && matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true }); });

/* ---------- header links ---------- */
$('#top').innerHTML = `<button type="button" data-run="about"><i>${ic(0xf007)}</i>about</button>` +
  [['email', 0xf0e0, 'email'], ['linkedin', 0xf08c, 'LinkedIn'], ['github', 0xf09b, 'GitHub']].map(([k, i, n]) => `<a href="${O.links[k]}"${k === 'email' ? '' : ' target="_blank" rel="noopener"'} aria-label="${n}"><i>${ic(i)}</i><span class="lbl">${n}</span></a>`).join('') +
  `<a class="cv" aria-label="Download my CV" href="${O.links.cv}" download><i>${ic(0xf019)}</i><span><span class="lbl">download </span>CV</span></a>`;
function getCV() { $('#top .cv').click(); }

/* ---------- start ---------- */
setTheme(THEME);
addEventListener('resize', () => drawBanner($('#banner'), performance.now()));
if (!REDUCED) { let last = 0; const tick = t => { if (t - last > 90 && scrollY < 300) { drawBanner($('#banner'), t); last = t; } requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
$('#intro').innerHTML = `<p class="white">${O.intro}</p><p>${O.where}. Final-year computer science student, graduating May 2027.</p>`;
showPrompt('help'); if (location.hash === '#game') run('game');
setInterval(() => { if (!S.menu) paintPrompt($('#prompt')); }, 30000);
window.__term = { S, run };
})();
