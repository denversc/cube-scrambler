# cube-scrambler

A 3×3 Rubik's Cube scrambler, 2D net visualizer, move optimizer, white-cross solver, 2-Look OLL/PLL
algorithm reference, and solve timer — available as a TypeScript CLI and web app (powered by Bun).
The native Android app lives in
[cube-scrambler-android](https://github.com/denversc/cube-scrambler-android). Shared assets, parity
test vectors, and codegen scripts live in
[cube-scrambler-common](https://github.com/denversc/cube-scrambler-common).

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
```

## Shared Assets & Codegen (`common/`)

Generated SVGs (`assets/algorithms/*.svg`) and parity vector tests
(`test/parity_vectors.generated.test.ts`) are committed in this repository, so **day-to-day web
development and builds do not require initializing the `common/` submodule** (`--recurse-submodules`
is optional).

To regenerate or check generated files after updating `common/`:

```bash
git submodule update --init common
(cd common && bun install --frozen-lockfile)
(cd common && bun run codegen:algorithms -- --web-dir ..)
(cd common && bun run codegen:parity -- --web-dir ..)
```
