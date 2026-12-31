/* ===== 学习成长伙伴「小星」：纯 SVG 分层形象 + 学习解锁装扮（无充值、无随机抽奖） ===== */
window.Companion = (function () {
  'use strict';
  var C = window.Core;
  var UID = 0;

  function st() { return C.Store.get(); }
  function cos() { return C.Store.getCos(); }
  function badges() { return st().badges || []; }
  function examBest() {
    var ex = st().exam || {}, best = 0;
    for (var k in ex) {
      if (!Object.prototype.hasOwnProperty.call(ex, k)) continue;
      var v = ex[k];
      var b = typeof v === 'number' ? v : (v && v.best) || 0;
      if (b > best) best = b;
    }
    return best;
  }
  function totalStars() { return C.Store.totalStars(); }
  function doneLessons() {
    var stars = st().stars || {}, n = 0;
    (window.LESSONS || []).forEach(function (l) { if ((stars[l.id] || 0) >= 1) n++; });
    return n;
  }
  function subStars(sub) {
    var stars = st().stars || {}, n = 0;
    (window.LESSONS || []).forEach(function (l) { if (l.subject === sub && (l.term || 'g7a') === 'g7a') n += (stars[l.id] || 0); });
    return n;
  }
  function dailyStreak() {
    var s = st().sign || {};
    return (s.streak || 0);
  }
  function dayStreak() {
    var d = st().daily || {};
    return d.streak || 0;
  }
  function lvNow() { return C.lvInfo(st().score || 0).lv; }
  function ctx() {
    var s = st(), stt = s.stats || {}, b = badges();
    return {
      done: doneLessons(), stars: totalStars(), answered: stt.answered || 0,
      examBest: examBest(), lv: lvNow(), streak: dailyStreak(), dayStreak: dayStreak(),
      first: b.indexOf('first') >= 0, clean: b.indexOf('clean') >= 0,
      boss1: b.indexOf('boss1') >= 0, full: b.indexOf('full') >= 0,
      math: subStars('math'), chinese: subStars('chinese'), english: subStars('english'),
      history: subStars('history'), geo: subStars('geo'), polity: subStars('polity'), bio: subStars('bio')
    };
  }

  var SLOTS = [
    { k: 'char', name: '形象', em: '🧒' },
    { k: 'bg', name: '场景', em: '🌌' },
    { k: 'outfit', name: '服装', em: '👕' },
    { k: 'cloak', name: '披风', em: '🦸' },
    { k: 'hat', name: '头饰', em: '🎓' },
    { k: 'hand', name: '手持', em: '📚' },
    { k: 'pet', name: '伙伴', em: '🦊' }
  ];

  /* need: 学习条件自动解锁（免费）；cost: 星币明码兑换（不随机） */
  var CHARS = [
    { id: 'char_boy', name: '男生 · 小星', em: '🧒' },
    { id: 'char_girl', name: '女生 · 小月', em: '👧' },
    { id: 'char_cat', name: '小猫 · 喵喵', em: '🐱' },
    { id: 'char_dog', name: '小狗 · 旺财', em: '🐶' },
    { id: 'char_rabbit', name: '小兔 · 跳跳', em: '🐰' },
    { id: 'char_panda', name: '熊猫 · 团团', em: '🐼' },
    { id: 'char_fox', name: '小狐 · 阿狸', em: '🦊' },
    { id: 'char_bear', name: '小熊 · 抱抱', em: '🐻' },
    { id: 'char_dino', name: '小恐龙 · 咕噜', em: '🦕' }
  ];
  var ITEMS = [
    /* ---------- 形象（全部免费自选） ---------- */
    { id: 'char_boy', slot: 'char', name: '男生 · 小星', em: '🧒', base: true, desc: '阳光男孩' },
    { id: 'char_girl', slot: 'char', name: '女生 · 小月', em: '👧', base: true, desc: '可爱女孩' },
    { id: 'char_cat', slot: 'char', name: '小猫 · 喵喵', em: '🐱', base: true, desc: '橘猫小可爱' },
    { id: 'char_dog', slot: 'char', name: '小狗 · 旺财', em: '🐶', base: true, desc: '元气柴犬' },
    { id: 'char_rabbit', slot: 'char', name: '小兔 · 跳跳', em: '🐰', base: true, desc: '长耳小白兔' },
    { id: 'char_panda', slot: 'char', name: '熊猫 · 团团', em: '🐼', base: true, desc: '圆滚滚国宝' },
    { id: 'char_fox', slot: 'char', name: '小狐 · 阿狸', em: '🦊', base: true, desc: '机灵小狐狸' },
    { id: 'char_bear', slot: 'char', name: '小熊 · 抱抱', em: '🐻', base: true, desc: '温暖小熊' },
    { id: 'char_dino', slot: 'char', name: '小恐龙 · 咕噜', em: '🦕', base: true, desc: '呆萌小恐龙' },
    /* ---------- 场景 ---------- */
    { id: 'bg_space', slot: 'bg', name: '星空教室', em: '🌌', base: true, desc: '默认场景' },
    { id: 'bg_lib', slot: 'bg', name: '安静图书馆', em: '📚', need: function (c) { return c.done >= 3; }, needText: '学完 3 节课解锁' },
    { id: 'bg_play', slot: 'bg', name: '阳光操场', em: '🏃', need: function (c) { return c.stars >= 30; }, needText: '累计 30 星解锁' },
    { id: 'bg_forest', slot: 'bg', name: '星际植物园', em: '🌿', need: function (c) { return c.bio >= 10; }, needText: '生物拿 10 星解锁' },
    { id: 'bg_stage', slot: 'bg', name: '期末领奖台', em: '🏆', need: function (c) { return c.examBest >= 100; }, needText: '模拟卷 100 分解锁' },
    { id: 'bg_hall', slot: 'bg', name: '云榜荣誉堂', em: '☁️', cost: 80, desc: '星币明码兑换' },
    /* ---------- 服装 ---------- */
    { id: 'outfit_uniform', slot: 'outfit', name: '蓝白校服', em: '🎒', base: true, desc: '默认服装' },
    { id: 'outfit_sport', slot: 'outfit', name: '活力运动服', em: '👟', need: function (c) { return c.answered >= 50; }, needText: '累计答 50 题解锁' },
    { id: 'outfit_hanfu', slot: 'outfit', name: '国风书童袍', em: '📖', need: function (c) { return c.chinese >= 6; }, needText: '语文拿 6 星解锁' },
    { id: 'outfit_explorer', slot: 'outfit', name: '星际探险服', em: '🚀', need: function (c) { return c.examBest >= 80; }, needText: '模拟卷 80 分解锁' },
    { id: 'outfit_bachelor', slot: 'outfit', name: '学霸学士服', em: '🎓', need: function (c) { return c.lv >= 5; }, needText: '等级 Lv.5 解锁' },
    { id: 'outfit_star', slot: 'outfit', name: '满分金榜战袍', em: '👑', need: function (c) { return c.examBest >= 100; }, needText: '模拟卷 100 分解锁' },
    { id: 'outfit_sailor', slot: 'outfit', name: '海风学院服', em: '⚓', cost: 60, desc: '星币明码兑换' },
    /* ---------- 披风 ---------- */
    { id: 'cloak_none', slot: 'cloak', name: '不穿披风', em: '—', base: true, desc: '默认' },
    { id: 'cloak_red', slot: 'cloak', name: '勇气红披风', em: '🦸', need: function (c) { return c.done >= 3; }, needText: '学完 3 节课解锁' },
    { id: 'cloak_blue', slot: 'cloak', name: '智慧蓝披风', em: '💙', need: function (c) { return c.streak >= 3; }, needText: '连续签到 3 天解锁' },
    { id: 'cloak_gold', slot: 'cloak', name: '学霸金披风', em: '🌟', need: function (c) { return c.stars >= 50; }, needText: '累计 50 星解锁' },
    { id: 'cloak_rainbow', slot: 'cloak', name: '清零彩虹披风', em: '🌈', need: function (c) { return c.clean; }, needText: '清空一次错题本解锁' },
    { id: 'cloak_star', slot: 'cloak', name: '满分星光披风', em: '✨', need: function (c) { return c.examBest >= 100; }, needText: '模拟卷 100 分解锁' },
    { id: 'cloak_cloud', slot: 'cloak', name: '云榜风云披风', em: '☁️', cost: 100, desc: '星币明码兑换' },
    /* ---------- 头饰 ---------- */
    { id: 'hat_none', slot: 'hat', name: '不戴头饰', em: '—', base: true, desc: '默认' },
    { id: 'hat_glasses', slot: 'hat', name: '学霸眼镜', em: '👓', need: function (c) { return c.first; }, needText: '完成第 1 节课解锁' },
    { id: 'hat_ribbon', slot: 'hat', name: '书童发带', em: '🎀', need: function (c) { return c.chinese >= 3; }, needText: '语文拿 3 星解锁' },
    { id: 'hat_headset', slot: 'hat', name: '英语听说耳机', em: '🎧', need: function (c) { return c.english >= 6; }, needText: '英语拿 6 星解锁' },
    { id: 'hat_helmet', slot: 'hat', name: '航天头盔', em: '🚀', need: function (c) { return c.answered >= 100; }, needText: '累计答 100 题解锁' },
    { id: 'hat_grad', slot: 'hat', name: '博士帽', em: '🎓', need: function (c) { return c.lv >= 10; }, needText: '等级 Lv.10 解锁' },
    { id: 'hat_crown', slot: 'hat', name: '满分小皇冠', em: '👑', need: function (c) { return c.examBest >= 100; }, needText: '模拟卷 100 分解锁' },
    { id: 'hat_cat', slot: 'hat', name: '猫耳发箍', em: '🐱', cost: 40, desc: '星币明码兑换' },
    /* ---------- 手持 ---------- */
    { id: 'hand_none', slot: 'hand', name: '空手', em: '—', base: true, desc: '默认' },
    { id: 'hand_book', slot: 'hand', name: '魔法课本', em: '📕', need: function (c) { return c.done >= 1; }, needText: '学完 1 节课解锁' },
    { id: 'hand_wand', slot: 'hand', name: '文具法杖', em: '🪄', need: function (c) { return c.dayStreak >= 3; }, needText: '每日一题连胜 3 天解锁' },
    { id: 'hand_shield', slot: 'hand', name: '书本盾牌', em: '📘', need: function (c) { return c.boss1; }, needText: '击败大魔王 1 次解锁' },
    { id: 'hand_compass', slot: 'hand', name: '星际指南针', em: '🧭', need: function (c) { return c.geo >= 6; }, needText: '地理拿 6 星解锁' },
    { id: 'hand_trophy', slot: 'hand', name: '冠军奖杯', em: '🏆', need: function (c) { return c.stars >= 75; }, needText: '累计 75 星解锁' },
    { id: 'hand_mic', slot: 'hand', name: '校园话筒', em: '🎤', cost: 50, desc: '星币明码兑换' },
    /* ---------- 伙伴 ---------- */
    { id: 'pet_none', slot: 'pet', name: '不带伙伴', em: '—', base: true, desc: '默认' },
    { id: 'pet_fox', slot: 'pet', name: '小狐狸', em: '🦊', need: function (c) { return c.done >= 5; }, needText: '学完 5 节课解锁' },
    { id: 'pet_owl', slot: 'pet', name: '猫头鹰博士', em: '🦉', need: function (c) { return c.answered >= 100; }, needText: '累计答 100 题解锁' },
    { id: 'pet_dino', slot: 'pet', name: '小恐龙', em: '🦕', need: function (c) { return c.bio >= 10; }, needText: '生物拿 10 星解锁' },
    { id: 'pet_robot', slot: 'pet', name: '星球机器人', em: '🤖', need: function (c) { return c.lv >= 5; }, needText: '等级 Lv.5 解锁' },
    { id: 'pet_star', slot: 'pet', name: '小星星', em: '⭐', need: function (c) { return c.streak >= 3; }, needText: '连续签到 3 天解锁' },
    { id: 'pet_cat', slot: 'pet', name: '橘猫', em: '🐱', cost: 50, desc: '星币明码兑换' }
  ];
  var MAP = {};
  ITEMS.forEach(function (it) { MAP[it.id] = it; });
  var DEFAULTS = {
    char: 'char_boy', bg: 'bg_space', outfit: 'outfit_uniform', cloak: 'cloak_none',
    hat: 'hat_none', hand: 'hand_none', pet: 'pet_none'
  };
  var CHAR_IDS = CHARS.map(function (ch) { return 'c:' + ch.id; });

  function defaultCos() {
    return {
      av: '🦊', title: '',
      owned: ['🦊'].concat(CHAR_IDS, ['c:bg_space', 'c:outfit_uniform', 'c:cloak_none', 'c:hat_none', 'c:hand_none', 'c:pet_none']),
      equip: { char: 'char_boy', bg: 'bg_space', outfit: 'outfit_uniform', cloak: 'cloak_none', hat: 'hat_none', hand: 'hand_none', pet: 'pet_none' },
      unlocked: []
    };
  }
  function norm(v) {
    var d = defaultCos();
    if (!v || typeof v !== 'object') return d;
    var out = { av: v.av || d.av, title: v.title || '', owned: Array.isArray(v.owned) ? v.owned.slice() : d.owned.slice(), equip: {}, unlocked: Array.isArray(v.unlocked) ? v.unlocked.slice() : [] };
    d.owned.forEach(function (k) { if (out.owned.indexOf(k) < 0) out.owned.push(k); });
    for (var s in DEFAULTS) {
      var cur = v.equip && v.equip[s];
      out.equip[s] = (cur && MAP[cur] && MAP[cur].slot === s && out.owned.indexOf('c:' + cur) >= 0) ? cur : DEFAULTS[s];
    }
    return out;
  }
  function isOwned(id, c) {
    c = c || cos();
    return c.owned.indexOf('c:' + id) >= 0;
  }
  function ownedCount(kind) {
    var c = cos(), n = 0;
    ITEMS.forEach(function (it) {
      if ((!kind || it.slot === kind) && !it.base && isOwned(it.id, c)) n++;
    });
    return n;
  }
  function totalOwnable(kind) {
    var n = 0;
    ITEMS.forEach(function (it) { if ((!kind || it.slot === kind) && !it.base) n++; });
    return n;
  }

  /* 自动解锁：学习条件达成的装扮自动获得，不需要花钱 */
  function checkUnlocks() {
    var c = norm(cos()), cc = ctx(), got = [];
    ITEMS.forEach(function (it) {
      if (!it.need) return;
      if (isOwned(it.id, c)) return;
      var ok = false;
      try { ok = !!it.need(cc); } catch (e) { ok = false; }
      if (ok) {
        c.owned.push('c:' + it.id);
        if (c.unlocked.indexOf(it.id) < 0) c.unlocked.push(it.id);
        got.push(it.name);
      }
    });
    if (got.length) {
      C.Store.setCos({ owned: c.owned, unlocked: c.unlocked });
      if (window.Core && C.toast) C.toast('🎉 解锁新装扮：' + got.join('、') + '（去装扮屋可穿上）');
    }
    return got;
  }
  function equip(id) {
    var it = MAP[id]; if (!it) return false;
    var c = norm(cos());
    if (!isOwned(id, c)) return false;
    c.equip[it.slot] = id;
    C.Store.setCos({ equip: c.equip });
    return true;
  }
  function buy(id) {
    var it = MAP[id]; if (!it || !it.cost) return { ok: false, msg: '这件需要学习解锁' };
    var c = norm(cos());
    if (isOwned(id, c)) return { ok: false, msg: '已经拥有' };
    if (!C.Store.spendCoins(it.cost)) return { ok: false, msg: '星币不够（需要 ' + it.cost + ' 星币），做题去赚吧' };
    c.owned.push('c:' + id);
    c.equip[it.slot] = id;
    C.Store.setCos({ owned: c.owned, equip: c.equip });
    return { ok: true, msg: '兑换成功：' + it.name + '，已自动穿上！' };
  }

  /* ================= SVG 绘制 ================= */
  function starPts(cx, cy, R, r, n) {
    var p = [];
    for (var i = 0; i < n * 2; i++) {
      var a = -Math.PI / 2 + i * Math.PI / n;
      var rr = i % 2 ? r : R;
      p.push((cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1));
    }
    return p.join(' ');
  }
  function bgSvg(id, u) {
    var out = '';
    if (id === 'bg_lib') {
      out += '<defs><linearGradient id="cmpBg' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3324"/><stop offset="1" stop-color="#1f1510"/></linearGradient></defs>';
      out += '<rect width="220" height="300" fill="url(#cmpBg' + u + ')"/>';
      for (var r = 0; r < 3; r++) {
        var y = 24 + r * 64;
        out += '<rect x="10" y="' + y + '" width="200" height="9" rx="3" fill="#6b4a2f"/>';
        var cols = ['#e06c6c', '#f0c05a', '#6fb1e0', '#8dd08d', '#b98ce0'];
        for (var i = 0; i < 11; i++) out += '<rect x="' + (16 + i * 18) + '" y="' + (y - 32) + '" width="12" height="32" rx="2" fill="' + cols[(i + r) % cols.length] + '" opacity="0.75"/>';
      }
      out += '<rect x="0" y="262" width="220" height="38" fill="#2c1e15" opacity="0.85"/>';
    } else if (id === 'bg_play') {
      out += '<defs><linearGradient id="cmpBg' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fa9e8"/><stop offset="0.7" stop-color="#bde9ff"/></linearGradient></defs>';
      out += '<rect width="220" height="300" fill="url(#cmpBg' + u + ')"/>';
      out += '<circle cx="182" cy="42" r="20" fill="#ffe27a" opacity="0.95"/>';
      out += '<ellipse cx="54" cy="62" rx="28" ry="11" fill="#fff" opacity="0.8"/><ellipse cx="80" cy="52" rx="20" ry="9" fill="#fff" opacity="0.75"/>';
      out += '<rect x="0" y="215" width="220" height="85" fill="#58b96a"/><path d="M0,232 H220 M0,254 H220" stroke="#fff" stroke-width="3" opacity="0.5"/>';
    } else if (id === 'bg_forest') {
      out += '<defs><linearGradient id="cmpBg' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#164a3a"/><stop offset="1" stop-color="#06251e"/></linearGradient></defs>';
      out += '<rect width="220" height="300" fill="url(#cmpBg' + u + ')"/>';
      out += '<circle cx="40" cy="46" r="24" fill="#8fe3a8" opacity="0.3"/><circle cx="176" cy="70" r="32" fill="#6fd0c0" opacity="0.22"/>';
      out += '<path d="M18,300 C8,250 26,220 16,180 C34,228 42,258 40,300 Z" fill="#2c8a5f" opacity="0.85"/>';
      out += '<path d="M202,300 C214,240 194,214 206,170 C186,224 180,260 184,300 Z" fill="#39a86f" opacity="0.8"/>';
      for (var k = 0; k < 8; k++) out += '<circle cx="' + (22 + k * 25) + '" cy="' + (34 + (k % 3) * 22) + '" r="2.2" fill="#d7ffe8" opacity="0.7"/>';
    } else if (id === 'bg_stage') {
      out += '<defs><linearGradient id="cmpBg' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a175e"/><stop offset="1" stop-color="#120b2c"/></linearGradient></defs>';
      out += '<rect width="220" height="300" fill="url(#cmpBg' + u + ')"/>';
      out += '<polygon points="100,0 48,258 152,258" fill="#ffd76e" opacity="0.16"/>';
      out += '<ellipse cx="100" cy="286" rx="96" ry="18" fill="#ffd76e" opacity="0.28"/>';
      out += '<path d="M0,300 V264 Q110,248 220,264 V300 Z" fill="#3b1d6e"/>';
      var conf = ['#ffd76e', '#ff7eb6', '#5ee0ff', '#9b8cff'];
      for (var q = 0; q < 12; q++) out += '<rect x="' + (16 + q * 17) + '" y="' + (18 + (q * 23) % 130) + '" width="5" height="9" rx="1" fill="' + conf[q % 4] + '" opacity="0.65" transform="rotate(' + ((q * 37) % 60 - 30) + ' ' + (18 + q * 17) + ' ' + (20 + (q * 23) % 130) + ')"/>';
    } else if (id === 'bg_hall') {
      out += '<defs><linearGradient id="cmpBg' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f3a78"/><stop offset="1" stop-color="#5fb6f0"/></linearGradient></defs>';
      out += '<rect width="220" height="300" fill="url(#cmpBg' + u + ')"/>';
      out += '<ellipse cx="42" cy="244" rx="48" ry="18" fill="#fff" opacity="0.55"/><ellipse cx="180" cy="220" rx="46" ry="17" fill="#fff" opacity="0.5"/>';
      out += '<ellipse cx="118" cy="286" rx="90" ry="20" fill="#fff" opacity="0.45"/>';
      for (var z = 0; z < 10; z++) out += '<circle cx="' + (14 + z * 22) + '" cy="' + (28 + (z * 19) % 90) + '" r="2" fill="#fff" opacity="0.7"/>';
    } else {
      out += '<defs><linearGradient id="cmpBg' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#161040"/><stop offset="1" stop-color="#2c2170"/></linearGradient></defs>';
      out += '<rect width="220" height="300" fill="url(#cmpBg' + u + ')"/>';
      for (var s = 0; s < 26; s++) out += '<circle cx="' + ((s * 53 + 17) % 220) + '" cy="' + ((s * 97 + 11) % 190) + '" r="' + (s % 4 === 0 ? 2 : 1.2) + '" fill="' + (s % 5 === 0 ? '#ffd76e' : '#ffffff') + '" opacity="' + (0.4 + (s % 3) * 0.2) + '"/>';
      out += '<circle cx="176" cy="48" r="20" fill="#ffd76e" opacity="0.9"/><circle cx="168" cy="42" r="19" fill="#161040" opacity="0.55"/>';
      out += '<path d="M0,300 V278 Q60,262 120,278 T220,276 V300 Z" fill="#0e0b2b" opacity="0.85"/>';
    }
    return out;
  }

  var CLOAKS = {
    cloak_red: ['#ff5a6e', '#b81f3d'], cloak_blue: ['#4f9cff', '#2352b8'], cloak_gold: ['#ffd76e', '#c68a14'],
    cloak_rainbow: ['#ff9f43', '#7c6cff'], cloak_star: ['#ffe9a8', '#9b8cff'], cloak_cloud: ['#8fe3ff', '#3b7dd8']
  };
  var OUTFITS = {
    outfit_uniform: { main: '#3b6fe0', dark: '#2748a0', pants: '#27356e', trim: '#ffffff', style: 'uniform' },
    outfit_sport: { main: '#18b57a', dark: '#0e8560', pants: '#136b52', trim: '#ffffff', style: 'sport' },
    outfit_hanfu: { main: '#2fa8a0', dark: '#1c746f', pants: '#eef2e4', trim: '#fff4d6', style: 'hanfu' },
    outfit_explorer: { main: '#cfdcf2', dark: '#7b96c4', pants: '#3a4d7a', trim: '#4fe0ff', style: 'explorer' },
    outfit_bachelor: { main: '#27263f', dark: '#141327', pants: '#1b1a2e', trim: '#6fa8ff', style: 'bachelor' },
    outfit_star: { main: '#f6c453', dark: '#c4871d', pants: '#f3e7c8', trim: '#fff8e0', style: 'star' },
    outfit_sailor: { main: '#f5f8ff', dark: '#1f3a74', pants: '#1f3a74', trim: '#e14b5a', style: 'sailor' }
  };

  function petSvg(id) {
    if (id === 'pet_none' || !id) return '';
    var g = '<g transform="translate(162,228)">';
    if (id === 'pet_fox') {
      g += '<path d="M8,48 C-6,40 -4,24 6,28 C2,36 6,44 12,46 Z" fill="#f08a3c"/><ellipse cx="26" cy="44" rx="15" ry="16" fill="#f08a3c"/>' +
        '<circle cx="26" cy="22" r="14" fill="#f7a052"/><polygon points="13,15 15,-1 26,8" fill="#f08a3c"/><polygon points="39,15 37,-1 26,8" fill="#f08a3c"/>' +
        '<ellipse cx="26" cy="27" rx="8" ry="6.5" fill="#fff4e6"/><circle cx="20.5" cy="20" r="2" fill="#2c2033"/><circle cx="31.5" cy="20" r="2" fill="#2c2033"/><ellipse cx="26" cy="26" rx="2" ry="1.5" fill="#2c2033"/>';
    } else if (id === 'pet_owl') {
      g += '<ellipse cx="26" cy="36" rx="17" ry="21" fill="#8a7a9c"/><ellipse cx="26" cy="34" rx="11" ry="15" fill="#cfc3de"/>' +
        '<polygon points="12,18 16,6 23,15" fill="#8a7a9c"/><polygon points="40,18 36,6 29,15" fill="#8a7a9c"/>' +
        '<circle cx="19.5" cy="26" r="6" fill="#fff"/><circle cx="32.5" cy="26" r="6" fill="#fff"/><circle cx="19.5" cy="26" r="2.6" fill="#2c2033"/><circle cx="32.5" cy="26" r="2.6" fill="#2c2033"/>' +
        '<polygon points="26,30 22,36 30,36" fill="#ffb347"/>';
    } else if (id === 'pet_dino') {
      g += '<path d="M6,50 C0,40 4,28 16,28 C10,36 12,44 18,48 Z" fill="#4fc47a"/><ellipse cx="27" cy="42" rx="15" ry="14" fill="#4fc47a"/>' +
        '<path d="M20,26 C18,14 26,8 34,10 C40,12 40,20 36,24" fill="none" stroke="#4fc47a" stroke-width="10" stroke-linecap="round"/>' +
        '<circle cx="34" cy="13" r="8" fill="#5ed08a"/><circle cx="37" cy="11" r="1.8" fill="#20303a"/>' +
        '<polygon points="18,28 22,20 26,28" fill="#ffd76e"/><polygon points="8,34 6,26 14,31" fill="#ffd76e"/><polygon points="34,54 38,46 42,54" fill="#ffd76e"/>';
    } else if (id === 'pet_robot') {
      g += '<line x1="26" y1="10" x2="26" y2="2" stroke="#8fe3ff" stroke-width="3"/><circle cx="26" cy="2" r="3" fill="#ffd76e"/>' +
        '<rect x="10" y="10" width="32" height="26" rx="9" fill="#c9d6ea" stroke="#6b7fa8" stroke-width="2"/>' +
        '<rect x="14" y="39" width="24" height="17" rx="7" fill="#aebfe0" stroke="#6b7fa8" stroke-width="2"/>' +
        '<circle cx="20" cy="22" r="4" fill="#4fe0ff"/><circle cx="32" cy="22" r="4" fill="#4fe0ff"/><rect x="20" y="29" width="12" height="3" rx="1.5" fill="#4f5f85"/>';
    } else if (id === 'pet_star') {
      g += '<polygon points="' + starPts(26, 28, 22, 10, 5) + '" fill="#ffd76e" stroke="#fff3c4" stroke-width="2"/>' +
        '<circle cx="20" cy="26" r="2" fill="#4a3a10"/><circle cx="32" cy="26" r="2" fill="#4a3a10"/><path d="M21,33 Q26,37 31,33" stroke="#4a3a10" stroke-width="2" fill="none" stroke-linecap="round"/>';
    } else if (id === 'pet_cat') {
      g += '<path d="M10,48 C-2,44 0,32 8,34" fill="none" stroke="#f5a64b" stroke-width="6" stroke-linecap="round"/><ellipse cx="26" cy="44" rx="15" ry="15" fill="#f5a64b"/>' +
        '<circle cx="26" cy="22" r="14" fill="#ffb85c"/><polygon points="13,15 14,1 25,9" fill="#f5a64b"/><polygon points="39,15 38,1 27,9" fill="#f5a64b"/>' +
        '<path d="M18,14 L21,8 M34,14 L31,8" stroke="#e08a2e" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="20.5" cy="21" r="2.1" fill="#3a2a1a"/><circle cx="31.5" cy="21" r="2.1" fill="#3a2a1a"/><polygon points="26,25 23.5,27.5 28.5,27.5" fill="#e87a7a"/>';
    }
    return g + '</g>';
  }

  function hatSvg(id) {
    if (!id || id === 'hat_none') return '';
    if (id === 'hat_glasses') {
      return '<g fill="rgba(255,255,255,0.18)" stroke="#2b3350" stroke-width="2.6"><circle cx="86" cy="107" r="10"/><circle cx="114" cy="107" r="10"/><path d="M96,107 H104" fill="none"/><path d="M76,105 L68,101 M124,105 L132,101" fill="none"/></g>';
    }
    if (id === 'hat_headset') {
      return '<path d="M62,100 C62,66 138,66 138,100" fill="none" stroke="#3d4a78" stroke-width="7" stroke-linecap="round"/>' +
        '<rect x="52" y="92" width="16" height="24" rx="8" fill="#5ee0ff"/><rect x="132" y="92" width="16" height="24" rx="8" fill="#5ee0ff"/>';
    }
    if (id === 'hat_ribbon') {
      return '<path d="M64,94 Q100,78 136,94" fill="none" stroke="#ff5a7a" stroke-width="6" stroke-linecap="round"/>' +
        '<g transform="translate(70,84)"><path d="M0,0 C-14,-12 -20,4 -2,6 C-16,12 -8,24 4,10 L14,4 L4,-4 Z" fill="#ff7a95"/><circle cx="3" cy="3" r="4" fill="#ffd76e"/></g>';
    }
    if (id === 'hat_helmet') {
      return '<circle cx="100" cy="103" r="47" fill="rgba(140,230,255,0.16)" stroke="#7fe6ff" stroke-width="4"/>' +
        '<path d="M66,88 C78,74 122,74 134,88" fill="none" stroke="#fff" stroke-width="3" opacity="0.7"/>' +
        '<rect x="84" y="148" width="32" height="10" rx="5" fill="#7b96c4"/>';
    }
    if (id === 'hat_grad') {
      return '<polygon points="100,46 156,66 100,86 44,66" fill="#1b1a2e"/><rect x="76" y="76" width="48" height="12" rx="4" fill="#2d2c48"/>' +
        '<path d="M146,70 L146,98" stroke="#ffd76e" stroke-width="3"/><circle cx="146" cy="100" r="4" fill="#ffd76e"/>' +
        '<polygon points="100,52 100,60 90,62" fill="#ffd76e" opacity="0.5"/>';
    }
    if (id === 'hat_crown') {
      return '<polygon points="74,70 78,46 90,58 100,40 110,58 122,46 126,70" fill="#ffd76e" stroke="#fff3c4" stroke-width="2"/>' +
        '<circle cx="100" cy="48" r="3" fill="#ff7eb6"/><circle cx="82" cy="56" r="2.4" fill="#5ee0ff"/><circle cx="118" cy="56" r="2.4" fill="#5ee0ff"/><rect x="75" y="68" width="50" height="6" rx="3" fill="#f0b63c"/>';
    }
    if (id === 'hat_cat') {
      return '<polygon points="68,74 72,46 92,64" fill="#3a2f52"/><polygon points="132,74 128,46 108,64" fill="#3a2f52"/>' +
        '<polygon points="73,70 75,54 87,65" fill="#ff9fb5"/><polygon points="127,70 125,54 113,65" fill="#ff9fb5"/>' +
        '<path d="M68,74 Q100,62 132,74" fill="none" stroke="#3a2f52" stroke-width="5" stroke-linecap="round"/>';
    }
    return '';
  }

  function handSvg(id) {
    if (!id || id === 'hand_none') return '';
    if (id === 'hand_book') {
      return '<g transform="translate(140,166) rotate(8)"><rect x="0" y="0" width="30" height="38" rx="4" fill="#d84f5f" stroke="#fff" stroke-width="2"/><path d="M4,4 H26" stroke="#ffd76e" stroke-width="2"/><polygon points="15,12 17,18 24,18 18,22 20,28 15,24 10,28 12,22 6,18 13,18" fill="#ffd76e"/></g>';
    }
    if (id === 'hand_wand') {
      return '<line x1="140" y1="212" x2="170" y2="162" stroke="#ffd76e" stroke-width="5" stroke-linecap="round"/>' +
        '<polygon points="' + starPts(173, 156, 15, 6.5, 5) + '" fill="#ffe27a" stroke="#fff8d6" stroke-width="2"/>' +
        '<circle cx="173" cy="156" r="22" fill="#ffe27a" opacity="0.16"/>';
    }
    if (id === 'hand_shield') {
      return '<g transform="translate(140,168)"><path d="M2,2 H32 V26 C32,38 17,46 17,46 C17,46 2,38 2,26 Z" fill="#4f8cff" stroke="#ffd76e" stroke-width="3"/><path d="M10,14 H24 M10,20 H24 M10,26 H20" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>';
    }
    if (id === 'hand_compass') {
      return '<g transform="translate(154,190)"><circle r="18" fill="#ffd76e" stroke="#fff3c4" stroke-width="3"/><circle r="13" fill="#1b1740"/><polygon points="0,-10 4,0 0,10 -4,0" fill="#ff5a7a"/><polygon points="0,-10 4,0 -4,0" fill="#fff"/><circle r="2.5" fill="#ffd76e"/></g>';
    }
    if (id === 'hand_trophy') {
      return '<g transform="translate(144,168)"><path d="M6,2 H30 V16 C30,26 18,30 18,30 C18,30 6,26 6,16 Z" fill="#ffd76e" stroke="#fff3c4" stroke-width="2"/><path d="M6,6 C-2,6 -2,18 7,18 M30,6 C38,6 38,18 29,18" fill="none" stroke="#ffd76e" stroke-width="3"/><rect x="15" y="30" width="6" height="10" fill="#e0a92e"/><rect x="8" y="40" width="20" height="6" rx="2" fill="#c78f1c"/><polygon points="18,8 20,13 25,13 21,16 22,21 18,18 14,21 15,16 11,13 16,13" fill="#fff"/></g>';
    }
    if (id === 'hand_mic') {
      return '<g transform="translate(146,172) rotate(18)"><rect x="5" y="0" width="18" height="26" rx="9" fill="#3d4a78"/><rect x="9" y="4" width="10" height="16" rx="5" fill="#8fe3ff"/><rect x="11" y="26" width="6" height="16" rx="3" fill="#2b3350"/></g>';
    }
    return '';
  }

  function drawEyes(parts, lash) {
    parts.push('<ellipse class="cmp-eye" cx="86" cy="107" rx="5.4" ry="7" fill="#2b2144"/><ellipse class="cmp-eye" cx="114" cy="107" rx="5.4" ry="7" fill="#2b2144"/>');
    parts.push('<circle cx="84.3" cy="104.2" r="2.1" fill="#fff"/><circle cx="112.3" cy="104.2" r="2.1" fill="#fff"/>');
    parts.push('<circle cx="88" cy="109.6" r="1" fill="#fff" opacity="0.8"/><circle cx="116" cy="109.6" r="1" fill="#fff" opacity="0.8"/>');
    if (lash) parts.push('<path d="M80,103 L76,100 M120,103 L124,100" stroke="#2b2144" stroke-width="2" stroke-linecap="round"/>');
  }
  function drawBlush(parts, cy, col) {
    parts.push('<ellipse cx="76" cy="' + (cy || 120) + '" rx="6" ry="3.4" fill="' + (col || '#ff9aa8') + '" opacity="0.55"/><ellipse cx="124" cy="' + (cy || 120) + '" rx="6" ry="3.4" fill="' + (col || '#ff9aa8') + '" opacity="0.55"/>');
  }

  function drawHuman(parts, eq, o, female) {
    var hair = female ? '#4a2c3f' : '#33263a';
    var hairHi = female ? '#6b4258' : '#4a3852';
    /* 女生长发（在身体后面） */
    if (female) {
      parts.push('<path d="M62,98 C48,136 48,184 62,214 C76,224 92,224 100,218 C108,224 124,224 138,214 C152,184 152,136 138,98 Z" fill="' + hair + '"/>');
    }
    /* 腿和裙/裤 */
    if (o.style === 'hanfu') {
      parts.push('<path d="M72,196 L128,196 L136,262 Q100,272 64,262 Z" fill="' + o.main + '"/>');
      parts.push('<path d="M100,196 V264" stroke="' + o.dark + '" stroke-width="3" opacity="0.6"/>');
      parts.push('<rect x="78" y="264" width="18" height="10" rx="5" fill="#3a2a3a"/><rect x="104" y="264" width="18" height="10" rx="5" fill="#3a2a3a"/>');
    } else if (female) {
      parts.push('<rect x="85" y="230" width="13" height="38" rx="6" fill="#f3d3b8"/><rect x="104" y="230" width="13" height="38" rx="6" fill="#f3d3b8"/>');
      parts.push('<rect x="84" y="242" width="15" height="20" rx="4" fill="#ffffff" opacity="0.9"/><rect x="103" y="242" width="15" height="20" rx="4" fill="#ffffff" opacity="0.9"/>');
      parts.push('<path d="M66,212 L134,212 L144,258 Q100,272 56,258 Z" fill="' + o.main + '"/>');
      parts.push('<path d="M86,218 L78,257 M100,218 L100,264 M114,218 L122,257" stroke="' + o.dark + '" stroke-width="2.4" opacity="0.55"/>');
      parts.push('<rect x="78" y="264" width="19" height="12" rx="6" fill="#3a2a3a"/><rect x="103" y="264" width="19" height="12" rx="6" fill="#3a2a3a"/>');
      parts.push('<rect x="80" y="269" width="15" height="3" rx="1.5" fill="#fff" opacity="0.55"/><rect x="105" y="269" width="15" height="3" rx="1.5" fill="#fff" opacity="0.55"/>');
    } else {
      parts.push('<rect x="82" y="224" width="15" height="44" rx="7" fill="' + o.pants + '"/><rect x="103" y="224" width="15" height="44" rx="7" fill="' + o.pants + '"/>');
      parts.push('<rect x="77" y="262" width="23" height="13" rx="6" fill="#24203a"/><rect x="100" y="262" width="23" height="13" rx="6" fill="#24203a"/>');
      parts.push('<rect x="79" y="268" width="19" height="3" rx="1.5" fill="#fff" opacity="0.55"/><rect x="102" y="268" width="19" height="3" rx="1.5" fill="#fff" opacity="0.55"/>');
    }
    /* 手臂 */
    parts.push('<path d="M76,162 C64,174 58,190 56,204" fill="none" stroke="' + o.main + '" stroke-width="15" stroke-linecap="round"/>');
    parts.push('<circle cx="55" cy="207" r="8" fill="#ffe0c2"/>');
    parts.push('<path d="M124,162 C136,174 141,188 143,200" fill="none" stroke="' + o.main + '" stroke-width="15" stroke-linecap="round"/>');
    parts.push('<circle cx="144" cy="204" r="8" fill="#ffe0c2"/>');
    /* 身体服装 */
    parts.push('<rect x="70" y="150" width="60" height="84" rx="18" fill="' + o.main + '"/>');
    if (o.style === 'uniform') {
      parts.push('<polygon points="86,150 100,150 100,174 86,160" fill="#fff"/><polygon points="114,150 100,150 100,174 114,160" fill="#fff"/>');
      parts.push('<polygon points="100,170 110,176 100,190 90,176" fill="#e14b5a"/>');
      parts.push('<circle cx="100" cy="200" r="2.2" fill="#fff"/><circle cx="100" cy="212" r="2.2" fill="#fff"/>');
      parts.push('<rect x="70" y="222" width="60" height="7" fill="' + o.dark + '"/>');
    } else if (o.style === 'sport') {
      parts.push('<rect x="70" y="150" width="60" height="9" fill="#fff" opacity="0.85"/>');
      parts.push('<path d="M78,166 L78,224 M122,166 L122,224" stroke="#fff" stroke-width="3" opacity="0.65"/>');
      parts.push('<polygon points="100,186 108,192 100,200 92,192" fill="#ffd76e"/>');
      parts.push('<rect x="70" y="222" width="60" height="6" fill="' + o.dark + '"/>');
    } else if (o.style === 'hanfu') {
      parts.push('<path d="M84,150 L100,182 L116,150 Z" fill="' + o.trim + '"/>');
      parts.push('<path d="M100,182 L100,236" stroke="' + o.dark + '" stroke-width="3"/>');
      parts.push('<rect x="70" y="204" width="60" height="10" fill="#ffd76e"/><circle cx="100" cy="209" r="4" fill="#ff7a95"/>');
      parts.push('<path d="M70,176 Q100,188 130,176" fill="none" stroke="' + o.dark + '" stroke-width="3" opacity="0.6"/>');
    } else if (o.style === 'explorer') {
      parts.push('<rect x="78" y="166" width="44" height="36" rx="8" fill="#22335c"/>');
      parts.push('<circle cx="100" cy="184" r="9" fill="#4fe0ff" opacity="0.9"/><circle cx="100" cy="184" r="4" fill="#22335c"/>');
      parts.push('<rect x="70" y="214" width="60" height="8" fill="#4fe0ff" opacity="0.75"/>');
      parts.push('<rect x="64" y="158" width="12" height="26" rx="5" fill="#7b96c4"/><rect x="124" y="158" width="12" height="26" rx="5" fill="#7b96c4"/>');
    } else if (o.style === 'bachelor') {
      parts.push('<path d="M84,150 L100,190 L116,150 L128,150 L108,224 L92,224 L72,150 Z" fill="' + o.trim + '" opacity="0.85"/>');
      parts.push('<rect x="70" y="222" width="60" height="7" fill="#11101f"/>');
      parts.push('<circle cx="100" cy="202" r="4" fill="#ffd76e"/>');
    } else if (o.style === 'star') {
      parts.push('<path d="M86,150 L100,176 L114,150" fill="none" stroke="#fff8e0" stroke-width="4"/>');
      parts.push('<polygon points="' + starPts(100, 192, 14, 6, 5) + '" fill="#fff8e0"/>');
      parts.push('<rect x="70" y="222" width="60" height="8" fill="' + o.dark + '"/>');
      parts.push('<circle cx="78" cy="160" r="2" fill="#fff"/><circle cx="122" cy="160" r="2" fill="#fff"/>');
    } else if (o.style === 'sailor') {
      parts.push('<polygon points="80,150 100,168 120,150 130,166 100,186 70,166" fill="' + o.dark + '"/>');
      parts.push('<polygon points="100,168 108,174 100,188 92,174" fill="' + o.trim + '"/>');
      parts.push('<rect x="70" y="222" width="60" height="6" fill="' + o.dark + '"/>');
    }
    /* 脖子和头 */
    parts.push('<rect x="92" y="136" width="16" height="18" rx="7" fill="#f3cba9"/>');
    parts.push('<circle cx="64" cy="108" r="7" fill="#ffe0c2"/><circle cx="136" cy="108" r="7" fill="#ffe0c2"/>');
    parts.push('<circle cx="100" cy="104" r="37" fill="#ffe0c2"/>');
    parts.push('<path d="M62,104 C58,64 82,52 100,52 C120,52 142,66 138,104 C132,86 122,80 112,80 C104,89 86,89 78,79 C72,85 66,94 62,104 Z" fill="' + hair + '"/>');
    parts.push('<path d="M84,74 C92,68 108,68 116,74" fill="none" stroke="' + hairHi + '" stroke-width="3" stroke-linecap="round" opacity="0.7"/>');
    if (female) {
      parts.push('<path d="M64,96 C60,124 62,148 70,162 C64,140 64,116 68,100 Z" fill="' + hair + '"/>');
      parts.push('<path d="M136,96 C140,124 138,148 130,162 C136,140 136,116 132,100 Z" fill="' + hair + '"/>');
    }
    drawEyes(parts, female);
    drawBlush(parts, 120);
    parts.push('<path d="M94,124 Q100,130 106,124" fill="none" stroke="#b85a5a" stroke-width="2.6" stroke-linecap="round"/>');
  }

  var ANIMALS = {
    char_cat: { fur: '#f7b267', fur2: '#ffe2bb', paw: '#ffd9a8', earIn: '#ffb3c1', nose: '#e87a8a' },
    char_dog: { fur: '#dfa35f', fur2: '#fff1d6', paw: '#f3c98e', earIn: '#c98446', nose: '#3a2a25' },
    char_rabbit: { fur: '#f3f0ff', fur2: '#ffffff', paw: '#ffffff', earIn: '#ffb3c8', nose: '#ff8fa8' },
    char_panda: { fur: '#f7f7ff', fur2: '#ffffff', paw: '#2c2a3a', earIn: '#3a3748', nose: '#2c2a3a' },
    char_fox: { fur: '#f08a3c', fur2: '#fff4e6', paw: '#5a3a2a', earIn: '#ffd0a8', nose: '#2c2033' },
    char_bear: { fur: '#b57a4e', fur2: '#f0d3b0', paw: '#8f5c38', earIn: '#e0b48a', nose: '#3a2a22' },
    char_dino: { fur: '#5ed08a', fur2: '#e6f7d9', paw: '#3fb06a', earIn: '#ffd76e', nose: '#2f7a52' }
  };

  function animalVest(parts, o) {
    parts.push('<rect x="72" y="164" width="56" height="64" rx="16" fill="' + o.main + '"/>');
    if (o.style === 'uniform') {
      parts.push('<polygon points="86,164 100,164 100,184 86,174" fill="#fff"/><polygon points="114,164 100,164 100,184 114,174" fill="#fff"/>');
      parts.push('<polygon points="100,180 108,185 100,197 92,185" fill="#e14b5a"/>');
      parts.push('<circle cx="100" cy="208" r="2.2" fill="#fff"/>');
      parts.push('<rect x="72" y="220" width="56" height="6" fill="' + o.dark + '"/>');
    } else if (o.style === 'sport') {
      parts.push('<rect x="72" y="164" width="56" height="8" fill="#fff" opacity="0.85"/>');
      parts.push('<polygon points="100,190 107,195 100,202 93,195" fill="#ffd76e"/>');
      parts.push('<rect x="72" y="220" width="56" height="6" fill="' + o.dark + '"/>');
    } else if (o.style === 'hanfu') {
      parts.push('<path d="M86,164 L100,190 L114,164 Z" fill="' + o.trim + '"/>');
      parts.push('<rect x="72" y="204" width="56" height="9" fill="#ffd76e"/><circle cx="100" cy="208.5" r="3.6" fill="#ff7a95"/>');
    } else if (o.style === 'explorer') {
      parts.push('<rect x="80" y="176" width="40" height="30" rx="8" fill="#22335c"/>');
      parts.push('<circle cx="100" cy="191" r="8" fill="#4fe0ff" opacity="0.9"/><circle cx="100" cy="191" r="3.6" fill="#22335c"/>');
      parts.push('<rect x="72" y="214" width="56" height="7" fill="#4fe0ff" opacity="0.75"/>');
    } else if (o.style === 'bachelor') {
      parts.push('<path d="M86,164 L100,196 L114,164 L122,164 L106,224 L94,224 L78,164 Z" fill="' + o.trim + '" opacity="0.85"/>');
      parts.push('<rect x="72" y="220" width="56" height="6" fill="#11101f"/><circle cx="100" cy="206" r="3.6" fill="#ffd76e"/>');
    } else if (o.style === 'star') {
      parts.push('<polygon points="' + starPts(100, 196, 13, 5.5, 5) + '" fill="#fff8e0"/>');
      parts.push('<rect x="72" y="220" width="56" height="7" fill="' + o.dark + '"/>');
    } else if (o.style === 'sailor') {
      parts.push('<polygon points="82,164 100,180 118,164 126,178 100,196 74,178" fill="' + o.dark + '"/>');
      parts.push('<polygon points="100,180 107,185 100,197 93,185" fill="' + o.trim + '"/>');
      parts.push('<rect x="72" y="220" width="56" height="6" fill="' + o.dark + '"/>');
    }
  }

  function drawAnimal(parts, eq, o, id) {
    var a = ANIMALS[id] || ANIMALS.char_cat;
    var fur = a.fur, fur2 = a.fur2, paw = a.paw;
    /* 尾巴（在身体后面，带轻微摆动动画） */
    var tail = '';
    if (id === 'char_cat') tail = '<path d="M132,238 C158,240 164,214 152,200 C148,196 142,198 144,204 C150,214 146,226 130,224 Z" fill="' + fur + '"/>';
    else if (id === 'char_dog') tail = '<path d="M132,236 C154,230 158,212 146,204 C142,202 138,206 142,210 C148,216 142,226 130,226 Z" fill="' + fur + '"/>';
    else if (id === 'char_rabbit') tail = '<circle cx="150" cy="244" r="13" fill="' + fur2 + '" stroke="#e4dcf5" stroke-width="2"/>';
    else if (id === 'char_fox') tail = '<path d="M128,242 C164,250 182,220 168,198 C158,184 138,190 142,200 C158,206 164,224 130,226 Z" fill="' + fur + '"/><path d="M158,196 C170,196 178,208 176,220 C170,210 162,206 152,206 Z" fill="' + fur2 + '"/>';
    else if (id === 'char_bear') tail = '<circle cx="150" cy="248" r="9" fill="' + fur + '"/>';
    else if (id === 'char_panda') tail = '<circle cx="148" cy="242" r="10" fill="' + fur + '" stroke="#dcd6ee" stroke-width="2"/>';
    else if (id === 'char_dino') tail = '<path d="M126,238 C164,244 184,230 180,208 C176,192 158,190 156,202 C168,208 172,224 130,226 Z" fill="' + fur + '"/><polygon points="166,196 172,184 176,200" fill="' + a.earIn + '"/><polygon points="154,192 158,180 164,192" fill="' + a.earIn + '"/>';
    if (tail) parts.push('<g class="cmp-tail">' + tail + '</g>');
    /* 脚 */
    if (id === 'char_panda') {
      parts.push('<ellipse cx="82" cy="262" rx="16" ry="12" fill="' + paw + '"/><ellipse cx="118" cy="262" rx="16" ry="12" fill="' + paw + '"/>');
    } else if (id === 'char_dino') {
      parts.push('<ellipse cx="80" cy="264" rx="15" ry="10" fill="' + paw + '"/><ellipse cx="120" cy="264" rx="15" ry="10" fill="' + paw + '"/>');
    } else {
      parts.push('<ellipse cx="82" cy="264" rx="14" ry="10" fill="' + paw + '"/><ellipse cx="118" cy="264" rx="14" ry="10" fill="' + paw + '"/>');
    }
    /* 身体 */
    if (id === 'char_panda') {
      parts.push('<ellipse cx="100" cy="214" rx="37" ry="44" fill="' + fur + '"/><ellipse cx="100" cy="226" rx="23" ry="25" fill="#ffffff"/>');
      parts.push('<path d="M72,178 C56,188 54,212 64,224" fill="none" stroke="' + paw + '" stroke-width="14" stroke-linecap="round"/><path d="M128,178 C144,188 146,212 136,224" fill="none" stroke="' + paw + '" stroke-width="14" stroke-linecap="round"/>');
    } else if (id === 'char_dino') {
      parts.push('<ellipse cx="100" cy="214" rx="37" ry="44" fill="' + fur + '"/><ellipse cx="100" cy="226" rx="24" ry="26" fill="' + fur2 + '"/>');
      parts.push('<polygon points="68,182 58,170 74,172" fill="' + a.earIn + '"/><polygon points="72,200 60,194 74,190" fill="' + a.earIn + '"/>');
    } else {
      parts.push('<ellipse cx="100" cy="214" rx="37" ry="44" fill="' + fur + '"/><ellipse cx="100" cy="226" rx="23" ry="25" fill="' + fur2 + '"/>');
    }
    /* 短脖子底座（会被下面的蓬松肩颈毛自然盖住，不露长条脖子） */
    parts.push('<path d="M88,138 L112,138 L117,158 L83,158 Z" fill="' + fur + '"/>');
    /* 头（先记录位置，画完后整体放大 5% 并略下移，Q 版大头更可爱） */
    var headStart = parts.length;
    parts.push('<circle cx="100" cy="106" r="38" fill="' + fur + '"/>');
    if (id === 'char_cat') {
      parts.push('<polygon points="68,82 62,48 90,68" fill="' + fur + '"/><polygon points="132,82 138,48 110,68" fill="' + fur + '"/>');
      parts.push('<polygon points="71,76 68,58 84,69" fill="' + a.earIn + '"/><polygon points="129,76 132,58 116,69" fill="' + a.earIn + '"/>');
      parts.push('<path d="M90,72 L94,82 M100,70 L100,81 M110,72 L106,82" stroke="#c97a36" stroke-width="3" stroke-linecap="round"/>');
      parts.push('<ellipse cx="100" cy="118" rx="14" ry="10" fill="' + fur2 + '"/>');
      drawEyes(parts, false);
      parts.push('<polygon points="96,112 104,112 100,118" fill="' + a.nose + '"/><path d="M100,118 Q96,124 92,121 M100,118 Q104,124 108,121" stroke="#8a4a4a" stroke-width="2" fill="none" stroke-linecap="round"/>');
      parts.push('<path d="M72,114 L56,110 M72,119 L56,121 M128,114 L144,110 M128,119 L144,121" stroke="#d9a36a" stroke-width="2" stroke-linecap="round"/>');
    } else if (id === 'char_dog') {
      parts.push('<path d="M66,78 C50,82 48,112 62,122 C72,118 74,98 72,84 Z" fill="#b97f43"/><path d="M134,78 C150,82 152,112 138,122 C128,118 126,98 128,84 Z" fill="#b97f43"/>');
      parts.push('<ellipse cx="100" cy="120" rx="18" ry="13" fill="' + fur2 + '"/>');
      drawEyes(parts, false);
      parts.push('<ellipse cx="100" cy="113" rx="5.5" ry="4" fill="' + a.nose + '"/>');
      parts.push('<path d="M100,117 V123 M100,123 Q94,128 90,124 M100,123 Q106,128 110,124" stroke="#6b4a36" stroke-width="2" fill="none" stroke-linecap="round"/>');
      parts.push('<path d="M96,128 Q100,136 104,128 Z" fill="#ff8fa3"/>');
    } else if (id === 'char_rabbit') {
      parts.push('<ellipse cx="78" cy="42" rx="11" ry="34" fill="' + fur + '" stroke="#e1d8f5" stroke-width="2" transform="rotate(-8 78 42)"/>');
      parts.push('<ellipse cx="122" cy="42" rx="11" ry="34" fill="' + fur + '" stroke="#e1d8f5" stroke-width="2" transform="rotate(8 122 42)"/>');
      parts.push('<ellipse cx="78" cy="44" rx="5.5" ry="24" fill="' + a.earIn + '" transform="rotate(-8 78 44)"/>');
      parts.push('<ellipse cx="122" cy="44" rx="5.5" ry="24" fill="' + a.earIn + '" transform="rotate(8 122 44)"/>');
      drawEyes(parts, true);
      parts.push('<ellipse cx="100" cy="118" rx="6" ry="4.5" fill="' + a.nose + '"/>');
      parts.push('<path d="M100,122 V126 M100,126 Q94,131 90,127 M100,126 Q106,131 110,127" stroke="#b87a8a" stroke-width="2" fill="none" stroke-linecap="round"/>');
      parts.push('<rect x="96.5" y="127" width="7" height="8" rx="2" fill="#fff" stroke="#e0d6f0" stroke-width="1.5"/>');
    } else if (id === 'char_panda') {
      parts.push('<circle cx="66" cy="72" r="15" fill="' + paw + '"/><circle cx="134" cy="72" r="15" fill="' + paw + '"/>');
      parts.push('<ellipse cx="86" cy="106" rx="11" ry="13" fill="' + paw + '" transform="rotate(-18 86 106)"/><ellipse cx="114" cy="106" rx="11" ry="13" fill="' + paw + '" transform="rotate(18 114 106)"/>');
      drawEyes(parts, false);
      parts.push('<ellipse cx="100" cy="120" rx="10" ry="7" fill="' + fur2 + '"/><ellipse cx="100" cy="116" rx="4.5" ry="3.2" fill="' + a.nose + '"/>');
      parts.push('<path d="M100,119 Q96,124 92,121 M100,119 Q104,124 108,121" stroke="#4a4658" stroke-width="2" fill="none" stroke-linecap="round"/>');
    } else if (id === 'char_fox') {
      parts.push('<polygon points="66,84 56,44 92,64" fill="' + fur + '"/><polygon points="134,84 144,44 108,64" fill="' + fur + '"/>');
      parts.push('<polygon points="68,76 62,54 84,66" fill="' + a.earIn + '"/><polygon points="132,76 138,54 116,66" fill="' + a.earIn + '"/>');
      parts.push('<polygon points="56,48 62,38 68,48" fill="#3a2a2a"/><polygon points="144,48 138,38 132,48" fill="#3a2a2a"/>');
      parts.push('<path d="M64,112 C72,136 88,144 100,140 C112,144 128,136 136,112 C126,104 116,104 100,118 C84,104 74,104 64,112 Z" fill="' + fur2 + '"/>');
      drawEyes(parts, false);
      parts.push('<ellipse cx="100" cy="118" rx="5" ry="3.8" fill="' + a.nose + '"/><path d="M100,122 Q96,127 92,124 M100,122 Q104,127 108,124" stroke="#8a5a4a" stroke-width="2" fill="none" stroke-linecap="round"/>');
    } else if (id === 'char_bear') {
      parts.push('<circle cx="68" cy="74" r="15" fill="' + fur + '"/><circle cx="132" cy="74" r="15" fill="' + fur + '"/>');
      parts.push('<circle cx="68" cy="74" r="8" fill="' + a.earIn + '"/><circle cx="132" cy="74" r="8" fill="' + a.earIn + '"/>');
      parts.push('<ellipse cx="100" cy="120" rx="17" ry="12" fill="' + fur2 + '"/>');
      drawEyes(parts, false);
      parts.push('<ellipse cx="100" cy="114" rx="5.5" ry="4" fill="' + a.nose + '"/><path d="M100,118 V123 M100,123 Q95,127 91,124 M100,123 Q105,127 109,124" stroke="#6b4a36" stroke-width="2" fill="none" stroke-linecap="round"/>');
    } else if (id === 'char_dino') {
      parts.push('<polygon points="84,70 88,56 94,68" fill="' + a.earIn + '"/><polygon points="100,66 104,52 110,66" fill="' + a.earIn + '"/><polygon points="112,70 118,58 122,72" fill="' + a.earIn + '"/>');
      parts.push('<ellipse cx="100" cy="120" rx="20" ry="13" fill="' + fur2 + '"/>');
      drawEyes(parts, false);
      parts.push('<circle cx="94" cy="116" r="1.8" fill="' + a.nose + '"/><circle cx="106" cy="116" r="1.8" fill="' + a.nose + '"/><path d="M92,124 Q100,130 108,124" stroke="#2f7a52" stroke-width="2.4" fill="none" stroke-linecap="round"/>');
      parts.push('<rect x="93" y="128" width="4" height="4" rx="1" fill="#fff"/><rect x="100" y="129" width="4" height="4" rx="1" fill="#fff"/>');
    }
    /* 头部整体放大 5% 略下移（Q 版大头比例） */
    var headParts = parts.splice(headStart);
    parts.push('<g transform="translate(100,133) scale(1.05) translate(-100,-130)">' + headParts.join('') + '</g>');
    /* 蓬松肩颈毛：像小围脖一样从下巴自然过渡到肩膀，头身衔接更圆润可爱 */
    parts.push('<path d="M78,141 C70,150 72,162 78,168 L122,168 C128,162 130,150 122,141 C115,150 109,154 100,154 C91,154 85,150 78,141 Z" fill="' + fur + '" stroke="rgba(0,0,0,.07)" stroke-width="1"/>');
    parts.push('<ellipse cx="100" cy="160" rx="9" ry="6" fill="' + fur2 + '" opacity="0.92"/>');
    parts.push('<path d="M86,143 Q100,152 114,143" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="2.2" stroke-linecap="round"/>');
    drawBlush(parts, 116, 'rgba(255,140,150,0.5)');
    /* 穿衣服（小背心，不遮住动物特征） */
    animalVest(parts, o);
    /* 袖子 + 小爪子 */
    parts.push('<path d="M78,176 C66,186 60,196 58,204" fill="none" stroke="' + o.main + '" stroke-width="14" stroke-linecap="round"/>');
    parts.push('<circle cx="56" cy="207" r="8" fill="' + (id === 'char_panda' ? paw : a.paw) + '"/>');
    parts.push('<path d="M122,176 C134,186 140,194 143,200" fill="none" stroke="' + o.main + '" stroke-width="14" stroke-linecap="round"/>');
    parts.push('<circle cx="144" cy="204" r="8" fill="' + (id === 'char_panda' ? paw : a.paw) + '"/>');
  }

  function svg(cosIn) {
    var c = norm(cosIn || cos());
    var eq = c.equip || {};
    var u = ++UID;
    var o = OUTFITS[eq.outfit] || OUTFITS.outfit_uniform;
    var ch = eq.char || 'char_boy';
    var parts = [];
    parts.push('<svg class="cmp-svg" viewBox="0 0 220 300" width="220" height="300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="学习成长伙伴" style="width:100%;height:100%;display:block">');
    parts.push('<rect width="220" height="300" rx="18" fill="#141034"/>');
    parts.push(bgSvg(eq.bg, u));
    /* 披风（在身体后面） */
    if (eq.cloak && eq.cloak !== 'cloak_none') {
      var cl = CLOAKS[eq.cloak] || CLOAKS.cloak_red;
      parts.push('<path d="M72,150 C46,190 40,236 52,264 C78,274 124,274 150,264 C160,236 154,190 128,150 Z" fill="' + cl[0] + '" opacity="0.9"/>');
      parts.push('<path d="M72,150 C60,192 56,232 64,262 C84,269 104,270 112,270 C92,238 88,190 98,158 Z" fill="' + cl[1] + '" opacity="0.45"/>');
      if (eq.cloak === 'cloak_star' || eq.cloak === 'cloak_rainbow') {
        for (var s = 0; s < 6; s++) parts.push('<circle cx="' + (58 + s * 17) + '" cy="' + (196 + (s % 2) * 26) + '" r="2.4" fill="#fff" opacity="0.85"/>');
      }
    }
    parts.push('<g class="cmp-char">');
    if (ch === 'char_boy' || ch === 'char_girl') drawHuman(parts, eq, o, ch === 'char_girl');
    else drawAnimal(parts, eq, o, ch);
    /* 头饰 */
    parts.push(hatSvg(eq.hat));
    /* 手持 */
    parts.push(handSvg(eq.hand));
    parts.push('</g>');
    /* 小伙伴 */
    parts.push('<g class="cmp-pet">' + petSvg(eq.pet) + '</g>');
    /* 地面小光点 */
    parts.push('<ellipse cx="100" cy="282" rx="52" ry="8" fill="#000" opacity="0.26"/>');
    parts.push('</svg>');
    return parts.join('');
  }

  /* 把伙伴画到海报 canvas 上（异步加载；失败则回退 emoji） */
  function drawOnCanvas(x2d, cosIn, x, y, w, h, done) {
    var c = norm(cosIn || cos());
    var s = svg(c);
    var img = new Image();
    var finished = false;
    function ok() {
      if (finished) return; finished = true;
      try { x2d.drawImage(img, x, y, w, h); } catch (e) {}
      if (done) done();
    }
    function fail() {
      if (finished) return; finished = true;
      x2d.font = '800 54px "Microsoft YaHei",sans-serif';
      x2d.textAlign = 'center';
      x2d.fillStyle = '#ffd76e';
      x2d.fillText('🧑‍🚀', x + w / 2, y + h / 2);
      if (done) done();
    }
    img.onload = ok;
    img.onerror = fail;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  }

  return {
    SLOTS: SLOTS, ITEMS: ITEMS, MAP: MAP, DEFAULTS: DEFAULTS, CHARS: CHARS,
    defaultCos: defaultCos, norm: norm, isOwned: isOwned, ownedCount: ownedCount,
    totalOwnable: totalOwnable, checkUnlocks: checkUnlocks, equip: equip, buy: buy,
    ctx: ctx, svg: svg, drawOnCanvas: drawOnCanvas
  };
})();
