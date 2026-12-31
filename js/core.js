/* ===== 核心工具：DOM、音效、撒花、存档 ===== */
window.Core = (function () {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function el(tag, cls, html) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (html != null) d.innerHTML = html;
    return d;
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- 音效（Web Audio 合成，不依赖任何外部文件） ---------- */
  var AC = null;
  function ensureAudio() {
    if (!AC && (window.AudioContext || window.webkitAudioContext)) {
      try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; }
    }
    if (AC && AC.state === 'suspended') AC.resume();
    return AC;
  }
  function tone(freq, start, dur, type, vol) {
    var ctx = ensureAudio();
    if (!ctx || !Store.get().sound) return;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, ctx.currentTime + start);
    g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, ctx.currentTime + start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(ctx.currentTime + start);
    o.stop(ctx.currentTime + start + dur + 0.02);
  }
  var sfx = {
    click: function () { tone(620, 0, 0.07, 'triangle', 0.08); },
    correct: function () { tone(523.25, 0, 0.16, 'sine', 0.14); tone(659.25, 0.09, 0.16, 'sine', 0.14); tone(783.99, 0.18, 0.26, 'sine', 0.14); },
    wrong: function () { tone(220, 0, 0.18, 'sawtooth', 0.07); tone(165, 0.12, 0.28, 'sawtooth', 0.07); },
    star: function () { tone(880, 0, 0.12, 'triangle', 0.12); tone(1174.66, 0.1, 0.22, 'triangle', 0.12); },
    unlock: function () { [392, 523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * 0.08, 0.3, 'sine', 0.11); }); },
    win: function () { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) { tone(f, i * 0.11, 0.42, 'triangle', 0.13); }); }
  };

  /* ---------- 撒花 ---------- */
  var fxCanvas, fxCtx, parts = [], fxRaf = null, dpr = 1;
  function initFx() {
    fxCanvas = document.getElementById('fx');
    if (!fxCanvas) return;
    fxCtx = fxCanvas.getContext('2d');
    resizeFx();
    window.addEventListener('resize', resizeFx);
  }
  function resizeFx() {
    if (!fxCanvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = window.innerWidth * dpr;
    fxCanvas.height = window.innerHeight * dpr;
    fxCanvas.style.width = window.innerWidth + 'px';
    fxCanvas.style.height = window.innerHeight + 'px';
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  var COLORS = ['#ffd76e', '#ff7eb6', '#7c6cff', '#4f8cff', '#3ddc97', '#ff9f43', '#ffffff'];
  function burst(x, y, n, spread) {
    if (!fxCanvas) initFx();
    if (!fxCanvas) return;
    n = n || 36; spread = spread || 1;
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2;
      var sp = (2.2 + Math.random() * 5.5) * spread;
      parts.push({
        x: x, y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 2.2,
        g: 0.16 + Math.random() * 0.08,
        life: 1, decay: 0.012 + Math.random() * 0.012,
        size: 3 + Math.random() * 5,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        shape: Math.random() < 0.35 ? 'rect' : 'circle'
      });
    }
    if (!fxRaf) { fxRaf = requestAnimationFrame(stepFx); }
  }
  function stepFx() {
    if (!fxCtx) return;
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    var alive = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.life <= 0) continue;
      alive++;
      p.vy += p.g; p.x += p.vx; p.y += p.vy;
      p.vx *= 0.995; p.rot += p.vr; p.life -= p.decay;
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.translate(p.x, p.y); fxCtx.rotate(p.rot);
      fxCtx.fillStyle = p.color;
      if (p.shape === 'rect') fxCtx.fillRect(-p.size, -p.size * 0.55, p.size * 2, p.size * 1.1);
      else { fxCtx.beginPath(); fxCtx.arc(0, 0, p.size * 0.62, 0, Math.PI * 2); fxCtx.fill(); }
      fxCtx.restore();
    }
    parts = parts.filter(function (p) { return p.life > 0 && p.y < window.innerHeight + 40; });
    if (alive > 0) { fxRaf = requestAnimationFrame(stepFx); }
    else { fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight); fxRaf = null; }
  }
  function confettiRain(n) {
    if (!fxCanvas) initFx();
    if (!fxCanvas) return;
    n = n || 90;
    for (var i = 0; i < n; i++) {
      parts.push({
        x: Math.random() * window.innerWidth, y: -20 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 1.6, vy: 1.5 + Math.random() * 3,
        g: 0.05, life: 1, decay: 0.004 + Math.random() * 0.004,
        size: 3 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.25,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        shape: Math.random() < 0.4 ? 'rect' : 'circle'
      });
    }
    if (!fxRaf) { fxRaf = requestAnimationFrame(stepFx); }
  }

  /* ---------- Toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }

  /* ---------- 存档 ---------- */
  var KEY = 'qimo-chu1-v1';

  /* ---------- 日期 / 等级 / 徽章 ---------- */
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  var MAX_LV = 20;
  function lvNeed(lv) { return 100 + (lv - 1) * 50; }
  function lvInfo(score) {
    var lv = 1, left = Math.max(0, score || 0), need = lvNeed(1);
    while (lv < MAX_LV && left >= need) { left -= need; lv++; need = lvNeed(lv); }
    return { lv: lv, cur: left, need: need, pct: lv >= MAX_LV ? 100 : Math.min(100, Math.round(left / need * 100)), max: MAX_LV };
  }
  function lvTitle(lv) {
    if (lv >= 20) return '满级大神';
    if (lv >= 15) return '期末战神';
    if (lv >= 10) return '十级达人';
    if (lv >= 5) return '五级新星';
    return '见习学徒';
  }
  var BADGES = [
    { id: 'first', em: '🌱', name: '首战告捷', desc: '完成第 1 节课' },
    { id: 'combo10', em: '🔥', name: '连击达人', desc: '单次连对 10 题' },
    { id: 'boss1', em: '⚔️', name: '斩魔勇士', desc: '击败大魔王 1 次' },
    { id: 'clean', em: '🧹', name: '错题清零', desc: '清空一次错题本' },
    { id: 'star30', em: '⭐', name: '摘星能手', desc: '累计获得 30 颗星' },
    { id: 'full', em: '👑', name: '单科满星', desc: '任意一科全部三星' },
    { id: 'lv10', em: '🏆', name: '十级达人', desc: '等级达到 Lv.10' },
    { id: 'q300', em: '📚', name: '勤学不辍', desc: '累计答题 300 道' },
    { id: 'exam1', em: '📝', name: '模考战士', desc: '完成 1 套期末模拟卷' },
    { id: 'exam100', em: '💯', name: '满分传奇', desc: '模拟卷拿到 100 分' }
  ];

  var Store = (function () {
    function defItems() { return { sword: 2, shield: 1, skip: 1, hint: 2 }; }
    function defStats() { return { answered: 0, correct: 0, lessons: 0, bossKills: 0, maxCombo: 0 }; }
    function defTask() { return { date: today(), ans: 0, lessons: 0, perfect: 0, claimed: false }; }
    function defWeek() { return { id: '', lessons: 0, exams: 0 }; }
    function weekKey() {
      var d = new Date(), y = d.getFullYear(), start = new Date(y, 0, 1);
      var w = Math.ceil((((d - start) / 86400000) + start.getDay() + 1) / 7);
      return y + '-W' + w;
    }
    function defCos() {
      return {
        av: '🦊', title: '',
        owned: ['🦊', 'c:char_boy', 'c:char_girl', 'c:char_cat', 'c:char_dog', 'c:char_rabbit', 'c:char_panda', 'c:char_fox', 'c:char_bear', 'c:char_dino',
          'c:bg_space', 'c:outfit_uniform', 'c:cloak_none', 'c:hat_none', 'c:hand_none', 'c:pet_none'],
        equip: { char: 'char_boy', bg: 'bg_space', outfit: 'outfit_uniform', cloak: 'cloak_none', hat: 'hat_none', hand: 'hand_none', pet: 'pet_none' },
        unlocked: []
      };
    }
    function merge(base, obj) { for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) base[k] = obj[k]; return base; }
    var data = { stars: {}, wrong: [], score: 0, sound: true, items: defItems(), badges: [], stats: defStats(), sign: { date: '', streak: 0, days: [], total: 0 }, task: defTask(), exam: {}, coins: 30, cos: defCos(), daily: null, goal: null, week: defWeek(), team: null };
    function applyRaw(d) {
      if (!d || typeof d !== 'object') return;
      data.stars = d.stars || {};
      data.wrong = Array.isArray(d.wrong) ? d.wrong : [];
      data.wrong.forEach(function (w) { if (typeof w.dueAt !== 'number') { w.st = w.st || 0; w.dueAt = Date.now(); } });
      data.score = d.score || 0;
      data.sound = d.sound !== false;
      data.items = merge(defItems(), d.items || {});
      data.badges = Array.isArray(d.badges) ? d.badges : [];
      data.stats = merge(defStats(), d.stats || {});
      var sg = d.sign || {};
      data.sign = { date: sg.date || '', streak: sg.streak || 0, days: Array.isArray(sg.days) ? sg.days : [], total: sg.total || 0 };
      data.task = d.task || defTask();
      data.week = (d.week && typeof d.week === 'object') ? d.week : defWeek();
      data.team = (d.team && typeof d.team === 'object' && d.team.code) ? d.team : null;
      data.exam = (d.exam && typeof d.exam === 'object') ? d.exam : {};
      data.coins = typeof d.coins === 'number' ? d.coins : 30;
      var bc = defCos();
      if (d.cos && typeof d.cos === 'object') {
        bc.av = d.cos.av || '🦊'; bc.title = d.cos.title || '';
        if (Array.isArray(d.cos.owned)) d.cos.owned.forEach(function (k) { if (bc.owned.indexOf(k) < 0) bc.owned.push(k); });
        if (d.cos.equip && typeof d.cos.equip === 'object') {
          for (var ek in bc.equip) if (d.cos.equip[ek]) bc.equip[ek] = d.cos.equip[ek];
        }
        if (Array.isArray(d.cos.unlocked)) bc.unlocked = d.cos.unlocked;
      }
      data.cos = bc;
      data.daily = (d.daily && typeof d.daily === 'object') ? d.daily : null;
      data.goal = (d.goal && typeof d.goal === 'object') ? d.goal : null;
    }
    function load() {
      try {
        var raw = localStorage.getItem(KEY);
        if (raw) { var d = JSON.parse(raw); if (d && typeof d === 'object') applyRaw(d); }
      } catch (e) { /* 本地文件环境可能禁用 storage，忽略 */ }
    }
    var onSaveCb = null;
    function save() {
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
      if (onSaveCb) { try { onSaveCb(); } catch (e2) { /* ignore */ } }
    }
    function grantBadge(id) {
      if (!data.badges) data.badges = [];
      if (data.badges.indexOf(id) >= 0) return false;
      data.badges.push(id);
      save();
      var b = null;
      for (var i = 0; i < BADGES.length; i++) if (BADGES[i].id === id) b = BADGES[i];
      if (b) toast('🏅 新徽章：' + b.name + '（' + b.desc + '）');
      return true;
    }
    function taskOf() {
      var t = today();
      if (!data.task || data.task.date !== t) { data.task = defTask(); data.task.date = t; save(); }
      return data.task;
    }
    load();
    return {
      get: function () { return data; },
      save: save,
      onSave: function (fn) { onSaveCb = fn; },
      exportSave: function () { return JSON.parse(JSON.stringify(data)); },
      replaceSave: function (d) { applyRaw(d); save(); },
      setStars: function (stageId, n) {
        if (!data.stars[stageId] || n > data.stars[stageId]) data.stars[stageId] = n;
        save();
      },
      totalStars: function () {
        var t = 0; for (var k in data.stars) t += data.stars[k];
        return t;
      },
      addScore: function (n) {
        data.score = Math.max(0, (data.score || 0) + n);
        save();
        if (lvInfo(data.score).lv >= 10) grantBadge('lv10');
      },
      addWrong: function (item) {
        // 同一题去重；新错题当天就要重做（间隔 1/3/7 天队列）
        data.wrong = data.wrong.filter(function (w) { return !(w.sid === item.sid && w.qid === item.qid); });
        item.st = 0; item.dueAt = Date.now();
        data.wrong.push(item);
        save();
      },
      removeWrong: function (sid, qid) {
        data.wrong = data.wrong.filter(function (w) { return !(w.sid === sid && w.qid === qid); });
        save();
      },
      /* ---- 错题间隔重做：今天到期的错题 ---- */
      wrongDue: function () {
        var now = Date.now();
        return (data.wrong || []).filter(function (w) { return !w.dueAt || w.dueAt <= now; });
      },
      /* 重做结果：答对进下一阶段（3 天 → 7 天 → 掌握移除）；答错回到当天 */
      reviewResult: function (sid, qid, ok) {
        var w = null;
        for (var i = 0; i < data.wrong.length; i++) if (data.wrong[i].sid === sid && data.wrong[i].qid === qid) { w = data.wrong[i]; break; }
        if (!w) return { ok: !!ok, mastered: true, gone: true };
        if (!ok) { w.st = 0; w.dueAt = Date.now(); save(); return { ok: false, mastered: false, st: 0, dueAt: w.dueAt }; }
        var st = w.st || 0;
        if (st >= 2) {
          data.wrong = data.wrong.filter(function (x) { return !(x.sid === sid && x.qid === qid); });
          save();
          return { ok: true, mastered: true, st: 3, dueAt: 0 };
        }
        w.st = st + 1;
        w.dueAt = Date.now() + (st === 0 ? 3 : 7) * 86400000;
        save();
        return { ok: true, mastered: false, st: w.st, dueAt: w.dueAt };
      },
      toggleSound: function () { data.sound = !data.sound; save(); return data.sound; },
      /* ---- 星币 / 学习伙伴装扮（学习解锁 + 明码兑换） ---- */
      getCos: function () { return data.cos; },
      setCos: function (patch) { for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) data.cos[k] = patch[k]; save(); },
      addCoins: function (n) { data.coins = Math.max(0, (data.coins || 0) + n); save(); return data.coins; },
      spendCoins: function (n) { if ((data.coins || 0) < n) return false; data.coins -= n; save(); return true; },
      /* ---- 道具 ---- */
      addItem: function (k, n) { data.items[k] = Math.max(0, (data.items[k] || 0) + (n == null ? 1 : n)); save(); },
      useItem: function (k) {
        if (!data.items[k] || data.items[k] <= 0) return false;
        data.items[k]--; save(); return true;
      },
      /* ---- 徽章 ---- */
      badge: function (id) { return grantBadge(id); },
      hasBadge: function (id) { return (data.badges || []).indexOf(id) >= 0; },
      /* ---- 统计 ---- */
      stat: function (k, n) { data.stats[k] = (data.stats[k] || 0) + (n == null ? 1 : n); save(); },
      setMax: function (k, v) { if (v > (data.stats[k] || 0)) { data.stats[k] = v; save(); } },
      /* ---- 签到 ---- */
      signIn: function () {
        var t = today();
        if (data.sign && data.sign.date === t) return { already: true, streak: data.sign.streak || 0, total: data.sign.total || (data.sign.days || []).length };
        var y = new Date(); y.setDate(y.getDate() - 1);
        var ys = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
        var prev = data.sign && data.sign.date;
        var newStreak = prev === ys ? ((data.sign.streak || 0) + 1) : 1;
        var days = (data.sign && Array.isArray(data.sign.days)) ? data.sign.days.slice() : [];
        if (days.indexOf(t) < 0) days.push(t);
        if (days.length > 120) days = days.slice(-120);
        var total = Math.max(((data.sign && data.sign.total) || 0) + 1, newStreak);
        data.sign = { date: t, streak: newStreak, days: days, total: total };
        data.items.sword = (data.items.sword || 0) + 1;
        save();
        return { already: false, streak: newStreak, total: total };
      },
      /* 本周学习记录（用于老师任务进度 / 家长周报） */
      weekLog: function () {
        var id = weekKey();
        if (!data.week || data.week.id !== id) { data.week = { id: id, lessons: 0, exams: 0 }; save(); }
        return data.week;
      },
      logWeek: function (k, n) {
        var w = this.weekLog();
        w[k] = (w[k] || 0) + (n == null ? 1 : n);
        save();
        return w;
      },
      /* ---- 每日任务 ---- */
      task: function () { return taskOf(); },
      taskAdd: function (k, n) { var tk = taskOf(); tk[k] = (tk[k] || 0) + (n == null ? 1 : n); save(); return tk; },
      claimTask: function () {
        var tk = taskOf();
        if (tk.claimed || tk.ans < 10 || tk.lessons < 1 || tk.perfect < 1) return false;
        tk.claimed = true;
        data.items.sword = (data.items.sword || 0) + 1;
        data.items.shield = (data.items.shield || 0) + 1;
        data.items.hint = (data.items.hint || 0) + 1;
        data.score = (data.score || 0) + 50;
        save();
        return true;
      },
      /* ---- 期末模拟卷成绩 ---- */
      saveExam: function (sub, score) {
        if (!data.exam) data.exam = {};
        var rec = data.exam[sub] || { best: 0, last: 0, date: '' };
        var t = today();
        var firstToday = rec.date !== t;
        rec.last = score;
        var isBest = score > (rec.best || 0);
        if (isBest) rec.best = score;
        if (firstToday) rec.date = t;
        data.exam[sub] = rec;
        save();
        return { best: rec.best, isBest: isBest, firstToday: firstToday };
      },
      reset: function () {
        data.stars = {}; data.wrong = []; data.score = 0;
        data.items = defItems(); data.badges = []; data.stats = defStats();
        data.sign = { date: '', streak: 0, days: [], total: 0 }; data.task = defTask(); data.exam = {};
        data.coins = 30; data.cos = defCos(); data.daily = null; data.goal = null; data.week = defWeek(); data.team = null;
        save();
      }
    };
  })();

  /* ---------- 题目视图：选项洗牌（opts 与 why 成对打乱，答案位置随之重算） ---------- */
  function qview(q) {
    if (!q || !q.opts || !q.opts.length || q.type === 'fill') return q;
    var n = q.opts.length;
    var idx = [];
    for (var i = 0; i < n; i++) idx.push(i);
    for (var j = n - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var t = idx[j]; idx[j] = idx[k]; idx[k] = t;
    }
    var opts = idx.map(function (i) { return q.opts[i]; });
    var why = (q.why && q.why.length === n) ? idx.map(function (i) { return q.why[i]; }) : q.why;
    var a = idx.indexOf(q.a);
    return { q: q.q, opts: opts, why: why, a: a, explain: q.explain, type: q.type, lv: q.lv, accept: q.accept };
  }

  return { $: $, $$: $$, esc: esc, el: el, shuffle: shuffle, sfx: sfx, burst: burst, confettiRain: confettiRain, toast: toast, Store: Store, initFx: initFx, qview: qview, lvInfo: lvInfo, lvTitle: lvTitle, BADGES: BADGES, today: today };
})();
