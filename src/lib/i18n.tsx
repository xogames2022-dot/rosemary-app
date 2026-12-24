import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

export type Lang = 'de' | 'en' | 'ar';
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'de', label: 'DE' },
  { code: 'en', label: 'EN' },
  { code: 'ar', label: 'ع' },
];

const de = {
  tabShop: 'Shop',
  tabSearch: 'Suche',
  tabCart: 'Warenkorb',
  checkout: 'Kasse',
  back: 'Zurück',
  heroKicker: 'FRISCH ABGEFÜLLT',
  heroTitle: 'Gewürze, Kräuter & Nüsse',
  heroText: 'Ganze Gewürze, frisch gemahlen und gemischt, direkt zu dir nach Hause.',
  shopNow: 'Jetzt einkaufen',
  usp1Title: 'Versandkostenfrei ab 10 €',
  usp1Text: 'Schnelle Lieferung in ganz Deutschland',
  usp2Title: 'Frisch gemahlen',
  usp2Text: 'In eigenen Mühlen in Gelsenkirchen',
  usp3Title: 'Profi-Qualität',
  usp3Text: 'Über 250 Restaurants vertrauen uns',
  categories: 'Kategorien',
  newProducts: 'Neu im Sortiment',
  products: (n: number) => `${n} Produkte`,
  products_title: 'Produkte',
  soldOut: 'Ausverkauft',
  multipleSizes: 'Mehrere Größen',
  inclTax: 'inkl. MwSt., zzgl. Versand',
  chooseSize: 'Bitte Größe wählen',
  addToCart: 'In den Warenkorb',
  inCart: 'Im Warenkorb',
  description: 'Beschreibung',
  weight: 'Gewicht',
  searchPlaceholder: 'Gewürze, Kräuter, Nüsse suchen',
  searchHint: "Wonach suchst du? Zum Beispiel Kurkuma, Za'atar oder Cashew.",
  noProducts: 'Keine Produkte gefunden.',
  cartEmpty: 'Dein Warenkorb ist noch leer.',
  freeShippingMissing: (amount: string) => `Noch ${amount} bis zum kostenlosen Versand in Deutschland`,
  freeShipping: 'Dein Versand in Deutschland ist kostenlos',
  subtotal: 'Zwischensumme',
  shippingAtCheckout: 'inkl. MwSt., Versand wird an der Kasse berechnet',
  toCheckout: 'Sicher zur Kasse',
  privacy: 'Datenschutz',
  imprint: 'Impressum',
  terms: 'AGB',
  withdraw: 'Vertrag widerrufen',
  retry: 'Erneut versuchen',
  errorOffline: 'Keine Verbindung zum Shop. Bitte prüfe deine Internetverbindung.',
  errorShop: (status: number) => `Der Shop ist gerade nicht erreichbar (Fehler ${status}).`,
  errorUnknown: 'Unbekannter Fehler',
};
type Dict = typeof de;

const en: Dict = {
  tabShop: 'Shop',
  tabSearch: 'Search',
  tabCart: 'Cart',
  checkout: 'Checkout',
  back: 'Back',
  heroKicker: 'FRESHLY PACKED',
  heroTitle: 'Spices, Herbs & Nuts',
  heroText: 'Whole spices, freshly ground and blended, delivered to your door.',
  shopNow: 'Shop now',
  usp1Title: 'Free shipping from €10',
  usp1Text: 'Fast delivery across Germany',
  usp2Title: 'Freshly ground',
  usp2Text: 'In our own mills in Gelsenkirchen',
  usp3Title: 'Professional quality',
  usp3Text: 'Trusted by over 250 restaurants',
  categories: 'Categories',
  newProducts: 'New arrivals',
  products: (n) => `${n} products`,
  products_title: 'Products',
  soldOut: 'Sold out',
  multipleSizes: 'Several sizes',
  inclTax: 'incl. VAT, plus shipping',
  chooseSize: 'Please choose a size',
  addToCart: 'Add to cart',
  inCart: 'Added to cart',
  description: 'Description',
  weight: 'Weight',
  searchPlaceholder: 'Search spices, herbs, nuts',
  searchHint: "What are you looking for? For example turmeric, za'atar or cashews.",
  noProducts: 'No products found.',
  cartEmpty: 'Your cart is empty.',
  freeShippingMissing: (amount) => `${amount} more for free shipping in Germany`,
  freeShipping: 'Your shipping within Germany is free',
  subtotal: 'Subtotal',
  shippingAtCheckout: 'incl. VAT, shipping calculated at checkout',
  toCheckout: 'Secure checkout',
  privacy: 'Privacy policy',
  imprint: 'Imprint',
  terms: 'Terms & conditions',
  withdraw: 'Withdraw from contract',
  retry: 'Try again',
  errorOffline: 'Cannot reach the shop. Please check your internet connection.',
  errorShop: (status) => `The shop is currently unavailable (error ${status}).`,
  errorUnknown: 'Unknown error',
};

const ar: Dict = {
  tabShop: 'المتجر',
  tabSearch: 'بحث',
  tabCart: 'السلة',
  checkout: 'إتمام الطلب',
  back: 'رجوع',
  heroKicker: 'معبأة طازجة',
  heroTitle: 'بهارات وأعشاب ومكسرات',
  heroText: 'بهارات كاملة، مطحونة وممزوجة طازجة، تصلك إلى باب بيتك.',
  shopNow: 'تسوق الآن',
  usp1Title: 'شحن مجاني ابتداءً من 10 يورو',
  usp1Text: 'توصيل سريع لكل ألمانيا',
  usp2Title: 'مطحونة طازجة',
  usp2Text: 'في مطاحننا الخاصة في غيلسنكيرشن',
  usp3Title: 'جودة احترافية',
  usp3Text: 'أكثر من 250 مطعماً يثقون بنا',
  categories: 'الأقسام',
  newProducts: 'وصل حديثاً',
  products: (n) => `${n} منتج`,
  products_title: 'المنتجات',
  soldOut: 'نفدت الكمية',
  multipleSizes: 'عدة أحجام',
  inclTax: 'شامل ضريبة القيمة المضافة، غير شامل الشحن',
  chooseSize: 'يرجى اختيار الحجم',
  addToCart: 'أضف إلى السلة',
  inCart: 'تمت الإضافة',
  description: 'الوصف',
  weight: 'الوزن',
  searchPlaceholder: 'ابحث عن بهارات، أعشاب، مكسرات',
  searchHint: 'عن ماذا تبحث؟ مثلاً كركم، زعتر أو كاجو.',
  noProducts: 'لم يتم العثور على منتجات.',
  cartEmpty: 'سلتك فارغة.',
  freeShippingMissing: (amount) => `باقي ${amount} للحصول على شحن مجاني داخل ألمانيا`,
  freeShipping: 'الشحن مجاني داخل ألمانيا',
  subtotal: 'المجموع الفرعي',
  shippingAtCheckout: 'شامل الضريبة، يُحسب الشحن عند إتمام الطلب',
  toCheckout: 'إتمام الطلب بأمان',
  privacy: 'سياسة الخصوصية',
  imprint: 'بيانات الموقع',
  terms: 'الشروط والأحكام',
  withdraw: 'الانسحاب من العقد',
  retry: 'حاول مرة أخرى',
  errorOffline: 'تعذر الاتصال بالمتجر. يرجى التحقق من اتصالك بالإنترنت.',
  errorShop: (status) => `المتجر غير متاح حالياً (خطأ ${status}).`,
  errorUnknown: 'خطأ غير معروف',
};

export const dictionaries: Record<Lang, Dict> = { de, en, ar };
export const numberLocale: Record<Lang, string> = { de: 'de-DE', en: 'en-IE', ar: 'en-IE' };

/** Aktuelle Sprache auch außerhalb von React (für API-Fehlertexte und Preise). */
export let currentLang: Lang = 'de';

function deviceLang(): Lang {
  try {
    const l = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2);
    return l === 'ar' || l === 'en' ? l : 'de';
  } catch {
    return 'de';
  }
}

type Ctx = { lang: Lang; t: Dict; rtl: boolean; setLang: (l: Lang) => void };
const LangContext = createContext<Ctx | null>(null);
const KEY = 'lang-v1';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(deviceLang);
  currentLang = lang;
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((l) => l && (l === 'de' || l === 'en' || l === 'ar') && setLangState(l));
  }, []);
  const value = useMemo<Ctx>(
    () => ({
      lang,
      t: dictionaries[lang],
      rtl: lang === 'ar',
      setLang: (l) => {
        setLangState(l);
        AsyncStorage.setItem(KEY, l);
      },
    }),
    [lang],
  );
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useI18n außerhalb von LanguageProvider');
  return ctx;
}
