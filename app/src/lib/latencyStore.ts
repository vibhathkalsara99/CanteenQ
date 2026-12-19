// Provided code: you do not need to change this file.
// The last ping latency, shared by the Menu and Network screens outside React
// (read with useSyncExternalStore). Uses Task 2 (measureLatency). Task 1
// (networkPlan) uses the result to pick smaller photos on a slow link.
import { PING_URL } from './api';
import { measureLatency } from '@/tasks/speed';

export type LatencyState = {
  latencyMs: number | null; // null until a test has finished
  testing: boolean;
  problem: unknown; // error from measureLatency, e.g. "TODO Task 2" or a network error
};

let state: LatencyState = { latencyMs: null, testing: false, problem: null };
const listeners = new Set<() => void>();

function emit(next: LatencyState): void {
  state = next;
  listeners.forEach((notify) => notify());
}

// Measures again (average of `runs` pings). Overlapping calls are ignored.
export async function measureLatencyNow(runs = 3): Promise<void> {
  if (state.testing) return;
  emit({ ...state, testing: true });
  try {
    emit({ latencyMs: await measureLatency(PING_URL, runs), testing: false, problem: null });
  } catch (e) {
    emit({ ...state, testing: false, problem: e });
  }
}

export function subscribeLatency(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getLatency = (): LatencyState => state;
