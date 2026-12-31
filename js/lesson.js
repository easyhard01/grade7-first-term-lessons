/* ===== 独立课件引擎：目标 → ABT 导入 → 前测 → 仿真讲解 → 错因练习 → 思考迁移 → 总结 ===== */
window.Lesson = (function () {
  'use strict';
  var C = window.Core;
  var app = document.getElementById('app');
  var cur = null;
  var st = null;
  var simDispose = null;
  var autoNextTimer = null;
  function clearAutoNext() {
    if (autoNextTimer) { clearInterval(autoNextTimer); autoNextTimer = null; }
  }
  var cb = {};

  var STEPS = [
    { k: 'goal', n: '目标' }, { k: 'pre', n: '前测' }, { k: 'page', n: '讲解' },
    { k: 'quiz', n: '练习' }, { k: 'think', n: '思考迁移' }, { k: 'summary', n: '总结' }
  ];

  function meta(id) {
    var M = window.SUBJECT_META || {};
    return M[id] || { name: '', icon: '📘', color: '#7c6cff' };
  }
  function disposeSim() {
    if (simDispose) { try { simDispose(); } catch (e) { /* ignore */ } simDispose = null; }
  }
  function stepper() {
    var idx = 0;
    for (var i = 0; i < STEPS.length; i++) if (STEPS[i].k === st.step) idx = i;
    return '<div class="ls-steps">' + STEPS.map(function (s, i) {
      return '<span class="ls-step ' + (i < idx ? 'done' : i === idx ? 'on' : '') + '">' + s.n + '</span>';
    }).join('<span class="ls-arrow">›</span>') + '</div>';
  }
  function topbar(right) {
    var m = meta(cur.subject);
    return '<div class="topbar"><button class="back" data-ls="exit">← 返回课程</button>' +
      '<h2><span class="dot"></span>' + cur.name + '</h2>' +
      '<span class="score">' + (right || (m.icon + ' ' + m.name)) + '</span></div>';
  }

  /* ---------- 启动 ---------- */
  function newState(ls) {
    return {
      step: 'goal', preIdx: 0, prePick: -1, preDone: false, pageIdx: 0, quizIdx: 0, quizOk: 0,
      pick: -1, answered: false, quizFinished: false, stars: 0,
      pre: (ls.pre || []).map(C.qview), quiz: (ls.quiz || []).map(C.qview), quizRes: [],
      skipped: 0, shielded: 0, shield: false, shieldedNow: false, sword: false, swordBonus: 0, usedSword: false,
      hintSet: null, combo: 0, maxCombo: 0, reward: []
    };
  }
  function start(lesson, callbacks) {
    disposeSim();
    document.body.classList.remove('ls-answered');
    cur = lesson;
    cb = callbacks || {};
    st = newState(lesson);
    render();
  }

  function lvName(lv) { return lv === 3 ? '压轴' : lv === 2 ? '提升' : '基础'; }

  /* 道具条（剑·盾·跳过·求助） */
  function itemBar() {
    var it = C.Store.get().items || {};
    function btn(k, em, name, active) {
      var n = it[k] || 0;
      return '<button class="item-btn' + (active ? ' on' : '') + (n <= 0 && !active ? ' off' : '') + '" data-ls="item" data-k="' + k + '"' + (n <= 0 && !active ? ' disabled' : '') + '>' +
        '<span class="iem">' + em + '</span><span class="inm">' + name + '</span><i>×' + n + '</i></button>';
    }
    return '<div class="item-bar">' + btn('sword', '⚔️', '剑·双倍', st.sword) + btn('shield', '🛡️', '盾·免扣', st.shield) +
      btn('skip', '⏭️', '跳过', false) + btn('hint', '💡', '求助', !!st.hintSet) + '</div>';
  }

  /* ---------- 1. 目标 + ABT ---------- */
  function renderGoal() {
    var m = meta(cur.subject);
    app.innerHTML =
      '<div class="ls-wrap" style="--sc:' + m.color + '">' + topbar() + stepper() +
        '<div class="ls-card">' +
          '<span class="lc-tag">' + (cur.tag || '互动课件') + '</span>' +
          '<h1 class="ls-title">' + cur.name + '</h1>' +
          '<div class="ls-goal"><div class="ls-goal-t">🎯 学完这课，你能</div><ol>' +
            cur.goal.map(function (g) { return '<li>' + g + '</li>'; }).join('') +
          '</ol></div>' +
          '<div class="abt">' +
            '<div class="abt-row and"><b>AND · 你已知</b><span>' + cur.abt.and + '</span></div>' +
            '<div class="abt-row but"><b>BUT · 疑问</b><span>' + cur.abt.but + '</span></div>' +
            '<div class="abt-row then"><b>THEREFORE · 所以学</b><span>' + cur.abt.then + '</span></div>' +
          '</div>' +
          '<div class="ls-nav"><button class="btn btn-primary" data-ls="to-pre">先做 ' + cur.pre.length + ' 道前测 →</button></div>' +
        '</div>' +
      '</div>';
  }

  /* ---------- 2. 前测 ---------- */
  function renderPre() {
    var m = meta(cur.subject), q = st.pre[st.preIdx];
    var L = 'ABCDEF';
    var opts = q.opts.map(function (o, i) {
      var cls = 'q-option';
      if (st.preDone) {
        cls += ' dis';
        if (i === q.a) cls += ' correct';
        if (i === st.prePick && i !== q.a) cls += ' wrong';
      }
      return '<button class="' + cls + '" data-ls="pre-opt" data-i="' + i + '"><span class="key">' + L.charAt(i) + '</span><span>' + o + '</span></button>';
    }).join('');
    var fb = '';
    if (st.preDone) {
      var ok = st.prePick === q.a;
      fb = '<div class="q-feedback show ' + (ok ? 'ok' : 'bad') + '">' +
        '<div class="fb-title">' + (ok ? '🎉 答对了，基础不错！' : '💡 没关系，这正是今天要解决的') + '</div>' +
        '<div class="fb-exp">' + C.esc(q.why[st.prePick]) + '</div>' +
        '<div class="next-row"><button class="btn btn-primary" data-ls="pre-next">' +
          (st.preIdx >= cur.pre.length - 1 ? '开始讲解 →' : '下一题 →') + '</button></div></div>';
    }
    app.innerHTML =
      '<div class="ls-wrap" style="--sc:' + m.color + '">' + topbar('前测 ' + (st.preIdx + 1) + ' / ' + cur.pre.length) + stepper() +
        '<div class="q-card">' +
          '<div class="q-text"><span class="qno">前测</span>' + q.q + '</div>' +
          '<div class="q-options">' + opts + '</div>' + fb +
        '</div>' +
      '</div>';
  }

  /* ---------- 3. 讲解（仿真页面） ---------- */
  /* 1 秒记忆开场海报：进入讲解页先“一秒定住”口诀（借鉴：盯住它 1 秒就记住） */
  function showHookSplash(hook) {
    var el = document.createElement('div');
    el.className = 'hook-splash';
    el.innerHTML = '<div class="hs-ring"></div>' +
      '<div class="hs-tag">⚡ 1 秒记忆</div>' +
      '<div class="hs-text">' + hook + '</div>' +
      '<div class="hs-sub">盯住它，1 秒记住 · 随后自动播放动画</div>';
    document.body.appendChild(el);
    el.addEventListener('click', function () { if (el.parentNode) el.parentNode.removeChild(el); });
    setTimeout(function () {
      if (!el.parentNode) return;
      el.classList.add('out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 400);
    }, 2400);
  }

  function renderPage() {
    var m = meta(cur.subject), p = cur.pages[st.pageIdx];
    var isLast = st.pageIdx >= cur.pages.length - 1;
    app.innerHTML =
      '<div class="ls-wrap" style="--sc:' + m.color + '">' + topbar('讲解 ' + (st.pageIdx + 1) + ' / ' + cur.pages.length) + stepper() +
        '<div class="ls-card">' +
          '<span class="lc-tag">' + (p.tag || '动手玩一玩') + '</span>' +
          '<h2 class="ls-h2">' + p.title + '</h2>' +
          '<p class="ls-text">' + p.text + '</p>' +
          '<div class="sim-box" id="simBox"></div>' +
          '<div class="sim-tip">▶ 自动演示中 · 你一动手（拖一拖 / 点一点）它就听你的' + (p.tip ? '　·　' + p.tip : '') + '</div>' +
          (p.hook ? '<div class="mem-chip"><span class="mem-ico">⚡</span><span class="mem-t">1 秒记住</span><span class="mem-tx">' + p.hook + '</span></div>' : '') +
          '<div class="auto-next" id="autoNext"><div class="an-bar"><i></i></div><span id="autoNextLabel">12s 后自动' + (isLast ? '开始练习' : '下一页') + '</span></div>' +
          '<div class="ls-nav">' +
            '<button class="btn" data-ls="page-prev"' + (st.pageIdx === 0 ? ' disabled' : '') + '>← 上一页</button>' +
            '<button class="btn btn-primary" data-ls="page-next">' + (isLast ? '开始练习 →' : '下一页 →') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    var box = document.getElementById('simBox');
    simDispose = window.Sims.mount(p.sim, box, p.simOpts || {});
    if (p.hook) showHookSplash(p.hook);
    /* 时间轴自动进入下一步：12 秒倒计时，用户一动手就转手动 */
    var secs = 12;
    var anLabel = document.getElementById('autoNextLabel');
    autoNextTimer = setInterval(function () {
      secs--;
      if (anLabel) anLabel.textContent = secs + 's 后自动' + (isLast ? '开始练习' : '下一页');
      if (secs <= 0) {
        clearAutoNext();
        var btn = app.querySelector('[data-ls="page-next"]');
        if (btn) btn.click();
      }
    }, 1000);
    if (box) box.addEventListener('pointerdown', function () {
      clearAutoNext();
      var an = document.getElementById('autoNext');
      if (an) {
        an.classList.add('manual');
        var lb = an.querySelector('span');
        if (lb) lb.textContent = '手动模式（点「' + (isLast ? '开始练习' : '下一页') + '」继续）';
      }
    }, { once: true });
  }

  /* ---------- 4. 练习（逐选项错因） ---------- */
  function renderQuiz() {
    var m = meta(cur.subject);
    if (st.quizFinished) return renderQuizDone();
    var q = st.quiz[st.quizIdx], L = 'ABCDEF';
    if (q.type === 'fill') return renderFill(q, m);
    var opts = q.opts.map(function (o, i) {
      var cls = 'q-option';
      if (st.hintSet && st.hintSet.indexOf(i) >= 0) cls += ' excl';
      if (st.answered) {
        cls += ' dis';
        if (i === q.a) cls += ' correct';
        if (i === st.pick && i !== q.a) cls += ' wrong';
      }
      return '<button class="' + cls + '" data-ls="quiz-opt" data-i="' + i + '"><span class="key">' + L.charAt(i) + '</span><span>' + o + '</span></button>';
    }).join('');
    var fb = '';
    if (st.answered) {
      var ok = st.pick === q.a;
      var sh = !ok && st.shieldedNow;
      fb = '<div class="q-feedback show ' + (ok || sh ? 'ok' : 'bad') + '">' +
        '<div class="fb-title">' + (ok ? (st.usedSword ? '⚔️ 暴击！本题双倍经验到手！' : '🎉 答对了！') : sh ? '🛡️ 护盾生效，这一题不扣分！' : '💡 错因诊断') + '</div>' +
        '<div class="fb-exp">' + C.esc(q.why[st.pick]) + '<br><span class="fb-ex">' + C.esc(q.explain || '') + '</span></div>' +
        '<div class="next-row"><button class="btn ' + (ok || sh ? 'btn-primary' : '') + '" data-ls="quiz-next">' +
          (st.quizIdx >= cur.quiz.length - 1 ? '看练习结果 →' : '下一题 →') + '</button></div></div>';
    }
    app.innerHTML =
      '<div class="ls-wrap" style="--sc:' + m.color + '">' + topbar('练习 ' + (st.quizIdx + 1) + ' / ' + cur.quiz.length) + stepper() +
        '<div class="q-card">' +
          '<div class="quiz-head"><span class="combo">' + (st.quizOk >= 2 ? '✅ 已答对 ' + st.quizOk : '') + (st.combo >= 2 ? ' 🔥 连击 ' + st.combo : '') + '</span><span class="score">' + (st.quizIdx + 1) + ' / ' + cur.quiz.length + '</span></div>' +
          itemBar() +
          '<div class="q-text"><span class="qno">练习</span><span class="q-lv lv' + (q.lv || 1) + '">' + lvName(q.lv) + '</span>' + q.q + '</div>' +
          '<div class="q-options">' + opts + '</div>' + fb +
        '</div>' +
      '</div>';
  }

  /* 填空答案规范化：去空格、全角转半角、统一负号与括号、忽略大小写和“度/℃/°” */
  function normFill(s) {
    return String(s == null ? '' : s)
      .replace(/[\s　]+/g, '')
      .replace(/[０-９Ａ-Ｚａ-ｚ]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 65248); })
      .replace(/[－—–]/g, '-')
      .replace(/[（]/g, '(').replace(/[）]/g, ')')
      .replace(/，/g, ',')
      .toLowerCase()
      .replace(/度$|℃$|°$/g, '');
  }

  /* 填空题（天津期末填空专项）：自动判分 + 解析 + 计入星级 */
  function renderFill(q, m) {
    var fb = '';
    if (st.answered) {
      var ok = st.pick === 1;
      var sh = !ok && st.shieldedNow;
      fb = '<div class="q-feedback show ' + (ok || sh ? 'ok' : 'bad') + '">' +
        '<div class="fb-title">' + (ok ? '🎉 答对了！' : sh ? '🛡️ 护盾生效，这一题不扣分！' : '💡 正确答案与解析') + '</div>' +
        '<div class="fb-exp">你的答案：<b>' + C.esc(st.fillText || '（空）') + '</b><br>正确答案：<b>' + C.esc(q.accept[0]) + '</b>' +
        '<br><span class="fb-ex">' + C.esc(q.explain || '') + '</span></div>' +
        '<div class="next-row"><button class="btn ' + (ok || sh ? 'btn-primary' : '') + '" data-ls="quiz-next">' +
          (st.quizIdx >= cur.quiz.length - 1 ? '看练习结果 →' : '下一题 →') + '</button></div></div>';
    }
    app.innerHTML =
      '<div class="ls-wrap" style="--sc:' + m.color + '">' + topbar('填空 ' + (st.quizIdx + 1) + ' / ' + cur.quiz.length) + stepper() +
        '<div class="q-card">' +
          '<div class="quiz-head"><span class="combo">' + (st.quizOk >= 2 ? '✅ 已答对 ' + st.quizOk : '') + (st.combo >= 2 ? ' 🔥 连击 ' + st.combo : '') + '</span><span class="score">' + (st.quizIdx + 1) + ' / ' + cur.quiz.length + '</span></div>' +
          itemBar() +
          '<div class="q-text"><span class="qno">填空</span><span class="q-lv lv' + (q.lv || 1) + '">' + lvName(q.lv) + '</span>' + q.q + '</div>' +
          '<div class="fill-row"><input class="fill-input" id="fillInput" autocomplete="off" placeholder="填答案（分数写成 3/4，负数写 -3）"' +
            (st.answered ? ' disabled value="' + C.esc(st.fillText || '').replace(/"/g, '&quot;') + '"' : '') + '>' +
          '<button class="btn btn-primary" data-ls="fill-check"' + (st.answered ? ' disabled' : '') + '>提交</button></div>' + fb +
        '</div>' +
      '</div>';
    if (!st.answered) {
      var inp = document.getElementById('fillInput');
      if (inp) inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          var b = app.querySelector('[data-ls="fill-check"]');
          if (b) b.click();
        }
      });
    }
  }

  function renderQuizDone() {
    var m = meta(cur.subject), total = cur.quiz.length - st.skipped - st.shielded, ok = st.quizOk;
    if (total < 0) total = 0;
    var comboHtml = st.maxCombo >= 2 ? '<div class="rs">最高连击<b>🔥 ' + st.maxCombo + '</b></div>' : '';
    var rewardHtml = (st.reward && st.reward.length) ? '<div class="reward-line">🎁 奖励道具：' + st.reward.join('　') + '</div>' : '';
    var starsHtml = '';
    for (var i = 0; i < 3; i++) {
      starsHtml += '<span class="star ' + (i < st.stars ? 'lit' : '') + '" style="animation-delay:' + (0.25 + i * 0.3) + 's">★</span>';
    }
    var lvStat = '';
    if (st.quizRes && st.quizRes.length) {
      var tot = [0, 0, 0], okc = [0, 0, 0];
      st.quizRes.forEach(function (r) { var k = Math.max(0, Math.min(2, (r.lv || 1) - 1)); tot[k]++; if (r.ok) okc[k]++; });
      lvStat = '<div class="lv-stat">' + [0, 1, 2].map(function (k) {
        return '<span class="lvstat lv' + (k + 1) + '">' + lvName(k + 1) + ' <b>' + okc[k] + '/' + tot[k] + '</b></span>';
      }).join('') + '</div>';
    }
    var subjHtml = '';
    if (cur.subjective && cur.subjective.length) {
      subjHtml = '<div class="subj-block"><h3>📝 主观题自测（压轴大题 · 对照评分要点拿满分）</h3>' +
        cur.subjective.map(function (s, i) {
          return '<div class="subj-item">' +
            '<div class="subj-q"><b>大题 ' + (i + 1) + '</b>' + (s.score ? '<span class="subj-score">' + s.score + ' 分</span>' : '') + '</div>' +
            '<div class="subj-text">' + s.q + '</div>' +
            '<textarea class="subj-input" placeholder="先自己写一遍解答，再点下方按钮对照评分要点"></textarea>' +
            '<button class="btn btn-sm" data-ls="subj-toggle" data-i="' + i + '">查看评分要点与参考答案</button>' +
            '<div class="subj-ans" id="subjAns' + i + '" hidden>' +
              (s.points && s.points.length ? '<div class="subj-points"><b>评分要点：</b><ul>' + s.points.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div>' : '') +
              '<div class="subj-answer"><b>参考答案：</b>' + s.answer + '</div>' +
            '</div>' +
          '</div>';
        }).join('') + '</div>';
    }
    app.innerHTML =
      '<div class="ls-wrap" style="--sc:' + m.color + '">' + topbar() + stepper() +
        '<div class="result-card">' +
          '<h2>' + (st.stars === 3 ? '🏆 完美通关！' : st.stars >= 1 ? '🎉 练习完成！' : '💪 再练一次会更好') + '</h2>' +
          '<div class="sub">' + cur.name + ' · 练习</div>' +
          '<div class="stars">' + starsHtml + '</div>' +
          '<div class="result-stats">' +
            '<div class="rs">答对<b>' + ok + ' / ' + total + '</b></div>' +
            '<div class="rs">获得星星<b>' + st.stars + ' ⭐</b></div>' +
            comboHtml +
          '</div>' + lvStat + rewardHtml +
          '<div class="result-actions"><button class="btn btn-primary" data-ls="to-think">继续：思考与迁移 →</button></div>' +
        '</div>' +
        subjHtml +
      '</div>';
  }

  /* ---------- 5. 思考 & 迁移 ---------- */
  function thinkBlock(label, item, key, kind) {
    if (!item) return '';
    return '<div class="ls-think">' +
      '<div class="ls-think-t">' + label + '</div>' +
      '<div class="ls-think-q">' + item.q + '</div>' +
      '<div class="ls-think-btns">' +
        '<button class="btn btn-sm" data-ls="tk" data-k="' + kind + '" data-w="hint">看提示</button>' +
        '<button class="btn btn-sm" data-ls="tk" data-k="' + kind + '" data-w="ref">看参考答案</button>' +
      '</div>' +
      '<div class="ls-reveal" id="' + kind + '-hint"><b>💡 提示：</b>' + item.hint + '</div>' +
      '<div class="ls-reveal" id="' + kind + '-ref"><b>✅ 参考答案：</b>' + item.ref + '</div>' +
    '</div>';
  }
  function renderThink() {
    var m = meta(cur.subject);
    app.innerHTML =
      '<div class="ls-wrap" style="--sc:' + m.color + '">' + topbar() + stepper() +
        '<div class="ls-card">' +
          '<span class="lc-tag">先自己想一想，再点开答案</span>' +
          thinkBlock('🤔 思考题', cur.think, 't', 'think') +
          thinkBlock('🚀 迁移挑战', cur.transfer, 't', 'transfer') +
          '<div class="ls-nav"><button class="btn btn-primary" data-ls="to-summary">完成本课 →</button></div>' +
        '</div>' +
      '</div>';
  }

  /* ---------- 6. 总结 ---------- */
  function renderSummary() {
    var m = meta(cur.subject);
    app.innerHTML =
      '<div class="ls-wrap" style="--sc:' + m.color + '">' + topbar() + stepper() +
        '<div class="ls-card ls-final">' +
          '<div class="ls-final-ico">🎓</div>' +
          '<h2 class="ls-h2">' + cur.name + ' · 学完了</h2>' +
          '<div class="ls-summary">' +
            (cur.summary || []).map(function (s, i) { return '<div class="ls-sum-item"><b>' + (i + 1) + '</b><span>' + s + '</span></div>'; }).join('') +
          '</div>' +
          '<div class="hook">' + cur.hook + '</div>' +
          '<div class="ls-nav" style="margin-bottom:8px"><button class="btn btn-gold" data-ls="oral">🗣️ 讲给家长听（3 句话）</button></div>' +
          '<div class="ls-nav">' +
            '<button class="btn" data-ls="exit">← 返回课程列表</button>' +
            '<button class="btn" data-ls="restart">再学一遍</button>' +
            (cb.hasNext && cb.hasNext() ? '<button class="btn btn-primary" data-ls="next">下一课 →</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* 答完题：底部吸住「下一题」，并把错因滚进屏幕，手机上不用滑屏 */
  function syncQuizBar() {
    var on = st.step === 'quiz' && st.answered && !st.quizFinished;
    document.body.classList.toggle('ls-answered', !!on);
    if (!on) return;
    var fb = app.querySelector('.q-feedback.show');
    if (!fb) return;
    var r = fb.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight - 70) {
      window.scrollTo(0, Math.max(0, window.pageYOffset + r.top - 10));
    }
  }

  /* ---------- 渲染入口 ---------- */
  function render(noScroll) {
    disposeSim();
    clearAutoNext();
    document.body.classList.remove('ls-answered');
    if (!cur) return;
    if (st.step === 'goal') renderGoal();
    else if (st.step === 'pre') renderPre();
    else if (st.step === 'page') renderPage();
    else if (st.step === 'quiz') renderQuiz();
    else if (st.step === 'think') renderThink();
    else renderSummary();
    if (!noScroll) window.scrollTo(0, 0);
    syncQuizBar();
  }

  /* ---------- 事件 ---------- */
  function handleItem(k) {
    if (!st || st.answered) return;
    if (k === 'sword') {
      if (st.sword) return;
      if (!C.Store.useItem('sword')) { C.toast('没有剑了，完成关卡可得'); return; }
      st.sword = true; C.sfx.click(); render(true); return;
    }
    if (k === 'shield') {
      if (st.shield) return;
      if (!C.Store.useItem('shield')) { C.toast('没有盾了'); return; }
      st.shield = true; C.sfx.click(); render(true); return;
    }
    if (k === 'skip') {
      if (!C.Store.useItem('skip')) { C.toast('没有跳过卡了'); return; }
      st.skipped++; st.answered = false; st.pick = -1; st.shieldedNow = false; st.usedSword = false; st.hintSet = null; st.combo = 0;
      st.quizIdx++;
      if (st.quizIdx >= cur.quiz.length) finishQuiz();
      C.sfx.click(); render(); return;
    }
    if (k === 'hint') {
      if (st.hintSet) return;
      var q = st.quiz[st.quizIdx];
      if (q.type === 'fill') { C.toast('填空题用不了求助'); return; }
      if (!C.Store.useItem('hint')) { C.toast('没有求助券了'); return; }
      var wrongIdx = [];
      for (var x = 0; x < q.opts.length; x++) if (x !== q.a) wrongIdx.push(x);
      st.hintSet = C.shuffle(wrongIdx).slice(0, 2);
      C.sfx.click(); render(true); return;
    }
  }

  function finishQuiz() {
    var total = cur.quiz.length - st.skipped - st.shielded;
    if (total < 0) total = 0;
    var ra = total ? st.quizOk / total : 0;
    var stars = ra >= 1 ? 3 : ra >= 0.8 ? 2 : ra >= 0.6 ? 1 : 0;
    st.stars = stars;
    st.quizFinished = true;
    var prev = C.Store.get().stars[cur.id] || 0;
    C.Store.setStars(cur.id, stars);
    if (prev === 0 && stars >= 1) C.Store.addCoins(5);
    var xp = st.quizOk * 10 + stars * 10 + st.swordBonus * 10;
    C.Store.addScore(xp);
    st.reward = [];
    if (stars > prev) {
      if (stars === 3) { C.Store.addItem('sword', 1); C.Store.addItem('shield', 1); st.reward = ['⚔️ 剑 ×1', '🛡️ 盾 ×1']; }
      else if (stars === 2) { C.Store.addItem('hint', 1); st.reward = ['💡 求助 ×1']; }
      else if (stars === 1) { C.Store.addItem('skip', 1); st.reward = ['⏭️ 跳过 ×1']; }
    }
    C.Store.stat('lessons', 1);
    C.Store.taskAdd('lessons', 1);
    if (stars === 3) C.Store.taskAdd('perfect', 1);
    C.Store.setMax('maxCombo', st.maxCombo);
    if (stars >= 1) C.Store.badge('first');
    if (st.maxCombo >= 10) C.Store.badge('combo10');
    if (C.Store.totalStars() >= 30) C.Store.badge('star30');
    if ((C.Store.get().stats.answered || 0) >= 300) C.Store.badge('q300');
    if (C.lvInfo(C.Store.get().score).lv >= 10) C.Store.badge('lv10');
    var termId = cur.term || 'g7a';
    var subLs = (window.LESSONS || []).filter(function (l) { return l.subject === cur.subject && (l.term || 'g7a') === termId; });
    if (subLs.length && subLs.every(function (l) { return (C.Store.get().stars[l.id] || 0) >= 3; })) C.Store.badge('full');
    if (stars >= 2) { C.sfx.win(); setTimeout(function () { C.confettiRain(stars === 3 ? 120 : 70); }, 250); }
    else C.sfx.star();
  }

  /* 3 句话讲给家长听：用自己的话复述，检验是否真懂 */
  function showOral() {
    if (!cur) return;
    var lines = [
      '我今天学的是《' + cur.name + '》，它在' + (meta(cur.subject).name || '') + '里很重要。',
      '记住了一个要点：' + (((cur.summary || [])[0]) || ((cur.goal || [])[0]) || ''),
      '一句话口诀：' + (cur.hook || '')
    ];
    var el = document.createElement('div');
    el.className = 'oral-mask';
    el.innerHTML = '<div class="oral-card">' +
      '<h3>🗣️ 讲给家长听（3 句话）</h3>' +
      '<p class="oral-tip">把下面 3 句用自己的话讲给爸爸妈妈听，讲完点按钮领 2 星币</p>' +
      lines.map(function (s, i) { return '<div class="oral-line"><b>' + (i + 1) + '</b><span>' + C.esc(s) + '</span></div>'; }).join('') +
      '<div class="oral-btns"><button class="btn btn-sm btn-primary" id="oralDone">✅ 我讲完了（+2 星币）</button><button class="btn btn-sm" id="oralClose">先不讲</button></div>' +
    '</div>';
    document.body.appendChild(el);
    function close() { if (el.parentNode) el.parentNode.removeChild(el); }
    el.addEventListener('click', function (e) { if (e.target === el) close(); });
    document.getElementById('oralClose').addEventListener('click', close);
    document.getElementById('oralDone').addEventListener('click', function () {
      var s = C.Store.get();
      if (!s.oral) s.oral = {};
      if (s.oral[cur.id] !== C.today()) {
        s.oral[cur.id] = C.today();
        C.Store.addCoins(2); C.Store.save();
        C.toast('🎉 讲完啦！+2 星币');
      } else C.toast('今天这节课已经讲过啦，换一节课再讲～');
      try { C.confettiRain(36); } catch (e) {}
      close();
    });
  }

  function handleClick(e) {
    var t = e.target.closest('[data-ls]');
    if (!t || !cur) return;
    clearAutoNext();
    var act = t.dataset.ls;
    if (act === 'oral') { showOral(); return; }
    if (act === 'subj-toggle') {
      var sEl = document.getElementById('subjAns' + t.dataset.i);
      if (sEl) sEl.hidden = !sEl.hidden;
      return;
    }
    var m = meta(cur.subject);
    if (act === 'exit') { disposeSim(); document.body.classList.remove('ls-answered'); if (cb.exit) cb.exit(); return; }
    if (act === 'to-pre') { st.step = 'pre'; st.preIdx = 0; st.prePick = -1; st.preDone = false; C.sfx.click(); render(); return; }
    if (act === 'pre-opt') {
      if (st.preDone) return;
      st.prePick = +t.dataset.i; st.preDone = true;
      if (st.prePick === st.pre[st.preIdx].a) C.sfx.correct(); else C.sfx.wrong();
      render(true); return;
    }
    if (act === 'pre-next') {
      st.preDone = false; st.prePick = -1; st.preIdx++;
      if (st.preIdx >= cur.pre.length) { st.step = 'page'; st.pageIdx = 0; }
      C.sfx.click(); render(); return;
    }
    if (act === 'page-prev') { if (st.pageIdx > 0) { st.pageIdx--; C.sfx.click(); render(); } return; }
    if (act === 'page-next') {
      st.pageIdx++; C.sfx.click();
      if (st.pageIdx >= cur.pages.length) { st.step = 'quiz'; st.quizIdx = 0; st.quizOk = 0; st.answered = false; st.quizFinished = false; st.quizRes = []; }
      render(); return;
    }
    if (act === 'item') { handleItem(t.dataset.k); return; }
    if (act === 'fill-check') {
      if (st.answered) return;
      var fq = st.quiz[st.quizIdx];
      var inp = document.getElementById('fillInput');
      var raw = inp ? inp.value : '';
      var val = normFill(raw);
      var fok = val !== '' && (fq.accept || []).some(function (a) { return normFill(a) === val; });
      st.answered = true; st.fillText = raw; st.pick = fok ? 1 : 0;
      C.Store.stat('answered');
      if (fok) {
        st.quizOk++; st.combo++; if (st.combo > st.maxCombo) st.maxCombo = st.combo;
        C.Store.stat('correct'); C.Store.taskAdd('ans');
        C.sfx.correct(); C.burst(window.innerWidth / 2, window.innerHeight / 2, 24, 1);
      } else if (st.shield) {
        st.shield = false; st.shielded++; st.shieldedNow = true; st.combo = 0; C.sfx.star();
      } else {
        st.combo = 0; C.sfx.wrong();
        C.Store.addWrong({
          sid: cur.subject, qid: cur.id + ':' + st.quizIdx, subject: m.name, stage: cur.name,
          q: fq.q, your: raw || '（空）', right: fq.accept[0], explain: fq.explain || ''
        });
      }
      st.quizRes.push({ lv: fq.lv || 1, ok: fok || st.shieldedNow });
      render(true); return;
    }
    if (act === 'quiz-opt') {
      if (st.answered) return;
      var q = st.quiz[st.quizIdx], i = +t.dataset.i;
      if (st.hintSet && st.hintSet.indexOf(i) >= 0) return;
      st.pick = i; st.answered = true;
      var right = i === q.a;
      C.Store.stat('answered');
      if (right) {
        st.quizOk++; st.combo++; if (st.combo > st.maxCombo) st.maxCombo = st.combo;
        C.Store.stat('correct'); C.Store.taskAdd('ans');
        if (st.sword) { st.swordBonus++; st.sword = false; st.usedSword = true; }
        C.sfx.correct(); C.burst(window.innerWidth / 2, window.innerHeight / 2, 24, 1);
      } else {
        st.combo = 0;
        if (st.shield) {
          st.shield = false; st.shielded++; st.shieldedNow = true; C.sfx.star();
        } else {
          C.sfx.wrong();
          C.Store.addWrong({
            sid: cur.subject, qid: cur.id + ':' + st.quizIdx, subject: m.name, stage: cur.name,
            q: q.q, your: q.opts[i], right: q.opts[q.a], explain: (q.explain || q.why[q.a] || '')
          });
        }
      }
      st.quizRes.push({ lv: q.lv || 1, ok: right || st.shieldedNow });
      render(true); return;
    }
    if (act === 'quiz-next') {
      st.answered = false; st.pick = -1; st.shieldedNow = false; st.usedSword = false; st.hintSet = null; st.quizIdx++;
      if (st.quizIdx >= cur.quiz.length) finishQuiz();
      C.sfx.click(); render(); return;
    }
    if (act === 'to-think') { st.step = 'think'; C.sfx.click(); render(); return; }
    if (act === 'tk') {
      var el = document.getElementById(t.dataset.k + '-' + t.dataset.w);
      if (el) el.classList.toggle('show');
      return;
    }
    if (act === 'to-summary') { st.step = 'summary'; C.sfx.win(); render(); return; }
    if (act === 'restart') {
      st = newState(cur);
      render(); return;
    }
    if (act === 'next') { disposeSim(); if (cb.next) cb.next(); return; }
  }

  return { start: start, handleClick: handleClick };
})();
