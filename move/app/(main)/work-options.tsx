import { router } from 'expo-router';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Brand } from '@/constants/brand';
import { useAuth } from '@/hooks/use-auth';

type WorkOption = {
  id: string;
  title: string;
  description: string;
  icon: string;
};

const MOCK_WORK_OPTIONS: WorkOption[] = [
  {
    id: 'tasks',
    title: '工作任務',
    description: '查看並處理今日待辦事項',
    icon: '📋',
  },
  {
    id: 'reports',
    title: '報表查詢',
    description: '檢視業績與績效報表',
    icon: '📊',
  },
  {
    id: 'schedule',
    title: '行事曆',
    description: '管理會議與日程安排',
    icon: '📅',
  },
  {
    id: 'messages',
    title: '訊息中心',
    description: '查看通知與內部訊息',
    icon: '💬',
  },
  {
    id: 'settings',
    title: '個人設定',
    description: '更新個人資料與偏好',
    icon: '⚙️',
  },
];

export default function WorkOptionsScreen() {
  const { user, logout } = useAuth();

  const handleSelect = (option: WorkOption) => {
    Alert.alert(option.title, `已選擇「${option.title}」（功能待開發）`);
  };

  return (
    <SafeAreaView style={styles.flex}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerHello}>您好，{user?.displayName ?? '使用者'}</Text>
          <Text style={styles.headerTitle}>工作選項</Text>
        </View>
        <Pressable
          style={styles.logoutButton}
          onPress={() => {
            logout();
            router.replace('/(auth)/login');
          }}
        >
          <Text style={styles.logoutText}>登出</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {MOCK_WORK_OPTIONS.map((option) => (
          <Pressable
            key={option.id}
            style={({ pressed }) => [
              styles.card,
              pressed && styles.cardPressed,
            ]}
            onPress={() => handleSelect(option)}
          >
            <Text style={styles.cardIcon}>{option.icon}</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{option.title}</Text>
              <Text style={styles.cardDescription}>{option.description}</Text>
            </View>
            <Text style={styles.cardArrow}>›</Text>
          </Pressable>
        ))}

        <Text style={styles.footerNote}>
          ※ 工作選項目前為示範資料，待業務內容確認後將串接實際資料來源。
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Brand.backgroundSoft },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  headerHello: {
    fontSize: 13,
    color: Brand.textSecondary,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: Brand.textPrimary,
  },
  logoutButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Brand.primary,
    borderRadius: 16,
  },
  logoutText: { color: Brand.primary, fontSize: 13, fontWeight: '600' },
  list: { paddingHorizontal: 20, paddingBottom: 40 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Brand.background,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardPressed: { backgroundColor: Brand.inputBg },
  cardIcon: { fontSize: 28, marginRight: 16 },
  cardBody: { flex: 1 },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Brand.textPrimary,
    marginBottom: 2,
  },
  cardDescription: {
    fontSize: 13,
    color: Brand.textSecondary,
  },
  cardArrow: {
    fontSize: 24,
    color: Brand.textMuted,
    marginLeft: 8,
  },
  footerNote: {
    fontSize: 12,
    color: Brand.textMuted,
    textAlign: 'center',
    marginTop: 16,
    paddingHorizontal: 16,
    lineHeight: 18,
  },
});
