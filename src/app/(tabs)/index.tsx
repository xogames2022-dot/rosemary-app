import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProductCard } from '../../components/ProductCard';
import { ErrorView, Loading } from '../../components/State';
import { getCategories, getProducts } from '../../lib/api';
import { MAX_WIDTH, colors, fonts, shadow, useColumns } from '../../lib/config';
import { useAsync } from '../../lib/useAsync';

const USPS: { icon: ComponentProps<typeof Ionicons>['name']; title: string; text: string }[] = [
  { icon: 'car-outline', title: 'Versandkostenfrei ab 10 €', text: 'Schnelle Lieferung in ganz Deutschland' },
  { icon: 'leaf-outline', title: 'Frisch gemahlen', text: 'In eigenen Mühlen in Gelsenkirchen' },
  { icon: 'restaurant-outline', title: 'Profi-Qualität', text: 'Über 250 Restaurants vertrauen uns' },
];

export default function Home() {
  const columns = useColumns();
  const { data, error, loading, reload } = useAsync(
    () => Promise.all([getCategories(), getProducts({ orderby: 'date', perPage: 12 })]),
    [],
  );

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={styles.topbar}>
        <Text style={styles.brand}>ROSEMARY</Text>
        <Text style={styles.brandSub}>GEWÜRZE · GELSENKIRCHEN</Text>
      </View>

      {loading && !data ? (
        <Loading />
      ) : error || !data ? (
        <ErrorView message={error ?? 'Unbekannter Fehler'} onRetry={reload} />
      ) : (
        <ScrollView contentContainerStyle={styles.page}>
          <View style={styles.hero}>
            <Text style={styles.heroKicker}>FRISCH ABGEFÜLLT</Text>
            <Text style={styles.heroTitle}>Gewürze, Kräuter & Nüsse</Text>
            <Text style={styles.heroText}>Ganze Gewürze, frisch gemahlen und gemischt, direkt zu dir nach Hause.</Text>
            {data[0][0] && (
              <Link href={{ pathname: '/category/[id]', params: { id: data[0][0].id, name: data[0][0].name } }} asChild>
                <Pressable style={styles.heroBtn}>
                  <Text style={styles.heroBtnText}>Jetzt einkaufen</Text>
                  <Ionicons name="arrow-forward" size={16} color={colors.primaryDark} />
                </Pressable>
              </Link>
            )}
          </View>

          <View style={styles.usps}>
            {USPS.map((u) => (
              <View key={u.title} style={styles.usp}>
                <View style={styles.uspIcon}>
                  <Ionicons name={u.icon} size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.uspTitle}>{u.title}</Text>
                  <Text style={styles.uspText}>{u.text}</Text>
                </View>
              </View>
            ))}
          </View>

          <Text style={styles.h2}>Kategorien</Text>
          <View style={styles.grid}>
            {data[0].map((c) => (
              <View key={c.id} style={{ width: `${100 / (columns === 2 ? 2 : 3)}%` }}>
                <Link href={{ pathname: '/category/[id]', params: { id: c.id, name: c.name } }} asChild>
                  <Pressable style={styles.cat}>
                    <Image source={c.image?.src} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
                    <View style={styles.catShade} />
                    <Text style={styles.catName}>{c.name}</Text>
                    <Text style={styles.catCount}>{c.count} Produkte</Text>
                  </Pressable>
                </Link>
              </View>
            ))}
          </View>

          <Text style={styles.h2}>Neu im Sortiment</Text>
          <View style={styles.grid}>
            {data[1].map((p) => (
              <View key={p.id} style={{ width: `${100 / columns}%` }}>
                <ProductCard product={p} />
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topbar: { alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  brand: { fontFamily: fonts.serif, fontSize: 22, letterSpacing: 4, color: colors.primary },
  brandSub: { fontSize: 9, letterSpacing: 2, color: colors.accent, marginTop: 2, fontWeight: '600' },
  page: { padding: 8, paddingBottom: 40, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  hero: { margin: 8, padding: 28, borderRadius: 18, backgroundColor: colors.primary, gap: 10 },
  heroKicker: { color: colors.accent, fontSize: 12, fontWeight: '700', letterSpacing: 2 },
  heroTitle: { color: '#fff', fontSize: 30, fontFamily: fonts.serif, lineHeight: 36 },
  heroText: { color: '#DCE6D9', fontSize: 15, lineHeight: 22, maxWidth: 460 },
  heroBtn: { marginTop: 8, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  heroBtnText: { color: colors.primaryDark, fontWeight: '700' },
  usps: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 4, marginTop: 8 },
  usp: { flexGrow: 1, flexBasis: 260, flexDirection: 'row', alignItems: 'center', gap: 12, margin: 4, padding: 14, borderRadius: 14, backgroundColor: colors.card, ...shadow },
  uspIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  uspTitle: { fontWeight: '700', color: colors.text, fontSize: 14 },
  uspText: { color: colors.muted, fontSize: 12, marginTop: 2 },
  h2: { fontSize: 24, fontFamily: fonts.serif, color: colors.text, marginHorizontal: 8, marginTop: 28, marginBottom: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cat: { margin: 8, aspectRatio: 1.6, borderRadius: 14, overflow: 'hidden', justifyContent: 'flex-end', padding: 14, backgroundColor: colors.primaryDark },
  catShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,28,18,0.38)' },
  catName: { color: '#fff', fontSize: 18, fontFamily: fonts.serif },
  catCount: { color: '#E8EFE6', fontSize: 12, marginTop: 2 },
});
