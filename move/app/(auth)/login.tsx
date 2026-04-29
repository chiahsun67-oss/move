import { Link, router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Brand } from '@/constants/brand';
import { useAuth } from '@/hooks/use-auth';

export default function LoginScreen() {
  const { login, isLoading } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);
    if (!username.trim() || !password) {
      setError('請輸入帳號與密碼');
      return;
    }
    try {
      await login(username.trim(), password);
      router.replace('/(main)/welcome');
    } catch (e) {
      setError(e instanceof Error ? e.message : '登入失敗，請稍後再試');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoBox}>
          <Text style={styles.logoTitle}>歡迎登入</Text>
          <Text style={styles.logoSubtitle}>請輸入您的帳號與密碼</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>帳號</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="請輸入帳號"
              placeholderTextColor={Brand.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              editable={!isLoading}
            />
          </View>

          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>密碼</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="請輸入密碼"
              placeholderTextColor={Brand.textMuted}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              editable={!isLoading}
            />
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              (pressed || isLoading) && styles.primaryButtonPressed,
            ]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={Brand.primaryText} />
            ) : (
              <Text style={styles.primaryButtonText}>登 入</Text>
            )}
          </Pressable>

          <Link href="/(auth)/forgot-password" asChild>
            <Pressable style={styles.linkRow}>
              <Text style={styles.linkText}>忘記密碼？</Text>
            </Pressable>
          </Link>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>或</Text>
            <View style={styles.dividerLine} />
          </View>

          <Link href="/(auth)/sign-up" asChild>
            <Pressable style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>新建帳號</Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Brand.background },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingTop: 80,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  logoBox: { alignItems: 'center', marginBottom: 40 },
  logoTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: Brand.primary,
    marginBottom: 8,
  },
  logoSubtitle: {
    fontSize: 14,
    color: Brand.textSecondary,
  },
  form: { width: '100%' },
  inputRow: { marginBottom: 16 },
  inputLabel: {
    fontSize: 13,
    color: Brand.textSecondary,
    marginBottom: 6,
    marginLeft: 4,
  },
  input: {
    backgroundColor: Brand.inputBg,
    borderRadius: 28,
    paddingHorizontal: 20,
    paddingVertical: 14,
    fontSize: 15,
    color: Brand.textPrimary,
  },
  errorText: {
    color: Brand.danger,
    fontSize: 13,
    marginTop: 4,
    marginBottom: 8,
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: Brand.primary,
    borderRadius: 28,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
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
    letterSpacing: 4,
  },
  linkRow: { alignItems: 'center', paddingVertical: 14 },
  linkText: { color: Brand.link, fontSize: 14, fontWeight: '500' },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  dividerText: {
    marginHorizontal: 12,
    color: Brand.textMuted,
    fontSize: 13,
  },
  secondaryButton: {
    borderWidth: 1.5,
    borderColor: Brand.primary,
    borderRadius: 28,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: Brand.primary,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 2,
  },
});
