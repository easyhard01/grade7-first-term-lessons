/* ===== 英语 6 个专属互动仿真 ===== */
(function () {
  'use strict';
  var T = window.Sims, txt = T.txt, line = T.line, dot = T.dot, rr = T.rr;

  /* e1 名词复数翻转卡 */
  T.register('e1', function (box) {
    var list = [
      { w: 'book', p: 'books', r: '一般 +s' },
      { w: 'box', p: 'boxes', r: 's / x / ch / sh 结尾 +es' },
      { w: 'watch', p: 'watches', r: 'ch 结尾 +es' },
      { w: 'strawberry', p: 'strawberries', r: '辅音+y → 变 y 为 i 再加 es' },
      { w: 'tomato', p: 'tomatoes', r: 'o 结尾 +es（土豆西红柿英雄黑人）' },
      { w: 'photo', p: 'photos', r: 'photo 是例外，直接 +s' },
      { w: 'child', p: 'children', r: '不规则变化' },
      { w: 'man', p: 'men', r: '不规则变化' }
    ];
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">点单词卡，翻出它的复数和变化规则</div>' +
      '<div class="sim-flip">' + list.map(function (it) {
        return '<button class="card" style="min-width:108px"><b>' + it.w + '</b><span class="m">' + it.p + '</span><span class="m" style="color:#8ef5c4;font-size:11px">' + it.r + '</span></button>';
      }).join('') + '</div>' +
      '<div class="sim-note">口诀：黑人英雄爱吃西红柿土豆（negro, hero, tomato, potato +es）</div>' +
      '</div>';
    box.querySelector('.sim-flip').addEventListener('click', function (e) {
      var c = e.target.closest('.card');
      if (c) c.classList.toggle('open');
    });
    var ci = 0;
    T.autoLoop(function () {
      var cards = box.querySelectorAll('.sim-flip .card');
      if (ci < cards.length) { cards[ci].classList.add('open'); ci++; }
    }, 600);
  });

  /* e2 一般现在时句子变形器 */
  T.register('e2', function (box) {
    var subj = 'he', form = 'aff';
    var st = T.stage(box, function (ctx, w, h) {
      var S = subj === 'i' ? 'I' : subj === 'he' ? 'He' : 'They';
      var v = subj === 'he' ? 'plays' : 'play';
      var s1, s2;
      if (form === 'aff') { s1 = S + ' ' + v + ' football.'; s2 = '一般现在时 · 肯定句'; }
      else if (form === 'neg') { s1 = S + (subj === 'he' ? " doesn't " : " don't ") + 'play football.'; s2 = '否定句：助动词 + 动词原形'; }
      else { s1 = (subj === 'he' ? 'Does ' : 'Do ') + S.toLowerCase() + ' play football?'; s2 = '一般疑问句：助动词提到句首，动词还原'; }
      txt(ctx, s1, w / 2, h * 0.4, { size: Math.min(w / 15, 26), color: '#fff', align: 'center' });
      txt(ctx, s2, w / 2, h * 0.66, { size: Math.min(w / 24, 14), color: '#8ef5c4', align: 'center' });
      txt(ctx, '切换主语和句式，看动词怎么变', w / 2, 20, { size: Math.min(w / 26, 13), color: '#c7c3f0', align: 'center' });
    });
    var ctl = T.controls(box,
      '<div class="sim-btns" data-g="s"><button class="sim-btn" data-v="i">I</button><button class="sim-btn on" data-v="he">He</button><button class="sim-btn" data-v="they">They</button></div>' +
      '<div class="sim-btns" data-g="f"><button class="sim-btn on" data-v="aff">肯定</button><button class="sim-btn" data-v="neg">否定</button><button class="sim-btn" data-v="q">疑问</button></div>');
    ctl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]');
      if (!b) return;
      var g = b.closest('[data-g]').dataset.g;
      if (g === 's') subj = b.dataset.v; else form = b.dataset.v;
      ctl.querySelectorAll('[data-g="' + g + '"] .sim-btn').forEach(function (x) { x.classList.toggle('on', x === b); });
    });
    var seqE2 = [['s', 'i'], ['s', 'he'], ['s', 'they'], ['f', 'neg'], ['f', 'q'], ['f', 'aff']], ei = 0;
    T.autoLoop(function () {
      var item = seqE2[ei % seqE2.length]; ei++;
      var b = ctl.querySelector('[data-g="' + item[0] + '"] [data-v="' + item[1] + '"]');
      if (b) b.click();
    }, 1900);
    return function () { st.dispose(); };
  });

  /* e3 互动时钟：拖分钟看英文时间读法 */
  T.register('e3', function (box) {
    var total = 7 * 60 + 45;
    var names = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
    function enNum(n) {
      var ones = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
        'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
      if (n < 20) return ones[n];
      var tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
      return tens[Math.floor(n / 10)] + (n % 10 ? '-' + ones[n % 10] : '');
    }
    function readTime(mins) {
      var h24 = Math.floor(mins / 60) % 24, m = mins % 60;
      var h12 = h24 % 12 || 12;
      var nextH = (h12 % 12) + 1;
      var digital = h24 + ':' + (m < 10 ? '0' + m : m);
      var direct = names[h12 % 12] + ' ' + (m === 0 ? "o'clock" : enNum(m));
      var past = '';
      if (m === 0) past = names[h12 % 12] + " o'clock";
      else if (m === 15) past = 'a quarter past ' + names[h12 % 12];
      else if (m === 30) past = 'half past ' + names[h12 % 12];
      else if (m === 45) past = 'a quarter to ' + names[nextH % 12];
      else if (m < 30) past = enNum(m) + ' past ' + names[h12 % 12];
      else past = enNum(60 - m) + ' to ' + names[nextH % 12];
      return { digital: digital, direct: direct, past: past, h12: h12, m: m };
    }
    var st = T.stage(box, function (ctx, w, h) {
      var t = readTime(total);
      var cx = w * 0.28, cy = h * 0.52, R = Math.min(w * 0.17, h * 0.34);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill();
      ctx.strokeStyle = '#c7c3f0'; ctx.lineWidth = 3; ctx.stroke();
      for (var i = 1; i <= 12; i++) {
        var a = i * Math.PI / 6 - Math.PI / 2;
        txt(ctx, i, cx + Math.cos(a) * R * 0.8, cy + Math.sin(a) * R * 0.8, { size: Math.max(9, Math.min(R / 4.2, 12)), color: '#c7c3f0', align: 'center' });
      }
      var minA = t.m * Math.PI / 30 - Math.PI / 2;
      var hourA = (t.h12 + t.m / 60) * Math.PI / 6 - Math.PI / 2;
      line(ctx, cx, cy, cx + Math.cos(minA) * R * 0.78, cy + Math.sin(minA) * R * 0.78, '#8ef5c4', 3);
      line(ctx, cx, cy, cx + Math.cos(hourA) * R * 0.48, cy + Math.sin(hourA) * R * 0.48, '#ffd76e', 5);
      dot(ctx, cx, cy, 4.5, '#fff');
      var tx = w * 0.54;
      txt(ctx, t.digital, tx, h * 0.26, { size: Math.min(w / 12, 32), color: '#fff', align: 'left', weight: '900' });
      txt(ctx, '顺读：' + t.direct, tx, h * 0.48, { size: Math.min(w / 24, 15), color: '#8ef5c4', align: 'left' });
      txt(ctx, '逆读：' + t.past, tx, h * 0.64, { size: Math.min(w / 24, 15), color: '#ffd76e', align: 'left' });
      txt(ctx, 'What time is it? — It\'s ' + t.past + '.', tx, h * 0.82, { size: Math.min(w / 30, 12), color: '#c7c3f0', align: 'left' });
    });
    var ctl = T.controls(box, '<input type="range" class="sim-range" min="0" max="1439" step="5" value="' + total + '"><div class="sim-readout"></div>');
    var range = ctl.querySelector('.sim-range'), out = ctl.querySelector('.sim-readout');
    function upd() {
      total = +range.value;
      var t = readTime(total);
      out.innerHTML = '<b>' + t.digital + '</b>　顺读 <b>' + t.direct + '</b>　逆读 <b>' + t.past + '</b>';
    }
    range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });

  /* e4 介词填空 */
  T.register('e4', function (box) {
    var list = [
      { s: 'We have a party ___ the evening of December 31st.', opts: ['on', 'in', 'at'], a: 0, why: '具体某一天的晚上用 on。' },
      { s: 'My birthday is ___ May.', opts: ['in', 'on', 'at'], a: 0, why: '月份前用 in。' },
      { s: 'I get up ___ 6:30 every morning.', opts: ['at', 'in', 'on'], a: 0, why: '具体时刻前用 at。' },
      { s: 'The library is ___ the bank and the post office.', opts: ['between', 'in', 'on'], a: 0, why: 'between A and B 在两者之间。' },
      { s: 'The cat is ___ the table.', opts: ['under', 'on', 'in'], a: 0, why: 'under 在…下面。' }
    ];
    var idx = 0, done = false;
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q" data-s></div>' +
      '<div class="sim-tiles" data-o></div>' +
      '<div class="sim-note" data-n></div>' +
      '<div class="sim-btns" style="justify-content:center;margin-top:10px"><button class="sim-btn" data-next>下一题 →</button></div>' +
      '</div>';
    var sEl = box.querySelector('[data-s]'), oEl = box.querySelector('[data-o]'), nEl = box.querySelector('[data-n]');
    function build() {
      done = false;
      var it = list[idx];
      sEl.textContent = it.s;
      oEl.innerHTML = it.opts.map(function (o, i) { return '<button class="sim-tile sm" data-i="' + i + '">' + o + '</button>'; }).join('');
      nEl.className = 'sim-note'; nEl.textContent = '选一个介词填进空格';
    }
    oEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]');
      if (!b || done) return;
      var i = +b.dataset.i, it = list[idx];
      if (i === it.a) {
        b.classList.add('ok'); done = true;
        nEl.className = 'sim-note ok';
        nEl.textContent = '✅ ' + it.s.replace('___', it.opts[it.a]) + '　' + it.why;
      } else { b.classList.add('bad'); nEl.className = 'sim-note bad'; nEl.textContent = '再想想时间 / 地点的规则～'; }
    });
    box.querySelector('[data-next]').addEventListener('click', function () { idx = (idx + 1) % list.length; build(); });
    build();
    T.autoLoop(function () {
      if (!done) { var b = oEl.querySelector('[data-i="' + list[idx].a + '"]'); if (b) b.click(); }
      else { var n = box.querySelector('[data-next]'); if (n) n.click(); }
    }, 1900);
  });

  /* e5 冠词 a / an 判断 */
  T.register('e5', function (box) {
    var list = [
      { w: 'apple', a: 'an', why: 'apple 以元音音素开头 → an' },
      { w: 'hour', a: 'an', why: 'h 不发音，开头是元音音素 → an hour' },
      { w: 'useful book', a: 'a', why: 'useful 开头是辅音音素 /j/ → a useful book' },
      { w: 'English book', a: 'an', why: 'English 以元音音素开头 → an' },
      { w: 'egg', a: 'an', why: 'egg 以元音音素开头 → an' },
      { w: 'university', a: 'a', why: 'university 开头是辅音音素 /j/ → a' },
      { w: 'orange', a: 'an', why: 'orange 以元音音素开头 → an' }
    ];
    var i = 0, done = false;
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q" data-q></div>' +
      '<div class="sim-tiles"><button class="sim-tile sm" data-v="a">a</button><button class="sim-tile sm" data-v="an">an</button></div>' +
      '<div class="sim-note" data-n></div>' +
      '<div class="sim-btns" style="justify-content:center;margin-top:10px"><button class="sim-btn" data-next>下一个 →</button></div>' +
      '</div>';
    var qEl = box.querySelector('[data-q]'), nEl = box.querySelector('[data-n]'), btnA = box.querySelector('[data-v="a"]'), btnB = box.querySelector('[data-v="an"]');
    function build() {
      done = false;
      qEl.textContent = '____ ' + list[i].w;
      btnA.classList.remove('ok', 'bad'); btnB.classList.remove('ok', 'bad');
      nEl.className = 'sim-note'; nEl.textContent = '应该用 a 还是 an？';
    }
    [btnA, btnB].forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (done) return;
        var v = btn.dataset.v, it = list[i];
        done = true;
        if (v === it.a) { btn.classList.add('ok'); nEl.className = 'sim-note ok'; nEl.textContent = '✅ ' + it.a + ' ' + it.w + ' — ' + it.why; }
        else { btn.classList.add('bad'); nEl.className = 'sim-note bad'; nEl.textContent = '不对，' + it.why; }
      });
    });
    box.querySelector('[data-next]').addEventListener('click', function () { i = (i + 1) % list.length; build(); });
    build();
    T.autoLoop(function () {
      if (!done) {
        var it = list[i];
        var btn = box.querySelector('[data-v="' + it.a + '"]');
        if (btn) btn.click();
      } else { var n = box.querySelector('[data-next]'); if (n) n.click(); }
    }, 1700);
  });

  /* e6 情景对话配对 */
  T.register('e6', function (box) {
    var pairs = [
      ['How are you?', "I'm fine, thank you."],
      ['Thank you.', "You're welcome."],
      ["What's the weather like?", "It's sunny."],
      ["What's your name?", 'My name is Li Hua.']
    ];
    var right = [2, 0, 3, 1], sel = -1, doneCount = 0;
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">先点左边的问句，再点右边合适的答语</div>' +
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
        nEl.textContent = '✅ ' + pairs[right[k]][0] + ' → ' + pairs[right[k]][1] + '（' + doneCount + ' / 4）';
        if (doneCount === 4) nEl.textContent = '🎉 全部配对成功！';
      } else {
        b.classList.add('bad');
        setTimeout(function () { b.classList.remove('bad'); }, 600);
        nEl.className = 'sim-note bad';
        nEl.textContent = '答非所问，再想想～';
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
})();
