// Provided code: you do not need to change this file.
// Menu screen. Uses Task 1 (networkPlan), Task 3 (loadWithCache) and Task 4 (startPolling).
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Alert, FlatList, RefreshControl, Text, View } from 'react-native';
import { Button, Card, StudentGreeting, TaskNotDone, colors, errorText, styles, todoTask } from '@/components/ui';
import { fetchMenu, photoUrl, placeOrder, type Menu } from '@/lib/api';
import { getLatency, measureLatencyNow, subscribeLatency } from '@/lib/latencyStore';
import { getQueue, setPollRate, subscribeQueue } from '@/lib/queueStore';
import { useAppActive } from '@/lib/useAppActive';
import { useNet } from '@/lib/useNet';
import { loadWithCache, type CacheResult } from '@/tasks/cache';
import { networkPlan, type NetworkPlan } from '@/tasks/network';

const MENU_TTL_MS = 60_000; // the menu counts as fresh for one minute

function usePlan(): { plan: NetworkPlan; task1Done: boolean; latencyMs: number | null } {
  const { type, isConnected } = useNet();
  const { latencyMs } = useSyncExternalStore(subscribeLatency, getLatency, getLatency);

  // Ping the server again whenever the connection changes (Task 2). Until it works, latencyMs stays null.
  useEffect(() => {
    if (isConnected) void measureLatencyNow();
  }, [type, isConnected]);

  try {
    return { plan: networkPlan({ type, isConnected, latencyMs }), task1Done: true, latencyMs };
  } catch {
    // Until Task 1 works: no photos, poll every 5 s.
    return { plan: { photoWidth: 0, pollMs: isConnected ? 5000 : null }, task1Done: false, latencyMs };
  }
}

function QueueBanner({ pollMs }: { pollMs: number | null }) {
  const active = useAppActive();
  const { queue, error, problem } = useSyncExternalStore(subscribeQueue, getQueue, getQueue);
  const rate = active ? pollMs : null; // never poll in the background

  useEffect(() => {
    setPollRate(rate);
  }, [rate]);
  useEffect(() => () => setPollRate(null), []); // stop when the screen closes

  if (todoTask(problem) === 4) return <TaskNotDone task={4} what="The queue banner polls GET /queue with startPolling." />;
  return (
    <Card title="Queue now">
      {queue ? (
        <Text style={styles.text}>
          {queue.ordersAhead === 0 ? 'No orders waiting. Order now!' : `${queue.ordersAhead} orders waiting · about ${queue.waitMinutes} min`}
        </Text>
      ) : (
        <Text style={styles.muted}>{rate === null ? 'Not polling' : 'Loading…'}</Text>
      )}
      <Text style={styles.muted}>
        {problem ? errorText(problem) : (error ?? (rate === null ? 'Polling stopped' : `Polling every ${rate / 1000} s`))}
        {queue ? ` · updated ${new Date(queue.at).toLocaleTimeString()}` : ''}
      </Text>
    </Card>
  );
}

type MenuState = {
  menu: Menu | null;
  note: string;
  task3Missing: boolean;
  error: string | null;
};

const SOURCE_TEXT: Record<CacheResult<Menu>['source'], string> = {
  cache: 'From the phone (cache), no network used',
  network: 'Downloaded now and saved',
  'old-cache': 'Offline: showing the last saved menu',
};

async function loadMenu(): Promise<MenuState> {
  try {
    const result = await loadWithCache('menu', MENU_TTL_MS, fetchMenu);
    return { menu: result.data, note: SOURCE_TEXT[result.source], task3Missing: false, error: null };
  } catch (e) {
    if (todoTask(e) !== 3) return { menu: null, note: '', task3Missing: false, error: errorText(e) };
    try {
      // Still show the menu, without the cache.
      return { menu: await fetchMenu(), note: 'Downloaded without cache', task3Missing: true, error: null };
    } catch (e2) {
      return { menu: null, note: '', task3Missing: true, error: errorText(e2) };
    }
  }
}

export default function MenuScreen() {
  const { plan, task1Done, latencyMs } = usePlan();
  const [state, setState] = useState<MenuState>({ menu: null, note: '', task3Missing: false, error: null });
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let alive = true;
    loadMenu().then((next) => alive && setState(next));
    return () => {
      alive = false;
    };
  }, []);

  const refresh = async () => {
    setRefreshing(true);
    void measureLatencyNow();
    setState(await loadMenu());
    setRefreshing(false);
  };

  const order = async (itemId: string) => {
    try {
      const placed = await placeOrder(itemId);
      router.navigate({ pathname: '/order', params: { id: placed.id } });
    } catch (e) {
      Alert.alert('Order failed', errorText(e));
    }
  };

  const { menu, note, task3Missing, error } = state;
  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={menu?.items ?? []}
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} />}
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <StudentGreeting />
          <QueueBanner pollMs={plan.pollMs} />
          {!task1Done && <TaskNotDone task={1} what="Photo size and poll rate come from networkPlan." />}
          {task3Missing && <TaskNotDone task={3} what="The menu should load cache-first with loadWithCache." />}
          {error ? <Text style={{ color: colors.bad }}>{error}</Text> : null}
          {menu ? (
            <Text style={styles.muted}>
              {note} · photos {plan.photoWidth > 0 ? `${plan.photoWidth} px` : 'off'}
              {latencyMs === null ? '' : ` · ping ${latencyMs} ms`} · pull down to refresh
            </Text>
          ) : null}
        </View>
      }
      renderItem={({ item }) => (
        <Card>
          {plan.photoWidth > 0 ? (
            <Image
              source={photoUrl(item, plan.photoWidth)}
              style={{ width: '100%', aspectRatio: 2, borderRadius: 8, backgroundColor: colors.brandSoft }}
              contentFit="cover"
              transition={150}
            />
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ fontSize: 30 }}>{item.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.muted}>Rs. {item.price}</Text>
            </View>
            <Button label="Order" onPress={() => void order(item.id)} />
          </View>
        </Card>
      )}
    />
  );
}
