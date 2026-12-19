// Sample tests for Task 1. Run: npm test
// These are only examples. The grader uses more tests, so follow every HINT.
import { networkPlan } from '../../src/tasks/network';

test('Task 1: fast Wi-Fi gives big photos and polls every 5 s', () => {
  expect(networkPlan({ type: 'wifi', isConnected: true, latencyMs: 40 })).toEqual({ photoWidth: 1080, pollMs: 5000 });
});

test('Task 1: offline loads nothing and does not poll', () => {
  expect(networkPlan({ type: 'wifi', isConnected: false, latencyMs: 40 })).toEqual({ photoWidth: 0, pollMs: null });
});
