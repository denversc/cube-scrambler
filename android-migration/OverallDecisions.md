# Overall Decisions — Native Kotlin Android Migration

Durable record of planning questions and user decisions for replacing Apache Capacitor with a native Kotlin Android app in `/Volumes/dev/me/cube-scrambler` (branch `android_native`).

---

## Q1: Android UI Framework

- **Question**: Which UI framework should we build the native Kotlin Android app with?
- **Options Considered**:
  - **Compose** _(Recommended)_ — Jetpack Compose with Material 3.
  - **Views** — Traditional Android Views with XML layouts, ViewBinding, and custom `View` subclasses.
- **Decision**: **Compose** (Jetpack Compose + Material 3).

---

## Q2: Navigation & Visual Design Philosophy

- **Question**: How closely should the native Compose app follow the web app's layout vs. idiomatic Android patterns?
- **Options Considered**:
  - **Hybrid** _(Recommended)_ — Native Android navigation/controls with the web app's exact light/dark slate palette.
  - **Faithful** — Close 1:1 mirror of the web app's layout, footer/back-link navigation, and centered settings dialogs.
  - **Material** — Full idiomatic Material 3 look and feel: bottom navigation bar, native sheets/dialogs, and Android 12+ Material You dynamic color theming (while preserving the 6 standard Rubik's cube sticker colors).
- **Decision**: **Material** (Full Material 3 + Material You dynamic color theming on Android 12+, with a Material 3 fallback palette on API 26–30 and exact 6 Rubik's cube sticker colors preserved).

---

## Q3: Feature Scope & Mobile Adaptations

- **Question**: How should we scope mobile adaptations, desktop/Capacitor-only settings (`Button/Footer Swap`, `Keyboard Shortcuts` UI, unbounded `%` inputs), and light Android-native polish (`Keep Screen On`, `Haptic Feedback`)?
- **Options Considered**:
  - **Adapted** _(Recommended)_ — Full parity on all 3 screens and cubing features; drop obsolete desktop/Capacitor-only settings (`Button/Footer Swap`, `Keyboard Shortcuts` UI); use bounded touch-friendly scale controls (e.g., `50%–200%`); add light native polish (**Keep Screen On** on Timer and subtle **Haptic Feedback** on timer arm/start/stop).
  - **Core** — Full parity on cubing features without desktop/Capacitor-only settings and without Android-only additions yet.
  - **Strict** — 1:1 replication of every web setting with no Android-only additions.
- **Decision**: **Adapted**
- **Additional Note**: Confirmed that CLI-only engine features (`solve_white_cross`, `optimize`) are **out of scope** for the Android app.

---

## Q4: Repository Directory Layout

- **Question**: How should the web app and native Kotlin Android app be organized in the repository?
- **Options Considered**:
  - **InPlace** _(Recommended)_ — Keep the TypeScript web app at the repo root (`src/`, `test/`, `package.json`) and commit the native Kotlin/Gradle project in `android/`.
  - **Split** — Reorganize the repo into sibling `web/` and `android/` directories.
- **Decision**: **InPlace**

---

## Q5: Capacitor Removal & CI Transition Timing

- **Question**: When should Apache Capacitor be removed and the GitHub Actions workflows (`ci.yml`, `android.yml`, `release.yml`) switched to the native Android project?
- **Options Considered**:
  - **Upfront** _(Recommended)_ — Remove Capacitor cleanly in Milestone 1 alongside scaffolding native `android/`, and switch `ci.yml`, `android.yml`, and `release.yml` right away.
  - **Staged** — Remove Capacitor and update `ci.yml` + `android.yml` in Milestone 1, deferring `release.yml` to the final milestone.
  - **Deferred** — Keep Capacitor and CI intact until full feature parity, then cut over at the end.
- **Decision**: **Upfront**

---

## Q6: Application ID & Package Name

- **Question**: Should the native Kotlin app keep the existing `com.cubescrambler.app` `applicationId` and `namespace`?
- **Options Considered**:
  - **Keep** _(Recommended)_ — Continue using `com.cubescrambler.app` for seamless in-place upgrades over existing `v1.2.4` Capacitor installations.
  - **Rename** — Adopt a new `applicationId` / Kotlin package name.
- **Decision**: **Keep** (`com.cubescrambler.app`)

---

## Q7: Minimum Android SDK (`minSdk`)

- **Question**: What `minSdk` should the native Android app use (with `compileSdk = 37` and `targetSdk = 37`)?
- **Options Considered**:
  - **Api26** _(Recommended)_ — Android 8.0 Oreo (`minSdk = 26`).
  - **Api24** — Android 7.0 Nougat (`minSdk = 24`).
  - **Api31** — Android 12 (`minSdk = 31`).
- **Decision**: **`minSdk = 37`** (custom user choice: `minSdk = 37`, `compileSdk = 37`, `targetSdk = 37`, since the user's own device runs API 37 and they are the sole user; eliminates legacy API compatibility branches and guarantees Material You dynamic color availability everywhere).

---

## Q8: Versioning Strategy

- **Question**: Should the native Android app stay synced to root `package.json` or version independently?
- **Options Considered**:
  - **Synced** _(Recommended)_ — Derive `versionName` / `versionCode` from root `package.json`.
  - **Independent** — Track Android `versionName` and `versionCode` independently inside `android/`.
- **Decision**: **Independent** — Specify `versionName` and `versionCode` directly as string/int literals in `android/app/build.gradle.kts`.

---

## Q9: Initial Android `versionName` & `versionCode`

- **Question**: What initial literal values should we set in `android/app/build.gradle.kts`?
- **Options Considered**:
  - **V2** _(Recommended)_ — `versionName = "2.0.0-dev"`, `versionCode = 2_000_000`.
  - **Continue** — `versionName = "1.2.5-dev"`, `versionCode = 1_002_005`.
  - **DevMax** — `versionName = "2.0.0-dev"`, `versionCode = 999_999_999`.
- **Decision**: **V2** (`versionName = "2.0.0-dev"`, `versionCode = 2_000_000`).

---

## Q10: GitHub Release Tag Format (`release.yml`)

- **Question**: What tag format should `release.yml` use for Android GitHub Releases now that Android is versioned independently?
- **Options Considered**:
  - **Prefixed** _(Recommended)_ — Tag as `android-v<versionName>` to avoid colliding with web versions.
  - **Plain** — Keep `v<versionName>`.
- **Decision**: **Prefixed** (`android-v<versionName>`, e.g. `android-v2.0.0`), while omitting `"android"` from the APK filenames (`cube-scrambler-v<versionName>-{release,debug}.apk`).

---

## Q11: Android Gradle Module Structure

- **Question**: How should we structure Gradle modules inside `android/`?
- **Options Considered**:
  - **Multi** _(Recommended)_ — Pure Kotlin/JVM `:cube` module + `:app` Android Compose module.
  - **Single** — Single `:app` module organized by packages.
- **Decision**: **Multi** (`:cube` pure Kotlin/JVM module + `:app` Android Compose module).

---

## Q12: Settings & State Persistence

- **Question**: Which Android persistence library should we use for the last scramble and user settings?
- **Options Considered**:
  - **DataStore** _(Recommended)_ — Jetpack Preferences DataStore (`androidx.datastore:datastore-preferences`).
  - **SharedPrefs** — Classic Android `SharedPreferences`.
- **Decision**: **DataStore** (Jetpack Preferences DataStore).

---

## Q13: Cross-Platform Cube Engine Parity Testing

- **Question**: How should we verify that the TypeScript and Kotlin cube engines produce identical cube states?
- **Options Considered**:
  - **Vectors** _(Recommended)_ — Shared checked-in test-vector file asserted by both TypeScript (`bun test`) and Kotlin (`:cube:test`), plus Kotlin property/unit tests.
  - **Separate** — Independent TypeScript and Kotlin test suites with no shared fixture file.
- **Decision**: **Vectors** (shared checked-in parity test-vector file run by both TypeScript and Kotlin test suites, alongside Kotlin unit/property tests).

### Q13b: Parity Test-Vector File Format

- **Question**: Which file format should we use instead of JSON for the shared parity test vectors?
- **Options Considered**: **Text** _(Recommended)_, **TOML**, **YAML**, **TSV**, **KDL**, **Markdown**, **JSON5**.
- **Decision**: **TOML** (using Bun's native `Bun.TOML.parse` on the TypeScript side).

### Q13c: Kotlin TOML Parser Library (Test-Only)

- **Question**: Which Kotlin/JVM TOML library should `:cube` use in tests?
- **Options Considered**: **Tomlkt** _(Recommended)_, **Ktoml**, **Jackson**, **NightConfig**, **Tomlj**.
- **Decision**: **Ktoml** (`com.akuleshov7:ktoml-core` with `kotlinx.serialization`, `testImplementation` in `:cube`).

---

## Q14: Dependency Injection

- **Question**: What dependency injection approach should we use in `:app`?
- **Options Considered**:
  - **Manual** _(Recommended)_ — `AppContainer` on `Application` + `viewModelFactory` DSL.
  - **Hilt** — Dagger Hilt (`hilt-android` + `hilt-navigation-compose`).
  - **Koin** — Lightweight Kotlin runtime DI.
- **Decision**: **Manual** (`AppContainer` + `viewModelFactory`).

---

## Q15: Incremental Validation Cadence

- **Question**: How often should we pause for user validation across the 6 milestones?
- **Options Considered**:
  - **Every** _(Recommended)_ — Pause after every milestone (1 through 6) with merged commits, test results, and a fresh debug APK.
  - **Visual** — Run Milestones 1 & 2 together, then pause at each UI milestone (3, 4, 5, 6).
  - **Midpoint** — Pause at Milestone 3 and Milestone 6 only.
- **Decision**: **Every** (pause for validation after each of the 6 milestones).

---

## Q16: Milestone Runtime Verification

- **Question**: How should runtime/visual verification be handled at each UI checkpoint?
- **Options Considered**:
  - **Emulator** _(Recommended)_ — Install & launch the debug APK on `Small_Phone_API_37` (when no physical device is attached), run instrumented Compose UI tests where applicable, and capture screenshots for review alongside the APK.
  - **Phone** — Build the APK and install via `adb` when a physical phone is connected; don't auto-launch the emulator.
  - **BuildOnly** — Run automated JVM/unit/lint tests and build the APK only.
- **Decision**: **Emulator** (automated tests + debug APK + launch/verify & capture screenshots on `Small_Phone_API_37` emulator).

---

## Q17: How to Create the Skeleton Android Project

- **Question**: Should the user generate the skeleton in Android Studio or should the agent author it directly (or use a hybrid/template approach)?
- **Options Considered**:
  - **Agent** _(Recommended)_ — Agent authors the full multi-module `android/` skeleton directly, bootstrapping the verified official Gradle `9.8.2` wrapper binary and validating with `./gradlew check assembleDebug assembleRelease` and `Small_Phone_API_37`.
  - **Studio** — User runs Android Studio's New Project wizard into `android/` and commits it for the agent to refactor.
  - **Hybrid** — User runs Android Studio's wizard in a scratch folder solely to stamp out canonical `gradle/wrapper/*` and `libs.versions.toml` pins.
  - **Template** — Clone and strip down an official Google Jetpack Compose template repository.
- **Decision**: **Agent** (agent authors the entire `android/` skeleton directly, reusing the verified Gradle `9.8.2` wrapper binary).

---

## Q18: Context Hygiene & Subagent Model Selection Policy

- **Context Hygiene Practices Adopted** (all 5):
  - **Delegate**: Main conversation stays a lightweight coordinator; subagents handle exploration, edits, builds, tests, and debugging and return compact structured summaries only.
  - **Ledger**: Maintain `Progress.md` alongside `OverallDecisions.md` and `ImplementationPlan.md`, updated after every milestone with HEAD SHA, verified commands, discovered quirks, and next-milestone entry state.
  - **Compact**: User runs `/compact` between validated milestones once commits are merged and artifacts are updated.
  - **Fresh**: Spawn fresh, narrowly scoped subagents per milestone/workstream grounded in disk/artifacts (not chat memory), and prune finished git worktrees after fast-forward merging into `android_native`.
  - **Scratch**: Redirect bulky build/lint/test logs and helper scripts into `<artifactDir>/scratch/`, and store emulator screenshots under milestone-prefixed filenames in `<artifactDir>/`.
- **Subagent Model Selection Policy**:
  - **Default (`"Gemini Neon Next (Medium)"`)**: Pass `Model: "Gemini Neon Next (Medium)"` explicitly for general subagent tasks (scaffolding, implementation, boilerplate, tests, builds, routine research).
  - **Deep Reasoning (`"Gemini Pro Next"`)**: Pass `Model: "Gemini Pro Next"` explicitly upfront for tasks requiring deeper reasoning (code review, code analysis, tracing behavior across multiple files). _(Updated from `"inherit"` so deep-reasoning subagents always use Gemini Pro Next regardless of the main chat's selected model.)_
  - **Tie-Breaker & Escalation**: Start with `"Gemini Neon Next (Medium)"`; only escalate other implementation/debugging tasks to `"Gemini Pro Next"` if `"Gemini Neon Next (Medium)"` gets stuck.
  - **Error / Fallback Handling**: If `"Gemini Neon Next (Medium)"` fails due to quota exhaustion or model unavailability, pause and ask the user before switching models rather than switching silently.
  - **Persistence Across `/compact`**: Anchored in `OverallDecisions.md`, `ImplementationPlan.md`, and a **"Standing Rules"** section at the top of `Progress.md`.

---

## Q19: Web App `Button/Footer Swap` Behavior Without Capacitor

- **Question**: With `ce2ycyt3gs_isCapacitor` removed, how should **Button/Footer Swap** behave in the pure web app (`src/browser/index.ts`)?
- **Options Considered**:
  - **Touch** _(Recommended)_ — Keep `Auto / On / Off` with `Auto` matching `(hover: none) and (pointer: coarse)`.
  - **Binary** — Drop `Auto`, leaving `On / Off` (default `Off`; legacy stored `"auto"` falls back to `Off`).
  - **Remove** — Remove the setting, CSS, and state from the web app.
  - **Noop** — Keep `Auto / On / Off` with `Auto` evaluating to `false`.
- **Decision**: **Binary** (`On / Off`, default `Off`, legacy stored `"auto"` falls back to `Off`).

---

## Decision Artifact Convention (Milestone 2+)

- Starting with **Milestone 2**, record milestone-specific questions and user decisions in dedicated docs under `android-migration/` named `Milestone<N>Decisions.md` (e.g. `android-migration/Milestone2Decisions.md`, `android-migration/Milestone3Decisions.md`, …), keeping `android-migration/OverallDecisions.md` as the durable baseline for overall planning and Milestone 1 decisions.

---

## Q20: Storing Planning & Progress Artifacts in Git

- **Question**: Should we move the planning/decision/progress artifacts into the git repository (deleting them before merging to `main`)?
- **Options Considered**:
  - **Hybrid** _(Recommended)_ — Move the Markdown docs (`OverallDecisions.md`, `ImplementationPlan.md`, `Progress.md`, and `Milestone<N>Decisions.md`) into `android-migration/` in git (edited only by the coordinator to avoid worktree merge conflicts), while keeping binary emulator screenshots and bulky `scratch/` logs in the Antigravity artifact directory. Delete `android-migration/` before merging to `main`.
  - **All** — Move both Markdown docs and binary screenshots into git.
  - **Keep** — Keep all artifacts in the Antigravity artifact directory.
- **Decision**: **Hybrid** (Markdown docs in `android-migration/` in git, coordinator-edited only, deleted right before merging PR #32 into `main`; binary screenshots and `scratch/` logs remain in `/Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/`).

---

## Q21: Release Version Extraction & Validation (`release.yml` vs Gradle Task)

- **Question**: Should we move the bash `awk`/regex version parsing and validation from `.github/workflows/release.yml` into a Gradle task in `android/app/build.gradle.kts`?
- **Options Considered**:
  - **Export** _(Recommended)_ — Gradle task (`exportReleaseMetadata`) validates and emits all 5 CI fields (`version`, `version-code`, `tag`, `release-apk-name`, `debug-apk-name`) to `--output-file="$GITHUB_OUTPUT"`.
  - **Minimal** — Gradle task (`exportReleaseMetadata`) validates and writes only `version` and `version-code` to `--output-file="$GITHUB_OUTPUT"` (keeping `build.gradle.kts` CI-agnostic; `tag` and APK filename templates stay in `release.yml`, with zero `awk` or bash regexes).
  - **Query** — Single-field `--field=...` stdout task mirroring `scripts/version.ts`.
  - **Keep** — Leave `printReleaseMetadata` + bash `awk`/regex in `release.yml`.
- **Decision**: **Minimal** (`exportReleaseMetadata` validates `versionName`/`versionCode` in Kotlin and appends only `version` and `version-code` to `--output-file` or prints to stdout; `release.yml` formats `tag` and APK filenames).

---

## Q22: Resolving `compileSdk` `37.0` vs. Compose BOM `2026.12.00`

- **Question**: After upgrading `composeBom` to `2026.12.00` (Compose `1.13.1`, requiring `compileSdk` `37.1+`), how should we resolve `:app:checkDebugAarMetadata` failing on `compileSdk = 37` (`android-37.0`)?
- **Options Considered**:
  - **Sdk371** _(Recommended)_ — Bump `compileSdk` to `37.1` (keeping `minSdk = 37`, `targetSdk = 37`), install `platforms;android-37.1`, keep `composeBom = "2026.12.00"`, and clear the `rememberModalBottomSheetState` deprecation warning.
  - **Sdk372** — Bump `compileSdk` to `37.2` and install `platforms;android-37.2`.
  - **Downgrade** — Keep `compileSdk = 37` and downgrade `composeBom` to a `37.0`-compatible version.
- **Decision**: **Sdk371** (`compileSdk` `37.1`, `minSdk = 37`, `targetSdk = 37`, `composeBom = "2026.12.00"`).

---

## Q23: Spotless Kotlin Formatter Engine

- **Question**: Which Kotlin formatting engine should Spotless use for `*.kt` and `*.kts` files?
- **Options Considered**:
  - **Ktfmt** _(Recommended)_ — Deterministic AST-based formatter (Prettier-like, zero rule bikeshedding, `@Composable`-friendly).
  - **Ktlint** — Rule-based formatter and style linter integrated with `.editorconfig`.
- **Decision**: **Ktfmt**

---

## Q24: `ktfmt` Style Preset

- **Question**: Which `ktfmt` style preset should Spotless use?
- **Options Considered**:
  - **Google** _(Recommended)_ — `googleStyle()` (2-space indent, 100-col, matches root `.editorconfig`).
  - **Kotlinlang** — `kotlinlangStyle()` (4-space indent, 100-col, official Kotlin style).
  - **Meta** — `metaStyle()` (2-space indent, 100-col, Meta wrapping style).
- **Decision**: **Google** (`ktfmt().googleStyle()`, 2-space indent, 100-column max width).

---

## Q25: Automatic Trailing Commas in `ktfmt`

- **Question**: Should `ktfmt` automatically manage trailing commas (`manageTrailingCommas`)?
- **Options Considered**:
  - **Manage** _(Recommended)_ — `setManageTrailingCommas(true)` (auto-add on multi-line lists, remove on single-line lists, matching Prettier).
  - **Preserve** — Keep `googleStyle()` default (`manageTrailingCommas = false`).
- **Decision**: **Manage** (`setManageTrailingCommas(true)`).

---

## Q26: Where Should `spotlessCheck` Run?

- **Question**: How should `spotlessCheck` be wired into Gradle and CI?
- **Options Considered**:
  - **Check** _(Recommended)_ — Keep Spotless's default attachment to `./android/gradlew -p android check` (automatically enforced in `android.yml` and `release.yml`).
  - **Separate** — `isEnforceCheck = false` with a separate `spotlessCheck` CI job/step.
  - **Manual** — `isEnforceCheck = false`, manual invocation only.
- **Decision**: **Check** (runs automatically as part of `./android/gradlew -p android check`).

---

## Q27: Target Java / JVM Version for `:app` and `:cube`

- **Question**: What Java/JVM target version should `:app` and `:cube` use?
- **Options Considered**:
  - **Java25** _(Recommended)_ — `JavaVersion.VERSION_25` + `JvmTarget.JVM_25` on both `:app` and `:cube` (highest LTS matching `gradle-daemon-jvm.properties` and CI JDK `25`; no `jvmToolchain`/CI changes needed).
  - **Java26** — Hard AGP `9.5.3` / ASM `9.9` / Lint cap, requiring non-LTS JDK (`26` EOL / `27` STS) for daemon and CI.
  - **Keep17** — Stay on `JavaVersion.VERSION_17` / `JvmTarget.JVM_17`.
- **Decision**: **Java25** (`JavaVersion.VERSION_25` + `JvmTarget.JVM_25` on both `:app` and `:cube`).
