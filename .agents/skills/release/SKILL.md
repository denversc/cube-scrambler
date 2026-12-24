---
name: release
description: >-
  Executes the end-to-end web release process for cube-scrambler using scripts/release.ts for
  deterministic mutations and agent orchestration for pre-flight confirmation, checklist tracking,
  PR polling, and GitHub Pages deployment via gh-pages.yml. Use when the user asks to perform a
  release or invokes /release.
---

# Cube Scrambler Web Release

Runs the web release process against `origin/main`, delegating deterministic `package.json` edits
and PR creation to `scripts/release.ts`, deploying to GitHub Pages via `gh-pages.yml`, and tracking
progress in a checklist artifact.

## Conventions & Guardrails

- **Version Source of Truth**: `"version"` in `package.json`.
- **Merge Policy**: This repository uses squash-merge only (`gh pr merge <pr> --squash`) and
  auto-deletes head branches.
- **Polling Cadence**: Poll both PR checks and workflow runs every **2 minutes** (`120` seconds via
  the `schedule` tool) until completion.
- **Version-Bump PR Lifecycle**: Delegate branch/worktree creation, `package.json` editing,
  committing, pushing, and PR creation to `scripts/release.ts` (which uses a temporary worktree
  branched from `origin/main` with `--no-track`, pushes explicitly via `${branch}:${branch}` so
  `push.default=upstream` cannot target `main`, and removes the worktree afterward). Poll the PR's
  GitHub Actions checks every **2 minutes** (following the `poll-pr-actions` workflow) until all
  checks pass (applying `StopAndReport` if any check fails or is cancelled), squash-merge
  (`gh pr merge <prNumber> --squash`), delete the local branch if it still exists, and record the
  outcome in the checklist artifact.
- **Failure Policy (`StopAndReport`)**: If `gh-pages.yml` fails (`conclusion != "success"`) or any
  PR check in Step 2 or Step 4 fails or is cancelled, update the checklist artifact with the failure
  status and run/PR URL, stop immediately, report the failed job/check/logs and URL to the user, and
  wait for instructions.

---

## Procedure

### 1. Present Pre-Flight Checklist and Confirm

Before creating any branch, editing any file, opening any PR, or dispatching any workflow:

1.  Fetch `origin/main` (read-only) and read `"version"` from `origin/main:package.json`.
2.  Resolve the target release version `X.Y.Z` (explicit user override if provided, otherwise strip
    `-dev` from the current version), whether Step 2 will run or be skipped (skip if `origin/main`
    already matches the exact strict `X.Y.Z`), and the post-release `X.Y.(Z+1)-dev` version.
3.  Present a Markdown checklist in chat covering all tasks with those concrete values: current and
    target versions, whether Step 2's PR will run or be skipped, dispatching and polling
    `gh-pages.yml`, sharing the live URL `https://denversc.github.io/cube-scrambler/` with the user,
    and bumping to `X.Y.(Z+1)-dev`.
4.  Wait for the user's explicit confirmation before starting Step 2.
5.  Once confirmed, create a Markdown checklist artifact whose filename includes the release version
    (e.g., `release-v<X.Y.Z>-checklist.md`) and keep it updated as each step starts and completes,
    recording key details (PR URLs, the 40-char merge commit SHA, and the `gh-pages.yml` run URL).

### 2. Strip `-dev` Suffix from `package.json` via PR

Follow the **Version-Bump PR Lifecycle** to strip `-dev` (or set the explicit override version):

1.  Run `scripts/release.ts` (passing `--version X.Y.Z` only if the user explicitly requested a
    non-patch target version):
    ```bash
    bun scripts/release.ts strip_version_dev_suffix
    ```
    The script opens a PR from `package_json_version_<newVersion>` (replacing `.` and `-` with `_`,
    title `package.json: change version to <newVersion> (was <previousVersion>)`, empty body) and
    outputs JSON with `previousVersion`, `newVersion`, `branch`, `title`, `prNumber`, and `prUrl`.
2.  Poll checks every **2 minutes** until all pass (following `StopAndReport` on failure or
    cancellation), then squash-merge:
    ```bash
    gh pr merge <prNumber> --squash
    ```
3.  Capture the full 40-character merge commit SHA on `origin/main`:
    ```bash
    gh pr view <prNumber> --json mergeCommit --jq '.mergeCommit.oid'
    ```
4.  Mark Step 2 done in the checklist artifact with the PR URL and merge commit SHA.

_(If `origin/main` already has the exact target strict `X.Y.Z`, skip the PR, capture the current
40-character `origin/main` commit SHA with `git rev-parse origin/main`, and mark Step 2 skipped in
the checklist artifact.)_

### 3. Deploy Web App via `gh-pages.yml`

1.  Dispatch `.github/workflows/gh-pages.yml` from `main` with the 40-character commit SHA from Step
    2:
    ```bash
    gh workflow run gh-pages.yml --ref main -f commit=<SHA>
    ```
2.  Locate the dispatched run ID and poll every **2 minutes** until `status == "completed"`.
3.  If `conclusion != "success"`, follow `StopAndReport`.
4.  Once successful, mark Step 3 done in the checklist artifact with the run URL, and share the live
    URL with the user to test it out: `https://denversc.github.io/cube-scrambler/`.

### 4. Bump `package.json` to Next `-dev` Version via PR

Follow the **Version-Bump PR Lifecycle** to bump to `<X.Y.(Z+1)>-dev`:

1.  Run `scripts/release.ts`:
    ```bash
    bun scripts/release.ts bump_next_dev_version
    ```
    The script opens a PR from `package_json_version_<newVersion>` (replacing `.` and `-` with `_`,
    title `package.json: change version to <newVersion> (was <previousVersion>)`, empty body) and
    outputs JSON with `previousVersion`, `newVersion`, `branch`, `title`, `prNumber`, and `prUrl`.
2.  Poll checks every **2 minutes** until all pass (following `StopAndReport` on failure or
    cancellation), then squash-merge:
    ```bash
    gh pr merge <prNumber> --squash
    ```
3.  Mark Step 4 done in the checklist artifact with the PR URL.
