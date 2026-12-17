import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { ProductList } from '../../components/ProductList';
import { colors } from '../../lib/config';

export default function SearchScreen() {
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setQuery(text.trim()), 400);
    return () => clearTimeout(t);
  }, [text]);

  return (
    <View style={{ flex: 1 }}>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Gewürz, Kräuter, Nüsse …"
        placeholderTextColor={colors.muted}
        style={styles.input}
        autoCorrect={false}
        returnKeyType="search"
      />
      {query.length >= 2 && <ProductList search={query} />}
    </View>
  );
}

const styles = StyleSheet.create({
  input: { margin: 16, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, fontSize: 16 },
});
