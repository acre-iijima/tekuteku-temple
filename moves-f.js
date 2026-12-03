// 派手な動き 第6弾（moves-f）。window.MoreMoves に足していく
// 空・宇宙・天気・自然現象と、とても大きなシュールな変身 30種。名前は f- ではじめる
// おまけの絵のクラスは mvx-f- 、キーフレームは kff- ではじめる（ほかとぶつからないように）。CSS は moves-f.css
window.MoreMoves = window.MoreMoves || [];
(function () {
  'use strict';
  const MM = window.MoreMoves;
  const INK = '#2b2b2b';
  const POP = ['#ff9fbb', '#ffd94a', '#8fe8c8', '#8fd0ff', '#ffa95e', '#c9a7ff'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const S = (v) => (v / 1000).toFixed(2) + 's';
  const r0 = (v) => Math.round(v);
  const byId = (id) => document.getElementById(id);
  const poseSvg = (n) => ((window.Poses && (window.Poses[n] || window.Poses.sit)) || { svg: '' }).svg;
  const mini = (pose = 'sit', cls = '') => `<svg class="cat mvx-cat ${cls}" viewBox="0 0 240 200">${poseSvg(pose)}</svg>`;
  // CSS の値を、動きのあいだだけ入れる
  function vars(el, o, ms) {
    if (!el) return;
    Object.keys(o).forEach((k) => el.style.setProperty(k, o[k]));
    setTimeout(() => Object.keys(o).forEach((k) => el.style.removeProperty(k)), ms + 40);
  }
  const catVars = (o, ms) => vars(byId('catBtn'), o, ms);
  const sv = (vb, inner, par = '') => `<svg viewBox="${vb}"${par ? ` preserveAspectRatio="${par}"` : ''}>${inner}</svg>`;
  const P = (d, fill = 'none', sw = 3.5, ex = '') => `<path d="${d}" fill="${fill}"${/(^|\s)stroke="/.test(ex) ? '' : ` stroke="${INK}"`} stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${ex}/>`;
  const C = (x, y, r, fill, sw = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
  const E = (x, y, rx, ry, fill, sw = 3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
  // 時間 t（0〜1、動きの長さに対して）に出てくる SVG のまとまり
  const Q = (t, inner, cls = '') => `<g class="q ${cls}" style="--t:${t}">${inner}</g>`;
  // ステージいっぱいの景色（ステージの中、ねこのうしろ）
  const full = (K, cls, html = '', style = '') => K.add('mvx-f-full ' + cls, html, style);
  const scene = (inner) => sv('0 0 360 280', inner, 'xMidYMax slice');
  const VW = () => window.innerWidth, VH = () => window.innerHeight;
  // 画面の上のほう（ステージより上）の、大きなものの置き場所
  const skySpot = (G, k = 0.34) => { const r = Math.max(54, Math.min(VW() * k, 150, G.py * 0.47)); return { r, x: VW() / 2, y: Math.max(r + 6, G.py * 0.5) }; };
  const box = (m) => `left:${r0(m.x - m.r)}px;top:${r0(m.y - m.r)}px;width:${r0(m.r * 2)}px;height:${r0(m.r * 2)}px`;
  const def = (name, pose, ms, fn) => MM.push({ name: 'f-' + name, pose, ms, big: true, extras: (K) => fn(K, K.G, ms) });
  // 夜空の星（SVG の中）
  const starDots = (n, h = 200, w = 360) => { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${r0(rnd(0, w))}" cy="${r0(rnd(0, h))}" r="${rnd(0.8, 2.4).toFixed(1)}" fill="${pick(['#fff', '#fff6c2', '#ffd94a'])}"/>`; return s; };
  const HILL = (fill, y = 236) => P(`M-10 ${y} Q90 ${y - 24} 180 ${y - 6} T370 ${y - 4} V290 H-10 Z`, fill);
  const night = (K, extra = '') => { K.back('#1b1d48', 0.85); return full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#2a2d6b"/>${starDots(34)}${extra}${HILL('#3b3f7a')}`)); };
  const say = (K, G, t, x, y, d, c, s, r) => K.word(t, x, y, d, c, s, r);
  // てんぷるの顔の点（集まって顔になるもの用。cx,cy を中心に、半径 r）
  const facePts = (cx, cy, r) => {
    const p = [];
    for (let i = 0; i < 20; i++) { const a = Math.PI * 2 * i / 20; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.82]); }
    [[-0.8, -0.55], [-0.62, -1.25], [-0.3, -0.78], [0.3, -0.78], [0.62, -1.25], [0.8, -0.55]].forEach(([a, b]) => p.push([cx + a * r, cy + b * r]));
    [[-0.38, -0.08], [0.38, -0.08], [0, 0.18], [-0.18, 0.36], [0.18, 0.36], [-0.75, 0.15], [0.75, 0.15]].forEach(([a, b]) => p.push([cx + a * r, cy + b * r]));
    return p;
  };
  // あちこちから集まって、形になって、また散る
  const gather = (K, html, pts, from, to, cls) => pts.forEach(([x, y], i) => {
    const [x0, y0] = from(i), [x2, y2] = to(i);
    K.fixed('mvx-f-gather ' + cls, html, `left:${r0(x)}px;top:${r0(y)}px;--x0:${r0(x0 - x)}px;--y0:${r0(y0 - y)}px;--x2:${r0(x2 - x)}px;--y2:${r0(y2 - y)}px`);
  });
  const FISH = (c) => sv('0 0 60 30', `${P('M6 15 Q22 1 42 15 Q22 29 6 15 Z', c, 3)}${P('M42 15 L56 4 L54 26 Z', c, 3)}<circle cx="15" cy="13" r="2.6" fill="${INK}"/>${P('M26 9 Q30 15 26 21', 'none', 2.2)}`);
  const BIRD = sv('0 0 30 14', P('M2 10 Q8 2 15 10 Q22 2 28 10', 'none', 3));
  const CLOUD = sv('0 0 200 80', P('M14 74 Q-4 56 22 46 Q20 18 52 22 Q66 0 96 12 Q124 -2 140 22 Q176 16 176 46 Q204 54 186 74 Z', '#fff', 4));

  // ---------------- 1. 月がてんぷるの顔になる ----------------
  def('moonface', 'tsukimi', 4600, (K, G, ms) => {
    night(K, P('M300 250 Q296 200 306 170 M312 250 Q316 206 330 184 M290 250 Q280 214 266 196', 'none', 3, ' stroke="#c9b98a"'));
    const m = skySpot(G);
    const face = `${C(0, 0, 80, '#fff6c2', 4)}<circle cx="-34" cy="38" r="9" fill="#efe2a8"/><circle cx="40" cy="-44" r="6" fill="#efe2a8"/><circle cx="46" cy="30" r="12" fill="#efe2a8"/>`
      + Q(0.2, P('M-66 -40 L-60 -100 L-20 -74 Z M66 -40 L60 -100 L20 -74 Z', '#fff6c2', 4) + P('M-56 -50 L-54 -84 L-32 -70 Z M56 -50 L54 -84 L32 -70 Z', '#ffc4d6', 0, ' stroke="none"'))
      + Q(0.3, '<ellipse cx="0" cy="-48" rx="16" ry="12" fill="#f6c9a0"/><ellipse cx="-34" cy="-6" rx="22" ry="17" fill="#c7cde6"/><ellipse cx="34" cy="-6" rx="22" ry="17" fill="#c7cde6"/>')
      + Q(0.38, P('M-44 -6 Q-34 4 -24 -6 M24 -6 Q34 4 44 -6', 'none', 4), 'mvx-f-shut')
      + Q(0.6, `<g class="mvx-f-wink">${C(-34, -6, 7, INK, 0)}<circle cx="-31" cy="-9" r="2.4" fill="#fff"/></g>${C(34, -6, 7, INK, 0)}<circle cx="37" cy="-9" r="2.4" fill="#fff"/>`)
      + Q(0.45, `${P('M-6 16 L6 16 L0 23 Z', '#f2a7b2', 2.5)}${P('M0 23 Q-6 34 -14 28 M0 23 Q6 34 14 28', 'none', 3.5)}`)
      + Q(0.52, P('M-48 18 L-96 10 M-48 28 L-94 34 M48 18 L96 10 M48 28 L94 34', 'none', 3) + '<ellipse cx="-50" cy="30" rx="10" ry="5" fill="#ff9fbb" opacity=".6"/><ellipse cx="50" cy="30" rx="10" ry="5" fill="#ff9fbb" opacity=".6"/>');
    K.fixed('mvx-f-skyobj mvx-f-moon', sv('-110 -110 220 220', face), box(m));
    K.stars(14, ms * 0.7, [4, 96, 5, 60]);
    say(K, G, 'じーっ', 14, G.bb + 20, ms * 0.62, '#fff6c2', 24, -6);
    say(K, G, 'パチッ', G.sw - 110, G.bb + 50, ms * 0.8, '#ffd94a', 26, 8);
  });

  // ---------------- 2. てんぷる座 ----------------
  def('constellation', 'telescope', 4600, (K, G, ms) => {
    night(K);
    const W = VW(), top = 8, H = Math.max(140, G.py - 12);
    const pts = [[22, 34], [20, 13], [27, 0], [35, 10], [46, 10], [53, 0], [58, 14], [56, 34], [64, 40], [82, 48], [90, 68], [60, 72], [30, 70], [22, 34]];
    const tail = [[90, 68], [97, 50], [93, 32], [99, 22]];
    const k = Math.min(W * 0.84 / 100, H / 76), ox = W / 2 - 50 * k, oy = top + (H - 72 * k) / 2;
    const xy = ([x, y]) => [ox + x * k, oy + y * k];
    const line = (a) => 'M' + a.map((p) => xy(p).map((v) => v.toFixed(1)).join(' ')).join(' L');
    let st = '';
    pts.slice(0, -1).concat(tail.slice(1), [[34, 24], [48, 24]]).forEach((p, i) => { const [x, y] = xy(p); st += `<g class="q mvx-f-tw" style="--t:${(0.06 + i * 0.012).toFixed(3)}"><path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5 Z" fill="#fff6c2" stroke="#ffd94a" stroke-width="1.5"/></g>`; });
    K.fixed('mvx-f-skyobj mvx-f-const', `<svg viewBox="0 0 ${W} ${r0(top + H)}" width="${W}" height="${r0(top + H)}"><g class="mvx-f-lines"><path pathLength="1" d="${line(pts)}"/><path pathLength="1" d="${line(tail)}"/></g>${st}</svg>`, `left:0;top:0;width:${W}px`);
    K.fixed('mvx-f-label', 'てんぷる座', `left:${r0(W / 2)}px;top:${r0(oy + 74 * k)}px`);
    say(K, G, 'つながった…', 14, G.bb + 10, ms * 0.5, '#fff6c2', 22, -6);
  });

  // ---------------- 3. 太陽のあくび ----------------
  def('sunyawn', 'yawn', 4400, (K, G, ms) => {
    K.back('#ffd9a0', 0.7);
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#ffe9b8"/>${HILL('#bfe7a8', 240)}${P('M-10 262 Q120 240 240 256 T370 250 V290 H-10 Z', '#9fd88a')}`));
    K.fixed('mvx-f-dusk', '', '');
    const m = skySpot(G, 0.3);
    let rays = ''; for (let i = 0; i < 12; i++) rays += `<path d="M-9 -86 L0 -112 L9 -86 Z" transform="rotate(${i * 30})" fill="#ffa95e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    const sun = `<g class="mvx-f-rays">${rays}</g>${C(0, 0, 76, '#ffd94a', 4)}<ellipse cx="-44" cy="22" rx="12" ry="6" fill="#ff9f7a" opacity=".7"/><ellipse cx="44" cy="22" rx="12" ry="6" fill="#ff9f7a" opacity=".7"/>`
      + `<g class="mvx-f-sopen">${C(-28, -12, 6, INK, 0)}${C(28, -12, 6, INK, 0)}</g>`
      + `<g class="mvx-f-sshut">${P('M-40 -14 Q-28 -2 -16 -14 M16 -14 Q28 -2 40 -14', 'none', 4)}</g>`
      + `<g class="mvx-f-mouth"><ellipse cx="0" cy="26" rx="20" ry="26" fill="#c0504d" stroke="${INK}" stroke-width="4"/><ellipse cx="0" cy="40" rx="11" ry="8" fill="#ff9fbb"/></g>`;
    K.fixed('mvx-f-skyobj mvx-f-sun', sv('-120 -120 240 240', sun), box(m));
    ['ふあ', 'ぁ', 'ぁ…'].forEach((t, i) => K.fixed('mvx-word mvx-f-top', t, `left:${r0(Math.min(VW() - 60, m.x + m.r * 0.7 + i * 22))}px;top:${r0(m.y + m.r * 0.3 + i * 16)}px;color:#fff6c2;font-size:26px;--r:8deg;animation-delay:${S(ms * 0.3 + i * 140)}`));
    for (let i = 0; i < 3; i++) K.fixed('mvx-f-zzz', 'Z', `left:${r0(m.x + m.r * 0.5)}px;top:${r0(m.y - m.r * 0.6)}px;animation-delay:${S(ms * 0.68 + i * 300)};font-size:${22 + i * 6}px`);
    say(K, G, 'うつった…', 14, G.bb + 16, ms * 0.6, '#ffa95e', 22, -6);
  });

  // ---------------- 4. 潮がひっぱる ----------------
  const SHELL = sv('0 0 40 32', `${P('M4 28 Q20 -6 36 28 Z', '#ffc4d6', 3)}${P('M20 28 L20 6 M12 28 L16 10 M28 28 L24 10', 'none', 2.2)}`);
  const STAR5 = sv('0 0 40 40', P('M20 3 L25 15 L38 16 L28 24 L31 37 L20 30 L9 37 L12 24 L2 16 L15 15 Z', '#ffa95e', 3));
  const CRAB = sv('0 0 56 40', `${P('M10 30 L2 36 M14 32 L8 39 M46 30 L54 36 M42 32 L48 39', 'none', 3)}${E(28, 26, 18, 11, '#ff6b6b', 3)}${P('M14 18 Q4 8 10 2 Q16 8 14 14 M42 18 Q52 8 46 2 Q40 8 42 14', '#ff6b6b', 3)}${C(22, 14, 3.5, '#fff', 2)}${C(34, 14, 3.5, '#fff', 2)}`);
  def('tide', 'komari', 4600, (K, G, ms) => {
    K.back('#bfe6ff', 0.6);
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#d9f2ff"/><rect y="200" width="360" height="80" fill="#f6e3b4"/>${P('M0 200 Q90 194 180 200 T360 200', 'none', 3)}`));
    const m = skySpot(G, 0.2);
    K.fixed('mvx-f-skyobj mvx-f-pullmoon', sv('-60 -60 120 120', `${C(0, 0, 48, '#fff6c2', 4)}${P('M-22 -4 Q-14 4 -6 -4 M6 -4 Q14 4 22 -4', 'none', 3.5)}${P('M-8 18 Q0 24 8 18', 'none', 3)}`), box(m));
    K.fixed('mvx-f-sea', '<i></i>', '');
    const ground = G.y + G.h * 0.94;
    [[SHELL, 0.12, 34], [STAR5, 0.8, 38], [SHELL, 0.9, 26], [CRAB, 0.24, 52]].forEach(([h, fx, w], i) => K.add('mvx-f-left' + (i === 3 ? ' mvx-f-crab' : ''), h, `left:${r0(G.sw * fx - w / 2)}px;top:${r0(ground - w * 0.7)}px;width:${w}px;animation-delay:${S(ms * (0.62 + i * 0.04))}`));
    say(K, G, 'ザザーン', 14, G.bb + 10, ms * 0.14, '#8fd0ff', 28, -8);
    say(K, G, 'ひっぱられる…', G.sw - 190, G.bb + 60, ms * 0.36, '#fff', 22, 6);
  });

  // ---------------- 5. 山脈になって寝ている、大きなてんぷる ----------------
  def('mountaincat', 'flag', 4800, (K, G, ms) => {
    K.back('#cdeeff', 0.6);
    let trees = ''; for (let i = 0; i < 12; i++) { const x = r0(40 + i * 17 + rnd(-5, 5)), y = r0(214 + Math.sin(i) * 8); trees += P(`M${x} ${y - 14} L${x + 6} ${y} L${x - 6} ${y} Z`, '#5fae74', 2); }
    const mt = `<g class="mvx-f-breath">${P('M-10 256 Q10 150 90 128 Q170 108 230 130 L246 70 L268 108 L292 108 L314 64 L328 124 Q356 160 370 256 Z', '#a9c7a0', 4)}${P('M246 70 L256 90 L250 88 L242 92 Z M314 64 L322 88 L314 84 L308 90 Z', '#fff', 2.5)}${P('M262 150 Q272 160 282 150 M300 150 Q310 160 320 150', 'none', 4)}${P('M286 170 L294 170 L290 175 Z', '#f2a7b2', 2)}${P('M60 200 Q110 176 170 190', 'none', 3, ' opacity=".5"')}${trees}</g>${P('M-10 262 Q60 240 140 252 Q200 262 250 246 Q300 236 370 246', 'none', 9, ' stroke="#8fd0ff"')}`;
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#e6f6ff"/>${P('M-10 190 L40 140 L90 180 L140 130 L200 188 Z', '#d3e3f0', 3, ' opacity=".7"')}<g transform="translate(30 62) scale(.78)">${mt}</g><rect y="256" width="360" height="30" fill="#bfe7a8"/>`));
    for (let i = 0; i < 3; i++) K.add('mvx-f-cloudpass', CLOUD, `top:${r0(G.bb + 10 + i * 34)}px;width:${80 + i * 20}px;animation-delay:${S(-i * 1300)}`);
    for (let i = 0; i < 3; i++) K.add('mvx-f-zzz', 'Z', `left:${r0(G.sw * 0.84)}px;top:${r0(G.sh * 0.42)}px;animation-delay:${S(ms * 0.35 + i * 500)};font-size:${20 + i * 6}px`);
    say(K, G, 'この山…', 14, G.bb + 14, ms * 0.3, '#fff', 24, -6);
    say(K, G, 'すぅ…', G.sw - 100, G.bb + 70, ms * 0.6, '#c9a7ff', 22, 6);
  });

  // ---------------- 6. 魚の雨 ----------------
  const FC = ['#8fd0ff', '#ffa95e', '#ff9fbb', '#c9a7ff', '#8fe8c8', '#ffd94a'];
  def('fishrain', 'umbrella', 4400, (K, G, ms) => {
    K.back('#c9d3e6', 0.75);
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#dfe6f2"/>${P('M-20 40 Q0 0 50 20 Q80 -10 120 16 Q160 -6 200 18 Q240 -4 270 20 Q320 0 380 36 V-10 H-20 Z', '#b7c2d8', 4)}${HILL('#c4d9b0', 248)}`));
    K.rain(36, () => FISH(pick(FC)), { parent: document.body, cls: 'mvx-fixed', delay0: ms * 0.08, delayMax: ms * 0.6, dur: [1100, 1700], size: [34, 62] });
    for (let i = 0; i < 6; i++) K.add('mvx-f-flop', FISH(pick(FC)), `left:${r0(rnd(0.02, 0.86) * G.sw)}px;top:${r0(G.sh - rnd(30, 44))}px;width:${r0(rnd(36, 50))}px;animation-delay:${S(ms * rnd(0.25, 0.6))}`);
    say(K, G, 'ピチピチ', 14, G.bb + 20, ms * 0.3, '#8fd0ff', 28, -8);
    say(K, G, 'さかな…?', G.sw - 140, G.bb + 60, ms * 0.55, '#fff', 24, 8);
  });

  // ---------------- 7. 牛乳の滝 ----------------
  def('milkfall', 'milk', 4600, (K, G, ms) => {
    K.back('#fff3d6', 0.6);
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#cdeeff"/>${P('M-10 120 L40 96 L70 120 Z M290 130 L330 92 L370 130 Z', '#b7d6c3', 3)}${HILL('#bfe7a8', 246)}`));
    const cx = G.cx, wf = Math.min(110, G.w * 0.5);
    K.fixed('mvx-f-carton', sv('0 0 120 110', `<g transform="rotate(150 60 55)">${P('M30 20 H90 V100 H30 Z', '#fff', 4)}${P('M30 20 L44 4 H76 L90 20 Z', '#8fd0ff', 3.5)}${P('M30 54 H90 V82 H30 Z', '#8fd0ff', 3)}</g>`), `left:${r0(G.px + cx - 80)}px;top:-30px;width:160px`);
    K.fixed('mvx-f-fall', '', `left:${r0(G.px + cx - wf / 2)}px;top:50px;width:${r0(wf)}px;height:${r0(Math.max(0, G.py - 50))}px`);
    K.add('mvx-f-fall mvx-f-falls', '', `left:${r0(cx - wf / 2)}px;top:0;width:${r0(wf)}px;height:${r0(G.sh - 30)}px`);
    K.add('mvx-f-bowl', sv('0 0 300 90', `${P('M6 20 Q150 34 294 20 Q280 86 150 88 Q20 86 6 20 Z', '#ff9fbb', 4)}<ellipse cx="150" cy="20" rx="144" ry="14" fill="#fffdf8" stroke="${INK}" stroke-width="4"/>${P('M60 50 Q150 62 240 50', 'none', 3, ' stroke="#fff" opacity=".7"')}`), `left:${r0(G.sw / 2 - Math.min(G.sw * 0.48, 200))}px;width:${r0(Math.min(G.sw * 0.96, 400))}px;top:${r0(G.sh - 68)}px`);
    for (let i = 0; i < 6; i++) K.puffs(cx, G.sh - 60, 3, ms * (0.18 + i * 0.1), 70);
    say(K, G, 'ドドドド', 14, G.bb + 20, ms * 0.2, '#fff', 28, -8);
    say(K, G, 'ミルクの滝', G.sw - 150, G.bb + 70, ms * 0.5, '#8fd0ff', 24, 6);
  });

  // ---------------- 8. 耳の生えた森 ----------------
  const EAR = (x, c, k) => `<g class="mvx-f-twitch${k ? ' mvx-f-tw2' : ''}">${P(`M${x} 34 L${x + (k ? 4 : -4)} 6 L${x + (k ? -18 : 18)} 20 Z`, c, 3.5)}</g>`;
  const TREE = (c) => sv('0 0 80 120', `${P('M34 120 Q40 90 36 70 H44 Q40 90 46 120 Z', '#b07a52', 3)}${Q(0.36, EAR(14, c, 0) + EAR(66, c, 1))}${P('M40 14 Q74 14 74 48 Q76 80 40 80 Q4 80 6 48 Q6 14 40 14 Z', c, 3.5)}${Q(0.6, `${P('M24 46 Q30 52 36 46 M44 46 Q50 52 56 46', 'none', 3)}${P('M36 58 L44 58 L40 62 Z', '#f2a7b2', 2)}`)}`);
  def('earforest', 'stare', 4600, (K, G, ms) => {
    K.back('#d8f2d0', 0.6);
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#e4f7ff"/>${HILL('#bfe7a8', 238)}`));
    const cs = ['#7fcf8a', '#5fae74', '#a3dc8e', '#8fe8c8'];
    [[0.02, 0.7, 1], [0.2, 0.55, 1], [0.66, 0.6, 1], [0.84, 0.75, 1], [0.38, 0.42, 1], [-0.06, 0.95, 4], [0.8, 1, 4]].forEach(([fx, sc, z], i) => {
      const w = r0(G.sw * 0.32 * sc), h = r0(w * 1.5);
      K.add('mvx-f-tree', TREE(cs[i % 4]), `left:${r0(G.sw * fx)}px;top:${r0(G.sh - h - 6 + (z > 1 ? 14 : 0))}px;width:${w}px;z-index:${z === 1 ? 2 : 4};animation-delay:${S(ms * (0.04 + i * 0.03))}`);
    });
    say(K, G, 'ピクッ', 14, G.bb + 20, ms * 0.38, '#ffd94a', 28, -8);
    say(K, G, '…きいてる', G.sw - 140, G.bb + 70, ms * 0.62, '#fff', 22, 6);
  });

  // ---------------- 9. 雲をふみふみ ----------------
  def('cloudknead', 'kumo', 4400, (K, G, ms) => {
    K.back('#bfe6ff', 0.7);
    full(K, 'mvx-f-sky', scene('<rect width="360" height="280" fill="#9fd8ff"/><rect y="140" width="360" height="140" fill="#c4eaff"/>'));
    for (let i = 0; i < 5; i++) K.add('mvx-f-cloudpass', CLOUD, `top:${r0(rnd(G.bb, G.sh * 0.6))}px;width:${r0(rnd(70, 130))}px;animation-delay:${S(-rnd(0, 4000))}`);
    for (let i = 0; i < 4; i++) K.add('mvx-f-bird', BIRD, `left:-40px;top:${r0(G.bb + 10 + i * 18)}px;--bx:${r0(G.sw + 80)}px;animation-delay:${S(ms * 0.2 + i * 160)}`);
    K.rain(26, '<i class="mvx-f-drop"></i>', { parent: document.body, cls: 'mvx-fixed', delay0: ms * 0.3, delayMax: ms * 0.5, dur: [700, 1100], size: [8, 12] });
    say(K, G, 'ふみふみ', 14, G.bb + 20, ms * 0.12, '#fff', 26, -8);
    say(K, G, 'ぎゅっ', G.sw - 110, G.bb + 60, ms * 0.4, '#8fd0ff', 26, 8);
    say(K, G, '雨になった…', 20, G.sh - 90, ms * 0.66, '#fff', 22, -4);
  });

  // ---------------- 10. 月をほどく ----------------
  def('moonyarn', 'yarn', 4600, (K, G, ms) => {
    night(K);
    const m = skySpot(G, 0.24);
    const YB = (r) => `${C(0, 0, r, '#ffe58a', 4)}${P(`M${-r * 0.9} ${-r * 0.3} Q0 ${-r * 0.65} ${r * 0.9} ${-r * 0.3} M${-r} ${r * 0.1} Q0 ${-r * 0.25} ${r} ${r * 0.1} M${-r * 0.85} ${r * 0.5} Q0 ${r * 0.15} ${r * 0.85} ${r * 0.5} M${-r * 0.45} ${-r * 0.88} Q${-r * 0.7} 0 ${-r * 0.42} ${r * 0.9}`, 'none', 2.5, ' stroke="#e0b94a"')}`;
    K.fixed('mvx-f-skyobj mvx-f-ymoon', sv('-60 -60 120 120', YB(50)), box(m));
    const x1 = m.x, y1 = m.y, x2 = G.px + G.x + G.w * 0.8, y2 = G.py + G.y + G.h * 0.36;
    K.fixed('mvx-f-thread', `<svg width="${VW()}" height="${r0(y2 + 4)}"><path d="M${r0(x1)} ${r0(y1)} Q${r0((x1 + x2) / 2 + 50)} ${r0((y1 + y2) / 2)} ${r0(x2)} ${r0(y2)}"/></svg>`, 'left:0;top:0');
    K.inBtn('mvx-f-yball', sv('-30 -30 60 60', YB(26)), '');
    say(K, G, 'するする…', 14, G.bb + 20, ms * 0.28, '#ffe58a', 24, -6);
    say(K, G, '…新月', G.sw - 120, G.bb + 70, ms * 0.72, '#fff', 24, 8);
  });

  // ---------------- 11. 霧の中の大きな影 ----------------
  def('fog', 'tantei', 4400, (K, G, ms) => {
    K.back('#e8ecf2', 0.8);
    K.fixed('mvx-f-fogwall', '', '');
    const s = Math.min(VW() * 1.15, 460);
    K.fixed('mvx-f-shade', mini('sit') + '<i></i><i></i>', `left:${r0(VW() / 2 - s / 2)}px;top:${r0(G.py + G.sh - s * 0.86)}px;width:${r0(s)}px`);
    for (let i = 0; i < 20; i++) { const w = rnd(140, 260); K.fixed('mvx-f-fogp', '', `left:${r0(rnd(-0.3, 0.9) * VW())}px;top:${r0(rnd(0, 1) * VH() - w / 3)}px;width:${r0(w)}px;height:${r0(w * 0.6)}px;--fx:${r0(rnd(40, 120) * (i % 2 ? 1 : -1))}px;animation-delay:${S(rnd(0, ms * 0.25))}`); }
    say(K, G, 'もや…', 14, G.bb + 20, ms * 0.1, '#9aa8cc', 26, -6);
    say(K, G, '…だれ?', G.sw - 110, G.bb + 60, ms * 0.6, '#fff', 26, 8);
  });

  // ---------------- 12. スノードーム ----------------
  def('snowglobe', 'yukidama', 4400, (K, G, ms) => {
    K.back('#dbe9ff', 0.7);
    const house = (x, c) => `${P(`M${x} 250 V218 H${x + 34} V250 Z`, '#fff6e0', 3)}${P(`M${x - 6} 220 L${x + 17} 198 L${x + 40} 220 Z`, c, 3)}${P(`M${x + 12} 250 V236 H${x + 22} V250`, '#ffd94a', 2.5)}`;
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#3c4f8f"/>${starDots(14, 140)}${house(20, '#ff9fbb')}${house(300, '#8fd0ff')}${P('M-10 250 Q180 230 370 250 V290 H-10 Z', '#fff', 3.5)}`));
    const d = Math.min(G.sw * 0.98, G.sh * 1.05);
    K.add('mvx-f-dome', '', `left:${r0(G.sw / 2 - d / 2)}px;top:${r0(G.sh - 34 - d)}px;width:${r0(d)}px;height:${r0(d)}px`);
    K.add('mvx-f-base', 'てんぷる', `left:${r0(G.sw / 2 - d * 0.42)}px;width:${r0(d * 0.84)}px`);
    for (let i = 0; i < 46; i++) K.add('mvx-f-flake', '', `left:${r0(rnd(0.08, 0.92) * G.sw)}px;top:${r0(G.sh - 40)}px;--sy:${r0(-rnd(0.3, 0.95) * G.sh)}px;--sx:${r0(rnd(-40, 40))}px;animation-delay:${S(rnd(0, 300))}`);
    say(K, G, 'シャカシャカ', 14, G.bb + 20, ms * 0.12, '#fff', 24, -8);
    say(K, G, '…しんしん', G.sw - 130, G.bb + 70, ms * 0.6, '#cfe3ff', 22, 6);
  });

  // ---------------- 13. たんぽぽの綿毛 ----------------
  const SEED = sv('0 0 40 60', `${P('M20 22 V50', 'none', 2)}${P('M20 22 L4 6 M20 22 L10 2 M20 22 L20 0 M20 22 L30 2 M20 22 L36 6 M20 22 L2 16 M20 22 L38 16', 'none', 1.8, ' stroke="#9a9a9a"')}${E(20, 52, 3, 6, '#b48a5a', 1.5)}`);
  def('dandelion', 'float', 4800, (K, G, ms) => {
    K.back('#e0f6d8', 0.6);
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#d9f2ff"/>${HILL('#bfe7a8', 244)}`));
    const hx = G.sw * 0.17, hy = G.sh * 0.42, hr = Math.min(64, G.sw * 0.17);
    let fl = ''; for (let i = 0; i < 28; i++) { const a = i * Math.PI * 2 / 28; fl += `M0 0 L${(Math.cos(a) * 56).toFixed(0)} ${(Math.sin(a) * 56).toFixed(0)} `; }
    K.add('mvx-f-stem', '', `left:${r0(hx - 3)}px;top:${r0(hy)}px;height:${r0(G.sh - hy)}px`);
    K.add('mvx-f-dhead', sv('-64 -64 128 128', `<path d="${fl}" stroke="#b8b8b8" stroke-width="2"/><circle r="56" fill="rgba(255,255,255,.75)" stroke="${INK}" stroke-width="3" stroke-dasharray="5 6"/>${C(0, 0, 10, '#9a8a3a', 2.5)}`), `left:${r0(hx - hr)}px;top:${r0(hy - hr)}px;width:${r0(hr * 2)}px`);
    for (let i = 0; i < 18; i++) {
      const sz = rnd(26, 40);
      K.fixed('mvx-f-seed', SEED + (i % 3 === 0 ? `<div class="mvx-f-rider">${mini(pick(['banzai', 'float', 'hang']))}</div>` : ''), `left:${r0(G.px + hx + rnd(-20, 20))}px;top:${r0(G.py + hy + rnd(-20, 20))}px;width:${r0(sz)}px;--sx:${r0(rnd(0.3, 1.1) * VW())}px;--sy:${r0(-rnd(0.3, 0.8) * VH())}px;--sw:${r0(rnd(-30, 30))}px;animation-delay:${S(ms * 0.24 + rnd(0, ms * 0.3))}`);
    }
    for (let i = 0; i < 6; i++) K.add('mvx-gust', '', `top:${r0(10 + i * 12)}%;animation-delay:${S(ms * 0.18 + i * 60)}`);
    say(K, G, 'ふーっ', 14, G.bb + 16, ms * 0.18, '#fff', 28, -8);
    say(K, G, 'ふわふわ…', G.sw - 140, G.bb + 60, ms * 0.5, '#8fe8c8', 24, 6);
  });

  // ---------------- 14. 間欠泉 ----------------
  def('geyser', 'gaan', 4200, (K, G, ms) => {
    K.back('#d6e6f0', 0.6);
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#cfeaff"/>${P('M-10 240 L40 200 L80 220 L130 190 L190 230 L250 196 L310 222 L370 200 V290 H-10 Z', '#c7b49a', 3.5)}${P('M120 262 L150 250 L170 262 M200 258 L226 248 L244 258', 'none', 3)}`));
    const top = G.y + G.h * 0.9, w = Math.min(G.w * 0.62, 130);
    K.add('mvx-f-jet', '<i></i>', `left:${r0(G.cx - w / 2)}px;width:${r0(w)}px;top:0;height:${r0(G.sh)}px`);
    K.fixed('mvx-f-jet mvx-f-jett', '<i></i>', `left:${r0(G.px + G.cx - w / 2)}px;width:${r0(w)}px;top:0;height:${r0(G.py + 4)}px`);
    for (let i = 0; i < 4; i++) K.puffs(G.cx + rnd(-60, 60), top, 3, ms * 0.05 + i * 180, 40);
    K.burst(G.cx, top, ms * 0.3, 18, 120, ['#8fd0ff', '#fff', '#bfe6ff']);
    K.rain(30, '<i class="mvx-f-drop"></i>', { parent: document.body, cls: 'mvx-fixed', delay0: ms * 0.38, delayMax: ms * 0.4, dur: [800, 1200], size: [9, 14] });
    say(K, G, 'ゴゴゴ…', 14, G.bb + 30, ms * 0.04, '#c7b49a', 24, -8);
    say(K, G, 'ブシャーッ!!', G.sw - 180, G.bb + 10, ms * 0.3, '#8fd0ff', 30, 6);
  });

  // ---------------- 15. ほたるが顔になる ----------------
  def('fireflies', 'gaze', 4600, (K, G, ms) => {
    K.back('#16223e', 0.88);
    let reed = ''; for (let i = 0; i < 14; i++) { const x = i * 27 + 6; reed += P(`M${x} 290 Q${x + 4} 220 ${x + r0(rnd(-14, 14))} ${190 + r0(rnd(0, 30))}`, 'none', 3, ' stroke="#4f7a5a"'); }
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#1f2c4f"/>${starDots(18, 120)}<rect y="212" width="360" height="30" fill="#2f4a7a"/>${P('M20 226 H70 M140 222 H200 M260 228 H320', 'none', 2.5, ' stroke="#8fd0ff" opacity=".6"')}${HILL('#2e4a3a', 250)}${reed}`));
    const m = skySpot(G, 0.3);
    const pts = facePts(m.x, m.y + m.r * 0.15, m.r * 0.85);
    for (let i = 0; i < 10; i++) pts.push([rnd(0.05, 0.95) * VW(), rnd(G.py + G.bb, G.py + G.sh)]);
    const W = VW(), H = VH();
    gather(K, '<i></i>', pts, () => [rnd(0, W), rnd(H * 0.3, H)], () => [rnd(0, W), rnd(0, H)], 'mvx-f-fly');
    say(K, G, 'ほわ…', 14, G.bb + 20, ms * 0.16, '#e9ff9a', 26, -6);
    say(K, G, '…かお?', G.sw - 120, G.bb + 70, ms * 0.5, '#fff', 24, 8);
  });

  // ---------------- 16. 天気雨と、ねこの行列 ----------------
  def('sunshower', 'rainboots', 4800, (K, G, ms) => {
    K.back('#fff1c2', 0.6);
    let rays = ''; for (let i = 0; i < 10; i++) rays += P(`M300 50 L${(300 + Math.cos(i * 0.63) * 60).toFixed(0)} ${(50 + Math.sin(i * 0.63) * 60).toFixed(0)}`, 'none', 4, ' stroke="#ffd94a"');
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#d4f0ff"/>${rays}${C(300, 50, 28, '#ffd94a', 3.5)}${HILL('#bfe7a8', 240)}`));
    K.rain(46, '<i class="mvx-f-goldrop"></i>', { parent: document.body, cls: 'mvx-fixed', delayMax: ms * 0.8, dur: [700, 1100], size: [6, 9] });
    ['umbrella', 'rainboots', 'umbrella', 'teruteru', 'umbrella', 'rainboots', 'umbrella'].forEach((p, i) => K.add('mvx-f-march', `<div>${mini(p)}</div>`, `left:${r0(G.sw)}px;top:${r0(G.sh - 64)}px;--mx:${r0(-G.sw - 80)}px;animation-delay:${S(ms * 0.12 + i * 300)}`));
    say(K, G, '天気雨…', 14, G.bb + 16, ms * 0.12, '#ffd94a', 26, -6);
    say(K, G, 'ぞろぞろ', G.sw - 130, G.bb + 60, ms * 0.42, '#fff', 24, 8);
  });

  // ---------------- 17. 星を掃く ----------------
  def('starsweep', 'broom', 4400, (K, G, ms) => {
    night(K);
    const tx = G.px + G.sw - 56, ty = G.py + G.sh - 40;
    for (let i = 0; i < 28; i++) {
      const x = rnd(0.04, 0.96) * VW(), y = i < 18 ? rnd(0.02, 0.95) * (G.py + G.bb) : G.py + rnd(G.bb, G.sh * 0.6);
      K.fixed('mvx-f-sweepstar', '★', `left:${r0(x)}px;top:${r0(y)}px;--dx:${r0(tx - x + rnd(-14, 14))}px;--dy:${r0(ty - y + rnd(-10, 4))}px;font-size:${r0(rnd(14, 26))}px;animation-delay:${S(rnd(0, 400))}`);
    }
    K.add('mvx-f-dustpan', sv('0 0 80 50', `${P('M4 14 L60 6 L66 44 L10 46 Z', '#8fd0ff', 3.5)}${P('M60 20 L78 18', 'none', 5)}`), `left:${r0(G.sw - 92)}px;top:${r0(G.sh - 56)}px`);
    K.add('mvx-f-pile', '', `left:${r0(G.sw - 56)}px;top:${r0(G.sh - 46)}px`);
    for (let i = 0; i < 5; i++) K.puffs(G.x + G.w * 0.7, G.y + G.h * 0.95, 2, ms * (0.24 + i * 0.1), 30);
    say(K, G, 'サッサッ', 14, G.bb + 20, ms * 0.26, '#fff6c2', 26, -8);
    say(K, G, 'きれいに…', G.sw - 160, G.bb + 60, ms * 0.7, '#ffd94a', 24, 6);
  });

  // ---------------- 18. ひまわり畑がこっちを向く ----------------
  const SUNF = sv('0 0 70 150', (() => { let p = ''; for (let i = 0; i < 12; i++) p += `<ellipse cx="35" cy="12" rx="7" ry="13" transform="rotate(${i * 30} 35 35)" fill="#ffd94a" stroke="${INK}" stroke-width="2.5"/>`; return `${P('M35 60 Q30 100 36 150', 'none', 5, ' stroke="#5fae74"')}${P('M34 100 Q14 86 6 100 Q20 110 34 100 Z', '#7fcf8a', 2.5)}<g class="mvx-f-fhead">${p}${C(35, 35, 15, '#8a5a3a', 3)}${P('M29 32 Q30 36 31 32 M39 32 Q40 36 41 32 M31 40 Q35 43 39 40', 'none', 2, ' stroke="#fff"')}</g>`; })());
  def('sunflowers', 'doya', 4600, (K, G, ms) => {
    K.back('#fff0b0', 0.6);
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#bfe6ff"/>${HILL('#8fcf6a', 220)}`));
    [[0.0, 0.62, 2], [0.13, 0.5, 2], [0.27, 0.44, 2], [0.6, 0.44, 2], [0.74, 0.52, 2], [0.87, 0.6, 2], [-0.02, 0.62, 4], [0.84, 0.6, 4]].forEach(([fx, sc, z]) => {
      const h = r0(G.sh * sc), w = r0(h * 0.47);
      K.add('mvx-f-sunf', SUNF, `left:${r0(G.sw * fx)}px;top:${r0(G.sh - h + (z > 2 ? 30 : 0))}px;width:${w}px;z-index:${z}`);
    });
    K.inBtn('mvx-f-halo', '', '');
    say(K, G, 'くるっ', 14, G.bb + 20, ms * 0.22, '#ffd94a', 26, -8);
    say(K, G, 'ついてくる…', G.sw - 170, G.bb + 60, ms * 0.56, '#fff', 22, 6);
  });

  // ---------------- 19. 雲海 ----------------
  const BAND = (c) => { let d = 'M0 30'; for (let i = 0; i < 12; i++) d += ' q20 -26 40 0'; return sv('0 0 480 80', `<path d="${d} V80 H0 Z" fill="${c}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`, 'none'); };
  def('unkai', 'tallsit', 4600, (K, G, ms) => {
    K.back('#ffd9c8', 0.7);
    full(K, 'mvx-f-sky mvx-f-dawn', scene(`<circle cx="70" cy="150" r="34" fill="#ffd94a" stroke="${INK}" stroke-width="3"/>${P('M-10 200 L40 130 L70 166 L110 112 L160 200 Z', '#9a8fc0', 3.5)}${P('M220 200 L280 120 L310 150 L370 100 V200 Z', '#8a80b4', 3.5)}${P('M100 120 L110 112 L120 124', 'none', 3, ' stroke="#fff"')}`));
    K.add('mvx-f-band mvx-f-band1', BAND('#fff'), `top:${r0(G.y + G.h * 0.66)}px;background:linear-gradient(transparent 78px,#fff 78px)`);
    K.add('mvx-f-band mvx-f-band2', BAND('#fbefff'), `top:${r0(G.y + G.h * 0.8)}px;background:linear-gradient(transparent 78px,#fbefff 78px)`);
    for (let i = 0; i < 5; i++) K.add('mvx-f-bird', BIRD, `left:${r0(-30 - i * 22)}px;top:${r0(G.bb + 20 + (i % 3) * 14)}px;--bx:${r0(G.sw + 140)}px;animation-delay:${S(ms * 0.3 + i * 90)}`);
    say(K, G, '雲海…', 14, G.bb + 16, ms * 0.3, '#fff', 28, -6);
    say(K, G, '…山頂', G.sw - 110, G.bb + 70, ms * 0.6, '#ffa95e', 24, 6);
  });

  // ---------------- 20. 雨が上にふる ----------------
  def('uprain', 'sakadachi', 4400, (K, G, ms) => {
    K.back('#cfd8e8', 0.7);
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#e3e9f4"/>${P('M-10 -10 H370 V30 Q300 40 240 30 Q180 22 120 32 Q60 40 -10 30 Z', '#bfe7a8', 3.5)}${P('M-20 290 Q0 240 50 256 Q80 226 120 250 Q160 228 200 252 Q240 230 270 252 Q320 236 380 260 V300 H-20 Z', '#b7c2d8', 4)}`));
    for (let i = 0; i < 40; i++) K.fixed('mvx-f-updrop', '<i></i>', `left:${r0(rnd(0, 1) * VW())}px;top:${r0(VH())}px;--fh:${r0(-VH() - 40)}px;animation-delay:${S(ms * 0.08 + rnd(0, ms * 0.7))};animation-duration:${S(rnd(800, 1300))}`);
    K.add('mvx-f-upbrella', sv('0 -10 80 80', `${P('M6 10 Q40 70 74 10 Q58 22 40 10 Q22 22 6 10 Z', '#c9a7ff', 3.5)}${P('M40 34 V0 Q40 -8 48 -8', 'none', 3.5)}`), `left:${r0(G.sw * 0.06)}px;top:${r0(G.sh - 120)}px`);
    say(K, G, 'あがってく…', 14, G.bb + 20, ms * 0.24, '#8fd0ff', 24, 8);
    say(K, G, 'さかさま?', G.sw - 140, G.bb + 70, ms * 0.56, '#fff', 24, -6);
  });

  // ---------------- 21. 星を釣る ----------------
  def('starfishing', 'fishing', 4600, (K, G, ms) => {
    night(K);
    K.fixed('mvx-f-skyobj mvx-f-cres', sv('0 0 100 100', P('M66 8 A44 44 0 1 0 92 70 A36 36 0 1 1 66 8 Z', '#fff6c2', 4)), `left:${r0(VW() * 0.06)}px;top:${r0(Math.max(8, G.py * 0.2))}px;width:${r0(Math.min(110, G.py * 0.7))}px`);
    const tx = G.px + G.x + G.w * 0.92, ty = G.py + G.y + G.h * 0.12;
    const sx = Math.min(VW() - 30, tx + 10), sy = Math.max(30, G.py * 0.4);
    const L = Math.hypot(sx - tx, sy - ty), a = Math.atan2(sy - ty, sx - tx) * 180 / Math.PI;
    const bx = G.px + G.sw * 0.12, by = G.py + G.sh - 50;
    K.fixed('mvx-f-line', '', `left:${r0(tx)}px;top:${r0(ty)}px;width:${r0(L)}px;--a:${a.toFixed(1)}deg`);
    K.fixed('mvx-f-catch', '★', `left:${r0(tx)}px;top:${r0(ty)}px;--dx:${r0(sx - tx)}px;--dy:${r0(sy - ty)}px;--bx:${r0(bx - tx)}px;--by:${r0(by - ty)}px`);
    K.add('mvx-f-bucket', sv('0 0 60 56', `${P('M6 12 H54 L48 52 H12 Z', '#8fd0ff', 3.5)}${E(30, 12, 24, 6, '#2a2d6b', 3)}${P('M6 12 Q30 -14 54 12', 'none', 2.5)}`), `left:${r0(G.sw * 0.12 - 30)}px;top:${r0(G.sh - 60)}px`);
    K.add('mvx-f-glow', '', `left:${r0(G.sw * 0.12)}px;top:${r0(G.sh - 50)}px`);
    K.stars(12, ms * 0.8, [4, 96, 4, 50]);
    say(K, G, 'ピクッ', G.sw - 100, G.bb + 20, ms * 0.36, '#ffd94a', 26, 8);
    say(K, G, '釣れた…', 14, G.bb + 50, ms * 0.7, '#fff6c2', 26, -6);
  });

  // ---------------- 22. 春夏秋冬が早まわし ----------------
  def('seasons', 'stareloaf', 4800, (K, G, ms) => {
    full(K, 'mvx-f-season', '');
    const tw = Math.min(G.sw * 0.72, 280);
    K.add('mvx-f-bigtree', sv('0 0 200 220', `${P('M88 220 Q96 160 84 120 L116 120 Q104 160 112 220 Z', '#b07a52', 3.5)}${P('M98 140 L70 110 M104 136 L134 104', 'none', 5, ' stroke="#8a5a3a"')}${P('M100 10 Q150 6 160 50 Q196 64 182 100 Q178 134 134 128 Q100 146 66 128 Q20 134 18 100 Q4 64 40 50 Q50 6 100 10 Z', '#ffc4d6', 4, ' class="mvx-f-crown"')}`), `left:${r0(G.sw / 2 - tw / 2)}px;width:${r0(tw)}px;top:${r0(G.sh - tw * 1.1 - 4)}px`);
    const ph = ms / 4;
    K.rain(16, '<i class="mvx-f-pet"></i>', { cls: 'mvx-f-flut', delay0: 100, delayMax: ph * 0.6, dur: [1000, 1400], size: [10, 15] });
    K.add('mvx-f-ssun', '', `left:${r0(G.sw - 70)}px;top:${r0(G.bb + 8)}px;animation-delay:${S(ph)};animation-duration:${S(ph)}`);
    K.rain(18, () => `<i class="mvx-f-pet mvx-f-mleaf" style="background:${pick(['#ffa95e', '#ff6b6b', '#ffd94a'])}"></i>`, { cls: 'mvx-f-flut', delay0: ph * 2, delayMax: ph * 0.6, dur: [1000, 1400], size: [12, 18] });
    K.rain(30, '<i class="mvx-f-snow"></i>', { cls: 'mvx-f-flut', delay0: ph * 3, delayMax: ph * 0.6, dur: [1000, 1500], size: [7, 11] });
    ['はる', 'なつ', 'あき', 'ふゆ'].forEach((t, i) => say(K, G, t, i % 2 ? G.sw - 100 : 14, G.bb + 16 + (i % 2) * 30, ph * i + 80, ['#ff9fbb', '#8fd0ff', '#ffa95e', '#fff'][i], 28, i % 2 ? 6 : -6));
  });

  // ---------------- 23. 氷山の一角 ----------------
  def('iceberg', 'freeze', 4800, (K, G, ms) => {
    K.back('#bfe6ff', 0.7);
    const VB = r0(720 * G.sh / G.sw), wl = r0((G.y + G.h * 0.9) / G.sw * 360);
    let fish = ''; for (let i = 0; i < 5; i++) fish += `<g transform="translate(${r0(rnd(20, 320))} ${r0(rnd(wl + 120, VB - 20))})">${P('M0 6 Q10 -2 20 6 Q10 14 0 6 Z M20 6 L28 0 V12 Z', pick(FC), 2.5)}</g>`;
    const berg = `${P(`M150 ${wl} Q100 ${wl + 60} 70 ${wl + 110} L40 ${wl + 50} L56 ${wl + 150} Q10 ${wl + 260} 60 ${wl + 330} Q180 ${wl + 380} 300 ${wl + 330} Q350 ${wl + 260} 304 ${wl + 150} L320 ${wl + 50} L290 ${wl + 110} Q260 ${wl + 60} 214 ${wl} Z`, '#dff5ff', 4)}${P(`M136 ${wl + 2} Q150 ${wl - 30} 182 ${wl - 26} Q214 ${wl - 30} 228 ${wl + 2} Z`, '#f2fbff', 3.5)}`;
    const face = `<g transform="translate(180 ${wl + 230})"><ellipse cx="0" cy="-60" rx="26" ry="18" fill="#bfe6ff"/>${P('M-70 -10 Q-56 2 -42 -10', 'none', 5)}<g class="mvx-f-bergeye">${P('M42 -10 Q56 2 70 -10', 'none', 5)}</g>${Q(0.6, C(56, -10, 11, INK, 0))}${P('M-8 16 L8 16 L0 24 Z', '#f2a7b2', 3)}${P('M0 24 Q-10 38 -22 30 M0 24 Q10 38 22 30', 'none', 4)}</g>`;
    full(K, 'mvx-f-pan', sv(`0 0 360 ${VB}`, `<rect width="360" height="${wl}" fill="#e9f8ff"/><rect y="${wl}" width="360" height="${VB - wl}" fill="#5aa8e0"/><rect y="${wl + 200}" width="360" height="${VB - wl - 200}" fill="#3f86c8"/>${berg}${face}${fish}${P(`M0 ${wl} Q45 ${wl - 6} 90 ${wl} T180 ${wl} T270 ${wl} T360 ${wl}`, 'none', 3.5)}`, 'none'), `height:${r0(G.sh * 2)}px;bottom:auto`);
    catVars({ '--pan': r0(-G.sh * 0.9) + 'px' }, ms);
    say(K, G, 'ぷかぷか', 14, G.bb + 16, ms * 0.08, '#8fd0ff', 26, -6);
    K.fixed('mvx-word mvx-f-top', '…氷山の一角', `left:${r0(G.px + 14)}px;top:${r0(G.py + G.sh * 0.5)}px;color:#fff;font-size:24px;--r:-4deg;animation-delay:${S(ms * 0.5)};animation-duration:1.6s`);
  });

  // ---------------- 24. 風見ねこ ----------------
  def('weathervane', 'upright', 4400, (K, G, ms) => {
    K.back('#d4ecff', 0.6);
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#cdeeff"/>${P('M20 280 V220 L60 190 L100 220 V280 Z', '#ffd9b0', 3.5)}${P('M260 280 V214 L300 186 L340 214 V280 Z', '#c9e8ff', 3.5)}${P('M80 290 L130 238 H230 L280 290 Z', '#e66a5a', 4)}${P('M110 262 H250', 'none', 3)}`));
    K.add('mvx-f-vane', sv('0 0 160 70', `${P('M80 0 V70', 'none', 5)}${P('M8 30 H152 M140 22 L154 30 L140 38', 'none', 4)}<g font-size="16" font-weight="900" fill="${INK}" text-anchor="middle"><text x="8" y="22">W</text><text x="152" y="22">E</text><text x="96" y="52">N</text></g>`), `left:${r0(G.cx - G.w * 0.45)}px;width:${r0(G.w * 0.9)}px;top:${r0(G.y + G.h * 0.6)}px`);
    [0, 1, 2].forEach((k) => { for (let i = 0; i < 5; i++) K.add('mvx-gust mvx-f-g' + k, '', `top:${r0(14 + i * 15 + k * 4)}%;animation-delay:${S(ms * (0.08 + k * 0.3) + i * 70)}`); });
    K.rain(10, () => '<span class="mvx-leafy"></span>', { delay0: ms * 0.1, delayMax: ms * 0.6, dur: [900, 1300], size: [14, 20], cls: 'mvx-blow' });
    say(K, G, 'ビュウ', 14, G.bb + 20, ms * 0.08, '#fff', 26, -8);
    say(K, G, 'ぐるん', G.sw - 110, G.bb + 50, ms * 0.42, '#ffd94a', 28, 8);
    say(K, G, '…北北東', 18, G.bb + 80, ms * 0.72, '#8fd0ff', 22, -4);
  });

  // ---------------- 25. 天使のはしご ----------------
  def('angelrays', 'kira', 4400, (K, G, ms) => {
    K.back('#c9cfdb', 0.7);
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#cfd8e6"/>${HILL('#b7d6a8', 246)}`));
    full(K, 'mvx-f-bright');
    for (let i = 0; i < 5; i++) K.add('mvx-f-ray', '', `left:${r0(G.cx - 30 + (i - 2) * 26)}px;--rr:${(i - 2) * 9}deg;animation-delay:${S(ms * 0.26 + i * 80)}`);
    const CL = sv('0 0 200 80', P('M-10 0 H210 V44 Q190 70 160 56 Q140 80 108 62 Q80 84 56 60 Q24 76 10 54 Q-10 60 -10 40 Z', '#e9edf5', 4));
    K.add('mvx-f-part mvx-f-partl', CL, `width:${r0(G.sw * 0.7)}px;top:${r0(G.bb - 30)}px`);
    K.add('mvx-f-part mvx-f-partr', CL, `width:${r0(G.sw * 0.7)}px;top:${r0(G.bb - 30)}px`);
    K.inBtn('mvx-f-ring', '', '');
    K.rain(12, sv('0 0 20 40', `${P('M10 38 V6', 'none', 2)}${P('M10 4 Q20 14 16 30 Q10 34 10 34 Q4 30 4 18 Q4 8 10 4 Z', '#fff', 2.5)}`), { parent: document.body, cls: 'mvx-fixed mvx-f-flut', delay0: ms * 0.35, delayMax: ms * 0.4, dur: [1600, 2200], size: [14, 22] });
    say(K, G, 'パァァ…', 14, G.bb + 30, ms * 0.3, '#fff6c2', 28, -6);
    say(K, G, '…ありがたい', G.sw - 160, G.bb + 70, ms * 0.6, '#ffd94a', 22, 6);
  });

  // ---------------- 26. 大きな雪の結晶 ----------------
  const ARM = 'M0 -14 V-92 M0 -40 L-18 -58 M0 -40 L18 -58 M0 -64 L-14 -78 M0 -64 L14 -78';
  const CRYS = (() => { let a = ''; for (let i = 0; i < 6; i++) a += `<g transform="rotate(${i * 60})">${P(ARM, 'none', 7)}${P(ARM, 'none', 3.5, ' stroke="#bfe6ff"')}${P('M-8 -92 L-6 -104 L0 -96 L6 -104 L8 -92 Z', '#fff', 2.5)}</g>`; return sv('-110 -110 220 220', `${a}${P('M0 -24 L21 -12 V12 L0 24 L-21 12 V-12 Z', '#e6f6ff', 3)}${P('M-10 -2 Q-7 2 -4 -2 M4 -2 Q7 2 10 -2 M-3 8 Q0 11 3 8', 'none', 2.5)}`); })();
  def('snowflake', 'yukiname', 4600, (K, G, ms) => {
    K.back('#dff1ff', 0.7);
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#cfe8ff"/>${HILL('#fff', 244)}`));
    const s = Math.min(G.sw * 0.95, G.sh * 0.95);
    K.add('mvx-f-crys', CRYS, `left:${r0(G.cx - s / 2)}px;top:${r0(G.y + G.h * 0.42 - s / 2)}px;width:${r0(s)}px`);
    [[0.14, 0.1, 110], [0.86, 0.08, 80], [0.1, 0.88, 90], [0.88, 0.84, 120]].forEach(([fx, fy, w], i) => K.fixed('mvx-f-crys mvx-f-crys2', CRYS, `left:${r0(fx * VW() - w / 2)}px;top:${r0(fy * VH() - w / 2)}px;width:${w}px;animation-delay:${S(ms * (0.25 + i * 0.08))}`));
    K.rain(24, '<i class="mvx-f-snow"></i>', { parent: document.body, cls: 'mvx-fixed mvx-f-flut', delayMax: ms * 0.7, dur: [1600, 2400], size: [7, 12] });
    say(K, G, 'キラーン', 14, G.bb + 20, ms * 0.3, '#8fd0ff', 26, -8);
    say(K, G, '…六角形', G.sw - 130, G.bb + 70, ms * 0.6, '#fff', 22, 6);
  });

  // ---------------- 27. きのこの輪 ----------------
  const SHROOM = (c) => sv('0 0 50 56', `${P('M18 56 Q16 34 20 26 H30 Q34 34 32 56 Z', '#fff6e0', 3)}${P('M2 28 Q4 2 25 2 Q46 2 48 28 Z', c, 3.5)}<circle cx="16" cy="14" r="4" fill="#fff"/><circle cx="32" cy="10" r="3" fill="#fff"/><circle cx="36" cy="20" r="3.5" fill="#fff"/>`);
  def('fairyring', 'think', 4400, (K, G, ms) => {
    night(K);
    const cx = G.cx, cy = G.y + G.h * 0.92, rx = Math.min(G.sw * 0.44, G.w * 0.8), ry = 26, n = 12;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 2 * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, sz = 40 + Math.sin(a) * 10;
      K.add('mvx-f-shroom', SHROOM(POP[i % 6]), `left:${r0(x - sz / 2)}px;top:${r0(y - sz)}px;width:${r0(sz)}px;z-index:${Math.sin(a) > 0 ? 4 : 2};animation-delay:${S(ms * 0.06 + i * 110)}`);
    }
    for (let i = 0; i < 18; i++) K.add('mvx-f-spore', '', `left:${r0(cx + rnd(-rx, rx))}px;top:${r0(cy - rnd(0, 20))}px;animation-delay:${S(ms * 0.3 + rnd(0, ms * 0.5))}`);
    say(K, G, 'ぽこっ', 14, G.bb + 20, ms * 0.1, '#ff9fbb', 26, -8);
    say(K, G, 'ぽこぽこ…', G.sw - 140, G.bb + 60, ms * 0.36, '#ffd94a', 24, 6);
  });

  // ---------------- 28. 竹がのびる ----------------
  const CULM = (h) => { let n = ''; for (let y = h - 40; y > 10; y -= 40) n += `M3 ${y} H21 `; return sv(`0 0 24 ${h}`, `${P(`M3 ${h} V8 Q12 0 21 8 V${h}`, '#7fcf8a', 3)}${P(n, 'none', 3)}`, 'none'); };
  def('bamboo', 'hang', 4400, (K, G, ms) => {
    K.back('#dff5d8', 0.6);
    let bg = ''; for (let i = 0; i < 9; i++) { const x = 10 + i * 42; bg += P(`M${x} 290 V-10 M${x + 12} 290 V-10`, 'none', 3, ' stroke="#9ccf9a"') + P(`M${x} 60 H${x + 12} M${x} 140 H${x + 12} M${x} 220 H${x + 12}`, 'none', 2.5, ' stroke="#9ccf9a"'); }
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#eef9e6"/>${bg}${HILL('#cfe8b8', 250)}`));
    const H = r0(G.sh + 30);
    [[G.x + G.w * 0.06, 0], [G.x + G.w * 0.82, 0], [G.sw * 0.03, 0.12], [G.sw * 0.88, 0.18], [G.sw * 0.2, 0.26]].forEach(([x, d], i) => K.add('mvx-f-culm', CULM(H), `left:${r0(x)}px;width:${i < 2 ? 26 : 20}px;height:${H}px;z-index:${i < 2 ? 2 : 1};animation-delay:${S(ms * d)}`));
    for (let i = 0; i < 4; i++) K.fixed('mvx-f-tip', CULM(120), `left:${r0(G.px + rnd(0.05, 0.9) * G.sw)}px;top:${r0(G.py - 116)}px;animation-delay:${S(ms * (0.3 + i * 0.07))}`);
    say(K, G, 'ニョキッ', 14, G.bb + 20, ms * 0.12, '#7fcf8a', 28, -8);
    say(K, G, 'ニョキニョキ', G.sw - 170, G.bb + 60, ms * 0.36, '#fff', 24, 6);
  });

  // ---------------- 29. わたり鳥がてんぷるの顔になる ----------------
  def('migration', 'birdwatch', 4600, (K, G, ms) => {
    K.back('#ffd9b0', 0.7);
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#ffe2c4"/><circle cx="290" cy="200" r="40" fill="#ffa95e" stroke="${INK}" stroke-width="3"/>${HILL('#d8b4a0', 236)}`));
    const m = skySpot(G, 0.32), pts = facePts(m.x, m.y + m.r * 0.15, m.r * 0.9);
    const W = VW();
    gather(K, BIRD, pts, (i) => [-60 - Math.abs(i - 16) * 14, m.y - 40 + (i - 16) * 6], (i) => [W + 60 + Math.abs(i - 16) * 14, m.y - 60 + (i - 16) * 5], 'mvx-f-mbird');
    say(K, G, 'バサバサ', 14, G.bb + 16, ms * 0.12, '#fff', 26, -8);
    say(K, G, '…にてる', G.sw - 120, G.bb + 70, ms * 0.5, '#ffa95e', 24, 6);
  });

  // ---------------- 30. 空のスイッチ ----------------
  def('skyswitch', 'banzai', 4400, (K, G, ms) => {
    K.fixed('mvx-f-nightpage', '', '');
    full(K, 'mvx-f-sky', scene(`<rect width="360" height="280" fill="#cdeeff"/>${C(300, 60, 26, '#ffd94a', 3.5)}${HILL('#bfe7a8', 244)}`));
    full(K, 'mvx-f-nightst', scene(`<rect width="360" height="280" fill="#252866"/>${starDots(30)}${P('M300 34 A28 28 0 1 0 326 76 A22 22 0 1 1 300 34 Z', '#fff6c2', 3.5)}${HILL('#3b3f7a', 244)}`));
    const x = G.px + G.cx, y = G.py + G.y + G.h * 0.04;
    K.fixed('mvx-f-cord', '<i></i>', `left:${r0(x - 7)}px;height:${r0(y)}px`);
    say(K, G, 'カチッ', G.sw - 110, G.bb + 20, ms * 0.24, '#ffd94a', 28, 8);
    say(K, G, '…よる', 14, G.bb + 50, ms * 0.32, '#fff', 24, -6);
    say(K, G, 'カチッ', 14, G.bb + 20, ms * 0.64, '#ffd94a', 28, -8);
  });
})();
