import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProductCard } from '../../components/ProductCard';
import { ErrorView, Loading } from '../../components/State';
import { filterProducts, getCategories, getNewest } from '../../lib/api';
import { MAX_WIDTH, colors, config, fonts, shadow, useAppWidth, useColumns } from '../../lib/config';
import { LANGS, useI18n } from '../../lib/i18n';
import { useAsync } from '../../lib/useAsync';

const USP_ICONS = ['car-outline', 'leaf-outline', 'restaurant-outline'] as const;

export default function Home() {
  const columns = useColumns();
  const width = useAppWidth();
  const catColumns = width >= 1000 ? 6 : width >= 700 ? 3 : 2;
  const { t, lang, rtl, setLang } = useI18n();
  const { data: allCategories, error, loading, reload } = useAsync(getCategories, []);
  const { data: products, loading: loadingNewest, reload: reloadNewest } = useAsync(getNewest, []);
  const categories = allCategories?.filter((c) => c.lang === lang) ?? [];
  const newest = products ? filterProducts(products, lang).slice(0, 12) : [];
  const usps = [
    [t.usp1Title, t.usp1Text],
    [t.usp2Title, t.usp2Text],
    [t.usp3Title, t.usp3Text],
  ];

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={styles.topbar}>
        <Image source={{ uri: config.logoUrl }} style={styles.logo} contentFit="contain" accessibilityLabel="Rosemary" />
        <View style={styles.langs}>
          {LANGS.map((l) => (
            <Pressable key={l.code} onPress={() => setLang(l.code)} style={[styles.langBtn, lang === l.code && styles.langBtnActive]} hitSlop={4}>
              <Text style={[styles.langText, lang === l.code && { color: '#fff' }]}>{l.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {!loading && !allCategories ? (
        <>
          <ErrorView message={error ?? t.errorUnknown} onRetry={() => { reload(); reloadNewest(); }} />
          <LegalLinks />
        </>
      ) : (
        <ScrollView contentContainerStyle={styles.page}>
          <View style={[styles.hero, width >= 700 && { padding: 48 }]}>
            <Text style={styles.heroKicker}>{t.heroKicker}</Text>
            <Text style={[styles.heroTitle, width >= 700 && { fontSize: 40, lineHeight: 48 }]}>{t.heroTitle}</Text>
            <Text style={styles.heroText}>{t.heroText}</Text>
            {categories[0] ? (
              <Link href={{ pathname: '/category/[id]', params: { id: categories[0].id, name: categories[0].name } }} asChild>
                <Pressable style={styles.heroBtn}>
                  <Text style={styles.heroBtnText}>{t.shopNow}</Text>
                  <Ionicons name={rtl ? 'arrow-back' : 'arrow-forward'} size={16} color={colors.primaryDark} />
                </Pressable>
              </Link>
            ) : (
              <View style={styles.heroBtnSpace} />
            )}
          </View>

          <View style={styles.usps}>
            {usps.map(([title, text], i) => (
              <View key={i} style={styles.usp}>
                <View style={styles.uspIcon}>
                  <Ionicons name={USP_ICONS[i]} size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.uspTitle}>{title}</Text>
                  <Text style={styles.uspText}>{text}</Text>
                </View>
              </View>
            ))}
          </View>

          <Text style={styles.h2}>{t.categories}</Text>
          {!allCategories && <Loading />}
          <View style={styles.grid}>
            {categories.map((c) => (
              <View key={c.id} style={{ width: `${100 / catColumns}%` }}>
                <Link href={{ pathname: '/category/[id]', params: { id: c.id, name: c.name } }} asChild>
                  <Pressable style={StyleSheet.flatten([styles.cat, { aspectRatio: catColumns === 6 ? 1 : 1.6 }])}>
                    <Image source={c.image?.src} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
                    <View style={styles.catShade} />
                    <Text style={[styles.catName, catColumns === 2 && { fontSize: 15 }]} numberOfLines={2}>{c.name}</Text>
                    <Text style={styles.catCount}>{t.products(c.count)}</Text>
                  </Pressable>
                </Link>
              </View>
            ))}
          </View>

          {allCategories && (loadingNewest || newest.length > 0) && <Text style={styles.h2}>{t.newProducts}</Text>}
          {allCategories && loadingNewest && !products && <Loading />}
          <View style={styles.grid}>
            {allCategories && newest.map((p) => (
              <View key={p.id} style={{ width: `${100 / columns}%` }}>
                <ProductCard product={p} />
              </View>
            ))}
          </View>
          <LegalLinks />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

/** Rechtstexte direkt aus dem Shop, damit sie immer aktuell sind. Datenschutz und Impressum sind von Apple, Google und dem deutschen Recht verlangt. */
function LegalLinks() {
  const { t, lang } = useI18n();
  const paths = config.legalPaths[lang];
  return (
    <View style={styles.legal}>
      {[
        [t.privacy, paths.privacy],
        [t.imprint, paths.imprint],
        [t.terms, paths.terms],
        [t.withdraw, paths.withdraw],
      ].map(([label, path]) => (
        <Pressable key={path} accessibilityRole="link" onPress={() => Linking.openURL(config.shopUrl + path)} hitSlop={8}>
          <Text style={styles.legalText}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  topbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  logo: { width: 96, height: 54 }, // Logo 480×271
  langs: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  langBtn: { minWidth: 30, height: 26, paddingHorizontal: 6, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  langBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  langText: { fontSize: 11, fontWeight: '700', color: colors.muted },
  page: { padding: 8, paddingBottom: 40, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  hero: { margin: 8, padding: 28, borderRadius: 18, backgroundColor: colors.primary, gap: 10 },
  heroKicker: { color: colors.accent, fontSize: 12, fontWeight: '700', letterSpacing: 2 },
  heroTitle: { color: '#fff', fontSize: 30, fontFamily: fonts.serif, lineHeight: 36 },
  heroText: { color: '#DCE6D9', fontSize: 15, lineHeight: 22, maxWidth: 460 },
  heroBtn: { marginTop: 8, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  heroBtnSpace: { height: 49 },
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
  legal: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 28, rowGap: 14, paddingHorizontal: 16, paddingVertical: 24 },
  legalText: { color: colors.muted, fontSize: 14, textDecorationLine: 'underline' },
  catCount: { color: '#E8EFE6', fontSize: 12, marginTop: 2 },
});
