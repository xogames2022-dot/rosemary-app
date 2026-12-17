import Constants from 'expo-constants';
import { Platform, useWindowDimensions } from 'react-native';

type Extra = { shopUrl: string; shopName: string; checkoutPaths: Record<'de' | 'en' | 'ar', string> };
const extra = (Constants.expoConfig?.extra ?? {}) as Partial<Extra>;

/** Shop-Einstellungen aus app.json → expo.extra. Für einen anderen Shop nur dort ändern. */
export const config: Extra = {
  shopUrl: (extra.shopUrl ?? 'https://rosemaryshop.de').replace(/\/$/, ''),
  shopName: extra.shopName ?? 'Shop',
  checkoutPaths: extra.checkoutPaths ?? { de: '/checkout/', en: '/en/checkout/', ar: '/ar/checkout/' },
};

export const colors = {
  primary: '#3F5F3A',
  primaryDark: '#2E472B',
  accent: '#B5893B',
  bg: '#FAF7F2',
  card: '#FFFFFF',
  text: '#1F1F1C',
  muted: '#76736C',
  border: '#ECE6DB',
  soft: '#F1ECE3',
};

export const fonts = {
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "Times New Roman", serif' }),
};

export const shadow = Platform.select({
  web: { boxShadow: '0 1px 2px rgba(31,31,28,0.04), 0 4px 16px rgba(31,31,28,0.06)' },
  default: { shadowColor: '#1F1F1C', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
}) as object;

export const MAX_WIDTH = 1200;
/** Im Browser wird die App immer im Handyformat angezeigt. */
export const PHONE_WIDTH = 430;

/** Tatsächliche Breite der App (im Browser höchstens Handybreite). */
export function useAppWidth() {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' ? Math.min(width, PHONE_WIDTH) : width;
}

/** Spaltenzahl für Produktraster je nach Breite (Tablets bekommen mehr Spalten). */
export function useColumns() {
  const w = Math.min(useAppWidth(), MAX_WIDTH);
  return w >= 1000 ? 4 : w >= 700 ? 3 : 2;
}
