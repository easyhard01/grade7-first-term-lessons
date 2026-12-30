/* ===== 生物 8 个专属互动演示 ===== */
(function () {
  'use strict';
  var T = window.Sims, txt = T.txt, line = T.line, dot = T.dot, rr = T.rr;
  var C = { green: '#52e0a4', lime: '#b8f36b', gold: '#ffd76e', blue: '#67c7ff', pink: '#ff8fb8', purple: '#b79cff', red: '#ff7d8d' };

  function emoji(ctx, s, x, y, size) {
    ctx.save(); ctx.font = size + 'px "Segoe UI Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); ctx.restore();
  }
  function rangeCtl(box, min, max, value) {
    var ctl = T.controls(box, '<input type="range" class="sim-range" min="' + min + '" max="' + max + '" step="1" value="' + value + '"><div class="sim-readout"></div>');
    return { ctl: ctl, range: ctl.querySelector('input'), out: ctl.querySelector('.sim-readout') };
  }

  /* b1 显微镜：物镜切换，放大倍数与视野变化 */
  T.register('b1', function (box) {
    var idx = 1, objectives = [4, 10, 40], eye = 10;
    var rc = rangeCtl(box, 0, 2, 1);
    var st = T.stage(box, function (ctx, w, h, t) {
      var obj = objectives[idx], total = eye * obj;
      var mx = w < 480 ? w * 0.25 : w * 0.28, my = h * 0.53;
      txt(ctx, '显微镜', mx, 24, { size: 13, color: '#c7c3f0', align: 'center' });
      // 镜臂、镜筒、载物台、反光镜
      ctx.save(); ctx.strokeStyle = C.blue; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.shadowColor = C.blue; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.moveTo(mx + 10, my - 92); ctx.quadraticCurveTo(mx + 72, my - 30, mx + 10, my + 72); ctx.stroke();
      ctx.restore();
      line(ctx, mx - 4, my - 100, mx - 4, my - 38, '#dfe8ff', 13);
      line(ctx, mx - 4, my - 42, mx - 4, my - 12, obj === 40 ? C.gold : C.green, 18);
      line(ctx, mx - 4, my + 10, mx - 66, my + 10, '#aab7df', 8);
      line(ctx, mx - 42, my + 44, mx + 34, my + 44, '#aab7df', 8);
      ctx.save(); ctx.fillStyle = 'rgba(255,215,110,.25)'; ctx.strokeStyle = C.gold; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(mx - 4, my + 66, 27, 12, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      txt(ctx, obj + '× 物镜', mx, my - 4, { size: 12, color: C.gold, align: 'center' });
      // 视野
      var fx = w < 480 ? w * 0.73 : w * 0.72, fy = h * 0.48, R = Math.min(w * 0.19, h * 0.31, 82);
      ctx.save(); ctx.beginPath(); ctx.arc(fx, fy, R, 0, Math.PI * 2); ctx.fillStyle = 'rgba(9,20,28,.92)'; ctx.fill(); ctx.clip();
      var n = idx === 0 ? 18 : idx === 1 ? 10 : 5;
      for (var i = 0; i < n; i++) {
        var ang = i * 2.399, rad = R * 0.72 * Math.sqrt((i + 1) / n);
        var x = fx + Math.cos(ang) * rad, y = fy + Math.sin(ang) * rad;
        var cr = (idx === 0 ? 5 : idx === 1 ? 8 : 13) + Math.sin(t * 2 + i) * 0.7;
        ctx.beginPath(); ctx.ellipse(x, y, cr * 1.25, cr, ang, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 ? 'rgba(82,224,164,.28)' : 'rgba(184,243,107,.35)'; ctx.fill();
        ctx.strokeStyle = C.green; ctx.lineWidth = 1.5; ctx.stroke();
        dot(ctx, x, y, 2, C.gold, 5);
      }
      ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.arc(fx, fy, R, 0, Math.PI * 2); ctx.strokeStyle = C.green; ctx.lineWidth = 3; ctx.shadowColor = C.green; ctx.shadowBlur = 16; ctx.stroke(); ctx.restore();
      txt(ctx, total + '×', fx, fy - R - 18, { size: 26, color: C.gold, align: 'center' });
      txt(ctx, '视野细胞：少 → 大', fx, fy + R + 20, { size: 12, color: '#c7c3f0', align: 'center' });
      txt(ctx, '放大倍数 = 目镜 10× × 物镜 ' + obj + '×', w / 2, h - 18, { size: Math.min(14, w / 28), color: C.green, align: 'center' });
    });
    function upd() {
      idx = +rc.range.value;
      rc.out.innerHTML = '物镜 <b>' + objectives[idx] + '×</b>　总放大 <b>' + (eye * objectives[idx]) + '×</b>　放大越大，细胞越大、数目越少';
    }
    rc.range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });

  /* b2 动植物细胞：结构对比 */
  T.register('b2', function (box) {
    var kind = 0;
    var ctl = T.controls(box, '<div class="sim-tiles"><button class="sim-tile sm on" data-k="0">动物细胞</button><button class="sim-tile sm" data-k="1">植物细胞</button></div><div class="sim-readout"></div>');
    var out = ctl.querySelector('.sim-readout');
    var st = T.stage(box, function (ctx, w, h, t) {
      var cx = w / 2, cy = h * 0.48, rx = Math.min(w * 0.31, 145), ry = Math.min(h * 0.32, 92);
      var plant = kind === 1;
      ctx.save(); ctx.shadowColor = plant ? C.green : C.pink; ctx.shadowBlur = 22;
      ctx.fillStyle = plant ? 'rgba(82,224,164,.13)' : 'rgba(255,143,184,.13)';
      ctx.strokeStyle = plant ? C.green : C.pink; ctx.lineWidth = plant ? 8 : 3;
      ctx.beginPath();
      if (plant) ctx.roundRect ? ctx.roundRect(cx - rx, cy - ry, rx * 2, ry * 2, 22) : ctx.rect(cx - rx, cy - ry, rx * 2, ry * 2);
      else ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke(); ctx.restore();
      // 细胞核
      dot(ctx, cx - rx * 0.25, cy - ry * 0.1, Math.min(22, rx * 0.17), C.purple, 18);
      txt(ctx, '细胞核', cx - rx * 0.25, cy - ry * 0.1, { size: 11, color: '#fff', align: 'center' });
      // 线粒体
      for (var i = 0; i < 3; i++) {
        var x = cx + rx * (0.25 + i * 0.15), y = cy + ry * (0.35 - i * 0.35);
        ctx.save(); ctx.translate(x, y); ctx.rotate(-0.4 + i * 0.4); ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.shadowColor = C.gold; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.ellipse(0, 0, 16, 8, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-3, -6, 2, 0); ctx.quadraticCurveTo(6, 5, 10, 0); ctx.stroke(); ctx.restore();
      }
      txt(ctx, '线粒体', cx + rx * 0.58, cy + ry * 0.5, { size: 11, color: C.gold, align: 'center' });
      if (plant) {
        // 液泡
        ctx.save(); ctx.fillStyle = 'rgba(103,199,255,.16)'; ctx.strokeStyle = C.blue; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(cx + rx * 0.22, cy + ry * 0.05, rx * 0.32, ry * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        txt(ctx, '液泡', cx + rx * 0.24, cy + ry * 0.05, { size: 12, color: C.blue, align: 'center' });
        // 叶绿体
        for (var j = 0; j < 5; j++) {
          var a = j * 1.26 + t * 0.08, gx = cx + Math.cos(a) * rx * 0.72, gy = cy + Math.sin(a) * ry * 0.7;
          ctx.save(); ctx.translate(gx, gy); ctx.rotate(a); ctx.fillStyle = C.lime; ctx.shadowColor = C.lime; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.ellipse(0, 0, 13, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        txt(ctx, '叶绿体', cx - rx * 0.68, cy + ry * 0.68, { size: 11, color: C.lime, align: 'center' });
        txt(ctx, '细胞壁（支持保护）', cx, cy - ry - 18, { size: 13, color: C.green, align: 'center' });
      } else {
        txt(ctx, '细胞膜', cx, cy - ry - 18, { size: 13, color: C.pink, align: 'center' });
      }
      txt(ctx, plant ? '植物特有：细胞壁、液泡；绿色部分可有叶绿体' : '动物细胞：细胞膜、细胞质、细胞核、线粒体', cx, h - 18, { size: Math.min(13, w / 29), color: '#c7c3f0', align: 'center' });
    });
    ctl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]'); if (!b) return;
      kind = +b.dataset.k;
      ctl.querySelectorAll('[data-k]').forEach(function (x) { x.classList.toggle('on', x === b); });
      out.textContent = kind ? '植物细胞：都有细胞膜、细胞质、细胞核、线粒体；绿色部分还有叶绿体，成熟植物细胞常有大液泡。' : '动物细胞：没有细胞壁、叶绿体和大液泡；动植物细胞都有线粒体。';
    });
    out.textContent = '动植物细胞共有的能量转换器：线粒体。';
    T.autoLoop(function () { var b = ctl.querySelector('[data-k="' + (kind ? 0 : 1) + '"]'); if (b) b.click(); }, 2800);
    return function () { st.dispose(); };
  });

  /* b3 结构层次 */
  T.register('b3', function (box) {
    var idx = 0, data = [
      { n: '细胞', e: '🔬', d: '细胞是生物体结构和功能的基本单位' },
      { n: '组织', e: '🧫', d: '细胞分化形成形态相似、功能相同的细胞群' },
      { n: '器官', e: '🍃', d: '不同组织按一定次序结合，构成器官' },
      { n: '系统', e: '🫀', d: '能够共同完成一种或几种生理功能的多个器官组成系统' },
      { n: '动物体', e: '🧍', d: '动物体：细胞→组织→器官→系统→动物体' }
    ];
    var rc = rangeCtl(box, 0, 4, 0);
    var st = T.stage(box, function (ctx, w, h, t) {
      var y = h * 0.43, gap = w / 5;
      data.forEach(function (it, i) {
        var x = gap * (i + 0.5), on = i === idx;
        if (i < 4) line(ctx, x + 28, y, x + gap - 28, y, 'rgba(150,160,220,.35)', 2, [5, 5]);
        ctx.save(); ctx.globalAlpha = on ? 1 : 0.55;
        ctx.beginPath(); ctx.arc(x, y, on ? 42 + Math.sin(t * 3) * 3 : 34, 0, Math.PI * 2);
        ctx.fillStyle = on ? 'rgba(82,224,164,.18)' : 'rgba(124,108,255,.1)'; ctx.fill();
        ctx.strokeStyle = on ? C.green : '#65618f'; ctx.lineWidth = on ? 3 : 1.5;
        if (on) { ctx.shadowColor = C.green; ctx.shadowBlur = 18; } ctx.stroke(); ctx.restore();
        emoji(ctx, it.e, x, y - 3, on ? 34 : 27);
        txt(ctx, it.n, x, y + 58, { size: on ? 16 : 13, color: on ? C.gold : '#a9a6d8', align: 'center' });
      });
      var words = w < 520 ? 12 : 14;
      txt(ctx, data[idx].d, w / 2, h * 0.78, { size: words, color: '#e8e6ff', align: 'center', weight: '700' });
      txt(ctx, '植物体没有“系统”这一层次：细胞→组织→器官→植物体', w / 2, h - 20, { size: Math.min(12, w / 31), color: C.green, align: 'center' });
    });
    function upd() { idx = +rc.range.value; rc.out.innerHTML = '<b>' + data[idx].n + '</b>：' + data[idx].d; }
    rc.range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });

  /* b4 植物类群 */
  T.register('b4', function (box) {
    var idx = 0, data = [
      { n: '藻类', e: '🌊', ex: '海带、水绵', key: '没有根、茎、叶的分化；大多生活在水中', c: C.blue },
      { n: '苔藓植物', e: '🌱', ex: '葫芦藓', key: '有类似茎、叶的结构，根为假根；可监测空气污染', c: C.green },
      { n: '蕨类植物', e: '🌿', ex: '肾蕨、满江红', key: '有根、茎、叶和输导组织；用孢子繁殖', c: C.lime },
      { n: '裸子植物', e: '🌲', ex: '松、杉、柏、银杏', key: '种子裸露，外面没有果皮包被', c: C.gold },
      { n: '被子植物', e: '🌸', ex: '桃、李、水稻', key: '种子外有果皮包被；绿色开花植物', c: C.pink }
    ];
    var rc = rangeCtl(box, 0, 4, 0);
    var st = T.stage(box, function (ctx, w, h, t) {
      var d = data[idx], cx = w / 2;
      ctx.save(); ctx.globalAlpha = 0.16; dot(ctx, cx, h * 0.42, 90 + Math.sin(t * 2) * 6, d.c, 40); ctx.restore();
      emoji(ctx, d.e, cx, h * 0.4, Math.min(w * 0.25, 86));
      txt(ctx, d.n, cx, h * 0.67, { size: 26, color: d.c, align: 'center' });
      txt(ctx, '代表：' + d.ex, cx, h * 0.77, { size: 14, color: '#fff', align: 'center' });
      txt(ctx, d.key, cx, h * 0.87, { size: Math.min(13.5, w / 29), color: '#c7c3f0', align: 'center' });
    });
    function upd() { idx = +rc.range.value; rc.out.innerHTML = '<b style="color:' + data[idx].c + '">' + data[idx].n + '</b>：' + data[idx].key; }
    rc.range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });

  /* b5 动物类群转盘 */
  T.register('b5', function (box) {
    var data = [
      { n: '腔肠动物', e: '🪼', key: '身体辐射对称，有口无肛门；水螅、水母' },
      { n: '扁形动物', e: '🪱', key: '身体两侧对称，背腹扁平，有口无肛门；涡虫' },
      { n: '线形动物', e: '〰️', key: '身体细长呈圆柱形，有口有肛门；蛔虫' },
      { n: '环节动物', e: '🪱', key: '身体分节，靠刚毛或疣足运动；蚯蚓、沙蚕' },
      { n: '软体动物', e: '🐌', key: '柔软身体表面有外套膜，大多有贝壳；蜗牛、河蚌' },
      { n: '节肢动物', e: '🦗', key: '体表有外骨骼，身体和附肢分节；昆虫、虾、蜘蛛' },
      { n: '鱼类', e: '🐟', key: '生活在水中，用鳃呼吸，用鳍游泳' },
      { n: '两栖动物', e: '🐸', key: '幼体用鳃，成体主要用肺，皮肤辅助呼吸' },
      { n: '爬行动物', e: '🦎', key: '体表有角质鳞片或甲，用肺呼吸，陆地产卵' },
      { n: '鸟类', e: '🦅', key: '体表覆羽，前肢变翼，有喙无齿，气囊辅助肺呼吸' },
      { n: '哺乳动物', e: '🐰', key: '体表被毛，胎生哺乳，牙齿有门齿、犬齿、臼齿分化' }
    ];
    var rc = rangeCtl(box, 0, data.length - 1, 0);
    var idx = 0;
    var st = T.stage(box, function (ctx, w, h) {
      var d = data[idx], cx = w / 2;
      txt(ctx, idx < 6 ? '无脊椎动物' : '脊椎动物', cx, 26, { size: 13, color: idx < 6 ? C.gold : C.green, align: 'center' });
      emoji(ctx, d.e, cx, h * 0.38, Math.min(w * 0.23, 76));
      txt(ctx, d.n, cx, h * 0.61, { size: 25, color: C.gold, align: 'center' });
      txt(ctx, d.key, cx, h * 0.74, { size: Math.min(14, w / 28), color: '#e8e6ff', align: 'center' });
      txt(ctx, '拖动滑块，按进化顺序认识 11 类动物', cx, h - 18, { size: 12, color: '#8a86b5', align: 'center' });
    });
    function upd() { idx = +rc.range.value; rc.out.textContent = data[idx].n + '：' + data[idx].key; }
    rc.range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });

  /* b6 微生物：细菌、真菌、病毒 */
  T.register('b6', function (box) {
    var idx = 0, data = [
      { n: '细菌', e: '🦠', c: C.gold, key: '单细胞；有细胞壁、细胞膜、细胞质，没有成形细胞核；分裂生殖' },
      { n: '真菌', e: '🍄', c: C.green, key: '有成形细胞核；酵母菌单细胞，霉菌、蘑菇多细胞；孢子生殖' },
      { n: '病毒', e: '🧬', c: C.pink, key: '没有细胞结构，由蛋白质外壳和内部遗传物质组成；只能寄生在活细胞内' }
    ];
    var rc = rangeCtl(box, 0, 2, 0);
    var st = T.stage(box, function (ctx, w, h, t) {
      var d = data[idx], cx = w / 2, cy = h * 0.42;
      ctx.save(); ctx.shadowColor = d.c; ctx.shadowBlur = 22; ctx.strokeStyle = d.c; ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 3;
      if (idx === 0) {
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - 85, cy - 32, 170, 64, 32) : ctx.rect(cx - 85, cy - 32, 170, 64); ctx.fill(); ctx.stroke();
        for (var i = 0; i < 4; i++) dot(ctx, cx - 48 + i * 30, cy + Math.sin(t * 3 + i) * 8, 5, d.c, 10);
      } else if (idx === 1) {
        emoji(ctx, '🍄', cx, cy, 82);
      } else {
        ctx.beginPath(); ctx.arc(cx, cy, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        for (var j = 0; j < 12; j++) {
          var a = j / 12 * Math.PI * 2;
          line(ctx, cx + Math.cos(a) * 48, cy + Math.sin(a) * 48, cx + Math.cos(a) * 68, cy + Math.sin(a) * 68, d.c, 3);
          dot(ctx, cx + Math.cos(a) * 70, cy + Math.sin(a) * 70, 4, d.c, 8);
        }
      }
      ctx.restore();
      txt(ctx, d.n, cx, h * 0.67, { size: 25, color: d.c, align: 'center' });
      txt(ctx, d.key, cx, h * 0.8, { size: Math.min(13.5, w / 29), color: '#e8e6ff', align: 'center' });
    });
    function upd() { idx = +rc.range.value; rc.out.innerHTML = '<b>' + data[idx].n + '</b>：' + data[idx].key; }
    rc.range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });

  /* b7 分类阶梯 */
  T.register('b7', function (box) {
    var levels = ['界', '门', '纲', '目', '科', '属', '种'];
    var names = ['动物界', '脊索动物门', '哺乳纲', '食肉目', '犬科', '犬属', '狼'];
    var rc = rangeCtl(box, 0, 6, 0);
    var idx = 0;
    var st = T.stage(box, function (ctx, w, h) {
      var cx = w / 2, startY = 50;
      levels.forEach(function (lv, i) {
        var on = i === idx, bw = Math.min(w * 0.78, 300) * (1 - i * 0.055), y = startY + i * Math.min(35, (h - 90) / 7);
        ctx.save(); ctx.fillStyle = on ? 'rgba(255,215,110,.2)' : 'rgba(124,108,255,.08)'; ctx.strokeStyle = on ? C.gold : '#5d5985'; ctx.lineWidth = on ? 2.5 : 1;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - bw / 2, y - 13, bw, 27, 8) : ctx.rect(cx - bw / 2, y - 13, bw, 27); ctx.fill(); ctx.stroke(); ctx.restore();
        txt(ctx, lv + ' · ' + names[i], cx, y, { size: on ? 14 : 12, color: on ? C.gold : '#a9a6d8', align: 'center' });
      });
      txt(ctx, '分类单位越小 → 共同特征越多、亲缘关系越近、物种数目越少', cx, h - 18, { size: Math.min(12.5, w / 30), color: C.green, align: 'center' });
    });
    var idx = 0;
    function upd() { idx = +rc.range.value; rc.out.innerHTML = '当前：<b>' + levels[idx] + ' · ' + names[idx] + '</b>；种是最基本的分类单位。'; }
    rc.range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });

  /* b8 鼠妇实验：光照是唯一变量 */
  T.register('b8', function (box) {
    var rc = rangeCtl(box, 0, 10, 0);
    var st = T.stage(box, function (ctx, w, h) {
      var time = +rc.range.value, cx = w / 2, y = h * 0.43, bw = Math.min(w * 0.82, 360), bh = 120;
      var x0 = cx - bw / 2;
      ctx.save(); ctx.fillStyle = 'rgba(255,215,110,.16)'; ctx.fillRect(x0, y - bh / 2, bw / 2, bh);
      ctx.fillStyle = 'rgba(20,22,40,.75)'; ctx.fillRect(x0 + bw / 2, y - bh / 2, bw / 2, bh);
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.strokeRect(x0, y - bh / 2, bw, bh); ctx.restore();
      txt(ctx, '明亮区', x0 + bw / 4, y - bh / 2 - 18, { size: 13, color: C.gold, align: 'center' });
      txt(ctx, '阴暗区', x0 + bw * 3 / 4, y - bh / 2 - 18, { size: 13, color: C.purple, align: 'center' });
      for (var i = 0; i < 10; i++) {
        var targetDark = i < 9, f = Math.min(1, time / 10);
        var startX = x0 + 25 + (i % 5) * 28, startY = y - 35 + Math.floor(i / 5) * 62;
        var endX = x0 + bw / 2 + 25 + (i % 4) * 34, endY = y - 35 + Math.floor(i / 4) * 62;
        var x = targetDark ? startX + (endX - startX) * f : startX;
        var yy = targetDark ? startY + (endY - startY) * f : startY + 8;
        // 鼠妇：背腹扁平、身体分节，不能画成蚂蚁
        ctx.save(); ctx.translate(x, yy); ctx.rotate(i * 0.7);
        ctx.fillStyle = '#a99bff'; ctx.strokeStyle = '#ded8ff'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        for (var s = -2; s <= 2; s++) line(ctx, s * 3, -5, s * 3, 5, 'rgba(30,25,70,.7)', 1);
        ctx.restore();
      }
      var dark = Math.round(9 * time / 10), light = 10 - dark;
      txt(ctx, '明亮 ' + light + ' 只　｜　阴暗 ' + dark + ' 只', cx, y + bh / 2 + 30, { size: 17, color: C.gold, align: 'center' });
      txt(ctx, '单一变量：光照；用 10 只鼠妇、重复实验取平均值；结束后放回自然', cx, h - 18, { size: Math.min(12, w / 31), color: '#c7c3f0', align: 'center' });
    });
    rc.out.innerHTML = '拖动时间：鼠妇逐渐爬向阴暗环境。结论：光会影响鼠妇的分布。';
    return function () { st.dispose(); };
  });

  /* b9 植物三大生理作用：光合 / 呼吸 / 蒸腾 */
  T.register('b9', function (box) {
    var idx = 0, data = [
      { n: '光合作用', c: C.green, formula: '二氧化碳 + 水 —光能/叶绿体→ 有机物（储存能量）+ 氧气', key: '制造有机物、储存能量；实质：合成有机物，储存能量' },
      { n: '呼吸作用', c: C.gold, formula: '有机物 + 氧气 → 二氧化碳 + 水 + 能量', key: '活细胞的线粒体中进行；有光无光都能进行，实质：分解有机物，释放能量' },
      { n: '蒸腾作用', c: C.blue, formula: '水主要通过叶片的气孔以水蒸气形式散失', key: '促进水和无机盐运输、降低叶面温度、参与生物圈水循环' }
    ];
    var rc = rangeCtl(box, 0, 2, 0);
    var st = T.stage(box, function (ctx, w, h, t) {
      var d = data[idx], cx = w / 2, cy = h * 0.43;
      // 太阳/月亮氛围
      if (idx === 0) { ctx.save(); ctx.globalAlpha = 0.8; dot(ctx, w * 0.15, 48, 18, C.gold, 24); ctx.restore(); }
      // 叶片
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.12);
      ctx.beginPath(); ctx.moveTo(0, -76); ctx.bezierCurveTo(105, -55, 112, 48, 0, 82); ctx.bezierCurveTo(-112, 48, -105, -55, 0, -76);
      ctx.fillStyle = 'rgba(82,224,164,.18)'; ctx.fill(); ctx.strokeStyle = d.c; ctx.lineWidth = 3; ctx.shadowColor = d.c; ctx.shadowBlur = 18; ctx.stroke();
      line(ctx, 0, -66, 0, 72, d.c, 2.5);
      for (var i = -2; i <= 2; i++) line(ctx, 0, i * 24, i < 0 ? 48 : -48, i * 24 - 18, 'rgba(184,243,107,.55)', 1.5);
      ctx.restore();
      emoji(ctx, idx === 0 ? '☀️' : idx === 1 ? '🔋' : '💧', cx, cy, 42);
      txt(ctx, d.n, cx, h * 0.69, { size: 25, color: d.c, align: 'center' });
      txt(ctx, d.formula, cx, h * 0.79, { size: Math.min(13, w / 31), color: '#fff', align: 'center' });
      txt(ctx, d.key, cx, h * 0.89, { size: Math.min(12.5, w / 32), color: '#c7c3f0', align: 'center' });
    });
    function upd() { idx = +rc.range.value; rc.out.innerHTML = '<b>' + data[idx].n + '</b>：' + data[idx].key; }
    rc.range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });

  /* b10 生态系统：生产者、消费者、分解者与非生物部分 */
  T.register('b10', function (box) {
    var idx = 0, data = [
      { n: '非生物部分', e: '☀️', key: '阳光、空气、水、温度、土壤等，为生物提供物质和能量' },
      { n: '生产者', e: '🌿', key: '主要是绿色植物，能通过光合作用制造有机物' },
      { n: '消费者', e: '🐰', key: '动物不能自己制造有机物，直接或间接以植物为食' },
      { n: '分解者', e: '🍄', key: '细菌和真菌把动植物遗体中的有机物分解成无机物，供植物重新利用' }
    ];
    var rc = rangeCtl(box, 0, 3, 0);
    var st = T.stage(box, function (ctx, w, h) {
      var d = data[idx], cx = w / 2;
      // 食物链光带
      txt(ctx, '草 → 兔 → 狐', cx, 42, { size: 20, color: C.gold, align: 'center' });
      txt(ctx, '生产者 → 初级消费者 → 次级消费者', cx, 68, { size: 12, color: '#a9a6d8', align: 'center' });
      emoji(ctx, d.e, cx, h * 0.43, Math.min(w * 0.25, 82));
      txt(ctx, d.n, cx, h * 0.67, { size: 25, color: C.green, align: 'center' });
      txt(ctx, d.key, cx, h * 0.79, { size: Math.min(13.5, w / 29), color: '#e8e6ff', align: 'center' });
      txt(ctx, '食物链从生产者开始；箭头指向捕食者；分解者不写入食物链', cx, h - 18, { size: Math.min(12, w / 31), color: C.blue, align: 'center' });
    });
    function upd() { idx = +rc.range.value; rc.out.innerHTML = '<b>' + data[idx].n + '</b>：' + data[idx].key; }
    rc.range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });
})();
