import path from "node:path";

import { isMove, type Move } from "../src/cube";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const TOML_RELATIVE_PATH = "test-vectors/cube_parity.toml";
const OUTPUT_RELATIVE_PATH = "test/parity_vectors.generated.test.ts";
const TOML_PATH = path.join(REPO_ROOT, TOML_RELATIVE_PATH);
const OUTPUT_PATH = path.join(REPO_ROOT, OUTPUT_RELATIVE_PATH);
const STICKERS_PATTERN = /^[GBROWY]{54}$/u;
const PRINT_WIDTH = 100;

interface ParityVector {
  readonly moves: readonly Move[];
  readonly name: string;
  readonly stickers: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseVectors(raw: unknown): readonly ParityVector[] {
  if (!isRecord(raw) || !Array.isArray(raw["vectors"])) {
    throw new Error(`${TOML_RELATIVE_PATH}: expected top-level "vectors" array`);
  }

  const seenNames = new Set<string>();
  const vectors: ParityVector[] = [];

  for (const [index, entry] of raw["vectors"].entries()) {
    const label = `${TOML_RELATIVE_PATH}: vectors[${index}]`;
    if (!isRecord(entry)) {
      throw new Error(`${label} must be a table`);
    }

    const name = entry["name"];
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new Error(`${label}.name must be a non-empty string`);
    }
    if (seenNames.has(name)) {
      throw new Error(`${label}.name duplicates vector name ${JSON.stringify(name)}`);
    }
    seenNames.add(name);

    const rawMoves = entry["moves"];
    if (!Array.isArray(rawMoves)) {
      throw new TypeError(`${label}.moves must be an array`);
    }
    const moves: Move[] = [];
    for (const [moveIndex, move] of rawMoves.entries()) {
      if (!isMove(move)) {
        throw new Error(
          `${label}.moves[${moveIndex}] is not a valid move: ${JSON.stringify(move)}`,
        );
      }
      moves.push(move);
    }

    const stickers = entry["stickers"];
    if (typeof stickers !== "string" || !STICKERS_PATTERN.test(stickers)) {
      throw new Error(`${label}.stickers must match ${STICKERS_PATTERN.source}`);
    }

    vectors.push({ moves, name, stickers });
  }

  return vectors;
}

function renderMovesDeclaration(moves: readonly Move[]): string {
  const serialized = moves.map(move => JSON.stringify(move));
  const singleLine = `    const moves: Move[] = [${serialized.join(", ")}];`;
  if (singleLine.length <= PRINT_WIDTH) {
    return singleLine;
  }
  const items = serialized.map(item => `      ${item},`).join("\n");
  return `    const moves: Move[] = [\n${items}\n    ];`;
}

function renderVectorTest(vector: ParityVector): string {
  return [
    `  test(${JSON.stringify(vector.name)}, () => {`,
    renderMovesDeclaration(vector.moves),
    `    expect(applyMoves(moves)).toBe(${JSON.stringify(vector.stickers)});`,
    "  });",
  ].join("\n");
}

function renderGeneratedFile(vectors: readonly ParityVector[]): string {
  const tests = vectors.map(vector => renderVectorTest(vector)).join("\n\n");
  return `// GENERATED FILE — DO NOT EDIT DIRECTLY. Run "bun run codegen:parity" to regenerate.

import { describe, expect, test } from "vitest";

import { type Color, type Cube, type Move, solvedCube } from "../src/cube";
import { transform } from "../src/transform";

const COLOR_CODES: Readonly<Record<Color, string>> = {
  Blue: "B",
  Green: "G",
  Orange: "O",
  Red: "R",
  White: "W",
  Yellow: "Y",
};

function applyMoves(moves: Move[]): string {
  const cube = solvedCube();
  transform(cube, moves);
  return cubeToStickers(cube);
}

function cubeToStickers(cube: Cube): string {
  return cube.map(color => COLOR_CODES[color]).join("");
}

describe("cube parity vectors", () => {
${tests}
});
`;
}

async function main(): Promise<void> {
  const args = Bun.argv.slice(2);
  let checkOnly = false;
  for (const arg of args) {
    if (arg === "--check") {
      checkOnly = true;
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exitCode = 1;
      return;
    }
  }

  const tomlText = await Bun.file(TOML_PATH).text();
  const parsed: unknown = Bun.TOML.parse(tomlText);
  const vectors = parseVectors(parsed);
  const rendered = renderGeneratedFile(vectors);

  if (checkOnly) {
    const outputFile = Bun.file(OUTPUT_PATH);
    const exists = await outputFile.exists();
    const existing = exists ? await outputFile.text() : undefined;
    if (existing !== rendered) {
      console.error(
        `${OUTPUT_RELATIVE_PATH} is out of date with ${TOML_RELATIVE_PATH}. Run 'bun run codegen:parity' to regenerate.`,
      );
      process.exitCode = 1;
      return;
    }
    return;
  }

  await Bun.write(OUTPUT_PATH, rendered);
}

await main();
