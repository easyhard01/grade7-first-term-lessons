/* ===== 道法 5 个专属互动仿真 ===== */
(function () {
  'use strict';
  var T = window.Sims;

  /* p1 梦想路径：点站点看说明 */
  T.register('p1', function (box) {
    var nodes = [
      { n: '现在', d: '中学时代：新起点、新机会，也有新的目标和挑战', c: '#7c6cff' },
      { n: '努力', d: '努力，是梦想与现实之间的桥梁', c: '#ffd76e' },
      { n: '梦想', d: '少年的梦想，与个人的人生目标紧密相连', c: '#ff7eb6' }
    ];
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">点路径上的三个站点，看它们分别是什么</div>' +
      '<div class="sim-tiles">' + nodes.map(function (n, i) {
        return '<button class="sim-tile sm" data-i="' + i + '" style="border-color:' + n.c + ';color:' + n.c + '">' + n.n + '</button>';
      }).join('<span style="align-self:center;color:#8a86b5">→</span>') + '</div>' +
      '<div class="sim-note" data-n>从“现在”出发，一步一步走向“梦想”</div>' +
      '</div>';
    var nEl = box.querySelector('[data-n]');
    box.querySelector('.sim-tiles').addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]');
      if (!b) return;
      var it = nodes[+b.dataset.i];
      nEl.className = 'sim-note ok';
      nEl.textContent = '【' + it.n + '】' + it.d;
    });
    var pi = 0;
    T.autoLoop(function () {
      var bs = box.querySelectorAll('.sim-tiles [data-i]');
      if (pi < bs.length) bs[pi++].click();
    }, 1300);
  });

  /* p2 认识自己：切换自我评价 / 他人评价 */
  T.register('p2', function (box) {
    var data = {
      self: ['我是一个爱运动的人', '我做事比较细心，但有时会拖拖拉拉', '我知道自己的优点是热心'],
      other: ['同桌说：你讲题很有耐心', '老师说：你上课积极发言，作业还可以更工整', '妈妈：你越来越懂事了']
    };
    var cur = 'self';
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">同一个“我”，自己看和别人看有什么不同？</div>' +
      '<div class="sim-tiles"><button class="sim-tile sm on" data-t="self">自我评价</button><button class="sim-tile sm" data-t="other">他人评价</button></div>' +
      '<div class="sim-note" data-n style="text-align:left"></div>' +
      '</div>';
    var nEl = box.querySelector('[data-n]');
    function draw() {
      nEl.className = 'sim-note';
      nEl.innerHTML = data[cur].map(function (s) { return '· ' + s; }).join('<br>');
    }
    box.querySelector('.sim-tiles').addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]');
      if (!b) return;
      cur = b.dataset.t;
      box.querySelectorAll('[data-t]').forEach(function (x) { x.classList.toggle('on', x === b); });
      draw();
    });
    draw();
    var pt = 0;
    T.autoLoop(function () {
      var bs = box.querySelectorAll('.sim-tiles [data-t]');
      pt = (pt + 1) % bs.length;
      bs[pt].click();
    }, 1800);
  });

  /* p3 友谊特质翻转卡 */
  T.register('p3', function (box) {
    var cards = [
      { t: '亲密', d: '友谊是一种亲密的关系，彼此关心、互相帮助' },
      { t: '平等 · 双向', d: '真正的友谊是平等的、双向的，不是单方面付出' },
      { t: '心灵的相遇', d: '友谊是心灵的相遇，不靠物质利益维系' },
      { t: '有原则', d: '友谊不能没有原则：不能为朋友做违法、违反道德的事' }
    ];
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">点开每张卡片，看友谊到底有什么特质</div>' +
      '<div class="sim-flip">' + cards.map(function (c) {
        return '<button class="card" style="min-width:140px"><b>' + c.t + '</b><span class="m" style="font-size:12px;font-weight:600">' + c.d + '</span></button>';
      }).join('') + '</div>' +
      '<div class="sim-note">问自己：我的朋友，是“双向”的吗？</div>' +
      '</div>';
    box.querySelector('.sim-flip').addEventListener('click', function (e) {
      var c = e.target.closest('.card');
      if (c) c.classList.toggle('open');
    });
    var ci = 0;
    T.autoLoop(function () {
      var cards = box.querySelectorAll('.sim-flip .card');
      if (ci < cards.length) { cards[ci].classList.add('open'); ci++; }
    }, 800);
  });

  /* p4 家庭沟通：情境选择 */
  T.register('p4', function (box) {
    var list = [
      { s: '妈妈不让你玩手机，还一直念叨你。你会：', opts: ['顶嘴反驳', '摔门回房', '冷静说清自己的计划', '冷战不说话'], a: 2, why: '换位思考，理解妈妈的担心，冷静沟通才是“爱的碰撞”的正确解法。' },
      { s: '爸爸误会你抄作业，批评了你。你会：', opts: ['先听完，再说明情况', '大声争吵', '不解释，生闷气', '哭闹'], a: 0, why: '先听完、再坦诚表达，沟通是解决亲子冲突的桥梁。' },
      { s: '爷爷讲的道理你早就听腻了。你会：', opts: ['不耐烦地打断', '假装没听见', '耐心听，再表达自己的想法', '嫌他唠叨'], a: 2, why: '尊重长辈，耐心倾听也是一种孝亲敬长。' }
    ];
    var i = 0, done = false;
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q" data-s></div>' +
      '<div class="sim-tiles" data-o style="flex-direction:column;align-items:stretch"></div>' +
      '<div class="sim-note" data-n></div>' +
      '<div class="sim-btns" style="justify-content:center;margin-top:10px"><button class="sim-btn" data-next>下一题 →</button></div>' +
      '</div>';
    var sEl = box.querySelector('[data-s]'), oEl = box.querySelector('[data-o]'), nEl = box.querySelector('[data-n]');
    function build() {
      done = false;
      var it = list[i];
      sEl.textContent = it.s;
      oEl.innerHTML = it.opts.map(function (o, k) {
        return '<button class="sim-tile sm" data-k="' + k + '" style="width:100%">' + o + '</button>';
      }).join('');
      nEl.className = 'sim-note'; nEl.textContent = '';
    }
    oEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]');
      if (!b || done) return;
      var k = +b.dataset.k, it = list[i];
      if (k === it.a) {
        b.classList.add('ok'); done = true;
        nEl.className = 'sim-note ok'; nEl.textContent = '✅ ' + it.why;
      } else { b.classList.add('bad'); nEl.className = 'sim-note bad'; nEl.textContent = '这样处理可能会让误会更深，再想想～'; }
    });
    box.querySelector('[data-next]').addEventListener('click', function () { i = (i + 1) % list.length; build(); });
    build();
    T.autoLoop(function () {
      if (!done) { var b = oEl.querySelector('[data-k="' + list[i].a + '"]'); if (b) b.click(); }
      else { var n = box.querySelector('[data-next]'); if (n) n.click(); }
    }, 1900);
  });

  /* p5 生命的特点翻转卡 */
  T.register('p5', function (box) {
    var cards = [
      { t: '来之不易', d: '生命是父母给予的，是千百倍的巧合才来到这个世界' },
      { t: '独特', d: '每个人的生命都是独一无二的，不可替代' },
      { t: '不可逆', d: '生命一旦失去，就永远无法重来' },
      { t: '短暂', d: '生命只有一次，需要倍加珍惜' }
    ];
    box.innerHTML = '<div class="sim-dom">' +
      '<div class="dom-q">点开四张卡片，看清生命有什么特点</div>' +
      '<div class="sim-flip">' + cards.map(function (c) {
        return '<button class="card" style="min-width:140px"><b>' + c.t + '</b><span class="m" style="font-size:12px;font-weight:600">' + c.d + '</span></button>';
      }).join('') + '</div>' +
      '<div class="sim-note">生命只有一次 —— 珍爱自己，也善待他人</div>' +
      '</div>';
    box.querySelector('.sim-flip').addEventListener('click', function (e) {
      var c = e.target.closest('.card');
      if (c) c.classList.toggle('open');
    });
    var ci5 = 0;
    T.autoLoop(function () {
      var cards = box.querySelectorAll('.sim-flip .card');
      if (ci5 < cards.length) { cards[ci5].classList.add('open'); ci5++; }
    }, 800);
  });
})();
