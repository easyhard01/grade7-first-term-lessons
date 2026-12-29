/* ===== 英语 6 课（独立互动课件） ===== */
window.LESSONS = window.LESSONS || [];
window.LESSONS.push(
{
  id: 'english-1', subject: 'english', tag: '第 1 课',
  name: '名词与代词',
  goal: ['能把名词变复数，说出变化规则', '能用对主格、宾格和物主代词'],
  abt: {
    and: '你会说 book，也会说 I、you、he。',
    but: '为什么 box 变复数不是 boxs 而是 boxes？I like ___（她）到底用 she 还是 her？',
    then: '这一课用翻转卡把名词变复数的规则一个个翻出来。'
  },
  pre: [
    { q: 'box 的复数是什么？', opts: ['boxes', 'boxs', 'boxies', 'box'], a: 0, why: ['对！以 x 结尾加 es。', 'x 结尾不能只加 s。', '不是变 y 为 i。', '这是单数。'] },
    { q: 'I like ___（她）.', opts: ['her', 'she', 'hers', 'he'], a: 0, why: ['对！动词后面用宾格 her。', 'she 是主格，不能放在 like 后面。', 'hers 是名词性物主代词。', 'he 是“他”。'] }
  ],
  pages: [
    {
      title: '名词变复数：翻一翻、记规则',
      text: '点开单词卡，看它的复数和变化规则：<b>+s、+es、变 y 为 i+es、不规则</b>。',
      sim: 'e1',
      tip: '把 8 张卡都翻一遍，再试着背出：“黑人英雄爱吃西红柿土豆”',
      hook: '口诀：一般 +s；s/x/ch/sh 结尾 +es；辅音+y 变 i+es；o 结尾多数 +es（photo 例外）'
    }
  ],
  quiz: [
    { q: 'There are many ____ on the farm.', opts: ['children', 'childs', 'child', 'childes'], a: 0, why: ['对！child 的复数是 children。', 'child 是不规则变化。', 'many 后面要用复数。', '不是 childes。'], explain: 'child 的复数是 children。' },
    { q: 'Mr. Green is ____ teacher. We all like ____.', opts: ['our; him', 'we; he', 'our; he', 'ours; him'], a: 0, why: ['对！第一空 our + 名词，第二空 like 后用宾格 him。', 'we 不能修饰名词。', 'like 后面要用宾格。', 'ours 后面不能加名词。'], explain: '形容词性物主代词 our 修饰 teacher；动词 like 后用宾格 him。' },
    { q: '—Is this your pen? —Yes, ____.', opts: ['it is', 'this is', 'he is', 'that is'], a: 0, why: ['对！回答 this/that 的疑问用 it 代替。', '回答里不用 this。', '笔不是人，不用 he。', '不用 that。'], explain: '回答 this/that 的一般疑问句，用 it 代替。' },
    { q: '____ books are mine.', opts: ['These', 'This', 'That', 'It'], a: 0, why: ['对！books 是复数，用 these。', 'this 后面接单数。', 'that 后面接单数。', 'it 不能修饰名词。'], explain: 'books 是复数，要用 these（这些）。' },
    { q: 'There is some ____ in the glass.', opts: ['milk', 'books', 'apples', 'friends'], a: 0, why: ['对！milk 是不可数名词。', 'books 是可数名词复数，要用 are。', 'apples 可数复数。', 'friends 可数复数。'], explain: 'milk 是不可数名词，There is 后接不可数名词。' }
  ],
  think: { q: '为什么 tomato 变复数加 es，而 photo 只加 s？', hint: '有个好记的口诀：黑人英雄爱吃西红柿土豆。', ref: 'negro、hero、tomato、potato 这几个 o 结尾的名词加 es；photo 等多数 o 结尾词直接加 s。' },
  transfer: { q: '把 “This is my book.” 改成复数句。', hint: 'this→these，my book→my books，is→are。', ref: 'These are my books.' },
  summary: ['名词复数：一般 +s；s/x/ch/sh 结尾 +es；辅音+y 变 i+es', '不规则：child→children，man→men，foot→feet', '主格作主语；宾格放动词/介词后', '形容词性物主代词 + 名词；名词性物主代词单独用'],
  hook: '口诀：动词后宾格，名词前用“形容词性”，单独用“名词性”'
},
{
  id: 'english-2', subject: 'english', tag: '第 2 课',
  name: '一般现在时与 be 动词',
  goal: ['能根据主语正确使用 am / is / are', '能写出一般现在时的肯定句、否定句和疑问句'],
  abt: {
    and: '你会说 I am a student. He is my friend.',
    but: '为什么 He 后面的动词要加 s？变疑问句时加的那个 does 又是干什么的？',
    then: '这一课做一个“句子变形器”：切换主语和句式，看动词自己变。'
  },
  pre: [
    { q: 'He ____ to school by bike every day.', opts: ['goes', 'go', 'going', 'to go'], a: 0, why: ['对！主语 He 是三单，go→goes。', 'He 后面要用三单。', 'every day 用一般现在时。', '不能用不定式。'] },
    { q: '____ your father a doctor? —Yes, he is.', opts: ['Is', 'Are', 'Am', 'Do'], a: 0, why: ['对！your father 是单数，用 Is。', 'Are 用于复数或 you。', 'Am 只跟 I。', 'Do 不用于 be 动词提问。'] }
  ],
  pages: [
    {
      title: '句子变形器：主语一换，动词就变',
      text: '选主语 <b>I / He / They</b>，再选 <b>肯定 / 否定 / 疑问</b>，看句子怎么变化。',
      sim: 'e2',
      tip: '重点看 He 和 They 的差别：He 的动词加 s；变疑问用 Does，后面动词还原。',
      hook: '口诀：三单动词加 s；否定疑问用 does / doesn\'t，后面动词回原形'
    }
  ],
  quiz: [
    { q: 'She ____ have lunch at school.', opts: ["doesn't", "don't", "isn't", "aren't"], a: 0, why: ['对！She 是三单，否定用 doesn\'t。', 'She 不是第一人称。', 'have 是实义动词，不用 isn\'t。', 'aren\'t 只用于复数或 you。'], explain: '主语 She 是三单，否定用 doesn\'t，后面动词还原为 have。' },
    { q: 'Does he ____ English every day?', opts: ['study', 'studies', 'studying', 'studied'], a: 0, why: ['对！Does 后面动词还原成原形。', 'Does 已经承担了三单变化。', 'Does 后面不能加 ing。', 'every day 用一般现在时。'], explain: '助动词 Does 后面动词还原成原形 study。' },
    { q: 'My brother ____ his homework every evening.', opts: ['does', 'do', 'doing', 'to do'], a: 0, why: ['对！My brother 是三单，do→does。', '主语是三单。', '谓语不能只有 doing。', '连用动词不对。'], explain: 'every evening 用一般现在时；My brother 是三单，do→does。' },
    { q: 'My sister ____ a new bike.', opts: ['has', 'have', 'haves', 'having'], a: 0, why: ['对！三单用 has。', 'have 用于 I / you / 复数。', 'have 的三单是 has。', '不能单独用 having。'], explain: '主语 My sister 是第三人称单数，have 变 has。' },
    { q: 'The sun ____ in the east.', opts: ['rises', 'rise', 'rising', 'rose'], a: 0, why: ['对！客观事实用一般现在时，the sun 是三单。', 'The sun 是三单。', '不能只有 rising。', 'rose 是过去式，这里用一般现在时。'], explain: '客观事实用一般现在时；The sun 是三单，rise→rises。' }
  ],
  think: { q: '为什么 Does he go…? 里用 go 而不用 goes？', hint: 'Does 已经替动词承担了三单的“s”。', ref: '助动词 does 已经体现了三单，所以后面的实义动词要还原成原形 go。' },
  transfer: { q: '把 “He plays football.” 改成否定句和一般疑问句。', hint: '用 doesn\'t / Does，动词还原成 play。', ref: '否定：He doesn\'t play football. 疑问：Does he play football?' },
  summary: ['be 动词：I am / you are / he is / she is / it is / we are / they are', '一般现在时标志词：usually, often, every day, on Sundays', '三单变化：+s / +es / 辅音+y 变 i+es / have→has', '否定、疑问用 don\'t / doesn\'t / do / does，后面动词还原'],
  hook: '口诀：我用 am 你用 are，is 连着他她它；三单动词加 s，does 后面回原形'
},
{
  id: 'english-3', subject: 'english', tag: '第 3 课',
  name: '现在进行时与时间表达',
  goal: ['能说出现在进行时的结构 be + doing 并正确变形动词', '能读懂并说出时间的英文表达（顺读、逆读）'],
  abt: {
    and: '你会说 I go to school. 也认识 7:45 这样的时间。',
    but: '“我正在做作业” 用英文怎么说？7:45 为什么可以说 a quarter to eight？',
    then: '这一课拖时钟的指针，边转边把时间“说”出来。'
  },
  pre: [
    { q: 'Look! The children ____ football.', opts: ['are playing', 'play', 'plays', 'is playing'], a: 0, why: ['对！Look! 提示现在进行时，children 是复数。', 'Look! 表示正在发生。', 'children 是复数，不用 plays。', 'children 是复数，不用 is。'] },
    { q: 'run 的现在分词是什么？', opts: ['running', 'runing', 'runs', 'run'], a: 0, why: ['对！重读闭音节双写 n 再加 ing。', '要双写 n。', 'runs 是三单。', 'run 是原形。'] }
  ],
  pages: [
    {
      title: '互动时钟：拖一拖，时间就会“说”了',
      text: '拖动滑块改变时间：左边是时钟，右边自动给出 <b>数字时间、顺读、逆读</b> 三种说法。',
      sim: 'e3',
      tip: '拖到 7:45，记住 a quarter to eight（差一刻八点）。',
      hook: '口诀：整点 o\'clock，半点 half past，一刻 a quarter past / to'
    }
  ],
  quiz: [
    { q: 'My sister ____ her homework now.', opts: ['is doing', 'does', 'do', 'are doing'], a: 0, why: ['对！now 提示现在进行时，My sister 是单数。', 'now 要用进行时。', 'My sister 是单数。', '单数用 is。'], explain: 'now 提示现在进行时；My sister 是单数，用 is doing。' },
    { q: 'Look! The boy is ____ in the river.', opts: ['swimming', 'swiming', 'swims', 'swim'], a: 0, why: ['对！swim 要双写 m。', '要双写 m。', 'is 后面不能接三单。', 'is 后面不能用原形。'], explain: 'swim 是重读闭音节，双写 m 再加 ing：swimming。' },
    { q: '—What time is it? —It\'s ____. (7:45)', opts: ['a quarter to eight', 'a quarter past seven', 'half past seven', 'ten to eight'], a: 0, why: ['对！7:45 是差一刻到八点。', 'a quarter past seven 是 7:15。', 'half past seven 是 7:30。', 'ten to eight 是 7:50。'], explain: '7:45 = a quarter to eight（差一刻八点）。' },
    { q: 'They ____ TV now.', opts: ['are watching', 'watch', 'watches', 'is watching'], a: 0, why: ['对！now 用现在进行时，They 是复数，用 are。', 'now 用进行时。', 'They 不是三单。', 'They 用 are。'], explain: 'now 提示现在进行时；They 是复数，用 are watching。' },
    { q: '—Are they playing basketball? —Yes, ____.', opts: ['they are', 'they do', 'they is', 'they will'], a: 0, why: ['对！用 be 动词回答。', '问句是 Are they… 用 are 答。', 'they 不用 is。', '不是将来时。'], explain: '现在进行时的一般疑问句用 be 动词作答：Yes, they are.' }
  ],
  think: { q: '现在进行时和一般现在时最大的区别是什么？', hint: '一个说“正在做”，一个说“经常做”。', ref: '现在进行时（be + doing）表示此刻正在进行；一般现在时表示经常性、习惯性的动作。' },
  transfer: { q: '把 “He reads books.” 改成现在进行时。', hint: '加 be 动词，动词变 ing。', ref: 'He is reading books.' },
  summary: ['现在进行时 = be (am/is/are) + 动词-ing', '动词-ing：一般 +ing；去 e +ing；重读闭音节双写 +ing', '顺读：7:45 seven forty-five；逆读：a quarter to eight', '标志词：now, look, listen, at the moment'],
  hook: '口诀：进行时 be + doing；时间顺读直接念，逆读 past / to 记心间'
},
{
  id: 'english-4', subject: 'english', tag: '第 4 课',
  name: '介词、疑问词与 There be',
  goal: ['能用对 in / on / at 等时间介词和方位介词', '能用 There be 句型和特殊疑问词提问'],
  abt: {
    and: '你会说 in、on、at，也认识 what、where。',
    but: '同样是“在早上”，为什么有时用 in，有时用 on？There be 到底用 is 还是 are？',
    then: '这一课把介词一个个“填”进句子里，填对就叫你记住规则。'
  },
  pre: [
    { q: 'My birthday is ____ May.', opts: ['in', 'on', 'at', 'of'], a: 0, why: ['对！月份前用 in。', 'on 用于具体某一天。', 'at 用于时刻。', 'of 不表示时间。'] },
    { q: 'There ____ a book and two pens on the desk.', opts: ['is', 'are', 'be', 'am'], a: 0, why: ['对！就近原则，最近的是 a book。', '离 be 最近的是单数 a book。', 'be 要变形。', 'am 只跟 I。'] }
  ],
  pages: [
    {
      title: '介词填空：把合适的介词点出来',
      text: '每道题选一个介词填进空格：<b>in 年季月，on 具体天，at 时刻</b>；方位介词看位置关系。',
      sim: 'e4',
      tip: '注意 “on the evening of December 31st”：具体到某一天的晚上用 on。',
      hook: '口诀：in 年季月，on 具体天，at 时刻；There be 就近原则'
    }
  ],
  quiz: [
    { q: 'We have a party ____ the evening of December 31st.', opts: ['on', 'in', 'at', 'for'], a: 0, why: ['对！具体某一天的晚上用 on。', 'in the evening 是一般的晚上。', 'at 用于时刻。', 'for 表示持续多久。'], explain: '具体某一天的晚上用 on：on the evening of December 31st。' },
    { q: 'The library is ____ the bank and the post office.', opts: ['between', 'in', 'on', 'under'], a: 0, why: ['对！between A and B 在两者之间。', 'in 是在里面。', 'on 是在上面。', 'under 是在下面。'], explain: 'between A and B 表示“在 A 和 B 之间”。' },
    { q: '—____ is your English teacher? —Mr. Wang.', opts: ['Who', 'Where', 'When', 'How'], a: 0, why: ['对！问人用 Who。', 'Where 问地点。', 'When 问时间。', 'How 问方式。'], explain: '答语是人名，问“谁”用 Who。' },
    { q: '—____ is the T-shirt? —It\'s 50 yuan.', opts: ['How much', 'How many', 'How old', 'What time'], a: 0, why: ['对！问价钱用 How much。', 'How many 问数量。', 'How old 问年龄。', 'What time 问时间。'], explain: '问价钱用 How much。' },
    { q: 'There ____ some milk and two eggs on the table.', opts: ['is', 'are', 'have', 'has'], a: 0, why: ['对！就近原则：milk 不可数，用 is。', '最近的是不可数名词 milk。', 'There be 不用 have。', 'There be 不用 has。'], explain: '就近原则：离 be 最近的是不可数名词 milk，用 is。' }
  ],
  think: { q: '为什么 “in the morning” 但 “on Monday morning”？', hint: '看有没有具体到某一天。', ref: '泛指的早上用 in the morning；具体到某一天（Monday、Sunday morning）要用 on。' },
  transfer: { q: '翻译：“我的书包在椅子下面，桌子上有一本书。”', hint: 'under the chair；There is a book on the desk.', ref: 'My schoolbag is under the chair. There is a book on the desk.' },
  summary: ['in 年、季、月；on 具体某天；at 时刻', '方位：in 里、on 上、under 下、between 之间、next to 旁边', '特殊疑问词：Who 谁 / Where 哪 / When 何时 / Why 为什么 / How 怎样', 'There be：就近原则；不能和 have 混用'],
  hook: '口诀：in 年季月、on 具体天、at 时刻；There be 看最近'
},
{
  id: 'english-5', subject: 'english', tag: '第 5 课',
  name: '冠词、数词与句型',
  goal: ['能根据读音判断用 a 还是 an', '能用对祈使句、感叹句和常见数词'],
  abt: {
    and: '你知道 a 和 an 都表示“一个”，也会说 two、three。',
    but: 'hour 前面为什么用 an，useful 前面为什么用 a？看字母还是看读音？',
    then: '这一课做“a / an 判断器”：一个个词点过去，自己找出规律。'
  },
  pre: [
    { q: '____ English book', opts: ['an', 'a', 'the', '不填'], a: 0, why: ['对！English 以元音音素开头，用 an。', 'a 用于辅音音素开头。', 'the 表示特指。', '单数可数名词前要加冠词。'] },
    { q: '____ hour', opts: ['an', 'a', 'the', '不填'], a: 0, why: ['对！h 不发音，开头是元音音素，用 an。', 'a 用于辅音音素开头。', 'the 表示特指。', '这儿缺冠词。'] }
  ],
  pages: [
    {
      title: 'a 还是 an？点一点就知道',
      text: '看词，判断前面用 <b>a</b> 还是 <b>an</b>：看的是<b>读音</b>，不是字母。',
      sim: 'e5',
      tip: '特别注意 hour（h 不发音→an）和 useful（读 /juː/ 辅音→a）。',
      hook: '口诀：元音音素前用 an，辅音音素前用 a；hour 用 an，useful 用 a'
    }
  ],
  quiz: [
    { q: 'This is ____ useful book.', opts: ['a', 'an', 'the', '/'], a: 0, why: ['对！useful 读 /juːsfl/，开头是辅音音素。', 'useful 开头是辅音音素 /j/。', 'the 表示特指。', '单数可数名词前要加冠词。'], explain: 'useful 开头是辅音音素 /j/，用 a。' },
    { q: '____ nice day it is!', opts: ['What a', 'What', 'How', 'How a'], a: 0, why: ['对！感叹名词 day，用 What a + 形容词 + 单数名词。', 'day 是可数名词单数，要加 a。', 'How 后面跟形容词或副词。', 'How 后面不能加 a。'], explain: '感叹名词 day，用 What a + 形容词 + 单数名词。' },
    { q: '____ beautiful the flowers are!', opts: ['How', 'What', 'What a', 'How a'], a: 0, why: ['对！感叹形容词 beautiful，用 How。', 'What 后面跟名词。', 'What a 后面跟单数名词。', 'How 后面不加 a。'], explain: '感叹形容词 beautiful，用 How + 形容词 + 主语 + 谓语。' },
    { q: '____ talk in class.', opts: ['Don\'t', 'Doesn\'t', 'Aren\'t', 'Not'], a: 0, why: ['对！祈使句的否定用 Don\'t + 动词原形。', 'Doesn\'t 用于第三人称单数。', 'Aren\'t 是 be 动词。', 'Not 不能直接开头。'], explain: '祈使句否定：Don\'t + 动词原形。' },
    { q: 'Twenty + five = ____.', opts: ['twenty-five', 'twenty five', 'thirty', 'twenty-fivety'], a: 0, why: ['对！21–99 的两位数，十位和个位之间加连字符。', '要加连字符。', '20+5 不等于 30。', '没有这种写法。'], explain: '两位数写法：twenty-five（加连字符）。' }
  ],
  think: { q: '为什么 “an hour” 用 an，而 “a useful book” 用 a？', hint: '看的是读音，不是首字母。', ref: 'hour 的 h 不发音，读音以元音音素开头，用 an；useful 读 /juːsfl/，开头是辅音音素 /j/，用 a。' },
  transfer: { q: '用 What / How 各写一个感叹句。', hint: 'What a nice day! / How nice!', ref: 'What a nice day! How nice the weather is!' },
  summary: ['a / an 看读音：元音音素前用 an，辅音音素前用 a', 'the 用于特指、上文提过、独一无二的事物', '祈使句：动词原形开头，否定 Don\'t + 原形', '感叹句：What + (a/an) + 形容词 + 名词；How + 形容词/副词'],
  hook: '口诀：a/an 看读音，hour 用 an，useful 用 a；感叹 What 修名词，How 修形副'
},
{
  id: 'english-6', subject: 'english', tag: '第 6 课',
  name: '情景交际与写作',
  goal: ['能对问候、感谢、道歉、天气等问题做出得体回答', '能用常见句型完成自我介绍小短文'],
  abt: {
    and: '你会说 hello、thank you，也认识 what、how。',
    but: '别人说 Thank you，你回什么？How are you 和 How do you do 又怎么答？',
    then: '这一课做对话配对接龙：问句和答语一对一对配起来。'
  },
  pre: [
    { q: '—Thank you for your help. —____.', opts: ['You\'re welcome.', 'Thank you.', 'I\'m sorry.', 'That\'s right.'], a: 0, why: ['对！回答感谢用 You\'re welcome。', '别人谢你，你要说“不客气”。', 'I\'m sorry 是道歉。', 'That\'s right 是“对了”。'] },
    { q: '—How are you? —____.', opts: ['I\'m fine, thank you.', 'I\'m twelve.', 'It\'s sunny.', 'Yes, I do.'], a: 0, why: ['对！How are you 是问好。', '回答年龄是 How old 的问题。', '回答天气是 What\'s the weather like。', 'Yes, I do 回答 Do you… 的问题。'] }
  ],
  pages: [
    {
      title: '对话配对：问句 ↔ 答语',
      text: '先点左边的问句，再点右边合适的答语，配对成功就变绿。',
      sim: 'e6',
      tip: '全部配完再读一遍，这是考试里的“情景交际”原题哦。',
      hook: '口诀：感谢 You\'re welcome，道歉 It doesn\'t matter，问好 I\'m fine'
    }
  ],
  quiz: [
    { q: '—I\'m sorry I\'m late. —____.', opts: ['It doesn\'t matter.', 'You\'re welcome.', 'Thank you.', 'That\'s right.'], a: 0, why: ['对！回答道歉用 It doesn\'t matter。', 'You\'re welcome 回答感谢。', 'Thank you 是道谢。', 'That\'s right 是“对了”。'], explain: '回答道歉用 It doesn\'t matter（没关系）。' },
    { q: '—What\'s the weather like today? —____', opts: ['It\'s sunny.', 'It\'s Tuesday.', 'It\'s 5 o\'clock.', 'It\'s mine.'], a: 0, why: ['对！问天气用 It\'s sunny 回答。', 'It\'s Tuesday 是回答星期几。', 'It\'s 5 o\'clock 是回答时间。', 'It\'s mine 是回答归属。'], explain: '问天气的回答是 It\'s sunny（晴朗）。' },
    { q: '—What\'s your name? —____', opts: ['My name is Li Hua.', 'I\'m fine.', 'He is Li Hua.', 'Yes, I am.'], a: 0, why: ['对！标准回答是 My name is Li Hua. / I\'m Li Hua.', 'I\'m fine 是回答 How are you。', '问的是“你”的名字。', 'Yes, I am 回答 Are you… 的问题。'], explain: '问名字的标准回答：My name is Li Hua. / I\'m Li Hua.' },
    { q: '—Can I help you? —____', opts: ['Yes, please. I want a T-shirt.', 'Yes, I can.', 'No, I don\'t.', 'It\'s fine.'], a: 0, why: ['对！购物时常用 Yes, please. + 想要的东西。', '回答的是“要不要帮忙”，不是“能不能”。', 'No, I don\'t 回答 Do you…。', 'It\'s fine 是回答 How are you 的。'], explain: '回答店员的 Can I help you? 用 Yes, please. + 想要的东西。' },
    { q: '—May I speak to Tom? —____', opts: ['Hold on, please.', 'Yes, I am Tom.', 'Who are you?', 'That\'s all right.'], a: 0, why: ['对！电话用语：请稍等 Hold on, please.', '电话用语要说 This is Tom speaking.', '太不礼貌了。', 'That\'s all right 是回答感谢或道歉的。'], explain: '电话用语：Hold on, please. / This is Tom speaking.' }
  ],
  think: { q: '电话里介绍自己说 “This is Tom speaking.” 或者 “I am Tom.” 哪个对？', hint: '电话里有一套专门的说法。', ref: '电话里说 This is Tom speaking.（我是汤姆）。I am Tom 一般不用于电话自我介绍。' },
  transfer: { q: '写 2 句自我介绍：名字 + 爱好（用 I like…）。', hint: 'My name is … I like …', ref: '示例：My name is Li Hua. I like playing football.' },
  summary: ['问候：How are you? — I\'m fine, thank you.', '感谢：Thank you. — You\'re welcome.', '道歉：Sorry. — It doesn\'t matter.', '购物：Can I help you? / How much is it?；电话：This is … speaking.'],
  hook: '口诀：感谢 Welcome，道歉 Doesn\'t matter，问好 I\'m fine，电话 This is'
}
);
