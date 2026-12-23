# cube-scrambler

A 3×3 Rubik's Cube scrambler, 2D net visualizer, move optimizer, white-cross solver, 2-Look OLL/PLL
algorithm reference, and solve timer — available as a TypeScript CLI and web app (powered by Bun)
and as a native Kotlin / Jetpack Compose Android app.

**[Try it online →](https://denversc.github.io/cube-scrambler)**

## Web & CLI

Install dependencies with [Bun](https://bun.sh/) (`>= 1.5.0`):

```bash
bun install
```

### Run & Build

```bash
bun run start            # CLI: scramble, solve white cross, optimize, draw
bun run serve            # Local development server for the web app
bun run build:browser    # Bundle web app into build/browser
```

### Tests, Checks & Codegen

Tests use `vitest` imports and run natively under Bun or in headless Chrome via Vitest/WebdriverIO.

```bash
bun run check                    # Typecheck
bun test                         # Bun test runner
bun run test:browser             # Headless Chrome via Vitest
bun run lint:check               # Lint check (use `lint` to fix)
bun run fmt:check                # Format check (use `fmt` to write)
bun run codegen:parity           # Regenerate TS/Kotlin cube parity vector tests (`:check` to verify)
bun run codegen:algorithms       # Regenerate Android algorithm catalog & strings (`:check` to verify)
```

## Android (Native)

The native Android app lives in `android/` (Kotlin + Jetpack Compose, sharing parity vectors in
`test-vectors/` and algorithm definitions in `assets/algorithms/`).

### Prerequisites

- **JDK 25** (configured as the Gradle daemon JVM toolchain in
  `android/gradle/gradle-daemon-jvm.properties` and auto-provisioned via
  `foojay-resolver-convention` in `android/settings.gradle.kts`)
- **Android SDK** with **API 37** (`compileSdk = 37.1`, `minSdk = 37`, `targetSdk = 37`)

### Build

```bash
# Debug APK
./android/gradlew -p android assembleDebug

# Debug-signed release APK (minified with R8)
./android/gradlew -p android \
  --init-script "$PWD/scripts/sign_release_with_debug.gradle" \
  assembleRelease
```

### Test, Lint & Format

```bash
./android/gradlew -p android check                          # Unit tests, Android lint, and Spotless
./android/gradlew -p android :app:connectedDebugAndroidTest # Instrumented UI tests (requires device/emulator)
./android/gradlew -p android :app:lintDebug                 # Android lint
./android/gradlew -p android :spotlessApply                 # Format Kotlin/Gradle files (`:spotlessCheck` to verify)
```

### Release

1. Update `versionName` (strict `X.Y.Z`, no `-dev` suffix) and increment `versionCode` in
   `android/app/build.gradle.kts`, then merge to `main`.
2. Verify release metadata passes validation:
   ```bash
   ./android/gradlew -p android :app:exportReleaseMetadata --forbid-dev
   ```
3. Manually dispatch `.github/workflows/release.yml` from `main` with the full 40-character SHA of
   the commit to release. The workflow builds, verifies 16 KB APK alignment, signs the release APK,
   attests provenance, and creates a draft GitHub release to publish manually.
