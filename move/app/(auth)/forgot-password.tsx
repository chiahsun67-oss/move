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

export default function ForgotPasswordScreen() {
  const { sendPasswordReset, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (!email.trim()) {
      setError('請輸入電子信箱');
      return;
    }
    try {
      await sendPasswordReset(email.trim());
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : '寄送失敗，請稍後再試');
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
          <Text style={styles.title}>忘記密碼</Text>
          <Text style={styles.subtitle}>
            請輸入註冊時使用的電子信箱，我們將寄送密碼重設連結。
          </Text>
        </View>

        {sent ? (
          <View style={styles.successBox}>
            <Text style={styles.successTitle}>已寄出重設信件</Text>
            <Text style={styles.successText}>
              請至 {email} 信箱查收，並依信中指示完成密碼重設。
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.primaryButtonPressed,
              ]}
              onPress={() => router.replace('/(auth)/login')}
            >
              <Text style={styles.primaryButtonText}>返回登入</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.form}>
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
                onSubmitEditing={handleSubmit}
                editable={!isLoading}
              />
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                (pressed || isLoading) && styles.primaryButtonPressed,
              ]}
              onPress={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={Brand.primaryText} />
              ) : (
                <Text style={styles.primaryButtonText}>寄送重設信件</Text>
              )}
            </Pressable>

            <Pressable
              style={styles.linkRow}
              onPress={() => router.back()}
              disabled={isLoading}
            >
              <Text style={styles.linkText}>返回登入</Text>
            </Pressable>
          </View>
        )}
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
  subtitle: { fontSize: 14, color: Brand.textSecondary, lineHeight: 20 },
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
  successBox: {
    backgroundColor: Brand.inputBg,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Brand.primary,
    marginBottom: 8,
  },
  successText: {
    fontSize: 14,
    color: Brand.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
});
