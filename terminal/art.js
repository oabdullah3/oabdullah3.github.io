// Pixel drawing: the banner, the dissolving prompt edge, logos and job icons.
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

// 7x8 letters with two-pixel stems.
const GLYPH = (() => {
  const s = '##...##', f = '#######', o = '.#####.', d = '######.', l = '##.....';
  return {
    O: [o, s, s, s, s, s, s, o], M: [s, '###.###', f, '##.#.##', s, s, s, s], E: [f, l, l, '#####..', l, l, l, f],
    R: [d, s, s, d, '##.##..', '##..##.', s, s], A: [o, s, s, f, s, s, s, s], B: [d, s, s, d, s, s, s, d],
    D: [d, s, s, s, s, s, s, d], U: [s, s, s, s, s, s, s, o], L: [l, l, l, l, l, l, l, f], H: [s, s, s, f, s, s, s, s],
    0: [o, s, s, s, s, s, s, o], 1: ['..##...', '.###...', '..##...', '..##...', '..##...', '..##...', '..##...', '.######'], 2: [o, s, '.....##', '....##.', '..###..', '.##....', l, f],
    3: [o, s, '.....##', '..####.', '.....##', '.....##', s, o], 6: [o, l, l, d, s, s, s, o], 8: [o, s, s, o, s, s, s, o],
    T: ['######', ...Array(7).fill('..##..')], P: [d, s, s, d, l, l, l, l], ' ': Array(8).fill('..'),
    S: [o, s, l, o, '.....##', '.....##', s, o], C: [o, s, l, l, l, l, s, o], W: [s, s, s, s, '##.#.##', f, '###.###', s], N: [s, '###..##', '####.##', '##.####', '##..###', s, s, s],
    I: ['.####.', ...Array(6).fill('..##..'), '.####.'], K: [s, '##..##.', '##.##..', '####...', '####...', '##.##..', '##..##.', s], J: ['...####', ...Array(5).fill('....##.'), '##..##.', '.####..'],
    X: [s, s, '.##.##.', '..###..', '..###..', '.##.##.', s, s], '*': ['..#..', '#.#.#', '.###.', '#.#.#', '..#..', '.....', '.....', '.....'], '%': ['##...##', '##...##', '....##.', '...##..', '..##...', '.##....', '##...##', '##...##'], '.': ['..', '..', '..', '..', '..', '..', '##', '##']
  };
})();
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

// The name in white block letters, with a two-colour shadow that crumbles at the edge.
function drawBanner(cv, t) {
  const dpr = devicePixelRatio || 1, W = cv.clientWidth, narrow = innerWidth <= 900; // two lines on small screens
  const p = Math.max(2, Math.floor(W / (narrow ? 68 : 109) * dpr)) / dpr;            // one letter pixel, always whole device pixels
  const rowH = 13 * p, H = narrow ? rowH * 2 : rowH, bw = Math.round(W * dpr), bh = Math.round(H * dpr);
  if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; cv.style.height = H + 'px'; }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const A = css('--a'), B = css('--b');
  const drift = (x, y) => REDUCED ? 0 : Math.sin(t / 1100 + hash(x, y) * 40) * .1;
  const write = (str, x0, y0, col, keep) => { g.fillStyle = col; [...str].forEach((ch, i) => GLYPH[ch].forEach((r, y) => [...r].forEach((v, x) => {
    if (v === '#' && (!keep || keep(i * 8 + x, y))) g.fillRect(x0 + (i * 8 + x) * p, y0 + y * p, p, p); }))); };
  const word = (str, x0, y0) => {
    for (let d = 4; d >= 1; d--) write(str, x0 + d * p, y0 + d * p, d > 2 ? B : A, d === 4 ? (x, y) => hash(x + 9, y + str.length) + drift(x, y) > .45 : null);
    write(str, x0, y0, '#fff');
  };
  word('OMER', 0, 0); narrow ? word('ABDULLAH', 0, rowH) : word('ABDULLAH', 37 * p, 0);
}

// Any word in the banner's letters: white face, two-colour shadow, crumbling edge. p is the size of one letter pixel.
function drawWord(cv, str, p = 6) {
  const wide = [...str].reduce((n, ch) => n + GLYPH[ch][0].length + 1, 0); cv.width = (wide + 3) * p; cv.height = 12 * p;
  const g = cv.getContext('2d');
  for (let d = 4; d >= 0; d--) { let x0 = 0; g.fillStyle = d > 2 ? css('--b') : d ? css('--a') : '#fff';
    for (const ch of str) { GLYPH[ch].forEach((r, y) => [...r].forEach((v, x) => { if (v === '#' && (d < 4 || hash(x0 + x + 9, y + str.length) > .45)) g.fillRect((x0 + x + d) * p, (y + d) * p, p, p); })); x0 += GLYPH[ch][0].length + 1; } }
}

// A short score in the same block letters as the name.
function drawScore(cv) {
  const p = 4, str = cv.dataset.score, wide = [...str].reduce((n, ch) => n + GLYPH[ch][0].length + 1, 0);
  cv.width = (wide + 1) * p; cv.height = 10 * p;
  const g = cv.getContext('2d');
  [[2, css('--b')], [1, css('--a')], [0, '#fff']].forEach(([d, col]) => { g.fillStyle = col; let x0 = d;
    for (const ch of str) { GLYPH[ch].forEach((r, y) => [...r].forEach((v, x) => v === '#' && g.fillRect((x0 + x) * p, (y + d) * p, p, p))); x0 += GLYPH[ch][0].length + 1; } });
}

// Small dissolving edge on every prompt, same trick at text size.
function drawEdge(cv) {
  const W = 60, H = 14; cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.fillStyle = css('--a');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const tip = W - 1 - Math.abs(y - (H - 1) / 2) * .9;
    if (x > tip) continue;
    if (x > 13 || hash(x + 3, y) < (x / 13) ** 1.4) g.fillRect(x, y, 1, 1);
  }
}

function drawGrid(cv, grid, animate, S = 6, gap = 1) {
  cv.style.setProperty('--w', grid.w); cv.width = grid.w * S; cv.height = grid.h * S;
  const g = cv.getContext('2d');
  const row = y => { for (let x = 0; x < grid.w; x++) { const i = grid.px[y][x]; if (i < 0) continue; g.fillStyle = grid.pal[i]; g.fillRect(x * S, y * S, S - gap, S - gap); } };
  if (!animate || REDUCED) { for (let y = 0; y < grid.h; y++) row(y); return; }
  let y = 0; const step = () => { for (let k = 0; k < 2 && y < grid.h; k++) row(y++); if (y < grid.h) requestAnimationFrame(step); }; step();
}

// 20x16 football, then 15x15 symbols. o orange, p purple, k pink, t peach, w white, d dark plum, g flag green.
const ART = {
  // about me
  football:['....wwwwwww....','..wwwwpppwwww..','.wwwwwpppwwwww.','.wwwwwwpwwwwww.','wwwwwwwwwwwwwww','wppwwwpppwwwppw','pppwwpppppwwppp','pppwwpppppwwppp','wpwwwpppppwwwpw','wwwwwwwwwwwwwww','wwwwwwwwwwwwwww','.wwwppwwwppwww.','.wwpppwwwpppww.','..wwppwwwppww..','....wwwwwww....'],
  book:['...............','...............','.wwwww...wwwww.','wwwwwww.wwwwwww','wwwwwwwwwwwwwww','wpppppwwwpppppw','wwwwwwwwwwwwwww','wpppppwwwpppppw','wwwwwwwwwwwwwww','wppppwwwwppppww','wwwwwwwwwwwwwww','owwwwwwowwwwwwo','ooooooowooooooo','.oooooo.oooooo.','...............'],
  film:['............www','.........wwwppw','......wwwppwwww','...wwwppwwww...','wwwppwwww......','wwwwww.........','wwppwwppwwppwww','wppwwppwwppwwpw','ooooooooooooooo','ooooooooooooooo','ooootttoooooooo','ooootttttoooooo','ooootttoooooooo','ooooooooooooooo','ooooooooooooooo'],
  peaks:['...........oo..','..........oooo.','.....w....oooo.','....www....oo..','...wwwww.......','...wwkww...w...','..kwkkkwk.www..','..kkkkkkkwwwww.','.kkkkkkkkkwpwww','.kkkkkkkkkkpppp','kkkkkkkkkkkpppp','kkkkkkkkkkkkppp','kkkkkkkkkkkkkpp','ttttttttttttttt','ttttttttttttttt'],
  ball:['....................','.......wwwwww.......','.....wwwwwwwwww.....','....wwwwwddwwwww....','....wwwwddddwwww....','...ddwwwddddwwwdd...','...ddwwwwwwwwwwdd...','...dwwwwwwwwwwwwd...','...wwwwwwwwwwwwww...','...wwwddwwwwddwww...','...wwddddwwddddww...','....wwddwwwwddww....','....wwwwwwwwwwww....','.....wwwwddwwww.....','.......wdddww.......','....................'],
  // 15x15 school subjects
  atom:['...............','.kkkk.....wwww.','.k...kk.ww...w.','.k....kww....w.','.k...ww.k....w.','..k..w...kk.w..','..kkw..o..kww..','...w..ooo..w...','..wwk..o..wkk..','..w.kk...ww.k..','.w...kk.ww...k.','.w....wwk....k.','.w...ww.kk...k.','.wwww.....kkkk.','...............'],
  flask:['.....wwwww.....','......w.w......','......w.w......','......w.w......','......w.w......','.....w...w.....','.....w.k.w.....','....w.....w....','....w..k..w....','...wkkkkkkkw...','...wkkpkkkkw...','..wkkkkkkpkkw..','..wkkkkkkkkkw..','.wkkkpkkkkkkkw.','.wwwwwwwwwwwww.'],
  pi:['...............','..oooooooooooo.','.ooooooooooooo.','.ooooooooooooo.','.oo.ooo..ooo...','....ooo..ooo...','....ooo..ooo...','....ooo..ooo...','....ooo..ooo...','...oooo..ooo...','...ooo...ooo...','...ooo...ooo.o.','..oooo...ooooo.','..ooo.....ooo..','...............'],
  screen:['...............','wwwwwwwwwwwwwww','wpppppppppppppw','wpptppppppppppw','wppptpppppppppw','wpppptppppppppw','wppptpppppppppw','wpptppooooppppw','wpppppppppppppw','wwwwwwwwwwwwwww','......www......','......www......','....wwwwwww....','...............','...............'],
  curve:['.......w.......','kk.....w.....kk','kk.....w.....kk','kk.....w.....kk','.kk....w....kk.','.kk....w....kk.','.kk....w....kk.','..kk...w...kk..','..kk...w...kk..','...kk..w..kk...','wwwkkwwwwwkkwww','....kkkwkkk....','.....kkkkk.....','.......w.......','.......w.......'],
  letters:['...............','...oo..........','...oo..........','..oooo.........','..oooo.........','..o..o.........','.oo..oo..www...','.oo..oo.....ww.','.oooooo..wwwww.','.oooooo.ww..ww.','oo....ooww..ww.','oo....ooww..ww.','oo....oo.wwwww.','...............','kkkkkkkkkkkkkkk'],
  mosque:['.......o.......','......oo.......','.......o.......','.......w.......','.o....www....o.','.w...wwwww...w.','.w..wwwwwww..w.','www.wwwwwww.www','.w.wwwwwwwww.w.','.w.ppppppppp.w.','.w.wwwwkwwww.w.','.w.wwwkkkwww.w.','.w.wwkkkkkww.w.','.w.wwkkkkkww.w.','wwwwwkkkkkwwwww'],
  flag:['t..............','twwwppppppppppp','twwwppppppppppp','twwwppppwwppwpp','twwwpppwwppwwwp','twwwppwwppppwpp','twwwppwwppppppp','twwwppwwwpppwpp','twwwpppwwwwwwpp','twwwppppwwwwppp','twwwppppppppppp','t..............','t..............','t..............','t..............'],
  urdu:['...............','............oo.','............oo.','............oo.','............oo.','............oo.','ww.......ww.oo.','ww.......ww.oo.','ww.......ww.oo.','wwwwwwwwwww.oo.','.wwwwwwwww..oo.','...............','....ww.........','....ww.........','kkkkkkkkkkkkkkk'],
  // 15x15 things built and taught
  bot:['...............','......ooo......','.......w.......','...kkkkkkkkk...','..kkwwkkkwwkk..','..kkwpkkkwpkk..','..kkkkkkkkkkk..','..kktttttttkk..','.wwkkkkkkkkkww.','.wwkkkkkkkkkww.','.ww....o....ww.','.......o.......','...............','ttttttttttttttt','...............'],
  solar:['.ooo...........','ooooo..........','ooooo..........','ooooo..........','.ooo...........','..wwwwwwwwwwwww','..wpppwpppwpppw','..wpppwpppwpppw','..wwwwwwwwwwwww','..wpppwpppwpppw','..wpppwpppwpppw','..wwwwwwwwwwwww','........w......','........w......','.....wwwwwww...'],
  tap:['.....ooooo.....','.......o.......','......www......','wwwwwwwwwwww...','wwwwwwwwwwwww..','wwwwwwwwwwwww..','.........wwww..','.........wwww..','...............','..........kk...','..........kk...','.........kkkk..','.........kkkk..','..........kk...','...............'],
  pad:['...............','...............','...............','..wwwwwwwwwww..','.wwwwwwwwwwwww.','wwwpwwwwwwwowww','wwpppwwwwwowoww','wwwpwwwwwwwowww','wwwwwwkkkwwwwww','wwwwwwwwwwwwwww','wwwwww...wwwwww','wwwww.....wwwww','.www.......www.','...............','...............'],
  rover:['...........kk..','.............k.','.........kk..k.','...........k.k.','........w......','........w......','..oooooowooooo.','.oooooooooooooo','.ooppooooooppoo','.oooooooooooooo','.oooooooooooooo','..www......www.','.wwwww....wwwww','.wwwww....wwwww','..www......www.'],
  treb:['.kk............','.kk............','...oo..........','....oo.........','.....oo........','......oo.......','.......oo......','......wwwoo....','......w.w.oo...','.....w...wppp..','.....w...wppp..','....w.....wpp..','....w.....w....','.tttttttttttt..','..oo......oo...'],
  cal:['...............','...............','...w......w....','.ooooooooooooo.','.ooooooooooooo.','.wwwwwwwwwwwww.','.wpwwpwwpwwpww.','.wwwwwwwwwwwww.','.wpwwkwwkwwkww.','.wwwwwwwwwwwww.','.wpwwpwwpwwpww.','.wwwwwwwwwwwww.','...............','...............','...............'],
  horn:['...............','...............','...........ww..','.........wwww..','.......wwwwww.k','.oooowwwwwwww..','.oooowwwwwwww.k','.oooowwwwwwww..','.......wwwwww.k','..oo.....wwww..','..oo.......ww..','..oo...........','...............','...............','...............'],
  grad:['...............','...............','.......k.......','.....kkkkk.....','...kkkkkkkkk...','.kkkkkkkkkkkkk.','...kkkkkkkkk.o.','...w.kkkkk.w.o.','...www.k.www.o.','...wwwwwwwww.o.','...wwwwwwwww.o.','....wwwwwww.ooo','...............','...............','...............'],
  dhol:['.o...........o.','..o.........o..','...o.......o...','....o.....o....','.wwwwwwwwwwwww.','wwwwwwwwwwwwwww','gtgggtgggtgggtg','tgtgtgtgtgtgtgt','gggtgggtgggtggg','ggggggggggggggg','wwwwwwwwwwwwwww','.wwwwwwwwwwwww.','...............','...............','...............'],
  compass:['.....wwwww.....','...ww.....ww...','..w.......o.w..','.w.......oo..w.','.w......ooo..w.','w......ooo....w','w.....ooo.....w','w......w......w','w.....kkk.....w','w....kkk......w','.w..kkk......w.','.w..kk.......w.','..w.k.......w..','...ww.....ww...','.....wwwww.....'],
  talk:['...............','.oooooooo......','oooooooooo.....','oowowowooo.....','oooooooooo.....','oooooooooo.....','.oooooooo......','..oo.wwwwwwww..','..o.wwwwwwwwww.','....wwkwkwkwww.','....wwwwwwwwww.','....wwwwwwwwww.','.....wwwwwwww..','.........ww....','..........w....'],
slides:['.......k.......','kkkkkkkkkkkkkkk','.wwwwwwwwwwwww.','.wwwwwwwwwwwww.','.wwooowwpppppw.','.wooooowwwwwww.','.wooooowppppww.','.wooooowwwwwww.','.wwooowwpppppw.','.wwwwwwwwwwwww.','kkkkkkkkkkkkkkk','......k.k......','.....k...k.....','....k.....k....','...............'],
booth:['...............','.ooowwwooowwwo.','.ooowwwooowwwo.','ooowwwooowwwooo','ooowwwooowwwooo','.o..ww..o..ww..','.k...........k.','.k...oo..w...k.','.k..oooo.ww..k.','.k...oo.wwww.k.','kkkkkkkkkkkkkkk','.kkkkkkkkkkkkk.','.kkkkkkkkkkkkk.','.kkkkkkkkkkkkk.','...............'],
crowd:['...............','......oo.......','.....oooo......','......oo.......','....oooooo.....','...oooooooo....','...............','..ww...ww...ww.','.wwww.wwww.wwww','..ww...ww...ww.','.wwww.wwww.wwww','kk...kk...kk...','kkk.kkkk.kkkk.k','kk...kk...kk...','kkk.kkkk.kkkk.k'],
duo:['...............','...............','...oo.....kk...','..oooo...kkkk..','..oooo...kkkk..','...oo.....kk...','...............','..oooo...kkkk..','.oooooo.kkkkkk.','.ooooowwwkkkkk.','.oooooo.kkkkkk.','.oooooo.kkkkkk.','...............','...............','...............'],
  web:['...............','wwwwwwwwwwwwwww','wowkwtwwwwwwwww','wwwwwwwwwwwwwww','wpppppppppppppw','wppoooooppppppw','wpppppppppppppw','wppttttppkkkppw','wppppppppkkkppw','wppttppppkkkppw','wpppppppppppppw','wwwwwwwwwwwwwww','...............','...............','...............'],
  camera:['...............','...............','.....wwwww.....','....wwwwwww....','.wwwwwwwwwwwww.','wwwwwpppppwwoww','wwwwpkkkkkpwwww','wwwwpkwkkkpwwww','wwwwpkkkkkpwwww','wwwwpkkkkkpwwww','wwwwwpppppwwwww','.wwwwwwwwwwwww.','...............','...............','...............'],
  trail:['..........ooo..','.........ooooo.','.........oowoo.','.........ooooo.','..........ooo..','...........o...','...w.......t...','..www.....tt...','..www....t.....','.ppppp..tt.....','.pppppp.t......','ppppppppptt....','pppppppppppt...','ppppppppppppt..','ppppppppppppppp'],
  shield:['......www......','..wwwwwwwwwww..','..wooooooooow..','..wooooooowow..','..woooooowwow..','..wowooowwoow..','..wowwowwooow..','..woowwwoooow..','..wooowooooow..','...wooooooow...','....wooooow....','.....wooow.....','......wow......','.......w.......','...............'],
  ar:['..wwwwwwwwwww..','..w.........w..','..w....k....w..','..w..kkkkk..w..','..w.okkkkkp.w..','..w.oookppp.w..','..w.ooo.ppp.w..','..w.ooo.ppp.w..','..w..oo.pp..w..','..w...o.p...w..','..w.........w..','..w..ttttt..w..','..w.........w..','..wwwwwowwwww..','...............'],
  pull:['...............','...ww......oo..','..wwww.....oo..','..wwww.....oo..','...ww......oo..','..kkkk.....oo..','.kkkkkk....oo..','.k.kk.k..oooooo','.k.kk.k...oooo.','...kk......oo..','..kkkk.........','..k..k.........','..k..k.........','ttttttttt......','...............'],
  tilt:['.....oooo......','...oo....o.....','..o.....ooo....','.........o.....','......www......','.....wpppw.....','....wpppppw....','...wpppppw.....','..wpppppw......','...wpppw.......','....www........','.....o.........','....ooo.....o..','.....o....oo...','......oooo.....'],
  flame:['.......o.......','......oo.......','......ooo..o...','...o.oooo.oo...','...oooooooooo..','..ooooooooooo..','..oooottooooo..','..ooottttoooo..','..oottwwttooo..','..oottwwwtooo..','...ottwwwtoo...','....otwwtoo....','......ttt......','...............','...............'],
  chat:['...............','.wwwwwwwwwwwww.','wwwwwwwwwwwwwww','wwwwwwwwwwwooww','wwwwwwwwwwoooww','wwoowwwwwooowww','wwooowwwooowwww','wwwooowooowwwww','wwwwooooowwwwww','wwwwwooowwwwwww','.wwwwwwwwwwwww.','...www.........','...ww..........','...w...........','...............'],
  mail:['...............','...............','wwwwwwwwwwwwwww','wpwwwwwwwwwwwpw','wwpwwwwwwwwwpww','wwwpwwwwwwwpwww','wwwwpwwwwwpwwww','wwwwwpwwwpwwwww','wwwwwwpppwwwwww','wwwwwwwwwwwwwww','wwwwwwwwwwwooow','wwwwwwwwwwwooow','wwwwwwwwwwwwwww','...............','...............'],
  mic:['......www......','.....wwwww.....','.....wpwpw.....','.....wwwww.....','o....wpwpw....o','o..k.wwwww.k..o','o..k.wpwpw.k..o','o..k.wwwww.k..o','...k..www..k...','...kk.....kk...','....kkkkkkk....','.......k.......','.......k.......','....kkkkkkk....','...............'],
  agent:['.......o.......','.......w.......','..kkkkkkkkkkk..','.kkkkkkkkkkkkk.','.kkwwkkkkkwwkk.','wkkwpkkkkkwpkkw','wkkwwkkkkkwwkkw','.kkkkkkkkkkkkk.','.kkkkwwwwwkkkk.','..kkkkkkkkkkk..','...............','...........oo..','.......oo.oo...','........ooo....','.........o.....'],
  brush:['............ww.','...........www.','..........www..','.........www...','........www....','.......www.....','......www......','....ttww.......','...ootw........','..oooo.........','..oooo.........','.oooo..........','ooo...kkk...ppp','.....kkkkkkpppp','......kkk...pp.'],
  pages:['....wwwwwwwwww.','....w........w.','....w........w.','.wwwwwwwwww..w.','.wwwwwwwwww..w.','.wooooooowwt.w.','.wooooooowwt.w.','.wwwwwwwwww..w.','.wppppppwwwt.w.','.wwwwwwwwww..w.','.wpppppwwwwwww.','.wwwwwwwwww....','.wkkkwwwwww....','.wwwwwwwwww....','...............'],
  store:['.....wwww......','....wwwwwww....','..wwwwwwwwwwww.','.wwwwwwwwwwwwww','wwwwwwwwwwwwwww','wwwwwowwwkwwwww','wwwwooowwkwwwww','.wwooooowkwwww.','.....o...k.....','.....o...k.....','.....o.kkkkk...','.....o..kkk....','.....o...k.....','...............','...............'],
  globe:['.....ppppp.....','...ppwwpppop...','..pwwwwwppppp..','.pwwwwwpppwwpp.','.pwwwwppppwwwp.','ppwwwppppwwwwwp','pppwwpppppwwwwp','ppppwpppppwwwpp','pppppwwpppwwppp','pppppwwwpppwppp','.ppppwwwppppop.','.ppppwwppppppp.','..pppwppppppp..','...ppppppppp...','.....ppppp.....'],
  rocket:['.......w.......','......www......','......www......','.....wwwww.....','.....wpppw.....','.....wpkpw.....','.....wpppw.....','.....wwwww.....','...o.wwwww.o...','..oo.wwwww.oo..','.ooo.wwwww.ooo.','.ooo.wwwww.ooo.','.oo...ttt...oo.','......ttt......','.......t.......'],
  bag:['.....wwwww.....','.....w...w.....','...ooooooooo...','..ooooooooooo..','..ooooooooooo..','..ooowwwwwooo..','..ooooooooooo..','.ooooooooooooo.','.ootttttttttoo.','.ootkkktkkktoo.','.ootkkktkkktoo.','.ootttttttttto.','.ooooooooooooo.','..ooooooooooo..','...............'],
  wallet:['...............','.........ww....','......wwwkww...','...wwwkkkkkww..','.ppppppppppppp.','ppppppppppppppp','ppppppppppppppp','pppppppppwwwwww','pppppppppwwooow','pppppppppwwooww','pppppppppwwwwww','ppppppppppppppp','.ppppppppppppp.','...............','...............'],
  coin:['.....ttttt.....','...tttooottt...','..ttooooooott..','.ttoowwwwwwwtt.','.towwwwwwwooot.','ttooooooooooott','toowwwwwwwoooot','toooowwwwwwwoot','tooooooooooooot','ttooowwwwwwwott','.towwwwwwwooot.','.ttooooooooott.','..ttooooooott..','...tttooottt...','.....ttttt.....'],
  funnel:['ooo..kkk...ppp.','ooo..kkk...ppp.','ooo..kkk...ppp.','...............','.wwwwwwwwwwwww.','..wwwwwwwwwww..','...wwwwwwwww...','....wwwwwww....','.....wwwww.....','......www......','......www......','......www......','...............','......ooo......','......ooo......'],
  case:['...............','.....wwwww.....','.....w...w.....','.ooooooooooooo.','ooooooooooooooo','ooooooooooooooo','ooooooooooooooo','ttttttwwwtttttt','oooooowwwoooooo','ooooooooooooooo','ooooooooooooooo','ooooooooooooooo','.ooooooooooooo.','...............','...............'],
  box:['.......w.......','.....wwwww.....','...wwwwowwww...','.wwwwoowwwwwww.','kwwoowwwwwwwwpp','kkkwwwwwwwwpppp','kkkkkwwwwpppppp','kkkkkkkwppppppp','kkkkkkkpppppppp','kkkkkkkpppppppp','kkkkkkkpppppppp','.kkkkkkpppppppp','...kkkkppppppp.','.....kkpppp....','.......p.......'],
  target:['.......k.......','....wwwkwww....','..www..k..www..','..w....k....w..','.ww..wwwww..ww.','.w..ww...ww..w.','.w..w..o..w..w.','kkkkk.ooo.kkkkk','.w..w..o..w..w.','.w..ww...ww..w.','.ww..wwwww..ww.','..w....k....w..','..www..k..www..','....wwwkwww....','.......k.......'],
  traces:['wwwwwwwwwwwwwww','w.............w','w.p.p.p.p.p.p.w','w.............w','w.p.p.oooo.p..w','w.....oooo....w','w.p.p.oooo.p..w','w.....oooo....w','w.p.p.p.p.p.p.w','w.............w','w.p.p.p.p.p.p.w','w.............w','wwwwwwwwwwwwwww','...............','...............'],
  lens:['....wwwww......','..www...www....','..w.......w....','.ww...o...ww...','.w....o....w...','.w..ooooo..w...','.w....o....w...','.ww...o...ww...','..w.......w....','..www...wwww...','....wwwww.kkk..','...........kkk.','............kkk','.............kk','...............'],
  eye:['...............','...............','...............','....wwwwwww....','..wwwwwwwwwww..','.wwwwpppppwwww.','wwwwppkkkppwwww','wwwwpkkdwkpwwww','wwwwpkkddkpwwww','wwwwppkkkppwwww','.wwwwpppppwwww.','..wwwwwwwwwww..','....wwwwwww....','...............','...............'],
  pose:['......www......','......www......','......www......','.......o.......','.k....ooo....k.','..oo.oo.oo.oo..','...ko..o..ok...','.......o.......','.......o.......','......ooo......','.....oo.oo.....','.....k...k.....','.....o...o.....','....oo...oo....','....k.....k....'],
  bolt:['.........oo....','........ooo....','.......ooo.....','......oooo.....','.....oooo......','....oooo.......','...ooooooooo...','..ooooooooo....','......oooo.....','.....oooo......','.....ooo.......','....ooo........','....oo.........','...oo..........','...o...........'],
  fit:['..w.......w....','.wwwwwwwwwwwww.','.wwwwwwwwwwwww.','.wkkkwwpppwoow.','.wkkkwwpppwoow.','.wkkkwwpppwwww.','.wwwwwwwwwwwww.','.wooowwkkkwppw.','.wooowwkkkwppw.','.wwwwwwwwwwwww.','.wpppwwooowkkw.','.wpppwwooowkkw.','.wwwwwwwwwwwww.','...............','...............'],
  star:['.......o.......','......ooo......','......ooo......','.....ooooo.....','.....ooooo.....','oooooowwooooooo','.oooowwooooooo.','..ooowooooooo..','...ooooooooo...','...ooooooooo...','...ooooooooo...','..ooooo.ooooo..','..ooo.....ooo..','.oo.........oo.','...............'],
  rank:['......ooo......','.......oo......','.......oo......','.......oo......','......wwww.....','.....wwwwww....','.....wwwwww....','kkkk.wwwwww....','kkkkkwwwwww....','kkkkkwwwwwwpppp','kkkkkwwwwwwpppp','kkkkkwwwwwwpppp','kkkkkwwwwwwpppp','kkkkkwwwwwwpppp','...............'],
  file:['.wwwwww........','.wwwwwww.......','.wggwggw.......','.wwggwww.ooo...','.wwggwww..ooo..','.wggwggwoooooo.','.wwwwwww..ooo..','.wwwwwww.ooo...','.......wwwwwww.','.......wwwwwwww','.......wkkwkkww','.......wkwkkwkw','.......wkkwkwkw','.......wkwwkkww','.......wwwwwwww'],
  palette:['....wwwwwww....','..wwwwwwwwwww..','.wwwoowwwkkwww.','.wwwoowwwkkwww.','wwwwwwwwwwwwwww','wppwwwwwwwwwggw','wppwwwwwwwwwggw','wwwwwwwwwwwwwww','wwttwwwww..wwww','wwttwwww....ww.','.wwwwwww....w..','.wwwwwwww......','..wwwwwwww.....','....wwwwww.....','...............'],
  gear:['......www......','..w...www...w..','.wwwwwwwwwwwww.','..wwwwwwwwwww..','...wwwpppwww...','..wwwp...pwww..','wwwwp..o..pwwww','wwwwp.ooo.pwwww','wwwwp..o..pwwww','..wwwp...pwww..','...wwwpppwww...','..wwwwwwwwwww..','.wwwwwwwwwwwww.','..w...www...w..','......www......'],
  prompt:['...............','wwwwwwwwwwwwwww','wowkwtwwwwwwwww','wwwwwwwwwwwwwww','w.............w','w.o...........w','w..o..........w','w...o.........w','w..o..........w','w.o...kkkkk...w','w.............w','wwwwwwwwwwwwwww','...............','...............','...............'],
  tiger:['.oo.........oo.','oooo.......oooo','oowooooooooowoo','.oooodooodoooo.','.ooooodododooo.','.ooodoooodoooo.','.oowwoooooowwo.','.oowdooooodwoo.','.ooooooooooooo.','ddooowwwwwooodd','.ooowwwdwwwooo.','dd.owwwwwwwo.dd','...owwdddwwo...','....owwwwwo....','.....ooooo.....'],
  medal:['.ppp.......ppp.','..ppp.....ppp..','..pppp...pppp..','...pppp.pppp...','....ppppppp....','.....ooooo.....','...ooooooooo...','..ooowwwwwooo..','..oowwoowwwoo..','.ooowwwowwwooo.','.ooowwwowwwooo.','..oowwooowwoo..','..ooowwwwwooo..','...ooooooooo...','.....ooooo.....'],
  chip:['...k..k..k..k..','...k..k..k..k..','.wwwwwwwwwwwww.','.wpppppppppppw.','kwpppppppppppwk','.wpppooooopppw.','.wpppooooopppw.','kwpppoowoopppwk','.wpppooooopppw.','.wpppooooopppw.','kwpppppppppppwk','.wpppppppppppw.','.wwwwwwwwwwwww.','...k..k..k..k..','...k..k..k..k..'],
  hall:['.......o.......','......ooo......','.....ooooo.....','....ooooooo....','...ooooooooo...','..ooooooooooo..','.ooooooooooooo.','..wwwwwwwwwww..','..wkkwwwwwkkw..','..wkkwwwwwkkw..','..wwwwwwwwwww..','..wkkwpppwkkw..','..wkkwpppwkkw..','..wwwwpppwwww..','.ttttttttttttt.'],
  whale:['.......kk......','.......kk......','....kk.kk......','....kk.kk.kk...','.kk.kk.kk.kk...','.kk.kk.kk.kk.w.','.............ww','wwwwwwwwwwwwwww','wwwwwwwwwwwwww.','wwdwwwwwwwwww..','.wwwwwwwwwwww..','..wwwwwwwwww...','...wwwwwww.....','p.pp.pp.pp.pp.p','.p..p..p..p..p.']
};
function iconGrid(name) {
  const keys = { o: css('--a'), p: css('--b'), k: css('--pop'), t: css('--text'), w: '#ffffff', d: css('--c'), g: '#0b7a3e' };
  const ids = Object.keys(keys), rows = ART[name];
  return { w: rows[0].length, h: rows.length, pal: Object.values(keys), px: rows.map(r => [...r].map(c => ids.indexOf(c))) };
}
