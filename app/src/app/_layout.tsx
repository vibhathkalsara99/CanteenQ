// Provided code: you do not need to change this file.
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StudentTag, colors } from '@/components/ui';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.brand,
          headerStyle: { backgroundColor: colors.bg },
          sceneStyle: { backgroundColor: colors.bg },
          headerRight: () => <StudentTag />,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Menu', headerTitle: 'CanteenQ' }} />
        <Tabs.Screen name="order" options={{ title: 'My order' }} />
        <Tabs.Screen name="chat" options={{ title: 'Kitchen chat' }} />
        <Tabs.Screen name="network" options={{ title: 'Network' }} />
      </Tabs>
    </>
  );
}
