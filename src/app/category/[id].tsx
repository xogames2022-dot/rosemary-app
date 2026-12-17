import { Stack, useLocalSearchParams } from 'expo-router';
import { ProductList } from '../../components/ProductList';

export default function CategoryScreen() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  return (
    <>
      <Stack.Screen options={{ title: name ?? 'Produkte' }} />
      <ProductList category={Number(id)} />
    </>
  );
}
