import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, View } from 'react-native';
import { CartProvider } from '../lib/cart';
import { PHONE_WIDTH, colors, fonts } from '../lib/config';
import { LanguageProvider, useI18n } from '../lib/i18n';

export default function RootLayout() {
  return (
    <LanguageProvider>
      <CartProvider>
        <StatusBar style="dark" />
        <Shell />
      </CartProvider>
    </LanguageProvider>
  );
}

function Shell() {
  const { t, rtl, lang } = useI18n();
  const web = Platform.OS === 'web';
  return (
    <View style={web ? styles.webBackdrop : styles.fill}>
      <View
        key={lang}
        style={[web ? styles.webPhone : styles.fill, { direction: rtl ? 'rtl' : 'ltr' }]}
        {...(web ? ({ dir: rtl ? 'rtl' : 'ltr', lang } as object) : {})}
      >
        <Stack
          screenOptions={{
            headerTintColor: colors.primary,
            headerStyle: { backgroundColor: colors.bg },
            headerShadowVisible: false,
            headerTitleAlign: 'center',
            headerTitleStyle: { fontFamily: fonts.serif, fontSize: 18, color: colors.text },
            contentStyle: { backgroundColor: colors.bg },
            headerBackTitle: t.back,
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Rosemary' }} />
          <Stack.Screen name="category/[id]" options={{ title: '' }} />
          <Stack.Screen name="product/[id]" options={{ title: '' }} />
          <Stack.Screen name="checkout" options={{ title: t.checkout }} />
        </Stack>
      </View>
    </View>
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
