// iPad 版（docs/ipad）が app/ と同じ中身で、版がそろっていることを確かめる
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const sw = fs.readFileSync(path.join(root, 'app', 'sw.js'), 'utf8');
const pkg = require(path.join(root, 'package.json'));

test('service worker の版が package.json と同じ', () => {
  assert.strictEqual(sw.match(/var VERSION = '([^']+)'/)[1], pkg.version);
});

test('service worker が覚えるファイルがそろっている', () => {
  const files = JSON.parse('[' + sw.match(/var FILES = \[([\s\S]*?)\];/)[1].replace(/'/g, '"') + ']').filter((f) => f !== './');
  for (const f of files) assert.ok(fs.existsSync(path.join(root, 'app', f)), f + ' がない');
  // index.html が読み込む js・css は全部入っている
  const html = fs.readFileSync(path.join(root, 'app', 'index.html'), 'utf8');
  for (const m of html.matchAll(/(?:src|href)="([^"?#]+\.(?:js|css))/g)) assert.ok(files.includes(m[1]), m[1] + ' が FILES にない');
});

test('docs/ipad が app/ と同じ（npm run ipad を忘れていない）', () => {
  const files = JSON.parse('[' + sw.match(/var FILES = \[([\s\S]*?)\];/)[1].replace(/'/g, '"') + ']').filter((f) => f !== './').concat(['sw.js']);
  // 画像は送る途中で作り直されることがあるので、文字のファイルだけ比べる
  for (const f of files.filter((x) => !/\.png$/.test(x))) {
    const a = fs.readFileSync(path.join(root, 'app', f));
    const b = path.join(root, 'docs', 'ipad', f);
    assert.ok(fs.existsSync(b) && a.equals(fs.readFileSync(b)), 'docs/ipad/' + f + ' が古い（npm run ipad）');
  }
});
