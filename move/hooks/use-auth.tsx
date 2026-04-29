import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { API_BASE_URL } from '@/constants/api';

type User = {
  id: number;
  username: string;
  displayName: string;
  department: string;
  role: string;
};

type AuthContextValue = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => void;
  sendPasswordReset: (email: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const FAKE_DELAY_MS = 600;
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      async login(username, password) {
        setIsLoading(true);
        try {
          if (!username || !password) {
            throw new Error('請輸入帳號與密碼');
          }
          let res: Response;
          try {
            res = await fetch(`${API_BASE_URL}/auth/login`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username, password }),
            });
          } catch {
            throw new Error('無法連線至伺服器，請確認後端是否啟動');
          }
          if (!res.ok) {
            let message = '登入失敗';
            try {
              const body = (await res.json()) as { message?: string };
              if (body?.message) message = body.message;
            } catch {
              // ignore
            }
            throw new Error(message);
          }
          const body = (await res.json()) as { user: User };
          setUser(body.user);
        } finally {
          setIsLoading(false);
        }
      },
      async register(email, password, displayName) {
        setIsLoading(true);
        try {
          await wait(FAKE_DELAY_MS);
          if (!email || !password || !displayName) {
            throw new Error('請完整填寫所有欄位');
          }
          throw new Error('註冊功能尚未開放');
        } finally {
          setIsLoading(false);
        }
      },
      logout() {
        setUser(null);
      },
      async sendPasswordReset(email) {
        setIsLoading(true);
        try {
          await wait(FAKE_DELAY_MS);
          if (!email) {
            throw new Error('請輸入電子信箱');
          }
        } finally {
          setIsLoading(false);
        }
      },
    }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth 必須在 <AuthProvider> 內使用');
  }
  return ctx;
}
