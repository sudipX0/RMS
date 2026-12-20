// Zero-dependency local static server. Node.js 18+; the website itself is plain HTML/CSS/JS.
import http from 'node:http';
import {createReadStream} from 'node:fs';
import {stat, realpath} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root = await realpath(fileURLToPath(new URL('./dist/', import.meta.url)));
const safePath = candidate => candidate === root || candidate.startsWith(root + path.sep);
const mime = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8',
  '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg',
  '.jpeg':'image/jpeg', '.svg':'image/svg+xml', '.woff':'font/woff',
  '.woff2':'font/woff2', '.txt':'text/plain; charset=utf-8', '.json':'application/json'
};
let port = Number(process.env.PORT || 8000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT must be an integer between 1 and 65535.');
  process.exit(1);
}
const firstPort = port;
function reply(res, status, message) {
  if (res.headersSent) { res.end(); return; }
  res.writeHead(status, {'Content-Type':'text/plain; charset=utf-8'});
  res.end(message);
}
const server = http.createServer(async (req,res)=>{
  if (!['GET','HEAD'].includes(req.method)) return reply(res,405,'Method not allowed');
  try {
    const requested = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let filename = path.resolve(root, '.' + requested);
    if (!safePath(filename)) return reply(res,403,'Forbidden');
    let info = await stat(filename);
    if (info.isDirectory()) {
      filename = path.join(filename,'index.html');
      info = await stat(filename);
    }
    filename = await realpath(filename);
    if (!safePath(filename) || !info.isFile()) return reply(res,403,'Forbidden');
    res.writeHead(200, {'Content-Type':mime[path.extname(filename).toLowerCase()] || 'application/octet-stream',
      'Content-Length':info.size,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
    if (req.method === 'HEAD') return res.end();
    createReadStream(filename).on('error',()=>res.destroy()).pipe(res);
  } catch(err) {
    return reply(res,err instanceof URIError?400:404,err instanceof URIError?'Bad request':'Not found');
  }
});
server.on('error', err => {
  if (err.code === 'EADDRINUSE' && port < Math.min(firstPort + 19, 65535)) {
    port++;
    server.listen(port,'127.0.0.1');
  } else { console.error(err.message); process.exitCode=1; }
});
server.on('listening',()=> {
  console.log('\nTHE KATHMANDU - local prototype');
  console.log('Open http://127.0.0.1:' + server.address().port + '/ in your browser.');
  console.log('Keep this window open. Press Ctrl+C to stop.\n');
});
server.listen(port,'127.0.0.1');
