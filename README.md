# cube-scrambler

A 3×3 Rubik's Cube scrambler, 2D net visualizer, move optimizer, and white-cross solver for Bun, web browsers, and Android (Capacitor).

**[Try it online →](https://denversc.github.io/cube-scrambler)**

## Install

```bash
bun install
```

## Run & Build

```bash
bun run start            # CLI: scramble, solve white cross, optimize, draw
bun run build:browser    # Bundle web app into build/browser
bun run build:capacitor  # Bundle Capacitor app into build/capacitor
bun run android:setup    # Add Android platform
bun run android:sync     # Sync build/capacitor to Android
bun run android:open     # Open Android project
```

## Tests & Checks

Tests use `vitest` imports and run natively under Bun or in headless Chrome via Vitest/WebdriverIO.

```bash
bun run test             # Bun test runner
bun run test:browser     # Headless Chrome via Vitest
bun run check            # Typecheck
bun run lint:check       # Lint check (use `lint` to fix)
bun run fmt:check        # Format check (use `fmt` to write)
```
