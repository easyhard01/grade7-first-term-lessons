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
    polity: { name: '道法', icon: '🌟', color: '#a855f7', tag: '少年 · 友谊 · 师长 · 生命' },
    bio: { name: '生物', icon: '🧬', color: '#22c55e', tag: '细胞 · 植物 · 动物 · 微生物 · 实验' }
  };
  var ORDER = ['math', 'chinese', 'english', 'history', 'geo', 'polity', 'bio'];
  var RANKS = [
    { min: 75, name: '全科王者', em: '👑' },
    { min: 50, name: '学霸预备役', em: '🏆' },
    { min: 30, name: '闯关达人', em: '🔥' },
    { min: 15, name: '学科小能手', em: '🌟' },
    { min: 5, name: '见习勇士', em: '⚔️' },
    { min: 0, name: '初出茅庐', em: '🌱' }
  ];
  /* 给每课练习题打难度标签：1 基础 / 2 提升 / 3 压轴（按题序由易到难 + 关键词升级） */
  LESSONS.forEach(function (l) {
    var qs = l.quiz || [], n = qs.length;
    qs.forEach(function (q, i) {
      if (q.lv) return;
      var lv = i < Math.ceil(n * 0.4) ? 1 : (i < n - 1 ? 2 : 3);
      var s = (q.q || '') + ' ' + (q.explain || '');
      if (/综合|探究|设计|实验|规律|推导|材料|应用|计算|评价|为什么|原因/.test(s)) lv = Math.max(lv, 2);
      q.lv = lv;
    });
  });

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
    var score = st.score || 0;
    var li = C.lvInfo(score);
    var sg = C.Store.signIn();
    if (!sg.already) C.toast('📅 每日签到 +⚔️ 剑 ×1（连续 ' + sg.streak + ' 天）');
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
        '<div class="hero-tag">🔥 初一上学期 · 期末冲刺 · 七科全考点</div>' +
        '<h1>' + heroChars('看一遍就记住') + '</h1>' +
        '<p class="sub">53 节互动仿真课件 · 每课 1 个专属动画 · <b>1 秒记住一个考点</b></p>' +
        '<div class="hero-stats">' +
          '<div class="hs"><b>53</b><span>节互动课</span></div>' +
          '<div class="hs"><b>430+</b><span>道分级练习</span></div>' +
          '<div class="hs"><b>44</b><span>道主观大题</span></div>' +
          '<div class="hs"><b>7</b><span>大科目</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="progress-row">' +
        '<div class="rank-badge"><span class="em">' + rank.em + '</span><span>' + rank.name + '</span></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="stat">⭐ <b>' + total + '</b> / ' + max + '</div>' +
      '</div>' +
      '<div class="xp-row"><span class="xp-lv">Lv.' + li.lv + ' ' + C.lvTitle(li.lv) + '</span><div class="xp-bar"><i style="width:' + li.pct + '%"></i></div><span class="xp-num">' + li.cur + ' / ' + li.need + ' XP</span></div>' +
      '<div class="toolbar">' +
        (allDone ? '<button class="btn btn-gold btn-sm" data-act="cert">🏆 领取通关证书</button>' : '') +
        '<button class="btn btn-sm btn-gold" data-act="exam">📝 期末模拟卷</button>' +
        '<button class="btn btn-sm" data-act="growth">📊 成长与道具</button>' +
        '<button class="btn btn-sm" data-act="rank">🏆 排行榜</button>' +
        '<button class="btn btn-sm" data-act="boss">👹 期末大魔王</button>' +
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
    else if (state.screen === 'boss') renderBoss();
    else if (state.screen === 'growth') renderGrowth();
    else if (state.screen === 'rank') renderRank();
    else if (state.screen === 'exam') renderExam();
    if (state.screen !== 'lesson') window.scrollTo(0, 0);
  }

  /* ---------- 排行榜：本机榜 + 班级接龙码 + Supabase 云榜（可选） ---------- */
  var RKEY = 'qimo-chu1-rank-v1';
  /* 内置云榜（Supabase 公开 publishable key，可安全放前端）——手机打开即用，无需填写 */
  var CLOUD_DEFAULT = { url: 'https://iofxsohpzsoogzoarckx.supabase.co', key: 'sb_publishable_2XORHYqlR1EzatvxYSi_SQ_-gbO_36K' };
  var rankData = { profile: { name: '我' }, board: [], remote: [], cloud: { url: CLOUD_DEFAULT.url, key: CLOUD_DEFAULT.key } };
  (function loadRank() {
    try {
      var raw = localStorage.getItem(RKEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && typeof d === 'object') {
          rankData.profile = d.profile || rankData.profile;
          rankData.board = Array.isArray(d.board) ? d.board : [];
          rankData.remote = Array.isArray(d.remote) ? d.remote : [];
          if (d.cloud && d.cloud.url && d.cloud.key) rankData.cloud = d.cloud;
        }
      }
    } catch (e) { /* ignore */ }
  })();
  function rankSave() { try { localStorage.setItem(RKEY, JSON.stringify(rankData)); } catch (e) {} }
  var cloudList = [];
  var cloudTried = false;
  var cloudLoaded = false; /* 是否真的成功拉到过云榜（拉到空列表也算，此时不再显示本机旧数据） */

  function myName() {
    var n = ((rankData.profile && rankData.profile.name) || '').trim();
    return (n === '我') ? '' : n;
  }
  function syncMyScore() {
    var st = C.Store.get();
    var nm = myName();
    var rec = { name: nm, score: st.score || 0, stars: C.Store.totalStars() };
    if (!nm) return rec; /* 没设昵称：不写入任何榜，避免一群“我”分不清 */
    rankData.board = (rankData.board || []).filter(function (b) { return b.name !== nm; });
    rankData.board.push(rec);
    rankSave();
    return rec;
  }
  function myCode() {
    var r = syncMyScore();
    if (!r.name) return '';
    return 'Z7|' + r.name + '|' + r.score + '|' + r.stars;
  }
  function importCodes(text) {
    var lines = String(text || '').split(/[\n,，;；]+/);
    var n = 0;
    lines.forEach(function (ln) {
      var m = ln.trim().match(/^Z7\|\s*(.+?)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*$/);
      if (!m) return;
      var nm = m[1], sc = +m[2], sr = +m[3];
      rankData.remote = (rankData.remote || []).filter(function (x) { return x.name !== nm; });
      rankData.remote.push({ name: nm, score: sc, stars: sr });
      n++;
    });
    rankSave();
    return n;
  }
  function rankList() {
    var seen = {}, arr = [];
    /* 云端有数据时以云榜为准（干净、不会有本机残留）；云端没数据/离线时才用本机榜+接龙 */
    var src = (cloudLoaded || (cloudList && cloudList.length)) ? (cloudList || []) : (rankData.board || []).concat(rankData.remote || []);
    src.forEach(function (r) {
      var nm = (r.name || '').trim() || '（未命名）';
      if (seen[nm]) { if ((r.score || 0) > (seen[nm].score || 0)) seen[nm].score = r.score; return; }
      var it = { name: nm, score: r.score || 0, stars: r.stars || 0 };
      seen[nm] = it; arr.push(it);
    });
    arr.sort(function (a, b) { return b.score - a.score || b.stars - a.stars; });
    return arr;
  }
  function cloudReady() { return !!(rankData.cloud && rankData.cloud.url && rankData.cloud.key); }
  function cloudBase() { return (rankData.cloud.url || '').replace(/\/+$/, ''); }
  function cloudHeaders() { return { apikey: rankData.cloud.key, Authorization: 'Bearer ' + rankData.cloud.key }; }
  function refreshCloud(cb) {
    if (!cloudReady()) { if (cb) cb(); return; }
    try {
      fetch(cloudBase() + '/rest/v1/scores?select=id,name,score,stars&order=score.desc&limit=100', { headers: cloudHeaders() })
        .then(function (r) { return r.json(); })
        .then(function (rows) {
          if (Array.isArray(rows)) { cloudList = rows.map(function (r) { return { id: r.id, name: r.name, score: r.score || 0, stars: r.stars || 0 }; }); cloudLoaded = true; }
          if (cb) cb();
        })
        .catch(function () { if (cb) cb(); C.toast('云榜读取失败，请检查地址和 key'); });
    } catch (e) { if (cb) cb(); }
  }
  function pushCloud() {
    if (!cloudReady()) { C.toast('请先填入 Supabase URL 和 anon key'); return; }
    var r = syncMyScore();
    if (!r.name) { C.toast('请先在上方「我的昵称」里填上真名并保存，再上传成绩'); return; }
    for (var ci = 0; ci < cloudList.length; ci++) {
      if (cloudList[ci].name === r.name) { C.toast('云端已有你名字的记录，不用重复上传（改名请找管理员）'); return; }
    }
    try {
      fetch(cloudBase() + '/rest/v1/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: rankData.cloud.key, Authorization: 'Bearer ' + rankData.cloud.key, Prefer: 'return=minimal' },
        body: JSON.stringify({ name: r.name, score: r.score, stars: r.stars })
      }).then(function () { C.toast('已上传到云端排行榜'); }).catch(function () { C.toast('上传失败，稍后再试'); });
    } catch (e) { C.toast('上传失败'); }
  }
  /* 自动记录：打开排行榜拉到云榜后，若我的分数比云端高就自动上传一条 */
  function cloudAutoPush() {
    if (!cloudReady()) return;
    var r = syncMyScore();
    if (!r.name) return; /* 没设昵称不自动上传 */
    var cur = null;
    for (var i = 0; i < cloudList.length; i++) if (cloudList[i].name === r.name) { cur = cloudList[i]; break; }
    if (cur) return; /* 云端已有同名记录：不重复插入，改分由管理员改 */
    if (r.score <= 0) return;
    try {
      fetch(cloudBase() + '/rest/v1/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: rankData.cloud.key, Authorization: 'Bearer ' + rankData.cloud.key, Prefer: 'return=minimal' },
        body: JSON.stringify({ name: r.name, score: r.score, stars: r.stars })
      }).catch(function () {});
    } catch (e) { /* ignore */ }
  }

  /* ---------- 管理员（Supabase Auth 登录）：只有管理员能改分 / 删记录 ---------- */
  var ADM_KEY = 'qimo-chu1-admin-v1';
  var adm = null;
  (function loadAdm() {
    try {
      var raw = localStorage.getItem(ADM_KEY);
      if (raw) { var d = JSON.parse(raw); if (d && d.token && d.exp > Date.now()) adm = d; }
    } catch (e) { /* ignore */ }
  })();
  function admOn() { return !!(adm && adm.token && adm.exp > Date.now()); }
  function admStoreSave() { try { if (adm) localStorage.setItem(ADM_KEY, JSON.stringify(adm)); else localStorage.removeItem(ADM_KEY); } catch (e) {} }
  function admHeaders(extra) {
    var h = { apikey: rankData.cloud.key, Authorization: 'Bearer ' + adm.token };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }
  function adminLogin() {
    var em = ((document.getElementById('admEmail') || {}).value || '').trim();
    var pw = (document.getElementById('admPass') || {}).value || '';
    if (!em || !pw) { C.toast('请输入管理员邮箱和密码'); return; }
    fetch(cloudBase() + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: rankData.cloud.key },
      body: JSON.stringify({ email: em, password: pw })
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok || !res.j || !res.j.access_token) {
          C.toast('登录失败：' + ((res.j && (res.j.error_description || res.j.msg || res.j.error)) || '账号或密码错误'));
          return;
        }
        adm = { token: res.j.access_token, email: em, exp: Date.now() + ((res.j.expires_in || 3600) - 60) * 1000 };
        admStoreSave(); C.toast('🛡 管理员登录成功'); refreshCloud(function () { render(); });
      }).catch(function () { C.toast('登录请求失败，请检查网络'); });
  }
  function adminLogout() { adm = null; admStoreSave(); C.toast('已退出管理员'); render(); }
  function adminSaveScore(id) {
    if (!admOn()) { C.toast('请先登录管理员'); return; }
    var inp = document.getElementById('admScore' + id);
    var inpN = document.getElementById('admName' + id);
    var v = inp ? parseInt(inp.value, 10) : NaN;
    var nn = inpN ? String(inpN.value || '').trim().slice(0, 12) : '';
    if (isNaN(v) || v < 0) { C.toast('请输入有效的分数（≥0）'); return; }
    if (!nn) { C.toast('名字不能为空'); return; }
    fetch(cloudBase() + '/rest/v1/scores?id=eq.' + id, {
      method: 'PATCH',
      headers: admHeaders({ 'Content-Type': 'application/json', Prefer: 'return=representation' }),
      body: JSON.stringify({ name: nn, score: v })
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && Array.isArray(res.j) && res.j.length) { C.toast('✅ 已保存：' + nn + ' ' + v + ' XP'); refreshCloud(function () { render(); }); }
        else C.toast('修改失败：' + ((res.j && res.j.message) || '没有权限或记录不存在'));
      }).catch(function () { C.toast('修改失败，请稍后再试'); });
  }
  function adminDel(id) {
    if (!admOn()) { C.toast('请先登录管理员'); return; }
    if (!window.confirm('确定要删除这条云端成绩记录吗？')) return;
    fetch(cloudBase() + '/rest/v1/scores?id=eq.' + id, {
      method: 'DELETE',
      headers: admHeaders({ Prefer: 'return=representation' })
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && Array.isArray(res.j) && res.j.length) { C.toast('🗑 已删除'); refreshCloud(function () { render(); }); }
        else C.toast('删除失败：' + ((res.j && res.j.message) || '没有权限或记录不存在'));
      }).catch(function () { C.toast('删除失败，请稍后再试'); });
  }
  function copyText(s) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        C.toast('已复制：' + s);
      } catch (e2) { C.toast('请手动复制：' + s); }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(s).then(function () { C.toast('已复制：' + s); }, fallback);
      } else fallback();
    } catch (e) { fallback(); }
  }

  function renderRank() {
    var st = C.Store.get();
    var rec = syncMyScore();
    if (cloudReady() && !cloudTried) { cloudTried = true; refreshCloud(function () { if (cloudLoaded) cloudAutoPush(); render(); }); }
    var code = myCode();
    var nameOk = !!myName();
    var list = rankList();
    var medals = ['🥇', '🥈', '🥉'];
    var rows = list.length ? list.slice(0, 50).map(function (r, i) {
      var isMe = r.name === rec.name;
      return '<div class="rk-row' + (isMe ? ' me' : '') + '">' +
        '<span class="rk-no">' + (medals[i] || (i + 1)) + '</span>' +
        '<span class="rk-name">' + C.esc(r.name) + (isMe ? ' <i>我</i>' : '') + '</span>' +
        '<span class="rk-score">' + r.score + ' XP</span>' +
        '<span class="rk-stars">⭐ ' + r.stars + '</span>' +
      '</div>';
    }).join('') : '<div class="rk-empty">还没有成绩。完成一节课后再来看看～</div>';
    var admHtml = '';
    if (!admOn()) {
      admHtml = '<div class="g-card">' +
        '<h3>🔐 管理员登录（改分 / 删记录）</h3>' +
        '<div class="rk-note">普通同学只能改昵称、自动上传自己的成绩；改分和删记录只有管理员登录后才能用。</div>' +
        '<div class="rk-row2"><input id="admEmail" class="fill-input" placeholder="管理员邮箱">' +
        '<input id="admPass" class="fill-input" type="password" placeholder="密码"></div>' +
        '<div class="rk-btns"><button class="btn btn-sm btn-primary" data-act="adminLogin">登录</button></div>' +
      '</div>';
    } else {
      var admRows = (cloudList || []).length ? cloudList.map(function (c) {
        return '<div class="adm-row">' +
          '<input class="fill-input adm-name-inp" id="admName' + c.id + '" maxlength="12" value="' + C.esc(c.name) + '">' +
          '<input class="fill-input adm-inp" id="admScore' + c.id + '" type="number" min="0" value="' + (c.score || 0) + '">' +
          '<button class="btn btn-sm btn-primary" data-act="admSave" data-i="' + c.id + '">保存</button>' +
          '<button class="btn btn-sm" data-act="admDel" data-i="' + c.id + '">删</button>' +
        '</div>';
      }).join('') : '<div class="rk-empty">云端还没有记录</div>';
      admHtml = '<div class="g-card adm-card">' +
        '<h3>🛡 管理员后台 <small style="opacity:.7;font-weight:400">' + C.esc(adm.email) + '</small>' +
        '<button class="btn btn-sm" data-act="adminLogout" style="float:right">退出</button></h3>' +
        '<div class="rk-note">下面是云端全部原始记录（含重复上传），改分/删除立刻生效，普通用户无此权限。</div>' +
        '<div class="adm-list">' + admRows + '</div>' +
      '</div>';
    }
    app.innerHTML =
      '<div class="growth-wrap">' +
        '<div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>🏆 排行榜</h2></div>' +
        (nameOk ? '' : '<div class="g-card" style="border-color:rgba(255,215,110,.55)"><h3>⚠️ 先设置你的名字</h3>' +
          '<div class="rk-note">现在还没有昵称，不会上传到班级榜（避免大家都叫“我”分不清）。请在下面「👤 我的昵称」里填上真实姓名或昵称，点「保存」，再上传成绩。</div></div>') +
        '<div class="g-card">' +
          '<h3>👤 我的昵称</h3>' +
          '<div class="rk-row2"><input id="rkName" class="fill-input" maxlength="12" value="' + C.esc(myName()) + '" placeholder="输入昵称（如 张小明）">' +
          '<button class="btn btn-sm btn-primary" data-act="saveName">保存</button></div>' +
        '</div>' +
        '<div class="g-card">' +
          '<h3>🎫 我的成绩码（发给同学 / 家长群）</h3>' +
          '<div class="rk-code" id="rkCode">' + (code ? C.esc(code) : '设置昵称后自动生成成绩码') + '</div>' +
          '<div class="rk-btns">' +
            '<button class="btn btn-sm" data-act="copyCode">📋 复制分享文案（发群）</button>' +
            '<button class="btn btn-sm" data-act="importOpen">📥 粘贴同学的码</button>' +
          '</div>' +
          '<div id="rkImportBox" class="rk-import" hidden>' +
            '<textarea id="rkImport" class="subj-input" placeholder="把同学发的成绩码粘到这里，可一次贴多行：\nZ7|张小明|480|92\nZ7|李小红|360|70"></textarea>' +
            '<button class="btn btn-sm btn-primary" data-act="importCodes">导入接龙榜</button>' +
          '</div>' +
        '</div>' +
        '<div class="g-card">' +
          '<h3>🏅 班级排行榜（' + list.length + ' 人）</h3>' +
          '<div class="rk-list">' + rows + '</div>' +
          '<div class="rk-note">' + ((cloudLoaded || (cloudList && cloudList.length)) ? '当前显示：☁️ 云端班级榜（同名只取最高分）' : '当前显示：本机榜 + 接龙导入（云端暂无数据或离线）') + '</div>' +
          '<div class="rk-btns"><button class="btn btn-sm" data-act="clearLocalBoard">🧹 清空本机榜 / 接龙数据</button></div>' +
        '</div>' +
        admHtml +
        '<div class="g-card">' +
          '<h3>☁️ 云端排行榜（Supabase · 可选）</h3>' +
          '<div class="rk-note">' + (cloudReady() ? '已配置，可点「刷新云榜」同步全班成绩' : '未配置：在 Supabase 免费建表后，把 Project URL 和 anon key 贴到下面即可启用') + '</div>' +
          '<input id="rkUrl" class="fill-input" placeholder="Project URL（https://xxxx.supabase.co）" value="' + C.esc((rankData.cloud && rankData.cloud.url) || '') + '">' +
          '<input id="rkKey" class="fill-input" style="margin-top:6px" placeholder="anon public key（eyJhbGciOi...）" value="' + C.esc((rankData.cloud && rankData.cloud.key) || '') + '">' +
          '<div class="rk-btns">' +
            '<button class="btn btn-sm btn-primary" data-act="saveCloud">保存配置</button>' +
            '<button class="btn btn-sm" data-act="pushCloud">📤 上传我的成绩</button>' +
            '<button class="btn btn-sm" data-act="refreshCloud">🔄 刷新云榜</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* ---------- 期末模拟卷（每科 100 分：选择/填空自动判分 + 解答题对照评分要点自评） ---------- */
  var EXAMS = window.EXAMS || [];
  var examSt = null;

  function examOf(sub) {
    for (var i = 0; i < EXAMS.length; i++) if (EXAMS[i].subject === sub) return EXAMS[i];
    return null;
  }
  function examNorm(s) {
    return String(s == null ? '' : s)
      .replace(/[\s　]+/g, '')
      .replace(/[０-９Ａ-Ｚａ-ｚ]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 65248); })
      .replace(/[－—–]/g, '-')
      .replace(/[（]/g, '(').replace(/[）]/g, ')')
      .replace(/，/g, ',')
      .toLowerCase()
      .replace(/度$|℃$|°$/g, '');
  }
  function examFlat(ex) {
    var list = [];
    ex.sections.forEach(function (sec) {
      sec.qs.forEach(function (q) { list.push({ sec: sec, q: q, score: sec.score, type: sec.type }); });
    });
    return list;
  }
  function examGrade(score) {
    if (score >= 100) return { em: '🏆', name: '满分传奇！' };
    if (score >= 90) return { em: '🥇', name: '学霸级' };
    if (score >= 80) return { em: '🥈', name: '优秀' };
    if (score >= 60) return { em: '🥉', name: '及格' };
    return { em: '💪', name: '继续加油' };
  }
  function examWrongAdd(it, idx, raw) {
    var q = it.q, sub = examSt.ex.subject;
    var m = window.SUBJECT_META[sub] || {};
    C.Store.addWrong({
      sid: sub, qid: 'exam:' + sub + ':' + idx, subject: m.name || '', stage: '模拟卷',
      q: q.q, your: raw, right: it.type === 'fill' ? (q.accept || [''])[0] : q.opts[q.a], explain: q.explain || ''
    });
  }

  function renderExamList() {
    var rec = (C.Store.get().exam) || {};
    var cards = ORDER.map(function (sub, i) {
      var m = window.SUBJECT_META[sub];
      var ex = examOf(sub);
      if (!ex) return '';
      var r = rec[sub] || {};
      var best = r.best || 0;
      return '<button class="exam-card" data-ex="' + sub + '" style="--sc:' + m.color + ';animation-delay:' + (i * 0.05) + 's">' +
        '<div class="ec-top"><span class="ec-icon">' + m.icon + '</span><div class="ec-tx"><h3>' + ex.name + '</h3>' +
        '<div class="ec-sub">满分 100 · 建议 ' + ex.minutes + ' 分钟 · 8 选择+4 填空+4 解答</div></div></div>' +
        '<div class="ec-foot"><span class="ec-best">' + (best ? '最好成绩 <b>' + best + ' 分</b>' : '还没考过') + '</span><span class="go">开始模拟 →</span></div>' +
      '</button>';
    }).join('');
    app.innerHTML =
      '<div class="growth-wrap">' +
        '<div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>📝 期末模拟卷</h2></div>' +
        '<div class="g-card"><h3>💡 怎么用</h3><div class="rk-note">每科一套按天津期末题型改编的 <b>100 分模拟卷</b>：8 道选择（每题 3 分）+ 4 道填空（每题 3 分）+ 4 道解答/主观（每题 16 分）。选择和填空自动判分、错题自动进错题本；解答题先自己写，再对照评分要点自评“满分 / 一半 / 0 分”。</div></div>' +
        '<div class="exam-grid">' + cards + '</div>' +
      '</div>';
  }

  function startExam(sub) {
    var ex = examOf(sub);
    if (!ex) return;
    examSt = { ex: ex, list: examFlat(ex), idx: 0, score: 0, picks: {}, got: {}, graded: {}, revealed: {}, finished: false, res: null };
    state.screen = 'exam';
    render();
  }

  function examOpt(i) {
    if (!examSt || examSt.graded[examSt.idx]) return;
    var it = examSt.list[examSt.idx], q = it.q;
    examSt.picks[examSt.idx] = i;
    examSt.graded[examSt.idx] = true;
    if (i === q.a) {
      examSt.got[examSt.idx] = it.score; examSt.score += it.score;
      C.sfx.correct(); try { C.burst(window.innerWidth / 2, window.innerHeight / 2, 20, 1); } catch (e) {}
    } else {
      examSt.got[examSt.idx] = 0; C.sfx.wrong();
      examWrongAdd(it, examSt.idx, q.opts[i]);
    }
    render();
  }

  function examCheck() {
    if (!examSt || examSt.graded[examSt.idx]) return;
    var it = examSt.list[examSt.idx], q = it.q;
    var inp = document.getElementById('exFillInput');
    var raw = inp ? inp.value : '';
    var val = examNorm(raw);
    var ok = val !== '' && (q.accept || []).some(function (a) { return examNorm(a) === val; });
    examSt.picks[examSt.idx] = raw;
    examSt.graded[examSt.idx] = true;
    if (ok) { examSt.got[examSt.idx] = it.score; examSt.score += it.score; C.sfx.correct(); }
    else { examSt.got[examSt.idx] = 0; C.sfx.wrong(); examWrongAdd(it, examSt.idx, raw || '（空）'); }
    render();
  }

  function examReveal() {
    if (!examSt) return;
    var ta = document.getElementById('exSubjInput');
    if (ta) examSt.picks[examSt.idx] = ta.value;
    examSt.revealed[examSt.idx] = true;
    render();
  }

  function examSelf(v) {
    if (!examSt || examSt.graded[examSt.idx]) return;
    var it = examSt.list[examSt.idx];
    var pts = v === 'full' ? it.score : v === 'half' ? Math.round(it.score / 2) : 0;
    examSt.graded[examSt.idx] = true;
    examSt.got[examSt.idx] = pts;
    examSt.score += pts;
    C.sfx.click(); render();
  }

  function examNext() {
    if (!examSt) return;
    examSt.idx++;
    if (examSt.idx >= examSt.list.length) { examFinish(); return; }
    C.sfx.click(); render();
  }

  function examFinish() {
    var sub = examSt.ex.subject, total = examSt.score;
    var res = C.Store.saveExam(sub, total);
    if (res.firstToday && total > 0) C.Store.addScore(total);
    C.Store.badge('exam1');
    if (total >= 100) C.Store.badge('exam100');
    examSt.finished = true; examSt.res = res;
    if (total >= 80) { C.sfx.win(); setTimeout(function () { C.confettiRain(total >= 100 ? 140 : 80); }, 200); }
    else if (total >= 60) C.sfx.star();
    else C.sfx.wrong();
    render();
  }

  function renderExam() {
    if (!examSt) { renderExamList(); return; }
    var m = window.SUBJECT_META[examSt.ex.subject];
    if (examSt.finished) {
      var total = examSt.score, g = examGrade(total);
      var subs = examSt.ex.sections.map(function (sec) {
        var cnt = 0, got = 0;
        examSt.list.forEach(function (it, i) {
          if (it.sec === sec) { cnt++; got += (examSt.got[i] || 0); }
        });
        return '<div class="rs">' + sec.name.split('（')[0] + '<b>' + got + ' / ' + (sec.score * cnt) + '</b></div>';
      }).join('');
      app.innerHTML =
        '<div class="ls-wrap" style="--sc:' + m.color + '">' +
          '<div class="topbar"><button class="back" data-act="ex-back">← 返回模拟卷</button><h2>📝 ' + examSt.ex.name + ' 成绩单</h2></div>' +
          '<div class="result-card">' +
            '<h2>' + g.em + ' ' + g.name + '</h2>' +
            '<div class="exam-total">' + total + '<small> / 100 分</small></div>' +
            '<div class="result-stats">' + subs + '</div>' +
            (examSt.res && examSt.res.isBest ? '<div class="reward-line">🎉 新纪录！这是你的最好成绩</div>' : '') +
            '<div class="rk-note" style="text-align:center">答错的选择/填空题已自动收进错题本；解答题按你对照评分要点的自评计分。</div>' +
            '<div class="result-actions">' +
              '<button class="btn btn-primary" data-act="ex-retry">🔁 再考一次</button>' +
              '<button class="btn" data-act="ex-back">返回模拟卷列表</button>' +
              '<button class="btn" data-act="rank">🏆 去排行榜晒成绩</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      return;
    }
    var totalQ = examSt.list.length;
    var it = examSt.list[examSt.idx], q = it.q, graded = !!examSt.graded[examSt.idx];
    var typeTip = it.type === 'choice' ? '选择' : it.type === 'fill' ? '填空' : '解答';
    var body = '';
    if (it.type === 'choice') {
      var opts = q.opts.map(function (o, i) {
        var cls = 'q-option';
        if (graded) {
          cls += ' dis';
          if (i === q.a) cls += ' correct';
          if (i === examSt.picks[examSt.idx] && i !== q.a) cls += ' wrong';
        }
        return '<button class="' + cls + '" data-act="ex-opt" data-i="' + i + '">' +
          '<span class="key">' + 'ABCD'.charAt(i) + '</span><span>' + C.esc(o) + '</span></button>';
      }).join('');
      var fb = '';
      if (graded) {
        var ok = examSt.picks[examSt.idx] === q.a;
        fb = '<div class="q-feedback show ' + (ok ? 'ok' : 'bad') + '">' +
          '<div class="fb-title">' + (ok ? '🎉 答对了！+' + it.score + ' 分' : '💡 错因诊断') + '</div>' +
          '<div class="fb-exp">' + C.esc((q.why && q.why[examSt.picks[examSt.idx]]) || '') +
            '<br><span class="fb-ex">' + C.esc(q.explain || '') + '</span></div>' +
          '<div class="next-row"><button class="btn btn-primary" data-act="ex-next">' + (examSt.idx >= totalQ - 1 ? '交卷看成绩 →' : '下一题 →') + '</button></div></div>';
      }
      body = '<div class="q-options">' + opts + '</div>' + fb;
    } else if (it.type === 'fill') {
      var fb2 = '';
      if (graded) {
        var picked = examSt.picks[examSt.idx] || '';
        var pkv = examNorm(picked);
        var okf = pkv !== '' && (q.accept || []).some(function (a) { return examNorm(a) === pkv; });
        fb2 = '<div class="q-feedback show ' + (okf ? 'ok' : 'bad') + '">' +
          '<div class="fb-title">' + (okf ? '🎉 答对了！+' + it.score + ' 分' : '💡 正确答案与解析') + '</div>' +
          '<div class="fb-exp">你的答案：<b>' + C.esc(picked || '（空）') + '</b><br>正确答案：<b>' + C.esc(q.accept[0]) + '</b>' +
            '<br><span class="fb-ex">' + C.esc(q.explain || '') + '</span></div>' +
          '<div class="next-row"><button class="btn btn-primary" data-act="ex-next">' + (examSt.idx >= totalQ - 1 ? '交卷看成绩 →' : '下一题 →') + '</button></div></div>';
      }
      body = '<div class="fill-row"><input class="fill-input" id="exFillInput" autocomplete="off" placeholder="填答案（分数写成 3/4，负数写 -3）"' +
        (graded ? ' disabled value="' + C.esc(examSt.picks[examSt.idx] || '').replace(/"/g, '&quot;') + '"' : '') + '>' +
        '<button class="btn btn-primary" data-act="ex-check"' + (graded ? ' disabled' : '') + '>提交</button></div>' + fb2;
    } else {
      var revealed = !!examSt.revealed[examSt.idx];
      var savedTxt = examSt.picks[examSt.idx] || '';
      var fbS = '';
      if (graded) {
        fbS = '<div class="q-feedback show ok"><div class="fb-title">✍️ 本题你给自己打了 ' + (examSt.got[examSt.idx] || 0) + ' 分（满分 ' + it.score + ' 分）</div></div>' +
          '<div class="next-row"><button class="btn btn-primary" data-act="ex-next">' + (examSt.idx >= totalQ - 1 ? '交卷看成绩 →' : '下一题 →') + '</button></div>';
      } else if (revealed) {
        fbS = '<div class="subj-ans" style="margin-top:10px">' +
          '<div class="subj-points"><b>评分要点：</b><ul>' + q.points.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div>' +
          '<div class="subj-answer"><b>参考答案：</b>' + q.answer + '</div>' +
          '<div class="next-row"><button class="btn btn-sm btn-primary" data-act="ex-self" data-v="full">满分 ' + it.score + ' 分</button>' +
          '<button class="btn btn-sm" data-act="ex-self" data-v="half">一半 ' + Math.round(it.score / 2) + ' 分</button>' +
          '<button class="btn btn-sm" data-act="ex-self" data-v="zero">0 分</button></div>' +
          '</div>';
      }
      body = '<textarea class="subj-input" id="exSubjInput"' + (revealed || graded ? ' disabled' : '') + ' placeholder="先自己写出解答过程，再点下方按钮对照评分要点">' + C.esc(savedTxt) + '</textarea>' +
        (revealed || graded ? '' : '<div class="next-row"><button class="btn btn-primary" data-act="ex-reveal">写完了，看评分要点与参考答案</button></div>') + fbS;
    }
    app.innerHTML =
      '<div class="ls-wrap" style="--sc:' + m.color + '">' +
        '<div class="topbar"><button class="back" data-act="ex-back">← 退出</button><h2>📝 ' + examSt.ex.name + '</h2><span class="score">' + (examSt.idx + 1) + ' / ' + totalQ + '</span></div>' +
        '<div class="exam-prog"><i style="width:' + Math.round((examSt.idx + (graded ? 1 : 0)) / totalQ * 100) + '%"></i></div>' +
        '<div class="q-card">' +
          '<div class="quiz-head"><span class="combo">' + it.sec.name.split('（')[0] + '</span><span class="score">' + it.score + ' 分</span></div>' +
          '<div class="q-text"><span class="qno">' + typeTip + '</span>' + q.q.replace(/\n/g, '<br>') + '</div>' +
          body +
        '</div>' +
      '</div>';
    if (it.type === 'fill' && !graded) {
      var inp = document.getElementById('exFillInput');
      if (inp) inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); var b = app.querySelector('[data-act="ex-check"]'); if (b) b.click(); }
      });
    }
  }

  /* ---------- 成长中心：等级 · 道具背包 · 每日任务 · 徽章墙 · 统计 ---------- */
  function renderGrowth() {
    var st = C.Store.get();
    var li = C.lvInfo(st.score || 0);
    var items = st.items || {};
    var badges = st.badges || [];
    var tk = C.Store.task();
    var stats = st.stats || {};
    var acc = stats.answered ? Math.round((stats.correct || 0) / stats.answered * 100) : 0;
    var ITEMS = [
      { k: 'sword', em: '⚔️', name: '剑 · 双倍经验', desc: '答题前点它，本题答对经验 ×2' },
      { k: 'shield', em: '🛡️', name: '盾 · 免扣一次', desc: '本关第一次答错不扣分、不进错题' },
      { k: 'skip', em: '⏭️', name: '跳过卡', desc: '跳过一道不会的题，不计对错' },
      { k: 'hint', em: '💡', name: '求助券', desc: '排除两个错误选项（选择题可用）' }
    ];
    var itemHtml = ITEMS.map(function (it) {
      return '<div class="g-item"><span class="g-item-em">' + it.em + '</span>' +
        '<div class="g-item-tx"><b>' + it.name + ' <i>×' + (items[it.k] || 0) + '</i></b><span>' + it.desc + '</span></div></div>';
    }).join('');
    var tasks = [
      { n: '答对 10 题', cur: tk.ans || 0, goal: 10 },
      { n: '完成 1 节课', cur: tk.lessons || 0, goal: 1 },
      { n: '拿 1 次三星', cur: tk.perfect || 0, goal: 1 }
    ];
    var taskDone = tk.ans >= 10 && tk.lessons >= 1 && tk.perfect >= 1;
    var taskHtml = tasks.map(function (t) {
      var p = Math.min(100, Math.round(t.cur / t.goal * 100));
      return '<div class="g-task"><div class="g-task-top"><span>' + t.n + '</span><b>' + Math.min(t.cur, t.goal) + ' / ' + t.goal + '</b></div>' +
        '<div class="g-bar"><i style="width:' + p + '%"></i></div></div>';
    }).join('') +
      (tk.claimed ? '<div class="g-task-ok">✅ 今日奖励已领取（⚔️×1 🛡️×1 💡×1 +50 XP）</div>'
        : '<button class="btn btn-sm ' + (taskDone ? 'btn-gold' : '') + '" data-act="claimTask"' + (taskDone ? '' : ' disabled') + '>' +
          (taskDone ? '🎁 领取今日奖励（⚔️🛡️💡 +50 XP）' : '完成 3 项任务即可领取奖励') + '</button>');
    var badgeHtml = C.BADGES.map(function (b) {
      var has = badges.indexOf(b.id) >= 0;
      return '<div class="g-badge' + (has ? ' has' : '') + '"><span class="g-badge-em">' + b.em + '</span><b>' + b.name + '</b><span>' + b.desc + '</span></div>';
    }).join('');
    app.innerHTML =
      '<div class="growth-wrap">' +
        '<div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>📊 成长中心</h2><span class="score">Lv.' + li.lv + '</span></div>' +
        '<div class="g-card g-lv">' +
          '<div class="g-lv-top"><span class="g-lv-num">Lv.' + li.lv + '</span><span class="g-lv-title">' + C.lvTitle(li.lv) + '</span></div>' +
          '<div class="g-bar"><i style="width:' + li.pct + '%"></i></div>' +
          '<div class="g-lv-sub">' + li.cur + ' / ' + li.need + ' XP · 累计 ' + (st.score || 0) + ' XP · 满级 Lv.' + li.max + '</div>' +
        '</div>' +
        '<div class="g-card"><h3>🛠 道具背包</h3><div class="g-items">' + itemHtml + '</div></div>' +
        '<div class="g-card"><h3>📅 每日任务（' + (tk.date || '') + '）</h3>' + taskHtml + '</div>' +
        '<div class="g-card"><h3>🏅 徽章墙（' + badges.length + ' / ' + C.BADGES.length + '）</h3><div class="g-badges">' + badgeHtml + '</div></div>' +
        '<div class="g-card"><h3>📈 学习统计</h3><div class="g-stats">' +
          '<div><b>' + (stats.answered || 0) + '</b><span>累计答题</span></div>' +
          '<div><b>' + acc + '%</b><span>正确率</span></div>' +
          '<div><b>' + (stats.lessons || 0) + '</b><span>完成课程</span></div>' +
          '<div><b>' + (stats.bossKills || 0) + '</b><span>击败大魔王</span></div>' +
          '<div><b>' + (stats.maxCombo || 0) + '</b><span>最高连击</span></div>' +
          '<div><b>' + ((st.sign && st.sign.streak) || 0) + '</b><span>连续签到</span></div>' +
        '</div></div>' +
      '</div>';
  }

  /* ---------- 期末大魔王（Boss 战：答对 -100 HP，答错掉红心，3 心用完失败） ---------- */
  var boss = null;

  function bossPool() {
    var qs = [];
    LESSONS.forEach(function (l) {
      (l.quiz || []).forEach(function (q) { qs.push({ q: q, lesson: l }); });
    });
    for (var i = qs.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = qs[i]; qs[i] = qs[j]; qs[j] = tmp;
    }
    return qs;
  }

  function newBoss() {
    var pool = bossPool().map(function (it) { return { q: C.qview(it.q), lesson: it.lesson }; });
    return { hp: 600, max: 600, hearts: 3, idx: 0, pool: pool, over: null, fb: null, hit: 0, sword: false, shield: false, hintSet: null };
  }

  function startBoss() { boss = newBoss(); state.screen = 'boss'; render(); }

  function bossAnswer(k) {
    if (!boss || boss.over || boss.fb) return;
    if (boss.hintSet && boss.hintSet.indexOf(k) >= 0) return;
    var item = boss.pool[boss.idx];
    if (!item) return;
    var q = item.q, right = k === q.a;
    boss.fb = { k: k, right: right, why: (q.why && q.why[k]) || '', explain: q.explain || '' };
    C.Store.stat('answered');
    if (right) {
      var dmg = boss.sword ? 200 : 100;
      boss.fb.dmg = dmg;
      boss.sword = false;
      boss.hp = Math.max(0, boss.hp - dmg);
      boss.hit++;
      C.Store.stat('correct'); C.Store.taskAdd('ans');
      if (boss.hp <= 0) { boss.over = 'win'; C.Store.stat('bossKills', 1); C.Store.badge('boss1'); }
      try { C.sfx.correct(); C.burst(window.innerWidth / 2, 200, 26, 1); } catch (err) {}
    } else {
      boss.sword = false;
      if (boss.shield) {
        boss.shield = false; boss.fb.shielded = true;
        try { C.sfx.star(); } catch (err3) {}
      } else {
        boss.hearts--;
        if (boss.hearts <= 0) boss.over = 'lose';
        try { C.sfx.wrong(); } catch (err2) {}
      }
    }
    render();
  }

  function bossNext() {
    if (!boss || boss.over) return;
    boss.fb = null; boss.hintSet = null; boss.sword = false;
    boss.idx = (boss.idx + 1) % boss.pool.length;
    render();
  }

  /* Boss 战道具：剑 200 伤害 / 盾免掉心 / 跳过换题 / 求助排 2 */
  function bossItem(k) {
    if (!boss || boss.over || boss.fb) return;
    if (k === 'sword') {
      if (boss.sword) return;
      if (!C.Store.useItem('sword')) { C.toast('没有剑了'); return; }
      boss.sword = true; C.sfx.click(); render(); return;
    }
    if (k === 'shield') {
      if (boss.shield) return;
      if (!C.Store.useItem('shield')) { C.toast('没有盾了'); return; }
      boss.shield = true; C.sfx.click(); render(); return;
    }
    if (k === 'skip') {
      if (!C.Store.useItem('skip')) { C.toast('没有跳过卡了'); return; }
      boss.fb = null; boss.hintSet = null; boss.sword = false;
      boss.idx = (boss.idx + 1) % boss.pool.length;
      C.sfx.click(); render(); return;
    }
    if (k === 'hint') {
      if (boss.hintSet) return;
      if (!C.Store.useItem('hint')) { C.toast('没有求助券了'); return; }
      var q = boss.pool[boss.idx].q;
      var wrongIdx = [];
      for (var x = 0; x < q.opts.length; x++) if (x !== q.a) wrongIdx.push(x);
      boss.hintSet = C.shuffle(wrongIdx).slice(0, 2);
      C.sfx.click(); render(); return;
    }
  }

  function bossItemBar() {
    var it = C.Store.get().items || {};
    function btn(k, em, name, active) {
      var n = it[k] || 0;
      return '<button class="item-btn' + (active ? ' on' : '') + (n <= 0 && !active ? ' off' : '') + '" data-act="boss-item" data-k="' + k + '"' + (n <= 0 && !active ? ' disabled' : '') + '>' +
        '<span class="iem">' + em + '</span><span class="inm">' + name + '</span><i>×' + n + '</i></button>';
    }
    return '<div class="item-bar boss-items">' + btn('sword', '⚔️', '剑·200伤害', boss.sword) + btn('shield', '🛡️', '盾·免掉心', boss.shield) +
      btn('skip', '⏭️', '跳过', false) + btn('hint', '💡', '求助', !!boss.hintSet) + '</div>';
  }

  function renderBoss() {
    if (!boss) boss = newBoss();
    var item = boss.pool[boss.idx];
    var hpPct = Math.max(0, Math.round(boss.hp / boss.max * 100));
    var hearts = '';
    for (var i = 0; i < 3; i++) hearts += i < boss.hearts ? '❤️' : '🖤';
    var html = '<div class="boss-wrap">' +
      '<div class="boss-head">' +
        '<button class="btn btn-sm" data-act="home">← 首页</button>' +
        '<div class="boss-title">👹 期末大魔王</div>' +
        '<div class="boss-hearts">' + hearts + '</div>' +
      '</div>' +
      '<div class="boss-arena">' +
        '<div class="boss-emoji' + (boss.fb && boss.fb.right ? ' hit' : '') + '">' +
          (boss.over === 'win' ? '💀' : boss.over === 'lose' ? '😈' : '👹') +
        '</div>' +
        '<div class="boss-bar"><i style="width:' + hpPct + '%"></i></div>' +
        '<div class="boss-hp">HP ' + boss.hp + ' / ' + boss.max + ' · 答对一题 -100</div>' +
      '</div>';
    if (boss.over === 'win') {
      html += '<div class="boss-result"><div class="br-em">🏆</div><h2>大魔王被打败了！</h2>' +
        '<p>剩余生命 ' + (boss.hearts > 0 ? new Array(boss.hearts + 1).join('❤️') : '') + '　你已经具备期末冲刺的实力！</p>' +
        '<button class="btn btn-gold" data-act="boss">再战一次</button></div>';
    } else if (boss.over === 'lose') {
      html += '<div class="boss-result"><div class="br-em">💀</div><h2>被大魔王击败了</h2>' +
        '<p>回到课程把错题再看一遍，再来挑战！</p>' +
        '<button class="btn btn-gold" data-act="boss">重新挑战</button></div>';
    } else if (item) {
      var q = item.q;
      var m = window.SUBJECT_META[item.lesson.subject] || { icon: '📘', name: '' };
      var optsHtml = q.opts.map(function (o, k) {
        var cls = 'boss-opt';
        if (boss.hintSet && boss.hintSet.indexOf(k) >= 0) cls += ' excl';
        if (boss.fb) {
          if (k === q.a) cls += ' right';
          else if (k === boss.fb.k) cls += ' wrong';
        }
        return '<button class="' + cls + '" data-act="boss-opt" data-k="' + k + '">' + o + '</button>';
      }).join('');
      html += '<div class="boss-q">' +
        bossItemBar() +
        '<div class="boss-sub">' + m.icon + ' ' + m.name + ' · ' + item.lesson.name + '</div>' +
        '<div class="boss-qtext">' + q.q + '</div>' +
        '<div class="boss-opts">' + optsHtml + '</div>' +
        (boss.fb
          ? '<div class="boss-fb ' + (boss.fb.right || boss.fb.shielded ? 'ok' : 'bad') + '">' +
              (boss.fb.right
                ? (boss.fb.dmg === 200 ? '⚔️ 神剑暴击！大魔王 -200 HP' : '💥 暴击！大魔王 -100 HP')
                : boss.fb.shielded ? '🛡️ 护盾生效，没有掉心！' : '💔 被反击了！' + (boss.fb.why ? '　' + boss.fb.why : '')) +
              (boss.fb.explain ? '<div class="boss-ex">' + boss.fb.explain + '</div>' : '') +
            '</div>' +
            '<button class="btn btn-primary btn-block" data-act="boss-next">下一招 →</button>'
          : '') +
      '</div>';
    }
    html += '</div>';
    app.innerHTML = html;
  }

  /* ---------- 事件 ---------- */
  app.addEventListener('click', function (e) {
    if (state.screen === 'lesson') { window.Lesson.handleClick(e); return; }
    var t = e.target.closest('[data-sub],[data-lesson],[data-ex],[data-act]');
    if (!t) return;
    if (t.dataset.sub) { state.subjectId = t.dataset.sub; state.screen = 'list'; C.sfx.click(); render(); return; }
    if (t.dataset.lesson) { openLesson(t.dataset.lesson); return; }
    if (t.dataset.ex) { C.sfx.click(); startExam(t.dataset.ex); return; }
    var act = t.dataset.act;
    if (!act) return;
    if (act === 'home') { state.screen = 'home'; render(); }
    else if (act === 'wrong') { state.screen = 'wrong'; render(); }
    else if (act === 'cert') { state.screen = 'cert'; render(); }
    else if (act === 'poster') { showPoster(); }
    else if (act === 'growth') { state.screen = 'growth'; render(); }
    else if (act === 'rank') { cloudTried = false; state.screen = 'rank'; render(); }
    else if (act === 'exam') { examSt = null; state.screen = 'exam'; render(); }
    else if (act === 'ex-opt') { examOpt(+t.dataset.i); }
    else if (act === 'ex-check') { examCheck(); }
    else if (act === 'ex-reveal') { examReveal(); }
    else if (act === 'ex-self') { examSelf(t.dataset.v); }
    else if (act === 'ex-next') { examNext(); }
    else if (act === 'ex-retry') { startExam(examSt ? examSt.ex.subject : 'math'); }
    else if (act === 'ex-back') { examSt = null; state.screen = 'exam'; render(); }
    else if (act === 'saveName') {
      var nv = ((document.getElementById('rkName') || {}).value || '').trim().slice(0, 12);
      if (!nv || nv === '我') { C.toast('昵称不能为空，也不能只写“我”，请填真名或网名'); return; }
      var oldNm = myName();
      rankData.profile.name = nv;
      if (oldNm && oldNm !== nv) {
        rankData.board = (rankData.board || []).filter(function (b) { return b.name !== oldNm; });
        rankData.remote = (rankData.remote || []).filter(function (b) { return b.name !== oldNm; });
        cloudList = []; cloudLoaded = false; cloudTried = false;
      }
      rankSave();
      C.toast('昵称已保存：' + nv + (oldNm && oldNm !== nv ? '（旧名字已替换）' : ''));
      render();
    }
    else if (act === 'copyCode') {
      var rc = syncMyScore();
      if (!rc.name) { C.toast('请先在上面填真名并点保存，再生成成绩码'); return; }
      var shareTxt = '【初一上期末闯关】' + rc.name + '：总 XP ' + rc.score + ' · ⭐' + rc.stars +
        '　成绩码：' + myCode() +
        '　同款链接：https://easyhard01.github.io/grade7-first-term-lessons/';
      copyText(shareTxt);
    }
    else if (act === 'clearLocalBoard') {
      if (!window.confirm('清空本机榜和接龙导入的旧数据？（不会动云端榜单）')) return;
      rankData.board = []; rankData.remote = []; rankSave();
      C.toast('已清空本机榜 / 接龙数据');
      render();
    }
    else if (act === 'importOpen') {
      var box = document.getElementById('rkImportBox');
      if (box) box.hidden = !box.hidden;
    }
    else if (act === 'importCodes') {
      var tx = document.getElementById('rkImport');
      var cnt = importCodes(tx ? tx.value : '');
      C.toast(cnt ? '已导入 ' + cnt + ' 位同学的成绩' : '没识别到成绩码，请检查格式');
      render();
    }
    else if (act === 'saveCloud') {
      var cu = ((document.getElementById('rkUrl') || {}).value || '').trim();
      var ck = ((document.getElementById('rkKey') || {}).value || '').trim();
      rankData.cloud = { url: cu, key: ck }; rankSave();
      cloudList = []; cloudLoaded = false; cloudTried = false;
      C.toast(cu && ck ? '云榜配置已保存' : '已清空云榜配置'); render();
    }
    else if (act === 'pushCloud') { pushCloud(); }
    else if (act === 'refreshCloud') { cloudTried = true; C.toast('正在刷新云榜…'); refreshCloud(function () { render(); }); }
    else if (act === 'adminLogin') { adminLogin(); }
    else if (act === 'adminLogout') { adminLogout(); }
    else if (act === 'admSave') { adminSaveScore(t.dataset.i); }
    else if (act === 'admDel') { adminDel(t.dataset.i); }
    else if (act === 'claimTask') { if (C.Store.claimTask()) { C.toast('🎁 今日任务奖励已领取！'); C.sfx.win(); render(); } }
    else if (act === 'boss') { startBoss(); }
    else if (act === 'boss-opt') { bossAnswer(+t.dataset.k); }
    else if (act === 'boss-next') { bossNext(); }
    else if (act === 'boss-item') { bossItem(t.dataset.k); }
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
        C.Store.badge('clean');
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
