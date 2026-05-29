// DrawSync - real-time collaborative drawing board
// Single Node.js process: HTTP server serves index.html, WebSocket broadcasts strokes.

const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 4010;
const HTML_PATH = path.join(__dirname, 'index.html');

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    fs.readFile(HTML_PATH, (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end('index.html missing');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(data);
    });
    return;
  }
  if (req.url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, clients: wss.clients.size }));
    return;
  }
  res.writeHead(404);
  res.end('not found');
});

const wss = new WebSocketServer({ server });

// Replay buffer so late joiners see existing drawing.
const history = [];
const MAX_HISTORY = 5000;

function broadcast(raw, exclude) {
  for (const client of wss.clients) {
    if (client === exclude) continue;
    if (client.readyState === 1) client.send(raw);
  }
}

let nextId = 1;
const palette = ['#ff5577', '#ffaa33', '#ffdd44', '#55cc66', '#33aaff', '#9966ff', '#ff77dd'];

wss.on('connection', (ws) => {
  const id = nextId++;
  const color = palette[(id - 1) % palette.length];
  ws.userId = id;
  ws.userColor = color;

  ws.send(JSON.stringify({ type: 'welcome', id, color, clients: wss.clients.size }));
  if (history.length) ws.send(JSON.stringify({ type: 'replay', strokes: history }));
  broadcast(JSON.stringify({ type: 'peers', count: wss.clients.size }));

  ws.on('message', (buf) => {
    let msg;
    try { msg = JSON.parse(buf.toString()); } catch { return; }

    if (msg.type === 'stroke' && Array.isArray(msg.points) && msg.points.length) {
      const stroke = {
        type: 'stroke',
        id,
        color: msg.color || color,
        size: Math.min(40, Math.max(1, Number(msg.size) || 3)),
        points: msg.points.slice(0, 2000),
      };
      history.push(stroke);
      if (history.length > MAX_HISTORY) history.shift();
      broadcast(JSON.stringify(stroke), ws);
      return;
    }

    if (msg.type === 'clear') {
      history.length = 0;
      broadcast(JSON.stringify({ type: 'clear' }), null);
      return;
    }
  });

  ws.on('close', () => {
    broadcast(JSON.stringify({ type: 'peers', count: wss.clients.size }));
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`DrawSync running on http://0.0.0.0:${PORT}`);
  console.log(`Tailscale: http://kokos-mac-mini:${PORT}  (or http://100.102.166.19:${PORT})`);
});
