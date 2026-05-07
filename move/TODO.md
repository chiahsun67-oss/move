# 待開發任務清單 (TODO)

> 本檔案記錄登入 App 開發過程中需處理的事項，依先前架構建議的 8 大類別整理。
> 完成項目請改成 `[x]`，新增項目請補在對應類別下。

**確定方向**
- 平台：Android + iOS（Expo + React Native + TypeScript）
- 後端：Node.js + TypeScript + PostgreSQL（自建）
- 語言：繁體中文 UI
- 結構：三層（登入 → 歡迎 → 工作選項）

---

## 1. 安全性
- [ ] 後端密碼採 **bcrypt / Argon2** 雜湊儲存，禁止明文
- [ ] API 一律走 **HTTPS / TLS**
- [ ] Token 改存 `expo-secure-store`（iOS Keychain / Android Keystore），不使用 AsyncStorage
- [ ] 連續登入失敗鎖定機制（例如 5 次後鎖 15 分鐘 / 加入驗證碼）
- [ ] 整合生物辨識登入（`expo-local-authentication`：Face ID / Touch ID / 指紋）
- [ ] CORS、CSRF、Rate Limit、Helmet 等後端安全中介層

## 2. 認證流程
- [ ] 電子信箱驗證（註冊後寄送驗證信，未驗證限制功能）
- [ ] 忘記密碼流程：寄送 reset link 或 OTP
- [ ] Session 管理：Access Token (短) + Refresh Token (長) + 自動續簽
- [ ] 第三方登入（Google / Facebook / Apple）
  - [ ] 上 App Store 必備：Sign in with Apple
- [ ] 雙因素認證 (2FA) — 預留擴充空間

## 3. UX 細節
- [ ] 表單驗證（Email 格式、密碼強度即時提示）
- [ ] Loading / Disabled 狀態（API 呼叫期間防止重複送出）
- [ ] 統一繁中錯誤訊息（「帳號或密碼錯誤」「網路連線失敗」等）
- [ ] 「記住我」/ 自動登入選項
- [ ] 鍵盤行為（`KeyboardAvoidingView`、輸入框自動聚焦、Enter 切換）
- [ ] 深色模式（iOS / Android 系統跟隨）
- [ ] 觸覺回饋 (`expo-haptics`) 於關鍵操作

## 4. 後端 / 資料庫
- [ ] 建立後端專案 `D:\AI\iphome13\move-api\`（Node + TypeScript + Hono/Fastify）
- [ ] 設定 PostgreSQL + Prisma（含 migration 流程）
- [ ] 設計 schema：`users`、`password_reset_tokens`、`refresh_tokens`
- [ ] API 端點：
  - [ ] `POST /auth/register`
  - [ ] `POST /auth/login`
  - [ ] `POST /auth/logout`
  - [ ] `POST /auth/refresh`
  - [ ] `POST /auth/forgot-password`
  - [ ] `POST /auth/reset-password`
  - [ ] `GET  /auth/me`
- [ ] 環境變數管理 (`.env`、`.env.example`)
- [ ] 部署規劃（Railway / Render / Fly.io）

## 5. 前端技術選型補強
- [ ] UI 套件選擇（`react-native-paper` 或 `tamagui`）
- [ ] 表單：`react-hook-form` + `zod`（validation schema 可與後端共用）
- [ ] HTTP：`axios` 或 `@tanstack/react-query`
- [ ] 狀態管理：`zustand`
- [ ] 多語系：`i18n-js` + `expo-localization`（預設繁中、預留簡中/英文）
- [ ] 安全儲存：`expo-secure-store`

## 6. 第三層「工作選項」業務內容（待釐清）
- [ ] 確認工作選項清單具體項目（目前先用假資料）
- [ ] 確認呈現形式（清單 / 卡片 / 選單）
- [ ] 確認資料來源（固定 / 從伺服器拉取）
- [ ] 確認點選後的導向行為

## 7. 合規 / 上架
- [ ] 隱私權政策頁面（中英版）
- [ ] 服務條款頁面
- [ ] 個資法 / GDPR 同意條款（註冊時打勾）
- [ ] App Store 強制：「刪除帳號」入口（Settings 內）
- [ ] App icon、Splash、上架截圖、關鍵字
- [ ] Apple Developer 帳號 / Google Play Console 帳號

## 8. 開發順序
- [x] **Step 1**：前端三層 UI（繁中 + 假資料）
- [ ] Step 2：表單驗證 + Loading / Error 狀態
- [x] **Step 3**：建立 Node + PostgreSQL 後端 + 對接登入/註冊 API（`backend/`，NestJS + TypeORM，`POST /auth/login` 已通）
- [ ] Step 4：生物辨識、記住我、忘記密碼完整流程
- [ ] Step 5：i18n、深色模式、上架前合規頁面
- [ ] Step 6：TestFlight / 內測 → 正式上架
  - [x] EAS 帳號登入、`eas build:configure` 完成
  - [x] Android `preview` profile 內測 APK 產出 + 安裝到本地手機
  - [x] LAN 連線打通（防火牆 TCP 3000、`EXPO_PUBLIC_API_URL`、`usesCleartextTraffic`）
  - [x] iOS Simulator build 設定完成（`ios.bundleIdentifier`、ATS 例外、`eas.json` simulator profile）
  - [x] EAS preview 環境變數設定 `EXPO_PUBLIC_API_URL=http://192.168.0.21:3000`（本機 `.env` 不會被 EAS build 讀取，必須走 `eas env:create`）
  - [ ] iOS Simulator UI 驗證（build `50764990-58ba-46e7-80d8-98894af595fd`，待 Mac 上 `xcrun simctl install` 跑起來；此 build 在環境變數設定前觸發，登入會失敗，僅供 UI 驗證）
  - [ ] 環境變數設定後重新 build Android / iOS preview（功能可用版）
  - [ ] iOS 實機內測 / TestFlight（需 Apple Developer 帳號 $99/年）
  - [ ] Play Store / App Store 正式上架（`production` profile）
