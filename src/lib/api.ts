import { Platform } from 'react-native';
import { config } from './config';

// WooCommerce Store API (öffentlich, ohne API-Schlüssel): /wp-json/wc/store/v1
// Im Browser blockiert der Shop direkte Anfragen von fremden Domains (CORS).
// Die Web-Version fragt deshalb über den eigenen Server (/shop-api, siehe deploy/nginx.conf).
const BASE =
  Platform.OS === 'web' && process.env.EXPO_PUBLIC_DIRECT_API !== '1'
    ? '/shop-api'
    : `${config.shopUrl}/wp-json/wc/store/v1`;

export type Image = { id: number; src: string; thumbnail: string; alt: string };
export type Prices = {
  price: string;
  regular_price: string;
  sale_price: string;
  currency_code: string;
  currency_minor_unit: number;
  price_range: { min_amount: string; max_amount: string } | null;
};
export type Category = { id: number; name: string; slug: string; count: number; image: Image | null; parent: number };
export type Attribute = { id: number; name: string; taxonomy: string; has_variations: boolean; terms: { id: number; name: string; slug: string }[] };
export type Variation = { id: number; attributes: { name: string; value: string }[] };
export type Product = {
  id: number;
  name: string;
  type: string;
  permalink: string;
  description: string;
  short_description: string;
  images: Image[];
  categories: { id: number; name: string; slug: string }[];
  prices: Prices;
  attributes: Attribute[];
  variations: Variation[];
  is_in_stock: boolean;
  is_purchasable: boolean;
};

async function get<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const qs = new URLSearchParams({ lang: config.language });
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') qs.set(k, String(v));
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}?${qs}`);
  } catch {
    throw new Error('Keine Verbindung zum Shop. Bitte prüfe deine Internetverbindung.');
  }
  if (!res.ok) throw new Error(`Der Shop ist gerade nicht erreichbar (Fehler ${res.status}).`);
  return res.json();
}

// Der Shop ist mehrsprachig. Übersetzte Einträge liegen unter /<sprache>/… und werden ausgefiltert.
const otherLang = (url: string) => {
  const m = url.replace(config.shopUrl, '').match(/^\/([a-z]{2})\//);
  return !!m && m[1] !== config.language;
};

export const getCategories = async () =>
  (await get<(Category & { link?: string })[]>('/products/categories', { per_page: 100 })).filter(
    (c) => c.count > 0 && c.parent === 0 && !otherLang(c.link ?? ''),
  );

export const getProducts = async (opts: { category?: number; search?: string; page?: number; perPage?: number; orderby?: string }) =>
  (
    await get<Product[]>('/products', {
      category: opts.category,
      search: opts.search,
      page: opts.page ?? 1,
      per_page: opts.perPage ?? 20,
      orderby: opts.orderby,
      order: opts.orderby === 'date' ? 'desc' : undefined,
    })
  ).filter((p) => !otherLang(p.permalink));

export const getProduct = (id: number) => get<Product>(`/products/${id}`);

export function formatPrice(amount: string | number, minor = 2) {
  const value = Number(amount) / 10 ** minor;
  return value.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
}

export function priceLabel(p: Prices) {
  const r = p.price_range;
  if (r && r.min_amount !== r.max_amount)
    return `${formatPrice(r.min_amount, p.currency_minor_unit)} – ${formatPrice(r.max_amount, p.currency_minor_unit)}`;
  return formatPrice(p.price, p.currency_minor_unit);
}

export const stripHtml = (html: string) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(br|\/p|\/h\d|\/li)\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8211;/g, '–')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\n{3,}/g, '\n\n')
    .trim();
