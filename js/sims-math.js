/* ===== 数学 6 个专属互动仿真 ===== */
(function () {
  'use strict';
  var T = window.Sims, txt = T.txt, line = T.line, dot = T.dot, rr = T.rr;

  function fmt(v) { return String(Math.round(v * 100) / 100).replace('-', '−'); }
  function ctlBar(box, html) { return T.controls(box, html); }

  /* m1 数轴（炫酷版）：发光导轨 + 星点刻度 + 十字星芒光标 + 拖尾 + 冲击波 + 镜像光路 */
  T.register('m1', function (box) {
    var val = 1.5, prevVal = 1.5, lastInt = null, bounce = 0.5;
    var trail = [], rings = [];
    var st = T.stage(box, function (ctx, w, h, t) {
      var y = h * 0.6, cx = w / 2, unit = Math.min(w / 8.4, 50);
      var px = cx + val * unit, nx = cx - val * unit;
      // 1. 导轨：外发光 + 渐变主线（蓝→白→粉）
      line(ctx, cx - unit * 3.35, y, cx + unit * 3.35, y, 'rgba(124,108,255,.35)', 16);
      var grad = ctx.createLinearGradient(cx - unit * 3.4, 0, cx + unit * 3.4, 0);
      grad.addColorStop(0, '#5aa7ff');
      grad.addColorStop(0.5, '#ffffff');
      grad.addColorStop(1, '#ff7eb6');
      line(ctx, cx - unit * 3.35, y, cx + unit * 3.35, y, grad, 3);
      // 2. 刻度 + 会闪的刻度星
      for (var i = -3; i <= 3; i++) {
        var gx = cx + i * unit;
        line(ctx, gx, y - 7, gx, y + 7, 'rgba(255,255,255,.55)', 2);
        ctx.save();
        ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i * 0.9));
        dot(ctx, gx, y - 20, i === 0 ? 3.2 : 2.4, i === 0 ? '#ffd76e' : '#9bb8ff', 8);
        ctx.restore();
        txt(ctx, i === 0 ? '0' : (i < 0 ? '−' + Math.abs(i) : i), gx, y + 26, { size: 14, color: i === 0 ? '#ffd76e' : '#bab6e0', align: 'center' });
      }
      // 3. 绝对值光带（0 → 点）
      var xa = Math.min(cx, px), xb = Math.max(cx, px);
      if (xb - xa > 1) {
        ctx.save(); ctx.fillStyle = 'rgba(255,215,110,.16)';
        ctx.fillRect(xa, y - 10, xb - xa, 20); ctx.restore();
      }
      txt(ctx, '|' + fmt(val) + '| = ' + fmt(Math.abs(val)), (cx + px) / 2, y - 33, { size: 14, color: '#ffd76e', align: 'center' });
      // 4. 相反数镜像光路 + 流动光点
      if (Math.abs(val) > 0.01) {
        line(ctx, nx, y, px, y, 'rgba(255,126,182,.3)', 1.5, [6, 6]);
        for (var k = 0; k < 3; k++) {
          var f = ((t * 0.45 + k / 3) % 1);
          ctx.save(); ctx.globalAlpha = 0.9 * Math.sin(Math.PI * f);
          dot(ctx, nx + (px - nx) * f, y, 3.5, '#ff9ec7', 12);
          ctx.restore();
        }
        dot(ctx, nx, y, 8 * (1 + Math.sin(t * 3) * 0.12), 'rgba(255,126,182,.95)', 18);
        txt(ctx, '相反数 ' + fmt(-val), nx, y - 57, { size: 13, color: '#ff7eb6', align: 'center' });
      }
      // 5. 冲击波环（跨过整数时触发）
      for (var r = rings.length - 1; r >= 0; r--) {
        var rg = rings[r];
        ctx.save(); ctx.globalAlpha = Math.max(0, rg.a);
        ctx.beginPath(); ctx.arc(rg.x, y, rg.r, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
        rg.r += 3; rg.a -= 0.04;
        if (rg.a <= 0) rings.splice(r, 1);
      }
      // 6. 光标：十字星芒 + 呼吸光环 + 双核
      var ray = 20 + Math.sin(t * 4) * 6;
      ctx.save(); ctx.globalAlpha = 0.55;
      line(ctx, px, y - ray, px, y + ray, '#ffd76e', 2);
      line(ctx, px - ray, y, px + ray, y, '#ffd76e', 2);
      ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.arc(px, y, 18 + Math.sin(t * 3.2) * 5, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
      dot(ctx, px, y, 10, '#ffd76e', 28);
      dot(ctx, px, y, 4.5, '#ffffff', 10);
      // 7. 拖尾
      for (var j = trail.length - 1; j >= 0; j--) {
        var tp = trail[j];
        ctx.save(); ctx.globalAlpha = Math.max(0, tp.a) * 0.5;
        dot(ctx, tp.x, y, 1 + 6 * tp.a, '#ffd76e', 6);
        ctx.restore();
        tp.a -= 0.045;
        if (tp.a <= 0) trail.splice(j, 1);
      }
      if (Math.abs(val - prevVal) > 0.001) {
        trail.push({ x: px, a: 0.75 });
        if (trail.length > 16) trail.shift();
        var iv = Math.round(val);
        if (iv !== lastInt && Math.abs(val - iv) < 0.001) {
          rings.push({ x: px, r: 8, a: 0.95 });
          lastInt = iv;
        }
      }
      prevVal = val;
      // 8. 顶部大读数（数值一变就弹大）
      txt(ctx, fmt(val), cx, h * 0.14, { size: Math.min(w / 8, 46) * (1 + bounce * 0.3), color: '#ffffff', align: 'center', weight: '900' });
      txt(ctx, '相反数 ' + fmt(-val) + '　·　绝对值 ' + fmt(Math.abs(val)), cx, h * 0.28, { size: 12, color: '#a9a6d8', align: 'center' });
      txt(ctx, '拖动滑块 → 看相反数和绝对值怎么变', cx, h * 0.94, { size: Math.min(w / 32, 12), color: '#c7c3f0', align: 'center' });
      bounce *= 0.9;
    });
    var ctl = ctlBar(box, '<input type="range" class="sim-range" min="-3" max="3" step="0.5" value="1.5"><div class="sim-readout"></div>');
    var range = ctl.querySelector('.sim-range'), out = ctl.querySelector('.sim-readout');
    function upd() {
      val = parseFloat(range.value);
      bounce = 0.8;
      var inv = val === 0 ? '无（0 没有倒数）' : fmt(1 / val);
      out.innerHTML = '点：<b>' + fmt(val) + '</b>　相反数：<b>' + fmt(-val) + '</b>　绝对值：<b>' + fmt(Math.abs(val)) + '</b>　倒数：<b>' + inv + '</b>';
    }
    range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });

  /* m2 有理数计算器：选两个数和运算符，看算式 + 符号法则 */
  T.register('m2', function (box) {
    var a = 3, b = -2, op = '×';
    var st = T.stage(box, function (ctx, w, h) {
      var res = calc(a, b, op);
      var cx = w / 2;
      var sA = (a < 0 ? '−' + Math.abs(a) : '' + a);
      var sB = (b < 0 ? '−' + Math.abs(b) : '' + b);
      var sR = res === null ? '不能除以 0' : fmt(res);
      var expr = '(' + sA + ') ' + op + ' (' + sB + ')';
      txt(ctx, expr, cx, h * 0.3, { size: Math.min(w / 13, 30), color: '#fff', align: 'center' });
      if (res !== null) txt(ctx, '= ' + sR, cx, h * 0.55, { size: Math.min(w / 10, 38), color: '#ffd76e', align: 'center' });
      else txt(ctx, '= ' + sR, cx, h * 0.55, { size: Math.min(w / 14, 26), color: '#ff8ba0', align: 'center' });
      var tip = ruleText(a, b, op);
      txt(ctx, tip, cx, h * 0.82, { size: Math.min(w / 24, 14), color: '#8ef5c4', align: 'center' });
      txt(ctx, '选出数字和运算符，看结果怎么变', cx, 20, { size: Math.min(w / 26, 13), color: '#c7c3f0', align: 'center' });
    });
    function calc(x, y, o) {
      if (o === '+') return x + y;
      if (o === '−') return x - y;
      if (o === '×') return x * y;
      if (o === '÷') return y === 0 ? null : x / y;
      return 0;
    }
    function ruleText(x, y, o) {
      if (o === '÷' && y === 0) return '0 不能作除数！';
      if (o === '+' || o === '−') {
        if (o === '−') y = -y;
        return (x >= 0) === (y >= 0) ? '同号相加：取相同符号，绝对值相加' : '异号相加：取绝对值大的符号，大减小';
      }
      return (x >= 0) === (y >= 0) ? '同号得正，异号得负 → 这里是同号' : '同号得正，异号得负 → 这里是异号';
    }
    var ctl = ctlBar(box,
      '<div class="sim-btns">' +
      '<button class="sim-btn" data-op="+">+</button><button class="sim-btn" data-op="−">−</button>' +
      '<button class="sim-btn on" data-op="×">×</button><button class="sim-btn" data-op="÷">÷</button></div>' +
      '<input type="range" class="sim-range" min="-5" max="5" step="1" value="3" data-k="a">' +
      '<input type="range" class="sim-range" min="-5" max="5" step="1" value="-2" data-k="b">' +
      '<div class="sim-readout"></div>');
    var out = ctl.querySelector('.sim-readout');
    ctl.addEventListener('click', function (e) {
      var b2 = e.target.closest('[data-op]');
      if (!b2) return;
      op = b2.dataset.op;
      ctl.querySelectorAll('[data-op]').forEach(function (x) { x.classList.toggle('on', x === b2); });
      upd();
    });
    ctl.addEventListener('input', function (e) {
      var k = e.target.dataset.k;
      if (k === 'a') a = +e.target.value;
      if (k === 'b') b = +e.target.value;
      upd();
    });
    function upd() { out.innerHTML = 'a = <b>' + a + '</b>　b = <b>' + b + '</b>　运算：<b>' + op + '</b>'; }
    upd();
    var opsAuto = ['+', '−', '×', '÷'], oiAuto = 2;
    T.autoLoop(function () {
      oiAuto = (oiAuto + 1) % 4;
      var b = ctl.querySelector('[data-op="' + opsAuto[oiAuto] + '"]');
      if (b) b.click();
    }, 2600);
    return function () { st.dispose(); };
  });

  /* m3 同类项合并：方块阵列 + 一键合并 */
  T.register('m3', function (box) {
    var n1 = 3, n2 = 2, merged = false;
    var st = T.stage(box, function (ctx, w, h) {
      var cy = h * 0.46, S = Math.min(w / 11, 36), gap = 6;
      var total = merged ? n1 + n2 : n1 + n2 + 1;
      var totalW = total * (S + gap) - gap;
      var x0 = w / 2 - totalW / 2;
      for (var i = 0; i < n1 + n2; i++) {
        var x = x0 + i * (S + gap);
        var color = merged ? 'rgba(255,215,110,.85)' : (i < n1 ? 'rgba(124,108,255,.85)' : 'rgba(255,125,182,.85)');
        if (!merged && i >= n1) x += S + gap;
        rr(ctx, x, cy - S / 2, S, S, 8); ctx.fillStyle = color; ctx.fill();
        txt(ctx, 'x', x + S / 2, cy + 1, { size: S * 0.52, color: '#fff', align: 'center', weight: '900' });
      }
      var eq = n1 + 'x + ' + n2 + 'x' + (merged ? ' = ' + (n1 + n2) + 'x' : ' = ?');
      txt(ctx, eq, w / 2, h * 0.2, { size: Math.min(w / 12, 28), color: merged ? '#ffd76e' : '#fff', align: 'center' });
      txt(ctx, merged ? '同类项：系数相加，字母和指数不变' : '点“合并同类项”，把相同字母的方块并在一起', w / 2, h * 0.86, { size: Math.min(w / 26, 13), color: '#c7c3f0', align: 'center' });
    });
    var ctl = ctlBar(box,
      '<button class="sim-btn on" data-merge>合并同类项</button>' +
      '<input type="range" class="sim-range" min="1" max="6" value="3" data-k="n1">' +
      '<input type="range" class="sim-range" min="1" max="6" value="2" data-k="n2">' +
      '<div class="sim-readout"></div>');
    var out = ctl.querySelector('.sim-readout');
    ctl.addEventListener('click', function (e) {
      if (!e.target.closest('[data-merge]')) return;
      merged = true;
      ctl.querySelector('[data-merge]').classList.add('on');
      upd();
    });
    ctl.addEventListener('input', function (e) {
      var k = e.target.dataset.k;
      if (k === 'n1') n1 = +e.target.value;
      if (k === 'n2') n2 = +e.target.value;
      merged = false;
      ctl.querySelector('[data-merge]').classList.remove('on');
      upd();
    });
    function upd() { out.innerHTML = '紫 x 有 <b>' + n1 + '</b> 个，粉 x 有 <b>' + n2 + '</b> 个 → <b>' + (merged ? n1 + 'x + ' + n2 + 'x = ' + (n1 + n2) + 'x' : '点合并看看') + '</b>'; }
    upd();
    T.autoLoop(function () {
      var b = ctl.querySelector('[data-merge]');
      if (b && !merged) b.click();
    }, 1200);
    return function () { st.dispose(); };
  });

  /* m4 天平解方程：2x + 3 = 7，按钮同步操作两边 */
  T.register('m4', function (box) {
    var step = 0; // 0: 2x+3=7  1: 2x=4  2: x=2
    var st = T.stage(box, function (ctx, w, h) {
      var cx = w / 2, beamY = h * 0.26, beamW = Math.min(w * 0.7, 320);
      var left = ['2x + 3', '2x', 'x'][step], right = ['7', '4', '2'][step];
      line(ctx, cx, beamY, cx, h * 0.86, 'rgba(255,255,255,.35)', 3);
      line(ctx, cx - 46, h * 0.86, cx + 46, h * 0.86, 'rgba(255,255,255,.45)', 4);
      line(ctx, cx - beamW / 2, beamY, cx + beamW / 2, beamY, '#ffd76e', 5);
      dot(ctx, cx, beamY, 7, '#ffd76e', 12);
      [-beamW / 2, beamW / 2].forEach(function (dx, i) {
        var x = cx + dx;
        line(ctx, x, beamY, x, beamY + 40, 'rgba(255,255,255,.45)', 2);
        rr(ctx, x - 52, beamY + 40, 104, 44, 12);
        ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.5; ctx.stroke();
        txt(ctx, i ? right : left, x, beamY + 63, { size: 22, color: i ? '#8ef5c4' : '#a99cff', align: 'center', weight: '900' });
      });
      txt(ctx, '等式 = 天平', cx, h * 0.07, { size: 13, color: '#8a86b5', align: 'center' });
      var tips = ['两边同时 −3，天平仍然平衡', '两边同时 ÷2，天平仍然平衡', '解得 x = 2 ✓'];
      txt(ctx, tips[step], cx, h * 0.92, { size: Math.min(w / 24, 14), color: step === 2 ? '#ffd76e' : '#e8e6fb', align: 'center' });
    });
    var ctl = ctlBar(box,
      '<button class="sim-btn" data-s="1">两边同时 −3</button>' +
      '<button class="sim-btn" data-s="2">两边同时 ÷2</button>' +
      '<button class="sim-btn" data-r="1">重置</button>' +
      '<div class="sim-readout"></div>');
    var out = ctl.querySelector('.sim-readout');
    ctl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s],[data-r]');
      if (!b) return;
      if (b.dataset.r) step = 0;
      else step = Math.max(step, +b.dataset.s);
      upd();
    });
    function upd() {
      var eq = ['2x + 3 = 7', '2x = 4', 'x = 2'][step];
      out.innerHTML = '当前方程：<b>' + eq + '</b>　' + (step === 2 ? '🎉 解出来了！' : '→ 点右边按钮，两边一起变');
    }
    upd();
    var phase = 0;
    T.autoLoop(function () {
      if (phase === 0) { var b = ctl.querySelector('[data-s="1"]'); if (b) b.click(); phase = 1; }
      else if (phase === 1) { var b2 = ctl.querySelector('[data-s="2"]'); if (b2) b2.click(); phase = 2; }
      else { var r = ctl.querySelector('[data-r]'); if (r) r.click(); phase = 0; }
    }, 1700);
    return function () { st.dispose(); };
  });

  /* m5 行程相遇：时间滑块，甲乙相向而行 */
  T.register('m5', function (box) {
    var t = 0;
    var st = T.stage(box, function (ctx, w, h) {
      var y = h * 0.56, x1 = w * 0.12, x2 = w * 0.88;
      var dist = x2 - x1;
      var pa = Math.min(t * 4 / 60, 1), pb = Math.min(t * 6 / 60, 1);
      var ax = x1 + dist * pa, bx = x2 - dist * pb;
      line(ctx, x1 - 14, y, x2 + 14, y, 'rgba(255,255,255,.28)', 5);
      for (var i = 0; i <= 6; i++) { var gx = x1 + dist * i / 6; line(ctx, gx, y - 6, gx, y + 6, 'rgba(255,255,255,.22)', 1.5); }
      txt(ctx, 'A', x1 - 16, y, { size: 12, color: '#8a86b5', align: 'right' });
      txt(ctx, 'B', x2 + 16, y, { size: 12, color: '#8a86b5', align: 'left' });
      dot(ctx, ax, y, 12, '#8ef5c4', 14); txt(ctx, '甲', ax, y - 24, { size: 14, color: '#8ef5c4', align: 'center' });
      dot(ctx, bx, y, 12, '#ff9ec7', 14); txt(ctx, '乙', bx, y - 24, { size: 14, color: '#ff9ec7', align: 'center' });
      txt(ctx, '甲 4 km/h →', ax, y + 26, { size: 12, color: '#8ef5c4', align: 'center' });
      txt(ctx, '← 乙 6 km/h', bx, y + 26, { size: 12, color: '#ff9ec7', align: 'center' });
      var left = Math.max(0, 60 - t * 10);
      txt(ctx, '已过 ' + fmt(t) + ' 小时　两人相距 ' + fmt(left) + ' km', w / 2, h * 0.14, { size: Math.min(w / 22, 16), color: '#ffd76e', align: 'center' });
      if (t >= 6) txt(ctx, '🎯 相遇！路程和 60 = (4 + 6) × 6', w / 2, h * 0.88, { size: Math.min(w / 24, 15), color: '#ffd76e', align: 'center' });
      else txt(ctx, '相遇时间 = 总路程 ÷ 速度和 = 60 ÷ (4 + 6)', w / 2, h * 0.88, { size: Math.min(w / 28, 13), color: '#c7c3f0', align: 'center' });
      if (t > 5.95) { ctx.save(); ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc((ax + bx) / 2, y, 26, 0, Math.PI * 2); ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
    });
    var ctl = ctlBar(box, '<input type="range" class="sim-range" min="0" max="6" step="0.1" value="0"><div class="sim-readout"></div>');
    var range = ctl.querySelector('.sim-range'), out = ctl.querySelector('.sim-readout');
    function upd() { t = parseFloat(range.value); out.innerHTML = 't = <b>' + fmt(t) + '</b> 小时　甲走了 <b>' + fmt(t * 4) + '</b> km　乙走了 <b>' + fmt(t * 6) + '</b> km'; }
    range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });

  /* m6 角度拖拽：调角看余角补角 */
  T.register('m6', function (box) {
    var ang = 35;
    var st = T.stage(box, function (ctx, w, h) {
      var vx = w * 0.3, vy = h * 0.72, L = Math.min(w * 0.42, h * 0.62);
      var rad = -ang * Math.PI / 180;
      line(ctx, vx, vy, vx + L, vy, '#c7c3f0', 3);
      line(ctx, vx, vy, vx + Math.cos(rad) * L, vy + Math.sin(rad) * L, '#ffd76e', 4);
      dot(ctx, vx, vy, 6, '#fff');
      txt(ctx, 'O', vx - 16, vy + 14, { size: 14, align: 'center' });
      txt(ctx, 'A', vx + L + 14, vy, { size: 14, align: 'center' });
      txt(ctx, 'B', vx + Math.cos(rad) * L + 8, vy + Math.sin(rad) * L - 10, { size: 14, align: 'center', color: '#ffd76e' });
      ctx.save(); ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(vx, vy, 34, rad, 0); ctx.stroke(); ctx.restore();
      txt(ctx, '∠AOB = ' + ang + '°', vx + 76, vy - 44, { size: Math.min(w / 18, 20), color: '#ffd76e', align: 'left' });
      var rx = w * 0.62;
      if (ang < 90) txt(ctx, '余角 = 90° − ' + ang + '° = ' + (90 - ang) + '°', rx, h * 0.28, { size: Math.min(w / 22, 17), color: '#8ef5c4', align: 'left' });
      else txt(ctx, '这个角没有余角（≥90°）', rx, h * 0.28, { size: Math.min(w / 26, 14), color: '#8a86b5', align: 'left' });
      txt(ctx, '补角 = 180° − ' + ang + '° = ' + (180 - ang) + '°', rx, h * 0.44, { size: Math.min(w / 22, 17), color: '#a99cff', align: 'left' });
    });
    var ctl = ctlBar(box, '<input type="range" class="sim-range" min="0" max="180" step="5" value="35"><div class="sim-readout"></div>');
    var range = ctl.querySelector('.sim-range'), out = ctl.querySelector('.sim-readout');
    function upd() { ang = +range.value; out.innerHTML = '∠AOB = <b>' + ang + '°</b>　余角：<b>' + (ang < 90 ? (90 - ang) + '°' : '无') + '</b>　补角：<b>' + (180 - ang) + '°</b>'; }
    range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });
})();
