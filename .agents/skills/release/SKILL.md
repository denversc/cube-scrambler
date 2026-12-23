---
name: release
description: >-
  Executes the end-to-end GitHub release process for cube-scrambler using scripts/release.ts for
  deterministic mutations and agent orchestration for polling, workflow dispatch, and
  human-in-the-loop publishing. Use when the user asks to perform a release or invokes /release.
---

# Cube Scrambler GitHub Release

Runs the unified Android + Web release process against `origin/main`, delegating deterministic
`package.json` edits, PR creation, and release-note formatting to `scripts/release.ts`.

## Conventions & Guardrails

- **Merge Policy**: This repository uses squash-merge only (`gh pr merge <pr> --squash`) and
  auto-deletes head branches.
- **Polling Cadence**: Poll both PR checks and workflow runs every **2 minutes** (`120` seconds via
  the `schedule` tool).
- **Workflow Failure Policy (`StopAndReport`)**: If `release.yml` or `gh-pages.yml` fails
  (`conclusion != "success"`), stop immediately, report the failed job/logs and run URL to the user,
  and wait for instructions.

---

## Procedure

### 1. Strip `-dev` Suffix from `package.json` via PR

1.  Run `scripts/release.ts` (passing `--version X.Y.Z` only if the user explicitly requested a
    non-patch target version):
    ```bash
    bun scripts/release.ts strip_version_dev_suffix
    ```
    The script outputs JSON with `previousVersion`, `newVersion`, `branch`, `title`, `prNumber`, and
    `prUrl`.
2.  Poll the PR's GitHub Actions checks every **2 minutes** (following the `poll-pr-actions`
    workflow) until all checks pass, then squash-merge:
    ```bash
    gh pr merge <prNumber> --squash
    ```
3.  Capture the full 40-character merge commit SHA on `origin/main`:
    ```bash
    gh pr view <prNumber> --json mergeCommit --jq '.mergeCommit.oid'
    ```

### 2. Run and Poll `release.yml`

1.  Dispatch `.github/workflows/release.yml` from `main` with the 40-character merge commit SHA:
    ```bash
    gh workflow run release.yml --ref main -f commit=<SHA>
    ```
2.  Locate the dispatched run ID
    (`gh run list --workflow release.yml --branch main --limit 5 --json databaseId,headSha,status,createdAt`)
    and poll every **2 minutes** until `status == "completed"`.
3.  If `conclusion != "success"`, stop and report (`StopAndReport`).

### 3. Clean Up Draft Release Notes and Publish (Human-in-the-Loop)

1.  Run `scripts/release.ts` to reformat the draft release notes (`## Changes` +
    `## Full Changelog`):
    ```bash
    bun scripts/release.ts clean_release_notes --tag v<newVersion>
    ```
2.  Instruct the user to browse to `https://github.com/denversc/cube-scrambler/releases` and publish
    the draft release.
3.  Wait for the user's confirmation that the release has been published.
4.  Verify that the release is published (`isDraft == false`):
    ```bash
    gh release view v<newVersion> --json isDraft,url
    ```

### 4. Deploy Web App via `gh-pages.yml`

1.  Dispatch `.github/workflows/gh-pages.yml` from `main` with the **same** 40-character release
    commit SHA from Step 1/2:
    ```bash
    gh workflow run gh-pages.yml --ref main -f commit=<SHA>
    ```
2.  Locate the dispatched run ID and poll every **2 minutes** until `status == "completed"`.
3.  If `conclusion != "success"`, stop and report (`StopAndReport`).
4.  Once complete, share the live URL with the user to test it out:
    `https://denversc.github.io/cube-scrambler/`

### 5. Bump `package.json` to Next `-dev` Version via PR

1.  Run `scripts/release.ts` to create the patch-bump `-dev` PR (`<X.Y.(Z+1)-dev>`):
    ```bash
    bun scripts/release.ts bump_next_dev_version
    ```
2.  Poll the PR's GitHub Actions checks every **2 minutes** (following the `poll-pr-actions`
    workflow) until all checks pass, then squash-merge:
    ```bash
    gh pr merge <prNumber> --squash
    ```
