# Progress Ledger — Native Kotlin Android Migration

## Standing Rules (Survive `/compact`)

1. **Authoritative Migration Docs (in git under `android-migration/`, delete before merging PR #32 to `main`)**:
   - Decisions: [OverallDecisions.md](OverallDecisions.md), [Milestone2Decisions.md](Milestone2Decisions.md), [Milestone3Decisions.md](Milestone3Decisions.md), [Milestone4Decisions.md](Milestone4Decisions.md), [Milestone5Decisions.md](Milestone5Decisions.md) (and `Milestone<N>Decisions.md` for future milestones)
   - Deferred Web Changes Artifact: [WebChanges.md](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/WebChanges.md) (one section + 1-word summary per change; starts with `BothSafe`)
   - Plan: [ImplementationPlan.md](ImplementationPlan.md)
   - Ledger: [Progress.md](Progress.md)
   - **Ownership**: ONLY the coordinator edits `android-migration/` directly on `android_native`; parallel worktree subagents treat `android-migration/` as read-only (prevents merge conflicts).
   - **Binary/Scratch Storage**: Keep emulator screenshots (`m<N>_*.png`) and verbose `scratch/` logs in `/Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/` (outside git).
2. **Subagent Model Selection Policy**:
   - **Default**: Pass `Model: "Gemini Neon Next (Medium)"` explicitly for general subagent tasks (scaffolding, implementation, boilerplate, tests, builds, routine research).
   - **Deep Reasoning**: Pass `Model: "Gemini Pro Next"` explicitly upfront for code review, code analysis, and tracing behavior across multiple files (do not use `"inherit"`).
   - **Tie-Breaker & Escalation**: Start with `"Gemini Neon Next (Medium)"`; only escalate other implementation/debugging tasks to `"Gemini Pro Next"` if `"Gemini Neon Next (Medium)"` gets stuck.
   - **Error / Fallback Handling**: If `"Gemini Neon Next (Medium)"` fails due to quota exhaustion or model unavailability, **pause and ask the user** before switching models—never switch silently.
3. **Context Hygiene (All 5 Active)**:
   - **Delegate**: Coordinator delegates exploration, edits, builds, tests, and debugging to subagents; subagents return compact structured summaries only.
   - **Ledger**: Update this file after every milestone (HEAD SHA, commit summary, verified commands, discovered quirks, next entry state).
   - **Compact**: Remind user to run `/compact` after validating each milestone.
   - **Fresh + Warm Worktrees**: Spawn fresh narrowly scoped subagents per milestone/workstream grounded in disk + `android-migration/` docs. **Reuse worktrees within a milestone** to preserve warm Gradle daemons and build caches; prune a milestone's worktrees only when transitioning to the next milestone (never touch user's pre-existing `worktrees/tmp`).
   - **Scratch**: Route verbose Gradle/lint/test logs and one-off scripts to `<artifactDir>/scratch/`; store emulator screenshots cleanly in `<artifactDir>/` with milestone prefixes.
4. **Build & Testing Discipline**:
   - **Fast routine Android verification**: Run `./android/gradlew -p android check compileDebugSources compileDebugUnitTestSources compileDebugAndroidTestSources` — omit `assembleDebug` unless installing an APK to the emulator, and omit `assembleRelease` unless release builds are specifically targeted (e.g., Milestone 6 release hardening).
   - **Assertions**: Use **Kotest assertions** (`io.kotest:kotest-assertions-core`) instead of JUnit `org.junit.Assert.*` in all Android unit and instrumentation tests (keeping JUnit 4 / `AndroidJUnit4` as the runner and Compose semantics assertions for Compose nodes).
   - **Cross-platform parity codegen**: `test-vectors/cube_parity.toml` is the single source of truth; `bun run codegen:parity` generates both `test/parity_vectors.generated.test.ts` and `android/cube/src/test/kotlin/com/cubescrambler/cube/ParityVectorsGeneratedTest.kt`, and `bun run codegen:parity:check` enforces byte-for-byte freshness in CI (matching both Prettier and Spotless `ktfmt`).
5. **Git & Questioning Discipline**:
   - Target branch: `android_native` (rebased + fast-forward-merged from worktrees in `/Volumes/dev/me/cube-scrambler/worktrees/`). Never touch user's pre-existing `worktrees/tmp`.
   - Commit frequently.
   - Subagents must **never** guess on design forks or ambiguities—pause and escalate to coordinator so coordinator asks the user (one question per turn, single-word mnemonics + `show_choices`).
   - **Decision Recording**: Record each milestone's decisions in `android-migration/Milestone<N>Decisions.md`. Run `bun fmt --no-script --write android-migration/` after editing Markdown under `android-migration/` so CI formatting stays green.
6. **Local Environment Constants**:
   - Workspace: `/Volumes/dev/me/cube-scrambler`
   - Artifact Dir: `/Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e`
   - Bun binary: `/Users/dconeybe/.local/share/mise/installs/node/24/bin/bun` (per `.agents/rules/local-bun.md`)
   - `ANDROID_HOME`: `/Users/dconeybe/Library/Android/sdk` (platforms `34`, `36`, `37.0`, `37.1`; build-tools `35.0.0`, `36.0.0`, `37.0.0`)
   - `JAVA_HOME`: `/Users/dconeybe/.local/share/mise/installs/java/temurin-21.0.13+9.0.LTS` (Gradle 9.9.4 honors `gradle-daemon-jvm.properties` `toolchainVersion=25`)
   - AVD: `Small_Phone_API_37`

---

## Current Status

- **Branch**: `android_native` (Draft PR: https://github.com/denversc/cube-scrambler/pull/32)
- **Starting HEAD**: `b95a4ab` (`.gitignore: add /.agents/rules/local-* (#31)`)
- **Current HEAD**: `f6021df` (plus following Progress ledger commit; pushed & polling PR #32 CI)
- **Active M5 Worktrees (prune when starting Milestone 6)**: `worktrees/m5-timer`, `worktrees/m5-settings` (never touch `worktrees/tmp`, `worktrees/dev_server`, or `gh-pages`)
- **Last Completed Milestone**: Milestone 5 (awaiting user sign-off before Milestone 6)
- **Next Milestone**: Milestone 6 — Final Polish, Release Hardening & Docs (decisions go in `android-migration/Milestone6Decisions.md`)

## Milestone Checklist

- [x] **Milestone 1**: Capacitor Removal, Native Gradle Scaffold & CI Cutover (`b95a4ab..cd38e97`)
- [x] **Milestone 2**: Cube Engine (`:cube`), Dual TS/Kotlin Parity Codegen, Kotest Assertions & DataStore Persistence (`cd38e97..97e104e`)
- [x] **Milestone 3**: Scrambler Screen & Expanded Unified Settings (`97e104e..6a6cf8d`)
- [x] **Milestone 4**: 2-Look OLL & PLL Algorithms Screen (`6a6cf8d..463ea29`)
- [x] **Milestone 5**: StackMat-Inspired Solve Timer Screen (`463ea29..f6021df`)
- [ ] **Milestone 6**: Final Polish, Release Hardening & Docs

## Milestone 5 Summary (`463ea29..f6021df`)

- **Decisions**: [Milestone5Decisions.md](Milestone5Decisions.md) (Q1–Q9: `TwoModes` `Pads`/`Minimal` removing redundant `Auto`, `FullStage` edge-to-edge touch canvas & generous pads, `TopBarToggle` fullscreen immersion with in-place chrome fade during active solves, `SettingsOnly` `0°/90°/180°/270°` non-clipping deck rotation, `IconButton` Copy below digits when `Stopped`, `BothSafe` aborted-hold time preservation + `300ms` post-stop cooldown also logged in `WebChanges.md`, `LedsOnly` neutral digits + 3 semantic LEDs & pad highlights, `Stepper` Hold Time control with preset chips disabled in `Instant` mode, `KeyStates` native haptics on Armed/Start/Stop + Keep Screen On while on Timer tab).
- **Key Deliverables**:
  - **Timer Engine & Formatter** (`TimerFormatter.kt`, `TimerStateMachine.kt`, `TimerViewModel.kt`): Pure Kotlin zero-Android-dep state machine (`IDLE`, `HOLDING`, `ARMED`, `RUNNING`, `STOPPED`) with injectable `MonotonicClock`, exact floor/truncated `formatTime(elapsedMillis, decimals)` + hidden running placeholders (`-`, `-.-`, `-.--`, `-.---`), `Hold` (`0ms` & `>0ms` tokenized delay) & `Instant` modes, true multi-touch pointer sets, `BothSafe` (preserves prior `STOPPED` time across `HOLDING` and restores on early release/cancel/`onPause()`, resets only on `ARMED`/`RUNNING`; `300ms` post-stop cooldown + `ignoreUntilAllPointersUp` guarded before `RUNNING` and latched in `startTimer`), and leaf-scoped `displayText: StateFlow<String>` avoiding 60/120fps outer recompositions while pausing `withFrameNanos` when time is hidden.
  - **Timer UI & Shell Immersion** (`TimerLeds.kt`, `TimerPads.kt`, `TimerScreen.kt`, `strings_timer.xml`, `CubeScramblerApplication.kt`, `MainActivity.kt`): `FullStage` adaptive `Pads` (stacked portrait / 3-column wide) and `Minimal` layouts, non-clipping `RotatedDeckContainer` (`Modifier.layout` constraint swap + `placeWithLayer { rotationZ }`), LTR-locked physical Left/Right pads & LED order, hover-safe allocation-free multi-touch `pointerInput`, icon-only Copy button in a fixed `48.dp` slot (`ContentCopy` → green `Check` for `1.5s`, touch-isolated from `Minimal` canvas), `Keep Screen On` `DisposableEffect`, `KeyStates` `HapticFeedbackConstants`, `TopAppBar` Fullscreen action + `WindowInsetsControllerCompat` immersion (cutout-safe, config-change-safe, omits Exit button from composition during active solves), in-place `150ms` alpha fade with `PointerEventPass.Initial` blocking and `hideFromAccessibility()` during active solves, and removed `PlaceholderScreen` + `timer_placeholder_subtitle`.
  - **Complete Timer Settings & Hold Time Stepper** (`HoldTimeSettingRow.kt`, `SettingsViewModel.kt`, `SettingsScreen.kt`, `AppSettings.kt`, `SettingsRepository.kt`, `strings.xml`): Simplified `TimerLayout` to `PADS`/`MINIMAL` (migrating legacy `"AUTO"` → `PADS`), added all 8 Timer settings (Start Mode, optimistic Hold Time Stepper `0.0s–10.0s` + `0.0s`/`0.3s`/`0.5s`/`0.8s`/`1.0s` preset `FilterChip`s disabled when `Instant`, Layout, Rotation, Decimal Places, Hide While Running, Keep Screen On, Haptic Feedback), and removed `settings_more_controls_soon`.
  - **Tests & Code Review Polish**: Added Kotest unit tests (`TimerFormatterTest` 7, `TimerStateMachineTest` 17, `TimerViewModelTest` 6, expanded `SettingsViewModelTest` 19, updated `SettingsRepositoryTest`) and instrumented Compose UI tests (`TimerUiTest` 7, updated `MainActivityNavigationTest` & `ScramblerAndSettingsUiTest`). Addressed all 15 findings (4 Blocking, 7 Minor, 4 Nit) from the `Gemini Pro Next` code review (`f6021df`).
- **Commits (5)**: `425d9c0..f6021df` (all fast-forward merged cleanly onto `android_native`).
- **Verified Passes**:
  - Android: `spotlessApply`, `check compileDebugSources compileDebugUnitTestSources compileDebugAndroidTestSources` (`:cube:test` 67/67, `:app:testDebugUnitTest` 90/90 — 157/157 total, `:app:lintDebug` 0 errors / 0 `UnusedResources`, 0 Kotlin compiler warnings, 0 `org.junit.Assert`) — **PASS**.
  - Emulator (`Small_Phone_API_37`): `:app:connectedDebugAndroidTest` 21/21 **PASS**, and all 8 screenshots visually verified:
    - [m5_timer_pads_light.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m5_timer_pads_light.png)
    - [m5_timer_pads_dark.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m5_timer_pads_dark.png)
    - [m5_timer_stopped_light.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m5_timer_stopped_light.png)
    - [m5_timer_minimal_light.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m5_timer_minimal_light.png)
    - [m5_timer_rotated_90.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m5_timer_rotated_90.png)
    - [m5_timer_fullscreen.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m5_timer_fullscreen.png)
    - [m5_timer_landscape.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m5_timer_landscape.png)
    - [m5_settings_timer.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m5_settings_timer.png)

## Milestone 4 Summary (`6a6cf8d..2521013`)

- **Decisions**: [Milestone4Decisions.md](Milestone4Decisions.md) (Guiding principle: native Android / Material 3 platform conventions take priority over web parity; Q1–Q7: `DiagramOnly` rows with case names for TalkBack `contentDescription`, `SwipeTabs` with `PrimaryTabRow` + `HorizontalPager` continuous indicator, `Session` active tab persistence, `PerStep` Material 3 `OutlinedCard` framing, `Stack` vertical overflow at large scales avoiding swipe conflicts, `SingleColumn` `640.dp`-capped landscape layout, `ReadOnly` rows).
- **Key Deliverables**:
  - **2-Look OLL & PLL Catalog & Canvas Renderer** (`AlgorithmsCatalog.kt`, `AlgorithmDiagramCanvas.kt`, `strings_algorithms.xml`): All 16 cases (10 OLL: 3 Edges + 7 Corners; 6 PLL: 2 Corners + 4 Edges) with exact `0..80` top-down geometry (`60.dp` base scaled `50%–200%`), dark plastic frame (`#1F2328` light / `#090B0F` dark + `1.dp` dark-mode inset border), yellow (`#FACC15`) vs muted off-stickers, OLL side bars, and seamless single-polygon notched-chevron PLL arrows with density-scaled drop shadow and zero draw-phase allocations for OLL / minimal allocations for PLL.
  - **Swipeable Algorithms Screen & ViewModel** (`AlgorithmsViewModel.kt`, `AlgorithmsScreen.kt`, `CubeScramblerApplication.kt`, `MainActivity.kt`): Material 3 `PrimaryTabRow` with custom `pagerTabIndicatorOffset` continuously tracking `HorizontalPager` drag in LTR & RTL, session-only `rememberPagerState` hoisted above `isLoaded`, per-step collapsible `OutlinedCard`s with `48.dp` `Role.Button` header, TalkBack `stateDescription`, RTL-aware animated chevron, and `AnimatedVisibility`; optimistic collapse toggles persisted via app-scoped FIFO `persistScope` with live DataStore reconciliation on `IOException` or concurrent external `resetToDefaults()`; hoisted `TextMeasurer` + `BoxWithConstraints` integer-pixel `Stack` overflow detection with LTR-locked `FlowRow` trigger chunks; removed obsolete `algorithms_placeholder_subtitle`.
  - **Unified Settings Expansion** (`SettingsScreen.kt`, `SettingsViewModel.kt`, `strings.xml`): Added **Algorithms** section reusing `ScaleSettingRow` for `Cubes` (`algorithmCubeScale`) and `Text` (`algorithmTextScale`) and updated upcoming-controls note to mention Timer only.
  - **Tests & Code Review Polish**: Added Kotest unit tests (`AlgorithmsCatalogTest`, `AlgorithmsViewModelTest`, expanded `SettingsViewModelTest`) and instrumented Compose UI tests (`AlgorithmsUiTest`, deterministic `AlgorithmsLayoutUiTest` at `320.dp` vs `640.dp`, updated `MainActivityNavigationTest` & `ScramblerAndSettingsUiTest`). Fixed all 10 findings (2 blocking, 6 minor, 2 nits) from the `Gemini Pro Next` code review.
- **Commits (5)**: `f88c906..2521013` (all fast-forward merged cleanly onto `android_native`).
- **Verified Passes**:
  - Android: `spotlessApply`, `check compileDebugSources compileDebugUnitTestSources compileDebugAndroidTestSources` (`:cube:test` 67/67, `:app:testDebugUnitTest` 54/54 — 121/121 total, `:app:lintDebug` 0 errors / 0 `UnusedResources`, 0 Kotlin compiler warnings) — **PASS**.
  - Emulator (`Small_Phone_API_37`): `:app:connectedDebugAndroidTest` 14/14 **PASS**, live `force-stop` verification confirmed collapsed step persisted in DataStore while session active tab reset cleanly to `2-Look OLL`, and all 7 screenshots verified:
    - [m4_oll_light.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m4_oll_light.png)
    - [m4_pll_light.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m4_pll_light.png)
    - [m4_oll_dark.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m4_oll_dark.png)
    - [m4_pll_dark.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m4_pll_dark.png)
    - [m4_pll_scaled_200.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m4_pll_scaled_200.png)
    - [m4_oll_landscape.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m4_oll_landscape.png)
    - [m4_settings_algorithms.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m4_settings_algorithms.png)

## Milestone 3 Summary (`97e104e..8cb4780`)

- **Decisions**: [Milestone3Decisions.md](Milestone3Decisions.md) (Q1–Q8: Hybrid scale control with `25%` steps, Reset to Defaults with Undo Snackbar, Adaptive portrait/landscape layout, horizontal scroll on large-scale overflow, Icon-only Copy button with `1.5s` green checkmark feedback, Material 3 Card framing for unlabeled WCA 2D cube net, Per-screen `ScramblerViewModel` + `SettingsViewModel`).
- **Key Deliverables**:
  - **Scrambler Screen & ViewModel** (`ScramblerViewModel.kt`, `CubeNetCanvas.kt`, `ScramblerScreen.kt`): Cold-start safe `lastScramble` restoration from DataStore (generates & persists a 25-move scramble when absent), adaptive portrait (scrollable cards + pinned full-width **"Generate New Scramble"** CTA) and landscape/wide two-pane layouts, 5×5 monospace move grid with alternating odd-row striping, exact `2ch` column alignment, LTR lock for RTL safety, `LocalClipboard` icon-only copy button with `1.5s` resettable green checkmark feedback, and unlabeled WCA 4×3 2D cube net (`CubeStickerColors`, dark plastic face blocks with dark-mode border contrast, responsive scaling `50%–200%` with centered-or-scrollable overflow).
  - **Expanded Unified Settings & Reusable Hybrid Scale Control** (`ScaleSettingRow.kt`, `SettingsViewModel.kt`, `SettingsScreen.kt`, `SettingsRepository.kt`, `CubeScramblerApplication.kt`): Reusable Material 3 `SliderState` Hybrid scale control (`50%–200%` in `25%` stops, `−`/`+` nudges, inline Reset-to-`100%`, drag-safe `onValueChangeFinished` persistence), **Scrambler** section (`Moves` & `Cube`), atomic **Reset to Defaults** + **Undo** Snackbar restoring prior `AppSettings` while preserving `lastScramble` (double-tap & TOCTOU safe), app-scoped FIFO `persistScope` preventing `viewModelScope` cancellation from dropping writes on quick Back/exit, and clickable **Source Code on GitHub** row in **About** (catching `IllegalArgumentException` & `ActivityNotFoundException`).
  - **Tests & Polish**: Migrated instrumented tests to `v2.createAndroidComposeRule` (zero Kotlin compiler warnings across main, unit test, and `androidTest`), added Kotest unit tests (`ScramblerViewModelTest`, `SettingsViewModelTest`, `SettingsRepositoryTest`) and instrumented Compose UI tests (`ScramblerAndSettingsUiTest`, updated `MainActivityNavigationTest`), and addressed all 15 findings from the `Gemini Pro Next` code review.
- **Commits (5)**: `c2c34dc..8cb4780` (all fast-forward merged cleanly onto `android_native`).
- **Verified Passes**:
  - Android: `spotlessApply`, `check compileDebugSources compileDebugUnitTestSources compileDebugAndroidTestSources` (`:cube:test` 67/67, `:app:testDebugUnitTest` 36/36, `:app:lintDebug` 0 errors / 0 `UnusedResources`, 0 Kotlin compiler warnings) — **PASS**.
  - Emulator (`Small_Phone_API_37`): `:app:connectedDebugAndroidTest` 7/7 **PASS**, live `force-stop` DataStore `lastScramble` persistence verified, Light/Dark/Landscape screenshots verified:
    - [m3_scrambler_light.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m3_scrambler_light.png)
    - [m3_scrambler_dark.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m3_scrambler_dark.png)
    - [m3_scrambler_landscape.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m3_scrambler_landscape.png)
    - [m3_settings_light.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m3_settings_light.png)
    - [m3_settings_dark.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m3_settings_dark.png)

## Milestone 2 Summary (`cd38e97..97e104e`)

- **Key Deliverables**:
  - **Pure Kotlin `:cube` engine** (`Cube.kt`, `Transform.kt`, `Scrambler.kt`): immutable `CubeState` (54 stickers, single-copy `apply(Iterable<Move>)`), `CubeColor`, `Face`, `MoveAxis`, `MoveFamily`, all 36 `Move`s with notation/parsing/inverses, and 25-move axis-aware redundancy-pruning `Scrambler` matching TypeScript (`src/{cube,transform,scramble}.ts`). Zero runtime dependencies beyond Kotlin stdlib; verified zero JDK 22–25 stdlib APIs absent from `android-37.1/android.jar`.
  - **Shared TOML parity vectors & dual TS/Kotlin codegen**: 51 flat-encoded vectors in `test-vectors/cube_parity.toml` (solved + all 36 single moves + 9 classic/slice/rotation/roundtrip sequences + 5 deterministic 25-move scrambles). `scripts/codegen_parity_vectors.ts` (zero new npm deps) generates and freshness-checks (`bun run codegen:parity:check` in `.github/workflows/ci.yml`) both `test/parity_vectors.generated.test.ts` (Prettier-exact, runs in `bun test` + headless Chrome `vitest`) and `android/cube/src/test/kotlin/com/cubescrambler/cube/ParityVectorsGeneratedTest.kt` (`ktfmt`-exact, Kotest assertions). Removed `ktoml-core`, `kotlinx-serialization-core`, and `org.jetbrains.kotlin.plugin.serialization` completely from Android.
  - **Kotest `6.3.0` assertions**: Migrated all unit and instrumentation test assertions across `:cube` and `:app` to `io.kotest:kotest-assertions-core:6.3.0` (zero `org.junit.Assert` remaining).
  - **DataStore persistence, Manual DI & Full-Screen Unified Settings**: `AppSettings` (18 adapted fields, `lastScramble: List<Move>?`, `timerHoldTimeMillis: Int`), `SettingsRepository` (`DataStore<Preferences>` with read/write clamping, `IOException` fallback, `ReplaceFileCorruptionHandler`, atomic `resetToDefaults()` preserving `lastScramble`), `AppContainer` (`applicationScope`, eager hot `settings` / `themeMode` `StateFlow`s, `IOException`-safe `setThemeMode`), dynamic `enableEdgeToEdge` bar contrast in `MainActivity.kt`, and a full-screen unified Material 3 `SettingsScreen.kt` (`NavHost` `"settings"` route with `TopAppBar` + Back arrow, hiding bottom `NavigationBar`, with `Light` / `Dark` / `Auto` Theme selector & About version backed by `strings.xml`).
- **Commits (21)**: `8f27c3b..b186056` (all fast-forward merged cleanly onto `android_native`).
- **Verified Passes**:
  - Web: `codegen:parity:check`, `check`, `test` (108/108), `test:browser` (108/108 Chrome), `lint:check`, `fmt:check`, `build:browser`, `actionlint`, `zizmor`, `ratchet` — **PASS**.
  - Android: `check compileDebugSources compileDebugUnitTestSources compileDebugAndroidTestSources` (Spotless, `:cube:test` 67/67, `:app:testDebugUnitTest` 13/13, `:app:lintDebug` 0 errors / 0 `UnusedResources`) — **PASS**.
  - Emulator (`Small_Phone_API_37`): `:app:connectedDebugAndroidTest` 2/2 **PASS** (`launchesOnScramblerAndSwitchesTabs`, `settingsScreenSwitchesThemeModeAndNavigatesBack`), live `force-stop` DataStore persistence verified, full-screen Light & Dark Settings screenshots verified:
    - [m2_settings_light.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m2_settings_light.png)
    - [m2_settings_dark.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m2_settings_dark.png)

## Milestone 1 Summary (`b95a4ab..cd38e97`)

- Removed Capacitor (`@capacitor/*`, `capacitor.config.json`, bundling/version scripts, `build-capacitor` CI job), made web `Button/Footer Swap` binary (`On`/`Off`).
- Bootstrapped native multi-module Gradle project (`:cube` + `:app`, migrated launcher icons, M3 shell app, Spotless `8.12.0` + `ktfmt` `0.65.1`, Java 25 target, `compileSdk = 37.1`, `:app:exportReleaseMetadata`, CI/release workflow cutover).
- **Screenshot**: [m1_shell.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m1_shell.png)

## Pinned Android Toolchain (`android/gradle/libs.versions.toml`)

- Gradle `9.9.4` (daemon `toolchainVersion=25` via `android/gradle/gradle-daemon-jvm.properties`), AGP `9.5.3` (built-in Kotlin), Kotlin `2.5.0`, Java/JVM target `25` (`JavaVersion.VERSION_25` / `JvmTarget.JVM_25`)
- Formatting: Spotless `8.12.0` + `ktfmt` `0.65.1` (`googleStyle()`, `TrailingCommaManagementStrategy.COMPLETE`), attached to root `:check`
- SDK: `compileSdk = 37.1` (`compileSdk { version = release(37) { minorApiLevel = 1 } }`), `minSdk = 37`, `targetSdk = 37`
- Libraries: Compose BOM `2026.12.00` (Compose `1.13.1`, Material 3 `1.5.0`), `activity-compose` `1.13.1`, `core-ktx` `1.20.0`, `lifecycle` (`lifecycle-runtime-ktx` / `lifecycle-runtime-compose` / `lifecycle-viewmodel-compose`) `2.11.1`, `navigation-compose` `2.10.2`, `datastore-preferences` `1.3.0`
- Test libs: `junit` `4.13.2` (runner), `kotest-assertions-core` `6.3.0` (unit + `androidTest` assertions), `kotlinx-coroutines-test` `1.11.0`, `androidx-test-ext-junit` `1.3.0`, `espresso-core` `3.7.0`
- _(Removed in M2: `ktoml-core`, `kotlinx-serialization-core`, `kotlin-serialization` plugin)_

## Discovered Quirks & Verified Commands

- **Compose BOM `2026.12.00` & `android-37.1`**: Compose `1.13.1` requires `compileSdk` `37.1+`. Material 3 `1.5.0` `Slider` deprecates the `(value, onValueChange)` overload in favor of `rememberSliderState` + `Slider(state = ...)` (sync external state via `LaunchedEffect` guarded by `!sliderState.isDragging` and persist in `onValueChangeFinished`). Compose UI `1.13.1`'s `AndroidUriHandler.openUri` wraps `ActivityNotFoundException` in `IllegalArgumentException`.
- **FIFO DataStore persistence across ViewModel clearing**: `AppContainer.persistScope` uses `CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)` so `DataStore.edit` writes survive `viewModelScope` cancellation on quick Back/exit while preserving strict FIFO enqueue ordering.
- **`enableEdgeToEdge` listener quirk (`activity:1.13.1`)**: `ComponentActivity.enableEdgeToEdge()` installs its hidden `onConfigurationChanged` listener only on the first call, so pass dynamic `SystemBarStyle.auto(TRANSPARENT, TRANSPARENT) { currentUseDarkTheme }` from the very first call in `onCreate` and re-invoke on theme changes.
- **Spotless 8.12.0 API**: Use `setTrailingCommaManagementStrategy(TrailingCommaManagementStrategy.COMPLETE)`. Root `android/build.gradle.kts` applies `base` so `./android/gradlew -p android check` runs `:spotlessCheck`.
- **Java 25 target caveats**: Do NOT use `options.release` in `:app`. Keep `:cube` off JDK 22–25 stdlib APIs absent from `android-37.1/android.jar`.
- **AGP 9.x built-in Kotlin**: Do NOT apply `org.jetbrains.kotlin.android` on `:app`; use `com.android.application` + `org.jetbrains.kotlin.plugin.compose`.
- **Emulator flags**: Launch `Small_Phone_API_37` with `-no-window -no-audio -no-boot-anim -no-snapshot-load -gpu swiftshader_indirect`.
- **`bun test` & `vitest` with active worktrees**: When worktrees exist under `worktrees/`, both `bun test` and `vitest` can pick up test files inside `worktrees/*/test/` and `build/tsc/test/`; keep worktrees clean or pass explicit root test paths as needed.
- **Lint note for M6 cleanup**: `mipmap-anydpi-v26` triggers `ObsoleteSdkInt` under `minSdk = 37` (move to `mipmap-anydpi/` during M6 polish).
- **GitHub push & PR CLI**: Always `source /Users/dconeybe/.local/state/ssh-agent/ssh-agent-personal.sh` in the same command before `git push` (`.agents/rules/local-ssh.md`). Use `gh` CLI (`denversc`) for PR operations on `denversc/cube-scrambler`.
- **Verified Commands**:
  - Web: `/Users/dconeybe/.local/share/mise/installs/node/24/bin/bun run codegen:parity:check && bun run check && bun test test/ && bun run test:browser && bun run lint:check && bun run fmt:check && bun run build:browser`
  - Android format: `ANDROID_HOME=/Users/dconeybe/Library/Android/sdk ./android/gradlew -p android spotlessApply`
  - Android fast verify (default): `ANDROID_HOME=/Users/dconeybe/Library/Android/sdk JAVA_HOME=/Users/dconeybe/.local/share/mise/installs/java/temurin-21.0.13+9.0.LTS ./android/gradlew -p android check compileDebugSources compileDebugUnitTestSources compileDebugAndroidTestSources`
  - Android emulator tests: `ANDROID_HOME=/Users/dconeybe/Library/Android/sdk JAVA_HOME=/Users/dconeybe/.local/share/mise/installs/java/temurin-21.0.13+9.0.LTS ./android/gradlew -p android :app:connectedDebugAndroidTest`
  - Android release (only when explicitly targeted / M6): `... ./android/gradlew -p android assembleRelease` + `zipalign -c -P 16 4`
  - Release metadata: `./android/gradlew -p android -q :app:exportReleaseMetadata`
  - CI lint: `actionlint`, `zizmor .github/workflows`, `ratchet check .github/workflows/*.yml`
