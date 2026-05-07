# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

This repo is a two-package setup; the root has no `package.json`. Each package has its own `README.md` with full startup details.

- `move/` — Expo (React Native + Web) frontend. Default dev URL: `http://localhost:8081`.
- `backend/` — NestJS + TypeORM + PostgreSQL backend. Default dev URL: `http://localhost:3000`.
- `backend/database/migrations/` — raw SQL migrations applied via `psql`.

The frontend's login flow calls the backend's `POST /auth/login`, so for end-to-end work both servers must be running. The frontend reads `EXPO_PUBLIC_API_URL` (default `http://localhost:3000`, Android emulator `http://10.0.2.2:3000`, Android physical device on LAN `http://<host-LAN-IP>:3000`) — see `move/constants/api.ts`. For LAN/EAS-build use, set the value in `move/.env` (gitignored).

## Commands

### Frontend (`move/`)

- `npm install` — install dependencies
- `npm start` (or `npx expo start`) — start the Metro dev server with platform picker
- `npm run android` / `npm run ios` / `npm run web` — start dev server targeting a specific platform
- `npm run lint` — run `expo lint` (ESLint with `eslint-config-expo/flat`)
- `npm run reset-project` — **destructive**: moves or deletes `app/`, `components/`, `hooks/`, `constants/`, `scripts/` and replaces `app/` with a blank starter. Only run when explicitly asked.
- `eas build -p android --profile preview` — produces an installable APK (internal distribution) for local-device testing. Requires `eas-cli` installed globally and `eas login`. The `production` profile produces an AAB for store upload, not a sideloadable APK. See `move/eas.json` and `move/README.md` for the full flow.

No test script configured.

### Backend (`backend/`)

- `npm install` — install dependencies
- `npm run start:dev` — Nest dev server with watch mode (preferred for development)
- `npm run start` / `npm run start:prod` — non-watch / production
- `npm run build` — compile to `dist/`
- `npm run lint` — ESLint
- `npm run test` / `npm run test:e2e` — Jest unit / e2e

DB schema is managed by raw SQL migrations in `backend/database/migrations/` (apply with `psql -U postgres -d wmsm -f <file>`). TypeORM `synchronize` is **off** — do not turn it on.

## Architecture

### Frontend

This is an **Expo SDK 54** app using **expo-router** (file-based routing) with the React Native New Architecture enabled (`newArchEnabled: true` in `app.json`). React Compiler and typed routes are also enabled as experiments.

- **Entry point**: `expo-router/entry` (set as `main` in `package.json`). There is no manual `App.tsx` — routes in `app/` are the entry surface.
- **Routing structure**:
  - `app/_layout.tsx` — root `Stack` navigator wrapping `(tabs)` and a `modal` screen, with `ThemeProvider` from `@react-navigation/native` driven by `useColorScheme()`.
  - `app/(tabs)/_layout.tsx` — bottom-tab navigator (`Home` → `index.tsx`, `Explore` → `explore.tsx`) using `HapticTab` for tab buttons.
  - The `(tabs)` group is the default anchor (`unstable_settings.anchor`).
- **Path aliases**: `@/*` maps to `./` (project root of `move/`) — see `tsconfig.json`. Use `@/components/...`, `@/hooks/...`, `@/constants/theme`, etc.
- **Theming**: Colors live in `constants/theme.ts` (`Colors.light` / `Colors.dark`). Components consume them via `useThemeColor()` (`hooks/use-theme-color.ts`) and the `ThemedText` / `ThemedView` wrappers. Do not hardcode colors in screens — go through these helpers.
- **Color scheme hook**: `hooks/use-color-scheme.ts` re-exports RN's hook for native; `hooks/use-color-scheme.web.ts` is the web-specific variant that defers to `'light'` until hydration to support static rendering. Metro picks the right file by extension automatically.
- **Icons**: `components/ui/icon-symbol.tsx` uses Material Icons on Android/web; `icon-symbol.ios.tsx` uses native SF Symbols via `expo-symbols`. New icons require adding an SF-Symbol-name → Material-Icons-name entry to the `MAPPING` object in `icon-symbol.tsx`.
- **Web output**: configured as `static` (`app.json` → `web.output`), so anything that runs only on the client must guard for hydration (see the web color-scheme hook for the pattern).
- **Auth state**: `hooks/use-auth.tsx` (`AuthProvider` wraps the root layout) calls `POST /auth/login` and holds `user` in memory only — no persistence yet, refresh logs out.
- **EAS build**: `move/eas.json` defines `development` / `preview` / `production` profiles. The `expo-build-properties` plugin in `app.json` sets `android.usesCleartextTraffic: true` so the APK can talk to the HTTP backend over LAN — Android 9+ blocks cleartext otherwise. The Android package id is `com.chiahsun.move`. EAS project id lives in `app.json` → `extra.eas.projectId`.
- **EAS env vars (gotcha)**: EAS cloud builds do **not** read `move/.env` (it's gitignored, and EAS uses git-archive of HEAD). `EXPO_PUBLIC_API_URL` must be set as a remote EAS env var per environment via `eas env:create --environment preview --name EXPO_PUBLIC_API_URL --value "..." --visibility plaintext`. Local `.env` only affects `npm run web` / Metro. List env vars: `eas env:list --environment preview`. If a build's APP can't reach the backend but `npm run web` can, this is almost always the cause.
- **iOS build**: `ios.bundleIdentifier` is `com.chiahsun.move`. ATS exemption (`NSAppTransportSecurity.NSAllowsArbitraryLoads: true`) is required to hit the HTTP backend. `ITSAppUsesNonExemptEncryption: false` is pre-set for future TestFlight upload to skip the Export Compliance prompt. `eas.json` → `preview.ios.simulator: true` produces a simulator-only `.app` that needs no Apple Developer account; running it requires a Mac with Xcode (`xcrun simctl install booted move.app`). For physical-device or TestFlight distribution, an Apple Developer Program membership is required.

### Backend

NestJS app with the typical module/controller/service layout.

- **`src/app.module.ts`** — wires `ConfigModule` (loads `backend/.env`), `TypeOrmModule.forRootAsync` (PostgreSQL via `pg`), and feature modules. `synchronize: false` is intentional — schema lives in SQL migrations.
- **`src/users/`** — `User` entity maps to the `users` table; `UsersService` exposes `findByUsername` / `touchLastLogin`. Column names use `@Column({ name: 'snake_case' })` to bridge SQL ↔ TypeScript camelCase.
- **`src/auth/`** — `AuthController` exposes `POST /auth/login`; `AuthService` does `bcrypt.compare` against the stored hash. Seeded users are bcrypt-hashed in DB even though `001_add_users.sql` shows plaintext (a separate hashing step is applied).
- **CORS**: enabled in `src/main.ts` with `origin: true, credentials: true` so Expo Web on `:8081` can call `:3000`.

## TypeScript

Both packages have `strict: true`. Frontend extends `expo/tsconfig.base`; backend uses the NestJS default with `strict` enabled. Stick with strict typing.
