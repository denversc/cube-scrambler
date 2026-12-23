import { type KeyboardShortcutsMode, state, type ThemeMode } from "./state";

const KEYBOARD_SHORTCUTS_MODES: readonly KeyboardShortcutsMode[] = ["on", "off", "auto"];

const SCALE_DEFAULT = 100;
const SCALE_MAX = 999_999;
const SCALE_MIN = 1;
const SCALE_STEP = 25;

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

const THEME_MODES: readonly ThemeMode[] = ["light", "dark", "auto"];

export interface ScaleControlConfig {
  cssVariable: string;
  downButtonSelector: string;
  getStoredValue: () => number | undefined;
  inputSelector: string;
  resetButtonSelector: string;
  setStoredValue: (value: number) => void;
  upButtonSelector: string;
}

interface ScaleControl {
  cssVariable: string;
  downButton: HTMLButtonElement;
  getStoredValue: () => number | undefined;
  input: HTMLInputElement;
  resetButton: HTMLButtonElement;
  setStoredValue: (value: number) => void;
  upButton: HTMLButtonElement;
}

export function bindKeyboardShortcutsSelector(): () => void {
  const buttons = KEYBOARD_SHORTCUTS_MODES.map(mode => {
    return {
      button: getButton(`.shortcuts-selector [data-shortcuts-mode="${mode}"]`),
      mode,
    };
  });

  for (const { button, mode } of buttons) {
    button.addEventListener("click", () => {
      state.keyboardShortcutsMode = mode;
      applyKeyboardShortcutsMode(buttons, mode);
    });
  }

  const mediaQuery = globalThis.matchMedia("(hover: none) and (pointer: coarse)");
  applyKeyboardShortcutsMode(buttons, state.keyboardShortcutsMode ?? "auto");

  mediaQuery.addEventListener("change", () => {
    if ((state.keyboardShortcutsMode ?? "auto") === "auto") {
      applyKeyboardShortcutsMode(buttons, "auto");
    }
  });

  return () => {
    state.keyboardShortcutsMode = "auto";
    applyKeyboardShortcutsMode(buttons, "auto");
  };
}

export function bindResetAllButton(
  selector: string,
  resetCallbacks: readonly (() => void)[],
): void {
  const button = getButton(selector);
  button.addEventListener("click", () => {
    state.algOllCornersCollapsed = undefined;
    state.algOllEdgesCollapsed = undefined;
    state.algPllCornersCollapsed = undefined;
    state.algPllEdgesCollapsed = undefined;
    state.algorithmCubeScale = undefined;
    state.algorithmTextScale = undefined;
    state.buttonFooterSwapMode = undefined;
    state.keyboardShortcutsMode = undefined;
    state.scramblerCubeScale = undefined;
    state.scramblerTextScale = undefined;
    state.themeMode = undefined;
    state.timerDecimals = undefined;
    state.timerHideWhileRunning = undefined;
    state.timerHoldTimeSeconds = undefined;
    state.timerLayout = undefined;
    state.timerRotation = undefined;
    state.timerStartMode = undefined;
    for (const reset of resetCallbacks) {
      reset();
    }
  });
}

export function bindScaleControl(config: ScaleControlConfig): () => void {
  const control: ScaleControl = {
    cssVariable: config.cssVariable,
    downButton: getButton(config.downButtonSelector),
    getStoredValue: config.getStoredValue,
    input: getInput(config.inputSelector),
    resetButton: getButton(config.resetButtonSelector),
    setStoredValue: config.setStoredValue,
    upButton: getButton(config.upButtonSelector),
  };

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

  return () => {
    update(SCALE_DEFAULT);
  };
}

export function bindSettingsDialog(): void {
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
}

export function bindShortcutsDialog(): HTMLDialogElement {
  const shortcutsDialog = document.querySelector("#shortcuts-dialog");
  if (!(shortcutsDialog instanceof HTMLDialogElement)) {
    throw new TypeError("unable to find #shortcuts-dialog [err8h4kp2v]");
  }

  const shortcutsButton = getButton("#shortcuts-button");
  const shortcutsCloseButton = getButton("#shortcuts-close");
  const settingsShortcutsHelpButton = getButton("#settings-shortcuts-help");

  shortcutsButton.addEventListener("click", () => {
    shortcutsDialog.showModal();
  });

  settingsShortcutsHelpButton.addEventListener("click", () => {
    shortcutsDialog.showModal();
  });

  shortcutsCloseButton.addEventListener("click", () => {
    shortcutsDialog.close();
  });

  shortcutsDialog.addEventListener("click", event => {
    if (event.target === shortcutsDialog) {
      shortcutsDialog.close();
    }
  });

  return shortcutsDialog;
}

export function bindThemeSelector(): () => void {
  const buttons = THEME_MODES.map(mode => {
    return {
      button: getButton(`.theme-selector [data-theme-mode="${mode}"]`),
      mode,
    };
  });

  for (const { button, mode } of buttons) {
    const icon = createThemeIcon(mode);
    if (mode === "auto") {
      const label = document.createElement("span");
      label.textContent = "Auto";
      button.replaceChildren(icon, label);
    } else {
      button.replaceChildren(icon);
    }
    button.addEventListener("click", () => {
      state.themeMode = mode;
      applyTheme(buttons, mode);
    });
  }

  applyTheme(buttons, state.themeMode ?? "auto");

  globalThis.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if ((state.themeMode ?? "auto") === "auto") {
      applyTheme(buttons, "auto");
    }
  });

  return () => {
    state.themeMode = "auto";
    applyTheme(buttons, "auto");
  };
}

export function isKeyboardShortcutsEnabled(mode: KeyboardShortcutsMode): boolean {
  if (mode === "on") {
    return true;
  }
  if (mode === "off") {
    return false;
  }
  return !globalThis.matchMedia("(hover: none) and (pointer: coarse)").matches;
}

export function shouldHandleGlobalShortcut(event: KeyboardEvent): boolean {
  return (
    isKeyboardShortcutsEnabled(state.keyboardShortcutsMode ?? "auto") &&
    !event.repeat &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    document.querySelector("dialog[open]") === null &&
    !isInteractiveTarget(event.target)
  );
}

function applyKeyboardShortcutsMode(
  buttons: readonly { button: HTMLButtonElement; mode: KeyboardShortcutsMode }[],
  mode: KeyboardShortcutsMode,
): void {
  document.documentElement.dataset["shortcutsEnabled"] = String(isKeyboardShortcutsEnabled(mode));
  for (const entry of buttons) {
    entry.button.setAttribute("aria-pressed", String(entry.mode === mode));
  }
}

function applyScale(control: ScaleControl, percent: number): void {
  document.documentElement.style.setProperty(control.cssVariable, String(percent / 100));
  control.input.value = `${percent}%`;
  control.downButton.disabled = percent <= SCALE_MIN;
  control.resetButton.disabled = percent === SCALE_DEFAULT;
  control.upButton.disabled = percent >= SCALE_MAX;
}

function applyTheme(
  buttons: readonly { button: HTMLButtonElement; mode: ThemeMode }[],
  mode: ThemeMode,
): void {
  const isDark =
    mode === "dark" ||
    (mode === "auto" && globalThis.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset["theme"] = isDark ? "dark" : "light";

  for (const entry of buttons) {
    entry.button.setAttribute("aria-pressed", String(entry.mode === mode));
  }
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

function isInteractiveTarget(target: unknown): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["A", "BUTTON", "INPUT", "SELECT", "TEXTAREA"].includes(target.tagName))
  );
}

function parsePositiveInteger(raw: string): number | undefined {
  const trimmed = raw.trim().replace(/%$/, "");
  if (!/^\d+$/.test(trimmed)) {
    return undefined;
  }
  const value = Number(trimmed);
  return Number.isSafeInteger(value) && value > 0 ? value : undefined;
}
