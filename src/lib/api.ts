import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { config } from './config';
import { Lang, currentLang, dictionaries, numberLocale } from './i18n';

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
export type Category = { id: number; name: string; slug: string; count: number; image: Image | null; parent: number; permalink: string };
export type Attribute = { id: number; name: string; taxonomy: string | null; has_variations: boolean; terms: { id: number; name: string; slug: string }[] };
export type Variation = { id: number; attributes: { name: string; value: string }[] };
export type Product = {
  id: number;
  name: string;
  type: string;
  permalink: string;
  description?: string;
  images: Image[];
  categories: { id: number; name: string; slug: string; link?: string }[];
  prices: Prices;
  attributes: Attribute[];
  variations: Variation[];
  is_in_stock: boolean;
  is_purchasable: boolean;
};

async function request<T>(path: string, params: Record<string, string | number> = {}): Promise<{ data: T; headers: Headers }> {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  const t = dictionaries[currentLang];
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}?${qs}`);
  } catch {
    throw new Error(t.errorOffline);
  }
  if (!res.ok) throw new Error(t.errorShop(res.status));
  return { data: await res.json(), headers: res.headers };
}

/** Sprache eines Shop-Links: /en/… = Englisch, /ar/… = Arabisch, sonst Deutsch. */
export function langOf(url: string): Lang {
  const m = url.replace(config.shopUrl, '').match(/^\/(en|ar)\//);
  return (m?.[1] as Lang) ?? 'de';
}

// ---------- Katalog ----------
// Die Store API filtert nicht nach Sprache, sie liefert alle Übersetzungen gemischt.
// Darum lädt die App den ganzen Katalog (ca. 400 Einträge) einmal, merkt ihn sich 30 Minuten
// und filtert Sprache, Kategorie und Suche selbst. Danach ist alles sofort da.
const LIST_FIELDS = 'id,name,type,permalink,images,categories,prices,attributes,variations,is_in_stock,is_purchasable';
const CACHE_KEY = 'catalog-v2';
const CACHE_TTL = 30 * 60 * 1000;

type ShopCategory = Category & { lang: Lang };
export type Catalog = { products: Product[]; categories: ShopCategory[]; loadedAt: number };
let memory: Catalog | undefined;
let inflight: Promise<Catalog> | undefined;

let categoriesInflight: Promise<ShopCategory[]> | undefined;

function fetchCategories() {
  categoriesInflight ??= request<Category[]>('/products/categories', { per_page: 100 })
    .then(({ data }) =>
      data.filter((c) => c.count > 0 && c.parent === 0).map((c) => ({ ...c, name: decode(c.name), lang: langOf(c.permalink) })),
    )
    .finally(() => (categoriesInflight = undefined));
  return categoriesInflight;
}

async function fetchCatalog(): Promise<Catalog> {
  const page = (p: number) => request<Product[]>('/products', { per_page: 100, page: p, _fields: LIST_FIELDS });
  const first = await page(1);
  const pages = Number(first.headers.get('X-WP-TotalPages') ?? 1);
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => page(i + 2).then((r) => r.data)));
  const products = [first.data, ...rest].flat();

  const categories = await fetchCategories();

  // Bei manchen Kategorien (z. B. „Gewürze“) liefert der Shop die Zuordnung nicht am Produkt mit.
  // Dann die Produkte dieser Kategorie einzeln abfragen und die Zuordnung ergänzen.
  const known = new Set(products.flatMap((p) => p.categories.map((c) => c.id)));
  await Promise.all(
    categories
      .filter((c) => !known.has(c.id))
      .map(async (c) => {
        const { data } = await request<{ id: number }[]>('/products', { category: c.id, per_page: 100, _fields: 'id' });
        const ids = new Set(data.map((p) => p.id));
        for (const p of products) if (ids.has(p.id)) p.categories.push({ id: c.id, name: c.name, slug: c.slug });
      }),
  );

  return { products, categories, loadedAt: Date.now() };
}

/** Katalog aus Speicher/Cache, falls vorhanden. Ein abgelaufener wird im Hintergrund aktualisiert. */
async function savedCatalog(): Promise<Catalog | undefined> {
  if (!memory) {
    try {
      const raw = await AsyncStorage.getItem(CACHE_KEY);
      if (raw) memory ??= JSON.parse(raw);
    } catch {}
  }
  if (memory && Date.now() - memory.loadedAt >= CACHE_TTL) refresh().catch(() => {});
  return memory;
}

// Der ganze Katalog braucht beim allerersten Start rund 15 Sekunden. Bis er da ist,
// holen Startseite und Kategorien nur das, was sie gerade zeigen.

// Schon gezeigte Produkte, damit ihre Produktseite auch ohne Katalog sofort da ist
const seen = new Map<number, Product>();
const remember = (products: Product[]) => {
  for (const p of products) seen.set(p.id, p);
  return products;
};

export const getCategories = async () => (await savedCatalog())?.categories ?? fetchCategories();

/** Neueste Produkte für die Startseite. Lädt danach den ganzen Katalog im Hintergrund. */
export async function getNewest(): Promise<Product[]> {
  const saved = await savedCatalog();
  if (saved) return saved.products;
  // Alle drei Sprachen kommen gemischt, 36 ergeben 12 je Sprache
  const { data } = await request<Product[]>('/products', { per_page: 36, _fields: LIST_FIELDS });
  refresh().catch(() => {});
  return remember(data);
}

/** Produkte einer Kategorie, ohne Kategorie alle (für die Suche). */
export async function getProducts(category?: number): Promise<Product[]> {
  const saved = await savedCatalog();
  if (saved) return saved.products;
  if (!category) return (await refresh()).products;
  const { data } = await request<Product[]>('/products', { category, per_page: 100, _fields: LIST_FIELDS });
  return remember(data).map((p) =>
    p.categories.some((c) => c.id === category) ? p : { ...p, categories: [...p.categories, { id: category, name: '', slug: '' }] },
  );
}

function refresh() {
  inflight ??= fetchCatalog()
    .then((c) => {
      memory = c;
      AsyncStorage.setItem(CACHE_KEY, JSON.stringify(c)).catch(() => {});
      return c;
    })
    .finally(() => (inflight = undefined));
  return inflight;
}

const norm = (s: string) => s.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function filterProducts(products: Product[], lang: Lang, opts: { category?: number; search?: string } = {}) {
  const q = opts.search ? norm(opts.search) : '';
  return products
    .filter(
      (p) =>
        langOf(p.permalink) === lang &&
        (!opts.category || p.categories.some((c) => c.id === opts.category)) &&
        (!q || norm(decode(p.name)).includes(q) || p.categories.some((c) => norm(decode(c.name)).includes(q))),
    )
    .sort((a, b) => b.id - a.id);
}

/** Einzelnes Produkt (oder Variante) live aus dem Shop, mit Beschreibung und aktuellem Preis. */
export const getProduct = async (id: number) => (await request<Product>(`/products/${id}`)).data;

/** Schon geladenes Produkt, damit die Produktseite sofort etwas zeigt. */
export const savedProduct = (id: number) => memory?.products.find((p) => p.id === id) ?? seen.get(id);

export type Variant = Pick<Product, 'id' | 'prices' | 'is_in_stock' | 'is_purchasable'>;

/** Preis und Bestand aller Größen eines Produkts in einer Anfrage. Einzeln bräuchte jede Auswahl über eine Sekunde. */
export const getVariants = async (productId: number) =>
  (await request<Variant[]>('/products', { type: 'variation', parent: productId, per_page: 100, _fields: 'id,prices,is_in_stock,is_purchasable' })).data;

// ---------- Formatierung ----------
export function formatPrice(amount: string | number, minor = 2) {
  const value = Number(amount) / 10 ** minor;
  // LTR-Isolation, damit Preise in arabischem Text nicht umsortiert werden
  return `\u2066${value.toLocaleString(numberLocale[currentLang], { style: 'currency', currency: 'EUR' })}\u2069`;
}

export function priceLabel(p: Prices) {
  const r = p.price_range;
  if (r && r.min_amount !== r.max_amount)
    // In LTR-Isolation, damit „von – bis“ auch im Arabischen nicht vertauscht wird
    return `\u2066${formatPrice(r.min_amount, p.currency_minor_unit)} – ${formatPrice(r.max_amount, p.currency_minor_unit)}\u2069`;
  return formatPrice(p.price, p.currency_minor_unit);
}

export const decode = (s: string) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#8211;/g, '–')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

export const stripHtml = (html: string) =>
  decode(
    html
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(br|\/p|\/h\d|\/li)\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ''),
  )
    .replace(/\n{3,}/g, '\n\n')
    .trim();
