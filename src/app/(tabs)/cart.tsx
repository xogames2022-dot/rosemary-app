import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Empty } from '../../components/State';
import { formatPrice } from '../../lib/api';
import { useCart } from '../../lib/cart';
import { colors, fonts, shadow } from '../../lib/config';
import { useI18n } from '../../lib/i18n';

const FREE_SHIPPING = 6000; // 60 € in Cent (laut Versandseite des Shops, darunter 6 € Versand)

export default function CartScreen() {
  const { items, total, setQuantity } = useCart();
  const { t } = useI18n();
  if (items.length === 0) return <Empty icon="bag-outline" text={t.cartEmpty} />;
  const missing = FREE_SHIPPING - total;

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={items}
        keyExtractor={(i) => i.key}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.ship}>
            <Ionicons name="car-outline" size={18} color={colors.primary} />
            <Text style={styles.shipText}>
              {missing > 0 ? t.freeShippingMissing(formatPrice(missing)) : t.freeShipping}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Image source={item.image} style={styles.img} />
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.name} numberOfLines={2}>
                {item.name}
              </Text>
              {!!item.variant && <Text style={styles.variant}>{item.variant}</Text>}
              <Text style={styles.price}>{formatPrice(item.price * item.quantity)}</Text>
            </View>
            <View style={styles.stepper}>
              <Pressable onPress={() => setQuantity(item.key, item.quantity - 1)} style={styles.stepBtn} hitSlop={6}>
                <Ionicons name={item.quantity === 1 ? 'trash-outline' : 'remove'} size={16} color={colors.text} />
              </Pressable>
              <Text style={styles.qty}>{item.quantity}</Text>
              <Pressable onPress={() => setQuantity(item.key, item.quantity + 1)} style={styles.stepBtn} hitSlop={6}>
                <Ionicons name="add" size={16} color={colors.text} />
              </Pressable>
            </View>
          </View>
        )}
      />
      <View style={styles.footerWrap}>
        <View style={styles.footer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>{t.subtotal}</Text>
            <Text style={styles.total}>{formatPrice(total)}</Text>
          </View>
          <Text style={styles.hint}>{t.shippingAtCheckout}</Text>
          <Link href="/checkout" asChild>
            <Pressable style={styles.btn}>
              <Ionicons name="lock-closed-outline" size={16} color="#fff" />
              <Text style={styles.btnText}>{t.toCheckout}</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12, width: '100%', maxWidth: 760, alignSelf: 'center' },
  ship: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 12, backgroundColor: colors.soft },
  shipText: { color: colors.primaryDark, fontWeight: '600', flex: 1 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.card, padding: 12, borderRadius: 14, ...shadow },
  img: { width: 72, height: 72, borderRadius: 10, backgroundColor: colors.soft },
  name: { fontWeight: '600', color: colors.text, fontSize: 15 },
  variant: { fontSize: 13, color: colors.muted },
  price: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  stepper: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  stepBtn: { width: 32, height: 34, alignItems: 'center', justifyContent: 'center' },
  qty: { minWidth: 20, textAlign: 'center', fontWeight: '700', color: colors.text },
  footerWrap: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border, backgroundColor: colors.card },
  footer: { padding: 16, gap: 6, width: '100%', maxWidth: 760, alignSelf: 'center' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  totalLabel: { fontSize: 16, color: colors.text },
  total: { fontSize: 22, fontFamily: fonts.serif, color: colors.text },
  hint: { fontSize: 12, color: colors.muted },
  btn: { marginTop: 10, height: 52, borderRadius: 12, backgroundColor: colors.primary, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
