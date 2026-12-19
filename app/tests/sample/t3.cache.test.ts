// Sample tests for Task 3. Run: npm test
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadWithCache } from '../../src/tasks/cache';

beforeEach(() => AsyncStorage.clear());

test('Task 3: nothing saved yet, so it downloads and says network', async () => {
  const fetcher = jest.fn(async () => ['kottu']);
  await expect(loadWithCache('menu', 60_000, fetcher)).resolves.toEqual({ data: ['kottu'], source: 'network' });
});

test('Task 3: a fresh saved copy is used without the network', async () => {
  await AsyncStorage.setItem('menu', JSON.stringify({ savedAt: Date.now() - 10_000, data: ['tea'] }));
  const fetcher = jest.fn(async () => ['kottu']);
  await expect(loadWithCache('menu', 60_000, fetcher)).resolves.toEqual({ data: ['tea'], source: 'cache' });
  expect(fetcher).not.toHaveBeenCalled();
});
