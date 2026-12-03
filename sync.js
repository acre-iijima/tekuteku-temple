// サーバーに自動バックアップ（Firebase の Auth + Firestore）。
// firebase-config.js に設定が入っているときだけ動く。null なら、なにも出さず、なにも読みこまない。
// 保存する中身は、設定の「コピー」「ファイルに保存」と同じ（app.js の backupJson）。
//   users/{uid}/backup/current     … いちばん新しい控え
//   users/{uid}/daily/{YYYY-MM-DD} … 日ごとの控え（その日のうちは上書き。30日より古いものは消す）
// 控えが大きいとき（約900KBより大きい）は、{doc}/parts/{0,1,…} に分けて入れる。
(function () {
  const CONFIG = window.FIREBASE_CONFIG;
  const App = window.TekuApp;
  const box = document.getElementById('syncBox');
  if (!CONFIG || typeof CONFIG !== 'object' || !App || !box || !App.backupJson) return;

  const SDK_VER = '10.12.2';
  const SDK = { app: 'app', auth: 'auth', firestore: 'firestore' };
  const sdkUrl = (n) => `https://www.gstatic.com/firebasejs/${SDK_VER}/firebase-${n}-compat.js`;
  const KEEP_DAYS = 30;
  const WAIT_MS = 4000; // 変更から保存までの待ち時間
  const INLINE_MAX = 900 * 1024; // これより大きければ分けて入れる（Firestore の1件は1MiBまで）
  const PART_CHARS = 250000; // 1つぶん（日本語は1文字3バイトなので、750KBまで）
  const TIMEOUT_MS = 25000;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const WD = ['日', '月', '火', '水', '木', '金', '土'];
  const standalone = () => navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);

  // 端末に覚えておくこと（state.sync。控えの中身には入らない）
  //   on: 一度ログインした / uid,email: だれか / linked: この端末でサーバーとつないだ uid
  //   hash: 最後に送った中身のしるし / lastOk: 最後にうまく保存できた時刻 / lastPrune: 古い控えを消した日
  function S() {
    if (!App.state.sync || typeof App.state.sync !== 'object') App.state.sync = {};
    return App.state.sync;
  }
  const keep = () => App.save();

  // ---------- 小さな道具 ----------
  function hashOf(str) { // cyrb53
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  const bytesOf = (s) => (window.TextEncoder ? new TextEncoder().encode(s).length : unescape(encodeURIComponent(s)).length);
  function withTimeout(p, ms) {
    let t;
    return Promise.race([p, new Promise((_, ng) => { t = setTimeout(() => ng({ code: 'timeout' }), ms || TIMEOUT_MS); })])
      .finally(() => clearTimeout(t));
  }
  function summaryOf(d) {
    d = d || {};
    return {
      d: Object.keys(d.days || {}).length,
      m: (d.memoList || []).length,
      t: ((d.todo && d.todo.items) || []).length,
      k: ((d.kakeibo && d.kakeibo.entries) || []).length,
    };
  }
  const isEmptySum = (s) => !s.d && !s.m && !s.t && !s.k;
  function localData() {
    const json = App.backupJson();
    let data = null;
    try { data = JSON.parse(json); } catch (e) { data = {}; }
    return { json, data, sum: summaryOf(data) };
  }
  function dayLabel(dateStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
    if (!m) return dateStr || '';
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const diff = Math.round((today - d) / 864e5);
    if (diff === 0) return '今日';
    if (diff === 1) return 'きのう';
    const y = d.getFullYear() !== today.getFullYear() ? `${d.getFullYear()}年` : '';
    return `${y}${d.getMonth() + 1}月${d.getDate()}日（${WD[d.getDay()]}）`;
  }
  function timeLabel(ms) {
    if (!ms) return '';
    const d = new Date(ms);
    return `${dayLabel(ymd(d))} ${d.getHours()}:${pad(d.getMinutes())}`;
  }
  function sumLabel(s) {
    if (!s) return '';
    const a = [];
    if (s.d) a.push(`歩数 ${s.d}日`);
    if (s.m) a.push(`メモ ${s.m}`);
    if (s.t) a.push(`ToDo ${s.t}`);
    if (s.k) a.push(`家計簿 ${s.k}件`);
    return a.length ? a.join('・') : '記録なし';
  }

  // ---------- SDK を読みこむ（必要になったときだけ。だめでもアプリはそのまま動く） ----------
  let fb = null, auth = null, db = null;
  let sdk = 'idle'; // idle | loading | ready | failed
  let sdkPromise = null;
  function loadScript(src) {
    return new Promise((ok, ng) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = () => ok();
      s.onerror = () => { s.remove(); ng(new Error('load')); };
      document.head.appendChild(s);
    });
  }
  function ensureSdk() {
    if (sdk === 'ready') return Promise.resolve(true);
    if (sdkPromise) return sdkPromise;
    sdk = 'loading';
    draw();
    const need = () => {
      const f = window.firebase;
      if (!f || !f.initializeApp) return SDK.app;
      if (!f.auth) return SDK.auth;
      if (!f.firestore) return SDK.firestore;
      return null;
    };
    const step = () => { const n = need(); return n ? withTimeout(loadScript(sdkUrl(n)), 20000).then(step) : null; };
    sdkPromise = step().then(() => {
      fb = window.firebase;
      const app = fb.apps && fb.apps.length ? fb.app() : fb.initializeApp(CONFIG);
      auth = app.auth ? app.auth() : fb.auth();
      db = app.firestore ? app.firestore() : fb.firestore();
      sdk = 'ready';
      // Google のリダイレクトから戻ってきたとき、うまくいかなかった理由を出す
      try {
        const r = auth.getRedirectResult && auth.getRedirectResult();
        if (r && r.catch) r.catch((e) => { authError(e); });
      } catch (e) { /* なにもしない */ }
      auth.onAuthStateChanged(onUser, () => {});
      draw();
      return true;
    }).catch(() => {
      sdk = 'failed';
      sdkPromise = null;
      draw();
      return false;
    });
    return sdkPromise;
  }

  // ---------- ログイン ----------
  let user = null;
  let authReady = false;
  let mode = 'main'; // main | email
  let emailVal = '', passVal = '';
  let msg = null; // { text, kind: 'err' | 'ok' }
  let showHint = false;
  let busy = false;
  function say(text, kind) { msg = text ? { text, kind: kind || 'err' } : null; draw(); }

  const AUTH_MSG = {
    'auth/invalid-email': 'メールアドレスの形が、ちがうようです',
    'auth/missing-email': 'メールアドレスを入れてください',
    'auth/user-not-found': 'メールアドレスかパスワードが、ちがうようです',
    'auth/wrong-password': 'メールアドレスかパスワードが、ちがうようです',
    'auth/invalid-credential': 'メールアドレスかパスワードが、ちがうようです（はじめてなら「新しく登録」を押します）',
    'auth/invalid-login-credentials': 'メールアドレスかパスワードが、ちがうようです（はじめてなら「新しく登録」を押します）',
    'auth/missing-password': 'パスワードを入れてください',
    'auth/email-already-in-use': 'このメールアドレスは、もう登録してあります。「ログイン」を押してください',
    'auth/weak-password': 'パスワードは6文字以上にしてください',
    'auth/too-many-requests': 'なんども試したので、すこし時間をおいてから、もう一度どうぞ',
    'auth/network-request-failed': '電波のよいところで、もう一度ためしてください',
    'auth/unauthorized-domain': 'Firebaseの「承認済みドメイン」に acre-iijima.github.io を足してください',
    'auth/operation-not-allowed': 'Firebaseで、このログインの方法がオンになっていないようです',
    'auth/user-disabled': 'このアカウントは、使えなくなっています',
  };
  function authError(e) {
    const code = (e && e.code) || '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' || code === 'auth/user-cancelled') {
      if (standalone()) showHint = true;
      draw();
      return;
    }
    say(AUTH_MSG[code] || `ログインできませんでした${code ? `（${code.replace('auth/', '')}）` : ''}`);
  }
  function googleLogin() {
    if (!auth) return;
    msg = null;
    let provider;
    try { provider = new fb.auth.GoogleAuthProvider(); } catch (e) { authError(e); return; }
    // 押したその場でひらく（あとからだと iPhone がことわる）
    let p;
    try { p = auth.signInWithPopup(provider); } catch (e) { p = Promise.reject(e); }
    p.catch((e) => {
      const code = (e && e.code) || '';
      const popupTrouble = /popup-blocked|operation-not-supported|web-storage-unsupported|internal-error/.test(code);
      if (popupTrouble || (standalone() && !/popup-closed|cancelled|user-cancelled/.test(code) && !AUTH_MSG[code])) {
        // ポップアップが出せないときは、ページごと Google へ行って戻ってくる
        showHint = true;
        draw();
        try {
          const r = auth.signInWithRedirect(provider);
          if (r && r.catch) r.catch(authError);
        } catch (e2) { authError(e2); }
        return;
      }
      authError(e);
    });
  }
  function emailAction(kind) {
    if (!auth || busy) return;
    const email = emailVal.trim();
    const pass = passVal;
    if (!email) { say('メールアドレスを入れてください'); return; }
    if (kind === 'reset') {
      busy = true; draw();
      auth.sendPasswordResetEmail(email).then(() => {
        say(`${email} に、パスワードをつくりなおすメールを送りました`, 'ok');
      }, authError).finally(() => { busy = false; draw(); });
      return;
    }
    if (!pass) { say('パスワードを入れてください'); return; }
    if (kind === 'new' && pass.length < 6) { say('パスワードは6文字以上にしてください'); return; }
    busy = true; msg = null; draw();
    const p = kind === 'new' ? auth.createUserWithEmailAndPassword(email, pass) : auth.signInWithEmailAndPassword(email, pass);
    p.then((cred) => {
      passVal = '';
      mode = 'main';
      // 登録したら、すぐ確認メールを送る（サーバーは、確認ずみのアドレスしか使えない）
      if (kind === 'new' && cred && cred.user && cred.user.sendEmailVerification) cred.user.sendEmailVerification().catch(() => {});
    }, authError).finally(() => { busy = false; draw(); });
  }
  function logout() {
    if (!auth) return;
    if (!confirm('ログアウトしますか？\nこのiPhoneの記録は消えません。サーバーへの自動保存は止まります。')) return;
    flush();
    auth.signOut().then(() => {
      App.state.sync = {};
      keep();
      pendingAsk = null;
      list = null;
      App.toast('ログアウトしました');
      draw();
    }, () => say('ログアウトできませんでした'));
  }

  function onUser(u) {
    authReady = true;
    user = u || null;
    denied = false;
    unverified = false;
    if (!user) { draw(); return; }
    const s = S();
    if (s.uid !== user.uid) {
      App.state.sync = { on: true, uid: user.uid, email: user.email || '' };
    } else {
      s.on = true;
      s.email = user.email || s.email || '';
    }
    keep();
    msg = null; showHint = false; mode = 'main';
    // メールで登録して、まだ確認していないとき：サーバーには行かず、確認をお願いする
    if (user.emailVerified === false) {
      unverified = true;
      draw();
      refreshVerified(false); // 開きなおしたときなど、もう確認ずみかもしれない
      return;
    }
    draw();
    checkServer();
  }
  // 確認メールのリンクを押したあと：最新の状態を読みなおし、サーバー用の証明も新しくする
  let unverified = false;
  function refreshVerified(manual) {
    const u = user;
    if (!u || !u.reload) return;
    if (manual) { busy = true; msg = null; draw(); }
    u.reload().then(() => {
      const cu = (auth && auth.currentUser) || u;
      if (!user || user.uid !== cu.uid) return null;
      if (cu.emailVerified) {
        return Promise.resolve(cu.getIdToken ? cu.getIdToken(true) : null).then(() => {
          user = cu; unverified = false; denied = false; msg = null;
          if (manual) App.toast('確認できました。サーバーに保存していきます');
          draw();
          checkServer();
        });
      }
      if (manual) say('まだ確認できていないようです。メールのリンクを押してから、もう一度どうぞ');
      return null;
    }).catch(() => { if (manual) say('電波のよいところで、もう一度ためしてください'); })
      .finally(() => { if (manual) { busy = false; draw(); } });
  }
  function resendVerify() {
    if (!user || !user.sendEmailVerification || busy) return;
    busy = true; draw();
    user.sendEmailVerification().then(() => say(`${user.email} に、確認メールをもう一度送りました`, 'ok'), (e) => {
      say(e && e.code === 'auth/too-many-requests' ? 'さっき送ったばかりです。すこし待ってから、もう一度どうぞ' : '送れませんでした。電波のよいところで、もう一度どうぞ');
    }).finally(() => { busy = false; draw(); });
  }
  // サーバーにことわられたとき：未確認のメールなら確認のお願い、そうでなければ「使えないアカウント」
  function refused() {
    if (user && user.emailVerified === false) unverified = true;
    else denied = true;
    lastErr = null;
    draw();
  }

  // ---------- サーバーの読み書き ----------
  const userDoc = () => db.collection('users').doc(user.uid);
  function writeBackup(ref, json, meta, oldParts) {
    const big = bytesOf(json) > INLINE_MAX;
    const parts = [];
    if (big) for (let i = 0; i < json.length; i += PART_CHARS) parts.push(json.slice(i, i + PART_CHARS));
    // 分けるときは、先に中身を書いてから、目印（parts の数と hash）を書く
    const first = Promise.all(parts.map((p, i) => ref.collection('parts').doc(String(i)).set({ hash: meta.hash, i, data: p })));
    return first.then(() => ref.set(big ? { ...meta, parts: parts.length } : { ...meta, parts: 0, json })).then(() => {
      // 前より少なくなった分けた中身は、消しておく（失敗してもかまわない）
      const extra = [];
      for (let i = parts.length; i < (oldParts || 0); i++) extra.push(ref.collection('parts').doc(String(i)).delete().catch(() => {}));
      return Promise.all(extra).then(() => parts.length);
    });
  }
  function readBackup(ref) {
    return withTimeout(ref.get()).then((snap) => {
      if (!snap || !snap.exists) return null;
      const d = snap.data() || {};
      if (!d.parts) return typeof d.json === 'string' ? d : null;
      const gets = [];
      for (let i = 0; i < d.parts; i++) gets.push(ref.collection('parts').doc(String(i)).get());
      return withTimeout(Promise.all(gets)).then((ps) => {
        if (ps.some((p) => !p.exists || (p.data() || {}).hash !== d.hash)) throw { code: 'broken' };
        return { ...d, json: ps.map((p) => p.data().data).join('') };
      });
    });
  }
  function deleteBackup(ref, parts) {
    const dels = [];
    for (let i = 0; i < (parts || 0); i++) dels.push(ref.collection('parts').doc(String(i)).delete());
    return Promise.all(dels).then(() => ref.delete());
  }

  // ---------- 自動保存 ----------
  let timer = null, dirty = false, saving = false, again = false, retryTimer = null;
  let denied = false; // このアカウントは許可されていない
  let offline = false;
  let pendingAsk = null; // サーバーにある控え（戻すかどうか、えらんでもらうまで保存しない）
  let lastErr = null;
  const canSave = () => !!(user && db && !denied && !unverified && !pendingAsk && S().linked === user.uid);

  function changed() {
    dirty = true;
    if (!S().on) return;
    clearTimeout(timer);
    timer = setTimeout(() => upload(), WAIT_MS);
  }
  function flush() {
    if (!dirty || !canSave()) return;
    clearTimeout(timer);
    upload();
  }
  function retryLater() {
    clearTimeout(retryTimer);
    retryTimer = setTimeout(() => { if (dirty) upload(); }, 60 * 1000);
  }

  function upload(force) {
    if (!canSave()) return Promise.resolve(false);
    if (saving) { again = true; return Promise.resolve(false); }
    const s = S();
    const { json, sum } = localData();
    // まっさらな中身では、サーバーを上書きしない
    if (isEmptySum(sum)) { dirty = false; return Promise.resolve(false); }
    const h = hashOf(json);
    if (!force && h === s.hash) { dirty = false; draw(); return Promise.resolve(true); }
    if (navigator.onLine === false) { offline = true; draw(); return Promise.resolve(false); }
    saving = true; dirty = false; offline = false;
    draw();
    const now = new Date();
    const today = ymd(now);
    const meta = { v: 1, hash: h, date: today, savedAt: now.getTime(), sum, ua: (navigator.platform || '').slice(0, 30) };
    const base = userDoc();
    const uid = user.uid;
    const sameDay = s.dailyDate === today;
    return withTimeout(writeBackup(base.collection('backup').doc('current'), json, meta, s.parts))
      .then((n) => withTimeout(writeBackup(base.collection('daily').doc(today), json, meta, sameDay ? s.dailyParts : 0)).then((m) => [n, m]))
      .then(([n, m]) => {
        if (!user || user.uid !== uid) return false;
        Object.assign(S(), { hash: h, lastOk: Date.now(), parts: n, dailyDate: today, dailyParts: m });
        lastErr = null;
        keep();
        prune(today);
        return true;
      })
      .catch((e) => { dirty = true; saveError(e); return false; })
      .finally(() => {
        saving = false;
        draw();
        if (again) { again = false; changed(); }
      });
  }
  function saveError(e) {
    const code = (e && e.code) || '';
    if (code === 'permission-denied') { refused(); return; }
    // 電波がない・つながりにくいときは、そっと待ってから、もう一度
    if (code === 'unavailable' || code === 'timeout' || code === 'deadline-exceeded' || navigator.onLine === false) offline = true;
    else lastErr = code || 'error';
    retryLater();
  }

  // 30日より古い日ごとの控えを消す（1日1回）
  function prune(today) {
    const s = S();
    if (s.lastPrune === today || !user) return;
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - KEEP_DAYS);
    const cutoff = ymd(d);
    const col = userDoc().collection('daily');
    withTimeout(col.where('date', '<', cutoff).get()).then((snap) => {
      const docs = (snap && snap.docs) || [];
      return Promise.all(docs.map((doc) => deleteBackup(doc.ref, (doc.data() || {}).parts)));
    }).then(() => { S().lastPrune = today; keep(); }, () => { /* 次の保存のときに、また */ });
  }

  // ログインしたら：この端末ではじめてなら、サーバーの控えを確かめてから保存をはじめる
  function checkServer() {
    const s = S();
    if (s.linked === user.uid) { if (dirty || !s.hash) upload(); return; }
    const uid = user.uid;
    readBackup(userDoc().collection('backup').doc('current')).then((d) => {
      if (!user || user.uid !== uid) return;
      let data = null;
      try { data = d ? JSON.parse(d.json) : null; } catch (e) { data = null; }
      if (!data || isEmptySum(summaryOf(data))) { link(); return; }
      pendingAsk = { data, savedAt: d.savedAt, sum: summaryOf(data), emptyHere: isEmptySum(localData().sum) };
      draw();
      openAsk();
    }).catch((e) => {
      const code = (e && e.code) || '';
      if (code === 'permission-denied') { refused(); return; }
      offline = true; draw();
      // 確かめられないうちは保存しない（あとで、もう一度）
      setTimeout(() => { if (user && user.uid === uid && S().linked !== uid) checkServer(); }, 60 * 1000);
    });
  }
  function link() {
    S().linked = user.uid;
    keep();
    upload();
  }
  function answerAsk(yes) {
    const a = pendingAsk;
    if (!a || !user) return;
    pendingAsk = null;
    closeAsk();
    if (yes) {
      App.applyBackup(a.data);
      if (App.render) App.render();
    } else {
      App.toast('このiPhoneの記録を、サーバーに保存していきます');
    }
    link();
    draw();
  }

  // ---------- サーバーから戻す（日ごとの控えの一覧） ----------
  let list = null; // null | 'loading' | 'error' | [{ id, date, savedAt, sum, parts }]
  function openList() {
    if (!user) return;
    list = 'loading';
    draw();
    withTimeout(userDoc().collection('daily').orderBy('date', 'desc').limit(40).get()).then((snap) => {
      list = ((snap && snap.docs) || []).map((doc) => ({ id: doc.id, ref: doc.ref, ...(doc.data() || {}) }));
      draw();
    }).catch((e) => {
      if (e && e.code === 'permission-denied') { refused(); list = null; return; }
      list = 'error';
      draw();
    });
  }
  function restoreFrom(item) {
    if (busy) return;
    if (!confirm(`${dayLabel(item.date)}の控えを戻しますか？\nいまの記録は消えずに、控えにあって足りない分が足されます。同じ日の歩数は、多いほうが残ります。`)) return;
    busy = true; draw();
    readBackup(item.ref).then((d) => {
      if (!d) throw { code: 'not-found' };
      const data = JSON.parse(d.json);
      App.applyBackup(data);
      if (App.render) App.render();
      list = null;
    }).catch((e) => {
      if (e && e.code === 'permission-denied') { refused(); return; }
      say('控えを読めませんでした。電波のよいところで、もう一度どうぞ');
    }).finally(() => { busy = false; draw(); });
  }

  // ---------- 画面 ----------
  const DENIED_TEXT = 'このアカウントでは、サーバーに保存できないようです。登録してある2人のどちらかのアドレスでログインしているか、たしかめてください。いちどログアウトして、ちがう方法でログインしなおすこともできます。';
  function draw() {
    box.hidden = false;
    let h = '<hr><p class="field-title">サーバーに自動バックアップ</p>';
    if (sdk === 'idle' || sdk === 'loading' || (sdk === 'ready' && !authReady)) {
      h += '<p class="sub sync-wait">準備しています…</p>';
    } else if (sdk === 'failed') {
      h += '<div class="sync-card"><p class="sync-note">サーバーにつながりませんでした。電波のよいところで、もう一度ためしてください。</p>' +
        '<button class="small ghost sync-wide" data-act="retry">もう一度つなぐ</button></div>';
    } else if (!user) {
      h += drawLoggedOut();
    } else {
      h += drawLoggedIn();
    }
    box.innerHTML = h;
    const em = $('syncEmail'), pw = $('syncPass');
    if (em) em.value = emailVal;
    if (pw) pw.value = passVal;
  }
  function msgHtml() {
    return msg ? `<p class="sync-msg ${msg.kind === 'ok' ? 'ok' : 'err'}" role="status">${esc(msg.text)}</p>` : '';
  }
  function drawLoggedOut() {
    let h = '<div class="sync-card">' +
      '<p class="sub sync-lead">ログインすると、記録が自動でサーバーに保存されます。iPhoneを替えたり、記録が消えたりしても、戻せます。日ごとの控えも30日ぶん残ります。</p>';
    if (mode === 'email') {
      h += '<div class="sync-form">' +
        `<input id="syncEmail" type="email" autocomplete="username" inputmode="email" placeholder="メールアドレス" ${busy ? 'disabled' : ''}>` +
        `<input id="syncPass" type="password" autocomplete="current-password" placeholder="パスワード（6文字以上）" ${busy ? 'disabled' : ''}>` +
        '<div class="backup-btns sync-btns">' +
        `<button class="small" data-act="email-login" ${busy ? 'disabled' : ''}>ログイン</button>` +
        `<button class="small ghost" data-act="email-new" ${busy ? 'disabled' : ''}>新しく登録</button>` +
        '</div>' +
        `<div class="sync-links"><button class="sync-link" data-act="email-reset" ${busy ? 'disabled' : ''}>パスワードを忘れた</button>` +
        '<button class="sync-link" data-act="back">← もどる</button></div>' +
        '</div>';
    } else {
      h += '<button class="small sync-google sync-wide" data-act="google"><span class="sync-g" aria-hidden="true">G</span>Googleでログイン</button>' +
        '<button class="small ghost sync-wide" data-act="email">✉ メールでログイン</button>';
      if (showHint || standalone()) {
        h += `<p class="sync-hint${showHint ? ' on' : ''}">ホーム画面のアプリでは、Googleのログインがうまく開かないことがあります。そのときは「メールでログイン」をつかってください。</p>`;
      }
    }
    return h + msgHtml() + '</div>';
  }
  function drawLoggedIn() {
    const s = S();
    if (unverified) {
      return '<div class="sync-card on">' +
        `<p class="sync-who"><span class="sync-dot bad" aria-hidden="true"></span><span class="sync-email">${esc(user.email || '')}</span><span class="sync-tag">確認まち</span></p>` +
        '<p class="sync-msg ok">確認メールを送りました。メールのリンクを押してから、もう一度ログインしてください</p>' +
        '<p class="sub">メールが見つからないときは、迷惑メールのフォルダも見てみてください。リンクを押したら「確認しました」を押します。</p>' +
        '<div class="backup-btns sync-btns">' +
        `<button class="small" data-act="verified" ${busy ? 'disabled' : ''}>確認しました</button>` +
        `<button class="small ghost sync-resend" data-act="resend" ${busy ? 'disabled' : ''}>確認メールをもう一度送る</button></div>` +
        msgHtml() +
        '<button class="sync-link sync-out" data-act="logout">ログアウト</button></div>';
    }
    let status;
    if (denied) status = '';
    else if (pendingAsk) status = 'サーバーの控えを戻すか、えらぶまで、保存はお休みしています';
    else if (saving) status = '保存しています…';
    else if (offline && dirty) status = '電波がもどったら、保存します';
    else if (s.lastOk) status = `最後に保存：${timeLabel(s.lastOk)}`;
    else if (isEmptySum(localData().sum)) status = 'まだ記録がないので、保存するものがありません';
    else status = 'まだ保存していません';
    let h = '<div class="sync-card on">' +
      `<p class="sync-who"><span class="sync-dot${denied ? ' bad' : ''}" aria-hidden="true"></span><span class="sync-email">${esc(user.email || 'ログイン中')}</span><span class="sync-tag">ログイン中</span></p>`;
    if (status) h += `<p class="backup-last sync-last">${esc(status)}</p>`;
    if (lastErr && !denied && !saving) h += '<p class="sync-msg err">うまく保存できませんでした。すこししたら、もう一度ためします。</p>';
    if (denied) h += `<p class="sync-msg err">${esc(DENIED_TEXT)}</p>`;
    if (pendingAsk) {
      h += `<div class="sync-ask"><p>${pendingAsk.emptyHere ? 'サーバーのデータを戻しますか？' : 'サーバーのデータを、このiPhoneに足しますか？'}</p>` +
        `<p class="sub">${esc(timeLabel(pendingAsk.savedAt))}の控え（${esc(sumLabel(pendingAsk.sum))}）</p>` +
        '<div class="backup-btns"><button class="small" data-act="ask-yes">' + (pendingAsk.emptyHere ? '戻す' : '足す') + '</button>' +
        '<button class="small ghost" data-act="ask-no">' + (pendingAsk.emptyHere ? '戻さない' : '足さない') + '</button></div></div>';
    } else if (!denied) {
      h += '<div class="backup-btns sync-btns">' +
        `<button class="small" data-act="save-now" ${saving ? 'disabled' : ''}>今すぐ保存</button>` +
        `<button class="small ghost" data-act="list" ${busy ? 'disabled' : ''}>サーバーから戻す</button></div>`;
    }
    if (list) {
      h += '<div class="sync-list">';
      if (list === 'loading') h += '<p class="sub">控えを読んでいます…</p>';
      else if (list === 'error') h += '<p class="sync-msg err">控えの一覧を読めませんでした。電波のよいところで、もう一度どうぞ。</p>';
      else if (!list.length) h += '<p class="sub">まだ、サーバーに控えがありません。</p>';
      else {
        h += '<p class="sub">戻したい日をえらびます（新しい順）</p><ul>' + list.map((it, i) =>
          `<li><button class="sync-item" data-act="pick" data-i="${i}" ${busy ? 'disabled' : ''}>` +
          `<span class="sync-day">${esc(dayLabel(it.date))}</span>` +
          `<span class="sync-time">${it.savedAt ? `${new Date(it.savedAt).getHours()}:${pad(new Date(it.savedAt).getMinutes())}` : ''}</span>` +
          `<span class="sync-sum">${esc(sumLabel(it.sum))}</span></button></li>`).join('') + '</ul>';
      }
      h += '<button class="sync-link" data-act="list-close">とじる</button></div>';
    }
    h += msgHtml();
    h += '<button class="sync-link sync-out" data-act="logout">ログアウト</button></div>';
    return h;
  }

  box.addEventListener('input', (e) => {
    if (e.target.id === 'syncEmail') emailVal = e.target.value;
    if (e.target.id === 'syncPass') passVal = e.target.value;
  });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.target.id === 'syncEmail' || e.target.id === 'syncPass')) { e.preventDefault(); emailAction('login'); }
  });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const act = b.dataset.act;
    if (act === 'google') googleLogin();
    else if (act === 'email') { mode = 'email'; msg = null; draw(); const em = $('syncEmail'); if (em && !emailVal) em.focus(); }
    else if (act === 'back') { mode = 'main'; msg = null; draw(); }
    else if (act === 'email-login') emailAction('login');
    else if (act === 'email-new') emailAction('new');
    else if (act === 'email-reset') emailAction('reset');
    else if (act === 'retry') ensureSdk();
    else if (act === 'logout') logout();
    else if (act === 'save-now') {
      msg = null;
      if (navigator.onLine === false) { say('電波がないようです。つながったら、自動で保存します'); dirty = true; return; }
      upload(true).then((ok) => {
        if (ok) App.toast('サーバーに保存しました');
        else if (isEmptySum(localData().sum)) say('まだ記録がないので、保存するものがありません', 'ok');
      });
    }
    else if (act === 'list') { msg = null; openList(); }
    else if (act === 'list-close') { list = null; draw(); }
    else if (act === 'pick') { const it = Array.isArray(list) && list[+b.dataset.i]; if (it) restoreFrom(it); }
    else if (act === 'verified') refreshVerified(true);
    else if (act === 'resend') resendVerify();
    else if (act === 'ask-yes') answerAsk(true);
    else if (act === 'ask-no') answerAsk(false);
  });

  // 新しいiPhone：サーバーの控えを戻すかたずねる小さなシート
  const askSheet = $('syncAskSheet');
  function openAsk() {
    if (!askSheet || !pendingAsk) return;
    $('syncAskTitle').textContent = pendingAsk.emptyHere ? 'サーバーのデータを戻しますか？' : 'サーバーのデータを足しますか？';
    $('syncAskText').textContent = pendingAsk.emptyHere
      ? `サーバーに、${timeLabel(pendingAsk.savedAt)}の控えがあります（${sumLabel(pendingAsk.sum)}）。このiPhoneに戻しますか？`
      : `サーバーに、${timeLabel(pendingAsk.savedAt)}の控えがあります（${sumLabel(pendingAsk.sum)}）。いまの記録は消えずに、足りない分が足されます。`;
    $('syncAskYes').textContent = pendingAsk.emptyHere ? '戻す' : '足す';
    $('syncAskNo').textContent = pendingAsk.emptyHere ? '戻さない' : '足さない';
    App.openSheet('syncAskSheet');
  }
  function closeAsk() { if (askSheet && !askSheet.hidden) App.closeSheet(askSheet); }
  if (askSheet) {
    $('syncAskYes').addEventListener('click', () => answerAsk(true));
    $('syncAskNo').addEventListener('click', () => answerAsk(false));
  }

  // ---------- きっかけ ----------
  $('openSettings').addEventListener('click', () => { draw(); ensureSdk(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);
  window.addEventListener('online', () => { offline = false; if (dirty || (user && S().linked !== user.uid)) { if (user && S().linked !== user.uid && !pendingAsk) checkServer(); else upload(); } draw(); });

  window.TekuSync = {
    changed,
    flush,
    // 自動保存がうまくいっているか（3日以内に保存できていれば true）
    healthy: () => !!(S().uid && S().lastOk && Date.now() - S().lastOk < 3 * 864e5),
  };

  // 一度ログインしたことがあれば、開いてすこししてから、そっとつなぐ
  draw();
  if (S().on) {
    const start = () => setTimeout(ensureSdk, 1200);
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
  }
})();
