import { useEffect } from 'react';
import { checkoutUrls, useCart } from '../lib/cart';
import { Loading } from '../components/State';

/**
 * Web-Version (Staging-Vorschau): WebView gibt es im Browser nicht.
 * Der Browser legt die Artikel per verstecktem Laden der ?add-to-cart-URLs nicht zuverlässig an (Cookies anderer Domain),
 * daher wird jeder Artikel nacheinander im Shop-Fenster hinzugefügt und dann die Kasse geöffnet.
 */
export default function CheckoutWeb() {
  const cart = useCart();
  useEffect(() => {
    const { adds, checkout } = checkoutUrls(cart.items);
    const win = window.open(adds[0] ?? checkout, '_blank');
    if (!win) {
      window.location.href = adds[0] ?? checkout;
      return;
    }
    let i = 1;
    const timer = setInterval(() => {
      if (i < adds.length) win.location.href = adds[i++];
      else {
        win.location.href = checkout;
        clearInterval(timer);
      }
    }, 1500);
    return () => clearInterval(timer);
  }, [cart.items]);
  return <Loading />;
}
