import { build } from "bun";
import path from "node:path";

import { logger } from "./logger";

const INLINE_SVG_PATTERN = /<!--\s*inline-svg:\s*([^\s]+)\s*-->/g;

export interface BundleConfig {
  isCapacitor: boolean;
  outputDirectory: string;
}

export async function bundle(config: BundleConfig): Promise<void> {
  const { isCapacitor, outputDirectory } = config;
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

  logger.info(`Bundling ${entryPoints.join(", ")} into ${outputDirectory} (v${appVersion})`);

  const result = await build({
    define: defines,
    entrypoints: entryPoints,
    outdir: outputDirectory,
    target: "browser",
    throw: true,
  });

  await inlineSvgs(path.resolve(outputDirectory, "algorithms.html"), path.resolve("./src/browser"));

  for (const log of result.logs) logger.info(log.level, log.message);
  for (const output of result.outputs) logger.info("Created file:", output.path);
}

async function inlineSvgs(htmlPath: string, sourceDirectory: string): Promise<void> {
  const html = await Bun.file(htmlPath).text();
  const matches = html.matchAll(INLINE_SVG_PATTERN).toArray();
  if (matches.length === 0) {
    return;
  }

  let output = html;
  for (const match of matches) {
    const [placeholder, relativeSvgPath] = match;
    if (!relativeSvgPath) {
      throw new Error(`invalid inline-svg directive in ${htmlPath} [err7n2qp4k]`);
    }
    const svgPath = path.resolve(
      path.dirname(path.resolve(sourceDirectory, "algorithms.html")),
      relativeSvgPath,
    );
    const svgFile = Bun.file(svgPath);
    if (!(await svgFile.exists())) {
      throw new Error(`missing inline SVG file: ${svgPath} [err8v5wm3r]`);
    }
    const rawSvg = await svgFile.text();
    const svgContent = rawSvg.trim();
    output = output.replace(placeholder, () => svgContent);
  }

  await Bun.write(htmlPath, output);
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
