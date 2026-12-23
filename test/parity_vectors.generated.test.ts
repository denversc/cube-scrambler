// GENERATED FILE — DO NOT EDIT DIRECTLY. Run "bun run codegen:parity" to regenerate.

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
  test("solved", () => {
    const moves: Move[] = [];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBRRRRRRRRROOOOOOOOOWWWWWWWWWYYYYYYYYY");
  });

  test("move-R", () => {
    const moves: Move[] = ["R"];
    expect(applyMoves(moves)).toBe("GGYGGYGGYWBBWBBWBBRRRRRRRRROOOOOOOOOWWGWWGWWGYYBYYBYYB");
  });

  test("move-R-prime", () => {
    const moves: Move[] = ["R'"];
    expect(applyMoves(moves)).toBe("GGWGGWGGWYBBYBBYBBRRRRRRRRROOOOOOOOOWWBWWBWWBYYGYYGYYG");
  });

  test("move-R2", () => {
    const moves: Move[] = ["R2"];
    expect(applyMoves(moves)).toBe("GGBGGBGGBGBBGBBGBBRRRRRRRRROOOOOOOOOWWYWWYWWYYYWYYWYYW");
  });

  test("move-L", () => {
    const moves: Move[] = ["L"];
    expect(applyMoves(moves)).toBe("WGGWGGWGGBBYBBYBBYRRRRRRRRROOOOOOOOOBWWBWWBWWGYYGYYGYY");
  });

  test("move-L-prime", () => {
    const moves: Move[] = ["L'"];
    expect(applyMoves(moves)).toBe("YGGYGGYGGBBWBBWBBWRRRRRRRRROOOOOOOOOGWWGWWGWWBYYBYYBYY");
  });

  test("move-L2", () => {
    const moves: Move[] = ["L2"];
    expect(applyMoves(moves)).toBe("BGGBGGBGGBBGBBGBBGRRRRRRRRROOOOOOOOOYWWYWWYWWWYYWYYWYY");
  });

  test("move-F", () => {
    const moves: Move[] = ["F"];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBWRRWRRWRROOYOOYOOYWWWWWWOOORRRYYYYYY");
  });

  test("move-F-prime", () => {
    const moves: Move[] = ["F'"];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBYRRYRRYRROOWOOWOOWWWWWWWRRROOOYYYYYY");
  });

  test("move-F2", () => {
    const moves: Move[] = ["F2"];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBORRORRORROOROOROORWWWWWWYYYWWWYYYYYY");
  });

  test("move-B", () => {
    const moves: Move[] = ["B"];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBRRYRRYRRYWOOWOOWOORRRWWWWWWYYYYYYOOO");
  });

  test("move-B-prime", () => {
    const moves: Move[] = ["B'"];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBRRWRRWRRWYOOYOOYOOOOOWWWWWWYYYYYYRRR");
  });

  test("move-B2", () => {
    const moves: Move[] = ["B2"];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBRRORRORROROOROOROOYYYWWWWWWYYYYYYWWW");
  });

  test("move-U", () => {
    const moves: Move[] = ["U"];
    expect(applyMoves(moves)).toBe("RRRGGGGGGOOOBBBBBBBBBRRRRRRGGGOOOOOOWWWWWWWWWYYYYYYYYY");
  });

  test("move-U-prime", () => {
    const moves: Move[] = ["U'"];
    expect(applyMoves(moves)).toBe("OOOGGGGGGRRRBBBBBBGGGRRRRRRBBBOOOOOOWWWWWWWWWYYYYYYYYY");
  });

  test("move-U2", () => {
    const moves: Move[] = ["U2"];
    expect(applyMoves(moves)).toBe("BBBGGGGGGGGGBBBBBBOOORRRRRRRRROOOOOOWWWWWWWWWYYYYYYYYY");
  });

  test("move-D", () => {
    const moves: Move[] = ["D"];
    expect(applyMoves(moves)).toBe("GGGGGGOOOBBBBBBRRRRRRRRRGGGOOOOOOBBBWWWWWWWWWYYYYYYYYY");
  });

  test("move-D-prime", () => {
    const moves: Move[] = ["D'"];
    expect(applyMoves(moves)).toBe("GGGGGGRRRBBBBBBOOORRRRRRBBBOOOOOOGGGWWWWWWWWWYYYYYYYYY");
  });

  test("move-D2", () => {
    const moves: Move[] = ["D2"];
    expect(applyMoves(moves)).toBe("GGGGGGBBBBBBBBBGGGRRRRRROOOOOOOOORRRWWWWWWWWWYYYYYYYYY");
  });

  test("move-M", () => {
    const moves: Move[] = ["M"];
    expect(applyMoves(moves)).toBe("GWGGWGGWGBYBBYBBYBRRRRRRRRROOOOOOOOOWBWWBWWBWYGYYGYYGY");
  });

  test("move-M-prime", () => {
    const moves: Move[] = ["M'"];
    expect(applyMoves(moves)).toBe("GYGGYGGYGBWBBWBBWBRRRRRRRRROOOOOOOOOWGWWGWWGWYBYYBYYBY");
  });

  test("move-M2", () => {
    const moves: Move[] = ["M2"];
    expect(applyMoves(moves)).toBe("GBGGBGGBGBGBBGBBGBRRRRRRRRROOOOOOOOOWYWWYWWYWYWYYWYYWY");
  });

  test("move-E", () => {
    const moves: Move[] = ["E"];
    expect(applyMoves(moves)).toBe("GGGOOOGGGBBBRRRBBBRRRGGGRRROOOBBBOOOWWWWWWWWWYYYYYYYYY");
  });

  test("move-E-prime", () => {
    const moves: Move[] = ["E'"];
    expect(applyMoves(moves)).toBe("GGGRRRGGGBBBOOOBBBRRRBBBRRROOOGGGOOOWWWWWWWWWYYYYYYYYY");
  });

  test("move-E2", () => {
    const moves: Move[] = ["E2"];
    expect(applyMoves(moves)).toBe("GGGBBBGGGBBBGGGBBBRRROOORRROOORRROOOWWWWWWWWWYYYYYYYYY");
  });

  test("move-S", () => {
    const moves: Move[] = ["S"];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBRWRRWRRWROYOOYOOYOWWWOOOWWWYYYRRRYYY");
  });

  test("move-S-prime", () => {
    const moves: Move[] = ["S'"];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBRYRRYRRYROWOOWOOWOWWWRRRWWWYYYOOOYYY");
  });

  test("move-S2", () => {
    const moves: Move[] = ["S2"];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBRORRORROROROOROOROWWWYYYWWWYYYWWWYYY");
  });

  test("move-x", () => {
    const moves: Move[] = ["x"];
    expect(applyMoves(moves)).toBe("YYYYYYYYYWWWWWWWWWRRRRRRRRROOOOOOOOOGGGGGGGGGBBBBBBBBB");
  });

  test("move-x-prime", () => {
    const moves: Move[] = ["x'"];
    expect(applyMoves(moves)).toBe("WWWWWWWWWYYYYYYYYYRRRRRRRRROOOOOOOOOBBBBBBBBBGGGGGGGGG");
  });

  test("move-x2", () => {
    const moves: Move[] = ["x2"];
    expect(applyMoves(moves)).toBe("BBBBBBBBBGGGGGGGGGRRRRRRRRROOOOOOOOOYYYYYYYYYWWWWWWWWW");
  });

  test("move-y", () => {
    const moves: Move[] = ["y"];
    expect(applyMoves(moves)).toBe("RRRRRRRRROOOOOOOOOBBBBBBBBBGGGGGGGGGWWWWWWWWWYYYYYYYYY");
  });

  test("move-y-prime", () => {
    const moves: Move[] = ["y'"];
    expect(applyMoves(moves)).toBe("OOOOOOOOORRRRRRRRRGGGGGGGGGBBBBBBBBBWWWWWWWWWYYYYYYYYY");
  });

  test("move-y2", () => {
    const moves: Move[] = ["y2"];
    expect(applyMoves(moves)).toBe("BBBBBBBBBGGGGGGGGGOOOOOOOOORRRRRRRRRWWWWWWWWWYYYYYYYYY");
  });

  test("move-z", () => {
    const moves: Move[] = ["z"];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBWWWWWWWWWYYYYYYYYYOOOOOOOOORRRRRRRRR");
  });

  test("move-z-prime", () => {
    const moves: Move[] = ["z'"];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBYYYYYYYYYWWWWWWWWWRRRRRRRRROOOOOOOOO");
  });

  test("move-z2", () => {
    const moves: Move[] = ["z2"];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBOOOOOOOOORRRRRRRRRYYYYYYYYYWWWWWWWWW");
  });

  test("sexy-move", () => {
    const moves: Move[] = ["R", "U", "R'", "U'"];
    expect(applyMoves(moves)).toBe("GGYGGWGGGBRRBBBBBBRRWBRRWRRBOOOOOOOOWWOWWGWWGYYRYYYYYY");
  });

  test("sune", () => {
    const moves: Move[] = ["R", "U", "R'", "U", "R", "U2", "R'"];
    expect(applyMoves(moves)).toBe("WGOGGGGGGGRRBBBBBBWOORRRRRRWBBOOOOOOGWWWWWRWBYYYYYYYYY");
  });

  test("t-perm", () => {
    const moves: Move[] = [
      "R",
      "U",
      "R'",
      "U'",
      "R'",
      "F",
      "R2",
      "U'",
      "R'",
      "U'",
      "R",
      "U",
      "R'",
      "F'",
    ];
    expect(applyMoves(moves)).toBe("GGRGGGGGGRBBBBBBBBBOGRRRRRROROOOOOOOWWWWWWWWWYYYYYYYYY");
  });

  test("y-perm", () => {
    const moves: Move[] = [
      "F",
      "R",
      "U'",
      "R'",
      "U'",
      "R",
      "U",
      "R'",
      "F'",
      "R",
      "U",
      "R'",
      "U'",
      "R'",
      "F",
      "R",
      "F'",
    ];
    expect(applyMoves(moves)).toBe("GGBGGGGGGBOGBBBBBBORRRRRRRRRBOOOOOOOWWWWWWWWWYYYYYYYYY");
  });

  test("superflip", () => {
    const moves: Move[] = [
      "U",
      "R2",
      "F",
      "B",
      "R",
      "B2",
      "R",
      "U2",
      "L",
      "B2",
      "R",
      "U'",
      "D'",
      "R2",
      "F",
      "R'",
      "L",
      "B2",
      "U2",
      "F2",
    ];
    expect(applyMoves(moves)).toBe("GWGOGRGYGBWBRBOBYBRWRGRBRYROWOBOGOYOWBWOWRWGWYGYOYRYBY");
  });

  test("all-slices", () => {
    const moves: Move[] = ["M", "E", "S", "M'", "E'", "S'", "M2", "E2", "S2"];
    expect(applyMoves(moves)).toBe("GBGBBBGBGBGBGGGBGBROROROROROROROROROWYWYYYWYWYWYWWWYWY");
  });

  test("all-rotations", () => {
    const moves: Move[] = ["x", "y", "z", "x'", "y'", "z'", "x2", "y2", "z2"];
    expect(applyMoves(moves)).toBe("BBBBBBBBBGGGGGGGGGRRRRRRRRROOOOOOOOOYYYYYYYYYWWWWWWWWW");
  });

  test("mixed-slices-and-rotations", () => {
    const moves: Move[] = ["R", "M", "U", "E", "F", "S", "x", "L'", "y'", "D2", "z"];
    expect(applyMoves(moves)).toBe("RGBYGBBWOGBGGBYGBYRORRORYORWYWORROOOOWYGYBBWYWRBWWGGYW");
  });

  test("roundtrip-to-solved", () => {
    const moves: Move[] = [
      "R",
      "U'",
      "M",
      "F2",
      "x",
      "E'",
      "L",
      "D",
      "y2",
      "S'",
      "S",
      "y2",
      "D'",
      "L'",
      "E",
      "x'",
      "F2",
      "M'",
      "U",
      "R'",
    ];
    expect(applyMoves(moves)).toBe("GGGGGGGGGBBBBBBBBBRRRRRRRRROOOOOOOOOWWWWWWWWWYYYYYYYYY");
  });

  test("scramble-25-1", () => {
    const moves: Move[] = [
      "B",
      "F'",
      "R'",
      "L",
      "B2",
      "L",
      "D2",
      "U'",
      "L2",
      "F",
      "D'",
      "R'",
      "B'",
      "R",
      "U2",
      "F'",
      "L2",
      "U2",
      "B'",
      "U",
      "B'",
      "D2",
      "R'",
      "D2",
      "U2",
    ];
    expect(applyMoves(moves)).toBe("YOWBGWBBOBWWRBYWROBGYBRGGBGOGGOOOYWWGRRYWWRGORRYOYYBYR");
  });

  test("scramble-25-2", () => {
    const moves: Move[] = [
      "F2",
      "D'",
      "U'",
      "L'",
      "D2",
      "U'",
      "F",
      "D2",
      "U'",
      "B",
      "D'",
      "B'",
      "D2",
      "B'",
      "D",
      "U2",
      "B'",
      "R2",
      "B2",
      "L'",
      "B2",
      "R'",
      "F'",
      "R'",
      "D'",
    ];
    expect(applyMoves(moves)).toBe("WOROGGOBRYBWRBRRGYWGBWRWWOGBYGYOBRRYOYOOWYOGGGWBBYWBRY");
  });

  test("scramble-25-3", () => {
    const moves: Move[] = [
      "F'",
      "R'",
      "L2",
      "F'",
      "B2",
      "R'",
      "B'",
      "D2",
      "R'",
      "F'",
      "U2",
      "F",
      "B2",
      "D'",
      "L",
      "B",
      "U2",
      "R",
      "F",
      "R'",
      "D'",
      "B",
      "D",
      "R2",
      "U",
    ];
    expect(applyMoves(moves)).toBe("RWYRGRYWGWOWYBWYYRGOOGRROORRBGROBBBOBYBYWGWBOBGWOYWYGG");
  });

  test("scramble-25-4", () => {
    const moves: Move[] = [
      "L2",
      "F",
      "L2",
      "R'",
      "B",
      "F'",
      "R'",
      "B'",
      "R'",
      "F'",
      "U",
      "L'",
      "U",
      "R2",
      "L2",
      "F2",
      "D'",
      "B2",
      "R2",
      "L'",
      "D2",
      "B2",
      "F'",
      "L2",
      "B",
    ];
    expect(applyMoves(moves)).toBe("YYWYGRWWRWGBRBOYBYBGRWRYWOGYRGWOBRROOYGBWWROOGBBGYGBOO");
  });

  test("scramble-25-5", () => {
    const moves: Move[] = [
      "L'",
      "D'",
      "U2",
      "L'",
      "U'",
      "D2",
      "B",
      "D2",
      "R'",
      "D'",
      "L2",
      "D",
      "B",
      "R",
      "F'",
      "L",
      "R",
      "D",
      "B'",
      "U2",
      "D2",
      "B'",
      "D'",
      "F'",
      "D'",
    ];
    expect(applyMoves(moves)).toBe("OOBWGYYYBRYGGBYGWGORWGRRYORWWYOOORRGORBGWBBBWOBRWYGYBW");
  });
});
