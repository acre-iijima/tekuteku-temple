// 家計簿（かけいぼ）。データは app.js の state.kakeibo に入る（使いはじめたときに作る）。
// state.kakeibo = {
//   entries: [{ id, date: 'YYYY-MM-DD', type: 'out'|'in', amount, cat, memo, created, fixed? }],
//   cats: { out: [{ id, name, icon }], in: [...] },
//   pins: [{ id, type, cat, amount, memo }],        // 📌よく使う
//   fixed: [{ id, name, cat, amount, day }],        // 固定費（毎月◯日に自動で入る）
//   budget: null | 数,                              // 1か月の予算（支出）
//   fixedDone: { 固定費id: 'YYYY-MM' },              // どの月まで入れたか
// }

// ---------- レシートの文字を読む（画面を使わないので、テストからも呼べる） ----------
(function (root) {
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  function norm(s) {
    let t = String(s || '');
    try { t = t.normalize('NFKC'); } catch (e) { /* 古い端末はそのまま */ }
    return t.replace(/\r\n?/g, '\n').replace(/[‐‑‒–—―ー−](?=\d)/g, (c, i, all) => (/\d/.test(all[i - 1] || '') ? '-' : c));
  }
  // 数字のまわりの読みまちがい（O→0、l→1 など）をなおす
  function fixDigits(line) {
    let s = line;
    for (let i = 0; i < 2; i++) {
      s = s.replace(/([\d,¥\\])[Oo〇](?=[\d,\s円]|$)/g, '$10').replace(/(\d)[lI|](?=\d)/g, '$11');
    }
    return s.replace(/(\d)\s*[,.]\s*(\d{3})(?!\d)/g, '$1,$2');
  }
  // 1行から金額らしい数を取り出す（「5点」「8%」などは除く）
  function amountsIn(line) {
    const s = fixDigits(line);
    const out = [];
    const re = /([¥\\])?\s*(\d{1,3}(?:[,.]\d{3})+|\d+)(?!\d)\s*(円|点|個|%|件|品|コ|g|kg|ml|L|枚|本|回|日|月|年|時|分|:)?/gi;
    let m;
    while ((m = re.exec(s))) {
      const unit = m[3];
      if (unit && unit !== '円') continue;
      const before = s.slice(0, m.index), after = s.slice(re.lastIndex);
      if (/\d\s*[:\/\-]$/.test(before) || /^\s*\//.test(after) || /^-\d/.test(after)) continue; // 時刻・日付・電話番号
      const n = parseInt(m[2].replace(/[,.]/g, ''), 10);
      if (!Number.isFinite(n) || n <= 0 || n > 9999999) continue;
      out.push({ n, yen: !!m[1] || unit === '円' });
    }
    return out;
  }
  const hasNum = (line) => /\d/.test(fixDigits(line));
  // 金額だけの行（「¥1,280」「1280円」「*1,280」など）
  const amountOnly = (line) => {
    const s = fixDigits(line).replace(/\s/g, '');
    return /^[*※#]?[¥\\]?\d{1,3}(?:,\d{3})+円?$|^[*※#]?[¥\\]?\d+円?$/.test(s) ? amountsIn(s)[0] || null : null;
  };
  const compact = (line) => line.replace(/\s+/g, '');
  const EXCLUDE = /小計|預|釣|おつり|対象|消費税|内税|外税|税額|税等|税率|点数|ポイント|値引|割引|引き|クーポン|残高|現金|^釣|ﾎﾟｲﾝﾄ|POINT|CHANGE|CASH|SUBTOTAL|TAX/i;
  function priority(c) {
    if (EXCLUDE.test(c) && !/税込合計|合計\(税込\)|合計税込/.test(c)) return 0;
    if (/合計|総計|TOTAL|お?買い?上げ?(金額|計|額)|ご?請求|お会計|会計金額|税込計/i.test(c)) return 3;
    if (/お?支払|支払い?金額|ご利用金?額|クレジット|電子マネー|PayPay|交通系|QUICPay|Suica|PASMO|カード/i.test(c)) return 2;
    if (/計/.test(c)) return 1;
    return 0;
  }
  function pickFrom(list) {
    if (!list.length) return null;
    const yen = list.filter((x) => x.yen);
    return (yen.length ? yen : list)[(yen.length ? yen : list).length - 1].n;
  }

  function findTotal(lines) {
    const cands = [];
    // ラベルと金額が別々の行にまとめて出たとき（文字の読み取りで、列ごとに並ぶことがある）
    const labelBlocks = [];
    for (let i = 0; i < lines.length;) {
      if (!hasNum(lines[i])) {
        let j = i;
        while (j < lines.length && !hasNum(lines[j])) j++;
        let k = j;
        while (k < lines.length && amountOnly(lines[k])) k++;
        if (k - j >= 2 && j - i >= 2) labelBlocks.push({ ls: i, le: j, vs: j, ve: k });
        i = Math.max(j, i + 1);
      } else i++;
    }
    const blockValue = (idx) => {
      for (const b of labelBlocks) {
        if (idx < b.ls || idx >= b.le) continue;
        const nl = b.le - b.ls, nv = b.ve - b.vs;
        // 数がそろっていれば先頭から、そろっていなければ後ろから合わせる
        const off = nv === nl ? idx - b.ls : nv - (b.le - idx);
        const v = off >= 0 && off < nv ? amountOnly(lines[b.vs + off]) : null;
        if (v) return v.n;
      }
      return null;
    };
    lines.forEach((line, i) => {
      const c = compact(line);
      const p = priority(c);
      if (!p) return;
      let n = pickFrom(amountsIn(line.replace(/^.*?(合計|計|TOTAL)/i, '')));
      if (n == null) n = pickFrom(amountsIn(line));
      if (n == null) {
        // 次の行（または次の次）が金額だけなら、それ
        for (let j = i + 1; j <= i + 2 && j < lines.length; j++) {
          const a = amountOnly(lines[j]);
          if (a) { n = a.n; break; }
          if (hasNum(lines[j]) || priority(compact(lines[j])) || EXCLUDE.test(compact(lines[j]))) break;
        }
      }
      if (n == null) n = blockValue(i);
      if (n != null) cands.push({ p, n, i });
    });
    if (cands.length) {
      const top = Math.max(...cands.map((x) => x.p));
      return Math.max(...cands.filter((x) => x.p === top).map((x) => x.n));
    }
    // ことばが読めなかったとき：お預り − お釣り ＝ 合計 になる組を探す
    const all = [];
    lines.forEach((line) => {
      if (/TEL|電話|FAX|登録番号|No\.?\d|\d{2,4}-\d{2,4}-\d{3,4}/i.test(line)) return;
      if (/(20\d{2}|令和|R\d)\s*[年\/.\-]/.test(line)) return;
      amountsIn(line).forEach((a) => all.push({ ...a, ex: EXCLUDE.test(compact(line)) }));
    });
    const nums = [...new Set(all.map((x) => x.n))].sort((a, b) => b - a);
    for (const a of nums) for (const b of nums) {
      if (b >= a) continue;
      const c = a - b;
      if (c !== b && nums.includes(c) && c > 0) return c;
    }
    const yen = all.filter((x) => x.yen && !x.ex);
    if (yen.length) return Math.max(...yen.map((x) => x.n));
    return null;
  }

  function validDate(y, m, d, today) {
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const diff = (dt - t0) / 86400000;
    if (diff > 1 || diff < -400) return null;
    return ymd(dt);
  }
  function findDate(text, today) {
    const t = text;
    const S = '\\s*[年\\/.\\-]\\s*';
    const M = '\\s*[月\\/.\\-]\\s*';
    const tries = [
      [new RegExp(`(20\\d{2})${S}(\\d{1,2})${M}(\\d{1,2})`, 'g'), (m) => [+m[1], +m[2], +m[3]]],
      [new RegExp(`(?:令和|R)\\s*(元|\\d{1,2})${S}(\\d{1,2})${M}(\\d{1,2})`, 'gi'), (m) => [2018 + (m[1] === '元' ? 1 : +m[1]), +m[2], +m[3]]],
      [new RegExp(`(?:^|[^\\d])(\\d{2})${S}(\\d{1,2})${M}(\\d{1,2})(?!\\d)`, 'g'), (m) => [2000 + +m[1], +m[2], +m[3]]],
      [new RegExp(`(?:^|[^\\d])(\\d{1,2})\\s*年\\s*(\\d{1,2})\\s*月\\s*(\\d{1,2})`, 'g'), (m) => [2018 + +m[1], +m[2], +m[3]]],
    ];
    for (const [re, f] of tries) {
      for (const m of t.matchAll(re)) {
        const [y, mo, d] = f(m);
        const v = validDate(y, mo, d, today);
        if (v) return v;
      }
    }
    for (const m of t.matchAll(/(?:^|[^\d])(\d{1,2})\s*月\s*(\d{1,2})\s*日/g)) {
      const v = validDate(today.getFullYear(), +m[1], +m[2], today) || validDate(today.getFullYear() - 1, +m[1], +m[2], today);
      if (v) return v;
    }
    return null;
  }

  const SKIP_STORE = /領収|レシート|receipt|明細|いらっしゃいませ|ありがと|毎度|ようこそ|ご来店|登録番号|適格|TEL|電話|FAX|〒|営業時間|レジ|責任者|担当|店番|取引|お客様|伝票|再発行|控え|www\.|http|\.com|\.jp|@|ご利用|お問い?合/i;
  function findStore(lines) {
    const cands = [];
    for (let i = 0; i < Math.min(lines.length, 10); i++) {
      const raw = lines[i];
      const clean = raw.replace(/[【】\[\]「」『』<>()（）*＊=_~|#◆◇■□●○★☆]/g, ' ').replace(/\s+/g, ' ').trim();
      const letters = (clean.match(/[ぁ-んァ-ヶー一-龠々A-Za-z]/g) || []).length;
      const digits = (clean.match(/\d/g) || []).length;
      if (letters < 2 || digits > letters) continue;
      if (SKIP_STORE.test(clean)) continue;
      if (/(都|道|府|県|市|区|町|村|郡).*\d|\d+-\d+/.test(clean) || (/丁目|番地/.test(clean) && !/店$/.test(clean))) continue;
      if (/(20\d{2}|令和|R\d)\s*[年\/.\-]|\d+\s*月\s*\d+\s*日/.test(clean)) continue;
      if (priority(compact(clean)) || /[¥\\]\s*\d/.test(clean)) continue;
      cands.push({ i, s: clean });
      if (cands.length >= 2) break;
    }
    if (!cands.length) return '';
    let s = cands[0].s;
    const b = cands[1];
    if (b && b.i === cands[0].i + 1 && /店$/.test(b.s) && b.s.length <= 12 && !/店$/.test(s)) s += ' ' + b.s;
    return s.slice(0, 30);
  }

  const FOOD = /スーパー|コンビニ|セブン|イレブン|ファミリーマート|ファミマ|ローソン|ミニストップ|デイリーヤマザキ|イオン|まいばすけっと|西友|イトーヨーカドー|ヨーカドー|マルエツ|サミット|オーケー|OKストア|業務スーパー|成城石井|いなげや|ヤオコー|ベルク|ライフ|東急ストア|ピーコック|生協|コープ|マックスバリュ|ポプラ|ニューデイズ|NewDays|FamilyMart|LAWSON|7-ELEVEN/i;

  function parse(text, today) {
    today = today || new Date();
    const t = norm(text);
    const lines = t.split('\n').map((x) => x.trim()).filter((x) => x && !/^[-=_*.・\s|]+$/.test(x));
    return {
      amount: findTotal(lines),
      date: findDate(t, today),
      store: findStore(lines),
      catGuess: FOOD.test(t.replace(/\s/g, '')) ? 'food' : null,
    };
  }
  root.KakeiboReceipt = { parse };
})(typeof window !== 'undefined' ? window : globalThis);

// ---------- 家計簿の画面 ----------
(function () {
  if (typeof document === 'undefined') return;
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const ym = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  const parseYmd = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  };
  const WD = ['日', '月', '火', '水', '木', '金', '土'];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const yen = (n) => Math.round(n || 0).toLocaleString('ja-JP');
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const COLORS = ['#ff9fbb', '#ffd94a', '#8fe8c8', '#8fd0ff', '#ffa95e', '#c9b6ff', '#b4ec9a', '#ffb3a1', '#9fe6ee', '#f2c4ff', '#e3d6b5', '#d1e98a'];

  // 最初のカテゴリ
  const DEFAULT_CATS = {
    out: [
      { id: 'food', name: '食費', icon: '🍙' },
      { id: 'eatout', name: '外食', icon: '🍜' },
      { id: 'snack', name: 'お菓子', icon: '🍪' },
      { id: 'daily', name: '日用品', icon: '🧻' },
      { id: 'transport', name: '交通', icon: '🚃' },
      { id: 'medical', name: '医療', icon: '💊' },
      { id: 'utility', name: '光熱費', icon: '💡' },
      { id: 'phone', name: '通信', icon: '📱' },
      { id: 'home', name: '住まい', icon: '🏠' },
      { id: 'other', name: 'その他', icon: '📦' },
    ],
    in: [
      { id: 'salary', name: '給料', icon: '💰' },
      { id: 'in-other', name: 'その他', icon: '✨' },
    ],
  };
  const copyCats = () => JSON.parse(JSON.stringify(DEFAULT_CATS));

  let App = null; // app.js からもらう { state, save, toast, openSheet, closeSheet, cheer }
  // 家計簿のデータ。create が false なら、まだ使っていない人の記録には何も足さない
  function kk(create = true) {
    const s = App.state;
    if (!s.kakeibo || typeof s.kakeibo !== 'object') {
      if (!create) return { entries: [], cats: copyCats(), pins: [], fixed: [], budget: null, fixedDone: {} };
      s.kakeibo = { catsV: CATS_V };
    }
    const k = s.kakeibo;
    if (!Array.isArray(k.entries)) k.entries = [];
    if (!k.cats || typeof k.cats !== 'object') k.cats = copyCats();
    if (!Array.isArray(k.cats.out) || !k.cats.out.length) k.cats.out = copyCats().out;
    if (!Array.isArray(k.cats.in) || !k.cats.in.length) k.cats.in = copyCats().in;
    if (!Array.isArray(k.pins)) k.pins = [];
    if (!Array.isArray(k.fixed)) k.fixed = [];
    if (!(k.budget > 0)) k.budget = null;
    if (!k.fixedDone || typeof k.fixedDone !== 'object') k.fixedDone = {};
    if ((k.catsV || 1) < CATS_V) migrateCats(k);
    return k;
  }
  // カテゴリの入れかえ（v2：趣味🎨 → お菓子🍪）。1回だけ行う（あとで消したお菓子を、また足したりしない）
  const CATS_V = 2;
  function migrateCats(k) {
    const out = k.cats.out;
    if (!out.some((c) => c.id === 'snack')) {
      const snack = { id: 'snack', name: 'お菓子', icon: '🍪' };
      const hi = out.findIndex((c) => c.id === 'hobby');
      const used = (id) => k.entries.some((e) => e.cat === id) || k.pins.some((p) => p.cat === id) || k.fixed.some((f) => f.cat === id);
      if (hi >= 0 && !used('hobby')) out.splice(hi, 1); // 使っていない「趣味」は外す
      const ei = out.findIndex((c) => c.id === 'eatout');
      out.splice(ei >= 0 ? ei + 1 : Math.min(2, out.length), 0, snack);
    }
    k.catsV = CATS_V;
  }
  const save = () => App.save();
  function catOf(id, k = kk(false)) {
    return k.cats.out.find((c) => c.id === id) || k.cats.in.find((c) => c.id === id) || { id, name: '（なし）', icon: '❔' };
  }
  const typeOfCat = (id, k = kk(false)) => (k.cats.in.some((c) => c.id === id) ? 'in' : 'out');
  function colorOf(id, k = kk(false)) {
    const i = k.cats.out.findIndex((c) => c.id === id);
    return COLORS[(i < 0 ? k.cats.in.findIndex((c) => c.id === id) + 3 : i) % COLORS.length];
  }
  function monthTotals(key, k = kk(false)) {
    let out = 0, inc = 0;
    const byCat = {};
    k.entries.forEach((e) => {
      if (!e.date || e.date.slice(0, 7) !== key) return;
      if (e.type === 'in') inc += e.amount;
      else { out += e.amount; byCat[e.cat] = (byCat[e.cat] || 0) + e.amount; }
    });
    return { out, inc, byCat };
  }
  function dateLabel(s) {
    const d = parseYmd(s);
    if (!d) return '';
    const today = ymd(new Date());
    const y = new Date(); y.setDate(y.getDate() - 1);
    const tag = s === today ? '・今日' : s === ymd(y) ? '・きのう' : '';
    return `${d.getMonth() + 1}月${d.getDate()}日（${WD[d.getDay()]}）${tag}`;
  }

  // 入力の画面の日付（せまくても入るように短く）
  function shortDate(s) {
    const d = parseYmd(s);
    if (!d) return '';
    const y = new Date(); y.setDate(y.getDate() - 1);
    const tag = s === ymd(new Date()) ? '今日' : s === ymd(y) ? 'きのう' : '';
    const yr = d.getFullYear() !== new Date().getFullYear() ? `${d.getFullYear()}/` : '';
    return `${yr}${d.getMonth() + 1}/${d.getDate()}（${WD[d.getDay()]}）${tag ? `<em class="kk-tag">${tag}</em>` : ''}`;
  }

  // ---------- 固定費：その月の日になったら1回だけ入れる ----------
  const addMonths = (key, n) => { const [y, m] = key.split('-').map(Number); return ym(new Date(y, m - 1 + n, 1)); };
  function dueDate(key, day) {
    const [y, m] = key.split('-').map(Number);
    const last = new Date(y, m, 0).getDate();
    return `${key}-${pad(Math.min(day, last))}`;
  }
  function applyFixed() {
    if (!App.state.kakeibo) return 0;
    const k = kk();
    const now = new Date(), today = ymd(now), cur = ym(now);
    let n = 0;
    k.fixed.forEach((f) => {
      if (!(f.amount > 0)) return;
      let from = k.fixedDone[f.id] ? addMonths(k.fixedDone[f.id], 1) : cur;
      if (from < addMonths(cur, -2)) from = addMonths(cur, -2); // 長く開かなかったときも、さかのぼりすぎない
      for (let key = from, guard = 0; key <= cur && guard < 4; key = addMonths(key, 1), guard++) {
        const date = dueDate(key, f.day);
        if (date > today) break;
        const dup = k.entries.some((e) => e.fixed === f.id && e.date.slice(0, 7) === key);
        if (!dup) {
          k.entries.push({ id: uid(), date, type: typeOfCat(f.cat, k), amount: f.amount, cat: f.cat, memo: f.name, created: Date.now(), fixed: f.id });
          n++;
        }
        k.fixedDone[f.id] = key;
      }
    });
    if (n) save();
    return n;
  }

  // ---------- ホームのカード ----------
  function renderCard() {
    const card = $('kakeiboCard');
    if (!card || !App) return;
    applyFixed();
    const k = kk(false);
    const t = monthTotals(ym(new Date()), k);
    $('kkCardOut').textContent = yen(t.out);
    const bar = $('kkCardBar');
    if (k.budget) {
      const left = k.budget - t.out;
      $('kkCardSub').textContent = left >= 0 ? `予算のこり ${yen(left)}円` : `予算より ${yen(-left)}円 多め`;
      bar.hidden = false;
      bar.firstElementChild.style.width = `${Math.max(0, Math.min(100, (left / k.budget) * 100))}%`;
      bar.classList.toggle('over', left < 0);
    } else {
      $('kkCardSub').textContent = k.entries.length ? `今月 ${k.entries.filter((e) => e.date.slice(0, 7) === ym(new Date())).length}件 の記録` : '＋を押して、ひとつ記録してみます';
      bar.hidden = true;
    }
  }

  // ---------- 入力の画面 ----------
  let ed = null; // { id, type, digits, date, memo, cat, guess }
  const MAX_DIGITS = 8;
  function openEntry(opts = {}) {
    const k = kk(false);
    const e = opts.edit;
    ed = e
      ? { id: e.id, type: e.type === 'in' ? 'in' : 'out', digits: String(e.amount || ''), date: e.date, memo: e.memo || '', cat: e.cat, guess: null }
      : { id: null, type: opts.type || 'out', digits: opts.amount ? String(opts.amount) : '', date: opts.date || ymd(new Date()), memo: opts.memo || '', cat: null, guess: opts.guess || null };
    if (ed.guess && !k.cats[ed.type].some((c) => c.id === ed.guess)) {
      const byName = k.cats.out.find((c) => c.name === '食費');
      ed.guess = byName ? byName.id : null;
    }
    $('kkMemo').value = ed.memo;
    renderEntry();
    App.openSheet('kkEntrySheet');
    $('kkEntrySheet').querySelector('.sheet-inner').scrollTop = 0;
  }
  function renderEntry() {
    const k = kk(false);
    const editing = !!ed.id;
    $('kkEntryTitle').textContent = editing ? 'なおす' : '';
    $('kkEntrySheet').classList.toggle('editing', editing);
    $('kkTypeOut').classList.toggle('on', ed.type === 'out');
    $('kkTypeIn').classList.toggle('on', ed.type === 'in');
    $('kkDateText').innerHTML = shortDate(ed.date);
    $('kkDate').value = ed.date;
    const n = +ed.digits || 0;
    $('kkAmount').textContent = yen(n);
    $('kkAmountBox').classList.toggle('empty', !n);
    $('kkAmountBox').classList.toggle('in', ed.type === 'in');
    $('kkClear').hidden = !ed.digits;
    $('kkHint').textContent = editing ? 'カテゴリを押すと、なおして保存します' : (n ? 'カテゴリを押すと、記録します' : '金額を入れて、カテゴリを押します');
    // 📌 よく使う（新しく入れるときだけ）
    const pins = k.pins.filter((p) => p.type === ed.type);
    $('kkPins').hidden = editing || !pins.length;
    $('kkPins').innerHTML = pins.map((p) => {
      const c = catOf(p.cat, k);
      return `<button class="kk-pin" data-pin="${esc(p.id)}"><span class="kk-pin-i">${esc(c.icon)}</span>${esc(p.memo || c.name)}<b>${yen(p.amount)}円</b></button>`;
    }).join('');
    $('kkPinLabel').hidden = editing || !pins.length;
    $('kkCats').innerHTML = k.cats[ed.type].map((c) =>
      `<button class="kk-cat${c.id === ed.cat ? ' cur' : ''}${c.id === ed.guess ? ' guess' : ''}" data-cat="${esc(c.id)}" style="--cc:${colorOf(c.id, k)}">` +
      `<span class="kk-cat-i">${esc(c.icon)}</span><span class="kk-cat-n">${esc(c.name)}</span></button>`).join('');
    const inList = editing && k.pins.some((p) => samePin(p, ed));
    $('kkPinThis').classList.toggle('on', inList);
    $('kkPinThis').setAttribute('aria-label', inList ? 'よく使うから外す' : 'よく使うに入れる');
  }
  const samePin = (p, x) => p.type === x.type && p.cat === x.cat && p.amount === (+x.amount || +x.digits) && (p.memo || '') === (x.memo || '');
  function press(key) {
    if (key === 'back') ed.digits = ed.digits.slice(0, -1);
    else if (key === 'clear') ed.digits = '';
    else {
      const next = (ed.digits + key).replace(/^0+/, '');
      if (next.length <= MAX_DIGITS) ed.digits = next;
    }
    renderEntry();
  }
  function shakeAmount() {
    const b = $('kkAmountBox');
    b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
    App.toast('先に金額を入れてください');
  }
  function saveEntry(catId) {
    const amount = +ed.digits || 0;
    if (!amount) { shakeAmount(); return; }
    const k = kk();
    ed.memo = $('kkMemo').value.trim().slice(0, 40);
    const date = parseYmd(ed.date) ? ed.date : ymd(new Date());
    if (ed.id) {
      const e = k.entries.find((x) => x.id === ed.id);
      if (e) Object.assign(e, { date, type: ed.type, amount, cat: catId, memo: ed.memo });
      save();
      App.closeSheet($('kkEntrySheet'));
      renderMain();
      App.toast('なおしました');
      return;
    }
    const e = { id: uid(), date, type: ed.type, amount, cat: catId, memo: ed.memo, created: Date.now() };
    k.entries.push(e);
    afterAdd(e);
  }
  // 記録したあと：てんぷるがひとこと
  let pendingLine = null;
  function afterAdd(e) {
    save();
    const M = window.Messages || {};
    const pool = (e.type === 'in' && M.kakeiboIn && M.kakeiboIn.length ? M.kakeiboIn : M.kakeibo) || ['……記録、おつかれさまです'];
    pendingLine = pick(pool);
    const c = catOf(e.cat);
    const mainOpen = !$('kakeiboSheet').hidden;
    if (!$('kkEntrySheet').hidden) App.closeSheet($('kkEntrySheet'));
    renderMain();
    if (mainOpen) {
      App.toast(pendingLine);
    } else {
      App.toast(`${c.icon} ${yen(e.amount)}円 を記録しました`);
      if (App.cheer) setTimeout(() => { try { App.cheer(); } catch (err) { /* 動かなくても記録はできている */ } }, 200);
    }
  }
  // ホームに戻ったときに、ふきだしで言う（シートが開いているあいだは待つ）
  function takeLine() {
    if (!pendingLine || document.querySelector('.sheet:not([hidden])')) return null;
    const l = pendingLine;
    pendingLine = null;
    return l;
  }

  // ---------- 家計簿のシート（まとめ・一覧・設定） ----------
  let month = new Date(); month.setDate(1);
  // 見る期間：'week'（月〜日）・'month'・'range'（えらんだ日から日まで）
  const VIEW_KEY = 'tekuteku-kakeibo-view';
  let mode = 'month';
  try { const v = localStorage.getItem(VIEW_KEY); if (v === 'week' || v === 'month' || v === 'range') mode = v; } catch (e) { /* なし */ }
  const mondayOf = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  let weekStart = mondayOf(new Date());
  let range = null; // { from, to }
  const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
  const daysBetween = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 86400000);
  const md = (s) => { const d = parseYmd(s); return `${d.getMonth() + 1}/${d.getDate()}`; };
  function defaultRange() {
    const t = new Date();
    return { from: `${ym(t)}-01`, to: ymd(t) };
  }
  // いまの期間と、くらべる期間
  function period() {
    if (mode === 'week') {
      const from = ymd(weekStart), to = addDays(from, 6);
      const thisWeek = from === ymd(mondayOf(new Date()));
      return { from, to, label: `${md(from)}〜${md(to)}`, sub: thisWeek ? '今週' : '', prev: { from: addDays(from, -7), to: addDays(from, -1) }, prevLabel: '先週', unit: 'この週', nav: true };
    }
    if (mode === 'range') {
      if (!range) range = defaultRange();
      const n = daysBetween(range.from, range.to) + 1;
      return { from: range.from, to: range.to, label: `${md(range.from)}〜${md(range.to)}`, sub: `${n}日間`, prev: { from: addDays(range.from, -n), to: addDays(range.from, -1) }, prevLabel: `その前の${n}日間`, unit: 'この期間', nav: false, n };
    }
    const key = ym(month);
    const last = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const pk = addMonths(key, -1);
    return { from: `${key}-01`, to: `${key}-${pad(last)}`, label: `${month.getFullYear()}年${month.getMonth() + 1}月`, sub: '', prev: { from: `${pk}-01`, to: dueDate(pk, 31) }, prevLabel: `先月（${+pk.slice(5)}月）`, unit: 'この月', nav: true };
  }
  function totals(from, to, k) {
    let out = 0, inc = 0;
    const byCat = {}, byDay = {};
    k.entries.forEach((e) => {
      if (!e.date || e.date < from || e.date > to) return;
      if (e.type === 'in') inc += e.amount;
      else { out += e.amount; byCat[e.cat] = (byCat[e.cat] || 0) + e.amount; byDay[e.date] = (byDay[e.date] || 0) + e.amount; }
    });
    return { out, inc, byCat, byDay };
  }
  function setMode(m) {
    mode = m;
    try { localStorage.setItem(VIEW_KEY, m); } catch (e) { /* なし */ }
    renderMain();
  }
  function movePeriod(dir) {
    if (mode === 'week') weekStart.setDate(weekStart.getDate() + 7 * dir);
    else if (mode === 'month') month.setMonth(month.getMonth() + dir);
    renderMain();
  }
  // 期間のきりかえ（index.html にさわらずに、ここで足す）
  function buildPeriodBar() {
    if ($('kkPeriod')) return;
    const bar = document.createElement('div');
    bar.className = 'kk-period';
    bar.id = 'kkPeriod';
    bar.innerHTML = `<div class="kk-seg kk-period-seg" role="group" aria-label="見る期間">` +
      `<button data-mode="week">週</button><button data-mode="month">月</button><button data-mode="range">期間</button></div>` +
      `<div class="kk-range" id="kkRange" hidden>` +
      `<label class="kk-date kk-rdate"><span id="kkFromText"></span><input type="date" id="kkFrom" aria-label="はじめの日"></label><b>〜</b>` +
      `<label class="kk-date kk-rdate"><span id="kkToText"></span><input type="date" id="kkTo" aria-label="おわりの日"></label></div>`;
    const row = document.querySelector('#kakeiboSheet .kk-tabs-row');
    row.parentNode.insertBefore(bar, row.nextSibling);
    bar.querySelector('.kk-period-seg').addEventListener('click', (e) => { const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); });
    const onDate = () => {
      let f = $('kkFrom').value, t = $('kkTo').value;
      if (!parseYmd(f) || !parseYmd(t)) { renderMain(); return; }
      if (f > t) [f, t] = [t, f];
      if (daysBetween(f, t) > 366 * 3) f = addDays(t, -366 * 3);
      range = { from: f, to: t };
      renderMain();
    };
    $('kkFrom').addEventListener('change', onDate);
    $('kkTo').addEventListener('change', onDate);
  }
  let tab = 'sum';
  let catTab = 'out';
  let editingFixed = null;
  function openMain(which) {
    month = new Date(); month.setDate(1);
    weekStart = mondayOf(new Date());
    tab = which || 'sum';
    $('kkSearch').value = '';
    App.openSheet('kakeiboSheet');
    renderMain();
    $('kakeiboSheet').querySelector('.sheet-inner').scrollTop = 0;
  }
  function renderMain() {
    renderCard();
    if ($('kakeiboSheet').hidden) return;
    const k = kk(false);
    const per = period();
    $('kkMonth').innerHTML = esc(per.label) + (per.sub ? `<small class="kk-month-sub">${esc(per.sub)}</small>` : '');
    $('kkMonthNav').classList.toggle('no-nav', !per.nav);
    $('kkPeriod').hidden = tab === 'set';
    $('kkPeriod').querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === mode));
    $('kkRange').hidden = mode !== 'range' || tab === 'set';
    if (mode === 'range') {
      const dl = (x) => { const d = parseYmd(x); return `${d.getFullYear() !== new Date().getFullYear() ? d.getFullYear() + '/' : ''}${d.getMonth() + 1}/${d.getDate()}（${WD[d.getDay()]}）`; };
      $('kkFrom').value = per.from; $('kkTo').value = per.to;
      $('kkFromText').textContent = dl(per.from); $('kkToText').textContent = dl(per.to);
    }
    document.querySelectorAll('#kkTabs .tt-tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    $('kkSum').hidden = tab !== 'sum';
    $('kkList').hidden = tab !== 'list';
    $('kkSet').hidden = tab !== 'set';
    $('kkMonthNav').classList.toggle('dim', tab === 'set');
    if (tab === 'sum') renderSum(k);
    if (tab === 'list') renderList(k);
    if (tab === 'set') renderSet(k);
  }

  function donut(parts, total) {
    const R = 52, W = 22, C = 2 * Math.PI * R;
    let acc = 0;
    const segs = total ? parts.map((p) => {
      const len = (p.v / total) * C;
      const s = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${p.color}" stroke-width="${W}" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-acc).toFixed(2)}" transform="rotate(-90 70 70)"/>`;
      acc += len;
      return s;
    }).join('') : `<circle r="${R}" cx="70" cy="70" fill="none" stroke="#f3efe6" stroke-width="${W}"/>`;
    // 区切りの線
    let a = 0;
    const ticks = total && parts.length > 1 ? parts.map((p) => {
      const ang = (a / total) * 2 * Math.PI - Math.PI / 2;
      a += p.v;
      const x1 = 70 + (R - W / 2) * Math.cos(ang), y1 = 70 + (R - W / 2) * Math.sin(ang);
      const x2 = 70 + (R + W / 2) * Math.cos(ang), y2 = 70 + (R + W / 2) * Math.sin(ang);
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#2b2b2b" stroke-width="2"/>`;
    }).join('') : '';
    return `<svg class="kk-donut" viewBox="0 0 140 140" aria-hidden="true">${segs}${ticks}` +
      `<circle r="${R + W / 2}" cx="70" cy="70" fill="none" stroke="#2b2b2b" stroke-width="2.5"/>` +
      `<circle r="${R - W / 2}" cx="70" cy="70" fill="#fff" stroke="#2b2b2b" stroke-width="2.5"/></svg>`;
  }
  // 1日ごとの支出（週は7本、月は日の数だけ。長い期間は出さない）
  function dayBars(per, t) {
    const n = daysBetween(per.from, per.to) + 1;
    if (n > 31) return '';
    const days = Array.from({ length: n }, (_, i) => addDays(per.from, i));
    const max = Math.max(1, ...days.map((d) => t.byDay[d] || 0));
    const today = ymd(new Date());
    const week = n <= 7;
    const label = (d, i) => {
      const x = parseYmd(d);
      if (week) return WD[x.getDay()];
      const day = x.getDate();
      return i === 0 || day === 1 || day % 5 === 0 ? String(day) : '';
    };
    return `<div class="kk-days${week ? ' week' : ''}" aria-label="1日ごとの支出">` + days.map((d, i) => {
      const v = t.byDay[d] || 0;
      const h = v ? Math.max(6, Math.round((v / max) * 100)) : 0;
      return `<div class="kk-dcol${d === today ? ' today' : ''}${d > today ? ' future' : ''}"><div class="kk-dbar-wrap">` +
        `${week && v ? `<span class="kk-dval">${v >= 10000 ? (v / 10000).toFixed(1) + '万' : yen(v)}</span>` : ''}` +
        `<i class="kk-dbar${v ? '' : ' zero'}" style="height:${h}%"></i></div><span class="kk-dlab">${label(d, i)}</span></div>`;
    }).join('') + '</div>';
  }
  function renderSum(k) {
    const per = period();
    const t = totals(per.from, per.to, k);
    const p = totals(per.prev.from, per.prev.to, k);
    const parts = k.cats.out.map((c) => ({ c, v: t.byCat[c.id] || 0, color: colorOf(c.id, k) })).filter((x) => x.v > 0);
    // 消したカテゴリの記録もいちおう数える
    Object.keys(t.byCat).forEach((id) => { if (!k.cats.out.some((c) => c.id === id)) parts.push({ c: catOf(id, k), v: t.byCat[id], color: '#d8d2c6' }); });
    parts.sort((a, b) => b.v - a.v);
    let budgetHtml = '';
    let goal = null, goalLabel = '';
    if (k.budget && mode === 'month') { goal = k.budget; goalLabel = `予算 ${yen(k.budget)}円`; }
    if (k.budget && mode === 'week') {
      const m = parseYmd(per.from);
      goal = Math.round((k.budget * 7) / new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate());
      goalLabel = `週の目安 ${yen(goal)}円`;
    }
    if (goal) {
      const left = goal - t.out;
      const pct = Math.max(0, Math.min(100, (left / goal) * 100));
      budgetHtml = `<div class="kk-budget"><div class="kk-budget-row"><span>${goalLabel}</span>` +
        `<b>${left >= 0 ? `のこり ${yen(left)}円` : `${yen(-left)}円 多め`}</b></div>` +
        `<div class="kk-bar big${left < 0 ? ' over' : ''}"><i style="width:${pct}%"></i></div>` +
        (mode === 'week' ? '<p class="kk-budget-note">月の予算を、1週間ぶんに割ったものです</p>' : '') + '</div>';
    }
    let cmp = '';
    if (p.out || p.inc) {
      const d = t.out - p.out;
      cmp = `<p class="kk-cmp">${esc(per.prevLabel)}の支出は ${yen(p.out)}円。` +
        (d === 0 ? '同じくらいです' : d < 0 ? `${yen(-d)}円 少なめです` : `${yen(d)}円 多めです`) + '</p>';
    }
    const has = t.out || t.inc;
    $('kkSum').innerHTML =
      `<div class="kk-totals"><div class="kk-tot out"><span>支出</span><b>${yen(t.out)}<small>円</small></b></div>` +
      `<div class="kk-tot in"><span>収入</span><b>${yen(t.inc)}<small>円</small></b></div></div>` +
      budgetHtml + cmp +
      (t.out ? dayBars(per, t) : '') +
      (parts.length
        ? `<div class="kk-chart">${donut(parts, t.out)}<div class="kk-donut-c"><span>支出</span><b>${yen(t.out)}</b></div></div>` +
          `<ul class="kk-legend">${parts.map((x) => `<li><span class="kk-lg-i" style="background:${x.color}">${esc(x.c.icon)}</span>` +
            `<span class="kk-lg-n">${esc(x.c.name)}</span><span class="kk-lg-v">${yen(x.v)}円<small>${Math.round((x.v / t.out) * 100)}%</small></span>` +
            `<span class="kk-lg-bar"><i style="width:${((x.v / parts[0].v) * 100).toFixed(1)}%;background:${x.color}"></i></span></li>`).join('')}</ul>`
        : `<p class="mm-empty">${has ? `${per.unit}の支出は、まだありません` : `${per.unit}の記録は、まだありません`}</p>`);
  }

  function entryRow(e, k, withDate) {
    const c = catOf(e.cat, k);
    const pinned = k.pins.some((p) => samePin(p, e));
    return `<li class="kk-row${e.type === 'in' ? ' in' : ''}" data-id="${esc(e.id)}">` +
      `<button class="kk-row-main" data-act="edit"><span class="kk-row-i" style="background:${colorOf(e.cat, k)}">${esc(c.icon)}</span>` +
      `<span class="kk-row-t"><span class="kk-row-m">${esc(e.memo || c.name)}</span>` +
      `<span class="kk-row-s">${[withDate ? dateLabel(e.date).replace(/・.*/, '') : '', e.memo ? c.name : '', e.fixed ? '固定費' : ''].filter(Boolean).map(esc).join('・')}</span></span>` +
      `<b class="kk-row-v">${e.type === 'in' ? '+' : ''}${yen(e.amount)}<small>円</small></b></button>` +
      `<button class="td-pin${pinned ? ' on' : ''}" data-act="pin" aria-label="${pinned ? 'よく使うから外す' : 'よく使うに入れる'}">📌</button></li>`;
  }
  const sortEntries = (list) => list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.created || 0) - (a.created || 0)));
  function renderList(k) {
    const q = $('kkSearch').value.trim().toLowerCase();
    if (q) {
      const words = q.split(/\s+/);
      const hits = sortEntries(k.entries.filter((e) => {
        const c = catOf(e.cat, k);
        const hay = `${e.memo || ''} ${c.name} ${e.amount} ${yen(e.amount)} ${e.date}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      }));
      const sum = hits.reduce((s, e) => s + (e.type === 'in' ? 0 : e.amount), 0);
      $('kkCount').textContent = hits.length ? `${hits.length}件 みつかりました（支出 ${yen(sum)}円）` : '';
      $('kkEntries').innerHTML = hits.slice(0, 200).map((e) => entryRow(e, k, true)).join('') || '<li class="mm-empty">みつかりませんでした</li>';
      return;
    }
    const per = period();
    const list = sortEntries(k.entries.filter((e) => e.date >= per.from && e.date <= per.to));
    const outSum = list.reduce((x, e) => x + (e.type === 'in' ? 0 : e.amount), 0);
    $('kkCount').textContent = list.length ? `${list.length}件（支出 ${yen(outSum)}円）` : '';
    let html = '', last = '';
    list.forEach((e) => {
      if (e.date !== last) {
        last = e.date;
        const dayOut = list.filter((x) => x.date === e.date && x.type !== 'in').reduce((s, x) => s + x.amount, 0);
        html += `<li class="kk-day"><span>${esc(dateLabel(e.date))}</span>${dayOut ? `<span>${yen(dayOut)}円</span>` : ''}</li>`;
      }
      html += entryRow(e, k, false);
    });
    $('kkEntries').innerHTML = html || `<li class="mm-empty">${per.unit}の記録は、まだありません</li>`;
  }
  function togglePin(x) {
    const k = kk();
    const i = k.pins.findIndex((p) => samePin(p, x));
    if (i >= 0) { k.pins.splice(i, 1); App.toast('よく使うから外しました'); }
    else {
      k.pins.push({ id: uid(), type: x.type, cat: x.cat, amount: +x.amount || +x.digits, memo: x.memo || '' });
      App.toast('「よく使う」に入れました');
    }
    save();
  }

  // 設定
  function renderSet(k) {
    $('kkBudget').value = k.budget ? String(k.budget) : '';
    $('kkCsvMonth').textContent = period().unit;
    $('kkCatOut').classList.toggle('on', catTab === 'out');
    $('kkCatIn').classList.toggle('on', catTab === 'in');
    const cats = k.cats[catTab];
    $('kkCatList').innerHTML = cats.map((c, i) =>
      `<div class="tg-row kk-cat-row" data-id="${esc(c.id)}">` +
      `<input class="kk-emoji" value="${esc(c.icon)}" maxlength="4" aria-label="アイコン（絵文字）">` +
      `<input class="tg-name" value="${esc(c.name)}" maxlength="8" aria-label="カテゴリの名前">` +
      `<button class="tg-btn" data-act="up" ${i === 0 ? 'disabled' : ''} aria-label="上へ">↑</button>` +
      `<button class="tg-btn" data-act="down" ${i === cats.length - 1 ? 'disabled' : ''} aria-label="下へ">↓</button>` +
      `<button class="tg-btn del" data-act="del" ${cats.length <= 1 ? 'disabled' : ''} aria-label="削除">削除</button></div>`).join('');
    // 固定費
    $('kkFixedList').innerHTML = k.fixed.map((f) => {
      const c = catOf(f.cat, k);
      return `<li class="kk-fx" data-id="${esc(f.id)}"><button class="kk-row-main" data-act="edit" aria-label="${esc(f.name)}をなおす">` +
        `<span class="kk-row-i" style="background:${colorOf(f.cat, k)}">${esc(c.icon)}</span>` +
        `<span class="kk-row-t"><span class="kk-row-m">${esc(f.name)}</span><span class="kk-row-s">毎月${f.day}日・${esc(c.name)}</span></span>` +
        `<b class="kk-row-v">${yen(f.amount)}<small>円</small></b></button>` +
        `<button class="tg-btn del" data-act="del" aria-label="消す">×</button></li>`;
    }).join('') || '<li class="mm-empty">まだありません（家賃やスマホ代など）</li>';
    $('kkFxHint').hidden = !k.fixed.length;
    const sel = $('kkFxCat');
    const cur = sel.value;
    sel.innerHTML = `<optgroup label="支出">${k.cats.out.map((c) => `<option value="${esc(c.id)}">${esc(c.icon)} ${esc(c.name)}</option>`).join('')}</optgroup>` +
      `<optgroup label="収入">${k.cats.in.map((c) => `<option value="${esc(c.id)}">${esc(c.icon)} ${esc(c.name)}</option>`).join('')}</optgroup>`;
    if (cur && [...sel.options].some((o) => o.value === cur)) sel.value = cur;
    else if (k.cats.out.some((c) => c.id === 'home')) sel.value = 'home';
    if (!$('kkFxDay').options.length) {
      $('kkFxDay').innerHTML = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1}日</option>`).join('');
      $('kkFxDay').value = '27';
    }
    $('kkFxAdd').textContent = editingFixed ? '保存' : '登録';
    $('kkFxCancel').hidden = !editingFixed;
    // よく使う
    $('kkPinList').innerHTML = k.pins.map((p) => {
      const c = catOf(p.cat, k);
      return `<span class="tp-chip"><span class="tp-add">${esc(c.icon)} ${esc(p.memo || c.name)} ${yen(p.amount)}円</span>` +
        `<button class="tp-x" data-pin="${esc(p.id)}" aria-label="よく使うから外す">×</button></span>`;
    }).join('') || '<p class="sub">一覧の 📌 を押すと、ここに入ります。入力の画面から1回で入れられます。</p>';
  }
  function saveCatNames() {
    const k = kk();
    $('kkCatList').querySelectorAll('.kk-cat-row').forEach((row) => {
      const c = k.cats[catTab].find((x) => x.id === row.dataset.id);
      if (!c) return;
      const n = row.querySelector('.tg-name').value.trim();
      const ic = row.querySelector('.kk-emoji').value.trim();
      if (n) c.name = n.slice(0, 8);
      if (ic) c.icon = [...ic].slice(0, 2).join('');
    });
    save();
  }

  // ---------- CSV ----------
  function csvText(list, k) {
    const q = (v) => {
      const s = String(v == null ? '' : v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = [['日付', '種類', 'カテゴリ', '金額', 'メモ']];
    [...list].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.created || 0) - (b.created || 0))).forEach((e) => {
      rows.push([e.date, e.type === 'in' ? '収入' : '支出', catOf(e.cat, k).name, e.amount, e.memo || '']);
    });
    return '﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n') + '\r\n';
  }
  function exportCsv(all) {
    const k = kk(false);
    const per = period();
    const list = all ? k.entries : k.entries.filter((e) => e.date >= per.from && e.date <= per.to);
    if (!list.length) { App.toast('記録が、まだありません'); return; }
    const name = all ? `kakeibo-all-${ymd(new Date())}.csv` : mode === 'month' ? `kakeibo-${ym(month)}.csv` : `kakeibo-${per.from}_${per.to}.csv`;
    const text = csvText(list, k);
    const download = () => {
      const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url; a.download = name; a.style.display = 'none';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60 * 1000);
      App.toast('CSVを保存しました');
    };
    let file = null;
    try { file = new File([text], name, { type: 'text/csv' }); } catch (e) { file = null; }
    if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file] }).then(() => App.toast('CSVを書き出しました'), (err) => { if (!err || err.name !== 'AbortError') download(); });
    } else download();
  }

  // ---------- バックアップから戻す（足すだけ。同じidは足さない） ----------
  function merge(data) {
    if (!data || typeof data !== 'object') return 0;
    const k = kk();
    let n = 0;
    (Array.isArray(data.entries) ? data.entries : []).forEach((e) => {
      if (!e || !e.id || !parseYmd(e.date) || !(+e.amount > 0) || k.entries.some((x) => x.id === e.id)) return;
      k.entries.push({ id: String(e.id), date: e.date, type: e.type === 'in' ? 'in' : 'out', amount: Math.round(+e.amount), cat: String(e.cat || 'other'), memo: String(e.memo || '').slice(0, 40), created: +e.created || Date.now(), ...(e.fixed ? { fixed: String(e.fixed) } : {}) });
      n++;
    });
    if (data.cats && typeof data.cats === 'object') {
      ['out', 'in'].forEach((t) => (Array.isArray(data.cats[t]) ? data.cats[t] : []).forEach((c) => {
        if (c && c.id && !k.cats.out.some((x) => x.id === c.id) && !k.cats.in.some((x) => x.id === c.id)) k.cats[t].push({ id: String(c.id), name: String(c.name || '').slice(0, 8) || '？', icon: String(c.icon || '📦') });
      }));
    }
    (Array.isArray(data.pins) ? data.pins : []).forEach((p) => { if (p && p.cat && +p.amount > 0 && !k.pins.some((x) => samePin(x, p))) k.pins.push({ id: p.id || uid(), type: p.type === 'in' ? 'in' : 'out', cat: p.cat, amount: +p.amount, memo: p.memo || '' }); });
    (Array.isArray(data.fixed) ? data.fixed : []).forEach((f) => { if (f && f.id && !k.fixed.some((x) => x.id === f.id)) k.fixed.push({ id: f.id, name: String(f.name || ''), cat: f.cat, amount: +f.amount || 0, day: Math.min(31, Math.max(1, +f.day || 1)) }); });
    if (!k.budget && data.budget > 0) k.budget = +data.budget;
    Object.entries(data.fixedDone || {}).forEach(([id, v]) => { if (typeof v === 'string' && (!k.fixedDone[id] || v > k.fixedDone[id])) k.fixedDone[id] = v; });
    save();
    return n;
  }

  // ---------- レシート（ショートカットから ?receipt=…） ----------
  let receiptText = null;
  function takeReceiptParam() {
    try {
      // #receipt=…（おすすめ。長いレシートでもサーバーに送られないので、404 にならない）
      const h = location.hash || '';
      if (/^#receipt=/.test(h)) {
        let t = h.slice(9);
        try { t = decodeURIComponent(t.replace(/\+/g, '%20')); } catch (e) { /* そのまま */ }
        receiptText = t;
        history.replaceState(null, '', location.pathname + location.search);
        return;
      }
      const params = new URLSearchParams(location.search);
      if (!params.has('receipt')) return;
      receiptText = String(params.get('receipt') || '');
      params.delete('receipt');
      const rest = params.toString();
      history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
    } catch (e) { /* なにもしない */ }
  }
  function openFromReceipt(text) {
    const r = window.KakeiboReceipt.parse(text, new Date());
    openEntry({ amount: r.amount || '', date: r.date || ymd(new Date()), memo: r.store || '', guess: r.catGuess });
    App.toast(r.amount ? 'レシートを読みました' : '金額を入れてください');
  }

  // ---------- つなぐ ----------
  function bind() {
    buildPeriodBar();
    $('openKakeibo').addEventListener('click', () => openMain('sum'));
    $('kakeiboCard').addEventListener('click', (e) => {
      if (e.target.closest('#kkCardPlus')) { openEntry(); return; }
      openMain('sum');
    });
    $('kakeiboCard').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMain('sum'); } });
    // 入力
    $('kkKeys').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); });
    $('kkClear').addEventListener('click', () => press('clear'));
    $('kkTypeOut').addEventListener('click', () => { if (ed.type !== 'out') { ed.type = 'out'; ed.cat = null; renderEntry(); } });
    $('kkTypeIn').addEventListener('click', () => { if (ed.type !== 'in') { ed.type = 'in'; ed.cat = null; renderEntry(); } });
    $('kkDate').addEventListener('change', (e) => { if (parseYmd(e.target.value)) ed.date = e.target.value; renderEntry(); });
    $('kkMemo').addEventListener('input', (e) => { ed.memo = e.target.value; });
    $('kkMemo').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.target.blur(); } });
    $('kkCats').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) saveEntry(b.dataset.cat); });
    $('kkPins').addEventListener('click', (e) => {
      const b = e.target.closest('[data-pin]');
      if (!b) return;
      const k = kk();
      const p = k.pins.find((x) => x.id === b.dataset.pin);
      if (!p) return;
      const en = { id: uid(), date: parseYmd(ed.date) ? ed.date : ymd(new Date()), type: p.type, amount: p.amount, cat: p.cat, memo: p.memo || '', created: Date.now() };
      k.entries.push(en);
      afterAdd(en);
    });
    $('kkDelete').addEventListener('click', () => {
      if (!ed || !ed.id) return;
      if (!confirm('この記録を消しますか？')) return;
      const k = kk();
      k.entries = k.entries.filter((x) => x.id !== ed.id);
      save();
      App.closeSheet($('kkEntrySheet'));
      renderMain();
      App.toast('記録を消しました');
    });
    $('kkPinThis').addEventListener('click', () => {
      if (!ed || !ed.id) return;
      const amount = +ed.digits || 0;
      if (!amount) { shakeAmount(); return; }
      const e = kk().entries.find((x) => x.id === ed.id);
      togglePin({ type: ed.type, cat: ed.cat || (e && e.cat), amount, memo: $('kkMemo').value.trim() });
      renderEntry();
    });
    // まとめ・一覧・設定
    $('kkTabs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-tab]');
      if (!b) return;
      if (tab === 'set') saveCatNames();
      tab = b.dataset.tab;
      renderMain();
    });
    $('kkAdd').addEventListener('click', () => {
      // 見ている期間に今日が入っていれば今日、そうでなければ期間のはじめの日
      const per = period(), today = ymd(new Date());
      openEntry({ date: today >= per.from && today <= per.to ? today : per.from });
    });
    $('kkPrev').addEventListener('click', () => movePeriod(-1));
    $('kkNext').addEventListener('click', () => movePeriod(1));
    $('kkSearch').addEventListener('input', () => renderList(kk(false)));
    $('kkEntries').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const k = kk(false);
      const en = k.entries.find((x) => x.id === b.closest('.kk-row').dataset.id);
      if (!en) return;
      if (b.dataset.act === 'pin') { togglePin(en); renderList(kk(false)); return; }
      openEntry({ edit: en });
    });
    // 設定
    $('kkBudget').addEventListener('change', (e) => {
      const v = parseInt(String(e.target.value).normalize('NFKC').replace(/[^\d]/g, ''), 10);
      kk().budget = v > 0 ? v : null;
      save(); renderMain();
      App.toast(v > 0 ? `予算を ${yen(v)}円 にしました` : '予算をなしにしました');
    });
    $('kkCatOut').addEventListener('click', () => { saveCatNames(); catTab = 'out'; renderMain(); });
    $('kkCatIn').addEventListener('click', () => { saveCatNames(); catTab = 'in'; renderMain(); });
    $('kkCatList').addEventListener('change', saveCatNames);
    $('kkCatList').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      saveCatNames();
      const k = kk();
      const list = k.cats[catTab];
      const id = b.closest('.kk-cat-row').dataset.id;
      const i = list.findIndex((x) => x.id === id);
      if (i < 0) return;
      if (b.dataset.act === 'up' && i > 0) [list[i - 1], list[i]] = [list[i], list[i - 1]];
      if (b.dataset.act === 'down' && i < list.length - 1) [list[i + 1], list[i]] = [list[i], list[i + 1]];
      if (b.dataset.act === 'del' && list.length > 1) {
        const rest = list.filter((x) => x.id !== id);
        const to = rest.find((x) => x.name === 'その他') || rest[rest.length - 1];
        const n = k.entries.filter((x) => x.cat === id).length;
        if (!confirm(n ? `「${list[i].name}」を消しますか？\nこのカテゴリの記録 ${n}件 は「${to.name}」に移ります。` : `「${list[i].name}」を消しますか？`)) return;
        k.entries.forEach((x) => { if (x.cat === id) x.cat = to.id; });
        k.pins.forEach((x) => { if (x.cat === id) x.cat = to.id; });
        k.fixed.forEach((x) => { if (x.cat === id) x.cat = to.id; });
        list.splice(i, 1);
      }
      save(); renderMain();
    });
    $('kkCatNew').addEventListener('click', () => {
      saveCatNames();
      const k = kk();
      k.cats[catTab].push({ id: 'c-' + uid(), name: '新しい', icon: catTab === 'in' ? '🪙' : '🏷️' });
      save(); renderMain();
      const names = $('kkCatList').querySelectorAll('.tg-name');
      const last = names[names.length - 1];
      if (last) { last.focus(); last.select(); }
    });
    $('kkFixedList').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const k = kk();
      const f = k.fixed.find((x) => x.id === b.closest('.kk-fx').dataset.id);
      if (!f) return;
      if (b.dataset.act === 'del') {
        if (!confirm(`固定費「${f.name}」を消しますか？\nもう入っている記録は、そのまま残ります。`)) return;
        k.fixed = k.fixed.filter((x) => x !== f);
        delete k.fixedDone[f.id];
        if (editingFixed === f.id) editingFixed = null;
        save(); renderMain();
        return;
      }
      editingFixed = f.id;
      $('kkFxName').value = f.name;
      $('kkFxAmount').value = String(f.amount);
      renderMain();
      $('kkFxCat').value = f.cat;
      $('kkFxDay').value = String(f.day);
      $('kkFxName').scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    $('kkFxCancel').addEventListener('click', () => {
      editingFixed = null;
      $('kkFxName').value = ''; $('kkFxAmount').value = '';
      renderMain();
    });
    $('kkFxAdd').addEventListener('click', () => {
      const k = kk();
      const name = $('kkFxName').value.trim().slice(0, 20);
      const amount = parseInt(String($('kkFxAmount').value).normalize('NFKC').replace(/[^\d]/g, ''), 10);
      const cat = $('kkFxCat').value;
      const day = Math.min(31, Math.max(1, parseInt($('kkFxDay').value, 10) || 1));
      if (!name || !(amount > 0)) { App.toast('名前と金額を入れてください'); return; }
      if (editingFixed) {
        const f = k.fixed.find((x) => x.id === editingFixed);
        if (f) Object.assign(f, { name, amount, cat, day });
        editingFixed = null;
        App.toast('固定費をなおしました');
      } else {
        const f = { id: 'fx-' + uid(), name, cat, amount, day };
        k.fixed.push(f);
        const cur = ym(new Date());
        const due = dueDate(cur, day);
        // 今月の日がもう過ぎていたら、今月の分も入れるか聞く
        if (due <= ymd(new Date()) && !confirm(`今月の分（${dateLabel(due).replace(/・.*/, '')}）も、いま記録しますか？\n「キャンセル」なら、来月から入ります。`)) {
          k.fixedDone[f.id] = cur;
        } else {
          k.fixedDone[f.id] = addMonths(cur, -1);
        }
        const n = applyFixed();
        App.toast(n ? `「${name}」を登録して、今月の分も入れました` : `「${name}」を登録しました`);
      }
      $('kkFxName').value = ''; $('kkFxAmount').value = '';
      save(); renderMain();
    });
    $('kkPinList').addEventListener('click', (e) => {
      const b = e.target.closest('[data-pin]');
      if (!b) return;
      const k = kk();
      k.pins = k.pins.filter((p) => p.id !== b.dataset.pin);
      save(); renderMain();
    });
    $('kkCsvMonth').addEventListener('click', () => exportCsv(false));
    $('kkCsvAll').addEventListener('click', () => exportCsv(true));
  }

  takeReceiptParam();
  // アプリを開いたままショートカットから戻ってきたとき（#receipt= だけ変わる）
  window.addEventListener('hashchange', () => {
    takeReceiptParam();
    if (receiptText != null && window.Kakeibo && window.Kakeibo.ready) {
      const text = receiptText; receiptText = null;
      setTimeout(() => openFromReceipt(text), 200);
    }
  });
  window.Kakeibo = {
    ready: false,
    init(app) {
      App = app;
      try { bind(); } catch (e) { console.error(e); return; }
      this.ready = true;
      applyFixed();
      if (receiptText != null) {
        const text = receiptText;
        receiptText = null;
        setTimeout(() => openFromReceipt(text), 350);
      }
    },
    renderCard() { if (this.ready) renderCard(); },
    takeLine() { return this.ready ? takeLine() : null; },
    merge,
    open: openMain,
    add: openEntry,
    csv: (list) => csvText(list || kk(false).entries, kk(false)),
    applyFixed,
  };
})();
