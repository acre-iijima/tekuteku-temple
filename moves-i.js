// 派手な動き 第6弾（moves-i）。window.MoreMoves に足していく
// 小さいしぐさ（ねこの体の言葉・くせ）40種。CSS は moves-i.css
// おまけの絵のクラスは mvx-i- ではじめる。キーフレームは kfi- ではじめる
window.MoreMoves = window.MoreMoves || [];
(function () {
  'use strict';
  const INK = '#2b2b2b';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const $ = (id) => document.getElementById(id);
  const px = (v) => Math.round(v) + 'px';
  const ink = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const sv = (vb, inner) => `<svg viewBox="${vb}">${inner}</svg>`;
  const pre = (c) => c.split(' ').map((x) => 'mvx-i-' + x).join(' ');
  // ステージにおまけ／ねこボタンの中におまけ（ねこと同じ座標の絵）
  const A = (K, c, h = '', s = '') => K.add(pre(c), h, s);
  const ov = (K, c, inner, s = '') => K.inBtn(pre('ov ' + c), `<svg class="cat" viewBox="0 0 240 200">${inner}</svg>`, s);
  // ねこの絵の座標 → ステージの座標
  const cx = (G, x) => G.x + (x / 240) * G.w;
  const cy = (G, y) => G.y + (y / 200) * G.h;
  // ねこのまわりの範囲（K.stars 用の %）
  const area = (G, x0, x1, y0, y1) => [(cx(G, x0) / G.sw) * 100, (cx(G, x1) / G.sw) * 100, (cy(G, y0) / G.sh) * 100, (cy(G, y1) / G.sh) * 100];
  const poseSvg = (n) => { const P = window.Poses || {}; return (P[n] || P.sit || { svg: '' }).svg; };
  const setP = (h) => { const p = $('catPose'); if (p && h) p.innerHTML = h; };
  // 頭の輪郭（耳つき）と、耳なし
  const HD = 'M70 92 C 68 72 78 60 90 57 L 94 37 Q 96 33 100 36 L 112 52 C 118 51 124 51 130 52 L 142 36 Q 146 33 148 37 L 152 57 C 164 60 174 72 172 92 C 170 116 150 127 121 127 C 92 127 72 116 70 92 Z';
  const NE = 'M70 92 C 68 72 78 60 90 57 C 100 53 112 51 121 51 C 130 51 142 53 152 57 C 164 60 174 72 172 92 C 170 116 150 127 121 127 C 92 127 72 116 70 92 Z';
  const tl = (d, c = '') => `<g class="${c}"><path class="tail-out" d="${d}"/><path class="tail-in" d="${d}"/></g>`;
  const head = (k, e) => {
    const h = window.PoseParts.headG(k);
    return e ? '<path class="b mvx-i-el" d="M88 64 L 94 37 Q 96 33 100 36 L 116 56 Z"/><path class="b mvx-i-er" d="M154 64 L 148 37 Q 146 33 142 36 L 126 56 Z"/>' + h.replace(HD, NE) : h;
  };
  // おすわりのてんぷるを組み立てる（頭を動かせるように）
  // o.e 耳を別に／o.a 入れかわる顔／o.u 頭の下／o.h 頭の中／o.o いちばん上／o.t0 もとのしっぽを隠せるように
  const sitCat = (k, o = {}) => {
    if (!window.PoseParts) return;
    let t = window.PoseParts.sitTorso();
    if (o.t0) t = t.replace('class="tail"', 'class="tail mvx-i-t0"');
    setP(t + (o.u || '') + `<g class="mvx-i-hd"><g class="mvx-i-h2">${head(k, o.e)}${o.a ? `<g class="mvx-i-alt">${head(o.a, o.e)}</g>` : ''}${o.h || ''}</g></g>` + (o.o || ''));
  };
  // ポーズを2つ重ねて、とちゅうで入れかえる
  const swap = (a, b) => setP(`<g class="mvx-i-pa">${poseSvg(a)}</g><g class="mvx-i-pb">${poseSvg(b)}</g>`);
  const def = (name, pose, ms, fn) => window.MoreMoves.push({ name: 'i-' + name, pose, ms, big: false, extras: fn ? (K) => fn(K, K.G, (f) => ms * f, ms) : undefined });
  const W = (K, text, x, y, d, c, sz = 22, r = -6) => K.word(text, x, y, d, c, sz, r);

  // ---- 小物 ----
  const heart = sv('0 0 40 36', `<path d="M20 33 C 6 24 2 16 2 10 C 2 4 7 1 12 1 C 16 1 19 4 20 7 C 21 4 24 1 28 1 C 33 1 38 4 38 10 C 38 16 34 24 20 33 Z" fill="#ff9fbb" ${ink(3)}/>`);
  const hearts = (K, G, n, d0, gap) => { for (let i = 0; i < n; i++) A(K, 'up', heart, `left:${px(cx(G, 150 + rnd(-10, 30)))};top:${px(cy(G, 50))};width:${Math.round(rnd(16, 22))}px;animation-delay:${K.s(d0 + i * gap)}`); };
  const pawPrint = sv('0 0 30 30', `<ellipse cx="15" cy="20" rx="7" ry="6" fill="${INK}"/><circle cx="6.5" cy="11.5" r="3.2" fill="${INK}"/><circle cx="12" cy="5.5" r="3.2" fill="${INK}"/><circle cx="18.5" cy="5.5" r="3.2" fill="${INK}"/><circle cx="24" cy="11.5" r="3.2" fill="${INK}"/>`);
  const drop = sv('0 0 20 26', `<path d="M10 2 Q2 14 4 18 Q6 24 10 24 Q14 24 16 18 Q18 14 10 2 Z" fill="#8fd0ff" ${ink(2.5)}/>`);
  const fluff = sv('0 0 20 20', `<circle cx="10" cy="10" r="6" fill="#fffdf8" ${ink(2)}/>`);

  // ======================= 目・顔 =======================
  // なにもないところを、じっと見る
  def('void', 'stare', 3000, (K, G, t) => {
    sitCat('dot', { e: 1 });
    A(K, 'void', '', `left:${px(cx(G, 10))};top:${px(Math.max(G.bb + 8, cy(G, -10)))}`);
    W(K, '……', 14, G.bb + 40, t(0.18), '#fff', 22, -4);
  });
  // ゆっくり、まばたき
  def('slowblink', 'blink', 3000, (K, G, t) => {
    sitCat('open', { a: 'closed' });
    hearts(K, G, 2, t(0.38), t(0.4));
    W(K, 'じわ…', G.sw - 100, G.bb + 24, t(0.22), '#ff9fbb', 22, 6);
  });
  // 目がまんまる
  def('bigeyes', 'kira', 2200, (K, G, t) => {
    sitCat('open', { a: 'kira' });
    K.stars(5, 400, area(G, 60, 190, 40, 110));
    W(K, 'まんまる', 12, G.bb + 24, t(0.2), '#8fd0ff', 22, -6);
  });
  // 舌をしまい忘れる
  def('blep', 'stare', 2600, (K, G, t) => {
    sitCat('dot', { h: '<path class="tongue mvx-i-tg" d="M116 110 Q121 108 126 110 Q126 119 121 119 Q116 119 116 110 Z"/>' });
    W(K, 'ぺろ', G.sw - 90, G.bb + 24, t(0.14), '#ff9fbb', 22, 8);
    W(K, '…', 20, G.bb + 50, t(0.56), '#fff', 26, -4);
  });
  // においをかいで、口ぽかん
  def('flehmen', 'stare', 3000, (K, G, t) => {
    sitCat('closed', { a: 'round' });
    A(K, 'sock', sv('0 0 60 50', `<path d="M14 4 L36 4 L36 26 Q36 30 40 31 L52 34 Q58 37 56 43 Q54 48 46 47 L18 43 Q10 42 12 34 Z" fill="#c9a7ff" ${ink(3)}/><path d="M14 12 L36 12" ${ink(2.5)}/>`), `left:${px(cx(G, 2))};top:${px(cy(G, 156))}`);
    W(K, 'くん…', 12, G.bb + 24, t(0.18), '#c9a7ff', 22, -6);
    W(K, 'ぽかーん', G.sw - 120, G.bb + 50, t(0.5), '#fff', 22, 6);
  });
  // 鼻でちょん（あいさつ）
  def('noseboop', 'sit', 2600, (K, G, t) => {
    sitCat('open', { a: 'closed' });
    A(K, 'finger', sv('0 0 90 30', `<path d="M90 6 L20 6 Q4 6 4 15 Q4 24 20 24 L90 24" fill="#ffe0cc" ${ink(3)}/><path d="M10 9 Q8 15 10 21 L20 21 Q24 15 20 9 Z" fill="#fff" ${ink(2)}/>`), `left:${px(cx(G, 132))};top:${px(cy(G, 92))}`);
    A(K, 'pop', '✦', `left:${px(cx(G, 132))};top:${px(cy(G, 80))};animation-delay:${K.s(t(0.46))}`);
    W(K, 'ちょん', G.sw - 100, G.bb + 24, t(0.46), '#ffd94a', 24, 8);
  });
  // ひげ、そよそよ
  def('whisker', 'sit', 2400, (K, G, t) => {
    const w = `fill="none" ${ink(2.2)}`;
    ov(K, 'wh', `<g class="mvx-i-wl"><path d="M86 104 L46 94 M86 108 L42 108 M86 112 L48 122" ${w}/></g><g class="mvx-i-wr"><path d="M156 104 L196 94 M156 108 L200 108 M156 112 L194 122" ${w}/></g>`);
    W(K, 'そよそよ', 12, G.bb + 24, t(0.2), '#8fe8c8', 22, -6);
  });

  // ======================= 耳・頭 =======================
  def('eartwitch', 'sit', 2200, (K, G, t) => {
    sitCat('open', { e: 1 });
    [0.2, 0.5].forEach((f, i) => W(K, 'ピクッ', i ? 18 : G.sw - 90, G.bb + 20 + i * 30, t(f), '#ffd94a', 22, i ? -8 : 8));
  });
  // 呼ばれて、耳だけ返事
  def('earonly', 'stareloaf', 2800, (K, G, t) => {
    sitCat('half', { e: 1 });
    W(K, 'おーい', 10, G.bb + 20, t(0.04), '#fff', 18, -4);
    W(K, 'ぱたん', G.sw - 90, G.bb + 60, t(0.78), '#ffa95e', 20, 6);
  });
  // イカ耳
  def('ikamimi', 'jito', 2400, (K, G, t) => {
    sitCat('jito', { e: 1 });
    W(K, 'むむ…', G.sw - 90, G.bb + 24, t(0.22), '#c9a7ff', 22, 6);
  });
  // 音がして、首をかしげる
  def('tilt', 'tilt', 2400, (K, G, t) => {
    sitCat('open', { e: 1 });
    W(K, 'カサッ', G.sw - 90, G.bb + 20, t(0.04), '#ffa95e', 20, 8);
    W(K, '?', 24, G.bb + 40, t(0.48), '#8fd0ff', 30, -10);
  });
  // くんくん
  def('sniff', 'smell', 2600, (K, G, t) => {
    sitCat('closed');
    for (let i = 0; i < 3; i++) A(K, 'scent', sv('0 0 60 20', `<path d="M2 10 q7 -9 14 0 t14 0 t14 0 t14 0" fill="none" stroke="#8fe8c8" stroke-width="6" stroke-linecap="round"/><path d="M2 10 q7 -9 14 0 t14 0 t14 0 t14 0" fill="none" ${ink(2)}/>`), `left:${px(cx(G, 160))};top:${px(cy(G, 60 + i * 18))};animation-delay:${K.s(t(0.08) + i * 260)}`);
    W(K, 'くんくん', 12, G.bb + 24, t(0.2), '#8fe8c8', 22, -6);
  });
  // ごつん（頭をすりつける）
  def('headbutt', 'blink', 2200, (K, G, t) => {
    sitCat('closed');
    W(K, 'ごつん', G.sw - 100, G.bb + 24, t(0.34), '#ffd94a', 24, 8);
    hearts(K, G, 2, t(0.4), t(0.36));
  });
  // あごを上げて「ここ」
  def('chin', 'blink', 2400, (K, G, t) => {
    sitCat('closed');
    A(K, 'arrow', sv('0 0 50 24', `<path d="M2 12 L40 12 M30 3 L44 12 L30 21" fill="none" stroke="#ffd94a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 12 L40 12 M30 3 L44 12 L30 21" fill="none" ${ink(2.5)}/>`), `left:${px(cx(G, 50))};top:${px(cy(G, 108))}`);
    W(K, 'ここ', 14, cy(G, 70), t(0.3), '#ffd94a', 24, -6);
  });
  // 耳のうしろを、うしろ足でかく
  def('scratch', 'tilt', 2600, (K, G, t) => {
    sitCat('squint', { u: `<g class="mvx-i-leg">${tl('M150 176 C 186 168 192 120 162 74')}<ellipse class="b" cx="162" cy="72" rx="11" ry="8"/></g>` });
    for (let i = 0; i < 5; i++) A(K, 'fly', fluff, `left:${px(cx(G, 165))};top:${px(cy(G, 60))};--dx:${px(rnd(20, 60))};--dy:${px(rnd(-50, -10))};animation-delay:${K.s(t(0.2) + i * 220)}`);
    W(K, 'カカカカッ', 12, G.bb + 24, t(0.16), '#ffa95e', 22, -6);
  });
  // 前足で顔あらい（あしたは雨?）
  def('facewash', 'groom', 3000, (K, G, t) => {
    sitCat('closed', { o: `<g class="mvx-i-arm">${tl('M130 160 C 132 140 126 120 114 104')}<ellipse class="b" cx="113" cy="101" rx="10" ry="9"/></g>` });
    A(K, 'cloud', sv('0 0 70 60', `<path d="M14 34 Q2 34 4 24 Q6 14 18 16 Q22 4 36 6 Q50 6 52 18 Q66 18 64 28 Q62 36 52 34 Z" fill="#fff" ${ink(3)}/><path d="M20 42 l-3 8 M36 42 l-3 8 M52 42 l-3 8" stroke="#8fd0ff" stroke-width="4" stroke-linecap="round"/>`), `left:${px(G.sw - 82)};top:${px(G.bb + 14)};animation-delay:${K.s(t(0.66))}`);
    W(K, 'ごしごし', 12, G.bb + 24, t(0.12), '#fff', 22, -6);
  });

  // ======================= しっぽ =======================
  def('tiptail', 'stareloaf', 2400, (K, G, t) => {
    sitCat('half');
    [0.13, 0.43, 0.78].forEach((f, i) => W(K, 'ぴこ', cx(G, 196) + (i % 2 ? -30 : 0), cy(G, 96) - i * 6, t(f), '#ffd94a', 18, 8));
  });
  def('tailup', 'walk', 2600, (K, G, t) => {
    W(K, 'るるっ', G.sw - 90, G.bb + 24, t(0.12), '#ff9fbb', 22, 8);
    W(K, '♪', 22, G.bb + 50, t(0.46), '#8fe8c8', 26, -8);
  });
  // しっぽで返事
  def('tailreply', 'halfloaf', 2600, (K, G, t) => {
    [0.24, 0.6].forEach((f) => W(K, 'ぱた', cx(G, 206), cy(G, 116), t(f), '#ffa95e', 20, 8));
  });
  // しっぽを前に巻いて、きちんと
  def('tailwrap', 'sit', 2600, (K, G, t) => {
    sitCat('happy', { t0: 1, o: tl('M162 180 C 168 198 126 200 100 194 C 86 191 82 184 90 181', 'mvx-i-tw') });
    W(K, 'きちん', G.sw - 100, G.bb + 24, t(0.46), '#c9a7ff', 22, 8);
    K.stars(4, 500, area(G, 60, 190, 150, 190));
  });
  // しっぽが「?」
  def('tailq', 'tailstare', 2400, (K, G, t) => {
    sitCat('up', { t0: 1, o: tl('M158 180 C 196 186 212 150 202 116 C 194 92 160 96 166 116', 'mvx-i-tq') });
    A(K, 'pop', '?', `left:${px(cx(G, 210))};top:${px(cy(G, 60))};font-size:28px;animation-delay:${K.s(t(0.36))}`);
  });

  // ======================= 前足 =======================
  // 空中をパンチ
  def('airpaw', 'pawshow', 2400, (K, G, t) => {
    ov(K, 'swipe', `<path d="M178 92 Q204 86 212 112 M186 78 Q214 72 224 102" fill="none" ${ink(3)}/>`);
    A(K, 'mote', fluff, `left:${px(cx(G, 204))};top:${px(cy(G, 84))}`);
    W(K, 'シュッ', G.sw - 90, G.bb + 20, t(0.2), '#8fd0ff', 22, 8);
  });
  // 肉球、ぐーぱー
  def('toebeans', 'pawshow', 2400, (K, G, t) => {
    ov(K, 'bean', `<ellipse class="b" cx="174" cy="94" rx="26" ry="24"/><g class="mvx-i-toe"><circle cx="160" cy="86" r="6"/><circle cx="170" cy="80" r="6"/><circle cx="181" cy="82" r="6"/><circle cx="189" cy="91" r="6"/></g><ellipse cx="173" cy="104" rx="13" ry="11"/>`);
    W(K, 'ぐー', 14, G.bb + 24, t(0.1), '#ff9fbb', 22, -6);
    W(K, 'ぱー', G.sw - 80, G.bb + 44, t(0.42), '#ff9fbb', 22, 6);
  });
  // 水に前足をちゃぷっ
  def('pawdip', 'pawshow', 2800, (K, G, t) => {
    const gx = Math.min(cx(G, 212), G.sw - 44), gy = cy(G, 186) - 52;
    A(K, 'glass', sv('0 0 40 52', `<path d="M4 4 L36 4 L32 48 L8 48 Z" fill="#e6f5ff" ${ink(3)}/><path d="M6 16 L34 16 L32 46 L8 46 Z" fill="#8fd0ff" opacity=".8"/>`), `left:${px(gx)};top:${px(gy)}`);
    for (let i = 0; i < 6; i++) A(K, 'fly', drop, `left:${px(gx + 6)};top:${px(gy - 8)};width:12px;--dx:${px(rnd(-40, 40))};--dy:${px(rnd(-70, -30))};animation-delay:${K.s(t(0.56) + i * 70)}`);
    W(K, 'ちゃぷ', 14, G.bb + 24, t(0.28), '#8fd0ff', 22, -6);
    W(K, 'ぴっぴっ', G.sw - 110, G.bb + 50, t(0.58), '#8fd0ff', 22, 6);
  });
  // 机の上のものを、ちょいちょい落とす
  def('pushoff', 'pawshow', 3000, (K, G, t) => {
    const sx = cx(G, 186), sy = cy(G, 118);
    A(K, 'shelf', '', `left:${px(sx)};top:${px(sy)};width:${px(G.sw - sx + 4)}`);
    A(K, 'cup', sv('0 0 30 30', `<path d="M4 4 L24 4 L22 28 L6 28 Z" fill="#ffd94a" ${ink(3)}/><path d="M24 9 Q30 10 29 16 Q28 21 23 21" fill="none" ${ink(3)}/>`), `left:${px(sx + 2)};top:${px(sy - 30)};--fall:${px(cy(G, 186) - sy)}`);
    W(K, 'ちょい', 14, G.bb + 20, t(0.24), '#fff', 20, -6);
    W(K, 'ちょい', 30, G.bb + 46, t(0.46), '#fff', 20, -4);
    W(K, 'コトン', G.sw - 90, G.bb + 70, t(0.8), '#ffa95e', 22, 8);
  });
  // しれっと、なめていたのを止める
  def('midlick', 'groom', 2600, (K, G, t) => {
    ov(K, 'lick', `<path d="M146 108 q8 -6 16 0 M148 122 q10 -4 18 4" fill="none" ${ink(2.4)}/>`);
    W(K, 'ぺろぺろ', 12, G.bb + 24, t(0.04), '#ff9fbb', 20, -6);
    W(K, 'ハッ', G.sw - 80, G.bb + 30, t(0.44), '#ffd94a', 26, 8);
  });

  // ======================= 体ぜんぶ =======================
  // 背すじ、しゃきっ
  def('tall', 'tallsit', 2600, (K, G, t) => {
    W(K, 'しゃきっ', G.sw - 110, G.bb + 24, t(0.28), '#ffd94a', 22, 8);
    K.stars(4, 300, area(G, 40, 200, 0, 60));
  });
  // その場で足ぶみ
  def('stepping', 'stand', 2400, (K, G, t) => {
    for (let i = 0; i < 6; i++) A(K, 'print', pawPrint, `left:${px(cx(G, i % 2 ? 128 : 88))};top:${px(cy(G, 192))};animation-delay:${K.s(t(0.06) + i * 300)}`);
    W(K, 'とんとん', 12, G.bb + 24, t(0.1), '#ffa95e', 22, -6);
  });
  // 気にしてないふり
  def('notcare', 'sideeye', 2800, (K, G, t) => {
    swap('back', 'sideeye');
    W(K, 'ふーん', G.sw - 100, G.bb + 24, t(0.16), '#fff', 22, 6);
    W(K, 'チラッ', 14, G.bb + 50, t(0.44), '#ffd94a', 22, -8);
  });
  // ほおを、柱にすりすり
  def('cheekrub', 'blink', 3000, (K, G, t) => {
    sitCat('closed');
    const x = Math.min(cx(G, 196), G.sw - 22);
    A(K, 'post', '<i></i><i></i><i></i>', `left:${px(x)};top:${px(cy(G, 30))};height:${px(cy(G, 192) - cy(G, 30))}`);
    W(K, 'すりすり', 12, G.bb + 24, t(0.2), '#ff9fbb', 22, -6);
    hearts(K, G, 2, t(0.4), t(0.24));
  });
  // 鳥を見て、カカカ
  def('chatter', 'birdwatch', 2600, (K, G, t) => {
    W(K, 'カカカッ', 12, G.bb + 24, t(0.2), '#ffa95e', 22, -6);
  });
  // 香箱をつくる
  def('kobako', 'loaf', 2800, (K, G, t) => {
    swap('sit', 'loaf');
    W(K, 'もぞもぞ', 12, G.bb + 24, t(0.1), '#c9a7ff', 20, -6);
    W(K, 'ちょこん', G.sw - 110, G.bb + 50, t(0.52), '#ff9fbb', 22, 8);
  });
  // 香箱のまま、あくび
  def('loafyawn', 'loaf', 3000, (K, G, t) => {
    ov(K, 'yawn', `<path class="b" d="M110 144 Q122 138 134 144 Q136 164 122 166 Q108 164 110 144 Z"/><path class="tongue" d="M115 158 Q122 153 129 158 Q127 164 122 164 Q117 164 115 158 Z"/>`);
    W(K, 'ふぁ…', G.sw - 100, G.bb + 24, t(0.32), '#c9a7ff', 22, 6);
  });
  // くるっとまわって、すわる
  def('turnround', 'loaf', 2800, (K, G, t) => {
    swap('sit', 'loaf');
    W(K, 'くるくる', 12, G.bb + 24, t(0.1), '#8fd0ff', 22, -6);
    W(K, 'よいしょ', G.sw - 110, G.bb + 50, t(0.6), '#ffd94a', 22, 8);
  });
  // 床の四角に、すっぽり
  def('square', 'sit', 3000, (K, G, t) => {
    A(K, 'tape', '', `left:${px(cx(G, 40) - G.w * 0.32)};top:${px(cy(G, 172))};width:${px((G.w * 170) / 240)}`);
    W(K, 'ぴったり', G.cx - 50, G.bb + 24, t(0.5), '#ff9fbb', 24, -4);
  });
  // 日なたを追いかけて、ずりずり
  def('sunspot', 'halfloaf', 3200, (K, G, t) => {
    A(K, 'sun', '', `left:${px(cx(G, 30))};top:${px(cy(G, 166))};width:${px((G.w * 190) / 240)}`);
    W(K, 'ぽかぽか', 12, G.bb + 24, t(0.08), '#ffd94a', 22, -6);
    W(K, 'ずりっ', G.sw - 90, G.bb + 50, t(0.38), '#ffa95e', 20, 6);
  });
  // 水たまりの前で、ためらう
  def('hesitate', 'stand', 2600, (K, G, t) => {
    A(K, 'puddle', '', `left:${px(Math.max(4, cx(G, 30) - 64))};top:${px(cy(G, 184))}`);
    W(K, '……', 14, G.bb + 24, t(0.32), '#fff', 22, -4);
    W(K, 'まわり道', G.sw - 120, G.bb + 50, t(0.7), '#8fd0ff', 20, 6);
  });
  // ソファのうしろから、にゅっ
  def('meerkat', 'upright', 2600, (K, G, t) => {
    A(K, 'sofa', '<i></i>', `left:${px(G.x - 20)};top:${px(cy(G, 130))};width:${px(G.w + 40)};height:${px(G.sh - cy(G, 130) + 4)}`);
    W(K, 'にゅっ', G.sw - 90, G.bb + 20, t(0.22), '#8fe8c8', 24, 8);
  });
  // 高いところを、目でかぞえる
  def('measure', 'sit', 3000, (K, G, t) => {
    sitCat('up', { e: 1 });
    A(K, 'shelf', '', `left:${px(G.sw - 90)};top:${px(G.bb + 10)};width:96px`);
    W(K, 'じー…', 12, G.bb + 24, t(0.12), '#fff', 22, -6);
    W(K, 'やめとこ', G.sw - 110, G.bb + 60, t(0.72), '#c9a7ff', 22, 6);
  });
  // 虫を、目で追う
  def('follow', 'sit', 3000, (K, G, t) => {
    sitCat('open');
    A(K, 'bug', sv('0 0 30 24', `<ellipse cx="9" cy="8" rx="7" ry="5" fill="#fff" ${ink(2)}/><ellipse cx="21" cy="8" rx="7" ry="5" fill="#fff" ${ink(2)}/><ellipse cx="15" cy="15" rx="5" ry="6" fill="${INK}"/>`), `left:${px(G.cx - 15)};top:${px(cy(G, 20))}`);
    W(K, 'じー…', 12, G.bb + 24, t(0.3), '#fff', 20, -6);
  });
})();
