import { ReactElement, useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { filterProducts, getCatalog } from '../lib/api';
import { MAX_WIDTH, colors, useColumns } from '../lib/config';
import { useI18n } from '../lib/i18n';
import { useAsync } from '../lib/useAsync';
import { ProductCard } from './ProductCard';
import { Empty, ErrorView, Loading } from './State';

const PAGE = 24;

/** Produktraster für Kategorie oder Suche, in der gewählten Sprache. Zeigt beim Scrollen mehr. */
export function ProductList({ category, search, header }: { category?: number; search?: string; header?: ReactElement }) {
  const columns = useColumns();
  const { lang, t } = useI18n();
  const { data: catalog, error, loading, reload } = useAsync(() => getCatalog(), []);
  const [shown, setShown] = useState(PAGE);
  const items = useMemo(() => (catalog ? filterProducts(catalog, lang, { category, search }) : []), [catalog, lang, category, search]);

  if (loading && !catalog) return <Loading />;
  if (error || !catalog) return <ErrorView message={error ?? t.errorUnknown} onRetry={reload} />;

  return (
    <FlatList
      key={columns}
      data={items.slice(0, shown)}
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
      onEndReached={() => shown < items.length && setShown((n) => n + PAGE)}
      ListEmptyComponent={<Empty icon="search-outline" text={t.noProducts} />}
    />
  );
}
