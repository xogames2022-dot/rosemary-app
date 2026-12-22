import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { WebView, WebViewNavigation } from 'react-native-webview';
import { checkoutUrl, useCart } from '../lib/cart';
import { colors, config } from '../lib/config';
import { useI18n } from '../lib/i18n';
import { BLOCK_TRACKING, UNBLOCK_TRACKING, askTrackingAllowed, noTrackingStart } from '../lib/tracking';

/**
 * Kasse über die echte Shop-Kasse (Zahlung, Versand, Rechtstexte bleiben im Shop).
 * Ein einziger Kassen-Link legt alle Artikel mit Menge in den Shop-Warenkorb und öffnet die Kasse.
 */
// Der Shop-Kopf mit Logo ist auf der Kasse „sticky“ und wandert beim Scrollen mit.
// In der App bleibt er nur oben auf der Seite stehen.
const SHOP_CSS = `#masthead, .site-header, .ast-mobile-header-wrap { position: relative !important; top: auto !important; }`;
const INJECT = `(function(){var s=document.createElement('style');s.textContent=${JSON.stringify(SHOP_CSS)};
(document.head||document.documentElement).appendChild(s);})();true;`;

export default function Checkout() {
  const cart = useCart();
  const { lang } = useI18n();
  const [startUri] = useState(() => checkoutUrl(cart.items));
  const [uri, setUri] = useState(startUri);
  const [loading, setLoading] = useState(true);
  // Kasse erst laden, wenn die Tracking-Frage beantwortet ist
  const [tracking, setTracking] = useState<boolean>();
  useEffect(() => {
    askTrackingAllowed().then(setTracking);
  }, []);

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
      {tracking !== undefined && (
        <WebView
          source={!tracking && uri === startUri ? noTrackingStart(uri, config.shopUrl) : { uri }}
          injectedJavaScriptBeforeContentLoaded={(tracking ? UNBLOCK_TRACKING : BLOCK_TRACKING) + INJECT}
          injectedJavaScript={INJECT}
          onLoadEnd={() => setLoading(false)} onNavigationStateChange={onNav} sharedCookiesEnabled />
      )}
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
