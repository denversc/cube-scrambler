import { describe, expect, it } from "bun:test";

import {
  bumpPatchDevVersion,
  formatReleaseNotes,
  parseCliArguments,
  stripDevSuffix,
  updatePackageJsonVersion,
} from "./release";

describe("stripDevSuffix", () => {
  it("strips -dev from a semver version", () => {
    expect(stripDevSuffix("1.2.5-dev")).toBe("1.2.5");
  });

  it("strips -dev with trailing digits from a semver version", () => {
    expect(stripDevSuffix("1.2.3-dev456")).toBe("1.2.3");
  });

  it("uses an explicit override version when provided", () => {
    expect(stripDevSuffix("1.2.5-dev", "1.3.0")).toBe("1.3.0");
  });

  it("rejects an invalid override version", () => {
    expect(() => stripDevSuffix("1.2.5-dev", "1.3.0-dev")).toThrow(
      "override --version must be strict X.Y.Z",
    );
  });
});

describe("bumpPatchDevVersion", () => {
  it("increments patch and appends -dev", () => {
    expect(bumpPatchDevVersion("1.2.5")).toBe("1.2.6-dev");
  });

  it("throws if current version still has a -dev suffix", () => {
    expect(() => bumpPatchDevVersion("1.2.5-dev")).toThrow(
      "expected non-dev release version X.Y.Z before bumping",
    );
  });
});

describe("updatePackageJsonVersion", () => {
  it("replaces only the version line while preserving formatting", () => {
    const input =
      '{\n  "name": "cube-scrambler",\n  "version": "1.2.5-dev",\n  "private": true\n}\n';
    const expected =
      '{\n  "name": "cube-scrambler",\n  "version": "1.2.5",\n  "private": true\n}\n';
    expect(updatePackageJsonVersion(input, "1.2.5")).toBe(expected);
  });
});

describe("formatReleaseNotes", () => {
  it("removes workflow preamble, renames What's Changed to Changes, and formats Full Changelog", () => {
    const raw = [
      "- **Commit**: `abc123`",
      "- **Version**: `1.2.5` (versionCode `1002005`)",
      "- **Release APK**: `cube-scrambler-v1.2.5-release.apk`",
      "",
      "## What's Changed",
      "* First change by @denversc in https://github.com/denversc/cube-scrambler/pull/30",
      "* Second change by @denversc in https://github.com/denversc/cube-scrambler/pull/31",
      "",
      "**Full Changelog**: https://github.com/denversc/cube-scrambler/compare/v1.2.4...v1.2.5",
      "",
    ].join("\n");

    const expected = [
      "## Changes",
      "* First change by @denversc in https://github.com/denversc/cube-scrambler/pull/30",
      "* Second change by @denversc in https://github.com/denversc/cube-scrambler/pull/31",
      "",
      "## Full Changelog",
      "https://github.com/denversc/cube-scrambler/compare/v1.2.4...v1.2.5",
    ].join("\n");

    expect(formatReleaseNotes(raw, "v1.2.4", "v1.2.5")).toBe(expected);
  });

  it("handles already-cleaned release notes idempotently", () => {
    const cleaned = [
      "## Changes",
      "* Fix something by @denversc in https://github.com/denversc/cube-scrambler/pull/35",
      "",
      "## Full Changelog",
      "https://github.com/denversc/cube-scrambler/compare/v1.2.4...v1.2.5",
    ].join("\n");

    expect(formatReleaseNotes(cleaned, "v1.2.4", "v1.2.5")).toBe(cleaned);
  });
});

describe("parseCliArguments", () => {
  it("parses strip_version_dev_suffix with --version and --dry-run", () => {
    expect(
      parseCliArguments(["strip_version_dev_suffix", "--version", "1.3.0", "--dry-run"]),
    ).toEqual({
      dryRun: true,
      kind: "run",
      prevTag: undefined,
      subcommand: "strip_version_dev_suffix",
      tag: undefined,
      targetVersion: "1.3.0",
    });
  });

  it("parses clean_release_notes with --tag and --prev-tag", () => {
    expect(
      parseCliArguments(["clean_release_notes", "--tag", "v1.2.5", "--prev-tag", "v1.2.4"]),
    ).toEqual({
      dryRun: false,
      kind: "run",
      prevTag: "v1.2.4",
      subcommand: "clean_release_notes",
      tag: "v1.2.5",
      targetVersion: undefined,
    });
  });
});
