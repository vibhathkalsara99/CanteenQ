// Provided code: you do not need to change this file.
// Network screen. Uses Task 1 (networkPlan) and Task 2 (measureLatency).
import { useSyncExternalStore } from 'react';
import { ScrollView, Text } from 'react-native';
import { Button, Card, TaskNotDone, colors, errorText, styles, todoTask } from '@/components/ui';
import { API_URL } from '@/lib/config';
import { getLatency, measureLatencyNow, subscribeLatency } from '@/lib/latencyStore';
import { useNet } from '@/lib/useNet';
import { networkPlan, type NetworkPlan } from '@/tasks/network';

const RUNS = 5;
const SLOW_MS = 300; // the same rule as Task 1: more than this is a slow link

export default function NetworkScreen() {
  const { type, isConnected, details } = useNet();
  const { latencyMs, testing, problem } = useSyncExternalStore(subscribeLatency, getLatency, getLatency);
  const task2Missing = todoTask(problem) === 2;
  const error = problem && !task2Missing ? errorText(problem) : null;

  let plan: NetworkPlan | null = null;
  try {
    plan = networkPlan({ type, isConnected, latencyMs });
  } catch {
    plan = null;
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card title="Connection">
        <Text style={styles.text}>{isConnected ? `Connected via ${type === 'cellular' ? 'mobile data' : 'Wi-Fi'}` : 'Offline'}</Text>
        <Text style={styles.muted}>NetInfo: {details}</Text>
        <Text style={styles.muted}>Server: {API_URL}</Text>
      </Card>

      {plan ? (
        <Card title="What the app does on this connection">
          <Text style={styles.text}>Menu photos: {plan.photoWidth > 0 ? `${plan.photoWidth} px wide` : 'not loaded'}</Text>
          <Text style={styles.text}>Queue polling: {plan.pollMs === null ? 'stopped' : `every ${plan.pollMs / 1000} s`}</Text>
          <Text style={styles.muted}>
            Decided from the connection type and the latency below ({latencyMs === null ? 'not measured yet' : `${latencyMs} ms`}).
          </Text>
        </Card>
      ) : (
        <TaskNotDone task={1} what="networkPlan decides photo size and polling rate from the connection type and latency." />
      )}

      <Card title="Latency test">
        <Text style={[styles.big, { fontSize: 36 }]}>{latencyMs === null ? '-- ms' : `${latencyMs} ms`}</Text>
        <Text style={styles.muted}>
          Average of the last test to GET /ping
          {latencyMs === null ? '' : latencyMs > SLOW_MS ? ' · slow link: small photos' : ' · fast enough for big photos'}
        </Text>
        <Button label={testing ? 'Testing…' : `Run test (${RUNS} pings)`} onPress={() => void measureLatencyNow(RUNS)} disabled={testing} />
        {error ? <Text style={{ color: colors.bad }}>{error}</Text> : null}
      </Card>
      {task2Missing && <TaskNotDone task={2} what="The latency test uses measureLatency." />}
    </ScrollView>
  );
}
