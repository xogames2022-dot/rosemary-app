import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatPrice } from '../../lib/api';
import { useCart } from '../../lib/cart';
import { colors } from '../../lib/config';

export default function CartScreen() {
  const { items, total, setQuantity } = useCart();
  if (items.length === 0)
    return (
      <View style={styles.empty}>
        <Text style={{ color: colors.muted }}>Dein Warenkorb ist leer.</Text>
      </View>
    );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={items}
        keyExtractor={(i) => i.key}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Image source={item.image} style={styles.img} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.name} numberOfLines={2}>
                {item.name}
              </Text>
              {!!item.variant && <Text style={styles.variant}>{item.variant}</Text>}
              <Text style={styles.price}>{formatPrice(item.price * item.quantity)}</Text>
            </View>
            <View style={styles.qtyRow}>
              <Pressable onPress={() => setQuantity(item.key, item.quantity - 1)} style={styles.qtyBtn}>
                <Text>−</Text>
              </Pressable>
              <Text style={{ minWidth: 20, textAlign: 'center' }}>{item.quantity}</Text>
              <Pressable onPress={() => setQuantity(item.key, item.quantity + 1)} style={styles.qtyBtn}>
                <Text>+</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Zwischensumme</Text>
          <Text style={styles.total}>{formatPrice(total)}</Text>
        </View>
        <Text style={styles.hint}>inkl. MwSt., Versand wird an der Kasse berechnet</Text>
        <Link href="/checkout" asChild>
          <Pressable style={styles.btn}>
            <Text style={styles.btnText}>Zur Kasse</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  img: { width: 64, height: 64, borderRadius: 8, backgroundColor: colors.border },
  name: { fontWeight: '600', color: colors.text },
  variant: { fontSize: 12, color: colors.muted },
  price: { color: colors.primary, fontWeight: '700' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  qtyBtn: { width: 30, height: 30, borderRadius: 6, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  footer: { padding: 16, borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.card, gap: 6 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: 16, color: colors.text },
  total: { fontSize: 18, fontWeight: '700', color: colors.text },
  hint: { fontSize: 12, color: colors.muted },
  btn: { marginTop: 8, height: 48, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
