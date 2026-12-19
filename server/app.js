/*
 * ============================================================================
 *  CanteenQ backend · IN3510 Assignment 2
 *
 *  DO NOT MODIFY THIS FILE.
 *  The backend is complete. Your work is only in app/src/tasks/.
 *  The grader uses its own clean copy of this server, so any change you make
 *  here is ignored and can make your app stop working with the grader.
 * ============================================================================
 *
 * One port serves everything:
 *
 *   REST       GET  /ping                 tiny reply, for the latency test
 *              GET  /menu                 today's menu
 *              GET  /queue                how many orders are waiting (the app POLLS this)
 *              POST /orders               place an order: { "itemId": "kottu", "user": "214001A" }
 *   SSE        GET  /events?order=<id>    server pushes the order countdown every second
 *   WebSocket  ws://<host>:8080/chat      kitchen chat, both directions (?user=214001A names the student)
 *   Staff      /kitchen.html              kitchen page: see orders, add time, reply in chat
 *              GET  /orders, POST /orders/:id/add, POST /orders/:id/ready
 *
 * "user" is the student's index number from app/student.json. It is optional:
 * without it, orders and chat messages show no index.
 *
 * Everything lives in memory. Restarting the server clears orders and chat.
 */

const crypto = require('node:crypto');
const http = require('node:http');
const path = require('node:path');
const cors = require('cors');
const express = require('express');
const { WebSocketServer, WebSocket } = require('ws');

const MENU = [
  { id: 'rice-curry', name: 'Rice & curry (chicken)', price: 350, emoji: '🍛', photoId: 292 },
  { id: 'veg-rice', name: 'Rice & curry (vegetable)', price: 250, emoji: '🥗', photoId: 1080 },
  { id: 'kottu', name: 'Chicken kottu', price: 450, emoji: '🍜', photoId: 429 },
  { id: 'string-hoppers', name: 'String hoppers (10) + kiri hodi', price: 200, emoji: '🍥', photoId: 102 },
  { id: 'fish-bun', name: 'Fish bun', price: 80, emoji: '🥐', photoId: 488 },
  { id: 'plain-tea', name: 'Plain tea', price: 40, emoji: '🍵', photoId: 225 },
  { id: 'milk-coffee', name: 'Milk coffee', price: 100, emoji: '☕', photoId: 30 },
];

const HISTORY_LIMIT = 20;
const KEEP_ALIVE_MS = 10_000;
const SOCKET_CHECK_MS = 30_000;

// A student's index number (e.g. 214001A), or null. Letters and digits only, so it is safe to show anywhere.
function studentIndex(value) {
  const text = typeof value === 'string' ? value.trim().toUpperCase() : '';
  return /^[0-9A-Z]{1,12}$/.test(text) ? text : null;
}

function createApp({ prepSeconds = 60, autoReply = true } = {}) {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '4kb' }));
  app.use(express.static(path.join(__dirname, 'public')));

  const menuUpdatedAt = Date.now();
  const orders = new Map(); // id -> { id, item, secondsLeft, status, placedAt }
  const watchers = new Map(); // order id -> Set of SSE responses
  let nextOrderNumber = 101;

  // ---------- REST ----------

  app.get('/', (_req, res) => {
    res.type('text').send('CanteenQ server is running.\nKitchen page: /kitchen.html\n');
  });

  app.get('/ping', (_req, res) => {
    res.set('Cache-Control', 'no-store').json({ ok: true, at: Date.now() });
  });

  app.get('/menu', (_req, res) => {
    res.json({ updatedAt: menuUpdatedAt, items: MENU });
  });

  const waiting = () => [...orders.values()].filter((o) => o.status === 'preparing');

  app.get('/queue', (_req, res) => {
    const list = waiting();
    const longest = list.reduce((max, o) => Math.max(max, o.secondsLeft), 0);
    res.set('Cache-Control', 'no-store').json({
      ordersAhead: list.length,
      waitMinutes: Math.ceil(longest / 60),
      at: Date.now(),
    });
  });

  app.post('/orders', (req, res) => {
    const item = MENU.find((m) => m.id === req.body?.itemId);
    if (!item) return res.status(400).json({ error: 'Unknown itemId' });
    const order = {
      id: `A${nextOrderNumber++}`,
      user: studentIndex(req.body?.user),
      item: { id: item.id, name: item.name, price: item.price, emoji: item.emoji },
      secondsLeft: prepSeconds,
      status: 'preparing',
      placedAt: Date.now(),
    };
    orders.set(order.id, order);
    res.status(201).json(order);
  });

  // Staff routes, used by kitchen.html
  app.get('/orders', (_req, res) => {
    res.json([...orders.values()].sort((a, b) => b.placedAt - a.placedAt));
  });

  app.post('/orders/:id/add', (req, res) => {
    const order = orders.get(req.params.id);
    if (!order) return res.status(404).json({ error: 'No such order' });
    const seconds = Number(req.body?.seconds) || 30;
    if (order.status === 'ready') order.status = 'preparing';
    order.secondsLeft += seconds;
    pushTimer(order);
    res.json(order);
  });

  app.post('/orders/:id/ready', (req, res) => {
    const order = orders.get(req.params.id);
    if (!order) return res.status(404).json({ error: 'No such order' });
    order.secondsLeft = 0;
    markReady(order);
    res.json(order);
  });

  // ---------- SSE: the server owns the timer and pushes it ----------

  const sseBlock = (event, data) => `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;

  function send(orderId, text) {
    for (const res of watchers.get(orderId) ?? []) res.write(text);
  }

  function pushTimer(order) {
    send(order.id, sseBlock('timer', { orderId: order.id, secondsLeft: order.secondsLeft }));
  }

  function markReady(order) {
    order.status = 'ready';
    send(order.id, sseBlock('ready', { orderId: order.id }));
  }

  app.get('/events', (req, res) => {
    const order = orders.get(String(req.query.order ?? ''));
    if (!order) return res.status(404).json({ error: 'No such order' });

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write(': connected\n\n'); // a comment line: the stream is open

    if (!watchers.has(order.id)) watchers.set(order.id, new Set());
    watchers.get(order.id).add(res);

    // Send the current state at once, so a new screen does not wait a second.
    res.write(order.status === 'ready' ? sseBlock('ready', { orderId: order.id }) : sseBlock('timer', { orderId: order.id, secondsLeft: order.secondsLeft }));

    req.on('close', () => watchers.get(order.id)?.delete(res));
  });

  // ONE timer on the server for every order. Phones only display what it pushes.
  const tick = setInterval(() => {
    for (const order of orders.values()) {
      if (order.status !== 'preparing') continue;
      order.secondsLeft = Math.max(0, order.secondsLeft - 1);
      if (order.secondsLeft === 0) markReady(order);
      else pushTimer(order);
    }
  }, 1000);

  // Keep-alive comments stop proxies and phones from closing a quiet stream.
  const keepAlive = setInterval(() => {
    for (const set of watchers.values()) for (const res of set) res.write(': keep-alive\n\n');
  }, KEEP_ALIVE_MS);

  // ---------- WebSocket: kitchen chat ----------

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/chat' });
  const history = [];

  function broadcast(message) {
    history.push(message);
    if (history.length > HISTORY_LIMIT) history.shift();
    const text = JSON.stringify(message);
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) client.send(text);
    }
  }

  const chatMessage = (from, text, user = null) => ({ type: 'chat', id: crypto.randomUUID(), from, user, text, at: Date.now() });
  const kitchenOnline = () => [...wss.clients].some((c) => c.role === 'kitchen');

  wss.on('connection', (socket, req) => {
    const params = new URL(req.url, 'http://x').searchParams;
    const role = params.get('role') === 'kitchen' ? 'kitchen' : 'student';
    const user = role === 'student' ? studentIndex(params.get('user')) : null;
    socket.role = role;
    socket.isAlive = true;
    socket.on('pong', () => {
      socket.isAlive = true;
    });

    for (const m of history) socket.send(JSON.stringify(m)); // catch up on recent chat

    socket.on('message', (raw) => {
      let input;
      try {
        input = JSON.parse(String(raw));
      } catch {
        return;
      }
      const text = typeof input?.text === 'string' ? input.text.trim() : '';
      if (input?.type !== 'chat' || text.length === 0 || text.length > 300) return;
      broadcast(chatMessage(role, text, user));

      if (role === 'student' && autoReply && !kitchenOnline()) {
        const to = user ? `${user}, noted` : 'Noted';
        setTimeout(() => broadcast(chatMessage('kitchen', `${to}: "${text}". We will tell the cook.`)), 1500);
      }
    });
  });

  // Protocol-level ping: drop sockets that died without saying goodbye.
  const socketCheck = setInterval(() => {
    for (const socket of wss.clients) {
      if (!socket.isAlive) {
        socket.terminate();
        continue;
      }
      socket.isAlive = false;
      socket.ping();
    }
  }, SOCKET_CHECK_MS);

  function close() {
    clearInterval(tick);
    clearInterval(keepAlive);
    clearInterval(socketCheck);
    for (const set of watchers.values()) for (const res of set) res.end();
    for (const socket of wss.clients) socket.terminate();
    wss.close();
    return new Promise((resolve) => server.close(() => resolve()));
  }

  return { app, server, close };
}

module.exports = { createApp, MENU };
