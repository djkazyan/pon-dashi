// iPad 版：app/ の中から Web アプリに要るファイルを docs/ipad/ にコピーする（GitHub Pages で配る）。
// 使い方：npm run ipad
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const src = path.join(root, 'app');
const out = path.join(root, 'docs', 'ipad');
const sw = fs.readFileSync(path.join(src, 'sw.js'), 'utf8');
const files = JSON.parse('[' + sw.match(/var FILES = \[([\s\S]*?)\];/)[1].replace(/'/g, '"') + ']').filter((f) => f !== './');
fs.rmSync(out, { recursive: true, force: true });
for (const f of files.concat(['sw.js'])) {
  fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true });
  fs.copyFileSync(path.join(src, f), path.join(out, f));
}
console.log('docs/ipad に ' + (files.length + 1) + ' 個のファイルをコピーしました');
