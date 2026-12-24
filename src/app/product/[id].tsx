import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ErrorView, Loading } from '../../components/State';
import { Product, decode, formatPrice, getProduct, getVariants, priceLabel, savedProduct, stripHtml } from '../../lib/api';
import { useCart } from '../../lib/cart';
import { MAX_WIDTH, colors, fonts, shadow, useAppWidth } from '../../lib/config';
import { useI18n } from '../../lib/i18n';
import { useAsync } from '../../lib/useAsync';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const { data: live, error, loading, reload } = useAsync(() => getProduct(Number(id)), [id]);
  // Bis die aktuellen Daten da sind, das Produkt aus dem Katalog zeigen
  const product = live ?? savedProduct(Number(id));
  if (loading && !product) return <Loading />;
  if (!product) return <ErrorView message={error ?? t.errorUnknown} onRetry={reload} />;
  return <ProductDetail product={product} />;
}

function ProductDetail({ product }: { product: Product }) {
  const cart = useCart();
  const { t, rtl } = useI18n();
  const wide = useAppWidth() >= 800;
  const variantAttrs = product.attributes.filter((a) => a.has_variations);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  // Schon getippt, aber die Preise der Größen laden noch: danach von selbst in den Warenkorb legen
  const [pending, setPending] = useState(false);

  // Passende Variante zur Auswahl finden (leerer Wert = "beliebig")
  const variation = useMemo(() => {
    if (variantAttrs.length === 0 || Object.keys(selected).length < variantAttrs.length) return undefined;
    return product.variations.find((v) => v.attributes.every((a) => !a.value || selected[a.name.toLowerCase()] === a.value));
  }, [selected, product, variantAttrs.length]);

  const isVariable = variantAttrs.length > 0;
  const { data: variants, loading: loadingVariants, reload: reloadVariants } = useAsync(async () => (isVariable ? getVariants(product.id) : []), [product.id, isVariable]);
  const variant = variation && variants?.find((v) => v.id === variation.id);
  const prices = variant?.prices ?? product.prices;
  const canAdd = product.is_purchasable && product.is_in_stock && (!isVariable || (!!variant?.is_purchasable && variant.is_in_stock));
  const waiting = product.is_purchasable && product.is_in_stock && !!variation && !variants && loadingVariants;
  const failed = !!variation && !variants && !loadingVariants;

  const add = () => {
    const variantLabel = isVariable ? variantAttrs.map((a) => termName(a, selected[a.name.toLowerCase()])).join(', ') : undefined;
    cart.add(
      { productId: product.id, variationId: variation?.id, name: decode(product.name), variant: variantLabel, price: Number(prices.price), image: product.images[0]?.thumbnail },
      qty,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  useEffect(() => {
    if (!pending || waiting) return;
    setPending(false);
    if (canAdd) add();
  });

  const active = canAdd || waiting;
  const buttonLabel = !product.is_in_stock || variant?.is_in_stock === false ? t.soldOut : failed ? t.retry : added ? t.inCart : isVariable && !variation ? t.chooseSize : t.addToCart;

  return (
    <>
      <Stack.Screen options={{ title: decode(product.categories[0]?.name ?? '') }} />
      <ScrollView contentContainerStyle={[styles.page, wide && styles.pageWide]}>
        <View style={[styles.imageWrap, wide && { flex: 1 }]}>
          <Image source={product.images[0]?.src} style={styles.image} contentFit="cover" transition={200} />
        </View>
        <View style={[styles.body, wide && { flex: 1, paddingTop: 0 }]}>
          <Text style={styles.cat}>{product.categories.map((c) => decode(c.name)).join(' · ')}</Text>
          <Text style={styles.name}>{decode(product.name)}</Text>
          <Text style={[styles.price, { textAlign: rtl ? 'right' : 'left' }]}>{variant ? formatPrice(prices.price, prices.currency_minor_unit) : priceLabel(prices)}</Text>
          <Text style={styles.tax}>{t.inclTax}</Text>

          {variantAttrs.map((attr) => (
            <View key={attr.id} style={{ gap: 10, marginTop: 8 }}>
              <Text style={styles.label}>{attr.name === 'Gewicht' ? t.weight : attr.name}</Text>
              <View style={styles.chips}>
                {attr.terms.map((t) => {
                  const chosen = selected[attr.name.toLowerCase()] === t.slug;
                  return (
                    <Pressable key={t.id} disabled={pending} onPress={() => setSelected((s) => ({ ...s, [attr.name.toLowerCase()]: t.slug }))} style={[styles.chip, chosen && styles.chipActive]}>
                      <Text style={[styles.chipText, chosen && { color: '#fff' }]}>{t.name}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}

          <View style={styles.row}>
            <View style={styles.stepper}>
              <Pressable style={styles.stepBtn} onPress={() => setQty((q) => Math.max(1, q - 1))} hitSlop={6}>
                <Ionicons name="remove" size={18} color={colors.text} />
              </Pressable>
              <Text style={styles.qty}>{qty}</Text>
              <Pressable style={styles.stepBtn} onPress={() => setQty((q) => q + 1)} hitSlop={6}>
                <Ionicons name="add" size={18} color={colors.text} />
              </Pressable>
            </View>
            <Pressable disabled={(!active && !failed) || pending} onPress={failed ? reloadVariants : waiting ? () => setPending(true) : add} style={[styles.addBtn, !active && styles.addBtnDisabled, added && { backgroundColor: colors.primaryDark }]}>
              {pending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name={added ? 'checkmark' : failed ? 'refresh' : 'bag-add-outline'} size={18} color={active ? '#fff' : colors.muted} />
                  <Text style={[styles.addText, !active && { color: colors.muted }]}>{buttonLabel}</Text>
                </>
              )}
            </Pressable>
          </View>

          {!!product.description && (
            <View style={styles.descBox}>
              <Text style={styles.descTitle}>{t.description}</Text>
              <Text style={styles.desc}>{stripHtml(product.description)}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </>
  );
}

const termName = (attr: Product['attributes'][number], slug?: string) => attr.terms.find((t) => t.slug === slug)?.name ?? slug ?? '';

const styles = StyleSheet.create({
  page: { paddingBottom: 48, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  pageWide: { flexDirection: 'row', gap: 40, padding: 32, alignItems: 'flex-start' },
  imageWrap: { backgroundColor: colors.soft, borderRadius: 0, overflow: 'hidden' },
  image: { width: '100%', aspectRatio: 1 },
  body: { padding: 20, gap: 6 },
  cat: { fontSize: 12, color: colors.accent, textTransform: 'uppercase', letterSpacing: 1, fontWeight: '600' },
  name: { fontSize: 28, fontFamily: fonts.serif, color: colors.text, lineHeight: 34 },
  price: { fontSize: 22, fontWeight: '700', color: colors.primary, marginTop: 6 },
  tax: { fontSize: 12, color: colors.muted },
  label: { fontWeight: '700', color: colors.text, fontSize: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 20 },
  stepper: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, backgroundColor: colors.card, height: 52, paddingHorizontal: 6, ...shadow },
  stepBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  qty: { minWidth: 28, textAlign: 'center', fontSize: 16, fontWeight: '700', color: colors.text },
  addBtn: { flex: 1, height: 52, borderRadius: 12, backgroundColor: colors.primary, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  addBtnDisabled: { backgroundColor: colors.soft },
  addText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  descBox: { marginTop: 28, paddingTop: 20, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border, gap: 10 },
  descTitle: { fontFamily: fonts.serif, fontSize: 20, color: colors.text },
  desc: { color: colors.text, lineHeight: 23, fontSize: 15 },
});
