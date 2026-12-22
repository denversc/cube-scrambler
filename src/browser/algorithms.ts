import { state, type ThemeMode } from "./state";

const THEME_MODE_ORDER: readonly ThemeMode[] = ["auto", "light", "dark"];

const THEME_LABELS: Readonly<Record<ThemeMode, string>> = {
  auto: "Auto",
  dark: "Dark",
  light: "Light",
};

const SCALE_DEFAULT = 100;
const SCALE_MAX = 999_999;
const SCALE_MIN = 1;
const SCALE_STEP = 25;

interface ScaleControl {
  cssVariable: string;
  downButton: HTMLButtonElement;
  getStoredValue: () => number | undefined;
  input: HTMLInputElement;
  resetButton: HTMLButtonElement;
  setStoredValue: (value: number) => void;
  upButton: HTMLButtonElement;
}

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

function applyScale(control: ScaleControl, percent: number) {
  document.documentElement.style.setProperty(control.cssVariable, String(percent / 100));
  control.input.value = `${percent}%`;
  control.downButton.disabled = percent <= SCALE_MIN;
  control.resetButton.disabled = percent === SCALE_DEFAULT;
  control.upButton.disabled = percent >= SCALE_MAX;
}

function applyTheme(themeButton: HTMLButtonElement, mode: ThemeMode) {
  const isDark =
    mode === "dark" ||
    (mode === "auto" && globalThis.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset["theme"] = isDark ? "dark" : "light";

  const nextMode = getNextThemeMode(mode);
  const label = `Theme: ${THEME_LABELS[mode]} (click for ${THEME_LABELS[nextMode]})`;
  themeButton.setAttribute("aria-label", label);
  themeButton.title = label;
  themeButton.replaceChildren(createThemeIcon(mode));
}

function bindScaleControl(control: ScaleControl) {
  const getCurrent = () => clampScale(control.getStoredValue() ?? SCALE_DEFAULT);
  const update = (nextPercent: number) => {
    const clamped = clampScale(nextPercent);
    control.setStoredValue(clamped);
    applyScale(control, clamped);
  };
  let wasCancelled = false;

  applyScale(control, getCurrent());
  control.downButton.addEventListener("click", () => {
    update(getCurrent() - SCALE_STEP);
  });
  control.resetButton.addEventListener("click", () => {
    update(SCALE_DEFAULT);
  });
  control.upButton.addEventListener("click", () => {
    update(getCurrent() + SCALE_STEP);
  });
  control.input.addEventListener("focus", () => {
    wasCancelled = false;
    control.input.value = String(getCurrent());
    control.input.select();
  });
  control.input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      control.input.blur();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      wasCancelled = true;
      control.input.blur();
    }
  });
  control.input.addEventListener("blur", () => {
    if (wasCancelled) {
      wasCancelled = false;
      applyScale(control, getCurrent());
      return;
    }
    const parsed = parsePositiveInteger(control.input.value);
    if (parsed === undefined) {
      applyScale(control, getCurrent());
    } else {
      update(parsed);
    }
  });
}

function clampScale(value: number): number {
  return Math.min(SCALE_MAX, Math.max(SCALE_MIN, value));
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

function getButton(selector: string): HTMLButtonElement {
  const element = document.querySelector(selector);
  if (!(element instanceof HTMLButtonElement)) {
    throw new TypeError(`unable to find ${selector} [err5m8rp2x]`);
  }
  return element;
}

function getInput(selector: string): HTMLInputElement {
  const element = document.querySelector(selector);
  if (!(element instanceof HTMLInputElement)) {
    throw new TypeError(`unable to find ${selector} [err9c4kt1b]`);
  }
  return element;
}

function getNextThemeMode(current: ThemeMode): ThemeMode {
  const index = THEME_MODE_ORDER.indexOf(current);
  return THEME_MODE_ORDER[(index + 1) % THEME_MODE_ORDER.length]!;
}

function main() {
  const themeButton = document.querySelector("#theme-button");
  if (!(themeButton instanceof HTMLButtonElement)) {
    throw new TypeError("unable to find #theme-button [err8k2qm4w]");
  }

  applyTheme(themeButton, state.themeMode ?? "auto");

  themeButton.addEventListener("click", event => {
    event.preventDefault();
    const nextMode = getNextThemeMode(state.themeMode ?? "auto");
    state.themeMode = nextMode;
    applyTheme(themeButton, nextMode);
  });

  globalThis.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if ((state.themeMode ?? "auto") === "auto") {
      applyTheme(themeButton, "auto");
    }
  });

  const settingsButton = getButton("#settings-button");
  const settingsCloseButton = getButton("#settings-close");
  const settingsDialog = document.querySelector("#settings-dialog");
  if (!(settingsDialog instanceof HTMLDialogElement)) {
    throw new TypeError("unable to find #settings-dialog [err6q3np7v]");
  }

  settingsButton.addEventListener("click", () => {
    settingsDialog.showModal();
  });

  settingsCloseButton.addEventListener("click", () => {
    settingsDialog.close();
  });

  settingsDialog.addEventListener("click", event => {
    if (event.target === settingsDialog) {
      settingsDialog.close();
    }
  });

  bindScaleControl({
    cssVariable: "--cube-scale",
    downButton: getButton("#cube-scale-down"),
    getStoredValue: () => state.algorithmCubeScale,
    input: getInput("#cube-scale-input"),
    resetButton: getButton("#cube-scale-reset"),
    setStoredValue: value => {
      state.algorithmCubeScale = value;
    },
    upButton: getButton("#cube-scale-up"),
  });

  bindScaleControl({
    cssVariable: "--text-scale",
    downButton: getButton("#text-scale-down"),
    getStoredValue: () => state.algorithmTextScale,
    input: getInput("#text-scale-input"),
    resetButton: getButton("#text-scale-reset"),
    setStoredValue: value => {
      state.algorithmTextScale = value;
    },
    upButton: getButton("#text-scale-up"),
  });
}

function parsePositiveInteger(raw: string): number | undefined {
  const trimmed = raw.trim().replace(/%$/, "");
  if (!/^\d+$/.test(trimmed)) {
    return undefined;
  }
  const value = Number(trimmed);
  return Number.isSafeInteger(value) && value > 0 ? value : undefined;
}

main();
