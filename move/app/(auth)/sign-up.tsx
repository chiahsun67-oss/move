import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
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

export default function SignUpScreen() {
  const { register, isLoading } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    setError(null);
    if (!displayName.trim() || !email.trim() || !password) {
      setError('請完整填寫所有欄位');
      return;
    }
    if (password.length < 6) {
      setError('密碼長度至少 6 個字元');
      return;
    }
    if (password !== confirmPassword) {
      setError('兩次輸入的密碼不一致');
      return;
    }
    try {
      await register(email.trim(), password, displayName.trim());
      router.replace('/(main)/welcome');
    } catch (e) {
      setError(e instanceof Error ? e.message : '註冊失敗，請稍後再試');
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
        <View style={styles.header}>
          <Text style={styles.title}>新建帳號</Text>
          <Text style={styles.subtitle}>填寫以下資料以建立您的帳號</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>顯示名稱</Text>
            <TextInput
              style={styles.input}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="請輸入您的名稱"
              placeholderTextColor={Brand.textMuted}
              editable={!isLoading}
            />
          </View>

          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>電子信箱</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="example@mail.com"
              placeholderTextColor={Brand.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              editable={!isLoading}
            />
          </View>

          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>密碼</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="至少 6 個字元"
              placeholderTextColor={Brand.textMuted}
              secureTextEntry
              autoCapitalize="none"
              editable={!isLoading}
            />
          </View>

          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>確認密碼</Text>
            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="再次輸入密碼"
              placeholderTextColor={Brand.textMuted}
              secureTextEntry
              autoCapitalize="none"
              onSubmitEditing={handleRegister}
              editable={!isLoading}
            />
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              (pressed || isLoading) && styles.primaryButtonPressed,
            ]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={Brand.primaryText} />
            ) : (
              <Text style={styles.primaryButtonText}>建立帳號</Text>
            )}
          </Pressable>

          <Pressable
            style={styles.linkRow}
            onPress={() => router.back()}
            disabled={isLoading}
          >
            <Text style={styles.linkText}>已有帳號？返回登入</Text>
          </Pressable>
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
  },
  header: { marginBottom: 32 },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: Brand.primary,
    marginBottom: 8,
  },
  subtitle: { fontSize: 14, color: Brand.textSecondary },
  form: { width: '100%' },
  inputRow: { marginBottom: 14 },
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
    letterSpacing: 2,
  },
  linkRow: { alignItems: 'center', paddingVertical: 14 },
  linkText: { color: Brand.link, fontSize: 14, fontWeight: '500' },
});
