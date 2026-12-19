// Sample tests for Task 6. Run: npm test
import { readTimerEvent } from '../../src/tasks/sse';

test('Task 6: a timer block becomes MM:SS', () => {
  expect(readTimerEvent('event: timer\ndata: {"orderId":"A101","secondsLeft":125}')).toBe('02:05');
});

test('Task 6: a ready block becomes Ready', () => {
  expect(readTimerEvent('event: ready\ndata: {"orderId":"A101"}')).toBe('Ready');
});
