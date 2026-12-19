// Provided code: you do not need to change this file.
// Keeps the kitchen chat connection outside React. The Chat screen reads it with
// useSyncExternalStore. The socket opens when the screen subscribes and closes
// when it unsubscribes. Uses Task 5 (connectChat).
import { WS_URL } from './config';
import { connectChat, type ChatConnection, type ChatMessage } from '@/tasks/websocket';

// The server also sends the student's index number (null for the kitchen or when not set).
export type ShownMessage = ChatMessage & { user?: string | null };

export type ChatState = {
  messages: ShownMessage[];
  problem: unknown; // error thrown by connectChat, e.g. "TODO Task 5"
};

let state: ChatState = { messages: [], problem: null };
let connection: ChatConnection | null = null;
const listeners = new Set<() => void>();

function emit(next: ChatState): void {
  state = next;
  listeners.forEach((notify) => notify());
}

function open(): void {
  try {
    connection = connectChat(WS_URL, (m) => {
      // The server sends recent history on every new connection: skip messages we already have.
      if (!state.messages.some((x) => x.id === m.id)) emit({ ...state, messages: [...state.messages, m] });
    });
    emit({ ...state, problem: null });
  } catch (e) {
    connection = null;
    emit({ ...state, problem: e });
  }
}

export function subscribeChat(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) open();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      connection?.close();
      connection = null;
    }
  };
}

export const getChat = (): ChatState => state;

export function sendChat(text: string): void {
  if (!connection) throw new Error('Chat is not connected');
  connection.send(text);
}
