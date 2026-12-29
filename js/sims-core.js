/* ===== 互动仿真框架（Sims）：每个知识点一套专属交互仿真，画面 = canvas，控件 = 滑块/按钮 ===== */
window.Sims = (function () {
  'use strict';
  var reg = {};
  var FONT = '"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif';

  var autoStopped = false;
  var autoTimers = [];

  function autoAlive() { return !autoStopped; }
  function autoLoop(fn, ms) {
    var id = setInterval(function () { if (!autoStopped) fn(); }, ms);
    autoTimers.push(id);
    return id;
  }
  /* 自动演示滑块：进页面就自己来回动；用户一碰即停，点“自动演示”又恢复 */
  function autoSliders(box) {
    if (!box) return;
    var ranges = box.querySelectorAll('input[type=range]');
    if (!ranges.length) return;
    var t0 = performance.now() + 400;
    function tick(now) {
      if (box.isConnected === false) return;
      if (!autoStopped) {
        var t = (now - t0) / 1000;
        for (var i = 0; i < ranges.length; i++) {
          var r = ranges[i];
          var min = +r.min, max = +r.max, step = +(r.step || 1);
          if (!(max > min)) continue;
          var p = (Math.sin(t * 0.85 + i * 1.7) + 1) / 2;
          var v = min + Math.round((p * (max - min)) / step) * step;
          if (v > max) v = max;
          if (+r.value !== v) {
            r.value = v;
            r.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function register(key, fn) { reg[key] = fn; }
  function has(key) { return !!reg[key]; }
  function mount(key, box, opts) {
    var fn = reg[key];
    if (!fn) { box.innerHTML = '<div class="sim-missing">缺少仿真组件：' + key + '</div>'; return function () {}; }
    autoTimers.forEach(clearInterval);
    autoTimers = [];
    autoStopped = false;
    box.innerHTML = '';
    var d = fn(box, opts || {});
    box.addEventListener('pointerdown', function () { autoStopped = true; }, true);
    setTimeout(function () { autoSliders(box); }, 300);
    box.addEventListener('click', function (e) {
      var okEl = e.target && e.target.closest ? e.target.closest('.ok, .correct') : null;
      if (!okEl) return;
      try {
        var r = okEl.getBoundingClientRect();
        window.Core.burst(r.left + r.width / 2, r.top + r.height / 2, 16, 0.9);
      } catch (err) { /* ignore */ }
    });
    var autoBtn = document.createElement('button');
    autoBtn.type = 'button';
    autoBtn.className = 'sim-auto-btn';
    autoBtn.textContent = '▶ 自动演示';
    autoBtn.addEventListener('click', function (ev) { ev.stopPropagation(); autoStopped = false; });
    box.appendChild(autoBtn);
    var fxDispose = null;
    if (!box.querySelector('canvas.sim-canvas')) fxDispose = attachFx(box);
    var dis = typeof d === 'function' ? d : function () {};
    return function () {
      autoTimers.forEach(clearInterval);
      autoTimers = [];
      if (fxDispose) fxDispose();
      dis();
    };
  }

  /* ---- 绘图工具 ---- */
  function txt(ctx, s, x, y, o) {
    o = o || {};
    ctx.save();
    ctx.font = (o.weight || '800') + ' ' + (o.size || 14) + 'px ' + FONT;
    ctx.fillStyle = o.color || '#fff';
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = 'middle';
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    if ((o.size || 14) >= 15) {
      ctx.shadowColor = o.color || 'rgba(255,255,255,.85)';
      ctx.shadowBlur = 10;
    }
    ctx.fillText(String(s), x, y);
    ctx.restore();
  }
  function line(ctx, x1, y1, x2, y2, color, width, dash) {
    ctx.save();
    ctx.strokeStyle = color || 'rgba(255,255,255,.4)';
    ctx.lineWidth = width || 2;
    if (dash) ctx.setLineDash(dash);
    if ((width || 2) >= 2.5 && typeof color === 'string') { ctx.shadowColor = color; ctx.shadowBlur = 8; }
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }
  function dot(ctx, x, y, r, color, glow) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color || '#fff';
    ctx.shadowColor = color || '#fff';
    ctx.shadowBlur = glow || Math.max(4, r);
    ctx.fill();
    ctx.restore();
  }
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r || 8, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  /* ---- 统一氛围背景：光晕 + 闪烁星点 + 流动光带（所有 canvas 仿真自带） ---- */
  function backdrop(ctx, w, h, t) {
    var g = ctx.createRadialGradient(w * 0.5, h * 0.35, 8, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    g.addColorStop(0, 'rgba(90,70,200,.22)');
    g.addColorStop(0.5, 'rgba(40,30,110,.12)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (var i = 0; i < 22; i++) {
      var sx = ((i * 97 + 13) % 100) / 100 * w;
      var sy = ((i * 53 + 29) % 100) / 100 * h;
      ctx.globalAlpha = 0.15 + 0.35 * Math.abs(Math.sin(t * 1.3 + i * 0.7));
      ctx.fillStyle = i % 3 === 0 ? '#ffd76e' : '#ffffff';
      ctx.fillRect(sx, sy, i % 4 === 0 ? 2.5 : 1.5, i % 4 === 0 ? 2.5 : 1.5);
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.lineWidth = 26; ctx.strokeStyle = '#7c6cff';
    ctx.beginPath();
    for (var x = 0; x <= w; x += 16) {
      var y = h * 0.86 + Math.sin(x / 90 + t * 0.9) * 22;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* ---- 斜向扫光：每 4.5 秒一道光带掠过画面（所有 canvas 仿真自带） ---- */
  function sweep(ctx, w, h, t) {
    var ph = (t % 4.5) / 4.5;
    var x = -180 + ph * (w + 360);
    var g = ctx.createLinearGradient(x, 0, x + 150, h * 0.3);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,.10)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + 150, 0);
    ctx.lineTo(x - h * 0.3 + 150, h); ctx.lineTo(x - h * 0.3, h);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ---- 通用特效层（DOM 型仿真）：飞升星火 + 成功点击处冲击波 ---- */
  function attachFx(box) {
    var cnv = document.createElement('canvas');
    cnv.className = 'sim-fx';
    box.appendChild(cnv);
    var ctx = cnv.getContext('2d');
    var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var parts = [], rings = [], lastAdd = 0, alive = true;
    function resize() {
      var r = cnv.getBoundingClientRect();
      if (!r.width || !r.height) return;
      w = r.width; h = r.height;
      cnv.width = Math.round(w * dpr); cnv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    var ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(cnv);
    box.addEventListener('click', function (e) {
      var okEl = e.target && e.target.closest ? e.target.closest('.ok, .correct') : null;
      if (!okEl) return;
      var r = okEl.getBoundingClientRect(), br = box.getBoundingClientRect();
      var x = r.left - br.left + r.width / 2, y = r.top - br.top + r.height / 2;
      rings.push({ x: x, y: y, r: 6, a: 1 });
      for (var i = 0; i < 10; i++) {
        var ang = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 3;
        parts.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1, r: 2 + Math.random() * 2, a: 1, c: i % 2 ? '#ffd76e' : '#9bb8ff' });
      }
    });
    function loop(now) {
      if (!alive) return;
      if (box.isConnected === false) return;
      if (!w) resize();
      if (now - lastAdd > 260 && parts.length < 26) {
        lastAdd = now;
        parts.push({ x: Math.random() * w, y: h + 6, vx: (Math.random() - 0.5) * 0.4, vy: -0.5 - Math.random() * 0.7, r: 1.2 + Math.random() * 1.6, a: 0.7, c: Math.random() < 0.3 ? '#ffd76e' : '#8fa8ff' });
      }
      ctx.clearRect(0, 0, w, h);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.x += p.vx; p.y += p.vy; p.a -= 0.012;
        if (p.a <= 0) { parts.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
        ctx.shadowColor = p.c; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      for (var j = rings.length - 1; j >= 0; j--) {
        var g = rings[j];
        ctx.save(); ctx.globalAlpha = Math.max(0, g.a);
        ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        g.r += 3; g.a -= 0.05;
        if (g.a <= 0) rings.splice(j, 1);
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    return function () { alive = false; if (ro) ro.disconnect(); };
  }

  /* ---- 画布舞台：自动适配尺寸 + 重绘循环 + 清理 ---- */
  function stage(box, drawFn) {
    var canvas = document.createElement('canvas');
    canvas.className = 'sim-canvas';
    box.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var raf = 0, alive = true, start = performance.now();
    function resize() {
      var r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function loop(now) {
      if (!alive) return;
      if (!w) resize();
      var t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);
      try { backdrop(ctx, w, h, t); drawFn(ctx, w, h, t); sweep(ctx, w, h, t); } catch (e) { /* 忽略单帧错误 */ }
      raf = requestAnimationFrame(loop);
    }
    resize();
    var ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(resize); ro.observe(canvas); }
    raf = requestAnimationFrame(loop);
    return {
      ctx: ctx,
      dispose: function () {
        alive = false;
        cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
      }
    };
  }

  /* ---- 控件条工具：生成 slider / 按钮行 ---- */
  function controls(box, html) {
    var d = document.createElement('div');
    d.className = 'sim-ctl';
    d.innerHTML = html;
    box.appendChild(d);
    return d;
  }

  return { register: register, has: has, mount: mount, txt: txt, line: line, dot: dot, rr: rr, stage: stage, controls: controls, autoLoop: autoLoop, autoAlive: autoAlive, FONT: FONT };
})();
