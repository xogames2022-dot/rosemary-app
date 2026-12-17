import { Stack, useLocalSearchParams } from 'expo-router';
import { ProductList } from '../../components/ProductList';
import { useI18n } from '../../lib/i18n';

export default function CategoryScreen() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const { t } = useI18n();
  return (
    <>
      <Stack.Screen options={{ title: name ?? t.products_title }} />
      <ProductList category={Number(id)} />
    </>
  );
}
