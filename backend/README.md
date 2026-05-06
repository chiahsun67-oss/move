# WMSM Backend

NestJS + TypeORM + PostgreSQL,提供 WMS 系統的 API。預設 listen 在 **http://localhost:3000**。

## 啟動 Server 流程

所有指令都要在 `backend/` 目錄底下執行。

### 1. 前置條件

- **Node.js** 已安裝
- **PostgreSQL** 已啟動,並有名為 `wmsm` 的資料庫
- `backend/.env` 內容指向正確的 DB(預設 `localhost:5432`,使用者 `postgres`,密碼 `123456`)

如果 `users` 表還沒建,先跑 migration:

```bash
psql -U postgres -d wmsm -f database/migrations/001_add_users.sql
```

### 2. 安裝依賴(第一次,或 `package.json` 有變動時)

```bash
npm install
```

### 3. 啟動 dev server

| 模式 | 指令 | 說明 |
| --- | --- | --- |
| 開發模式(自動 reload) | `npm run start:dev` | 改檔即重啟,日常開發用這個 |
| 一般啟動 | `npm run start` | 不會自動 reload |
| 生產模式 | `npm run start:prod` | 需先 `npm run build` |
| Debug 模式 | `npm run start:debug` | 開 9229 port 給 inspector |

啟動成功會看到:

```
[Nest] LOG [NestApplication] Nest application successfully started
```

代表已 listen 在 `http://localhost:3000`。

### 4. 停止 server

執行的終端機按 `Ctrl + C`。

## 已實作的 API

| Method | Path | 說明 |
| --- | --- | --- |
| `POST` | `/auth/login` | 登入,body `{ username, password }`,成功回 `{ success, user }`,失敗 401 |

### 測試帳號(密碼皆為 `wmsm2026`)

| 帳號 | 角色 |
| --- | --- |
| `admin` | 系統管理員 |
| `warehouse01` / `warehouse02` | 倉儲人員 |
| `qa01` | 品管人員 |
| `viewer01` | 唯讀使用者 |

快速測試:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"wmsm2026"}'
```

## LAN 存取(給實機 / 其他電腦連線)

預設 `app.listen(3000)` Nest 會綁在 `0.0.0.0`,網路層本身有開放 LAN。被擋住通常是 Windows 防火牆。

開放防火牆(系統管理員 PowerShell,只需做一次):

```powershell
New-NetFirewallRule -DisplayName "WMSM Backend 3000" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
```

驗證:從同網段的另一台裝置(手機 / 另一台電腦)瀏覽器開 `http://<主機LAN_IP>:3000`,看到回應(例 `Hello World!`)代表通了。

> 前端 EAS Android build 要連 LAN backend 的完整流程見 [`../move/README.md`](../move/README.md#eas-build部署到本地-android-手機)。

## 常見狀況

- **Port 3000 被佔用**:見下方「手動關閉 Port 3000」,或改 port — `PORT=3001 npm run start:dev`。
- **連不上 DB**:檢查 `.env` 設定、PostgreSQL 是否啟動、`wmsm` 資料庫是否存在。
- **手機 / 同網段裝置連不上**:見上方「LAN 存取」,八成是防火牆沒開。
- **改 schema**:不要靠 `synchronize`(目前是 `false`),用 SQL migration 寫在 `database/migrations/`。
- **修改 entity 後 query 失敗**:確認 entity 欄位名與 SQL 表欄位有對齊(用 `@Column({ name: 'snake_case' })` 對應)。

## 手動關閉 Port 3000

`Ctrl + C` 沒關乾淨、port 還被佔住時,選一個方式處理。

### 方式 1:PowerShell(推薦,一行搞定)

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

只想看是哪個 process,不關:

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen |
  Select-Object OwningProcess, @{N='Name';E={(Get-Process -Id $_.OwningProcess).ProcessName}}
```

### 方式 2:CMD(分兩步)

```cmd
netstat -ano | findstr :3000
```

找到最右邊的 PID 後:

```cmd
taskkill /PID <PID> /F
```

### 方式 3:工作管理員(GUI)

`Ctrl + Shift + Esc` → 「詳細資料」分頁 → 找 `node.exe` 按右鍵「結束工作」。
如果有多個 `node.exe`(例如同時跑前端 8081),先用方式 1 確認是哪個 PID 再關,避免誤殺前端。

> 同理,前端 port 8081 卡住時參考 `../move/README.md` 的對應段落,把上面指令的 `3000` 換成 `8081` 即可。

## 目錄結構

```
backend/
├── .env                       # DB 連線設定(不入版控)
├── database/migrations/       # SQL migration 檔
├── src/
│   ├── auth/                  # 登入、驗證
│   ├── users/                 # User entity、UsersService
│   ├── app.module.ts          # 根 module(含 ConfigModule、TypeOrmModule)
│   └── main.ts                # bootstrap、CORS
└── package.json
```
