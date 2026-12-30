/* ===== 天津特色填空题专项（数学 6 题 18 分常考类型 + 英语适当形式填空） ===== */
window.LESSONS = window.LESSONS || [];
window.LESSONS.push(
{
  id: 'math-fill', subject: 'math', tag: '填空专项',
  name: '天津填空 18 分专项',
  goal: ['拿下天津数学填空题 6 题 18 分：科学记数法、绝对值、数轴距离、单项式', '掌握同类项求参、整体代入、规律探究、新定义运算', '会做方程含参与数轴折叠这类填空压轴'],
  abt: {
    and: '选择和大题你都在练了。',
    but: '填空题没有选项可猜，规律探究和新定义运算最容易“看着会、写不对”。',
    then: '这一课把天津填空题的 12 种常考类型一次练全，写完自动判分。'
  },
  pre: [
    { q: '把 520000 写成 5.2×10ⁿ 的形式，n = ？', opts: ['5', '4', '6', '52'], a: 0, why: ['对！小数点向左移动 5 位，n=5。', '移动了 5 位，不是 4 位。', '位数数错了。', 'n 是指数，与原数大小不是一回事。'] },
    { q: '若 3xᵐy² 与 −5x³yⁿ 是同类项，则 m、n 分别是？', opts: ['m=3，n=2', 'm=2，n=3', 'm=3，n=3', 'm=−5，n=3'], a: 0, why: ['对！相同字母的指数分别相等：m=3，n=2。', 'm、n 弄反了。', 'n 应等于 2。', '与系数无关。'] }
  ],
  pages: [
    {
      title: '天津填空题：6 题 18 分，考什么？',
      text: '常考 6 类：<b>①概念</b>（科学记数法、绝对值、相反数、单项式系数）<b>②数轴</b>（两点距离、中点、折叠）<b>③整式</b>（同类项求参、整体代入）<b>④规律探究</b>（数字规律、图形规律）<b>⑤新定义运算</b> <b>⑥方程含参与角度计算</b>。<br>技巧：规律题先写出前几项找“差”或“平方”；新定义题照样子代入；折叠问题折痕就是<b>中点</b>。',
      sim: 'm1',
      tip: '拖动滑块体会：两点的中点 = 两数之和的一半，折叠的折痕就是中点。',
      hook: '口诀：折叠找中点，规律看差或平方，新定义照样代'
    }
  ],
  quiz: [
    { type: 'fill', q: '把 520000 用科学记数法表示为 5.2×10ⁿ，则 n = ____', accept: ['5'], explain: '小数点从 520000 末尾移到 5 后面，共移动 5 位，所以 n=5。' },
    { type: 'fill', q: '|−3| 的相反数是 ____', accept: ['-3'], explain: '|−3|=3，3 的相反数是 −3。注意先算绝对值，再取相反数。' },
    { type: 'fill', q: '数轴上表示 −2 和 5 的两个点之间的距离是 ____', accept: ['7'], explain: '距离 = |5−(−2)| = |5+2| = 7。' },
    { type: 'fill', q: '单项式 −(2/3)x²y 的系数是 ____', accept: ['-2/3'], explain: '系数是数字因数，包括前面的符号，所以是 −2/3（次数才是 2+1=3）。' },
    { type: 'fill', q: '若 3xᵐy² 与 −5x³yⁿ 是同类项，则 m+n = ____', accept: ['5'], explain: '同类项要求相同字母指数相同：m=3，n=2，所以 m+n=5。' },
    { type: 'fill', q: '已知 a+b=3，则 2a+2b−1 = ____', accept: ['5'], explain: '整体代入：2a+2b−1 = 2(a+b)−1 = 2×3−1 = 5。' },
    { type: 'fill', q: '一列数：1，4，9，16，25，…，则第 8 个数是 ____', accept: ['64'], explain: '这是平方数列：第 n 个数为 n²，第 8 个 = 8² = 64。' },
    { type: 'fill', q: '用火柴棒摆正方形：摆 1 个用 4 根，每多摆 1 个就多用 3 根。摆 10 个正方形需要 ____ 根', accept: ['31'], explain: '摆 n 个用 4+3(n−1)=3n+1 根；n=10 时，3×10+1=31 根。' },
    { type: 'fill', q: '定义新运算：a※b = a²−2b，则 3※(−1) = ____', accept: ['11'], explain: '照样代入：3²−2×(−1)=9+2=11。注意负负得正。' },
    { type: 'fill', q: '若 x=2 是方程 3x−2a=4 的解，则 a = ____', accept: ['1'], explain: '把 x=2 代入：3×2−2a=4，6−2a=4，解得 a=1。' },
    { type: 'fill', q: '一个角的补角是它的余角的 3 倍，则这个角是 ____ 度', accept: ['45'], explain: '设这个角为 x：180−x=3(90−x)，180−x=270−3x，2x=90，x=45。' },
    { type: 'fill', q: '将数轴折叠，使表示 −2 的点与表示 4 的点重合，则折痕经过的点表示的数是 ____', accept: ['1'], explain: '折痕经过两点的中点：(−2+4)÷2=1。' }
  ],
  think: { q: '为什么“摆 n 个正方形”的火柴棒数是 3n+1，而不是 4n？', hint: '想想两个正方形拼在一起时，有几条边共用。', ref: '每多摆一个正方形就与前一个共用一条边，所以只需再加 3 根：4+3(n−1)=3n+1。' },
  transfer: { q: '如果折叠后“表示 −2 的点与表示 10 的点重合”，折痕经过哪个点？表示 −6 的点会与哪个点重合？', hint: '折痕是中点，对称点到折痕距离相等。', ref: '折痕为 (−2+10)÷2=4；−6 到折痕的距离是 10，对称点 = 4+10=14。' },
  summary: ['科学记数法：a×10ⁿ，n 是小数点移动位数', '同类项：相同字母指数相同，与系数无关', '规律题：先看差，再考虑平方或 3n+1 型', '新定义照样代入；折叠折痕=中点'],
  hook: '口诀：折叠找中点，规律看差和平方，新定义照样代，含参把解代回去'
},
{
  id: 'english-fill', subject: 'english', tag: '填空专项',
  name: '适当形式填空专项',
  goal: ['熟练“用所给词的适当形式填空”：时态、三单、名词复数、代词', '掌握 be 动词、have got、Whose、It\'s time to 等高频考点', '做到看到标志词就能秒填正确答案'],
  abt: {
    and: '语法规则你都学过了。',
    but: '一到填空就忘加 s、忘改时态，白白丢分。',
    then: '这一课用 10 道天津常考填空题，把每个易错点练成条件反射。'
  },
  pre: [
    { q: 'Look! The girl ___ (dance).', opts: ['is dancing', 'dances', 'dance', 'dancing'], a: 0, why: ['对！Look! 用现在进行时 be+doing。', 'dances 是一般现在时。', '缺 be 动词。', '只有 doing 没有 be 不完整。'] },
    { q: 'He ___ to school by bike every day.', opts: ['goes', 'go', 'going', 'is go'], a: 0, why: ['对！every day 用一般现在时，三单 goes。', '三单要加 es。', '缺 be 动词。', '结构错误。'] }
  ],
  pages: [
    {
      title: '适当形式填空：先看标志词，再变形',
      text: '四步法：<b>①找标志词</b>（Look!/now → 进行时；every day/usually → 一般现在时）→ <b>②看主语</b>（三单加 s/es）→ <b>③看词性</b>（名词注意复数、代词注意形容词性物主代词）→ <b>④检查固定搭配</b>（It\'s time to do、have got、Whose）。',
      sim: 'e2',
      tip: '用句子变形器复习三单和句式，再开始下面的填空。',
      hook: '口诀：先找标志词，再看主语单复，最后固定搭配'
    }
  ],
  quiz: [
    { type: 'fill', q: 'Look! The girl ________ (dance) in the classroom.', accept: ['is dancing'], explain: 'Look! 是现在进行时标志：be + doing；主语 the girl 是单数，用 is dancing。' },
    { type: 'fill', q: 'He ________ (go) to school by bike every day.', accept: ['goes'], explain: 'every day 用一般现在时；主语 he 三单，go 加 es → goes。' },
    { type: 'fill', q: 'There ________ (be) some milk in the glass.', accept: ['is'], explain: 'milk 是不可数名词，there be 用 is。' },
    { type: 'fill', q: 'My mother ________ (not watch) TV in the evening.', accept: ['doesn\'t watch', 'does not watch'], explain: '一般现在时否定：主语三单用 doesn\'t，后接动词原形 watch。' },
    { type: 'fill', q: 'These are my ________ (photo).', accept: ['photos'], explain: 'these are 提示复数；photo 的复数直接加 s → photos（不是 photoes）。' },
    { type: 'fill', q: 'This is ________ (I) pen.', accept: ['my'], explain: '名词 pen 前用形容词性物主代词 my（我的）。' },
    { type: 'fill', q: 'She ________ (have) got two brothers.', accept: ['has'], explain: 'have got 表示“有”；主语 she 三单，用 has got。' },
    { type: 'fill', q: '________ (who) bag is this?', accept: ['whose'], explain: '问“谁的”用 Whose，后接名词。' },
    { type: 'fill', q: 'They ________ (play) basketball now.', accept: ['are playing'], explain: 'now 提示现在进行时；主语 they 复数，用 are playing。' },
    { type: 'fill', q: 'It\'s time ________ (have) lunch.', accept: ['to have'], explain: '固定句型 It\'s time to do sth.（到做某事的时间了），用不定式 to have。' }
  ],
  think: { q: '为什么 photo 的复数是 photos，而 tomato 的复数是 tomatoes？', hint: '想想哪些以 o 结尾的词要加 es。', ref: '以 o 结尾的名词多数直接加 s（photo、piano、radio 等外来词或缩略词）；少数常见的加 es，如 tomato、potato、hero。' },
  transfer: { q: '把句子 “He plays basketball every day.” 改成“他正在打篮球”，动词要怎样变？', hint: '时间从 every day 变成 now。', ref: 'He is playing basketball now. 时间状语决定时态：every day → 一般现在时 plays；now → 现在进行时 is playing。' },
  summary: ['Look!/now → be + doing', 'every day/usually → 一般现在时，三单加 s 或 es', '不可数名词前 there be 用 is；复数名词注意拼写', '固定句型：It\'s time to do / have got / Whose + 名词'],
  hook: '口诀：先找标志词，再看主语单复，固定搭配别忘记'
});
