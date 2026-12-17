import { Tabs } from 'expo-router/tabs';
import { Text } from 'react-native';
import { useCart } from '../../lib/cart';
import { colors, config } from '../../lib/config';

const icon = (glyph: string) => ({ color }: { color: import("react-native").ColorValue }) => <Text style={{ color, fontSize: 20 }}>{glyph}</Text>;

export default function TabsLayout() {
  const { count } = useCart();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.primary,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: config.shopName, tabBarLabel: 'Shop', tabBarIcon: icon('🌿') }} />
      <Tabs.Screen name="search" options={{ title: 'Suche', tabBarIcon: icon('🔍') }} />
      <Tabs.Screen
        name="cart"
        options={{ title: 'Warenkorb', tabBarIcon: icon('🛒'), tabBarBadge: count > 0 ? count : undefined }}
      />
    </Tabs>
  );
}
