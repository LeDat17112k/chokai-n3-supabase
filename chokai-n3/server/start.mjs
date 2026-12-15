import {createServer as httpServer} from 'node:http';
import {createServer as httpsServer} from 'node:https';
import {createReadStream,existsSync,mkdirSync,readFileSync,statSync} from 'node:fs';
import {createHash,timingSafeEqual} from 'node:crypto';
import {extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {spawn} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {progressApi} from './progress-api.mjs';

const port = Number(process.env.CHOKAI_PORT ?? 8787);
const host = process.env.CHOKAI_HOST ?? '127.0.0.1';
const password = process.env.CHOKAI_PASSWORD;
const certPath = process.env.CHOKAI_TLS_CERT;
const keyPath = process.env.CHOKAI_TLS_KEY;
const tls = Boolean(keyPath && certPath);
if (Boolean(keyPath) !== Boolean(certPath)) throw new Error('Cần thiết lập cả CHOKAI_TLS_CERT và CHOKAI_TLS_KEY.');
if (!['127.0.0.1','::1','localhost'].includes(host) && !password) throw new Error('Đặt CHOKAI_PASSWORD trước khi mở cho máy khác.');

const root = fileURLToPath(new URL('../dist/client/',import.meta.url));
const folder = resolve(process.env.CHOKAI_DATA_DIR ?? fileURLToPath(new URL('../data',import.meta.url)));
mkdirSync(folder,{recursive:true});
const db = new DatabaseSync(resolve(folder,'chokai.sqlite'));
db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
db.exec(readFileSync(new URL('../drizzle/0000_progress.sql',import.meta.url),'utf8'));
const storage = {
  async read(owner) {
    const row = db.prepare('SELECT revision,document FROM learning_progress WHERE owner=?').get(owner);
    return row ? {revision:row.revision,document:JSON.parse(row.document)} : null;
  },
  async write(owner,revision,document) {
    const result = revision === 0 ?
      db.prepare('INSERT OR IGNORE INTO learning_progress (owner,revision,document) VALUES (?,1,?)').run(owner,document) :
      db.prepare('UPDATE learning_progress SET revision=revision+1,document=? WHERE owner=? AND revision=?').run(document,owner,revision);
    return result.changes === 1;
  }
};
const mime = {
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.mp3':'audio/mpeg','.pdf':'application/pdf','.webp':'image/webp','.png':'image/png',
  '.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json'
};
const hash = value => createHash('sha256').update(value).digest();
const authorization = password ? hash('Basic ' + Buffer.from('chokai:' + password).toString('base64')) : null;

async function handle(req,res) {
  try {
    if (authorization && !timingSafeEqual(authorization,hash(req.headers.authorization ?? ''))) {
      res.writeHead(401,{'WWW-Authenticate':'Basic realm="Chokai"','Cache-Control':'no-store'}).end('Chokai');
      return;
    }
    // Access is gated once at the server; both machines use the same owner's database.
    const scheme = tls || (process.env.CHOKAI_TRUST_PROXY === '1' && req.headers['x-forwarded-proto'] === 'https') ? 'https' : 'http';
    const url = new URL(req.url,scheme + '://' + req.headers.host);
    if (url.pathname === '/api/progress') {
      const body = req.method === 'POST' ? {body:Readable.toWeb(req),duplex:'half'} : {};
      const result = await progressApi(new Request(url,{method:req.method,headers:req.headers,...body}),'owner',storage);
      res.writeHead(result.status,Object.fromEntries(result.headers));
      res.end(Buffer.from(await result.arrayBuffer()));
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
    const relative = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
    const target = resolve(root,'.' + relative);
    if (!target.startsWith(resolve(root) + sep) || !existsSync(target) || !statSync(target).isFile()) {
      res.writeHead(404).end(); return;
    }
    const size = statSync(target).size;
    const headers = {'Content-Type':mime[extname(target)] ?? 'application/octet-stream','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'};
    const range = req.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
    let start = 0;
    let end = size - 1;
    if (range && (range[1] || range[2])) {
      start = range[1] ? Number(range[1]) : Math.max(0,size - Number(range[2]));
      end = range[1] && range[2] ? Math.min(end,Number(range[2])) : end;
      if (start > end) { res.writeHead(416,{'Content-Range':'bytes */' + size}).end(); return; }
      headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
    }
    headers['Content-Length'] = end - start + 1;
    res.writeHead(headers['Content-Range'] ? 206 : 200,headers);
    if (req.method === 'HEAD' || size === 0) res.end();
    else await pipeline(createReadStream(target,{start,end}),res);
  } catch {
    if (!res.headersSent) res.writeHead(500).end();
    else res.destroy();
  }
}

const server = tls ? httpsServer({cert:readFileSync(certPath),key:readFileSync(keyPath)},handle) : httpServer(handle);
server.listen(port,host,() => {
  const boundPort = server.address().port;
  const url = (tls ? 'https' : 'http') + '://localhost:' + boundPort;
  console.log('Chōkai · ' + url + ' · ' + folder);
  if (process.argv.includes('--open') && process.platform === 'win32') spawn('cmd.exe',['/d','/c','start','',url],{stdio:'ignore',windowsHide:true});
});
