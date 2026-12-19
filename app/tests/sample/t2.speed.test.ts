// Sample tests for Task 2. Run: npm test
// fetch is replaced by a fake that "takes" a set number of milliseconds.
import { measureLatency } from '../../src/tasks/speed';

afterEach(() => jest.useRealTimers());

test('Task 2: returns the average round-trip time', async () => {
  jest.useFakeTimers({ now: 1_000_000 });
  const delays = [40, 50, 60];
  global.fetch = jest.fn(async () => {
    jest.advanceTimersByTime(delays.shift() ?? 0); // this request takes 40, then 50, then 60 ms
    return { ok: true } as Response;
  });
  await expect(measureLatency('http://server/ping', 3)).resolves.toBe(50);
});
