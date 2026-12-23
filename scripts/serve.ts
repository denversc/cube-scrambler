// Local development HTTP server that serves `build/serve` and lazily rebuilds on demand.
//
// How to use it:
//   bun run serve                                   # random port on 127.0.0.1
//   bun scripts/serve.ts --host 0.0.0.0 --port 8080 # explicit interface and port
//
// How rebuilding works:
// No build runs at startup or automatically when files change. Instead, a filesystem watcher
// marks the server state as `dirty` (or `building_pending_dirty` if a build is in progress).
// The next HTTP request waits for any needed build(s) to finish before serving from `build/serve`.
// Previous build artifacts are kept on disk (`clean: false`).

import { type FSWatcher, watch } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

import { bundle } from "./bundle";
import { logger } from "./logger";

const DEFAULT_HOST = "127.0.0.1";
const OUTPUT_DIRECTORY = path.resolve("./build/serve");
const USAGE = `Usage: bun scripts/serve.ts [--host <hostname>] [--port <0-65535>]

Options:
  --host <hostname>   Interface to bind to (default: ${DEFAULT_HOST})
  -p, --port <port>   Port to listen on, 0-65535; 0 picks a random port (default: 0)
  -h, --help          Show this help message and exit`;
const WATCH_TARGETS = [
  { path: "./src", recursive: true },
  { path: "./assets/algorithms", recursive: true },
  { path: "./package.json", recursive: false },
] as const;

type BuildState = "building" | "building_pending_dirty" | "clean" | "dirty";

type ParsedArguments =
  { host: string; kind: "run"; port: number } | { kind: "error" } | { kind: "help" };

class DevServerState {
  #activeBuild: Promise<void> | undefined = undefined;
  #state: BuildState = "dirty";

  async ensureClean(): Promise<boolean> {
    if (this.#state === "clean") {
      return false;
    }

    if (this.#activeBuild === undefined) {
      this.#setState("building");
      this.#activeBuild = this.#runBuild();
    }

    await this.#activeBuild;
    if ((this.#state as BuildState) === "clean") {
      return true;
    }
    await this.ensureClean();
    return true;
  }

  markDirty(): void {
    if (this.#state === "clean") {
      this.#setState("dirty");
    } else if (this.#state === "building") {
      this.#setState("building_pending_dirty");
    }
  }

  async #runBuild(): Promise<void> {
    try {
      await bundle({
        clean: false,
        isCapacitor: false,
        outputDirectory: OUTPUT_DIRECTORY,
      });
    } catch (error) {
      this.#activeBuild = undefined;
      this.#setState("dirty");
      throw error;
    }

    this.#activeBuild = undefined;
    if (this.#state === "building_pending_dirty") {
      this.#setState("dirty");
    } else {
      this.#setState("clean");
    }
  }

  #setState(nextState: BuildState): void {
    if (this.#state === nextState) {
      return;
    }
    const previousState = this.#state;
    this.#state = nextState;
    logger.info(`State: ${previousState} -> ${nextState}`);
  }
}

function main(): void {
  const parsedArguments = parseCliArguments();
  if (parsedArguments.kind === "help") {
    console.log(USAGE);
    return;
  }
  if (parsedArguments.kind === "error") {
    process.exitCode = 2;
    return;
  }

  const devState = new DevServerState();
  const server = Bun.serve({
    async fetch(request) {
      const url = new URL(request.url);
      let didRebuild: boolean;
      try {
        didRebuild = await devState.ensureClean();
      } catch (error) {
        const message = Error.isError(error) ? error.message : String(error);
        logger.error(`Build failed: ${message}`);
        logger.info(`${request.method} ${url.pathname} 500 (build failed)`);
        return new Response(`Build failed:\n${message}\n`, {
          headers: {
            "Cache-Control": "no-store",
            "Content-Type": "text/plain; charset=utf-8",
          },
          status: 500,
        });
      }

      const relativePath = url.pathname === "/" ? "index.html" : url.pathname.replace(/^\/+/u, "");
      const filePath = path.resolve(OUTPUT_DIRECTORY, relativePath);
      const isInsideOutput =
        filePath === OUTPUT_DIRECTORY || filePath.startsWith(`${OUTPUT_DIRECTORY}${path.sep}`);

      if (!isInsideOutput) {
        logger.info(`${request.method} ${url.pathname} 403${didRebuild ? " (rebuilt)" : ""}`);
        return new Response("Forbidden", { status: 403 });
      }

      const file = Bun.file(filePath);
      if (!(await file.exists())) {
        logger.info(`${request.method} ${url.pathname} 404${didRebuild ? " (rebuilt)" : ""}`);
        return new Response("Not Found", {
          headers: { "Cache-Control": "no-store" },
          status: 404,
        });
      }

      logger.info(`${request.method} ${url.pathname} 200${didRebuild ? " (rebuilt)" : ""}`);
      return new Response(file, {
        headers: { "Cache-Control": "no-store" },
      });
    },
    hostname: parsedArguments.host,
    port: parsedArguments.port,
  });

  logger.info(
    `Listening on http://${server.hostname}:${server.port} (serving ${OUTPUT_DIRECTORY})`,
  );

  const watchers: FSWatcher[] = [];
  for (const target of WATCH_TARGETS) {
    const watcher = watch(target.path, { recursive: target.recursive }, () => {
      devState.markDirty();
    });
    watchers.push(watcher);
  }

  const shutdown = () => {
    logger.info("Shutting down server...");
    for (const watcher of watchers) {
      watcher.close();
    }
    void server.stop(true);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

function parseCliArguments(): ParsedArguments {
  let positionals: string[];
  let values: {
    help?: boolean | undefined;
    host?: string | undefined;
    port?: string | undefined;
  };
  try {
    ({ positionals, values } = parseArgs({
      allowPositionals: true,
      options: {
        help: {
          short: "h",
          type: "boolean",
        },
        host: {
          type: "string",
        },
        port: {
          short: "p",
          type: "string",
        },
      },
      strict: true,
    }));
  } catch (error) {
    const message = Error.isError(error) ? error.message : String(error);
    logger.error(`Error: ${message}`);
    logger.error("Run with -h for help.");
    return { kind: "error" };
  }

  if (values.help === true) {
    return { kind: "help" };
  }

  if (positionals.length > 0) {
    logger.error(`Error: unexpected argument: ${positionals[0]}`);
    logger.error("Run with -h for help.");
    return { kind: "error" };
  }

  const host = values.host ?? DEFAULT_HOST;
  if (host.length === 0) {
    logger.error("Error: host must not be empty");
    logger.error("Run with -h for help.");
    return { kind: "error" };
  }

  if (values.port === undefined) {
    return { host, kind: "run", port: 0 };
  }

  if (!/^\d+$/u.test(values.port)) {
    logger.error(`Error: invalid port: ${values.port}`);
    logger.error("Port must be an integer between 0 and 65535.");
    return { kind: "error" };
  }

  const port = Number(values.port);
  if (!Number.isSafeInteger(port) || port < 0 || port > 65_535) {
    logger.error(`Error: invalid port: ${values.port}`);
    logger.error("Port must be an integer between 0 and 65535.");
    return { kind: "error" };
  }

  return { host, kind: "run", port };
}

main();
