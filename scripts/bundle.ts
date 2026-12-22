import { build } from "bun";

import { logger } from "./logger";

export interface BundleConfig {
  isCapacitor: boolean;
  outputDirectory: string;
}

export async function bundle(config: BundleConfig): Promise<void> {
  const { isCapacitor, outputDirectory } = config;
  const appVersion = await readAppVersion();
  const entryPoints = ["./src/browser/index.html", "./src/browser/algorithms.html"];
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

  for (const log of result.logs) logger.info(log.level, log.message);
  for (const output of result.outputs) logger.info("Created file:", output.path);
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
