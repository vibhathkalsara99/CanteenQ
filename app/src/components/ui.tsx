// Provided code: you do not need to change this file.
// Small shared pieces of UI.
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { STUDENT_INDEX, studentProblem } from '@/lib/student';

export const colors = {
  brand: '#EA580C',
  brandSoft: '#FFEDD5',
  bg: '#FFF7ED',
  card: '#FFFFFF',
  text: '#1C1917',
  muted: '#78716C',
  ok: '#15803D',
  warn: '#B45309',
  bad: '#B91C1C',
};

// Returns the task number if the error is the "TODO Task N" thrown by an unfinished task.
export function todoTask(error: unknown): number | null {
  const match = error instanceof Error ? /^TODO Task (\d)/.exec(error.message) : null;
  return match ? Number(match[1]) : null;
}

export function errorText(error: unknown): string {
  const task = todoTask(error);
  if (task) return `Task ${task} is not done yet. Open src/tasks and complete it.`;
  return error instanceof Error ? error.message : String(error);
}

export function TaskNotDone({ task, what }: { task: number; what: string }) {
  return (
    <View style={styles.todo}>
      <Text style={styles.todoTitle}>✏️ Task {task} not done yet</Text>
      <Text style={styles.todoText}>{what}</Text>
    </View>
  );
}

// "Hi, 214001A", or a red box when app/student.json has no valid index number.
export function StudentGreeting() {
  if (STUDENT_INDEX) return <Text style={styles.cardTitle}>Hi, {STUDENT_INDEX}</Text>;
  return (
    <View style={styles.problem}>
      <Text style={styles.problemTitle}>Index number missing</Text>
      <Text style={styles.todoText}>{studentProblem}</Text>
    </View>
  );
}

// Top-right of every screen: the index number, or "No index" in red.
export function StudentTag() {
  return (
    <Text style={[styles.muted, { marginRight: 16, fontWeight: '700' }, !STUDENT_INDEX && { color: colors.bad }]}>
      {STUDENT_INDEX ?? 'No index'}
    </Text>
  );
}

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      {title ? <Text style={styles.cardTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

export function Button({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.button, (pressed || disabled) && { opacity: 0.6 }]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 12, padding: 14, gap: 6 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  text: { fontSize: 15, color: colors.text },
  muted: { fontSize: 13, color: colors.muted },
  big: { fontSize: 44, fontWeight: '800', color: colors.text, textAlign: 'center' },
  button: { backgroundColor: colors.brand, borderRadius: 8, paddingVertical: 10, paddingHorizontal: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  todo: { backgroundColor: '#FEF3C7', borderRadius: 12, padding: 14, gap: 4, borderWidth: 1, borderColor: '#FCD34D' },
  todoTitle: { fontWeight: '700', color: colors.warn },
  todoText: { color: colors.text, fontSize: 13 },
  problem: { backgroundColor: '#FEE2E2', borderRadius: 12, padding: 14, gap: 4, borderWidth: 1, borderColor: '#FCA5A5' },
  problemTitle: { fontWeight: '700', color: colors.bad },
});
