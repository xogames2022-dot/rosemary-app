import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { config } from './config';

export type CartItem = {
  key: string;
  productId: number;
  variationId?: number;
  name: string;
  variant?: string;
  price: number; // in Cent
  image?: string;
  quantity: number;
};

type Cart = {
  items: CartItem[];
  count: number;
  total: number;
  add: (item: Omit<CartItem, 'key' | 'quantity'>, qty?: number) => void;
  setQuantity: (key: string, qty: number) => void;
  clear: () => void;
};

const STORAGE_KEY = 'cart-v1';
const CartContext = createContext<Cart | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => raw && setItems(JSON.parse(raw)))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, loaded]);

  const value = useMemo<Cart>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.quantity, 0),
      total: items.reduce((n, i) => n + i.price * i.quantity, 0),
      add: (item, qty = 1) =>
        setItems((cur) => {
          const key = `${item.productId}:${item.variationId ?? 0}`;
          const found = cur.find((i) => i.key === key);
          return found
            ? cur.map((i) => (i.key === key ? { ...i, quantity: i.quantity + qty } : i))
            : [...cur, { ...item, key, quantity: qty }];
        }),
      setQuantity: (key, qty) =>
        setItems((cur) => (qty <= 0 ? cur.filter((i) => i.key !== key) : cur.map((i) => (i.key === key ? { ...i, quantity: qty } : i)))),
      clear: () => setItems([]),
    }),
    [items],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart außerhalb von CartProvider');
  return ctx;
}

/**
 * Kassen-Link des Shops (WooCommerce „Shareable Checkout URL“):
 * /checkout-link/?products=ID:Menge,ID:Menge ersetzt den Shop-Warenkorb in einem Schritt
 * durch genau diese Artikel und leitet zur Kasse weiter. Bei Varianten wird die Varianten-ID übergeben.
 */
export function checkoutUrl(items: CartItem[]) {
  const products = items.map((i) => `${i.variationId ?? i.productId}:${i.quantity}`).join(',');
  return `${config.shopUrl}/checkout-link/?products=${products}`;
}
