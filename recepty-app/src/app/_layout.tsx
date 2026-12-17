import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaywallModal } from '../components/PaywallModal';
import { initSubscriptions } from '../services/subscriptionService';
import { useAppStore } from '../store/useAppStore';
import { colors } from '../theme/tokens';

export default function RootLayout() {
  const syncProStatus = useAppStore((s) => s.syncProStatus);

  useEffect(() => {
    let active = true;
    initSubscriptions().then((status) => {
      if (active && status !== null) {
        syncProStatus(status.isPro, status.activePlan);
      }
    });
    return () => {
      active = false;
    };
  }, [syncProStatus]);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="recipe/[id]" />
      </Stack>
      <PaywallModal />
    </SafeAreaProvider>
  );
}
