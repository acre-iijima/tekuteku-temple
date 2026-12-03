// 派手な動き 第6弾（moves-e）。window.MoreMoves に足していく
// 日本の行事・名所・お祭り・昭和レトロ（画面ぜんたい）30種。名前は e- ではじめる
// おまけの絵のクラスは mvx-e- 、キーフレームは kfe- ではじめる（ほかとぶつからないように）。CSS は moves-e.css
window.MoreMoves = window.MoreMoves || [];
(function () {
  'use strict';
  const MM = window.MoreMoves;
  const INK = '#2b2b2b';
  const POP = ['#ff9fbb', '#ffd94a', '#8fe8c8', '#8fd0ff', '#ffa95e', '#c9a7ff', '#ff6b6b', '#ffffff'];
  const TINTS = ['#ffd6e4', '#d8f3ff', '#fff1b8', '#e2d6ff', '#d6f5e6'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const S = (v) => (v / 1000).toFixed(2) + 's';
  const r0 = (v) => Math.round(v);
  const byId = (id) => document.getElementById(id);
  const poseSvg = (n) => ((window.Poses && (window.Poses[n] || window.Poses.sit)) || { svg: '' }).svg;
  const catNow = (cls = '') => `<svg class="cat mvx-cat ${cls}" viewBox="0 0 240 200">${byId('catPose') ? byId('catPose').innerHTML : poseSvg('sit')}</svg>`;
  const mini = (pose = 'sit', tint = '', cls = '') => `<svg class="cat mvx-cat ${cls}" viewBox="0 0 240 200"${tint ? ` style="--tint:${tint}"` : ''}>${poseSvg(pose)}</svg>`;
  function catVars(o, ms) {
    const el = byId('catBtn'); if (!el) return;
    Object.keys(o).forEach((k) => el.style.setProperty(k, o[k]));
    setTimeout(() => Object.keys(o).forEach((k) => el.style.removeProperty(k)), ms + 40);
  }
  const span = (a, b) => `animation-delay:${S(a)};animation-duration:${S(Math.max(60, b - a))}`;
  const sv = (vb, inner, par = '') => `<svg viewBox="${vb}"${par ? ` preserveAspectRatio="${par}"` : ''}>${inner}</svg>`;
  const P = (d, fill = 'none', sw = 3.5, ex = '') => `<path d="${d}" fill="${fill}"${/(^|\s)stroke="/.test(ex) ? '' : ` stroke="${INK}"`} stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${ex}/>`;
  const C = (x, y, r, fill, sw = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
  const E = (x, y, rx, ry, fill, sw = 3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
  const R = (x, y, w, h, fill, rx = 3, sw = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
  const T = (x, y, t, size = 16, fill = INK, ex = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="900" fill="${fill}"${ex}>${t}</text>`;
  const rep = (n, f) => { let s = ''; for (let i = 0; i < n; i++) s += f(i); return s; };
  // ステージいっぱいの景色（ねこのうしろ）
  const full = (K, html, cls = '', style = '') => K.add('mvx-e-full ' + cls, html, style);
  const scene = (inner) => sv('0 0 360 280', inner, 'xMidYMax slice');
  const sky = (a, b) => `<defs><linearGradient id="kfe-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="360" height="280" fill="url(#kfe-g)"/>`;
  // 景色の座標（360×280）を、ステージの座標に直す
  const map = (G) => { const sc = Math.max(G.sw / 360, G.sh / 280); return { sc, x: (x) => G.sw / 2 + (x - 180) * sc, y: (y) => G.sh - (280 - y) * sc }; };
  const VW = () => window.innerWidth, VH = () => window.innerHeight;
  const def = (name, pose, ms, fn) => MM.push({ name, pose, ms, big: true, extras: (K) => fn(K, K.G, ms) });
  const at = (x, y, w, h) => `left:${r0(x)}px;top:${r0(y)}px;width:${r0(w)}px${h != null ? `;height:${r0(h)}px` : ''}`;
  const snow = (K, n, d0 = 0) => K.rain(n, '<i class="mvx-e-dot"></i>', { parent: document.body, cls: 'mvx-fixed mvx-e-flut', delay0: d0, delayMax: 2400, dur: [2400, 3400], size: [6, 12] });
  const confetti = (K, n, d0, cols = POP) => K.rain(n, () => `<i class="mvx-e-conf" style="background:${pick(cols)}"></i>`, { parent: document.body, cls: 'mvx-fixed mvx-e-flut', delay0: d0, delayMax: 1400, dur: [1500, 2300], size: [8, 14] });
  const flashes = (K, n, a, b) => { for (let i = 0; i < n; i++) K.fixed('mvx-e-camf', '', `left:${r0(rnd(0.03, 0.97) * VW())}px;top:${r0(rnd(0.4, 0.97) * VH())}px;animation-delay:${S(rnd(a, b))}`); };
  // ねこを小さくして、景色の中の (x, y) に足をつける
  const perch = (G, ms, x, y, s) => catVars({ '--e-ty': (y - (G.y + G.h * 0.85) + G.h * 0.06 * s) + 'px', '--e-tx': (x - G.cx) + 'px', '--e-s': s }, ms);
  const KOHAKU = rep(18, (i) => `<rect x="${i * 20}" y="0" width="20" height="170" fill="${i % 2 ? '#fff' : '#ff6b6b'}"/>`) + P('M0 170 H360', 'none', 3);

  // ---------------- 1. 銅像の除幕式 ----------------
  def('e-statue', 'doya', 4600, (K, G, ms) => {
    K.back('#e9e2cf', 0.75);
    full(K, scene(`${KOHAKU}<rect y="170" width="360" height="110" fill="#d8c9a6"/>${P('M0 230 H360', 'none', 3)}${P('M0 0 Q90 40 180 6 Q270 40 360 0', '#ffd94a', 3)}`));
    const pw = G.w * 0.62, ph = Math.max(36, G.h * 0.22), top = G.sh - ph;
    const lift = Math.max(0, G.y + G.h * 0.9 - top);
    catVars({ '--e-lift': -lift + 'px' }, ms);
    K.add('mvx-e-pedestal', '<b>てんぷる像</b>', at(G.cx - pw / 2, top, pw, ph + 8));
    K.add('mvx-e-cloth', sv('0 0 200 180', `${P('M100 4 Q30 10 16 120 Q8 160 2 176 H198 Q192 160 184 120 Q170 10 100 4 Z', '#b04a8c', 4)}${P('M70 30 Q50 100 46 172 M100 20 Q98 100 102 174 M134 34 Q150 100 156 172', 'none', 2.5)}${C(100, 6, 7, '#ffd94a')}`, 'none'), at(G.x + G.w * 0.08, G.y - lift - 8, G.w * 0.84, G.h * 0.98));
    for (let i = 0; i < 5; i++) K.add('mvx-e-dove', sv('0 0 40 26', P('M2 14 Q12 2 20 12 Q28 2 38 14 Q28 10 20 20 Q12 10 2 14 Z', '#fff', 2.5)), `left:${r0(G.cx - 20)}px;top:${r0(G.y - lift + G.h * 0.2)}px;--dx:${r0(rnd(-1, 1) * G.sw * 0.5)}px;--dy:${r0(-G.sh * rnd(0.5, 0.9))}px;animation-delay:${S(ms * 0.32 + i * 90)}`);
    K.flash(ms * 0.3, '#fff6c2', 320, false);
    K.stars(14, ms * 0.6, [8, 92, 25, 75]);
    flashes(K, 10, ms * 0.32, ms * 0.8);
    confetti(K, 26, ms * 0.3);
    K.word('ドロドロドロ…', 12, G.bb + 14, ms * 0.04, '#c9a7ff', 22, -6);
    K.word('ジャーン!!', G.sw - 150, G.bb + 20, ms * 0.3, '#ffd94a', 32, 8);
    K.word('おお…', 14, G.sh * 0.55, ms * 0.5, '#fff', 24, -6);
  });

  // ---------------- 2. てんぷる新幹線 ----------------
  const TRAIN = sv('0 0 1400 80', `${P('M2 72 Q4 40 60 30 Q110 22 170 22 H1396 V72 Z', '#fffdf8', 4)}${P('M10 60 Q40 56 90 56 H1396', 'none', 7, ' stroke="#4a7be0"')}${P('M38 36 Q70 26 120 26 L124 40 Q80 42 44 44 Z', '#2f3d6e', 3)}${P('M128 22 L140 2 L152 22 M160 22 L172 2 L184 22', '#fffdf8', 3.5)}${P('M14 54 L-14 50 M14 60 L-14 64', 'none', 2.5)}${C(18, 52, 3, '#ff9fbb', 2)}${rep(46, (i) => R(200 + i * 26, 32, 16, 12, '#8fd0ff', 3, 2.5))}${P('M480 22 V72 M800 22 V72 M1120 22 V72', 'none', 3)}${T(640, 72, 'てんぷる', 13, '#4a7be0')}${P('M600 22 L620 8 L640 22', 'none', 3)}`);
  def('e-shinkansen', 'freeze', 4200, (K, G, ms) => {
    K.back('#cfe8ff', 0.7);
    full(K, scene(`${sky('#9fd4ff', '#e6f6ff')}${P('M-10 150 Q60 100 130 140 Q200 90 280 130 Q330 110 370 130 V290 H-10 Z', '#a8dba0', 3)}${C(300, 50, 18, '#fff6c2')}<rect y="186" width="360" height="94" fill="#cbe6a8"/>${R(-10, 150, 380, 14, '#d9dde6', 0, 3)}${rep(6, (i) => R(20 + i * 64, 164, 14, 30, '#c6cbd6', 0, 3))}${P('M0 230 Q90 220 180 232 T360 228', 'none', 3)}`));
    const m = map(G), th = Math.max(46, G.sh * 0.18), tw = th * 1400 / 80, top = m.y(152) - th;
    K.add('mvx-e-train', TRAIN, `${at(0, top, tw, th)};--from:${r0(G.sw + 30)}px;--to:${r0(-tw - 60)}px;${span(ms * 0.18, ms * 0.64)}`);
    for (let i = 0; i < 9; i++) K.add('mvx-speed', '', `top:${r0(G.bb + 10 + i * (G.sh - G.bb) / 10)}px;animation-delay:${S(ms * 0.22 + i * 50)}`);
    K.rain(10, () => '<span class="mvx-leafy"></span>', { delay0: ms * 0.3, delayMax: ms * 0.4, dur: [900, 1400], size: [12, 20], cls: 'mvx-blow' });
    K.word('カンカンカン', 12, G.bb + 10, 0, '#ff6b6b', 22, -6);
    K.word('ゴォォォッ', G.cx - 70, G.bb + 40, ms * 0.22, '#fff', 34, -4);
    K.word('…いまのは', 14, G.sh * 0.62, ms * 0.72, '#8fd0ff', 22, -6);
  });

  // ---------------- 3. 横綱の土俵入り ----------------
  def('e-dohyoiri', 'muscle', 4600, (K, G, ms) => {
    K.back('#f3e3c0', 0.75);
    full(K, scene(`<rect width="360" height="280" fill="#f2dfb6"/>${P('M-10 0 H370 V40 Q180 70 -10 40 Z', '#5b3a2a', 4)}${P('M-10 40 Q180 70 370 40 V66 Q180 96 -10 66 Z', '#7d4fa8', 3.5)}${rep(9, (i) => P(`M${i * 45} ${52 + Math.sin(i * 0.7) * 6} q22 18 44 0`, 'none', 2.5, ' stroke="#fff" opacity=".7"'))}${P('M24 60 V180', 'none', 3)}${P('M336 60 V180', 'none', 3)}${E(24, 186, 10, 16, '#3a8ad8')}${E(336, 186, 10, 16, '#ff4f4f')}${P('M-10 290 L30 214 H330 L370 290 Z', '#c99a62', 4)}${E(180, 222, 150, 14, '#e8d8a8', 3)}${E(180, 222, 132, 9, 'none', 5)}`));
    K.inBtn('mvx-e-apron', sv('0 0 100 90', `${P('M12 4 H88 L84 78 H16 Z', '#7d4fa8', 3.5)}${P('M20 10 H80 L77 72 H23 Z', 'none', 2.5, ' stroke="#ffd94a"')}${C(50, 38, 17, '#ffd94a')}${T(50, 46, 'て', 22)}${rep(12, (i) => P(`M${18 + i * 6} 78 v10`, 'none', 2.5, ' stroke="#ffd94a"'))}`));
    K.burst(G.cx + G.w * 0.3, G.y + G.h * 0.3, ms * 0.08, 18, 90, ['#fff', '#f4f4f4', '#fffdf8'], 7);
    [0.3, 0.62].forEach((f) => { K.puffs(G.cx, G.y + G.h * 0.96, 6, ms * f, 80); K.word('ドスン', f < 0.5 ? 12 : G.sw - 110, G.sh * 0.6, ms * f, '#ffa95e', 28, f < 0.5 ? -8 : 8); });
    K.word('よいしょー!', 12, G.bb + 12, ms * 0.2, '#fff', 28, -6);
    K.word('よいしょー!', G.sw - 160, G.bb + 34, ms * 0.52, '#fff', 28, 6);
    K.stars(10, ms * 0.3, [10, 90, 30, 70]);
  });

  // ---------------- 4. 紅白歌合戦 ----------------
  const DRESS = sv('0 0 360 260', `<g class="mvx-e-fan">${P('M180 70 L10 10 Q-20 90 20 160 Z', '#ffd94a', 3.5)}${P('M180 70 L350 10 Q380 90 340 160 Z', '#ffd94a', 3.5)}${P('M180 70 L40 30 M180 70 L20 80 M180 70 L30 130 M180 70 L320 30 M180 70 L340 80 M180 70 L330 130', 'none', 2.5)}</g>${P('M150 0 H210 Q240 120 360 262 H0 Q120 120 150 0 Z', '#ff5c8a', 4)}${P('M150 0 Q120 130 60 262 M180 0 V262 M210 0 Q240 130 300 262', 'none', 2.5, ' stroke="#ffd94a"')}${rep(10, (i) => C(40 + i * 31, 236 - Math.abs(i - 4.5) * 8, 5, '#fff6c2', 2))}${rep(5, (i) => C(150 + i * 15, 20 + (i % 2) * 4, 4, '#fff6c2', 2))}`, 'none');
  def('e-kohaku', 'karaoke', 5000, (K, G, ms) => {
    K.back('#1b1030', 0.88);
    full(K, scene(`<rect width="180" height="280" fill="#e8445a"/><rect x="180" width="180" height="280" fill="#f7f3ff"/>${P('M180 0 V280', 'none', 3)}${rep(8, (i) => C(16 + i * 46, 18, 6, '#ffd94a'))}<rect y="236" width="360" height="44" fill="#2a2240"/>${P('M0 236 H360', 'none', 3)}${T(40, 70, '紅', 40, '#fff', ` stroke="${INK}" stroke-width="2"`)}${T(320, 70, '白', 40, '#e8445a', ` stroke="${INK}" stroke-width="2"`)}`));
    K.add('mvx-e-spot', '', `left:${r0(G.sw * 0.2)}px`);
    K.add('mvx-e-spot mvx-e-spotr', '', `left:${r0(G.sw * 0.8)}px`);
    const lift = G.h * 0.32, dh = G.sh - (G.y + G.h * 0.72 - lift);
    catVars({ '--e-lift': -lift + 'px' }, ms);
    K.add('mvx-e-dress', DRESS, at(-G.sw * 0.05, G.sh - dh, G.sw * 1.1, dh));
    for (let i = 0; i < 6; i++) K.add('mvx-e-note', pick(['♪', '♫']), `left:${r0(rnd(0.1, 0.9) * G.sw)}px;top:${r0(rnd(0.35, 0.7) * G.sh)}px;animation-delay:${S(ms * 0.3 + i * 300)}`);
    K.flash(ms * 0.32, '#fff', 300, false);
    confetti(K, 30, ms * 0.34, ['#ff6b6b', '#fff', '#ffd94a', '#ff9fbb']);
    K.word('紅組〜!', 12, G.bb + 12, ms * 0.08, '#ff6b6b', 28, -8);
    K.word('こぶし〜♪', G.sw - 150, G.bb + 30, ms * 0.5, '#ffd94a', 28, 8);
  });

  // ---------------- 5. 初詣（てんぷる神社） ----------------
  const COIN = sv('0 0 30 30', `${C(15, 15, 12, '#ffd94a', 3)}${R(11, 11, 8, 8, '#fff6c2', 1, 2)}`);
  def('e-hatsumode', 'omikuji', 4600, (K, G, ms) => {
    K.back('#ffe9d6', 0.75);
    full(K, scene(`${sky('#fff3d6', '#ffe0c0')}${P('M40 110 Q180 50 320 110 L300 120 H60 Z', '#4f8f7c', 4)}${R(70, 120, 220, 110, '#c98a4a', 0, 4)}${rep(7, (i) => P(`M${90 + i * 30} 130 V226`, 'none', 2.5))}${P('M70 136 Q180 160 290 136', 'none', 8, ' stroke="#e6c98a"')}${P('M70 136 Q180 160 290 136', 'none', 2)}${rep(4, (i) => P(`M${110 + i * 46} 150 l6 10 -6 6 6 10`, '#fff', 2))}${C(180, 112, 12, '#fffdf8')}${P('M172 106 l4 -8 4 6 M184 104 l4 -6 4 8', 'none', 2)}<rect y="226" width="360" height="54" fill="#e8dcc6"/>${P('M0 226 H360', 'none', 3)}${R(16, 20, 22, 270, '#e2403a', 2, 4)}${R(322, 20, 22, 270, '#e2403a', 2, 4)}${P('M-10 4 Q180 22 370 4 V20 Q180 36 -10 20 Z', '#2b2b2b', 3)}${R(-4, 40, 368, 14, '#e2403a', 2, 3.5)}`));
    const m = map(G);
    K.add('mvx-e-suzu', sv('0 0 60 220', `${P('M30 0 V160', 'none', 10, ' stroke="#ff6b6b"')}${P('M24 0 V160 M36 0 V160', 'none', 2.5)}${P('M30 0 V160', 'none', 4, ' stroke="#fff" stroke-dasharray="10 10"')}${C(30, 186, 24, '#ffd94a', 4)}${P('M10 190 H50 M30 196 V210', 'none', 3)}`), at(G.cx + G.w * 0.36, m.y(56), 34, G.sh * 0.5));
    K.add('mvx-e-box', sv('0 0 120 60', `${R(4, 8, 112, 48, '#a66a3a', 4, 3.5)}${rep(9, (i) => P(`M${14 + i * 11} 10 V24`, 'none', 2.5))}${T(60, 47, '奉納', 15, '#fff6c2')}`), at(G.sw - 96, G.sh - 52, 90, 45));
    K.rain(22, COIN, { delay0: ms * 0.1, delayMax: ms * 0.55, dur: [1000, 1500], size: [16, 24] });
    for (let i = 0; i < 4; i++) K.add('mvx-e-sanpai', mini('bow', pick(TINTS)), `${at(i < 2 ? -10 + i * 44 : G.sw - 90 + (i - 2) * 44, G.sh - 50, 64)};animation-delay:${S(i * 200)}`);
    K.word('ガランガラン', 12, G.bb + 12, ms * 0.1, '#ffd94a', 24, -6);
    K.word('パンパン', G.sw - 120, G.bb + 40, ms * 0.42, '#fff', 28, 8);
    K.word('大吉…', 14, G.sh * 0.52, ms * 0.66, '#ff6b6b', 30, -8);
    K.stars(10, ms * 0.7, [10, 90, 20, 70]);
  });

  // ---------------- 6. 七五三 ----------------
  def('e-shichigosan', 'ribbon', 4400, (K, G, ms) => {
    K.back('#ffe3ee', 0.7);
    full(K, scene(`<rect width="360" height="280" fill="#fbe6ee"/>${rep(6, (i) => P(`M${i * 60} ${i % 2 ? 20 : 10} L${i * 60 + 60} ${i % 2 ? 10 : 20} V230 L${i * 60} 230 Z`, i % 2 ? '#f5c843' : '#ffd94a', 3))}${P('M30 90 Q60 60 100 80 Q130 60 160 84 M220 70 Q260 40 300 66 Q330 50 350 70', 'none', 3, ' stroke="#fff"')}${P('M240 210 Q250 150 280 140 Q300 150 292 210', '#4fb38a', 3)}<rect y="228" width="360" height="52" fill="#e2403a"/>${P('M0 228 H360', 'none', 3)}`));
    [['7', '#ff9fbb'], ['5', '#8fd0ff'], ['3', '#8fe8c8']].forEach(([n, c], i) => K.add('mvx-e-num', `<b style="background:${c}">${n}</b>`, `left:${r0(10 + i * 40)}px;top:${r0(G.bb + 12 + (i % 2) * 18)}px;animation-delay:${S(ms * (0.12 + i * 0.1))}`));
    const sh = G.sh * 1.4;
    K.add('mvx-e-ame', sv('0 0 30 400', `${R(9, 0, 12, 300, '#fff', 6, 3)}${rep(15, (i) => P(`M9 ${10 + i * 20} l12 -8`, 'none', 4, ' stroke="#ff4f6a"'))}${P('M2 290 H28 L26 398 H4 Z', '#fffdf8', 3)}${P('M8 320 q7 -8 14 0 M8 350 q7 8 14 0', 'none', 2.5, ' stroke="#4fb38a"')}${C(15, 374, 6, '#ff6b6b', 2)}`, 'none'), `${at(G.x + G.w * 0.66, G.y + G.h * 0.6 - sh * 0.75, 22, sh)};${span(ms * 0.2, ms)}`);
    K.add('mvx-e-camera', sv('0 0 80 120', `${P('M40 60 L14 118 M40 60 L66 118 M40 60 V118', 'none', 3.5)}${R(10, 20, 60, 40, '#5b3a2a', 4, 3.5)}${C(40, 40, 12, '#2f3d6e')}${P('M10 20 Q40 -6 70 20', '#3b3f52', 3)}${P('M60 10 L76 0', 'none', 3)}`), at(G.sw - 80, G.sh - 122, 76, 114));
    K.flash(ms * 0.72, '#fff', 380, false);
    K.puffs(G.sw - 10, G.sh - 120, 5, ms * 0.72, 30);
    K.word('はい、チーズ', G.sw - 170, G.bb + 20, ms * 0.56, '#fff', 24, 6);
    K.word('パシャ', 14, G.sh * 0.6, ms * 0.72, '#ffd94a', 30, -8);
    K.word('ながい…', G.cx + 30, G.sh * 0.4, ms * 0.42, '#ff9fbb', 22, 8);
  });

  // ---------------- 7. 盆踊り ----------------
  def('e-bonodori', 'uchiwa', 4800, (K, G, ms) => {
    K.back('#1d1a44', 0.9);
    let lines = '';
    [[-10, 30], [60, 0], [300, 0], [370, 30]].forEach(([x, y]) => {
      const cx = (180 + x) / 2, cy = (70 + y) / 2 + 30;
      lines += P(`M180 70 Q${cx} ${cy} ${x} ${y}`, 'none', 2);
      for (let k = 1; k < 6; k++) { const t = k / 6, qx = (1 - t) * (1 - t) * 180 + 2 * (1 - t) * t * cx + t * t * x, qy = (1 - t) * (1 - t) * 70 + 2 * (1 - t) * t * cy + t * t * y; lines += E(qx.toFixed(0), (qy + 9).toFixed(0), 7, 9, k % 2 ? '#ff6b6b' : '#fff6c2', 2.5); }
    });
    full(K, scene(`<rect width="360" height="280" fill="#232055"/>${C(300, 40, 18, '#fff6c2')}<rect y="230" width="360" height="50" fill="#3a3166"/>${P('M0 230 H360', 'none', 3)}${lines}`));
    const m = map(G);
    perch(G, ms, G.cx, m.y(144), 0.5);
    const n = 8, D = 1800, cw = G.w * 0.34;
    for (let i = 0; i < n; i++) {
      const ph = -(i / n) * 2 * D;
      const o = K.add('mvx-e-orb', `<i>${mini(i % 2 ? 'wave' : 'banzai', pick(TINTS))}</i>`, `${at(G.cx - cw / 2, G.sh - cw * 0.9 - G.sh * 0.05, cw)};--rx:${r0(G.sw * 0.4)}px;--ry:${r0(G.sh * 0.07)}px;animation-delay:${S(ph)},${S(ph - D / 2)}`);
      o.firstChild.style.animationDelay = S(ph - D / 2);
    }
    K.add('mvx-e-full mvx-e-yagura', scene(`${P('M180 70 V150', 'none', 3)}${P('M128 280 L138 150 M232 280 L222 150 M150 280 L156 150 M210 280 L204 150 M134 220 L226 200 M134 200 L226 220', 'none', 4, ' stroke="#8a5a3a"')}${R(120, 150, 120, 26, '#fff', 0, 3.5)}${rep(6, (i) => `<rect x="${121 + i * 20}" y="152" width="10" height="22" fill="#ff6b6b"/>`)}${R(112, 142, 136, 10, '#a66a3a', 2, 3.5)}`));
    K.word('あ、よいよい', 12, G.bb + 14, ms * 0.24, '#ffd94a', 24, -6);
    K.word('ドドンがドン', G.sw - 160, G.bb + 44, ms * 0.56, '#fff', 24, 6);
  });

  // ---------------- 8. ラジオ体操 ----------------
  def('e-radiotaiso', 'banzai', 4400, (K, G, ms) => {
    K.back('#dff3ff', 0.7);
    full(K, scene(`${sky('#bfe6ff', '#effaff')}${C(54, 54, 22, '#ffd94a')}${rep(18, (i) => P(`M${i * 20 + 4} 150 V120`, 'none', 2.5))}${P('M0 128 H360', 'none', 2.5)}${E(310, 110, 40, 34, '#7cc77a')}<rect y="150" width="360" height="130" fill="#f0dcb0"/>${P('M0 150 H360', 'none', 3)}${R(130, 232, 100, 50, '#d9dde6', 2, 3.5)}`));
    const m = map(G), lift = Math.max(0, G.y + G.h * 0.92 - m.y(234));
    catVars({ '--e-lift': -lift + 'px' }, ms);
    const cw = G.w * 0.3;
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
      const w = cw * (1 - r * 0.25), x = (i + 0.5) / 6 * G.sw - w / 2, y = G.sh * (0.42 + r * 0.2);
      K.add('mvx-e-taiso', `<i>${mini('banzai', pick(TINTS))}${mini('sit', '#fff', 'mvx-e-alt')}</i>`, `${at(x, y, w)};z-index:${2 - r}`);
    }
    K.add('mvx-e-radio', sv('0 0 90 70', `${P('M20 14 L8 -24', 'none', 3)}${R(4, 14, 82, 52, '#ff9f6e', 8, 3.5)}${C(28, 40, 16, '#fff6c2')}${rep(4, (i) => P(`M18 ${32 + i * 5} h20`, 'none', 2))}${R(52, 26, 26, 12, '#fff', 2, 2.5)}${C(58, 52, 4, '#fff')}${C(72, 52, 4, '#fff')}`), at(6, G.sh - 70, 80, 62));
    for (let i = 0; i < 6; i++) K.add('mvx-e-note', '♪', `left:${r0(30 + i * 12)}px;top:${r0(G.sh - 110)}px;animation-delay:${S(i * 600)}`);
    ['いち', 'に', 'さん', 'し'].forEach((t, i) => K.word(t, i % 2 ? G.sw - 90 : 14, G.bb + 12 + (i % 2) * 24, ms * (0.1 + i * 0.15), '#fff', 28, i % 2 ? 8 : -8));
    K.add('mvx-e-card', '<b>ラジオたいそう</b><i></i><i></i><i></i><i></i><i class="mvx-e-stamp"></i>', `left:${r0(G.sw / 2 - 90)}px;top:${r0(G.bb + 10)}px;${span(ms * 0.72, ms)}`);
  });

  // ---------------- 9. 商店街の福引 ----------------
  const GARA = sv('0 0 140 140', `${P('M30 130 L50 80 M110 130 L90 80', 'none', 5, ' stroke="#8a5a3a"')}${R(10, 124, 120, 12, '#a66a3a', 2, 3.5)}<g class="mvx-e-garaspin">${P('M70 18 L104 32 L118 66 L104 100 L70 114 L36 100 L22 66 L36 32 Z', '#ff6b6b', 4)}${P('M70 18 V114 M22 66 H118 M36 32 L104 100 M104 32 L36 100', 'none', 2.5)}${C(70, 66, 9, '#ffd94a')}</g>${P('M70 66 L128 52 V30', 'none', 4)}`);
  def('e-fukubiki', 'kira', 4400, (K, G, ms) => {
    K.back('#fff0c8', 0.75);
    full(K, scene(`<rect width="360" height="280" fill="#fbecd0"/>${P('M-10 60 Q180 -20 370 60', '#cfe8f0', 4)}${rep(7, (i) => P(`M${i * 60 - 10} 60 Q${i * 60} 20 ${i * 60 + 4} ${i < 4 ? 14 : 18}`, 'none', 2))}${[['やおや', '#4fb38a'], ['さかな', '#4a7be0'], ['くすり', '#ff6b6b']].map(([t, c], i) => `${R(i * 120 + 4, 76, 112, 150, '#f6e2be', 0, 3)}${R(i * 120 + 10, 84, 100, 24, c, 3, 3)}${T(i * 120 + 60, 102, t, 16, '#fff')}${P(`M${i * 120 + 14} 120 h92 v26 h-92 z`, '#fff', 2.5)}`).join('')}${rep(13, (i) => P(`M${i * 30} 64 l15 18 l15 -18`, ['#ff6b6b', '#fff', '#4a7be0', '#ffd94a'][i % 4], 2))}<rect y="226" width="360" height="54" fill="#d8c9a6"/>${P('M0 226 H360', 'none', 3)}`));
    const gw = Math.min(G.w * 0.8, G.sw * 0.42);
    K.add('mvx-e-table', '', at(G.sw - gw - 14, G.sh - 40, gw + 20, 42));
    K.add('mvx-e-gara', GARA, at(G.sw - gw - 4, G.sh - 40 - gw, gw, gw));
    K.add('mvx-e-ball', '', `left:${r0(G.sw - gw / 2 - 12)}px;top:${r0(G.sh - 40 - gw * 0.45)}px;--bx:${r0(-gw * 0.35)}px;--by:${r0(gw * 0.42)}px;${span(ms * 0.5, ms)}`);
    K.add('mvx-e-bell', sv('0 0 60 70', `${P('M30 4 V18', 'none', 6, ' stroke="#8a5a3a"')}${P('M12 56 Q12 18 30 18 Q48 18 48 56 Z', '#ffd94a')}${P('M6 56 H54', 'none', 4)}${C(30, 62, 5, '#d79a62')}`), `left:${r0(G.sw - 70)}px;top:${r0(G.bb + 6)}px;${span(ms * 0.54, ms)}`);
    K.add('mvx-e-tokusho', '<b>特賞</b> かつおぶし一年分', `top:${r0(G.sh * 0.5)}px;${span(ms * 0.6, ms)}`);
    K.burst(G.sw - gw / 2 - 10, G.sh - gw * 0.4, ms * 0.56, 20, 110, ['#ffd94a', '#fff6c2', '#ff6b6b']);
    K.flash(ms * 0.56, '#fff6c2', 300, false);
    confetti(K, 24, ms * 0.56, ['#ffd94a', '#fff6c2', '#ff6b6b', '#fff']);
    K.word('ガラガラ…', 12, G.bb + 12, ms * 0.1, '#ff6b6b', 24, -6);
    K.word('コロン', G.sw - 110, G.sh * 0.56, ms * 0.5, '#ffd94a', 26, 8);
    K.word('カランカラン!', 12, G.bb + 44, ms * 0.6, '#ffd94a', 28, -6);
  });

  // ---------------- 10. てんぷるタワー ----------------
  const TOWER = sv('0 0 120 400', `${P('M60 0 V40', 'none', 4)}${P('M52 34 L56 20 L60 34 L64 20 L68 34', '#fffdf8', 3)}${P('M48 40 H72 L76 120 L86 120 L92 200 L104 300 L118 400 H86 L74 320 H46 L34 400 H2 L16 300 L28 200 L34 120 L44 120 Z', '#ff5a4a', 4)}${rep(10, (i) => P(`M${44 - i * 3} ${130 + i * 26} L${76 + i * 3} ${156 + i * 26} M${76 + i * 3} ${130 + i * 26} L${44 - i * 3} ${156 + i * 26}`, 'none', 2, ' stroke="#fff"'))}${R(30, 112, 60, 16, '#fff', 3, 3.5)}${R(20, 200, 80, 20, '#fff', 3, 3.5)}${rep(4, (i) => C(36 + i * 16, 210, 3, '#ffd94a', 1.5))}${P('M46 320 Q60 290 74 320', 'none', 3)}${C(60, 8, 5, '#ff4f4f', 2.5)}`, 'none');
  def('e-tower', 'stand', 4800, (K, G, ms) => {
    K.back('#2a2550', 0.9);
    full(K, scene(`${sky('#3a2f6b', '#ff9f8e')}${rep(9, (i) => { const h = 30 + (i * 37) % 50, x = i * 42 - 6; return R(x, 280 - h - 20, 38, h + 30, '#2d2a4a', 0, 3) + rep(3, (k) => `<rect x="${x + 6 + k * 10}" y="${280 - h - 10}" width="5" height="6" fill="#ffd94a"/>`); })}`));
    const th = G.sh - G.bb + 14, tw = th * 0.3;
    K.add('mvx-e-tower', TOWER, at(G.cx - tw / 2, G.sh - th, tw, th));
    const deck = G.sh - th + th * 112 / 400;
    perch(G, ms, G.cx, deck, 0.26);
    K.add('mvx-e-beam', '<i></i><i></i>', `left:${r0(G.cx)}px;top:${r0(G.sh - th + 6)}px`);
    K.stars(18, ms * 0.8, [4, 96, 18, 60]);
    K.word('にょきにょき', 12, G.sh * 0.55, ms * 0.12, '#ff9fbb', 24, -8);
    K.word('てっぺん…', G.sw - 140, G.bb + 20, ms * 0.56, '#ffd94a', 26, 8);
  });

  // ---------------- 11. 大仏てんぷる ----------------
  const DEER = sv('0 0 90 90', `${P('M20 50 Q20 34 44 34 H64 Q76 34 74 50 L72 86 M28 52 L26 86 M38 54 L38 86 M62 54 L62 86', '#c98a4a', 3.5)}<g class="mvx-e-deerh">${P('M64 38 L72 12 Q80 4 88 10 L84 22 L72 40 Z', '#c98a4a', 3.5)}${P('M74 10 L70 -6 M70 2 L62 -4 M80 8 L86 -6 M84 2 L92 -2', 'none', 3)}${C(80, 14, 2, INK, 1)}</g>${rep(4, (i) => `<circle cx="${32 + i * 9}" cy="${42 + (i % 2) * 4}" r="2.5" fill="#fff"/>`)}${P('M20 44 L12 40', 'none', 3)}`);
  def('e-daibutsu', 'bow', 5000, (K, G, ms) => {
    K.back('#efe2c4', 0.75);
    full(K, scene(`<rect width="360" height="280" fill="#3d2a24"/>${P('M-10 0 H370 V30 H-10 Z M-10 40 H370', '#6b4630', 4)}${R(4, 30, 30, 260, '#8a5a3a', 0, 4)}${R(326, 30, 30, 260, '#8a5a3a', 0, 4)}<rect y="236" width="360" height="44" fill="#a3876a"/>${P('M0 236 H360', 'none', 3)}`));
    const bw = G.sw * 1.05;
    K.add('mvx-e-buddha', `<i></i>${mini('sit', '#d9a25c')}`, at(G.cx - bw / 2, G.sh - bw * 0.83 - G.sh * 0.06, bw));
    K.add('mvx-e-koro', sv('0 0 60 50', `${P('M6 20 H54 Q52 44 30 44 Q8 44 6 20 Z', '#b48a4a', 3.5)}${P('M18 44 L14 50 M42 44 L46 50', 'none', 3)}`), at(G.cx - 26, G.sh - 46, 52, 44));
    K.puffs(G.cx, G.sh - 46, 8, ms * 0.2, 14);
    K.puffs(G.cx, G.sh - 60, 8, ms * 0.55, 14);
    [0, 1].forEach((i) => K.add('mvx-e-deer' + (i ? ' mvx-e-flip' : ''), DEER, at(i ? G.sw - 80 : 6, G.sh - 80, 76)));
    K.rain(8, sv('0 0 30 30', C(15, 15, 12, '#e8c27a')), { delay0: ms * 0.4, delayMax: ms * 0.3, size: [14, 22] });
    K.word('でかい…', 12, G.bb + 14, ms * 0.22, '#ffd94a', 26, -6);
    K.word('ぺこり', G.sw - 110, G.bb + 40, ms * 0.4, '#fff', 24, 8);
    K.word('ぺこり', 14, G.sh * 0.5, ms * 0.66, '#fff', 24, -8);
  });

  // ---------------- 12. 雷門の大ちょうちん ----------------
  def('e-kaminarimon', 'stare', 4400, (K, G, ms) => {
    K.back('#ffe1d6', 0.7);
    full(K, scene(`<rect width="360" height="280" fill="#ffe7cf"/>${P('M-20 30 L60 0 H300 L380 30 Z', '#3b3f52', 4)}${R(-10, 30, 380, 18, '#2b2b2b', 0, 2)}${R(0, 48, 50, 240, '#e2403a', 0, 4)}${R(310, 48, 50, 240, '#e2403a', 0, 4)}${rep(5, (i) => P(`M8 ${70 + i * 34} h34 M318 ${70 + i * 34} h34`, 'none', 2.5))}<rect y="240" width="360" height="40" fill="#cfc2b0"/>${P('M0 240 H360', 'none', 3)}`));
    const lw = G.sw * 0.5, lh = lw * 1.15;
    catVars({ '--e-s': 0.7 }, ms);
    K.add('mvx-e-chochin', `<i>${sv('0 0 160 184', `${R(36, 0, 88, 16, '#2b2b2b', 2, 2)}${P('M30 16 Q-4 92 30 168 H130 Q164 92 130 16 Z', '#e2403a', 4)}${rep(6, (i) => P(`M8 ${40 + i * 22} Q80 ${46 + i * 22} 152 ${40 + i * 22}`, 'none', 2, ' opacity=".4"'))}${T(80, 70, 'てん', 32)}${T(80, 118, 'ぷる', 32)}${R(36, 166, 88, 18, '#2b2b2b', 3, 2)}${P('M44 175 h72', 'none', 2, ' stroke="#ffd94a"')}`)}</i>`, at(G.cx - lw / 2, G.bb - lh * 0.22, lw, lh));
    K.add('mvx-e-rick', sv('0 0 200 90', `${P('M150 60 L196 30', 'none', 4)}${C(110, 62, 24, 'none', 4)}${P('M110 38 V86 M86 62 H134', 'none', 2)}${P('M70 54 H140 L130 30 H86 Z', '#2b2b2b', 3)}${P('M70 30 Q90 10 120 20', 'none', 4)}`), `${at(0, G.sh - 76, 150, 68)};--from:-170px;--to:${r0(G.sw + 30)}px;${span(ms * 0.68, ms)}`);
    K.fixed('mvx-e-bolt', sv('0 0 60 160', P('M36 0 L10 70 H30 L14 160 L52 56 H32 L48 0 Z', '#ffd94a', 3.5)), `left:${r0(G.px + G.sw * 0.15)}px;top:${r0(G.py + G.bb)}px;animation-delay:${S(ms * 0.5)}`);
    K.flash(ms * 0.5, '#fff6a8', 360);
    K.word('ゆらーん', 12, G.sh * 0.5, ms * 0.18, '#ffd94a', 24, -6);
    K.word('ゴロゴロ…', G.sw - 140, G.sh * 0.46, ms * 0.4, '#fff', 26, 8);
    K.word('ピシャーン!', 12, G.sh * 0.66, ms * 0.5, '#ffd94a', 30, -8);
  });

  // ---------------- 13. 七夕 ----------------
  def('e-tanabata', 'tanabata', 4600, (K, G, ms) => {
    K.back('#141b46', 0.9);
    full(K, scene(`<rect width="360" height="280" fill="#1b2256"/>${P('M-20 150 Q160 60 380 20 V90 Q180 120 -20 220 Z', '#6a74c9', 0, ' stroke="none" opacity=".55"')}${rep(60, (i) => `<circle cx="${(i * 67) % 360}" cy="${(i * 41) % 200}" r="${i % 3 ? 1.5 : 2.5}" fill="#fff6c2"/>`)}<rect y="240" width="360" height="40" fill="#151a3a"/>`));
    [0, 1].forEach((sd) => K.add('mvx-e-bamboo', sv('0 0 80 300', `${P('M40 300 V0', 'none', 9, ' stroke="#4fb38a"')}${P('M34 300 V0 M46 300 V0', 'none', 2)}${rep(6, (i) => P(`M40 ${30 + i * 44} q${i % 2 ? 30 : -30} -6 ${i % 2 ? 40 : -40} 10 q${i % 2 ? -20 : 20} 4 ${i % 2 ? -40 : 40} -10`, '#7cd18a', 2.5))}`, 'none'), at(sd ? G.sw - 60 : -20, G.bb - 20, 80, G.sh - G.bb + 20)));
    ['なでられたい', 'ひなたぼっこ', 'かつおぶし', 'ねむりたい', 'あなたに幸', 'ごはん'].forEach((w, i) => K.add('mvx-e-tanzaku', w, `left:${r0(i < 3 ? 4 + i * 22 : G.sw - 70 + (i - 3) * 22)}px;top:${r0(G.bb + 20 + (i % 3) * 30)}px;background:${POP[i]};animation-delay:${S(i * 120)}`));
    [0, 1].forEach((i) => K.add('mvx-e-hoshi', mini('sit', i ? '#ffc4d6' : '#bfe0ff'), `${at(i ? G.sw - 84 : 30, G.bb + 6, 54)};--tx:${r0((i ? -1 : 1) * (G.sw / 2 - 84))}px`));
    K.add('mvx-e-heart', '♥', `left:${r0(G.sw / 2 - 16)}px;top:${r0(G.bb)}px;${span(ms * 0.62, ms)}`);
    K.stars(16, ms * 0.8, [4, 96, 18, 60], ['✦', '✧', '⋆']);
    K.word('…ねがいごと', G.cx - 70, G.sh * 0.62, ms * 0.16, '#fff6c2', 22, -4);
    K.word('あえた', G.cx - 40, G.bb + 60, ms * 0.66, '#ff9fbb', 26, 6);
  });

  // ---------------- 14. 鯉のぼり ----------------
  const KOI = (c, fin) => sv('0 0 260 110', `${P('M30 20 Q130 4 210 24 L256 6 L236 55 L256 104 L210 86 Q130 106 30 90 Z', c, 4)}${P('M24 18 L40 -4 L52 14 M60 12 L74 -6 L82 12', c, 3.5)}${E(30, 55, 24, 36, '#fff', 3.5)}${C(46, 46, 12, '#fff')}${C(48, 46, 6, INK, 0)}${rep(8, (i) => P(`M${80 + (i % 4) * 30} ${i < 4 ? 40 : 66} q12 12 24 0`, 'none', 3, ` stroke="${fin}"`))}${P('M8 62 L-14 58 M8 70 L-14 74', 'none', 2.5)}`, 'none');
  def('e-koinobori', 'koinobori', 4600, (K, G, ms) => {
    K.back('#bfe6ff', 0.75);
    full(K, scene(`${sky('#8fd0ff', '#e6f6ff')}${P('M40 60 q20 -20 40 0 q20 -16 40 4 q-10 14 -80 0', '#fff', 3)}${P('M220 110 q20 -20 40 0 q20 -16 40 4 q-10 14 -80 0', '#fff', 3)}${P('M330 20 V290', 'none', 6, ' stroke="#d9c39a"')}${P('M326 20 V290 M334 20 V290', 'none', 2)}${C(330, 16, 9, '#ffd94a')}${rep(5, (i) => P(`M330 ${28 + i * 5} Q300 ${40 + i * 5} 260 ${30 + i * 6}`, 'none', 4, ` stroke="${['#4a7be0', '#ff6b6b', '#fff', '#ffd94a', '#4fb38a'][i]}"`))}${P('M-10 240 L60 214 H300 L370 240 V290 H-10 Z', '#6b7a99', 3.5)}${rep(8, (i) => P(`M${i * 50} 252 h40`, 'none', 2.5))}`));
    const W = VW();
    [['#3b3f52', '#8fd0ff', 0.06, 1], ['#ff6b6b', '#ffd94a', 0.34, 0.8], ['#4a7be0', '#fff', 0.58, 0.62]].forEach(([c, f, y, sz], i) => {
      const w = Math.min(320, W * 0.75) * sz;
      K.fixed('mvx-e-koi', `<i>${KOI(c, f)}</i>`, `left:0;top:${r0(G.py + G.bb + (G.sh - G.bb) * y)}px;width:${r0(w)}px;--from:${r0(W + 20)}px;--to:${r0(-w - 40)}px;${span(ms * (0.06 + i * 0.12), ms * (0.62 + i * 0.12))}`);
    });
    K.word('やねより たかい', 12, G.sh * 0.62, ms * 0.24, '#fff', 24, -6);
    K.word('およいでる…', G.sw - 140, G.sh * 0.44, ms * 0.6, '#ffd94a', 24, 6);
  });

  // ---------------- 15. ひな壇 ----------------
  def('e-hinadan', 'crown', 4800, (K, G, ms) => {
    K.back('#ffe6ef', 0.75);
    full(K, scene(`<rect width="360" height="280" fill="#fbeef2"/>${rep(10, (i) => C(20 + i * 36, 30 + (i % 3) * 14, 6, '#ffc4d6', 2))}`));
    const m = map(G), tiers = [96, 140, 184, 228];
    let st = '';
    tiers.forEach((y, i) => { st += `${R(40 - i * 30, y, 280 + i * 60, 50, '#e2403a', 0, 3.5)}${P(`M${40 - i * 30} ${y + 8} H${320 + i * 30}`, 'none', 2, ' stroke="#fff" opacity=".5"')}`; });
    st += `${R(58, 40, 16, 56, '#fff6c2', 4, 3)}${R(286, 40, 16, 56, '#fff6c2', 4, 3)}${P('M54 40 H78 M282 40 H306', 'none', 4)}`;
    K.add('mvx-e-full mvx-e-dan', scene(st));
    const row = (y, xs, pose) => xs.forEach((x, i) => K.add('mvx-e-hina', mini(pose, pick(TINTS)), `${at(m.x(x) - 22 * m.sc, m.y(y) - 36 * m.sc, 44 * m.sc)};animation-delay:${S(ms * 0.12 + i * 80)}`));
    row(140, [110, 180, 250], 'tallsit');
    row(184, [60, 120, 180, 240, 300], 'taiko');
    row(228, [40, 90, 270, 320], 'sit');
    K.add('mvx-e-hina', mini('ribbon', '#ffc4d6'), `${at(m.x(214) - 28 * m.sc, m.y(96) - 46 * m.sc, 56 * m.sc)};animation-delay:${S(ms * 0.1)}`);
    perch(G, ms, m.x(148), m.y(98), 0.28);
    K.rain(18, '<i class="mvx-e-petal"></i>', { cls: 'mvx-e-flut', delay0: ms * 0.2, delayMax: ms * 0.6, dur: [1600, 2400], size: [10, 16] });
    K.word('ひなまつり', 12, G.sh * 0.62, ms * 0.3, '#ff9fbb', 26, -6);
    K.word('…おだいりさま', G.sw - 170, G.sh * 0.5, ms * 0.58, '#fff', 22, 6);
  });

  // ---------------- 16. 節分 ----------------
  const ONI = sv('0 0 200 200', `${P('M50 40 L40 -10 L74 30 M150 40 L160 -10 L126 30', '#ffd94a', 4)}${P('M30 100 Q30 30 100 30 Q170 30 170 100 Q170 180 100 182 Q30 180 30 100 Z', '#ff5a4a', 4)}${P('M40 60 Q60 20 100 26 Q140 20 160 60 Q140 40 120 50 Q100 34 80 50 Q60 40 40 60 Z', '#3b3f52', 3.5)}${C(74, 92, 16, '#fff')}${C(126, 92, 16, '#fff')}${C(78, 94, 7, INK, 0)}${C(122, 94, 7, INK, 0)}${P('M56 72 L88 80 M144 72 L112 80', 'none', 5)}${P('M60 140 Q100 116 140 140 Q100 168 60 140 Z', '#7a2a2a', 3.5)}${P('M70 136 L76 122 L82 134 M118 134 L124 122 L130 136', '#fff', 2.5)}<g class="mvx-e-tear">${P('M50 110 q-6 14 0 18 q6 -4 0 -18', '#8fd0ff', 2)}${P('M150 110 q-6 14 0 18 q6 -4 0 -18', '#8fd0ff', 2)}</g>`);
  def('e-setsubun', 'mamemaki', 4400, (K, G, ms) => {
    K.back('#ffe7c4', 0.75);
    full(K, scene(`<rect width="360" height="280" fill="#f8ead0"/>${rep(4, (i) => `${R(i * 90, 20, 90, 200, '#fffdf8', 0, 3.5)}${rep(2, (k) => P(`M${i * 90 + 30 + k * 30} 20 V220`, 'none', 2))}${rep(4, (k) => P(`M${i * 90} ${60 + k * 40} H${i * 90 + 90}`, 'none', 2))}`)}<rect y="220" width="360" height="60" fill="#c99a62"/>${P('M0 220 H360 M0 246 H360', 'none', 3)}`));
    const ow = Math.min(G.sw * 0.55, 210);
    K.add('mvx-e-oni', ONI, at(G.sw - ow * 0.75, G.sh * 0.5 - ow * 0.4, ow));
    for (let i = 0; i < 22; i++) K.add('mvx-e-bean', '', `left:${r0(G.cx + G.w * 0.2)}px;top:${r0(G.y + G.h * 0.4)}px;--dx:${r0(G.sw * rnd(0.3, 0.55))}px;--dy:${r0(rnd(-0.15, 0.12) * G.sh)}px;animation-delay:${S(ms * 0.26 + i * ms * 0.016)}`);
    K.burst(G.sw - ow * 0.4, G.sh * 0.5, ms * 0.4, 12, 60, ['#e8c27a', '#fff6c2']);
    K.add('mvx-e-fuku', sv('0 0 80 80', `${P('M40 6 Q76 6 74 44 Q70 76 40 76 Q10 76 6 44 Q4 6 40 6 Z', '#fffdf8', 3.5)}${P('M22 38 q6 -6 12 0 M46 38 q6 -6 12 0', 'none', 3)}<circle cx="22" cy="50" r="6" fill="#ff9fbb"/><circle cx="58" cy="50" r="6" fill="#ff9fbb"/>${P('M34 56 q6 6 12 0', 'none', 3)}<circle cx="28" cy="18" r="3" fill="${INK}"/><circle cx="52" cy="18" r="3" fill="${INK}"/>`), `${at(12, G.bb + 6, 72)};${span(ms * 0.66, ms)}`);
    K.word('おにはそと!', 12, G.bb + 80, ms * 0.24, '#fff', 26, -6);
    K.word('ふくはうち!', G.sw - 150, G.bb + 20, ms * 0.66, '#ff9fbb', 26, 6);
    K.word('いたた…', G.sw - 100, G.sh * 0.78, ms * 0.48, '#8fd0ff', 20, 8);
  });

  // ---------------- 17. パン食い競争 ----------------
  const PAN = sv('0 0 40 34', `${P('M4 20 Q4 4 20 4 Q36 4 36 20 Q36 32 20 32 Q4 32 4 20 Z', '#d99a4a', 3)}${P('M10 12 Q16 8 22 10', 'none', 2.5, ' stroke="#fff6c2"')}<circle cx="20" cy="18" r="2.5" fill="#fff6c2"/>`);
  def('e-pankui', 'jump', 4400, (K, G, ms) => {
    K.back('#e7f7d9', 0.7);
    const fl = (y) => P(`M-10 ${y} Q180 ${y + 30} 370 ${y}`, 'none', 2) + rep(12, (i) => { const x = i * 30 + 10, yy = y + 30 * (1 - Math.pow((x - 180) / 190, 2)) * 0.9; return R(x - 8, yy, 16, 11, POP[i % 7], 1, 2); });
    full(K, scene(`${sky('#bfe6ff', '#eef9ff')}${fl(8)}${fl(48)}<rect y="170" width="360" height="110" fill="#e8c98e"/>${P('M0 170 H360', 'none', 3)}${P('M-20 280 L100 170 M60 280 L150 170 M140 280 L200 170 M220 280 L250 170 M300 280 L300 170', 'none', 3, ' stroke="#fff"')}`));
    const by = Math.max(G.bb + 4, G.y - 64);
    K.add('mvx-e-bar', '', at(G.sw * 0.06, by, G.sw * 0.88, G.sh - by));
    [-1, 0, 1].forEach((k) => { const x = G.cx + k * G.sw * 0.28, py = G.y - 24 + (k ? 10 : 0); K.add('mvx-e-pan' + (k ? '' : ' mvx-e-eat'), PAN, `${at(x - 18, by, 36, py - by + 30)}`); });
    K.inBtn('mvx-e-mouth', PAN, '');
    for (let i = 0; i < 3; i++) K.add('mvx-e-runner', mini('walk', pick(TINTS)), `${at(0, G.sh - 64 - i * 6, 72)};--from:-90px;--to:${r0(G.sw + 20)}px;${span(ms * (0.04 + i * 0.06), ms * (0.4 + i * 0.1))};z-index:${2 - (i > 1)}`);
    K.puffs(26, G.bb + 30, 4, 0, 16);
    K.word('パーン!', 12, G.bb + 10, 0, '#fff', 26, -8);
    K.word('パクッ', G.cx + 40, G.y, ms * 0.38, '#ffd94a', 30, 8);
    K.word('もぐもぐ', 14, G.sh * 0.6, ms * 0.6, '#ffa95e', 24, -6);
  });

  // ---------------- 18. チンドン屋 ----------------
  def('e-chindon', 'taiko', 4600, (K, G, ms) => {
    K.back('#f7e3c2', 0.75);
    full(K, scene(`${sky('#ffe0b8', '#fff3de')}${R(-10, 70, 140, 170, '#a8744a', 0, 3.5)}${R(200, 80, 170, 160, '#8f6040', 0, 3.5)}${rep(5, (i) => P(`M-10 ${92 + i * 30} H130 M200 ${100 + i * 30} H370`, 'none', 2, ' opacity=".5"'))}${R(20, 110, 60, 40, '#fff6c2', 2, 3)}${R(230, 110, 70, 44, '#fff6c2', 2, 3)}${P('M170 0 V240', 'none', 8, ' stroke="#8a6a4a"')}${P('M0 30 Q170 50 360 24 M0 40 Q170 64 360 34', 'none', 2)}${R(150, 120, 40, 70, '#3a6ad8', 2, 3)}${T(170, 145, 'てん', 12, '#fff')}${T(170, 165, 'ぷる', 12, '#fff')}${R(300, 196, 30, 48, '#ff4f4f', 10, 3.5)}<rect y="240" width="360" height="40" fill="#d8c9a6"/>${P('M0 240 H360', 'none', 3)}`));
    K.inBtn('mvx-e-rig', sv('0 0 100 80', `${P('M10 10 H90 V70 H10 Z', 'none', 3.5, ' stroke="#8a5a3a"')}${E(50, 46, 26, 26, '#ff6b6b', 3.5)}${E(50, 46, 16, 16, '#ffd94a', 3)}${C(50, 10, 10, '#ffd94a')}${E(16, 64, 10, 10, '#8fd0ff', 3)}${E(84, 64, 10, 10, '#8fd0ff', 3)}`));
    K.inBtn('mvx-e-nobori', sv('0 0 30 140', `${P('M4 0 V140', 'none', 4)}${R(6, 6, 22, 100, '#ff4f6a', 1, 3)}${['大', '売', '出', 'し'].map((t, i) => T(17, 28 + i * 22, t, 17, '#fff')).join('')}`, 'none'));
    ['walk', 'umbrella', 'music'].forEach((p, i) => K.add('mvx-e-runner mvx-e-slow', mini(p, pick(TINTS)), `${at(0, G.sh - 70, 70)};--from:-80px;--to:${r0(G.sw + 30)}px;${span(ms * (0.1 + i * 0.12), ms * (0.82 + i * 0.06))};z-index:2`));
    K.rain(14, '<i class="mvx-e-petal"></i>', { cls: 'mvx-e-flut', delay0: ms * 0.2, delayMax: ms * 0.5, dur: [1500, 2200], size: [10, 16] });
    for (let i = 0; i < 5; i++) K.add('mvx-e-note', pick(['♪', '♫']), `left:${r0(G.cx + rnd(-60, 60))}px;top:${r0(G.y + G.h * 0.4)}px;animation-delay:${S(ms * 0.1 + i * 600)}`);
    K.word('チンドン', 12, G.bb + 12, ms * 0.12, '#ff6b6b', 28, -8);
    K.word('ドンチャン', G.sw - 140, G.bb + 40, ms * 0.36, '#ffd94a', 26, 8);
    K.word('本日かいてん', 12, G.sh * 0.6, ms * 0.6, '#fff', 22, -6);
  });

  // ---------------- 19. 紙芝居 ----------------
  def('e-kamishibai', 'pawshow', 4600, (K, G, ms) => {
    K.back('#f5e6c8', 0.75);
    full(K, scene(`${sky('#bfe6ff', '#eef9ff')}${rep(13, (i) => R(i * 28, 110, 26, 130, '#c99a62', 2, 2.5))}${C(40, 222, 24, '#c6cbd6')}${C(88, 222, 24, '#c6cbd6')}${C(64, 182, 24, '#c6cbd6')}${C(40, 222, 13, '#9aa0ae', 2.5)}${C(88, 222, 13, '#9aa0ae', 2.5)}${C(64, 182, 13, '#9aa0ae', 2.5)}<rect y="240" width="360" height="40" fill="#a8d88a"/>${P('M0 240 H360', 'none', 3)}`));
    const fw = Math.min(G.sw * 0.52, (G.sh - G.bb - 12) / 1.15), fh = fw * 0.72, bh = fw * 0.42;
    const card = (c, inner, cls) => `<div class="mvx-e-kc ${cls}" style="background:${c}">${inner}</div>`;
    K.add('mvx-e-kami', `${sv('0 0 100 42', `${C(20, 28, 13, 'none', 3.5)}${C(80, 28, 13, 'none', 3.5)}${P('M20 28 L44 6 H64 L80 28 M44 6 L52 28 M30 4 H52', 'none', 3)}`)}<div class="mvx-e-kwin">${card('#ffd6e4', '<b>つづく</b>', 'c3')}${card('#bfe6ff', mini('banzai') + '<p>おおきくなった</p>', 'c2')}${card('#fff6c2', mini('loaf') + '<p>むかしむかし</p>', 'c1')}</div>`, `${at(G.sw - fw - 8, G.sh - fh - bh - 4, fw, fh + bh)};--fh:${r0(fh)}px`);
    for (let i = 0; i < 3; i++) K.add('mvx-e-kid', mini('sit', pick(TINTS)), `${at(G.sw * 0.3 + i * G.sw * 0.17, G.sh - 46, 54)};animation-delay:${S(i * 150)}`);
    K.word('カチ カチ', 12, G.bb + 10, 0, '#ffa95e', 26, -8);
    K.word('はじまり はじまり', 12, G.bb + 44, ms * 0.12, '#fff', 20, -4);
    K.word('えーっ', 14, G.sh * 0.6, ms * 0.8, '#8fd0ff', 26, -8);
  });

  // ---------------- 20. ちゃぶ台 ----------------
  def('e-chabudai', 'gaan', 4000, (K, G, ms) => {
    K.back('#f2e3c0', 0.75);
    full(K, scene(`<rect width="360" height="280" fill="#f6ecd4"/>${rep(3, (i) => `${R(i * 120 + 6, 20, 108, 180, '#fffdf8', 0, 3.5)}${rep(3, (k) => P(`M${i * 120 + 33 + k * 27} 20 V200`, 'none', 2))}${rep(5, (k) => P(`M${i * 120 + 6} ${50 + k * 30} H${i * 120 + 114}`, 'none', 2))}`)}${R(112, 0, 16, 210, '#a8744a', 0, 3)}<rect y="200" width="360" height="80" fill="#d8d49a"/>${P('M0 200 H360 M0 240 H360 M120 200 V280 M260 200 V240', 'none', 3)}`));
    K.add('mvx-e-lamp', sv('0 0 60 120', `${P('M30 0 V70', 'none', 3)}${P('M8 100 Q8 70 30 70 Q52 70 52 100 Z', '#fff1b8', 3.5)}${C(30, 104, 6, '#ffd94a', 2.5)}`), at(G.sw * 0.12, -6, 48, 96));
    const tw = G.w * 1.05, th = tw * 0.36, ty = G.sh - th;
    K.add('mvx-e-chabu', sv('0 0 220 80', `${P('M40 30 L34 78 M180 30 L186 78 M90 34 L88 78 M130 34 L132 78', 'none', 6, ' stroke="#6b4630"')}${E(110, 24, 106, 20, '#a8744a', 3.5)}${E(110, 20, 106, 18, '#c98a4a', 3.5)}`), at(G.cx - tw / 2, ty, tw, th));
    const D = [
      [sv('0 0 40 30', `${P('M4 14 H36 Q34 28 20 28 Q6 28 4 14 Z', '#fff', 3)}${P('M8 14 Q20 0 32 14 Z', '#fffdf8', 2.5)}`), -0.3, -1.4, 720],
      [sv('0 0 60 26', `${E(30, 16, 28, 8, '#bfe6ff')}${P('M10 14 Q24 4 40 12 L50 6 L50 20 L40 16 Q24 22 10 14 Z', '#8fa0b8', 2.5)}`), 0.05, -1.8, -360],
      [sv('0 0 40 30', `${P('M4 12 H36 Q34 28 20 28 Q6 28 4 12 Z', '#c2414b', 3)}${E(20, 12, 16, 4, '#d99a4a', 2.5)}`), 0.3, -1.3, 360],
      [sv('0 0 44 40', `${P('M8 16 Q8 38 22 38 Q36 38 36 16 Z', '#4fb38a', 3)}${P('M36 22 L44 14 M8 22 Q0 24 4 30', 'none', 3)}${P('M16 16 Q22 8 28 16', 'none', 3)}`), 0.42, -1.6, -720],
    ];
    D.forEach(([s, fx, fy, r], i) => K.add('mvx-e-dish', s, `${at(G.cx - tw * 0.36 + i * tw * 0.22, ty - 18, 34)};--dx:${r0(fx * G.sw)}px;--dy:${r0(fy * G.h * 0.6)}px;--dr:${r}deg`));
    K.burst(G.cx, ty, ms * 0.33, 16, 110, ['#fff', '#fffdf8', '#f4f4f4'], 6);
    K.word('ドンガラガッシャーン!', 8, G.bb + 14, ms * 0.32, '#ffa95e', 24, -6);
    K.word('スッ…', G.sw - 90, G.sh * 0.55, ms * 0.8, '#fff', 26, 6);
  });

  // ---------------- 21. 三種の神器 ----------------
  const TV = sv('0 0 100 110', `${P('M40 20 L22 -6 M60 20 L80 -6', 'none', 3)}${R(6, 18, 88, 70, '#a8744a', 8, 3.5)}${R(14, 26, 56, 52, '#9fb4c8', 10, 3)}${C(82, 38, 5, '#fff6c2', 2.5)}${C(82, 56, 5, '#fff6c2', 2.5)}${P('M26 56 q6 -6 12 0 M46 56 q6 -6 12 0 M36 66 q6 4 12 0', 'none', 2.5)}${P('M20 88 L14 106 M80 88 L86 106', 'none', 4)}`);
  const WASH = sv('0 0 90 110', `${R(20, 0, 50, 16, '#c6cbd6', 6, 3)}${C(45, 8, 4, '#fff', 2)}${P('M70 8 L84 2', 'none', 3)}${R(10, 16, 70, 82, '#fffdf8', 12, 3.5)}${E(45, 50, 20, 20, '#bfe6ff')}${P('M20 104 V98 M70 104 V98', 'none', 4)}`);
  const FRIDGE = sv('0 0 70 120', `${R(6, 4, 58, 112, '#d6f5e6', 14, 3.5)}${P('M6 44 H64', 'none', 3)}${P('M52 18 V34 M52 56 V80', 'none', 4)}<circle cx="20" cy="100" r="5" fill="#ff6b6b"/>`);
  def('e-jingi', 'uruuru', 4600, (K, G, ms) => {
    K.back('#fff8de', 0.8);
    full(K, scene(`${sky('#fff6c2', '#ffe8f2')}${rep(5, (i) => P(`M${i * 80 - 20} 270 q20 -30 50 -10 q20 -30 50 0 q30 -10 30 20 Z`, '#fff', 3))}`));
    K.add('mvx-e-rays', '', `left:${r0(G.cx)}px;top:${r0(G.bb)}px`);
    catVars({ '--e-s': 0.64 }, ms);
    const w = Math.min(G.sw * 0.27, 100);
    [[TV, G.sw * 0.17, G.sh * 0.5], [FRIDGE, G.sw * 0.83, G.sh * 0.46], [WASH, G.sw * 0.5, G.bb + w * 0.1]].forEach(([s, x, y], i) => {
      const ww = i === 2 ? w * 0.66 : w;
      K.add('mvx-e-god', `<i>${s}</i>`, `${at(x - ww / 2, y, ww)};animation-delay:${S(ms * 0.06 + i * 260)}`);
    });
    K.stars(16, ms * 0.8, [4, 96, 20, 80]);
    K.word('三種の神器…', 12, G.sh * 0.32, ms * 0.24, '#ffa95e', 24, -6);
    K.word('ありがたや', G.sw - 140, G.sh * 0.78, ms * 0.5, '#fff', 24, 6);
  });

  // ---------------- 22. 街頭テレビ ----------------
  def('e-gaito', 'punch', 4600, (K, G, ms) => {
    K.back('#1e2238', 0.9);
    full(K, scene(`<rect width="360" height="280" fill="#262b4a"/>${rep(7, (i) => { const h = 90 + (i * 53) % 70, x = i * 54 - 10; return R(x, 280 - h, 50, h, '#3a3f60', 0, 3) + R(x + 8, 290 - h, 34, 14, POP[i % 6], 2, 2.5); })}<rect y="250" width="360" height="30" fill="#1a1d30"/>`));
    const s = 0.42, oy = G.y + G.h * 0.85, cy = G.bb + (G.sh - G.bb) * 0.38;
    catVars({ '--e-ty': (cy + 0.35 * G.h * s - oy) + 'px', '--e-s': s }, ms);
    const sw = G.w * s * 1.3, sh = G.h * s * 1.2;
    K.add('mvx-e-tvset', '', at(G.cx - sw / 2, cy - sh / 2, sw, sh));
    for (let i = 0; i < 11; i++) K.add('mvx-e-head', sv('0 0 60 50', P('M6 52 Q2 20 14 6 L20 20 Q30 15 40 20 L46 6 Q58 20 54 52 Z', '#4a4f70', 3)), `${at(i * G.sw / 10 - 24, G.sh - 40 - (i % 2) * 10, 52)};animation-delay:${S(-i * 130)}`);
    K.word('からてチョップ!', 10, G.sh * 0.66, ms * 0.36, '#fff', 24, -6);
    K.word('ワーッ!', G.sw - 110, G.sh * 0.6, ms * 0.52, '#ffd94a', 28, 8);
    K.word('ワーッ!', 14, G.bb + 20, ms * 0.7, '#ffd94a', 28, -8);
  });

  // ---------------- 23. 金閣てんぷる ----------------
  def('e-kinkaku', 'sit', 4600, (K, G, ms) => {
    K.back('#e6f2e4', 0.75);
    full(K, scene(`${sky('#cfeaff', '#f4fbff')}${P('M-10 170 Q80 110 170 150 Q260 100 370 150 V200 H-10 Z', '#8fc98a', 3)}<rect y="196" width="360" height="84" fill="#7fb8e6"/>${P('M0 196 H360', 'none', 3)}${rep(6, (i) => P(`M${20 + i * 60} ${220 + (i % 3) * 18} h30`, 'none', 2.5, ' stroke="#fff"'))}${P('M20 196 V120 M340 196 V110', 'none', 6, ' stroke="#8a5a3a"')}${E(20, 120, 34, 18, '#4f8f6a')}${E(30, 140, 30, 14, '#4f8f6a')}${E(340, 112, 34, 18, '#4f8f6a')}${E(330, 134, 28, 14, '#4f8f6a')}`));
    const m = map(G), lift = Math.max(0, G.y + G.h * 0.9 - m.y(214));
    catVars({ '--e-lift': -lift + 'px' }, ms);
    K.inBtn('mvx-e-roofs', sv('0 0 120 110', `${P('M60 2 L54 18 L60 14 L66 18 Z', '#ffd94a', 2.5)}${P('M36 40 Q60 22 84 40 L78 44 H42 Z', '#ffd94a', 3)}${R(46, 44, 28, 14, '#ffe98a', 1, 2.5)}${P('M24 72 Q60 50 96 72 L88 76 H32 Z', '#ffd94a', 3)}${R(36, 76, 48, 14, '#ffe98a', 1, 2.5)}${P('M8 104 Q60 80 112 104 L102 108 H18 Z', '#ffd94a', 3)}${P('M60 18 V22 M60 58 V54', 'none', 3)}`));
    K.add('mvx-e-refl', catNow(), `${at(G.x, G.y + G.h * 0.8 - lift, G.w)}`);
    K.stars(18, ms * 0.8, [10, 90, 20, 80]);
    K.word('キラーン', 12, G.bb + 14, ms * 0.3, '#ffd94a', 28, -8);
    K.word('きんぴか…', G.sw - 140, G.bb + 40, ms * 0.56, '#fff', 24, 6);
  });

  // ---------------- 24. 千本鳥居 ----------------
  const TORII = sv('0 0 200 170', `${P('M2 12 Q100 -4 198 12 L194 24 Q100 12 6 24 Z', '#2b2b2b', 3)}${R(16, 24, 168, 10, '#ff5a3a', 1, 3)}${R(10, 50, 180, 10, '#ff5a3a', 1, 3)}${R(32, 30, 16, 128, '#ff5a3a', 1, 3)}${R(152, 30, 16, 128, '#ff5a3a', 1, 3)}${R(28, 156, 24, 12, '#2b2b2b', 1, 2)}${R(148, 156, 24, 12, '#2b2b2b', 1, 2)}`);
  def('e-senbon', 'walk', 4600, (K, G, ms) => {
    K.back('#3a1a14', 0.85);
    full(K, scene(`<rect width="360" height="280" fill="#5a2a20"/>${C(180, 150, 40, '#fff6c2', 0)}${P('M140 160 L-40 290 H400 L220 160 Z', '#c6b8a8', 3)}${P('M170 160 L120 290 M190 160 L240 290', 'none', 2)}`));
    const W = G.sw * 0.95, H = W * 0.85, vx = G.cx, vy = G.y + G.h * 0.35, n = 9, D = 2400;
    for (let i = 0; i < n; i++) K.add('mvx-e-torii', `<i style="animation-delay:${S(-(i / n) * D)}">${TORII}</i>`, at(vx - W / 2, vy - H * 0.55, W, H));
    [0, 1].forEach((i) => K.add('mvx-e-fox' + (i ? ' mvx-e-flip' : ''), sv('0 0 60 90', `${P('M20 86 Q10 50 22 30 L18 6 L30 22 L40 6 L38 30 Q50 50 42 86 Z', '#fffdf8', 3)}${P('M22 44 Q30 58 38 44 Z', '#ff4f4f', 2.5)}${P('M42 80 Q60 60 52 30', 'none', 6)}${R(6, 82, 50, 8, '#c6cbd6', 1, 2.5)}`), at(i ? G.sw - 66 : 6, G.sh - 98, 60)));
    K.word('てくてく', 12, G.sh * 0.6, ms * 0.12, '#ffd94a', 26, -6);
    K.word('てくてく', G.sw - 110, G.sh * 0.5, ms * 0.42, '#ffd94a', 26, 6);
    K.word('まだつづく…', G.cx - 70, G.bb + 16, ms * 0.72, '#fff', 24, -4);
  });

  // ---------------- 25. 応援団 ----------------
  def('e-ouendan', 'ouen', 4400, (K, G, ms) => {
    K.back('#1f2a5a', 0.85);
    full(K, scene(`${sky('#ff9f6e', '#5a3a8a')}${rep(5, (i) => P(`M-10 ${150 + i * 14} H370`, 'none', 3, ' stroke="#3a2f6b"'))}<rect y="220" width="360" height="60" fill="#c9a06a"/>${P('M0 220 H360', 'none', 3)}`));
    K.add('mvx-e-flag', sv('0 0 300 230', `${P('M14 230 V0', 'none', 6, ' stroke="#8a6a4a"')}${C(14, 2, 6, '#ffd94a')}<g class="mvx-e-cloth2">${P('M16 10 H292 Q296 80 292 150 H16 Z', '#2a3a8a', 4)}${P('M24 18 H284 V142 H24 Z', 'none', 3, ' stroke="#ffd94a"')}${C(154, 80, 40, '#fff')}${T(154, 98, 'て', 48, '#e2403a')}</g>`), at(G.sw * 0.02, G.bb - 6, G.sw * 0.95));
    K.inBtn('mvx-e-hachi', sv('0 0 120 30', `${P('M4 12 Q60 2 116 12 L116 22 Q60 12 4 22 Z', '#fff', 3)}${C(60, 15, 6, '#ff4f4f', 2)}${P('M116 14 L132 4 M116 20 L134 26', 'none', 4, ' stroke="#fff"')}`));
    const dw = Math.min(G.sw * 0.3, 110);
    K.add('mvx-e-odaiko', sv('0 0 100 90', `${P('M14 84 L24 60 M86 84 L76 60', 'none', 4, ' stroke="#8a5a3a"')}${E(50, 40, 40, 36, '#c98a4a', 3.5)}${E(50, 40, 30, 28, '#fff6e0', 3)}${rep(8, (i) => C(50 + Math.cos(i * 0.785) * 35, 40 + Math.sin(i * 0.785) * 32, 2.5, INK, 0))}`), at(G.sw - dw - 4, G.sh - dw * 0.9, dw));
    [0.2, 0.35, 0.5, 0.65].forEach((f, i) => K.word('ドン', G.sw - dw - 10, G.sh - dw - 20 - (i % 2) * 14, ms * f, '#ffa95e', 22, 8));
    K.word('フレー!', 12, G.bb + 12, ms * 0.18, '#fff', 28, -8);
    K.word('フレー!', 12, G.bb + 50, ms * 0.34, '#fff', 28, -8);
    K.word('あ・な・た!', G.cx - 90, G.sh * 0.5, ms * 0.52, '#ffd94a', 34, -4);
  });

  // ---------------- 26. 雪まつりの雪像 ----------------
  def('e-yukizo', 'tilt', 4800, (K, G, ms) => {
    K.back('#1e2b4a', 0.9);
    full(K, scene(`<rect width="360" height="280" fill="#22305a"/>${rep(30, (i) => `<circle cx="${(i * 71) % 360}" cy="${(i * 37) % 140}" r="1.5" fill="#fff6c2"/>`)}${P('M-10 230 Q90 210 180 226 T370 222 V290 H-10 Z', '#f4f9ff', 3)}${rep(4, (i) => P(`M${20 + i * 100} 226 l18 -60 l18 60 Z`, '#e6f2ff', 3))}`));
    const bw = Math.min(G.sw * 0.95, 340);
    K.add('mvx-e-yuki', `${mini('sit', '#f4f9ff')}<i></i>`, at(G.cx - bw / 2 + G.sw * 0.1, G.sh - bw * 0.83 - 14, bw));
    [0, 1].forEach((i) => K.add('mvx-e-pbeam' + (i ? ' mvx-e-flip' : ''), '', `left:${i ? G.sw - 10 : 10}px;top:${r0(G.sh)}px`));
    snow(K, 36);
    K.word('ゆきまつり', 12, G.bb + 12, ms * 0.1, '#bfe0ff', 26, -6);
    K.word('そっくり…', 12, G.sh * 0.6, ms * 0.56, '#fff', 24, -6);
  });

  // ---------------- 27. 鏡開き ----------------
  const MASU = sv('0 0 30 30', `${P('M4 6 L26 6 L24 26 H6 Z', '#e8c98e', 3)}${P('M4 6 L10 2 H30 L26 6', '#f4dcae', 2.5)}`);
  def('e-kagami', 'banzai', 4200, (K, G, ms) => {
    K.back('#ffe9e0', 0.75);
    full(K, scene(`<rect width="360" height="280" fill="#fbf1e2"/>${R(150, 20, 60, 110, '#fffdf8', 2, 3)}${T(180, 88, '祝', 34, '#e2403a')}${P('M146 20 H214 M146 130 H214', 'none', 5, ' stroke="#8a5a3a"')}${rep(18, (i) => `<rect x="${i * 20}" y="150" width="20" height="70" fill="${i % 2 ? '#fff' : '#ff6b6b'}"/>`)}${P('M0 150 H360 M0 220 H360', 'none', 3)}<rect y="220" width="360" height="60" fill="#d8d49a"/>`));
    const bw = G.w * 0.72, bh = bw * 0.8, top = G.sh - bh;
    K.add('mvx-e-taru', sv('0 0 160 128', `${P('M8 14 Q4 70 10 124 H150 Q156 70 152 14 Z', '#e8d2a0', 4)}${rep(12, (i) => P(`M${18 + i * 11} 18 Q${16 + i * 11} 70 ${18 + i * 11} 120`, 'none', 1.5, ' opacity=".5"'))}${P('M6 40 H154 M6 104 H154', 'none', 6, ' stroke="#3b3f52"')}${C(80, 72, 24, '#fff')}${T(80, 82, 'て', 28, '#e2403a')}${E(80, 14, 74, 10, '#c98a4a', 3.5)}`), at(G.cx - bw / 2, top, bw, bh));
    [-1, 0, 1].forEach((k) => K.add('mvx-e-lid', sv('0 0 50 20', P('M2 10 Q25 0 48 10 Q25 20 2 10 Z', '#c98a4a', 3)), `${at(G.cx - 25 + k * bw * 0.25, top - 4, 50)};--dx:${r0(k * G.sw * 0.4)}px;--dy:${r0(-G.sh * rnd(0.4, 0.6))}px;--dr:${r0(k * 540 + 180)}deg;animation-delay:${S(ms * 0.38)}`));
    K.add('mvx-e-kizuchi', sv('0 0 70 90', `${P('M14 86 L44 30', 'none', 7, ' stroke="#a8744a"')}${P('M14 86 L44 30', 'none', 1.5)}${P('M30 26 L54 6 L68 22 L44 42 Z', '#c98a4a', 3.5)}`), at(G.cx - 8, G.y - G.h * 0.12, 60, 78));
    [0, 1, 2].forEach((i) => K.burst(G.cx, top, ms * 0.38 + i * 90, 16, 80 + i * 30, ['#bfe6ff', '#fff', '#8fd0ff'], 9));
    K.rain(14, MASU, { delay0: ms * 0.46, delayMax: ms * 0.35, dur: [1000, 1500], size: [20, 30] });
    K.word('せーの', 12, G.bb + 12, ms * 0.14, '#fff', 28, -8);
    K.word('パカーン!', G.sw - 150, G.bb + 30, ms * 0.38, '#ffd94a', 32, 8);
    K.word('おめでとう', 12, G.sh * 0.56, ms * 0.62, '#ff9fbb', 26, -6);
  });

  // ---------------- 28. 除夜の鐘 ----------------
  def('e-joya', 'gaze', 4800, (K, G, ms) => {
    K.back('#121736', 0.92);
    full(K, scene(`<rect width="360" height="280" fill="#1a2048"/>${C(50, 40, 16, '#fff6c2')}${P('M170 30 Q260 -6 370 26 L370 46 Q260 16 186 46 Z', '#3b3f52', 3.5)}${R(196, 44, 10, 200, '#6b4630', 0, 3)}${R(340, 40, 10, 200, '#6b4630', 0, 3)}${P('M-10 236 Q180 220 370 236 V290 H-10 Z', '#f4f9ff', 3)}`));
    const bw = Math.min(G.sw * 0.34, 130), bx = G.sw - bw - 6, btop = G.bb + 4, bh = bw * 160 / 120;
    K.add('mvx-e-bonsho', sv('0 0 120 160', `${P('M52 0 H68 V14 H52 Z', '#6b5a3a', 3)}${P('M20 150 Q18 40 36 22 Q60 6 84 22 Q102 40 100 150 Z', '#7a8f76', 4)}${P('M18 150 H102', 'none', 5)}${P('M22 64 H98 M24 116 H96 M60 64 V116', 'none', 2.5)}${rep(12, (i) => C(32 + (i % 4) * 10, 34 + Math.floor(i / 4) * 9, 2.5, '#9fb49a', 1.5))}${rep(12, (i) => C(68 + (i % 4) * 10, 34 + Math.floor(i / 4) * 9, 2.5, '#9fb49a', 1.5))}${C(36, 130, 7, '#9fb49a', 2.5)}`), at(bx, btop, bw));
    const lw = G.sw * 0.42, ly = btop + bh * 0.72;
    K.add('mvx-e-log', sv('0 0 160 24', `${P('M30 6 L20 -300 M130 6 L140 -300', 'none', 2.5)}${R(0, 4, 160, 18, '#c99a62', 9, 3.5)}${E(156, 13, 5, 8, '#e8c98e', 2.5)}`), at(bx - lw + 4, ly, lw));
    [0.3, 0.62].forEach((f) => { for (let i = 0; i < 3; i++) K.add('mvx-ring', '', `left:${r0(bx + bw / 2)}px;top:${r0(btop + bh / 2)}px;border-color:#fff6c2;animation-delay:${S(ms * f + i * 220)}`); K.word('ゴーン…', 12, G.bb + 14 + (f > 0.5 ? 40 : 0), ms * f, '#fff6c2', 30, -6); });
    K.add('mvx-e-count', '<b>107</b><b>108</b>', `left:${r0(bx - 10)}px;top:${r0(G.sh - 46)}px`);
    snow(K, 30);
  });

  // ---------------- 29. 花魁道中 ----------------
  def('e-oiran', 'tallsit', 5000, (K, G, ms) => {
    K.back('#3a1420', 0.88);
    const lat = (x) => `${R(x, 40, 110, 200, '#c2414b', 0, 3.5)}${rep(10, (i) => P(`M${x + 6 + i * 11} 40 V240`, 'none', 3))}`;
    full(K, scene(`${sky('#4a2050', '#ff9f8e')}${lat(-10)}${lat(260)}${P('M-10 40 H120 M240 40 H370', 'none', 6)}${rep(4, (i) => E(i < 2 ? 20 + i * 70 : 270 + (i - 2) * 70, 60, 10, 13, '#ffd27a', 2.5))}<rect y="236" width="360" height="44" fill="#b8a890"/>${P('M0 236 H360', 'none', 3)}`));
    catVars({ '--e-lift': -(G.h * 0.3) + 'px' }, ms);
    K.inBtn('mvx-e-geta', sv('0 0 100 60', `${R(8, 0, 34, 56, '#2b2b2b', 4, 3)}${R(58, 0, 34, 56, '#2b2b2b', 4, 3)}${P('M12 8 L25 0 L38 8 M62 8 L75 0 L88 8', 'none', 4, ' stroke="#ff4f4f"')}${P('M8 20 H42 M8 38 H42 M58 20 H92 M58 38 H92', 'none', 2, ' stroke="#555"')}`, 'none'));
    K.inBtn('mvx-e-kanzashi', sv('0 0 100 40', `${P('M50 36 L6 4 M50 36 L22 0 M50 36 L78 0 M50 36 L94 4', 'none', 3.5, ' stroke="#ffd94a"')}${P('M50 36 L6 4 M50 36 L94 4', 'none', 1)}${C(6, 4, 5, '#ff6b6b', 2)}${C(94, 4, 5, '#ff6b6b', 2)}${C(22, 0, 4, '#fff', 2)}${C(78, 0, 4, '#fff', 2)}`));
    const kw = G.w * 1.25;
    K.add('mvx-e-kasa', sv('0 0 200 140', `${P('M100 40 L40 140', 'none', 4, ' stroke="#8a5a3a"')}${P('M4 50 Q100 -20 196 50 Q100 30 4 50 Z', '#e2403a', 4)}${rep(9, (i) => P(`M100 12 L${10 + i * 22.5} ${48 - Math.abs(i - 4) * 1.2}`, 'none', 2, ' stroke="#fff6c2"'))}`), at(G.cx - kw / 2 - G.w * 0.15, Math.max(G.bb + 2, G.y - G.h * 0.46), kw));
    K.add('mvx-e-kamuro', mini('walk', '#ffd6e4'), at(G.x - G.w * 0.1, G.sh - G.w * 0.36, G.w * 0.4));
    K.rain(18, '<i class="mvx-e-petal"></i>', { cls: 'mvx-e-flut', delay0: ms * 0.1, delayMax: ms * 0.6, dur: [1800, 2600], size: [10, 16] });
    K.word('しゃなり…', 12, G.bb + 14, ms * 0.2, '#ffd27a', 26, -6);
    K.word('しゃなり…', G.sw - 140, G.sh * 0.5, ms * 0.56, '#ffd27a', 26, 6);
  });

  // ---------------- 30. デコトラ ----------------
  def('e-dekotora', 'shades', 4400, (K, G, ms) => {
    K.back('#1b1b2e', 0.9);
    full(K, scene(`<rect width="360" height="280" fill="#202040"/>${rep(8, (i) => R(i * 48 - 6, 120 - (i * 29) % 50, 40, 140, '#2c2c52', 0, 2.5))}<rect y="200" width="360" height="80" fill="#4a4a5c"/>${P('M0 200 H360', 'none', 3)}${rep(6, (i) => P(`M${i * 70} 244 h40`, 'none', 4, ' stroke="#fff6c2"'))}`));
    const th = Math.min(G.sh * 0.62, (G.sh - G.bb) * 0.95), tw = th * 2.6, left = G.sw * 0.5 - tw * 0.4;
    const lamps = (y, x0, x1) => rep(Math.floor((x1 - x0) / 14), (i) => `<circle class="mvx-e-l${i % 2 ? 'a' : 'b'}" cx="${x0 + i * 14}" cy="${y}" r="4.5" fill="#ffd94a" stroke="${INK}" stroke-width="2"/>`);
    K.add('mvx-e-truck', `${sv('0 0 520 200', `${P('M10 150 V80 Q12 40 50 34 H140 V150 Z', '#8fd0ff', 4)}${P('M30 80 Q34 50 60 48 H120 V84 Z', '#2f3d6e', 3)}${R(2, 120, 140, 26, '#ffd94a', 4, 3.5)}${rep(5, (i) => P(`M${12 + i * 26} 124 v18`, 'none', 2.5))}${R(150, 12, 362, 142, '#ffd94a', 6, 4)}${R(162, 24, 338, 118, '#ff9f8e', 2, 3)}${P('M162 112 Q240 92 330 112 T500 104 V142 H162 Z', '#4a7be0', 3)}${T(440, 138, 'てんぷる丸', 16, '#fff', ` stroke="${INK}" stroke-width="1.5"`)}${lamps(8, 158, 512)}${lamps(160, 158, 512)}${C(50, 170, 22, '#3b3f52', 4)}${C(50, 170, 9, '#c6cbd6')}${C(220, 170, 22, '#3b3f52', 4)}${C(220, 170, 9, '#c6cbd6')}${C(440, 170, 22, '#3b3f52', 4)}${C(440, 170, 9, '#c6cbd6')}${C(16, 112, 8, '#fff6c2')}`)}<div class="mvx-e-mural">${mini('sit')}</div><i></i>`, `${at(left, G.sh - th - 4, tw, th)};--from:${r0(G.sw - left + 20)}px;--to:${r0(-tw - left - 30)}px`);
    K.puffs(G.sw - 20, G.sh - 20, 5, ms * 0.04, 30);
    K.puffs(G.sw * 0.6, G.sh - 20, 5, ms * 0.8, 30);
    K.word('ブロロロ…', 12, G.bb + 12, ms * 0.04, '#c6cbd6', 24, -6);
    K.word('プァーン!', G.sw - 150, G.bb + 20, ms * 0.44, '#ffd94a', 30, 8);
    K.word('キラッ', 14, G.sh * 0.6, ms * 0.58, '#fff', 26, -8);
  });
})();
