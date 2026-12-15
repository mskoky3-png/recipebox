import { Tabs } from 'expo-router';
import { BudgetTabBar } from '../../components/BudgetTabBar';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
    tabBar={(props: any) => <BudgetTabBar {...props} />}

    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="plan" />
      <Tabs.Screen name="nakup" />
    </Tabs>
  );
}
