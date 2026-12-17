import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../lib/config';
import { useI18n } from '../lib/i18n';

export const Loading = () => (
  <View style={styles.center}>
    <ActivityIndicator color={colors.primary} size="large" />
  </View>
);

export const ErrorView = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <ErrorInner message={message} onRetry={onRetry} />
);

function ErrorInner({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { t } = useI18n();
  return (
  <View style={styles.center}>
    <Ionicons name="cloud-offline-outline" size={40} color={colors.muted} />
    <Text style={styles.text}>{message}</Text>
    <Pressable onPress={onRetry} style={styles.btn}>
      <Text style={styles.btnText}>{t.retry}</Text>
    </Pressable>
  </View>
  );
}

export const Empty = ({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) => (
  <View style={styles.center}>
    <Ionicons name={icon} size={44} color={colors.border} />
    <Text style={[styles.text, { color: colors.muted }]}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 14, backgroundColor: colors.bg, minHeight: 300 },
  text: { color: colors.text, textAlign: 'center', fontSize: 15, maxWidth: 320 },
  btn: { backgroundColor: colors.primary, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 10 },
  btnText: { color: '#fff', fontWeight: '600' },
});
