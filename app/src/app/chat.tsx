// Provided code: you do not need to change this file.
// Kitchen chat. Uses Task 5 (connectChat) over a WebSocket to /chat, through lib/chatStore.
import { useState, useSyncExternalStore } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Text, TextInput, View } from 'react-native';
import { Button, TaskNotDone, colors, errorText, styles, todoTask } from '@/components/ui';
import { getChat, sendChat, subscribeChat } from '@/lib/chatStore';
import { STUDENT_INDEX } from '@/lib/student';

export default function ChatScreen() {
  const { messages, problem } = useSyncExternalStore(subscribeChat, getChat, getChat);
  const [text, setText] = useState('');
  const [sendError, setSendError] = useState<string | null>(null);
  const task5Missing = todoTask(problem) === 5;

  const send = () => {
    if (!text.trim()) return;
    try {
      sendChat(text.trim());
      setText('');
      setSendError(null);
    } catch (e) {
      setSendError(`Could not send: ${errorText(e)}`);
    }
  };

  const error = sendError ?? (problem && !task5Missing ? errorText(problem) : null);

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <FlatList
        contentContainerStyle={styles.content}
        data={messages}
        keyExtractor={(m) => m.id}
        ListHeaderComponent={
          <View style={{ gap: 8 }}>
            {task5Missing && <TaskNotDone task={5} what="The chat opens a WebSocket with connectChat." />}
            <Text style={styles.muted}>{"One WebSocket stays open. The kitchen's replies are pushed to you at once."}</Text>
            {error ? <Text style={{ color: colors.bad }}>{error}</Text> : null}
          </View>
        }
        renderItem={({ item }) => {
          const mine = item.from === 'student' && (item.user ?? null) === STUDENT_INDEX;
          const who = item.from === 'kitchen' ? 'Kitchen' : `${mine ? 'You' : 'Student'} · ${item.user ?? 'no index'}`;
          return (
            <View
              style={{
                alignSelf: mine ? 'flex-end' : 'flex-start',
                backgroundColor: mine ? colors.brandSoft : colors.card,
                borderRadius: 12,
                padding: 10,
                maxWidth: '80%',
              }}
            >
              <Text style={styles.muted}>{who}</Text>
              <Text style={styles.text}>{item.text}</Text>
            </View>
          );
        }}
      />
      <View style={{ flexDirection: 'row', gap: 8, padding: 12, backgroundColor: colors.card }}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
          placeholder="Message the kitchen, e.g. no onions"
          placeholderTextColor={colors.muted}
          style={{ flex: 1, borderWidth: 1, borderColor: '#E7E5E4', borderRadius: 8, paddingHorizontal: 10, color: colors.text }}
        />
        <Button label="Send" onPress={send} disabled={task5Missing} />
      </View>
    </KeyboardAvoidingView>
  );
}
