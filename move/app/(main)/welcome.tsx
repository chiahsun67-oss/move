import { router } from 'expo-router';
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Brand } from '@/constants/brand';
import { useAuth } from '@/hooks/use-auth';

export default function WelcomeScreen() {
  const { user, logout } = useAuth();

  return (
    <SafeAreaView style={styles.flex}>
      <View style={styles.container}>
        <View style={styles.heroBox}>
          <Text style={styles.greeting}>歡迎使用</Text>
          <Text style={styles.userName}>{user?.displayName ?? '使用者'}</Text>
          <Text style={styles.tip}>很高興再次見到您</Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.primaryButtonPressed,
            ]}
            onPress={() => router.push('/(main)/work-options')}
          >
            <Text style={styles.primaryButtonText}>進入工作選項</Text>
          </Pressable>

          <Pressable
            style={styles.linkRow}
            onPress={() => {
              logout();
              router.replace('/(auth)/login');
            }}
          >
            <Text style={styles.linkText}>登出</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Brand.background },
  container: {
    flex: 1,
    paddingHorizontal: 28,
    paddingVertical: 40,
    justifyContent: 'space-between',
  },
  heroBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 18,
    color: Brand.textSecondary,
    marginBottom: 8,
  },
  userName: {
    fontSize: 36,
    fontWeight: '700',
    color: Brand.primary,
    marginBottom: 12,
  },
  tip: {
    fontSize: 14,
    color: Brand.textMuted,
  },
  actions: { width: '100%' },
  primaryButton: {
    backgroundColor: Brand.primary,
    borderRadius: 28,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: Brand.primary,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  primaryButtonPressed: { opacity: 0.85 },
  primaryButtonText: {
    color: Brand.primaryText,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 2,
  },
  linkRow: { alignItems: 'center', paddingVertical: 16 },
  linkText: { color: Brand.textSecondary, fontSize: 14 },
});
