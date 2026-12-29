/* ===== 历史 6 个专属互动仿真 ===== */
(function () {
  'use strict';
  var T = window.Sims, txt = T.txt, line = T.line, dot = T.dot, rr = T.rr;

  /* h1 远古人类排排队：先点人名，再点时间槽 */
  T.register('h1', function (box) {
    var people = ['元谋人', '北京人', '山顶洞人'];
    var times = ['距今约 170 万年', '距今约 70—20 万年', '距今约 3 万年'];
    var placed = [false, false, false];
    var sel = -1;
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">把远古人类放到正确的时间上：先点人名，再点时间槽</div>' +
      '<div class="sim-cols"><div class="sim-col" data-slots>' + times.map(function (t, i) {
        return '<button class="sim-tile sm" data-slot="' + i + '">' + t + ' · ？</button>';
      }).join('') + '</div>' +
      '<div class="sim-col" data-people>' + people.map(function (p, i) {
        return '<button class="sim-tile sm" data-p="' + i + '">' + p + '</button>';
      }).join('') + '</div></div>' +
      '<div class="sim-note" data-n>选一个人名，再点对应的时间</div>' +
      '</div>';
    var slotsEl = box.querySelector('[data-slots]'), pplEl = box.querySelector('[data-people]'), nEl = box.querySelector('[data-n]');
    pplEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]');
      if (!b || b.classList.contains('done')) return;
      pplEl.querySelectorAll('[data-p]').forEach(function (x) { x.classList.remove('sel'); });
      b.classList.add('sel'); sel = +b.dataset.p;
      nEl.className = 'sim-note'; nEl.textContent = '已选「' + people[sel] + '」，现在点它对应的时间';
    });
    slotsEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-slot]');
      if (!b || b.classList.contains('done') || sel < 0) return;
      var i = +b.dataset.slot;
      if (i === sel) {
        b.textContent = people[sel] + ' · ' + times[i];
        b.classList.add('done', 'ok');
        pplEl.querySelector('[data-p="' + sel + '"]').classList.remove('sel');
        pplEl.querySelector('[data-p="' + sel + '"]').classList.add('done');
        placed[i] = true; sel = -1;
        nEl.className = 'sim-note ok';
        nEl.textContent = '✅ ' + people[i] + ' — ' + times[i];
        if (placed.every(Boolean)) nEl.textContent = '🎉 全部排对了！元谋人 → 北京人 → 山顶洞人，从早到晚';
      } else {
        nEl.className = 'sim-note bad';
        nEl.textContent = '时间不对，再想想：谁最早？谁最晚？';
      }
    });
    var hi = 0;
    T.autoLoop(function () {
      if (hi >= 3) return;
      if (!placed[hi]) {
        var pb = pplEl.querySelector('[data-p="' + hi + '"]');
        if (pb) pb.click();
        var sb = slotsEl.querySelector('[data-slot="' + hi + '"]');
        if (sb) sb.click();
      }
      if (placed[hi]) hi++;
    }, 1400);
  });

  /* h2 分封制金字塔：点层看说明 */
  T.register('h2', function (box) {
    var layers = [
      { n: '天子（周王）', d: '最高统治者，把土地和人民分给亲属、功臣', c: '#ffd76e' },
      { n: '诸侯', d: '周王的亲属和功臣，被封为诸侯国，要服从周王调遣', c: '#f59e0b' },
      { n: '卿大夫', d: '诸侯分封的下级，有自己的封地', c: '#c084fc' },
      { n: '士', d: '最低一级贵族，为卿大夫服务', c: '#7c6cff' }
    ];
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">点金字塔的每一层，看它是什么等级</div>' +
      '<div class="sim-flip" style="flex-direction:column;align-items:center;gap:6px">' +
      layers.map(function (l, i) {
        var width = 70 + i * 14;
        return '<button class="card" style="width:' + width + '%;border-color:' + l.c + '"><b style="color:' + l.c + '">' + l.n + '</b></button>';
      }).join('') + '</div>' +
      '<div class="sim-note" data-n>从最上面开始点</div>' +
      '</div>';
    var nEl = box.querySelector('[data-n]');
    box.querySelector('.sim-flip').addEventListener('click', function (e) {
      var c = e.target.closest('.card');
      if (!c) return;
      var list = box.querySelectorAll('.card');
      var i = Array.prototype.indexOf.call(list, c);
      nEl.className = 'sim-note ok';
      nEl.textContent = layers[i].n + '：' + layers[i].d;
    });
    var hi2 = 0;
    T.autoLoop(function () {
      var cards = box.querySelectorAll('.sim-flip .card');
      if (hi2 < cards.length) cards[hi2++].click();
    }, 1400);
  });

  /* h3 秦灭六国：点击开始统一动画 */
  T.register('h3', function (box) {
    var states = ['齐', '楚', '燕', '赵', '魏', '韩'];
    var merging = false, t0 = 0, done = false;
    var st = T.stage(box, function (ctx, w, h, t) {
      var cx = w / 2, cy = h * 0.52, R = Math.min(w * 0.28, h * 0.28);
      var prog = merging ? Math.min((t - t0) / 2.4, 1) : 0;
      states.forEach(function (s, i) {
        var ang = -Math.PI / 2 + i * Math.PI / 3;
        var r = R * (1 - prog * 0.9);
        var x = cx + Math.cos(ang) * r * 1.3, y = cy + Math.sin(ang) * r * 0.9;
        var alpha = 1 - prog;
        if (alpha <= 0.02) return;
        ctx.save(); ctx.globalAlpha = alpha;
        dot(ctx, x, y, 20, i < Math.floor(prog * 6 + 0.3) ? 'rgba(160,150,200,.4)' : 'rgba(124,108,255,.88)', 6);
        txt(ctx, s, x, y, { size: 16, align: 'center', color: '#fff', weight: '900' });
        ctx.restore();
      });
      dot(ctx, cx, cy, 24 + prog * 16, '#ffd76e', 26);
      txt(ctx, '秦', cx, cy, { size: 24, align: 'center', color: '#2b1c00', weight: '900' });
      if (done) {
        txt(ctx, '公元前 221 年 · 秦灭六国，统一全国', cx, h * 0.12, { size: Math.min(w / 20, 16), color: '#ffd76e', align: 'center' });
        txt(ctx, '第一个统一的多民族封建国家 · 嬴政称“始皇帝”', cx, h * 0.92, { size: Math.min(w / 30, 12), color: '#e8e6fb', align: 'center' });
      } else {
        txt(ctx, '战国七雄：齐、楚、秦、燕、赵、魏、韩', cx, h * 0.12, { size: Math.min(w / 24, 14), color: '#c7c3f0', align: 'center' });
        txt(ctx, '点下面按钮，看秦怎么统一', cx, h * 0.92, { size: Math.min(w / 30, 12), color: '#c7c3f0', align: 'center' });
      }
    });
    var ctl = T.controls(box, '<button class="sim-btn on" data-go>▶ 开始统一</button><button class="sim-btn" data-re>重置</button><div class="sim-readout"></div>');
    var out = ctl.querySelector('.sim-readout');
    ctl.addEventListener('click', function (e) {
      if (e.target.closest('[data-go]')) {
        merging = true; done = false; t0 = performance.now() / 1000 + 0.2;
        out.innerHTML = '六国一个个被秦吞并…… <b>公元前 221 年</b> 统一！';
        setTimeout(function () { done = true; }, 2800);
      }
      if (e.target.closest('[data-re]')) { merging = false; done = false; out.innerHTML = '准备好了，点“开始统一”'; }
    });
    var hstate = 0;
    T.autoLoop(function () {
      if (hstate === 0) { var b = ctl.querySelector('[data-go]'); if (b) b.click(); hstate = 1; }
      else { var r = ctl.querySelector('[data-re]'); if (r) r.click(); hstate = 0; }
    }, 4200);
    return function () { st.dispose(); };
  });

  /* h4 三国鼎立：点年份看国家信息 */
  T.register('h4', function (box) {
    var info = [
      { y: '220 年', c: '魏', p: '曹丕', cap: '洛阳', color: '#7c6cff' },
      { y: '221 年', c: '蜀', p: '刘备', cap: '成都', color: '#3ddc97' },
      { y: '229 年', c: '吴', p: '孙权', cap: '建业', color: '#ff9f43' }
    ];
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">点年份，看三国是怎么一个个建立起来的</div>' +
      '<div class="sim-tiles" data-b>' + info.map(function (it, i) {
        return '<button class="sim-tile sm" data-i="' + i + '">' + it.y + ' 称帝</button>';
      }).join('') + '</div>' +
      '<div class="sim-note" data-n>220 → 221 → 229 年，三国依次建立</div>' +
      '<div class="sim-tiles" data-d></div>' +
      '</div>';
    var bEl = box.querySelector('[data-b]'), nEl = box.querySelector('[data-n]'), dEl = box.querySelector('[data-d]');
    var shown = [false, false, false];
    bEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]');
      if (!b) return;
      var i = +b.dataset.i, it = info[i];
      b.classList.add('ok');
      nEl.className = 'sim-note ok';
      nEl.textContent = it.y + '　' + it.p + ' 称帝，国号 ' + it.c + '，定都' + it.cap;
      shown[i] = true;
      if (shown.every(Boolean)) nEl.textContent = '🎉 三国鼎立！魏（洛阳）· 蜀（成都）· 吴（建业）';
    });
    var hi4 = 0;
    T.autoLoop(function () {
      var bs = bEl.querySelectorAll('[data-i]');
      if (hi4 < bs.length) bs[hi4++].click();
    }, 1300);
  });

  /* h5 科技文化连线配对 */
  T.register('h5', function (box) {
    var pairs = [
      ['蔡伦', '改进造纸术'],
      ['张仲景', '《伤寒杂病论》'],
      ['祖冲之', '圆周率精算到小数点后第七位'],
      ['贾思勰', '《齐民要术》'],
      ['王羲之', '《兰亭集序》']
    ];
    var right = [2, 4, 0, 3, 1], sel = -1, doneCount = 0;
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">先点左边的人物，再点右边对应的成就</div>' +
      '<div class="sim-cols"><div class="sim-col" data-l>' + pairs.map(function (p, i) {
        return '<button class="sim-tile sm" data-l="' + i + '">' + p[0] + '</button>';
      }).join('') + '</div>' +
      '<div class="sim-col" data-r>' + right.map(function (ri, k) {
        return '<button class="sim-tile sm" data-r="' + k + '">' + pairs[ri][1] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="sim-note" data-n>配对 0 / 5</div>' +
      '</div>';
    var lEl = box.querySelector('[data-l]'), rEl = box.querySelector('[data-r]'), nEl = box.querySelector('[data-n]');
    lEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-l]');
      if (!b || b.classList.contains('done')) return;
      lEl.querySelectorAll('[data-l]').forEach(function (x) { x.classList.remove('sel'); });
      b.classList.add('sel'); sel = +b.dataset.l;
    });
    rEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r]');
      if (!b || b.classList.contains('done') || sel < 0) return;
      var k = +b.dataset.r;
      if (right[k] === sel) {
        var lb = lEl.querySelector('[data-l="' + sel + '"]');
        lb.classList.remove('sel'); lb.classList.add('done', 'ok');
        b.classList.add('done', 'ok');
        doneCount++; sel = -1;
        nEl.className = 'sim-note ok';
        nEl.textContent = '✅ ' + pairs[right[k]][0] + ' — ' + pairs[right[k]][1] + '（' + doneCount + ' / 5）';
        if (doneCount === 5) nEl.textContent = '🎉 全部配对成功！';
      } else {
        b.classList.add('bad');
        setTimeout(function () { b.classList.remove('bad'); }, 600);
        nEl.className = 'sim-note bad';
        nEl.textContent = '不是这个成就，再想想～';
      }
    });
    var hi5 = 0;
    T.autoLoop(function () {
      if (hi5 >= 5) return;
      var lb = lEl.querySelector('[data-l="' + hi5 + '"]');
      if (!lb || lb.classList.contains('done')) { hi5++; return; }
      var k = right.indexOf(hi5);
      lb.click();
      var rb = rEl.querySelector('[data-r="' + k + '"]');
      if (rb) rb.click();
      hi5++;
    }, 1300);
  });

  /* h6 朝代排序：按顺序点朝代 */
  T.register('h6', function (box) {
    var order = ['夏', '商', '西周', '秦', '西汉', '东汉', '三国', '南北朝'];
    var pool = [], seq = [];
    function shuffle(a) {
      a = a.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
      return a;
    }
    function reset() { seq = []; pool = shuffle(order.map(function (c, i) { return { c: c, i: i }; })); }
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">按时间先后顺序，依次点击朝代</div>' +
      '<div class="sim-slots" data-slots></div>' +
      '<div class="sim-tiles" data-pool></div>' +
      '<div class="sim-note" data-n></div>' +
      '<div class="sim-btns" style="justify-content:center;margin-top:10px"><button class="sim-btn" data-re>重新开始</button></div>' +
      '</div>';
    var slotsEl = box.querySelector('[data-slots]'), poolEl = box.querySelector('[data-pool]'), nEl = box.querySelector('[data-n]');
    function draw() {
      slotsEl.innerHTML = order.map(function (_, k) {
        var s = seq[k];
        return '<span class="slot' + (s ? '' : ' empty') + '">' + (s ? s.c : (k + 1)) + '</span>';
      }).join('');
      poolEl.innerHTML = pool.map(function (p, k) {
        return '<button class="sim-tile sm" data-k="' + k + '">' + p.c + '</button>';
      }).join('');
    }
    poolEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]');
      if (!b) return;
      var k = +b.dataset.k;
      var it = pool[k];
      if (it.i === seq.length) {
        seq.push(it); pool.splice(k, 1); draw();
        nEl.className = 'sim-note ok';
        nEl.textContent = '对！第 ' + seq.length + ' 个是' + it.c;
        if (seq.length === order.length) nEl.textContent = '🎉 全对！夏商与西周，东周分两段，一统秦两汉，三国之后是两晋南北朝';
      } else {
        nEl.className = 'sim-note bad';
        nEl.textContent = '顺序不对～提示：朝代歌“夏商与西周，东周分两段，一统秦两汉”';
      }
    });
    box.querySelector('[data-re]').addEventListener('click', function () { reset(); draw(); nEl.textContent = ''; });
    reset(); draw();
    T.autoLoop(function () {
      if (seq.length >= order.length) return;
      var need = seq.length;
      for (var k = 0; k < pool.length; k++) {
        if (pool[k].i === need) {
          var b = poolEl.querySelector('[data-k="' + k + '"]');
          if (b) b.click();
          break;
        }
      }
    }, 900);
  });
})();
