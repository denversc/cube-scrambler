# Progress Ledger — Native Kotlin Android Migration

## Standing Rules (Survive `/compact`)

1. **Authoritative Migration Docs (in git under `android-migration/`, delete before merging PR #32 to `main`)**:
   - Decisions: [OverallDecisions.md](OverallDecisions.md) (and `Milestone<N>Decisions.md` starting with Milestone 2)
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
   - **Fresh**: Spawn fresh narrowly scoped subagents per milestone/workstream grounded in disk + artifacts; delete merged worktrees immediately after fast-forward merging into `android_native`.
   - **Scratch**: Route verbose Gradle/lint/test logs and one-off scripts to `<artifactDir>/scratch/`; store emulator screenshots cleanly in `<artifactDir>/` with milestone prefixes.
4. **Git & Questioning Discipline**:
   - Target branch: `android_native` (rebased + fast-forward-merged from worktrees in `/Volumes/dev/me/cube-scrambler/worktrees/`). Never touch user's pre-existing `worktrees/tmp`.
   - Commit frequently.
   - Subagents must **never** guess on design forks or ambiguities—pause and escalate to coordinator so coordinator asks the user (one question per turn, single-word mnemonics + `show_choices`).
   - **Decision Recording**: Record overall/Milestone 1 decisions in `android-migration/OverallDecisions.md`. Starting with **Milestone 2**, record each milestone's decisions in `android-migration/Milestone<N>Decisions.md` (e.g., `android-migration/Milestone2Decisions.md`). Run `bun fmt --no-script` after editing Markdown under `android-migration/` so CI formatting stays green.
5. **Local Environment Constants**:
   - Workspace: `/Volumes/dev/me/cube-scrambler`
   - Artifact Dir: `/Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e`
   - Bun binary: `/Users/dconeybe/.local/share/mise/installs/node/24/bin/bun` (per `.agents/rules/local-bun.md`)
   - `ANDROID_HOME`: `/Users/dconeybe/Library/Android/sdk` (platforms `34`, `36`, `37.0`; build-tools `35.0.0`, `36.0.0`, `37.0.0`)
   - `JAVA_HOME`: `/Users/dconeybe/.local/share/mise/installs/java/temurin-21.0.13+9.0.LTS` (JDK 21)
   - AVD: `Small_Phone_API_37`

---

## Current Status

- **Branch**: `android_native` (pushed to `origin/android_native`, Draft PR: https://github.com/denversc/cube-scrambler/pull/32)
- **Starting HEAD**: `b95a4ab` (`.gitignore: add /.agents/rules/local-* (#31)`)
- **Current HEAD**: `29ec9f4` (plus following migration-docs update commit; Spotless `e983ea2`/`6249c58`, Java 25 `29ec9f4`)
- **Last Completed Milestone**: Milestone 1 (awaiting user validation before Milestone 2)
- **Next Milestone**: Milestone 2 — Cube Engine (`:cube`), TOML Parity Vectors & DataStore Persistence (decisions go in `android-migration/Milestone2Decisions.md`)

## Milestone Checklist

- [x] **Milestone 1**: Capacitor Removal, Native Gradle Scaffold & CI Cutover (`b95a4ab..a8d0410`)
- [ ] **Milestone 2**: Cube Engine (`:cube`), TOML Parity Vectors & DataStore Persistence
- [ ] **Milestone 3**: Scrambler Screen
- [ ] **Milestone 4**: 2-Look OLL & PLL Algorithms Screen
- [ ] **Milestone 5**: StackMat-Inspired Solve Timer Screen
- [ ] **Milestone 6**: Final Polish, Release Hardening & Docs

## Milestone 1 Summary (`b95a4ab..a8d0410`)

- **Commits (10)**:
  - `9120a02` Remove Capacitor dependencies and npm scripts
  - `b3c84c2` Remove Capacitor config, bundling scripts, and unused version scripts
  - `e29756c` Remove Capacitor fullscreen fallback from timer
  - `2182932` Remove build-capacitor CI job and update `.gitignore` for native Android
  - `7b73b8b` Remove Capacitor check from index and make Button/Footer Swap binary (`On`/`Off`, default `Off`)
  - `974fc68` `chore(android): bootstrap Gradle 9.8.2 wrapper and multi-module scaffold`
  - `f1ad2ae` `feat(android): add :cube module scaffold with ktoml smoke test`
  - `265ba96` `feat(android): migrate launcher icons into android/app resources`
  - `050d495` `feat(android): add Material 3 shell app and smoke tests`
  - `a8d0410` `ci(android): cut over Android CI and release workflows to native Gradle`
- **Pinned Toolchain (`android/gradle/libs.versions.toml` & wrapper, after user upgrades)**:
  - Gradle `9.9.4` (daemon `toolchainVersion=25` via `android/gradle/gradle-daemon-jvm.properties`), AGP `9.5.3` (built-in Kotlin), Kotlin `2.5.0`, `kotlinx-serialization` `1.13.0`, `ktoml-core` `0.8.0`
  - Formatting: Spotless `8.12.0` + `ktfmt` `0.65.1` (`googleStyle()`, `TrailingCommaManagementStrategy.COMPLETE`), attached to root `:check` via `base` plugin (`spotlessApply` / `spotlessCheck`)
  - Java/JVM target: `JavaVersion.VERSION_25` + `JvmTarget.JVM_25` on both `:app` and `:cube`
  - SDK: `compileSdk` `37.1` (`compileSdk { version = release(37) { minorApiLevel = 1 } }`), `minSdk = 37`, `targetSdk = 37`
  - Compose BOM `2026.12.00` (Compose `1.13.1`, Material 3 `1.5.0`), `activity-compose` `1.13.1`, `core-ktx` `1.20.0`, `lifecycle` `2.11.1`, `navigation-compose` `2.10.2`, `datastore-preferences` `1.3.0`
- **Screenshot**: [m1_shell.png](file:///Users/dconeybe/.gemini/antigravity/brain/ec381e0e-1f12-4bee-aa13-ea0e8fb4b12e/m1_shell.png)

## Discovered Quirks & Verified Commands

- **Compose BOM `2026.12.00` & `android-37.1`**: Compose `1.13.1` requires `compileSdk` `37.1+` (`minCompileMinorSdk=1`). `platforms;android-37.1` is installed locally; if CI ever fails on license/missing platform, add `yes | sdkmanager "platforms;android-37.1"`. Material 3 `1.5.0` replaces `rememberModalBottomSheetState` with `rememberBottomSheetState(initialValue = SheetValue.Hidden, enabledValues = ...)`. Note: `MainActivityNavigationTest.kt` has a deprecation warning for `createAndroidComposeRule` → `v2.createAndroidComposeRule` (defer to M6 since it switches to `StandardTestDispatcher`).
- **Spotless 8.12.0 API**: `setManageTrailingCommas(Boolean)` was removed in Spotless 8; use `setTrailingCommaManagementStrategy(TrailingCommaManagementStrategy.COMPLETE)`. Root `android/build.gradle.kts` applies `base` so `./android/gradlew -p android check` executes `:spotlessCheck`.
- **Java 25 target caveats**: Do NOT use `options.release` (`--release 25`) in `:app` (AGP `9.5.3` rejects it). Keep `:cube` (`org.jetbrains.kotlin.jvm`) off JDK 22–25 stdlib APIs absent from `android-37.1/android.jar` (e.g., `VirtualThread`, `ScopedValue`, `StableValue`, `java.lang.foreign`, `java.lang.classfile`). Keep Android Studio's Gradle JDK set to honor `gradle-daemon-jvm.properties` (JDK 25).
- **Gradle daemon JVM**: `android/gradle/gradle-daemon-jvm.properties` sets `toolchainVersion=25`; Gradle 9.9.4 honors it automatically even when shell `JAVA_HOME` is JDK 21.
- **AGP 9.4.1 built-in Kotlin**: Do NOT apply `org.jetbrains.kotlin.android` on `:app`; use `com.android.application` + `org.jetbrains.kotlin.plugin.compose`. Configuration cache is enabled and working cleanly.
- **Emulator flags**: Launch `Small_Phone_API_37` with `-no-window -no-audio -no-boot-anim -no-snapshot-load -gpu swiftshader_indirect` (avoids incompatible snapshot warning; renders Compose cleanly).
- **`bun test` discovery**: Running plain `bun test` from repo root scans `worktrees/` and `build/tsc/` if present; prefer `bun test test/` or verify with clean worktrees.
- **Lint note for M6 cleanup**: `mipmap-anydpi-v26` triggers `ObsoleteSdkInt` under `minSdk = 37` (can be moved to `mipmap-anydpi/` during M6 polish).
- **Gradle 9.8.2 task annotations**: Do not combine `@get:Internal` and `@get:Optional` on the same property (Gradle 9.8.2 rejects it with `ignored_property_must_not_be_annotated`); omit `@Optional` when using `@Internal` + `@Option` on nullable `Property.orNull`.
- **GitHub push & PR CLI**: Before `git push`, always source `/Users/dconeybe/.local/state/ssh-agent/ssh-agent-personal.sh` (per `.agents/rules/local-ssh.md`). For PR operations on `denversc/cube-scrambler`, use `gh` CLI (`denversc` is active in `gh`); the GitHub MCP server is signed into a different account without collaborator write access.
- **Verified Commands**:
  - Web: `/Users/dconeybe/.local/share/mise/installs/node/24/bin/bun check --no-script && bun test test/ && bun lint --no-script && bun fmt --no-script --check && bun run build:browser`
  - Format (Android): `ANDROID_HOME=/Users/dconeybe/Library/Android/sdk ./android/gradlew -p android --no-daemon spotlessApply` (checked automatically by `check`)
  - Android: `ANDROID_HOME=/Users/dconeybe/Library/Android/sdk JAVA_HOME=/Users/dconeybe/.local/share/mise/installs/java/temurin-21.0.13+9.0.LTS ./android/gradlew -p android --no-daemon check assembleDebug assembleRelease`
  - Release metadata: `./android/gradlew -p android --no-daemon -q :app:exportReleaseMetadata` (add `--forbid-dev` and `--output-file=<path>` for CI)
  - Zipalign: `/Users/dconeybe/Library/Android/sdk/build-tools/37.0.0/zipalign -c -P 16 4 android/app/build/outputs/apk/release/app-release-unsigned.apk`
  - CI lint: `actionlint`, `zizmor .github/workflows`, `ratchet check .github/workflows/*.yml`
