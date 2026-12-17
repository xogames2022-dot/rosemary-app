import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Product, priceLabel } from '../lib/api';
import { colors, fonts, shadow } from '../lib/config';

export function ProductCard({ product }: { product: Product }) {
  const variable = product.attributes.some((a) => a.has_variations);
  return (
    <Link href={{ pathname: '/product/[id]', params: { id: product.id } }} asChild>
      <Pressable style={styles.card}>
        <View style={styles.imageWrap}>
          <Image source={product.images[0]?.thumbnail} style={styles.image} contentFit="cover" transition={200} />
          {!product.is_in_stock && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Ausverkauft</Text>
            </View>
          )}
        </View>
        <View style={styles.body}>
          <Text style={styles.cat} numberOfLines={1}>
            {product.categories[0]?.name}
          </Text>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <View style={styles.footer}>
            <Text style={styles.price}>{priceLabel(product.prices)}</Text>
            {variable && <Text style={styles.sizes}>Mehrere Größen</Text>}
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, margin: 8, backgroundColor: colors.card, borderRadius: 14, overflow: 'hidden', ...shadow },
  imageWrap: { backgroundColor: colors.soft },
  image: { width: '100%', aspectRatio: 1 },
  badge: { position: 'absolute', top: 10, left: 10, backgroundColor: colors.text, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  body: { padding: 14, gap: 4, flex: 1 },
  cat: { fontSize: 11, color: colors.accent, textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: '600' },
  name: { fontSize: 15, fontWeight: '600', color: colors.text, minHeight: 40, lineHeight: 20 },
  footer: { marginTop: 'auto', paddingTop: 6, gap: 2 },
  price: { fontSize: 15, color: colors.primary, fontWeight: '700' },
  sizes: { fontSize: 12, color: colors.muted },
});
