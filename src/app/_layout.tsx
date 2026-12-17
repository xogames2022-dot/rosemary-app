import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CartProvider } from '../lib/cart';
import { colors, fonts } from '../lib/config';

export default function RootLayout() {
  return (
    <CartProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: colors.primary,
          headerStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
          headerTitleAlign: 'center',
          headerTitleStyle: { fontFamily: fonts.serif, fontSize: 18, color: colors.text },
          contentStyle: { backgroundColor: colors.bg },
          headerBackTitle: 'Zurück',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Rosemary Gewürze' }} />
        <Stack.Screen name="category/[id]" options={{ title: '' }} />
        <Stack.Screen name="product/[id]" options={{ title: '' }} />
        <Stack.Screen name="checkout" options={{ title: 'Kasse' }} />
      </Stack>
    </CartProvider>
  );
}
