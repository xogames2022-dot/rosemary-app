import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, View } from 'react-native';
import { CartProvider } from '../lib/cart';
import { PHONE_WIDTH, colors, fonts } from '../lib/config';

export default function RootLayout() {
  return (
    <CartProvider>
      <StatusBar style="dark" />
      <View style={Platform.OS === 'web' ? styles.webBackdrop : styles.fill}>
      <View style={Platform.OS === 'web' ? styles.webPhone : styles.fill}>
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
      </View>
      </View>
    </CartProvider>
  );
}

// Im Browser: App als Handy-Bildschirm mittig anzeigen
const styles = StyleSheet.create({
  fill: { flex: 1 },
  webBackdrop: { flex: 1, backgroundColor: '#E7E1D6', alignItems: 'center' },
  webPhone: {
    flex: 1,
    width: '100%',
    maxWidth: PHONE_WIDTH,
    overflow: 'hidden',
    backgroundColor: colors.bg,
    boxShadow: '0 0 0 1px rgba(31,31,28,0.06), 0 12px 48px rgba(31,31,28,0.14)',
  } as object,
});
