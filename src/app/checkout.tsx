import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { WebView, WebViewNavigation } from 'react-native-webview';
import { checkoutUrl, useCart } from '../lib/cart';
import { colors, config } from '../lib/config';
import { useI18n } from '../lib/i18n';

/**
 * Kasse über die echte Shop-Kasse (Zahlung, Versand, Rechtstexte bleiben im Shop).
 * Ein einziger Kassen-Link legt alle Artikel mit Menge in den Shop-Warenkorb und öffnet die Kasse.
 */
export default function Checkout() {
  const cart = useCart();
  const { lang } = useI18n();
  const [uri, setUri] = useState(() => checkoutUrl(cart.items));
  const [loading, setLoading] = useState(true);

  const onNav = (nav: WebViewNavigation) => {
    // Der Kassen-Link landet immer auf der deutschen Kasse. Der Warenkorb liegt dann im Shop-Cookie,
    // also für Englisch/Arabisch einfach auf die Kasse in der richtigen Sprache wechseln.
    const dePath = config.checkoutPaths.de;
    if (lang !== 'de' && nav.url.includes(dePath) && !nav.url.includes('order-received')) {
      setUri(`${config.shopUrl}${config.checkoutPaths[lang]}`);
      return;
    }
    if (/order-received/.test(nav.url)) {
      cart.clear();
      setTimeout(() => router.dismissTo('/'), 6000);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <WebView source={{ uri }} onLoadEnd={() => setLoading(false)} onNavigationStateChange={onNav} sharedCookiesEnabled />
      {loading && (
        <View style={styles.overlay}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
});
