import { ReactElement, useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { Product, getProducts } from '../lib/api';
import { MAX_WIDTH, colors, useColumns } from '../lib/config';
import { ProductCard } from './ProductCard';
import { Empty, ErrorView, Loading } from './State';

const PER_PAGE = 24;

/** Produktraster mit Nachladen beim Scrollen, für Kategorie oder Suche. */
export function ProductList({ category, search, header }: { category?: number; search?: string; header?: ReactElement }) {
  const columns = useColumns();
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
      key={columns}
      data={items}
      numColumns={columns}
      keyExtractor={(p) => String(p.id)}
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 8, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }}
      renderItem={({ item }) => (
        <View style={{ width: `${100 / columns}%` }}>
          <ProductCard product={item} />
        </View>
      )}
      ListHeaderComponent={header}
      onEndReachedThreshold={0.5}
      onEndReached={() => !loading && !done && load(page + 1)}
      ListEmptyComponent={<Empty icon="search-outline" text="Keine Produkte gefunden." />}
      ListFooterComponent={loading ? <ActivityIndicator color={colors.primary} style={{ margin: 24 }} /> : undefined}
    />
  );
}
