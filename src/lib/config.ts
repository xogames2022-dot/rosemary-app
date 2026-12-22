import Constants from 'expo-constants';
import { Platform, useWindowDimensions } from 'react-native';

type LegalPaths = { privacy: string; imprint: string; terms: string; withdraw: string };
type Extra = {
  shopUrl: string;
  shopName: string;
  logoUrl: string;
  checkoutPaths: Record<'de' | 'en' | 'ar', string>;
  legalPaths: Record<'de' | 'en' | 'ar', LegalPaths>;
};
const extra = (Constants.expoConfig?.extra ?? {}) as Partial<Extra>;

const LEGAL_DE: LegalPaths = { privacy: '/datenschutz/', imprint: '/impressum/', terms: '/agb/', withdraw: '/vertrag-widerrufen-de/' };

/** Shop-Einstellungen aus app.json → expo.extra. Für einen anderen Shop nur dort ändern. */
export const config: Extra = {
  shopUrl: (extra.shopUrl ?? 'https://rosemaryshop.de').replace(/\/$/, ''),
  shopName: extra.shopName ?? 'Shop',
  logoUrl: extra.logoUrl ?? '',
  checkoutPaths: extra.checkoutPaths ?? { de: '/checkout/', en: '/en/checkout/', ar: '/ar/checkout/' },
  legalPaths: extra.legalPaths ?? { de: LEGAL_DE, en: LEGAL_DE, ar: LEGAL_DE },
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
/** Breite des Fensters (Handy, Tablet, Laptop). */
export const useAppWidth = () => useWindowDimensions().width;

/** Spaltenzahl für Produktraster: Handy 2, Tablet 3, Laptop 4. */
export function useColumns() {
  const w = Math.min(useAppWidth(), MAX_WIDTH);
  return w >= 1000 ? 4 : w >= 700 ? 3 : 2;
}
