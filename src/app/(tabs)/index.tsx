import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProductCard } from '../../components/ProductCard';
import { ErrorView, Loading } from '../../components/State';
import { getCategories, getProducts } from '../../lib/api';
import { colors, config } from '../../lib/config';
import { useAsync } from '../../lib/useAsync';

export default function Home() {
  const { data, error, loading, reload } = useAsync(
    () => Promise.all([getCategories(), getProducts({ orderby: 'date', perPage: 12 })]),
    [],
  );
  if (loading && !data) return <Loading />;
  if (error || !data) return <ErrorView message={error ?? 'Fehler'} onRetry={reload} />;
  const [categories, products] = data;

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
      <View style={styles.hero}>
        <Text style={styles.heroKicker}>{config.shopName.toUpperCase()}</Text>
        <Text style={styles.heroTitle}>Gewürze, Kräuter & Nüsse – frisch abgefüllt</Text>
        <Text style={styles.heroText}>Kostenloser Versand ab 10 € in ganz Deutschland.</Text>
      </View>

      <Text style={styles.h2}>Kategorien</Text>
      <FlatList
        horizontal
        data={categories}
        keyExtractor={(c) => String(c.id)}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 10 }}
        renderItem={({ item }) => (
          <Link href={{ pathname: '/category/[id]', params: { id: item.id, name: item.name } }} asChild>
            <Pressable style={styles.cat}>
              <Image source={item.image?.thumbnail} style={styles.catImg} contentFit="cover" />
              <Text style={styles.catName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.catCount}>{item.count} Produkte</Text>
            </Pressable>
          </Link>
        )}
      />

      <Text style={styles.h2}>Neue Produkte</Text>
      <View style={styles.grid}>
        {products.map((p) => (
          <View key={p.id} style={styles.cell}>
            <ProductCard product={p} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { margin: 16, padding: 20, borderRadius: 16, backgroundColor: colors.primary, gap: 6 },
  heroKicker: { color: colors.accent, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  heroTitle: { color: '#fff', fontSize: 22, fontWeight: '700' },
  heroText: { color: '#E8EFE6' },
  h2: { fontSize: 18, fontWeight: '700', color: colors.text, marginHorizontal: 16, marginTop: 12, marginBottom: 8 },
  cat: { width: 120, marginHorizontal: 6 },
  catImg: { width: 120, height: 120, borderRadius: 12, backgroundColor: colors.border },
  catName: { marginTop: 6, fontWeight: '600', color: colors.text },
  catCount: { fontSize: 12, color: colors.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 10 },
  cell: { width: '50%' },
});
