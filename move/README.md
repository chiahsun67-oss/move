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

要指向遠端後端(例如測試機),啟動前先設環境變數:

```bash
# bash / git bash
EXPO_PUBLIC_API_URL=http://192.168.x.x:3000 npm run web
```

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
