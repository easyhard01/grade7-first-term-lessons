/* ===== 通用「记忆关键词」仿真：给初一下～初三预习微课复用 ===== */
(function () {
  'use strict';
  var S = window.Sims;
  if (!S) return;
  S.register('futurecard', function (box, opts) {
    opts = opts || {};
    var words = opts.words || [];
    var hook = opts.hook || '';
    var wrap = document.createElement('div');
    wrap.className = 'fcard';
    wrap.innerHTML = '<div class="fcard-top"><span>👆 点关键词看解释</span><span>' + words.length + ' 个关键词</span></div>' +
      '<div class="fcard-list">' + words.map(function (w, i) {
        return '<button type="button" class="fcard-item" data-i="' + i + '"><span class="fw">' + w.w + '</span><span class="fd" data-d="' + i + '">' + (w.d || '') + '</span></button>';
      }).join('') + '</div>' +
      (hook ? '<div class="fcard-hook">⚡ ' + hook + '</div>' : '');
    box.appendChild(wrap);
    var items = wrap.querySelectorAll('.fcard-item');
    var ds = wrap.querySelectorAll('.fd');
    var idx = 0, manual = false;
    function show(i) {
      if (!items.length) return;
      idx = ((i % items.length) + items.length) % items.length;
      for (var k = 0; k < items.length; k++) items[k].classList.toggle('on', k === idx);
      for (var j = 0; j < ds.length; j++) ds[j].style.display = j === idx ? 'inline' : 'none';
    }
    if (items.length) show(0);
    for (var i = 0; i < items.length; i++) {
      items[i].addEventListener('click', function () { manual = true; show(+this.dataset.i); });
    }
    var timer = setInterval(function () { if (!manual && S.autoAlive() && items.length) show(idx + 1); }, 1800);
    return function () { clearInterval(timer); };
  });
})();
