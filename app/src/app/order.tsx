// Provided code: you do not need to change this file.
// Order tracker. Uses Task 6 (readTimerEvent) on the SSE stream from GET /events.
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Card, TaskNotDone, colors, errorText, styles, todoTask } from '@/components/ui';
import { API_URL } from '@/lib/config';
import { openSse } from '@/lib/sseStream';
import { STUDENT_INDEX } from '@/lib/student';
import { readTimerEvent } from '@/tasks/sse';

export default function OrderScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  if (!id) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Card title="No order yet">
          <Text style={styles.text}>Go to the Menu tab and tap Order.</Text>
        </Card>
      </ScrollView>
    );
  }
  // key={id}: a new order gets a fresh tracker with fresh state.
  return <OrderTracker key={id} id={id} />;
}

function OrderTracker({ id }: { id: string }) {
  const [shown, setShown] = useState<string | null>(null);
  const [lastBlock, setLastBlock] = useState('');
  const [task6Missing, setTask6Missing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stream = openSse(
      `${API_URL}/events?order=${encodeURIComponent(id)}`,
      (block) => {
        setLastBlock(block);
        try {
          setShown(readTimerEvent(block));
          setTask6Missing(false);
        } catch (e) {
          if (todoTask(e) === 6) setTask6Missing(true);
          else setError(errorText(e));
        }
      },
      (message) => setError(message),
    );
    return () => stream.close();
  }, [id]);

  const ready = shown === 'Ready';
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card title={`Order ${id} · ${STUDENT_INDEX ?? 'no index number'}`}>
        <Text style={[styles.big, ready && { color: colors.ok }]}>{shown ?? '--:--'}</Text>
        <Text style={[styles.text, { textAlign: 'center' }]}>
          {ready ? 'Your food is ready. Collect it at the counter.' : 'Time until your food is ready'}
        </Text>
      </Card>
      {task6Missing && <TaskNotDone task={6} what="The countdown text comes from readTimerEvent." />}
      {error ? <Text style={{ color: colors.bad }}>{error}</Text> : null}
      <Card title="Last SSE block from the server">
        <Text style={[styles.muted, { fontFamily: 'Courier' }]}>{lastBlock || '(waiting)'}</Text>
        <Text style={styles.muted}>
          The server runs the timer and pushes it every second. This phone only shows what arrives.
        </Text>
      </Card>
    </ScrollView>
  );
}
