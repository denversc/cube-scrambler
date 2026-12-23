---
name: release
description: >-
  Executes the end-to-end GitHub release process for cube-scrambler: stripping
  the -dev suffix in package.json via PR, running and polling release.yml,
  cleaning up draft release notes for human publication, deploying the web app
  via gh-pages.yml, and bumping package.json to the next -dev version via PR.
  Use when the user asks to perform a release or invokes /release.
---

# Cube Scrambler GitHub Release

Runs the unified Android + Web release process end-to-end against `origin/main`.

## Conventions & Guardrails

*   **Worktree / Branch**: Always branch PRs from up-to-date `origin/main` (`git fetch origin main`).
*   **SSH Agent**: If `git push` requires the repo's local SSH agent rule, follow `.agents/rules/local-ssh.md`.
*   **Merge Policy**: This repository uses squash-merge only (`gh pr merge <pr> --squash`) and auto-deletes head branches.
*   **Polling Cadence**: Poll both PR checks and workflow runs every **2 minutes** (`120` seconds via the `schedule` tool).
*   **Workflow Failure Policy (`StopAndReport`)**: If `release.yml` or `gh-pages.yml` fails (`conclusion != "success"`), stop immediately, report the failed job/logs and run URL to the user, and wait for instructions.

---

## Procedure

### 1. Strip `-dev` Suffix from `package.json` via PR

1.  Read `"version"` from `package.json` on `origin/main`.
2.  Determine the target release version (`StripOrOverride`):
    *   Default: strip `-dev` and any trailing digits (matching `-dev[0-9]*$`, e.g., `1.2.3-dev456` -> `1.2.3`).
    *   Override: if the user explicitly specified a target version (e.g., a minor or major bump), use that `X.Y.Z` instead.
3.  Create a branch from `origin/main` named `package_json_version_<X>_<Y>_<Z>` (using underscores, e.g., `package_json_version_1_2_5`).
4.  Update `"version"` in `package.json` to `<X.Y.Z>`.
5.  Commit and push, then open a PR against `main` with an empty body and exact title/commit message:
    ```text
    package.json: change version to <X.Y.Z> (was <previous>)
    ```
6.  Poll PR GitHub Actions checks every **2 minutes** (following the `poll-pr-actions` workflow) until all checks pass, then squash-merge the PR:
    ```bash
    gh pr merge <pr-number> --squash
    ```
7.  Capture the full 40-character merge commit SHA on `origin/main`:
    ```bash
    gh pr view <pr-number> --json mergeCommit --jq '.mergeCommit.oid'
    ```

### 2. Run and Poll `release.yml`

1.  Dispatch `.github/workflows/release.yml` from `main` with the 40-character merge commit SHA:
    ```bash
    gh workflow run release.yml --ref main -f commit=<SHA>
    ```
2.  Locate the dispatched run ID (`gh run list --workflow release.yml --branch main --limit 5 --json databaseId,headSha,status,createdAt`) and poll every **2 minutes** until `status == "completed"`.
3.  If `conclusion != "success"`, stop and report (`StopAndReport`).

### 3. Clean Up Draft Release Notes and Publish (Human-in-the-Loop)

1.  Inspect the newly created draft release (`gh release list --limit 5`) and identify:
    *   The new draft tag `<tag>` (e.g., `v1.2.5`).
    *   The previous published tag `<prev-tag>` (e.g., `v1.2.4`).
2.  Read the generated draft body:
    ```bash
    gh release view <tag> --json body --jq '.body'
    ```
3.  Edit the draft release notes (`gh release edit <tag> --notes-file <file>`) to remove the workflow preamble/cruft and match this exact format:
    ```markdown
    ## Changes
    * <generated change bullet points>

    ## Full Changelog
    https://github.com/denversc/cube-scrambler/compare/<prev-tag>...<tag>
    ```
    Specifically:
    *   Remove the commit hash / version / APK / SHA-256 / cert preamble.
    *   Rename the generated changes heading (e.g., `## What's Changed`) to `## Changes`.
    *   Convert `**Full Changelog**: <url>` into a `## Full Changelog` heading with the bare compare URL on the next line.
4.  Instruct the user to browse to `https://github.com/denversc/cube-scrambler/releases` and publish the draft release.
5.  Wait for the user's confirmation that the release has been published.
6.  Verify that the release is published (`isDraft == false`):
    ```bash
    gh release view <tag> --json isDraft,url
    ```

### 4. Deploy Web App via `gh-pages.yml`

1.  Dispatch `.github/workflows/gh-pages.yml` from `main` with the **same** 40-character release commit SHA from Step 1/2:
    ```bash
    gh workflow run gh-pages.yml --ref main -f commit=<SHA>
    ```
2.  Locate the dispatched run ID and poll every **2 minutes** until `status == "completed"`.
3.  If `conclusion != "success"`, stop and report (`StopAndReport`).
4.  Once complete, share the live URL with the user to test it out:
    `https://denversc.github.io/cube-scrambler/`

### 5. Bump `package.json` to Next `-dev` Version via PR

1.  Fetch `origin/main` so the new branch starts from the latest `main`.
2.  Compute the next dev version by incrementing the patch component of `<X.Y.Z>` and appending `-dev`: `<X.Y.(Z+1)-dev>` (e.g., `1.2.5` -> `1.2.6-dev`).
3.  Create a branch from `origin/main` named `package_json_version_<X>_<Y>_<Z+1>_dev` (e.g., `package_json_version_1_2_6_dev`).
4.  Update `"version"` in `package.json` to `<X.Y.(Z+1)-dev>`.
5.  Commit and push, then open a PR against `main` with an empty body and exact title/commit message:
    ```text
    package.json: change version to <X.Y.(Z+1)-dev> (was <X.Y.Z>)
    ```
6.  Poll PR GitHub Actions checks every **2 minutes** until all checks pass, then squash-merge the PR:
    ```bash
    gh pr merge <pr-number> --squash
    ```
