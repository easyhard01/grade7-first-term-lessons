/* ===== 应用：首页 → 学科课程列表 → 独立互动课件（每关一课） ===== */
(function () {
  'use strict';
  var C = window.Core;
  var app = document.getElementById('app');
  var LESSONS = window.LESSONS || [];

  window.SUBJECT_META = {
    math: { name: '数学', icon: '📐', color: '#4f8cff', tag: '有理数 · 整式 · 方程 · 几何' },
    chinese: { name: '语文', icon: '📖', color: '#f43f5e', tag: '字词 · 名著 · 古诗文 · 语言' },
    english: { name: '英语', icon: '🔤', color: '#10b981', tag: '名词 · 时态 · 介词 · 交际' },
    history: { name: '历史', icon: '🏛️', color: '#f59e0b', tag: '史前 · 夏商周 · 秦汉 · 南北朝' },
    geo: { name: '地理', icon: '🌍', color: '#06b6d4', tag: '地球 · 地图 · 大洲 · 气候' },
    polity: { name: '道法', icon: '🌟', color: '#a855f7', tag: '少年 · 友谊 · 师长 · 生命' }
  };
  var ORDER = ['math', 'chinese', 'english', 'history', 'geo', 'polity'];
  var RANKS = [
    { min: 75, name: '全科王者', em: '👑' },
    { min: 50, name: '学霸预备役', em: '🏆' },
    { min: 30, name: '闯关达人', em: '🔥' },
    { min: 15, name: '学科小能手', em: '🌟' },
    { min: 5, name: '见习勇士', em: '⚔️' },
    { min: 0, name: '初出茅庐', em: '🌱' }
  ];
  var state = { screen: 'home', subjectId: null };

  function getRank(stars) {
    for (var i = 0; i < RANKS.length; i++) if (stars >= RANKS[i].min) return RANKS[i];
    return RANKS[RANKS.length - 1];
  }
  function lessonsOf(sub) { return LESSONS.filter(function (l) { return l.subject === sub; }); }
  function doneCount(sub) { return lessonsOf(sub).filter(function (l) { return (C.Store.get().stars[l.id] || 0) >= 1; }).length; }
  function subjectStars(sub) { return lessonsOf(sub).reduce(function (a, l) { return a + (C.Store.get().stars[l.id] || 0); }, 0); }
  function maxStars() { return LESSONS.length * 3; }
  function heroChars(str) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      out += '<span style="animation-delay:' + (i * 0.05) + 's">' + ch + '</span>';
    }
    return out;
  }

  /* ---------- 首页 ---------- */
  function renderHome() {
    var st = C.Store.get();
    var total = C.Store.totalStars();
    var max = maxStars();
    var pct = max ? Math.round(total / max * 100) : 0;
    var rank = getRank(total);
    var allDone = LESSONS.length > 0 && LESSONS.every(function (l) { return (st.stars[l.id] || 0) >= 1; });
    var cards = ORDER.map(function (sub, i) {
      var m = window.SUBJECT_META[sub];
      var ls = lessonsOf(sub), ss = subjectStars(sub), done = doneCount(sub);
      var p = ls.length ? Math.round(ss / (ls.length * 3) * 100) : 0;
      return '<button class="subject-card" data-sub="' + sub + '" style="--sc:' + m.color + ';animation-delay:' + (i * 0.06) + 's">' +
        '<div class="top"><div class="subject-icon">' + m.icon + '</div><div><h3>' + m.name + '</h3><div class="tag">' + m.tag + '</div></div></div>' +
        '<div class="stars-row"><span>⭐ ' + ss + ' / ' + (ls.length * 3) + '</span><span>· ' + done + ' / ' + ls.length + ' 课</span></div>' +
        '<div class="mini-bar"><i style="width:' + p + '%"></i></div>' +
        '<span class="go">进入 →</span></button>';
    }).join('');
    app.innerHTML =
      '<div class="hero">' +
        '<div class="hero-tag">🔥 初一上学期 · 期末冲刺 · 六科全考点</div>' +
        '<h1>' + heroChars('看一遍就记住') + '</h1>' +
        '<p class="sub">35 节互动仿真课件 · 每课 1 个专属动画 · <b>1 秒记住一个考点</b></p>' +
        '<div class="hero-stats">' +
          '<div class="hs"><b>35</b><span>节互动课</span></div>' +
          '<div class="hs"><b>245</b><span>道错因练习</span></div>' +
          '<div class="hs"><b>35</b><span>个专属仿真</span></div>' +
          '<div class="hs"><b>6</b><span>大科目</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="progress-row">' +
        '<div class="rank-badge"><span class="em">' + rank.em + '</span><span>' + rank.name + '</span></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="stat">⭐ <b>' + total + '</b> / ' + max + '</div>' +
      '</div>' +
      '<div class="toolbar">' +
        (allDone ? '<button class="btn btn-gold btn-sm" data-act="cert">🏆 领取通关证书</button>' : '') +
        '<button class="btn btn-sm" data-act="poster">📤 分享成绩卡</button>' +
        '<button class="btn btn-sm" data-act="wrong">📕 错题本（' + st.wrong.length + '）</button>' +
        '<button class="btn btn-sm" data-act="sound">' + (st.sound ? '🔊 音效开' : '🔇 音效关') + '</button>' +
        '<button class="btn btn-sm" data-act="reset">🔄 重置进度</button>' +
      '</div>' +
      '<div class="subject-grid">' + cards + '</div>';
  }

  /* ---------- 学科课程列表 ---------- */
  function renderList() {
    var sub = state.subjectId;
    var m = window.SUBJECT_META[sub];
    var st = C.Store.get();
    var ls = lessonsOf(sub);
    var items = ls.map(function (l, i) {
      var stars = st.stars[l.id] || 0;
      var starHtml = '';
      for (var k = 0; k < 3; k++) starHtml += '<span class="' + (k < stars ? '' : 'off') + '">★</span>';
      return '<button class="lesson-card" data-lesson="' + l.id + '" style="--sc:' + m.color + ';animation-delay:' + (i * 0.05) + 's">' +
        '<div class="ln-num">' + (i + 1) + '</div>' +
        '<div class="ln-body"><h4>' + l.name + '</h4><p>' + l.goal[0] + '</p></div>' +
        '<div class="ln-right"><span class="ln-stars">' + starHtml + '</span><span class="ln-state">' + (stars >= 1 ? '已学完' : '未学') + '</span></div>' +
      '</button>';
    }).join('');
    app.innerHTML =
      '<div class="topbar"><button class="back" data-act="home">← 返回</button><h2><span class="dot"></span>' + m.name + ' · ' + ls.length + ' 节互动课</h2></div>' +
      '<div class="lesson-list">' + items + '</div>' +
      '<div class="toolbar" style="margin-top:22px"><button class="btn btn-sm" data-act="wrong">📕 错题本（' + st.wrong.length + '）</button></div>';
  }

  /* ---------- 打开课件 ---------- */
  function openLesson(id) {
    var list = lessonsOf(state.subjectId);
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) idx = i;
    if (idx < 0) return;
    var L = list[idx];
    state.screen = 'lesson';
    C.sfx.click();
    window.Lesson.start(L, {
      exit: function () { state.screen = 'list'; render(); },
      hasNext: function () { return idx < list.length - 1; },
      next: function () { openLesson(list[idx + 1].id); }
    });
  }

  /* ---------- 错题本 ---------- */
  function renderWrong() {
    var list = C.Store.get().wrong;
    var html;
    if (!list.length) {
      html = '<div class="empty">🎉 太棒了，错题本是空的！<br>继续学课件，保持零失误～</div>';
    } else {
      html = '<div class="wrong-list">' + list.slice().reverse().map(function (w) {
        return '<div class="wrong-item">' +
          '<span class="wt">' + w.subject + ' · ' + w.stage + '</span>' +
          '<div class="wq">' + w.q + '</div>' +
          '<div class="wa">你的答案：<span class="you">' + C.esc(w.your) + '</span>　正确答案：<b>' + C.esc(w.right) + '</b><br>💡 ' + C.esc(w.explain) + '</div>' +
        '</div>';
      }).join('') + '</div>';
    }
    app.innerHTML =
      '<div class="topbar"><button class="back" data-act="home">← 返回</button><h2>📕 错题本</h2>' +
        (list.length ? '<button class="btn btn-sm" data-act="clearWrong">清空</button>' : '') +
      '</div>' + html;
  }

  /* ---------- 证书 ---------- */
  function renderCert() {
    var total = C.Store.totalStars();
    var rank = getRank(total);
    var rows = ORDER.map(function (sub) {
      var m = window.SUBJECT_META[sub];
      return '<span style="display:inline-block;padding:6px 14px;border-radius:99px;font-size:13px;font-weight:800;margin:4px;background:' + m.color + '22;border:1px solid ' + m.color + '66">' + m.icon + ' ' + m.name + ' ' + subjectStars(sub) + '⭐</span>';
    }).join('');
    app.innerHTML =
      '<div class="topbar"><button class="back" data-act="home">← 返回</button><h2>🏆 通关证书</h2></div>' +
      '<div class="cert">' +
        '<div class="big">🏆</div>' +
        '<h2>初一上 · 互动课件</h2>' +
        '<p>恭喜你学完了全部 ' + LESSONS.length + ' 节互动课！<br>六科高频考点，你已经全部拿下。</p>' +
        '<p style="font-size:22px;color:#ffd76e;font-weight:900;margin-top:14px">' + rank.em + ' ' + rank.name + ' · ' + total + ' ⭐</p>' +
        '<div class="line">' + rows + '</div>' +
        '<div class="line" style="margin-top:18px"><button class="btn btn-primary" data-act="home">继续复习</button></div>' +
      '</div>';
  }

  /* ---------- 分享成绩卡 ---------- */
  function showPoster() {
    var st = C.Store.get();
    var total = C.Store.totalStars();
    var rank = getRank(total);
    var done = LESSONS.filter(function (l) { return (st.stars[l.id] || 0) >= 1; }).length;
    var cv = document.createElement('canvas');
    cv.width = 720; cv.height = 960;
    var x = cv.getContext('2d');
    var g = x.createLinearGradient(0, 0, 720, 960);
    g.addColorStop(0, '#1b1548'); g.addColorStop(0.5, '#2a1f66'); g.addColorStop(1, '#0e1a3a');
    x.fillStyle = g; x.fillRect(0, 0, 720, 960);
    for (var i = 0; i < 70; i++) {
      x.globalAlpha = 0.2 + Math.random() * 0.5;
      x.fillStyle = i % 3 ? '#ffffff' : '#ffd76e';
      x.fillRect(Math.random() * 720, Math.random() * 560, 2.5, 2.5);
    }
    x.globalAlpha = 1;
    x.textAlign = 'center';
    x.fillStyle = '#ffd76e'; x.font = '900 32px "Microsoft YaHei",sans-serif';
    x.fillText('初一上 · 期末冲刺', 360, 104);
    x.fillStyle = '#ffffff'; x.font = '900 64px "Microsoft YaHei",sans-serif';
    x.fillText('我学完了', 360, 196);
    x.fillStyle = '#ffd76e'; x.font = '900 68px "Microsoft YaHei",sans-serif';
    x.fillText(done + ' / ' + LESSONS.length + ' 节互动课', 360, 292);
    x.fillStyle = '#ffffff'; x.font = '900 50px "Microsoft YaHei",sans-serif';
    x.fillText(rank.em + ' ' + rank.name, 360, 402);
    x.fillStyle = '#ffd76e'; x.font = '900 40px "Microsoft YaHei",sans-serif';
    x.fillText('⭐ ' + total + ' 星 / ' + maxStars(), 360, 482);
    x.font = '700 26px "Microsoft YaHei",sans-serif';
    ORDER.forEach(function (sub, k) {
      var m = window.SUBJECT_META[sub];
      x.fillStyle = m.color;
      x.fillText(m.icon + ' ' + m.name + '  ' + subjectStars(sub) + '⭐', 200 + (k % 2) * 320, 570 + Math.floor(k / 2) * 52);
    });
    x.fillStyle = '#c7c3f0'; x.font = '700 22px "Microsoft YaHei",sans-serif';
    x.fillText('看一遍就记住 · 35 节互动仿真课件', 360, 826);
    x.fillText('—— 来挑战：你能拿几颗星？', 360, 872);
    var box = document.createElement('div');
    box.className = 'poster-mask';
    box.appendChild(cv);
    var tip = document.createElement('div');
    tip.className = 'poster-tip';
    tip.textContent = '📸 截图 / 长按保存，分享给同学 · 点空白关闭';
    box.appendChild(tip);
    box.addEventListener('click', function () { if (box.parentNode) box.parentNode.removeChild(box); });
    document.body.appendChild(box);
  }

  function render() {
    if (state.screen === 'home') renderHome();
    else if (state.screen === 'list') renderList();
    else if (state.screen === 'wrong') renderWrong();
    else if (state.screen === 'cert') renderCert();
    if (state.screen !== 'lesson') window.scrollTo(0, 0);
  }

  /* ---------- 事件 ---------- */
  app.addEventListener('click', function (e) {
    if (state.screen === 'lesson') { window.Lesson.handleClick(e); return; }
    var t = e.target.closest('[data-sub],[data-lesson],[data-act]');
    if (!t) return;
    if (t.dataset.sub) { state.subjectId = t.dataset.sub; state.screen = 'list'; C.sfx.click(); render(); return; }
    if (t.dataset.lesson) { openLesson(t.dataset.lesson); return; }
    var act = t.dataset.act;
    if (!act) return;
    if (act === 'home') { state.screen = 'home'; render(); }
    else if (act === 'wrong') { state.screen = 'wrong'; render(); }
    else if (act === 'cert') { state.screen = 'cert'; render(); }
    else if (act === 'poster') { showPoster(); }
    else if (act === 'sound') {
      var on = C.Store.toggleSound();
      t.textContent = on ? '🔊 音效开' : '🔇 音效关';
      if (on) C.sfx.click();
    } else if (act === 'reset') {
      if (window.confirm('确定要清空所有学习进度、积分和错题本吗？')) {
        C.Store.reset();
        C.toast('进度已重置，重新出发！');
        render();
      }
    } else if (act === 'clearWrong') {
      if (window.confirm('确定要清空错题本吗？')) {
        C.Store.get().wrong.length = 0;
        C.Store.save();
        render();
      }
    }
  });

  /* ---------- 背景光球 ---------- */
  (function addOrbs() {
    var box = document.getElementById('bg-fx');
    if (!box) return;
    var defs = [
      { c: '#7c6cff', s: 340, l: '-8%', t: '-10%' },
      { c: '#3b82f6', s: 280, l: '70%', t: '8%' },
      { c: '#ff7eb6', s: 240, l: '18%', t: '70%' },
      { c: '#3ddc97', s: 220, l: '78%', t: '66%' }
    ];
    defs.forEach(function (d, i) {
      var o = document.createElement('div');
      o.className = 'orb';
      o.style.cssText = 'background:' + d.c + ';width:' + d.s + 'px;height:' + d.s + 'px;left:' + d.l + ';top:' + d.t + ';animation-delay:' + (i * -4) + 's';
      box.appendChild(o);
    });
  })();

  C.initFx();
  render();
})();
