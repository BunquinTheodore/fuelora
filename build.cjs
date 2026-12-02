// Static build: assembles the page, minifies CSS/JS, copies assets into dist/.
const fs = require('fs'), path = require('path'), esbuild = require('esbuild');
const OUT = path.join(__dirname, 'dist');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync('index.src.html', 'utf8')
  .replace(/<!--@include (components\/[\w-]+\.html)-->/g, (_, f) => fs.readFileSync(f, 'utf8').trimEnd())
  .replace(/<!--(?!\[)[\s\S]*?-->/g, '')
  .replace(/\n\s*\n+/g, '\n');
fs.writeFileSync(path.join(OUT, 'index.html'), html);
esbuild.buildSync({ entryPoints: ['main.js'], outfile: path.join(OUT, 'main.js'), minify: true, target: 'es2019' });
esbuild.buildSync({ entryPoints: ['styles.css'], outfile: path.join(OUT, 'styles.css'), minify: true });
for (const d of ['assets', 'vendor']) fs.cpSync(d, path.join(OUT, d), { recursive: true });
fs.copyFileSync('robots.txt', path.join(OUT, 'robots.txt'));
const size = (f) => (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(1) + ' KB';
console.log('built dist:', 'index.html', size('index.html'), '| main.js', size('main.js'), '| styles.css', size('styles.css'));
