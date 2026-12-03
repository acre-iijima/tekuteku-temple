// 派手な動き 第6弾（moves-g）。window.MoreMoves に足していく
// 街・お店・お仕事・のりもの・テレビ・身近な施設を、むだに豪華に。30種（すべて big）
// 名前は g- ではじめる。おまけの絵のクラスは mvx-g-、キーフレームは kfg- ではじめる。CSS は moves-g.css
window.MoreMoves = window.MoreMoves || [];
(function () {
  'use strict';
  const MM = window.MoreMoves;
  const INK = '#2b2b2b';
  const POP = ['#ff9fbb', '#ffd94a', '#8fe8c8', '#8fd0ff', '#ffa95e', '#c9a7ff', '#ff6b6b', '#ffffff'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const S = (v) => (v / 1000).toFixed(2) + 's';
  const r0 = (v) => Math.round(v);
  const byId = (id) => document.getElementById(id);
  const poseSvg = (n) => ((window.Poses && (window.Poses[n] || window.Poses.sit)) || { svg: '' }).svg;
  // 今のてんぷる（動きのポーズ）を絵として写す
  const catNow = (cls = '') => `<svg class="cat mvx-cat ${cls}" viewBox="0 0 240 200">${byId('catPose') ? byId('catPose').innerHTML : poseSvg('sit')}</svg>`;
  const mini = (pose = 'sit', tint = '') => `<svg class="cat mvx-cat" viewBox="0 0 240 200"${tint ? ` style="--tint:${tint}"` : ''}>${poseSvg(pose)}</svg>`;
  // a ミリ秒から b ミリ秒まで（mvx-g-pop / mvx-g-fade といっしょに）
  const span = (a, b) => `animation-delay:${S(a)};animation-duration:${S(Math.max(60, b - a))}`;
  const sv = (vb, inner, par = '') => `<svg viewBox="${vb}"${par ? ` preserveAspectRatio="${par}"` : ''}>${inner}</svg>`;
  const P = (d, fill = 'none', sw = 3.5, ex = '') => `<path d="${d}" fill="${fill}"${/(^|\s)stroke="/.test(ex) ? '' : ` stroke="${INK}"`} stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${ex}/>`;
  const C = (x, y, r, fill, sw = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
  const E = (x, y, rx, ry, fill, sw = 3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
  const R = (x, y, w, h, fill, rx = 4, sw = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
  const T = (x, y, t, size = 16, fill = INK, ex = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="900" fill="${fill}"${ex}>${t}</text>`;
  // ステージいっぱいの景色（ねこのうしろ）
  const full = (K, cls, html = '', style = '') => K.add('mvx-g-full ' + cls, html, style);
  const scene = (inner) => sv('0 0 360 280', inner, 'xMidYMax slice');
  const VW = () => window.innerWidth, VH = () => window.innerHeight;
  // 画面の中でのステージの四角（まわりに pad）
  const around = (G, pad) => `left:${r0(G.px - pad)}px;top:${r0(G.py - pad)}px;width:${r0(G.sw + pad * 2)}px;height:${r0(G.sh + pad * 2)}px`;
  // ステージの下（カードの上）
  const below = (G, gap = 10) => r0(G.py + G.sh + gap);
  const fword = (K, text, x, y, delay, color = '#ffd94a', size = 30, rot = -8) => K.fixed('mvx-word mvx-g-top', text, `left:${r0(x)}px;top:${r0(y)}px;color:${color};font-size:${size}px;--r:${rot}deg;animation-delay:${S(delay)}`);
  const def = (name, pose, ms, fn) => MM.push({ name: 'g-' + name, pose, ms, big: true, extras: (K) => fn(K, K.G, ms) });
  // くり返しの帯（横に流れる）
  const strip = (tile) => `<div class="mvx-g-strip">${tile}${tile}</div>`;
  // 電球のふち
  const bulbs = (K, G, pad, cls = '') => {
    let b = '';
    const W = G.sw + pad * 2, H = G.sh + pad * 2, n = Math.round(W / 34), m = Math.round(H / 34);
    for (let i = 0; i <= n; i++) b += `<i style="left:${r0((i / n) * W)}px;top:0"></i><i style="left:${r0((i / n) * W)}px;top:${H}px"></i>`;
    for (let i = 1; i < m; i++) b += `<i style="left:0;top:${r0((i / m) * H)}px"></i><i style="left:${W}px;top:${r0((i / m) * H)}px"></i>`;
    return K.fixed('mvx-g-bulbs ' + cls, b, around(G, pad));
  };
  const confetti = (K, n, d0, dmax) => K.rain(n, () => `<span class="mvx-g-conf" style="background:${pick(POP.slice(0, 7))}"></span>`, { parent: document.body, cls: 'mvx-fixed mvx-g-flut', delay0: d0, delayMax: dmax, dur: [1500, 2400], size: [8, 16] });
  // 数字のくるくる（1けた）
  const dig = (sp) => `<span class="mvx-g-dg"><b style="animation-duration:${S(sp)}">0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9<br>0</b></span>`;

  // ---------------- 1. 料理番組の審査員 ----------------
  def('cooking', 'ajimi', 4600, (K, G, ms) => {
    K.back('#fff0d6', 0.7);
    full(K, 'mvx-g-kitchen', scene(`<defs><pattern id="mvxgTile" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#fff6e4"/><rect width="20" height="20" fill="#ffe0ec"/><rect x="20" y="20" width="20" height="20" fill="#ffe0ec"/></pattern></defs><rect width="360" height="280" fill="url(#mvxgTile)"/>${P('M60 0 L20 220 H140 Z', '#fffbe0', 0, ' stroke="none" opacity=".7"')}${P('M300 0 L220 220 H340 Z', '#fffbe0', 0, ' stroke="none" opacity=".7"')}${P('M40 40 V70 M60 40 V80 M300 40 V64 M320 40 V74', 'none', 3)}${C(40, 84, 14, '#c9a7ff')}${E(60, 92, 10, 12, '#8fe8c8')}${C(300, 76, 12, '#ffa95e')}${C(320, 88, 14, '#8fd0ff')}${R(-10, 214, 380, 80, '#ffa95e', 0, 3.5)}${P('M-10 230 H370', 'none', 3)}`));
    K.add('mvx-g-telop mvx-g-pop', '<b>審査員</b>てんぷる', `left:8px;top:${r0(G.bb + 6)}px;${span(ms * 0.04, ms * 0.95)}`);
    const dw = Math.min(G.sw * 0.5, 200), dl = G.sw - dw - 6, dt = G.sh - dw * 0.62;
    K.add('mvx-g-rays', '', `left:${r0(dl + dw / 2)}px;top:${r0(dt + dw * 0.3)}px;animation-delay:${S(ms * 0.3)}`);
    K.add('mvx-g-dish', sv('0 0 200 120', `${E(100, 96, 96, 20, '#fff', 3.5)}${E(100, 92, 70, 12, '#f2f2f2', 2.5)}${P('M42 84 Q70 50 120 60 Q150 52 164 70 L180 56 L176 88 L160 80 Q130 100 80 96 Q50 96 42 84 Z', '#ffa95e', 3.5)}${C(66, 74, 4, INK, 0)}${P('M90 66 Q96 76 90 86 M110 64 Q116 76 110 88', 'none', 2.5)}${E(140, 92, 10, 5, '#8fe8c8', 2.5)}${E(56, 94, 8, 4, '#ff6b6b', 2.5)}`), `left:${r0(dl)}px;top:${r0(dt)}px;width:${r0(dw)}px`);
    K.add('mvx-g-cloche', sv('0 0 200 120', `${P('M14 96 Q14 10 100 10 Q186 10 186 96 Z', '#e4e8ef', 3.5)}${P('M40 40 Q60 22 90 20', 'none', 5, ' stroke="#fff"')}${C(100, 8, 9, '#c9ced9', 3)}${R(6, 92, 188, 10, '#c9ced9', 5, 3)}`), `left:${r0(dl)}px;top:${r0(dt - dw * 0.12)}px;width:${r0(dw)}px`);
    K.fixed('mvx-g-score', '<i>10</i><i>10</i><i>10</i>', `left:${r0(G.px)}px;top:${below(G, 14)}px;width:${r0(G.sw)}px`);
    K.puffs(dl + dw / 2, dt + 10, 5, ms * 0.32, 50);
    K.word('パカッ', dl - 10, dt - 50, ms * 0.3, '#fff', 26, 8);
    K.word('もぐ…', 14, G.sh * 0.55, ms * 0.48, '#ffa95e', 24, -6);
    K.flash(ms * 0.66, '#fff6c2', 300);
    fword(K, '満点!!', G.px + G.sw / 2 - 60, below(G, 100), ms * 0.72, '#ff6b6b', 40, -6);
    K.stars(18, ms * 0.25, [5, 95, 30, 95]);
    K.burst(G.cx, G.y + G.h * 0.4, ms * 0.7, 18, 120);
  });

  // ---------------- 2. ヘリコプターの生中継 ----------------
  const HELI = sv('0 0 200 110', `<g class="mvx-g-rotor">${P('M10 16 H190', 'none', 6)}</g>${P('M100 16 V30', 'none', 4)}${P('M60 50 Q60 28 104 28 Q146 28 150 56 Q150 78 110 80 H76 Q60 80 60 50 Z', '#8fd0ff', 3.5)}${P('M66 52 Q68 36 96 36 L96 56 Z', '#e8f6ff', 3)}${P('M150 50 H190 L196 36', 'none', 6)}${P('M150 50 H190 L196 36', 'none', 3, ' stroke="#8fd0ff"')}${P('M70 92 H140 M84 80 L80 92 M126 80 L130 92', 'none', 4)}${T(122, 62, 'TV', 14)}`);
  def('heli', 'flatsleep', 4800, (K, G, ms) => {
    K.back('#cfe3d0', 0.6);
    let roofs = '';
    const cols = ['#ff9fbb', '#8fd0ff', '#ffd94a', '#c9a7ff', '#ffa95e', '#8fe8c8'];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = 6 + i * 90 + (j % 2) * 10, y = 8 + j * 94; roofs += R(x, y, 66, 58, cols[(i + j * 2) % 6], 6, 3) + P(`M${x} ${y + 29} H${x + 66}`, 'none', 2); }
    full(K, 'mvx-g-aerial', scene(`<rect width="360" height="280" fill="#a9d99a"/>${roofs}${P('M0 76 H360 M0 172 H360 M80 0 V280 M170 0 V280 M260 0 V280', 'none', 14, ' stroke="#c9c9c9"')}${P('M0 76 H360 M0 172 H360 M80 0 V280 M170 0 V280 M260 0 V280', 'none', 2, ' stroke="#fff" stroke-dasharray="8 8"')}${C(40, 130, 12, '#6fbf6a')}${C(310, 230, 14, '#6fbf6a')}${R(196, 166, 16, 10, '#ff6b6b', 3, 2)}`));
    K.add('mvx-g-search', '', `left:${r0(G.cx)}px;top:-20px;height:${r0(G.y + G.h * 0.95 + 20)}px`);
    K.fixed('mvx-g-vf', '<i></i><i></i><i></i><i></i><b>● LIVE</b><u>上空から中継</u><s></s>', around(G, -6));
    K.fixed('mvx-g-heli', HELI, `top:${r0(Math.max(8, G.py - 120))}px`);
    K.fixed('mvx-g-lower', '<b>速報</b><span>てんぷる、ただいまお昼寝中</span>', `top:${below(G, 12)}px;${span(ms * 0.18, ms * 0.96)}`);
    for (let i = 0; i < 6; i++) K.add('mvx-g-gust', '', `top:${r0(G.bb + 20 + i * 26)}px;animation-delay:${S(i * 160 + ms * 0.2)}`);
    K.word('バラバラバラ', 10, G.bb + 8, ms * 0.12, '#fff', 24, -6);
    K.word('すや…', G.sw - 90, G.y + 10, ms * 0.55, '#c9a7ff', 24, 8);
  });

  // ---------------- 3. 美容室で特大ブロー ----------------
  const DRYER = sv('0 0 160 120', `${P('M40 30 H120 Q150 30 150 60 Q150 90 120 90 H40 Z', '#ff9fbb', 3.5)}${R(4, 40, 40, 40, '#ffd94a', 6, 3.5)}${P('M100 90 L96 118 H124 L120 90', '#ff9fbb', 3.5)}${C(110, 60, 14, '#fff', 3)}${P('M104 60 H116 M110 54 V66', 'none', 2.5)}`);
  def('salon', 'bedhair', 4400, (K, G, ms) => {
    K.back('#f7e3ff', 0.6);
    full(K, 'mvx-g-salonbg', scene(`<rect width="360" height="280" fill="#f4eaff"/>${[30, 90, 150, 210, 270, 330].map((x) => `<rect x="${x}" width="30" height="280" fill="#ecdcff"/>`).join('')}${R(-10, 236, 380, 60, '#c9a7ff', 0, 3.5)}${P('M30 236 V200 M60 236 V210', 'none', 3)}${E(45, 196, 22, 10, '#8fe8c8')}`));
    bulbs(K, G, 6, 'mvx-g-mirror');
    K.add('mvx-g-fluff', sv('-110 -110 220 220', (() => { let d = ''; for (let i = 0; i < 18; i++) { const a = (Math.PI * 2 * i) / 18, a2 = (Math.PI * 2 * (i + 1)) / 18; d += (i ? '' : `M${(Math.cos(a) * 92).toFixed(1)} ${(Math.sin(a) * 92).toFixed(1)}`) + `Q${(Math.cos((a + a2) / 2) * 116).toFixed(1)} ${(Math.sin((a + a2) / 2) * 116).toFixed(1)} ${(Math.cos(a2) * 92).toFixed(1)} ${(Math.sin(a2) * 92).toFixed(1)}`; } return P(d + 'Z', '#fffdf8', 4) + P('M-50 -40 q10 -10 20 0 M30 -60 q10 -10 20 0 M-70 30 q10 -10 20 0 M40 50 q10 -10 20 0 M-10 70 q10 -10 20 0', 'none', 2.5, ' stroke="#c9b8a8"'); })()), `left:${r0(G.cx)}px;top:${r0(G.y + G.h * 0.55)}px;width:${r0(G.w * 1.5)}px`);
    K.fixed('mvx-g-dryer', DRYER, `left:${r0(G.px + G.sw - 40)}px;top:${r0(G.py + G.y + G.h * 0.2)}px`);
    for (let i = 0; i < 9; i++) K.add('mvx-g-blow', '', `left:${r0(G.cx + 10)}px;top:${r0(G.y + G.h * (0.15 + i * 0.08))}px;width:${r0(G.sw - G.cx)}px;animation-delay:${S(ms * 0.12 + i * 90)}`);
    K.add('mvx-g-tag mvx-g-pop mvx-g-done', '仕上がりました', `left:${r0(G.sw / 2)}px;top:${r0(G.bb + 10)}px;${span(ms * 0.7, ms * 0.97)}`);
    K.word('ブオオオ', G.sw - 140, G.bb + 10, ms * 0.12, '#ff9fbb', 26, 8);
    K.word('もふぁっ', 10, G.sh * 0.45, ms * 0.5, '#fff', 34, -10);
    K.stars(20, ms * 0.3, [5, 95, 30, 95]);
    K.burst(G.cx, G.cy, ms * 0.5, 16, 140, ['#fffdf8', '#fff', '#ffe0ec']);
  });

  // ---------------- 4. 画面いっぱいのお届けもの ----------------
  def('parcel', 'boxpeek', 4400, (K, G, ms) => {
    K.back('#f3e3c4', 0.6);
    const bw = Math.min(VW() * 0.96, 420), bh = Math.min(VH() * 0.52, 420), bl = (VW() - bw) / 2, bt = G.py + G.sh * 0.42;
    K.fixed('mvx-g-bigbox', `<div class="mvx-g-pop2">${catNow()}</div><div class="mvx-g-bxf"><b></b><em>ワレモノ<br>天地無用</em><span>てんぷる様</span><u>↑↑</u></div><i class="mvx-g-fl"></i><i class="mvx-g-fr"></i>`, `left:${r0(bl)}px;top:${r0(bt)}px;width:${r0(bw)}px;height:${r0(bh)}px`);
    K.fixed('mvx-g-hanko mvx-g-pop', '受領<br>てんぷる', `left:${r0(bl + bw - 110)}px;top:${r0(bt + bh * 0.5)}px;${span(ms * 0.78, ms * 0.97)}`);
    K.word('ピンポーン', 10, G.bb + 6, 0, '#8fd0ff', 26, -6);
    fword(K, 'ガタガタ', bl + 10, bt - 46, ms * 0.28, '#ffa95e', 28, -8);
    fword(K, 'パカッ!!', bl + bw - 150, bt - 50, ms * 0.48, '#ff6b6b', 34, 8);
    K.burst(G.cx, G.sh * 0.5, ms * 0.5, 18, 140);
    confetti(K, 26, ms * 0.5, ms * 0.25);
  });

  // ---------------- 5. 銀行の金庫（中はおやつ） ----------------
  const FISHC = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M-24 0 Q-6 -14 14 -4 L26 -12 L24 12 L14 4 Q-6 14 -24 0 Z', c, 3)}${C(-14, -2, 2, INK, 0)}</g>`;
  const CAN = (x, y) => `<g transform="translate(${x} ${y})">${R(-16, -14, 32, 28, '#ffd94a', 4, 3)}${E(0, -14, 16, 5, '#f2f2f2', 3)}${P('M-10 2 q10 -8 20 0', 'none', 2.5)}</g>`;
  def('vault', 'kira', 4600, (K, G, ms) => {
    K.back('#2d2a3a', 0.85);
    let pile = '';
    for (let i = 0; i < 9; i++) pile += CAN(20 + i * 42, 236 - (i % 3) * 8);
    for (let i = 0; i < 8; i++) pile += FISHC(30 + i * 44, 206 - (i % 2) * 16, 1, i % 2 ? '#8fd0ff' : '#ffa95e');
    full(K, 'mvx-g-vin', scene(`<rect width="360" height="280" fill="#5a4a2a"/><rect width="360" height="280" fill="#ffd94a" opacity=".35"/>${[40, 100, 160].map((y) => P(`M0 ${y} H360`, 'none', 6, ' stroke="#8a6a2a"')).join('')}${[0, 1, 2, 3, 4, 5, 6].map((i) => R(10 + i * 50, 16, 36, 18, '#ffd94a', 3, 2.5) + R(16 + i * 50, 76, 30, 18, '#ffd94a', 3, 2.5)).join('')}${pile}`), `${span(ms * 0.4, ms)}`);
    K.add('mvx-g-rays', '', `left:${r0(G.cx)}px;top:${r0(G.cy)}px;animation-delay:${S(ms * 0.5)}`);
    const dw = Math.min(VW() * 0.98, G.sh * 1.15, 420), dl = (VW() - dw) / 2, dt = G.py + G.sh / 2 - dw / 2;
    let bolts = '';
    for (let i = 0; i < 12; i++) { const a = (Math.PI * 2 * i) / 12; bolts += C((100 + Math.cos(a) * 80).toFixed(1), (100 + Math.sin(a) * 80).toFixed(1), 5, '#c9ced9', 2.5); }
    K.fixed('mvx-g-vring', sv('0 0 200 200', `<circle cx="100" cy="100" r="98" fill="none" stroke="#8a8f9c" stroke-width="10"/><circle cx="100" cy="100" r="98" fill="none" stroke="${INK}" stroke-width="3"/>`), `left:${r0(dl)}px;top:${r0(dt)}px;width:${r0(dw)}px`);
    K.fixed('mvx-g-vdoor', sv('0 0 200 200', `${C(100, 100, 94, '#b8bfcc', 4)}${C(100, 100, 70, '#d2d7e0', 3)}${bolts}<g class="mvx-g-wheel">${P('M100 50 V150 M50 100 H150 M65 65 L135 135 M135 65 L65 135', 'none', 7)}${P('M100 50 V150 M50 100 H150 M65 65 L135 135 M135 65 L65 135', 'none', 3, ' stroke="#ffd94a"')}${C(100, 100, 16, '#ffd94a', 3.5)}</g>${R(160, 90, 30, 20, '#8a8f9c', 4, 3)}`), `left:${r0(dl)}px;top:${r0(dt)}px;width:${r0(dw)}px`);
    K.rain(16, () => sv('0 0 40 40', C(20, 20, 16, '#ffd94a', 3) + P('M10 20 Q18 12 26 18 L32 14 L32 26 L26 22 Q18 28 10 20 Z', '#ffa95e', 2)), { delay0: ms * 0.55, delayMax: ms * 0.25, dur: [1000, 1500], size: [22, 36] });
    K.word('ガチャン', 14, G.bb + 10, ms * 0.36, '#c9ced9', 28, -8);
    K.word('ゴゴゴ…', G.sw - 120, G.bb + 40, ms * 0.42, '#ffd94a', 26, 8);
    K.word('おやつ!', G.sw / 2 - 50, G.bb + 70, ms * 0.6, '#ff9fbb', 34, -6);
    K.stars(20, ms * 0.3, [5, 95, 20, 90]);
  });

  // ---------------- 6. 出発案内板（ぜんぶ、てんぷる便） ----------------
  const PLANE = sv('0 0 160 70', `${P('M10 40 Q10 26 30 26 H130 Q154 30 154 40 Q150 50 130 52 H30 Q10 52 10 40 Z', '#fff', 3.5)}${P('M70 40 L50 66 H66 L96 40 Z M70 30 L56 8 H68 L92 30 Z', '#8fd0ff', 3)}${P('M20 30 L12 8 H24 L38 28 Z', '#ff9fbb', 3)}${[96, 108, 120].map((x) => C(x, 36, 3.5, '#8fd0ff', 2)).join('')}`);
  def('departure', 'bag', 4600, (K, G, ms) => {
    K.back('#dfe9f3', 0.65);
    full(K, 'mvx-g-airport', scene(`<defs><linearGradient id="mvxgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e8f6ff"/></linearGradient></defs><rect width="360" height="280" fill="url(#mvxgSky)"/>${R(-10, 190, 380, 100, '#b9c2b0', 0, 3)}${P('M0 214 H360', 'none', 4, ' stroke="#fff" stroke-dasharray="26 18"')}${[0, 90, 180, 270, 360].map((x) => P(`M${x} 0 V280`, 'none', 10, ' stroke="#5a6170"')).join('')}${P('M0 4 H360', 'none', 12, ' stroke="#5a6170"')}${R(-10, 246, 380, 40, '#dcd6cc', 0, 3)}`));
    K.add('mvx-g-plane', PLANE, `top:${r0(G.sh * 0.55)}px;animation-delay:${S(ms * 0.15)}`);
    const rows = [['10:00', 'こたつ', 'TP 001', '搭乗中'], ['10:05', 'おふとん', 'TP 002', '定刻'], ['10:10', 'ひだまり', 'TP 003', '定刻'], ['10:15', 'ひざの上', 'TP 004', '定刻'], ['10:20', 'だんボール', 'TP 005', 'ねむい']];
    let k = 0;
    const cells = (t) => [...t].map((c) => `<i style="animation-delay:${S(ms * 0.06 + (k++) * 22)}">${c === ' ' ? '&nbsp;' : c}</i>`).join('');
    const html = `<h3>出発 <small>DEPARTURES</small><em>てんぷる航空</em></h3>${rows.map((r, j) => `<p${j ? '' : ' class="mvx-g-now"'}><span>${cells(r[0])}</span><span>${cells(r[1])}</span><span>${cells(r[2])}</span><span>${cells(r[3])}</span></p>`).join('')}`;
    K.fixed('mvx-g-board', html, `left:8px;right:8px;top:${below(G, 10)}px`);
    K.word('ポーン', 12, G.bb + 8, ms * 0.04, '#fff', 26, -6);
    K.word('まもなく出発', G.sw - 170, G.bb + 40, ms * 0.6, '#8fd0ff', 24, 6);
    K.puffs(G.sw * 0.2, G.sh * 0.6, 4, ms * 0.2, 30);
  });

  // ---------------- 7. クイズ番組の早押し ----------------
  const BUZZ = sv('0 0 160 110', `<g class="mvx-g-dome">${P('M30 62 Q30 10 80 10 Q130 10 130 62 Z', '#ff6b6b', 4)}${P('M50 36 Q60 22 78 20', 'none', 5, ' stroke="#ffc4c4"')}</g>${R(14, 60, 132, 22, '#ffd94a', 8, 4)}${P('M6 82 H154 L146 106 H14 Z', '#c9a7ff', 4)}${T(80, 100, '?', 18)}`);
  def('buzzer', 'banzai', 4400, (K, G, ms) => {
    K.back('#2a1f5c', 0.85);
    K.dark('#241a52', 0.7, 0.04, 0.94);
    ['#ff9fbb', '#8fe8c8', '#ffd94a'].forEach((c, i) => K.add('mvx-g-beam', '', `left:${r0(G.sw * (0.15 + i * 0.35))}px;--bc:${c};animation-delay:${S(-i * 500)}`));
    bulbs(K, G, 6);
    K.add('mvx-g-buzz', BUZZ, `left:${r0(G.cx - G.w * 0.3)}px;width:${r0(G.w * 0.6)}px`);
    K.fixed('mvx-g-quiz mvx-g-pop', '<b>Q.</b>ねこが一日に寝る時間は？', `left:${r0(G.px)}px;width:${r0(G.sw)}px;top:${below(G, 12)}px;${span(0, ms * 0.96)}`);
    K.fixed('mvx-g-maru', sv('0 0 100 100', '<circle cx="50" cy="50" r="38" fill="none" stroke="#2b2b2b" stroke-width="22"/><circle cx="50" cy="50" r="38" fill="none" stroke="#ff6b6b" stroke-width="15"/>'), `left:${r0(G.px + G.sw / 2)}px;top:${r0(G.py + G.sh * 0.45)}px;animation-delay:${S(ms * 0.42)}`);
    K.fixed('mvx-g-ans mvx-g-pop', 'A. だいたい ずっと', `left:${r0(G.px + G.sw / 2)}px;top:${below(G, 70)}px;${span(ms * 0.5, ms * 0.96)}`);
    fword(K, 'ピンポーン!!', G.px + 10, G.py + G.bb + 10, ms * 0.32, '#ffd94a', 34, -8);
    K.word('+100', G.sw - 100, G.sh * 0.5, ms * 0.6, '#8fe8c8', 30, 8);
    K.flash(ms * 0.3, '#fff', 240);
    confetti(K, 30, ms * 0.44, ms * 0.3);
  });

  // ---------------- 8. ひとりきりのマラソン ----------------
  def('marathon', 'walk', 5000, (K, G, ms) => {
    K.back('#dff3ff', 0.6);
    full(K, 'mvx-g-sky', '');
    const city = sv('0 0 360 120', `${R(0, 40, 50, 90, '#c9a7ff', 2, 3)}${R(56, 10, 40, 120, '#8fd0ff', 2, 3)}${R(102, 56, 60, 70, '#ffd94a', 2, 3)}${R(168, 26, 44, 100, '#ff9fbb', 2, 3)}${R(218, 60, 70, 70, '#8fe8c8', 2, 3)}${R(294, 20, 56, 110, '#ffa95e', 2, 3)}`, 'none');
    K.add('mvx-g-layer mvx-g-city', strip(city), `top:${r0(G.sh * 0.3)}px;height:${r0(G.sh * 0.36)}px`);
    let crowd = '';
    for (let i = 0; i < 9; i++) crowd += `<g transform="translate(${20 + i * 40} 0)">${C(0, 28, 11, POP[i % 6])}${P('M0 40 V70', 'none', 3)}${P(`M6 18 L${i % 2 ? 22 : -16} -10`, 'none', 3)}${P(`M${i % 2 ? 22 : -16} -10 l${i % 2 ? 16 : -16} 6 l${i % 2 ? -12 : 12} 8 z`, POP[(i + 3) % 7], 2.5)}</g>`;
    K.add('mvx-g-layer mvx-g-crowd', strip(sv('0 -20 360 100', `${crowd}${R(0, 54, 360, 26, '#fff', 0, 3)}${P('M0 67 H360', 'none', 3, ' stroke="#ff6b6b" stroke-dasharray="20 20"')}`, 'none')), `top:${r0(G.sh * 0.6)}px;height:${r0(G.sh * 0.26)}px`);
    K.add('mvx-g-layer mvx-g-road', strip(sv('0 0 360 40', `<rect width="360" height="40" fill="#9a9aa6"/>${P('M10 22 H70 M130 22 H190 M250 22 H310', 'none', 5, ' stroke="#fff"')}`, 'none')), `top:${r0(G.sh * 0.86)}px;height:${r0(G.sh * 0.14 + 2)}px`);
    K.fixed('mvx-g-km mvx-g-pop', '42.195<small>km</small>', `left:${r0(G.px + 8)}px;top:${r0(G.py + G.bb + 8)}px;${span(ms * 0.05, ms * 0.95)}`);
    K.fixed('mvx-g-clock', `${dig(36000)}:${dig(3600)}${dig(600)}:${dig(1000)}${dig(100)}`, `left:${r0(G.px + G.sw - 150)}px;top:${r0(G.py + G.bb + 8)}px`);
    K.fixed('mvx-g-lower', '<b>中継</b><span>先頭 てんぷる ／ 最後尾 てんぷる ／ 参加者 1名</span>', `top:${below(G, 12)}px;${span(ms * 0.2, ms * 0.96)}`);
    K.word('ザッザッ', 14, G.sh * 0.5, ms * 0.3, '#fff', 24, -6);
    K.word('がんばれ〜', G.sw - 150, G.sh * 0.5, ms * 0.6, '#ff9fbb', 24, 6);
  });

  // ---------------- 9. スクランブル交差点 ----------------
  def('crosswalk', 'stand', 4600, (K, G, ms) => {
    K.back('#d9d9e3', 0.6);
    let zebra = '';
    for (let i = 0; i < 8; i++) zebra += P(`M${-40 + i * 60} 280 L${120 + i * 16} 120 L${134 + i * 16} 120 L${-8 + i * 60} 280 Z`, '#fff', 2.5);
    full(K, 'mvx-g-cross', scene(`<rect width="360" height="280" fill="#7b7f8c"/>${R(-10, -10, 380, 130, '#c9c3d6', 0, 3)}${R(10, 30, 60, 90, '#ff9fbb', 2, 3)}${R(80, 10, 70, 110, '#8fd0ff', 2, 3)}${R(160, 40, 50, 80, '#ffd94a', 2, 3)}${R(220, 0, 70, 120, '#8fe8c8', 2, 3)}${R(296, 30, 60, 90, '#ffa95e', 2, 3)}${R(92, 30, 46, 24, '#2b2b2b', 3, 2)}${T(115, 48, 'NEKO', 12, '#ffd94a')}${zebra}`));
    K.fixed('mvx-g-signal', `<i class="r"></i><i class="g">${sv('0 0 40 40', P('M8 34 L12 14 L8 6 L16 10 H24 L32 6 L28 14 L32 34 Z', '#fff', 3))}</i>`, `left:${r0(G.px + 8)}px;top:${r0(G.py + G.bb + 6)}px`);
    const W = VW(), H = VH(), poses = ['walk', 'sit', 'shopping', 'umbrella', 'bag', 'phone', 'walk'];
    for (let i = 0; i < 16; i++) {
      const fromL = i % 2, y0 = rnd(0.1, 0.9) * H, y1 = rnd(0.1, 0.9) * H, sz = rnd(56, 96);
      const x0 = fromL ? -sz : W, x1 = fromL ? W : -sz;
      K.fixed('mvx-g-walker', mini(pick(poses), pick(['', '#ffe0ec', '#e8f6ff', '#fff6c2', '#e6ffe0'])), `left:0;top:0;width:${r0(sz)}px;--x0:${r0(x0)}px;--y0:${r0(y0)}px;--x1:${r0(x1)}px;--y1:${r0(y1)}px;--fx:${fromL ? -1 : 1};animation-delay:${S(ms * 0.3 + rnd(0, ms * 0.3))}`);
    }
    K.word('ピヨピヨ', G.sw - 130, G.bb + 10, ms * 0.26, '#8fe8c8', 26, 8);
    K.word('ぞろぞろ', 20, G.sh * 0.6, ms * 0.5, '#fff', 26, -6);
  });

  // ---------------- 10. タクシーのメーター ----------------
  def('taxi', 'sit', 4600, (K, G, ms) => {
    K.back('#2b2b2b', 0.55);
    full(K, 'mvx-g-dusk', '');
    const bld = sv('0 0 360 160', `${R(0, 40, 60, 130, '#c9a7ff', 2, 3)}${R(66, 70, 50, 100, '#ff9fbb', 2, 3)}${R(124, 20, 70, 150, '#8fd0ff', 2, 3)}${R(200, 80, 60, 90, '#ffd94a', 2, 3)}${R(266, 50, 90, 120, '#8fe8c8', 2, 3)}${[14, 34, 80, 140, 164, 214, 282, 316].map((x, i) => R(x, 60 + (i % 3) * 22, 12, 14, '#fff6c2', 1, 2)).join('')}`, 'none');
    K.add('mvx-g-layer mvx-g-tcity', strip(bld), `top:${r0(G.sh * 0.3)}px;height:${r0(G.sh * 0.55)}px`);
    K.add('mvx-g-layer mvx-g-poles', strip(sv('0 0 360 200', `${P('M60 200 V20 Q60 6 80 6 H96', 'none', 5)}${E(98, 12, 12, 6, '#ffd94a', 3)}${P('M250 200 V20 Q250 6 270 6 H286', 'none', 5)}${E(288, 12, 12, 6, '#ffd94a', 3)}`, 'none')), `top:${r0(G.sh * 0.2)}px;height:${r0(G.sh * 0.8)}px`);
    K.fixed('mvx-g-cab', '<i></i>', around(G, 12));
    K.fixed('mvx-g-dash', `<b>賃走</b><div class="mvx-g-meter"><small>料金</small>¥${dig(9000)}${dig(3000)}${dig(1000)}${dig(300)}</div><em>てんぷる交通</em>`, `left:${r0(G.px)}px;width:${r0(G.sw)}px;top:${below(G, 18)}px`);
    K.word('ブロロロ…', 12, G.bb + 10, ms * 0.08, '#ffd94a', 26, -6);
    K.word('カチッ', G.sw - 100, G.bb + 40, ms * 0.5, '#fff', 26, 8);
    K.word('どちらまで?', G.sw / 2 - 70, G.sh * 0.55, ms * 0.7, '#8fe8c8', 22, -4);
  });

  // ---------------- 11. はしご車でおむかえ ----------------
  const TRUCK = sv('0 0 300 120', `${R(10, 30, 220, 70, '#ff6b6b', 8, 4)}${P('M230 100 V48 Q230 30 250 30 H270 L294 64 V100 Z', '#ff6b6b', 4)}${P('M248 40 H268 L284 64 H248 Z', '#e8f6ff', 3)}${R(20, 44, 200, 14, '#fff', 3, 3)}${T(120, 84, 'てんぷる消防', 18, '#fff', ` stroke="${INK}" stroke-width="1"`)}${C(60, 104, 16, '#5a5a5a', 4)}${C(190, 104, 16, '#5a5a5a', 4)}${C(266, 104, 16, '#5a5a5a', 4)}<g class="mvx-g-siren">${R(250, 18, 22, 12, '#8fd0ff', 4, 3)}</g>${C(40, 30, 14, '#ffd94a', 3.5)}`);
  def('firetruck', 'freeze', 4600, (K, G, ms) => {
    K.back('#ffe2d6', 0.6);
    full(K, 'mvx-g-roof', scene(`<rect width="360" height="280" fill="#ffe9c9"/>${R(-10, 120, 120, 170, '#c9a7ff', 2, 3)}${R(250, 90, 120, 200, '#8fd0ff', 2, 3)}${[20, 60, 270, 310].map((x) => R(x, 150, 24, 26, '#fff6c2', 2, 2.5) + R(x, 200, 24, 26, '#fff6c2', 2, 2.5)).join('')}${R(40, 236, 280, 60, '#d2b48c', 0, 3.5)}${P('M40 246 H320', 'none', 2.5)}`));
    const tw = Math.min(VW() * 0.86, 360), th = tw * 0.4, tl = VW() - tw - 4, tt = Math.min(VH() - th - 6, below(G, 40));
    K.fixed('mvx-g-truck', TRUCK, `left:${r0(tl)}px;top:${r0(tt)}px;width:${r0(tw)}px`);
    const ax = tl + tw * 0.13, ay = tt + th * 0.25, bx = G.px + G.x + G.w * 0.7, by = G.py + G.y + G.h * 0.8;
    const len = Math.hypot(bx - ax, by - ay), ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
    K.fixed('mvx-g-ladder', '', `left:${r0(ax)}px;top:${r0(ay - 13)}px;width:${r0(len)}px;--ang:${ang.toFixed(1)}deg`);
    const W = VW(), H = VH();
    const arc = (x0, y0, x1, y1, c, w) => P(`M${r0(x0)} ${r0(y0)} Q${r0((x0 + x1) / 2)} ${r0(Math.min(y0, y1) - H * 0.5)} ${r0(x1)} ${r0(y1)}`, 'none', w, ` stroke="${c}" pathLength="1"`);
    const sx = tl + tw * 0.25, sy = tt + th * 0.3, ex = 0;
    K.fixed('mvx-g-water', `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${arc(sx, sy, ex, sy, INK, 14)}${arc(sx, sy, ex, sy, '#8fd0ff', 8)}</svg>`, `animation-delay:${S(ms * 0.45)}`);
    let rb = '';
    ['#ff6b6b', '#ffa95e', '#ffd94a', '#8fe8c8', '#8fd0ff', '#c9a7ff'].forEach((c, i) => { rb += arc(sx + i * 9, sy, ex - i * 9 + 20, sy, c, 9); });
    K.fixed('mvx-g-rainbow', `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${rb}</svg>`, `${span(ms * 0.62, ms)}`);
    K.fixed('mvx-g-sirenglow', '', '');
    K.word('ウーウー', 12, G.bb + 8, ms * 0.04, '#ff6b6b', 26, -6);
    K.word('カンカン', G.sw - 120, G.bb + 34, ms * 0.2, '#ffd94a', 24, 8);
    K.word('……おりられた', G.sw / 2 - 90, G.bb + 70, ms * 0.72, '#fff', 22, -4);
  });

  // ---------------- 12. クレーンでつり上げ ----------------
  def('crane', 'hang', 4600, (K, G, ms) => {
    K.back('#fff3c4', 0.6);
    const beam = (x, y, w, h) => R(x, y, w, h, '#ffa95e', 1, 3);
    full(K, 'mvx-g-site', scene(`<rect width="360" height="280" fill="#cfeaff"/>${beam(20, 40, 14, 220)}${beam(140, 40, 14, 220)}${beam(300, 60, 14, 200)}${beam(20, 40, 134, 12)}${beam(20, 130, 134, 12)}${beam(150, 100, 164, 12)}${P('M34 52 L140 130 M34 130 L140 52', 'none', 3, ' stroke="#c96a2a"')}${R(-10, 248, 380, 40, '#c9a67a', 0, 3)}${[40, 320].map((x) => P(`M${x - 14} 262 L${x} 226 L${x + 14} 262 Z`, '#ffa95e', 3) + P(`M${x - 8} 248 H${x + 8}`, 'none', 4, ' stroke="#fff"')).join('')}${R(210, 150, 70, 46, '#fff', 3, 3)}${P('M245 160 V186 M232 173 H258', 'none', 7, ' stroke="#4caf6a"')}`));
    K.fixed('mvx-g-arm', '', `top:${r0(Math.max(0, G.py - 44))}px;left:${r0(G.px + G.cx - 20)}px`);
    K.inBtn('mvx-g-cable', '<i></i>', '');
    K.fixed('mvx-g-hazard', '', '');
    K.add('mvx-g-tag mvx-g-pop mvx-g-anzen', '安全第一', `left:${r0(G.sw / 2)}px;top:${r0(G.bb + 6)}px;${span(ms * 0.02, ms * 0.96)}`);
    K.word('オーライ!', 12, G.sh * 0.5, ms * 0.14, '#ffa95e', 26, -6);
    K.word('ウィーン', G.sw - 120, G.sh * 0.6, ms * 0.3, '#fff', 24, 8);
    K.word('ゆら〜', 20, G.sh * 0.72, ms * 0.56, '#8fd0ff', 24, -4);
    K.puffs(G.cx, G.y + G.h, 6, ms * 0.84, 60);
  });

  // ---------------- 13. 図書館の本がはばたく ----------------
  const BOOKFLY = (c) => sv('0 0 80 50', `<g class="mvx-g-wl">${P('M40 40 L6 30 L10 6 L40 16 Z', c, 3)}${P('M14 14 L34 20 M14 22 L32 27', 'none', 2)}</g><g class="mvx-g-wr">${P('M40 40 L74 30 L70 6 L40 16 Z', c, 3)}${P('M66 14 L46 20 M66 22 L48 27', 'none', 2)}</g>`);
  def('library', 'read', 4800, (K, G, ms) => {
    K.back('#f1e6d0', 0.75);
    const H = VH(), sh = Math.max(80, VW() * 0.24), rows = Math.ceil(H / 96);
    const shelf = (side) => { let h = ''; for (let i = 0; i < rows; i++) { let g = '', x = 0; while (x < 100) { const w = rnd(8, 16); g += `${pick(['#ff9fbb', '#8fd0ff', '#ffd94a', '#8fe8c8', '#c9a7ff', '#ffa95e', '#ff6b6b'])} ${x.toFixed(0)}% ${(x + w).toFixed(0)}%,#2b2b2b ${(x + w).toFixed(0)}% ${(x + w + 1.5).toFixed(0)}%,`; x += w + 1.5; } h += `<i style="background:linear-gradient(90deg,${g.slice(0, -1)})"></i>`; } return K.fixed('mvx-g-shelf mvx-g-shelf' + side, h, `width:${r0(sh)}px`); };
    shelf('l'); shelf('r');
    const W = VW();
    for (let i = 0; i < 12; i++) K.fixed('mvx-g-book', BOOKFLY(pick(POP.slice(0, 6))), `left:0;top:0;width:${r0(rnd(44, 76))}px;--x0:${r0(i % 2 ? -80 : W)}px;--y0:${r0(rnd(0.15, 0.8) * H)}px;--xm:${r0(rnd(0.2, 0.8) * W)}px;--ym:${r0(rnd(0.05, 0.5) * H)}px;--x1:${r0(i % 2 ? W : -80)}px;--y1:${r0(rnd(0.1, 0.7) * H)}px;animation-delay:${S(ms * 0.15 + rnd(0, ms * 0.35))}`);
    K.add('mvx-g-tag mvx-g-pop mvx-g-shh', 'おしずかに', `left:${r0(G.sw / 2)}px;top:${r0(G.bb + 6)}px;${span(ms * 0.04, ms * 0.95)}`);
    K.stars(16, ms * 0.8, [5, 95, 20, 95], ['·', '✧', '·']);
    K.word('ぱらぱら', 14, G.sh * 0.5, ms * 0.2, '#ffd94a', 24, -6);
    K.word('ばさばさ', G.sw - 130, G.sh * 0.6, ms * 0.45, '#8fd0ff', 26, 8);
  });

  // ---------------- 14. 特大ラーメン ----------------
  def('ramen', 'ramen', 4600, (K, G, ms) => {
    K.back('#ffe9c9', 0.7);
    full(K, 'mvx-g-shop', scene(`<rect width="360" height="280" fill="#f6d9a8"/>${[0, 40, 80, 120, 160, 200, 240, 280, 320].map((x) => P(`M${x} 0 V220`, 'none', 2.5, ' stroke="#d9b27a"')).join('')}${R(-10, 220, 380, 70, '#a0522d', 0, 3.5)}${P('M-10 232 H370', 'none', 3)}${R(260, 140, 80, 60, '#fff', 3, 3)}${T(300, 166, '替玉', 16)}${T(300, 188, '100円', 13, '#ff6b6b')}`));
    K.add('mvx-g-noren', ['ら', 'ー', 'め', 'ん'].map((c, i) => `<i style="animation-delay:${S(-i * 160)}">${c}</i>`).join(''), `top:${r0(G.bb)}px`);
    const bw = VW() * 1.1, bl = (VW() - bw) / 2, bt = VH() - bw * 0.42;
    let mon = ''; for (let i = 0; i < 9; i++) mon += P(`M${30 + i * 34} 118 h10 v10 h10 v-10 h10`, 'none', 3, ' stroke="#fff"');
    K.fixed('mvx-g-bowl', sv('0 0 360 160', `${P('M6 40 Q20 156 180 156 Q340 156 354 40 Z', '#ff6b6b', 4)}${mon}${E(180, 40, 174, 30, '#f7c873', 4)}${P('M40 42 Q80 30 120 44 T200 40 T300 44', 'none', 5, ' stroke="#fff3c4"')}<g transform="translate(110 36)"><g class="mvx-g-naruto">${C(0, 0, 22, '#fff', 3)}${P('M0 0 m0 -3 a3 3 0 1 1 -3 3 a7 7 0 1 1 7 7 a11 11 0 1 1 -11 -11', 'none', 3, ' stroke="#ff9fbb"')}</g></g>${E(240, 36, 30, 18, '#c97a4a', 3)}${E(240, 36, 18, 9, '#e3a77a', 2)}${P('M290 10 L330 16 L318 52 L282 44 Z', '#2f4a3a', 3)}${E(70, 40, 20, 14, '#fff', 3)}${C(70, 40, 8, '#ffd94a', 2.5)}`), `left:${r0(bl)}px;top:${r0(bt)}px;width:${r0(bw)}px`);
    const W = VW(), nx = W * 0.5, ny = bt + 20;
    let nood = ''; for (let i = 0; i < 5; i++) nood += P(`M${r0(nx - 30 + i * 14)} ${r0(ny)} C${r0(nx - 80 + i * 20)} ${r0(ny - 200)} ${r0(nx + 80 - i * 10)} ${r0(ny - 300)} ${r0(nx - 10 + i * 6)} ${r0(G.py + G.bb * 0.3)}`, 'none', 5, ' stroke="#ffe08a" pathLength="1"');
    K.fixed('mvx-g-noodle', `<svg viewBox="0 0 ${W} ${VH()}" width="${W}" height="${VH()}">${nood}</svg>`, `animation-delay:${S(ms * 0.4)}`);
    K.fixed('mvx-g-hashi', sv('0 0 60 160', P('M10 4 L26 156 M50 4 L34 156', 'none', 8) + P('M10 4 L26 156 M50 4 L34 156', 'none', 4, ' stroke="#e8c58a"')), `left:${r0(nx - 30)}px;top:${r0(G.py + G.bb * 0.3 - 140)}px;animation-delay:${S(ms * 0.4)}`);
    for (let i = 0; i < 5; i++) K.fixed('mvx-g-steam', '', `left:${r0(W * (0.15 + i * 0.17))}px;top:${r0(bt - 70)}px;animation-delay:${S(ms * 0.18 + i * 200)}`);
    K.word('へい おまち', 12, G.bb + 50, ms * 0.12, '#fff', 26, -6);
    fword(K, 'ズゾゾゾ', 14, G.py + G.sh * 0.45, ms * 0.5, '#ffd94a', 34, -8);
  });

  // ---------------- 15. レジでピッ（レシートが止まらない） ----------------
  def('register', 'maneki', 4600, (K, G, ms) => {
    K.back('#e5f4ff', 0.6);
    full(K, 'mvx-g-mart', scene(`<rect width="360" height="280" fill="#f2fbff"/>${[30, 90, 150].map((y) => R(-10, y, 380, 10, '#c9ced9', 2, 2.5)).join('')}${[[20, 8], [60, 8], [110, 68], [200, 128], [290, 8], [250, 68], [40, 128], [320, 128]].map(([x, y], i) => R(x, y + 2, 30, 20, POP[i % 6], 3, 2.5)).join('')}${R(-10, 220, 380, 70, '#8fe8c8', 0, 3.5)}${R(100, 210, 160, 16, '#2b2b2b', 4, 2)}`));
    K.fixed('mvx-g-laser', '', `left:${r0(G.px)}px;width:${r0(G.sw)}px;top:${r0(G.py + G.bb)}px;--lh:${r0(G.sh - G.bb)}px`);
    const items = [['ふわふわ', '1'], ['ごろごろ', '3'], ['あくび', '2'], ['肉球', '4'], ['しっぽ', '1'], ['ひげ', '24'], ['のび', '2'], ['まばたき', '∞'], ['ひなたぼっこ', '1'], ['ねがえり', '5'], ['ふみふみ', '8'], ['すやすや', '1']];
    K.fixed('mvx-g-receipt', `<div><h4>てんぷるマート</h4>${items.map(([a, b]) => `<p><span>${a}</span><span>×${b}</span></p>`).join('')}<p class="mvx-g-sum"><span>合計</span><span>プライスレス</span></p><h4>またどうぞ</h4></div>`, `left:${r0(Math.min(VW() - 160, G.px + G.sw * 0.6))}px;--rh:${r0(VH() * 0.9)}px`);
    K.fixed('mvx-g-price mvx-g-pop', '<small>合計</small> ¥ ∞', `left:${r0(G.px + 8)}px;top:${below(G, 14)}px;${span(ms * 0.42, ms * 0.96)}`);
    [0.1, 0.18, 0.26, 0.34].forEach((f, i) => K.word('ピッ', i % 2 ? G.sw * 0.6 : 20, G.bb + 20 + i * 40, ms * f, '#ff6b6b', 24, i % 2 ? 8 : -8));
    K.word('ジジジジ…', 14, G.sh * 0.72, ms * 0.48, '#fff', 22, -4);
  });

  // ---------------- 16. 夜の街の巨大広告 ----------------
  def('billboard', 'doya', 4600, (K, G, ms) => {
    K.back('#16133a', 0.9);
    K.dark('#14123a', 0.7, 0.05, 0.92);
    let win = '';
    for (let i = 0; i < 30; i++) win += `<rect x="${r0(rnd(4, 350))}" y="${r0(rnd(90, 250))}" width="8" height="10" fill="${pick(['#fff6c2', '#ffd94a', '#8fd0ff'])}"/>`;
    full(K, 'mvx-g-night', scene(`<rect width="360" height="280" fill="#1d1a4a"/>${P('M0 280 V150 H40 V100 H90 V130 H130 V70 H180 V120 H220 V90 H270 V140 H310 V110 H360 V280 Z', '#2e2a66', 3.5)}${win}`));
    const bw = VW() - 20, bh = Math.max(90, G.py - 20);
    K.fixed('mvx-g-screen', `<div>${catNow()}</div><b>てんぷる</b><span>好評ごろごろ中</span>`, `left:10px;top:${r0(Math.max(4, G.py - bh - 6))}px;width:${r0(bw)}px;height:${r0(bh)}px`);
    K.fixed('mvx-g-ticker', `<div>${'★ てんぷる 新発売 ★ 撫でごこち 史上最高 ★ 本日も営業中 '.repeat(3)}</div>`, `top:${below(G, 12)}px`);
    for (let i = 0; i < 3; i++) K.fixed('mvx-g-sl', '', `left:${r0(VW() * (0.15 + i * 0.35))}px;animation-delay:${S(-i * 700)};--sc:${['#ff9fbb', '#8fe8c8', '#ffd94a'][i]}`);
    K.word('ドーン', 14, G.bb + 10, ms * 0.12, '#ffd94a', 30, -8);
    K.word('キラッ', G.sw - 110, G.bb + 40, ms * 0.5, '#fff', 26, 8);
    K.stars(14, ms * 0.6, [5, 95, 30, 70]);
  });

  // ---------------- 17. オークション（非売品でした） ----------------
  const GAVEL = sv('0 0 120 120', `<g transform="rotate(-30 60 60)">${R(20, 20, 70, 32, '#a0522d', 8, 4)}${R(14, 26, 10, 20, '#ffd94a', 3, 3)}${R(86, 26, 10, 20, '#ffd94a', 3, 3)}${R(50, 52, 10, 64, '#c97a4a', 4, 3.5)}</g>`);
  def('auction', 'stare', 4600, (K, G, ms) => {
    K.back('#3a1420', 0.82);
    let cur = ''; for (let i = 0; i < 9; i++) cur += P(`M${i * 40} 0 Q${i * 40 + 20} 140 ${i * 40} 280`, 'none', 3, ' stroke="#8a1c2c"');
    full(K, 'mvx-g-curtain', scene(`<rect width="360" height="280" fill="#c0283e"/>${cur}${P('M0 0 H360 V30 Q330 50 300 30 Q270 50 240 30 Q210 50 180 30 Q150 50 120 30 Q90 50 60 30 Q30 50 0 30 Z', '#ffd94a', 3)}${R(110, 236, 140, 60, '#f4ead8', 3, 3.5)}${R(100, 228, 160, 14, '#ffd94a', 3, 3)}${[40, 320].map((x) => R(x - 4, 200, 8, 80, '#ffd94a', 3, 3) + C(x, 198, 8, '#ffd94a')).join('')}${P('M44 214 Q100 250 140 236 M316 214 Q260 250 220 236', 'none', 6, ' stroke="#8a1c2c"')}`));
    K.add('mvx-g-tag mvx-g-pop mvx-g-lot', '出品番号 1「てんぷる」', `left:${r0(G.sw / 2)}px;top:${r0(G.bb + 6)}px;${span(ms * 0.03, ms * 0.95)}`);
    const bids = ['100', '500', '1万', 'にぼし<br>1億', '∞', '∞+1'];
    const W = VW(), y = below(G, 14);
    bids.forEach((b, i) => K.fixed('mvx-g-paddle', `<b>${b}</b>`, `left:${r0(((i + 0.5) / bids.length) * W - 30)}px;top:${y + (i % 2) * 40}px;animation-delay:${S(ms * 0.1 + i * ms * 0.08)}`));
    K.fixed('mvx-g-gavel', GAVEL, `left:${r0(G.px + G.sw - 130)}px;top:${r0(G.py + G.bb)}px;animation-delay:${S(ms * 0.62)}`);
    K.fixed('mvx-g-hanko mvx-g-pop mvx-g-nfs', '非売品', `left:${r0(G.px + G.sw / 2 - 80)}px;top:${r0(G.py + G.sh * 0.45)}px;${span(ms * 0.72, ms * 0.98)}`);
    K.word('はい!', 12, G.sh * 0.4, ms * 0.18, '#ffd94a', 24, -8);
    K.word('はいっ!!', G.sw - 110, G.sh * 0.5, ms * 0.36, '#ffd94a', 26, 8);
    fword(K, 'カーン!!', G.px + 10, G.py + G.sh * 0.3, ms * 0.66, '#fff', 38, -8);
    K.flash(ms * 0.66, '#fff6c2', 220);
  });

  // ---------------- 18. ラジオの生放送 ----------------
  const CARD = sv('0 0 50 34', `${R(2, 2, 46, 30, '#fffaf0', 2, 2.5)}${R(36, 5, 9, 11, '#ff9fbb', 1, 2)}${P('M7 12 H30 M7 18 H32 M7 24 H26', 'none', 2, ' stroke="#8a8a8a"')}`);
  def('radio', 'karaoke', 4600, (K, G, ms) => {
    K.back('#e8f7ee', 0.6);
    let foam = ''; for (let y = 0; y < 230; y += 26) foam += P(`M0 ${y} ${Array.from({ length: 19 }, (_, i) => `L${i * 20 + 10} ${y + (i % 2 ? 0 : 12)}`).join(' ')}`, 'none', 2, ' stroke="#7f8aa0"');
    full(K, 'mvx-g-studio', scene(`<rect width="360" height="280" fill="#9aa6bf"/>${foam}${R(250, 30, 90, 90, '#cfeaff', 4, 3.5)}${P('M295 110 L280 120 M295 110 L310 120 M295 110 V50 M285 80 H305 M288 64 H302', 'none', 3)}${R(-10, 230, 380, 60, '#5a6170', 0, 3.5)}`));
    K.add('mvx-g-onair', 'ON AIR', `left:${r0(G.sw / 2)}px;top:${r0(G.bb + 6)}px`);
    for (let i = 0; i < 6; i++) K.add('mvx-g-wave', '', `left:${r0(G.cx)}px;top:${r0(G.y + G.h * 0.4)}px;border-color:${POP[i % 6]};animation-delay:${S(ms * 0.12 + i * 420)}`);
    let ticks = ''; for (let i = 0; i <= 30; i++) ticks += P(`M${10 + i * 10} ${i % 5 ? 30 : 22} V40`, 'none', 2);
    K.fixed('mvx-g-dial', `${sv('0 0 320 60', `${ticks}${[76, 80, 84, 88, 92, 96, 100].map((n, i) => T(10 + i * 50, 16, n, 11)).join('')}`)}<i></i><b>FM 22.2 てんぷる放送</b>`, `left:${r0(G.px)}px;width:${r0(G.sw)}px;top:${below(G, 14)}px`);
    K.rain(16, CARD, { parent: document.body, cls: 'mvx-fixed mvx-g-flut', delay0: ms * 0.4, delayMax: ms * 0.3, dur: [1800, 2400], size: [40, 60] });
    K.word('こんばんは', 12, G.sh * 0.45, ms * 0.1, '#8fe8c8', 24, -6);
    K.word('おたより', G.sw - 120, G.sh * 0.5, ms * 0.45, '#ffd94a', 24, 8);
    K.word('♪', 30, G.sh * 0.7, ms * 0.6, '#ff9fbb', 34, -10);
  });

  // ---------------- 19. ドラマの「つづく」 ----------------
  def('tsuzuku', 'gaan', 4400, (K, G, ms) => {
    K.back('#1a1a1a', 0.6);
    K.fixed('mvx-g-bars', '<i></i><i></i>', '');
    K.fixed('mvx-g-zoom', '', `left:${r0(G.px + G.cx)}px;top:${r0(G.py + G.cy)}px;animation-delay:${S(ms * 0.24)}`);
    fword(K, 'ガーン', G.px + 10, G.py + G.bb + 6, ms * 0.25, '#fff', 40, -8);
    K.fixed('mvx-g-tz', 'つづく', `${span(ms * 0.52, ms)}`);
    K.fixed('mvx-g-next mvx-g-pop', '次回「てんぷる、また寝る」', `${span(ms * 0.7, ms)}`);
    K.flash(ms * 0.24, '#fff', 200);
  });

  // ---------------- 20. スロー再生 ----------------
  def('replay', 'jump', 4800, (K, G, ms) => {
    K.back('#e1f5e0', 0.6);
    let crowd = ''; for (let i = 0; i < 60; i++) crowd += `<circle cx="${(i % 20) * 18 + 9}" cy="${14 + Math.floor(i / 20) * 18}" r="7" fill="${POP[i % 7]}" stroke="${INK}" stroke-width="2"/>`;
    full(K, 'mvx-g-pitch', scene(`<rect width="360" height="70" fill="#7a6f9a"/>${crowd}${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${i * 60}" y="70" width="30" height="210" fill="#7cc47a"/><rect x="${i * 60 + 30}" y="70" width="30" height="210" fill="#8fd48a"/>`).join('')}${P('M0 70 H360', 'none', 3.5)}${P('M180 70 V280 M120 200 A60 40 0 0 1 240 200', 'none', 4, ' stroke="#fff"')}`));
    K.fixed('mvx-g-wipe', `<span>★</span><b>REPLAY</b><span>★</span>`, `top:${r0(G.py + G.sh * 0.4)}px`);
    K.fixed('mvx-g-bug', '<b>てんぷる</b><i>1 - 0</i><b>ねむけ</b><u>89:59</u>', `left:${r0(G.px + 8)}px;top:${below(G, 12)}px`);
    K.add('mvx-g-slow mvx-g-pop', 'スロー ▶', `left:${r0(G.sw - 100)}px;top:${r0(G.bb + 8)}px;${span(ms * 0.16, ms * 0.86)}`);
    const cx = G.cx, cy = G.y + G.h * 0.2, rx = G.w * 0.6, ry = G.h * 0.62;
    K.add('mvx-g-tele', `<svg viewBox="0 0 ${G.sw} ${G.sh}" width="${G.sw}" height="${G.sh}">${P(`M${r0(cx + rx)} ${r0(cy)} A${r0(rx)} ${r0(ry)} 0 1 0 ${r0(cx + rx - 4)} ${r0(cy - 20)}`, 'none', 6, ' stroke="#ffd94a" pathLength="1"')}${P(`M16 ${r0(G.sh - 30)} Q30 ${r0(cy + 40)} ${r0(cx - rx - 6)} ${r0(cy + 10)} M${r0(cx - rx - 20)} ${r0(cy - 4)} L${r0(cx - rx - 6)} ${r0(cy + 10)} L${r0(cx - rx - 26)} ${r0(cy + 18)}`, 'none', 6, ' stroke="#ffd94a" pathLength="1" class="mvx-g-ar"')}</svg>`, '');
    K.word('ここ!', 14, G.sh - 80, ms * 0.56, '#ffd94a', 30, -8);
    K.word('たかい', G.sw - 110, G.sh * 0.6, ms * 0.6, '#fff', 26, 8);
  });

  // ---------------- 21. 洗車機 ----------------
  def('carwash', 'blink', 4600, (K, G, ms) => {
    K.back('#dff1ff', 0.6);
    full(K, 'mvx-g-bay', scene(`<rect width="360" height="280" fill="#cfe6f7"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => P(`M${i * 44} 0 V230`, 'none', 2, ' stroke="#a8c8e0"')).join('')}${R(-10, 230, 380, 60, '#8a96a6', 0, 3.5)}${P('M20 250 H340', 'none', 4, ' stroke="#ffd94a" stroke-dasharray="20 14"')}${R(120, 6, 120, 30, '#2b2b2b', 6, 2)}`));
    K.add('mvx-g-wsign', '洗車中', `left:${r0(G.sw / 2)}px;top:${r0(G.bb + 4)}px`);
    const bw = Math.max(56, G.sw * 0.2);
    K.add('mvx-g-brush mvx-g-brl', '<i></i>', `width:${r0(bw)}px;top:${r0(G.bb + 40)}px;--bx:${r0(G.x + G.w * 0.1 - bw)}px`);
    K.add('mvx-g-brush mvx-g-brr', '<i></i>', `width:${r0(bw)}px;top:${r0(G.bb + 40)}px;--bx:${r0(G.x + G.w * 0.9)}px`);
    for (let i = 0; i < 26; i++) K.add('mvx-g-foam', '', `left:${r0(G.x + rnd(0.05, 0.95) * G.w)}px;top:${r0(G.y + rnd(0.15, 1) * G.h)}px;width:${r0(rnd(18, 46))}px;animation-delay:${S(ms * 0.25 + rnd(0, ms * 0.25))}`);
    K.rain(30, '<span class="mvx-g-drop"></span>', { delay0: ms * 0.05, delayMax: ms * 0.3, dur: [500, 800], size: [6, 10] });
    for (let i = 0; i < 6; i++) K.add('mvx-g-gust', '', `top:${r0(G.bb + 30 + i * 24)}px;animation-delay:${S(ms * 0.72 + i * 60)}`);
    K.word('ジャー', 14, G.bb + 10, ms * 0.06, '#8fd0ff', 26, -6);
    K.word('ゴシゴシ', G.sw - 130, G.sh * 0.45, ms * 0.3, '#ff9fbb', 26, 8);
    K.word('ピカピカ', G.sw / 2 - 60, G.bb + 50, ms * 0.8, '#ffd94a', 32, -6);
    K.stars(20, ms * 0.2, [10, 90, 30, 95]);
  });

  // ---------------- 22. 交通整理 ----------------
  const CAR = (c) => sv('0 0 110 60', `${P('M6 44 V30 Q6 24 14 22 L30 20 L42 6 H76 L92 20 Q104 22 104 32 V44 Z', c, 3.5)}${P('M46 10 H60 V20 H36 Z M64 10 H74 L86 20 H64 Z', '#e8f6ff', 2.5)}${C(28, 46, 10, '#5a5a5a', 3.5)}${C(84, 46, 10, '#5a5a5a', 3.5)}${C(101, 30, 3, '#ffd94a', 2)}`);
  def('trafficcop', 'salute', 4800, (K, G, ms) => {
    K.back('#e9e9e9', 0.6);
    full(K, 'mvx-g-inter', scene(`<rect width="360" height="280" fill="#8b8f99"/>${P('M0 140 H360', 'none', 4, ' stroke="#ffd94a" stroke-dasharray="24 16"')}${P('M180 0 V280', 'none', 4, ' stroke="#fff" stroke-dasharray="24 16"')}${R(-10, -10, 90, 100, '#c9e6c0', 6, 3)}${R(280, -10, 90, 100, '#ffe0ec', 6, 3)}${R(-10, 200, 90, 90, '#fff6c2', 6, 3)}${R(280, 200, 90, 90, '#e8f6ff', 6, 3)}${E(180, 258, 70, 16, '#fff', 3.5)}${P('M110 258 V276 Q180 296 250 276 V258', '#ff6b6b', 3.5)}`));
    const W = VW(), lanes = [[Math.max(20, G.py - 70), 1], [below(G, 20), -1]];
    lanes.forEach(([y, dir]) => {
      for (let i = 0; i < 5; i++) {
        const gap = 104, xs = dir > 0 ? W * 0.5 - 120 - i * gap : W * 0.5 + 10 + i * gap;
        const x0 = dir > 0 ? -130 - i * gap * 1.4 : W + 20 + i * gap * 1.4, x1 = dir > 0 ? W + 40 + (4 - i) * 30 : -150 - (4 - i) * 30;
        K.fixed('mvx-g-car', CAR(POP[(i + (dir > 0 ? 0 : 3)) % 6]), `top:${r0(y)}px;left:0;--x0:${r0(x0)}px;--xs:${r0(xs)}px;--x1:${r0(x1)}px;--fl:${dir > 0 ? 1 : -1}`);
      }
    });
    fword(K, 'ピピーッ!!', G.px + 10, G.py + G.bb + 6, ms * 0.36, '#fff', 34, -8);
    fword(K, 'キキーッ', W - 160, below(G, 80), ms * 0.4, '#ff6b6b', 28, 8);
    K.word('どうぞ', G.sw - 110, G.sh * 0.45, ms * 0.66, '#8fe8c8', 28, 8);
  });

  // ---------------- 23. 路線図（ぜんぶ、てんぷる駅へ） ----------------
  def('routemap', 'chizu', 4800, (K, G, ms) => {
    K.back('#fbfaf5', 0.85);
    const cx = r0(G.cx), cy = r0(G.y + G.h * 0.55), W = G.sw, H = G.sh;
    const lines = [
      ['#ff6b6b', `M0 ${r0(G.bb + 30)} H${cx - 80} L${cx} ${cy}`, 'こたつ'],
      ['#8fd0ff', `M${W} ${r0(G.bb + 50)} H${cx + 90} L${cx} ${cy}`, 'ひだまり'],
      ['#8fe8c8', `M0 ${H - 30} H${cx - 60} L${cx} ${cy}`, 'おやつ'],
      ['#ffd94a', `M${W} ${H - 40} H${cx + 70} L${cx} ${cy}`, 'ねどこ'],
      ['#c9a7ff', `M0 ${r0((G.bb + H) / 2)} H${cx}`, 'まど辺'],
      ['#ffa95e', `M${W} ${r0((G.bb + H) / 2 + 20)} H${cx}`, 'ひざ'],
    ];
    let a = '', b = '', st = '', tr = '';
    lines.forEach(([c, d, n], i) => {
      a += P(d, 'none', 14, ` pathLength="1" class="mvx-g-ln" style="animation-delay:${S(ms * 0.05 + i * 160)}"`);
      b += P(d, 'none', 8, ` stroke="${c}" pathLength="1" class="mvx-g-ln" style="animation-delay:${S(ms * 0.05 + i * 160)}"`);
      const m = d.match(/^M(\d+) (\d+)/), x = +m[1] ? +m[1] - 24 : 24, y = +m[2];
      st += C(x, y, 8, '#fff', 3) + `<text x="${x}" y="${y - 14}" text-anchor="middle" font-size="13" font-weight="900" fill="${INK}">${n}</text>`;
      tr += `<g><rect x="-11" y="-7" width="22" height="14" rx="5" fill="${c}" stroke="${INK}" stroke-width="2.5"/><animateMotion dur="${S(ms * 0.5)}" begin="${S(ms * 0.3 + i * 120)}" fill="freeze" path="${d}"/></g>`;
    });
    K.add('mvx-g-map', `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fbfaf5"/>${a}${b}${st}${tr}${C(cx, cy, 34, '#fff', 5)}</svg>`, '');
    K.fixed('mvx-g-legend mvx-g-pop', '<b>てんぷる線</b> 全線 てんぷる駅ゆき', `left:${r0(G.px)}px;width:${r0(G.sw)}px;top:${below(G, 14)}px;${span(ms * 0.1, ms * 0.96)}`);
    K.word('まもなく', G.sw - 120, G.bb + 8, ms * 0.4, '#ff6b6b', 24, 8);
    K.word('のりかえ', 14, G.sh * 0.66, ms * 0.66, '#8fd0ff', 24, -6);
  });

  // ---------------- 24. 番号札でよばれる ----------------
  def('queue', 'tallsit', 4400, (K, G, ms) => {
    K.back('#eaf2ef', 0.6);
    full(K, 'mvx-g-office', scene(`<rect width="360" height="280" fill="#eef4f2"/>${[0, 1, 2].map((i) => R(20 + i * 116, 40, 96, 120, '#fff', 4, 3) + R(20 + i * 116, 20, 96, 24, '#8fe8c8', 4, 3) + T(68 + i * 116, 38, `${i + 1}番窓口`, 13)).join('')}${R(-10, 160, 380, 30, '#d9cbb0', 0, 3)}${R(20, 230, 320, 20, '#8fd0ff', 6, 3)}${P('M40 250 V276 M320 250 V276', 'none', 4)}`));
    K.add('mvx-g-lamp1', '', `left:${r0(G.sw * 0.06)}px;top:${r0(G.bb + 4)}px`);
    const dh = Math.max(70, Math.min(140, G.py - 16));
    K.fixed('mvx-g-disp', `<small>おまちの番号</small><div class="mvx-g-roll">${dig(700)}${dig(350)}${dig(180)}${dig(90)}</div><div class="mvx-g-call">てんぷる様</div>`, `left:10px;right:10px;top:${r0(Math.max(4, G.py - dh - 6))}px;height:${r0(dh)}px`);
    K.fixed('mvx-g-ticket', '<small>受付番号</small><b>0001</b><span>おまちください</span>', `left:${r0(VW() / 2)}px;top:${below(G, 16)}px`);
    fword(K, 'ピンポーン', G.px + 10, G.py + G.bb + 6, ms * 0.56, '#8fe8c8', 30, -6);
    K.word('1番窓口へ', G.sw - 140, G.sh * 0.5, ms * 0.66, '#ffa95e', 24, 8);
    K.word('……', 20, G.sh * 0.6, ms * 0.25, '#fff', 26, -4);
  });

  // ---------------- 25. プリクラ ----------------
  def('purikura', 'peace', 4400, (K, G, ms) => {
    K.back('#ffe0f0', 0.7);
    full(K, 'mvx-g-booth', scene(`<rect width="360" height="280" fill="#ffc4e0"/>${Array.from({ length: 14 }, () => T(r0(rnd(10, 350)), r0(rnd(20, 270)), pick(['♡', '✦', '★']), r0(rnd(16, 34)), '#fff')).join('')}`));
    ['3', '2', '1'].forEach((n, i) => K.fixed('mvx-g-count', n, `left:${r0(G.px + G.sw / 2)}px;top:${r0(G.py + G.bb + 10)}px;animation-delay:${S(ms * (0.03 + i * 0.11))}`));
    K.flash(ms * 0.36, '#fff', 300);
    const pw = Math.min(VW() - 24, 360), tints = ['#ffe0ec', '#e8f6ff', '#fff6c2', '#e6ffe0'], deco = ['ずっと ねこ', 'てんぷる♡', 'もふ', '2026'];
    K.fixed('mvx-g-sheet', tints.map((t, i) => `<div style="background:${['#ff9fbb', '#8fd0ff', '#ffd94a', '#8fe8c8'][i]}">${mini('peace', t)}<b>${deco[i]}</b><i>${pick(['♡', '★', '✦'])}</i></div>`).join(''), `left:${r0((VW() - pw) / 2)}px;width:${r0(pw)}px;top:${r0(Math.max(8, G.py + G.sh / 2 - pw * 0.42))}px;${span(ms * 0.36, ms)}`);
    K.word('はい、チーズ', 12, G.sh * 0.6, ms * 0.02, '#ff9fbb', 24, -6);
    K.stars(24, ms * 0.5, [5, 95, 5, 95], ['♡', '✦', '★']);
  });

  // ---------------- 26. 雨のバス停 ----------------
  def('bus', 'umbrella', 4800, (K, G, ms) => {
    K.back('#cfd8e3', 0.65);
    full(K, 'mvx-g-street', scene(`<rect width="360" height="280" fill="#b9c4d4"/>${R(-10, 60, 120, 170, '#9aa6bf', 2, 3)}${R(250, 30, 120, 200, '#a8b2c8', 2, 3)}${R(-10, 226, 380, 20, '#d0d0d0', 0, 3)}${R(-10, 246, 380, 40, '#6a7080', 0, 3)}${P('M30 246 V120', 'none', 5)}${C(30, 110, 18, '#fff', 3.5)}${T(30, 115, 'バス', 11)}${R(10, 140, 40, 40, '#fff', 3, 3)}${T(30, 158, 'てんぷる', 8)}${T(30, 172, '前', 10)}`));
    K.rain(40, '<span class="mvx-g-rainl"></span>', { parent: document.body, cls: 'mvx-fixed', delayMax: ms * 0.85, dur: [500, 800], size: [3, 4] });
    const bw = G.sw * 1.15;
    let wins = ''; for (let i = 0; i < 3; i++) wins += `<div style="left:${18 + i * 20}%">${mini(pick(['sit', 'loaf', 'blink', 'sleepsit', 'read']), pick(['', '#ffe0ec', '#fff6c2']))}</div>`;
    K.add('mvx-g-busb', `${sv('0 0 400 200', `${P('M10 30 Q10 10 30 10 H370 Q392 10 392 40 V170 H10 Z', '#8fe8c8', 4)}${R(20, 30, 300, 70, '#e8f6ff', 6, 3)}${R(330, 26, 52, 120, '#e8f6ff', 6, 3)}<g class="mvx-g-busdoor">${R(330, 26, 52, 120, '#cfe6f0', 6, 3)}${P('M356 26 V146', 'none', 3)}</g>${R(24, 14, 120, 12, '#2b2b2b', 3, 2)}${T(84, 24, 'ひなた 行', 10, '#ffd94a')}${R(10, 140, 382, 12, '#ffd94a', 2, 3)}${C(80, 176, 22, '#5a5a5a', 4)}${C(310, 176, 22, '#5a5a5a', 4)}`)}${wins}`, `width:${r0(bw)}px;left:${r0((G.sw - bw) / 2)}px;top:${r0(G.sh - bw * 0.5)}px`);
    K.word('ブロロ…', 12, G.bb + 10, ms * 0.04, '#fff', 24, -6);
    K.word('プシュー', G.sw - 120, G.bb + 30, ms * 0.26, '#fff', 26, 8);
    K.word('……見送りました', G.sw / 2 - 100, G.bb + 60, ms * 0.82, '#8fd0ff', 22, -4);
    K.puffs(G.sw * 0.1, G.sh - 20, 5, ms * 0.76, 40);
  });

  // ---------------- 27. 商店街の福引き ----------------
  def('garapon', 'shopping', 4600, (K, G, ms) => {
    K.back('#ffe7c2', 0.7);
    let kh = ''; for (let i = 0; i < 12; i++) kh += `<rect x="${i * 30}" y="160" width="15" height="120" fill="#ff6b6b"/>`;
    full(K, 'mvx-g-fuku', scene(`<rect width="360" height="280" fill="#fff6e4"/><rect y="160" width="360" height="120" fill="#fff"/>${kh}${P('M0 160 H360', 'none', 3.5)}${R(70, 20, 220, 50, '#ff6b6b', 6, 3.5)}${T(180, 56, '歳末 大福引き', 26, '#fff', ` stroke="${INK}" stroke-width="1.5"`)}`));
    const gw = Math.min(G.sw * 0.46, 190), gl = G.sw - gw - 4;
    K.add('mvx-g-gara', `${sv('0 0 160 150', `${P('M30 146 L56 70 M130 146 L104 70', 'none', 7)}${R(16, 136, 128, 12, '#a0522d', 3, 3)}`)}<div class="mvx-g-drum">${sv('0 0 120 120', `${P('M60 4 L108 32 V88 L60 116 L12 88 V32 Z', '#c97a4a', 4)}${P('M60 4 V116 M12 32 L108 88 M108 32 L12 88', 'none', 2.5, ' stroke="#8a4a2a"')}${C(60, 60, 10, '#ff6b6b', 3)}${P('M60 60 L100 98 L112 98', 'none', 5)}`)}</div>`, `left:${r0(gl)}px;width:${r0(gw)}px;bottom:4px`);
    K.add('mvx-g-ball', '', `left:${r0(gl + gw * 0.5)}px;bottom:${r0(gw * 0.2)}px;--bx:${r0(-gw * 0.35)}px`);
    K.fixed('mvx-g-bell', sv('0 0 100 120', `${P('M50 6 V20', 'none', 8)}${P('M50 6 V20', 'none', 4, ' stroke="#a0522d"')}${P('M24 84 Q24 22 50 22 Q76 22 76 84 L88 96 H12 Z', '#ffd94a', 4)}${C(50, 102, 8, '#ffa95e', 3)}`), `left:${r0(G.px + 6)}px;top:${r0(G.py + G.bb + 4)}px;animation-delay:${S(ms * 0.56)}`);
    K.fixed('mvx-g-tag mvx-g-pop mvx-g-win', '特賞 なでなで券 一年分', `left:${r0(G.px + G.sw / 2)}px;top:${below(G, 16)}px;${span(ms * 0.62, ms * 0.97)}`);
    K.word('ガラガラ', G.sw - 130, G.bb + 10, ms * 0.12, '#ffa95e', 26, 8);
    fword(K, 'カランカラン!!', G.px + G.sw / 2 - 90, G.py + G.bb + 50, ms * 0.56, '#ffd94a', 32, -6);
    K.burst(gl + gw * 0.3, G.sh - gw * 0.2, ms * 0.54, 16, 110);
    confetti(K, 30, ms * 0.56, ms * 0.3);
  });

  // ---------------- 28. コインランドリー ----------------
  const SOCK = (c) => sv('0 0 30 40', P('M8 2 H22 V24 L28 30 Q30 38 22 38 H10 Q2 38 4 30 L8 24 Z', c, 3));
  def('laundry', 'sentaku', 4600, (K, G, ms) => {
    K.back('#e3f3f6', 0.6);
    full(K, 'mvx-g-coinl', scene(`<rect width="360" height="280" fill="#e8f6ff"/>${[0, 1, 2, 3].map((i) => R(10 + i * 88, 120, 76, 110, '#fff', 6, 3) + C(48 + i * 88, 182, 26, '#cfe6f0', 3) + R(18 + i * 88, 128, 30, 10, '#8fe8c8', 2, 2)).join('')}${R(-10, 230, 380, 60, '#c9d6e3', 0, 3)}`));
    const ww = Math.min(VW() * 0.82, G.sh * 0.95, 330), wl = (VW() - ww) / 2, wt = G.py + G.sh * 0.56 - ww * 0.5;
    const socks = ['#ff9fbb', '#8fd0ff', '#ffd94a', '#c9a7ff'].map((c, i) => `<i style="transform:rotate(${i * 90}deg) translateY(-34%)">${SOCK(c)}</i>`).join('');
    K.fixed('mvx-g-washer', `<div class="mvx-g-wbody"><u></u><s></s></div><div class="mvx-g-port"><div class="mvx-g-drum2">${catNow()}${socks}</div></div>`, `left:${r0(wl)}px;top:${r0(wt)}px;width:${r0(ww)}px;height:${r0(ww * 1.06)}px`);
    for (let i = 0; i < 18; i++) K.fixed('mvx-g-bub', '', `left:${r0(wl + rnd(0.1, 0.9) * ww)}px;top:${r0(wt + ww * 0.6)}px;width:${r0(rnd(12, 30))}px;--by:${r0(-rnd(120, 340))}px;animation-delay:${S(ms * 0.2 + rnd(0, ms * 0.6))}`);
    fword(K, 'ゴウン ゴウン', wl, wt - 44, ms * 0.2, '#8fd0ff', 28, -6);
    fword(K, 'ぐるぐる', wl + ww - 140, wt + ww * 0.95, ms * 0.45, '#ff9fbb', 28, 8);
    K.word('ふわっ', G.sw / 2 - 40, G.bb + 20, ms * 0.86, '#fff', 30, -6);
    K.stars(16, ms * 0.1, [10, 90, 40, 95]);
  });

  // ---------------- 29. 街頭インタビュー ----------------
  const MIC = (c, t) => sv('0 0 150 40', `${R(2, 14, 96, 12, '#5a5a5a', 5, 3)}${R(64, 4, 30, 32, c, 3, 3)}${T(79, 26, t, 14, '#fff', ` stroke="${INK}" stroke-width="1"`)}${E(116, 20, 24, 17, '#c9ced9', 3.5)}${P('M100 12 L132 28 M100 28 L132 12 M116 4 V36', 'none', 1.5, ' stroke="#7a7a7a"')}`);
  def('streetvoice', 'tere', 4400, (K, G, ms) => {
    K.back('#f5efe4', 0.6);
    full(K, 'mvx-g-shops', scene(`<rect width="360" height="280" fill="#e8f0ff"/>${[['#ffa95e', 'パン'], ['#8fe8c8', '八百屋'], ['#ff9fbb', '花'], ['#8fd0ff', 'くすり']].map(([c, t], i) => R(i * 92 - 6, 40, 88, 200, '#fff6e4', 2, 3) + R(i * 92 - 6, 40, 88, 30, c, 2, 3) + T(i * 92 + 38, 62, t, 16) + P(`M${i * 92 - 6} 70 l11 14 l11 -14 l11 14 l11 -14 l11 14 l11 -14 l11 14 l11 -14`, c, 3) + R(i * 92 + 8, 120, 60, 80, '#e8f6ff', 3, 3)).join('')}${R(-10, 240, 380, 50, '#d0c8b8', 0, 3)}`));
    const tx = G.px + G.cx, ty = G.py + G.y + G.h * 0.4, W = VW(), H = VH();
    const tags = [['#ff6b6b', 'N'], ['#8fd0ff', 'T'], ['#ffd94a', 'F'], ['#8fe8c8', 'K'], ['#c9a7ff', 'B'], ['#ffa95e', 'J'], ['#ff9fbb', 'C'], ['#8fd0ff', 'E'], ['#ffd94a', 'Y']];
    tags.forEach(([c, t], i) => {
      const a = Math.PI + (i / (tags.length - 1)) * Math.PI - 0.5 + (i % 2 ? 0.18 : -0.18), ang = (a * 180) / Math.PI;
      const sx = tx + Math.cos(a) * 46, sy = ty + Math.sin(a) * 46;
      K.fixed('mvx-g-mic', MIC(c, t), `left:${r0(sx)}px;top:${r0(sy)}px;rotate:${(ang + 180).toFixed(1)}deg;animation-delay:${S(ms * 0.06 + i * 110)}`);
    });
    for (let i = 0; i < 5; i++) K.fixed('mvx-g-fl', '', `left:${r0(rnd(0.05, 0.9) * W)}px;top:${r0(rnd(0.05, 0.4) * H)}px;animation-delay:${S(ms * 0.2 + i * 300)}`);
    K.fixed('mvx-g-lower mvx-g-voice', '<b>街の声</b><span>てんぷるさん（年齢ひみつ）<br>「……ねむいです」</span>', `top:${below(G, 12)}px;${span(ms * 0.45, ms * 0.97)}`);
    K.word('ひとこと!', 12, G.bb + 10, ms * 0.1, '#ff6b6b', 26, -8);
    K.word('あの〜', G.sw - 100, G.bb + 40, ms * 0.24, '#8fd0ff', 24, 8);
  });

  // ---------------- 30. テストパターン ----------------
  def('testcard', 'loaf', 4400, (K, G, ms) => {
    K.back('#111', 0.9);
    const bars = ['#e6e6e6', '#ffd94a', '#8fe8f0', '#8fe8a8', '#ff9fdd', '#ff6b6b', '#6b8fff'];
    const low = ['#6b8fff', '#111', '#ff9fdd', '#111', '#8fe8f0', '#111', '#e6e6e6'];
    full(K, 'mvx-g-bars7', scene(`${bars.map((c, i) => `<rect x="${(i * 360) / 7}" width="${360 / 7 + 1}" height="190" fill="${c}"/>`).join('')}${low.map((c, i) => `<rect x="${(i * 360) / 7}" y="190" width="${360 / 7 + 1}" height="22" fill="${c}"/>`).join('')}<rect y="212" width="90" height="70" fill="#1d2a6b"/><rect x="90" y="212" width="90" height="70" fill="#fff"/><rect x="180" y="212" width="180" height="70" fill="#222"/>`));
    K.add('mvx-g-vase', sv('0 0 60 110', `${P('M30 60 Q20 30 30 10 M30 60 Q44 34 48 16', 'none', 3, ' stroke="#4caf6a"')}${C(30, 12, 9, '#ff9fbb')}${C(48, 16, 8, '#ffd94a')}${P('M16 62 H44 Q50 84 40 106 H20 Q10 84 16 62 Z', '#8fd0ff', 3.5)}`), `left:${r0(G.x + G.w * 0.92)}px;top:${r0(G.y + G.h - 100)}px`);
    K.fixed('mvx-g-wait mvx-g-pop', 'しばらくお待ちください', `left:${r0(G.px + G.sw / 2)}px;top:${below(G, 16)}px;${span(ms * 0.12, ms * 0.94)}`);
    K.fixed('mvx-g-noise', '', '');
    K.fixed('mvx-g-scan', '', around(G, 0));
    K.add('mvx-g-clk', '12:00', `left:${r0(G.sw - 70)}px;top:${r0(G.bb + 6)}px`);
    K.word('ピー', 14, G.bb + 10, ms * 0.14, '#fff', 30, -6);
  });
})();
