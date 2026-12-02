// Dev server: assembles index.src.html + components/*.html on each request.
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = __dirname, PORT = process.env.PORT || 5173;
const TYPES = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.png':'image/png', '.svg':'image/svg+xml', '.webp':'image/webp', '.woff2':'font/woff2', '.txt':'text/plain' };
// Only these paths are public. Everything else (server, build files, sources) returns 404.
const PUBLIC = /^\/(assets\/|vendor\/|styles\.css$|main\.js$|robots\.txt$)/;
const assemble = () => fs.readFileSync(path.join(ROOT, 'index.src.html'), 'utf8')
  .replace(/<!--@include (components\/[\w-]+\.html)-->/g, (_, f) => fs.readFileSync(path.join(ROOT, f), 'utf8').trimEnd());
const send = (res, code, body, type = 'text/plain') => { res.writeHead(code, { 'Content-Type': type }); res.end(body); };
http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch { return send(res, 400, 'Bad request'); }
  if (url.includes('\0')) return send(res, 400, 'Bad request');
  if (url === '/' || url === '/index.html') return send(res, 200, assemble(), 'text/html; charset=utf-8');
  if (!PUBLIC.test(url)) return send(res, 404, 'Not found');
  const file = path.normalize(path.join(ROOT, url));
  if (!file.startsWith(ROOT + path.sep)) return send(res, 404, 'Not found');
  fs.readFile(file, (err, data) => err ? send(res, 404, 'Not found') : send(res, 200, data, TYPES[path.extname(file)] || 'application/octet-stream'));
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
