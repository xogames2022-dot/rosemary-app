import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { ProductList } from '../../components/ProductList';
import { Empty } from '../../components/State';
import { MAX_WIDTH, colors, shadow } from '../../lib/config';
import { useI18n } from '../../lib/i18n';

export default function SearchScreen() {
  const { t, rtl } = useI18n();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setQuery(text.trim()), 400);
    return () => clearTimeout(t);
  }, [text]);

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.wrap}>
      <View style={styles.box}>
        <Ionicons name="search-outline" size={20} color={colors.muted} />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={t.searchPlaceholder}
          placeholderTextColor={colors.muted}
          style={[styles.input, { textAlign: rtl ? 'right' : 'left' }]}
          autoCorrect={false}
          returnKeyType="search"
        />
        {!!text && (
          <Pressable onPress={() => setText('')} hitSlop={10}>
            <Ionicons name="close-circle" size={18} color={colors.muted} />
          </Pressable>
        )}
      </View>
      </View>
      {query.length >= 2 ? <ProductList search={query} /> : <Empty icon="leaf-outline" text={t.searchHint} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', padding: 16 },
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: 12, backgroundColor: colors.card, ...shadow },
  input: { flex: 1, paddingVertical: 14, fontSize: 16, color: colors.text, outlineStyle: 'none' } as object,
});
