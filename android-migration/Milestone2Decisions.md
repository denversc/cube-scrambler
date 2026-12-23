# Milestone 2 Decisions — Cube Engine (`:cube`), TOML Parity Vectors & DataStore Persistence

> Overall project decisions: [OverallDecisions.md](OverallDecisions.md) | Implementation plan: [ImplementationPlan.md](ImplementationPlan.md) | Progress ledger: [Progress.md](Progress.md)

## Q1: `CubeState` Mutability in `:cube`

- **Question**: Should `CubeState` in `:cube` be immutable (`apply(move)` / `apply(moves)` returning a new `CubeState`) or mutable (in-place mutation like TypeScript's `transform()`)?
- **Options Considered**:
  - **Immutable** (Recommended): `CubeState` wraps its 54 stickers privately; `apply(move)` and `apply(moves)` return a new `CubeState` (copying the backing array once per call, even for multi-move sequences). Eliminates aliasing bugs, gives structural `equals`/`hashCode`, and fits Compose `StateFlow` / unidirectional data flow cleanly.
  - **Mutable**: In-place mutation mirroring TypeScript's `transform(cube, moves)`, requiring manual copies when storing UI state snapshots.
- **Decision**: **Immutable**.

## Q2: TypeScript TOML Parity Test & `vitest` (`test:browser`)

- **Question**: How should the TypeScript TOML parity test run across both `bun test` and `vitest` (headless Chrome in `ci.yml` `test-browser`)?
- **Options Considered**:
  - **Ephemeral** (Recommended): Generate a self-contained, git-ignored `test/parity_vectors.generated.test.ts` via a `package.json` script chained into `test`, `test:browser`, and `check`.
  - **Committed**: Generate and check in `test/parity_vectors.generated.test.ts` via a `package.json` script, plus add a `--check` freshness guard in CI so it cannot drift from `test-vectors/cube_parity.toml`.
  - **Exclude**: Skip codegen; parse `test-vectors/cube_parity.toml` at runtime with `Bun.TOML.parse` in a Bun-only test excluded from `vitest.config.ts`.
- **Decision**: **Committed** (user also asked to consider a template engine like `nunjucks` if it reduces boilerplate).

## Q3: Sticker Encoding in `test-vectors/cube_parity.toml`

- **Question**: How should cube sticker states be encoded in `test-vectors/cube_parity.toml`?
- **Options Considered**:
  - **Faces** (Recommended): 6 nine-character face strings (`front`, `back`, `right`, `left`, `up`, `down`) using `G/B/R/O/W/Y`.
  - **Flat**: Single 54-character string (`stickers = "GGYGGYGGY..."`) in canonical storage order (`Front`, `Back`, `Right`, `Left`, `Up`, `Down`).
  - **Array**: 54-element array of full color names (`["Green", ...]`).
- **Decision**: **Flat**.

## Q4: Template Rendering in `scripts/codegen_parity_vectors.ts`

- **Question**: Should `scripts/codegen_parity_vectors.ts` render the generated TypeScript test file using plain TypeScript template literals or a template engine like `nunjucks`?
- **Options Considered**:
  - **Literals** (Recommended): Plain TypeScript template literals directly in `scripts/codegen_parity_vectors.ts` (zero new npm dependencies, full type-checking, minimal code for a ~30-line output scaffold).
  - **Nunjucks**: Add `nunjucks` and `@types/nunjucks` to `devDependencies` with a separate `.njk` template file.
- **Decision**: **Literals**.

## Q5: `timerHoldTime` Representation in `AppSettings` / DataStore

- **Question**: Should the StackMat timer's hold duration (`0.0s`–`10.0s`, default `0.8s`) be stored as `Int` milliseconds or `Double` seconds in `AppSettings` and Preferences DataStore?
- **Options Considered**:
  - **Millis** (Recommended): Store as `Int` milliseconds (`timerHoldTimeMillis: Int`, `0..10_000`, default `800`). Eliminates IEEE-754 float drift on `0.1s` step increments and feeds directly into Milestone 5 timer math, formatted as `0.8s` in UI.
  - **Seconds**: Store as `Double` seconds (`0.0..10.0`, default `0.8`) with rounding on read/write, mirroring `src/browser/state.ts`.
- **Decision**: **Millis**.

## Q6: Milestone 2 Settings Sheet Theme UI Scope

- **Question**: Should Milestone 2 wire an interactive `Light` / `Dark` / `Auto` Theme selector into the existing placeholder Settings modal bottom sheet right away (alongside DataStore + synced edge-to-edge system bar contrast), or leave the Settings sheet placeholder-only until Milestone 3?
- **Options Considered**:
  - **Interactive** (Recommended): Wire a working Material 3 segmented Theme selector (`Light` / `Dark` / `Auto`) into the Settings bottom sheet in Milestone 2 so persisted theming can be interactively tested on `Small_Phone_API_37` at the Milestone 2 gate.
  - **Plumbing**: Wire DataStore and `ThemeMode` observation in `MainActivity` only, deferring Settings sheet UI controls until Milestone 3.
- **Decision**: **Interactive**.

## Q7: Kotlin Parity Vector Codegen & Removing `kotlinx.serialization` / `ktoml-core`

- **Question**: Should Kotlin parity tests also be generated from `test-vectors/cube_parity.toml` by `scripts/codegen_parity_vectors.ts` (allowing removal of `ktoml-core`, `kotlinx-serialization-core`, and the `kotlin.serialization` plugin)?
- **Decision**: **Yes (User Requested)** — Extend `scripts/codegen_parity_vectors.ts` (and `bun run codegen:parity:check` in CI) to generate and freshness-check **both** `test/parity_vectors.generated.test.ts` and `android/cube/src/test/kotlin/com/cubescrambler/cube/ParityVectorsGeneratedTest.kt`, and remove `ktoml-core`, `kotlinx-serialization-core`, and `org.jetbrains.kotlin.plugin.serialization` entirely from the Android Gradle build. (Supersedes Q13c in [OverallDecisions.md](OverallDecisions.md).)

## Q8: Kotest Assertions in Unit & Instrumentation Tests

- **Question**: Use Kotest assertions (`io.kotest:kotest-assertions-core`) instead of JUnit assertions (`org.junit.Assert.*`) across Android unit and instrumentation tests?
- **Decision**: **Yes (User Requested)** — Add `io.kotest:kotest-assertions-core` to `:cube` `testImplementation` and `:app` `testImplementation` + `androidTestImplementation`, and migrate all unit and instrumentation test assertions from JUnit assertions to idiomatic Kotest matchers (keeping JUnit 4 / `AndroidJUnit4` as the test runner and Compose semantics assertions for Compose UI nodes).

## Q9: Full-Screen Unified Settings Screen

- **Question**: Replacing the slide-up `ModalBottomSheet` with a full-screen Settings destination (`NavHost` route with `TopAppBar` + Back navigation, hiding bottom `NavigationBar`), should it be a unified Settings screen containing all app settings grouped by section or scoped per tab?
- **Options Considered**:
  - **Unified** (Recommended): One scrollable full-screen Settings screen organized into sections (**Appearance**, **Scrambler**, **Algorithms**, **Timer**, **About** — with screen sections added across Milestones 3–5). Matches standard Android UX and uses a single `settings` route.
  - **PerTab**: Context-scoped full-screen Settings showing only Appearance + controls for whichever tab opened it.
- **Decision**: **Unified** (supersedes the Settings modal bottom sheet in [OverallDecisions.md](OverallDecisions.md) Q2).

## Q10: Theme Segmented Pill Icons (`Light` / `Dark` / `Auto`)

- **Question**: Which icon set should be rendered inside the `Light` / `Dark` / `Auto` `SegmentedButton` pills alongside their text labels (replacing the default active checkmark so the icon stays visible when selected)?
- **Options Considered**:
  - **Monitor** (Recommended): Material Rounded icons (`Icons.Rounded.LightMode` sun, `Icons.Rounded.DarkMode` moon, `Icons.Rounded.Monitor` screen) — keeps the same 3 metaphors as the web UI while matching the app's Material Rounded icon style.
  - **Phone**: Material Rounded icons (`LightMode`, `DarkMode`, `Smartphone`).
  - **Exact**: Outlined Android Vector Drawables ported verbatim from `src/browser/shared_controls.ts`.
- **Decision**: **Monitor**.
