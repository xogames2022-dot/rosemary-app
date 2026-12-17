import Constants from 'expo-constants';

type Extra = { shopUrl: string; shopName: string; language: string };
const extra = (Constants.expoConfig?.extra ?? {}) as Partial<Extra>;

/** Shop-Einstellungen aus app.json → expo.extra. Für einen anderen Shop nur dort ändern. */
export const config: Extra = {
  shopUrl: (extra.shopUrl ?? 'https://rosemaryshop.de').replace(/\/$/, ''),
  shopName: extra.shopName ?? 'Shop',
  language: extra.language ?? 'de',
};

export const colors = {
  primary: '#3F5F3A',
  accent: '#B5893B',
  bg: '#FAF7F2',
  card: '#FFFFFF',
  text: '#222222',
  muted: '#6B6B6B',
  border: '#E6E0D6',
};
