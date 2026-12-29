// Runs in the head, before anything is drawn, so the saved theme never flashes and an arriving page stays covered.
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const lum = h => { const [r, q, b] = rgb(h).map(v => (v / 255) ** 2.2); return .21 * r + .72 * q + .07 * b; };
const hotOf = t => lum(t.a) < .12 ? mix(t.a, t.text, .55) : t.a; // the main colour, bright enough to read on a dark panel
const root = document.documentElement;
function applyVars(n) { const t = window.OMER.themes[n]; for (const k in t) root.style.setProperty('--' + k, t[k]); root.style.setProperty('--hot', hotOf(t)); root.dataset.theme = n; try { localStorage.theme = n; } catch {} }
let THEME = 'sunset'; try { if (Object.hasOwn(window.OMER.themes, localStorage.theme)) THEME = localStorage.theme; } catch {}
applyVars(THEME);
let ARRIVING = null; try { ARRIVING = sessionStorage.warp || null; sessionStorage.removeItem('warp'); } catch {}
if (ARRIVING) root.classList.add('arriving');
