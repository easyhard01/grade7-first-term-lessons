/* ===== 应用：首页 → 学科课程列表 → 独立互动课件（每关一课） ===== */
(function () {
  'use strict';
  var C = window.Core;
  var CP = window.Companion;
  var app = document.getElementById('app');
  var LESSONS = window.LESSONS || [];
  /* 学期标记：现有 53 节课都属于初一上；以后新增初一下/初二/初三课件时，在数据里加 term:'g7b' 等即可自动归类 */
  LESSONS.forEach(function (l) { if (!l.term) l.term = 'g7a'; });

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

  /* 学期规划（版面预留）：live:true 表示已上线；以后做好哪学期，把对应 live 改成 true 并加该学期课件即可 */
  var TERMS = [
    { id: 'g7a', name: '初一上', stage: '七年级 · 上学期', live: true, plan: '有理数 · 整式加减 · 一元一次方程 · 几何初步' },
    { id: 'g7b', name: '初一下', stage: '七年级 · 下学期', live: true, preview: true, plan: '相交线与平行线 · 实数 · 平面直角坐标系 · 三角形 · 不等式' },
    { id: 'g8a', name: '初二上', stage: '八年级 · 上学期', live: true, preview: true, plan: '全等三角形 · 轴对称 · 整式乘法与因式分解 · 分式 · 二次根式' },
    { id: 'g8b', name: '初二下', stage: '八年级 · 下学期', live: true, preview: true, plan: '勾股定理 · 平行四边形 · 一次函数 · 数据的分析' },
    { id: 'g9a', name: '初三上', stage: '九年级 · 上学期', live: true, preview: true, plan: '一元二次方程 · 二次函数 · 旋转 · 圆 · 概率初步' },
    { id: 'g9b', name: '初三下', stage: '九年级 · 下学期', live: true, preview: true, plan: '反比例函数 · 相似 · 锐角三角函数 · 投影与视图 · 中考总复习' }
  ];
  var state = { screen: 'home', term: 'g7a', subjectId: null, classData: null, classLoaded: false, classLoading: false, classErr: '' };
  function curTerm() {
    for (var i = 0; i < TERMS.length; i++) if (TERMS[i].id === state.term) return TERMS[i];
    return TERMS[0];
  }
  function termLessons(tid) {
    var id = tid || state.term;
    return LESSONS.filter(function (l) { return (l.term || 'g7a') === id; });
  }
  function getRank(stars) {
    for (var i = 0; i < RANKS.length; i++) if (stars >= RANKS[i].min) return RANKS[i];
    return RANKS[RANKS.length - 1];
  }
  function lessonsOf(sub) { return termLessons().filter(function (l) { return l.subject === sub; }); }
  function doneCount(sub) { return lessonsOf(sub).filter(function (l) { return (C.Store.get().stars[l.id] || 0) >= 1; }).length; }
  function subjectStars(sub) { return lessonsOf(sub).reduce(function (a, l) { return a + (C.Store.get().stars[l.id] || 0); }, 0); }
  function maxStars() { return termLessons().length * 3; }
  function termStars() { return termLessons().reduce(function (a, l) { return a + (C.Store.get().stars[l.id] || 0); }, 0); }
  function heroChars(str) {
    return str;
  }

  /* ---------- 首页 ---------- */
  function renderHome() {
    var st = C.Store.get();
    var term = curTerm();
    var sg = C.Store.signIn();
    if (!sg.already) C.toast('📅 每日签到 +⚔️ 剑 ×1（连续 ' + sg.streak + ' 天）');
    if (term.live) CP.checkUnlocks();
    var cos = C.Store.getCos();
    var nm = myName();
    var meChip = '<button class="me-chip" data-act="' + (nm ? 'rank' : 'gate') + '">' +
      (nm ? ('👤 ' + C.esc(nm) + (cos.title ? ' · ' + C.esc(cos.title) : '') + ' ✏️') : '👋 点这里起名字') + '</button>';
    var termTabs = TERMS.map(function (tm) {
      var act = tm.id === state.term;
      var cnt = termLessons(tm.id).length;
      return '<button class="term-tab' + (act ? ' active' : '') + (tm.live ? '' : ' locked') + '" data-term="' + tm.id + '">' +
        '<b>' + tm.name + '</b>' +
        '<span>' + (tm.live ? ((tm.preview ? '预习版 · ' : '已上线 · ') + cnt + ' 课') : '规划中') + '</span>' +
      '</button>';
    }).join('');
    var heroHtml =
      '<div class="hero hero-compact">' +
        '<div class="hero-top"><span class="hero-tag">🔥 初中三年 · ' + term.name + '</span>' + meChip + '</div>' +
        '<h1>' + heroChars('看一遍就记住') + '</h1>' +
        '<p class="sub">' + (term.live ? (term.preview ? '预习微课已上线，每科 1 节 · 完整互动仿真课陆续补齐' : '53 节互动仿真课件 · 每课 1 个专属动画 · <b>1 秒记住一个考点</b>') : '这一学期的课件正在备课，位置已预留，先把已上线的学期学透～') + '</p>' +
        '<div class="hero-line"><span><b>' + LESSONS.length + '</b> 节已上线</span><i>·</i><span><b>' + TERMS.length + '</b> 学期规划</span><i>·</i><span><b>7</b> 大科目</span><i>·</i><span><b>3</b> 年长期更新</span></div>' +
      '</div>' +
      '<div class="term-head"><h3>📚 我的学期</h3><span>初一上已上线，其余学期陆续更新</span></div>' +
      '<div class="term-tabs">' + termTabs + '</div>';
    if (!term.live) {
      var locks = ORDER.map(function (sub, i) {
        var m = window.SUBJECT_META[sub];
        return '<div class="subject-card locked" style="--sc:' + m.color + ';animation-delay:' + (i * 0.05) + 's">' +
          '<div class="top"><div class="subject-icon">' + m.icon + '</div><div><h3>' + m.name + '</h3><div class="tag">课件制作中 · 敬请期待</div></div></div>' +
          '<div class="stars-row"><span>🚧 本学期的互动课还没上线</span></div>' +
          '<span class="go">规划中</span></div>';
      }).join('');
      app.innerHTML = heroHtml +
        '<div class="g-card term-plan">' +
          '<h3>🚧 ' + term.name + ' · ' + term.stage + '（正在备课）</h3>' +
          '<div class="rk-note">这一学期的互动课和模拟卷还没上线，版面位置已经预留好。下面是这一学期的主要知识点规划：</div>' +
          '<div class="plan-line">' + term.plan + '</div>' +
          '<div class="rk-btns"><button class="btn btn-sm btn-primary" data-term="g7a">← 先去学 初一上（已上线）</button></div>' +
        '</div>' +
        '<div class="subject-grid">' + locks + '</div>';
      return;
    }
    var total = termStars();
    var max = maxStars();
    var pct = max ? Math.round(total / max * 100) : 0;
    var rank = getRank(total);
    var score = st.score || 0;
    var li = C.lvInfo(score);
    var tl = termLessons();
    var allDone = tl.length > 0 && tl.every(function (l) { return (st.stars[l.id] || 0) >= 1; });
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
    var taskHtml = '';
    if (state.classTask && state.classTask.text && state.classTask.week === weekId() && state.classTaskClass === myClass()) {
      var wkl = C.Store.weekLog();
      taskHtml = '<div class="home-task">📌 老师本周任务：<b>' + C.esc(state.classTask.text) + '</b>' +
        '<span>学完 ' + (wkl.lessons || 0) + '/' + (state.classTask.lessons || 0) + ' 课 · 模考 ' + (wkl.exams || 0) + '/' + (state.classTask.exams || 0) + ' 套</span></div>';
    }
    var sgv = st.sign || {};
    app.innerHTML = heroHtml +
      '<div class="progress-row">' +
        '<div class="rank-badge"><span class="em">' + rank.em + '</span><span>' + rank.name + '</span></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="stat">⭐ <b>' + total + '</b> / ' + max + '</div>' +
      '</div>' +
      '<div class="xp-row"><span class="xp-lv">Lv.' + li.lv + ' ' + C.lvTitle(li.lv) + '</span><div class="xp-bar"><i style="width:' + li.pct + '%"></i></div><span class="xp-num">' + li.cur + ' / ' + li.need + ' XP</span></div>' +
      taskHtml +
      '<div class="home-mini-row">' +
        '<button class="home-mini-btn" data-act="checkin">📅 21天打卡挑战 · 连续 <b>' + (sgv.streak || 0) + '</b> 天</button>' +
        '<button class="home-mini-btn" data-act="team">🧑‍🤝‍🧑 学习小队' + (st.team ? '：' + C.esc(st.team.name) : '：组队一起学') + '</button>' +
      '</div>' +
      '<button class="cmp-home" data-act="shop">' +
        '<span class="cmp-thumb">' + CP.svg(cos) + '</span>' +
        '<span class="cmp-home-tx"><b>我的学习搭子 · ' + C.esc((CP.MAP[cos.equip.char] || CP.MAP.char_boy).name.replace(' · ', ' ')) + '</b>' +
          '<span>已解锁 ' + CP.ownedCount() + ' / ' + CP.totalOwnable() + ' 件装扮 · 🪙 ' + (st.coins || 0) + '</span>' +
          '<i>' + (cos.title ? C.esc(cos.title) : '答题、清错题、考满分就能换新装扮') + '</i></span>' +
        '<span class="cmp-go">去装扮 →</span>' +
      '</button>' +
      '<div class="subject-grid">' + cards + '</div>' +
      '<div class="toolbar home-toolbar">' +
        (allDone ? '<button class="btn btn-gold btn-sm" data-act="cert">🏆 领取通关证书</button>' : '') +
        '<button class="btn btn-sm btn-gold" data-act="exam">📝 期末模拟卷</button>' +
        '<button class="btn btn-sm" data-act="boss">👹 期末大魔王</button>' +
        '<button class="btn btn-sm" data-act="growth">📊 成长与道具</button>' +
        '<button class="btn btn-sm" data-act="rank">🏆 排行榜</button>' +
        '<button class="btn btn-sm" data-act="poster">📤 分享成绩卡</button>' +
      '</div>' +
      '<div class="toolbar home-tools">' +
        '<button class="btn btn-sm" data-act="wrong">📕 错题本（' + st.wrong.length + '）</button>' +
        '<button class="btn btn-sm" data-act="account">☁️ 云存档' + (acct ? ' ✓' : '') + '</button>' +
        '<button class="btn btn-sm" data-act="sound">' + (st.sound ? '🔊 音效开' : '🔇 音效关') + '</button>' +
        '<button class="btn btn-sm" data-act="reset">🔄 重置进度</button>' +
      '</div>' +
      funHtml();
    maybeAutoSync();
    loadMyClassTask();
  }
  function funHtml() {
    var s = C.Store.get();
    var daily = s.daily || {};
    var streak = daily.date === C.today() ? (daily.streak || 0) : (daily.streak || 0);
    var dueN = C.Store.wrongDue().length;
    var wrongN = (s.wrong || []).length;
    var wk = weakSubjects()[0];
    var wkName = wk && window.SUBJECT_META[wk.sub] ? window.SUBJECT_META[wk.sub].name : '自动';
    var fun = [
      { act: 'daily', em: '🔥', t: '每日一题', s: '连胜 ' + streak + ' 天 · 答对 +10XP' },
      { act: 'rush', em: '⚡', t: '限时抢答', s: '10 秒一题 · 越快分越高' },
      { act: 'review', em: '🩹', t: '错题重做', s: dueN ? ('今天待重做 ' + dueN + ' 道 · 1/3/7 天') : ('今日已清 · 错题本 ' + wrongN + ' 道') },
      { act: 'mock', em: '📝', t: '混合限时整卷', s: '20 题 15 分钟 · 可满分重刷' },
      { act: 'train', em: '🎯', t: '薄弱专项特训', s: '当前最弱：' + wkName + ' · 针对练' },
      { act: 'goal', em: '🎯', t: '今日目标', s: '定个小目标领星币' },
      { act: 'shop', em: '🧑‍🎤', t: '成长伙伴装扮屋', s: '星币 ' + (s.coins || 0) + ' · 学习解锁新装扮' },
      { act: 'pk', em: '🧩', t: '小组 PK', s: '红蓝黄三队比总分' },
      { act: 'video', em: '🎬', t: '短视频素材', s: '15 秒动画 · 可下载分享' },
      { act: 'parent', em: '👨‍👩‍👧', t: '家长查看', s: '进度 / 错题 / 周报' },
      { act: 'checkin', em: '📅', t: '21天打卡挑战', s: '连续打卡 ' + ((s.sign && s.sign.streak) || 0) + ' 天 · 领奖状' },
      { act: 'team', em: '🧑‍🤝‍🧑', t: '学习小队', s: '2-5 人组队 · 每周目标' },
      { act: 'class', em: '🏫', t: '班级空间', s: '老师端看易错题 / 进步榜' },
      { act: 'wall', em: '🏅', t: '成就装扮墙', s: '徽章 + 伙伴装扮展示' }
    ];
    return '<div class="fun-head">🎮 趣味玩法</div><div class="fun-grid">' + fun.map(function (f) {
      return '<button class="fun-card" data-act="' + f.act + '"><span class="fun-em">' + f.em + '</span><div><b>' + f.t + '</b><span>' + f.s + '</span></div></button>';
    }).join('') + '</div>';
  }

  /* ---------- 学科课程列表（星球路线：统一左对齐、不左右交错） ---------- */
  function renderList() {
    var sub = state.subjectId;
    var m = window.SUBJECT_META[sub];
    var st = C.Store.get();
    var ls = lessonsOf(sub);
    var doneN = ls.filter(function (l) { return (st.stars[l.id] || 0) >= 1; }).length;
    var items = ls.map(function (l, i) {
      var stars = st.stars[l.id] || 0;
      var starHtml = '';
      for (var k = 0; k < 3; k++) starHtml += '<span class="' + (k < stars ? '' : 'off') + '">★</span>';
      return '<button class="lesson-card map-card2" data-lesson="' + l.id + '" style="--sc:' + m.color + '">' +
        '<div class="mc-no' + (stars >= 1 ? ' done' : '') + '">' + (i + 1) + '</div>' +
        '<div class="ln-body"><h4>' + l.name + '</h4><p>' + l.goal[0] + '</p></div>' +
        '<div class="ln-right"><span class="ln-stars">' + starHtml + '</span><span class="ln-state">' + (stars >= 3 ? '三星通关' : stars >= 1 ? '已学完' : '未挑战') + '</span></div>' +
      '</button>';
    }).join('');
    app.innerHTML =
      '<div class="topbar"><button class="back" data-act="home">← 返回</button><h2><span class="dot"></span>' + curTerm().name + ' · ' + m.name + ' · ' + ls.length + ' 节互动课</h2></div>' +
      '<div class="map-head"><span class="map-planet" style="--sc:' + m.color + '">' + m.icon + '</span><div><b>🗺️ ' + m.name + '星球路线</b><span>已通关 ' + doneN + ' / ' + ls.length + ' 节 · 按顺序一关一关往下闯</span></div></div>' +
      '<div class="lesson-list map-list" style="--sc:' + m.color + '">' + items + '</div>' +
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
    var dueN = C.Store.wrongDue().length;
    var html;
    if (!list.length) {
      html = '<div class="empty">🎉 太棒了，错题本是空的！<br>继续学课件，保持零失误～</div>';
    } else {
      html = (dueN ? '<div class="g-card" style="border-color:rgba(255,215,110,.55)"><h3>⏰ 今天有 ' + dueN + ' 道错题到期</h3><div class="rk-note">按 1 → 3 → 7 天节奏重做：连续通过 3 轮就掌握并移出错题本。</div><div class="rk-btns"><button class="btn btn-sm btn-primary" data-act="review">开始今日重做 →</button></div></div>' : '<div class="g-card"><div class="rk-note">今天的错题已经重做完；下一批到期时会自动出现在这里。</div></div>') +
        '<div class="wrong-list">' + list.slice().reverse().map(function (w) {
        return '<div class="wrong-item">' +
          '<span class="wt">' + C.esc(w.subject) + ' · ' + C.esc(w.stage) + ' <i style="font-style:normal;color:rgba(255,215,110,.85)">· ' + reviewBadgeText(w) + '</i></span>' +
          '<div class="wq">' + w.q + '</div>' +
          '<div class="wa">你的答案：<span class="you">' + C.esc(w.your) + '</span>　正确答案：<b>' + C.esc(w.right) + '</b><br>💡 ' + C.esc(w.explain) + '</div>' +
        '</div>';
      }).join('') + '</div>';
    }
    var cloudTip = acct
      ? '<div class="g-card" style="border-color:rgba(93,220,151,.45)"><div class="rk-note">☁️ 云端错题本已开启（学号 ' + C.esc(acct.sid) + '）：本页 ' + list.length + ' 道错题会随存档自动同步，换手机登录同一学号就能接着复习。</div></div>'
      : '<div class="g-card"><div class="rk-note">☁️ 换手机不想丢错题？用「学号 + 4 位口令」登录或注册后，错题本会自动存到云端。</div><div class="rk-btns"><button class="btn btn-sm btn-gold" data-act="account">☁️ 登录 / 注册云存档</button></div></div>';
    app.innerHTML =
      '<div class="topbar"><button class="back" data-act="home">← 返回</button><h2>📕 错题本</h2>' +
        (list.length ? '<button class="btn btn-sm" data-act="clearWrong">清空</button>' : '') +
      '</div>' + cloudTip + html;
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
        '<p>恭喜你学完了 ' + curTerm().name + ' 全部 ' + termLessons().length + ' 节互动课！<br>七科高频考点，你已经全部拿下。</p>' +
        '<p style="font-size:22px;color:#ffd76e;font-weight:900;margin-top:14px">' + rank.em + ' ' + rank.name + ' · ' + total + ' ⭐</p>' +
        '<div class="line">' + rows + '</div>' +
        '<div class="line" style="margin-top:18px"><button class="btn btn-primary" data-act="home">继续复习</button></div>' +
      '</div>';
  }

  /* ---------- 分享成绩卡（带二维码与链接） ---------- */
  var PAGE_URL = 'https://easyhard01.github.io/grade7-first-term-lessons/';
  var QR_IMG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAANwAAADcAQMAAAAhlF3CAAAABlBMVEX///8AAABVwtN+AAAACXBIWXMAAA7EAAAOxAGVKw4bAAAB7UlEQVRYhdWYy5GEMAxERfngo0MgFGeGmcwIhRA4cqDQdktmZ2ZrA5BdRfF5HBButSWLDDWScmyS94bThCOd0vjsiggPfPK8XXkH0BU3eNhwmmLCque84a5dBaeieK8hwFdgqLovSbdFypZ0bAjhMMY1u4biQtMQXrg5M2ehnP4ILBD0/MSTBVG9OvxO3kHg2wJXh6rnP/4YBDKUc+axitQ7H0LHucq+RIQY+Pbqf3trelTmJ2TVf/xY8M765fFZVzqPRISFa2eVt8cDYFXiJMWDsJobVpPcxrvVQFm7RIT49kn3evmlDSSARTYclDrhLrnH2yT5cIEFg4newlBmGuOaD8rpQ0PBoCo11HOTtQl/uB6yjAgnGCNFY8aonCCVsrcrIKSGuNqjUvFwqmRYzbMihYOwGg/lkvrComM2frhrjgWLdWpYQ1FmmYbo8V1D4WAyUD0omxlW478CiwYPGuNmaYrewZo2peLdGMNBUz2Lwn4plqpmLqPB2tsgxsj6lnFCQ723jwX7UG6WcEWChpSFi7WY4eDTl5naUWZhDrx9v2U46N2yuDEyTvU4PzasIsH3vkm3StdQz+yQkCW4PKGwN54/QhkLqrumnlZmNTPQkFAeq2F9S49nqatBoedn9+0Fxmhqf29TjAOHGj8Q8pj5YN98mAAAAABJRU5ErkJggg==';
  function rrBox(c, x0, y0, w, h, r) {
    c.beginPath();
    c.moveTo(x0 + r, y0);
    c.lineTo(x0 + w - r, y0); c.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
    c.lineTo(x0 + w, y0 + h - r); c.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
    c.lineTo(x0 + r, y0 + h); c.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
    c.lineTo(x0, y0 + r); c.quadraticCurveTo(x0, y0, x0 + r, y0);
    c.closePath();
  }
  function showPoster() {
    var st = C.Store.get();
    var total = C.Store.totalStars();
    var rank = getRank(total);
    var tl = termLessons();
    var done = tl.filter(function (l) { return (st.stars[l.id] || 0) >= 1; }).length;
    var nm = myName();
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
    x.fillText(curTerm().name + ' · 期末冲刺', 360, 88);
    x.fillStyle = '#ffffff'; x.font = '900 58px "Microsoft YaHei",sans-serif';
    x.fillText(nm ? (nm + ' 的成绩单') : '我学完了', 360, 168);
    x.fillStyle = '#ffd76e'; x.font = '900 62px "Microsoft YaHei",sans-serif';
    x.fillText(done + ' / ' + tl.length + ' 节互动课', 360, 256);
    x.fillStyle = '#ffffff'; x.font = '900 46px "Microsoft YaHei",sans-serif';
    x.fillText(rank.em + ' ' + rank.name, 360, 338);
    x.fillStyle = '#ffd76e'; x.font = '900 38px "Microsoft YaHei",sans-serif';
    x.fillText('⭐ ' + total + ' 星 / ' + maxStars(), 360, 404);
    x.font = '700 25px "Microsoft YaHei",sans-serif';
    ORDER.forEach(function (sub, k) {
      var m = window.SUBJECT_META[sub];
      x.fillStyle = m.color;
      x.fillText(m.icon + ' ' + m.name + '  ' + subjectStars(sub) + '⭐', 200 + (k % 2) * 320, 458 + Math.floor(k / 2) * 46);
    });
    var cos = C.Store.getCos();
    function finish(qrImg, cmpImg) {
      rrBox(x, 40, 640, 640, 282, 22); x.fillStyle = 'rgba(255,255,255,.08)'; x.fill();
      x.strokeStyle = 'rgba(255,215,110,.45)'; x.lineWidth = 2; x.stroke();
      rrBox(x, 64, 708, 150, 150, 14); x.fillStyle = '#ffffff'; x.fill();
      if (qrImg) x.drawImage(qrImg, 74, 718, 130, 130);
      else {
        x.fillStyle = '#1b1548'; x.textAlign = 'center'; x.font = '900 24px "Microsoft YaHei",sans-serif';
        x.fillText('扫码', 139, 774); x.fillText('免费练', 139, 808);
      }
      x.textAlign = 'left';
      x.fillStyle = '#ffd76e'; x.font = '900 28px "Microsoft YaHei",sans-serif';
      x.fillText('扫码免费练', 240, 700);
      x.fillStyle = '#ffffff'; x.font = '700 19px "Microsoft YaHei",sans-serif';
      x.fillText('不用注册 · 打开就能学', 240, 742);
      x.fillText('每课1个动画 · 1秒记住考点', 240, 774);
      x.fillStyle = '#c7c3f0'; x.font = '600 16px "Microsoft YaHei",sans-serif';
      x.fillText('easyhard01.github.io/', 240, 820);
      x.fillText('grade7-first-term-lessons/', 240, 848);
      if (cmpImg) x.drawImage(cmpImg, 512, 656, 164, 224);
      else {
        x.textAlign = 'center'; x.font = '800 60px "Microsoft YaHei",sans-serif'; x.fillStyle = '#ffd76e';
        x.fillText('🧑‍🚀', 594, 800);
      }
      x.textAlign = 'center'; x.fillStyle = '#ffd76e'; x.font = '700 15px "Microsoft YaHei",sans-serif';
      x.fillText('我的学习搭子', 594, 906);
      var box = document.createElement('div');
      box.className = 'poster-mask';
      box.appendChild(cv);
      var tip = document.createElement('div');
      tip.className = 'poster-tip';
      tip.textContent = '📸 截图 / 长按保存，分享给同学和家长 · 点空白关闭';
      box.appendChild(tip);
      box.addEventListener('click', function () { if (box.parentNode) box.parentNode.removeChild(box); });
      document.body.appendChild(box);
    }
    var qrImg = null, cmpImg = null, got = 0;
    function tryFinish() { got++; if (got >= 2) finish(qrImg, cmpImg); }
    var qr = new Image();
    qr.onload = function () { qrImg = qr; tryFinish(); };
    qr.onerror = function () { tryFinish(); };
    qr.src = QR_IMG;
    var cmp = new Image();
    cmp.onload = function () { cmpImg = cmp; tryFinish(); };
    cmp.onerror = function () { tryFinish(); };
    cmp.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(CP.svg(cos));
  }

  function render() {
    if (state.screen !== 'rush') stopRushTimer();
    if (state.screen !== 'mock') stopMockTimer();
    if (state.screen !== 'video') stopVideoPrev();
    if (state.screen === 'home') renderHome();
    else if (state.screen === 'list') renderList();
    else if (state.screen === 'wrong') renderWrong();
    else if (state.screen === 'cert') renderCert();
    else if (state.screen === 'boss') renderBoss();
    else if (state.screen === 'growth') renderGrowth();
    else if (state.screen === 'rank') renderRank();
    else if (state.screen === 'exam') renderExam();
    else if (state.screen === 'daily') renderDaily();
    else if (state.screen === 'shop') renderShop();
    else if (state.screen === 'pk') renderPK();
    else if (state.screen === 'review') renderReview();
    else if (state.screen === 'rush') renderRush();
    else if (state.screen === 'mock') renderMock();
    else if (state.screen === 'train') renderTrain();
    else if (state.screen === 'video') renderVideo();
    else if (state.screen === 'parent') renderParentView();
    else if (state.screen === 'class') renderClass();
    else if (state.screen === 'team') renderTeam();
    else if (state.screen === 'goal') renderGoal();
    else if (state.screen === 'wall') renderWall();
    if (state.screen !== 'lesson' && state.screen !== 'rush' && state.screen !== 'mock') window.scrollTo(0, 0);
  }

  /* ---------- 排行榜：只用 Supabase 云端榜（所有设备看到同一份） ---------- */
  var RKEY = 'qimo-chu1-rank-v1';
  /* 内置云榜（Supabase 公开 publishable key，可安全放前端）——手机打开即用，无需填写 */
  var CLOUD_DEFAULT = { url: 'https://iofxsohpzsoogzoarckx.supabase.co', key: 'sb_publishable_2XORHYqlR1EzatvxYSi_SQ_-gbO_36K' };
  var rankData = { profile: { name: '我', classCode: '' }, cloud: { url: CLOUD_DEFAULT.url, key: CLOUD_DEFAULT.key } };
  (function loadRank() {
    try {
      var raw = localStorage.getItem(RKEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && typeof d === 'object') {
          rankData.profile = d.profile || rankData.profile;
          if (d.cloud && d.cloud.url && d.cloud.key) rankData.cloud = d.cloud;
        }
      }
    } catch (e) { /* ignore */ }
  })();
  function rankSave() { try { localStorage.setItem(RKEY, JSON.stringify(rankData)); } catch (e) {} }
  function normClass(v) { return String(v == null ? '' : v).trim().slice(0, 16).toUpperCase(); }
  function myClass() { return normClass((rankData.profile && rankData.profile.classCode) || ''); }
  var cloudList = [];
  var cloudTried = false;
  var cloudLoaded = false; /* 是否真的成功拉到过云榜（拉到空列表也算，此时不再显示本机旧数据） */

  function myName() {
    var n = ((rankData.profile && rankData.profile.name) || '').trim();
    return (n === '我') ? '' : n;
  }
  function syncMyScore() {
    var st = C.Store.get();
    return { name: myName(), score: st.score || 0, stars: C.Store.totalStars() };
  }
  /* 当前是第几周（用于周榜，每周一自动重新开始） */
  function weekId() {
    var d = new Date();
    var y = d.getFullYear();
    var start = new Date(y, 0, 1);
    var w = Math.ceil((((d - start) / 86400000) + start.getDay() + 1) / 7);
    return y + '-W' + w;
  }
  /* 本周新增 XP：新的一周以本周第一次打开时的分数为起点，之后涨的才算本周 */
  function weeklyGain(score) {
    var wid = weekId(), b = rankData.profile.weekBase;
    if (!b || b.id !== wid) {
      b = { id: wid, base: score };
      rankData.profile.weekBase = b; rankSave();
    }
    return Math.max(0, score - (b.base || 0));
  }
  function rankList() {
    var seen = {}, arr = [];
    /* 只读云端返回的数据；云端没拉到就是空榜，不再混入本机旧数据 */
    (cloudLoaded ? cloudList : []).forEach(function (r) {
      var nm = (r.name || '').trim() || '（未命名）';
      if (seen[nm]) { if ((r.score || 0) > (seen[nm].score || 0)) seen[nm].score = r.score; return; }
      var it = { name: nm, score: r.score || 0, stars: r.stars || 0 };
      seen[nm] = it; arr.push(it);
    });
    arr.sort(function (a, b) { return b.score - a.score || b.stars - a.stars; });
    return arr;
  }
  function weekListFrom(rows) {
    var wid = weekId(), seen = {}, arr = [];
    (rows || []).forEach(function (r) {
      if ((r.week || '') !== wid || !(r.week_score > 0)) return;
      var nm = (r.name || '').trim() || '（未命名）';
      if (seen[nm]) { if (r.week_score > seen[nm].score) seen[nm].score = r.week_score; return; }
      var it = { name: nm, score: r.week_score, stars: r.stars || 0 };
      seen[nm] = it; arr.push(it);
    });
    arr.sort(function (a, b) { return b.score - a.score || b.stars - a.stars; });
    return arr;
  }
  function weekList() { return weekListFrom(cloudLoaded ? cloudList : []); }
  function cloudReady() { return !!(rankData.cloud && rankData.cloud.url && rankData.cloud.key); }
  function cloudBase() { return (rankData.cloud.url || '').replace(/\/+$/, ''); }
  function cloudHeaders() { return { apikey: rankData.cloud.key, Authorization: 'Bearer ' + rankData.cloud.key }; }
  var cloudWeekOk = false; /* 数据库是否已加周榜字段（没加就自动用旧字段，不影响使用） */
  function refreshCloud(cb) {
    if (!cloudReady()) { if (cb) cb(); return; }
    function get(q) {
      return fetch(cloudBase() + '/rest/v1/scores?select=' + q + '&order=score.desc&limit=100', { headers: cloudHeaders() })
        .then(function (r) { return r.json(); });
    }
    get('id,name,score,stars,week,week_score')
      .then(function (rows) {
        if (Array.isArray(rows)) { cloudWeekOk = true; return rows; }
        return get('id,name,score,stars').then(function (r2) { return Array.isArray(r2) ? r2 : null; });
      })
      .then(function (rows) {
        if (Array.isArray(rows)) {
          cloudList = rows.map(function (r) { return { id: r.id, name: r.name, score: r.score || 0, stars: r.stars || 0, week: r.week || '', week_score: r.week_score || 0 }; });
          cloudLoaded = true;
        }
        if (cb) cb();
      })
      .catch(function () { if (cb) cb(); C.toast('榜单读取失败，请检查网络'); });
  }
  /* 自动同步我的成绩：没记录就新增；分数/星星变高就更新同一条（不再新增重复行） */
  function cloudSyncMine(cb) {
    cb = cb || function () {};
    if (!cloudReady()) { cb('none'); return; }
    var r = syncMyScore();
    if (!r.name) { cb('none'); return; }
    var wid = weekId(), wg = weeklyGain(r.score);
    var sel = cloudWeekOk ? 'id,name,score,stars,week,week_score' : 'id,name,score,stars';
    fetch(cloudBase() + '/rest/v1/scores?select=' + sel + '&name=eq.' + encodeURIComponent(r.name), { headers: cloudHeaders() })
      .then(function (res) { return res.json(); })
      .then(function (rows) {
        if (!Array.isArray(rows)) { cb('fail'); return; }
        function payload(extra) {
          var o = { score: extra.score, stars: extra.stars };
          if (cloudWeekOk) { o.week = wid; o.week_score = wg; }
          return o;
        }
        if (!rows.length) {
          if (r.score <= 0) { cb('none'); return; }
          var ins = { name: r.name, score: r.score, stars: r.stars };
          if (cloudWeekOk) { ins.week = wid; ins.week_score = wg; }
          return fetch(cloudBase() + '/rest/v1/scores', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', apikey: rankData.cloud.key, Authorization: 'Bearer ' + rankData.cloud.key, Prefer: 'return=minimal' },
            body: JSON.stringify(ins)
          }).then(function (pr) { cb(pr.ok ? 'ok' : 'fail'); });
        }
        var row = rows[0];
        var bestScore = Math.max(row.score || 0, r.score);
        var bestStars = Math.max(row.stars || 0, r.stars || 0);
        var changed = bestScore > (row.score || 0) || bestStars > (row.stars || 0);
        var weekChanged = cloudWeekOk && (row.week !== wid || (row.week_score || 0) !== wg);
        if (!changed && !weekChanged) { cb('none'); return; }
        return fetch(cloudBase() + '/rest/v1/scores?id=eq.' + row.id, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', apikey: rankData.cloud.key, Authorization: 'Bearer ' + rankData.cloud.key, Prefer: 'return=representation' },
          body: JSON.stringify(payload({ score: bestScore, stars: bestStars }))
        }).then(function (pr) { return pr.json().then(function (j) { if (pr.ok && Array.isArray(j) && j.length) cb('ok'); else cb(changed ? 'fail' : 'none'); }, function () { cb(changed ? 'fail' : 'none'); }); });
      })
      .catch(function () { cb('fail'); });
  }
  var lastAutoKey = '';
  /* 保活心跳：每次打开网页顺手查一次云端；配合 GitHub Actions 定时任务，没人访问也不停用 */
  function cloudHeartbeat() {
    if (!cloudReady()) return;
    try {
      fetch(cloudBase() + '/rest/v1/scores?select=id&limit=1', { headers: cloudHeaders(), cache: 'no-store' })
        .then(function () {}).catch(function () {});
    } catch (e) { /* ignore */ }
  }
  /* ================= 学号 + 4 位口令：跨设备存档 & 云端错题本 ================= */
  var AKEY = 'qimo-chu1-acct-v1';
  var acct = null;
  (function loadAcct() {
    try { var raw = localStorage.getItem(AKEY); if (raw) { var d = JSON.parse(raw); if (d && d.sid) acct = d; } } catch (e) {}
  })();
  function acctSave() { try { localStorage.setItem(AKEY, JSON.stringify(acct)); } catch (e) {} }
  function fmtTime(ts) {
    var d = new Date(ts);
    return (d.getMonth() + 1) + '-' + d.getDate() + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  function validSid(s) { return /^[A-Za-z0-9_-]{2,20}$/.test(s); }
  function validPin(p) { return /^\d{4}$/.test(p); }
  function hashPin(pin) {
    var raw = 'g7|' + pin;
    function fb(s) {
      var h = 2166136261;
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return ('0000000' + (h >>> 0).toString(16)).slice(-8) + 'fb';
    }
    try {
      if (window.crypto && window.crypto.subtle && window.TextEncoder) {
        return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)).then(function (buf) {
          var a = new Uint8Array(buf), out = '';
          for (var i = 0; i < a.length; i++) out += ('0' + a[i].toString(16)).slice(-2);
          return out;
        }).catch(function () { return fb(raw); });
      }
    } catch (e) {}
    return Promise.resolve(fb(raw));
  }
  function stuHeaders(extra) {
    var h = cloudHeaders();
    h['Content-Type'] = 'application/json'; h.Accept = 'application/json';
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }
  function cloudErrText(err) {
    var m = String((err && err.message) || err || '');
    if (/[\u4e00-\u9fa5]/.test(m) && !/失败|异常/.test(m)) return m;
    if (/student|relation|does not exist|PGRST205|42P01/i.test(m)) return '云端表还没建：请先在 Supabase 执行 students 建表 SQL';
    if (/Failed to fetch|NetworkError|network|fetch/i.test(m)) return '网络连接失败，检查网络后重试';
    return '云端服务异常：' + m.slice(0, 60);
  }
  function parseResp(r) {
    return r.text().then(function (t) {
      var j = null; try { j = JSON.parse(t); } catch (e) {}
      if (!r.ok) throw new Error((j && (j.message || j.hint || j.code)) || ('HTTP ' + r.status));
      if (j && j.error) throw new Error(j.message || j.error);
      return j;
    });
  }
  function stuGet(sid) {
    return fetch(cloudBase() + '/rest/v1/students?sid=eq.' + encodeURIComponent(sid) + '&select=*', { headers: cloudHeaders(), cache: 'no-store' })
      .then(parseResp).then(function (j) {
        if (!Array.isArray(j)) throw new Error('云端返回异常（students 表可能还没建）');
        return j[0] || null;
      });
  }
  function stuCreate(row) {
    return fetch(cloudBase() + '/rest/v1/students', { method: 'POST', headers: stuHeaders({ Prefer: 'return=representation' }), body: JSON.stringify(row) })
      .then(parseResp).then(function (j) { return Array.isArray(j) ? j[0] : j; });
  }
  function stuPatch(sid, patch) {
    return fetch(cloudBase() + '/rest/v1/students?sid=eq.' + encodeURIComponent(sid), { method: 'PATCH', headers: stuHeaders({ Prefer: 'return=representation' }), body: JSON.stringify(patch) })
      .then(parseResp).then(function (j) { return Array.isArray(j) ? (j[0] || null) : j; });
  }
  function applyCloudRow(row, sid, pinHash) {
    if (row && row.save && typeof row.save === 'object' && Object.keys(row.save).length) C.Store.replaceSave(row.save);
    var nm = (row && row.name) || '';
    if (nm && nm !== '我') { rankData.profile.name = nm; }
    if (row && row.class_code) { rankData.profile.classCode = normClass(row.class_code); }
    rankSave();
    acct = { sid: sid, pinHash: pinHash, name: myName() || nm, lastSync: row && row.updated_at ? (Date.parse(row.updated_at) || Date.now()) : Date.now() };
    acctSave();
    cloudTried = false; lastAutoKey = '';
    try { CP.checkUnlocks(); } catch (e) {}
  }
  var cloudSaving = false, cloudPending = false, cloudTimer = null;
  function syncCloudNow(silent, cb) {
    if (!acct || !acct.sid) {
      if (!silent) C.toast('请先用学号登录云存档');
      if (cb) cb(false); return Promise.resolve(false);
    }
    if (!cloudReady()) {
      if (!silent) C.toast('云端未配置');
      if (cb) cb(false); return Promise.resolve(false);
    }
    if (cloudSaving) { cloudPending = true; return Promise.resolve(false); }
    cloudSaving = true;
    var nm = myName() || acct.name || '';
    var patch = { name: nm, save: C.Store.exportSave(), updated_at: new Date().toISOString(), class_code: myClass() };
    return stuPatch(acct.sid, patch).then(function (row) {
      if (!row) throw new Error('云端没有找到该学号或没有更新权限，请检查 students 表 SQL');
      cloudSaving = false;
      try { teamPushMember(true); } catch (e) {}
      acct.lastSync = Date.now(); if (nm) acct.name = nm; acctSave();
      if (!silent) C.toast('☁️ 已同步到云端（错题 ' + (C.Store.get().wrong || []).length + ' 道）');
      if (cb) cb(true);
      if (cloudPending) { cloudPending = false; scheduleCloudSave(); }
      return true;
    }).catch(function (err) {
      cloudSaving = false;
      if (!silent) C.toast('同步失败：' + cloudErrText(err));
      else if (!state.syncWarned2) { state.syncWarned2 = true; C.toast('☁️ 云端同步失败：' + cloudErrText(err)); }
      if (cb) cb(false);
      return false;
    });
  }
  function scheduleCloudSave() {
    if (!acct || !acct.sid) return;
    if (cloudTimer) clearTimeout(cloudTimer);
    cloudTimer = setTimeout(function () { cloudTimer = null; syncCloudNow(true); }, 1500);
  }
  /* 每次本地存档写入后，1.5 秒自动同步云端（含错题本） */
  C.Store.onSave(function () { scheduleCloudSave(); });
  function accountAuth(sid, pin, name, opt) {
    opt = opt || {};
    return hashPin(pin).then(function (ph) {
      return stuGet(sid).then(function (row) {
        if (row) {
          if (opt.createOnly) throw new Error('这个学号已经注册过，直接点「登录并同步」');
          if (row.pin_hash !== ph) throw new Error('口令不对（4 位数字），再检查一下');
          if (acct && acct.sid === sid) {
            acct.pinHash = ph; if (name) { acct.name = name; }
            acctSave();
            return syncCloudNow(false).then(function () { return { mode: 'same' }; });
          }
          applyCloudRow(row, sid, ph);
          return { mode: 'login' };
        }
        if (!opt.createIfMissing) throw new Error('这个学号还没注册，请点「注册新学号」');
        var nm = (name || myName() || '').trim();
        var payload = { sid: sid, pin_hash: ph, name: nm, save: C.Store.exportSave(), updated_at: new Date().toISOString(), class_code: myClass() };
        return stuCreate(payload).then(function () {
          if (nm && nm !== '我') { rankData.profile.name = nm; rankSave(); }
          acct = { sid: sid, pinHash: ph, name: nm || myName(), lastSync: Date.now() };
          acctSave();
          cloudTried = false; lastAutoKey = '';
          return { mode: 'register' };
        });
      });
    });
  }
  function cloudBootstrap() {
    if (!acct || !acct.sid || !cloudReady()) return;
    stuGet(acct.sid).then(function (row) {
      if (!row) return;
      var up = row.updated_at ? Date.parse(row.updated_at) : 0;
      if (up > (acct.lastSync || 0) + 1500 && row.save && typeof row.save === 'object' && Object.keys(row.save).length) {
        applyCloudRow(row, acct.sid, acct.pinHash);
        if (document.getElementById('nameGate')) return;
        render();
        C.toast('☁️ 已从云端恢复最新进度（错题 ' + (C.Store.get().wrong || []).length + ' 道）');
      } else {
        syncCloudNow(true);
      }
    }).catch(function () {});
  }

  function maybeAutoSync() {
    var r = syncMyScore();
    if (!r.name || !cloudReady()) return;
    var key = r.score + '|' + r.stars + '|' + weekId();
    if (key === lastAutoKey) return;
    lastAutoKey = key;
    cloudSyncMine(function (res) {
      if (res === 'fail' && !state.syncWarned) {
        state.syncWarned = true;
        C.toast('成绩自动更新没成功：请老师在 Supabase 执行升级 SQL');
      }
    });
  }
  function pushCloud() {
    if (!cloudReady()) { C.toast('云端排行榜未配置，无法上传'); return; }
    var r = syncMyScore();
    if (!r.name) { C.toast('请先在「我的昵称」里填上真名并保存，再上传成绩'); return; }
    C.toast('正在同步成绩…');
    cloudSyncMine(function (res) {
      C.toast(res === 'ok' ? '✅ 已同步到云端排行榜' : res === 'fail' ? '同步失败：数据库未开放更新权限或网络异常' : '成绩已是最新，无需更新');
      refreshCloud(function () { render(); });
    });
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

  /* 管理员重置学生 4 位口令（走 Supabase RPC，仅管理员 JWT 可调用） */
  function showResetPinModal(sid, name) {
    if (!admOn()) { C.toast('请先登录管理员'); return; }
    if (document.getElementById('rpMask')) return;
    var d = document.createElement('div');
    d.id = 'rpMask'; d.className = 'gate-mask';
    d.innerHTML = '<div class="gate-card"><div class="gate-em">🔐</div><h3>重置学生口令</h3>' +
      '<p>学生：<b>' + C.esc(name || '（未命名）') + '</b>（学号 ' + C.esc(sid) + '）<br>设置一个新的 4 位数字口令；留空则随机生成。重置后旧口令立即失效，进度和错题本不受影响。</p>' +
      '<input id="rpPin" class="fill-input" maxlength="4" inputmode="numeric" placeholder="输入新的 4 位口令（留空自动随机）">' +
      '<div class="gate-err" id="rpErr"></div>' +
      '<div id="rpDone" style="display:none"></div>' +
      '<div class="gate-btnrow"><button type="button" class="btn btn-primary" id="rpOk">确认重置</button><button type="button" class="btn" id="rpClose">关闭</button></div>' +
      '<div class="acct-note">🔒 系统只保存不可逆哈希，看不到原口令，只能重置为新口令。请把新口令告诉该同学并让他记牢。</div></div>';
    document.body.appendChild(d);
    function close() { if (d.parentNode) d.parentNode.removeChild(d); }
    function err(msg) { var e = document.getElementById('rpErr'); if (e) e.textContent = msg; }
    document.getElementById('rpClose').addEventListener('click', close);
    d.addEventListener('click', function (ev) { if (ev.target === d) close(); });
    var okBtn = document.getElementById('rpOk');
    okBtn.addEventListener('click', function () {
      var pin = ((document.getElementById('rpPin') || {}).value || '').trim();
      if (!pin) { pin = ''; for (var i = 0; i < 4; i++) pin += Math.floor(Math.random() * 10); }
      if (!validPin(pin)) { err('新口令必须是 4 位数字，例如 2580'); return; }
      okBtn.disabled = true; okBtn.textContent = '重置中…';
      hashPin(pin).then(function (ph) {
        return fetch(cloudBase() + '/rest/v1/rpc/admin_reset_student_pin', {
          method: 'POST',
          headers: admHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ p_sid: sid, p_new_hash: ph })
        }).then(function (r) {
          return r.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) {} return { ok: r.ok, j: j, status: r.status }; });
        });
      }).then(function (res) {
        var data = Array.isArray(res.j) ? res.j[0] : res.j;
        if (res.ok && data && data.ok === true) {
          var doneEl = document.getElementById('rpDone');
          var pinInp = document.getElementById('rpPin');
          if (pinInp) pinInp.style.display = 'none';
          okBtn.style.display = 'none';
          doneEl.style.display = 'block';
          doneEl.innerHTML = '<div class="acct-ok">✅ 已重置成功！该同学的新口令：<span style="font-size:26px;font-weight:900;color:#ffd76e;letter-spacing:4px">' + pin + '</span><br>请把「学号 ' + C.esc(sid) + ' + 新口令 ' + pin + '」告诉学生。</div>' +
            '<button type="button" class="btn btn-sm btn-gold btn-block" id="rpCopy">📋 复制新口令</button>';
          var cp = document.getElementById('rpCopy');
          if (cp) cp.addEventListener('click', function () {
            try {
              if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pin).then(function () { C.toast('已复制新口令：' + pin); }, function () { C.toast('新口令：' + pin); });
              else C.toast('新口令：' + pin);
            } catch (e) { C.toast('新口令：' + pin); }
          });
          if (state.screen === 'class') { state.classLoaded = false; loadClassData(function () { if (state.screen === 'class') render(); }); }
        } else {
          okBtn.disabled = false; okBtn.textContent = '确认重置';
          var m = (data && (data.msg || data.message || data.hint)) || (res.j && (res.j.message || res.j.hint)) || '';
          if (res.status === 404 || /function|PGRST202|schema cache|not find/i.test(String(m))) m = '云端还没创建「重置口令」函数：请先在 Supabase 执行 tools/supabase-setup.sql 末尾的管理员重置 SQL';
          else if (res.status === 401 || res.status === 403 || /仅管理员|permission|JWT|not admin/i.test(String(m))) m = '当前账号没有管理员重置权限，请用管理员邮箱重新登录';
          err('重置失败：' + (m || ('HTTP ' + res.status)));
        }
      }).catch(function (e) {
        okBtn.disabled = false; okBtn.textContent = '确认重置';
        err('重置失败：' + cloudErrText(e));
      });
    });
  }

  function renderRank() {
    var rec = syncMyScore();
    if (cloudReady() && !cloudTried) {
      cloudTried = true;
      refreshCloud(function () {
        if (!cloudLoaded) { render(); return; }
        cloudSyncMine(function (res) {
          if (res === 'ok') refreshCloud(function () { render(); });
          else render();
        });
      });
    }
    var nameOk = !!myName();
    var isWeek = state.rankTab === 'week';
    var list = isWeek ? weekList() : rankList();
    var medals = ['🥇', '🥈', '🥉'];
    var rows = list.length ? list.slice(0, 50).map(function (r, i) {
      var isMe = r.name === rec.name;
      return '<div class="rk-row' + (isMe ? ' me' : '') + '">' +
        '<span class="rk-no">' + (medals[i] || (i + 1)) + '</span>' +
        '<span class="rk-name">' + C.esc(r.name) + (isMe ? ' <i>我</i>' : '') + '</span>' +
        '<span class="rk-score">' + (isWeek ? '+' : '') + r.score + ' XP</span>' +
        '<span class="rk-stars">⭐ ' + r.stars + '</span>' +
      '</div>';
    }).join('') : (cloudLoaded
      ? (isWeek ? '<div class="rk-empty">本周还没有人涨分，快去答题抢周冠军～</div>' : '<div class="rk-empty">云端还没有成绩，完成课程后会自动上榜～</div>')
      : '<div class="rk-empty">正在从云端读取榜单…若一直不显示，请检查网络后点下面「刷新榜单」</div>');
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
          '<h3>🏅 班级排行榜（' + list.length + ' 人）</h3>' +
          '<div class="rk-tabs">' +
            '<button class="rk-tab' + (isWeek ? '' : ' active') + '" data-act="rankTab" data-v="total">🏆 总榜</button>' +
            '<button class="rk-tab' + (isWeek ? ' active' : '') + '" data-act="rankTab" data-v="week">🔥 本周榜</button>' +
          '</div>' +
          '<div class="rk-list">' + rows + '</div>' +
          '<div class="rk-note">' + (isWeek ? '本周榜：按本周新涨的 XP 排，每周一自动清零重算，周冠军就是本周最努力的人。' : '全班共用一份云端榜单，所有手机看到的一样；答对题分数涨了会自动同步，同名只显示最高分。') + '</div>' +
          '<div class="rk-btns">' +
            '<button class="btn btn-sm btn-primary" data-act="pushCloud">🔄 立即同步我的成绩</button>' +
            '<button class="btn btn-sm" data-act="refreshCloud">📥 刷新榜单</button>' +
            '<button class="btn btn-sm" data-act="weekCert">🏆 周冠军奖状</button>' +
            '<button class="btn btn-sm" data-act="class">🏫 班级空间</button>' +
            '<button class="btn btn-sm" data-act="pk">🧩 小组 PK</button>' +
          '</div>' +
        '</div>' +
        admHtml +
      '</div>';
  }

  /* ---------- 班级本周任务：学生端读取 ---------- */
  function loadMyClassTask(force) {
    if (!cloudReady() || !myClass()) return;
    var key = myClass() + '|' + weekId();
    if (!force && state.taskKey === key) return;
    state.taskKey = key;
    fetch(cloudBase() + '/rest/v1/class_tasks?class_code=eq.' + encodeURIComponent(myClass()) + '&select=task&limit=1', { headers: cloudHeaders(), cache: 'no-store' })
      .then(parseResp).then(function (rows) {
        var task = (Array.isArray(rows) && rows[0]) ? rows[0].task : null;
        state.classTask = (task && task.week === weekId() && task.text) ? task : null;
        state.classTaskClass = myClass();
        if (state.screen === 'home') render();
      }).catch(function () { /* 未执行任务表 SQL 或断网时忽略 */ });
  }

  /* ---------- 21 天打卡挑战 + 电子奖状 ---------- */
  function signSummary() {
    var sg = C.Store.get().sign || {};
    var y = new Date(); y.setDate(y.getDate() - 1);
    var ys = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    var last = sg.date || '';
    var streak = (last === C.today() || last === ys) ? (sg.streak || 0) : 0;
    return { streak: streak, total: sg.total || (sg.days || []).length || 0, days: Array.isArray(sg.days) ? sg.days : [] };
  }
  function showCheckinCert() {
    var info = signSummary(), nm = myName() || '学习之星';
    var cv = document.createElement('canvas');
    cv.width = 900; cv.height = 640;
    var x = cv.getContext('2d');
    function finish(qrImg) {
      var g = x.createLinearGradient(0, 0, 900, 640);
      g.addColorStop(0, '#122347'); g.addColorStop(0.55, '#1c2f63'); g.addColorStop(1, '#2b1b5e');
      x.fillStyle = g; x.fillRect(0, 0, 900, 640);
      x.fillStyle = 'rgba(255,215,110,.08)'; x.beginPath(); x.arc(110, 80, 160, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.arc(830, 600, 140, 0, Math.PI * 2); x.fill();
      rrBox(x, 26, 22, 848, 596, 26); x.strokeStyle = '#ffd76e'; x.lineWidth = 5; x.stroke();
      rrBox(x, 40, 36, 820, 568, 20); x.strokeStyle = 'rgba(255,215,110,.45)'; x.lineWidth = 2; x.stroke();
      x.textAlign = 'center';
      x.fillStyle = '#cfc9f5'; x.font = 'bold 20px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('CHECK-IN CERTIFICATE · 打卡荣誉证书', 450, 86);
      x.font = '64px sans-serif'; x.fillText(info.streak >= 21 ? '🏅' : '📅', 450, 160);
      x.fillStyle = '#ffd76e'; x.font = 'bold 50px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText(info.streak >= 21 ? '坚持之星 · 21天打卡达成' : '21天打卡挑战 · 进行中', 450, 238);
      x.fillStyle = '#cfc9f5'; x.font = '20px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('每天进步一点点 · 初一上学期期末冲刺', 450, 276);
      x.fillStyle = '#ffffff';
      var fs = 66, name = nm;
      do { x.font = 'bold ' + fs + 'px "Microsoft YaHei","PingFang SC",sans-serif'; fs -= 4; } while (x.measureText(name).width > 600 && fs > 32);
      x.fillText(name, 450, 360);
      x.fillStyle = '#ffd76e'; x.font = 'bold 46px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('连续打卡 ' + info.streak + ' 天', 450, 432);
      x.fillStyle = '#e8e4ff'; x.font = '24px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('累计打卡 ' + info.total + ' 天 · 离 21 天目标还差 ' + Math.max(0, 21 - info.streak) + ' 天', 450, 488);
      x.fillStyle = '#cfc9f5'; x.font = '20px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('坚持每天打开学习，比一次考高分更了不起', 450, 528);
      x.textAlign = 'left';
      x.fillStyle = '#cfc9f5'; x.font = 'bold 20px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('星伴学堂 · 初中七科互动闯关', 78, 574);
      var d = new Date();
      x.fillStyle = 'rgba(207,201,245,.75)'; x.font = '16px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('颁发日期：' + d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日', 78, 604);
      rrBox(x, 738, 470, 126, 146, 14); x.fillStyle = '#ffffff'; x.fill();
      if (qrImg) { try { x.drawImage(qrImg, 749, 480, 104, 104); } catch (e) {} }
      x.textAlign = 'center'; x.fillStyle = '#2a1a5e'; x.font = 'bold 13px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('扫码一起学', 801, 604);
      var box = document.createElement('div'); box.className = 'poster-mask'; box.appendChild(cv);
      var tip = document.createElement('div'); tip.className = 'poster-tip';
      tip.textContent = '📸 截图 / 长按保存，发给家长和同学看看 · 点空白关闭';
      box.appendChild(tip);
      box.addEventListener('click', function () { if (box.parentNode) box.parentNode.removeChild(box); });
      document.body.appendChild(box);
    }
    var qr = new Image(); qr.onload = function () { finish(qr); }; qr.onerror = function () { finish(null); }; qr.src = QR_IMG;
  }
  function showCheckinPanel() {
    if (document.getElementById('ckMask')) return;
    var info = signSummary();
    var cells = '';
    for (var i = 20; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      var ds = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
      var done = info.days.indexOf(ds) >= 0, isT = ds === C.today();
      cells += '<div class="ck-cell' + (done ? ' done' : '') + (isT ? ' today' : '') + '"><b>' + (d.getMonth() + 1) + '/' + d.getDate() + '</b><span>' + (done ? '✅' : '·') + '</span></div>';
    }
    var d2 = document.createElement('div'); d2.id = 'ckMask'; d2.className = 'gate-mask';
    d2.innerHTML = '<div class="gate-card"><div class="gate-em">📅</div><h3>21 天打卡挑战</h3>' +
      '<p>每天打开页面自动签到（送 ⚔️ 剑 ×1）；连续打卡 <b>' + info.streak + '</b> 天，累计打卡 <b>' + info.total + '</b> 天。目标：连续 21 天！</p>' +
      '<div class="bar" style="margin:6px 0 10px"><i style="width:' + Math.min(100, Math.round(info.streak / 21 * 100)) + '%"></i></div>' +
      '<div class="ck-grid">' + cells + '</div>' +
      '<div class="gate-btnrow"><button type="button" class="btn btn-gold" id="ckCertBtn">🏆 生成打卡奖状</button><button type="button" class="btn" id="ckCloseBtn">关闭</button></div>' +
      '<div class="acct-note">💡 断签后连续天数会从 1 重新开始，累计天数保留；连续满 21 天奖状会显示「21天打卡达成」。</div></div>';
    document.body.appendChild(d2);
    function close() { if (d2.parentNode) d2.parentNode.removeChild(d2); }
    document.getElementById('ckCloseBtn').addEventListener('click', close);
    d2.addEventListener('click', function (ev) { if (ev.target === d2) close(); });
    document.getElementById('ckCertBtn').addEventListener('click', function () { showCheckinCert(); });
  }

  /* ---------- 学习小队（云端 teams / team_members 表） ---------- */
  var teamState = { loading: false, loaded: false, error: '', members: [] };
  function validTeamCode(c) { return /^[A-Z0-9]{4,8}$/.test(c || ''); }
  function genTeamCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 6; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    return s;
  }
  function teamPushMember(silent) {
    var st = C.Store.get(), tm = st.team, nm = myName();
    if (!tm || !tm.code || !nm || !cloudReady() || !validTeamCode(tm.code)) return Promise.resolve(false);
    var row = { team_code: tm.code, name: nm, score: st.score || 0, stars: C.Store.totalStars(), week_score: Math.max(0, weeklyGain(st.score || 0)), updated_at: new Date().toISOString() };
    return fetch(cloudBase() + '/rest/v1/team_members?on_conflict=team_code,name', {
      method: 'POST', headers: stuHeaders({ Prefer: 'resolution=merge-duplicates,return=representation' }), body: JSON.stringify(row)
    }).then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error(t || ('HTTP ' + r.status)); return true; }); })
      .catch(function () { if (!silent) C.toast('小队进度同步失败（请确认已执行小队建表 SQL）'); return false; });
  }
  function loadTeam(cb) {
    var st = C.Store.get(), tm = st.team;
    if (!cloudReady()) { teamState.loaded = true; teamState.error = '云端未配置'; if (cb) cb(); return; }
    if (!tm || !tm.code) { teamState.loaded = true; teamState.error = ''; teamState.members = []; if (cb) cb(); return; }
    teamState.loading = true; teamState.error = '';
    Promise.all([
      fetch(cloudBase() + '/rest/v1/teams?code=eq.' + encodeURIComponent(tm.code) + '&select=*&limit=1', { headers: cloudHeaders(), cache: 'no-store' }).then(parseResp),
      fetch(cloudBase() + '/rest/v1/team_members?team_code=eq.' + encodeURIComponent(tm.code) + '&select=*&order=week_score.desc&limit=20', { headers: cloudHeaders(), cache: 'no-store' }).then(parseResp)
    ]).then(function (res) {
      teamState.loading = false; teamState.loaded = true;
      var t = (Array.isArray(res[0]) && res[0][0]) ? res[0][0] : null;
      if (!t) { teamState.error = '小队不存在或已解散（小队码 ' + tm.code + '）'; st.team = null; C.Store.save(); teamState.members = []; }
      else { st.team = { code: t.code, name: t.name, goal: t.goal || 200 }; C.Store.save(); teamState.members = Array.isArray(res[1]) ? res[1] : []; }
      if (cb) cb();
    }).catch(function (err) { teamState.loading = false; teamState.loaded = true; teamState.error = cloudErrText(err); if (cb) cb(); });
  }
  function renderTeam() {
    var st = C.Store.get(), tm = st.team;
    var head = '<div class="growth-wrap"><div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>🧑‍🤝‍🧑 学习小队</h2></div>';
    if (tm && !teamState.loaded && !teamState.loading) {
      app.innerHTML = head + '<div class="g-card"><div class="rk-empty">正在读取小队数据…</div></div></div>';
      loadTeam(function () { if (state.screen === 'team') render(); });
      return;
    }
    if (tm && teamState.loading && !teamState.loaded) {
      app.innerHTML = head + '<div class="g-card"><div class="rk-empty">正在读取小队数据…</div></div></div>';
      return;
    }
    if (!tm) {
      app.innerHTML = head +
        (teamState.error ? '<div class="g-card"><div class="rk-note">⚠️ ' + C.esc(teamState.error) + '</div></div>' : '') +
        '<div class="g-card"><h3>🏗 创建小队</h3>' +
          '<input id="tmName" class="fill-input" maxlength="12" placeholder="小队名字，例如：冲刺七人组">' +
          '<input id="tmGoal" class="fill-input" type="number" min="50" step="50" value="300" placeholder="每周全队目标 XP（例如 300）">' +
          '<div class="rk-btns"><button class="btn btn-sm btn-primary" data-act="teamCreate">创建小队并生成小队码</button></div></div>' +
        '<div class="g-card"><h3>🔗 加入小队</h3>' +
          '<input id="tmCode" class="fill-input" maxlength="8" placeholder="输入 6 位小队码（如 K7M2QX）">' +
          '<div class="rk-btns"><button class="btn btn-sm btn-gold" data-act="teamJoin">加入小队</button></div>' +
          '<div class="rk-note">小队 2–5 人，按全队「本周进步 XP」合计完成每周目标；把小队码发给同学就能一起学。需要先填名字并登录云存档。</div></div></div>';
      return;
    }
    var members = (teamState.members || []).slice();
    var myn = myName();
    if (myn && !members.some(function (m) { return m.name === myn; })) members.unshift({ name: myn, score: st.score || 0, stars: C.Store.totalStars(), week_score: Math.max(0, weeklyGain(st.score || 0)) });
    var totalWeek = 0;
    members.forEach(function (m) { totalWeek += (m.week_score || 0); });
    var goal = tm.goal || 200, pct = Math.min(100, Math.round(totalWeek / goal * 100));
    var medals = ['🥇', '🥈', '🥉'];
    var memHtml = members.length ? members.map(function (m, i) {
      return '<div class="rk-row' + (m.name === myn ? ' me' : '') + '"><span class="rk-no">' + (medals[i] || (i + 1)) + '</span><span class="rk-name">' + C.esc(m.name) + (m.name === myn ? '（我）' : '') + '</span><span class="rk-score">本周 +' + (m.week_score || 0) + ' XP</span><span class="rk-stars">总 ' + (m.score || 0) + ' 分</span></div>';
    }).join('') : '<div class="rk-empty">还没有成员进度，点下方「同步我的进度」试试。</div>';
    app.innerHTML = head +
      (teamState.error ? '<div class="g-card"><div class="rk-note">⚠️ ' + C.esc(teamState.error) + '</div></div>' : '') +
      '<div class="g-card"><h3>🏫 ' + C.esc(tm.name) + ' <span class="team-code">小队码 ' + C.esc(tm.code) + '</span></h3>' +
        '<div class="cls-bar" style="margin-left:0;height:10px"><i style="width:' + pct + '%"></i></div>' +
        '<div class="rk-note">本周全队进步 <b>' + totalWeek + '</b> / 目标 <b>' + goal + '</b> XP（' + pct + '%）' + (pct >= 100 ? ' 🎉 目标达成！' : '') + '</div>' +
        '<div class="rk-btns"><button class="btn btn-sm" data-act="teamCopy">📋 复制小队码</button><button class="btn btn-sm btn-primary" data-act="teamSync">☁️ 同步我的进度</button><button class="btn btn-sm" data-act="teamRefresh">🔄 刷新</button><button class="btn btn-sm" data-act="teamLeave">退出小队</button></div></div>' +
      '<div class="g-card"><h3>👥 队员进步榜（' + members.length + '/5 人）</h3><div class="rk-list">' + memHtml + '</div></div>' +
    '</div>';
  }

  /* ---------- 家长周报（本地数据生成海报） ---------- */
  function showWeeklyReport() {
    var st = C.Store.get(), nm = myName() || '同学', wkl = C.Store.weekLog(), li = C.lvInfo(st.score || 0);
    var cv = document.createElement('canvas');
    cv.width = 720; cv.height = 960;
    var x = cv.getContext('2d');
    function finish(qrImg) {
      var g = x.createLinearGradient(0, 0, 720, 960);
      g.addColorStop(0, '#1b1548'); g.addColorStop(0.5, '#2a1f66'); g.addColorStop(1, '#0e1a3a');
      x.fillStyle = g; x.fillRect(0, 0, 720, 960);
      rrBox(x, 18, 18, 684, 924, 26); x.strokeStyle = 'rgba(255,215,110,.6)'; x.lineWidth = 3; x.stroke();
      x.textAlign = 'center';
      x.fillStyle = '#cfc9f5'; x.font = 'bold 22px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('星伴学堂 · 家长周报', 360, 78);
      x.fillStyle = '#ffffff'; x.font = 'bold 46px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText(nm, 360, 148);
      x.fillStyle = '#cfc9f5'; x.font = '20px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText(weekRangeText() + ' · Lv.' + li.lv + ' ' + C.lvTitle(li.lv), 360, 188);
      x.fillStyle = '#ffd76e'; x.font = 'bold 78px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('+' + Math.max(0, weeklyGain(st.score || 0)), 360, 286);
      x.fillStyle = '#e8e4ff'; x.font = '24px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('本周进步 XP', 360, 326);
      var stats = [
        ['本周完成课程', (wkl.lessons || 0) + ' 课'],
        ['本周模拟卷', (wkl.exams || 0) + ' 套'],
        ['累计星星', termStars() + ' ⭐'],
        ['连续打卡', ((st.sign && st.sign.streak) || 0) + ' 天'],
        ['错题本剩余', (st.wrong || []).length + ' 道'],
        ['累计答题', ((st.stats && st.stats.answered) || 0) + ' 题']
      ];
      stats.forEach(function (row, i) {
        var yy = 386 + i * 62;
        rrBox(x, 70, yy, 580, 48, 12); x.fillStyle = 'rgba(255,255,255,.08)'; x.fill();
        x.textAlign = 'left'; x.fillStyle = '#cfc9f5'; x.font = '20px "Microsoft YaHei","PingFang SC",sans-serif';
        x.fillText(row[0], 94, yy + 31);
        x.textAlign = 'right'; x.fillStyle = '#ffffff'; x.font = 'bold 22px "Microsoft YaHei","PingFang SC",sans-serif';
        x.fillText(row[1], 626, yy + 32);
      });
      x.textAlign = 'center'; x.fillStyle = '#ffd76e'; x.font = 'bold 22px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('每天进步一点点，期末冲刺 100 分！', 360, 806);
      rrBox(x, 566, 832, 96, 96, 10); x.fillStyle = '#ffffff'; x.fill();
      if (qrImg) { try { x.drawImage(qrImg, 574, 840, 80, 80); } catch (e) {} }
      x.textAlign = 'left'; x.fillStyle = 'rgba(207,201,245,.8)'; x.font = '16px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('扫码一起学', 70, 880);
      x.fillStyle = 'rgba(207,201,245,.55)'; x.fillText('星伴学堂 · 初中七科互动闯关', 70, 906);
      var box = document.createElement('div'); box.className = 'poster-mask'; box.appendChild(cv);
      var tip = document.createElement('div'); tip.className = 'poster-tip';
      tip.textContent = '📸 截图 / 长按保存，发到家长群或家庭群 · 点空白关闭';
      box.appendChild(tip);
      box.addEventListener('click', function () { if (box.parentNode) box.parentNode.removeChild(box); });
      document.body.appendChild(box);
    }
    var qr = new Image(); qr.onload = function () { finish(qr); }; qr.onerror = function () { finish(null); }; qr.src = QR_IMG;
  }

  /* ---------- 班级空间 · 老师端易错题统计 / 进步榜 ---------- */
  function saveClassTaskAction(code) {
    if (!admOn()) { C.toast('请先登录管理员'); return; }
    var text = (((document.getElementById('clsTaskText') || {}).value) || '').trim();
    var lessons = Math.max(0, Math.min(20, parseInt((document.getElementById('clsTaskLessons') || {}).value, 10) || 0));
    var exams = Math.max(0, Math.min(10, parseInt((document.getElementById('clsTaskExams') || {}).value, 10) || 0));
    if (!text) { C.toast('请填写任务内容'); return; }
    var payload = { class_code: normClass(code), task: { text: text.slice(0, 60), lessons: lessons, exams: exams, week: weekId(), by: '老师' }, updated_at: new Date().toISOString() };
    fetch(cloudBase() + '/rest/v1/class_tasks?on_conflict=class_code', {
      method: 'POST', headers: admHeaders({ 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' }), body: JSON.stringify(payload)
    }).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) {
          var msg = /class_tasks|schema cache|PGRST/i.test(t) ? '云端还没创建 class_tasks 表，请先执行 tools/supabase-setup.sql 末尾 SQL' : ('发布失败：HTTP ' + r.status);
          throw new Error(msg);
        }
        return true;
      });
    }).then(function () {
      var tasks = (state.classData && state.classData.tasks) ? state.classData.tasks : [];
      var hit = tasks.filter(function (x) { return x.class_code === payload.class_code; })[0];
      if (hit) hit.task = payload.task; else tasks.push({ class_code: payload.class_code, task: payload.task });
      if (state.classData) state.classData.tasks = tasks;
      C.toast('📌 已发布到「' + payload.class_code + '」班首页');
      render();
    }).catch(function (e) { C.toast(e.message || '发布失败'); });
  }
  function admDeleteStudent(sid, name) {
    if (!admOn()) { C.toast('请先登录管理员'); return; }
    if (!window.confirm('确定删除学生「' + (name || sid) + '」的云端存档吗？\n会删除学号登录、云存档、错题本、排行榜外的小队进度；不可恢复。')) return;
    fetch(cloudBase() + '/rest/v1/rpc/admin_delete_student', {
      method: 'POST', headers: admHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify({ p_sid: sid })
    }).then(function (r) {
      return r.text().then(function (t) {
        var j = null; try { j = JSON.parse(t); } catch (e) {}
        var d = Array.isArray(j) ? j[0] : j;
        if (r.status === 404 || /function|PGRST202/i.test(t)) throw new Error('云端还没创建 admin_delete_student 函数，请先执行 tools/supabase-setup.sql 末尾 SQL');
        if (!r.ok) throw new Error((d && (d.message || d.msg)) || ('HTTP ' + r.status));
        if (!d || d.ok !== true) throw new Error((d && d.msg) || '删除失败');
        C.toast('🗑 已删除「' + (name || sid) + '」的云端存档');
        /* 同步清理云端排行榜里同名记录，避免删了学生榜单还在 */
        if (name) fetch(cloudBase() + '/rest/v1/scores?name=eq.' + encodeURIComponent(name), { method: 'DELETE', headers: admHeaders() }).catch(function () {});
        state.classLoaded = false;
        loadClassData(function () { if (state.screen === 'class') render(); });
      });
    }).catch(function (e) { C.toast(e.message || '删除失败'); });
  }
  function teamCreateAction() {
    if (!myName()) { C.toast('请先在页面顶部或云存档里填好名字'); return; }
    if (!cloudReady()) { C.toast('云端未配置'); return; }
    var nm = (((document.getElementById('tmName') || {}).value) || '').trim().slice(0, 12);
    var goal = Math.max(50, Math.min(2000, parseInt((document.getElementById('tmGoal') || {}).value, 10) || 300));
    if (!nm) { C.toast('请填写小队名字'); return; }
    var code = genTeamCode();
    fetch(cloudBase() + '/rest/v1/teams', {
      method: 'POST', headers: stuHeaders({ 'Content-Type': 'application/json', Prefer: 'return=representation' }), body: JSON.stringify({ code: code, name: nm, goal: goal })
    }).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) throw new Error(/teams|schema cache|PGRST/i.test(t) ? '云端还没创建小队表，请先执行 tools/supabase-setup.sql 末尾 SQL' : ('创建失败：' + t.slice(0, 80)));
        return true;
      });
    }).then(function () {
      var st = C.Store.get(); st.team = { code: code, name: nm, goal: goal }; C.Store.save();
      C.toast('🎉 小队已创建！小队码：' + code + '，发给同学加入吧');
      return teamPushMember(false).then(function () {
        teamState.loaded = false;
        if (state.screen === 'team') { render(); loadTeam(function () { if (state.screen === 'team') render(); }); }
      });
    }).catch(function (e) { C.toast(e.message || '创建失败'); });
  }
  function teamJoinAction() {
    if (!myName()) { C.toast('请先在页面顶部或云存档里填好名字'); return; }
    if (!cloudReady()) { C.toast('云端未配置'); return; }
    var code = normClass((document.getElementById('tmCode') || {}).value || '');
    if (!validTeamCode(code)) { C.toast('小队码是 4-8 位大写字母/数字'); return; }
    Promise.all([
      fetch(cloudBase() + '/rest/v1/teams?code=eq.' + encodeURIComponent(code) + '&select=*&limit=1', { headers: cloudHeaders(), cache: 'no-store' }).then(parseResp),
      fetch(cloudBase() + '/rest/v1/team_members?team_code=eq.' + encodeURIComponent(code) + '&select=name&limit=20', { headers: cloudHeaders(), cache: 'no-store' }).then(parseResp)
    ]).then(function (res) {
      var t = (Array.isArray(res[0]) && res[0][0]) ? res[0][0] : null;
      var mem = Array.isArray(res[1]) ? res[1] : [];
      if (!t) { C.toast('没找到小队码 ' + code + '，请核对一下'); return; }
      if (mem.length >= 5 && !mem.some(function (m) { return m.name === myName(); })) { C.toast('这个小队已经满 5 人啦，换一个或自己建一个'); return; }
      var st = C.Store.get(); st.team = { code: t.code, name: t.name, goal: t.goal || 200 }; C.Store.save();
      C.toast('🤝 已加入小队「' + t.name + '」');
      return teamPushMember(false).then(function () {
        teamState.loaded = false;
        if (state.screen === 'team') { render(); loadTeam(function () { if (state.screen === 'team') render(); }); }
      });
    }).catch(function (e) { C.toast(/team|schema cache|PGRST/i.test(String(e.message)) ? '云端还没创建小队表，请先执行小队建表 SQL' : (e.message || '加入失败')); });
  }
  function weekRangeText() {
    var now = new Date(), day = (now.getDay() + 6) % 7;
    var mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day);
    var sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
    return (mon.getMonth() + 1) + '月' + mon.getDate() + '日 – ' + (sun.getMonth() + 1) + '月' + sun.getDate() + '日';
  }
  function loadClassData(cb) {
    if (!cloudReady()) { state.classLoaded = true; state.classErr = '云端未配置'; if (cb) cb(false); return; }
    if (state.classLoading) { if (cb) cb(false); return; }
    state.classLoading = true; state.classErr = '';
    var h = cloudHeaders();
    Promise.all([
      fetch(cloudBase() + '/rest/v1/students?select=sid,name,save,updated_at,class_code&order=updated_at.desc&limit=500', { headers: h, cache: 'no-store' }).then(parseResp),
      fetch(cloudBase() + '/rest/v1/scores?select=id,name,score,stars,week,week_score&order=score.desc&limit=200', { headers: h, cache: 'no-store' }).then(parseResp).catch(function () { return []; }),
      fetch(cloudBase() + '/rest/v1/class_tasks?select=*&limit=100', { headers: h, cache: 'no-store' }).then(parseResp).catch(function () { return []; }),
      fetch(cloudBase() + '/rest/v1/teams?select=*&order=created_at.desc&limit=50', { headers: h, cache: 'no-store' }).then(parseResp).catch(function () { return []; })
    ]).then(function (res) {
      state.classLoading = false;
      state.classData = {
        students: Array.isArray(res[0]) ? res[0] : [],
        scores: Array.isArray(res[1]) ? res[1] : [],
        tasks: Array.isArray(res[2]) ? res[2] : [],
        teams: Array.isArray(res[3]) ? res[3] : []
      };
      state.classLoaded = true;
      if (cb) cb(true);
    }).catch(function (err) {
      state.classLoading = false; state.classErr = cloudErrText(err); state.classLoaded = true;
      if (cb) cb(false);
    });
  }
  function classStats() {
    var rows = (state.classData && state.classData.students) || [];
    var filter = state.classFilter || 'all';
    if (filter !== 'all') {
      var fv = filter === '__none__' ? '' : filter;
      rows = rows.filter(function (r) { return normClass(r.class_code || '') === fv; });
    }
    var now = Date.now();
    var y = new Date(); y.setDate(y.getDate() - 1);
    var ys = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    var list = rows.map(function (r) {
      var sv = (r.save && typeof r.save === 'object') ? r.save : {};
      var wrong = Array.isArray(sv.wrong) ? sv.wrong : [];
      var stars = sv.stars || {}, starSum = 0, done = 0;
      for (var k in stars) { var v = Number(stars[k]) || 0; starSum += v; if (v >= 1) done++; }
      var examBest = 0;
      if (sv.exam && typeof sv.exam === 'object') {
        for (var sub in sv.exam) { var e = sv.exam[sub]; if (e && (e.best || 0) > examBest) examBest = e.best || 0; }
      }
      var sb = sv.stats || {};
      var sg = sv.sign || {};
      var streak = (sg.date === C.today() || sg.date === ys) ? (sg.streak || 0) : 0;
      var signTotal = sg.total || (Array.isArray(sg.days) ? sg.days.length : 0);
      return {
        sid: r.sid, name: (r.name || '').trim() || '（未命名）', classCode: normClass(r.class_code || ''), score: sv.score || 0, stars: starSum,
        wrongN: wrong.length, done: done, examBest: examBest, answered: sb.answered || 0, correct: sb.correct || 0, updated: r.updated_at,
        streak: streak, signTotal: signTotal, wrong: wrong
      };
    });
    var totalWrong = 0, totalAns = 0, totalCorrect = 0, sumScore = 0, sumStars = 0, sumExam = 0, examCnt = 0, active7 = 0;
    var wrongMap = {}, subCnt = {};
    list.forEach(function (it) {
      totalAns += it.answered; totalCorrect += it.correct; sumScore += it.score; sumStars += it.stars;
      if (it.examBest > 0) { sumExam += it.examBest; examCnt++; }
      var up = it.updated ? Date.parse(it.updated) : 0;
      if (up && now - up <= 7 * 86400000) active7++;
      it.wrong.forEach(function (w) {
        totalWrong++;
        var q = (w && (w.q || w.question)) || '';
        var subj = (w && w.subject) || '其他';
        subCnt[subj] = (subCnt[subj] || 0) + 1;
        if (!q) return;
        var key = subj + '||' + q;
        if (!wrongMap[key]) wrongMap[key] = { subject: subj, q: q, right: w.right || '', explain: w.explain || '', cnt: 0, sids: {} };
        if (!wrongMap[key].sids[it.sid]) { wrongMap[key].sids[it.sid] = 1; wrongMap[key].cnt++; }
      });
    });
    var topWrong = Object.keys(wrongMap).map(function (k) { return wrongMap[k]; })
      .sort(function (a, b) { return b.cnt - a.cnt; }).slice(0, 10);
    var subjectBars = Object.keys(subCnt).map(function (k) { return { name: k, cnt: subCnt[k] }; })
      .sort(function (a, b) { return b.cnt - a.cnt; }).slice(0, 8);
    var signTop = list.slice().sort(function (a, b) { return b.streak - a.streak || b.signTotal - a.signTotal; })
      .filter(function (s) { return s.streak > 0 || s.signTotal > 0; }).slice(0, 5);
    list.sort(function (a, b) { return b.score - a.score || b.stars - a.stars; });
    return {
      list: list, totalWrong: totalWrong, totalAns: totalAns, acc: totalAns ? Math.round(totalCorrect / Math.max(1, totalAns) * 100) : 0,
      avgScore: list.length ? Math.round(sumScore / list.length) : 0,
      avgStars: list.length ? Math.round(sumStars / list.length) : 0,
      avgExam: examCnt ? Math.round(sumExam / examCnt) : 0,
      active7: active7, topWrong: topWrong, subjectBars: subjectBars, signTop: signTop
    };
  }
  function renderClass() {
    var head = '<div class="growth-wrap"><div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>🏫 班级空间 · 老师端</h2></div>';
    if ((state.classLoading && !state.classData) || (!state.classLoaded && !state.classErr)) {
      app.innerHTML = head + '<div class="g-card"><div class="rk-empty">正在读取班级云端数据…</div></div></div>';
      return;
    }
    if (state.classErr) {
      app.innerHTML = head + '<div class="g-card"><h3>⚠️ 读取失败</h3><div class="rk-note">' + C.esc(state.classErr) + '</div>' +
        '<div class="rk-btns"><button class="btn btn-sm btn-primary" data-act="classRefresh">🔄 重试</button><button class="btn btn-sm" data-act="home">返回首页</button></div></div></div>';
      return;
    }
    var allStudents = (state.classData && state.classData.students) || [];
    var clsCount = {};
    allStudents.forEach(function (r) { var cc = normClass(r.class_code || ''); clsCount[cc] = (clsCount[cc] || 0) + 1; });
    var flt = state.classFilter || 'all';
    if (flt !== 'all') {
      var fv = flt === '__none__' ? '' : flt;
      if (!clsCount[fv]) { state.classFilter = 'all'; flt = 'all'; }
    }
    var classChips = '<div class="term-tabs" style="margin-bottom:4px"><button class="term-tab small' + (flt === 'all' ? ' active' : '') + '" data-act="classFilter" data-v="all"><b>全部班级</b><span>' + allStudents.length + ' 人</span></button>' +
      Object.keys(clsCount).sort().map(function (cc) {
        var v = cc || '__none__';
        return '<button class="term-tab small' + (flt === v ? ' active' : '') + '" data-act="classFilter" data-v="' + C.esc(v) + '"><b>' + C.esc(cc || '未填班级码') + '</b><span>' + clsCount[cc] + ' 人</span></button>';
      }).join('') + '</div>';
    var st = classStats();
    var wkRows = weekListFrom((state.classData && state.classData.scores) || []);
    var selCls = (flt !== 'all' && flt !== '__none__') ? flt : (Object.keys(clsCount).filter(function (k) { return k; })[0] || '');
    var curTask = {};
    ((state.classData && state.classData.tasks) || []).forEach(function (row) {
      if (row.class_code === selCls && row.task && row.task.week === weekId()) curTask = row.task;
    });
    var taskCard = '<div class="g-card"><h3>📌 老师本周任务（班级：' + (selCls ? C.esc(selCls) : '未设置班级码') + '）</h3>';
    if (!selCls) taskCard += '<div class="rk-note">学生登录云存档时填「班级码」后，这里就能按班级布置本周任务；点上面的班级标签可以切换不同班级。</div>';
    else if (!admOn()) taskCard += '<div class="rk-note">请先在上方「管理员工具」登录管理员账号，登录后可按「' + C.esc(selCls) + '」班布置本周任务，学生首页会显示任务和完成进度。</div>';
    else {
      taskCard += '<input id="clsTaskText" class="fill-input" maxlength="60" placeholder="任务内容，例如：学完数学 2 课 + 做 1 套历史模拟卷" value="' + C.esc(curTask.text || '') + '">' +
        '<div class="gate-row2"><input id="clsTaskLessons" class="fill-input" type="number" min="0" max="20" value="' + (curTask.lessons || 0) + '" placeholder="目标课程数"><input id="clsTaskExams" class="fill-input" type="number" min="0" max="10" value="' + (curTask.exams || 0) + '" placeholder="目标模拟卷数"></div>' +
        '<div class="rk-btns"><button class="btn btn-sm btn-primary" data-act="saveClassTask" data-code="' + C.esc(selCls) + '">📌 保存并发布到该班首页</button>' +
        (curTask.text ? '<span class="rk-note">本周已发布：<b>' + C.esc(curTask.text) + '</b></span>' : '') + '</div>';
    }
    taskCard += '</div>';
    var medals = ['🥇', '🥈', '🥉'];
    var kpis = [
      { n: st.list.length + ' 人', t: '☁️ 云端学生' },
      { n: st.active7 + ' 人', t: '📅 近 7 天活跃' },
      { n: st.totalAns + ' 题', t: '✏️ 累计答题' },
      { n: st.avgScore + ' 分', t: '📊 平均分' },
      { n: '⭐ ' + st.avgStars, t: '⭐ 平均星星' },
      { n: st.totalWrong + ' 道', t: '📕 云端错题' },
      { n: st.avgExam ? st.avgExam + ' 分' : '—', t: '📝 模考平均最好分' }
    ].map(function (k) { return '<div class="cls-kpi"><b>' + k.n + '</b><span>' + k.t + '</span></div>'; }).join('');
    var maxW = st.topWrong.length ? st.topWrong[0].cnt : 1;
    var wrongHtml = st.topWrong.length ? st.topWrong.map(function (w, i) {
      return '<div class="cls-wrong">' +
        '<div class="cls-wrong-top"><span class="cls-rank">' + (i + 1) + '</span><span class="cls-subj">' + C.esc(w.subject) + '</span><b>' + C.esc(w.q) + '</b><span class="cls-cnt">错 ' + w.cnt + ' 人</span></div>' +
        '<div class="cls-bar"><i style="width:' + Math.max(8, Math.round(w.cnt / maxW * 100)) + '%"></i></div>' +
        (w.right ? '<div class="cls-right">✔ 正确答案：' + C.esc(w.right) + (w.explain ? ' · 💡 ' + C.esc(w.explain) : '') + '</div>' : '') +
      '</div>';
    }).join('') : '<div class="rk-empty">还没有云端错题记录～等同学们用学号登录并做错题后，这里会自动统计。</div>';
    var maxS = st.subjectBars.length ? st.subjectBars[0].cnt : 1;
    var subHtml = st.subjectBars.length ? st.subjectBars.map(function (b) {
      return '<div class="cls-subrow"><span>' + C.esc(b.name) + '</span><div class="cls-bar"><i style="width:' + Math.max(6, Math.round(b.cnt / maxS * 100)) + '%"></i></div><b>' + b.cnt + '</b></div>';
    }).join('') : '<div class="rk-empty">暂无错题数据</div>';
    var weekHtml = wkRows.length ? wkRows.slice(0, 5).map(function (r, i) {
      return '<div class="rk-row"><span class="rk-no">' + (medals[i] || (i + 1)) + '</span><span class="rk-name">' + C.esc(r.name) + '</span><span class="rk-score">+' + r.score + ' XP</span><span class="rk-stars">⭐ ' + (r.stars || 0) + '</span></div>';
    }).join('') : '<div class="rk-empty">本周还没有人涨分，周一重新开始计算～</div>';
    var adminCard;
    if (admOn()) {
      adminCard = '<div class="g-card" style="border-color:rgba(255,215,110,.45)"><h3>🔐 管理员工具 · 学生口令重置</h3>' +
        '<div class="rk-note">学生忘掉 4 位口令时，由管理员在这里重置成新口令（可自定义或自动随机生成），重置后旧口令立即失效，学习进度和错题本不受影响。系统只存不可逆哈希，看不到原口令。</div>' +
        (st.list.length ? '<div class="cls-stu cls-stu-head adm-stu"><span class="adm-stu-name">学生</span><span class="adm-stu-sid">学号</span><span class="adm-stu-btns">操作</span></div>' +
          st.list.slice(0, 100).map(function (s) {
            return '<div class="cls-stu adm-stu"><span class="adm-stu-name">' + C.esc(s.name) + ' <small>' + C.esc(s.classCode || '') + '</small></span><span class="adm-stu-sid">' + C.esc(s.sid) + '</span>' +
              '<span class="adm-stu-btns"><button class="btn btn-sm" data-act="admResetPin" data-sid="' + C.esc(s.sid) + '" data-name="' + C.esc(s.name) + '">🔐 重置口令</button> ' +
              '<button class="btn btn-sm" data-act="admDelStu" data-sid="' + C.esc(s.sid) + '" data-name="' + C.esc(s.name) + '">🗑 删除</button></span></div>';
          }).join('') : '<div class="rk-empty">暂无云端学生</div>') +
        '<div class="rk-btns"><button class="btn btn-sm" data-act="adminLogout">退出管理员</button></div></div>';
    } else {
      adminCard = '<div class="g-card"><h3>🔐 管理员工具 · 学生口令重置</h3>' +
        '<div class="rk-note">学生忘掉「4 位口令」时，管理员登录后可在这里帮他把口令重置成新的（进度和错题本不受影响）。</div>' +
        '<div class="gate-row2"><input class="fill-input" id="admEmail" placeholder="管理员邮箱"><input class="fill-input" id="admPass" type="password" placeholder="管理员密码"></div>' +
        '<div class="rk-btns"><button class="btn btn-sm btn-primary" data-act="adminLogin">🛡 管理员登录</button></div></div>';
    }
    var stuHtml = st.list.length ? '<div class="cls-stu cls-stu-head"><span>名字</span><span>分数</span><span>星星</span><span>错题</span><span>学完</span><span>模考</span><span>最近同步</span></div>' +
      st.list.slice(0, 80).map(function (s) {
        var ut = s.updated ? Date.parse(s.updated) : 0;
        return '<div class="cls-stu"><span>' + C.esc(s.name) + '</span><span>' + s.score + '</span><span>⭐' + s.stars + '</span><span>' + s.wrongN + '</span><span>' + s.done + ' 课</span><span>' + (s.examBest || '—') + '</span><span>' + (ut ? fmtTime(ut) : '—') + '</span></div>';
      }).join('') : '<div class="rk-empty">还没有同学登录学号云存档。把网址发到班级群，让同学们用「学号 + 4 位口令」登录一次，数据就会自动出现在这里。</div>';
    var signHtml = st.signTop.length ? st.signTop.map(function (s, i) {
      return '<div class="rk-row"><span class="rk-no">' + (medals[i] || (i + 1)) + '</span><span class="rk-name">' + C.esc(s.name) + '</span><span class="rk-score">连续 ' + s.streak + ' 天</span><span class="rk-stars">累计 ' + s.signTotal + ' 天</span></div>';
    }).join('') : '<div class="rk-empty">还没有同学打卡，学生每天打开首页会自动签到。</div>';
    app.innerHTML = head +
      classChips +
      '<div class="g-card"><div class="rk-note">📡 数据来自云端学号存档（只读统计）：只统计已用「学号 + 4 位口令」登录并同步过的同学，不包含手机号等隐私。' +
        (wkRows.length ? '' : ' 本周进步榜来自云端排行榜。') + '</div>' +
        '<div class="rk-btns"><button class="btn btn-sm btn-primary" data-act="classRefresh">🔄 刷新数据</button>' +
        '<button class="btn btn-sm btn-gold" data-act="weekCert">🏆 周冠军奖状</button>' +
        '<button class="btn btn-sm" data-act="classCsv">📥 导出 CSV</button>' +
        '<button class="btn btn-sm" data-act="rank">🏆 排行榜</button></div></div>' +
      adminCard +
      taskCard +
      '<div class="cls-kpis">' + kpis + '</div>' +
      '<div class="g-card"><h3>🔥 连续打卡榜（21 天挑战）</h3>' + signHtml + '</div>' +
      '<div class="g-card"><h3>🔥 全班易错题 TOP 10</h3><div class="rk-note">按做错该题的人数排名，方便老师上课集中讲评。</div>' + wrongHtml + '</div>' +
      '<div class="g-card"><h3>📊 各科错题分布</h3>' + subHtml + '</div>' +
      '<div class="g-card"><h3>🚀 本周进步榜（' + weekRangeText() + '）</h3>' +
        (wkRows.length ? '<div class="rk-note">🥇 本周进步冠军：<b>' + C.esc(wkRows[0].name) + '</b>，+ ' + wkRows[0].score + ' XP！</div>' : '') +
        '<div class="rk-list">' + weekHtml + '</div>' +
        '<div class="rk-btns"><button class="btn btn-sm btn-gold" data-act="weekCert">🏆 生成周冠军电子奖状</button></div></div>' +
      '<div class="g-card"><h3>👥 学生明细（按分数排序，共 ' + st.list.length + ' 人）</h3><div class="cls-scroll">' + stuHtml + '</div></div>' +
    '</div>';
  }
  function downloadClassCsv() {
    var st = classStats();
    function cell(v) { v = String(v == null ? '' : v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var lines = [['名字', '学号', '分数', '星星', '错题数', '学完课数', '模考最好分', '最近同步'].join(',')];
    st.list.forEach(function (s) {
      lines.push([s.name, s.sid, s.score, s.stars, s.wrongN, s.done, s.examBest || '', s.updated || ''].map(cell).join(','));
    });
    try {
      var blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = '班级学习数据_' + C.today() + '.csv';
      document.body.appendChild(a); a.click();
      setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); URL.revokeObjectURL(url); }, 800);
      C.toast('📥 已导出 CSV（可用 Excel 打开）');
    } catch (e) { C.toast('导出失败，请用电脑浏览器重试'); }
  }
  function showWeekCert() {
    var wl = weekList();
    if (!wl.length && state.classData) wl = weekListFrom(state.classData.scores || []);
    if (!wl.length) {
      if (!cloudLoaded && cloudReady()) {
        C.toast('正在读取本周榜…');
        refreshCloud(function () {
          if (weekList().length) showWeekCert();
          else C.toast('本周还没有人涨分，快去答题抢周冠军～');
        });
        return;
      }
      C.toast('本周还没有人涨分，快去答题抢周冠军～');
      return;
    }
    var top = wl[0];
    var cv = document.createElement('canvas');
    cv.width = 900; cv.height = 640;
    var x = cv.getContext('2d');
    function finish(qrImg) {
      var g = x.createLinearGradient(0, 0, 900, 640);
      g.addColorStop(0, '#1a1245'); g.addColorStop(0.55, '#2c1b63'); g.addColorStop(1, '#101c3f');
      x.fillStyle = g; x.fillRect(0, 0, 900, 640);
      x.fillStyle = 'rgba(255,215,110,.08)'; x.beginPath(); x.arc(110, 80, 170, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.arc(830, 600, 150, 0, Math.PI * 2); x.fill();
      rrBox(x, 26, 22, 848, 596, 26); x.strokeStyle = '#ffd76e'; x.lineWidth = 5; x.stroke();
      rrBox(x, 40, 36, 820, 568, 20); x.strokeStyle = 'rgba(255,215,110,.45)'; x.lineWidth = 2; x.stroke();
      x.textAlign = 'center';
      x.fillStyle = '#cfc9f5'; x.font = 'bold 20px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('CERTIFICATE OF PROGRESS · 荣誉证书', 450, 86);
      x.font = '64px sans-serif'; x.fillText('🏆', 450, 160);
      x.fillStyle = '#ffd76e'; x.font = 'bold 50px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('本周进步冠军', 450, 238);
      x.fillStyle = '#cfc9f5'; x.font = '20px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText(weekRangeText() + ' · 初一上学期期末冲刺', 450, 276);
      x.fillStyle = '#ffffff';
      var fs = 68, nm = top.name || '本周冠军';
      do { x.font = 'bold ' + fs + 'px "Microsoft YaHei","PingFang SC",sans-serif'; fs -= 4; } while (x.measureText(nm).width > 600 && fs > 32);
      x.fillText(nm, 450, 362);
      x.fillStyle = '#cfc9f5'; x.font = '22px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('本周努力答题，进步了', 450, 410);
      x.fillStyle = '#ffd76e'; x.font = 'bold 60px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('+' + top.score + ' XP', 450, 478);
      x.fillStyle = '#e8e4ff'; x.font = '22px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('坚持答题 · 每天进步一点点', 450, 524);
      x.textAlign = 'left';
      x.fillStyle = '#cfc9f5'; x.font = 'bold 20px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('初一上学期 · 期末冲刺', 78, 574);
      var d = new Date();
      x.fillStyle = 'rgba(207,201,245,.75)'; x.font = '16px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('颁发日期：' + d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日', 78, 604);
      rrBox(x, 738, 470, 126, 146, 14); x.fillStyle = '#ffffff'; x.fill();
      if (qrImg) { try { x.drawImage(qrImg, 749, 480, 104, 104); } catch (e) {} }
      x.textAlign = 'center'; x.fillStyle = '#2a1a5e'; x.font = 'bold 13px "Microsoft YaHei","PingFang SC",sans-serif';
      x.fillText('扫码一起学', 801, 604);
      var box = document.createElement('div'); box.className = 'poster-mask'; box.appendChild(cv);
      var tip = document.createElement('div'); tip.className = 'poster-tip';
      tip.textContent = '📸 截图 / 长按保存，发到班级群表扬本周冠军 · 点空白关闭';
      box.appendChild(tip);
      box.addEventListener('click', function () { if (box.parentNode) box.parentNode.removeChild(box); });
      document.body.appendChild(box);
    }
    var qr = new Image();
    qr.onload = function () { finish(qr); };
    qr.onerror = function () { finish(null); };
    qr.src = QR_IMG;
  }

  /* ---------- 期末模拟卷（每科 100 分：20 道四选一选择题，系统自动判分） ---------- */
  var EXAMS = window.EXAMS || [];
  EXAMS.forEach(function (e) { if (!e.term) e.term = 'g7a'; });
  var examSt = null;

  function examOf(sub) {
    for (var i = 0; i < EXAMS.length; i++) if (EXAMS[i].subject === sub && (EXAMS[i].term || 'g7a') === state.term) return EXAMS[i];
    return null;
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
        '<div class="ec-sub">满分 100 · 建议 ' + ex.minutes + ' 分钟 · 20 道选择题</div></div></div>' +
        '<div class="ec-foot"><span class="ec-best">' + (best ? '最好成绩 <b>' + best + ' 分</b>' : '还没考过') + '</span><span class="go">开始模拟 →</span></div>' +
      '</button>';
    }).join('');
    app.innerHTML =
      '<div class="growth-wrap">' +
        '<div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>📝 期末模拟卷</h2></div>' +
        '<div class="g-card"><h3>💡 怎么用</h3><div class="rk-note">每科一套按天津期末考点改编的 <b>100 分模拟卷</b>：全部是四选一选择题，共 20 题、每题 5 分。选完立刻由系统自动判对错，答错的题自动进错题本，不需要自己打分。</div></div>' +
        (cards ? '<div class="exam-grid">' + cards + '</div>' : '<div class="g-card"><div class="rk-note">📚 ' + curTerm().name + ' 的模拟卷正在制作中，先练已上线的学期吧。</div></div>') +
      '</div>';
  }

  function startExam(sub) {
    var ex = examOf(sub);
    if (!ex) return;
    examSt = { ex: ex, list: examFlat(ex), idx: 0, score: 0, picks: {}, got: {}, graded: {}, finished: false, res: null };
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

  function examNext() {
    if (!examSt) return;
    examSt.idx++;
    if (examSt.idx >= examSt.list.length) { examFinish(); return; }
    C.sfx.click(); render();
  }

  function examFinish() {
    var sub = examSt.ex.subject, total = examSt.score;
    var res = C.Store.saveExam(sub, total);
    if (res.firstToday) { try { C.Store.logWeek('exams', 1); } catch (e) {} }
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
            '<div class="rk-note" style="text-align:center">全卷由系统自动判分，答错的题已经自动收进错题本。</div>' +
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
        '<div class="fb-head">' +
          '<div class="fb-title">' + (ok ? '🎉 答对了！+' + it.score + ' 分' : '💡 错因诊断') + '</div>' +
          '<button class="btn btn-primary fb-next" data-act="ex-next">' + (examSt.idx >= totalQ - 1 ? '交卷 →' : '下一题 →') + '</button>' +
        '</div>' +
        '<div class="fb-exp">' + C.esc((q.why && q.why[examSt.picks[examSt.idx]]) || '') +
          '<br><span class="fb-ex">' + C.esc(q.explain || '') + '</span></div></div>';
    }
    app.innerHTML =
      '<div class="ls-wrap" style="--sc:' + m.color + '">' +
        '<div class="topbar"><button class="back" data-act="ex-back">← 退出</button><h2>📝 ' + examSt.ex.name + '</h2><span class="score">' + (examSt.idx + 1) + ' / ' + totalQ + '</span></div>' +
        '<div class="exam-prog"><i style="width:' + Math.round((examSt.idx + (graded ? 1 : 0)) / totalQ * 100) + '%"></i></div>' +
        '<div class="q-card">' +
          '<div class="quiz-head"><span class="combo">' + it.sec.name.split('（')[0] + '</span><span class="score">' + it.score + ' 分</span></div>' +
          '<div class="q-text"><span class="qno">选择</span>' + q.q.replace(/\n/g, '<br>') + '</div>' +
          '<div class="q-options">' + opts + '</div>' + fb +
        '</div>' +
      '</div>';
  }

  /* ---------- 成长中心：等级 · 道具背包 · 每日任务 · 徽章墙 · 统计 ---------- */
  function renderGrowth() {
    CP.checkUnlocks();
    var st = C.Store.get();
    var cos = C.Store.getCos();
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
        '<div class="g-card cmp-growth">' +
          '<div class="cmp-stage cmp-stage-sm">' + CP.svg(cos) + '</div>' +
          '<div class="cmp-growth-tx"><h3>🧑‍🎤 我的学习搭子 · ' + C.esc((CP.MAP[cos.equip.char] || CP.MAP.char_boy).name.replace(' · ', ' ')) + '</h3>' +
            '<div class="rk-note">已解锁 ' + CP.ownedCount() + ' / ' + CP.totalOwnable() + ' 件装扮 · 🪙 ' + (st.coins || 0) + ' 星币<br>装扮全部靠学习解锁或星币明码兑换，没有充值、没有抽奖。</div>' +
            '<div class="rk-btns"><button class="btn btn-sm btn-gold" data-act="shop">🎨 去装扮屋</button><button class="btn btn-sm" data-act="poster">📤 分享成绩卡</button></div>' +
          '</div>' +
        '</div>' +
        (function () {
          if (acct) {
            return '<div class="g-card" style="border-color:rgba(93,220,151,.45)"><h3>☁️ 云端存档 & 错题本</h3>' +
              '<div class="rk-note">已登录学号 <b>' + C.esc(acct.sid) + '</b> · ' + C.esc(myName() || '') + '<br>本机 ' + (st.wrong || []).length + ' 道错题已随存档同步到云端' + (acct.lastSync ? ' · 上次同步 ' + fmtTime(acct.lastSync) : '') + '</div>' +
              '<div class="rk-btns"><button class="btn btn-sm btn-primary" data-act="acctSync">☁️ 立即同步</button><button class="btn btn-sm" data-act="account">切换 / 退出</button></div></div>';
          }
          return '<div class="g-card"><h3>☁️ 云端存档 & 错题本</h3>' +
            '<div class="rk-note">用「学号 + 4 位口令」登录或注册后：学习进度、装扮和错题本会自动存到云端，换手机或清缓存后也能恢复。不用手机号，完全免费。</div>' +
            '<div class="rk-btns"><button class="btn btn-sm btn-gold" data-act="account">☁️ 登录 / 注册云存档</button></div></div>';
        })() +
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

  /* ================= 趣味玩法合集 ================= */
  function yday() {
    var y = new Date(); y.setDate(y.getDate() - 1);
    return y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
  }

  /* ---------- 1. 每日一题 + 连胜火焰 ---------- */
  var dailyQ = null, dailyKey = '';
  function dailyPool() {
    var arr = [];
    termLessons().forEach(function (l) {
      (l.quiz || []).forEach(function (q, qi) {
        if (q.type !== 'fill' && q.opts && q.opts.length) arr.push({ lesson: l, qi: qi, q: q });
      });
    });
    return arr;
  }
  function ensureDaily() {
    var st = C.Store.get(), t = C.today();
    if (!st.daily || st.daily.date !== t) {
      var prev = st.daily || {};
      st.daily = { date: t, streak: prev.streak || 0, best: prev.best || 0, lastOkDate: prev.lastOkDate || '', answered: false, ok: false, pick: -1 };
      C.Store.save();
    }
    var pool = dailyPool();
    if (!pool.length) return;
    var hash = 0;
    for (var i = 0; i < t.length; i++) hash = (hash * 31 + t.charCodeAt(i)) % 9973;
    var pick = pool[hash % pool.length];
    if (dailyKey !== t + '|' + pick.lesson.id + '|' + pick.qi || !dailyQ) {
      dailyKey = t + '|' + pick.lesson.id + '|' + pick.qi;
      dailyQ = C.qview(pick.q);
      dailyQ._lesson = pick.lesson;
    }
  }
  function dailyStreak(d) {
    if (!d || !d.lastOkDate) return 0;
    return (d.lastOkDate === C.today() || d.lastOkDate === yday()) ? (d.streak || 0) : 0;
  }
  function renderDaily() {
    ensureDaily();
    var st = C.Store.get(), d = st.daily || {}, q = dailyQ;
    var wrap = '<div class="growth-wrap"><div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>🔥 每日一题</h2></div>';
    if (!q) { app.innerHTML = wrap + '<div class="g-card"><div class="rk-empty">本学期还没有可以作答的题</div></div></div>'; return; }
    var streak = dailyStreak(d);
    var opts = q.opts.map(function (o, i) {
      var cls = '';
      if (d.answered) { if (i === q.a) cls = ' right'; else if (i === d.pick) cls = ' wrong'; }
      return '<button class="fun-opt' + cls + '" data-act="dailyOpt" data-i="' + i + '">' + String.fromCharCode(65 + i) + '. ' + C.esc(o) + '</button>';
    }).join('');
    var fb = '';
    if (d.answered) {
      fb = '<div class="fun-fb ' + (d.ok ? 'ok' : 'bad') + '">' + (d.ok ? '✅ 答对了！连胜 +1，+10 XP，+3 星币' : ('❌ 答错了，连胜清零。正确答案：' + C.esc(q.opts[q.a]))) +
        '<div class="fun-ex">💡 ' + C.esc(q.explain || (q.why && q.why[q.a]) || '') + '</div>' +
        '<div class="rk-note">出自：' + C.esc(q._lesson.name) + '</div></div>';
    }
    app.innerHTML = wrap +
      '<div class="g-card fun-hero"><div class="fun-flame">🔥</div><div><b>连续答对 ' + streak + ' 天</b><span>历史最长 ' + (d.best || 0) + ' 天 · 每天答对 +10 XP + 3 星币</span></div></div>' +
      '<div class="g-card"><h3>' + C.esc(q._lesson.name) + '</h3><div class="fun-q">' + C.esc(q.q) + '</div><div class="fun-opts">' + opts + '</div>' + fb + '</div>' +
      '<div class="rk-btns"><button class="btn btn-sm" data-act="home">明天再来</button><button class="btn btn-sm" data-act="rush">⚡ 去玩限时抢答</button></div>' +
    '</div>';
  }
  function dailyAnswer(i) {
    ensureDaily();
    var st = C.Store.get(), d = st.daily;
    if (!d || d.answered || !dailyQ) return;
    d.answered = true; d.pick = i; d.ok = i === dailyQ.a;
    C.Store.stat('answered');
    if (d.ok) {
      C.Store.stat('correct'); C.Store.taskAdd('ans');
      d.streak = (d.lastOkDate === yday() ? (d.streak || 0) : 0) + 1;
      d.lastOkDate = C.today();
      if (d.streak > (d.best || 0)) d.best = d.streak;
      C.Store.addScore(10); C.Store.addCoins(3);
      C.sfx.correct(); try { C.confettiRain(40); } catch (e) {}
    } else {
      d.streak = 0; d.lastOkDate = '';
      C.sfx.wrong();
    }
    C.Store.save();
    maybeAutoSync();
    render();
  }

  /* ---------- 2. 限时抢答（10 秒一题，越快分越高） ---------- */
  var rush = null, rushTimer = null;
  function stopRushTimer() { if (rushTimer) { clearInterval(rushTimer); rushTimer = null; } }
  function startRush() {
    var pool = rushPool();
    if (!pool.length) { C.toast('本学期还没有可抢答的题'); return; }
    pool = C.shuffle(pool).slice(0, 8);
    rush = { list: pool.map(function (it) { return { l: it.l, q: C.qview(it.q) }; }), idx: 0, ok: 0, maxCombo: 0, score: 0, combo: 0, coins: 0, time: 10, fb: null, over: false };
    state.screen = 'rush';
    render();
    startRushTimer();
  }
  function startRushTimer() {
    stopRushTimer();
    if (!rush || rush.over || rush.fb) return;
    rush.time = 10;
    rushTimer = setInterval(function () {
      if (!rush || rush.over || rush.fb) { stopRushTimer(); return; }
      rush.time--;
      var tm = document.getElementById('rushTime');
      if (tm) tm.textContent = Math.max(0, rush.time);
      var bar = document.getElementById('rushBar');
      if (bar) bar.style.width = Math.max(0, rush.time * 10) + '%';
      if (rush.time <= 0) {
        stopRushTimer();
        rush.fb = { timeout: true, pick: -1, right: -1, explain: rush.list[rush.idx].q.explain || '' };
        rush.combo = 0;
        C.sfx.wrong();
        render();
      }
    }, 1000);
  }
  function rushAnswer(i) {
    if (!rush || rush.over || rush.fb) return;
    stopRushTimer();
    var it = rush.list[rush.idx], q = it.q, right = i === q.a;
    C.Store.stat('answered');
    if (right) {
      var pts = 10 + Math.max(0, rush.time) + rush.combo * 2;
      rush.ok++; rush.combo++; if (rush.combo > rush.maxCombo) rush.maxCombo = rush.combo;
      rush.score += pts; rush.coins += 1;
      C.Store.addScore(pts); C.Store.stat('correct'); C.Store.taskAdd('ans');
      rush.fb = { pick: i, right: i, pts: pts, explain: q.explain || (q.why && q.why[q.a]) || '' };
      C.sfx.correct();
    } else {
      rush.combo = 0;
      rush.fb = { pick: i, right: -1, explain: q.explain || (q.why && q.why[q.a]) || '' };
      C.sfx.wrong();
    }
    maybeAutoSync();
    render();
  }
  function rushNext() {
    if (!rush) return;
    rush.fb = null; rush.idx++;
    if (rush.idx >= rush.list.length) {
      rush.over = true;
      if (rush.coins > 0) C.Store.addCoins(rush.coins);
      C.sfx.win(); try { C.confettiRain(80); } catch (e) {}
      render(); return;
    }
    render(); startRushTimer();
  }
  function renderRush() {
    if (!rush) { startRush(); return; }
    var wrap = '<div class="growth-wrap"><div class="topbar"><button class="back" data-act="home">← 退出</button><h2>⚡ 限时抢答</h2></div>';
    if (rush.over) {
      app.innerHTML = wrap +
        '<div class="g-card fun-center"><div class="fun-big">' + rush.score + '</div><div class="rk-note">抢答总得分</div>' +
        '<div class="fun-sum"><span>答对 <b>' + rush.ok + '</b> / ' + rush.list.length + '</span><span>最高连击 <b>×' + (rush.maxCombo || 0) + '</b></span><span>星币 <b>+' + rush.coins + '</b></span></div>' +
        '<div class="rk-btns" style="justify-content:center;margin-top:14px"><button class="btn btn-sm btn-primary" data-act="rush">再来一局</button><button class="btn btn-sm" data-act="home">返回首页</button></div></div></div>';
      return;
    }
    var it = rush.list[rush.idx], q = it.q, fb = rush.fb;
    var opts = q.opts.map(function (o, i) {
      var cls = '';
      if (fb) { if (i === q.a) cls = ' right'; else if (fb.pick === i) cls = ' wrong'; }
      return '<button class="fun-opt' + cls + '" data-act="rushOpt" data-i="' + i + '"' + (fb ? ' disabled' : '') + '>' + String.fromCharCode(65 + i) + '. ' + C.esc(o) + '</button>';
    }).join('');
    var fbHtml = fb ? '<div class="fun-fb ' + (fb.right >= 0 ? 'ok' : 'bad') + '">' +
        (fb.timeout ? '⏰ 时间到！正确答案：' + C.esc(q.opts[q.a]) : fb.right >= 0 ? '✅ 答对 +' + fb.pts + ' XP' : '❌ 答错了，正确答案：' + C.esc(q.opts[q.a])) +
        '<div class="fun-ex">💡 ' + C.esc(fb.explain || '') + '</div></div>' +
        '<button class="btn btn-primary btn-block" data-act="rushNext">' + (rush.idx === rush.list.length - 1 ? '看结果 →' : '下一题 →') + '</button>' : '';
    app.innerHTML = wrap +
      '<div class="fun-rush-top"><span>第 <b>' + (rush.idx + 1) + '</b> / ' + rush.list.length + ' 题</span><span>连击 ×<b>' + rush.combo + '</b></span><span>得分 <b>' + rush.score + '</b></span></div>' +
      '<div class="rush-timer"><span>⏱ 剩余 <b id="rushTime">' + rush.time + '</b> 秒</span><div class="rush-bar"><i id="rushBar" style="width:' + Math.max(0, rush.time * 10) + '%"></i></div></div>' +
      '<div class="g-card"><div class="fun-q">' + C.esc(q.q) + '</div><div class="fun-opts">' + opts + '</div>' + fbHtml + '</div>' +
    '</div>';
  }
  function rushPool() {
    var arr = [];
    termLessons().forEach(function (l) {
      (l.quiz || []).forEach(function (q) { if (q.type !== 'fill' && q.opts && q.opts.length) arr.push({ l: l, q: q }); });
    });
    return arr;
  }

  /* ---------- 3. 成长伙伴装扮屋（学习解锁 + 星币明码兑换，无盲盒无充值） ---------- */
  var TITLES = ['星际探险家', '错题终结者', '连胜小火苗', '期末冲刺王', '学霸预备役', '云榜挑战者', '满分预言家', '卷王本王'];
  var TITLE_COST = 40;
  function renderShop() {
    CP.checkUnlocks();
    var st = C.Store.get(), cos = C.Store.getCos(), coins = st.coins || 0;
    var sections = CP.SLOTS.map(function (slot) {
      var items = CP.ITEMS.filter(function (it) { return it.slot === slot.k; });
      var cards = items.map(function (it) {
        var own = CP.isOwned(it.id, cos), eq = cos.equip[slot.k] === it.id;
        var sub = '', btn = '';
        if (slot.k === 'char') {
          sub = '<div class="cmp-tag">' + (eq ? '✅ 正在使用' : '点一下就换') + '</div>';
          if (!eq) btn = '<button class="btn btn-sm btn-primary" data-act="cmpEquip" data-id="' + it.id + '">选它</button>';
        } else if (own) {
          sub = '<div class="cmp-tag">' + (eq ? '✅ 已穿戴' : (it.base ? '点一下换回' : '已解锁')) + '</div>';
          if (!eq) btn = '<button class="btn btn-sm btn-primary" data-act="cmpEquip" data-id="' + it.id + '">' + (it.base ? '换回' : '穿上') + '</button>';
        } else if (it.cost) {
          sub = '<div class="cmp-tag price">🪙 ' + it.cost + ' 星币 · 明码兑换</div>';
          btn = '<button class="btn btn-sm ' + (coins >= it.cost ? 'btn-gold' : '') + '" data-act="cmpBuy" data-id="' + it.id + '">' + (coins >= it.cost ? '兑换并穿上' : '星币不足') + '</button>';
        } else {
          sub = '<div class="cmp-tag lock">🔒 ' + it.needText + '</div>';
        }
        var subHtml = (slot.k === 'char' || !it.base) ? sub : '<div class="cmp-tag">' + (eq ? '✅ 已穿戴' : '默认拥有') + '</div>';
        return '<div class="cmp-item' + (eq ? ' eq' : '') + (own ? ' owned' : ' locked') + '">' +
          '<div class="cmp-ico">' + it.em + '</div>' +
          '<div class="cmp-name">' + it.name + '</div>' +
          subHtml + btn +
          '</div>';
      }).join('');
      return '<div class="g-card"><h3>' + slot.em + ' ' + slot.name + '（已解锁 ' + CP.ownedCount(slot.k) + ' / ' + CP.totalOwnable(slot.k) + '）</h3><div class="cmp-grid">' + cards + '</div></div>';
    }).join('');
    var titleHtml = TITLES.map(function (t) {
      var own = (cos.owned || []).indexOf('t:' + t) >= 0, eq = cos.title === t;
      return '<button class="cos-title' + (own ? '' : ' lock') + (eq ? ' eq' : '') + '" data-act="cmpTitle" data-v="' + t + '">' +
        t + (own ? (eq ? ' ✅' : '') : ' · 🪙' + TITLE_COST) + '</button>';
    }).join('');
    app.innerHTML = '<div class="growth-wrap">' +
      '<div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>🧑‍🎤 成长伙伴装扮屋</h2><span class="score">🪙 ' + coins + '</span></div>' +
      '<div class="g-card cmp-hero">' +
        '<div class="cmp-stage">' + CP.svg(cos) + '</div>' +
        '<div class="cmp-hero-tx"><h3>' + C.esc(myName() || '未起名') + (cos.title ? ' · ' + C.esc(cos.title) : '') + '</h3>' +
          '<div class="rk-note">9 种形象全部免费自选：男生、女生、小猫、小狗、小兔、熊猫、小狐、小熊、小恐龙；服装、披风、头饰、手持和小伙伴对所有形象都通用。答题、清错题、模拟卷考满分还能解锁更多装扮。</div>' +
          '<div class="cmp-rule">✅ 靠学习免费解锁　✅ 星币明码兑换<br>🚫 不能充值　🚫 没有随机抽奖　🚫 不影响做题</div>' +
          '<div class="rk-btns"><button class="btn btn-sm btn-gold" data-act="poster">📤 带伙伴上成绩海报</button></div>' +
        '</div>' +
      '</div>' +
      sections +
      '<div class="g-card"><h3>🏷️ 称号（' + TITLE_COST + ' 星币明码兑换，点一下切换）</h3><div class="cos-titles">' + titleHtml + '</div></div>' +
      '<div class="g-card"><h3>🛡️ 家长放心说明</h3><div class="rk-note">① 装扮只能通过学习成就解锁，或用做题赚的星币明码兑换；<br>② 没有充值入口、没有盲盒抽奖、没有广告和陌生人聊天；<br>③ 装扮入口只在装扮屋，做题过程中不会弹出来打扰。<br>星币怎么赚：每日一题 +3、错题重做 +2/题、限时抢答 +1/题、今日目标 +8、首次学完一课 +5。</div></div>' +
    '</div>';
  }

  /* ---------- 4. 班级小组 PK（按总榜自动分成红/蓝/黄三队） ---------- */
  function renderPK() {
    var wrap = '<div class="growth-wrap"><div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>🧩 小组 PK</h2></div>';
    if (cloudReady() && !cloudLoaded) {
      app.innerHTML = wrap + '<div class="g-card"><div class="rk-note">正在读取云端榜单分组…</div></div></div>';
      if (!cloudTried) { cloudTried = true; refreshCloud(function () { if (state.screen === 'pk') render(); }); }
      return;
    }
    var list = rankList();
    var teams = [
      { name: '🔴 红队', cls: 't-red', total: 0, mem: [] },
      { name: '🔵 蓝队', cls: 't-blue', total: 0, mem: [] },
      { name: '🟡 黄队', cls: 't-gold', total: 0, mem: [] }
    ];
    list.forEach(function (r, i) {
      var round = Math.floor(i / 3), pos = i % 3;
      var ti = round % 2 === 0 ? pos : (2 - pos);
      teams[ti].total += r.score || 0;
      teams[ti].mem.push(r);
    });
    var maxT = Math.max(1, teams[0].total, teams[1].total, teams[2].total);
    var win = Math.max(teams[0].total, teams[1].total, teams[2].total);
    var html = teams.map(function (t) {
      var pct = Math.round(t.total / maxT * 100);
      var isWin = t.total === win && win > 0;
      return '<div class="pk-team ' + t.cls + (isWin ? ' win' : '') + '">' +
        '<div class="pk-top"><b>' + t.name + '</b>' + (isWin ? '<span class="pk-win">🏆 暂时领先</span>' : '') + '<span>' + t.total + ' XP</span></div>' +
        '<div class="pk-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="pk-mem">' + (t.mem.length ? t.mem.map(function (m) { return '<span>' + C.esc(m.name) + ' ' + m.score + '</span>'; }).join('') : '<span>暂无成员</span>') + '</div>' +
      '</div>';
    }).join('');
    app.innerHTML = wrap +
      '<div class="g-card"><div class="rk-note">按总榜名次自动蛇形分成红、蓝、黄三队，比三队总 XP；同学分数涨了这里也会跟着变。</div></div>' +
      (list.length ? html : '<div class="g-card"><div class="rk-empty">云端还没有成绩，先去答题吧～</div></div>') +
      '<div class="rk-btns"><button class="btn btn-sm" data-act="rank">🏆 去看总榜</button><button class="btn btn-sm" data-act="refreshPk">🔄 刷新分组</button></div>' +
    '</div>';
  }

  /* ---------- 5. 错题间隔重做（1 → 3 → 7 天 → 掌握移除） ---------- */
  var reviewState = null;
  function fmtDay(ts) {
    var d = new Date(ts);
    return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }
  function resolveWrong(w) {
    var qid = String(w.qid || ''), parts, qi, lesson, q, i;
    if (qid.indexOf('exam:') === 0) {
      parts = qid.split(':');
      var sub = parts[1], idx = parseInt(parts[2], 10);
      var ex = null;
      for (i = 0; i < EXAMS.length; i++) if (EXAMS[i].subject === sub) { ex = EXAMS[i]; break; }
      if (!ex) return null;
      var flat = examFlat(ex);
      if (!flat[idx]) return null;
      q = flat[idx].q;
      if (flat[idx].type === 'fill') return { type: 'fill', q: q };
      if (q.opts && q.opts.length) return { type: 'choice', q: q };
      return { type: 'text', q: q };
    }
    parts = qid.split(':');
    qi = parseInt(parts.pop(), 10);
    var lid = parts.join(':');
    lesson = null;
    for (i = 0; i < LESSONS.length; i++) if (LESSONS[i].id === lid) { lesson = LESSONS[i]; break; }
    q = lesson && lesson.quiz ? lesson.quiz[qi] : null;
    if (!q) return null;
    if (q.type === 'fill') return { type: 'fill', q: q, lesson: lesson };
    if (q.opts && q.opts.length) return { type: 'choice', q: q, lesson: lesson };
    return { type: 'text', q: q, lesson: lesson };
  }
  function buildReview() {
    return C.Store.wrongDue().map(function (w) {
      var r = resolveWrong(w);
      if (!r) return null;
      return { w: w, r: r, view: r.type === 'choice' ? C.qview(r.q) : null };
    }).filter(function (x) { return !!x; });
  }
  function startReview() {
    reviewState = { list: buildReview(), idx: 0, cleared: 0, mastered: 0, fb: null, revealed: false, done: false };
    state.screen = 'review';
    render();
  }
  function renderReview() {
    if (!reviewState) reviewState = { list: buildReview(), idx: 0, cleared: 0, mastered: 0, fb: null, revealed: false, done: false };
    var rs = reviewState;
    var wrap = '<div class="growth-wrap"><div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>🩹 错题重做</h2></div>';
    if (!rs.list.length) {
      var wc = (C.Store.get().wrong || []).length;
      app.innerHTML = wrap + '<div class="g-card fun-center"><div class="fun-big">' + (wc ? '⏰' : '🎉') + '</div><div class="rk-note">' +
        (wc ? '今天到期的错题已经做完啦，错题本里还有 <b>' + wc + '</b> 道等下次到期再练。' : '错题本是空的，没有需要重做的题！') +
        '</div><div class="rk-btns" style="justify-content:center"><button class="btn btn-sm" data-act="wrong">📕 看错题本</button><button class="btn btn-sm" data-act="rush">⚡ 限时抢答</button></div></div></div>';
      return;
    }
    if (rs.done) {
      app.innerHTML = wrap + '<div class="g-card fun-center"><div class="fun-big">🎉</div><div class="rk-note">本轮重做完成：答对 <b>' + rs.cleared + '</b> 道，其中 <b>' + rs.mastered + '</b> 道已经掌握并移出错题本。</div>' +
        '<div class="rk-btns" style="justify-content:center"><button class="btn btn-sm btn-primary" data-act="review">再来一轮</button><button class="btn btn-sm" data-act="home">返回首页</button></div></div></div>';
      return;
    }
    var it = rs.list[rs.idx], r = it.r, w = it.w, q = r.q, view = it.view, fb = rs.fb;
    var body = '';
    if (r.type === 'choice') {
      var opts = view.opts.map(function (o, i) {
        var cls = '';
        if (fb) { if (i === view.a) cls = ' right'; else if (fb.pick === i) cls = ' wrong'; }
        return '<button class="fun-opt' + cls + '" data-act="reviewOpt" data-i="' + i + '"' + (fb ? ' disabled' : '') + '>' + String.fromCharCode(65 + i) + '. ' + C.esc(o) + '</button>';
      }).join('');
      body = '<div class="fun-q">' + C.esc(q.q) + '</div><div class="fun-opts">' + opts + '</div>';
    } else {
      var ans = r.type === 'fill' ? ((q.accept && q.accept[0]) || '') : (w.right || '');
      body = '<div class="fun-q">' + C.esc(q.q) + '</div>';
      if (!rs.revealed) {
        body += '<div class="rk-btns"><button class="btn btn-sm btn-primary" data-act="reviewReveal">先自己回忆，再看答案</button></div>';
      } else {
        body += '<div class="fun-fb ok">参考答案：' + C.esc(ans) +
          '<div class="fun-ex">💡 ' + C.esc(q.explain || w.explain || '') + '</div></div>' +
          '<div class="rk-btns"><button class="btn btn-sm btn-primary" data-act="reviewSelf" data-v="1">✅ 我答对了</button>' +
          '<button class="btn btn-sm" data-act="reviewSelf" data-v="0">❌ 我还不会</button></div>';
      }
    }
    var fbHtml = fb ? '<div class="fun-fb ' + (fb.ok ? 'ok' : 'bad') + '">' + fb.msg +
      '<div class="fun-ex">💡 ' + C.esc(q.explain || (q.why && q.why[view ? view.a : 0]) || w.explain || '') + '</div></div>' +
      '<button class="btn btn-primary btn-block" data-act="reviewNext">' + (rs.idx === rs.list.length - 1 ? '看本轮结果 →' : '下一题 →') + '</button>' : '';
    app.innerHTML = wrap +
      '<div class="fun-rush-top"><span>第 <b>' + (rs.idx + 1) + '</b> / ' + rs.list.length + ' 题</span><span>错题重做 · 已答对 <b>' + rs.cleared + '</b> 道</span></div>' +
      '<div class="g-card"><h3>' + C.esc(w.stage || '') + ' · ' + C.esc(w.subject || '') + ' <small style="color:#a9a6d8;font-weight:500">第 ' + ((w.st || 0) + 1) + ' 轮复习</small></h3>' + body + fbHtml + '</div>' +
    '</div>';
  }
  function reviewJudge(ok, pick) {
    var rs = reviewState; if (!rs || rs.fb || rs.done) return;
    var it = rs.list[rs.idx], w = it.w;
    var res = C.Store.reviewResult(w.sid, w.qid, ok);
    C.Store.stat('answered');
    var msg;
    if (ok) {
      rs.cleared++;
      C.Store.stat('correct'); C.Store.taskAdd('ans');
      C.Store.addCoins(2);
      if (res.mastered) {
        rs.mastered++;
        if ((C.Store.get().wrong || []).length === 0) C.Store.badge('clean');
        msg = '✅ 答对了！这道题连续 3 轮都过，已经掌握并移出错题本，+2 星币';
      } else {
        msg = '✅ 答对了！下次复习安排在 ' + fmtDay(res.dueAt) + '，+2 星币';
      }
      C.sfx.correct();
    } else {
      w.st = 0;
      msg = '❌ 还不对，已重置为今天再练，记住错因再走～';
      C.sfx.wrong();
    }
    rs.fb = { ok: ok, pick: pick, msg: msg };
    render();
  }
  function reviewAnswer(i) {
    var rs = reviewState; if (!rs || rs.fb || rs.done) return;
    var it = rs.list[rs.idx];
    if (!it.view || i === it.view.a) C.Store.get(); /* noop */
    reviewJudge(i === it.view.a, i);
  }
  function reviewNext() {
    var rs = reviewState; if (!rs) return;
    rs.fb = null; rs.revealed = false; rs.idx++;
    if (rs.idx >= rs.list.length) rs.done = true;
    render();
  }
  /* 补充：错题本页面显示到期信息与入口 */
  function reviewBadgeText(w) {
    return (w.dueAt && w.dueAt > Date.now()) ? ('下次复习 ' + fmtDay(w.dueAt)) : '今天该重做';
  }

  /* ---------- 6. 混合限时整卷（20 题 · 15 分钟 · 满分重刷） ---------- */
  var mock = null, mockTimer = null, mockLastRaw = null;
  function stopMockTimer() { if (mockTimer) { clearInterval(mockTimer); mockTimer = null; } }
  function fmtClock(s) { s = Math.max(0, s); var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }
  function mockPool() {
    var arr = [];
    termLessons().forEach(function (l) {
      (l.quiz || []).forEach(function (q, qi) {
        if (q.type !== 'fill' && q.opts && q.opts.length) arr.push({ l: l, qi: qi, q: q });
      });
    });
    return arr;
  }
  function startMock(raw) {
    stopMockTimer();
    var paper = raw || C.shuffle(mockPool()).slice(0, 20);
    if (!paper.length) { C.toast('还没有可以组卷的题'); return; }
    if (!raw) mockLastRaw = paper;
    mock = { raw: paper, list: paper.map(function (it) { return { l: it.l, qi: it.qi, q: C.qview(it.q) }; }), idx: 0, ok: 0, score: 0, time: 900, fb: null, over: false };
    state.screen = 'mock';
    render();
    startMockTimer();
  }
  function startMockTimer() {
    stopMockTimer();
    if (!mock || mock.over || mock.fb) return;
    mockTimer = setInterval(function () {
      if (!mock || mock.over || mock.fb) { stopMockTimer(); return; }
      mock.time--;
      var el = document.getElementById('mockTime');
      if (el) el.textContent = fmtClock(mock.time);
      if (mock.time <= 0) { stopMockTimer(); finishMock(true); }
    }, 1000);
  }
  function finishMock(timeout) {
    if (!mock || mock.over) return;
    stopMockTimer();
    mock.over = true; mock.timeout = !!timeout;
    mock.score = mock.ok * 5;
    if (mock.ok > 0) C.Store.addCoins(mock.ok);
    if (mock.score >= 100) { C.Store.badge('exam100'); C.sfx.win(); try { C.confettiRain(120); } catch (e) {} }
    else if (mock.score >= 80) C.sfx.win();
    else C.sfx.star();
    maybeAutoSync();
    render();
  }
  function mockAnswer(i) {
    if (!mock || mock.over || mock.fb) return;
    stopMockTimer();
    var it = mock.list[mock.idx], q = it.q, right = i === q.a;
    C.Store.stat('answered');
    if (right) {
      mock.ok++; mock.score += 5;
      C.Store.addScore(5); C.Store.stat('correct'); C.Store.taskAdd('ans');
      C.sfx.correct();
    } else {
      C.sfx.wrong();
      var sm = window.SUBJECT_META[it.l.subject] || {};
      C.Store.addWrong({ sid: it.l.subject, qid: it.l.id + ':' + it.qi, subject: sm.name || '', stage: '混合整卷', q: it.l.quiz[it.qi].q, your: q.opts[i], right: q.opts[q.a], explain: q.explain || '' });
    }
    mock.fb = { pick: i, right: right };
    maybeAutoSync();
    render();
  }
  function mockNext() {
    if (!mock) return;
    mock.fb = null; mock.idx++;
    if (mock.idx >= mock.list.length) { finishMock(false); return; }
    render(); startMockTimer();
  }
  function renderMock() {
    if (!mock) {
      app.innerHTML = '<div class="growth-wrap"><div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>📝 混合限时整卷</h2></div><div class="g-card"><div class="rk-empty">暂无可组卷的题目</div></div></div>';
      return;
    }
    var wrap = '<div class="growth-wrap"><div class="topbar"><button class="back" data-act="home">← 退出</button><h2>📝 混合限时整卷</h2></div>';
    if (mock.over) {
      var full = mock.score >= 100;
      app.innerHTML = wrap +
        '<div class="g-card fun-center"><div class="fun-big">' + mock.score + '<small style="font-size:18px;color:#a9a6d8"> / 100</small></div>' +
        '<div class="rk-note">' + (mock.timeout ? '⏰ 时间到，自动交卷。' : '') + (full ? '🏆 满分！可以点「换一套新卷」继续挑战。' : '答对 ' + mock.ok + ' / ' + mock.list.length + ' 题，错题已经进入错题本，按 1/3/7 天重做。') + '</div>' +
        '<div class="rk-btns" style="justify-content:center;margin-top:14px">' +
          '<button class="btn btn-sm btn-primary" data-act="mockRetry">🔁 重刷这套卷（冲满分）</button>' +
          '<button class="btn btn-sm" data-act="mockNew">📄 换一套新卷</button>' +
          '<button class="btn btn-sm" data-act="review">🩹 去练错题</button>' +
          '<button class="btn btn-sm" data-act="home">返回首页</button>' +
        '</div></div></div>';
      return;
    }
    var it = mock.list[mock.idx], q = it.q, fb = mock.fb;
    var opts = q.opts.map(function (o, i) {
      var cls = '';
      if (fb) { if (i === q.a) cls = ' right'; else if (fb.pick === i) cls = ' wrong'; }
      return '<button class="fun-opt' + cls + '" data-act="mockOpt" data-i="' + i + '"' + (fb ? ' disabled' : '') + '>' + String.fromCharCode(65 + i) + '. ' + C.esc(o) + '</button>';
    }).join('');
    var fbHtml = fb ? '<div class="fun-fb ' + (fb.right ? 'ok' : 'bad') + '">' + (fb.right ? '✅ 答对了 +5 分 / +5 XP' : '❌ 答错了，正确答案：' + C.esc(q.opts[q.a])) +
      '<div class="fun-ex">💡 ' + C.esc(q.explain || (q.why && q.why[q.a]) || '') + '</div></div>' +
      '<button class="btn btn-primary btn-block" data-act="mockNext">' + (mock.idx === mock.list.length - 1 ? '交卷看成绩 →' : '下一题 →') + '</button>' : '';
    app.innerHTML = wrap +
      '<div class="fun-rush-top"><span>第 <b>' + (mock.idx + 1) + '</b> / ' + mock.list.length + ' 题</span><span>已得 <b>' + (mock.ok * 5) + '</b> 分</span><span>⏱ <b id="mockTime">' + fmtClock(mock.time) + '</b></span></div>' +
      '<div class="g-card"><h3>' + ((window.SUBJECT_META[it.l.subject] || {}).name || '') + ' · ' + C.esc(it.l.name) + '</h3><div class="fun-q">' + C.esc(q.q) + '</div><div class="fun-opts">' + opts + '</div>' + fbHtml + '</div>' +
    '</div>';
  }

  /* ---------- 7. 薄弱考点专项特训 ---------- */
  function weakSubjects() {
    var st = C.Store.get(), wrong = st.wrong || [], exam = st.exam || {};
    var arr = ORDER.map(function (sub) {
      var ls = lessonsOf(sub);
      var done = ls.filter(function (l) { return (st.stars[l.id] || 0) >= 1; }).length;
      var wc = wrong.filter(function (w) { return w.sid === sub; }).length;
      var er = exam[sub], best = (er && er.best) || 0;
      var score = wc * 10 + (best && best < 100 ? (100 - best) * 0.4 : 0) + (ls.length - done) * 2;
      return { sub: sub, wc: wc, done: done, total: ls.length, best: best, score: Math.round(score) };
    });
    arr.sort(function (a, b) { return b.score - a.score; });
    return arr;
  }
  var train = null;
  function startTrain(sub) {
    var wrong = C.Store.get().wrong || [];
    var picks = [], used = {};
    wrong.forEach(function (w) {
      if (w.sid !== sub || picks.length >= 5) return;
      var r = resolveWrong(w);
      if (r && r.type === 'choice' && r.lesson) {
        var parts = w.qid.split(':'), qi = parseInt(parts.pop(), 10);
        var key = r.lesson.id + ':' + qi;
        if (!used[key]) { used[key] = 1; picks.push({ l: r.lesson, qi: qi, q: r.q }); }
      }
    });
    var pool = [];
    lessonsOf(sub).forEach(function (l) {
      (l.quiz || []).forEach(function (q, qi) {
        if (q.type !== 'fill' && q.opts && q.opts.length && !used[l.id + ':' + qi]) pool.push({ l: l, qi: qi, q: q });
      });
    });
    pool = C.shuffle(pool);
    while (picks.length < 10 && pool.length) { var it = pool.pop(); picks.push(it); }
    if (!picks.length) { C.toast('这科还没有可特训的题'); return; }
    train = { sub: sub, list: picks.map(function (it) { return { l: it.l, qi: it.qi, q: C.qview(it.q) }; }), idx: 0, ok: 0, fb: null, over: false };
    state.screen = 'train';
    render();
  }
  function trainAnswer(i) {
    if (!train || train.over || train.fb) return;
    var it = train.list[train.idx], q = it.q, right = i === q.a;
    C.Store.stat('answered');
    if (right) {
      train.ok++; C.Store.stat('correct'); C.Store.taskAdd('ans');
      C.Store.addScore(5); C.Store.addCoins(1);
      C.sfx.correct();
    } else {
      C.sfx.wrong();
      var sm = window.SUBJECT_META[train.sub] || {};
      C.Store.addWrong({ sid: train.sub, qid: it.l.id + ':' + it.qi, subject: sm.name || '', stage: '专项特训', q: it.l.quiz[it.qi].q, your: q.opts[i], right: q.opts[q.a], explain: q.explain || '' });
    }
    train.fb = { pick: i, right: right };
    maybeAutoSync();
    render();
  }
  function trainNext() {
    if (!train) return;
    train.fb = null; train.idx++;
    if (train.idx >= train.list.length) { train.over = true; C.sfx.win(); try { C.confettiRain(60); } catch (e) {} }
    render();
  }
  function renderTrain() {
    var wrap = '<div class="growth-wrap"><div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>🎯 薄弱专项特训</h2></div>';
    if (!train) {
      var wk = weakSubjects();
      var rows = wk.map(function (x, i) {
        var m = window.SUBJECT_META[x.sub];
        return '<div class="rk-row' + (i === 0 && x.score > 0 ? ' me' : '') + '">' +
          '<span class="rk-name">' + m.icon + ' ' + m.name + '</span>' +
          '<span class="rk-stars">错题 ' + x.wc + ' · 已学 ' + x.done + '/' + x.total + ' · 模考 ' + (x.best || '--') + '</span>' +
          '<button class="btn btn-sm btn-primary" data-act="trainStart" data-s="' + x.sub + '">特训</button></div>';
      }).join('');
      app.innerHTML = wrap +
        '<div class="g-card"><h3>薄弱指数排行</h3><div class="rk-note">按「错题数 + 模考丢分 + 还没学的课」自动计算，排第一的最该先补。每组 10 题，满分 100。</div><div class="rk-list">' + rows + '</div></div></div>';
      return;
    }
    if (train.over) {
      var full = train.ok >= train.list.length;
      app.innerHTML = wrap + '<div class="g-card fun-center"><div class="fun-big">' + Math.round(train.ok / train.list.length * 100) + '<small style="font-size:18px;color:#a9a6d8"> / 100</small></div>' +
        '<div class="rk-note">' + (full ? '🏆 特训满分！这一科补上来了。' : '答对 ' + train.ok + ' / ' + train.list.length + ' 题，错题已经重新进入重做队列。') + '</div>' +
        '<div class="rk-btns" style="justify-content:center"><button class="btn btn-sm btn-primary" data-act="trainRetry">再练一组</button><button class="btn btn-sm" data-act="train">换科目</button><button class="btn btn-sm" data-act="home">返回首页</button></div></div></div>';
      return;
    }
    var it = train.list[train.idx], q = it.q, fb = train.fb;
    var m = window.SUBJECT_META[train.sub] || {};
    var opts = q.opts.map(function (o, i) {
      var cls = '';
      if (fb) { if (i === q.a) cls = ' right'; else if (fb.pick === i) cls = ' wrong'; }
      return '<button class="fun-opt' + cls + '" data-act="trainOpt" data-i="' + i + '"' + (fb ? ' disabled' : '') + '>' + String.fromCharCode(65 + i) + '. ' + C.esc(o) + '</button>';
    }).join('');
    var fbHtml = fb ? '<div class="fun-fb ' + (fb.right ? 'ok' : 'bad') + '">' + (fb.right ? '✅ 答对了 +5 XP +1 星币' : '❌ 答错了，正确答案：' + C.esc(q.opts[q.a])) +
      '<div class="fun-ex">💡 ' + C.esc(q.explain || (q.why && q.why[q.a]) || '') + '</div></div>' +
      '<button class="btn btn-primary btn-block" data-act="trainNext">' + (train.idx === train.list.length - 1 ? '看特训结果 →' : '下一题 →') + '</button>' : '';
    app.innerHTML = wrap +
      '<div class="fun-rush-top"><span>' + (m.icon || '') + ' ' + (m.name || '') + ' · 第 <b>' + (train.idx + 1) + '</b> / ' + train.list.length + ' 题</span><span>已答对 <b>' + train.ok + '</b></span></div>' +
      '<div class="g-card"><h3>' + C.esc(it.l.name) + '</h3><div class="fun-q">' + C.esc(q.q) + '</div><div class="fun-opts">' + opts + '</div>' + fbHtml + '</div>' +
    '</div>';
  }

  /* ---------- 8. 15 秒动画短视频素材导出 ---------- */
  var videoSt = { lessonId: null, raf: 0, playing: false, recording: false, rec: null };
  var videoQr = null;
  function stopVideoPrev() {
    videoSt.playing = false;
    if (videoSt.raf) { cancelAnimationFrame(videoSt.raf); videoSt.raf = 0; }
    if (videoSt.recording && videoSt.rec) { videoSt.recording = false; try { videoSt.rec.stop(); } catch (e) {} }
  }
  function videoLesson() {
    var ls = termLessons();
    for (var i = 0; i < ls.length; i++) if (ls[i].id === videoSt.lessonId) return ls[i];
    return ls[0] || null;
  }
  function wrapLines(c, text, maxW) {
    var lines = [], line = '', chars = String(text || '').split('');
    for (var i = 0; i < chars.length; i++) {
      var test = line + chars[i];
      if (c.measureText(test).width > maxW && line) { lines.push(line); line = chars[i]; } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }
  function drawVideoFrame(c, lesson, t, qr) {
    var W = 540, H = 960;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    var g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#1b1548'); g.addColorStop(0.5, '#2a1f66'); g.addColorStop(1, '#0e1a3a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (var i = 0; i < 46; i++) {
      var sx = (i * 97 + Math.sin(t * 0.7 + i) * 20) % W, sy = ((i * 53 + t * (10 + i % 5) * 2) % H + H) % H;
      c.globalAlpha = 0.25 + (i % 3) * 0.18; c.fillStyle = i % 4 ? '#ffffff' : '#ffd76e';
      c.beginPath(); c.arc(sx, sy, 2 + (i % 3), 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
    var m = window.SUBJECT_META[lesson.subject] || {};
    if (t < 2.2) {
      c.fillStyle = '#ffd76e'; c.font = '900 34px "Microsoft YaHei",sans-serif';
      c.fillText('⚡ 1 秒记住', W / 2, 210);
      c.fillStyle = (m.color || '#4f8cff'); c.font = '900 30px "Microsoft YaHei",sans-serif';
      c.fillText((m.icon || '') + ' ' + (m.name || '') + ' · ' + curTerm().name, W / 2, 360);
      c.fillStyle = '#ffffff'; c.font = '900 46px "Microsoft YaHei",sans-serif';
      var tl = wrapLines(c, lesson.name, 440);
      tl.forEach(function (ln, k) { c.fillText(ln, W / 2, 460 + k * 62); });
      c.fillStyle = '#c7c3f0'; c.font = '700 22px "Microsoft YaHei",sans-serif';
      c.fillText('看一遍就记住', W / 2, 660);
    } else if (t < 11) {
      var pts = (lesson.summary || []).slice(0, 3);
      if (!pts.length) pts = [lesson.hook || lesson.name];
      var seg = 8.8 / pts.length, idx = Math.min(pts.length - 1, Math.floor((t - 2.2) / seg));
      var local = (t - 2.2) - idx * seg;
      var alpha = Math.min(1, local / 0.35) * Math.min(1, (seg - local) / 0.35);
      c.globalAlpha = Math.max(0, Math.min(1, alpha));
      c.fillStyle = 'rgba(255,255,255,.08)';
      rrBox(c, 44, 250, 452, 430, 28); c.fill();
      c.strokeStyle = 'rgba(255,215,110,.55)'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#ffd76e'; c.font = '900 26px "Microsoft YaHei",sans-serif';
      c.fillText('考点 ' + (idx + 1) + ' / ' + pts.length, W / 2, 300);
      c.fillStyle = '#ffffff'; c.font = '900 32px "Microsoft YaHei",sans-serif';
      var lines = wrapLines(c, pts[idx], 380);
      var startY = 470 - (lines.length - 1) * 24;
      lines.forEach(function (ln, k) { c.fillText(ln, W / 2, startY + k * 50); });
      c.globalAlpha = 1;
      for (var d = 0; d < pts.length; d++) {
        c.beginPath(); c.arc(W / 2 - (pts.length - 1) * 16 + d * 32, 740, 7, 0, Math.PI * 2);
        c.fillStyle = d === idx ? '#ffd76e' : 'rgba(255,255,255,.28)'; c.fill();
      }
    } else {
      c.fillStyle = '#ffd76e'; c.font = '900 30px "Microsoft YaHei",sans-serif';
      c.fillText('🔑 1 秒记忆口诀', W / 2, 130);
      c.fillStyle = '#ffffff'; c.font = '900 34px "Microsoft YaHei",sans-serif';
      var hl = wrapLines(c, lesson.hook || lesson.name, 430);
      hl.forEach(function (ln, k) { c.fillText(ln, W / 2, 240 + k * 52); });
      rrBox(c, 150, 470, 240, 240, 22); c.fillStyle = '#ffffff'; c.fill();
      if (qr) c.drawImage(qr, 166, 486, 208, 208);
      else { c.fillStyle = '#1b1548'; c.font = '900 24px "Microsoft YaHei",sans-serif'; c.fillText('扫码免费练', W / 2, 590); }
      c.fillStyle = '#ffd76e'; c.font = '900 27px "Microsoft YaHei",sans-serif';
      c.fillText('扫码免费练 · 不用注册', W / 2, 762);
      c.fillStyle = '#c7c3f0'; c.font = '600 19px "Microsoft YaHei",sans-serif';
      c.fillText('easyhard01.github.io/grade7-first-term-lessons/', W / 2, 808);
    }
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, H - 8, W, 8);
    c.fillStyle = '#ffd76e'; c.fillRect(0, H - 8, W * Math.min(1, t / 15), 8);
  }
  function drawVideoStatic() {
    var cv = document.getElementById('vidCanvas');
    var lesson = videoLesson();
    if (!cv || !lesson) return;
    drawVideoFrame(cv.getContext('2d'), lesson, 5.2, videoQr);
  }
  function renderVideo() {
    var ls = termLessons();
    if (!ls.length) { app.innerHTML = '<div class="growth-wrap"><div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>🎬 短视频素材</h2></div><div class="g-card"><div class="rk-empty">本学期还没有课件</div></div></div>'; return; }
    if (!videoSt.lessonId) videoSt.lessonId = ls[0].id;
    var opts = ls.map(function (l) {
      var m = window.SUBJECT_META[l.subject] || {};
      return '<option value="' + l.id + '"' + (l.id === videoSt.lessonId ? ' selected' : '') + '>' + (m.icon || '') + ' ' + (m.name || '') + ' · ' + C.esc(l.name) + '</option>';
    }).join('');
    app.innerHTML = '<div class="growth-wrap">' +
      '<div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>🎬 15 秒短视频素材</h2></div>' +
      '<div class="g-card"><div class="rk-note">选一节课，生成 15 秒竖屏动画：开头 1 秒口诀 → 3 个考点 → 口诀 + 二维码。可预览、可录成 WebM 视频发抖音/视频号，也可保存封面图。</div>' +
      '<select id="vidLesson" class="fill-input" style="margin-top:8px">' + opts + '</select>' +
      '<div class="vid-wrap"><canvas id="vidCanvas" width="540" height="960"></canvas></div>' +
      '<div class="rk-btns" style="justify-content:center">' +
        '<button class="btn btn-sm btn-primary" data-act="vidPlay">▶ 预览 15 秒</button>' +
        '<button class="btn btn-sm btn-gold" data-act="vidRecord">🎬 录制并下载视频</button>' +
        '<button class="btn btn-sm" data-act="vidCover">🖼 保存封面 PNG</button>' +
      '</div>' +
      '<div class="rk-note" id="vidStatus" style="text-align:center;margin-top:8px">录制用浏览器自带功能，导出格式为 WebM；安卓/电脑 Chrome、Edge 都支持。</div>' +
      '</div></div>';
    if (!videoQr) {
      videoQr = new Image();
      videoQr.onload = function () { if (state.screen === 'video') drawVideoStatic(); };
      videoQr.src = QR_IMG;
    }
    drawVideoStatic();
  }
  function videoPlay() {
    var cv = document.getElementById('vidCanvas');
    var lesson = videoLesson();
    if (!cv || !lesson) return;
    if (videoSt.playing) { stopVideoPrev(); return; }
    videoSt.playing = true;
    var ctx = cv.getContext('2d');
    var t0 = performance.now();
    (function loop(now) {
      if (!videoSt.playing) return;
      var t = ((now - t0) / 1000) % 15;
      drawVideoFrame(ctx, lesson, t, videoQr);
      videoSt.raf = requestAnimationFrame(loop);
    })(t0);
  }
  function videoCover() {
    var cv = document.getElementById('vidCanvas');
    var lesson = videoLesson();
    if (!cv || !lesson) return;
    drawVideoFrame(cv.getContext('2d'), lesson, 5.2, videoQr);
    var a = document.createElement('a');
    a.href = cv.toDataURL('image/png');
    a.download = (curTerm().name + '-' + lesson.name + '-封面.png').replace(/[\\/:*?"<>|]/g, '');
    document.body.appendChild(a); a.click(); a.remove();
    C.toast('封面已保存');
  }
  function videoRecord() {
    var cv = document.getElementById('vidCanvas');
    var lesson = videoLesson();
    var stEl = document.getElementById('vidStatus');
    if (!cv || !lesson) return;
    if (!window.MediaRecorder || !cv.captureStream) { C.toast('当前浏览器不支持录制视频，请点「保存封面 PNG」'); return; }
    if (videoSt.recording) { C.toast('正在录制中…'); return; }
    try {
      var stream = cv.captureStream(30);
      var mime = (window.MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) ? 'video/webm;codecs=vp9' : 'video/webm';
      var rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2200000 });
      var chunks = [];
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        videoSt.recording = false;
        var blob = new Blob(chunks, { type: 'video/webm' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = (curTerm().name + '-' + lesson.name + '-15秒.webm').replace(/[\\/:*?"<>|]/g, '');
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
        if (state.screen === 'video') { var s2 = document.getElementById('vidStatus'); if (s2) s2.textContent = '✅ 已导出 15 秒 WebM 视频，去相册/下载里查看'; }
        C.toast('🎬 15 秒短视频已导出');
      };
      videoSt.rec = rec; videoSt.recording = true;
      if (stEl) stEl.textContent = '录制中… 请停留 15 秒不要切走';
      var ctx = cv.getContext('2d');
      var t0 = performance.now();
      rec.start();
      (function loop(now) {
        if (!videoSt.recording) return;
        var t = (now - t0) / 1000;
        if (t >= 15) { drawVideoFrame(ctx, lesson, 15, videoQr); try { rec.stop(); } catch (e) {} return; }
        drawVideoFrame(ctx, lesson, t, videoQr);
        videoSt.raf = requestAnimationFrame(loop);
      })(t0);
    } catch (e) { videoSt.recording = false; C.toast('录制失败：' + e.message); }
  }

  /* ---------- 9. 今日目标 ---------- */
  var GOALS = [
    { t: 'ans', name: '答对 15 道题', target: 15, em: '📚' },
    { t: 'lessons', name: '完成 2 节课', target: 2, em: '🎬' },
    { t: 'perfect', name: '拿 1 次三星', target: 1, em: '⭐' }
  ];
  function goalNow() {
    var st = C.Store.get(), t = C.today();
    if (!st.goal || st.goal.date !== t) { st.goal = { date: t, type: 'ans', claimed: false }; C.Store.save(); }
    return st.goal;
  }
  function goalMeta(t) { for (var i = 0; i < GOALS.length; i++) if (GOALS[i].t === t) return GOALS[i]; return GOALS[0]; }
  function renderGoal() {
    var g = goalNow(), tk = C.Store.task(), m = goalMeta(g.type);
    var cur = Math.min(tk[g.type] || 0, m.target), done = cur >= m.target;
    var opts = GOALS.map(function (x) {
      return '<button class="goal-opt' + (g.type === x.t ? ' active' : '') + '" data-act="setGoal" data-t="' + x.t + '">' + x.em + ' ' + x.name + '</button>';
    }).join('');
    var pct = Math.round(cur / m.target * 100);
    app.innerHTML = '<div class="growth-wrap">' +
      '<div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>🎯 今日目标</h2></div>' +
      '<div class="g-card"><h3>选一个今天的小目标</h3><div class="goal-opts">' + opts + '</div>' +
      '<div class="g-task" style="margin-top:12px"><div class="g-task-top"><span>' + m.em + ' ' + m.name + '</span><b>' + cur + ' / ' + m.target + '</b></div><div class="g-bar"><i style="width:' + pct + '%"></i></div></div>' +
      (g.claimed ? '<div class="g-task-ok">✅ 今天目标已完成，奖励已领取（+8 星币）</div>'
        : '<div class="rk-btns"><button class="btn btn-sm ' + (done ? 'btn-gold' : '') + '" data-act="claimGoal"' + (done ? '' : ' disabled') + '>' + (done ? '🎁 领取目标奖励（+8 星币）' : '完成目标就能领奖励') + '</button></div>') +
      '</div>' +
      '<div class="rk-btns"><button class="btn btn-sm" data-act="poster">📤 生成成绩海报分享</button></div>' +
    '</div>';
  }
  function claimGoal() {
    var g = goalNow(), tk = C.Store.task(), m = goalMeta(g.type);
    if (g.claimed) return;
    if ((tk[g.type] || 0) < m.target) { C.toast('目标还没完成，继续加油'); return; }
    g.claimed = true; C.Store.save();
    C.Store.addCoins(8);
    C.toast('🎯 目标完成！+8 星币'); C.sfx.win(); try { C.confettiRain(60); } catch (e) {}
    render();
  }

  /* ---------- 7. 家长查看页（只读） ---------- */
  function renderParentView() {
    var st = C.Store.get(), nm = myName(), li = C.lvInfo(st.score || 0);
    var stats = st.stats || {};
    var subRows = ORDER.map(function (sub) {
      var m = window.SUBJECT_META[sub], ls = lessonsOf(sub);
      var done = ls.filter(function (l) { return (st.stars[l.id] || 0) >= 1; }).length;
      var ex = examOf(sub), er = ex ? ((st.exam || {})[sub] || {}) : null;
      return '<div class="rk-row"><span class="rk-name">' + m.icon + ' ' + m.name + '</span><span class="rk-stars">' + done + '/' + ls.length + ' 课 · ⭐' + subjectStars(sub) + '</span><span class="rk-score">' + (er && er.best ? '模考 ' + er.best + ' 分' : '未考') + '</span></div>';
    }).join('');
    var wrongs = (st.wrong || []).slice().reverse().slice(0, 8).map(function (w) {
      return '<div class="wrong-item"><span class="wt">' + C.esc(w.subject || '') + ' · ' + C.esc(w.stage || '') + '</span><div class="wq">' + C.esc(w.q) + '</div><div class="wa">正确答案：<b>' + C.esc(w.right) + '</b><br>💡 ' + C.esc(w.explain || '') + '</div></div>';
    }).join('');
    var rankTxt = '未上榜';
    if (cloudLoaded && nm) {
      var rl = rankList();
      for (var i = 0; i < rl.length; i++) if (rl[i].name === nm) { rankTxt = '第 ' + (i + 1) + ' 名'; break; }
    }
    var gain = weeklyGain(st.score || 0);
    var wkl = C.Store.weekLog();
    var sgi = signSummary();
    app.innerHTML = '<div class="growth-wrap">' +
      '<div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>👨‍👩‍👧 家长查看</h2></div>' +
      '<div class="g-card"><h3>👤 ' + C.esc(nm || '未起名') + '</h3>' +
      '<div class="g-stats"><div><b>' + (st.score || 0) + '</b><span>累计 XP</span></div><div><b>Lv.' + li.lv + '</b><span>等级</span></div><div><b>' + termStars() + '</b><span>本学期星星</span></div><div><b>+' + gain + '</b><span>本周新增</span></div><div><b>' + rankTxt + '</b><span>班级排名</span></div><div><b>' + (stats.answered || 0) + '</b><span>累计答题</span></div></div></div>' +
      '<div class="g-card"><h3>📚 各科进度</h3>' + subRows + '</div>' +
      '<div class="g-card"><h3>📕 最近错题（共 ' + (st.wrong || []).length + ' 道）</h3>' + (wrongs || '<div class="rk-empty">没有错题，太棒了！</div>') + '</div>' +
      '<div class="g-card"><h3>📅 本周学习周报（' + weekRangeText() + '）</h3>' +
        '<div class="g-stats"><div><b>+' + gain + '</b><span>本周进步 XP</span></div><div><b>' + (wkl.lessons || 0) + '</b><span>本周完成课程</span></div><div><b>' + (wkl.exams || 0) + '</b><span>本周模拟卷</span></div><div><b>' + sgi.streak + '</b><span>连续打卡天数</span></div></div>' +
        '<div class="rk-btns"><button class="btn btn-sm btn-gold" data-act="weekReport">📤 生成本周学习周报海报</button><button class="btn btn-sm" data-act="checkin">📅 21天打卡详情</button></div></div>' +
      '<div class="g-card"><h3>🛡️ 家长放心说明</h3><div class="rk-note">学习伙伴的装扮全部靠学习成就解锁（答题、清错题、模拟卷满分等）或用做题赚的星币明码兑换；没有充值、没有随机抽奖、没有广告和陌生人聊天，装扮入口只在装扮屋，不会在做题时弹出打断。</div></div>' +
    '</div>';
    if (cloudReady() && !cloudLoaded && !cloudTried) {
      cloudTried = true;
      refreshCloud(function () { if (state.screen === 'parent') render(); });
    }
  }

  /* ---------- 8. 成就与装扮墙 ---------- */
  function renderWall() {
    CP.checkUnlocks();
    var st = C.Store.get(), cos = C.Store.getCos(), badges = st.badges || [];
    var bh = C.BADGES.map(function (b) {
      var has = badges.indexOf(b.id) >= 0;
      return '<div class="g-badge' + (has ? ' has' : '') + '"><span class="g-badge-em">' + b.em + '</span><b>' + b.name + '</b><span>' + b.desc + '</span></div>';
    }).join('');
    var slotRows = CP.SLOTS.map(function (slot) {
      var cur = CP.MAP[cos.equip[slot.k]];
      return '<div class="rk-row"><span class="rk-name">' + slot.em + ' ' + slot.name + '</span><span class="rk-stars">已解锁 ' + CP.ownedCount(slot.k) + ' / ' + CP.totalOwnable(slot.k) + '</span><span class="rk-score">' + (cur ? cur.em + ' ' + cur.name : '—') + '</span></div>';
    }).join('');
    var ts = TITLES.map(function (t) {
      var own = (cos.owned || []).indexOf('t:' + t) >= 0, eq = cos.title === t;
      return '<button class="cos-title' + (own ? '' : ' lock') + (eq ? ' eq' : '') + '" data-act="cmpTitle" data-v="' + t + '">' +
        t + (own ? (eq ? ' ✅' : '') : ' · 🪙' + TITLE_COST) + '</button>';
    }).join('');
    app.innerHTML = '<div class="growth-wrap">' +
      '<div class="topbar"><button class="back" data-act="home">← 返回首页</button><h2>🏅 成就与装扮墙</h2></div>' +
      '<div class="g-card cmp-hero">' +
        '<div class="cmp-stage">' + CP.svg(cos) + '</div>' +
        '<div class="cmp-hero-tx"><h3>' + C.esc(myName() || '未起名') + (cos.title ? ' · ' + C.esc(cos.title) : '') + '</h3>' +
          '<div class="rk-note">我的学习搭子「' + C.esc((CP.MAP[cos.equip.char] || CP.MAP.char_boy).name) + '」 · 已解锁 ' + CP.ownedCount() + ' / ' + CP.totalOwnable() + ' 件装扮 · 🪙 ' + (st.coins || 0) + ' 星币</div>' +
          '<div class="rk-btns"><button class="btn btn-sm btn-gold" data-act="shop">🎨 去装扮屋</button><button class="btn btn-sm" data-act="poster">📤 分享成绩卡</button></div>' +
        '</div>' +
      '</div>' +
      '<div class="g-card"><h3>🧑‍🎤 当前装扮（' + CP.ownedCount() + ' / ' + CP.totalOwnable() + '）</h3>' + slotRows + '</div>' +
      '<div class="g-card"><h3>🏅 徽章墙（' + badges.length + ' / ' + C.BADGES.length + '）</h3><div class="g-badges">' + bh + '</div></div>' +
      '<div class="g-card"><h3>🏷️ 称号（' + TITLE_COST + ' 星币明码兑换）</h3><div class="cos-titles">' + ts + '</div></div>' +
    '</div>';
  }

  /* ---------- 首次进入：起名 + 选学习搭子 + 可选学号云存档 ---------- */
  function showNameGate() {
    if (myName()) return;
    if (document.getElementById('nameGate')) return;
    var d = document.createElement('div');
    d.id = 'nameGate'; d.className = 'gate-mask';
    var curCh = (C.Store.getCos().equip || {}).char || 'char_boy';
    d.innerHTML = '<div class="gate-card"><div class="gate-em">👋</div><h3>起名字、挑学习搭子，再存云端</h3>' +
      '<p>名字会显示在排行榜；选填“学号 + 4 位口令”后，进度和错题本自动存云端，换手机也不丢。</p>' +
      '<input id="gateName" class="fill-input" maxlength="12" placeholder="你的名字（排行榜显示），例如：初一3班 张三">' +
      '<div class="gate-sub">挑一个陪你学习的伙伴（之后还能在装扮屋换）：</div>' +
      '<div class="gate-chars">' + CP.CHARS.map(function (ch) {
        return '<button type="button" class="gate-char' + (ch.id === curCh ? ' active' : '') + '" data-gate-char="' + ch.id + '">' +
          '<span>' + ch.em + '</span>' + ch.name.split(' · ')[0] + '</button>';
      }).join('') + '</div>' +
      '<div class="gate-row2"><input id="gateSid" class="fill-input" maxlength="20" placeholder="学号（选填，字母数字）"><input id="gatePin" class="fill-input" maxlength="4" inputmode="numeric" placeholder="4位口令（选填）"></div>' +
      '<input id="gateClass" class="fill-input" maxlength="16" placeholder="班级码（选填，例如 7A1，老师按班级看数据）">' +
      '<div class="gate-err" id="gateErr"></div>' +
      '<button class="btn btn-primary btn-block" id="gateBtn">开始闯关 →</button>' +
      '<button type="button" class="btn btn-sm btn-block gate-skip" id="gateSkip">暂不登录，先本地使用（之后可点「云存档」登录）</button></div>';
    document.body.appendChild(d);
    Array.prototype.forEach.call(d.querySelectorAll('[data-gate-char]'), function (b) {
      b.addEventListener('click', function () {
        curCh = b.getAttribute('data-gate-char');
        Array.prototype.forEach.call(d.querySelectorAll('.gate-char'), function (x) { x.classList.toggle('active', x === b); });
      });
    });
    function setChar(id) {
      var gc = C.Store.getCos(); gc.equip.char = id; C.Store.setCos({ equip: gc.equip });
    }
    function localStart() {
      var v = ((document.getElementById('gateName') || {}).value || '').trim().slice(0, 12);
      if (!v || v === '我') { var e = document.getElementById('gateErr'); if (e) e.textContent = '名字不能为空，也不能只写“我”'; return; }
      rankData.profile.name = v; rankData.profile.classCode = normClass((document.getElementById('gateClass') || {}).value || ''); rankSave();
      setChar(curCh);
      if (d.parentNode) d.parentNode.removeChild(d);
      var chn = (CP.MAP[curCh] || CP.MAP.char_boy).name.replace(' · ', ' ');
      C.toast('你好，' + v + '！' + chn + ' 会陪你一起学习');
      cloudTried = false;
      render();
      maybeAutoSync();
    }
    function submit() {
      var v = ((document.getElementById('gateName') || {}).value || '').trim().slice(0, 12);
      var e0 = document.getElementById('gateErr');
      if (!v || v === '我') { if (e0) e0.textContent = '名字不能为空，也不能只写“我”'; return; }
      var sidv = ((document.getElementById('gateSid') || {}).value || '').trim();
      var pinv = ((document.getElementById('gatePin') || {}).value || '').trim();
      if (!sidv && !pinv) { localStart(); return; }
      if (!validSid(sidv)) { if (e0) e0.textContent = '学号用数字或字母，2-20 位（例如 20260101）'; return; }
      if (!validPin(pinv)) { if (e0) e0.textContent = '口令必须是 4 位数字，例如 2580'; return; }
      rankData.profile.name = v; rankData.profile.classCode = normClass((document.getElementById('gateClass') || {}).value || ''); rankSave();
      setChar(curCh);
      var btn = document.getElementById('gateBtn');
      if (btn) { btn.disabled = true; btn.textContent = '正在连接云端…'; }
      accountAuth(sidv, pinv, v, { createIfMissing: true }).then(function (res) {
        setChar(curCh);
        if (d.parentNode) d.parentNode.removeChild(d);
        var msg = res.mode === 'register' ? '✅ 注册成功！本机进度和错题本已存云端'
          : '✅ 登录成功，已恢复云端进度（错题 ' + (C.Store.get().wrong || []).length + ' 道）';
        C.toast(msg);
        cloudTried = false;
        render();
        maybeAutoSync();
      }).catch(function (err) {
        if (btn) { btn.disabled = false; btn.textContent = '开始闯关 →'; }
        var e = document.getElementById('gateErr'); if (e) e.textContent = cloudErrText(err);
      });
    }
    document.getElementById('gateBtn').addEventListener('click', submit);
    document.getElementById('gateSkip').addEventListener('click', localStart);
    document.getElementById('gateName').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') submit(); });
    setTimeout(function () { var i = document.getElementById('gateName'); if (i) i.focus(); }, 120);
  }

  /* ---------- 云存档弹窗：学号 + 4 位口令登录 / 注册 / 同步 / 退出 ---------- */
  function showAccountModal() {
    if (document.getElementById('acctMask')) return;
    var d = document.createElement('div');
    d.id = 'acctMask'; d.className = 'gate-mask';
    var ac = acct;
    var statusHtml = '';
    if (ac) {
      statusHtml = '<div class="acct-ok">☁️ 已登录：学号 <b>' + C.esc(ac.sid) + '</b> · ' + C.esc(myName() || ac.name || '') + '<br>' +
        '本机 ' + (C.Store.get().wrong || []).length + ' 道错题随存档同步' + (ac.lastSync ? ' · 上次同步 ' + fmtTime(ac.lastSync) : '') + '</div>' +
        '<div class="gate-btnrow"><button type="button" class="btn btn-primary" id="acctSyncBtn">☁️ 立即同步</button><button type="button" class="btn" id="acctLogoutBtn">退出登录</button></div>' +
        '<div class="gate-sub">切换 / 登录其他学号：</div>';
    }
    d.innerHTML = '<div class="gate-card"><div class="gate-em">☁️</div><h3>学号云存档 & 云端错题本</h3>' +
      '<p>用「学号 + 4 位口令」登录或注册：学习进度、装扮和错题本自动存云端，换手机或清缓存后登录即可恢复。不用手机号、完全免费。</p>' +
      statusHtml +
      '<input id="acctSid" class="fill-input" maxlength="20" placeholder="学号（数字或字母，2-20 位）" value="' + (ac ? C.esc(ac.sid) : '') + '">' +
      '<input id="acctPin" class="fill-input" maxlength="4" inputmode="numeric" placeholder="4 位数字口令">' +
      '<input id="acctName" class="fill-input" maxlength="12" placeholder="名字（排行榜显示）" value="' + C.esc(myName() || (ac && ac.name) || '') + '">' +
      '<input id="acctClass" class="fill-input" maxlength="16" placeholder="班级码（选填，例如 7A1，老师按班级统计）" value="' + C.esc(myClass()) + '">' +
      '<div class="gate-err" id="acctErr"></div>' +
      '<div class="gate-btnrow"><button type="button" class="btn btn-primary" id="acctLoginBtn">登录并同步</button><button type="button" class="btn btn-gold" id="acctRegBtn">注册新学号</button></div>' +
      '<button type="button" class="btn btn-sm btn-block gate-skip" id="acctCloseBtn">关闭</button>' +
      '<div class="acct-note">🔒 口令只用来区分学号，请自己记牢「学号 + 4 位口令」；忘了口令请找老师，在「班级空间 · 老师端」由管理员重置成新口令（进度和错题本不受影响）。</div></div>';
    document.body.appendChild(d);
    function close() { if (d.parentNode) d.parentNode.removeChild(d); }
    function err(msg) { var e = document.getElementById('acctErr'); if (e) e.textContent = msg; }
    document.getElementById('acctCloseBtn').addEventListener('click', close);
    d.addEventListener('click', function (ev) { if (ev.target === d) close(); });
    var syncBtn = document.getElementById('acctSyncBtn');
    if (syncBtn) syncBtn.addEventListener('click', function () {
      syncBtn.disabled = true; syncBtn.textContent = '同步中…';
      syncCloudNow(false).then(function (ok) {
        syncBtn.disabled = false; syncBtn.textContent = '☁️ 立即同步';
        if (ok) { close(); if (state.screen === 'growth' || state.screen === 'wrong') render(); }
      });
    });
    var logoutBtn = document.getElementById('acctLogoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', function () {
      acct = null;
      try { localStorage.removeItem(AKEY); } catch (e) {}
      close();
      C.toast('已退出云端账号（本机进度保留）');
      render();
    });
    function run(kind) {
      var sid = ((document.getElementById('acctSid') || {}).value || '').trim();
      var pin = ((document.getElementById('acctPin') || {}).value || '').trim();
      var nm = ((document.getElementById('acctName') || {}).value || '').trim().slice(0, 12);
      var clsv = normClass((document.getElementById('acctClass') || {}).value || '');
      if (!validSid(sid)) { err('学号用数字或字母，2-20 位（例如 20260101）'); return; }
      if (!validPin(pin)) { err('口令必须是 4 位数字，例如 2580'); return; }
      if ((kind === 'reg' || !myName()) && (!nm || nm === '我')) { err('请填名字（排行榜显示），不能只写“我”'); return; }
      rankData.profile.classCode = clsv; rankSave();
      var lb = document.getElementById('acctLoginBtn'), rb = document.getElementById('acctRegBtn');
      if (lb) lb.disabled = true; if (rb) rb.disabled = true;
      if (lb) lb.textContent = '连接中…';
      accountAuth(sid, pin, nm, { createIfMissing: kind === 'reg', createOnly: kind === 'reg' }).then(function (res) {
        close();
        if (res.mode === 'register') C.toast('✅ 注册成功！本机进度和错题本已存云端');
        else if (res.mode === 'same') C.toast('☁️ 已把本机进度同步到云端');
        else C.toast('✅ 登录成功，已恢复云端进度（错题 ' + (C.Store.get().wrong || []).length + ' 道）');
        cloudTried = false;
        render();
        maybeAutoSync();
      }).catch(function (e) {
        if (lb) { lb.disabled = false; lb.textContent = '登录并同步'; }
        if (rb) rb.disabled = false;
        err(cloudErrText(e));
      });
    }
    document.getElementById('acctLoginBtn').addEventListener('click', function () { run('login'); });
    document.getElementById('acctRegBtn').addEventListener('click', function () { run('reg'); });
  }

  /* ---------- 期末大魔王（Boss 战：答对 -100 HP，答错掉红心，3 心用完失败） ---------- */
  var boss = null;

  function bossPool() {
    var qs = [];
    termLessons().forEach(function (l) {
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
    var t = e.target.closest('[data-sub],[data-lesson],[data-ex],[data-term],[data-act]');
    if (!t) return;
    if (t.dataset.term) { state.term = t.dataset.term; state.screen = 'home'; C.sfx.click(); render(); return; }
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
    else if (act === 'ex-next') { examNext(); }
    else if (act === 'ex-retry') { startExam(examSt ? examSt.ex.subject : 'math'); }
    else if (act === 'ex-back') { examSt = null; state.screen = 'exam'; render(); }
    else if (act === 'saveName') {
      var nv = ((document.getElementById('rkName') || {}).value || '').trim().slice(0, 12);
      if (!nv || nv === '我') { C.toast('昵称不能为空，也不能只写“我”，请填真名或网名'); return; }
      var oldNm = myName();
      rankData.profile.name = nv;
      if (oldNm && oldNm !== nv) {
        cloudList = []; cloudLoaded = false; cloudTried = false;
      }
      rankSave();
      C.toast('昵称已保存：' + nv + (oldNm && oldNm !== nv ? '（旧名字已替换）' : ''));
      if (acct && acct.sid) { acct.name = nv; acctSave(); scheduleCloudSave(); }
      render();
      maybeAutoSync();
    }
    else if (act === 'pushCloud') { pushCloud(); }
    else if (act === 'refreshCloud') { cloudTried = true; C.toast('正在刷新榜单…'); refreshCloud(function () { render(); }); }
    else if (act === 'rankTab') { state.rankTab = t.dataset.v || 'total'; C.sfx.click(); render(); }
    else if (act === 'gate') { showNameGate(); }
    else if (act === 'account') { showAccountModal(); }
    else if (act === 'admResetPin') { showResetPinModal(t.dataset.sid || '', t.dataset.name || ''); }
    else if (act === 'acctSync') {
      if (!acct) { showAccountModal(); return; }
      C.toast('正在同步到云端…');
      syncCloudNow(false).then(function (ok) { if (ok && (state.screen === 'growth' || state.screen === 'wrong' || state.screen === 'account')) render(); });
    }
    else if (act === 'daily') { state.screen = 'daily'; C.sfx.click(); render(); }
    else if (act === 'dailyOpt') { dailyAnswer(+t.dataset.i); }
    else if (act === 'rush') { C.sfx.click(); startRush(); }
    else if (act === 'rushOpt') { rushAnswer(+t.dataset.i); }
    else if (act === 'rushNext') { rushNext(); }
    else if (act === 'shop') { state.screen = 'shop'; C.sfx.click(); render(); }
    else if (act === 'cmpEquip') { if (CP.equip(t.dataset.id)) { C.sfx.click(); C.toast('已换装'); render(); } }
    else if (act === 'cmpBuy') {
      var br = CP.buy(t.dataset.id);
      C.toast(br.msg);
      if (br.ok) { C.sfx.win(); try { C.confettiRain(40); } catch (e) {} render(); }
    }
    else if (act === 'cmpTitle') {
      var tv = t.dataset.v, tc = C.Store.getCos(), town = (tc.owned || []).indexOf('t:' + tv) >= 0;
      if (town) { var wasT = tc.title === tv; C.Store.setCos({ title: wasT ? '' : tv }); C.sfx.click(); C.toast(wasT ? '已取下称号' : ('已戴上称号：' + tv)); render(); }
      else if (C.Store.spendCoins(TITLE_COST)) {
        tc.owned.push('t:' + tv); C.Store.setCos({ owned: tc.owned, title: tv });
        C.sfx.win(); try { C.confettiRain(40); } catch (e) {} C.toast('已兑换称号：' + tv); render();
      } else C.toast('星币不够（需要 ' + TITLE_COST + ' 星币），做题去赚吧');
    }
    else if (act === 'pk') { state.screen = 'pk'; C.sfx.click(); render(); }
    else if (act === 'refreshPk') { cloudTried = true; C.toast('正在刷新分组…'); refreshCloud(function () { render(); }); }
    else if (act === 'review') { startReview(); }
    else if (act === 'reviewOpt') { reviewAnswer(+t.dataset.i); }
    else if (act === 'reviewReveal') { if (reviewState) { reviewState.revealed = true; renderReview(); } }
    else if (act === 'reviewSelf') { reviewJudge(t.dataset.v === '1', -1); }
    else if (act === 'reviewNext') { reviewNext(); }
    else if (act === 'mock') { startMock(null); }
    else if (act === 'mockOpt') { mockAnswer(+t.dataset.i); }
    else if (act === 'mockNext') { mockNext(); }
    else if (act === 'mockRetry') { startMock(mockLastRaw); }
    else if (act === 'mockNew') { startMock(null); }
    else if (act === 'train') { train = null; state.screen = 'train'; C.sfx.click(); render(); }
    else if (act === 'trainStart') { startTrain(t.dataset.s); }
    else if (act === 'trainOpt') { trainAnswer(+t.dataset.i); }
    else if (act === 'trainNext') { trainNext(); }
    else if (act === 'trainRetry') { if (train) startTrain(train.sub); }
    else if (act === 'video') { state.screen = 'video'; C.sfx.click(); render(); }
    else if (act === 'vidPlay') { videoPlay(); }
    else if (act === 'vidRecord') { videoRecord(); }
    else if (act === 'vidCover') { videoCover(); }
    else if (act === 'goal') { state.screen = 'goal'; C.sfx.click(); render(); }
    else if (act === 'setGoal') { goalNow().type = t.dataset.t || 'ans'; C.Store.save(); C.sfx.click(); render(); }
    else if (act === 'claimGoal') { claimGoal(); }
    else if (act === 'parent') { state.screen = 'parent'; C.sfx.click(); render(); }
    else if (act === 'class') {
      state.screen = 'class'; C.sfx.click(); render();
      if (!state.classLoaded && !state.classLoading) loadClassData(function () { if (state.screen === 'class') render(); });
    }
    else if (act === 'classRefresh') {
      state.classLoaded = false; state.classErr = '';
      render();
      loadClassData(function () { if (state.screen === 'class') render(); });
    }
    else if (act === 'classCsv') { downloadClassCsv(); }
    else if (act === 'weekCert') { showWeekCert(); }
    else if (act === 'classFilter') { state.classFilter = t.dataset.v || 'all'; C.sfx.click(); render(); }
    else if (act === 'saveClassTask') { saveClassTaskAction(t.dataset.code || ''); }
    else if (act === 'admDelStu') { admDeleteStudent(t.dataset.sid || '', t.dataset.name || ''); }
    else if (act === 'checkin') { C.sfx.click(); showCheckinPanel(); }
    else if (act === 'weekReport') { C.sfx.click(); showWeeklyReport(); }
    else if (act === 'team') {
      state.screen = 'team'; C.sfx.click(); teamState.loaded = false; render();
      if (C.Store.get().team && C.Store.get().team.code) loadTeam(function () { if (state.screen === 'team') render(); });
    }
    else if (act === 'teamCreate') { teamCreateAction(); }
    else if (act === 'teamJoin') { teamJoinAction(); }
    else if (act === 'teamLeave') {
      if (window.confirm('确定退出当前小队吗？退出后小队进度不再同步你。')) {
        var stt = C.Store.get(); stt.team = null; C.Store.save();
        teamState.loaded = false; teamState.members = []; C.toast('已退出小队'); render();
      }
    }
    else if (act === 'teamSync') {
      if (!C.Store.get().team) return;
      C.toast('正在同步小队进度…');
      teamPushMember(false).then(function (ok) {
        loadTeam(function () { if (state.screen === 'team') render(); });
        if (ok) C.toast('✅ 小队进度已同步');
      });
    }
    else if (act === 'teamRefresh') { teamState.loaded = false; C.toast('正在刷新小队…'); render(); loadTeam(function () { if (state.screen === 'team') render(); }); }
    else if (act === 'teamCopy') {
      var tm = C.Store.get().team; if (!tm) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tm.code).then(function () { C.toast('已复制小队码：' + tm.code); }, function () { C.toast('小队码：' + tm.code); });
        else C.toast('小队码：' + tm.code);
      } catch (e) { C.toast('小队码：' + tm.code); }
    }
    else if (act === 'wall') { state.screen = 'wall'; C.sfx.click(); render(); }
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

  app.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'vidLesson') {
      videoSt.lessonId = e.target.value;
      stopVideoPrev();
      drawVideoStatic();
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
  cloudHeartbeat();
  render();
  showNameGate();
  cloudBootstrap();
})();
