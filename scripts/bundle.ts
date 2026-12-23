import { build, type BunPlugin, type PluginMessage } from "bun";
import { rm } from "node:fs/promises";
import path from "node:path";

import { logger } from "./logger";

const INLINE_SVG_PATTERN = /<!--\s*inline-svg:\s*([^\s]+)\s*-->/gu;

export interface BundleConfig {
  clean?: boolean;
  isCapacitor: boolean;
  outputDirectory: string;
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
    plugins: [inlineSvgPlugin()],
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

export function inlineSvgPlugin(): BunPlugin {
  return {
    name: "inline-svg",
    setup(builder) {
      builder.onLoad({ filter: /algorithms\.html$/u }, async args => {
        const html = await Bun.file(args.path).text();
        const matches = html.matchAll(INLINE_SVG_PATTERN).toArray();
        if (matches.length === 0) {
          return { contents: html, loader: "html" };
        }

        const errors: PluginMessage[] = [];
        const replacements: { placeholder: string; svgContent: string }[] = [];

        await Promise.all(
          matches.map(async match => {
            const [placeholder, relativeSvgPath] = match;
            if (relativeSvgPath === undefined || relativeSvgPath === "") {
              errors.push({
                location: { file: args.path },
                text: `invalid inline-svg directive in ${args.path} [err7n2qp4k]`,
              });
              return;
            }
            const svgPath = path.resolve(path.dirname(args.path), relativeSvgPath);
            const svgFile = Bun.file(svgPath);
            try {
              if (!(await svgFile.exists())) {
                errors.push({
                  location: { file: args.path },
                  text: `missing inline SVG file: ${svgPath} [err8v5wm3r]`,
                });
                return;
              }
              const rawSvg = await svgFile.text();
              replacements.push({ placeholder, svgContent: rawSvg.trim() });
            } catch (error) {
              errors.push({
                location: { file: args.path },
                text: `failed to read inline SVG file: ${svgPath} (${String(error)}) [err6k3xp9m]`,
              });
            }
          }),
        );

        if (errors.length > 0) {
          return { errors };
        }

        let output = html;
        for (const { placeholder, svgContent } of replacements) {
          output = output.replace(placeholder, () => svgContent);
        }

        return { contents: output, loader: "html" };
      });
    },
  };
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
