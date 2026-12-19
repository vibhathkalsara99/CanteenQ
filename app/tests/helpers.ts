// Test helpers. Provided code: do not change.
import http from 'node:http';
import { WebSocket as NodeWebSocket } from 'ws';

// The CanteenQ server from ../../server, started inside the test on a free port.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { createApp } = require('../../server/app') as {
  createApp: (options: { prepSeconds?: number; autoReply?: boolean }) => {
    server: import('node:http').Server;
    close: () => Promise<void>;
  };
};

export type TestServer = { httpUrl: string; wsUrl: string; close: () => Promise<void> };

export function startServer(options: { prepSeconds?: number; autoReply?: boolean } = {}): Promise<TestServer> {
  const { server, close } = createApp({ autoReply: false, ...options });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address() as import('node:net').AddressInfo;
      resolve({ httpUrl: `http://127.0.0.1:${port}`, wsUrl: `ws://127.0.0.1:${port}/chat`, close });
    });
  });
}

// Jest has no built-in WebSocket like a phone does: use the `ws` package, which has the same API.
export function useNodeWebSocket(): void {
  (globalThis as unknown as { WebSocket: unknown }).WebSocket = NodeWebSocket;
}

export { NodeWebSocket };

export async function waitFor(check: () => boolean, ms = 3000): Promise<void> {
  const end = Date.now() + ms;
  while (!check()) {
    if (Date.now() > end) throw new Error('Timed out waiting');
    await new Promise((r) => setTimeout(r, 20));
  }
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Plain Node HTTP (the jest-expo environment replaces fetch with React Native's version).

export function httpJson<T>(method: string, url: string, body?: unknown): Promise<T> {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, headers: { 'Content-Type': 'application/json' } }, (res) => {
      let text = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => (text += chunk));
      res.on('end', () => resolve(JSON.parse(text) as T));
    });
    req.on('error', reject);
    req.end(body === undefined ? undefined : JSON.stringify(body));
  });
}

// Opens an SSE stream and resolves with the first block whose event is `event`.
export function firstSseBlock(url: string, event: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      let text = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        text += chunk;
        const block = text.split('\n\n').find((b) => b.startsWith(`event: ${event}`));
        if (block) {
          req.destroy();
          resolve(block);
        }
      });
    });
    req.on('error', (e) => (e.message === 'socket hang up' ? undefined : reject(e)));
  });
}
