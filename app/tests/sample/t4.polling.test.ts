// Sample tests for Task 4. Run: npm test
// Fake timers let the test jump forward in time.
import { startPolling } from '../../src/tasks/polling';

test('Task 4: runs at once, then every interval', () => {
  jest.useFakeTimers();
  const task = jest.fn();
  const stop = startPolling(task, 5000);
  expect(task).toHaveBeenCalledTimes(1); // straight away
  jest.advanceTimersByTime(10_000);
  expect(task).toHaveBeenCalledTimes(3); // + after 5 s and 10 s
  stop();
  jest.useRealTimers();
});
