import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ErrorView, Loading } from '../../components/State';
import { Product, formatPrice, getProduct, priceLabel, stripHtml } from '../../lib/api';
import { useCart } from '../../lib/cart';
import { colors } from '../../lib/config';
import { useAsync } from '../../lib/useAsync';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: product, error, loading, reload } = useAsync(() => getProduct(Number(id)), [id]);
  if (loading && !product) return <Loading />;
  if (error || !product) return <ErrorView message={error ?? 'Fehler'} onRetry={reload} />;
  return <ProductDetail product={product} />;
}

function ProductDetail({ product }: { product: Product }) {
  const cart = useCart();
  const variantAttrs = product.attributes.filter((a) => a.has_variations);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [variant, setVariant] = useState<Product>();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  // Passende Variante zur Auswahl finden (leerer Wert = "beliebig")
  const variation = useMemo(() => {
    if (variantAttrs.length === 0 || Object.keys(selected).length < variantAttrs.length) return undefined;
    return product.variations.find((v) =>
      v.attributes.every((a) => !a.value || selected[a.name.toLowerCase()] === a.value),
    );
  }, [selected, product, variantAttrs.length]);

  useEffect(() => {
    setVariant(undefined);
    if (variation) getProduct(variation.id).then(setVariant).catch(() => {});
  }, [variation]);

  const isVariable = variantAttrs.length > 0;
  const prices = variant?.prices ?? product.prices;
  const canAdd = product.is_purchasable && product.is_in_stock && (!isVariable || !!variant);

  const add = () => {
    const variantLabel = isVariable ? variantAttrs.map((a) => termName(a, selected[a.name.toLowerCase()])).join(', ') : undefined;
    cart.add(
      {
        productId: product.id,
        variationId: variation?.id,
        name: product.name,
        variant: variantLabel,
        price: Number(prices.price),
        image: product.images[0]?.thumbnail,
      },
      qty,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <>
      <Stack.Screen options={{ title: product.name }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Image source={product.images[0]?.src} style={styles.image} contentFit="cover" transition={150} />
        <View style={styles.body}>
          <Text style={styles.cat}>{product.categories.map((c) => c.name).join(' · ')}</Text>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>{variant ? formatPrice(prices.price, prices.currency_minor_unit) : priceLabel(prices)}</Text>

          {variantAttrs.map((attr) => (
            <View key={attr.id} style={{ gap: 8 }}>
              <Text style={styles.label}>{attr.name}</Text>
              <View style={styles.chips}>
                {attr.terms.map((t) => {
                  const active = selected[attr.name.toLowerCase()] === t.slug;
                  return (
                    <Pressable
                      key={t.id}
                      onPress={() => setSelected((s) => ({ ...s, [attr.name.toLowerCase()]: t.slug }))}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && { color: '#fff' }]}>{t.name}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}

          <View style={styles.row}>
            <Pressable style={styles.qtyBtn} onPress={() => setQty((q) => Math.max(1, q - 1))}>
              <Text style={styles.qtyText}>−</Text>
            </Pressable>
            <Text style={styles.qty}>{qty}</Text>
            <Pressable style={styles.qtyBtn} onPress={() => setQty((q) => q + 1)}>
              <Text style={styles.qtyText}>+</Text>
            </Pressable>
            <Pressable disabled={!canAdd} onPress={add} style={[styles.addBtn, !canAdd && { opacity: 0.4 }]}>
              <Text style={styles.addText}>
                {!product.is_in_stock ? 'Ausverkauft' : added ? 'Hinzugefügt ✓' : isVariable && !variant ? 'Größe wählen' : 'In den Warenkorb'}
              </Text>
            </Pressable>
          </View>

          {!!product.description && <Text style={styles.desc}>{stripHtml(product.description)}</Text>}
        </View>
      </ScrollView>
    </>
  );
}

const termName = (attr: Product['attributes'][number], slug?: string) => attr.terms.find((t) => t.slug === slug)?.name ?? slug ?? '';

const styles = StyleSheet.create({
  image: { width: '100%', aspectRatio: 1, backgroundColor: colors.border },
  body: { padding: 16, gap: 14 },
  cat: { fontSize: 12, color: colors.muted, textTransform: 'uppercase' },
  name: { fontSize: 22, fontWeight: '700', color: colors.text },
  price: { fontSize: 20, fontWeight: '700', color: colors.primary },
  label: { fontWeight: '600', color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: colors.primary },
  chipActive: { backgroundColor: colors.primary },
  chipText: { color: colors.primary, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyBtn: { width: 40, height: 44, borderRadius: 8, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  qtyText: { fontSize: 20, color: colors.text },
  qty: { minWidth: 24, textAlign: 'center', fontSize: 16, fontWeight: '600' },
  addBtn: { flex: 1, height: 44, borderRadius: 8, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  addText: { color: '#fff', fontWeight: '700' },
  desc: { color: colors.text, lineHeight: 21 },
});
