import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Product, priceLabel } from '../lib/api';
import { colors } from '../lib/config';

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={{ pathname: '/product/[id]', params: { id: product.id } }} asChild>
      <Pressable style={styles.card}>
        <Image source={product.images[0]?.thumbnail} style={styles.image} contentFit="cover" transition={150} />
        <View style={styles.body}>
          <Text style={styles.cat} numberOfLines={1}>
            {product.categories[0]?.name}
          </Text>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={styles.price}>{priceLabel(product.prices)}</Text>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, margin: 6, backgroundColor: colors.card, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  image: { width: '100%', aspectRatio: 1, backgroundColor: colors.border },
  body: { padding: 10, gap: 4 },
  cat: { fontSize: 11, color: colors.muted, textTransform: 'uppercase' },
  name: { fontSize: 14, fontWeight: '600', color: colors.text, minHeight: 36 },
  price: { fontSize: 14, color: colors.primary, fontWeight: '700' },
});
