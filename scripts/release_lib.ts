// Pure, runtime-agnostic helpers for cube-scrambler's release CLI.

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
