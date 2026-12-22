// Small CLI that reads `version` from a `package.json` file and prints semver parts or the Android versionCode.
// Used by CI and release workflows so they don't duplicate brittle shell parsing logic.
//
// How to use it:
// Pass the path to `package.json` and the field you want, for example:
//   bun scripts/version.ts package.json version       # 1.2.0
//   bun scripts/version.ts package.json tag           # v1.2.0
//   bun scripts/version.ts package.json major         # 1
//   bun scripts/version.ts package.json minor         # 2
//   bun scripts/version.ts package.json patch         # 0
//   bun scripts/version.ts package.json version-code  # 1002000
//
// How versionCode is computed:
// `major * 1_000_000 + minor * 1_000 + patch` (base-1000 encoding), so `minor` and `patch`
// must each be less than 1000 to avoid collisions.
// If `version` ends with the `-dev` suffix (the only supported suffix), versionCode is `999999999`.
// Pass `--forbid-dev` to fail with exit code 2 if the version has the `-dev` suffix (used by releases).

/* eslint-disable perfectionist/sort-modules */
import { parseArgs } from "node:util";

const VALID_FIELDS = ["major", "minor", "patch", "tag", "version", "version-code"] as const;
const USAGE = `Usage: bun scripts/version.ts [--forbid-dev] <package.json-path> <${VALID_FIELDS.join("|")}>`;

async function main(): Promise<void> {
  const parsedArguments = parseCliArguments();

  if (parsedArguments.kind === "help") {
    console.log(USAGE);
    return;
  }

  if (parsedArguments.kind === "error") {
    process.exitCode = 2;
    return;
  }

  const info = await readVersionInfo(parsedArguments.packageJsonPath);
  if (parsedArguments.forbidDevelopment && info.isDevelopment) {
    console.error(`Error: development version is forbidden: ${info.version}`);
    process.exitCode = 2;
    return;
  }

  const value = getFieldValue(info, parsedArguments.field);
  console.log(value);
}

function parseCliArguments(): ParsedArguments {
  let positionals: string[];
  let values: { "forbid-dev"?: boolean | undefined; help?: boolean | undefined };
  try {
    ({ positionals, values } = parseArgs({
      allowPositionals: true,
      options: {
        "forbid-dev": {
          type: "boolean",
        },
        help: {
          short: "h",
          type: "boolean",
        },
      },
      strict: true,
    }));
  } catch (error) {
    const message = Error.isError(error) ? error.message : String(error);
    console.error(`Error: ${message}`);
    console.error("Run with -h for help.");
    return { kind: "error" };
  }

  if (values.help) {
    return { kind: "help" };
  }

  if (positionals.length === 0) {
    console.error("Error: path to package.json must be specified");
    console.error("Run with -h for help.");
    return { kind: "error" };
  }

  if (positionals.length === 1) {
    console.error("Error: a field must be specified");
    console.error("Run with -h for help.");
    return { kind: "error" };
  }

  if (positionals.length > 2) {
    console.error(`Error: unexpected argument: ${positionals[2]}`);
    console.error("Run with -h for help.");
    return { kind: "error" };
  }

  const packageJsonPath = positionals[0]!;
  const field = positionals[1]!;
  if (!VALID_FIELDS.includes(field as Field)) {
    console.error(`Error: invalid field: ${field}`);
    console.error(`Valid fields: ${VALID_FIELDS.join(", ")}`);
    return { kind: "error" };
  }

  return {
    field: field as Field,
    forbidDevelopment: values["forbid-dev"] ?? false,
    kind: "field",
    packageJsonPath,
  };
}

async function readVersionInfo(packageJsonPath: string): Promise<VersionInfo> {
  const packageJson: unknown = await Bun.file(packageJsonPath).json();
  if (
    typeof packageJson !== "object" ||
    packageJson === null ||
    !("version" in packageJson) ||
    typeof packageJson.version !== "string"
  ) {
    throw new Error(`missing or invalid version in ${packageJsonPath} [err4m9vk2p]`);
  }

  const version = packageJson.version;
  const match = /^(?<major>\d+)\.(?<minor>\d+)\.(?<patch>\d+)(?<dev>-dev)?$/v.exec(version);
  if (!match?.groups) {
    throw new Error(
      `expected semver X.Y.Z or X.Y.Z-dev in ${packageJsonPath}; got: ${version} [err7p2qk9x]`,
    );
  }

  const major = Number(match.groups["major"]);
  const minor = Number(match.groups["minor"]);
  const patch = Number(match.groups["patch"]);

  if (minor >= 1000 || patch >= 1000) {
    throw new Error(
      `minor and patch versions must be < 1000 for base-1000 versionCode; got: ${version} [err3x8wn4r]`,
    );
  }

  const isDevelopment = match.groups["dev"] !== undefined;

  return {
    isDevelopment,
    major,
    minor,
    patch,
    tag: `v${version}`,
    version,
    versionCode: isDevelopment ? 999_999_999 : major * 1_000_000 + minor * 1_000 + patch,
  };
}

function getFieldValue(info: VersionInfo, field: Field): string {
  switch (field) {
    case "major": {
      return String(info.major);
    }
    case "minor": {
      return String(info.minor);
    }
    case "patch": {
      return String(info.patch);
    }
    case "tag": {
      return info.tag;
    }
    case "version": {
      return info.version;
    }
    case "version-code": {
      return String(info.versionCode);
    }
  }
}

interface VersionInfo {
  isDevelopment: boolean;
  major: number;
  minor: number;
  patch: number;
  tag: string;
  version: string;
  versionCode: number;
}

type Field = (typeof VALID_FIELDS)[number];
type ParsedArguments =
  | { field: Field; forbidDevelopment: boolean; kind: "field"; packageJsonPath: string }
  | { kind: "error" }
  | { kind: "help" };

if (import.meta.main) {
  await main();
}
