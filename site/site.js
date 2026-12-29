// The website version. Same facts, cards, colours and pixel art as the terminal; only the way in to each section is new.
(() => {
const O = window.OMER, $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const calm = REDUCED ? 'auto' : 'smooth';
const logo = (it, animate, small) => { const c = el('canvas', 'logo'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', it.logoAlt || `${it.name} logo in pixels`); drawGrid(c, LOGOS[it.logo], false, small ? 4 : 6, small ? 0 : 1); if (!small) Alive.logo(c, LOGOS[it.logo], { reveal: animate }); return c; };
const card = it => { const c = buildCard(it); if (it.logo) Alive.logo($('canvas', c), LOGOS[it.logo], { wait: 900 }); return c; }; // same card as the terminal, awake
const more = () => el('span', 'more', '<i></i>'); // the arrow that says: this opens
const when = it => [it.dates || it.year, it.at && 'at ' + it.at].filter(Boolean).join(', ');
const bring = e => { const r = e.getBoundingClientRect(), top = 84; if (r.top < top || r.bottom > innerHeight) scrollBy({ top: r.height > innerHeight - top - 16 ? r.top - top : r.top < top ? r.top - top : r.bottom - innerHeight + 24, behavior: calm }); };
const btn = (icon, text, go, cls = '') => { const b = el('button', 'px ' + cls, `${icon ? `<i>${ic(icon)}</i>` : ''}<span>${text}</span>`); b.type = 'button'; b.onclick = go; return b; };
function actions(it, ...more) { // the same links the terminal lists under each card
  const a = el('div', 'acts');
  if (it.play) a.append(btn(0xf11b, 'play it', () => { stage(true); $('#awards').scrollIntoView({ behavior: calm }); }));
  if (it.url) { const [i, n] = linkKind(it.url), l = el('a', 'px', `<i>${ic(i)}</i><span>${n}</span>`); l.href = it.url; l.target = '_blank'; l.rel = 'noopener'; a.append(l); }
  (it.see || []).forEach(([id]) => { const x = O.extracurriculars.find(e => e.id === id); a.append(btn(0xf0c0, x.name, () => showPass(id))); });
  a.append(...more); return a;
}

/* ---------- on a phone: swipe a card for the next one. The strip under it shows where you are ---------- */
function pager(list, go) {
  const nav = el('nav', 'pager'), arrow = (d, icon) => { const b = el('button', '', ic(icon)); b.type = 'button'; b.onclick = () => go(nav.at + d, d); return b; }, l = arrow(-1, 0xf053), r = arrow(1, 0xf054), dots = el('span', 'dots', '<i></i>'.repeat(list.length));
  nav.setAttribute('aria-label', 'Previous and next'); nav.append(l, dots, r);
  nav.set = k => { nav.at = k; [...dots.children].forEach((d, i) => d.classList.toggle('on', i === k)); [[l, -1, 'Previous: '], [r, 1, 'Next: ']].forEach(([b, d, t]) => { const to = list[k + d]; b.disabled = !to; b.setAttribute('aria-label', to ? t + to.name : 'No more'); }); return nav; };
  return nav;
}
const slideIn = (leaf, d) => { if (d && !REDUCED) leaf.animate([{ transform: `translateX(${d * 70}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.16,1,.3,1)' }); };
const topOf = e => { const y = e.getBoundingClientRect().top; if (y < 84) scrollBy({ top: y - 96, behavior: calm }); }; // a new card is read from its start
function swipe(zone, list, now, go) { // now: the open card's id, or nothing
  let p = null; const at = () => list.findIndex(x => x.id === now());
  const back = () => { const { leaf } = p; p = null; leaf.style.transition = 'transform .25s cubic-bezier(.16,1,.3,1)'; leaf.style.transform = ''; };
  zone.addEventListener('pointerdown', e => { p = null; const leaf = $('.leaf', zone); if (e.pointerType !== 'mouse' && e.isPrimary && leaf && at() >= 0 && !e.target.closest('.pager')) p = { leaf, x: e.clientX, t: e.timeStamp, dx: 0 }; });
  zone.addEventListener('pointermove', e => {
    if (!p || !e.isPrimary) return; p.dx = e.clientX - p.x; if (!p.on) { if (Math.abs(p.dx) < 10) return; p.on = true; zone.setPointerCapture(e.pointerId); }
    p.to = list[at() - Math.sign(p.dx)]; p.leaf.style.transition = 'none'; p.leaf.style.transform = `translateX(${p.to ? p.dx : p.dx / 5}px)`; // the first and last card only give a little
  });
  zone.addEventListener('pointerup', e => {
    if (!p?.on) { p = null; return; } const far = Math.abs(p.dx), d = -Math.sign(p.dx); if (!p.to || far < 70 && !(far > 28 && far / (e.timeStamp - p.t) > .35)) return back();
    const { leaf, to } = p; p = null; if (REDUCED) return go(to.id, d); leaf.style.transition = 'transform .14s ease-in,opacity .14s'; leaf.style.transform = `translateX(${-d * zone.clientWidth * .7}px)`; leaf.style.opacity = 0; setTimeout(() => go(to.id, d), 130);
  });
  zone.addEventListener('pointercancel', () => { if (p?.on) back(); p = null; });
}

/* ---------- header ---------- */
function tools(nav) { // the row of buttons in the header, and again in the footer
  nav.innerHTML = [['email', 0xf0e0, 'email'], ['linkedin', 0xf08c, 'LinkedIn'], ['github', 0xf09b, 'GitHub']].map(([k, i, n]) => `<a href="${O.links[k]}"${k === 'email' ? '' : ' target="_blank" rel="noopener"'} aria-label="${n}"><i>${ic(i)}</i><span class="lbl">${n}</span></a>`).join('') +
    `<button type="button" class="cli" aria-label="Switch to the terminal"><i>${ic(0xf489)}</i><span class="lbl">terminal</span></button>` +
    `<a class="cv" aria-label="Download my CV" href="${O.links.cv}" download><i>${ic(0xf019)}</i><span><span class="lbl">download </span>CV</span></a>`;
  const c = $('.cli', nav); c.after(themeDrop(repaint)); c.onclick = () => warpTo('cli.html', 'TERMINAL');
}
tools($('#top')); tools($('#foot'));
$('#intro').innerHTML = `<p class="white">${O.intro}</p><p>${O.where}. Final-year computer science student, graduating May 2027.</p>`;
$('#about').append(aboutCard(false));

/* ---------- quick links: one piece of the prompt, pointing out from the middle ---------- */
const SECTIONS = [['education', 0xf19d, 'From O Levels to a degree. Pick a school to open it.'], ['work', 0xf0b1, 'Five roles, from AR games to trail maps. Pick one to open it.'], ['projects', 0xf121, 'Things I built and put on GitHub. Plug one in.'],
  ['extracurriculars', 0xf0c0, 'A society, talks in schools, a robotics club and an olympiad. Turn a pass over to read it.'], ['awards', 0xf091, 'Scholarships, awards and certificates. Win them in my old game, or skip straight to the cabinet.']];
$('#bar').innerHTML = `<div><span class="gem"></span>${SECTIONS.map(([n, i], k) => `<a href="#${n}" class="${k < 2 ? 'lft' : k > 2 ? 'rgt' : 'mid'}" aria-label="${n}"><i>${ic(i)}</i><span>${n}</span></a>`).join('')}<span class="gem"></span></div>`;
SECTIONS.forEach(([n, , d]) => { const h = el('header', 'head', `<h2><canvas data-word="${n.toUpperCase()}" role="img" aria-label="${n}"></canvas></h2><p>${d}</p>`); $('#' + n).append(h); });
$('#index').innerHTML = ['about', ...SECTIONS.map(s => s[0])].map(n => `<a href="#${n}">${n}</a>`).join('');
const words = () => $$('[data-word]').forEach(Alive.word); words();
let here; const spy = () => { const line = innerHeight * .4, now = SECTIONS.map(s => s[0]).filter(n => $('#' + n).getBoundingClientRect().top < line).pop(); $$('#bar a').forEach(a => a.getAttribute('href') === '#' + now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); if (now !== here) { here = now; Alive.gems(); } $('#bar').classList.toggle('stuck', $('#bar').getBoundingClientRect().top <= 0); };
addEventListener('scroll', spy, { passive: true });

/* ---------- education: big logos, and the one you pick moves into place ---------- */
const school = $('#education').appendChild(el('div', 'stage'));
let atSchool = null;
function schools(open, first, d) { // d: came by swiping, from the right (1) or the left (-1)
  atSchool = open;
  const change = () => {
    school.innerHTML = '';
    if (!open) { const w = el('div', 'schools'); O.education.forEach(it => { const b = el('button', 'school'); b.type = 'button'; const c = logo(it, first); c.style.viewTransitionName = 'logo-' + it.id;
      b.append(c, el('span', 't', esc(it.name)), el('span', 'r', it.role), el('span', 'win', it.win), el('span', 'dim', when(it)), more()); b.onclick = () => schools(it.id); w.append(b); }); school.append(w); if (first) Alive.enter($$('.school', w)); return; }
    const it = O.education.find(e => e.id === open), rest = O.education.filter(e => e !== it), box = card(it); $('canvas', box).style.viewTransitionName = 'logo-' + it.id;
    const others = rest.map(x => { const o = btn(0, esc(x.name), () => schools(x.id), 'other'), c = logo(x, false, true); c.style.viewTransitionName = 'logo-' + x.id; o.prepend(c); return o; });
    const leaf = el('div', 'leaf'); leaf.append(box, actions(it, ...others, btn(0xf060, 'all schools', () => schools(null)))); school.append(leaf, pager(O.education, (k, d) => schools(O.education[k].id, false, d)).set(O.education.indexOf(it))); slideIn(leaf, d);
  };
  if (d) { change(); topOf(school); } else if (!document.startViewTransition || REDUCED || first) change(); else document.startViewTransition(change).finished.then(() => bring(school));
}
schools(null, true); swipe(school, O.education, () => atSchool, (id, d) => schools(id, false, d));

/* ---------- work: a row of posters, and the details unfold underneath ---------- */
const reel = $('#work').appendChild(el('div', 'reel')), row = el('ul', 'row'), fold = $('#work').appendChild(el('div', 'fold', '<div><div class="panel"></div></div>')), panel = $('.panel', fold);
let job = null;
O.work.forEach(it => { const li = el('li'), b = el('button', 'poster'); b.type = 'button'; b.dataset.id = it.id; b.setAttribute('aria-expanded', 'false'); const art = el('span', 'art'); art.append(logo(it, true)); b.append(art, el('span', 't', esc(it.name)), el('span', 'r', it.role), el('span', 'dim', when(it)), more()); b.onclick = () => openJob(job === it.id ? null : it.id); li.append(b); row.append(li); });
const nudge = d => { const b = el('button', 'nudge ' + (d < 0 ? 'l' : 'r'), ic(d < 0 ? 0xf053 : 0xf054)); b.type = 'button'; b.setAttribute('aria-label', d < 0 ? 'Earlier posters' : 'More posters'); b.onclick = () => row.scrollBy({ left: d * row.clientWidth * .7, behavior: calm }); return b; };
reel.append(nudge(-1), row, nudge(1));
const edges = () => { reel.classList.toggle('atl', row.scrollLeft < 4); reel.classList.toggle('atr', row.scrollLeft > row.scrollWidth - row.clientWidth - 4); if (job) { const p = $(`[data-id=${job}]`, row).getBoundingClientRect(), f = panel.getBoundingClientRect(); panel.style.setProperty('--at', Math.max(20, Math.min(f.width - 20, p.left + p.width / 2 - f.left)) + 'px'); } };
row.addEventListener('scroll', edges, { passive: true });
function openJob(id, d) {
  job = id; $$('.poster', row).forEach(p => p.setAttribute('aria-expanded', p.dataset.id === id)); reel.classList.toggle('open', !!id); fold.classList.toggle('open', !!id); fold.inert = !id;
  if (!id) return; const it = O.work.find(w => w.id === id); panel.innerHTML = ''; const leaf = el('div', 'leaf'), p = $(`[data-id=${id}]`, row); leaf.append(card(it), actions(it, btn(0xf00d, 'close', () => { openJob(null); p.focus({ preventScroll: true }); }))); panel.append(leaf, pager(O.work, (k, d) => openJob(O.work[k].id, d)).set(O.work.indexOf(it)));
  if (d) { const r = p.getBoundingClientRect(); row.scrollBy({ left: r.left + r.width / 2 - innerWidth / 2, behavior: calm }); edges(); slideIn(leaf, d); topOf(panel); return; }
  p.scrollIntoView({ behavior: calm, inline: 'center', block: 'nearest' }); edges(); setTimeout(() => { edges(); const r = reel.getBoundingClientRect(); if (r.top < 84 || panel.getBoundingClientRect().bottom > innerHeight) scrollBy({ top: r.top - 92, behavior: calm }); }, REDUCED ? 0 : 380);
}
fold.inert = true; swipe(panel, O.work, () => job, openJob);

/* ---------- projects: cartridges, and a screen to plug them into ---------- */
const deck = $('#projects').appendChild(el('div', 'deck')), carts = deck.appendChild(el('div', 'carts')), tv = deck.appendChild(el('div', 'screen', '<div class="bar"><span></span><span class="yr"></span></div><div class="glass"></div>')), glass = $('.glass', tv);
O.projects.forEach(it => { const b = el('button', 'cart'); b.type = 'button'; b.dataset.id = it.id; const s = el('span', 'label'); s.append(logo(it, false, true)); b.append(s, el('span', 't', esc(it.name))); b.onclick = () => plug(it); carts.append(b); });
let inTV = null;
function plug(it, quiet, d) {
  inTV = it.id;
  $$('.cart', carts).forEach(c => c.setAttribute('aria-pressed', c.dataset.id === it.id)); $('.bar span', tv).textContent = it.id; $('.yr', tv).textContent = it.year;
  glass.innerHTML = ''; const on = el('div', d ? 'leaf' : 'leaf on'); on.append(card(it), actions(it)); glass.append(on, pager(O.projects, (k, d) => plug(O.projects[k], false, d)).set(O.projects.indexOf(it))); slideIn(on, d); if (!quiet) { const c = $(`[data-id=${it.id}]`, carts); carts.scrollTo({ left: c.offsetLeft - (carts.clientWidth - c.offsetWidth) / 2, behavior: calm }); d ? topOf(tv) : bring(deck); }
}
plug(O.projects[0], true); swipe(glass, O.projects, () => inTV, (id, d) => plug(O.projects.find(p => p.id === id), false, d));

/* ---------- extracurriculars: event passes on straps. Turn one over ---------- */
const passes = $('#extracurriculars').appendChild(el('div', 'passes'));
O.extracurriculars.forEach(it => {
  const p = el('div', 'pass'), inner = el('div', 'inner'), f = el('div', 'side f'), k = el('div', 'side k'); p.id = 'pass-' + it.id; inner.append(f, k); p.append(el('span', 'strap'), inner);
  const art = el('span', 'art'); art.append(logo(it, true)); f.append(art, el('h3', '', esc(it.title || it.name)), el('p', 'r', it.role), el('p', 'dim', when(it)), btn(0, 'turn over', () => flip(p, true)));
  k.append(el('h3', '', esc(it.title || it.name)), ...(it.line ? [el('p', 'white', it.line)] : []), el('ul', 'did', it.made.map(([a, t, d]) => `<li><canvas class="sym" data-art="${a}"></canvas><p><b class="white">${t}</b><br>${d}</p></li>`).join('')), actions(it, btn(0, 'turn back', () => flip(p, false))));
  $$('.sym', k).forEach(c => drawGrid(c, iconGrid(c.dataset.art), false, 8)); inner.onclick = e => { if (!e.target.closest('a,button') && !getSelection().toString()) flip(p, !p.classList.contains('over')); }; k.inert = true; passes.append(el('div', 'slot')); passes.lastChild.append(p); // the slot stays still while the pass swings, so the row knows where to stop
});
const slot = k => passes.children[k].offsetLeft - (passes.clientWidth - passes.children[k].offsetWidth) / 2; // on a phone the passes are a row you swipe
const passNav = $('#extracurriculars').appendChild(pager(O.extracurriculars, k => passes.scrollTo({ left: slot(k), behavior: calm }))).set(0);
passes.addEventListener('scroll', () => { const mid = passes.scrollLeft + passes.clientWidth / 2, k = [...passes.children].findIndex(c => c.offsetLeft + c.offsetWidth > mid); if (k >= 0 && k !== passNav.at) passNav.set(k); }, { passive: true });
function flip(p, over) { p.classList.toggle('over', over); $('.f', p).inert = over; $('.k', p).inert = !over; bring(p); }
function showPass(id) { const p = $('#pass-' + id); passes.scrollTo({ left: slot([...passes.children].indexOf(p.parentNode)) }); flip(p, true); }

/* ---------- awards: the game first, the cabinet if you skip it or finish it ---------- */
const show = $('#awards').appendChild(el('div', 'show')), all = O.awards.filter(a => !a.notInGame).length;
let game = null;
function stage(playing, msg) { // playing: the game. Otherwise the cabinet
  document.documentElement.classList.remove('playing'); if (playing && game) return; show.innerHTML = ''; game = null; show.classList.toggle('cab', !playing);
  if (playing) {
    const box = el('div', 'screen', `<div class="bar"><span>${ic(0xf11b)} spacecrew</span><button type="button"></button></div>`), out = $('button', box); out.textContent = 'skip to the awards';
    game = el('iframe'); game.title = 'Spacecrew, a space shooter'; game.allow = 'autoplay'; game.src = 'game/index.html?web&v=8#' + THEME; box.append(game); show.append(box);
    out.onclick = () => game?.contentWindow.postMessage({ quit: 1 }, '*'); return;
  }
  const again = btn(0xf11b, msg ? 'play again' : 'play the game', () => stage(true)), note = el('div', 'note'); if (msg) note.append(el('p', 'white', msg)); note.append(again); show.append(note);
  [['award', 'Awards and scholarships'], ['cert', 'Certificates and courses']].forEach(([kind, name]) => {
    const ul = el('ul', 'cabinet'); O.awards.filter(a => a.kind === kind).reverse().forEach((a, i) => { const li = el('li'), x = el(a.url ? 'a' : 'div', 'prize', `<canvas data-art="${a.art}"></canvas><b>${a.title}</b><span class="d">${a.line}</span><span class="dim">${[a.from, a.date].filter(Boolean).join(', ')}</span>`); if (a.url) { x.href = a.url; x.target = '_blank'; x.rel = 'noopener'; x.title = 'Open the certificate'; } li.style.setProperty('--i', i); li.append(x); ul.append(li); });
    $$('canvas', ul).forEach(c => drawGrid(c, iconGrid(c.dataset.art), false, 5, 0)); show.append(el('h3', 'grp', name + (kind === 'cert' ? ' <span class="dim">pick one to open its page</span>' : '')), ul);
  });
}
addEventListener('message', e => {
  if (!game || e.source !== game.contentWindow || !e.data?.spacecrew) return;
  if (e.data.start) { document.documentElement.classList.add('playing'); $('.bar button', show).innerHTML = matchMedia('(pointer: coarse)').matches ? 'exit' : '<kbd>esc</kbd> exit'; return; }
  const { end, ids } = e.data, flew = document.documentElement.classList.contains('playing');
  stage(false, end === 'won' ? `<b>Level complete.</b> You won all ${all} of my awards. Thank you for playing my game.` : end === 'dead' ? `<b>Ship destroyed.</b> You had ${ids.length} of my ${all} awards. Here is the full cabinet.` : flew ? `You left with ${ids.length} of my ${all} awards. Here is the full cabinet.` : '');
  $('#awards').scrollIntoView({ behavior: 'auto' });
});
addEventListener('keydown', e => { if (document.documentElement.classList.contains('playing')) { if (e.key === 'Escape') game.contentWindow.postMessage({ quit: 1 }, '*'); else game.focus({ preventScroll: true }); } });
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (!show.firstChild) stage(true); } }, { rootMargin: '900px' }).observe($('#awards'));

/* ---------- start ---------- */
function repaint() { words(); Alive.banner($('#banner'), performance.now()); game?.contentWindow.postMessage({ theme: THEME }, '*'); }
applyTheme(THEME); repaint(); addEventListener('resize', () => { Alive.banner($('#banner'), performance.now()); edges(); }); Alive.start();
// Section links scroll without leaving a #section in the address, so a reload always starts at the top. A shared link to a section still works.
history.scrollRestoration = 'manual';
const goal = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (location.hash) history.replaceState(null, '', location.pathname + location.search);
if (goal && performance.getEntriesByType('navigation')[0]?.type !== 'reload') requestAnimationFrame(() => goal.scrollIntoView({ behavior: 'auto' }));
addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; const to = $(a.getAttribute('href')); e.preventDefault(); if (to.id === 'top') scrollTo({ top: 0, behavior: calm }); else to.scrollIntoView({ behavior: calm }); to.tabIndex = -1; to.focus({ preventScroll: true }); });
edges(); spy();
window.__site = { schools, openJob, plug, showPass, stage, get game() { return game; } };
})();
