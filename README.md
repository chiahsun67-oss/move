# iphome13 — WMSM

倉儲管理系統(Warehouse Management System for MSM)的雙端 monorepo。

## 專案結構

| 目錄 | 角色 | 技術 | 預設 port |
| --- | --- | --- | --- |
| [`move/`](./move) | 前端 App | Expo SDK 54(React Native + Web) + expo-router | `8081` |
| [`backend/`](./backend) | 後端 API | NestJS + TypeORM + PostgreSQL | `3000` |
| `backend/database/migrations/` | 資料庫 schema | 原生 SQL,以 `psql` 套用 | — |

每個子目錄都有自己的 `README.md`,內含詳細啟動流程、常見問題、API 列表。

## 快速啟動(本機開發)

需求:Node.js、PostgreSQL(已建好 `wmsm` 資料庫)。

開兩個終端機。

**① 後端(`backend/`)**

```bash
cd backend
npm install
# 第一次需先套 migration(若 users 表還不存在)
psql -U postgres -d wmsm -f database/migrations/001_add_users.sql
npm run start:dev
```

監聽於 `http://localhost:3000`。詳見 [`backend/README.md`](./backend/README.md)。

**② 前端(`move/`)**

```bash
cd move
npm install
npm run web
```

監聽於 `http://localhost:8081`。詳見 [`move/README.md`](./move/README.md)。

打開 `http://localhost:8081`,輸入測試帳號 `admin` / `wmsm2026` 即可登入。

## 測試帳號

| 帳號 | 角色 |
| --- | --- |
| `admin` | 系統管理員 |
| `warehouse01` / `warehouse02` | 倉儲人員 |
| `qa01` | 品管人員 |
| `viewer01` | 唯讀使用者 |

密碼皆為 `wmsm2026`(已用 bcrypt hash 存入 DB)。

## 重要慣例

- **`.env` 不入版控** — DB 連線設定放在 `backend/.env`,內含密碼,已被 `.gitignore` 排除。第一次 clone 後要自己建一份。前端的 `move/.env` 也是同樣處理。
- **DB schema 走 SQL migration** — TypeORM `synchronize` 故意關閉,所有 schema 變更請寫進 `backend/database/migrations/<n>_<name>.sql`。
- **登入是真的查 DB** — 前端 `hooks/use-auth.tsx` 呼叫後端 `POST /auth/login`,後端用 bcrypt 比對 `users.password`。
- **跨平台 API URL** — 前端讀 `EXPO_PUBLIC_API_URL`,Android 模擬器要用 `http://10.0.2.2:3000`,實機要用主機 LAN IP(例 `http://192.168.0.21:3000`),見 `move/constants/api.ts`。

## 部署到本地 Android 手機(EAS Build)

實機測試流程簡述,完整指令見 [`move/README.md`](./move/README.md#eas-build部署到本地-android-手機)。

1. 在 `move/.env` 設 `EXPO_PUBLIC_API_URL=http://<主機LAN_IP>:3000`(例 `192.168.0.21`)。
2. 主機防火牆放行 inbound TCP 3000(以系統管理員執行 PowerShell):
   ```powershell
   New-NetFirewallRule -DisplayName "WMSM Backend 3000" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
   ```
3. 在 `move/` 跑 `eas build -p android --profile preview` 產出 APK,從 expo.dev 下載安裝到手機。
4. APP 透過 HTTP 走 LAN 連 backend — 已透過 `expo-build-properties` 設 `android.usesCleartextTraffic: true`(見 `move/app.json`),否則 Android 9+ 會擋。

## 給 Claude Code 用的指引

[`CLAUDE.md`](./CLAUDE.md) 提供 Claude Code 操作這個 repo 時需要知道的架構細節。
