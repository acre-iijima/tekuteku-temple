// 派手な動き 第6弾（moves-h）。window.MoreMoves に足していく
// ファンタジー・神話・昔話・美術のパロディ 30種（画面ぜんたい）。名前は h- ではじめる
// おまけの絵のクラスは mvx-h- ／ キーフレームは kfh- ではじめる（CSS は moves-h.css）
// 景色は 1枚の SVG（100×216 の座標）。動く部分は <g class="mvx-h-…"> に CSS の動きをつける
window.MoreMoves = window.MoreMoves || [];
(function () {
  'use strict';
  const MM = window.MoreMoves;
  const INK = '#2b2b2b';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const S = (v) => (v / 1000).toFixed(2) + 's';
  const r1 = (v) => Math.round(v * 10) / 10;
  const byId = (id) => document.getElementById(id);
  const PS = (n) => ((window.Poses && (window.Poses[n] || window.Poses.sit)) || { svg: '' }).svg;
  const NOW = () => (byId('catPose') ? byId('catPose').innerHTML : PS('sit'));
  // 頭（(121,92) が中心）と、おすわりの体
  const head = (k = 'dot', tx = 0, ty = 0, rot = 0, s = 1) => (window.PoseParts ? window.PoseParts.headG(k, tx, ty, rot, s) : '');
  const torso = () => (window.PoseParts ? window.PoseParts.sitTorso() : PS('sit'));
  const sitcat = (k = 'dot') => torso() + head(k);
  let M = 4000; // いまの動きの長さ
  const pre = (c) => c.split(' ').map((x) => 'mvx-h-' + x).join(' ');
  // 動く <g>。f は始まる時刻（動きの長さに対する割合）
  const g = (c, inner, f, st = '') => {
    const s = (f != null ? `--d:${S(M * f)};` : '') + st;
    return `<g${c ? ` class="${pre(c)}"` : ''}${s ? ` style="${s}"` : ''}>${inner}</g>`;
  };
  // 動きの長さいっぱいを使う、その動きだけのキーフレーム（kfh-k）
  const L = (k, inner, st = '') => g('L', inner, null, `--k:kfh-${k};${st}`);
  const OB = 'transform-origin:50% 100%;';
  const tf = (t, inner) => `<g transform="${t}">${inner}</g>`;
  const at = (x, y, s, inner) => tf(`translate(${r1(x)} ${r1(y)})${s !== 1 ? ` scale(${s})` : ''}`, inner);
  const P = (d, f = 'none', x = '') => `<path d="${d}" fill="${f}"${x}/>`;
  const C = (x, y, r, f = 'none', e = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${f}"${e}/>`;
  const E = (x, y, rx, ry, f = 'none', e = '') => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${rx}" ry="${ry}" fill="${f}"${e}/>`;
  const R = (x, y, w, h, f = 'none', rx = 0, e = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${rx ? ` rx="${rx}"` : ''} fill="${f}"${e}/>`;
  const T = (x, y, s, txt, f = INK, e = '') => `<text x="${r1(x)}" y="${r1(y)}" font-size="${s}" text-anchor="middle" fill="${f}" stroke="none"${e}>${txt}</text>`;
  const SERIF = ' font-family="serif"';
  const W_ = (w) => ` stroke-width="${w}"`;
  const SK = (c, w) => ` stroke="${c}"${w ? W_(w) : ''}`;
  const NS = ' stroke="none"';
  const OP = (o) => ` opacity="${o}"`;
  // 線で描いていく（pathLength=1）
  const D = (d, f, t = 1, x = '') => `<path class="mvx-h-dr" pathLength="1" d="${d}" fill="none" style="--d:${S(M * f)};--t:${t}s"${x}/>`;
  // てんぷる（inner はポーズの絵。240×200 の座標）。x, y は左上、w は幅。extra はポーズの座標で足す絵
  const cat = (x, y, w, inner = NOW(), tint = '', extra = '') =>
    `<g class="cat mvx-cat"${NS} fill="${INK}" transform="translate(${r1(x)} ${r1(y)}) scale(${(w / 240).toFixed(4)})"${tint ? ` style="--tint:${tint}"` : ''}>${inner}${extra ? `<g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${extra}</g>` : ''}</g>`;
  // 画面いっぱいの景色
  const SC = (K, cls, bg, inner, html = '') => {
    const par = window.innerHeight / window.innerWidth > 1.5 ? 'slice' : 'meet';
    return K.fixed('mvx-h-sc mvx-h-' + cls, `<svg viewBox="0 0 100 216" preserveAspectRatio="xMidYMid ${par}"><g stroke="${INK}" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>${html}`, `background:${bg}`);
  };
  // マンガの文字（x, y は vw, vh）
  const fw = (K, t, x, y, f, c = '#ffd94a', s = 30, r = -6) => K.fixed('mvx-word mvx-h-fw', t, `left:${x}vw;top:${y}vh;color:${c};font-size:${s}px;--r:${r}deg;animation-delay:${S(M * f)}`);
  const def = (name, pose, ms, fn) => MM.push({ name: 'h-' + name, pose, ms, big: true, extras: (K) => { M = ms; fn(K, K.G, ms); } });
  // ばくはつの星
  const boom = (x, y, r, f, c = '#ffd94a') => {
    let d = '';
    for (let i = 0; i < 16; i++) { const a = (Math.PI * i) / 8, q = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + r1(x + Math.cos(a) * q) + ' ' + r1(y + Math.sin(a) * q); }
    return g('boom', P(d + 'Z', c), f);
  };
  const CLOUD = (x, y, s, f = '#fff', x2 = '') => at(x, y, s, P('M2 20 Q-4 10 6 8 Q8 0 18 2 Q24 -4 32 2 Q42 0 42 10 Q50 14 44 20 Z', f, x2));
  const twinkle = (n, y0, y1, c = '#fff6c2') => { let s = ''; for (let i = 0; i < n; i++) s += g('tw', T(rnd(3, 97), rnd(y0, y1), r1(rnd(2.5, 5.5)), pick(['✦', '·', '✧', '★']), c), null, `animation-delay:-${rnd(0, 1).toFixed(2)}s`); return s; };
  // 馬（右向き。0..66 × -6..46）
  const HORSE = (cloth, trim = '#ffd94a') =>
    P('M10 32 L8 46 M18 33 L21 46 M40 33 L38 46 M48 32 L52 46', 'none', W_(2.2)) +
    P('M8 16 Q-2 18 0 32', 'none', W_(2)) +
    P('M44 16 L54 0 Q60 -5 65 2 L67 10 Q63 13 58 9 L52 20 Z', '#e9dcc8') + P('M56 -1 L57 -6 L59 -1') + C(60, 3, 0.8, INK, NS) +
    P('M6 14 Q30 7 52 14 L54 33 Q30 38 4 33 Z', cloth) + P('M5 30 Q30 35 53 30', 'none', SK(trim, 1.6)) + C(28, 22, 3.5, trim);

  // ---------------- 1. 鳥獣戯画 ----------------
  const PAPER = '#f7f0dc';
  const RABBIT = P('M-4 0 L-6 -10 M4 0 L5 -10 M-5 -22 L-12 -28 M5 -22 L12 -26', 'none', W_(0.7)) + E(0, -17, 7, 10, PAPER, W_(0.7)) +
    P('M-1 -36 Q-5 -50 -1 -52 Q2 -46 1 -36 M3 -36 Q6 -49 9 -50 Q10 -43 5 -35', PAPER, W_(0.7)) + C(1, -31, 6, PAPER, W_(0.7)) + C(3, -32, 0.8, INK, NS);
  const FROG = P('M-4 -8 Q-12 -4 -8 0 L-12 1 M4 -8 Q12 -4 8 0 L12 1 M-7 -18 L-14 -22 M7 -18 L13 -24', 'none', W_(0.7)) + E(0, -15, 8, 10, PAPER, W_(0.7)) +
    E(0, -27, 8, 5, PAPER, W_(0.7)) + C(-5, -31, 2.5, PAPER, W_(0.7)) + C(5, -31, 2.5, PAPER, W_(0.7)) + C(-5, -31, 0.9, INK, NS) + C(5, -31, 0.9, INK, NS) + P('M-5 -26 Q0 -23 5 -26', 'none', W_(0.6));
  def('chojugiga', 'punch', 4800, (K) => {
    const grass = (x) => P(`M${x} 150 q1 -6 3 -8 M${x + 3} 150 q0 -5 -1 -9 M${x + 5} 150 q1 -4 4 -6`, 'none', W_(0.6));
    let pan = '';
    [8, 46, 96, 132, 178, 236, 268, 300].forEach((x) => { pan += grass(x); });
    pan += at(22, 146, 1, tf('rotate(14)', RABBIT)) + P('M4 112 q6 -2 10 0 M2 118 q6 -2 9 0', 'none', W_(0.6)) +
      at(70, 146, 1, FROG) + at(88, 120, 1, tf('rotate(150)', RABBIT)) + P('M78 108 q6 -8 14 -6', 'none', W_(0.6)) +
      g('sw', cat(116, 108, 46, NOW(), PAPER), null, '--t:.5s') + g('sw', at(176, 148, 1.15, tf('rotate(-12)', FROG)), null, '--t:.5s;animation-delay:-.25s') +
      at(222, 146, 1, RABBIT) + at(246, 146, 1, tf('scale(-1 1)', RABBIT)) + at(280, 150, 1, tf('rotate(-80)', FROG)) +
      T(258, 76, 5, 'のこった のこった', INK, SERIF);
    SC(K, 'cj', '#d9c8a0', `<defs><clipPath id="mvxh-cj"><rect x="0" y="40" width="92" height="132"/></clipPath></defs>` +
      g('in', R(-2, 40, 96, 132, PAPER, 0, W_(0.6)) + `<g clip-path="url(#mvxh-cj)">${L('cjpan', pan)}</g>` +
        R(90, 34, 9, 144, '#c9a46a', 3) + R(92, 30, 5, 152, '#8a5a32', 2) + P('M90 60 H99 M90 150 H99', 'none', W_(0.6)), 0) +
      g('dn', T(50, 26, 8, 'てんぷる戯画', INK, SERIF) + T(50, 192, 4, '― 甲巻（ねこ）―', '#7a6a50'), 0.04) +
      g('pop', R(66, 150, 10, 10, '#d6334a', 1.5, NS) + T(71, 157.5, 6, '猫', '#fff'), 0.82));
    fw(K, 'はっけよい…', 8, 66, 0.22, '#fff', 26, -6);
    fw(K, 'のこった!!', 44, 72, 0.5, '#ff9fbb', 30, 6);
  });

  // ---------------- 2. 風神雷神 ----------------
  def('fujinraijin', 'taiko', 4600, (K) => {
    let drums = '';
    for (let i = 0; i < 8; i++) { const a = (Math.PI * i) / 4, x = 28 + Math.cos(a) * 21, y = 52 + Math.sin(a) * 21; drums += C(x, y, 3.8, '#d6334a') + C(x, y, 1.6, '#ffd94a', W_(0.5)); }
    const bolt = (x, y, f) => g('zap', P(`M${x} ${y} L${x - 6} ${y + 18} L${x} ${y + 18} L${x - 8} ${y + 38} L${x + 8} ${y + 12} L${x + 2} ${y + 12} L${x + 8} ${y}Z`, '#ffd94a'), f);
    let wind = '';
    for (let i = 0; i < 5; i++) wind += P(`M62 ${118 + i * 6} Q40 ${110 + i * 9} ${8 - i * 4} ${126 + i * 12}`, 'none', SK('#fff', 1.4) + ' stroke-dasharray="6 5" class="mvx-h-flow"');
    const dark = '#5c5a66';
    SC(K, 'fr', 'repeating-linear-gradient(0deg,#0000 0 46px,#c99f3c66 46px 47px),repeating-linear-gradient(90deg,#0000 0 46px,#c99f3c66 46px 47px),#e8c15a',
      [1, 2, 3, 4, 5].map((i) => P(`M${r1(i * 16.7)} 0 V216`, 'none', SK('#a8802a', 0.6))).join('') +
      g('lf', g('bob', CLOUD(0, 82, 1.3, dark, W_(1)) + g('spin', C(28, 52, 21, 'none', SK('#8a5a32', 1.4)) + drums, null, '--t:2.4s') +
        cat(5, 30, 46, NOW(), '#fff6e8')), 0.04, '--t:.9s') +
      g('rt', g('bob', CLOUD(48, 168, 1.2, dark, W_(1)) +
        P('M50 152 Q56 112 82 110 Q102 112 100 140 L93 142 Q94 120 82 118 Q64 118 58 154 Z', '#e9f7ef') +
        cat(48, 126, 46, NOW(), '#a8e6c8'), null, 'animation-delay:-.4s'), 0.12, '--t:.9s') +
      g('in', wind, 0.38) + bolt(36, 96, 0.28) + bolt(70, 40, 0.5) + bolt(20, 120, 0.7));
    K.flash(M * 0.28, '#fff6c2', 260); K.flash(M * 0.5, '#fff6c2', 260);
    fw(K, 'ゴロゴロ', 50, 16, 0.24, '#fff', 30, 8);
    fw(K, 'ビュオオ', 6, 58, 0.42, '#a8e6c8', 30, -8);
  });

  // ---------------- 3. タペストリー ----------------
  def('tapestry', 'salute', 4600, (K) => {
    let band = '';
    for (let i = 0; i < 11; i++) band += P(`M${8 + i * 8} 22 l7 14 M${8 + i * 8} 174 l7 14`, 'none', SK(i % 2 ? '#a8452f' : '#4f7a4a', 1)) + C(12 + i * 8, 29, 1.2, '#c99a2a', W_(0.4)) + C(12 + i * 8, 181, 1.2, '#c99a2a', W_(0.4));
    let fringe = '';
    for (let i = 0; i < 22; i++) fringe += `M${8 + i * 4} 198 v${5 + (i % 3)} `;
    const soldier = (x, c) => at(x, 150, 1, P('M0 0 V-12 M-3 0 L0 -6 L3 0 M0 -10 L5 -24', 'none', W_(0.8)) + C(0, -15, 2.6, '#efe2bf', W_(0.7)) + P('M-2 -17 Q0 -21 2 -17Z', '#8a8a9a', W_(0.6)) + P('M-6 -11 Q-6 -4 -3 0 Q0 -4 0 -11 Z', c, W_(0.7)));
    SC(K, 'tp', '#5a3b2a', `<defs><pattern id="mvxh-tp" width="2" height="1.6" patternUnits="userSpaceOnUse"><path d="M0 .8 H2" stroke="#6b4a2b" stroke-width=".25" opacity=".18"/></pattern></defs>` +
      g('gd', R(6, 18, 88, 180, '#efe2bf', 0, W_(0.6)) + R(6, 18, 88, 22, '#e3cf9e') + R(6, 170, 88, 22, '#e3cf9e') + band + P(fringe, 'none', SK('#c9a46a', 0.8)) +
        T(50, 52, 5.6, 'HIC TENPVRA EQVITAT', '#2f4f7a', SERIF + ' letter-spacing=".3"') +
        g('pop', P('M66 64 L94 54 L72 70 Z', '#e9c46a', W_(0.6)) + C(68, 67, 3.4, '#d9a640') + T(76, 80, 3.4, 'ISTI MIRANT NEKO', '#a8452f', SERIF), 0.36) +
        g('lf', g('bob', at(10, 110, 0.92, HORSE('#c9553f', '#4f7a4a')) + cat(20, 92, 38, NOW(), '#f4e6c2'), null, '--t:.35s'), 0.12, '--t:1.8s') +
        soldier(70, '#3f6f9a') + soldier(80, '#c9553f') + soldier(90, '#4f7a4a') +
        R(6, 18, 88, 180, 'url(#mvxh-tp)', 0, NS), 0.02, '--t:1s') +
      R(2, 14, 96, 4.5, '#8a5a32', 2) + C(2, 16, 3, '#e8c15a') + C(98, 16, 3, '#e8c15a') + P('M30 14 L50 0 L70 14', 'none', SK('#c9a46a', 0.6)));
    fw(K, 'ちくちく…', 6, 10, 0.06, '#fff', 24, -6);
    fw(K, 'パカラッ', 52, 62, 0.3, '#ffd94a', 30, 6);
  });

  // ---------------- 4. ステンドグラス ----------------
  def('stainedglass', 'gaze', 4600, (K) => {
    const arch = 'M12 196 V70 Q12 30 50 14 Q88 30 88 70 V196 Z';
    const cols = ['#6f95d8', '#c9553f', '#e9c46a', '#4f9a6a', '#8f6fc8', '#8fd0ff', '#ff9fbb', '#3b5fb0'];
    let panes = '';
    for (let j = 0; j < 14; j++) for (let i = 0; i < 6; i++) {
      const x = 12 + i * 12.7, y = 14 + j * 13.2, dd = Math.hypot(i - 2.5, (j - 6) / 1.4);
      const a = `M${r1(x)} ${r1(y)} H${r1(x + 12.7)} V${r1(y + 13.2)} Z`, b = `M${r1(x)} ${r1(y)} V${r1(y + 13.2)} H${r1(x + 12.7)} Z`;
      panes += g('in', P((i + j) % 2 ? a : b, pick(cols), W_(1.2)) + P((i + j) % 2 ? b : a, pick(cols), W_(1.2)), 0.06 + dd * 0.035, '--t:.35s');
    }
    let petals = '';
    for (let i = 0; i < 8; i++) petals += tf(`rotate(${i * 45} 50 40)`, E(50, 32, 3, 6, i % 2 ? '#d6334a' : '#6f95d8', W_(0.8)));
    let rays = '';
    for (let i = 0; i < 4; i++) rays += P(`M${18 + i * 18} 30 L${30 + i * 18} 30 L${50 + i * 26} 216 L${26 + i * 24} 216 Z`, cols[i], NS + OP(0.22));
    SC(K, 'sg', '#2e2a45', `<defs><clipPath id="mvxh-sg"><path d="${arch}"/></clipPath></defs>` +
      P('M0 200 H100', 'none', SK('#4a4466', 1)) + `<g clip-path="url(#mvxh-sg)">${panes}` +
      g('pop', C(50, 92, 26, '#ffe680', W_(1.4)) + g('spin', P('M50 60 V124 M18 92 H82 M27 69 L73 115 M73 69 L27 115', 'none', SK('#ffd94a', 1.4)), null, '--t:6s') + C(50, 40, 10, '#ffd94a', W_(1.2)) + petals + C(50, 40, 3, '#fff', W_(1)) +
        cat(24, 76, 52, NOW(), '#fff6c2') + P('M24 140 H76 M50 140 V196 M24 166 H76', 'none', W_(1.2)), 0.3, '--t:.8s') + '</g>' +
      P(arch, 'none', SK('#8a8399', 4)) + P(arch, 'none', W_(1)) + g('tw', rays, null, '--t:1.4s'));
    K.flash(M * 0.3, '#fff6c2', 300);
    fw(K, 'ぺかー', 58, 12, 0.34, '#fff6c2', 32, 8);
  });

  // ---------------- 5. 馬上槍試合 ----------------
  def('joust', 'kabuto', 4400, (K) => {
    const tent = (x, c) => P(`M${x} 108 L${x + 11} 76 L${x + 22} 108Z`, '#fff') + P(`M${x + 11} 76 L${x + 5} 108 H${x + 11}Z M${x + 11} 76 L${x + 17} 108 H${x + 20}Z`, c) + P(`M${x + 11} 76 V66 L${x + 17} 69 L${x + 11} 72`, c);
    let flags = P('M-2 22 Q50 40 102 22', 'none', W_(0.6));
    for (let i = 0; i < 9; i++) { const x = 4 + i * 11, y = 24 + Math.sin((i / 8) * Math.PI) * 9; flags += g('sw', P(`M${x} ${r1(y)} h7 l-3.5 8 Z`, pick(['#ff6b6b', '#ffd94a', '#8fd0ff', '#8fe8c8', '#c9a7ff']), W_(0.6)), null, `animation-delay:-${(i * 0.13).toFixed(2)}s;--t:.6s`); }
    const lance = (c) => P('M0 0 L50 -6 L50 -2 Z', c, W_(0.7)) + P('M10 -1.3 L14 -1.8 M22 -2.6 L26 -3.1 M34 -4 L38 -4.5', 'none', SK('#fff', 1.5));
    const daikon = P('M0 0 Q-7 -6 -6 -20 Q-5 -30 0 -32 Q5 -30 6 -20 Q7 -6 0 0Z', '#fffdf8') + P('M-2 -32 Q-8 -42 -6 -46 M0 -32 Q0 -44 3 -47 M2 -32 Q8 -40 9 -44', 'none', SK('#4f9a6a', 1.8)) + C(-2, -22, 0.8, INK, NS) + C(2.5, -22, 0.8, INK, NS) + P('M-1 -18 Q0 -17 1 -18', 'none', W_(0.5));
    SC(K, 'js', 'linear-gradient(#8fd0ff 0 50%,#8fe8c8 50%)', flags + tent(2, '#ff6b6b') + tent(28, '#6f95d8') + tent(54, '#ffd94a') + tent(78, '#c9a7ff') +
      R(-2, 136, 104, 4, '#c9553f', 0, W_(0.7)) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => P(`M${i * 10} 130 V146`, 'none', W_(1))).join('') +
      L('joB', at(100, 164, 0.72, tf('scale(-1 1)', HORSE('#6f95d8', '#fff'))) + L('joD', at(86, 170, 0.9, daikon) + at(74, 160, 0.56, tf('scale(-1 1)', lance('#c9a7ff'))))) +
      L('joA', at(0, 164, 0.72, HORSE('#ff6b6b', '#ffd94a')) + cat(0, 136, 32, NOW()) + at(26, 160, 0.56, lance('#ffd94a'))) +
      boom(50, 156, 18, 0.43) + boom(50, 156, 9, 0.45, '#fff'));
    K.flash(M * 0.43, '#fff', 260);
    fw(K, 'いざ!', 8, 16, 0.06, '#ff6b6b', 34, -8);
    fw(K, 'カキーン!!', 30, 40, 0.44, '#ffd94a', 36, -6);
  });

  // ---------------- 6. クッションを守るドラゴン ----------------
  def('hoard', 'cushion', 4600, (K) => {
    const cush = (x, y, w, c, rot, f) => g('dn', at(x, y, 1, tf(`rotate(${rot})`, R(-w / 2, -w * 0.32, w, w * 0.64, c, w * 0.18) + C(0, 0, 1.2, '#fff', W_(0.6)) + P(`M${-w / 2} ${-w * 0.3} l-2 -2 M${w / 2} ${-w * 0.3} l2 -2 M${-w / 2} ${w * 0.3} l-2 2 M${w / 2} ${w * 0.3} l2 2`, 'none', SK('#ffd94a', 1.4)))), f, '--y:240px;--t:.55s');
    let pile = '';
    const rows = [[198, 7, 20], [184, 6, 19], [170, 5, 18], [157, 4, 17], [145, 3, 16]];
    const cc = ['#ff9fbb', '#8fd0ff', '#ffd94a', '#c9a7ff', '#8fe8c8', '#ffa95e'];
    let k = 0;
    rows.forEach(([y, n, w]) => { for (let i = 0; i < n; i++) { pile += cush(50 + (i - (n - 1) / 2) * w * 0.86 + rnd(-1, 1), y, w, cc[k % 6], r1(rnd(-12, 12)), 0.04 + k * 0.012); k++; } });
    let coins = '';
    for (let i = 0; i < 9; i++) coins += E(rnd(6, 94), rnd(204, 212), 2.6, 1.3, '#ffd94a', W_(0.5));
    const horns = P('M104 54 Q98 32 106 20 Q110 36 116 52Z M126 52 Q130 34 136 20 Q144 32 138 54Z', '#ffd94a');
    const wing = (sx) => tf(`scale(${sx} 1)`, P('M0 0 Q14 -26 34 -30 Q30 -20 32 -12 Q24 -14 22 -6 Q14 -8 12 2 Z', '#8f6fc8', W_(0.9)));
    const knight = P('M0 0 V-8 M-2 0 L0 -4 L2 0 M0 -6 L5 -3', 'none', W_(0.7)) + C(0, -11, 3, '#c8ccd8', W_(0.7)) + P('M-2 -11 H2', 'none', W_(0.5));
    SC(K, 'hd', 'radial-gradient(circle at 50% 75%,#5a4470,#221b2e 72%)',
      P('M0 0 H100 V20 L92 34 L86 18 L76 40 L68 16 L56 30 L46 14 L34 36 L24 18 L14 30 L6 16 L0 24Z', '#3b3150') +
      twinkle(10, 120, 210, '#ffd94a') + coins + pile +
      g('dn', at(50, 112, 1, g('wgl', wing(-1), null, '--t:.4s') + g('wgr', wing(1), null, '--t:.4s')) + cat(28, 96, 44, sitcat('jito'), '#a8e6c8', horns) +
        g('smk', C(52, 116, 2.5, '#fff', W_(0.6)) + C(57, 110, 3.4, '#fff', W_(0.6)) + C(63, 102, 4.4, '#fff', W_(0.6)), 0.62), 0.42, '--y:160px;--t:.7s') +
      L('hdk', at(-8, 200, 1.2, knight) + T(2, 180, 6, '!?', '#fff')));
    fw(K, 'ドサドサ', 8, 30, 0.08, '#ff9fbb', 30, -6);
    fw(K, 'ふしゅー…', 56, 36, 0.64, '#fff', 24, 6);
  });

  // ---------------- 7. 浦島太郎 ----------------
  def('urashima', 'sit', 5000, (K) => {
    let bub = '';
    for (let i = 0; i < 12; i++) bub += g('bub', C(rnd(4, 96), rnd(150, 230), r1(rnd(1, 2.6)), '#ffffff55', SK('#fff', 0.6)), null, `animation-delay:-${rnd(0, 3).toFixed(2)}s;--t:${rnd(2, 3.4).toFixed(2)}s`);
    let weed = '';
    [6, 18, 80, 92].forEach((x, i) => { weed += g('sw', P(`M${x} 216 Q${x - 6} 200 ${x} 186 Q${x + 6} 172 ${x} 160`, 'none', SK('#3f8a5a', 3)), null, `${OB}animation-delay:-${i * 0.3}s;--t:1.6s`); });
    const turtle = E(50, 150, 26, 13, '#6fae6a') + P('M34 146 L42 140 L58 140 L66 146 L58 152 L42 152Z M42 140 L36 136 M58 140 L64 136 M42 152 L36 158 M58 152 L64 158', 'none', SK('#3f6f3a', 0.8)) +
      E(80, 146, 7, 5.5, '#a8d88a') + C(83, 144, 0.9, INK, NS) + P('M30 158 Q22 170 14 166 Q20 160 28 154Z M64 160 Q70 172 78 170 Q74 164 68 157Z M34 142 Q22 130 16 132 Q22 140 32 146Z', '#a8d88a');
    const beard = g('in', P('M90 104 Q96 150 121 172 Q146 150 152 104 Q121 120 90 104Z', '#fff') + P('M84 72 q12 -9 24 0 M134 72 q12 -9 24 0', 'none', SK('#fff', 7)), 0.7);
    const palace = R(64, 50, 26, 14, '#ff6b6b', 0, W_(0.6)) + P('M60 50 L77 40 L94 50Z M66 40 L77 32 L88 40Z', '#ffd94a', W_(0.6)) + R(72, 56, 10, 8, '#7a2a2a', 0, W_(0.5));
    SC(K, 'ur', 'linear-gradient(#6fd0ee,#2a6fb0 60%,#1d3f78)', P('M10 0 L30 0 L60 216 L36 216Z M60 0 L76 0 L100 160 L86 170Z', '#fff', NS + OP(0.12)) +
      g('in', palace, 0.08, '--t:1s') + weed + bub +
      L('urswim', g('bob', turtle + cat(32, 110, 36, sitcat('dot'), '', beard), null, '--t:1.1s')) +
      g('dn', R(58, 172, 14, 10, '#2b2b2b', 1.5) + P('M65 172 V182 M58 177 H72', 'none', SK('#d6334a', 1.2)) + L('urlid', R(57, 168, 16, 4, '#2b2b2b', 1.5)), 0.5, '--y:300px') +
      L('ursmoke', C(52, 150, 16, '#fff', W_(0.8)) + C(38, 132, 14, '#fff', W_(0.8)) + C(64, 128, 15, '#fff', W_(0.8)) + C(50, 116, 13, '#fff', W_(0.8)) + C(36, 152, 10, '#fff', W_(0.8)) + C(66, 152, 10, '#fff', W_(0.8))));
    fw(K, 'すいー…', 8, 30, 0.1, '#fff', 26, -6);
    fw(K, 'もくもく', 50, 46, 0.6, '#fff', 28, 6);
    fw(K, 'おじいさん', 10, 22, 0.8, '#ffd94a', 30, -6);
  });

  // ---------------- 8. かぐや姫 ----------------
  def('kaguya', 'tere', 4600, (K) => {
    let grove = '';
    for (let i = 0; i < 10; i++) {
      const x = i * 10.5 - 2, w = 4 + (i % 3);
      if (Math.abs(x - 50) < 8) continue;
      const c = ['#4f9a6a', '#6fae6a', '#3f7f5a'][i % 3];
      grove += R(x, -2, w, 220, c, 1.5, W_(0.7)) + [30, 62, 94, 126, 158, 190].map((y) => P(`M${r1(x)} ${y + (i % 2) * 9} h${w}`, 'none', W_(0.6))).join('') + P(`M${r1(x + w)} ${40 + i * 7} q8 -2 12 4 q-8 2 -12 -4Z`, '#8fca7a', W_(0.5));
    }
    SC(K, 'kg', 'linear-gradient(#152242,#2f4f5f)', g('tw', C(78, 26, 12, '#fff6c2', W_(0.8)), null, '--t:2s') + twinkle(10, 4, 60) + grove +
      g('in', C(50, 130, 22, '#ffe68088', NS), 0.05, '--t:.8s') +
      R(44, 128, 12, 90, '#9fd88a', 0, W_(0.8)) + P('M44 160 h12 M44 192 h12', 'none', W_(0.6)) +
      g('pop', P('M50 128 L40 100 M50 128 L50 96 M50 128 L60 100 M50 128 L32 116 M50 128 L68 116', 'none', SK('#ffd94a', 1.6)), 0.4) +
      L('kgcat', g('pop', cat(38, 104, 24, NOW()) + P('M37 122 Q29 112 33 100 Q39 114 50 116 Q61 114 67 100 Q71 112 63 122', 'none', SK('#ff9fbb', 1.4)), 0.42)) +
      L('kgtop', P('M44 -2 H56 V126 L44 130Z', '#9fd88a', W_(0.8)) + P('M44 34 h12 M44 66 h12 M44 98 h12', 'none', W_(0.6))) +
      L('kgslash', P('M30 136 L70 120', 'none', SK('#fff', 2.4))));
    K.flash(M * 0.3, '#fff', 200);
    fw(K, 'スパッ', 60, 40, 0.3, '#fff', 32, -10);
    fw(K, 'ぴかー', 8, 36, 0.44, '#ffd94a', 32, -6);
    fw(K, 'つきへ…', 50, 14, 0.74, '#fff6c2', 24, 6);
  });

  // ---------------- 9. ランプの魔人 ----------------
  def('genie', 'doya', 4600, (K) => {
    const lamp = P('M30 182 Q32 168 48 166 Q64 168 66 182 Q60 190 48 190 Q36 190 30 182Z', '#ffd94a') + P('M64 176 Q76 172 88 162 Q86 172 72 184', '#ffd94a') +
      P('M32 176 Q20 172 22 182 Q26 190 36 186', 'none', W_(1.4)) + E(48, 165, 6, 2.4, '#f5b800') + C(48, 161, 2, '#f5b800') + R(40, 189, 16, 4, '#f5b800', 1) + P('M38 176 Q42 172 48 172', 'none', SK('#fff', 1.2));
    let puffs = '';
    [[88, 158, 3], [90, 148, 4], [84, 138, 5], [76, 128, 6]].forEach(([x, y, r], i) => { puffs += g('pop', C(x, y, r, '#c9e6ff', W_(0.7)), 0.24 + i * 0.03); });
    const wish = (x, f, inner) => g('pop', C(x, 0, 9, '#fff', W_(0.8)) + inner, f);
    SC(K, 'gn', 'linear-gradient(#3b2a6b,#8f4f8f 70%,#e8a05a)', twinkle(14, 4, 120) + C(80, 22, 7, '#fff6c2', NS) + C(83, 20, 6, '#3b2a6b', NS) +
      P('M-2 192 Q30 178 60 190 T102 186 V218 H-2Z', '#e8b86a') + puffs +
      g('gr', P('M88 160 Q96 140 80 128 Q64 116 70 104 Q58 112 54 124 Q56 140 76 146 Q84 152 84 162Z', '#c9e6ff') + cat(14, 46, 70, NOW(), '#8fd0ff'), 0.34, '--t:.8s') +
      L('gnrub', lamp, OB) +
      g('pop', R(4, 20, 58, 20, '#fff', 6, W_(0.8)) + P('M40 40 L46 48 L48 40', '#fff', W_(0.8)) + P('M40 39.4 H48', 'none', SK('#fff', 1.4)) + T(33, 33, 6, 'ねがいを みっつ'), 0.5) +
      at(0, 106, 1, wish(20, 0.62, P('M14 0 Q20 -5 26 0 Q20 5 14 0Z M26 0 L30 -3 V3Z', '#8fd0ff', W_(0.6))) + wish(50, 0.7, R(44, -4, 12, 8, '#ff9fbb', 2.5, W_(0.6))) + wish(80, 0.78, T(80, 3, 8, 'Zz'))));
    K.flash(M * 0.33, '#fff', 300);
    fw(K, 'ゴシゴシ', 46, 70, 0.04, '#ffd94a', 28, 6);
    fw(K, 'ボワン!', 54, 44, 0.34, '#c9e6ff', 34, -8);
  });

  // ---------------- 10. しかけ絵本 ----------------
  def('popupbook', 'wave', 4600, (K) => {
    const tree = (x, y, s) => at(x, y, s, P('M0 0 V-14', 'none', W_(1.4)) + C(0, -20, 8, '#8fe8c8') + C(-3, -22, 2, '#fff', NS));
    const castle = R(28, 72, 44, 40, '#ffc4d6') + R(22, 60, 12, 52, '#ff9fbb') + R(66, 60, 12, 52, '#ff9fbb') + P('M20 60 L28 46 L36 60Z M64 60 L72 46 L80 60Z', '#8fd0ff') + P('M43 112 V96 Q50 88 57 96 V112Z', '#c9a7ff') +
      P('M28 46 V38 L33 40 L28 42 M72 46 V38 L77 40 L72 42', '#ffd94a', W_(0.6)) + R(46, 78, 8, 8, '#fff6c2', 2);
    SC(K, 'pb', 'repeating-linear-gradient(90deg,#d9a86c 0 30px,#cf9c60 30px 33px)',
      g('up', P('M2 132 Q26 124 50 132 L50 204 Q26 196 2 204Z', '#d6334a') + P('M98 132 Q74 124 50 132 L50 204 Q74 196 98 204Z', '#d6334a') +
        P('M4 128 Q28 120 50 128 L50 200 Q28 192 4 200Z', '#fffdf8') + P('M96 128 Q72 120 50 128 L50 200 Q72 192 96 200Z', '#fffdf8') + P('M50 128 V200', 'none', W_(0.6)) +
        P('M10 150 H40 M10 158 H36 M60 150 H90 M60 158 H86', 'none', SK('#c8c0b0', 1)), 0, '--y:120px;--t:.6s') +
      L('pbfold', g('gr', castle + P('M50 112 V130', 'none', W_(0.8)), 0.1) + g('gr', tree(12, 136, 1.2), 0.16) + g('gr', tree(88, 136, 1.2), 0.2) +
        g('gr', P('M80 30 V60', 'none', W_(0.6)) + C(80, 26, 7, '#ffd94a'), 0.24) + g('gr', P('M18 40 V62', 'none', W_(0.6)) + CLOUD(4, 22, 0.7), 0.27) +
        g('gr', R(28, 140, 44, 3, '#fff', 0, W_(0.6)) + cat(30, 106, 40, NOW()), 0.3), OB) +
      L('pbpage', P('M50 128 Q72 120 96 128 L96 200 Q72 192 50 200Z', '#fffdf8'), 'transform-origin:0 50%') +
      g('gr', R(24, 92, 52, 30, '#fff6c2', 4, W_(1)) + T(50, 112, 10, 'おしまい') + P('M50 122 V142', 'none', W_(0.8)), 0.8) +
      g('pull', R(80, 196, 14, 8, '#ffd94a', 2, W_(0.7)) + T(87, 202, 4, 'PULL'), null, '--t:.5s'));
    fw(K, 'ぱかっ', 8, 30, 0.1, '#ff9fbb', 30, -6);
    fw(K, 'ぺらっ', 56, 44, 0.66, '#fff', 28, 6);
  });

  // ---------------- 11. 洞窟の壁画 ----------------
  def('cavepainting', 'stare', 4400, (K) => {
    const O = SK('#b5482a', 1.8), B = SK('#3a2a20', 1.6);
    const human = (x, f) => D(`M${x} 150 l-3 8 M${x} 150 l3 8 M${x} 150 v-10 l-4 4 M${x} 142 l5 -3`, f, 0.6, B) + D(`M${x + 2} 136 a2.4 2.4 0 1 0 0.1 0`, f, 0.3, B);
    const hand = (x, y, r, f) => g('in', at(x, y, 1, tf(`rotate(${r})`, P('M-4 0 Q-5 -6 -4 -8 L-6 -16 Q-5 -18 -4 -16 L-2 -9 L-2 -18 Q0 -20 0 -18 L0 -9 L2 -17 Q4 -18 3.6 -15 L2.4 -8 L5 -13 Q7 -13 6 -11 L4 -4 Q4 2 0 2 Q-4 2 -4 0Z', '#b5482a', NS + OP(0.85)))), f, '--t:.2s');
    let blot = '';
    for (let i = 0; i < 8; i++) blot += E(rnd(0, 100), rnd(0, 200), r1(rnd(8, 20)), r1(rnd(5, 12)), '#5a3b25', NS + OP(0.15));
    SC(K, 'cv', 'radial-gradient(circle at 50% 40%,#c99a6a,#7a5536 70%,#3b2a1e)', `<defs><radialGradient id="mvxh-cvg" cx="60%" cy="80%" r="80%"><stop offset=".3" stop-color="#ffcf6b" stop-opacity="0"/><stop offset="1" stop-color="#1d120a" stop-opacity=".55"/></radialGradient></defs>` + blot +
      D('M12 72 Q16 58 30 60 L34 48 L39 58 L46 49 L48 60 Q66 60 76 66 Q90 72 88 88 Q86 98 78 100 L78 114 M70 100 L68 114 M36 98 L34 114 M26 96 L22 110 M18 92 Q8 84 12 72', 0.05, 1.6, O) +
      D('M88 82 Q100 70 94 52', 0.3, 0.4, O) + D('M34 70 h0.1 M20 78 l-8 -2 M20 82 l-8 2', 0.32, 0.3, B) +
      human(18, 0.38) + human(30, 0.44) + human(42, 0.5) +
      D('M50 128 Q58 120 66 128 Q58 136 50 128 M66 128 L71 123 V133Z', 0.56, 0.5, O) +
      D('M80 30 a1.5 1.5 0 1 1 1.5 1.5 a3.5 3.5 0 1 1 -3.5 -3.5 a5.5 5.5 0 1 1 5.5 5.5 a7.5 7.5 0 1 1 -7.5 -7.5', 0.6, 0.6, SK('#ffd94a', 1.4)) +
      hand(10, 36, -10, 0.62) + hand(92, 104, 14, 0.66) + hand(58, 26, 4, 0.7) + hand(8, 186, -20, 0.74) +
      cat(54, 160, 40, NOW(), '#f2dcc0') + at(52, 190, 1, P('M0 0 L-4 -16', 'none', SK('#6b4a2b', 2)) + g('flk', P('M-4 -16 Q-9 -22 -4 -30 Q0 -22 -2 -20 Q1 -24 -4 -16Z', '#ffa95e', W_(0.6)), null, '--t:.2s;' + OB)) +
      g('flk', R(-5, -5, 110, 230, 'url(#mvxh-cvg)', 0, NS), null, '--t:.3s'));
    fw(K, 'ゴリゴリ…', 8, 64, 0.08, '#ffd94a', 26, -6);
    fw(K, 'できた', 60, 70, 0.8, '#fff', 26, 6);
  });

  // ---------------- 12. 砂時計の世界 ----------------
  def('hourglass', 'loaf', 4800, (K) => {
    const glass = 'M26 28 H74 Q74 84 53 112 Q74 140 74 196 H26 Q26 140 47 112 Q26 84 26 28Z';
    let nums = '';
    ['XII', 'III', 'VI', 'IX', 'I', 'X'].forEach((t, i) => { nums += g('tw', T(rnd(6, 94), 10 + i * 36, 6, t, '#fff6c2', SERIF), null, `animation-delay:-${i * 0.3}s;--t:1.3s`); });
    SC(K, 'hg', 'linear-gradient(#3b2f6b,#c97a8f 80%,#ffd0a0)', nums + `<defs><clipPath id="mvxh-hg"><path d="${glass}"/></clipPath></defs>` +
      g('pop', L('hgflip', P(glass, '#e8f6ff', NS + OP(0.45)) +
        `<g clip-path="url(#mvxh-hg)">` + L('hgtop', R(20, 46, 60, 66, '#f2c46a', 0, NS), OB) + L('hgstream', R(49.2, 110, 1.6, 86, '#f2c46a', 0, NS)) +
        L('hgcat', cat(35, 166, 30, NOW())) + L('hgpile', P('M20 196 Q24 180 50 172 Q76 180 80 196Z', '#f2c46a', NS), OB) + '</g>' +
        P(glass, 'none', W_(1.2)) + P('M30 40 Q30 76 44 98', 'none', SK('#fff', 1.4)) +
        R(16, 20, 68, 8, '#a86a3a', 3) + R(16, 196, 68, 8, '#a86a3a', 3) + R(18, 28, 4, 168, '#c98a4a', 2) + R(78, 28, 4, 168, '#c98a4a', 2)), 0, '--t:.7s'));
    fw(K, 'さらさら…', 6, 30, 0.1, '#fff6c2', 26, -6);
    fw(K, 'くるっ', 58, 40, 0.62, '#ffd94a', 34, 8);
    fw(K, '…あれ', 12, 70, 0.8, '#fff', 24, -4);
  });

  // ---------------- 13. ジャックと豆の木 ----------------
  def('beanstalk', 'hang', 4600, (K) => {
    const stalk = 'M50 220 C30 180 70 150 50 120 C30 90 70 60 50 30 C40 15 55 5 50 -8';
    let leaves = '';
    [[42, 196, -30], [60, 170, 30], [40, 138, -40], [60, 104, 30], [38, 80, -30], [60, 50, 40], [44, 22, -30]].forEach(([x, y, r], i) => {
      leaves += g('pop', at(x, y, 1, tf(`rotate(${r})`, P(`M0 0 Q${i % 2 ? 10 : -10} -6 ${i % 2 ? 14 : -14} -2 Q${i % 2 ? 10 : -10} 6 0 0Z`, '#8fca7a', W_(0.8)))), 0.06 + i * 0.05);
    });
    SC(K, 'bs', 'linear-gradient(#8fd0ff,#d6f0ff 76%,#8fe8c8 76%)',
      g('dn', R(20, -10, 10, 30, '#b8b2c8', 0, W_(0.8)) + R(36, -10, 14, 24, '#c8c2d8', 0, W_(0.8)) + P('M20 -2 h10 M36 4 h14', 'none', W_(0.5)) + CLOUD(-6, 4, 1.4) + CLOUD(40, 10, 1.6) + CLOUD(-2, 18, 1.2), 0.3, '--y:60px') +
      CLOUD(60, 120, 0.7) + CLOUD(4, 70, 0.6) +
      D(stalk, 0.02, 1.8, W_(8)) + D(stalk, 0.02, 1.8, SK('#4f9a6a', 6.4)) + D(stalk, 0.02, 1.8, SK('#8fca7a', 2)) + leaves +
      L('bsclimb', cat(32, 168, 30, NOW())) +
      L('bsegg', E(72, 200, 5, 6.5, '#ffd94a') + P('M70 196 q1 -3 3 -3', 'none', SK('#fff', 1))));
    fw(K, 'にょきにょき', 6, 70, 0.06, '#8fca7a', 28, -6);
    fw(K, 'よじよじ', 56, 50, 0.4, '#fff', 26, 6);
    fw(K, 'コロン', 56, 82, 0.86, '#ffd94a', 30, 8);
  });

  // ---------------- 14. 桃太郎 ----------------
  def('momotaro', 'jump', 4400, (K) => {
    const L1 = 'M50 118 Q30 120 30 140 Q32 160 50 164 Q44 140 50 118Z', R1 = 'M50 118 Q70 120 70 140 Q68 160 50 164 Q56 140 50 118Z';
    let rip = '';
    for (let i = 0; i < 7; i++) rip += P(`M${30 + (i % 3) * 14} ${i * 32} q4 -3 8 0`, 'none', SK('#fff', 1) + ` class="mvx-h-rip" style="animation-delay:-${(i * 0.2).toFixed(1)}s"`);
    const tree = (x, y) => at(x, y, 1, P('M0 0 V-10', 'none', W_(1.4)) + C(0, -16, 9, '#6fae6a'));
    SC(K, 'mm', 'linear-gradient(#bfe8a0,#8fca7a)', P('M38 -2 Q30 60 34 110 Q40 170 10 218 H90 Q64 170 66 110 Q70 60 62 -2Z', '#6fc0e8') + rip +
      tree(10, 40) + tree(88, 70) + tree(14, 110) + tree(90, 150) +
      L('mmfloat', g('bob', E(50, 166, 22, 4, '#4fa0d0', NS) + L('mmcat', cat(36, 128, 28, NOW())) + L('mmL', P(L1, '#ffb3c1') + P('M40 128 q4 -4 8 -2', 'none', SK('#fff', 1.4)), 'transform-origin:100% 100%') + L('mmR', P(R1, '#ffb3c1'), 'transform-origin:0 100%') +
        L('mmlf', P('M50 118 Q42 110 36 114 Q42 120 50 118Z M50 118 Q58 110 64 114 Q58 120 50 118Z', '#6fae6a', W_(0.7))), null, '--t:.8s')) +
      g('gr', P('M74 160 V96', 'none', W_(1.2)) + R(74, 96, 12, 40, '#fff', 0, W_(0.7)) + T(80, 106, 6, '日', '#d6334a') + T(80, 114, 6, '本', '#d6334a') + T(80, 122, 6, '一', '#d6334a'), 0.62));
    K.flash(M * 0.5, '#fff6c2', 260);
    fw(K, 'どんぶらこ…', 6, 14, 0.05, '#fff', 26, -6);
    fw(K, 'パカッ!', 50, 44, 0.5, '#ff9fbb', 34, 8);
  });

  // ---------------- 15. ラプンツェル ----------------
  def('rapunzel', 'tilt', 4600, (K) => {
    const braid = 'M54 72 Q68 100 56 130 Q44 160 58 188 Q62 198 60 206';
    let stones = '';
    for (let j = 0; j < 12; j++) stones += P(`M32 ${80 + j * 11} h36 M${40 + (j % 2) * 8} ${80 + j * 11} v11 M${56 + (j % 2) * 6} ${80 + j * 11} v11`, 'none', SK('#a8a090', 0.6));
    const hw = (16 / 102) * 240; // 顔の幅が 16 になる大きさ
    SC(K, 'rp', 'linear-gradient(#8fd0ff,#ffe0ec)', CLOUD(2, 30, 0.9) + CLOUD(66, 60, 0.8) +
      P('M-2 216 V190 Q8 180 16 190 Q24 178 32 188 V216Z M68 216 V188 Q78 176 88 188 Q96 180 102 188 V216Z', '#4f9a6a') +
      R(32, 44, 36, 176, '#e6ddc8') + stones + P('M28 46 L50 4 L72 46Z', '#6f95d8') + P('M50 4 V-6 L58 -3 L50 0', '#ff6b6b', W_(0.6)) +
      P('M41 74 V60 Q50 48 59 60 V74Z', '#3b2f4f') + g('pop', cat(50 - (121 * hw) / 240, 64 - (84 * hw) / 240, hw, head('open')), 0.04) + R(39, 72, 22, 3, '#c8bfa8', 1) +
      D(braid, 0.1, 1.3, W_(5.4)) + D(braid, 0.1, 1.3, SK('#fff2c2', 3.8)) +
      g('pop', C(60, 207, 3, '#fff2c2'), 0.36) +
      L('rpclimb', cat(50, 182, 18, PS('crown'))));
    fw(K, 'するする…', 4, 40, 0.14, '#fff', 26, -6);
    fw(K, 'よいしょ', 62, 66, 0.52, '#ffd94a', 26, 6);
  });

  // ---------------- 16. 点描画 ----------------
  def('pointillism', 'umbrella', 4400, (K) => {
    const pat = (id, cs) => `<pattern id="mvxh-p${id}" width="3" height="3" patternUnits="userSpaceOnUse" stroke="none"><rect width="3" height="3" fill="${cs[0]}"/><circle cx=".8" cy=".8" r=".75" fill="${cs[1]}"/><circle cx="2.3" cy="2" r=".75" fill="${cs[2]}"/><circle cx="2.2" cy=".6" r=".5" fill="${cs[3]}"/></pattern>`;
    const defs = '<defs>' + pat(0, ['#c9e6ff', '#fff', '#a8c8f0', '#ffe0ec']) + pat(1, ['#8fca7a', '#ffd94a', '#4f9a6a', '#c9e68a']) + pat(2, ['#6fa8d8', '#c9e6ff', '#3f7fb0', '#fff']) +
      pat(3, ['#3f7f5a', '#6fae6a', '#2f5f4a', '#8fca7a']) + pat(4, ['#ff9fbb', '#ffc4d6', '#d6334a', '#fff']) + '</defs>';
    const tree = (x, y, s) => at(x, y, s, R(-1.5, -6, 3, 30, '#6b4a2b', 0, NS) + E(0, -18, 12, 18, 'url(#mvxh-p3)', NS));
    let dots = '';
    for (let i = 0; i < 46; i++) dots += g('pop', C(rnd(2, 98), rnd(4, 212), r1(rnd(1, 2.2)), pick(['#ff9fbb', '#8fd0ff', '#ffd94a', '#8fe8c8', '#c9a7ff', '#ffa95e']), NS), rnd(0.02, 0.6), '--t:.3s');
    SC(K, 'pt', '#f4ecd6', defs + g('in', R(0, 0, 100, 112, 'url(#mvxh-p0)', 0, NS), 0.05) + g('in', R(0, 104, 100, 26, 'url(#mvxh-p2)', 0, NS) + g('bob', P('M70 112 h20 l-3 4 h-14Z M80 112 V100 L88 108Z', '#fff', NS), null, '--t:1.2s'), 0.12) +
      g('in', P('M-2 126 Q50 118 102 128 V218 H-2Z', 'url(#mvxh-p1)', NS), 0.2) + g('in', tree(14, 122, 1.4) + tree(86, 120, 1) + tree(64, 116, 0.7), 0.28) +
      g('in', cat(28, 138, 44, NOW()) + P('M30 136 Q50 112 72 132 Q62 128 50 130 Q40 128 30 136Z', 'url(#mvxh-p4)', W_(0.6)) + P('M51 130 V170', 'none', W_(0.8)), 0.36) +
      g('in', at(80, 196, 1, P('M-6 0 Q0 -4 6 0 Q0 4 -6 0Z M6 0 l3 -3 v6Z', 'url(#mvxh-p2)', NS)) + P('M54 172 Q70 190 74 196', 'none', SK('#6b4a2b', 0.5)), 0.46) + dots);
    fw(K, 'ぽちぽちぽち…', 6, 14, 0.06, '#ff9fbb', 24, -6);
    fw(K, 'てん。', 60, 60, 0.62, '#8fd0ff', 28, 6);
  });

  // ---------------- 17. 星月夜 ----------------
  def('starrynight', 'tsukimi', 4600, (K) => {
    const sw = (d, c, w) => P(d, 'none', SK(c, w) + ' stroke-dasharray="3 2.4" class="mvx-h-flow"');
    const star = (x, y, r, dl) => g('pulse', C(x, y, r * 1.9, 'none', SK('#e9d86a', 0.8) + ' stroke-dasharray="1.6 1.2"') + C(x, y, r * 1.4, '#fff6c288', SK('#8fb8f0', 0.6)) + C(x, y, r, '#ffe680', W_(0.6)), null, `animation-delay:-${dl}s`);
    let houses = '';
    for (let i = 0; i < 7; i++) { const x = 30 + i * 10, y = 186 - (i % 3) * 3; houses += R(x, y, 8, 7, '#3f5f9a', 0, W_(0.6)) + P(`M${x - 1} ${y} L${x + 4} ${y - 4} L${x + 9} ${y}Z`, '#2f3f6a', W_(0.6)) + R(x + 2.5, y + 2, 2.5, 2.5, '#ffd94a', 0, NS); }
    SC(K, 'sn', '#1d2f6b',
      g('in', sw('M-4 70 Q20 50 40 66 Q60 84 80 62 Q92 50 106 58', '#c9e0ff', 2.4) + sw('M-4 84 Q24 66 44 80 Q64 96 84 76 Q96 66 106 72', '#8fb8f0', 2) +
        sw('M52 64 a4 4 0 1 1 4 4 a9 9 0 1 1 -9 -9 a14 14 0 1 1 14 14', '#e9d86a', 2.2) + sw('M-4 120 Q30 104 60 118 Q80 128 106 112', '#8fb8f0', 2) +
        sw('M-4 30 Q30 18 60 30 Q80 38 106 26', '#6f95d8', 2) + sw('M-4 140 Q40 128 70 140 T106 136', '#c9e0ff', 1.6), 0.02, '--t:1s') +
      star(18, 44, 3.4, 0) + star(30, 100, 2.6, 0.3) + star(76, 104, 3, 0.6) + star(62, 30, 2.2, 0.9) + star(10, 130, 2, 1.2) +
      g('pulse', C(84, 26, 11, '#ffd94a88', SK('#ffa95e', 1)) + P('M80 18 A9 9 0 1 0 92 30 A7 7 0 0 1 80 18Z', '#ffd94a', W_(0.8)), null, '--t:1.4s') +
      P('M-2 218 V176 Q30 160 60 172 Q80 178 102 166 V218Z', '#2f3f8a') + houses + P('M64 182 V160 L66 150 L68 160 V182', '#2f3f6a', W_(0.6)) +
      cat(44, 150, 30, NOW(), '#e6eeff') +
      g('cyp', P('M12 218 Q0 170 8 130 Q12 96 18 66 Q24 100 30 136 Q34 180 28 218Z', '#1f3b2a') + P('M14 210 Q10 170 16 120 M22 210 Q24 160 20 100', 'none', SK('#4f7a4a', 1.2)), null, '--t:1.6s;' + OB));
    fw(K, 'ぐるぐる…', 6, 52, 0.18, '#e9d86a', 26, -6);
    fw(K, 'うずうず', 50, 64, 0.52, '#c9e0ff', 26, 6);
  });

  // ---------------- 18. 叫び ----------------
  def('scream', 'gaan', 4200, (K) => {
    const wv = (y, c, a) => P(`M-50 ${y} q12.5 -${a} 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 V${y + 30} H-50Z`, c, NS);
    SC(K, 'sc', '#ff8a3c', L('scsky', wv(14, '#ffb35a', 6) + wv(30, '#e8553a', 7) + wv(46, '#ffd06a', 5) + wv(62, '#ff8a3c', 7) + wv(78, '#e8553a', 6)) +
      P('M-2 92 Q30 86 50 96 Q70 106 102 98 V160 H-2Z', '#2f4f7a', NS) + L('scsea', P('M-90 110 q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 M-90 128 q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0', 'none', SK('#6f95d8', 1.6))) +
      P('M-2 96 Q20 100 26 120 Q30 140 20 160 H-2Z', '#3f5a3a', NS) +
      P('M-4 216 L102 118 V142 L36 216Z', '#b5703a') + P('M-4 176 L102 96 M-4 194 L102 108', 'none', W_(1.2)) + [10, 26, 42, 58, 74, 90].map((x) => P(`M${x} ${r1(176 - (x + 4) * 0.755)} v${r1(18 - (x + 4) * 0.11)}`, 'none', W_(0.8))).join('') +
      g('lf', g('bob', E(84, 102, 2.4, 7, '#4f9a6a', W_(0.6)) + E(92, 98, 2.4, 7, '#4f9a6a', W_(0.6)), null, '--t:1.4s'), 0.3, '--t:2s') +
      g('wob', cat(14, 118, 72, NOW(), '#e8f0d8'), null, '--t:.9s;' + OB) +
      g('in', R(64, 200, 32, 8, '#fff', 1, W_(0.5)) + T(80, 205.6, 4, '叫び（ねこ）'), 0.5));
    fw(K, 'あー…', 8, 20, 0.2, '#fff', 34, -8);
    fw(K, '(小声)', 58, 30, 0.42, '#fff6c2', 22, 6);
  });

  // ---------------- 19. キュビスム ----------------
  def('cubism', 'sideeye', 4200, (K) => {
    const polys = [[10, 50, 52, 50, 44, 84, 10, 88], [52, 50, 90, 50, 90, 80, 44, 84], [10, 88, 44, 84, 40, 124, 10, 124], [44, 84, 90, 80, 90, 104, 60, 106], [40, 124, 44, 84, 60, 106, 66, 124], [60, 106, 90, 104, 90, 124, 66, 124]];
    const off = [[-4, -5, -3], [5, -3, 3], [-5, 3, 2], [4, 1, -4], [0, 5, 2], [6, 6, -2]];
    const tints = ['#f6c8a0', '#a8c8e8', '#e8d890', '#c8a8d8', '#fffdf8', '#b8d8a8'];
    let defs = '<defs>', frags = '';
    polys.forEach((p, i) => {
      defs += `<clipPath id="mvxh-cb${i}"><polygon points="${p.join(' ')}"/></clipPath>`;
      frags += L('cub', `<g clip-path="url(#mvxh-cb${i})">${R(0, 40, 100, 90, tints[(i + 3) % 6], 0, NS)}${cat(16, 54, 70, NOW(), tints[i])}</g><polygon points="${p.join(' ')}" fill="none" stroke-width="1.2"/>`, `--fx:${off[i][0]}px;--fy:${off[i][1]}px;--fr:${off[i][2]}deg`);
    });
    let bg = '';
    for (let i = 0; i < 14; i++) { const x = rnd(-10, 90), y = rnd(-10, 200); bg += P(`M${r1(x)} ${r1(y)} l${r1(rnd(14, 40))} ${r1(rnd(-10, 10))} l${r1(rnd(-10, 10))} ${r1(rnd(16, 40))} l${r1(rnd(-30, -10))} ${r1(rnd(0, 8))}Z`, pick(['#a88a5a', '#8a8a7a', '#6f8aa8', '#8a9a5a', '#c9b48a', '#5a6a7a']), W_(0.6) + OP(0.8)); }
    SC(K, 'cb', '#c9a46a', defs + '</defs>' + g('in', bg, 0.02) +
      g('in', P('M60 150 Q50 140 56 130 Q64 120 72 130 Q80 120 88 130 Q94 140 84 150 L84 196 H60Z', '#b5703a') + C(72, 170, 5, '#3b2a1e') + P('M72 130 V100', 'none', W_(1.4)), 0.1) +
      g('in', R(6, 140, 30, 22, '#efe6cc', 0, W_(0.6)) + T(21, 154, 7, 'JOU', INK, SERIF), 0.16) + frags +
      g('pop', at(78, 60, 1, P('M-12 0 Q0 -10 12 0 Q0 10 -12 0Z', '#fff') + C(0, 0, 4, '#6f95d8') + C(0, 0, 1.8, INK, NS)), 0.46) +
      g('in', T(50, 206, 4.4, 'てんぷるの肖像（1907）', '#3b2a1e', SERIF), 0.5));
    fw(K, 'カクカク', 8, 12, 0.3, '#fff', 30, -6);
    fw(K, '…みえる', 58, 76, 0.62, '#ffd94a', 24, 6);
  });

  // ---------------- 20. モンドリアン ----------------
  def('mondrian', 'tallsit', 4000, (K) => {
    const V = (x, w, f) => g('gd', R(x, -2, w, 220, INK, 0, NS), f, '--t:.4s');
    const H = (y, h, f) => g('gx', R(-2, y, 104, h, INK, 0, NS), f, '--t:.4s');
    const blk = (x, y, w, h, c, f) => g('pop', R(x, y, w, h, c, 0, NS), f, '--t:.35s');
    SC(K, 'md', '#f6f1e6', blk(25, 0, 41, 46, '#d6334a', 0.3) + blk(0, 131, 22, 90, '#2a4fa0', 0.36) + blk(89, 173, 12, 50, '#f2c40a', 0.42) + blk(69, 0, 17, 46, '#f2c40a', 0.46) + blk(69, 131, 17, 39, '#2a4fa0', 0.5) +
      blk(25, 49, 41, 79, '#f2c40a', 0.62) +
      L('mdcat', cat(26, 82, 40, NOW()), OB) +
      V(22, 3, 0.04) + V(66, 3, 0.1) + V(86, 2.6, 0.16) + H(46, 3, 0.07) + H(128, 3, 0.13) + H(170, 2.6, 0.19) + H(196, 2, 0.22) +
      g('in', T(80, 210, 4.4, 'T. 2026', '#2a4fa0', SERIF), 0.7));
    fw(K, 'カクッ', 60, 30, 0.62, '#fff', 34, 8);
  });

  // ---------------- 21. モザイク ----------------
  def('mosaic', 'jito', 4200, (K) => {
    let border = '', cover = '';
    for (let i = 0; i < 29; i++) border += R(6 + i * 3, 30, 3, 3, i % 2 ? '#2f4f7a' : '#c9553f', 0, NS) + R(6 + i * 3, 177, 3, 3, i % 2 ? '#c9553f' : '#2f4f7a', 0, NS);
    for (let j = 0; j < 48; j++) border += R(6, 33 + j * 3, 3, 3, j % 2 ? '#2f4f7a' : '#c9553f', 0, NS) + R(90, 33 + j * 3, 3, 3, j % 2 ? '#c9553f' : '#2f4f7a', 0, NS);
    for (let j = 0; j < 10; j++) for (let i = 0; i < 6; i++) cover += g('out', R(9 + i * 13.5, 33 + j * 14.4, 13.6, 14.5, '#e8dcc0', 0, NS), rnd(0.04, 0.42), '--t:.25s');
    let letters = '';
    'CAVE FELEM'.split('').forEach((c, i) => { letters += g('pop', T(17.6 + i * 7.2, 167, 8, c, INK, SERIF), 0.5 + i * 0.025); });
    SC(K, 'ms', 'repeating-linear-gradient(0deg,#0000 0 9px,#bfae8c 9px 10px),repeating-linear-gradient(90deg,#0000 0 9px,#bfae8c 9px 10px),#e8dcc0',
      `<defs><pattern id="mvxh-ms" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><rect width="2.4" height="2.4" fill="none" stroke="#f1e6cc" stroke-width=".45"/></pattern></defs>` +
      R(6, 30, 87, 150, '#f1e6cc', 0, W_(0.8)) + border + R(9, 33, 81, 144, '#e9dcc0', 0, NS) +
      cat(16, 74, 66, NOW(), '#d9c8a8', P('M88 128 Q121 146 154 128', 'none', SK('#d6334a', 7))) + letters + R(9, 33, 81, 144, 'url(#mvxh-ms)', 0, NS) + cover);
    fw(K, 'コツコツ…', 6, 6, 0.08, '#fff', 26, -6);
    fw(K, 'ねこに注意', 46, 84, 0.66, '#ffd94a', 26, 6);
  });

  // ---------------- 22. ギリシャの壺 ----------------
  def('greekvase', 'walk', 4400, (K) => {
    const vase = 'M38 22 H62 L60 34 Q58 40 64 46 Q86 62 84 110 Q82 150 64 178 L66 192 H34 L36 178 Q18 150 16 110 Q14 62 36 46 Q42 40 40 34Z';
    let fr = '';
    for (let i = 0; i < 6; i++) fr += cat(i * 22 - 4, 98, 24, PS('walk'), '#1f1a17') + P(`M${i * 22 + 14} 132 q3 -6 6 0 q-3 4 -6 0`, '#1f1a17', NS);
    let zz = 'M16 72';
    for (let i = 0; i < 31; i++) zz += ` l2.2 ${i % 2 ? 4 : -4}`;
    let mean = '';
    for (let i = 0; i < 12; i++) mean += P(`M${4 + i * 8} 206 h6 v-5 h-4 v2`, 'none', SK('#fff6c2', 0.8));
    SC(K, 'gv', 'linear-gradient(#2f4f7a,#1f3558)', mean + `<defs><clipPath id="mvxh-gv"><path d="${vase}"/></clipPath></defs>` +
      g('up', P('M38 40 Q20 34 22 60 M62 40 Q80 34 78 60', 'none', W_(3.6)) + P('M38 40 Q20 34 22 60 M62 40 Q80 34 78 60', 'none', SK('#d9783a', 1.8)) +
        P(vase, '#d9783a', W_(1.2)) + `<g clip-path="url(#mvxh-gv)">${R(0, 60, 100, 8, '#1f1a17', 0, NS)}${P(zz, 'none', SK('#1f1a17', 1))}${R(0, 140, 100, 6, '#1f1a17', 0, NS)}${R(0, 150, 100, 50, '#1f1a17', 0, NS)}` +
        L('frz', fr + tf('translate(132 0)', fr)) + T(50, 92, 5.4, 'ΤΕΜΠΟΥΡΑ', '#1f1a17', SERIF + ' letter-spacing=".6"') + '</g>' + P(vase, 'none', W_(1.2)) + P('M24 80 Q20 110 26 140', 'none', SK('#ffd0a0', 1.4) + OP(0.7)), 0.02, '--t:.9s;--y:220px') +
      g('pop', P('M34 22 Q50 6 66 22', 'none', SK('#6fae6a', 1.4)) + [0, 1, 2, 3, 4].map((i) => E(36 + i * 7, r1(18 - Math.sin((i / 4) * Math.PI) * 6), 2.4, 1.2, '#8fca7a', W_(0.5))).join(''), 0.62));
    fw(K, 'たったった', 6, 12, 0.24, '#fff6c2', 26, -6);
    fw(K, '…永遠に', 56, 82, 0.6, '#d9783a', 26, 6);
  });

  // ---------------- 23. ウィトルウィウス的ねこ ----------------
  def('vitruvian', 'banzai', 4400, (K) => {
    const SE = SK('#6b4a2b', 0.8);
    const paw = (x, y) => C(x, y, 2.6, '#f6ead0', SE);
    const mir = (y, s, t, f) => g('in', tf(`translate(50 ${y}) scale(-1 1)`, T(0, 0, s, t, '#6b4a2b', SERIF)), f);
    let ticks = '';
    for (let i = 0; i <= 10; i++) ticks += P(`M${r1(14 + i * 7.2)} 160 v${i % 5 ? 2 : 4}`, 'none', SE);
    SC(K, 'vt', 'radial-gradient(circle at 40% 40%,#f6ead0,#e3cf9e 80%)', E(80, 40, 12, 8, '#d9b878', NS + OP(0.3)) + E(20, 190, 14, 9, '#d9b878', NS + OP(0.3)) +
      D('M10 104 a40 40 0 1 0 80 0 a40 40 0 1 0 -80 0', 0.04, 1.2, SE) + D('M16 70 H84 V138 H16Z', 0.12, 1, SE) +
      D('M36 98 L12 74 M64 98 L88 74 M42 126 L26 150 M58 126 L74 150', 0.42, 0.6, SK('#6b4a2b', 1.4)) + g('pop', paw(12, 74) + paw(88, 74) + paw(26, 150) + paw(74, 150), 0.52) +
      cat(24, 74, 52, NOW(), '#f6ead0') +
      P('M14 160 H86', 'none', SE) + ticks +
      mir(18, 6, 'てんぷる の ひれい', 0.2) + mir(28, 4, 'ねこは ほぼ まるい。かつ しかくい', 0.3) + mir(176, 4, 'しっぽ ＝ からだ ✕ 0.8', 0.6) + mir(186, 4, 'ひげ ＝ ぜんぶ で 24 ほん', 0.68));
    fw(K, 'ふむ…', 8, 60, 0.26, '#6b4a2b', 26, -6);
    fw(K, 'ひろげて…', 50, 76, 0.44, '#fff', 26, 6);
  });

  // ---------------- 24. 古い海図 ----------------
  def('seamap', 'nyaa', 4400, (K) => {
    const SE = SK('#8a6a3a', 0.4);
    let rh = '', waves = '';
    for (let i = 0; i < 16; i++) { const a = (Math.PI * i) / 8; rh += P(`M74 150 L${r1(74 + Math.cos(a) * 120)} ${r1(150 + Math.sin(a) * 120)}`, 'none', SE); }
    for (let i = 0; i < 12; i++) waves += P(`M${r1(rnd(4, 90))} ${r1(rnd(40, 200))} q2 -2 4 0 q2 -2 4 0`, 'none', SK('#6f8aa8', 0.6));
    let rose = '';
    for (let i = 0; i < 8; i++) rose += tf(`rotate(${i * 45} 74 150)`, P('M74 150 L72 146 L74 134 L76 146Z', i % 2 ? '#e9dcc0' : '#c9553f', W_(0.5)));
    let humps = '';
    [[12, 150], [24, 150], [80, 112]].forEach(([x, y]) => { humps += P(`M${x - 5} ${y} Q${x} ${y - 10} ${x + 5} ${y}`, '#a8e6c8', W_(0.8)); });
    SC(K, 'smp', 'radial-gradient(ellipse at 50% 50%,#f1e3c0 55%,#c9a46a)', `<defs><clipPath id="mvxh-sm"><rect x="0" y="0" width="100" height="138"/></clipPath></defs>` + rh + waves +
      P('M-2 20 Q20 30 16 50 Q30 60 22 80 Q12 96 -2 92Z M102 170 Q84 166 86 184 Q80 200 92 212 H102Z', '#d9c08a', SK('#8a6a3a', 0.8)) +
      g('spin', rose, null, '--t:6s') + C(74, 150, 1.6, '#ffd94a', W_(0.5)) + T(74, 130, 4, 'N', '#8a6a3a', SERIF) +
      P('M10 200 Q30 180 40 170 Q60 150 60 120', 'none', SK('#8a6a3a', 0.6) + ' stroke-dasharray="2 1.6"') +
      L('smship', at(4, 194, 1, P('M0 0 H14 L11 4 H3Z', '#a86a3a', W_(0.6)) + P('M7 0 V-11 M7 -10 Q12 -6 7 -2 M7 -10 Q2 -6 7 -2', '#fff', W_(0.5)))) +
      `<g clip-path="url(#mvxh-sm)">${g('up', cat(26, 94, 50, NOW(), '#a8e6c8'), 0.2, '--y:60px;--t:.9s')}</g>` + humps +
      P('M16 138 Q24 132 32 138 T48 138 T64 138 T80 138', 'none', SK('#6f8aa8', 1.2)) +
      g('dn', P('M18 14 H82 Q86 20 82 26 H18 Q14 20 18 14Z', '#efe2bf', SK('#8a6a3a', 0.8)) + T(50, 22.5, 5.4, 'HIC SVNT FELES', '#8a3a2a', SERIF), 0.4, '--y:40px') +
      g('in', CLOUD(70, 40, 0.5, '#fff', SK('#8a6a3a', 0.8)) + C(76, 46, 1, INK, NS) + P('M70 48 Q60 46 50 50 M70 52 Q60 54 52 58', 'none', SE), 0.5));
    fw(K, 'ざばー', 58, 30, 0.22, '#8fd0ff', 32, 8);
  });

  // ---------------- 25. 錬金術 ----------------
  def('alchemy', 'mazeru', 4400, (K) => {
    const GD = SK('#e9c46a', 0.6);
    const jar = (x, c) => R(x, 18, 9, 12, c + '99', 2, W_(0.7)) + R(x + 2, 15, 5, 3, '#a86a3a', 0.5, W_(0.6));
    let bub = '';
    for (let i = 0; i < 6; i++) bub += g('bub', C(78 + rnd(-3, 3), 150, r1(rnd(0.8, 1.8)), '#c9a7ff', W_(0.4)), null, `animation-delay:-${rnd(0, 2).toFixed(2)}s;--t:1.4s`);
    let spark = '';
    for (let i = 0; i < 10; i++) spark += g('pop', T(rnd(12, 70), rnd(80, 160), r1(rnd(4, 7)), '✦', '#fff6c2'), rnd(0.56, 0.75), '--t:.35s');
    SC(K, 'al', '#2e2638', g('spin', C(50, 110, 44, 'none', GD) + C(50, 110, 38, 'none', GD) + P('M50 72 L83 129 H17Z M24 84 H76 V136 H24Z', 'none', GD) +
        T(50, 74, 6, '☉', '#e9c46a') + T(14, 114, 6, '☽', '#e9c46a') + T(86, 114, 6, '☿', '#e9c46a') + T(50, 156, 6, '♄', '#e9c46a'), null, '--t:14s;opacity:.5') +
      R(0, 30, 100, 3, '#6b4a2b', 0, W_(0.7)) + jar(6, '#8fe8c8') + jar(20, '#ff9fbb') + jar(64, '#c9a7ff') + jar(82, '#ffd94a') +
      R(-2, 176, 104, 42, '#6b4a2b') + bub +
      P('M72 152 Q66 160 70 168 Q78 174 86 168 Q90 160 84 152 V144 H72Z', '#c9a7ff88') + P('M84 146 Q96 140 98 128', 'none', W_(1.4)) + g('flk', P('M74 176 Q72 170 78 166 Q84 170 82 176Z', '#ffa95e', W_(0.6)), null, '--t:.2s;' + OB) +
      cat(6, 130, 56, NOW()) + g('in', cat(6, 130, 56, NOW(), '#ffd94a'), 0.56, '--t:.15s') + spark + boom(34, 150, 22, 0.55, '#fff6c2'));
    K.flash(M * 0.55, '#fff6c2', 360);
    fw(K, 'ぐつぐつ', 52, 56, 0.08, '#c9a7ff', 28, 6);
    fw(K, 'キンッ!!', 10, 40, 0.56, '#ffd94a', 38, -8);
    fw(K, '…おもい', 54, 72, 0.8, '#fff', 24, 6);
  });

  // ---------------- 26. 岩に刺さった剣（魚） ----------------
  def('excalibur', 'muscle', 4400, (K) => {
    const sword = P('M50 188 Q42 176 44 162 L50 156 L56 162 Q58 176 50 188Z', '#c8d8e8') + C(48, 178, 0.9, INK, NS) + P('M45 168 Q50 172 55 168', 'none', W_(0.5)) + P('M44 160 L50 154 L56 160', 'none', W_(0.6)) +
      R(38, 150, 24, 4, '#ffd94a', 1.5) + R(48, 136, 4, 14, '#8a5a32', 1) + C(50, 134, 3, '#ffd94a');
    SC(K, 'xc', 'linear-gradient(#2f4f5f,#6f8f7a 60%,#3b5a3a)',
      g('tw', P('M30 -2 L50 -2 L62 216 L36 216Z M62 -2 L72 -2 L80 216 L66 216Z', '#fff6c2', NS + OP(0.2)), null, '--t:1.6s') +
      g('mist', E(20, 190, 30, 6, '#fff', NS + OP(0.25)) + E(80, 200, 30, 6, '#fff', NS + OP(0.25)), null, '--t:3s') +
      P('M-2 196 Q50 186 102 196 V218 H-2Z', '#3b5a3a') +
      L('xcsw', sword) +
      P('M28 200 Q26 174 38 168 Q50 160 62 168 Q74 174 72 200Z', '#9a9aa8') + P('M40 176 l4 6 l-2 6 M60 178 l-3 5', 'none', W_(0.6)) +
      cat(62, 154, 40, NOW()) + boom(50, 110, 14, 0.6, '#fff6c2') +
      g('pop', R(10, 22, 80, 14, '#fff6c2', 3, W_(0.8)) + T(50, 32, 6, 'えらばれし ねこ'), 0.72));
    K.flash(M * 0.6, '#fff', 300);
    fw(K, 'ぐぬぬ…', 6, 50, 0.24, '#fff', 26, -6);
    fw(K, 'スポッ', 44, 40, 0.58, '#ffd94a', 32, 8);
  });

  // ---------------- 27. かさじぞう ----------------
  def('kasajizo', 'sit', 4600, (K) => {
    const kasa = (x, y, w) => P(`M${x - w} ${y} L${x} ${r1(y - w * 0.55)} L${x + w} ${y}Z`, '#c9a46a') + P(`M${r1(x - w * 0.5)} ${r1(y - w * 0.28)} L${x} ${y} M${r1(x + w * 0.5)} ${r1(y - w * 0.28)} L${x} ${y}`, 'none', SK('#8a6a3a', 0.5)) + P(`M${r1(x - w * 0.6)} ${r1(y - w * 0.22)} Q${x} ${r1(y - w * 0.7)} ${r1(x + w * 0.6)} ${r1(y - w * 0.22)}`, '#fff', W_(0.5));
    const jizo = (x) => P(`M${x - 5} 176 Q${x - 6} 160 ${x} 158 Q${x + 6} 160 ${x + 5} 176Z`, '#b8b8c0') + C(x, 154, 4.4, '#c8c8d0') + P(`M${r1(x - 2)} 154 h1.2 M${r1(x + 0.8)} 154 h1.2 M${x - 1} 156.6 q1 .8 2 0`, 'none', W_(0.5)) +
      P(`M${r1(x - 4.6)} 160 Q${x} 168 ${r1(x + 4.6)} 160Z`, '#d6334a', W_(0.6)) + kasa(x, 150.5, 7);
    let row = '';
    for (let i = 0; i < 6; i++) row += jizo(r1(8 + i * 12.6));
    SC(K, 'kj', 'linear-gradient(#152242,#3b4f7a 74%,#eef3fb 74%)', twinkle(8, 4, 80) + g('tw', C(80, 30, 8, '#fff6c2', W_(0.8)), null, '--t:2s') +
      P('M-2 166 Q50 158 102 166 V218 H-2Z', '#eef3fb') +
      g('in', L('kjhop', row + cat(78, 156, 24, sitcat('closed'), '#e6e6ee', P('M100 130 Q121 152 142 130Z', '#d6334a', W_(3)) + P('M56 62 L121 18 L186 62Z', '#c9a46a'))), 0.04) +
      g('dn', E(30, 196, 9, 6, '#e8c15a') + P('M22 196 h16 M25 191 v10 M35 191 v10', 'none', SK('#8a6a3a', 0.7)) + E(48, 198, 9, 6, '#e8c15a') + P('M40 198 h16', 'none', SK('#8a6a3a', 0.7)) +
        P('M60 200 Q70 194 80 200 Q70 206 60 200Z M80 200 l4 -4 v8Z', '#8fd0ff') + C(90, 200, 4, '#fff') + C(92, 196, 3, '#fff'), 0.68, '--y:300px'),
    '<i class="mvx-h-snow"></i>');
    fw(K, 'ずしん', 8, 40, 0.3, '#fff', 30, -6);
    fw(K, 'ずしん', 56, 48, 0.46, '#fff', 30, 6);
    fw(K, 'おとどけです', 20, 64, 0.72, '#ffd94a', 26, -4);
  });

  // ---------------- 28. ケルベロス ----------------
  def('cerberus', 'stare', 4400, (K) => {
    const fire = (x) => R(x - 6, 30, 12, 6, '#8a8399', 1) + g('flk', P(`M${x - 5} 30 Q${x - 7} 20 ${x} 12 Q${x + 2} 20 ${x + 3} 18 Q${x + 7} 24 ${x + 5} 30Z`, '#ffa95e', W_(0.7)), null, '--t:.25s;' + OB);
    const collar = P('M84 128 Q121 146 158 128 L156 136 Q121 154 86 136Z', '#d6334a') + [96, 108, 121, 134, 146].map((x) => P(`M${x - 4} ${x === 121 ? 145 : 141} l4 9 l4 -9Z`, '#e8e8f0', W_(2))).join('');
    const inner = torso() + g('pop', head('closed', -54, 8, -20, 0.8), 0.3) + g('pop', head('jito', 54, 8, 20, 0.8), 0.46) + head('dot');
    SC(K, 'cr', 'radial-gradient(circle at 50% 60%,#6b2f5a,#1d1226 72%)',
      R(20, 44, 60, 172, '#140c1c', 0, NS) + R(6, 40, 14, 176, '#5a5070') + R(80, 40, 14, 176, '#5a5070') + R(2, 36, 96, 10, '#6b6084') +
      P('M6 60 h14 M6 90 h14 M6 120 h14 M80 70 h14 M80 100 h14 M80 130 h14', 'none', W_(0.6)) + fire(13) + fire(87) +
      g('in', cat(-6, 84, 112, inner, '', collar), 0.02, '--t:.4s') + twinkle(8, 60, 200, '#ffa95e'));
    fw(K, 'ぽこっ', 4, 40, 0.3, '#fff', 28, -8);
    fw(K, 'ぽこっ', 64, 40, 0.46, '#fff', 28, 8);
    fw(K, '…ばんけん', 28, 78, 0.66, '#ffa95e', 28, -4);
  });

  // ---------------- 29. イカロス ----------------
  def('icarus', 'float', 4600, (K) => {
    let feathers = '';
    for (let i = 0; i < 10; i++) feathers += at(rnd(30, 70), rnd(40, 90), 1, L('icf', P('M0 0 Q3 -4 0 -8 Q-3 -4 0 0Z M0 0 V2', '#fff', W_(0.5)), `--fx:${r1(rnd(-30, 30))}px;--fr:${r1(rnd(-300, 300))}deg`));
    const wing = (sx) => tf(`scale(${sx} 1)`, P('M0 0 Q10 -16 30 -16 Q26 -10 30 -6 Q22 -6 24 0 Q16 -1 16 6 Q8 4 0 6Z', '#fff', W_(0.8)) + P('M8 -6 Q16 -10 24 -10 M8 0 Q14 -3 20 -3', 'none', W_(0.5)));
    let rays = '';
    for (let i = 0; i < 12; i++) rays += tf(`rotate(${i * 30} 50 30)`, P('M50 2 L47 -8 L53 -8Z', '#ffa95e', W_(0.6)));
    SC(K, 'ic', 'linear-gradient(#ffcf6b,#ffe9b0 40%,#a8dcff 75%)', g('spin', rays, null, '--t:8s') + L('icsun', C(50, 30, 18, '#ffd94a', W_(1))) +
      CLOUD(2, 100, 0.8) + CLOUD(66, 130, 0.7) +
      P('M-2 186 Q25 180 50 186 T102 186 V218 H-2Z', '#2f6fb0') + P('M10 196 q4 -3 8 0 M60 204 q4 -3 8 0 M80 194 q4 -3 8 0', 'none', SK('#fff', 0.8)) +
      L('icfly', at(50, 150, 1, L('icwing', g('wgl', wing(-1), null, '--t:.3s') + g('wgr', wing(1), null, '--t:.3s'))) + cat(33, 134, 34, NOW()) + g('in', P('M28 152 q-1 3 0 4 q1 -1 0 -4Z M72 150 q-1 3 0 4 q1 -1 0 -4Z', '#ffa95e', W_(0.4)), 0.5)) +
      feathers + g('pop', P('M34 190 Q38 172 44 186 Q50 168 56 186 Q62 172 66 190', '#fff', W_(0.8)), 0.86));
    fw(K, 'ばさばさ', 6, 70, 0.1, '#fff', 28, -6);
    fw(K, 'とろ…', 60, 14, 0.52, '#ffa95e', 30, 6);
    fw(K, 'ぽちゃん', 30, 76, 0.86, '#8fd0ff', 32, -4);
  });

  // ---------------- 30. トロイの木箱 ----------------
  def('trojan', 'boxpeek', 4600, (K) => {
    const wheel = (x) => g('spin', C(x, 164, 5, '#c9a46a') + P(`M${x - 5} 164 H${x + 5} M${x} 159 V169`, 'none', W_(0.6)), null, '--t:.6s');
    const BOX = '#e3c08a';
    const horse = P('M60 96 L68 82 L74 96Z', BOX) + R(46, 92, 30, 18, BOX, 1) + P('M46 100 h30', 'none', SK('#c9a46a', 0.8)) + C(66, 99, 1, INK, NS) + R(48, 108, 10, 20, BOX) +
      R(6, 122, 56, 36, BOX, 1) + P('M6 130 H62 M34 122 V130', 'none', SK('#c9a46a', 1)) + T(22, 146, 6, 'みかん', '#ffa95e') + P('M6 130 Q-4 134 0 146', 'none', SK('#c9a46a', 2)) +
      wheel(14) + wheel(30) + wheel(42) + wheel(56) + R(36, 140, 18, 18, '#5a4a3a', 0, NS) + L('trhatch', R(36, 140, 18, 18, '#c9a46a', 0, W_(0.8)), OB);
    const ps = ['sit', 'roll', 'loaf', 'banzai', 'blink', 'maneki', 'stare', 'jump'];
    let minis = '';
    ps.forEach((p, i) => { minis += L('trout', cat(37, 142, 16, PS(p)), `--tx:${r1(-30 + i * 10 + rnd(-2, 2))}px;--ty:${r1(rnd(16, 40))}px;animation-delay:${S(M * i * 0.025)}`); });
    SC(K, 'tr', 'linear-gradient(#8fd0ff 0 66%,#e8c890 66%)', CLOUD(6, 20, 0.7) + CLOUD(54, 40, 0.6) +
      R(70, 70, 34, 72, '#c8bfa8') + P('M70 70 V62 h6 v8 h6 v-8 h6 v8 h6 v-8 h6 v8', '#c8bfa8') + P('M78 142 V118 Q86 106 94 118 V142Z', '#5a4a3a') + P('M70 90 h34 M70 110 h34 M80 70 v20 M92 90 v20', 'none', SK('#a89f88', 0.6)) +
      g('pop', T(86, 58, 8, '?', '#fff'), 0.4) +
      L('trroll', horse + minis + cat(51, 70, 22, NOW())));
    fw(K, 'ゴロゴロ…', 6, 50, 0.04, '#fff', 26, -6);
    fw(K, 'わらわら', 40, 84, 0.56, '#ffd94a', 30, 6);
  });
})();
