// Provided code: you do not need to change this file.
// Polls GET /queue outside React. The Menu screen sets the poll rate and reads
// the result with useSyncExternalStore. Uses Task 4 (startPolling).
import { fetchQueue, type Queue } from './api';
import { startPolling } from '@/tasks/polling';

export type QueueState = {
  queue: Queue | null;
  error: string | null; // last request failed
  problem: unknown; // error thrown by startPolling, e.g. "TODO Task 4"
  pollMs: number | null;
};

let state: QueueState = { queue: null, error: null, problem: null, pollMs: null };
let stop: (() => void) | null = null;
const listeners = new Set<() => void>();

function emit(next: QueueState): void {
  state = next;
  listeners.forEach((notify) => notify());
}

function loadQueue(): void {
  fetchQueue()
    .then((queue) => emit({ ...state, queue, error: null }))
    .catch((e: unknown) => emit({ ...state, error: e instanceof Error ? e.message : String(e) }));
}

// null stops polling (offline, app in the background, or screen closed).
export function setPollRate(pollMs: number | null): void {
  if (pollMs === state.pollMs && (stop || pollMs === null)) return;
  stop?.();
  stop = null;
  if (pollMs === null) {
    emit({ ...state, pollMs, problem: null });
    return;
  }
  try {
    stop = startPolling(loadQueue, pollMs);
    emit({ ...state, pollMs, problem: null });
  } catch (e) {
    emit({ ...state, pollMs, problem: e });
  }
}

export function subscribeQueue(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getQueue = (): QueueState => state;
