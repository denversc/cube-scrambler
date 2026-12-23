import { build, type BunPlugin, type PluginMessage } from "bun";
import { rm } from "node:fs/promises";
import path from "node:path";

import { logger } from "./logger";

const ALGORITHMS_DIR = path.resolve("./assets/algorithms");
const ALGORITHMS_PLACEHOLDER_PATTERN = /<!--\s*algorithms:\s*([^\s]+)\s*-->/gu;
const ALGORITHMS_TOML_PATH = path.join(ALGORITHMS_DIR, "algorithms.toml");

type AlgorithmGroupKey = "oll-corners" | "oll-edges" | "pll-corners" | "pll-edges";

interface AlgorithmEntry {
  chunks: string[];
  name: string;
  svg: string;
}

export interface BundleConfig {
  clean?: boolean;
  isCapacitor: boolean;
  outputDirectory: string;
}

export function algorithmsPlugin(): BunPlugin {
  return {
    name: "algorithms",
    setup(builder) {
      builder.onLoad({ filter: /algorithms\.html$/u }, async args => {
        const html = await Bun.file(args.path).text();
        const matches = html.matchAll(ALGORITHMS_PLACEHOLDER_PATTERN).toArray();
        if (matches.length === 0) {
          return { contents: html, loader: "html" };
        }

        let groups: Readonly<Record<AlgorithmGroupKey, AlgorithmEntry[]>>;
        try {
          groups = await loadAlgorithms(ALGORITHMS_TOML_PATH);
        } catch (error) {
          return {
            errors: [
              {
                location: { file: ALGORITHMS_TOML_PATH },
                text: String(error),
              },
            ],
          };
        }

        const errors: PluginMessage[] = [];
        let output = html;

        for (const match of matches) {
          const [placeholder, groupKey] = match;
          if (groupKey === undefined || !(groupKey in groups)) {
            errors.push({
              location: { file: args.path },
              text: `unknown algorithms group "${String(groupKey)}" in ${args.path} [err7n2qp4k]`,
            });
            continue;
          }

          const entries = groups[groupKey as AlgorithmGroupKey];
          try {
            // eslint-disable-next-line no-await-in-loop -- small fixed set of 4 groups
            const rowsHtml = await renderGroupRows(entries);
            output = output.replace(placeholder, () => rowsHtml);
          } catch (error) {
            errors.push({
              location: { file: ALGORITHMS_TOML_PATH },
              text: String(error),
            });
          }
        }

        if (errors.length > 0) {
          return { errors };
        }

        return { contents: output, loader: "html" };
      });
    },
  };
}

export async function bundle(config: BundleConfig): Promise<void> {
  const { clean = true, isCapacitor, outputDirectory } = config;
  const appVersion = await readAppVersion();
  const entryPoints = [
    "./src/browser/index.html",
    "./src/browser/algorithms.html",
    "./src/browser/timer.html",
  ];
  const defines = {
    ce2ycyt3gs_appVersion: JSON.stringify(appVersion),
    ce2ycyt3gs_isCapacitor: JSON.stringify(isCapacitor),
  };

  if (clean) {
    logger.info(`Cleaning ${outputDirectory}`);
    await rm(outputDirectory, { force: true, recursive: true });
  }

  logger.info(`Bundling ${entryPoints.join(", ")} into ${outputDirectory} (v${appVersion})`);

  const result = await build({
    define: defines,
    entrypoints: entryPoints,
    outdir: outputDirectory,
    plugins: [algorithmsPlugin()],
    target: "browser",
    throw: true,
  });

  for (const log of result.logs) {
    logger.info(log.level, log.message);
  }
  for (const output of result.outputs) {
    logger.info("Created file:", output.path);
  }
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function loadAlgorithms(
  tomlPath: string,
): Promise<Readonly<Record<AlgorithmGroupKey, AlgorithmEntry[]>>> {
  const tomlFile = Bun.file(tomlPath);
  if (!(await tomlFile.exists())) {
    throw new Error(`missing algorithms TOML file: ${tomlPath} [err2m8vq4r]`);
  }

  const rawText = await tomlFile.text();
  const parsed: unknown = Bun.TOML.parse(rawText);
  if (!isRecord(parsed)) {
    throw new Error(`expected top-level TOML table in ${tomlPath} [err3p9wk1m]`);
  }

  const oll = parsed["oll"];
  const pll = parsed["pll"];
  if (!isRecord(oll) || !isRecord(pll)) {
    throw new Error(`expected [oll] and [pll] tables in ${tomlPath} [err4q7xn2t]`);
  }

  return {
    "oll-corners": parseGroupEntries(oll["corners"], "oll.corners", tomlPath),
    "oll-edges": parseGroupEntries(oll["edges"], "oll.edges", tomlPath),
    "pll-corners": parseGroupEntries(pll["corners"], "pll.corners", tomlPath),
    "pll-edges": parseGroupEntries(pll["edges"], "pll.edges", tomlPath),
  };
}

function parseGroupEntries(
  rawGroup: unknown,
  groupName: string,
  tomlPath: string,
): AlgorithmEntry[] {
  if (!Array.isArray(rawGroup) || rawGroup.length === 0) {
    throw new Error(`expected non-empty array [[${groupName}]] in ${tomlPath} [err5r6yp3w]`);
  }

  return rawGroup.map((item: unknown, index: number) => {
    if (!isRecord(item)) {
      throw new Error(`expected table at ${groupName}[${index}] in ${tomlPath} [err6s5zq4x]`);
    }

    const name = item["name"];
    const svg = item["svg"];
    const chunks = item["chunks"];

    if (typeof name !== "string" || name.trim().length === 0) {
      throw new Error(`missing or empty "name" at ${groupName}[${index}] [err7t4ar5y]`);
    }
    if (typeof svg !== "string" || svg.trim().length === 0 || svg.endsWith(".svg")) {
      throw new Error(
        `invalid "svg" at ${groupName}[${index}] (must be non-empty without .svg extension) [err8u3bs6z]`,
      );
    }
    if (
      !Array.isArray(chunks) ||
      chunks.length === 0 ||
      !chunks.every(chunk => typeof chunk === "string" && chunk.trim().length > 0)
    ) {
      throw new Error(
        `invalid "chunks" at ${groupName}[${index}] (must be non-empty string array) [err9v2ct7a]`,
      );
    }

    return {
      chunks,
      name,
      svg,
    };
  });
}

async function readAppVersion(): Promise<string> {
  const packageJson: unknown = await Bun.file("./package.json").json();
  if (
    typeof packageJson !== "object" ||
    packageJson === null ||
    !("version" in packageJson) ||
    typeof packageJson.version !== "string"
  ) {
    throw new Error("missing or invalid version in package.json [err4m9vk2p]");
  }
  return packageJson.version;
}

async function renderGroupRows(entries: readonly AlgorithmEntry[]): Promise<string> {
  const renderedRows = await Promise.all(
    entries.map(async entry => {
      const svgPath = path.resolve(ALGORITHMS_DIR, `${entry.svg}.svg`);
      if (!svgPath.startsWith(`${ALGORITHMS_DIR}${path.sep}`)) {
        throw new Error(`svg path escapes ${ALGORITHMS_DIR}: ${entry.svg} [err1w9du8b]`);
      }
      const svgFile = Bun.file(svgPath);
      if (!(await svgFile.exists())) {
        throw new Error(`missing algorithm SVG file: ${svgPath} [err8v5wm3r]`);
      }
      const rawSvg = await svgFile.text();
      const svgContent = rawSvg.trim();
      const chunksHtml = entry.chunks
        .map(chunk => `<span class="alg-chunk">${escapeHtml(chunk)}</span>`)
        .join("\n                    ");

      return `<tr>
                  <td>
                    <div class="case-cell">
                      ${svgContent}
                    </div>
                  </td>
                  <td class="alg-cell">
                    ${chunksHtml}
                  </td>
                </tr>`;
    }),
  );

  return renderedRows.join("\n                ");
}
