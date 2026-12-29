/* ===== 地理 6 个专属互动仿真 ===== */
(function () {
  'use strict';
  var T = window.Sims, txt = T.txt, line = T.line, dot = T.dot, rr = T.rr;

  /* g1 经纬网：拖经纬度看位置 / 半球 / 纬度带 */
  T.register('g1', function (box) {
    var lon = 116, lat = 39;
    var st = T.stage(box, function (ctx, w, h) {
      var x0 = w * 0.1, x1 = w * 0.9, y0 = h * 0.16, y1 = h * 0.86;
      var gw = x1 - x0, gh = y1 - y0;
      // 网格
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1;
      for (var i = -6; i <= 6; i++) {
        var gx = x0 + gw * (i + 6) / 12;
        ctx.beginPath(); ctx.moveTo(gx, y0); ctx.lineTo(gx, y1); ctx.stroke();
      }
      for (var j = -3; j <= 3; j++) {
        var gy = y0 + gh * (j + 3) / 6;
        ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x1, gy); ctx.stroke();
      }
      ctx.restore();
      // 赤道 / 0°经线
      line(ctx, x0, y0 + gh / 2, x1, y0 + gh / 2, 'rgba(255,215,110,.55)', 2);
      line(ctx, x0 + gw / 2, y0, x0 + gw / 2, y1, 'rgba(142,245,196,.45)', 2);
      // 20°W、160°E
      var x20w = x0 + gw * (-20 + 180) / 360, x160e = x0 + gw * (160 + 180) / 360;
      line(ctx, x20w, y0, x20w, y1, 'rgba(255,126,182,.55)', 1.5, [5, 4]);
      line(ctx, x160e, y0, x160e, y1, 'rgba(255,126,182,.55)', 1.5, [5, 4]);
      txt(ctx, '20°W', x20w, y0 - 10, { size: 11, color: '#ff7eb6', align: 'center' });
      txt(ctx, '160°E', x160e, y0 - 10, { size: 11, color: '#ff7eb6', align: 'center' });
      txt(ctx, '赤道 0°', x0 + 4, y0 + gh / 2 - 12, { size: 11, color: '#ffd76e' });
      // 点
      var px = x0 + gw * (lon + 180) / 360, py = y0 + gh * (90 - lat) / 180;
      dot(ctx, px, py, 9, '#ffd76e', 18);
      txt(ctx, '（' + Math.abs(lon) + '°' + (lon >= 0 ? 'E' : 'W') + '，' + Math.abs(lat) + '°' + (lat >= 0 ? 'N' : 'S') + '）', px, py - 24, { size: 13, color: '#ffd76e', align: 'center' });
      // 信息
      var hemi = (lon > 20 && lon < 160) ? '东半球' : '西半球';
      if (lon >= 160 || lon <= -20) hemi = '西半球'; else hemi = '东半球';
      var nsh = lat >= 0 ? '北半球' : '南半球';
      var zone = Math.abs(lat) < 30 ? '低纬度' : Math.abs(lat) < 60 ? '中纬度' : '高纬度';
      txt(ctx, hemi + ' · ' + nsh + ' · ' + zone, w / 2, h * 0.07, { size: Math.min(w / 22, 16), color: '#8ef5c4', align: 'center' });
    });
    var ctl = T.controls(box,
      '<input type="range" class="sim-range" min="-180" max="180" step="5" value="116" data-k="lon">' +
      '<input type="range" class="sim-range" min="-90" max="90" step="5" value="39" data-k="lat">' +
      '<div class="sim-readout"></div>');
    var out = ctl.querySelector('.sim-readout');
    ctl.addEventListener('input', function (e) {
      var k = e.target.dataset.k;
      if (k === 'lon') lon = +e.target.value;
      if (k === 'lat') lat = +e.target.value;
      upd();
    });
    function upd() {
      var hemi = (lon >= 160 || lon <= -20) ? '西半球' : '东半球';
      var nsh = lat >= 0 ? '北半球' : '南半球';
      var zone = Math.abs(lat) < 30 ? '低纬度' : Math.abs(lat) < 60 ? '中纬度' : '高纬度';
      out.innerHTML = '经度 <b>' + lon + '°</b>　纬度 <b>' + lat + '°</b>　→ <b>' + hemi + ' · ' + nsh + ' · ' + zone + '</b>';
    }
    upd();
    return function () { st.dispose(); };
  });

  /* g2 地球公转：拖角度看节气、直射点、昼夜长短 */
  T.register('g2', function (box) {
    var deg = 0; // 0 春分 90 夏至 180 秋分 270 冬至
    var st = T.stage(box, function (ctx, w, h) {
      var cx = w / 2, cy = h * 0.5, rx = Math.min(w * 0.34, 190), ry = Math.min(h * 0.3, 84);
      dot(ctx, cx, cy, 22, '#ffd76e', 40);
      txt(ctx, '太阳', cx, cy + 36, { size: 12, color: '#ffd76e', align: 'center' });
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      // 节气点（按逆时针：春分上，夏至上…）简化：以 deg 0 在上
      var marks = [{ a: 0, n: '春分' }, { a: 90, n: '夏至' }, { a: 180, n: '秋分' }, { a: 270, n: '冬至' }];
      marks.forEach(function (m) {
        var th = (-Math.PI / 2) - m.a * Math.PI / 180;
        var x = cx + Math.cos(th) * rx, y = cy + Math.sin(th) * ry;
        dot(ctx, x, y, 3.5, 'rgba(255,255,255,.4)');
        txt(ctx, m.n, x, y - 14, { size: 11, color: '#c7c3f0', align: 'center' });
      });
      var th2 = (-Math.PI / 2) - deg * Math.PI / 180;
      var ex = cx + Math.cos(th2) * rx, ey = cy + Math.sin(th2) * ry;
      dot(ctx, ex, ey, 11, '#5aa7ff', 16);
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(-0.35); line(ctx, 0, -17, 0, 17, 'rgba(255,255,255,.7)', 2); ctx.restore();
      reText(ctx, w, h, deg);
    });
    function reText(ctx, w, h, d) {
      var names = ['春分', '夏至', '秋分', '冬至'];
      var idx = Math.round(d / 90) % 4;
      var date = ['3 月 21 日前后', '6 月 22 日前后', '9 月 23 日前后', '12 月 22 日前后'][idx];
      var direct = ['赤道', '北回归线', '赤道', '南回归线'][idx];
      var day = ['昼夜平分', '北半球昼最长', '昼夜平分', '北半球昼最短'][idx];
      txt(ctx, names[idx] + ' · ' + date + ' · 直射' + direct + ' · ' + day, w / 2, h * 0.08, { size: Math.min(w / 24, 14), color: '#ffd76e', align: 'center' });
      txt(ctx, '公转产生：四季变化 · 五带划分', w / 2, h * 0.93, { size: Math.min(w / 30, 12), color: '#c7c3f0', align: 'center' });
    }
    var ctl = T.controls(box, '<input type="range" class="sim-range" min="0" max="359" step="1" value="0"><div class="sim-readout"></div>');
    var range = ctl.querySelector('.sim-range'), out = ctl.querySelector('.sim-readout');
    function upd() {
      deg = +range.value;
      var idx = Math.round(deg / 90) % 4;
      var names = ['春分（3.21）：太阳直射赤道，昼夜平分', '夏至（6.22）：直射北回归线，北半球昼最长', '秋分（9.23）：直射赤道，昼夜平分', '冬至（12.22）：直射南回归线，北半球昼最短'];
      out.innerHTML = '<b>' + names[idx] + '</b>';
    }
    range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });

  /* g3 比例尺：拖滑块看范围变化 */
  T.register('g3', function (box) {
    var lv = 2; // 1..4
    var st = T.stage(box, function (ctx, w, h) {
      var x0 = w * 0.1, x1 = w * 0.9, y0 = h * 0.14, y1 = h * 0.86;
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2;
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      ctx.restore();
      // 地图内容：路 + 点，随 lv 变粗变大
      var n = 4 + lv * 3;
      for (var i = 0; i < n; i++) {
        var px = x0 + (x1 - x0) * ((i * 37 + 11) % 100) / 100;
        var py = y0 + (y1 - y0) * ((i * 53 + 17) % 100) / 100;
        dot(ctx, px, py, 2 + lv, lv > 2 ? '#8ef5c4' : 'rgba(142,245,196,.7)');
      }
      line(ctx, x0 + 20, y1 - 24, x1 - 20, y1 - 24, 'rgba(255,215,110,.6)', 1 + lv * 0.8);
      var labels = ['1 : 1000 万', '1 : 200 万', '1 : 50 万', '1 : 10 万'];
      txt(ctx, '比例尺 ' + labels[lv - 1], w / 2, h * 0.08, { size: Math.min(w / 18, 18), color: '#ffd76e', align: 'center' });
      txt(ctx, lv >= 3 ? '比例尺大：范围小、内容详细' : '比例尺小：范围大、内容简略', w / 2, h * 0.93, { size: Math.min(w / 26, 13), color: '#e8e6fb', align: 'center' });
    });
    var ctl = T.controls(box, '<input type="range" class="sim-range" min="1" max="4" step="1" value="2"><div class="sim-readout"></div>');
    var range = ctl.querySelector('.sim-range'), out = ctl.querySelector('.sim-readout');
    function upd() {
      lv = +range.value;
      var labels = ['1 : 1000 万', '1 : 200 万', '1 : 50 万', '1 : 10 万'];
      out.innerHTML = '比例尺 <b>' + labels[lv - 1] + '</b>　→　' + (lv >= 3 ? '范围<b>小</b>，内容<b>详细</b>' : '范围<b>大</b>，内容<b>简略</b>');
    }
    range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });

  /* g4 七大洲面积：点柱子看名字 */
  T.register('g4', function (box) {
    var data = [
      { n: '亚洲', v: 4400, c: '#ffd76e' }, { n: '非洲', v: 3000, c: '#ff9f43' },
      { n: '北美洲', v: 2400, c: '#ff7eb6' }, { n: '南美洲', v: 1800, c: '#a78bfa' },
      { n: '南极洲', v: 1400, c: '#7dd3fc' }, { n: '欧洲', v: 1000, c: '#3ddc97' },
      { n: '大洋洲', v: 900, c: '#94a3b8' }
    ];
    var cur = -1;
    var st = T.stage(box, function (ctx, w, h) {
      var left = Math.max(w * 0.18, 50), right = w - 56;
      var rowH = (h - 50) / data.length;
      data.forEach(function (d, i) {
        var y = 22 + i * rowH + rowH * 0.18;
        txt(ctx, d.n, left - 8, y + rowH * 0.3, { size: Math.min(w / 34, 13), color: i === cur ? '#fff' : '#e8e6fb', align: 'right' });
        var bw = (right - left) * (d.v / 4400);
        rr(ctx, left, y + 3, bw, rowH * 0.58, 7); ctx.fillStyle = d.c; ctx.fill();
        if (i === cur) { ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; rr(ctx, left - 2, y + 1, bw + 4, rowH * 0.58 + 4, 9); ctx.stroke(); ctx.restore(); }
        txt(ctx, d.v, left + bw + 8, y + rowH * 0.3, { size: 12, color: i === cur ? '#ffd76e' : '#c7c3f0' });
      });
      if (cur < 0) txt(ctx, '点下面大洲名字，看它的面积和排序', w / 2, h - 10, { size: Math.min(w / 30, 12), color: '#c7c3f0', align: 'center' });
      else txt(ctx, '第 ' + (cur + 1) + ' 大洲：' + data[cur].n + '（' + data[cur].v + ' 万 km²）', w / 2, h - 10, { size: Math.min(w / 28, 13), color: '#ffd76e', align: 'center' });
    });
    var ctl = T.controls(box, '<div class="sim-btns">' + data.map(function (d, i) {
      return '<button class="sim-btn" data-i="' + i + '">' + d.n + '</button>';
    }).join('') + '</div>');
    ctl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]');
      if (!b) return;
      cur = +b.dataset.i;
    });
    var gi = -1;
    T.autoLoop(function () {
      var bs = ctl.querySelectorAll('[data-i]');
      gi = (gi + 1) % bs.length;
      bs[gi].click();
    }, 1400);
    return function () { st.dispose(); };
  });

  /* g5 海拔与气温：拖海拔看温度下降 */
  T.register('g5', function (box) {
    var alt = 500;
    var st = T.stage(box, function (ctx, w, h) {
      var gy = h * 0.82, peak = h * 0.26;
      var cx = w / 2;
      ctx.beginPath(); ctx.moveTo(w * 0.1, gy); ctx.lineTo(cx, peak); ctx.lineTo(w * 0.9, gy); ctx.closePath();
      ctx.fillStyle = 'rgba(61,220,151,.28)'; ctx.fill();
      ctx.strokeStyle = 'rgba(61,220,151,.8)'; ctx.lineWidth = 2; ctx.stroke();
      var temp = 20 - alt / 100 * 0.6;
      // 山脚温度计
      txt(ctx, '山脚 20℃', w * 0.16, gy + 16, { size: 13, color: '#ffb36b', align: 'center' });
      // 当前高度点
      var ratio = Math.min(alt / 3000, 1);
      var py = gy - (gy - peak) * ratio;
      dot(ctx, cx, py, 8, '#ffd76e', 16);
      txt(ctx, alt + ' 米', cx, py - 22, { size: 14, color: '#ffd76e', align: 'center' });
      txt(ctx, '气温 ' + temp.toFixed(1) + '℃', cx, py - 46, { size: Math.min(w / 18, 19), color: '#8ef5c4', align: 'center' });
      txt(ctx, '海拔每升高 100 米，气温下降 0.6℃', w / 2, h * 0.1, { size: Math.min(w / 26, 13), color: '#e8e6fb', align: 'center' });
      txt(ctx, '人间四月芳菲尽，山寺桃花始盛开 —— 山上海拔高，气温低', w / 2, h * 0.94, { size: Math.min(w / 34, 11), color: '#c7c3f0', align: 'center' });
    });
    var ctl = T.controls(box, '<input type="range" class="sim-range" min="0" max="3000" step="100" value="500"><div class="sim-readout"></div>');
    var range = ctl.querySelector('.sim-range'), out = ctl.querySelector('.sim-readout');
    function upd() {
      alt = +range.value;
      var temp = 20 - alt / 100 * 0.6;
      out.innerHTML = '海拔 <b>' + alt + '</b> 米　山脚 20℃ → 山顶 <b>' + temp.toFixed(1) + '℃</b>　（下降 ' + (alt / 100 * 0.6).toFixed(1) + '℃）';
    }
    range.addEventListener('input', upd); upd();
    return function () { st.dispose(); };
  });

  /* g6 人口自然增长率：拖出生率、死亡率 */
  T.register('g6', function (box) {
    var born = 20, dead = 7;
    var st = T.stage(box, function (ctx, w, h) {
      var rate = born - dead;
      var cx = w / 2;
      txt(ctx, '出生率 ' + born + '‰', w * 0.26, h * 0.24, { size: Math.min(w / 20, 17), color: '#8ef5c4', align: 'center' });
      txt(ctx, '死亡率 ' + dead + '‰', w * 0.74, h * 0.24, { size: Math.min(w / 20, 17), color: '#ff8ba0', align: 'center' });
      txt(ctx, '−', cx, h * 0.24, { size: 26, color: '#c7c3f0', align: 'center' });
      txt(ctx, '=', cx, h * 0.5, { size: 26, color: '#c7c3f0', align: 'center' });
      txt(ctx, rate.toFixed(1) + '‰', cx, h * 0.7, { size: Math.min(w / 10, 40), color: rate >= 0 ? '#ffd76e' : '#ff8ba0', align: 'center' });
      txt(ctx, '人口自然增长率 = 出生率 − 死亡率', w / 2, h * 0.92, { size: Math.min(w / 26, 13), color: '#c7c3f0', align: 'center' });
      txt(ctx, rate > 10 ? '人口增长快 → 带来资源、环境压力' : rate < 0 ? '人口负增长 → 老龄化问题' : '人口缓慢增长', w / 2, h * 0.1, { size: Math.min(w / 24, 14), color: '#e8e6fb', align: 'center' });
    });
    var ctl = T.controls(box,
      '<input type="range" class="sim-range" min="0" max="40" step="1" value="20" data-k="b">' +
      '<input type="range" class="sim-range" min="0" max="40" step="1" value="7" data-k="d">' +
      '<div class="sim-readout"></div>');
    var out = ctl.querySelector('.sim-readout');
    ctl.addEventListener('input', function (e) {
      if (e.target.dataset.k === 'b') born = +e.target.value;
      if (e.target.dataset.k === 'd') dead = +e.target.value;
      out.innerHTML = '出生率 <b>' + born + '‰</b>　死亡率 <b>' + dead + '‰</b>　自然增长率 <b>' + (born - dead).toFixed(1) + '‰</b>';
    });
    out.innerHTML = '出生率 <b>' + born + '‰</b>　死亡率 <b>' + dead + '‰</b>　自然增长率 <b>' + (born - dead).toFixed(1) + '‰</b>';
    return function () { st.dispose(); };
  });
})();
