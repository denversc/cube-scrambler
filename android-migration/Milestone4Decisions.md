# Milestone 4 Decisions — 2-Look OLL & PLL Algorithms Screen

> Parent decisions: [OverallDecisions.md](OverallDecisions.md) | [Milestone2Decisions.md](Milestone2Decisions.md) | [Milestone3Decisions.md](Milestone3Decisions.md) | Plan: [ImplementationPlan.md](ImplementationPlan.md)

## Guiding Platform Principle

- **Native Android / Material 3 Conventions First**: Parity with the web app is **not** a priority; idiomatic Android and Material 3 platform conventions take precedence throughout Milestone 4 and subsequent milestones.

## Question Log

### Q1 — Case Names in Algorithm Rows

- **Decision**: **DiagramOnly**
- **Details**: Show only the top-down cube diagram and trigger-chunk notation in each row for a clean, pattern-first reference list. Attach each case's conventional name (`Dot`, `Line`, `L-Shape`, `Sune`, `Antisune`, `H`, `Pi`, `L`, `T`, `U`, `T-Perm`, `Y-Perm`, `Ua-Perm`, `Ub-Perm`, `H-Perm`, `Z-Perm`) as TalkBack `contentDescription` on the diagram for accessibility.

### Q2 — Swipeable OLL / PLL Tab Switcher

- **Decision**: **SwipeTabs** (with **required** left/right horizontal swipe)
- **Details**: Use a Material 3 `PrimaryTabRow` (`2-Look OLL` | `2-Look PLL`) with a continuous sliding underline indicator synced to a `HorizontalPager`, so users can either tap tabs or swipe left/right between OLL and PLL.

### Q3 — Active OLL / PLL Tab Persistence

- **Decision**: **Session**
- **Details**: Keep the active tab in Compose saved session state (`rememberPagerState`, which is `rememberSaveable`-backed) so it survives rotation, visiting Settings, and switching bottom-nav tabs (`saveState = true` / `restoreState = true`), while starting fresh on `2-Look OLL` on a cold app launch. No new DataStore preference is added.

### Q4 — Section Container Framing

- **Decision**: **PerStep**
- **Details**: Wrap each collapsible step (`Step 1: Edges`, `Step 2: Corners`, `Step 1: Corners`, `Step 2: Edges`) in its own Material 3 `OutlinedCard`, matching the visual language established on the Scrambler screen. Collapsing a section smoothly shrinks its card down to the clickable header bar via `AnimatedVisibility`, with persisted collapse flags in DataStore.

### Q5 — Large-Scale Row Overflow (with Swipeable Tabs)

- **Decision**: **Stack**
- **Details**: Measure each row's widest trigger chunk against the available side-by-side width (`cardInnerWidth - cubeSize - gap`). When side-by-side layout cannot fit the widest chunk, automatically switch that row to a stacked vertical layout (diagram above, trigger chunks across the full card width below). This preserves trigger-chunk boundaries cleanly and avoids inner horizontal scrolling that would conflict with `HorizontalPager` left/right swiping. Only if a single chunk alone exceeds the entire card width does text wrap naturally.

### Q6 — Landscape / Wide-Screen Layout

- **Decision**: **SingleColumn**
- **Details**: Keep a single vertically scrollable column per pager page, centered with a comfortable maximum width (`640.dp`) on wide/landscape displays so unequal step lengths (e.g., 3 vs 7 OLL cases) and high scale settings stay well-proportioned without prematurely stacking rows.

### Q7 — Algorithm Row Interaction

- **Decision**: **ReadOnly**
- **Details**: Keep algorithm rows strictly read-only with no tap, long-press, or per-row copy controls, avoiding accidental triggers or ripple clutter while scrolling and swiping between OLL and PLL tabs.
