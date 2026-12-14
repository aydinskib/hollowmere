// HOLLOWMERE game server: serves the game page and relays player state over WebSockets.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
const PORT = process.env.PORT || 3000;
const INDEX = path.join(__dirname, 'public', 'index.html');

const server = http.createServer((req, res) => {
  if (req.url === '/healthz') { res.end('ok'); return; }
  fs.readFile(INDEX, (err, data) => {
    if (err) { res.writeHead(500); res.end('index.html missing'); return; }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 8192 });
const clients = new Map(); // ws -> {id, p (presence), n, t, alive}
let dirty = true;

wss.on('connection', ws => {
  if (clients.size >= 300) { ws.close(); return; }
  const id = crypto.randomBytes(6).toString('hex');
  clients.set(ws, { id, p: {}, n: 0, t: Date.now(), alive: true });
  ws.send(JSON.stringify({ t: 'hi', id }));
  ws.on('pong', () => { const c = clients.get(ws); if (c) c.alive = true; });
  ws.on('message', buf => {
    const c = clients.get(ws); if (!c) return;
    const now = Date.now();
    if (now - c.t > 1000) { c.t = now; c.n = 0; }
    if (++c.n > 40 || buf.length > 4096) return;       // rate + size limit
    let o; try { o = JSON.parse(buf); } catch (e) { return; }
    if (!o || typeof o !== 'object' || Array.isArray(o)) return;
    o.sq = typeof o.sq === 'string' ? o.sq.replace(/[^a-z0-9]/g, '').slice(0, 8) : '';
    c.p = o; dirty = true;
  });
  ws.on('close', () => { clients.delete(ws); dirty = true; });
});

// Broadcast each party's state to its members at 20 Hz.
setInterval(() => {
  if (!dirty) return; dirty = false;
  const groups = {};
  for (const c of clients.values()) (groups[c.p.sq || ''] = groups[c.p.sq || ''] || []).push(c);
  for (const [ws, c] of clients) {
    if (ws.readyState !== 1) continue;
    const members = c.p.sq ? groups[c.p.sq] : [c];
    const p = {}; for (const m of members) p[m.id] = m.p;
    ws.send(JSON.stringify({ t: 's', p }));
  }
}, 50);

// Drop dead connections.
setInterval(() => {
  for (const [ws, c] of clients) { if (!c.alive) { ws.terminate(); continue; } c.alive = false; ws.ping(); }
}, 30000);

server.listen(PORT, () => console.log('Hollowmere server running on port ' + PORT));
