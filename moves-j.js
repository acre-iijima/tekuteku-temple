// 派手な動き 第6弾（moves-j）。window.MoreMoves に足していく
// 小さいしぐさ 40種：あそび・はんのう・ねむり。CSS は moves-j.css
// ※ おまけの絵のクラスは「mvx-j」＋「mvx-j-〇〇」、keyframes は kfj- ではじめる
window.MoreMoves = window.MoreMoves || [];
(function () {
  'use strict';
  const INK = '#2b2b2b';
  const ink = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const sv = (s) => `<svg viewBox="0 0 240 200">${s}</svg>`;
  // ねこの絵と同じ座標（240×200）の重ね絵。B はねこといっしょに動く、S はその場にとどまる
  const B = (K, c, s) => K.inBtn('mvx-j mvx-j-ov mvx-j-' + c, sv(s));
  const S = (K, c, s, z = 3) => { const G = K.G; return K.add('mvx-j mvx-j-ov mvx-j-' + c, sv(s), `left:${G.x}px;top:${G.y}px;width:${G.w}px;z-index:${z}`); };
  // マンガの文字（r: 右がわ）
  const w = (K, ms, t, r, dy, f, c = '#ffd94a', z = 24) => K.word(t, r ? K.G.sw - t.length * z - 16 : 14, K.G.bb + dy, ms * f, c, z, r ? 8 : -8);
  const def = (name, pose, ms, fn) => window.MoreMoves.push({ name: 'j-' + name, pose, ms, big: false, extras: fn ? (K) => fn(K, K.G, ms) : undefined });
  const P = (d, f, w2 = 3, x = '') => `<path d="${d}" fill="${f}" ${ink(w2)}${x}/>`;
  const C = (cx, cy, r, f, w2 = 3, x = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${ink(w2)}${x}/>`;
  const T = (x, y, t, z = 22, c = '#fff') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="900" fill="${c}" stroke="${INK}" stroke-width="2" paint-order="stroke" font-family="sans-serif">${t}</text>`;
  const leaf = (c) => P('M0 0 Q18 -20 38 0 Q18 20 0 0 Z M4 0 L32 0', c, 2.6);
  const heart = (c = '#ff9fbb') => P('M0 14 C-18 0 -14 -14 -4 -14 C0 -14 0 -10 0 -9 C0 -10 0 -14 4 -14 C14 -14 18 0 0 14 Z', c, 2.4);
  const zz = (x, y, z) => `<g class="z">${T(x, y, 'Z', z)}</g>`;
  const d = (ms, f) => (ms * f / 1000).toFixed(2) + 's';

  // ======================= あそび =======================
  // おしりふりふり → おもちゃのねずみにとびかかる
  def('buttwiggle', 'hunt', 2800, (K, G, ms) => {
    S(K, 'mouse', `<g class="m">${P('M-34 190 Q-24 170 -6 184 Q-2 188 -6 191 Z', '#cfd6e6')}${C(-22, 178, 5, '#ffc4d6', 2)}<circle cx="-27" cy="185" r="1.8" fill="${INK}"/>${P('M-6 189 q12 2 14 -8 q2 -6 8 -4', 'none', 2.2)}</g>`);
    w(K, ms, 'ふりふり', 0, 30, 0.08, '#ff9fbb');
    w(K, ms, 'ピョン!', 1, 60, 0.56, '#8fd0ff', 28);
    w(K, ms, 'むぎゅ', 0, 70, 0.74, '#ffa95e');
  });
  // じぶんのしっぽを一回だけ追いかける
  def('tailchase', 'stand', 2600, (K, G, ms) => {
    S(K, 'ring', `<ellipse cx="135" cy="168" rx="80" ry="12" fill="none" ${ink(3)} stroke-dasharray="10 10"/>`, 1);
    B(K, 'swirl', P('M120 22 m0 -3 a3 3 0 1 1 -3 3 a6 6 0 1 1 6 6 a9 9 0 1 1 -9 -9', 'none', 2.6));
    w(K, ms, 'ぐるぐるっ', 0, 30, 0.1, '#c9a7ff');
    w(K, ms, 'ふらっ', 1, 60, 0.72, '#8fd0ff');
  });
  // ねこじゃらしに、ちょいちょい
  def('feather', 'punch', 2600, (K, G, ms) => {
    B(K, 'wand', `<g class="f"><path d="M232 -70 L214 118" fill="none" ${ink(2.5)}/>${P('M214 112 q-20 14 -10 46 q16 -18 10 -46 Z M214 112 q16 18 4 48 q-12 -20 -4 -48 Z', '#ffd94a', 2.6)}${P('M214 112 q-2 22 0 50', 'none', 2)}</g>`);
    w(K, ms, 'ちょいちょい', 0, 30, 0.12, '#ffd94a', 22);
    w(K, ms, 'シュッ', 1, 64, 0.5, '#8fd0ff', 28);
  });
  // ボールをつついたら、ころがっていって、かってに戻ってくる
  def('ballaway', 'hunt', 3000, (K, G, ms) => {
    S(K, 'ball', `<g class="b">${C(14, 181, 10, '#ff9fbb')}${P('M6 176 q8 4 16 0 M8 187 q6 -4 12 0', 'none', 2)}</g>`);
    w(K, ms, 'ちょん', 0, 30, 0.1, '#ff9fbb');
    w(K, ms, 'ころころ…', 1, 60, 0.24, '#8fe8c8', 22);
    w(K, ms, 'ころころ…', 0, 80, 0.72, '#8fe8c8', 22);
  });
  // おちてくる葉っぱを、両手でつかまえる（もう一枚は頭に）
  def('leafcatch', 'clap', 2800, (K, G, ms) => {
    B(K, 'leaf', `<g class="l1"><g transform="translate(108 -60)">${leaf('#ffa95e')}</g></g><g class="l2"><g transform="translate(110 -70) rotate(20)">${leaf('#8fe8c8')}</g></g>`);
    w(K, ms, 'ひらひら', 0, 30, 0.1, '#ffa95e');
    w(K, ms, 'パシッ!', 1, 60, 0.6, '#ffd94a', 28);
    w(K, ms, 'ぽと', 0, 80, 0.84, '#8fe8c8');
  });
  // しゃぼん玉をはたいて割る
  def('bubbleswat', 'bubbles', 2800, (K, G, ms) => {
    let s = '';
    [[56, 140], [194, 130], [76, 110]].forEach(([x, y], i) => { s += `<g class="b b${i}">${C(x, y, 18, '#dff3ff', 2.5, ' opacity=".9"')}<path d="M${x - 6} ${y - 5} q3 -4 7 -4" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g>`; });
    B(K, 'bubble', s);
    w(K, ms, 'ぱちん', 0, 30, 0.3, '#8fd0ff');
    w(K, ms, 'ぱちん', 1, 64, 0.55, '#c9a7ff');
    w(K, ms, 'ぱちん', 0, 90, 0.78, '#ff9fbb');
  });
  // くつしたを、うしろ足でげしげし
  def('kicktoy', 'sockhold', 2400, (K, G, ms) => {
    B(K, 'kick', P('M52 178 l-16 4 M54 192 l-18 2 M188 178 l16 4 M186 192 l18 2', 'none', 2.6));
    K.puffs(G.cx, G.y + G.h, 4, ms * 0.25, 60);
    w(K, ms, 'ゲシゲシゲシ', 0, 30, 0.18, '#ffa95e', 22);
  });
  // ティッシュを、ぜんぶ出す
  def('tissue', 'tissue', 2800, (K, G, ms) => {
    let s = '';
    for (let i = 0; i < 5; i++) s += `<g class="t" style="--x:${[-90, 70, -40, 100, -10][i]}px;--r:${[-40, 50, -20, 30, 10][i]}deg;animation-delay:${d(ms, 0.12 + i * 0.13)}">${P('M112 60 q8 -14 18 -2 q-2 10 -8 14 q-8 0 -10 -12 Z', '#fff', 2.4)}</g>`;
    B(K, 'tis', s);
    w(K, ms, 'シュッ シュッ', 0, 30, 0.14, '#fff', 22);
    w(K, ms, 'ぜんぶ', 1, 70, 0.76, '#ff9fbb');
  });
  // 背中をまるめて、横っとび
  def('sidehop', 'stand', 2400, (K, G, ms) => {
    w(K, ms, 'ぴょこ', 0, 30, 0.12, '#8fe8c8');
    w(K, ms, 'ぴょこ', 1, 60, 0.32, '#8fe8c8');
    w(K, ms, 'ぴょこ?', 0, 90, 0.6, '#ffd94a');
  });
  // ねむりながら、じぶんの Z をつかまえる
  def('zzzcatch', 'sleepsit', 3000, (K, G, ms) => {
    B(K, 'zzz', `<g class="z1">${zz(160, 40, 18)}</g><g class="z2">${zz(170, 30, 24)}</g><g class="z3">${zz(176, 20, 30)}</g><g class="z4">${zz(160, 40, 16)}</g>`);
    w(K, ms, 'パクッ', 1, 50, 0.52, '#ffd94a', 28);
    w(K, ms, 'もぐもぐ', 0, 80, 0.66, '#ff9fbb', 22);
  });
  // たんぽぽをかいだら、わた毛がとんでいく
  def('dandelion', 'smell', 2600, (K, G, ms) => {
    let s = `<g class="h">${C(121, 96, 16, '#fff', 2.4, ' stroke-dasharray="4 3"')}</g>`;
    for (let i = 0; i < 8; i++) s += `<g class="s" style="--x:${30 + i * 16}px;--y:${-40 - (i % 3) * 30}px;animation-delay:${d(ms, 0.42 + i * 0.03)}"><path d="M121 98 l6 -8 m-4 -3 l4 3 l4 -3" fill="none" ${ink(1.6)}/></g>`;
    B(K, 'dande', s);
    w(K, ms, 'くんくん', 0, 30, 0.08, '#8fe8c8');
    w(K, ms, 'ふわ〜', 1, 60, 0.46, '#fff');
  });
  // たなに飛びのろうとして、届かない（何もなかったことにする）
  def('missjump', 'groom', 3000, (K, G, ms) => {
    S(K, 'shelf', P('M196 -4 L300 -4 L300 8 L196 8 Z', '#f1d9a0'), 1);
    w(K, ms, 'ピョン', 0, 30, 0.14, '#8fd0ff');
    w(K, ms, 'ずるっ', 1, 60, 0.36, '#ffa95e');
    w(K, ms, 'ペロペロ', 0, 90, 0.62, '#ff9fbb', 22);
  });
  // 毛布の中で、もぞもぞ
  def('burrow', 'curlblanket', 2800, (K, G, ms) => {
    w(K, ms, 'もぞもぞ', 0, 30, 0.12, '#ff9fbb');
    w(K, ms, 'もぞ…', 1, 64, 0.5, '#c9a7ff');
  });
  // 飛んでいる虫を、目で追う
  def('flywatch', 'gaze', 3000, (K, G, ms) => {
    S(K, 'fly', `<g class="f"><g class="w">${P('M38 -32 q-10 -18 2 -18 q6 6 0 18 Z M40 -32 q12 -14 18 -2 q-6 6 -18 2 Z', '#dff3ff', 2)}</g>${C(40, -27, 7, INK, 2.4, ' stroke="#fff"')}</g>`, 4);
    w(K, ms, 'ブーン', 0, 30, 0.08, '#cfd6e6');
    w(K, ms, 'ブ…', 1, 70, 0.84, '#cfd6e6');
  });

  // ======================= はんのう =======================
  // 草いっぽんの後ろにかくれる（まるみえ）
  def('nothinghide', 'sneak', 2800, (K, G, ms) => {
    S(K, 'grass', `<g class="g">${P('M100 196 Q96 120 110 40 Q104 120 108 196 Z', '#8fe8c8', 2.6)}</g>`, 4);
    w(K, ms, 'そろり', 0, 30, 0.08, '#8fe8c8');
    w(K, ms, 'まるみえ', 1, 70, 0.62, '#ff9fbb');
  });
  // じぶんの影におどろく
  def('ownshadow', 'freeze', 2600, (K, G, ms) => {
    S(K, 'shadow', '<ellipse class="s" cx="120" cy="194" rx="64" ry="9" fill="#2b2b2b" opacity=".28"/>', 1);
    w(K, ms, 'ぬっ', 0, 30, 0.1, '#c9a7ff');
    w(K, ms, 'ひゃっ', 1, 60, 0.3, '#ff6b6b', 28);
  });
  // 窓の鳥に、カカカ
  def('chirp', 'birdwatch', 2800, (K, G, ms) => {
    B(K, 'notes', `<g class="n">${T(176, 50, '♪', 20)}</g><g class="n n2">${T(196, 40, '♪', 16)}</g>`);
    w(K, ms, 'ケケケケ', 0, 30, 0.14, '#8fd0ff');
    w(K, ms, 'カカカッ', 1, 64, 0.44, '#8fd0ff');
  });
  // うしろにきゅうり → まっすぐ上に跳ぶ
  def('cucumber', 'upright', 2600, (K, G, ms) => {
    S(K, 'kyuuri', `<g class="k">${P('M150 194 Q148 180 166 178 L224 176 Q236 178 232 190 Q228 196 214 196 L164 198 Q150 198 150 194 Z', '#a8dc8a')}<path d="M170 186 h2 M186 184 h2 M202 186 h2 M216 184 h2" ${ink(2)}/></g>`, 1);
    w(K, ms, 'ビョーン!', 0, 30, 0.34, '#8fe8c8', 30);
    w(K, ms, 'きゅうり', 1, 80, 0.72, '#a8dc8a', 22);
  });
  // カサッという音に、そーっと近づく
  def('rustle', 'stare', 2600, (K, G, ms) => {
    S(K, 'bag', `<g class="b">${P('M-30 196 L-24 140 L18 140 L24 196 Z', '#e8c48a')}${P('M-24 140 l8 8 l8 -8 l8 8 l8 -8 l8 8', 'none', 2.4)}</g>`, 4);
    B(K, 'excl', P('M80 30 l-8 -14 M92 22 l-2 -16 M152 22 l2 -16 M164 30 l8 -14', 'none', 3));
    w(K, ms, 'カサッ', 0, 30, 0.06, '#ffa95e', 28);
    w(K, ms, 'じりじり', 1, 70, 0.4, '#cfd6e6', 22);
  });
  // においをかいで、口があいたまま止まる
  def('stinkface', 'nyaa', 2600, (K, G, ms) => {
    S(K, 'sock', `${P('M190 150 L210 150 L210 178 Q212 196 192 196 L178 196 Q170 186 180 182 L190 180 Z', '#cfd6e6')}<g class="v">${P('M186 140 q-6 -8 0 -16 q6 -8 0 -16 M200 138 q-6 -8 0 -16 q6 -8 0 -16', 'none', 4, ' stroke="#a8dc8a"')}</g>`, 4);
    w(K, ms, 'くんくん', 0, 30, 0.08, '#8fe8c8');
    w(K, ms, 'ムワッ', 1, 64, 0.34, '#a8dc8a', 28);
    w(K, ms, '……', 0, 90, 0.66, '#fff');
  });
  // 頭にしずく、ぴちょん → ぶるぶる
  def('plip', 'sit', 2400, (K, G, ms) => {
    B(K, 'drop', `<g class="d">${P('M121 20 Q130 34 121 40 Q112 34 121 20 Z', '#8fd0ff', 2.4)}</g><g class="sp">${P('M104 50 l-8 -6 M121 44 l0 -10 M138 50 l8 -6', 'none', 2.6)}</g>`);
    w(K, ms, 'ぴちょん', 0, 30, 0.22, '#8fd0ff');
    w(K, ms, 'ブルブル', 1, 64, 0.5, '#fff');
  });
  // 鼻でさわったら、静電気
  def('staticzap', 'stand', 2600, (K, G, ms) => {
    S(K, 'can', `${P('M14 112 L44 112 L44 168 L14 168 Z', '#dfe6f2')}<path d="M14 120 h30 M14 160 h30" ${ink(2)}/><g class="z">${P('M58 74 L46 96 L56 96 L42 122 L68 92 L58 92 L68 74 Z', '#ffd94a', 2.2)}</g>`, 4);
    let fur = '';
    for (let i = 0; i < 18; i++) { const a = Math.PI * 2 * i / 18, c = Math.cos(a), s = Math.sin(a); fur += `M${(130 + c * 78).toFixed(0)} ${(120 + s * 66).toFixed(0)} l${(c * 10).toFixed(0)} ${(s * 10).toFixed(0)} `; }
    B(K, 'fur', P(fur, 'none', 3));
    w(K, ms, 'パチッ!', 0, 30, 0.34, '#ffd94a', 30);
  });
  // なにもないところを、じーっと目で追う
  def('nothingthere', 'stare', 3200, (K, G, ms) => {
    S(K, 'trail', `<path class="p" d="M-20 30 Q60 -30 120 10 T 260 20" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" opacity=".6"/>`, 1);
    w(K, ms, 'じーっ', 0, 30, 0.12, '#cfd6e6');
    w(K, ms, '…?', 1, 70, 0.8, '#fff', 28);
  });
  // ピンポーン → 平たくなって下がる
  def('doorbell', 'komari', 2600, (K, G, ms) => {
    B(K, 'sweat', `<g class="s">${P('M168 44 Q176 58 168 64 Q160 58 168 44 Z', '#8fd0ff', 2.2)}</g>`);
    w(K, ms, 'ピンポーン', 0, 30, 0.04, '#ffd94a', 26);
    w(K, ms, 'ササッ', 1, 70, 0.3, '#cfd6e6');
  });
  // 舌をしまい忘れる
  def('blep', 'stare', 2400, (K, G, ms) => {
    B(K, 'tongue', `<g class="t">${P('M116 104 L126 104 L126 110 Q121 117 116 110 Z', '#f2a7b2', 1.8)}</g>`);
    w(K, ms, 'ちょろっ', 1, 50, 0.24, '#ff9fbb');
  });
  // 鼻にちょうちょがとまって、より目
  def('crosseye', 'stare', 3000, (K, G, ms) => {
    B(K, 'bfly', `<g class="f"><g class="w">${P('M121 98 q-26 -28 -28 -2 q2 12 28 2 Z M121 98 q26 -28 28 -2 q-2 12 -28 2 Z', '#ffd94a', 2.2)}</g><path d="M121 92 v10" ${ink(2.4)}/></g><g class="e"><circle cx="105" cy="88" r="4.5" fill="${INK}"/><circle cx="137" cy="88" r="4.5" fill="${INK}"/></g>`);
    w(K, ms, 'ひらひら', 0, 30, 0.08, '#ffd94a');
    w(K, ms, 'じっ…', 1, 70, 0.5, '#fff');
  });
  // ころんと転がって、おなかを見せる
  def('bellyshow', 'bellynap', 2800, (K, G, ms) => {
    let s = '';
    [[110, 90], [140, 70], [170, 92]].forEach(([x, y], i) => { s += `<g class="h" style="animation-delay:${d(ms, 0.3 + i * 0.15)}"><g transform="translate(${x} ${y})">${heart()}</g></g>`; });
    B(K, 'hearts', s);
    w(K, ms, 'ごろーん', 0, 30, 0.08, '#ff9fbb');
    w(K, ms, 'どうぞ', 1, 70, 0.56, '#ffd94a');
  });

  // ======================= ねむり =======================
  // すわったまま、こっくり…ハッ
  def('nodoff', 'sleepsit', 3200, (K, G, ms) => {
    w(K, ms, 'こっくり…', 0, 30, 0.12, '#c9a7ff', 22);
    w(K, ms, 'ハッ!', 1, 60, 0.42, '#ffd94a', 30);
    w(K, ms, 'こっくり…', 0, 90, 0.7, '#c9a7ff', 22);
  });
  // 夢を見て、ピクッ
  def('dreamtwitch', 'curl', 3000, (K, G, ms) => {
    B(K, 'dream', `<g class="d">${C(80, 72, 4, '#fff', 2)}${C(92, 56, 7, '#fff', 2.4)}${P('M100 40 Q96 10 124 12 Q140 -6 160 10 Q186 8 182 32 Q192 54 166 56 Q150 70 128 58 Q100 64 100 40 Z', '#fff')}<g class="fi">${P('M124 34 Q138 22 152 34 Q138 46 124 34 Z M152 34 l10 -8 l0 16 Z', '#8fd0ff', 2.2)}<circle cx="132" cy="32" r="1.8" fill="${INK}"/></g></g>`);
    w(K, ms, 'ピクッ', 0, 30, 0.24, '#fff');
    w(K, ms, 'ピクピクッ', 1, 70, 0.66, '#fff', 22);
  });
  // 前足をしまって、香箱になる
  def('pawtuck', 'loaf', 2400, (K, G, ms) => {
    B(K, 'paws', `<g class="p">${P('M92 196 q0 -12 12 -12 q12 0 12 12 Z M126 196 q0 -12 12 -12 q12 0 12 12 Z', '#fffdf8', 3)}</g>`);
    K.stars(5, ms * 0.3, [30, 70, 40, 60]);
    w(K, ms, 'ごそごそ', 0, 30, 0.1, '#ffa95e');
    w(K, ms, 'スッ', 1, 70, 0.6, '#fff', 28);
  });
  // ねたまま、クッションからずり落ちる
  def('cushionslide', 'flatsleep', 3200, (K, G, ms) => {
    S(K, 'cushion', P('M60 170 Q56 150 90 150 L200 150 Q232 150 228 170 Q232 186 200 186 L90 186 Q56 188 60 170 Z', '#ff9fbb'), 1);
    w(K, ms, 'ずる…ずる…', 0, 30, 0.2, '#ff9fbb', 22);
    w(K, ms, 'ぽてっ', 1, 70, 0.74, '#ffd94a');
  });
  // はなちょうちん
  def('snotbubble', 'flatsleep', 3000, (K, G, ms) => {
    B(K, 'snot', `<g class="b">${C(46, 152, 9, '#dff3ff', 2.2, ' opacity=".9"')}<path d="M41 148 q2 -3 5 -3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`);
    w(K, ms, 'パチン', 0, 40, 0.84, '#8fd0ff', 28);
  });
  // ねごと
  def('sleeptalk', 'bellynap', 2800, (K, G, ms) => {
    B(K, 'talk', `<g class="t">${P('M20 60 Q20 40 50 40 L96 40 Q120 40 118 60 Q118 78 96 78 L60 78 L44 92 L48 78 Q20 78 20 60 Z', '#fff', 2.6)}${T(36, 66, 'もにょ', 18, INK)}</g>`);
    w(K, ms, 'もにょもにょ', 1, 40, 0.5, '#c9a7ff', 22);
  });
  // ねがえり（ごろん、ごろん）
  def('sleeprollover', 'curl', 2800, (K, G, ms) => {
    w(K, ms, 'ごろん', 0, 30, 0.28, '#ffa95e');
    w(K, ms, 'ごろん', 1, 70, 0.74, '#ffa95e');
  });
  // まぶしくて、顔をかくす
  def('toobright', 'hide', 2800, (K, G, ms) => {
    let r = '';
    for (let i = 0; i < 10; i++) { const a = Math.PI * 2 * i / 10; r += `M${(250 + Math.cos(a) * 30).toFixed(0)} ${(-40 + Math.sin(a) * 30).toFixed(0)} l${(Math.cos(a) * 16).toFixed(0)} ${(Math.sin(a) * 16).toFixed(0)} `; }
    S(K, 'sun', `<path class="b" d="M230 -20 L60 196 L200 196 Z" fill="#fff3a0" opacity=".7"/><g class="s">${P(r, 'none', 3)}${C(250, -40, 22, '#ffd94a')}</g>`, 1);
    w(K, ms, 'ピカー', 0, 30, 0.12, '#ffd94a', 28);
    w(K, ms, 'まぶし', 1, 70, 0.46, '#fff');
  });
  // ひつじを数える（夢の中）
  def('countsheep', 'curl', 3200, (K, G, ms) => {
    let s = '';
    for (let i = 0; i < 3; i++) s += `<g class="h" style="animation-delay:${d(ms, 0.08 + i * 0.26)}">${P('M200 60 q-4 -10 6 -10 q4 -8 12 -2 q10 -4 12 6 q8 6 0 12 q-2 8 -12 6 q-8 6 -14 -2 q-8 -2 -4 -10 Z', '#fff', 2.4)}${C(198, 58, 5, INK, 2)}<path d="M208 68 v8 M222 68 v8" ${ink(2.4)}/></g>`;
    B(K, 'sheep', s);
    ['いっぴき', 'にひき', 'さんびき'].forEach((t, i) => w(K, ms, t, i % 2, 30 + i * 26, 0.2 + i * 0.26, '#fff', 22));
  });
  // ひだまりが動くので、ついていく
  def('sunspot', 'sunflat', 3200, (K, G, ms) => {
    S(K, 'spot', '<ellipse class="s" cx="130" cy="190" rx="100" ry="14" fill="#ffe680" opacity=".8"/>', 1);
    w(K, ms, 'ずりずり', 0, 30, 0.34, '#ffd94a');
    w(K, ms, 'ぬくぬく', 1, 70, 0.62, '#ffa95e');
  });
  // 香箱のまま、とろーんと沈む
  def('chinsink', 'stareloaf', 2800, (K, G, ms) => {
    B(K, 'lids', `<g class="l"><ellipse cx="100" cy="131" rx="13" ry="9" fill="#dde2ef"/><ellipse cx="142" cy="131" rx="13" ry="9" fill="#dde2ef"/><path d="M90 131 q10 6 20 0 M132 131 q10 6 20 0" fill="none" ${ink(3)}/></g>${zz(170, 80, 20)}`);
    w(K, ms, 'とろーん', 0, 30, 0.14, '#c9a7ff');
    w(K, ms, 'ぺたっ', 1, 70, 0.6, '#ffd94a');
  });
  // 夢の中で走っている
  def('dreamrun', 'flatsleep', 2800, (K, G, ms) => {
    B(K, 'speed', '<g class="sl">' + P('M200 130 h34 M210 150 h30 M200 170 h40', 'none', 2.6) + '</g>');
    K.puffs(G.x + G.w * 0.9, G.y + G.h * 0.95, 3, ms * 0.3, 20);
    w(K, ms, 'タタタタ', 0, 30, 0.14, '#cfd6e6');
    w(K, ms, 'どこへ', 1, 70, 0.6, '#fff');
  });
  // 起きて、ここどこ？
  def('wakeconfused', 'bedhair', 2600, (K, G, ms) => {
    B(K, 'qq', `<g class="q1">${T(40, 50, '?', 34)}</g><g class="q2">${T(186, 46, '?', 34)}</g>`);
    w(K, ms, 'きょろきょろ', 0, 30, 0.2, '#fff', 22);
  });
})();
