import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, View } from 'react-native';
import { CartProvider } from '../lib/cart';
import { colors, fonts } from '../lib/config';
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
      <View
        key={lang}
        style={[styles.fill, { direction: rtl ? 'rtl' : 'ltr' }]}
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
  );
}

const styles = StyleSheet.create({ fill: { flex: 1, backgroundColor: colors.bg } });
