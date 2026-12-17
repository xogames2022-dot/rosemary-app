import { useEffect } from 'react';
import { Loading } from '../components/State';
import { checkoutUrl, useCart } from '../lib/cart';

/** Web-Version: direkt zur Shop-Kasse weiterleiten (ein Link mit allen Artikeln). */
export default function CheckoutWeb() {
  const cart = useCart();
  useEffect(() => {
    window.location.href = checkoutUrl(cart.items);
  }, [cart.items]);
  return <Loading />;
}
