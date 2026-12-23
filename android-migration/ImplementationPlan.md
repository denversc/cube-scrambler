# Implementation Plan — Native Kotlin Android App for Cube Scrambler

> Full decision log: [OverallDecisions.md](OverallDecisions.md) | Progress ledger: [Progress.md](Progress.md)

## Architecture & Configuration Summary

| Area                                | Decision                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Repository Layout**               | Web app stays at repo root (`src/`, `test/`, `package.json`); native Gradle project committed in `android/`.                                                                                                                                                                                                                                                               |
| **Android Modules**                 | Multi-module: `:cube` (pure Kotlin/JVM domain engine) + `:app` (Android Compose UI, DataStore, Timer, Algorithms, Navigation).                                                                                                                                                                                                                                             |
| **UI & Theming**                    | Jetpack Compose + Material 3 + Material You dynamic colors (`dynamicDarkColorScheme` / `dynamicLightColorScheme` with Light / Dark / Auto setting); exact 6 standard Rubik's cube sticker colors preserved.                                                                                                                                                                |
| **Navigation**                      | Material 3 bottom `NavigationBar` (**Scrambler**, **Algorithms**, **Timer** — hidden on Settings, during timer runs & fullscreen), standard `TopAppBar` with Settings action, and a full-screen unified Material 3 `SettingsScreen` (`NavHost` route with `TopAppBar` + Back navigation; Appearance, Scrambler, Algorithms, Timer, About with version & GitHub repo link). |
| **App Identity & SDK**              | `applicationId = "com.cubescrambler.app"`, `namespace = "com.cubescrambler.app"`, `minSdk = 37`, `compileSdk = 37`, `targetSdk = 37`.                                                                                                                                                                                                                                      |
| **Versioning**                      | Independent literals in `android/app/build.gradle.kts`, starting at `versionName = "2.0.0-dev"` and `versionCode = 2_000_000`.                                                                                                                                                                                                                                             |
| **Release Tagging (`release.yml`)** | Git tag `android-v<versionName>` (e.g. `android-v2.0.0`); APK filenames `cube-scrambler-v<versionName>-{release,debug}.apk` (omitting redundant `"android"`). Forbids `-dev` versions.                                                                                                                                                                                     |
| **Persistence & DI**                | Jetpack Preferences DataStore (`androidx.datastore:datastore-preferences`); manual DI (`AppContainer` on `Application` + `viewModelFactory`).                                                                                                                                                                                                                              |
| **Feature Scope**                   | Full parity on all 3 screens (Scrambler, 2-Look OLL/PLL Algorithms, StackMat Timer); drop desktop/Capacitor-only settings (`Button/Footer Swap`, `Keyboard Shortcuts` UI) and CLI-only engine features (`solve_white_cross`, `optimize`); bounded scale controls (`50%–200%`); add **Keep Screen On** on Timer and optional **Haptic Feedback** on timer arm/start/stop.   |
| **Cross-Platform Parity**           | Shared `test-vectors/cube_parity.toml` asserted by both TypeScript (`bun test` via `Bun.TOML.parse`) and Kotlin (`:cube:test` via `com.akuleshov7:ktoml-core` + `kotlinx.serialization`, test-only).                                                                                                                                                                       |
| **Git & Parallelism**               | Work on `android_native`; parallel subagents use isolated git worktrees under `/Volumes/dev/me/cube-scrambler/worktrees/`, rebased and fast-forward-merged back into `android_native`; frequent small commits.                                                                                                                                                             |
| **Context Hygiene**                 | Delegate heavily (`Delegate`), keep `Progress.md` ledger (`Ledger`), `/compact` between validated milestones (`Compact`), fresh scoped subagents & immediate worktree cleanup (`Fresh`), verbose logs to `scratch/` (`Scratch`).                                                                                                                                           |
| **Subagent Models**                 | Default: `Model: "Gemini Neon Next (Medium)"` (scaffolding, implementation, boilerplate, tests, builds, routine research). Deep reasoning: `Model: "Gemini Pro Next"` (code review, code analysis, multi-file tracing). Escalate to `"Gemini Pro Next"` only if stuck; pause and ask user on quota/unavailability errors rather than silently switching.                   |
| **Validation**                      | Pause after **every** milestone (1–6) with test/lint output, fresh debug APK, and `Small_Phone_API_37` emulator verification + screenshots at UI milestones.                                                                                                                                                                                                               |

---

## Gradle Module & Package Structure

```text
cube-scrambler/
├── src/, test/, scripts/, package.json     # Existing TypeScript web app (Capacitor removed)
├── test-vectors/
│   └── cube_parity.toml                    # Shared TS <-> Kotlin cube engine parity vectors
└── android/
    ├── gradlew, gradlew.bat, gradle/       # Gradle wrapper + libs.versions.toml version catalog
    ├── settings.gradle.kts                 # include(":cube", ":app")
    ├── build.gradle.kts
    ├── gradle.properties
    ├── cube/                               # Pure Kotlin/JVM module (zero Android deps)
    │   ├── build.gradle.kts
    │   └── src/
    │       ├── main/kotlin/com/cubescrambler/cube/
    │       │   ├── Cube.kt                 # Color, Face, Move, MoveFamily, MoveAxis, CubeState (54 stickers)
    │       │   ├── Transform.kt            # All 36 move permutations
    │       │   └── Scrambler.kt            # 25-move random-move generator with axis-aware pruning
    │       └── test/kotlin/com/cubescrambler/cube/
    │           ├── ParityVectorsTest.kt    # Ktoml test reading ../../test-vectors/cube_parity.toml
    │           └── ScramblerTest.kt        # Move inverses, cycles, axis-pruning invariants
    └── app/                                # Android Compose + Material 3 module
        ├── build.gradle.kts                # versionName = "2.0.0-dev", versionCode = 2_000_000, SDK 37
        ├── proguard-rules.pro
        └── src/
            ├── main/
            │   ├── AndroidManifest.xml     # Zero network/dangerous permissions
            │   ├── res/                    # Migrated launcher mipmaps + adaptive icon XML + strings
            │   └── kotlin/com/cubescrambler/app/
            │       ├── CubeScramblerApplication.kt  # AppContainer (DataStore, Repositories)
            │       ├── MainActivity.kt              # Edge-to-edge Compose host
            │       ├── data/
            │       │   ├── AppSettings.kt           # Immutable settings model & defaults
            │       │   └── SettingsRepository.kt    # Preferences DataStore read/write/reset
            │       ├── ui/
            │       │   ├── theme/                   # Material You dynamic theme + CubeStickerColors
            │       │   ├── navigation/              # Top-level Scaffold + Bottom NavigationBar
            │       │   ├── components/              # Shared Settings modal sheet, scale sliders/steppers, About/version row
            │       │   ├── scrambler/               # ScramblerViewModel, ScramblerScreen, CubeNetCanvas, ScrambleGrid
            │       │   ├── algorithms/              # AlgorithmsData (10 OLL + 6 PLL), AlgorithmsViewModel, AlgorithmsScreen, AlgorithmDiagramCanvas
            │       │   └── timer/                   # TimerStateMachine, TimerFormatter, TimerViewModel, TimerScreen, TimerPads, TimerLeds
            ├── test/kotlin/com/cubescrambler/app/   # JVM unit tests (ViewModels, DataStore, TimerStateMachine, TimerFormatter)
            └── androidTest/kotlin/com/cubescrambler/app/  # Instrumented Compose UI tests on Small_Phone_API_37
```

---

## Incremental Milestones

### Milestone 1: Capacitor Removal, Native Gradle Scaffold & CI Cutover

**Goal**: Cleanly remove Apache Capacitor from the repo, commit a working multi-module native Kotlin/Compose shell app in `android/`, and update GitHub Actions workflows so CI validates native Kotlin from day one.

**Parallelizable Work**:

- **Subagent A (Capacitor Removal & Web Cleanup — worktree)**:
  - Remove `@capacitor/*` dependencies & `build:capacitor` / `android:*` scripts from `package.json` and update `bun.lock`.
  - Delete `capacitor.config.json`, `scripts/bundle_capacitor.ts`, `scripts/set_android_version.gradle`, and `scripts/version.ts` (verify nothing else uses `scripts/version.ts` — keep only if web uses it; research showed only `android.yml`/`release.yml` use it!).
  - Remove `ce2ycyt3gs_isCapacitor` compile-time define and branches from `scripts/bundle.ts`, `src/browser/index.ts`, `src/browser/timer.ts`, and any Capacitor-specific references.
  - Update `.github/workflows/ci.yml` (remove `build-capacitor` job) and `.gitignore` (remove `/android/`, add Android build ignores: `android/local.properties`, `android/.gradle/`, `android/**/build/`, `android/.idea/`, and `/worktrees/`).
  - Run `bun check`, `bun test`, `bun lint --no-script`, `bun fmt --no-script`, `bun run build:browser`.
- **Subagent B (Native Gradle Scaffold & Material 3 Shell — worktree)**:
  - Create `android/` directly (bootstrapping the official Gradle `9.8.2` wrapper from the repo's existing verified Capacitor template tarball before Capacitor is removed), with `gradle/libs.versions.toml`, `:cube` pure Kotlin module (placeholder/smoke test), and `:app` Compose + Material 3 module (`com.cubescrambler.app`, `minSdk = compileSdk = targetSdk = 37`, `versionName = "2.0.0-dev"`, `versionCode = 2_000_000`, zero unnecessary manifest permissions).
  - Migrate launcher icons from `assets/android/res/` into `android/app/src/main/res/` (with `mipmap-anydpi-v26/ic_launcher{,_round}.xml`) and remove the obsolete `assets/android/` copy once moved.
  - Build a launchable Material 3 shell with Material You dynamic theme (Light / Dark / Auto), edge-to-edge layout, bottom `NavigationBar` (`Scrambler`, `Algorithms`, `Timer` placeholders), and top app bar with Settings icon.
  - Add a custom Gradle task (e.g. `printReleaseMetadata`) to emit `versionName` and `versionCode` cleanly for CI.
- **Subagent C (CI/CD Workflows — after A & B merge)**:
  - Update `.github/workflows/android.yml` (trigger on `android/**` and `test-vectors/**`; drop Bun/Capacitor steps; run `:cube:test`, `:app:testDebugUnitTest`, `:app:lintDebug`, `assembleDebug`, `assembleRelease` signed with debug key via `scripts/sign_release_with_debug.gradle`).
  - Update `.github/workflows/release.yml` (drop Bun/Capacitor; read `versionName` & `versionCode` from Gradle; reject `-dev` versions; set tag `android-v<versionName>` and APK filenames `cube-scrambler-v<versionName>-{release,debug}.apk`; preserve `zipalign -c -P 16 4`, `apksigner`, SHA-256, provenance attestation, and draft GitHub release creation).
  - Verify all pinned action SHAs remain intact for `ratchet.yml`, `actionlint.yml`, and `zizmor.yml`.

**Milestone 1 Verification Gate**:

- Web checks pass (`bun check`, `bun test`, `bun lint`, `bun fmt`, `bun run build:browser`).
- `./android/gradlew -p android check assembleDebug assembleRelease` succeeds locally.
- Install debug APK on `Small_Phone_API_37`, verify app launches cleanly with Material You shell and bottom nav tabs, and capture screenshot for your review.
- **Pause for user sign-off.**

---

### Milestone 2: Cube Engine (`:cube`), TOML Parity Vectors & DataStore Persistence

**Goal**: Complete the pure Kotlin cube engine with proven TypeScript parity, plus the DataStore-backed settings repository and manual DI container.

**Parallelizable Work**:

- **Subagent A (`:cube` Engine & Shared TOML Parity Vectors — worktree)**:
  - Implement `Cube.kt` (`Color`, `Face`, `Move`, `MoveFamily`, `MoveAxis`, `CubeState`), `Transform.kt` (all 36 moves), and `Scrambler.kt` (25-move random-move generator with exact axis-aware redundancy pruning matching `src/scramble.ts`).
  - Generate and check in `test-vectors/cube_parity.toml` containing:
    - Solved cube baseline
    - Every single one of the 36 moves applied to solved cube
    - Diverse multi-move sequences and seeded 25-move scrambles (covering faces, slices, rotations, and inverses)
  - Add TypeScript test `test/parity_vectors.test.ts` (using `Bun.TOML.parse`) verifying TS produces the exact states in `test-vectors/cube_parity.toml`.
  - Add Kotlin tests in `android/cube/src/test/`: `ParityVectorsTest.kt` (using `com.akuleshov7:ktoml-core` + `kotlinx.serialization`) verifying Kotlin matches every single vector, plus `ScramblerTest.kt` (4-fold/2-fold move orders, `X + X' == identity`, axis-pruning invariants across 1,000+ generated scrambles, move-count bounds).
- **Subagent B (Settings Persistence & DI Container — worktree)**:
  - Implement `AppSettings` data class (theme mode, `lastScramble`, scrambler move/cube scales `50..200`, algorithm cube/text scales `50..200`, 4 collapsible algorithm section flags, timer start mode, hold duration `0.0..10.0`, layout `auto/minimal/pads`, rotation `0/90/180/270`, decimals `0..3`, hide-while-running, keep-screen-on, haptics-enabled).
  - Implement `SettingsRepository` backed by Jetpack Preferences DataStore with atomic updates, corruption/invalid-value fallbacks, and `resetToDefaults()` (preserving `lastScramble`, matching web behavior).
  - Wire `AppContainer` on `CubeScramblerApplication` and bind live `ThemeMode` (`Light` / `Dark` / `Auto`) to `MainActivity` Material You theme.
  - Add unit tests for `SettingsRepository` (round-trip persistence, defaults, clamping/validation, `resetToDefaults()` preserving `lastScramble`).

**Milestone 2 Verification Gate**:

- `bun test` (including new `parity_vectors.test.ts`) passes.
- `./android/gradlew -p android :cube:test :app:testDebugUnitTest assembleDebug` passes with 100% parity across all TOML vectors.
- **Pause for user sign-off.**

---

### Milestone 3: Scrambler Screen (Full Feature Parity)

**Goal**: Deliver a complete, polished native Scrambler screen with persisted scrambles, 2D cube net, clipboard copy, and Material 3 Settings bottom sheet.

**Deliverables**:

- `ScramblerViewModel`: restores `lastScramble` from DataStore on launch (generating a fresh 25-move scramble if none exists), exposes `StateFlow<ScramblerUiState>` with computed `CubeState`, handles `generateNewScramble()`.
- `ScramblerScreen`:
  - `TopAppBar` ("Cube Scrambler") with Settings gear button.
  - Scramble card with `"SCRAMBLE"` header, Copy button with clipboard copy (`ClipboardManager`) and timed `"Copied!"` confirmation feedback, monospace 5-move rows with subtle alternating odd-row striping, scaling cleanly with `scramblerTextScale` (`50%–200%`).
  - 2D unfolded 4×3 cube net (`Up` / `Left-Front-Right-Back` / `Down`) rendered sharply in Compose with dark frame, rounded square stickers, exact 6 Rubik's cube sticker colors (`#F8FAFC`, `#FACC15`, `#16A34A`, `#2563EB`, `#DC2626`, `#F97316`), responsive layout scaling with `scramblerCubeScale` (`50%–200%`).
  - Prominent, thumb-reachable **"Generate New Scramble"** button pinned cleanly above the bottom navigation bar.
- Full-screen unified **Settings Screen** (`SettingsScreen.kt` — adding Scrambler & About controls):
  - Theme (`Light` / `Dark` / `Auto` segmented button — already wired in M2)
  - **Scrambler** section: Moves scale (`50%–200%`) and Cube scale (`50%–200%`)
  - Reset to Defaults button (preserving `lastScramble`)
  - **About** section: `v2.0.0-dev` (from `BuildConfig.VERSION_NAME`) + clickable GitHub link (`Intent.ACTION_VIEW` to `https://github.com/denversc/cube-scrambler`).
- Tests: `ScramblerViewModelTest` (JVM) + instrumented Compose UI tests on `Small_Phone_API_37` (generate updates scramble & net, copy feedback, settings bottom sheet updates theme/scales).

**Milestone 3 Verification Gate**:

- All unit tests, lint, and instrumented Compose UI tests pass.
- Launch on `Small_Phone_API_37`, verify Light & Dark modes and Settings sheet, capture screenshots for your review.
- **Pause for user sign-off.**

---

### Milestone 4: 2-Look OLL & PLL Algorithms Screen

**Goal**: Deliver the full 2-Look OLL & PLL reference screen with theme-reactive vector `Canvas` diagrams and trigger-chunk wrapping.

**Deliverables**:

- `AlgorithmsCatalog.kt`: exact data model for all 16 cases matching `src/browser/algorithms.html` and `assets/algorithms/*.svg`:
  - **2-Look OLL (10 cases)**: Step 1 Edges (Dot, Line, L-Shape), Step 2 Corners (Sune, Antisune, H, Pi, L, T, U) — each with 9 top sticker flags + 12 side-bar indicator flags and trigger chunks.
  - **2-Look PLL (6 cases)**: Step 1 Corners (T-Perm, Y-Perm), Step 2 Edges (Ua, Ub, H, Z) — each with all-yellow top face + single/double-headed arrow coordinates and trigger chunks.
- `AlgorithmDiagramCanvas.kt`: crisp theme-reactive Compose `Canvas` matching the 80×80 top-down SVG geometry, dark frame, yellow (`#FACC15`) vs muted off-stickers, yellow side bars, and crisp shadowed white arrows for PLL.
- `AlgorithmsScreen`:
  - Material 3 segmented tab switcher (`2-Look OLL` / `2-Look PLL`).
  - Collapsible section headers (Step 1 / Step 2) with animated chevron and persisted collapse state in DataStore.
  - Alternating row striping, scaled diagrams (`algorithmCubeScale`, `50%–200%`), monospace trigger-chunk wrapping (`FlowRow` so line breaks only occur between trigger chunks, never mid-trigger, scaled by `algorithmTextScale`, `50%–200%`).
  - Unified **Settings Screen** (`SettingsScreen.kt`): add **Algorithms** section (Cubes scale `50%–200%`, Text scale `50%–200%`).
- Tests: unit tests verifying all 16 cases & collapse persistence + instrumented Compose UI tests switching OLL/PLL tabs and toggling collapsible sections.

**Milestone 4 Verification Gate**:

- All unit, lint, and instrumented UI tests pass.
- Launch on `Small_Phone_API_37`, verify OLL & PLL tabs (including diagrams, wrapping, collapse state, light/dark), capture screenshots for your review.
- **Pause for user sign-off.**

---

### Milestone 5: StackMat-Inspired Solve Timer Screen

**Goal**: Deliver a super responsive, accurate StackMat-inspired solve timer with true multi-touch hand pads, rotation, fullscreen immersion, keep-screen-on, and haptic feedback.

**Deliverables**:

- Pure, testable `TimerStateMachine.kt` & `TimerFormatter.kt`:
  - States: `Idle`, `Holding`, `Armed`, `Running`, `Stopped`.
  - Monotonic clock (`SystemClock.elapsedRealtimeNanos()` / injectable clock interface for deterministic tests) with `withFrameNanos` UI frame updates.
  - Exact truncated `formatTime(elapsedMillis, decimals)`: `0/1/2/3` decimals (`s.ddd` under 60s, `m:ss.ddd` at 60s+), plus hidden placeholders (`-`, `-.--`, `-.---`).
  - `Hold` mode (hold duration `0.0s–10.0s`, step `0.1s`, default `0.8s`; `0.0s` arms immediately and starts on release) and `Instant` mode (starts immediately on touch).
  - Lifecycle safety: `ON_PAUSE` / focus loss cancels `Holding`/`Armed` back to `Idle` without interrupting an active `Running` solve.
- `TimerScreen`:
  - 3 status LEDs (Red = holding, Yellow = armed, Green = running).
  - **Pads layout** (default in `Auto` on phones): true multi-touch pointer tracking (`pointerInput` tracking independent `PointerId`s per pad so both hands must press left + right pads simultaneously to hold/arm/stop; single-pad start allowed in `Instant` mode). Adapts side-by-side in wide/rotated layouts vs stacked below digits in narrow portrait.
  - **Minimal layout**: full-deck touch surface.
  - **Rotation**: `0°`, `90°`, `180°`, `270°` — rotates the entire timer deck cleanly within its available bounds (measured/swapped width & height for `90°`/`270°` so layout never clips!).
  - **Tap digits to copy** when not running, showing `"Copied \"12.345\""` confirmation pill.
  - **Immersive Fullscreen toggle**: hides status/navigation system bars (`WindowInsetsControllerCompat`) and hides top bar + bottom nav bar (leaving only an unobtrusive exit-fullscreen icon when idle/stopped); top bar & bottom nav also fade out automatically while `Holding`/`Armed`/`Running`.
  - **Mobile Polish**:
    - `Keep Screen On` (`FLAG_KEEP_SCREEN_ON` / `DisposableEffect` when on Timer screen, toggleable in Timer Settings, default `On`).
    - `Haptic Feedback` (`HapticFeedbackConstants` on timer armed, started, and stopped, toggleable in Timer Settings, default `On`).
  - Unified **Settings Screen** (`SettingsScreen.kt`): add **Timer** section (Start Mode, Hold Time `0.0–10.0s`, Layout `Auto/Minimal/Pads`, Rotation `0°/90°/180°/270°`, Precision `0/1/2/3`, While Running `Show/Hide`, Keep Screen On, Haptics).
- Tests: thorough JVM unit tests for `TimerStateMachine` (every transition, hold timer edge cases, 0s hold, Instant mode, multi-pad press/release sequencing, pause/blur safety) & `TimerFormatter`, plus instrumented Compose UI tests.

**Milestone 5 Verification Gate**:

- All unit, lint, and instrumented UI tests pass.
- Launch on `Small_Phone_API_37`, verify Pads & Minimal layouts, 90°/180° rotation, running/stopped states, fullscreen mode, and Settings sheet; capture screenshots for your review.
- **Pause for user sign-off.**

---

### Milestone 6: Final Polish, Release Hardening & Documentation

**Goal**: Harden release builds, eliminate warnings, verify every CI check locally, and document both web and native Android development cleanly.

**Deliverables**:

- Release build hardening: verify R8/ProGuard minification (`isMinifyEnabled = true`, `isShrinkResources = true`), test `assembleRelease` + local `zipalign -c -P 16 4` check on the release APK, verify release APK installs and runs cleanly when debug-signed.
- Full quality sweep:
  - `./android/gradlew -p android check assembleDebug assembleRelease` (zero test failures, clean Android Lint).
  - Full instrumented Compose UI test suite on `Small_Phone_API_37` covering navigation across all 3 screens, persistence across process/activity recreation, and dark/light theme switching.
  - Web checks: `bun check`, `bun test`, `bun lint --no-script`, `bun fmt --no-script`, `bun run build:browser`, and `vitest` browser tests (if Chrome available).
  - Workflow validation (`actionlint` if installed; verify zero leftover Capacitor references anywhere in the repo).
- Update `README.md` with clear instructions for building, testing, and running both the TypeScript web app and the native Kotlin Android app.
- Clean up any temporary worktrees under `/Volumes/dev/me/cube-scrambler/worktrees/`.

**Milestone 6 Verification Gate**:

- Complete final report with git log summary on `android_native`, test/lint/zipalign verification results, final APK paths, and emulator screenshots across all 3 screens.
- **Final user sign-off.**
