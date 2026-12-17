import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../lib/config';

export const Loading = () => (
  <View style={styles.center}>
    <ActivityIndicator color={colors.primary} size="large" />
  </View>
);

export const ErrorView = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <View style={styles.center}>
    <Text style={styles.text}>{message}</Text>
    <Pressable onPress={onRetry} style={styles.btn}>
      <Text style={styles.btnText}>Erneut versuchen</Text>
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12, backgroundColor: colors.bg },
  text: { color: colors.text, textAlign: 'center' },
  btn: { backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '600' },
});
