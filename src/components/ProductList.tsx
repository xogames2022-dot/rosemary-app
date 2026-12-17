import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text } from 'react-native';
import { Product, getProducts } from '../lib/api';
import { colors } from '../lib/config';
import { ProductCard } from './ProductCard';
import { ErrorView, Loading } from './State';

const PER_PAGE = 20;

/** Produktraster mit Nachladen beim Scrollen, für Kategorie oder Suche. */
export function ProductList({ category, search }: { category?: number; search?: string }) {
  const [items, setItems] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const load = useCallback(
    async (p: number) => {
      setLoading(true);
      setError(undefined);
      try {
        const res = await getProducts({ category, search, page: p, perPage: PER_PAGE });
        setItems((cur) => (p === 1 ? res : [...cur, ...res]));
        setDone(res.length === 0);
        setPage(p);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    },
    [category, search],
  );

  useEffect(() => {
    setItems([]);
    setDone(false);
    load(1);
  }, [load]);

  if (error && items.length === 0) return <ErrorView message={error} onRetry={() => load(1)} />;
  if (loading && items.length === 0) return <Loading />;

  return (
    <FlatList
      data={items}
      numColumns={2}
      keyExtractor={(p) => String(p.id)}
      contentContainerStyle={{ padding: 10 }}
      renderItem={({ item }) => <ProductCard product={item} />}
      onEndReachedThreshold={0.5}
      onEndReached={() => !loading && !done && load(page + 1)}
      ListEmptyComponent={<Text style={{ textAlign: 'center', color: colors.muted, marginTop: 40 }}>Keine Produkte gefunden.</Text>}
      ListFooterComponent={loading ? <ActivityIndicator color={colors.primary} style={{ margin: 16 }} /> : undefined}
    />
  );
}
