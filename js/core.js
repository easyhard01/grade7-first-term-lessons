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
  var Store = (function () {
    var data = { stars: {}, wrong: [], score: 0, sound: true };
    function load() {
      try {
        var raw = localStorage.getItem(KEY);
        if (raw) {
          var d = JSON.parse(raw);
          if (d && typeof d === 'object') {
            data.stars = d.stars || {};
            data.wrong = Array.isArray(d.wrong) ? d.wrong : [];
            data.score = d.score || 0;
            data.sound = d.sound !== false;
          }
        }
      } catch (e) { /* 本地文件环境可能禁用 storage，忽略 */ }
    }
    function save() {
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
    }
    load();
    return {
      get: function () { return data; },
      save: save,
      setStars: function (stageId, n) {
        if (!data.stars[stageId] || n > data.stars[stageId]) data.stars[stageId] = n;
        save();
      },
      totalStars: function () {
        var t = 0; for (var k in data.stars) t += data.stars[k];
        return t;
      },
      addScore: function (n) { data.score = Math.max(0, (data.score || 0) + n); save(); },
      addWrong: function (item) {
        // 同一题去重
        data.wrong = data.wrong.filter(function (w) { return !(w.sid === item.sid && w.qid === item.qid); });
        data.wrong.push(item);
        save();
      },
      removeWrong: function (sid, qid) {
        data.wrong = data.wrong.filter(function (w) { return !(w.sid === sid && w.qid === qid); });
        save();
      },
      toggleSound: function () { data.sound = !data.sound; save(); return data.sound; },
      reset: function () { data.stars = {}; data.wrong = []; data.score = 0; save(); }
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

  return { $: $, $$: $$, esc: esc, el: el, shuffle: shuffle, sfx: sfx, burst: burst, confettiRain: confettiRain, toast: toast, Store: Store, initFx: initFx, qview: qview };
})();
