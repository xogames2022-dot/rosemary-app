import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/tabs';
import { ComponentProps } from 'react';
import { Platform } from 'react-native';
import { useCart } from '../../lib/cart';
import { colors, fonts } from '../../lib/config';

type IconName = ComponentProps<typeof Ionicons>['name'];
const icon =
  (name: IconName, active: IconName) =>
  ({ color, focused, size }: { color: import('react-native').ColorValue; focused: boolean; size: number }) => (
    <Ionicons name={focused ? active : name} size={size - 2} color={color as string} />
  );

export default function TabsLayout() {
  const { count } = useCart();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border, ...(Platform.OS === 'web' && { height: 64, paddingTop: 6, paddingBottom: 10 }) },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerStyle: { backgroundColor: colors.bg },
        headerShadowVisible: false,
        headerTitleAlign: 'center',
        headerTitleStyle: { fontFamily: fonts.serif, fontSize: 19, color: colors.text },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Shop', headerShown: false, tabBarIcon: icon('storefront-outline', 'storefront') }} />
      <Tabs.Screen name="search" options={{ title: 'Suche', tabBarIcon: icon('search-outline', 'search') }} />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Warenkorb',
          tabBarIcon: icon('bag-outline', 'bag'),
          tabBarBadge: count > 0 ? count : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.accent, color: '#fff', fontSize: 11 },
        }}
      />
    </Tabs>
  );
}
