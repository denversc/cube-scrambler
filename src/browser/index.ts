import { solvedCube } from "../cube";
import { generateScrambledCube, type GenerateScrambledCubeResult } from "../scramble";
import { transform } from "../transform";
import { renderCube, renderScrambleText } from "./scramble_renderer";
import { state, type ThemeMode } from "./state";
import { loadUi, type Ui } from "./ui";

declare let ce2ycyt3gs_appVersion: string | undefined;
declare let ce2ycyt3gs_isCapacitor: boolean | undefined;

interface AppRuntime {
  copyFeedbackTimeout: ReturnType<typeof setTimeout> | undefined;
  currentMoves: string[];
}

const THEME_MODE_ORDER: readonly ThemeMode[] = ["auto", "light", "dark"];

const THEME_LABELS: Readonly<Record<ThemeMode, string>> = {
  auto: "Auto",
  dark: "Dark",
  light: "Light",
};

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

function applyTheme(ui: Ui, mode: ThemeMode) {
  const isDark =
    mode === "dark" ||
    (mode === "auto" && globalThis.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset["theme"] = isDark ? "dark" : "light";

  const nextMode = getNextThemeMode(mode);
  const label = `Theme: ${THEME_LABELS[mode]} (click for ${THEME_LABELS[nextMode]})`;
  ui.themeButton.setAttribute("aria-label", label);
  ui.themeButton.title = label;
  ui.themeButton.replaceChildren(createThemeIcon(mode));
}

async function copyScramble(ui: Ui, runtime: AppRuntime) {
  if (runtime.currentMoves.length === 0) {
    return;
  }
  try {
    await navigator.clipboard.writeText(runtime.currentMoves.join(" "));
    showCopyFeedback(ui, runtime, "Copied!", true);
  } catch {
    showCopyFeedback(ui, runtime, "Failed", false);
  }
}

function createThemeIcon(mode: ThemeMode): SVGSVGElement {
  const svg = document.createElementNS(SVG_NAMESPACE, "svg");
  svg.setAttribute("width", "20");
  svg.setAttribute("height", "20");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.9");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  if (mode === "light") {
    const circle = document.createElementNS(SVG_NAMESPACE, "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "4");
    svg.append(circle);

    const rays = [
      "M12 2v2",
      "M12 20v2",
      "M4.93 4.93l1.41 1.41",
      "M17.66 17.66l1.41 1.41",
      "M2 12h2",
      "M20 12h2",
      "M6.34 17.66l-1.41 1.41",
      "M19.07 4.93l-1.41 1.41",
    ];
    for (const d of rays) {
      const path = document.createElementNS(SVG_NAMESPACE, "path");
      path.setAttribute("d", d);
      svg.append(path);
    }
  } else if (mode === "dark") {
    const path = document.createElementNS(SVG_NAMESPACE, "path");
    path.setAttribute("d", "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z");
    svg.append(path);
  } else {
    const screen = document.createElementNS(SVG_NAMESPACE, "rect");
    screen.setAttribute("x", "2");
    screen.setAttribute("y", "3");
    screen.setAttribute("width", "20");
    screen.setAttribute("height", "14");
    screen.setAttribute("rx", "2");
    svg.append(screen);

    for (const d of ["M8 21h8", "M12 17v4"]) {
      const path = document.createElementNS(SVG_NAMESPACE, "path");
      path.setAttribute("d", d);
      svg.append(path);
    }
  }

  return svg;
}

function generateAndRenderScramble(ui: Ui, runtime: AppRuntime) {
  const scrambleResult = generateScrambledCube();
  state.lastScramble = scrambleResult.moves;
  renderScramble(ui, runtime, scrambleResult);
}

function getNextThemeMode(current: ThemeMode): ThemeMode {
  const index = THEME_MODE_ORDER.indexOf(current);
  return THEME_MODE_ORDER[(index + 1) % THEME_MODE_ORDER.length]!;
}

function isInteractiveTarget(target: unknown): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["A", "BUTTON", "INPUT", "SELECT", "TEXTAREA"].includes(target.tagName))
  );
}

function main() {
  if (ce2ycyt3gs_isCapacitor) {
    document.body.style.paddingTop = "max(env(safe-area-inset-top, 0px), 48px)";
  }

  const ui = loadUi();
  const runtime: AppRuntime = {
    copyFeedbackTimeout: undefined,
    currentMoves: [],
  };

  if (ce2ycyt3gs_appVersion) {
    ui.appVersion.textContent = `v${ce2ycyt3gs_appVersion}`;
  }

  applyTheme(ui, state.themeMode ?? "auto");

  ui.themeButton.addEventListener("click", event => {
    event.preventDefault();
    const nextMode = getNextThemeMode(state.themeMode ?? "auto");
    state.themeMode = nextMode;
    applyTheme(ui, nextMode);
  });

  globalThis.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if ((state.themeMode ?? "auto") === "auto") {
      applyTheme(ui, "auto");
    }
  });

  ui.generateButton.addEventListener("click", event => {
    event.preventDefault();
    generateAndRenderScramble(ui, runtime);
  });

  ui.copyButton.addEventListener("click", event => {
    event.preventDefault();
    void copyScramble(ui, runtime);
  });

  document.addEventListener("keydown", event => {
    if (event.code !== "Space" || event.repeat || isInteractiveTarget(event.target)) {
      return;
    }
    event.preventDefault();
    generateAndRenderScramble(ui, runtime);
  });

  const initialScramble = state.lastScramble;
  if (initialScramble) {
    const cube = solvedCube();
    transform(cube, initialScramble);
    renderScramble(ui, runtime, { cube, moves: initialScramble });
  } else {
    generateAndRenderScramble(ui, runtime);
  }
}

function renderScramble(ui: Ui, runtime: AppRuntime, scrambleResult: GenerateScrambledCubeResult) {
  const { cube, moves } = scrambleResult;
  runtime.currentMoves = moves;
  renderScrambleText(moves, ui.scrambleText);
  renderCube(cube, ui.cubeContainer);
}

function showCopyFeedback(ui: Ui, runtime: AppRuntime, label: string, isSuccess: boolean) {
  if (runtime.copyFeedbackTimeout !== undefined) {
    clearTimeout(runtime.copyFeedbackTimeout);
  }
  ui.copyButtonLabel.textContent = label;
  ui.copyButton.classList.toggle("copied", isSuccess);
  runtime.copyFeedbackTimeout = setTimeout(() => {
    ui.copyButtonLabel.textContent = "Copy";
    ui.copyButton.classList.remove("copied");
    runtime.copyFeedbackTimeout = undefined;
  }, 1500);
}

main();
