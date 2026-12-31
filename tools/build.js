/* 打包脚本：把 css + js 内联成单文件 HTML（手机直接打开）
 * 新架构：35 节独立互动课件（每课一个仿真 + 目标/ABT/前测/练习错因/思考迁移/总结）
 * 用法：node tools/build.js
 */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');

const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
const files = [
  'js/core.js',
  'js/sims-core.js',
  'js/sims-math.js',
  'js/sims-chinese.js',
  'js/sims-english.js',
  'js/sims-history.js',
  'js/sims-geo.js',
  'js/sims-polity.js',
  'js/sims-bio.js',
  'js/sims-future.js',
  'js/lessons-math.js',
  'js/lessons-chinese.js',
  'js/lessons-english.js',
  'js/lessons-history.js',
  'js/lessons-geo.js',
  'js/lessons-polity.js',
  'js/lessons-final.js',
  'js/lessons-fill.js',
  'js/lessons-bio.js',
  'js/lessons-future.js',
  'js/exams.js',
  'js/companion.js',
  'js/lesson.js',
  'js/app.js'
];

let scripts = '';
for (const f of files) {
  let code = fs.readFileSync(path.join(root, f), 'utf8');
  code = code.replace(/<\/script>/gi, '<\\/script>');
  scripts += '<script>\n' + code + '\n</script>\n';
}

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="format-detection" content="telephone=no">
<meta name="theme-color" content="#0e0b29">
<title>初一上 · 互动课件</title>
<style>
${css}
</style>
</head>
<body>
<div id="bg-fx"></div>
<div id="app"></div>
<canvas id="fx"></canvas>
<div id="toast"></div>
${scripts}</body>
</html>
`;

const out1 = path.join(root, 'index.html');
const out2 = path.join(root, '初一上互动课件.html');
fs.writeFileSync(out1, html, 'utf8');
fs.writeFileSync(out2, html, 'utf8');
console.log('打包完成：' + out1);
console.log('打包完成：' + out2);
console.log('单文件大小：' + Math.round(Buffer.byteLength(html, 'utf8') / 1024) + ' KB');
