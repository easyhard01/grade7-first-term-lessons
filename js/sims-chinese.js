/* ===== 语文 6 个专属互动仿真（DOM 交互） ===== */
(function () {
  'use strict';
  var T = window.Sims;

  /* c1 错别字捉虫 */
  T.register('c1', function (box) {
    var list = [
      { w: '花团紧簇', bad: 2, fix: '锦' },
      { w: '翻来复去', bad: 2, fix: '覆' },
      { w: '美不盛收', bad: 2, fix: '胜' },
      { w: '人声顶沸', bad: 2, fix: '鼎' },
      { w: '喜出枉外', bad: 2, fix: '望' },
      { w: '迫不急待', bad: 2, fix: '及' },
      { w: '晃然大悟', bad: 0, fix: '恍' }
    ];
    var idx = 0, solved = false;
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">找出这个词里的错别字，点它 👇</div>' +
      '<div class="sim-tiles" data-t></div>' +
      '<div class="sim-note" data-n>点一个你认为写错的字</div>' +
      '<div class="sim-btns" style="justify-content:center;margin-top:10px"><button class="sim-btn" data-next>下一个词 →</button></div>' +
      '</div>';
    var tilesEl = box.querySelector('[data-t]'), noteEl = box.querySelector('[data-n]');
    function build() {
      solved = false;
      var it = list[idx];
      tilesEl.innerHTML = it.w.split('').map(function (ch, i) {
        return '<button class="sim-tile" data-i="' + i + '">' + ch + '</button>';
      }).join('');
      noteEl.className = 'sim-note';
      noteEl.textContent = '点一个你认为写错的字';
    }
    tilesEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]');
      if (!b || solved) return;
      var i = +b.dataset.i, it = list[idx];
      if (i === it.bad) {
        b.classList.add('ok'); solved = true;
        noteEl.className = 'sim-note ok';
        noteEl.textContent = '对！应写成「' + it.w.slice(0, it.bad) + it.fix + it.w.slice(it.bad + 1) + '」';
        try { window.Core.sfx.correct(); } catch (err) {}
      } else {
        b.classList.add('bad');
        noteEl.className = 'sim-note bad';
        noteEl.textContent = '不是这个字，再仔细看看～';
        try { window.Core.sfx.wrong(); } catch (err2) {}
      }
    });
    box.querySelector('[data-next]').addEventListener('click', function () { idx = (idx + 1) % list.length; build(); });
    build();
    T.autoLoop(function () {
      if (!solved) { var b = tilesEl.querySelector('[data-i="' + list[idx].bad + '"]'); if (b) b.click(); }
      else { var n = box.querySelector('[data-next]'); if (n) n.click(); }
    }, 1700);
  });

  /* c2 病句医生：点选病因 */
  T.register('c2', function (box) {
    var list = [
      { s: '通过这次活动，使我懂得了很多。', ans: 0, fix: '删去“通过”或“使”', opts: ['缺主语', '搭配不当', '重复啰嗦', '两面对一面'] },
      { s: '大约有 100 人左右参加了活动。', ans: 2, fix: '删去“大约”或“左右”', opts: ['缺主语', '搭配不当', '重复啰嗦', '两面对一面'] },
      { s: '能否取得好成绩，关键在于努力。', ans: 3, fix: '改为“关键在于是否努力”', opts: ['缺主语', '搭配不当', '重复啰嗦', '两面对一面'] },
      { s: '他提高了学习成绩和学习方法。', ans: 1, fix: '“提高成绩，改进方法”', opts: ['缺主语', '搭配不当', '重复啰嗦', '两面对一面'] }
    ];
    var idx = 0, done = false;
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q" data-s></div>' +
      '<div class="sim-tiles" data-o></div>' +
      '<div class="sim-note" data-n>选出这个句子的“病因”</div>' +
      '<div class="sim-btns" style="justify-content:center;margin-top:10px"><button class="sim-btn" data-next>下一句 →</button></div>' +
      '</div>';
    var sEl = box.querySelector('[data-s]'), oEl = box.querySelector('[data-o]'), nEl = box.querySelector('[data-n]');
    function build() {
      done = false;
      var it = list[idx];
      sEl.textContent = '病句：' + it.s;
      oEl.innerHTML = it.opts.map(function (o, i) {
        return '<button class="sim-tile sm" data-i="' + i + '">' + o + '</button>';
      }).join('');
      nEl.className = 'sim-note';
      nEl.textContent = '选出这个句子的“病因”';
    }
    oEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]');
      if (!b || done) return;
      var i = +b.dataset.i, it = list[idx];
      if (i === it.ans) {
        b.classList.add('ok'); done = true;
        nEl.className = 'sim-note ok';
        nEl.textContent = '对！修改：' + it.fix;
      } else {
        b.classList.add('bad');
        nEl.className = 'sim-note bad';
        nEl.textContent = '不是这个原因，再读一遍句子找主干～';
      }
    });
    box.querySelector('[data-next]').addEventListener('click', function () { idx = (idx + 1) % list.length; build(); });
    build();
    T.autoLoop(function () {
      if (!done) { var b = oEl.querySelector('[data-i="' + list[idx].ans + '"]'); if (b) b.click(); }
      else { var n = box.querySelector('[data-next]'); if (n) n.click(); }
    }, 1900);
  });

  /* c3 作家作品连线配对 */
  T.register('c3', function (box) {
    var pairs = [
      ['老舍', '《济南的冬天》'],
      ['鲁迅', '《朝花夕拾》'],
      ['马致远', '《天净沙·秋思》'],
      ['蒲松龄', '《狼》']
    ];
    var right = [1, 3, 0, 2];
    var sel = -1, doneCount = 0;
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">先点左边的作家，再点右边对应的作品，配对成功就变绿</div>' +
      '<div class="sim-cols">' +
        '<div class="sim-col" data-l>' + pairs.map(function (p, i) { return '<button class="sim-tile sm" data-l="' + i + '">' + p[0] + '</button>'; }).join('') + '</div>' +
        '<div class="sim-col" data-r>' + right.map(function (ri, k) { return '<button class="sim-tile sm" data-r="' + k + '">' + pairs[ri][1] + '</button>'; }).join('') + '</div>' +
      '</div>' +
      '<div class="sim-note" data-n>配对 0 / 4</div>' +
      '</div>';
    var lEl = box.querySelector('[data-l]'), rEl = box.querySelector('[data-r]'), nEl = box.querySelector('[data-n]');
    lEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-l]');
      if (!b || b.classList.contains('done')) return;
      lEl.querySelectorAll('[data-l]').forEach(function (x) { x.classList.remove('sel'); });
      b.classList.add('sel'); sel = +b.dataset.l;
      nEl.className = 'sim-note'; nEl.textContent = '已选「' + pairs[sel][0] + '」，现在点右边的作品';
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
        nEl.textContent = '配对成功！' + pairs[right[k]][0] + ' — ' + pairs[right[k]][1] + '（' + doneCount + ' / 4）';
        if (doneCount === 4) nEl.textContent = '🎉 全部配对成功！';
      } else {
        b.classList.add('bad');
        var self = b;
        setTimeout(function () { self.classList.remove('bad'); }, 600);
        nEl.className = 'sim-note bad';
        nEl.textContent = '不是这一部，再想想～';
      }
    });
    var ai = 0;
    T.autoLoop(function () {
      if (ai >= 4) return;
      var lb = lEl.querySelector('[data-l="' + ai + '"]');
      if (!lb || lb.classList.contains('done')) { ai++; return; }
      var k = right.indexOf(ai);
      lb.click();
      var rb = rEl.querySelector('[data-r="' + k + '"]');
      if (rb) rb.click();
      ai++;
    }, 1500);
  });

  /* c4 诗句拼图：按顺序点词块 */
  T.register('c4', function (box) {
    var lines = [
      { parts: ['潮平', '两岸阔', '风正', '一帆悬'], full: '潮平两岸阔，风正一帆悬。', src: '王湾《次北固山下》' },
      { parts: ['海日', '生残夜', '江春', '入旧年'], full: '海日生残夜，江春入旧年。', src: '王湾《次北固山下》' },
      { parts: ['日月', '之行', '若出', '其中'], full: '日月之行，若出其中；', src: '曹操《观沧海》' },
      { parts: ['非淡泊', '无以', '明志'], full: '非淡泊无以明志，', src: '诸葛亮《诫子书》' }
    ];
    var idx = 0, seq = [], pool = [];
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q" data-q></div>' +
      '<div class="sim-slots" data-slots></div>' +
      '<div class="sim-tiles" data-pool></div>' +
      '<div class="sim-note" data-n></div>' +
      '<div class="sim-btns" style="justify-content:center;margin-top:10px"><button class="sim-btn" data-next>换一句 →</button></div>' +
      '</div>';
    var qEl = box.querySelector('[data-q]'), slotsEl = box.querySelector('[data-slots]'), poolEl = box.querySelector('[data-pool]'), nEl = box.querySelector('[data-n]');
    function shuffle(a) {
      a = a.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
      return a;
    }
    function build() {
      var it = lines[idx];
      seq = [];
      pool = shuffle(it.parts.map(function (p, i) { return { t: p, i: i }; }));
      qEl.textContent = '把词块排成正确的诗句（' + it.src + '）';
      nEl.className = 'sim-note'; nEl.textContent = '按诗句顺序，依次点下面的词块';
      draw();
    }
    function draw() {
      var it = lines[idx];
      slotsEl.innerHTML = it.parts.map(function (_, k) {
        var s = seq[k];
        return '<span class="slot' + (s ? '' : ' empty') + '">' + (s ? s.t : '？') + '</span>';
      }).join('');
      poolEl.innerHTML = pool.map(function (p, k) {
        return '<button class="sim-tile sm" data-k="' + k + '">' + p.t + '</button>';
      }).join('') || '<span style="font-size:12px;color:#8a86b5">词块用完了</span>';
    }
    poolEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]');
      if (!b) return;
      var k = +b.dataset.k;
      seq.push(pool.splice(k, 1)[0]);
      draw();
      if (seq.length === lines[idx].parts.length) {
        var ok = seq.every(function (s, i) { return s.i === i; });
        if (ok) { nEl.className = 'sim-note ok'; nEl.textContent = '✅ ' + lines[idx].full + '（' + lines[idx].src + '）'; }
        else { nEl.className = 'sim-note bad'; nEl.textContent = '顺序有点不对，再换换看～（点“换一句”重来）'; }
      }
    });
    box.querySelector('[data-next]').addEventListener('click', function () { idx = (idx + 1) % lines.length; build(); });
    build();
    T.autoLoop(function () {
      var it = lines[idx];
      if (seq.length >= it.parts.length) { var n = box.querySelector('[data-next]'); if (n) n.click(); return; }
      var need = seq.length, kk = -1;
      for (var i = 0; i < pool.length; i++) if (pool[i].i === need) { kk = i; break; }
      if (kk >= 0) { var b = poolEl.querySelector('[data-k="' + kk + '"]'); if (b) b.click(); }
    }, 1000);
  });

  /* c5 文言词义翻转卡 */
  T.register('c5', function (box) {
    var words = [
      { w: '期', m: '约定' }, { w: '去', m: '离开' }, { w: '委', m: '舍弃' },
      { w: '尊君', m: '别人的父亲（尊称）' }, { w: '家君', m: '自己的父亲（谦称）' },
      { w: '缀', m: '紧跟' }, { w: '黠', m: '狡猾' }, { w: '罔', m: '迷惑' }, { w: '殆', m: '疑惑' }
    ];
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">点开卡片，看看这个文言词在现代汉语里是什么意思</div>' +
      '<div class="sim-flip">' + words.map(function (it, i) {
        return '<button class="card" data-i="' + i + '"><b>' + it.w + '</b><span class="m">' + it.m + '</span></button>';
      }).join('') + '</div>' +
      '<div class="sim-note">翻开一张是一张，考的就是“古今义不同”</div>' +
      '</div>';
    box.querySelector('.sim-flip').addEventListener('click', function (e) {
      var c = e.target.closest('.card');
      if (c) c.classList.toggle('open');
    });
    var ci = 0;
    T.autoLoop(function () {
      var cards = box.querySelectorAll('.sim-flip .card');
      if (ci < cards.length) { cards[ci].classList.add('open'); ci++; }
    }, 700);
  });

  /* c6 修辞识别 */
  T.register('c6', function (box) {
    var list = [
      { s: '小草偷偷地从土里钻出来。', ans: 1, opts: ['比喻', '拟人', '夸张', '排比'], why: '把小草当人来写，“偷偷地”“钻”是拟人。' },
      { s: '红的像火，粉的像霞，白的像雪。', ans: 3, opts: ['比喻', '拟人', '夸张', '比喻和排比'], why: '把颜色比作火、霞、雪是比喻；三个结构相同的短句是排比。' },
      { s: '飞流直下三千尺，疑是银河落九天。', ans: 2, opts: ['拟人', '对偶', '夸张', '反问'], why: '“三千尺”极写瀑布之高，是夸张。' },
      { s: '难道我们能浪费时间吗？', ans: 0, opts: ['反问', '设问', '疑问', '排比'], why: '只问不答，答案就在问中：不能浪费时间。' }
    ];
    var idx = 0, done = false;
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q" data-s></div>' +
      '<div class="sim-tiles" data-o></div>' +
      '<div class="sim-note" data-n></div>' +
      '<div class="sim-btns" style="justify-content:center;margin-top:10px"><button class="sim-btn" data-next>下一句 →</button></div>' +
      '</div>';
    var sEl = box.querySelector('[data-s]'), oEl = box.querySelector('[data-o]'), nEl = box.querySelector('[data-n]');
    function build() {
      done = false;
      var it = list[idx];
      sEl.textContent = '“' + it.s + '” 用了什么修辞？';
      oEl.innerHTML = it.opts.map(function (o, i) { return '<button class="sim-tile sm" data-i="' + i + '">' + o + '</button>'; }).join('');
      nEl.className = 'sim-note'; nEl.textContent = '点一个你认为对的修辞';
    }
    oEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]');
      if (!b || done) return;
      var i = +b.dataset.i, it = list[idx];
      if (i === it.ans) { b.classList.add('ok'); done = true; nEl.className = 'sim-note ok'; nEl.textContent = '✅ ' + it.why; }
      else { b.classList.add('bad'); nEl.className = 'sim-note bad'; nEl.textContent = '再想想：这句话里最突出的写法是什么？'; }
    });
    box.querySelector('[data-next]').addEventListener('click', function () { idx = (idx + 1) % list.length; build(); });
    build();
    T.autoLoop(function () {
      if (!done) { var b = oEl.querySelector('[data-i="' + list[idx].ans + '"]'); if (b) b.click(); }
      else { var n = box.querySelector('[data-next]'); if (n) n.click(); }
    }, 1900);
  });
})();
