# Milestone 3 Design Decisions — Scrambler Screen

> Overall migration decisions: [OverallDecisions.md](OverallDecisions.md) | Milestone 2 decisions: [Milestone2Decisions.md](Milestone2Decisions.md) | Plan: [ImplementationPlan.md](ImplementationPlan.md)

## Q1: Scale Control UI in Settings (`Moves` & `Cube`, reused for Algorithms in M4)

- **Decision**: **Hybrid**
- **Details**: Use a Material 3 `Slider` flanked by compact `−` / `+` nudge buttons plus an inline Reset-to-`100%` icon button (disabled when already at `100%`) and live `%` label. Reused across Scrambler (`Moves`, `Cube`) in Milestone 3 and Algorithms (`Cubes`, `Text`) in Milestone 4.

## Q2: Scale Step Granularity (`50%–200%`)

- **Decision**: **TwentyFive** (`25%` steps)
- **Details**: Both the `Slider` stops (`steps = 5` intermediate ticks → 7 stops: `50%, 75%, 100%, 125%, 150%, 175%, 200%`) and the `−` / `+` nudge buttons increment/decrement in `25%` steps, matching the web app's default step size.

## Q3: Reset to Defaults Safeguard

- **Decision**: **Undo**
- **Details**: Tapping **Reset to Defaults** immediately resets all persisted settings to defaults (preserving `lastScramble`) and shows a Material 3 Snackbar (`"Settings reset to defaults"`) with an `Undo` action that atomically restores the prior `AppSettings` snapshot.

## Q4: Scrambler Screen Layout (Portrait & Landscape)

- **Decision**: **Adaptive**
- **Details**: In portrait / compact width, show scrollable Scramble and Cube Net cards with a full-width **"Generate New Scramble"** button pinned cleanly above the bottom `NavigationBar`. In landscape / wide screens, use a two-pane side-by-side layout (Scramble + Generate CTA on the left, 2D Cube Net on the right).

## Q5: Large-Scale Overflow Handling (`>100%` up to `200%`)

- **Decision**: **Scroll**
- **Details**: Keep the 5-moves-per-row grid and exact scaled 4×3 cube net proportions; center content when it fits within the card and enable smooth horizontal scrolling inside the card whenever scaled content exceeds the card width.

## Q6: Copy Interaction & Feedback

- **Decision**: **IconOnly**
- **Details**: Dedicated Material 3 `IconButton` in the top-right of the Scramble card header (`Icons.Rounded.ContentCopy`, 48dp touch target, accessibility description `"Copy scramble"`). On tap, copies `Move.formatMoves(moves)` via `LocalClipboard` and smoothly transitions to a green-tinted `Icons.Rounded.Check` icon for `1.5 s` (resetting immediately if a new scramble is generated), pairing cleanly with Android API 37's system clipboard confirmation pill.

## Q7: 2D Cube Net Framing & Labeling

- **Decision**: **Card**
- **Details**: Render the unfolded 4×3 cube net (`Up` / `Left-Front-Right-Back` / `Down`, standard WCA White-Up / Green-Front orientation) inside a Material 3 card matching the Scramble card, with each 3×3 face on a dark plastic block (`#1F2328` light / `#090B0F` dark with subtle contrast border/elevation in Dark mode) and no text labels or orientation legend.

## Q8: Settings State Architecture

- **Decision**: **PerScreen**
- **Details**: Create dedicated `ScramblerViewModel` (scoped to the Scrambler destination) and `SettingsViewModel` (scoped to the Settings destination, owning the transient Reset/Undo snapshot and `IOException`-safe settings mutators), both instantiated via `AppContainer`'s manual `viewModelFactory`. Keeps `AppContainer` lean and scales cleanly to Milestones 4 and 5.
