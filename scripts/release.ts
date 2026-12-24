// Deterministic CLI for mutating release steps in cube-scrambler.
// Used by the `release` agent skill so version edits, PR creation, and release-note
// cleanup are reproducible and testable.
//
// Usage:
//   bun scripts/release.ts strip_version_dev_suffix [--version X.Y.Z] [--dry-run]
//   bun scripts/release.ts clean_release_notes [--tag vX.Y.Z] [--prev-tag vA.B.C] [--dry-run]
//   bun scripts/release.ts bump_next_dev_version [--dry-run]

import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";

const SUBCOMMANDS = [
  "bump_next_dev_version",
  "clean_release_notes",
  "strip_version_dev_suffix",
] as const;

const USAGE = [
  "Usage:",
  "  bun scripts/release.ts strip_version_dev_suffix [--version X.Y.Z] [--dry-run]",
  "  bun scripts/release.ts clean_release_notes [--tag vX.Y.Z] [--prev-tag vA.B.C] [--dry-run]",
  "  bun scripts/release.ts bump_next_dev_version [--dry-run]",
].join("\n");

const SEMVER_PATTERN = /^(?<major>\d+)\.(?<minor>\d+)\.(?<patch>\d+)(?<dev>-dev\d*)?$/v;
const STRICT_SEMVER_PATTERN = /^(?<major>\d+)\.(?<minor>\d+)\.(?<patch>\d+)$/v;
const VERSION_LINE_PATTERN = /^(\s*"version":\s*)"[^"]+"(,?\r?)$/mv;
const CHANGES_HEADING_PATTERN = /^##\s+(?:What's Changed|Changes)\s*$/mv;
const FULL_CHANGELOG_LINE_PATTERN =
  /^\*\*Full Changelog\*\*:\s*(?<url>https:\/\/\S+)\s*$|^##\s+Full Changelog\s*\r?\n(?<bareUrl>https:\/\/\S+)\s*$/mv;

export interface ParsedSemver {
  isDevelopment: boolean;
  major: number;
  minor: number;
  patch: number;
  raw: string;
}

export interface PrStepResult {
  branch: string;
  dryRun: boolean;
  newVersion: string;
  previousVersion: string;
  prNumber: number | null;
  prUrl: string | null;
  title: string;
}

export interface CleanReleaseNotesResult {
  dryRun: boolean;
  notes: string;
  prevTag: string;
  tag: string;
}

type Subcommand = (typeof SUBCOMMANDS)[number];

type ParsedCli =
  | {
      dryRun: boolean;
      kind: "run";
      prevTag: string | undefined;
      subcommand: Subcommand;
      tag: string | undefined;
      targetVersion: string | undefined;
    }
  | { kind: "error" }
  | { kind: "help" };

export function parseSemver(version: string): ParsedSemver {
  const match = SEMVER_PATTERN.exec(version);
  if (!match?.groups) {
    throw new Error(`expected semver X.Y.Z or X.Y.Z-dev[N]; got: ${version} [err2n8kp4m]`);
  }
  return {
    isDevelopment: match.groups["dev"] !== undefined,
    major: Number(match.groups["major"]),
    minor: Number(match.groups["minor"]),
    patch: Number(match.groups["patch"]),
    raw: version,
  };
}

export function stripDevSuffix(currentVersion: string, overrideVersion?: string): string {
  const parsed = parseSemver(currentVersion);
  if (overrideVersion !== undefined) {
    if (!STRICT_SEMVER_PATTERN.test(overrideVersion)) {
      throw new Error(
        `override --version must be strict X.Y.Z; got: ${overrideVersion} [err5t3wx9q]`,
      );
    }
    return overrideVersion;
  }
  return `${parsed.major}.${parsed.minor}.${parsed.patch}`;
}

export function bumpPatchDevVersion(currentVersion: string): string {
  const parsed = parseSemver(currentVersion);
  if (parsed.isDevelopment) {
    throw new Error(
      `expected non-dev release version X.Y.Z before bumping; got: ${currentVersion} [err8r4vm2c]`,
    );
  }
  return `${parsed.major}.${parsed.minor}.${parsed.patch + 1}-dev`;
}

export function updatePackageJsonVersion(rawContent: string, newVersion: string): string {
  if (!VERSION_LINE_PATTERN.test(rawContent)) {
    throw new Error('could not locate "version" field in package.json [err6k9qp1z]');
  }
  return rawContent.replace(VERSION_LINE_PATTERN, `$1"${newVersion}"$2`);
}

export function formatReleaseNotes(
  rawBody: string,
  prevTag: string,
  tag: string,
  repositorySlug = "denversc/cube-scrambler",
): string {
  const normalized = rawBody.replaceAll("\r\n", "\n");
  const headingMatch = CHANGES_HEADING_PATTERN.exec(normalized);
  if (headingMatch?.index === undefined) {
    throw new Error(
      'could not find "## What\'s Changed" or "## Changes" section in release notes [err9w2jf5v]',
    );
  }

  const afterHeading = normalized.slice(headingMatch.index + headingMatch[0].length);
  const changelogMatch = FULL_CHANGELOG_LINE_PATTERN.exec(afterHeading);

  const rawBulletsSection =
    changelogMatch?.index === undefined
      ? afterHeading
      : afterHeading.slice(0, changelogMatch.index);

  const bulletLines = rawBulletsSection
    .split("\n")
    .map(line => line.trimEnd())
    .filter(line => line.length > 0);

  if (bulletLines.length === 0) {
    throw new Error("no change bullet points found in release notes [err4c7hn8d]");
  }

  const compareUrl =
    changelogMatch?.groups?.["url"] ??
    changelogMatch?.groups?.["bareUrl"] ??
    `https://github.com/${repositorySlug}/compare/${prevTag}...${tag}`;

  return ["## Changes", ...bulletLines, "", "## Full Changelog", compareUrl].join("\n");
}

export function parseCliArguments(argv: string[] = Bun.argv.slice(2)): ParsedCli {
  let positionals: string[];
  let values: {
    "dry-run"?: boolean | undefined;
    help?: boolean | undefined;
    "prev-tag"?: string | undefined;
    tag?: string | undefined;
    version?: string | undefined;
  };

  try {
    ({ positionals, values } = parseArgs({
      allowPositionals: true,
      args: argv,
      options: {
        "dry-run": { type: "boolean" },
        help: { short: "h", type: "boolean" },
        "prev-tag": { type: "string" },
        tag: { type: "string" },
        version: { type: "string" },
      },
      strict: true,
    }));
  } catch (error) {
    const message = Error.isError(error) ? error.message : String(error);
    console.error(`Error: ${message}`);
    console.error("Run with -h for help.");
    return { kind: "error" };
  }

  if (values.help === true) {
    return { kind: "help" };
  }

  if (positionals.length === 0) {
    console.error("Error: a subcommand must be specified");
    console.error("Run with -h for help.");
    return { kind: "error" };
  }

  if (positionals.length > 1) {
    console.error(`Error: unexpected argument: ${positionals[1]}`);
    console.error("Run with -h for help.");
    return { kind: "error" };
  }

  const subcommand = positionals[0]!;
  if (!SUBCOMMANDS.includes(subcommand as Subcommand)) {
    console.error(`Error: invalid subcommand: ${subcommand}`);
    console.error(`Valid subcommands: ${SUBCOMMANDS.join(", ")}`);
    return { kind: "error" };
  }

  return {
    dryRun: values["dry-run"] ?? false,
    kind: "run",
    prevTag: values["prev-tag"],
    subcommand: subcommand as Subcommand,
    tag: values.tag,
    targetVersion: values.version,
  };
}

async function runCommand(command: string[], options: { cwd?: string } = {}): Promise<string> {
  const subprocess = Bun.spawn(
    command,
    options.cwd === undefined
      ? { stderr: "pipe", stdout: "pipe" }
      : { cwd: options.cwd, stderr: "pipe", stdout: "pipe" },
  );

  const [exitCode, stdoutText, stderrText] = await Promise.all([
    subprocess.exited,
    new Response(subprocess.stdout).text(),
    new Response(subprocess.stderr).text(),
  ]);

  if (exitCode !== 0) {
    const detail = stderrText.trim() || stdoutText.trim();
    throw new Error(
      `command failed (${exitCode}): ${command.join(" ")}${detail ? `\n${detail}` : ""} [err1b6zt3y]`,
    );
  }

  return stdoutText.trim();
}

async function withOriginMainWorktree<T>(
  branchName: string,
  dryRun: boolean,
  callback: (worktreeDir: string) => Promise<T>,
): Promise<T> {
  await runCommand(["git", "fetch", "origin", "main"]);

  if (dryRun) {
    const tempDir = await mkdtemp(path.join(tmpdir(), "cube-scrambler-dry-run-"));
    try {
      const originPackageJson = await runCommand(["git", "show", "origin/main:package.json"]);
      await Bun.write(path.join(tempDir, "package.json"), originPackageJson);
      return await callback(tempDir);
    } finally {
      await rm(tempDir, { force: true, recursive: true });
    }
  }

  const worktreeDir = await mkdtemp(path.join(tmpdir(), "cube-scrambler-release-"));
  await runCommand([
    "git",
    "worktree",
    "add",
    "--no-track",
    "-b",
    branchName,
    worktreeDir,
    "origin/main",
  ]);
  try {
    return await callback(worktreeDir);
  } finally {
    try {
      await runCommand(["git", "worktree", "remove", "--force", worktreeDir]);
    } catch {
      await rm(worktreeDir, { force: true, recursive: true });
    }
  }
}

async function runVersionPrStep(options: {
  branchPrefix: string;
  computeNewVersion: (previousVersion: string) => string;
  dryRun: boolean;
}): Promise<PrStepResult> {
  await runCommand(["git", "fetch", "origin", "main"]);
  const originPackageJson = await runCommand(["git", "show", "origin/main:package.json"]);
  const parsedPackage = JSON.parse(originPackageJson) as { version?: unknown };
  if (typeof parsedPackage.version !== "string") {
    throw new TypeError("missing string version in origin/main:package.json [err2p9xy7k]");
  }

  const previousVersion = parsedPackage.version;
  const newVersion = options.computeNewVersion(previousVersion);
  const branch = `${options.branchPrefix}${newVersion.replaceAll(/[.\-]/gv, "_")}`;
  const title = `package.json: change version to ${newVersion} (was ${previousVersion})`;

  if (options.dryRun) {
    updatePackageJsonVersion(originPackageJson, newVersion);
    return {
      branch,
      dryRun: true,
      newVersion,
      previousVersion,
      prNumber: null,
      prUrl: null,
      title,
    };
  }

  return withOriginMainWorktree(branch, false, async worktreeDir => {
    const packageJsonPath = path.join(worktreeDir, "package.json");
    const rawContent = await Bun.file(packageJsonPath).text();
    const updatedContent = updatePackageJsonVersion(rawContent, newVersion);
    await Bun.write(packageJsonPath, updatedContent);

    await runCommand(["git", "add", "package.json"], { cwd: worktreeDir });
    await runCommand(["git", "commit", "-m", title], { cwd: worktreeDir });
    await runCommand(["git", "push", "-u", "origin", `${branch}:${branch}`], { cwd: worktreeDir });

    const prUrl = await runCommand(
      ["gh", "pr", "create", "--base", "main", "--head", branch, "--title", title, "--body", ""],
      { cwd: worktreeDir },
    );

    const prNumberText = await runCommand(
      ["gh", "pr", "view", prUrl, "--json", "number", "--jq", ".number"],
      { cwd: worktreeDir },
    );

    return {
      branch,
      dryRun: false,
      newVersion,
      previousVersion,
      prNumber: Number(prNumberText),
      prUrl,
      title,
    };
  });
}

async function resolveDraftTagAndPrevTag(
  explicitTag: string | undefined,
  explicitPrevTag: string | undefined,
): Promise<{ prevTag: string; tag: string }> {
  const releasesJson = await runCommand([
    "gh",
    "release",
    "list",
    "--limit",
    "10",
    "--json",
    "tagName,isDraft",
  ]);
  const releases = JSON.parse(releasesJson) as { isDraft: boolean; tagName: string }[];

  const tag =
    explicitTag ??
    releases.find(release => release.isDraft)?.tagName ??
    (() => {
      throw new Error("no draft release found; pass --tag explicitly [err7m3qr2s]");
    })();

  const prevTag =
    explicitPrevTag ??
    releases.find(release => !release.isDraft && release.tagName !== tag)?.tagName ??
    (() => {
      throw new Error(
        "no previous published release found; pass --prev-tag explicitly [err5v9nt4w]",
      );
    })();

  return { prevTag, tag };
}

async function runCleanReleaseNotes(options: {
  dryRun: boolean;
  prevTag: string | undefined;
  tag: string | undefined;
}): Promise<CleanReleaseNotesResult> {
  const { prevTag, tag } = await resolveDraftTagAndPrevTag(options.tag, options.prevTag);
  const rawBody = await runCommand([
    "gh",
    "release",
    "view",
    tag,
    "--json",
    "body",
    "--jq",
    ".body",
  ]);
  const notes = formatReleaseNotes(rawBody, prevTag, tag);

  if (!options.dryRun) {
    const tempDir = await mkdtemp(path.join(tmpdir(), "cube-scrambler-notes-"));
    try {
      const notesFile = path.join(tempDir, "release-notes.md");
      await Bun.write(notesFile, notes);
      await runCommand(["gh", "release", "edit", tag, "--notes-file", notesFile]);
    } finally {
      await rm(tempDir, { force: true, recursive: true });
    }
  }

  return {
    dryRun: options.dryRun,
    notes,
    prevTag,
    tag,
  };
}

async function main(): Promise<void> {
  const parsed = parseCliArguments();

  if (parsed.kind === "help") {
    console.log(USAGE);
    return;
  }

  if (parsed.kind === "error") {
    process.exitCode = 2;
    return;
  }

  let result: CleanReleaseNotesResult | PrStepResult;
  switch (parsed.subcommand) {
    case "strip_version_dev_suffix": {
      result = await runVersionPrStep({
        branchPrefix: "package_json_version_",
        computeNewVersion: prev => stripDevSuffix(prev, parsed.targetVersion),
        dryRun: parsed.dryRun,
      });
      break;
    }
    case "bump_next_dev_version": {
      result = await runVersionPrStep({
        branchPrefix: "package_json_version_",
        computeNewVersion: bumpPatchDevVersion,
        dryRun: parsed.dryRun,
      });
      break;
    }
    case "clean_release_notes": {
      result = await runCleanReleaseNotes({
        dryRun: parsed.dryRun,
        prevTag: parsed.prevTag,
        tag: parsed.tag,
      });
      break;
    }
    // no default
  }

  console.log(JSON.stringify(result, null, 2));
}

if (import.meta.main) {
  await main();
}
