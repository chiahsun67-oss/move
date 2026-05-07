# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## 啟動 Server 流程

所有指令都要在 `move/` 目錄底下執行(專案不在 repo 根目錄)。

> ⚠️ **登入功能需要後端 API**(`backend/`,跑在 `http://localhost:3000`)。
> 如果只跑前端,登入會出現「無法連線至伺服器」。先依照 `../backend/README.md` 啟動後端,再啟動前端。

### 完整啟動順序(前 + 後端)

開兩個終端機:

| 終端機 | 路徑 | 指令 | 監聽 |
| --- | --- | --- | --- |
| ① 後端 | `backend/` | `npm run start:dev` | http://localhost:3000 |
| ② 前端 | `move/` | `npm run web` | http://localhost:8081 |

兩端都起來後,瀏覽器打開 **http://localhost:8081**,輸入測試帳號 `admin` / `wmsm2026` 即可登入。

### 前端步驟細節

1. 進入專案目錄

   ```bash
   cd move
   ```

2. 安裝依賴(第一次,或 `package.json` 有變動時)

   ```bash
   npm install
   ```

3. 啟動 dev server,選擇要跑的平台:

   | 平台 | 指令 | 開啟方式 |
   | --- | --- | --- |
   | Web(瀏覽器) | `npm run web` | 瀏覽器打開 `http://localhost:8081` |
   | Android | `npm run android` | 需先啟動 Android emulator 或接上實機 |
   | iOS | `npm run ios` | 僅 macOS,需先安裝 Xcode |
   | 平台選單 | `npm start` | 在終端機按 `w` / `a` / `i` 切換平台 |

4. 停止 server:在執行的終端機按 `Ctrl + C`。

### API base URL

前端讀 `EXPO_PUBLIC_API_URL` 環境變數(可選),預設值由 `constants/api.ts` 決定:

| 平台 | 預設 API URL |
| --- | --- |
| Web、iOS 模擬器、實機 | `http://localhost:3000` |
| Android 模擬器 | `http://10.0.2.2:3000` |
| Android 實機(LAN) | 必須設成主機 LAN IP,例 `http://192.168.0.21:3000` |

> ⚠️ **本機 dev server(`npm run web`)和 EAS 雲端 build 是兩套不同的環境變數機制,別搞混。**

#### 設定方式 1:臨時環境變數(只影響該次啟動)

```bash
# bash / git bash
EXPO_PUBLIC_API_URL=http://192.168.x.x:3000 npm run web
```

#### 設定方式 2:本機 `.env` 檔(只給 `npm run web` / Metro 用)

在 `move/` 建立 `.env`(已被 `.gitignore`,不會入版控):

```
EXPO_PUBLIC_API_URL=http://192.168.0.21:3000
```

> ⚠️ **此檔不會被 EAS build 讀取**——EAS 雲端 build 不會上傳 gitignored 的檔案,所以本機 `.env` 對雲端 build 完全沒效果。EAS build 要走「設定方式 3」。

#### 設定方式 3:EAS 環境變數(EAS 雲端 build 必用)

```powershell
cd move
eas env:create --environment preview --name EXPO_PUBLIC_API_URL --value "http://192.168.0.21:3000" --visibility plaintext
```

設完後所有 `eas build --profile preview`(Android / iOS 都吃)會自動把這個值編進 bundle。檢查目前已設定的 env vars:

```powershell
eas env:list --environment preview
```

> `EXPO_PUBLIC_*` 是 **build-time 注入**,改完一定要 **重啟 Metro(本機)** 或 **重新 EAS build(雲端)**,hot reload 不生效。

### 常見狀況

- **登入顯示「無法連線至伺服器」**:後端沒跑,或 port 不是 3000。打開 `http://localhost:3000/auth/login` 應該能收到回應(GET 會 404,但代表 server 有起來)。
- **Port 8081 被佔用**:見下方「手動關閉 Port 8081」,或換 port 啟動 — `npx expo start --web --port 8082`(注意換 port 不影響後端)。
- **Bundle 卡住或樣式怪怪**:按 `r` 重新載入,或重啟 server 並加 `--clear` 清快取 — `npx expo start --web --clear`。
- **修改 `app.json` / 安裝新原生套件**:必須完全重啟 server,hot reload 不會生效。
- **改 `EXPO_PUBLIC_API_URL` 不生效**:Expo 把 `EXPO_PUBLIC_*` 的值編進 bundle,改值之後一定要重啟 dev server。
- **檢查程式碼**:`npm run lint`(專案沒有 test script)。

## 手動關閉 Port 8081

`Ctrl + C` 沒關乾淨、Metro process 殘留時,選一個方式處理。

### 方式 1:PowerShell(推薦,一行搞定)

```powershell
Get-NetTCPConnection -LocalPort 8081 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

只想看是哪個 process,不關:

```powershell
Get-NetTCPConnection -LocalPort 8081 -State Listen |
  Select-Object OwningProcess, @{N='Name';E={(Get-Process -Id $_.OwningProcess).ProcessName}}
```

### 方式 2:CMD(分兩步)

```cmd
netstat -ano | findstr :8081
```

找到最右邊的 PID 後:

```cmd
taskkill /PID <PID> /F
```

### 方式 3:工作管理員(GUI)

`Ctrl + Shift + Esc` → 「詳細資料」分頁 → 找 `node.exe` 按右鍵「結束工作」。
如果同時跑後端 `node.exe`(port 3000),先用方式 1 確認 PID 再關,避免誤殺後端。

> 同理,後端 port 3000 卡住時參考 `../backend/README.md` 的對應段落,把上面指令的 `8081` 換成 `3000` 即可。

## EAS Build:部署到本地 Android 手機

把 APP 打包成 standalone APK,直接安裝到實體手機測試。

### 前置作業

- 安裝 EAS CLI(全域):
  ```powershell
  npm install -g eas-cli
  ```
- 登入 Expo 帳號:
  ```powershell
  eas login
  ```
- 主機防火牆放行 TCP 3000(系統管理員 PowerShell,只需做一次):
  ```powershell
  New-NetFirewallRule -DisplayName "WMSM Backend 3000" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
  ```
- **EAS 環境變數**設好 `EXPO_PUBLIC_API_URL` 指向主機 LAN IP(本機 `.env` 對 EAS build 沒用,見上一節 [API base URL](#api-base-url) 的「設定方式 3」):
  ```powershell
  eas env:create --environment preview --name EXPO_PUBLIC_API_URL --value "http://192.168.0.21:3000" --visibility plaintext
  ```
- 主機與手機在同一 Wi-Fi。

### 首次配置(每個專案只需做一次)

```powershell
cd move
eas build:configure
```

會在 `move/` 產生 `eas.json`,並在 `app.json` 寫入 `android.package`(`com.chiahsun.move`)和 `extra.eas.projectId`。

### Cleartext HTTP(本專案必要)

Android 9+ 預設禁止明文 HTTP。本專案 backend 走 `http://`,需透過 `expo-build-properties` 開啟 `usesCleartextTraffic`,已寫在 `move/app.json` 的 plugins 區塊。對應依賴:

```powershell
npx expo install expo-build-properties
```

### 產出 APK 並安裝

```powershell
eas build -p android --profile preview
```

- 用 `preview` profile(不是 `production`)會產出 **APK**,可直接側載安裝。`production` 產 AAB 給 Play Store 上架,無法直裝。
- Build 在雲端跑約 10–20 分鐘,完成後拿 URL:
  ```powershell
  eas build:list -p android --limit 1
  ```
- 用手機瀏覽器開 `Application Archive URL` 下載 APK,點開安裝(第一次要在系統設定允許該瀏覽器「未知來源安裝」)。

### 驗證連線

裝完 APP 之前,先用手機瀏覽器打 `http://<主機LAN_IP>:3000`,看到 backend 回應(例 `Hello World!`)代表網路層通了。再開 APP 登入。

### 常見錯誤

- **「無法連線至伺服器」**:檢查 (1) 防火牆;(2) `move/.env` 的 IP;(3) `usesCleartextTraffic` 是否在最新一次 build 之後才加(若是,要重新 build)。
- **`adb executable doesn't seem to work`**:這是 EAS 嘗試自動裝到 emulator 的錯,跟實機部署無關。手動下載 APK 安裝即可,不需 Android Studio。
- **改 `app.json` / `.env` / `eas.json` 後要重 build**:這些是 build-time 設定,本機 hot reload 改不到 APK 內容。

## EAS Build:iOS Simulator(免 Apple Developer 帳號)

不需要 $99/年 Apple Developer 帳號,但**最終執行需要一台 macOS 裝置**(Windows / Linux 沒有 iOS Simulator)。Build 本身可以從 Windows 觸發。

### 已配置好的設定

- `app.json` → `ios.bundleIdentifier: "com.chiahsun.move"`(iOS build 必填)
- `app.json` → `ios.infoPlist.NSAppTransportSecurity.NSAllowsArbitraryLoads: true`(允許 HTTP 連 LAN backend,等同 Android 的 `usesCleartextTraffic`)
- `app.json` → `ios.infoPlist.ITSAppUsesNonExemptEncryption: false`(宣告未使用受出口管制的加密,未來 TestFlight / App Store 上架可跳過 Export Compliance 詢問;simulator build 階段沒影響但先設好)
- `eas.json` → `preview.ios.simulator: true`(產出 simulator-only 的 `.app`,不需要簽憑證)

### 在 Windows / Mac 觸發 build(任一台都可)

```powershell
cd move
eas build -p ios --profile preview
```

雲端 build 約 10–20 分鐘,完成後在 expo.dev 會給你 `Application Archive URL`(`.tar.gz` 內含 `move.app`)。

### 在 Mac 上執行 Simulator

**前置**(每台 Mac 只需一次):

1. App Store 安裝 **Xcode**(免費,~10GB,首次開啟會要求安裝 Command Line Tools)
2. Xcode 打開 → Settings → Platforms → 確認 iOS Simulator runtime 已下載
3. 開啟一個模擬器:
   ```bash
   open -a Simulator
   ```
   或在 Xcode → Window → Devices and Simulators 啟動。

**安裝 build 出來的 .app**:

1. 在 Mac 上下載 EAS 給的 `.tar.gz`
2. 解壓得到 `move.app` 資料夾
3. 確認模擬器已開,然後:
   ```bash
   xcrun simctl install booted ~/Downloads/move.app
   xcrun simctl launch booted com.chiahsun.move
   ```

### iOS Simulator 連 backend 的網路注意事項

| 情境 | EAS env var `EXPO_PUBLIC_API_URL` 設法 |
| --- | --- |
| Mac 跟 backend 是**同一台機器** | `http://localhost:3000` |
| Mac 跟 backend **不同機器**,在同 LAN | `http://<backend主機LAN_IP>:3000` |

iOS Simulator 把 `localhost` 當成 Mac 自身,不像 Android emulator 要用 `10.0.2.2`。

> ⚠️ EAS env var 沒設好,build 出來的 APP 會 fallback 到 `move/constants/api.ts` 的預設 `http://localhost:3000`,iOS Simulator 上等於指 Mac 自己,登入會失敗。先做完上一節的 `eas env:create` 再 build。

### 常見錯誤

- **`Bundle identifier is missing`**:`app.json` 沒設 `ios.bundleIdentifier`(已修)。
- **`The "ios.simulator" option requires distribution: "internal"`**:`eas.json` 的 ios profile 缺 `distribution: "internal"`(已是預設)。
- **App 起來連不到 API 但瀏覽器能連**:多半是 ATS 沒設好,確認 `app.json` → `ios.infoPlist.NSAppTransportSecurity.NSAllowsArbitraryLoads: true` 在 build 之前就已存在。

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
