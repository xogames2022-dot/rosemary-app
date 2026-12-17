import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { WebView, WebViewNavigation } from 'react-native-webview';
import { checkoutUrls, useCart } from '../lib/cart';
import { colors } from '../lib/config';

/**
 * Kasse über die echte Shop-Kasse (Zahlung, Versand, Rechtstexte bleiben im Shop).
 * Die WebView legt die Artikel nacheinander per ?add-to-cart in den Shop-Warenkorb und öffnet dann /checkout/.
 */
export default function Checkout() {
  const cart = useCart();
  const [{ adds, checkout }] = useState(() => checkoutUrls(cart.items));
  const step = useRef(0);
  const [url, setUrl] = useState(adds[0] ?? checkout);
  const [preparing, setPreparing] = useState(adds.length > 0);

  const onLoadEnd = () => {
    if (!preparing) return;
    step.current += 1;
    if (step.current < adds.length) setUrl(adds[step.current]);
    else {
      setPreparing(false);
      setUrl(checkout);
    }
  };

  const onNav = (nav: WebViewNavigation) => {
    if (/order-received/.test(nav.url)) {
      cart.clear();
      setTimeout(() => router.dismissTo('/'), 4000);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <WebView source={{ uri: url }} onLoadEnd={onLoadEnd} onNavigationStateChange={onNav} sharedCookiesEnabled />
      {preparing && (
        <View style={styles.overlay}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={{ color: colors.text }}>Warenkorb wird vorbereitet …</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: 12 },
});
