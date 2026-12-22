import { type Cube, type Face, getFace, type Move } from "../cube.ts";

export function renderCube(cube: Cube, element: HTMLElement): void {
  element.replaceChildren();

  for (const faceName of RENDER_CUBE_FACE_ORDER) {
    const faceElement = document.createElement("div");
    faceElement.classList.add("face", `${faceName.toLowerCase()}-face`);

    const stickers = getFace(cube, faceName);
    for (const stickerColor of stickers) {
      const stickerElement = document.createElement("div");
      stickerElement.classList.add("sticker", `sticker-${stickerColor}`);
      faceElement.append(stickerElement);
    }
    element.append(faceElement);
  }
}

export function renderScrambleText(scramble: Move[], element: HTMLElement): void {
  element.replaceChildren();

  for (const move of scramble) {
    const moveElement = document.createElement("span");
    moveElement.classList.add("scramble-move");
    moveElement.textContent = move;
    element.append(moveElement);
  }
}

const RENDER_CUBE_FACE_ORDER: Readonly<Face[]> = Object.freeze([
  "Up",
  "Left",
  "Front",
  "Right",
  "Back",
  "Down",
]);
